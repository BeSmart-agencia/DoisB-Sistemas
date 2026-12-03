// =============================================================================
// Meta Pixel — helper client-side para disparar eventos.
// =============================================================================
//
// Eventos PADRÃO (track): PageView, ViewContent, Lead, InitiateCheckout,
//   CompleteRegistration, StartTrial, Subscribe, Purchase.
// Eventos CUSTOMIZADOS (trackCustom): CalculatorStarted, CalculatorCompleted,
//   OfferViewed, SalesPageClick.
//
// `eventID` (opcional) deve ser o MESMO usado no evento server-side (CAPI) para
// a Meta DEDUPLICAR — p.ex. o `Lead` do navegador e o da CAPI com o mesmo id
// contam uma vez só. Eventos só-navegador (InitiateCheckout, ViewContent) não
// precisam de eventID.
//
// Vira no-op silencioso se o Pixel não estiver carregado (sem ID configurado).

type Params = Record<string, unknown>

function fbqReady(): ((...args: unknown[]) => void) | null {
  if (typeof window === "undefined") return null
  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq
  return typeof fbq === "function" ? fbq : null
}

/** Evento padrão da Meta. */
export function pixelTrack(name: string, params?: Params, eventID?: string): void {
  const fbq = fbqReady()
  if (!fbq) return
  if (eventID) fbq("track", name, params ?? {}, { eventID })
  else fbq("track", name, params ?? {})
}

/** Evento customizado da Meta. */
export function pixelTrackCustom(name: string, params?: Params): void {
  const fbq = fbqReady()
  if (!fbq) return
  fbq("trackCustom", name, params ?? {})
}
