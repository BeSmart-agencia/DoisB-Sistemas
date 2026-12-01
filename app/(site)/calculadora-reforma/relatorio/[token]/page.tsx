import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, MessageCircle } from "lucide-react"
import { Header } from "@/components/site/header"
import { Footer } from "@/components/site/footer"
import { RelatorioReformaView, DoisbWebOferta } from "@/components/site/relatorio-reforma"
import { createAdminClient } from "@/lib/supabase/admin"
import { montarRelatorio, type Regime, type Setor } from "@/lib/reforma"

// Relatório personalizado da Calculadora da Reforma, acessado pelo link
// privado enviado por e-mail. Página pessoal: fora dos buscadores.

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Seu relatório da Reforma Tributária | DoisB",
  robots: { index: false, follow: false },
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const REGIMES: Regime[] = ["mei", "simples", "regular"]
const SETORES: Setor[] = ["comercio", "servicos", "industria"]
const WA =
  "https://wa.me/5551992622787?text=Ol%C3%A1!%20Recebi%20o%20relat%C3%B3rio%20da%20Reforma%20Tribut%C3%A1ria%20e%20quero%20entender%20como%20preparar%20minha%20empresa."

export default async function RelatorioReformaPage({ params }: { params: { token: string } }) {
  if (!UUID.test(params.token)) notFound()

  const { data: lead } = await createAdminClient()
    .from("marketing_leads")
    .select("nome, notas")
    .eq("relatorio_token", params.token)
    .maybeSingle()
  if (!lead) notFound()

  const n = (lead.notas ?? {}) as { regime?: string; setor?: string; faturamento_mensal?: number }
  if (!REGIMES.includes(n.regime as Regime) || !SETORES.includes(n.setor as Setor) || !(Number(n.faturamento_mensal) > 0)) {
    notFound()
  }
  const relatorio = montarRelatorio({
    regime: n.regime as Regime,
    setor: n.setor as Setor,
    faturamentoMensal: Number(n.faturamento_mensal),
  })

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50 px-4 pb-20 pt-10 sm:pt-14">
        <div className="mx-auto max-w-2xl">
          <RelatorioReformaView
            relatorio={relatorio}
            nome={lead.nome}
            rodapeDoisbWeb={
              <DoisbWebOferta
                acoes={
                  <>
                    <Link
                      href="/sistema-para-comercio"
                      className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-700 transition-transform hover:-translate-y-0.5"
                    >
                      Quero preparar minha empresa <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a
                      href={WA}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
                    >
                      <MessageCircle className="h-4 w-4" /> Falar com um especialista
                    </a>
                  </>
                }
              />
            }
          />
          <p className="mt-6 text-center text-sm text-slate-500">
            Quer simular outro cenário?{" "}
            <Link href="/calculadora-reforma" className="font-semibold text-blue-700 underline">
              Fazer nova simulação
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
