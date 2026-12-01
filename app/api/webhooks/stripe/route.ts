import { NextResponse } from "next/server"
import Stripe from "stripe"
import { stripe } from "@/lib/stripe/client"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  enviarEmailPosCadastro,
  enviarEmailInternoNovaVenda,
  enviarEmailPagamentoFalho,
  enviarEmailInternoAtivacaoPendente,
  enviarEmailConviteAgendab,
  enviarEmailInternoVendaAgendab,
  enviarEmailDoisbWebAtivacao,
} from "@/lib/emails"
import { enviarPurchaseMeta, enviarSubscribeMeta, enviarStartTrialMeta } from "@/lib/meta/capi"
import { enviarConversaoGoogleAds } from "@/lib/google-ads/conversions"
import { getPlano, type ProdutoId } from "@/lib/planos"
import type { Database } from "@/types/database"

export const dynamic = "force-dynamic"

type ClienteRow = Database["public"]["Tables"]["clientes"]["Row"]
type AdminClient = ReturnType<typeof createAdminClient>

/** Plano do cliente tem teste grátis? (hoje: só DoisB Web). */
function clienteTemTrial(cliente: Pick<ClienteRow, "produto" | "plano">): boolean {
  return !!getPlano(cliente.produto as ProdutoId, cliente.plano)?.trialDias
}

/**
 * Dispara a conversão de PRIMEIRO PAGAMENTO confirmado (Meta Purchase+Subscribe
 * e Google Ads), uma única vez por cliente. A idempotência é atômica: marca
 * `primeiro_pagamento_em` só se ainda era nulo; quem "ganhar" a marcação envia.
 * Evita contar renovações e dedup de webhook reprocessado.
 */
async function dispararConversaoPrimeiroPagamento(
  supabase: AdminClient,
  cliente: ClienteRow
): Promise<void> {
  const { data: ganhou } = await supabase
    .from("clientes")
    .update({ primeiro_pagamento_em: new Date().toISOString() })
    .eq("id", cliente.id)
    .is("primeiro_pagamento_em", null)
    .select("id")
    .maybeSingle()
  if (!ganhou) return // conversão já enviada para este cliente

  const base = {
    clienteId: cliente.id,
    email: cliente.email,
    telefone: cliente.telefone,
    plano: cliente.plano,
    produto: cliente.produto,
    fbp: cliente.fbp,
    fbc: cliente.fbc,
    fbclid: cliente.fbclid,
  }
  const results = await Promise.allSettled([
    // Subscribe + Purchase são a MESMA conversão comercial (não são duas vendas);
    // event_ids distintos permitem dedup com o navegador por tipo de evento.
    enviarSubscribeMeta(base),
    enviarPurchaseMeta(base),
    enviarConversaoGoogleAds({
      gclid: cliente.gclid,
      clienteId: cliente.id,
      plano: cliente.plano,
      produto: cliente.produto,
    }),
  ])
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[webhook] conversao[${i}] falhou:`, r.reason)
  })
}

/**
 * Dispara StartTrial (Meta) quando o teste grátis é EFETIVAMENTE ativado.
 * Marca `trial_ativado_em` uma única vez. Não envia Purchase/Google (ainda não
 * houve pagamento) — isso ocorre depois, no primeiro invoice pago.
 */
async function dispararStartTrial(supabase: AdminClient, cliente: ClienteRow): Promise<void> {
  const { data: ganhou } = await supabase
    .from("clientes")
    .update({ trial_ativado_em: new Date().toISOString() })
    .eq("id", cliente.id)
    .is("trial_ativado_em", null)
    .select("id")
    .maybeSingle()
  if (!ganhou) return
  await enviarStartTrialMeta({
    clienteId: cliente.id,
    email: cliente.email,
    telefone: cliente.telefone,
    plano: cliente.plano,
    produto: cliente.produto,
    fbp: cliente.fbp,
    fbc: cliente.fbc,
    fbclid: cliente.fbclid,
  }).catch((err) => console.error("[webhook] StartTrial falhou:", err))
}

/** Chama a API de integração do AgendaB (provisionamento/suspensão). */
async function chamarAgendab(
  payload: Record<string, string>
): Promise<{ ok: boolean; convite_url?: string; ja_cliente?: boolean }> {
  const url = process.env.AGENDAB_API_URL
  const secret = process.env.AGENDAB_INTEGRACAO_SECRET
  if (!url || !secret) {
    console.error("[agendab] AGENDAB_API_URL/SECRET não configurados")
    return { ok: false }
  }
  const res = await fetch(`${url}/api/integracao/assinatura`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${secret}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    console.error("[agendab] API respondeu", res.status, await res.text().catch(() => ""))
    return { ok: false }
  }
  const data = (await res.json().catch(() => ({}))) as {
    convite_url?: string
    ja_cliente?: boolean
  }
  return { ok: true, ...data }
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate + "T12:00:00Z")
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export async function POST(request: Request) {
  const bodyBuffer = Buffer.from(await request.arrayBuffer())
  const sig = request.headers.get("stripe-signature")

  if (!sig) {
    return NextResponse.json({ error: "Signature ausente" }, { status: 400 })
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!secret) {
    console.error("[webhook] STRIPE_WEBHOOK_SECRET não configurado")
    return NextResponse.json({ error: "Configuração ausente" }, { status: 500 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(bodyBuffer, sig, secret)
  } catch (err) {
    console.error("[webhook] Assinatura inválida:", (err as Error).message)
    return NextResponse.json({ error: `Webhook inválido: ${(err as Error).message}` }, { status: 400 })
  }

  const supabase = createAdminClient()

  // Idempotência: ignorar eventos já processados
  const { data: eventExistente } = await supabase
    .from("stripe_events")
    .select("id")
    .eq("id", event.id)
    .maybeSingle()

  if (eventExistente) {
    return NextResponse.json({ received: true, duplicado: true })
  }

  // Registrar evento antes de processar
  await supabase.from("stripe_events").insert({
    id: event.id,
    tipo: event.type,
    payload: JSON.parse(bodyBuffer.toString()),
  })

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const customerId = session.customer as string
        const subscriptionId = session.subscription as string

        // Assinatura do AgendaB → provisiona via API e envia o convite
        if (session.metadata?.produto === "agendab") {
          const emailCliente = session.customer_details?.email
          if (!emailCliente) {
            console.error("[webhook] agendab: sessão sem e-mail do cliente")
            break
          }
          const resultado = await chamarAgendab({
            evento: "ativar",
            email: emailCliente,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
          })
          if (resultado.ok && resultado.convite_url) {
            await Promise.allSettled([
              enviarEmailConviteAgendab(emailCliente, resultado.convite_url),
              enviarEmailInternoVendaAgendab(emailCliente, customerId),
            ])
            console.log("[webhook] agendab: convite enviado para", emailCliente)
          } else if (resultado.ja_cliente) {
            console.log("[webhook] agendab: cliente já existia, reativado")
          } else {
            console.error("[webhook] agendab: falha no provisionamento")
          }

          // Faturamento: assinante do AgendaB entra no painel Sob Medida
          // como mensalidade recorrente (conta no MRR)
          const nomeCliente = session.customer_details?.name || emailCliente
          const { data: projExistente } = await supabase
            .from("sob_medida_projetos")
            .select("id")
            .eq("stripe_customer_id", customerId)
            .maybeSingle()
          if (projExistente) {
            await supabase
              .from("sob_medida_projetos")
              .update({
                mensalidade_status: "ativa",
                stripe_subscription_id: subscriptionId,
                updated_at: new Date().toISOString(),
              })
              .eq("id", projExistente.id)
          } else {
            await supabase.from("sob_medida_projetos").insert({
              cliente_nome: nomeCliente,
              cliente_email: emailCliente,
              cliente_telefone: session.customer_details?.phone ?? null,
              nome_projeto: `AgendaB — ${nomeCliente}`,
              descricao: "Assinatura do AgendaB (gestão para clínicas). Criado automaticamente pelo checkout.",
              tipo_sistema: "web",
              status: "entregue",
              valor_desenvolvimento: 0,
              valor_recebido: 0,
              mensalidade_valor: 249,
              mensalidade_status: "ativa",
              mensalidade_inicio: new Date().toISOString().slice(0, 10),
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              // Atribuição a vendedor externo (veio do link /?v= no checkout)
              vendedor_id: session.metadata?.vendedor_id || null,
            })
            console.log("[webhook] agendab: mensalidade registrada no sob medida")
          }
          break
        }

        // Mensalidade de projeto Sob Medida (não é cliente ZWeb)
        const projetoId = session.metadata?.sob_medida_projeto_id
        if (projetoId) {
          await supabase
            .from("sob_medida_projetos")
            .update({
              mensalidade_status: "ativa",
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              stripe_checkout_url: null,
              mensalidade_inicio: new Date().toISOString().slice(0, 10),
              updated_at: new Date().toISOString(),
            })
            .eq("id", projetoId)
          console.log("[webhook] Mensalidade sob medida ativada:", projetoId)
          break
        }

        const { data: cliente } = await supabase
          .from("clientes")
          .select("*")
          .eq("stripe_customer_id", customerId)
          .maybeSingle()

        if (!cliente) {
          console.error("[webhook] Cliente não encontrado para customer:", customerId)
          break
        }

        // DoisB Web: ativação é self-service (o cliente cria o acesso pelo link),
        // então não há liberação manual pela equipe.
        const ehDoisbWeb = cliente.produto === "doisb-web"

        await supabase
          .from("clientes")
          .update({
            status_pagamento: "ativo",
            acesso_liberado: ehDoisbWeb, // DoisB Web = true (self-service); ZWeb/GWeb = false (manual)
            stripe_subscription_id: subscriptionId,
            data_assinatura: new Date().toISOString(),
          })
          .eq("id", cliente.id)

        // E-mail do cliente: DoisB Web recebe o link de ativação (self-service);
        // ZWeb/GWeb recebem o aviso de "ativo em até 1 dia útil".
        const emailCliente = ehDoisbWeb
          ? enviarEmailDoisbWebAtivacao(cliente.email as string, cliente.nome_responsavel as string, cliente.plano as string)
          : enviarEmailPosCadastro(cliente.email as string, cliente.nome_responsavel as string, cliente.plano as string, cliente.produto as string)

        // E-mails em paralelo — falha de e-mail não deve quebrar o webhook
        const emailJobs = [
          emailCliente,
          enviarEmailInternoNovaVenda({
            nome_empresa: cliente.nome_empresa as string,
            cnpj: cliente.cnpj as string,
            email: cliente.email as string,
            telefone: cliente.telefone as string,
            nome_responsavel: cliente.nome_responsavel as string,
            plano: cliente.plano as string,
            produto: cliente.produto as string,
            stripe_customer_id: customerId,
          }),
        ]
        // ZWeb/GWeb: notificar a equipe para ativar manualmente.
        if (!ehDoisbWeb) {
          emailJobs.push(
            enviarEmailInternoAtivacaoPendente({
              nome_empresa: cliente.nome_empresa as string,
              nome_responsavel: cliente.nome_responsavel as string,
              email: cliente.email as string,
              telefone: cliente.telefone as string,
              plano: cliente.plano as string,
              produto: cliente.produto as string,
              forma_pagamento: "Cartão",
            })
          )
        }
        const emailResults = await Promise.allSettled(emailJobs)
        emailResults.forEach((r, i) => {
          if (r.status === "rejected") console.error(`[webhook] email[${i}] falhou:`, r.reason)
          else console.log(`[webhook] email[${i}] ok`)
        })

        // Conversão: se o plano tem teste grátis (DoisB Web), esta sessão é o
        // INÍCIO do trial — dispara StartTrial, não Purchase. O Purchase/Subscribe
        // vêm no primeiro invoice pago (depois do trial), via `invoice.paid`.
        // Sem trial (ZWeb/GWeb no cartão/boleto), já houve cobrança: conversão agora.
        if (clienteTemTrial(cliente)) {
          await dispararStartTrial(supabase, cliente)
        } else {
          await dispararConversaoPrimeiroPagamento(supabase, cliente)
        }
        break
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription
        const customerId = sub.customer as string

        // Assinatura do AgendaB → ativa/suspende conforme o status
        if (sub.metadata?.produto === "agendab") {
          const ativa = ["active", "trialing"].includes(sub.status) && !sub.cancel_at_period_end
          await chamarAgendab({
            evento: ativa ? "reativar" : "desativar",
            stripe_customer_id: customerId,
          })
          // Reflete no faturamento (Sob Medida)
          const mensStatus = sub.cancel_at_period_end
            ? "cancelada"
            : ativa
              ? "ativa"
              : ["past_due", "unpaid"].includes(sub.status)
                ? "pendente"
                : "cancelada"
          await supabase
            .from("sob_medida_projetos")
            .update({ mensalidade_status: mensStatus, updated_at: new Date().toISOString() })
            .eq("stripe_customer_id", customerId)
          console.log(`[webhook] agendab: assinatura ${ativa ? "ativa" : "suspensa"} (${sub.status})`)
          break
        }

        // Mensalidade de projeto Sob Medida
        const projetoId = sub.metadata?.sob_medida_projeto_id
        if (projetoId) {
          const mensalidadeMap: Record<string, string> = {
            active: "ativa", trialing: "ativa",
            past_due: "pendente", unpaid: "pendente", incomplete: "pendente",
            paused: "pausada",
            canceled: "cancelada", incomplete_expired: "cancelada",
          }
          const novoStatus = sub.cancel_at_period_end
            ? "cancelada"
            : (mensalidadeMap[sub.status] ?? "pendente")
          await supabase
            .from("sob_medida_projetos")
            .update({ mensalidade_status: novoStatus, updated_at: new Date().toISOString() })
            .eq("id", projetoId)
          break
        }

        const statusMap: Record<string, string> = {
          active: "ativo",
          past_due: "atrasado",
          canceled: "cancelado",
          trialing: "ativo",
          incomplete: "aguardando",
          incomplete_expired: "cancelado",
          unpaid: "atrasado",
          paused: "atrasado",
        }
        // Cancelamento agendado pro fim do período ainda é "active" no Stripe
        const novoStatus = (
          sub.cancel_at_period_end ? "cancelado" : (statusMap[sub.status] ?? "atrasado")
        ) as import("@/types/database").StatusPagamento

        await supabase
          .from("clientes")
          .update({ status_pagamento: novoStatus })
          .eq("stripe_customer_id", customerId)
        break
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription
        const customerId = sub.customer as string

        // Assinatura do AgendaB cancelada → suspende a clínica
        if (sub.metadata?.produto === "agendab") {
          await chamarAgendab({ evento: "desativar", stripe_customer_id: customerId })
          await supabase
            .from("sob_medida_projetos")
            .update({ mensalidade_status: "cancelada", updated_at: new Date().toISOString() })
            .eq("stripe_customer_id", customerId)
          console.log("[webhook] agendab: assinatura cancelada, clínica suspensa")
          break
        }

        // Mensalidade de projeto Sob Medida
        const projetoId = sub.metadata?.sob_medida_projeto_id
        if (projetoId) {
          await supabase
            .from("sob_medida_projetos")
            .update({ mensalidade_status: "cancelada", updated_at: new Date().toISOString() })
            .eq("id", projetoId)
          break
        }

        await supabase
          .from("clientes")
          .update({ status_pagamento: "cancelado", acesso_liberado: false })
          .eq("stripe_customer_id", customerId)
        break
      }

      // Boleto compensado (1-3 dias úteis após geração)
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session
        const customerId = session.customer as string

        const { data: cliente } = await supabase
          .from("clientes")
          .select("*")
          .eq("stripe_customer_id", customerId)
          .maybeSingle()

        await supabase
          .from("clientes")
          .update({
            status_pagamento: "ativo",
            stripe_subscription_id: session.subscription as string,
            data_assinatura: new Date().toISOString(),
          })
          .eq("stripe_customer_id", customerId)

        if (cliente) {
          await Promise.allSettled([
            enviarEmailPosCadastro(cliente.email, cliente.nome_responsavel, cliente.plano, cliente.produto),
            enviarEmailInternoAtivacaoPendente({
              nome_empresa: cliente.nome_empresa,
              nome_responsavel: cliente.nome_responsavel,
              email: cliente.email,
              telefone: cliente.telefone,
              plano: cliente.plano,
              produto: cliente.produto,
              forma_pagamento: "Boleto",
            }),
          ])
          // Boleto compensado = pagamento real confirmado → conversão.
          await dispararConversaoPrimeiroPagamento(supabase, cliente)
        }
        break
      }

      case "payment_intent.succeeded": {
        const intent = event.data.object as Stripe.PaymentIntent
        const clienteId = intent.metadata?.supabase_cliente_id
        const isRenovacao = intent.metadata?.renovacao === "true"

        if (!clienteId) break

        if (isRenovacao) {
          // Renovação: estender vencimento + 30 dias a partir do vencimento atual
          const { data: cliente } = await supabase
            .from("clientes")
            .select("pix_vencimento, email, nome_responsavel, plano, acesso_liberado")
            .eq("id", clienteId)
            .maybeSingle()

          if (!cliente) break

          const base = cliente.pix_vencimento ?? new Date().toISOString().slice(0, 10)
          const novoVencimento = addDays(base, 30)

          await supabase
            .from("clientes")
            .update({
              status_pagamento: "ativo",
              acesso_liberado: true,
              pix_vencimento: novoVencimento,
              data_assinatura: new Date().toISOString(),
            })
            .eq("id", clienteId)

          console.log(`[webhook] PIX renovado: ${clienteId}, novo vencimento: ${novoVencimento}`)
        } else {
          // Novo cliente: pagamento PIX recebido
          const { data: cliente } = await supabase
            .from("clientes")
            .select("*")
            .eq("id", clienteId)
            .maybeSingle()

          // DoisB Web é self-service (ativa pelo link), igual ao cartão/boleto;
          // ZWeb/GWeb são liberados manualmente pela equipe.
          const ehDoisbWeb = cliente?.produto === "doisb-web"
          const vencimento = addDays(new Date().toISOString().slice(0, 10), 30)
          await supabase
            .from("clientes")
            .update({
              status_pagamento: "ativo",
              acesso_liberado: ehDoisbWeb,
              pix_vencimento: vencimento,
              data_assinatura: new Date().toISOString(),
            })
            .eq("id", clienteId)

          if (cliente) {
            const jobs: Promise<unknown>[] = [
              ehDoisbWeb
                ? enviarEmailDoisbWebAtivacao(cliente.email, cliente.nome_responsavel, cliente.plano)
                : enviarEmailPosCadastro(cliente.email, cliente.nome_responsavel, cliente.plano, cliente.produto),
            ]
            // ZWeb/GWeb: notificar a equipe para ativar manualmente.
            if (!ehDoisbWeb) {
              jobs.push(
                enviarEmailInternoAtivacaoPendente({
                  nome_empresa: cliente.nome_empresa,
                  nome_responsavel: cliente.nome_responsavel,
                  email: cliente.email,
                  telefone: cliente.telefone,
                  plano: cliente.plano,
                  produto: cliente.produto,
                  forma_pagamento: "PIX",
                })
              )
            }
            await Promise.allSettled(jobs)
            // PIX confirmado = pagamento real (sem trial no PIX) → conversão.
            await dispararConversaoPrimeiroPagamento(supabase, cliente)
          }

          console.log(`[webhook] PIX novo cliente confirmado: ${clienteId} (doisb=${ehDoisbWeb})`)
        }
        break
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        const { data: cliente } = await supabase
          .from("clientes")
          .select("email, nome_responsavel")
          .eq("stripe_customer_id", customerId)
          .maybeSingle()

        await supabase
          .from("clientes")
          .update({ status_pagamento: "atrasado" })
          .eq("stripe_customer_id", customerId)

        if (cliente) {
          await enviarEmailPagamentoFalho(
            cliente.email as string,
            cliente.nome_responsavel as string
          ).catch((err) => console.error("[webhook] Erro ao enviar e-mail pagamento falho:", err))
        }
        break
      }

      // Primeiro invoice pago de verdade (amount_paid > 0). Cobre a 1ª cobrança
      // real do DoisB Web DEPOIS do teste grátis. A guarda `primeiro_pagamento_em`
      // garante que renovações e pagamentos imediatos (já contados) não dupliquem.
      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice
        if (!invoice.amount_paid || invoice.amount_paid <= 0) break
        const customerId = invoice.customer as string
        if (!customerId) break

        const { data: cliente } = await supabase
          .from("clientes")
          .select("*")
          .eq("stripe_customer_id", customerId)
          .maybeSingle()
        if (!cliente) break // não é cliente ZWeb/GWeb/DoisB (ex.: agendab/sob medida)

        await dispararConversaoPrimeiroPagamento(supabase, cliente)
        break
      }

      default:
        console.log("[webhook] Evento ignorado:", event.type)
    }
  } catch (err) {
    console.error("[webhook] Erro ao processar evento:", event.type, err)
    return NextResponse.json({ error: "Erro interno ao processar evento" }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
