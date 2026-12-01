// =============================================================================
// Atribuição de campanhas — captura e persistência de origem (UTM / Meta / etc.)
// =============================================================================
//
// A atribuição é gravada em COOKIES first-party no primeiro acesso e sobrevive
// a toda a navegação (calculadora → LP → cadastro → checkout). No checkout ela
// é lida dos cookies e enviada ao servidor, que grava em `clientes`. Assim NÃO
// dependemos dos parâmetros estarem na URL no momento do pagamento — o lojista
// pode voltar dias depois, por outro caminho, e a venda continua atribuída.
//
// NÃO sobrescreve a atribuição de VENDEDOR (cookie `vend_ref`) nem o `gclid`:
// esses têm trackers próprios (vendor-tracker / gclid-tracker) e janelas próprias.
//
// Identificadores internos de funil (convenção do projeto):
export const FUNIL_REFORMA = "reforma_tributaria_2027"
export const FUNIL_MERCADOS = "mercados_venda_direta"

// Cookies de atribuição (primeira origem e última origem não-direta).
export const COOKIE_PRIMEIRA = "db_attr_first"
export const COOKIE_ULTIMA = "db_attr_last"
// Janela: 180 dias (primeira visita) e 90 dias (última não-direta).
const MAX_AGE_PRIMEIRA = 60 * 60 * 24 * 180
const MAX_AGE_ULTIMA = 60 * 60 * 24 * 90

const UTM_KEYS = ["source", "medium", "campaign", "content", "term", "id"] as const

/** Uma "batida" de origem — o que trouxe o visitante numa visita. */
export interface OrigemTouch {
  ts: string // ISO da visita
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  utm_id?: string
  fbclid?: string
  landing_page?: string
  funil?: string
}

/** Payload enviado ao checkout (achatado + first/last touch completos). */
export interface AtribuicaoCheckout {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  utm_id?: string
  fbclid?: string
  fbp?: string
  fbc?: string
  landing_page?: string
  funil?: string
  primeira_origem?: OrigemTouch
  ultima_origem?: OrigemTouch
  primeira_visita_em?: string
}

/**
 * Deduz o funil interno a partir da landing e/ou do utm_campaign.
 * Prioriza um identificador explícito vindo do anúncio; cai para a página.
 */
export function inferirFunil(landing?: string, utmCampaign?: string): string | undefined {
  const camp = (utmCampaign ?? "").toLowerCase()
  if (camp.includes("reforma")) return FUNIL_REFORMA
  if (camp.includes("mercado")) return FUNIL_MERCADOS

  const path = (landing ?? "").toLowerCase()
  if (path.includes("calculadora-reforma") || path.includes("sistema-para-comercio")) return FUNIL_REFORMA
  if (path.includes("doisb-web-mercado")) return FUNIL_MERCADOS
  return undefined
}

// ------------------------------- CLIENT --------------------------------------

function lerCookie(nome: string): string | undefined {
  if (typeof document === "undefined") return undefined
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${nome}=([^;]+)`))
  return m ? decodeURIComponent(m[1]) : undefined
}

function gravarCookie(nome: string, valor: string, maxAge: number) {
  document.cookie = `${nome}=${encodeURIComponent(valor)}; path=/; max-age=${maxAge}; SameSite=Lax`
}

function parseTouch(raw?: string): OrigemTouch | undefined {
  if (!raw) return undefined
  try {
    const o = JSON.parse(raw)
    return o && typeof o === "object" ? (o as OrigemTouch) : undefined
  } catch {
    return undefined
  }
}

/**
 * Captura a origem da visita atual (chamada pelo AttributionTracker no mount).
 * - Grava a PRIMEIRA origem só uma vez (não sobrescreve).
 * - Atualiza a ÚLTIMA origem não-direta sempre que há utm_* ou fbclid.
 */
export function capturarAtribuicao(): void {
  if (typeof window === "undefined") return
  const params = new URLSearchParams(window.location.search)

  const touch: OrigemTouch = { ts: new Date().toISOString() }
  for (const k of UTM_KEYS) {
    const v = params.get(`utm_${k}`)?.trim()
    if (v) touch[`utm_${k}` as keyof OrigemTouch] = v.slice(0, 200) as never
  }
  const fbclid = params.get("fbclid")?.trim()
  if (fbclid) touch.fbclid = fbclid.slice(0, 400)

  touch.landing_page = window.location.pathname.slice(0, 300)
  const temOrigem = UTM_KEYS.some((k) => touch[`utm_${k}` as keyof OrigemTouch]) || !!touch.fbclid
  touch.funil = inferirFunil(touch.landing_page, touch.utm_campaign)

  // Primeira origem — só se ainda não existir.
  if (!lerCookie(COOKIE_PRIMEIRA)) {
    gravarCookie(COOKIE_PRIMEIRA, JSON.stringify(touch), MAX_AGE_PRIMEIRA)
  }
  // Última origem não-direta — só quando esta visita trouxe origem real.
  if (temOrigem) {
    gravarCookie(COOKIE_ULTIMA, JSON.stringify(touch), MAX_AGE_ULTIMA)
  }
}

/**
 * Monta o payload de atribuição para enviar ao checkout, lendo os cookies de
 * origem + os cookies `_fbp`/`_fbc` que o próprio Pixel da Meta mantém.
 */
export function lerAtribuicaoParaCheckout(): AtribuicaoCheckout {
  const primeira = parseTouch(lerCookie(COOKIE_PRIMEIRA))
  const ultima = parseTouch(lerCookie(COOKIE_ULTIMA)) ?? primeira
  const efetiva: OrigemTouch = ultima ?? primeira ?? { ts: new Date().toISOString() }

  const fbp = lerCookie("_fbp")
  let fbc = lerCookie("_fbc")
  // Se o Pixel ainda não gravou _fbc mas temos o fbclid, montamos no formato Meta.
  if (!fbc && efetiva.fbclid) {
    fbc = `fb.1.${Date.now()}.${efetiva.fbclid}`
  }

  return {
    utm_source: efetiva.utm_source,
    utm_medium: efetiva.utm_medium,
    utm_campaign: efetiva.utm_campaign,
    utm_content: efetiva.utm_content,
    utm_term: efetiva.utm_term,
    utm_id: efetiva.utm_id,
    fbclid: efetiva.fbclid,
    fbp,
    fbc,
    landing_page: efetiva.landing_page,
    funil: efetiva.funil,
    primeira_origem: primeira,
    ultima_origem: ultima,
    primeira_visita_em: primeira?.ts,
  }
}

// ------------------------------- SERVER --------------------------------------

const lim = (v: unknown, n = 200): string | null =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null

/**
 * Sanitiza a atribuição recebida do cliente para gravar em `clientes`.
 * Nunca lança; devolve só campos seguros e com tamanho limitado.
 */
export function sanitizarAtribuicao(input: unknown): {
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  utm_term: string | null
  utm_id: string | null
  fbclid: string | null
  fbp: string | null
  fbc: string | null
  landing_page: string | null
  funil: string | null
  primeira_origem: OrigemTouch | null
  ultima_origem: OrigemTouch | null
  primeira_visita_em: string | null
} {
  const a = (input ?? {}) as Record<string, unknown>
  const touch = (t: unknown): OrigemTouch | null => {
    if (!t || typeof t !== "object") return null
    const o = t as Record<string, unknown>
    const r: OrigemTouch = { ts: lim(o.ts, 40) ?? new Date().toISOString() }
    for (const k of UTM_KEYS) {
      const v = lim(o[`utm_${k}`])
      if (v) r[`utm_${k}` as keyof OrigemTouch] = v as never
    }
    if (lim(o.fbclid, 400)) r.fbclid = lim(o.fbclid, 400)!
    if (lim(o.landing_page, 300)) r.landing_page = lim(o.landing_page, 300)!
    if (lim(o.funil, 60)) r.funil = lim(o.funil, 60)!
    return r
  }
  return {
    utm_source: lim(a.utm_source),
    utm_medium: lim(a.utm_medium),
    utm_campaign: lim(a.utm_campaign),
    utm_content: lim(a.utm_content),
    utm_term: lim(a.utm_term),
    utm_id: lim(a.utm_id),
    fbclid: lim(a.fbclid, 400),
    fbp: lim(a.fbp, 100),
    fbc: lim(a.fbc, 255),
    landing_page: lim(a.landing_page, 300),
    funil: lim(a.funil, 60),
    primeira_origem: touch(a.primeira_origem),
    ultima_origem: touch(a.ultima_origem),
    primeira_visita_em: lim(a.primeira_visita_em, 40),
  }
}
