"use client"

import { useRef, useState } from "react"
import { toast } from "sonner"
import {
  Loader2, Calculator, ArrowRight, ShieldCheck, TrendingUp, AlertTriangle, CheckCircle2, MessageCircle,
  Ticket, Copy, Check, Mail, Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  estimarReforma, diferencaReforma, formatarFaixaDiferenca, BRL_REFORMA, TEXTO_AUTORIZACAO,
  type Regime, type Setor, type ResultadoReforma,
} from "@/lib/reforma"
import { CUPOM_REFORMA } from "@/lib/planos"
import { pixelTrack, pixelTrackCustom } from "@/lib/meta/pixel"
import { lerAtribuicaoParaCheckout } from "@/lib/attribution"
import { DoisbWebOferta } from "@/components/site/relatorio-reforma"

type Etapa = "form" | "resultado"

const REGIMES: { v: Regime; label: string; desc: string }[] = [
  { v: "mei", label: "MEI", desc: "Microempreendedor" },
  { v: "simples", label: "Simples Nacional", desc: "Até R$ 4,8 mi/ano" },
  { v: "regular", label: "Lucro Presumido/Real", desc: "Regime regular" },
]
const SETORES: { v: Setor; label: string }[] = [
  { v: "comercio", label: "Comércio" },
  { v: "servicos", label: "Serviços" },
  { v: "industria", label: "Indústria" },
]

// Leva direto à contratação do Standard; o cliente cola o cupom no checkout.
const CONTRATAR_STANDARD = `/cadastro?produto=doisb-web&plano=standard&cupom=${CUPOM_REFORMA}`

const WA = "https://wa.me/5551992622787?text=Ol%C3%A1!%20Usei%20a%20calculadora%20da%20reforma%20e%20quero%20entender%20como%20preparar%20minha%20empresa."

function maskMoeda(v: string) {
  const n = v.replace(/\D/g, "")
  if (!n) return ""
  return (Number(n) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function parseMoeda(v: string) {
  const n = v.replace(/\D/g, "")
  return n ? Number(n) / 100 : 0
}

const impactoCor: Record<string, string> = {
  baixo: "text-emerald-700 bg-emerald-50 border-emerald-200",
  medio: "text-amber-700 bg-amber-50 border-amber-200",
  alto: "text-red-700 bg-red-50 border-red-200",
}

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return `lead_${Date.now()}_${Math.random().toString(36).slice(2)}`
}

export function CalculadoraReforma() {
  const [etapa, setEtapa] = useState<Etapa>("form")
  const [regime, setRegime] = useState<Regime | null>(null)
  const [setor, setSetor] = useState<Setor | null>(null)
  const [faturamento, setFaturamento] = useState("")
  const [resultado, setResultado] = useState<ResultadoReforma | null>(null)
  const simulacaoId = useRef<Promise<string | null> | null>(null)

  // Cadastro do cupom (o resultado da simulação é sempre livre)
  const [email, setEmail] = useState("")
  const [autoriza, setAutoriza] = useState(false) // desmarcada por padrão
  const [website, setWebsite] = useState("") // honeypot
  const [enviando, setEnviando] = useState(false)
  const [cupom, setCupom] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  // CalculatorStarted dispara só uma vez, na 1ª interação real.
  const iniciado = useRef(false)
  function marcarInicio() {
    if (iniciado.current) return
    iniciado.current = true
    pixelTrackCustom("CalculatorStarted", { funil: "reforma_tributaria_2027" })
  }

  function calcular() {
    const fat = parseMoeda(faturamento)
    if (!regime) return toast.error("Escolha o seu regime tributário")
    if (!setor) return toast.error("Escolha o seu setor")
    if (fat <= 0) return toast.error("Informe o faturamento mensal")
    setResultado(estimarReforma({ regime, setor, faturamentoMensal: fat }))
    setCupom(null)
    setEtapa("resultado")
    // Evento SEM dados sensíveis (sem regime, setor, faturamento ou resultado).
    pixelTrackCustom("CalculatorCompleted", { funil: "reforma_tributaria_2027" })
    // Registro anônimo da simulação (não bloqueia nada se falhar).
    simulacaoId.current = fetch("/api/calculadora/simulacao", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regime, setor, faturamento_mensal: fat, atribuicao: lerAtribuicaoParaCheckout() }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { id?: string } | null) => j?.id ?? null)
      .catch(() => null)
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" })
  }

  async function pedirCupom(e: React.FormEvent) {
    e.preventDefault()
    if (!regime || !setor) return
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return toast.error("Informe um e-mail válido para receber o cupom")
    setEnviando(true)
    const eventId = uid()
    const fat = parseMoeda(faturamento)
    try {
      const simId = simulacaoId.current ? await simulacaoId.current : null
      const res = await fetch("/api/leads/calculadora", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(), website,
          regime, setor, faturamento_mensal: fat,
          autoriza_contato: autoriza,
          simulacao_id: simId ?? undefined,
          event_id: eventId,
          atribuicao: lerAtribuicaoParaCheckout(),
        }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        toast.error(j.error ?? "Erro ao enviar. Tente novamente.")
        return
      }
      // Lead conta no CADASTRO do cupom (nunca na simulação). Mesmo event_id da CAPI.
      // Sem dados pessoais nem valores da simulação no evento.
      pixelTrack("Lead", { content_name: "Cupom Reforma (DoisB Web Standard)", funil: "reforma_tributaria_2027" }, eventId)
      const j = (await res.json().catch(() => ({}))) as { cupom?: string }
      setCupom(j.cupom ?? CUPOM_REFORMA)
      toast.success("Cupom liberado! Também enviamos uma cópia para o seu e-mail.")
      if (typeof window !== "undefined") {
        setTimeout(() => document.getElementById("cupom")?.scrollIntoView({ behavior: "smooth" }), 50)
      }
    } catch {
      toast.error("Erro de conexão. Tente novamente.")
    } finally {
      setEnviando(false)
    }
  }

  async function copiarCupom() {
    const code = cupom ?? CUPOM_REFORMA
    try {
      await navigator.clipboard.writeText(code)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      toast.error(`Copie o cupom manualmente: ${code}`)
    }
  }

  // Botão principal leva sempre para a página do DoisB Web de comércio.
  const destinoComercial = "/sistema-para-comercio"
  function irParaComercial() {
    pixelTrackCustom("SalesPageClick", { funil: "reforma_tributaria_2027", destino: destinoComercial })
    if (typeof window !== "undefined") window.location.href = destinoComercial
  }

  const acoesDoisbWeb = (
    <>
      <button onClick={irParaComercial}
        className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-700 transition-transform hover:-translate-y-0.5">
        Quero preparar minha empresa <ArrowRight className="h-4 w-4" />
      </button>
      <a href={WA} target="_blank" rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10">
        <MessageCircle className="h-4 w-4" /> Falar com um especialista
      </a>
    </>
  )

  const dif = resultado ? diferencaReforma(resultado) : null

  return (
    <div className="mx-auto max-w-2xl">
      {/* ---------- ETAPA 1: FORM ---------- */}
      {etapa === "form" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          <div className="mb-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Qual o seu regime hoje?</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {REGIMES.map((r) => (
                  <button key={r.v} type="button" onClick={() => { marcarInicio(); setRegime(r.v) }}
                    className={cn("rounded-xl border p-3 text-left transition-all",
                      regime === r.v ? "border-blue-700 bg-blue-50 shadow-sm" : "border-slate-200 hover:border-slate-300")}>
                    <p className={cn("text-sm font-bold", regime === r.v ? "text-blue-900" : "text-slate-700")}>{r.label}</p>
                    <p className="text-xs text-slate-500">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Qual o seu setor?</label>
              <div className="grid grid-cols-3 gap-2">
                {SETORES.map((s) => (
                  <button key={s.v} type="button" onClick={() => { marcarInicio(); setSetor(s.v) }}
                    className={cn("rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all",
                      setor === s.v ? "border-blue-700 bg-blue-50 text-blue-900 shadow-sm" : "border-slate-200 text-slate-600 hover:border-slate-300")}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Faturamento médio por mês</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">R$</span>
                <input inputMode="numeric" placeholder="0,00" value={faturamento}
                  onChange={(e) => { marcarInicio(); setFaturamento(maskMoeda(e.target.value)) }}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40" />
              </div>
            </div>
          </div>

          <button onClick={calcular}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-3.5 text-base font-bold text-white transition-colors hover:bg-blue-900">
            <Calculator className="h-5 w-5" /> Simular o impacto no meu negócio
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Simulação gratuita, sem cadastro e sem compromisso
          </p>
        </div>
      )}

      {/* ---------- ETAPA 2: RESULTADO (sempre liberado) ---------- */}
      {etapa === "resultado" && resultado && dif && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            <div className={cn("mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold", impactoCor[resultado.impactoNivel])}>
              <TrendingUp className="h-3.5 w-3.5" /> {resultado.impactoLabel}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Você paga hoje (estimado)</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{BRL_REFORMA.format(resultado.impostoAtual)}<span className="text-sm font-bold text-slate-400">/mês</span></p>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Estimativa na reforma</p>
                <p className="mt-1 text-2xl font-black text-blue-900">
                  {resultado.impostoNovoMin === resultado.impostoNovoMax
                    ? `${BRL_REFORMA.format(resultado.impostoNovoMax)}`
                    : `${BRL_REFORMA.format(resultado.impostoNovoMin)} a ${BRL_REFORMA.format(resultado.impostoNovoMax)}`}
                  <span className="text-sm font-bold text-blue-400">/mês</span>
                </p>
              </div>
            </div>

            {/* Diferença estimada em reais (livre) */}
            <div className="mt-4 rounded-xl border border-slate-900 bg-slate-950 p-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Diferença estimada em relação a hoje</p>
              <p className="mt-1 text-xl font-black sm:text-2xl">
                {formatarFaixaDiferenca(dif.mensalMin, dif.mensalMax)}<span className="text-sm font-bold text-slate-400">/mês</span>
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Em um ano: <b className="text-white">{formatarFaixaDiferenca(dif.anualMin, dif.anualMax)}</b>
              </p>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-400">{resultado.metodologiaNota}</p>

            <p className="mt-5 text-sm leading-relaxed text-slate-700">{resultado.resumo}</p>

            <ul className="mt-5 space-y-2.5">
              {resultado.pontos.map((p, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {cupom ? (
            <div id="cupom" className="scroll-mt-24 space-y-4">
              <div className="rounded-2xl border border-emerald-300 bg-white p-6 shadow-xl shadow-emerald-900/5 sm:p-8">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  <Ticket className="h-3.5 w-3.5" /> Seu cupom está pronto
                </p>
                <h3 className="mt-1 text-lg font-black text-slate-950">
                  10% de desconto na primeira mensalidade do DoisB Web Standard
                </h3>

                <div className="mt-4 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                  <div className="flex-1 rounded-xl border-2 border-dashed border-emerald-400 bg-emerald-50 px-5 py-4 text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-700">Cupom</p>
                    <p className="mt-0.5 text-2xl font-black tracking-wider text-emerald-900">{cupom}</p>
                  </div>
                  <button type="button" onClick={copiarCupom}
                    className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-4 text-sm font-bold text-white transition-colors hover:bg-slate-800">
                    {copiado ? <><Check className="h-4 w-4" /> Copiado</> : <><Copy className="h-4 w-4" /> Copiar cupom</>}
                  </button>
                </div>

                <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                  <Mail className="h-3.5 w-3.5 shrink-0" /> Também enviamos o cupom para {email.trim()}.
                </p>

                <a href={CONTRATAR_STANDARD}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-base font-bold text-white transition-colors hover:bg-emerald-700">
                  Conhecer e contratar o DoisB Web Standard <ArrowRight className="h-5 w-5" />
                </a>
                <p className="mt-3 text-center text-[11px] text-slate-400">
                  No checkout, cole o cupom <b>{cupom}</b> no campo de código promocional. Válido na primeira mensalidade do Standard.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Oferta exclusiva: cupom de 10% no DoisB Web Standard (destaque) */}
              <div className="overflow-hidden rounded-2xl border-2 border-red-500 bg-white shadow-xl shadow-red-900/10">
                <div className="bg-gradient-to-r from-red-600 to-rose-600 px-6 py-5 text-white sm:px-8">
                  <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-red-100">
                    <Sparkles className="h-3.5 w-3.5" /> Oferta exclusiva
                  </p>
                  <p className="mt-1 text-4xl font-black leading-none sm:text-5xl">10% OFF</p>
                  <p className="mt-1.5 text-sm font-bold text-red-50 sm:text-base">
                    na 1ª mensalidade do DoisB Web Standard
                  </p>
                </div>

                <div className="p-6 sm:p-8">
                  <h3 className="text-xl font-black text-slate-950 sm:text-2xl">
                    Agora que você sabe o que muda, prepare sua empresa.
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Organize suas vendas, controle seus custos e acompanhe as mudanças fiscais com o DoisB Web.
                  </p>

                  <ul className="mt-5 space-y-3">
                    {[
                      ["Tudo num sistema só", "Vendas, estoque, financeiro e emissão de notas fiscais no mesmo lugar."],
                      ["Sempre atualizado para a Reforma", "Acompanha as mudanças de CBS e IBS para você não ficar para trás."],
                      ["Atendimento humano, no WhatsApp", "Gente de verdade para ajudar, sem robô e sem fila."],
                    ].map(([titulo, desc]) => (
                      <li key={titulo} className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                        <span className="text-sm text-slate-700">
                          <b className="text-slate-950">{titulo}.</b> {desc}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <form onSubmit={pedirCupom} className="mt-6 space-y-3">
                    <input type="text" tabIndex={-1} autoComplete="off" value={website}
                      onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden />
                    <input type="email" placeholder="Seu melhor e-mail *" autoComplete="email" value={email}
                      onChange={(e) => setEmail(e.target.value)} className={inp} />

                    <label className="flex items-start gap-2.5 pt-1 text-sm text-slate-600">
                      <input type="checkbox" checked={autoriza} onChange={(e) => setAutoriza(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-red-600" />
                      <span>
                        {TEXTO_AUTORIZACAO} <span className="text-slate-400">(opcional)</span>
                      </span>
                    </label>

                    <button type="submit" disabled={enviando}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-4 text-base font-black text-white shadow-lg shadow-red-600/20 transition-colors hover:bg-red-700 disabled:opacity-60">
                      {enviando ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Ticket className="h-5 w-5" /> Quero meu cupom de desconto</>}
                    </button>
                    <p className="text-center text-[11px] text-slate-400">
                      O cupom aparece aqui na hora e também vai para o seu e-mail. A autorização de contato é opcional e não muda o
                      acesso ao cupom. Veja nossa{" "}
                      <a href="/politica-de-privacidade" target="_blank" className="underline">Política de Privacidade</a>.
                    </p>
                  </form>
                </div>
              </div>

              <DoisbWebOferta acoes={acoesDoisbWeb} />
            </>
          )}

          <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <b>Estimativa ilustrativa.</b> Os valores usam as tabelas oficiais (DAS do MEI e Simples Nacional) e, no regime regular, a alíquota de referência do IVA (~26,5%). Dependem das informações que você forneceu e <b>não substituem a orientação do seu contador</b>.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

const inp =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
