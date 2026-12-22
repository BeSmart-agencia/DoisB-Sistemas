"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import { motion, useScroll, useTransform } from "framer-motion"
import {
  ArrowRight, Check, Crown, MapPin, Wrench,
  Store, ShoppingBasket, Workflow, Calculator,
  Package, Wallet, Users, Database, TrendingDown, WifiOff, RefreshCw, FileText,
  Target, Compass, Headphones, ShieldCheck, Scale, Handshake,
  Search, Lightbulb, PlayCircle, Settings2, ClipboardList, GraduationCap,
  Monitor, Share2, AlertTriangle, ChevronDown, Shirt, Cookie, CalendarCheck,
  UtensilsCrossed, Code2, BadgeCheck, CalendarClock,
} from "lucide-react"

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
})

const stagger = (delay = 0) => ({
  initial: "hidden",
  whileInView: "show",
  viewport: { once: true, margin: "-60px" },
  transition: { staggerChildren: 0.09, delayChildren: delay },
})

const staggerItem = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
}

const hoverLift = "transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"

// Links externos antigos apontando para /#planos continuam funcionando.
function HashRedirect() {
  useEffect(() => {
    if (window.location.hash === "#planos") window.location.replace("/doisb-web#planos")
  }, [])
  return null
}

// -----------------------------------------------------------------------------
// Dados das seções
// -----------------------------------------------------------------------------

const SITUACOES = [
  { icon: Package, texto: "O estoque não bate." },
  { icon: Wallet, texto: "O caixa precisa ser conferido manualmente." },
  { icon: Users, texto: "A equipe depende do dono para resolver tudo." },
  { icon: Database, texto: "Os dados ficam espalhados em vários lugares." },
  { icon: TrendingDown, texto: "O sistema atual não acompanha o crescimento." },
  { icon: WifiOff, texto: "A internet cai e a operação fica parada." },
  { icon: RefreshCw, texto: "A empresa precisa trocar de sistema, mas teme interromper as vendas." },
  { icon: FileText, texto: "As mudanças tributárias exigem preparação, mas ninguém sabe por onde começar." },
]

const APRESENTACAO_LISTA = [
  "escolher a solução adequada",
  "organizar a operação",
  "configurar o sistema",
  "importar ou migrar dados quando aplicável",
  "treinar a equipe",
  "testar os processos",
  "contar com suporte depois da implantação",
]

const ETAPAS = [
  { n: "01", icon: Search, titulo: "Entender", texto: "Conhecemos tua operação, teus processos e os principais gargalos." },
  { n: "02", icon: Lightbulb, titulo: "Indicar", texto: "Apresentamos a solução mais adequada ao momento da empresa." },
  { n: "03", icon: PlayCircle, titulo: "Demonstrar", texto: "Mostramos os recursos relacionados à rotina real do negócio." },
  { n: "04", icon: Settings2, titulo: "Configurar", texto: "Ajustamos o sistema conforme o escopo definido." },
  { n: "05", icon: ClipboardList, titulo: "Organizar", texto: "Avaliamos cadastros, dados e informações necessárias." },
  { n: "06", icon: GraduationCap, titulo: "Treinar", texto: "Preparamos a equipe para utilizar os principais fluxos." },
  { n: "07", icon: Handshake, titulo: "Acompanhar", texto: "Seguimos próximos durante a entrada em operação e os primeiros usos." },
]

const BENEFICIOS = [
  { icon: Target, titulo: "Sistema adequado", texto: "A indicação considera a realidade da tua operação, não apenas o produto mais completo." },
  { icon: Compass, titulo: "Implantação acompanhada", texto: "Tu não precisa descobrir sozinho como configurar, organizar e começar a usar o sistema." },
  { icon: Headphones, titulo: "Atendimento humano", texto: "Fala com uma equipe próxima pelo WhatsApp, sem depender exclusivamente de canais impessoais." },
  { icon: ShieldCheck, titulo: "Menos improviso", texto: "A organização de dados, processos e responsabilidades reduz a dependência de controles paralelos." },
  { icon: Scale, titulo: "Preparação responsável", texto: "Apoiamos a parte operacional e tecnológica, respeitando o papel do contador nas decisões tributárias." },
  { icon: Handshake, titulo: "Relacionamento de longo prazo", texto: "A DoisB busca continuar próxima depois da venda, ajudando tua empresa a evoluir com o sistema." },
]

const CAMADAS = [
  { icon: Monitor, titulo: "Sistema", texto: "Recursos para vender, controlar estoque, emitir documentos, acompanhar o financeiro e analisar a operação." },
  { icon: Share2, titulo: "Organização", texto: "Configuração, cadastros, processos, treinamento e preparação da equipe." },
  { icon: Headphones, titulo: "Atendimento", texto: "Uma equipe próxima para orientar, esclarecer dúvidas e acompanhar a evolução do uso." },
]

const REFORMA_LISTA = [
  "organizar cadastros",
  "revisar informações dos produtos",
  "configurar o sistema",
  "testar documentos",
  "preparar a equipe",
  "identificar pendências",
  "alinhar a operação com o contador",
  "acompanhar as atualizações dos produtos",
]

const SEGMENTOS = [
  { icon: ShoppingBasket, nome: "Mercados de bairro" },
  { icon: Store, nome: "Varejo" },
  { icon: Shirt, nome: "Vestuário e calçados" },
  { icon: Cookie, nome: "Empórios e padarias" },
  { icon: Wrench, nome: "Oficinas" },
  { icon: Settings2, nome: "Assistências técnicas" },
  { icon: CalendarCheck, nome: "Prestadores de serviço" },
  { icon: UtensilsCrossed, nome: "Food service" },
]

const SOBRE_LISTA = [
  "falar com clareza",
  "indicar o que realmente faz sentido",
  "explicar limites e responsabilidades",
  "acompanhar a implantação",
  "manter um atendimento próximo",
]

const CONTEUDOS = [
  { tag: "DoisB Web Standard", titulo: "PDV Offline para continuar vendendo quando a conexão cair.", href: "/doisb-web", cor: "bg-blue-700" },
  { tag: "Reforma Tributária", titulo: "O que organizar no sistema e na operação antes da mudança.", href: "/calculadora-reforma", cor: "bg-slate-950" },
  { tag: "Atendimento DoisB", titulo: "Quem configura o sistema também acompanha quando tu precisa.", href: "/suporte", cor: "bg-slate-950" },
  { tag: "Catálogo Digital", titulo: "Uma vitrine online para apresentar teus produtos.", href: "/doisb-web", cor: "bg-blue-700" },
]

const PROVAS = [
  { icon: Users, texto: "Empresa familiar" },
  { icon: Monitor, texto: "Atendimento online em todo o Brasil" },
  { icon: MapPin, texto: "Atendimento presencial na região" },
  { icon: Code2, texto: "Desenvolvimento próprio" },
  { icon: BadgeCheck, texto: "Revenda oficial de plataformas consolidadas" },
  { icon: Headphones, texto: "Suporte humano" },
  { icon: Compass, texto: "Implantação acompanhada" },
]

const FAQS = [
  { q: "Como saber qual sistema é melhor para minha empresa?", a: "A escolha depende da operação, dos processos, dos canais de venda, do número de lojas, da equipe e dos recursos necessários. A DoisB entende o cenário antes de indicar uma solução." },
  { q: "O produto mais caro é sempre melhor?", a: "Não. O melhor sistema é aquele que atende à operação sem obrigar a empresa a pagar por recursos que não vai usar." },
  { q: "A DoisB faz a implantação?", a: "A empresa pode apoiar configuração, organização, migração ou importação quando aplicável, treinamento e entrada em operação, conforme o escopo definido." },
  { q: "A DoisB faz a migração dos dados?", a: "A migração ou importação pode ser avaliada conforme o sistema de origem, o formato e a qualidade dos dados." },
  { q: "A DoisB substitui o contador?", a: "Não. A DoisB apoia a tecnologia e a operação. O contador orienta e valida as informações tributárias." },
  { q: "Vocês atendem empresas fora do Rio Grande do Sul?", a: "O atendimento online é nacional. O atendimento presencial está concentrado na região da empresa." },
  { q: "Posso falar pelo WhatsApp?", a: "Sim. O WhatsApp é um dos canais de atendimento comercial e suporte da DoisB, conforme o produto e as condições contratadas." },
  { q: "Vocês oferecem outros produtos?", a: "Sim. Além do DoisB Web e do ZWeb, a home pode direcionar para outros produtos e serviços disponíveis no portfólio." },
]

const WA_LINK = "https://wa.me/5551992622787?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20DoisB%20e%20quero%20saber%20mais."

// -----------------------------------------------------------------------------

export function HomeInstitucional() {
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] })
  const blobY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, 40])
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.3])

  return (
    <>
      <HashRedirect />

      {/* 1. HERO */}
      <section ref={heroRef} className="relative overflow-hidden bg-slate-950 pt-36 pb-24 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="absolute inset-0 opacity-50"
          style={{ background: "radial-gradient(ellipse 70% 50% at 50% -10%, rgba(16,185,129,0.28), transparent)", y: blobY }}
        />
        <motion.div style={{ y: heroTextY, opacity: heroOpacity }} className="relative mx-auto max-w-4xl text-center">
          <motion.p {...fadeUp(0)} className="mb-5 font-mono text-xs tracking-widest text-emerald-300/80 sm:text-sm">
            &lt;Venda. Controle. Cresça.&gt;
          </motion.p>
          <motion.h1 {...fadeUp(0.1)} className="text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            O sistema certo para organizar
            <br />
            <span className="bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">a operação da tua empresa.</span>
          </motion.h1>
          <motion.p {...fadeUp(0.2)} className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            A DoisB ajuda pequenos e médios negócios a vender, controlar e crescer com mais clareza —
            combinando tecnologia robusta, implantação acompanhada e atendimento humano.
          </motion.p>
          <motion.div {...fadeUp(0.3)} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <motion.a
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href={WA_LINK}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 transition-colors hover:bg-emerald-400"
            >
              Falar com um especialista
            </motion.a>
            <motion.a
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href="#produtos"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition-colors hover:bg-white/10"
            >
              Conhecer os sistemas
            </motion.a>
          </motion.div>
          <motion.p {...fadeUp(0.4)} className="mt-6 text-xs text-slate-400">
            Entendemos tua operação antes de indicar a solução.
          </motion.p>
        </motion.div>
      </section>

      {/* 2. BLOCO DE IDENTIFICAÇÃO */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <motion.div {...fadeUp(0)}>
            <h2 className="max-w-2xl text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Quando cada parte do negócio fica em um lugar, o controle se perde.
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-500">
              Vendas no sistema. Estoque na planilha. Caixa no caderno. Financeiro na memória de alguém.
              Enquanto a empresa cresce, os processos continuam espalhados — e qualquer erro pode virar
              retrabalho, perda de tempo ou decisão tomada sem informação suficiente.
            </p>
          </motion.div>

          <motion.ul {...stagger(0.1)} className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SITUACOES.map((s) => (
              <motion.li
                key={s.texto}
                variants={staggerItem}
                className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
                  <s.icon className="h-4.5 w-4.5" />
                </span>
                <span className="pt-1.5 text-sm text-slate-700">{s.texto}</span>
              </motion.li>
            ))}
          </motion.ul>

          <motion.p {...fadeUp(0.1)} className="mt-10 text-xl font-bold tracking-tight text-slate-950">
            A DoisB ajuda a transformar informação espalhada em uma operação mais organizada.
          </motion.p>
        </div>
      </section>

      {/* 3. APRESENTAÇÃO DA DOISB */}
      <section className="bg-slate-50 py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-100">
        <div className="mx-auto max-w-5xl">
          <motion.div {...fadeUp(0)}>
            <h2 className="max-w-2xl text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Tecnologia de nível mundial com atendimento de vizinho.
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
              A DoisB combina sistemas de gestão, conhecimento técnico e acompanhamento próximo para
              ajudar tua empresa a:
            </p>
          </motion.div>

          <motion.ul {...stagger(0.1)} className="mt-8 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
            {APRESENTACAO_LISTA.map((item) => (
              <motion.li key={item} variants={staggerItem} className="flex items-start gap-2.5 text-slate-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                {item}
              </motion.li>
            ))}
          </motion.ul>

          <motion.blockquote {...fadeUp(0.15)} className="mt-8 max-w-2xl border-l-4 border-blue-700 pl-5 text-xl leading-snug text-slate-800">
            A gente não quer apenas vender um sistema. Quer ajudar tua empresa a conseguir usar o
            sistema no dia a dia.
          </motion.blockquote>

          <motion.div {...fadeUp(0.2)} className="mt-8">
            <a href="/sobre" className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800">
              Conhecer a DoisB
              <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 4. PRODUTOS PRINCIPAIS */}
      <section id="produtos" className="bg-white py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="mx-auto max-w-6xl">
          <motion.div {...fadeUp(0)}>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Duas soluções. Diferentes necessidades.
            </h2>
            <p className="mt-4 max-w-2xl text-slate-500">
              Nem toda empresa precisa do mesmo sistema. Por isso, a indicação deve começar pela
              operação — e não pelo plano mais caro.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <motion.div {...fadeUp(0.05)} className={`rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-8 ${hoverLift}`}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
                <Crown className="h-3.5 w-3.5" />
                Nosso carro-chefe
              </span>
              <h3 className="mt-5 text-2xl font-black tracking-tight text-slate-950">DoisB Web</h3>
              <p className="mt-3 text-slate-600">
                ERP para centralizar vendas, estoque, fiscal e financeiro — com planos para começar de
                forma simples e evoluir conforme a operação cresce.
              </p>
              <a href="/doisb-web" className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-700">
                Conhecer o DoisB Web
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>

            <motion.div {...fadeUp(0.1)} className={`rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-8 ${hoverLift}`}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
                <Store className="h-3.5 w-3.5" />
                Varejo completo
              </span>
              <h3 className="mt-5 text-2xl font-black tracking-tight text-slate-950">ZWeb</h3>
              <p className="mt-3 text-slate-600">
                Gestão para varejos com operação mais complexa, múltiplas lojas, e-commerce e
                necessidade de integrar diferentes canais.
              </p>
              <a href="/zweb" className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-800">
                Conhecer o ZWeb
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
          </div>

          <motion.div {...fadeUp(0.15)} className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl bg-slate-50 p-6 sm:flex-row">
            <p className="max-w-md text-sm text-slate-600">
              Não sabe qual sistema escolher? A gente entende tua operação e indica o caminho mais
              adequado.
            </p>
            <a href={WA_LINK} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800">
              Falar com a DoisB
              <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>

          {/* Outros produtos */}
          <div className="mt-16 border-t border-slate-100 pt-14">
            <motion.div {...fadeUp(0)}>
              <h3 className="text-xl font-black tracking-tight text-slate-950">Outras soluções para necessidades específicas.</h3>
              <p className="mt-2 max-w-2xl text-sm text-slate-500">
                Além do DoisB Web e do ZWeb, a DoisB também pode direcionar tua empresa para outras
                soluções do portfólio.
              </p>
            </motion.div>

            <motion.div {...stagger(0.1)} className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {[
                { nome: "GWeb", icon: ShoppingBasket, texto: "Uma opção para operações mais simples de pequenos mercados.", href: "/gweb", cta: "Conhecer o GWeb" },
                { nome: "AgendaB", icon: CalendarClock, texto: "Uma solução de gestão para clínicas.", href: "/agendab", cta: "Conhecer o AgendaB" },
                { nome: "Sistema Sob Medida", icon: Workflow, texto: "Quando um sistema pronto não atende, avaliamos uma solução personalizada.", href: "/sob-medida", cta: "Falar sobre um projeto" },
              ].map((p) => (
                <motion.div key={p.nome} variants={staggerItem} className={`flex flex-col rounded-2xl border border-slate-200 bg-white p-6 ${hoverLift}`}>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white">
                    <p.icon className="h-4.5 w-4.5" />
                  </div>
                  <h4 className="mt-4 font-black text-slate-950">{p.nome}</h4>
                  <p className="mt-2 flex-1 text-sm text-slate-600">{p.texto}</p>
                  <a href={p.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-slate-950 transition-colors hover:text-blue-700">
                    {p.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. COMO FUNCIONA */}
      <section className="bg-slate-50 py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-100">
        <div className="mx-auto max-w-4xl">
          <motion.div {...fadeUp(0)}>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Do diagnóstico ao dia a dia da operação.
            </h2>
            <p className="mt-4 max-w-2xl text-slate-500">
              A DoisB acompanha o processo para que a escolha do sistema não fique isolada da
              implantação.
            </p>
          </motion.div>

          <motion.div {...stagger(0.1)} className="mt-10 divide-y divide-slate-200">
            {ETAPAS.map((e) => (
              <motion.div key={e.n} variants={staggerItem} className="group flex items-start gap-5 py-5">
                <span className="font-mono text-sm text-blue-700">{e.n}</span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-blue-700 group-hover:text-white">
                  <e.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-bold text-slate-950">{e.titulo}</h3>
                  <p className="mt-1 text-sm text-slate-600">{e.texto}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div {...fadeUp(0.1)} className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xl font-bold tracking-tight text-slate-950">Sistema implantado é sistema usado.</p>
            <a href={WA_LINK} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800">
              Quero conversar sobre minha operação
              <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 6. BENEFÍCIOS */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <motion.h2 {...fadeUp(0)} className="max-w-2xl text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Mais clareza antes, durante e depois da contratação.
          </motion.h2>

          <motion.div {...stagger(0.1)} className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFICIOS.map((b) => (
              <motion.div key={b.titulo} variants={staggerItem} className={`rounded-2xl border border-slate-100 bg-slate-50/70 p-6 ${hoverLift}`}>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
                  <b.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-black text-slate-950">{b.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{b.texto}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 7. TRÊS CAMADAS */}
      <section className="bg-slate-50 py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-100">
        <div className="mx-auto max-w-5xl">
          <motion.h2 {...fadeUp(0)} className="max-w-2xl text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Tecnologia, operação e atendimento trabalhando juntos.
          </motion.h2>

          <motion.div {...stagger(0.1)} className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {CAMADAS.map((c, i) => (
              <motion.div
                key={c.titulo}
                variants={staggerItem}
                className={`rounded-2xl p-7 ${hoverLift} ${i === 0 ? "bg-blue-700 text-white" : "bg-white border border-slate-200 text-slate-950"}`}
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${i === 0 ? "bg-white/15" : "bg-slate-100 text-blue-700"}`}>
                  <c.icon className="h-5 w-5" />
                </div>
                <p className={`mt-5 text-xs font-bold uppercase tracking-wider ${i === 0 ? "text-blue-100" : "text-blue-700"}`}>{c.titulo}</p>
                <p className={`mt-2 text-sm leading-relaxed ${i === 0 ? "text-blue-50" : "text-slate-600"}`}>{c.texto}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.p {...fadeUp(0.1)} className="mt-8 max-w-2xl text-lg font-semibold text-slate-800">
            Não basta contratar uma plataforma. É preciso conseguir usar a plataforma na rotina.
          </motion.p>
        </div>
      </section>

      {/* 8. REFORMA TRIBUTÁRIA */}
      <section className="bg-slate-950 py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <motion.div {...fadeUp(0)}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-200">
              <Calculator className="h-3.5 w-3.5" />
              Reforma Tributária 2027
            </span>
            <h2 className="mt-4 max-w-2xl text-3xl font-black tracking-tight text-white sm:text-4xl">
              Organizar antes da virada é melhor do que correr na última hora.
            </h2>
            <p className="mt-4 max-w-2xl text-slate-300">
              Mudanças tributárias não dependem apenas de contratar um sistema. É preciso preparar a
              operação. A DoisB pode ajudar tua empresa a:
            </p>
          </motion.div>

          <motion.ul {...stagger(0.1)} className="mt-8 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
            {REFORMA_LISTA.map((item) => (
              <motion.li key={item} variants={staggerItem} className="flex items-start gap-2.5 text-slate-200">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                {item}
              </motion.li>
            ))}
          </motion.ul>

          <motion.div {...fadeUp(0.15)} className="mt-8 flex max-w-2xl gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/10 p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <p className="text-sm leading-relaxed text-amber-100">
              <strong className="text-white">Importante:</strong> a DoisB apoia a tecnologia e a
              operação. O contador continua responsável pela orientação e validação tributária.
              Nenhum sistema substitui o contador ou garante conformidade automaticamente.
            </p>
          </motion.div>

          <motion.div {...fadeUp(0.2)} className="mt-8">
            <a href="/calculadora-reforma" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-950 transition-transform hover:-translate-y-0.5">
              Quero entender como me preparar
              <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 9. PARA QUEM É A DOISB */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <motion.div {...fadeUp(0)}>
            <h2 className="max-w-2xl text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Para quem quer crescer sem continuar dependendo do improviso.
            </h2>
            <p className="mt-4 max-w-2xl text-slate-500">
              A DoisB atende empresas que precisam de mais organização em vendas, caixa, estoque,
              fiscal, financeiro, serviços, food service, e-commerce e múltiplas empresas ou lojas.
            </p>
          </motion.div>

          <motion.div {...stagger(0.1)} className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SEGMENTOS.map((s) => (
              <motion.div
                key={s.nome}
                variants={staggerItem}
                whileHover={{ y: -3 }}
                className="flex flex-col items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 text-center transition-colors hover:bg-blue-50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-slate-700">{s.nome}</span>
              </motion.div>
            ))}
          </motion.div>

          <motion.div {...fadeUp(0.1)} className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-lg font-semibold text-slate-800">Se a operação é diferente, a indicação também precisa ser.</p>
            <a href="#produtos" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800">
              Descobrir qual solução faz sentido
              <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 10. SOBRE A DOISB */}
      <section className="bg-slate-50 py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-100">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_1.2fr]">
            <motion.div {...fadeUp(0)}>
              <Image
                src="/logos/doisb-color.png"
                alt="DoisB Sistemas"
                width={220}
                height={116}
                className="mb-8 h-16 w-auto object-contain"
              />
              <h2 className="text-3xl font-black leading-tight tracking-tight text-slate-950">
                Uma empresa familiar para tratar tua operação de perto.
              </h2>
            </motion.div>
            <motion.div {...fadeUp(0.15)} className="space-y-5">
              <p className="leading-relaxed text-slate-600">
                A DoisB é formada por Laisa Barth e Abel Barth, pai e filha, e une desenvolvimento,
                conhecimento técnico, relacionamento e implantação. Aqui, a proposta é simples:
              </p>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SOBRE_LISTA.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <blockquote className="border-l-4 border-blue-700 pl-5 text-lg leading-snug text-slate-800">
                Quem conhece tua operação também ajuda a resolver quando tu precisa.
              </blockquote>
              <p className="pt-2 font-mono text-xs uppercase tracking-widest text-slate-500">
                Tecnologia de nível mundial com atendimento de vizinho.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 11. CONTEÚDOS E ATUALIZAÇÕES */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <motion.div {...fadeUp(0)} className="text-center">
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              O que está mudando na gestão das empresas.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-500">
              A DoisB compartilha orientações práticas sobre gestão, organização de estoque, caixa e
              financeiro, sistemas, implantação, Reforma Tributária e rotina do comércio.
            </p>
          </motion.div>

          <motion.div {...stagger(0.1)} className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CONTEUDOS.map((c) => (
              <motion.a
                key={c.titulo}
                href={c.href}
                variants={staggerItem}
                className={`group flex flex-col justify-between rounded-2xl p-6 text-center min-h-[200px] text-white ${c.cor} ${hoverLift}`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">{c.tag}</p>
                <p className="mt-4 text-base font-semibold leading-snug">{c.titulo}</p>
                <span className="mt-4 inline-flex items-center justify-center gap-1 text-xs font-bold text-white/80 transition-colors group-hover:text-white">
                  Saber mais
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 12. PROVAS E CONFIANÇA */}
      <section className="bg-slate-950 py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <motion.h2 {...fadeUp(0)} className="max-w-2xl text-3xl font-black tracking-tight text-white sm:text-4xl">
            Tecnologia para a operação real. Atendimento para quem precisa de resposta.
          </motion.h2>

          <motion.ul {...stagger(0.1)} className="mt-10 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
            {PROVAS.map((p) => (
              <motion.li key={p.texto} variants={staggerItem} className="flex items-center gap-3 text-slate-200">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-emerald-400">
                  <p.icon className="h-4.5 w-4.5" />
                </span>
                {p.texto}
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* 13. FAQ */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-100">
        <div className="mx-auto max-w-3xl">
          <motion.h2 {...fadeUp(0)} className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Perguntas frequentes.
          </motion.h2>

          <motion.div {...stagger(0.08)} className="mt-10 divide-y divide-slate-200">
            {FAQS.map((f) => (
              <motion.details key={f.q} variants={staggerItem} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-950">
                  {f.q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-blue-700 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{f.a}</p>
              </motion.details>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 14. CTA FINAL */}
      <section className="bg-gradient-to-br from-blue-800 to-slate-950 py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <motion.h2 {...fadeUp(0)} className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            Vamos entender o que tua empresa precisa organizar?
          </motion.h2>
          <motion.p {...fadeUp(0.1)} className="mx-auto mt-4 max-w-2xl leading-relaxed text-blue-100">
            Tu não precisa escolher sozinho nem começar pelo sistema mais caro. Conversa com a DoisB,
            explica como tua operação funciona e descubra qual caminho faz sentido para o momento do
            teu negócio.
          </motion.p>
          <motion.div {...fadeUp(0.2)} className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <motion.a
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href={WA_LINK}
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-slate-950"
            >
              Falar com a DoisB
              <ArrowRight className="h-4 w-4" />
            </motion.a>
            <motion.a
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href="#produtos"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-bold text-white backdrop-blur"
            >
              Conhecer os sistemas
            </motion.a>
          </motion.div>
          <motion.p {...fadeUp(0.3)} className="mt-6 font-mono text-xs uppercase tracking-widest text-blue-200/80">
            Sistema certo. Operação organizada.
          </motion.p>
        </div>
      </section>
    </>
  )
}
