import { NextRequest, NextResponse } from "next/server"
import { waitUntil } from "@vercel/functions"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { processarLeadMarketing } from "@/lib/agents/sdr"
import { sanitizarAtribuicao } from "@/lib/attribution"
import { enviarLeadMeta } from "@/lib/meta/capi"
import { enviarEmailCupomReforma } from "@/lib/emails"
import { TEXTO_AUTORIZACAO } from "@/lib/reforma"
import { CUPOM_REFORMA } from "@/lib/planos"

// Cadastro para receber o CUPOM da Calculadora da Reforma (10% na 1ª mensalidade
// do DoisB Web Standard). O resultado da simulação é livre; o cadastro (só o
// e-mail) libera o cupom, exibido na tela e enviado por e-mail.
//
// A autorização de contato comercial é SEPARADA e OPCIONAL:
//   - sem autorização → recebe o cupom, mas o SDR não roda e o time comercial
//     não deve abordá-lo (marketing_leads.autoriza_contato=false);
//   - com autorização → SDR + script de WhatsApp.
// O evento `Lead` (navegador + CAPI, mesmo event_id) conta o cadastro do cupom,
// NUNCA a mera conclusão da simulação.

const schema = z.object({
  nome: z.string().trim().min(2).max(120).optional().or(z.literal("")),
  email: z.string().trim().email().max(160),
  telefone: z.string().max(20).optional().or(z.literal("")),
  empresa: z.string().max(160).optional().or(z.literal("")),
  regime: z.enum(["mei", "simples", "regular"]),
  setor: z.enum(["comercio", "servicos", "industria"]),
  faturamento_mensal: z.number().positive().max(100_000_000),
  autoriza_contato: z.boolean().optional(),
  simulacao_id: z.string().uuid().optional(),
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
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: "Confira o e-mail informado." }, { status: 422 })
  }

  const { email, empresa, regime, setor, faturamento_mensal, simulacao_id, event_id, atribuicao } = parsed.data
  const nome = parsed.data.nome?.trim() || null
  const telefoneDigitos = (parsed.data.telefone ?? "").replace(/\D/g, "")
  if (telefoneDigitos && (telefoneDigitos.length < 10 || telefoneDigitos.length > 11)) {
    return NextResponse.json({ error: "WhatsApp inválido. Ele é opcional: pode deixar em branco." }, { status: 422 })
  }
  const telefone = telefoneDigitos ? parsed.data.telefone!.trim() : null
  const autoriza = parsed.data.autoriza_contato === true
  const agora = new Date().toISOString()

  const attr = sanitizarAtribuicao(atribuicao)

  const supabase = createAdminClient()
  const { data: lead, error } = await supabase
    .from("marketing_leads")
    .insert({
      nome,
      email,
      telefone,
      empresa: empresa || null,
      segmento: SETOR_LABEL[setor] ?? setor,
      origem: "calculadora-reforma",
      linha: "doisb_web",
      estagio: "novo",
      autoriza_contato: autoriza,
      autoriza_contato_em: autoriza ? agora : null,
      autoriza_contato_texto: autoriza ? TEXTO_AUTORIZACAO : null,
      simulacao_id: simulacao_id ?? null,
      // Faturamento/regime ficam no banco (uso interno) — NUNCA vão ao Pixel/CAPI.
      notas: { fonte: "Cupom Reforma", cupom: CUPOM_REFORMA, regime, setor, faturamento_mensal, autoriza_contato: autoriza },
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
    return NextResponse.json({ error: "Erro ao registrar. Tente novamente ou fale pelo WhatsApp." }, { status: 500 })
  }

  // Liga a simulação anônima ao lead (mede simulou → pediu o cupom).
  if (simulacao_id) {
    const { error: errSim } = await supabase
      .from("calculadora_simulacoes")
      .update({ lead_id: lead.id })
      .eq("id", simulacao_id)
      .is("lead_id", null)
    if (errSim) console.error("[calculadora] Falha ao ligar simulação ao lead:", errSim.message)
  }

  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://doisbsistemas.com.br").replace(/\/$/, "")
  const linkContratar = `${base}/cadastro?produto=doisb-web&plano=standard&cupom=${CUPOM_REFORMA}`

  // E-mail do cupom (após a resposta; o cupom já aparece na tela).
  waitUntil(
    enviarEmailCupomReforma(email, CUPOM_REFORMA, linkContratar)
      .then(() => supabase.from("marketing_leads").update({ relatorio_enviado_em: new Date().toISOString() }).eq("id", lead.id))
      .catch((err) => console.error(`[calculadora] E-mail do cupom falhou (lead ${lead.id}):`, err)),
  )

  // SDR (script de abordagem comercial) SÓ com autorização de contato.
  if (autoriza) {
    waitUntil(
      processarLeadMarketing(lead.id).catch((err) => {
        console.error(`[calculadora] SDR falhou para o lead ${lead.id}:`, err)
      }),
    )
  }

  // Meta CAPI: Lead server-side, deduplicado com o navegador pelo mesmo event_id.
  if (event_id) {
    waitUntil(
      enviarLeadMeta({
        leadId: lead.id,
        eventId: event_id,
        email,
        telefone,
        fbp: attr.fbp,
        fbc: attr.fbc,
        fbclid: attr.fbclid,
        eventSourceUrl: req.headers.get("referer") ?? undefined,
      }).catch((err) => console.error(`[calculadora] CAPI Lead falhou:`, err)),
    )
  }

  return NextResponse.json({ ok: true, cupom: CUPOM_REFORMA })
}
