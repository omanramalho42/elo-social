-- Migração ADITIVA de funcionalidade. Aplicar uma vez no banco existente.
-- Não executar novamente 0001/0002. Não gera notificações de cadastros antigos.
begin;

create table public.eventos_notificacao (
  id uuid primary key default gen_random_uuid(),
  ong_id bigint not null references public.ongs(id) on delete cascade,
  gestor_id uuid references auth.users(id) on delete set null,
  tipo text not null check (tipo in ('ong.cadastrada','ong.aprovada','ong.rejeitada')),
  dados jsonb not null,
  criado_em timestamptz not null default now(),
  publicado_em timestamptz,
  consumido_em timestamptz,
  reservado_ate timestamptz,
  tentativas integer not null default 0
);
create index eventos_notificacao_pendentes on public.eventos_notificacao(criado_em) where consumido_em is null;

create table public.notificacoes (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid not null references public.eventos_notificacao(id) on delete cascade,
  destinatario uuid not null references public.perfis(user_id) on delete cascade,
  ong_id bigint not null references public.ongs(id) on delete cascade,
  tipo text not null check (tipo in ('ong.cadastrada','ong.aprovada','ong.rejeitada')),
  titulo text not null,
  texto text not null,
  caminho text not null check (caminho in ('/admin','/painel')),
  criado_em timestamptz not null default now(),
  lida_em timestamptz,
  unique(evento_id, destinatario)
);
create index notificacoes_destinatario on public.notificacoes(destinatario, criado_em desc);
alter table public.eventos_notificacao enable row level security;
alter table public.notificacoes enable row level security;
revoke all on public.eventos_notificacao, public.notificacoes from anon, authenticated;
grant all on public.eventos_notificacao, public.notificacoes to service_role;
grant select on public.notificacoes to authenticated;
grant update(lida_em) on public.notificacoes to authenticated;
create policy notificacoes_proprias_leitura on public.notificacoes for select to authenticated
  using (destinatario = auth.uid() and (tipo <> 'ong.cadastrada' or public.is_admin()));
create policy notificacoes_proprias_lida on public.notificacoes for update to authenticated
  using (destinatario = auth.uid() and (tipo <> 'ong.cadastrada' or public.is_admin()))
  with check (destinatario = auth.uid() and (tipo <> 'ong.cadastrada' or public.is_admin()));

-- O cadastro só é considerado concluído após inserir seus dados privados.
create function public.registrar_evento_cadastro_ong() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.eventos_notificacao(ong_id, gestor_id, tipo, dados)
  select id, owner_id, 'ong.cadastrada', jsonb_build_object('nome', nome)
  from public.ongs where id = new.ong_id;
  return new;
end $$;
create trigger ong_cadastro_notificacao after insert on public.ongs_privado
  for each row execute function public.registrar_evento_cadastro_ong();

create function public.registrar_evento_decisao_ong() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.status is distinct from new.status and new.status in ('aprovada','rejeitada') then
    insert into public.eventos_notificacao(ong_id, gestor_id, tipo, dados)
    values(new.id, new.owner_id, case when new.status = 'aprovada' then 'ong.aprovada' else 'ong.rejeitada' end,
      jsonb_build_object('nome', new.nome, 'motivo', new.motivo_rejeicao));
  end if;
  return new;
end $$;
create trigger ong_decisao_notificacao after update of status on public.ongs
  for each row execute function public.registrar_evento_decisao_ong();

create function public.reservar_eventos_notificacao(p_limite integer default 10)
returns setof public.eventos_notificacao language sql security definer set search_path = public as $$
  update public.eventos_notificacao set reservado_ate = now() + interval '60 seconds', tentativas = tentativas + 1
  where id in (
    select id from public.eventos_notificacao
    where consumido_em is null and (reservado_ate is null or reservado_ate < now())
      and (publicado_em is null or publicado_em < now() - interval '5 minutes')
    order by criado_em limit greatest(1, least(p_limite, 20)) for update skip locked
  ) returning *;
$$;

create function public.marcar_evento_publicado(p_evento uuid) returns void
language sql security definer set search_path = public as $$
  update public.eventos_notificacao set publicado_em = now(), reservado_ate = null where id = p_evento;
$$;

create function public.entregar_evento_notificacao(p_evento uuid) returns integer
language plpgsql security definer set search_path = public as $$
declare evento public.eventos_notificacao; quantidade integer;
begin
  select * into evento from public.eventos_notificacao where id = p_evento for update;
  if not found or evento.consumido_em is not null then return 0; end if;
  if evento.tipo = 'ong.cadastrada' then
    insert into public.notificacoes(evento_id, destinatario, ong_id, tipo, titulo, texto, caminho)
    select evento.id, user_id, evento.ong_id, evento.tipo, 'Nova ONG para analisar',
      coalesce(evento.dados->>'nome', 'Uma instituição') || ' enviou um cadastro para análise.', '/admin'
    from public.perfis where papel = 'admin'
    on conflict(evento_id, destinatario) do nothing;
  else
    insert into public.notificacoes(evento_id, destinatario, ong_id, tipo, titulo, texto, caminho)
    select evento.id, user_id, evento.ong_id, evento.tipo,
      case when evento.tipo = 'ong.aprovada' then 'Sua ONG foi aprovada' else 'Cadastro da ONG não aprovado' end,
      case when evento.tipo = 'ong.aprovada' then coalesce(evento.dados->>'nome','Sua ONG') || ' foi aprovada e publicada no catálogo.'
        else coalesce(evento.dados->>'nome','Sua ONG') || ' não foi aprovada. Motivo: ' || coalesce(evento.dados->>'motivo','Consulte o painel.') end,
      '/painel'
    from public.perfis where user_id = evento.gestor_id
    on conflict(evento_id, destinatario) do nothing;
  end if;
  get diagnostics quantidade = row_count;
  update public.eventos_notificacao set consumido_em = now(), reservado_ate = null where id = evento.id;
  return quantidade;
end $$;

revoke all on function public.registrar_evento_cadastro_ong(), public.registrar_evento_decisao_ong(), public.reservar_eventos_notificacao(integer), public.marcar_evento_publicado(uuid), public.entregar_evento_notificacao(uuid) from public, anon, authenticated;
grant execute on function public.reservar_eventos_notificacao(integer), public.marcar_evento_publicado(uuid), public.entregar_evento_notificacao(uuid) to service_role;
commit;
