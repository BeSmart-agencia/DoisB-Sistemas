-- ============================================================
-- DoisB — Calculadora da Reforma: simulações, relatório e consentimento
-- Execute no Supabase Dashboard → SQL Editor → New query.
-- RODAR ANTES de publicar o código novo da calculadora.
--
-- 1. calculadora_simulacoes: TODA simulação concluída (com ou sem cadastro),
--    anônima. Mede o funil "calculou x se cadastrou" e a origem (UTM).
-- 2. marketing_leads: consentimento comercial SEPARADO do cadastro
--    (opcional, desmarcado por padrão) + token do relatório personalizado.
-- ============================================================

create table if not exists calculadora_simulacoes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  regime text not null,                -- mei | simples | regular
  setor text not null,                 -- comercio | servicos | industria
  faturamento_mensal numeric not null, -- informado na simulação (sem identificação)
  impacto_nivel text,                  -- baixo | medio | alto
  imposto_atual numeric,
  imposto_novo_min numeric,
  imposto_novo_max numeric,
  lead_id uuid references marketing_leads (id) on delete set null, -- preenchido se a pessoa se cadastrar
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  utm_id text,
  fbclid text,
  landing_page text,
  funil text
);

create index if not exists calculadora_simulacoes_created_idx on calculadora_simulacoes (created_at desc);
create index if not exists calculadora_simulacoes_lead_idx on calculadora_simulacoes (lead_id);
create index if not exists calculadora_simulacoes_campaign_idx on calculadora_simulacoes (utm_campaign);

-- Só o servidor (service role) acessa. Sem políticas = nenhum acesso público.
alter table calculadora_simulacoes enable row level security;

alter table marketing_leads
  add column if not exists autoriza_contato boolean not null default false,
  add column if not exists autoriza_contato_em timestamptz,   -- quando autorizou (prova do consentimento)
  add column if not exists autoriza_contato_texto text,       -- texto exato apresentado no momento
  add column if not exists relatorio_token uuid,              -- link privado do relatório personalizado
  add column if not exists relatorio_enviado_em timestamptz,  -- e-mail do relatório entregue
  add column if not exists simulacao_id uuid;

create unique index if not exists marketing_leads_relatorio_token_idx
  on marketing_leads (relatorio_token) where relatorio_token is not null;

-- Leads antigos da calculadora só eram gravados COM autorização comercial.
update marketing_leads
   set autoriza_contato = true
 where origem = 'calculadora-reforma'
   and (notas ->> 'autoriza_contato')::boolean is true
   and autoriza_contato = false;
