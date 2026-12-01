"use client"

import { useEffect } from "react"
import { capturarAtribuicao } from "@/lib/attribution"

/**
 * Captura e persiste a origem de campanha (utm_*, fbclid) em cookies first-party.
 * - Primeira origem de aquisição (gravada uma vez).
 * - Última origem não-direta (atualizada a cada visita com utm/fbclid).
 * - Landing page de entrada e funil interno inferido.
 *
 * Os cookies `_fbp`/`_fbc` ficam por conta do próprio Pixel da Meta; são lidos
 * no checkout junto com estes. Não mexe em `vend_ref` (vendedor) nem `gclid`.
 */
export function AttributionTracker() {
  useEffect(() => {
    try {
      capturarAtribuicao()
    } catch {
      // atribuição é best-effort — nunca pode quebrar a página
    }
  }, [])

  return null
}
