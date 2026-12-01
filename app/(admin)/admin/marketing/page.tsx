import Link from "next/link"
import {
  Pencil,
  CalendarDays,
  Compass,
  MessageSquare,
  TrendingUp,
  Mail,
  ArrowRight,
  Users,
  Library,
  BookOpen,
  MessagesSquare,
} from "lucide-react"

export const metadata = { title: "Marketing OS | DoisB Admin" }

// Cada ação abre o agente certo com a pergunta já escrita (foco: mercadinhos).
// Você só revisa e envia.
function chatHref(agente: string, prompt: string) {
  return `/admin/marketing/chat?agente=${agente}&prompt=${encodeURIComponent(prompt)}`
}

const ACOES_PRINCIPAIS = [
  {
    icon: Pencil,
    titulo: "Criar anúncio pra mercadinho",
    desc: "3 variações de anúncio prontas, com o ângulo certo.",
    agente: "copywriter",
    prompt:
      "Escreva 3 variações de anúncio de Meta (Facebook/Instagram) para mercadinhos e mercearias. Público: dono de mercadinho pequeno que hoje usa caderno ou um sistema fraco. Ângulo principal: controle de validade e um PDV que não trava. Termine com CTA para o WhatsApp. Siga o posicionamento e o tom da DoisB.",
  },
  {
    icon: CalendarDays,
    titulo: "Montar a pauta da semana",
    desc: "3 conteúdos pra gravar, cada um em até 30 min.",
    agente: "social",
    prompt:
      "Monte a pauta da próxima semana com 3 conteúdos para atrair donos de mercadinho, alternando os pilares. Cada roteiro deve sair pronto pra gravar em até 30 minutos.",
  },
  {
    icon: Compass,
    titulo: "Montar o plano do mês",
    desc: "As 3 prioridades da semana, decididas pra você.",
    agente: "estrategista",
    prompt:
      "Monte o plano de marketing deste mês com foco em mercadinhos e mercearias. No fim, me diga as 3 prioridades desta semana.",
  },
  {
    icon: MessageSquare,
    titulo: "Trabalhar meus leads",
    desc: "Em que estágio cada um está e o próximo passo.",
    agente: "sdr",
    prompt:
      "Mostre os leads mais recentes e, para cada um, me diga em que estágio está e qual o próximo passo que eu devo dar.",
  },
] as const

const ACOES_SECUNDARIAS = [
  {
    icon: Mail,
    titulo: "Escrever script de WhatsApp",
    agente: "copywriter",
    prompt:
      "Escreva um script de WhatsApp em 4 mensagens para um lead de mercadinho, seguindo esta estrutura: (1) acolhe + 3 perguntas de qualificação, (2) espelha a dor e mostra 1 recurso que resolve, (3) oferta do plano Essencial R$ 129,90 com 5 dias grátis, (4) pergunta de fechamento.",
  },
  {
    icon: TrendingUp,
    titulo: "Rodar briefing de tendências",
    agente: "tendencias",
    prompt: "Rode o briefing de tendências desta semana.",
  },
] as const

const TELAS = [
  { href: "/admin/marketing/leads", label: "Leads", icon: Users },
  { href: "/admin/marketing/copies", label: "Biblioteca de copies", icon: Library },
  { href: "/admin/marketing/calendario", label: "Calendário", icon: CalendarDays },
  { href: "/admin/marketing/briefings", label: "Briefings", icon: TrendingUp },
] as const

export default function MarketingPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Marketing OS</h1>
        <p className="text-sm text-slate-500 mt-1">
          Clique no que você quer fazer. O agente certo abre com a pergunta já pronta — você só revisa e envia.
        </p>
      </div>

      {/* Ações principais */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">
          O que você quer fazer agora?
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ACOES_PRINCIPAIS.map((a) => (
            <Link
              key={a.titulo}
              href={chatHref(a.agente, a.prompt)}
              className="group admin-panel flex items-start gap-4 p-5 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                <a.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-950 flex items-center gap-1.5">
                  {a.titulo}
                  <ArrowRight className="h-4 w-4 text-blue-500 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                </p>
                <p className="text-sm text-slate-500 mt-1 leading-snug">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Ações secundárias */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">
          Também dá pra
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ACOES_SECUNDARIAS.map((a) => (
            <Link
              key={a.titulo}
              href={chatHref(a.agente, a.prompt)}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
            >
              <a.icon className="h-4 w-4 shrink-0 text-blue-600" />
              {a.titulo}
            </Link>
          ))}
        </div>
      </section>

      {/* Telas de dados + modo avançado */}
      <section className="border-t border-slate-100 pt-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">
          Ver os dados
        </p>
        <div className="flex flex-wrap gap-2">
          {TELAS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </Link>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/admin/marketing/chat"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <MessagesSquare className="h-4 w-4" />
            Modo avançado — falar direto com um agente
          </Link>
          <Link
            href="/admin/marketing/como-usar"
            className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
          >
            <BookOpen className="h-4 w-4" />
            Como usar os agentes
          </Link>
        </div>
      </section>
    </div>
  )
}
