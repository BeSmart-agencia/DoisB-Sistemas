import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { sanitizarAtribuicao } from "@/lib/attribution"
import { estimarReforma } from "@/lib/reforma"

// Registra TODA simulação concluída na Calculadora da Reforma, com ou sem
// cadastro. Anônima: sem nome, e-mail ou telefone. Serve para medir o funil
// (simulou x pediu o relatório) e a origem de cada simulação (UTM).
// Falhar aqui NUNCA bloqueia o resultado para o visitante.

const schema = z.object({
  regime: z.enum(["mei", "simples", "regular"]),
  setor: z.enum(["comercio", "servicos", "industria"]),
  faturamento_mensal: z.number().positive().max(100_000_000),
  atribuicao: z.unknown().optional(),
})

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos" }, { status: 422 })

  const { regime, setor, faturamento_mensal, atribuicao } = parsed.data
  // Recalcula no servidor: não confia em valores vindos do navegador.
  const r = estimarReforma({ regime, setor, faturamentoMensal: faturamento_mensal })
  const attr = sanitizarAtribuicao(atribuicao)

  const { data, error } = await createAdminClient()
    .from("calculadora_simulacoes")
    .insert({
      regime,
      setor,
      faturamento_mensal,
      impacto_nivel: r.impactoNivel,
      imposto_atual: r.impostoAtual,
      imposto_novo_min: r.impostoNovoMin,
      imposto_novo_max: r.impostoNovoMax,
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
    console.error("[calculadora] Erro ao registrar simulação:", error.message)
    return NextResponse.json({ error: "Falha ao registrar" }, { status: 500 })
  }
  return NextResponse.json({ id: data.id })
}
