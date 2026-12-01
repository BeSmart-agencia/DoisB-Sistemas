"use client"

import { useEffect } from "react"
import { pixelTrack } from "@/lib/meta/pixel"

/**
 * Dispara o evento padrão `ViewContent` da Meta ao abrir uma página comercial
 * (LP de comércio / LP de mercados). Serve de sinal de intenção para o Pixel,
 * sem dados sensíveis — só o nome do conteúdo e o funil.
 */
export function ViewContentPixel({ contentName, funil }: { contentName: string; funil?: string }) {
  useEffect(() => {
    pixelTrack("ViewContent", {
      content_name: contentName,
      content_type: "product",
      ...(funil ? { funil } : {}),
    })
  }, [contentName, funil])

  return null
}
