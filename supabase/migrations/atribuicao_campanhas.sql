-- ============================================================
-- DoisB — Atribuição de campanhas (tráfego pago)
-- Execute no Supabase Dashboard → SQL Editor → New query.
--
-- Guarda a origem de aquisição do cliente (UTM, Meta click/browser ids,
-- landing de entrada e funil interno) para medir os funis de tráfego pago:
--   - reforma_tributaria_2027  (calculadora → página de comércio)
--   - mercados_venda_direta    (landing de mercados → cadastro)
--
-- A atribuição é capturada em cookies first-party no 1º acesso e enviada ao
-- checkout; não depende dos parâmetros estarem na URL no pagamento.
-- O `gclid` (Google Ads) e o `vendedor_id` já existem em migrations próprias.
-- ============================================================

-- --- clientes: origem da venda ---------------------------------------------
alter table clientes
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists utm_content text,     -- criativo
  add column if not exists utm_term text,
  add column if not exists utm_id text,
  add column if not exists fbclid text,           -- Meta click id
  add column if not exists fbp text,              -- Meta browser id (_fbp)
  add column if not exists fbc text,              -- Meta click browser id (_fbc)
  add column if not exists landing_page text,     -- landing de entrada atribuída
  add column if not exists funil text,            -- reforma_tributaria_2027 | mercados_venda_direta
  add column if not exists primeira_origem jsonb, -- 1ª origem de aquisição (touch completo)
  add column if not exists ultima_origem jsonb,   -- última origem não-direta (touch completo)
  add column if not exists primeira_visita_em timestamptz, -- data da 1ª visita atribuída
  add column if not exists trial_ativado_em timestamptz,   -- data da ativação do teste grátis
  add column if not exists primeiro_pagamento_em timestamptz; -- data do 1º pagamento confirmado (guarda idempotente da conversão)
-- Datas de referência já existentes:
--   created_at      → data do cadastro
--   data_assinatura → data em que a assinatura foi marcada ativa

create index if not exists clientes_funil_idx on clientes (funil);
create index if not exists clientes_utm_campaign_idx on clientes (utm_campaign);

-- --- marketing_leads: origem do lead da calculadora -------------------------
alter table marketing_leads
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists utm_content text,
  add column if not exists utm_term text,
  add column if not exists utm_id text,
  add column if not exists fbclid text,
  add column if not exists landing_page text,
  add column if not exists funil text;

create index if not exists marketing_leads_funil_idx on marketing_leads (funil);
