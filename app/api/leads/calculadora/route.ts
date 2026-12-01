import { NextRequest, NextResponse } from "next/server"
import { waitUntil } from "@vercel/functions"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { processarLeadMarketing } from "@/lib/agents/sdr"
import { sanitizarAtribuicao } from "@/lib/attribution"
import { enviarLeadMeta } from "@/lib/meta/capi"

// Lead OPCIONAL do chamariz "Calculadora da Reforma Tributária".
// O resultado da calculadora NÃO depende disto — só registramos o lead quando
// o visitante envia o contato e autoriza o contato comercial.
// Cai em marketing_leads (origem=calculadora-reforma) + SDR, e dispara o evento
// `Lead` na Meta CAPI com o mesmo event_id do navegador (deduplicação).

const schema = z.object({
  nome: z.string().min(2).max(120),
  email: z.string().email().max(160).optional().or(z.literal("")),
  telefone: z.string().min(10).max(20),
  empresa: z.string().max(160).optional().or(z.literal("")),
  regime: z.enum(["mei", "simples", "regular"]),
  setor: z.enum(["comercio", "servicos", "industria"]),
  faturamento_mensal: z.number().min(0).max(100_000_000),
  autoriza_contato: z.boolean().optional(),
  event_id: z.string().max(80).optional(),
  atribuicao: z.unknown().optional(),
  // honeypot anti-bot
  website: z.string().max(0).optional().or(z.literal("")),
})

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const SETOR_LABEL: Record<string, string> = {
  comercio: "Comércio",
  servicos: "Serviços",
  industria: "Indústria",
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 422 })
  }

  const { nome, email, telefone, empresa, regime, setor, faturamento_mensal, autoriza_contato, event_id, atribuicao } = parsed.data

  // Autorização de contato comercial é obrigatória para registrar o lead.
  if (!autoriza_contato) {
    return NextResponse.json({ error: "É preciso autorizar o contato comercial." }, { status: 422 })
  }

  const attr = sanitizarAtribuicao(atribuicao)

  const supabase = createAdminClient()
  const { data: lead, error } = await supabase
    .from("marketing_leads")
    .insert({
      nome,
      email: email || null,
      telefone,
      empresa: empresa || null,
      segmento: SETOR_LABEL[setor] ?? setor,
      origem: "calculadora-reforma",
      linha: "doisb_web",
      estagio: "novo",
      // Faturamento/regime ficam no banco (uso interno do SDR) — NUNCA são
      // enviados ao Pixel/CAPI.
      notas: { fonte: "Calculadora da Reforma", regime, setor, faturamento_mensal, autoriza_contato: true },
      utm_source: attr.utm_source,
      utm_medium: attr.utm_medium,
      utm_campaign: attr.utm_campaign,
      utm_content: attr.utm_content,
      utm_term: attr.utm_term,
      utm_id: attr.utm_id,
      fbclid: attr.fbclid,
      landing_page: attr.landing_page,
      funil: attr.funil,
    })
    .select("id")
    .single()

  if (error) {
    console.error("[calculadora] Erro ao inserir lead:", error.message)
    return NextResponse.json({ error: "Erro ao registrar. Tente pelo WhatsApp." }, { status: 500 })
  }

  // SDR roda após a resposta (não pode quebrar o form — o lead já está salvo).
  waitUntil(
    processarLeadMarketing(lead.id).catch((err) => {
      console.error(`[calculadora] SDR falhou para o lead ${lead.id}:`, err)
    })
  )

  // Meta CAPI: Lead server-side (contato válido gravado), deduplicado com o
  // navegador pelo mesmo event_id. Só roda se houver event_id do cliente.
  if (event_id) {
    waitUntil(
      enviarLeadMeta({
        leadId: lead.id,
        eventId: event_id,
        email: email || null,
        telefone,
        fbp: attr.fbp,
        fbc: attr.fbc,
        fbclid: attr.fbclid,
        eventSourceUrl: req.headers.get("referer") ?? undefined,
      }).catch((err) => console.error(`[calculadora] CAPI Lead falhou:`, err))
    )
  }

  return NextResponse.json({ ok: true })
}
