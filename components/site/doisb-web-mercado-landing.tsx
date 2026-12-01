"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Check, ArrowRight, ShieldCheck, Store, ScanBarcode, CalendarClock, Boxes,
  HandCoins, FileInput, PiggyBank, Smartphone, WifiOff, Sparkles,
  Bot, BookOpen, MessageCircle, Users2, Scale, LayoutDashboard, TrendingUp, RefreshCw,
} from "lucide-react"
import { getProduto, BRL, type IntervaloCobranca } from "@/lib/planos"

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
})

const doisb = getProduto("doisb-web")!
const essencial = doisb.planos.find((p) => p.key === "essencial")!
const standard = doisb.planos.find((p) => p.key === "standard")!

const CADASTRO = "/cadastro?produto=doisb-web"
const cad = (plano: string, intervalo: IntervaloCobranca) =>
  `${CADASTRO}&plano=${plano}&intervalo=${intervalo}`

// Paleta do briefing
const DARK = "#071D16"

// ---- Conteúdo (copy do documento DoisB_Web_Pagina_de_Vendas) ----------------

const PERGUNTAS_DOR = [
  "Quanto dinheiro realmente sobrou?",
  "Quais produtos dão mais lucro?",
  "Quanto dinheiro está parado no estoque?",
  "Quanto os clientes ainda devem de fiado?",
  "Quantos produtos estão próximos do vencimento?",
  "Por que o dinheiro do caixa nem sempre bate?",
  "Será que meu sistema está acompanhando as mudanças fiscais?",
]

const BENEFICIOS = [
  { icon: ScanBarcode, t: "Um caixa preparado para o movimento do dia a dia", d: "Agilize suas vendas com leitores de código de barras e balanças, e acompanhe a movimentação do caixa: abertura, fechamento, sangrias e suprimentos. Menos improviso. Mais controle sobre o dinheiro." },
  { icon: CalendarClock, t: "Produtos vencidos não precisam passar despercebidos", d: "Controle lotes e datas de validade. Identifique o que exige atenção e aja antes que vire prejuízo. Cada produto perdido é dinheiro que poderia ficar na empresa." },
  { icon: Boxes, t: "Saiba o que você tem em estoque", d: "Consulte quantidades, acompanhe movimentações e identifique mercadorias paradas. Compre com mais informação e reduza a chance de faltar o que o cliente procura." },
  { icon: HandCoins, t: "Chega de perder o controle do fiado", d: "O cliente levou hoje e paga depois? Registre as contas a receber e acompanhe os valores pendentes — sem depender da memória ou do caderno." },
  { icon: FileInput, t: "Receba mercadorias sem digitar tudo de novo", d: "Importe o XML da nota do fornecedor para agilizar o lançamento das compras e a entrada no estoque. Menos tarefa repetitiva, mais tempo pro negócio." },
  { icon: PiggyBank, t: "Descubra quanto seu mercado realmente lucra", d: "Acompanhe receitas, despesas, margem de lucro, contas a pagar/receber e DRE. Saber quanto entrou é importante; saber quanto sobrou é ainda mais." },
]

const PARA_QUEM = [
  "Tem um mercado de bairro ou minimercado",
  "Administra uma mercearia ou loja de conveniência",
  "Trabalha com produtos vendidos por peso",
  "Ainda controla parte do negócio no caderno ou em planilhas",
  "Já possui um sistema, mas sente falta de recursos",
  "Quer profissionalizar a gestão sem gastar uma fortuna",
  "Precisa acompanhar as mudanças fiscais",
  "Quer crescer sem perder o controle da empresa",
]

const FEATURES_ESSENCIAL = [
  "Frente de caixa e emissão de NF-e e NFC-e",
  "Compras com importação de XML",
  "Controle de estoque, lotes e validade",
  "Inventário e ajuste de estoque",
  "Integração com balanças",
  "Cadastro de produtos e clientes",
  "Controle de fiado",
  "Contas a pagar e receber",
  "Controle de caixa",
  "Conciliação bancária",
  "DRE e margem de lucro",
  "Etiquetas configuráveis",
  "Relatórios gerenciais",
  "Recursos fiscais e contábeis",
  "Multiempresa",
  "Usuários e permissões",
]

const FEATURES_STANDARD = [
  "PDV Offline: continue vendendo sem internet",
  "Catálogo digital de produtos",
  "Módulo de serviços e ordens de serviço",
  "Emissão de NFS-e",
  "Módulo de restaurante",
  "Cardápio digital e delivery",
  "Condicional de mercadorias",
  "Recursos de transporte (MDF-e)",
  "WhatsApp, inteligência artificial e agendamentos",
]

// Listas curtas exibidas nos cards (a completa fica no "ver tudo" expansível)
const ESSENCIAL_SIMPLES = [
  "Frente de caixa",
  "NF-e e NFC-e",
  "Estoque e validade",
  "Controle de fiado",
  "Financeiro e lucro",
  "Integração com balança",
  "Importação de XML",
  "Atualizações fiscais",
]

const STANDARD_SIMPLES = [
  "PDV Offline",
  "Catálogo digital",
  "Cardápio e delivery",
  "Módulo de serviços",
  "Outros recursos avançados",
]

const COMPARACAO: [string, string][] = [
  ["Fiado anotado no caderno", "Contas a receber organizadas"],
  ["Estoque controlado de memória", "Estoque e inventário no sistema"],
  ["Produtos vencidos descobertos tarde", "Controle de lotes e validade"],
  ["Digitação manual das compras", "Importação de XML"],
  ["Informações espalhadas", "Gestão integrada"],
  ["Dificuldade para saber o lucro", "DRE e margem de lucro"],
  ["Dependência da presença física", "Acompanhamento online"],
  ["Dúvidas sem orientação", "IA, tutoriais e suporte humano"],
  ["Operação dependente da internet", "PDV Offline no Standard"],
]

const OBJECOES = [
  { q: "Já tenho um sistema. Por que deveria trocar?", a: "Vale avaliar se o seu sistema atual acompanha as necessidades do negócio. Compare recursos, atendimento e custos — e aproveite o teste grátis para conhecer o DoisB Web antes de decidir." },
  { q: "Não tenho facilidade com tecnologia.", a: "Você conta com uma central de tutoriais, um assistente de IA especializado e suporte humano pelo WhatsApp para tirar dúvidas." },
  { q: "Não sei configurar a parte fiscal.", a: "O DoisB Web disponibiliza os recursos para a configuração fiscal. As informações tributárias devem ser definidas com a orientação do seu contador. A contratação é self-service e a configuração inicial é feita pelo próprio cliente." },
  { q: "Tenho medo de perder meus dados ao trocar de sistema.", a: "Você pode conhecer o DoisB Web antes de descontinuar o sistema atual. Recomendamos planejar a transição e preservar os dados anteriores. No momento, não oferecemos migração de dados de outros sistemas." },
  { q: "Meu contador já cuida das notas fiscais.", a: "Ótimo! O DoisB Web complementa esse trabalho. Enquanto o contador cuida do contábil e tributário, você administra vendas, estoque, despesas, fiado e resultados. A gestão do mercado vai muito além das notas." },
]

const FAQ = [
  { q: "Preciso instalar algum programa?", a: "O DoisB Web é um sistema online, acessado pelo navegador. Recursos específicos, integrações com equipamentos e o PDV Offline podem exigir configurações adicionais." },
  { q: "Funciona no celular?", a: "Sim. Você acessa pelo navegador do celular e consulta as informações do seu negócio." },
  { q: "Preciso de certificado digital?", a: "Para emitir documentos fiscais eletrônicos, você deve atender aos requisitos fiscais aplicáveis à sua empresa, incluindo certificado digital quando exigido. Consulte seu contador." },
  { q: "Funciona com leitor de código de barras?", a: "Sim. O sistema possui recursos de leitura de código de barras para agilizar a venda." },
  { q: "Funciona com balança?", a: "Sim, o DoisB Web possui integração com balanças. Verifique a compatibilidade do seu equipamento." },
  { q: "Funciona com impressora térmica?", a: "Consulte a compatibilidade do modelo da sua impressora e os requisitos de configuração antes de contratar." },
  { q: "Posso cadastrar funcionários?", a: "Sim. O sistema permite cadastrar usuários e definir perfis e permissões de acesso." },
  { q: "Posso emitir nota fiscal?", a: "Sim. Os dois planos incluem emissão de NF-e e NFC-e, mediante a configuração fiscal adequada." },
  { q: "Posso usar em mais de um computador?", a: "O DoisB Web é acessado pelo navegador e permite gerenciar usuários e permissões. Consulte as condições de acesso simultâneo do seu plano." },
  { q: "O sistema acompanha a Reforma Tributária?", a: "Sim. O DoisB Web já recebeu atualizações relacionadas à CBS e ao IBS e acompanha continuamente as mudanças fiscais." },
  { q: "Como funciona o teste grátis?", a: "Na contratação por cartão, você tem 5 dias grátis para conhecer o sistema." },
  { q: "Como cancelar? Existe fidelidade?", a: "Não existe fidelidade. Você pode solicitar o cancelamento a qualquer momento, conforme as condições da modalidade contratada." },
  { q: "Existem cobranças adicionais pelos recursos do plano?", a: "Os recursos apresentados no plano escolhido estão inclusos no valor da assinatura." },
  { q: "Como contrato o DoisB Web?", a: "Escolha seu plano, faça o cadastro pelo site e siga as orientações de ativação." },
]

// ---- Botão CTA reutilizável -------------------------------------------------

function Cta({ href, children, tone = "solid" }: { href: string; children: React.ReactNode; tone?: "solid" | "ghost" }) {
  const base = "inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5"
  return (
    <a
      href={href}
      className={
        tone === "solid"
          ? `${base} bg-[#059669] text-white shadow-lg shadow-emerald-950/30 hover:bg-emerald-500`
          : `${base} border border-white/25 bg-white/5 text-white backdrop-blur hover:bg-white/10`
      }
    >
      {children}
      <ArrowRight className="h-4 w-4" />
    </a>
  )
}

// ---- Calculadora de perdas (Seção 09 + apêndice) ---------------------------

const CAMPOS_PERDA = [
  { key: "vencidos", label: "Produtos vencidos", inicial: 150 },
  { key: "fiado", label: "Fiado não recebido", inicial: 200 },
  { key: "caixa", label: "Diferenças no caixa", inicial: 100 },
  { key: "estoque", label: "Outras perdas de estoque", inicial: 150 },
] as const

function CalculadoraPerdas() {
  const [valores, setValores] = useState<Record<string, number>>(
    Object.fromEntries(CAMPOS_PERDA.map((c) => [c.key, c.inicial]))
  )
  const mensal = Object.values(valores).reduce((a, b) => a + b, 0)
  const anual = mensal * 12
  const pctMensalidade = mensal > 0 ? (essencial.precoMensal / mensal) * 100 : null

  return (
    <div className="rounded-3xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-xl shadow-emerald-100/50">
      <p className="text-lg font-black text-slate-950">Quanto seu mercado pode estar perdendo?</p>
      <p className="mt-1 text-sm text-slate-500">Arraste e ajuste com a sua realidade. Valores iniciais ilustrativos.</p>

      <div className="mt-6 space-y-5">
        {CAMPOS_PERDA.map((c) => (
          <div key={c.key}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">{c.label}</span>
              <span className="font-bold text-slate-950">{BRL.format(valores[c.key])}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2000}
              step={25}
              value={valores[c.key]}
              onChange={(e) => setValores((v) => ({ ...v, [c.key]: Number(e.target.value) }))}
              className="mt-2 w-full accent-[#059669]"
            />
          </div>
        ))}
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#F8FAFC] p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Perda estimada / mês</p>
          <p className="mt-1 text-2xl font-black text-slate-950">{BRL.format(mensal)}</p>
        </div>
        <div className="rounded-2xl bg-[#F8FAFC] p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Em 12 meses</p>
          <p className="mt-1 text-2xl font-black text-rose-600">{BRL.format(anual)}</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700/80">Mensalidade DoisB Web Essencial</p>
            <p className="mt-0.5 text-xl font-black text-emerald-900">
              {BRL.format(essencial.precoMensal)}<span className="text-sm font-bold text-emerald-700">/mês</span>
            </p>
          </div>
          <div className="max-w-[12rem] text-right">
            <p className="text-3xl font-black leading-none text-emerald-700">
              {pctMensalidade !== null ? `${pctMensalidade.toFixed(1).replace(".", ",")}%` : "—"}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-emerald-800/80">
              {pctMensalidade !== null
                ? "é a parte das perdas estimadas que equivale à mensalidade do sistema."
                : "ajuste os valores acima para ver a comparação."}
            </p>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 border-t border-emerald-200/70 pt-3 text-xs text-emerald-900">
          <Sparkles className="h-4 w-4 shrink-0 text-emerald-700" /> Equivale a cerca de <strong>R$ 4,33 por dia</strong>.
        </p>
      </div>

      <div className="mt-5">
        <a href={cad("essencial", "mensal")} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#059669] px-6 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-500">
          Quero controlar meu mercado <ArrowRight className="h-4 w-4" />
        </a>
      </div>
      <p className="mt-3 text-center text-[11px] leading-snug text-slate-400">
        Simulação matemática ilustrativa. Não representa promessa de redução ou recuperação de perdas.
      </p>
    </div>
  )
}

// ---- Card de plano ----------------------------------------------------------

function PlanoCard({
  plano, descricao, features, prefixo, notaExtra, destaque, intervalo,
}: {
  plano: typeof essencial
  descricao: string
  features: string[]
  prefixo?: string
  notaExtra?: string
  destaque?: boolean
  intervalo: IntervaloCobranca
}) {
  const anual = intervalo === "anual" && !!plano.precoAnual
  const economia = plano.precoAnual ? plano.precoMensal * 12 - plano.precoAnual : 0
  const precoMes = anual ? plano.precoAnual! / 12 : plano.precoMensal

  return (
    <div className={`relative flex flex-col rounded-3xl border p-8 ${destaque ? "border-emerald-400 bg-emerald-50/60 ring-1 ring-emerald-400/50" : "border-slate-200 bg-white"}`}>
      {destaque && (
        <span className="absolute -top-3 left-8 rounded-full bg-[#059669] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
          Mais completo
        </span>
      )}
      <h3 className="text-xl font-black text-slate-950">{plano.nome}</h3>
      <p className="mt-1 text-sm text-slate-500">{descricao}</p>
      <div className="mt-5 flex items-end gap-1.5">
        <span className="text-4xl font-black text-slate-950">{BRL.format(precoMes)}</span>
        <span className="mb-1 text-sm text-slate-400">por mês</span>
      </div>
      {anual ? (
        <div className="mt-1 text-xs">
          <p className="text-slate-500">Cobrado {BRL.format(plano.precoAnual!)} à vista no ano</p>
          <p className="font-bold text-emerald-700">Economize {BRL.format(economia)} por ano</p>
        </div>
      ) : (
        <p className="mt-1 text-xs text-slate-500">
          cobrado mensalmente · no anual você economiza{" "}
          <span className="font-semibold text-emerald-700">{BRL.format(economia)}/ano</span>
        </p>
      )}
      <ul className="mt-6 space-y-2.5">
        {prefixo && <li className="text-sm font-semibold text-slate-700">{prefixo}</li>}
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            {f}
          </li>
        ))}
      </ul>
      {notaExtra && (
        <p className="mt-5 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-900">{notaExtra}</p>
      )}
      <a href={cad(plano.key, intervalo)} className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 ${destaque ? "bg-[#059669] text-white hover:bg-emerald-500" : "border border-emerald-500 text-emerald-700 hover:bg-emerald-50"}`}>
        Começar com {plano.nome} <ArrowRight className="h-4 w-4" />
      </a>
      <p className="mt-2 text-center text-xs text-slate-400">5 dias grátis no cartão</p>
    </div>
  )
}

// ---- Acordeão simples -------------------------------------------------------

function Accordion({ itens }: { itens: { q: string; a: string }[] }) {
  const [aberto, setAberto] = useState<number | null>(null)
  return (
    <div className="space-y-3">
      {itens.map((it, i) => {
        const open = aberto === i
        return (
          <div key={i} className={`rounded-2xl border transition-colors ${open ? "border-emerald-300 bg-emerald-50/40" : "border-slate-200 bg-white"}`}>
            <button onClick={() => setAberto(open ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
              <span className="text-sm font-semibold text-slate-900">{it.q}</span>
              <span className={`shrink-0 text-emerald-600 transition-transform ${open ? "rotate-45" : ""}`}>+</span>
            </button>
            {open && <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{it.a}</p>}
          </div>
        )
      })}
    </div>
  )
}

// ===========================================================================

export function DoisbWebMercadoLanding() {
  const [intervalo, setIntervalo] = useState<IntervaloCobranca>("mensal")
  const ehAnual = intervalo === "anual"

  return (
    <>
      {/* 01 — HERO */}
      <section id="inicio" className="relative overflow-hidden px-4 pt-32 pb-20 sm:px-6 lg:px-8" style={{ backgroundColor: DARK }}>
        <div className="absolute inset-0 opacity-70" style={{ background: "radial-gradient(ellipse 70% 55% at 50% -10%, rgba(52,211,153,0.28), transparent)" }} />
        <div className="relative mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <motion.span {...fadeUp(0)} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
                <Store className="h-3.5 w-3.5" />
                Sistema de gestão para mercados e minimercados
              </motion.span>
              <motion.h1 {...fadeUp(0.08)} className="mt-4 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl">
                Seu mercado vende todos os dias. Mas você sabe{" "}
                <span className="bg-gradient-to-r from-emerald-300 to-green-400 bg-clip-text text-transparent">quanto dinheiro realmente sobra?</span>
              </motion.h1>
              <motion.p {...fadeUp(0.16)} className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                Controle vendas, estoque, validade, fiado, caixa e notas fiscais em um único sistema.
                Descubra quanto seu mercado realmente lucra.
              </motion.p>
              <motion.span {...fadeUp(0.2)} className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Atualizado para a Reforma Tributária
              </motion.span>
              <motion.div {...fadeUp(0.24)} className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">A partir de</p>
                <p className="text-4xl font-black text-white">
                  {BRL.format(essencial.precoMensal)}
                  <span className="ml-1 text-base font-bold text-slate-400">/mês</span>
                </p>
              </motion.div>
              <motion.div {...fadeUp(0.3)} className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Cta href={cad("essencial", "mensal")}>Quero testar grátis por 5 dias</Cta>
                <Cta href="#planos" tone="ghost">Ver planos e preços</Cta>
              </motion.div>
              <motion.p {...fadeUp(0.36)} className="mt-4 text-sm text-emerald-300">
                Teste grátis no cartão • Sem fidelidade • Contratação online
              </motion.p>
              <motion.p {...fadeUp(0.42)} className="mt-6 border-t border-white/10 pt-5 text-xs font-medium text-slate-400">
                17 anos de experiência em TI &nbsp;·&nbsp; +120 sistemas instalados na trajetória &nbsp;·&nbsp; Atendimento em todo o Brasil
              </motion.p>
            </div>

            {/* Painel demonstrativo (componente real — não é print; swap por captura real depois) */}
            <motion.div {...fadeUp(0.2)} className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-emerald-500/20 to-green-500/5 blur-2xl" />
              <div className="relative rounded-2xl border border-white/10 bg-white p-5 shadow-2xl shadow-emerald-950/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#059669] text-white">
                      <LayoutDashboard className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-bold text-slate-900">Painel de gestão</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    Dados demonstrativos
                  </span>
                </div>

                <div className="mt-5 flex h-24 items-end gap-1.5">
                  {[38, 52, 45, 60, 55, 68, 62, 78, 70, 85, 76, 92].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-[#059669] to-[#34D399]" style={{ height: `${h}%` }} />
                  ))}
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <p className="text-[11px] text-slate-400">Vendas nos últimos 12 dias</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                    <TrendingUp className="h-3 w-3" /> +18%
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {[
                    { l: "Vendas no mês", v: "R$ 87.450,00" },
                    { l: "Resultado líquido", v: "R$ 12.850,00", pos: true },
                    { l: "Ticket médio", v: "R$ 42,80" },
                    { l: "Produtos cadastrados", v: "2.480" },
                  ].map((m) => (
                    <div key={m.l} className="rounded-xl bg-[#F8FAFC] p-3">
                      <p className="text-[11px] text-slate-500">{m.l}</p>
                      <p className={`mt-0.5 text-lg font-black ${m.pos ? "text-emerald-600" : "text-slate-900"}`}>{m.v}</p>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-center text-[11px] leading-snug text-slate-400">
                Conceito ilustrativo. Dados fictícios; a interface será substituída por uma captura real do DoisB Web.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 02 — DOR */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <motion.h2 {...fadeUp(0)} className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Trabalhar muito não deveria significar viver sem saber se está lucrando.
          </motion.h2>
          <motion.p {...fadeUp(0.08)} className="mt-5 text-lg leading-relaxed text-slate-600">
            Você abre o mercado cedo. Recebe fornecedores, repõe mercadorias, atende clientes, passa produtos no caixa,
            paga contas e resolve problemas o dia inteiro. Mas, no final do mês, algumas perguntas continuam sem resposta.
          </motion.p>
          <motion.ul {...fadeUp(0.14)} className="mt-7 space-y-3">
            {PERGUNTAS_DOR.map((p) => (
              <li key={p} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] px-4 py-3 text-slate-800">
                <span className="mt-0.5 font-black text-emerald-600">?</span>
                {p}
              </li>
            ))}
          </motion.ul>
          <motion.p {...fadeUp(0.2)} className="mt-7 text-lg font-bold text-slate-900">
            Faturar não é a mesma coisa que lucrar. E você merece saber o resultado de todo o esforço que coloca no seu negócio.
          </motion.p>
        </div>
      </section>

      {/* 03 — REFORMA TRIBUTÁRIA */}
      <section className="px-4 py-20 sm:px-6 lg:px-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="mx-auto max-w-5xl">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <motion.div {...fadeUp(0)}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1472B5]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1472B5]">
                <CalendarClock className="h-3.5 w-3.5" /> 2027: uma nova etapa da Reforma Tributária
              </span>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Seu mercado está preparado para as mudanças fiscais?
              </h2>
              <p className="mt-5 text-slate-600 leading-relaxed">
                Você já precisa cuidar dos fornecedores, dos funcionários, dos clientes, do estoque e das contas.
                Não deveria precisar se preocupar também com um sistema de gestão ultrapassado.
              </p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                Com o avanço da Reforma Tributária, contar com tecnologia atualizada se torna ainda mais importante.
                O DoisB Web acompanha as mudanças relacionadas à CBS e ao IBS e oferece os recursos necessários
                para organizar sua operação fiscal.
              </p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                Seu contador orienta. O DoisB Web oferece a tecnologia. E você continua focado no que realmente
                importa: administrar e desenvolver seu mercado.
              </p>
              <p className="mt-4 font-bold text-slate-900">
                Não espere os problemas aparecerem para modernizar sua gestão.
              </p>
              <div className="mt-7">
                <a href={cad("essencial", "mensal")} className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-7 py-3.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-500">
                  Quero preparar meu mercado <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
            <motion.div {...fadeUp(0.1)} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-bold text-slate-900">Com o DoisB Web, você conta com:</p>
              <ul className="mt-4 space-y-3">
                {[
                  "Atualizações contínuas relacionadas à Reforma Tributária",
                  "Recursos para emissão de NF-e e NFC-e",
                  "Cadastro de produtos com informações tributárias",
                  "Importação de XML das notas de fornecedores",
                  "Organização e envio de arquivos fiscais à contabilidade",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {f}
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                A Reforma Tributária do Consumo já está em transição. A partir de 1º de janeiro de 2027 começa uma nova
                etapa, com mudanças relacionadas à CBS e ao IBS — inclusive nas regras do Simples Nacional, conforme o
                cronograma legal.{" "}
                <a
                  href="https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/novembro/comite-gestor-do-simples-nacional-publica-novas-regras-para-o-simples-nacional-e-para-a-transicao-da-reforma-tributaria"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1472B5] underline underline-offset-2 hover:text-[#105a93]"
                >
                  Consultar a fonte oficial (gov.br)
                </a>
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 04 — APRESENTAÇÃO */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <motion.div {...fadeUp(0)} className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Conheça o DoisB Web.</h2>
            <p className="mt-4 text-slate-600">
              O sistema de gestão que conecta o caixa, o estoque, o financeiro e a operação fiscal do seu mercado.
              Chega de informações espalhadas em cadernos, planilhas e ferramentas soltas — tudo num lugar só, acessível pelo computador ou celular.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-3">
            {[
              { icon: ScanBarcode, t: "Venda.", d: "Agilize o caixa com leitores de código de barras, integre balanças e emita notas fiscais." },
              { icon: Boxes, t: "Controle.", d: "Acompanhe mercadorias, vencimentos, compras, despesas, fiado e movimentações financeiras." },
              { icon: PiggyBank, t: "Cresça.", d: "Entenda seus resultados e decida pelos números do negócio, não só pela intuição." },
            ].map((c, i) => (
              <motion.div key={c.t} {...fadeUp(0.06 + i * 0.08)} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#059669] to-emerald-700 text-white"><c.icon className="h-5 w-5" /></div>
                <h3 className="mt-4 text-lg font-black text-slate-950">{c.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{c.d}</p>
              </motion.div>
            ))}
          </div>

          <motion.p {...fadeUp(0.1)} className="mt-10 text-center font-mono text-sm tracking-wide text-emerald-700">
            DoisB Web &nbsp;·&nbsp; &lt;Venda. Controle. Cresça.&gt;
          </motion.p>

          {/* Demonstração — painéis ilustrativos de cada função (não é print) */}
          <motion.div {...fadeUp(0.05)} className="mt-16 text-center">
            <h3 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Veja cada parte do sistema funcionando.</h3>
            <p className="mx-auto mt-3 max-w-xl text-slate-500">Do caixa ao resultado do mês — cada tela com dados demonstrativos.</p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* 01 — Frente de caixa */}
            <motion.figure {...fadeUp(0.05)} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-[#F8FAFC] px-4 py-2.5">
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><ScanBarcode className="h-4 w-4 text-[#059669]" /> Frente de caixa</p>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">Demo</span>
              </div>
              <div className="p-4">
                <div className="space-y-2.5">
                  {[
                    ["Refrigerante 2L", "2 × R$ 8,90", "R$ 17,80"],
                    ["Arroz 5kg", "1 × R$ 24,90", "R$ 24,90"],
                    ["Pão de forma", "3 × R$ 6,50", "R$ 19,50"],
                    ["Leite integral 1L", "6 × R$ 4,80", "R$ 28,80"],
                  ].map(([n, q, t]) => (
                    <div key={n} className="flex items-baseline justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate text-slate-800">{n}</p>
                        <p className="text-[11px] text-slate-400">{q}</p>
                      </div>
                      <span className="shrink-0 font-semibold text-slate-900">{t}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-sm text-slate-500">4 itens</span>
                  <span className="text-lg font-black text-slate-900">Total R$ 91,00</span>
                </div>
                <div className="mt-3 rounded-lg bg-[#059669] py-2 text-center text-sm font-bold text-white">Finalizar venda (F2)</div>
              </div>
            </motion.figure>

            {/* 02 — Estoque e validade */}
            <motion.figure {...fadeUp(0.12)} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-[#F8FAFC] px-4 py-2.5">
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><Boxes className="h-4 w-4 text-[#059669]" /> Estoque e validade</p>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">Demo</span>
              </div>
              <div className="p-4">
                <div className="space-y-2.5">
                  {[
                    ["Iogurte morango", "48 un", "vence 12/12", "warn"],
                    ["Presunto fatiado", "8 kg", "vence 05/12", "danger"],
                    ["Queijo mussarela", "12 kg", "20/01/27", "ok"],
                    ["Biscoito recheado", "120 un", "10/2027", "ok"],
                  ].map(([n, qt, val, s]) => (
                    <div key={n} className="flex items-center justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate text-slate-800">{n}</span>
                      <span className="shrink-0 text-xs text-slate-400">{qt}</span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${s === "danger" ? "bg-rose-50 text-rose-600" : s === "warn" ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-700"}`}>{val}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">2 produtos exigem atenção nos próximos 7 dias.</p>
              </div>
            </motion.figure>

            {/* 03 — Controle de fiado */}
            <motion.figure {...fadeUp(0.05)} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-[#F8FAFC] px-4 py-2.5">
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><HandCoins className="h-4 w-4 text-[#059669]" /> Controle de fiado</p>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">Demo</span>
              </div>
              <div className="p-4">
                <div className="space-y-2.5">
                  {[
                    ["Maria Souza", "vence 05/12", "R$ 85,40", "ok"],
                    ["João Pereira", "vencido", "R$ 142,00", "danger"],
                    ["Ana Lima", "vence 10/12", "R$ 37,90", "ok"],
                    ["Carlos Dias", "vence 15/12", "R$ 210,50", "ok"],
                  ].map(([n, d, v, s]) => (
                    <div key={n} className="flex items-baseline justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate text-slate-800">{n}</p>
                        <p className={`text-[11px] ${s === "danger" ? "font-semibold text-rose-600" : "text-slate-400"}`}>{d}</p>
                      </div>
                      <span className="shrink-0 font-semibold text-slate-900">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-sm text-slate-500">A receber</span>
                  <span className="text-lg font-black text-slate-900">R$ 475,80</span>
                </div>
              </div>
            </motion.figure>

            {/* 04 — Resultado financeiro (DRE) */}
            <motion.figure {...fadeUp(0.12)} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-[#F8FAFC] px-4 py-2.5">
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><PiggyBank className="h-4 w-4 text-[#059669]" /> Resultado financeiro (DRE)</p>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">Demo</span>
              </div>
              <div className="p-4">
                <div className="space-y-2 text-sm">
                  {[
                    ["Receita bruta", "R$ 87.450,00", "slate"],
                    ["(−) Custo das mercadorias", "− R$ 58.900,00", "muted"],
                    ["(−) Despesas", "− R$ 15.700,00", "muted"],
                  ].map(([l, v, tone]) => (
                    <div key={l} className="flex items-center justify-between gap-3">
                      <span className={tone === "muted" ? "text-slate-500" : "text-slate-700"}>{l}</span>
                      <span className={`font-semibold ${tone === "muted" ? "text-slate-500" : "text-slate-900"}`}>{v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2.5">
                  <span className="text-sm font-bold text-emerald-900">= Resultado líquido</span>
                  <span className="text-lg font-black text-emerald-700">R$ 12.850,00</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Margem líquida</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600"><TrendingUp className="h-3.5 w-3.5" /> 14,7%</span>
                </div>
              </div>
            </motion.figure>
          </div>

          <p className="mt-6 text-center text-[11px] leading-snug text-slate-400">
            Referências visuais ilustrativas, com dados fictícios. Serão substituídas por capturas reais do DoisB Web preenchidas com dados demonstrativos.
          </p>
        </div>
      </section>

      {/* 05 — O QUE VOCÊ ORGANIZA NA PRÁTICA */}
      <section className="px-4 py-20 sm:px-6 lg:px-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="mx-auto max-w-4xl">
          <motion.div {...fadeUp(0)} className="text-center">
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Veja o que você organiza com o DoisB Web.</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">Em poucos minutos por dia, toda a rotina do seu mercado num único sistema.</p>
          </motion.div>

          <motion.ul {...fadeUp(0.08)} className="mt-10 grid gap-3 sm:grid-cols-2">
            {[
              "Registrar uma venda e emitir uma nota fiscal",
              "Importar a nota de um fornecedor pelo XML",
              "Acompanhar o estoque e a validade das mercadorias",
              "Controlar o fiado dos seus clientes",
              "Consultar os indicadores financeiros do negócio",
              "Continuar vendendo mesmo sem internet (plano Standard)",
            ].map((f) => (
              <li key={f} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> {f}
              </li>
            ))}
          </motion.ul>

          <motion.div {...fadeUp(0.14)} className="mt-9 text-center">
            <a href={cad("essencial", "mensal")} className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-7 py-3.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-500">
              Quero testar grátis <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 06 — BENEFÍCIOS */}
      <section id="funcionalidades" className="scroll-mt-20 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <motion.h2 {...fadeUp(0)} className="mx-auto max-w-2xl text-center text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Tudo o que seu mercado precisa para funcionar melhor.
          </motion.h2>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFICIOS.map((b, i) => (
              <motion.div key={b.t} {...fadeUp(0.04 + (i % 3) * 0.07)} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 transition-all hover:border-emerald-300 hover:bg-white hover:shadow-lg hover:shadow-emerald-100/60">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#059669] to-emerald-700 text-white"><b.icon className="h-5 w-5" /></div>
                <h3 className="mt-4 font-black text-slate-950">{b.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{b.d}</p>
              </motion.div>
            ))}
          </div>
          <motion.div {...fadeUp(0.1)} className="mt-10 text-center">
            <a href={cad("essencial", "mensal")} className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-7 py-3.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-500">
              Quero ter meu mercado sob controle <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 06b — GESTÃO NO CELULAR (seção horizontal com mockup) */}
      <section className="px-4 py-20 sm:px-6 lg:px-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div {...fadeUp(0)}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1472B5]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1472B5]">
                <Smartphone className="h-3.5 w-3.5" /> Gestão no bolso
              </span>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Acompanhe seu mercado de qualquer lugar.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-slate-600">
                Você não precisa ficar atrás do balcão o dia inteiro pra saber como vai o negócio. Veja vendas, caixa e
                indicadores pelo celular — em casa, no fornecedor ou resolvendo a vida.
              </p>
              <ul className="mt-6 space-y-2.5">
                {["Vendas e caixa do dia em tempo real", "Produtos vencendo e estoque baixo", "Resultado do mês na palma da mão"].map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-slate-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {f}</li>
                ))}
              </ul>
            </motion.div>

            {/* Mockup de celular (ilustrativo) */}
            <motion.div {...fadeUp(0.15)} className="flex justify-center">
              <div className="relative w-[250px]">
                <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-emerald-500/15 to-green-500/5 blur-2xl" />
                <div className="relative rounded-[2.4rem] border-[7px] border-slate-900 bg-slate-900 shadow-2xl">
                  <div className="overflow-hidden rounded-[1.9rem] bg-white">
                    <div className="relative bg-[#071D16] px-4 pb-3 pt-3">
                      <div className="absolute left-1/2 top-1.5 h-1.5 w-16 -translate-x-1/2 rounded-full bg-white/20" />
                      <p className="mt-2 text-[11px] font-bold text-white">DoisB Web</p>
                      <p className="text-[9px] text-emerald-300/80">Seu mercado · hoje</p>
                    </div>
                    <div className="space-y-2.5 p-3">
                      <div className="rounded-xl bg-[#059669] p-3 text-white">
                        <p className="text-[10px] text-emerald-50/90">Vendas de hoje</p>
                        <p className="text-xl font-black">R$ 3.280,00</p>
                      </div>
                      <div className="flex h-14 items-end gap-1 rounded-xl bg-[#F8FAFC] p-2">
                        {[40, 55, 48, 62, 70, 58, 82].map((h, i) => (
                          <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-[#059669] to-[#34D399]" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                          <p className="text-[9px] text-slate-500">Ticket médio</p>
                          <p className="text-sm font-black text-slate-900">R$ 42,80</p>
                        </div>
                        <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                          <p className="text-[9px] text-slate-500">No caixa</p>
                          <p className="text-sm font-black text-slate-900">R$ 1.120</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
          <p className="mt-8 text-center text-[11px] text-slate-400">
            Conceito ilustrativo, com dados fictícios. A interface real do DoisB Web funciona no computador e no celular.
          </p>
        </div>
      </section>

      {/* 07 — PDV OFFLINE */}
      <section className="relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8" style={{ backgroundColor: DARK }}>
        <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(ellipse 60% 50% at 80% 20%, rgba(52,211,153,0.22), transparent)" }} />
        <div className="relative mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div {...fadeUp(0)}>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <WifiOff className="h-3.5 w-3.5" /> PDV Offline · Plano Standard
              </span>
              <h2 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
                A internet caiu? Seu mercado não precisa parar.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-slate-300">
                Imagine um sábado de movimento: clientes na fila, carrinhos cheios e, de repente, a conexão cai.
                Com o <strong className="text-white">PDV Offline do DoisB Web Standard</strong>, você continua registrando vendas
                mesmo durante a interrupção. Quando a internet volta, o sistema sincroniza as informações.
              </p>
              <ul className="mt-6 space-y-2.5">
                {["Continue atendendo seus clientes", "Reduza interrupções na operação", "Não dependa de uma conexão constante"].map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-slate-200"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> {f}</li>
                ))}
              </ul>
              <div className="mt-8">
                <Cta href={cad("standard", intervalo)}>Conhecer o plano Standard</Cta>
              </div>
              <p className="mt-4 text-xs leading-snug text-slate-400">
                Recurso exclusivo do plano Standard, mediante configuração adequada. Pagamentos e emissão fiscal em contingência
                sujeitos às condições aplicáveis.
              </p>
            </motion.div>

            {/* Demonstração visual do fluxo offline */}
            <motion.div {...fadeUp(0.15)} className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-emerald-500/15 to-green-500/5 blur-2xl" />
              <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-white">Status do caixa</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-300">
                    <WifiOff className="h-3.5 w-3.5" /> Sem internet
                  </span>
                </div>
                <div className="mt-6">
                  {[
                    { icon: WifiOff, t: "Internet caiu", d: "A conexão do mercado caiu às 11h20.", bg: "bg-rose-500/20 text-rose-300" },
                    { icon: ScanBarcode, t: "Vendas continuam", d: "3 vendas registradas direto no PDV offline.", bg: "bg-emerald-500/20 text-emerald-300" },
                    { icon: RefreshCw, t: "Dados sincronizados", d: "Tudo enviado sozinho quando a internet voltou.", bg: "bg-emerald-500/20 text-emerald-300" },
                  ].map((s, i, arr) => (
                    <div key={s.t} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-full ${s.bg}`}><s.icon className="h-4 w-4" /></div>
                        {i < arr.length - 1 && <div className="my-1 w-px flex-1 bg-white/10" />}
                      </div>
                      <div className="pb-5">
                        <p className="text-sm font-bold text-white">{s.t}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{s.d}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 08 — PARA QUEM É */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <motion.h2 {...fadeUp(0)} className="text-center text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            O DoisB Web foi pensado para negócios como o seu.
          </motion.h2>
          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PARA_QUEM.map((p, i) => (
              <motion.div key={p} {...fadeUp(0.03 + (i % 2) * 0.06)} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] px-4 py-3">
                <Store className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <span className="text-slate-800">{p}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 09 — ARGUMENTO RACIONAL + CALCULADORA */}
      <section className="px-4 py-20 sm:px-6 lg:px-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <motion.div {...fadeUp(0)}>
              <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Quanto custa continuar sem controle?</h2>
              <p className="mt-5 text-slate-600 leading-relaxed">
                Um produto vencido aqui. Uma venda fiada esquecida ali. Uma diferença no caixa. Mercadoria comprada em excesso.
                Pequenas perdas passam despercebidas isoladas — mas, somadas no mês, podem representar um valor significativo.
              </p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                A pergunta não é só quanto custa um sistema. É <strong className="text-slate-900">quanto pode estar custando a falta de controle.</strong>
              </p>
              <p className="mt-4 text-xs text-slate-400">Valores em simulação ilustrativa, sem promessa de economia ou resultado financeiro.</p>
            </motion.div>
            <motion.div {...fadeUp(0.1)}>
              <CalculadoraPerdas />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 10 — OFERTA E PLANOS */}
      <section id="planos" className="scroll-mt-20 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <motion.div {...fadeUp(0)} className="text-center">
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Escolha o plano ideal para o seu mercado.</h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-500">Sem fidelidade. Sem cobranças adicionais pelos recursos inclusos no plano escolhido.</p>

            <div className="mt-8 inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-1">
              <button onClick={() => setIntervalo("mensal")} className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${!ehAnual ? "bg-[#059669] text-white" : "text-slate-500 hover:text-slate-900"}`}>Mensal</button>
              <button onClick={() => setIntervalo("anual")} className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${ehAnual ? "bg-[#059669] text-white" : "text-slate-500 hover:text-slate-900"}`}>Anual <span className="text-emerald-600">−10%</span></button>
            </div>
          </motion.div>

          <motion.div {...fadeUp(0.1)} className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PlanoCard
              plano={essencial}
              descricao="Para mercados que precisam organizar a gestão."
              features={ESSENCIAL_SIMPLES}
              intervalo={intervalo}
            />
            <PlanoCard
              plano={standard}
              descricao="Para mercados que precisam de mais continuidade operacional."
              features={STANDARD_SIMPLES}
              prefixo="Tudo do Essencial, mais:"
              notaExtra="Por cerca de R$ 2 a mais por dia, você leva também o PDV Offline e os demais recursos do Standard."
              destaque
              intervalo={intervalo}
            />
          </motion.div>

          {/* Lista completa — expansível, pra não poluir a decisão */}
          <motion.div {...fadeUp(0.14)} className="mx-auto mt-8 max-w-3xl">
            <details className="group rounded-2xl border border-slate-200 bg-[#F8FAFC] px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-slate-800">
                Ver a lista completa de funcionalidades
                <span className="text-lg text-emerald-600 transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Essencial</p>
                  <ul className="mt-3 space-y-2">
                    {FEATURES_ESSENCIAL.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-slate-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {f}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Standard — tudo do Essencial, mais</p>
                  <ul className="mt-3 space-y-2">
                    {FEATURES_STANDARD.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-slate-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </details>
          </motion.div>

          <motion.p {...fadeUp(0.18)} className="mt-8 text-center text-sm text-slate-500">
            Nos dois planos: armazenamento na nuvem, atualizações contínuas, central de tutoriais, assistente de IA especializado e
            suporte humano pelo WhatsApp. Comece hoje com <strong className="text-slate-800">5 dias grátis</strong> na contratação por cartão.
          </motion.p>
          <motion.p {...fadeUp(0.2)} className="mt-2 text-center text-xs text-slate-400">
            Diferença entre planos calculada sobre um mês de 30 dias. Plano anual cobrado à vista, com 10% de desconto.
          </motion.p>
        </div>
      </section>

      {/* 11 — TESTE GRÁTIS */}
      <section className="px-4 py-20 sm:px-6 lg:px-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="mx-auto max-w-3xl text-center">
          <motion.h2 {...fadeUp(0)} className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Experimente antes de decidir.</motion.h2>
          <motion.p {...fadeUp(0.08)} className="mt-5 text-slate-600">
            Você não precisa confiar só no que estamos dizendo. Contrate pelo site, acesse o DoisB Web e explore os recursos do plano escolhido.
            Na contratação por cartão, você tem 5 dias grátis para conhecer o sistema.
          </motion.p>
          <motion.div {...fadeUp(0.12)} className="mt-7 flex flex-wrap justify-center gap-3">
            {["Sem fidelidade", "Cancelamento a qualquer momento", "Contratação online", "Preços transparentes"].map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700"><Check className="h-4 w-4" /> {t}</span>
            ))}
          </motion.div>
          <motion.div {...fadeUp(0.16)} className="mt-8">
            <a href={cad("essencial", "mensal")} className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-7 py-3.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-500">
              Quero meus 5 dias grátis <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 12 — SUPORTE */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <motion.div {...fadeUp(0)} className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1472B5]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1472B5]">
              Tecnologia inteligente · Atendimento humano
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Contrate sozinho. Mas não fique sozinho.</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Somos uma empresa familiar. A gente acredita que a inteligência artificial deve <strong className="text-slate-800">facilitar</strong> o
              atendimento — e não afastar você das pessoas.
            </p>
          </motion.div>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {[
              { icon: Bot, tag: "Assistente de IA · 24h", q: "Precisa tirar uma dúvida à noite?", a: "Nosso assistente especializado no DoisB Web está disponível 24 horas, direto no site." },
              { icon: BookOpen, tag: "Central de tutoriais", q: "Quer aprender um recurso novo?", a: "Consulte nossa central de tutoriais e aprenda no seu próprio ritmo." },
              { icon: MessageCircle, tag: "Atendimento humano", q: "Precisa falar com alguém de verdade?", a: "Nossa equipe atende pelo WhatsApp, de segunda a sexta, das 8h às 12h e das 13h30 às 18h." },
            ].map((c, i) => (
              <motion.div key={c.q} {...fadeUp(0.05 + i * 0.08)} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1472B5]/10 text-[#1472B5]"><c.icon className="h-4 w-4" /></div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{c.tag}</span>
                </div>
                <h3 className="mt-4 font-black text-slate-950">{c.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{c.a}</p>
              </motion.div>
            ))}
          </div>
          <motion.p {...fadeUp(0.1)} className="mx-auto mt-8 max-w-2xl text-center text-slate-600">
            Aqui, tecnologia e atendimento humano trabalham juntos.
          </motion.p>
          <motion.p {...fadeUp(0.14)} className="mt-3 text-center text-lg font-bold text-slate-900">
            Tecnologia de nível mundial. Atendimento de vizinho.
          </motion.p>
        </div>
      </section>

      {/* 13 — AUTORIDADE / FUNDADORES */}
      <section className="px-4 py-20 sm:px-6 lg:px-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-3xl text-center">
            <motion.span {...fadeUp(0)} className="inline-flex items-center gap-1.5 rounded-full bg-[#1472B5]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1472B5]">
              <Users2 className="h-3.5 w-3.5" /> Empresa familiar · Rio Grande do Sul
            </motion.span>
            <motion.h2 {...fadeUp(0.06)} className="mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Por trás do DoisB, existem dois Barth.
            </motion.h2>
            <motion.p {...fadeUp(0.12)} className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Pai e filha unidos pela paixão por tecnologia, inovação e pelo desejo de construir um legado familiar.
              O nome nasceu da nossa própria família — Dois Barth.
            </motion.p>
            <motion.p {...fadeUp(0.18)} className="mt-6 text-xl font-black text-slate-950">
              Somos os Barth. Somos a DoisB.
            </motion.p>
          </div>

          <motion.div {...fadeUp(0.22)} className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { n: "17 anos", l: "de experiência em TI" },
              { n: "+120", l: "sistemas instalados na trajetória" },
              { n: "Brasil", l: "atendimento online no país todo" },
              { n: "Família", l: "pai e filha, dois Barth" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
                <p className="text-2xl font-black text-[#059669]">{s.n}</p>
                <p className="mt-1 text-xs leading-snug text-slate-500">{s.l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 14 — COMPARAÇÃO */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <motion.h2 {...fadeUp(0)} className="text-center text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Sua gestão pode ser diferente a partir de hoje.
          </motion.h2>
          <motion.div {...fadeUp(0.08)} className="mt-10 overflow-hidden rounded-2xl border border-slate-200">
            <div className="grid grid-cols-2 bg-slate-900 text-sm font-bold text-white">
              <div className="px-5 py-3">Gestão improvisada</div>
              <div className="px-5 py-3 bg-[#059669]">Com o DoisB Web</div>
            </div>
            {COMPARACAO.map(([a, b], i) => (
              <div key={a} className={`grid grid-cols-2 text-sm ${i % 2 ? "bg-[#F8FAFC]" : "bg-white"}`}>
                <div className="flex items-center gap-2 px-5 py-3 text-slate-500"><Scale className="h-4 w-4 shrink-0 text-slate-300" /> {a}</div>
                <div className="flex items-center gap-2 px-5 py-3 font-medium text-slate-900"><Check className="h-4 w-4 shrink-0 text-emerald-600" /> {b}</div>
              </div>
            ))}
          </motion.div>
          <motion.p {...fadeUp(0.12)} className="mt-6 text-center text-slate-600">
            Você não precisa continuar fazendo tudo igual só porque sempre foi assim. Existe uma maneira mais organizada de administrar o seu mercado.
          </motion.p>
        </div>
      </section>

      {/* 15 — OBJEÇÕES */}
      <section className="px-4 py-20 sm:px-6 lg:px-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="mx-auto max-w-3xl">
          <motion.h2 {...fadeUp(0)} className="text-center text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Ainda tem dúvidas sobre mudar sua gestão?</motion.h2>
          <motion.div {...fadeUp(0.08)} className="mt-10"><Accordion itens={OBJECOES} /></motion.div>
        </div>
      </section>

      {/* 16 — FAQ */}
      <section id="duvidas" className="scroll-mt-20 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <motion.div {...fadeUp(0)} className="text-center">
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Perguntas frequentes</h2>
            <p className="mt-3 text-slate-500">Tudo o que você precisa saber antes de contratar.</p>
          </motion.div>
          <motion.div {...fadeUp(0.08)} className="mt-10"><Accordion itens={FAQ} /></motion.div>
        </div>
      </section>

      {/* 17 — FECHAMENTO */}
      <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8" style={{ backgroundColor: DARK }}>
        <div className="absolute inset-0 opacity-70" style={{ background: "radial-gradient(ellipse 70% 60% at 50% 110%, rgba(52,211,153,0.25), transparent)" }} />
        <div className="relative mx-auto max-w-3xl text-center">
          <motion.h2 {...fadeUp(0)} className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Seu mercado merece crescer sem perder o controle.
          </motion.h2>
          <motion.p {...fadeUp(0.08)} className="mt-6 text-lg leading-relaxed text-slate-300">
            Comece o dia sabendo o que tem em estoque. Atenda com mais agilidade. Acompanhe quem precisa pagar.
            Identifique os produtos que dão mais lucro. E chegue ao fim do mês com clareza sobre o resultado do seu trabalho.
          </motion.p>
          <motion.p {...fadeUp(0.14)} className="mt-6 text-lg font-bold text-white">
            A Reforma Tributária está avançando. Seu negócio também pode avançar.
          </motion.p>
          <motion.div {...fadeUp(0.2)} className="mt-9 flex justify-center">
            <Cta href={cad("essencial", "mensal")}>Quero testar grátis por 5 dias</Cta>
          </motion.div>
          <motion.p {...fadeUp(0.26)} className="mt-5 text-sm text-emerald-300">
            A partir de {BRL.format(essencial.precoMensal)} por mês · 5 dias grátis no cartão · Sem fidelidade
          </motion.p>
          <motion.p {...fadeUp(0.32)} className="mt-10 text-sm font-semibold text-slate-400">
            Tecnologia de nível mundial. Atendimento de vizinho.
          </motion.p>
          <motion.p {...fadeUp(0.36)} className="mt-2 font-mono text-sm tracking-wide text-emerald-300/90">
            &lt;Venda. Controle. Cresça.&gt;
          </motion.p>
        </div>
      </section>

      {/* Barra fixa de contratação — somente mobile (campanhas de redes sociais) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(2,6,23,0.08)] backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            <p className="text-sm font-black text-slate-950">
              A partir de {BRL.format(essencial.precoMensal)}<span className="text-xs font-bold text-slate-400">/mês</span>
            </p>
            <p className="text-[10px] text-slate-400">No cartão · Sem fidelidade</p>
          </div>
          <a
            href={cad("essencial", "mensal")}
            className="shrink-0 rounded-full bg-[#059669] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
          >
            Testar grátis
          </a>
        </div>
      </div>
    </>
  )
}
