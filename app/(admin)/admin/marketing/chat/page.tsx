import Link from "next/link"
import { ArrowLeft, BookOpen } from "lucide-react"
import { MarketingChat } from "../_components/marketing-chat"

export const metadata = { title: "Agentes de Marketing | DoisB Admin" }

export default function MarketingChatPage({
  searchParams,
}: {
  searchParams: { agente?: string; prompt?: string }
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Falar com os agentes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Escolha um agente à esquerda e peça o que precisar. Cada um tem memória própria.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/marketing"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
          <Link
            href="/admin/marketing/como-usar"
            className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
          >
            <BookOpen className="h-4 w-4" />
            Como usar
          </Link>
        </div>
      </div>
      <MarketingChat agenteInicial={searchParams.agente} promptInicial={searchParams.prompt} />
    </div>
  )
}
