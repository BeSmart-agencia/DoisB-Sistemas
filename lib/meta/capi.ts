import crypto from "crypto"
import { precoMensalDe } from "@/lib/planos"

// Meta Conversions API (server-side). Dispara eventos direto do servidor quando
// a ação é REAL (lead gravado, trial ativado, pagamento confirmado no webhook),
// em vez de depender só do pixel no navegador — mais preciso para boleto/PIX,
// que não são instantâneos, e imune a bloqueadores de anúncio.
//
// Deduplicação: cada evento usa um `event_id` determinístico. Quando o mesmo
// evento também é disparado no navegador (ex.: Lead) com o MESMO event_id e
// event_name, a Meta conta uma vez só.
//
// Requer:
//   NEXT_PUBLIC_FACEBOOK_PIXEL_ID    (também usado pelo pixel do navegador)
//   FACEBOOK_CONVERSIONS_API_TOKEN   (token do System User / Conversions API)
// Opcional:
//   META_CAPI_TEST_EVENT_CODE        (para testar no Events Manager)
//
// Se faltar pixel ou token, as funções viram no-op (não quebram o webhook).

const GRAPH_VERSION = "v21.0"

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex")
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/** Telefone → só dígitos com código do país (BR = 55), para o hash da Meta. */
function normalizePhone(phone: string): string {
  let digits = phone.replace(/\D/g, "")
  if ((digits.length === 10 || digits.length === 11) && !digits.startsWith("55")) {
    digits = "55" + digits
  }
  return digits
}

/** Identificadores do usuário para match da Meta (e-mail/telefone são hasheados). */
export interface MetaUser {
  email?: string | null
  telefone?: string | null
  /** id interno (cliente/lead) — hasheado como external_id. */
  externalId?: string | null
  /** cookies do pixel, enviados SEM hash (formato próprio da Meta). */
  fbp?: string | null
  fbc?: string | null
  /** se não houver _fbc, podemos montar a partir do fbclid. */
  fbclid?: string | null
}

export interface EventoMetaInput {
  eventName: string
  /** event_id para deduplicar com o navegador. */
  eventId: string
  user: MetaUser
  value?: number
  currency?: string
  contentName?: string
  eventSourceUrl?: string
}

function montarUserData(user: MetaUser): Record<string, unknown> {
  const ud: Record<string, unknown> = {}
  if (user.email) ud.em = [sha256(normalizeEmail(user.email))]
  if (user.telefone) ud.ph = [sha256(normalizePhone(user.telefone))]
  if (user.externalId) ud.external_id = [sha256(user.externalId)]
  if (user.fbp) ud.fbp = user.fbp
  if (user.fbc) ud.fbc = user.fbc
  else if (user.fbclid) ud.fbc = `fb.1.${Date.now()}.${user.fbclid}`
  return ud
}

/**
 * Envia um evento genérico para a Conversions API da Meta.
 * Nunca lança — em caso de erro, apenas loga. Retorna true se enviado.
 */
export async function enviarEventoMeta(input: EventoMetaInput): Promise<boolean> {
  const pixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID
  const token = process.env.FACEBOOK_CONVERSIONS_API_TOKEN

  if (!pixelId || !token) {
    console.warn(`[meta-capi] Pixel ID ou token ausente — ${input.eventName} não enviado.`)
    return false
  }

  const eventData: Record<string, unknown> = {
    event_name: input.eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: input.eventId,
    action_source: "website",
    user_data: montarUserData(input.user),
  }
  if (input.eventSourceUrl) eventData.event_source_url = input.eventSourceUrl

  const custom: Record<string, unknown> = {}
  if (typeof input.value === "number") {
    custom.value = Number(input.value.toFixed(2))
    custom.currency = input.currency ?? "BRL"
  }
  if (input.contentName) {
    custom.content_name = input.contentName
    custom.content_type = "product"
  }
  if (Object.keys(custom).length) eventData.custom_data = custom

  const payload: Record<string, unknown> = { data: [eventData] }
  const testCode = process.env.META_CAPI_TEST_EVENT_CODE
  if (testCode) payload.test_event_code = testCode

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    )
    if (!res.ok) {
      console.error(`[meta-capi] Falha ${input.eventName}`, res.status, await res.text().catch(() => ""))
      return false
    }
    console.log(`[meta-capi] ${input.eventName} enviado (${input.eventId})`)
    return true
  } catch (err) {
    console.error(`[meta-capi] Erro ao enviar ${input.eventName}:`, err)
    return false
  }
}

// ---------------------------------------------------------------------------
// Wrappers por etapa comercial. Mantêm event_id determinístico para dedup.
// ---------------------------------------------------------------------------

export interface ConversaoInput {
  clienteId: string
  email: string
  telefone?: string | null
  plano: string
  /** Produto (zweb, gweb, doisb-web) — define o preço de tabela. */
  produto?: string
  /** Valor da conversão; se omitido, usa o preço de tabela do produto+plano. */
  valor?: number
  eventSourceUrl?: string
  fbp?: string | null
  fbc?: string | null
  fbclid?: string | null
}

function valorDe(input: ConversaoInput): number {
  return input.valor ?? precoMensalDe(input.produto ?? "zweb", input.plano)
}

function userDe(input: ConversaoInput): MetaUser {
  return {
    email: input.email,
    telefone: input.telefone,
    externalId: input.clienteId,
    fbp: input.fbp,
    fbc: input.fbc,
    fbclid: input.fbclid,
  }
}

/** Purchase — primeiro pagamento confirmado pelo gateway (com valor pago). */
export async function enviarPurchaseMeta(input: ConversaoInput): Promise<boolean> {
  return enviarEventoMeta({
    eventName: "Purchase",
    eventId: `purchase_${input.clienteId}`,
    user: userDe(input),
    value: valorDe(input),
    currency: "BRL",
    contentName: input.plano,
    eventSourceUrl: input.eventSourceUrl,
  })
}

/** Subscribe — mesma conversão comercial do Purchase (assinatura iniciada paga). */
export async function enviarSubscribeMeta(input: ConversaoInput): Promise<boolean> {
  return enviarEventoMeta({
    eventName: "Subscribe",
    eventId: `subscribe_${input.clienteId}`,
    user: userDe(input),
    value: valorDe(input),
    currency: "BRL",
    contentName: input.plano,
    eventSourceUrl: input.eventSourceUrl,
  })
}

/** StartTrial — teste grátis EFETIVAMENTE ativado (não o clique no botão). */
export async function enviarStartTrialMeta(input: ConversaoInput): Promise<boolean> {
  return enviarEventoMeta({
    eventName: "StartTrial",
    eventId: `starttrial_${input.clienteId}`,
    user: userDe(input),
    value: valorDe(input),
    currency: "BRL",
    contentName: input.plano,
    eventSourceUrl: input.eventSourceUrl,
  })
}

export interface LeadMetaInput {
  leadId: string
  /** event_id gerado no navegador e repassado para deduplicar o Lead. */
  eventId: string
  email?: string | null
  telefone?: string | null
  fbp?: string | null
  fbc?: string | null
  fbclid?: string | null
  eventSourceUrl?: string
}

/** Lead — contato válido registrado no banco. */
export async function enviarLeadMeta(input: LeadMetaInput): Promise<boolean> {
  return enviarEventoMeta({
    eventName: "Lead",
    eventId: input.eventId,
    user: {
      email: input.email,
      telefone: input.telefone,
      externalId: input.leadId,
      fbp: input.fbp,
      fbc: input.fbc,
      fbclid: input.fbclid,
    },
    eventSourceUrl: input.eventSourceUrl,
  })
}
