import { CheckCircle2, CalendarClock, LineChart, ListChecks, Scale, AlertTriangle, Landmark, ExternalLink } from "lucide-react"
import { BRL_REFORMA, formatarDiferenca, FONTES_OFICIAIS, FONTES_LEGAIS, METODOLOGIA_ATUALIZADA_EM, type RelatorioReforma } from "@/lib/reforma"

// Relatório personalizado da Reforma Tributária (entregue após o cadastro).
// Sem hooks: renderiza tanto na calculadora (client) quanto na página do
// relatório (server, link privado enviado por e-mail).

function faixa(min: number, max: number) {
  return Math.abs(max - min) < 0.005
    ? BRL_REFORMA.format(max)
    : `${BRL_REFORMA.format(min)} a ${BRL_REFORMA.format(max)}`
}

export function RelatorioReformaView({
  relatorio,
  nome,
  rodapeDoisbWeb,
}: {
  relatorio: RelatorioReforma
  nome?: string | null
  /** Bloco de apresentação do DoisB Web (botões variam conforme a página). */
  rodapeDoisbWeb?: React.ReactNode
}) {
  const { resultado, diferenca, comparativo, projecao, cronograma, checklist } = relatorio
  const primeiroNome = nome?.trim().split(/\s+/)[0]

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Relatório personalizado</p>
        <h2 className="mt-1 text-xl font-black text-slate-950 sm:text-2xl">
          {primeiroNome ? `${primeiroNome}, este é o seu relatório da Reforma Tributária` : "Seu relatório da Reforma Tributária"}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {relatorio.regimeLabel} · {relatorio.setorLabel} · faturamento de {BRL_REFORMA.format(relatorio.entrada.faturamentoMensal)}/mês
        </p>
      </div>

      {/* 1. Comparativo */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="flex items-center gap-2 text-base font-black text-slate-950">
          <Scale className="h-5 w-5 text-blue-700" /> Comparativo de cenários
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3 font-semibold">Cenário</th>
                <th className="py-2 pr-3 font-semibold">Por mês</th>
                <th className="py-2 pr-3 font-semibold">Por ano</th>
              </tr>
            </thead>
            <tbody>
              {comparativo.map((c) => (
                <tr key={c.cenario} className="border-b border-slate-100 last:border-0 align-top">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-slate-800">{c.cenario}</p>
                    <p className="text-xs text-slate-500">{c.nota}</p>
                  </td>
                  <td className="py-3 pr-3 font-bold text-slate-900">{BRL_REFORMA.format(c.mensal)}</td>
                  <td className="py-3 pr-3 text-slate-700">{BRL_REFORMA.format(c.anual)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          Diferença estimada por ano: <b>{formatarDiferenca(diferenca.anualMin)}</b>
          {Math.abs(diferenca.anualMax - diferenca.anualMin) >= 0.005 && <> a <b>{formatarDiferenca(diferenca.anualMax)}</b></>}{" "}
          em relação a hoje.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">{resultado.metodologiaNota}</p>
        {resultado.premissas.length > 0 && (
          <p className="mt-1 text-xs text-slate-400">Premissas: {resultado.premissas.join(" · ")}.</p>
        )}
      </section>

      {/* 2. Projeção */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="flex items-center gap-2 text-base font-black text-slate-950">
          <LineChart className="h-5 w-5 text-blue-700" /> Projeção ano a ano (imposto mensal)
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3 font-semibold">Ano</th>
                <th className="py-2 pr-3 font-semibold">Fase</th>
                <th className="py-2 pr-3 font-semibold">Estimativa por mês</th>
              </tr>
            </thead>
            <tbody>
              {projecao.map((l) => (
                <tr key={l.ano} className="border-b border-slate-100 last:border-0">
                  <td className="py-2.5 pr-3 font-bold text-slate-900">{l.ano}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{l.fase}</td>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">{faixa(l.impostoMensalMin, l.impostoMensalMax)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Projeção ilustrativa, com o mesmo faturamento de hoje. A transição real depende das alíquotas definidas a cada ano.
        </p>
      </section>

      {/* 3. Cronograma */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="flex items-center gap-2 text-base font-black text-slate-950">
          <CalendarClock className="h-5 w-5 text-blue-700" /> Cronograma da reforma
        </h3>
        <ol className="mt-4 space-y-3">
          {cronograma.map((m, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-800">{m.quando}</span>
              <span className="text-sm leading-relaxed text-slate-700">{m.oQue}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Checklist */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="flex items-center gap-2 text-base font-black text-slate-950">
          <ListChecks className="h-5 w-5 text-blue-700" /> Checklist de preparação
        </h3>
        <ul className="mt-4 space-y-2.5">
          {checklist.map((c, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. DoisB Web */}
      {rodapeDoisbWeb}

      {/* 6. Fontes oficiais */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="flex items-center gap-2 text-base font-black text-slate-950">
          <Landmark className="h-5 w-5 text-blue-700" /> Fontes oficiais
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          As regras e o cronograma são da <b>Receita Federal</b>. Os valores deste relatório são{" "}
          <b>estimativas da DoisB</b> com base nessas regras, e não resultados oficiais do governo.
        </p>
        <ul className="mt-4 space-y-2.5">
          {FONTES_OFICIAIS.map((f) => (
            <li key={f.url}>
              <a href={f.url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-start gap-2 text-sm font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900">
                <ExternalLink className="mt-0.5 h-4 w-4 shrink-0" /> {f.titulo}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-xl bg-slate-50 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Base legal</p>
          <ul className="mt-1.5 space-y-1">
            {FONTES_LEGAIS.map((f) => (
              <li key={f} className="text-xs text-slate-600">{f}</li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-xs text-slate-400">Metodologia e fontes revisadas em {METODOLOGIA_ATUALIZADA_EM}. Confirme sempre a versão vigente na legislação oficial.</p>
      </section>

      <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <b>Estimativa ilustrativa.</b> {resultado.resumo} Os valores usam a alíquota de referência (~26,5%) e cargas médias por
          setor. O valor exato depende dos seus créditos, do seu produto ou serviço e das regras de transição, e{" "}
          <b>não substitui a orientação do seu contador</b>.
        </p>
      </div>
    </div>
  )
}

/** Bloco padrão de apresentação do DoisB Web (links simples). */
export function DoisbWebOferta({ acoes }: { acoes: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white shadow-xl sm:p-8">
      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">Seu próximo passo</p>
      <h3 className="mt-2 text-xl font-black">Entender a Reforma Tributária é importante. Preparar sua empresa é fundamental.</h3>
      <p className="mt-2 text-sm leading-relaxed text-emerald-50">
        Conheça o <b>DoisB Web</b> e organize sua gestão com um sistema atualizado para acompanhar as mudanças fiscais.
      </p>
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {[
          "Controle de custos e margem de lucro",
          "Vendas, estoque e financeiro integrados",
          "Emissão de notas fiscais",
          "Atualizações fiscais contínuas",
          "Atendimento humano pelo WhatsApp",
        ].map((b) => (
          <li key={b} className="flex items-start gap-2 text-sm text-emerald-50">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-200" /> {b}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm font-bold">A partir de R$ 129,90/mês</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">{acoes}</div>
      <p className="mt-3 text-xs text-emerald-100/80">5 dias grátis no cartão · Sem fidelidade</p>
    </div>
  )
}
