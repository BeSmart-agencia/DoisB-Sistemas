// =============================================================================
// Estimativa da Reforma Tributária do Consumo (CBS + IBS) — motor da calculadora
// =============================================================================
// ESTIMATIVA ILUSTRATIVA para o chamariz (lead magnet), NÃO um cálculo fiscal
// oficial. Metodologia por regime:
//   - MEI: DAS real do ano (5% do salário mínimo + taxas fixas da atividade).
//   - Simples: alíquota efetiva pela tabela oficial do Anexo (LC 123/2006).
//   - Regime regular: alíquota de referência do IVA (CBS + IBS, ~26,5%), do
//     piso (com créditos) ao teto (sem créditos). A carga de HOJE no regular é
//     uma carga média estimada do setor, claramente identificada como tal.
// A alíquota de referência (26,5%) NUNCA é aplicada a MEI nem ao Simples.
// Parâmetros versionados por ano em lib/reforma-tabelas.ts (com fonte legal).

import {
  ANO_BASE,
  dasMei,
  dasSimples,
  aliquotaEfetivaSimples,
  salarioMinimo,
  isSalarioProjetado,
  MEI_TETO_ANUAL,
  SIMPLES_TETO_RBT12,
  TABELAS_ATUALIZADAS_EM,
  type AtividadeMei,
  type Anexo,
} from "./reforma-tabelas"

export type Regime = "mei" | "simples" | "regular"
export type Setor = "comercio" | "servicos" | "industria"

export interface EntradaReforma {
  regime: Regime
  setor: Setor
  faturamentoMensal: number
  /** Ano-base do cálculo (default 2026). */
  ano?: number
  /** Anexo do Simples, quando conhecido. Sem isso, é assumido pelo setor. */
  anexo?: Anexo
  /** RBT12 (receita dos últimos 12 meses). Sem isso, usa faturamento × 12. */
  rbt12?: number
}

export interface ResultadoReforma {
  impactoNivel: "baixo" | "medio" | "alto"
  impactoLabel: string
  resumo: string
  impostoAtual: number // R$/mês estimado no modelo de hoje
  impostoNovoMin: number // R$/mês estimado no novo modelo (piso)
  impostoNovoMax: number // R$/mês estimado no novo modelo (teto)
  aliquotaReferencia: number // 0,265 só no regular; 0 em MEI/Simples
  /** Aviso curto de metodologia, exibido junto aos valores em R$. */
  metodologiaNota: string
  /** Premissas assumidas (anexo, RBT12, ano), exibidas de forma explícita. */
  premissas: string[]
  pontos: string[]
}

// Alíquota de referência total CBS + IBS (valor amplamente divulgado) — regular.
export const ALIQUOTA_REFERENCIA = 0.265

// Carga efetiva média ESTIMADA (sobre o faturamento) hoje no regime regular,
// por setor. Usada só como referência ilustrativa do "hoje" no regular, nunca
// para MEI/Simples. A carga real varia muito por empresa (créditos, margem).
const CARGA_REGULAR_ATUAL: Record<Setor, number> = { comercio: 0.22, servicos: 0.135, industria: 0.25 }

const SETOR_LABEL: Record<Setor, string> = {
  comercio: "comércio",
  servicos: "serviços",
  industria: "indústria",
}

const REGIME_LABEL: Record<Regime, string> = {
  mei: "MEI",
  simples: "Simples Nacional",
  regular: "Lucro Presumido / Real",
}

/** Setor → atividade do MEI. */
function atividadeMeiDoSetor(setor: Setor): AtividadeMei {
  return setor === "servicos" ? "servicos" : setor === "industria" ? "industria" : "comercio"
}

/** Setor → Anexo provável do Simples (premissa, quando o anexo não é informado). */
function anexoDoSetor(setor: Setor): Anexo {
  return setor === "comercio" ? "I" : setor === "industria" ? "II" : "III"
}

const pct = (v: number) => `${(v * 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`

export function estimarReforma(entrada: EntradaReforma): ResultadoReforma {
  const { regime, setor } = entrada
  const f = Math.max(0, entrada.faturamentoMensal || 0)
  const ano = entrada.ano ?? ANO_BASE
  const setorNome = SETOR_LABEL[setor]
  const anoProjetado = isSalarioProjetado(ano)

  // ----------------------------------------------------------------- MEI -----
  if (regime === "mei") {
    const atividade = atividadeMeiDoSetor(setor)
    const das = dasMei(atividade, ano)
    const acimaDoTeto = f * 12 > MEI_TETO_ANUAL
    const pontos = [
      "O DAS do MEI acompanha o salário mínimo a cada ano — não é um valor congelado.",
      "A partir de 2027, a composição dos tributos do DAS segue o Anexo VII da LC 123/2006 (incluído pela LC 214/2025) e a regulamentação vigente.",
      "Quem compra de MEI aproveita menos crédito de CBS/IBS. Se você vende para empresas (B2B), isso pode pesar na negociação de preço.",
    ]
    if (acimaDoTeto) {
      pontos.unshift(
        `O faturamento estimado (${BRL_REFORMA.format(f * 12)}/ano) passa do teto do MEI (${BRL_REFORMA.format(MEI_TETO_ANUAL)}). Avalie o desenquadramento com o seu contador.`,
      )
    }
    return {
      impactoNivel: "baixo",
      impactoLabel: "Impacto baixo na conta do imposto",
      resumo:
        "O MEI foi preservado na reforma. Você continua recolhendo o DAS mensal fixo, calculado sobre o salário mínimo, sem entrar na apuração de CBS e IBS.",
      impostoAtual: das,
      impostoNovoMin: das,
      impostoNovoMax: das,
      aliquotaReferencia: 0,
      metodologiaNota:
        `DAS do MEI de ${ano}: 5% do salário mínimo (${BRL_REFORMA.format(salarioMinimo(ano))}) mais as taxas fixas da atividade.` +
        (anoProjetado ? " Valor projetado: o salário mínimo deste ano ainda não é oficial." : ""),
      premissas: [`Atividade de ${setorNome} (MEI)`, `Ano-base ${ano}${anoProjetado ? " (projetado)" : ""}`],
      pontos,
    }
  }

  // ------------------------------------------------------------- Simples -----
  if (regime === "simples") {
    const anexo = entrada.anexo ?? anexoDoSetor(setor)
    const rbt12Informado = typeof entrada.rbt12 === "number" && entrada.rbt12 > 0
    const rbt12 = rbt12Informado ? entrada.rbt12! : f * 12
    const efetiva = aliquotaEfetivaSimples(anexo, rbt12)
    const das = dasSimples(anexo, f, rbt12)
    const acimaDoTeto = rbt12 > SIMPLES_TETO_RBT12
    const pontos = [
      "Você pode permanecer no Simples: o recolhimento segue unificado no DAS.",
      "Empresas elegíveis do Simples poderão optar por recolher IBS e CBS pelo regime regular (\"por fora\"), para dar crédito cheio aos clientes PJ. É uma escolha a avaliar caso a caso com o contador.",
      anexo === "IV"
        ? "No Anexo IV, a contribuição previdenciária patronal (CPP) é recolhida à parte, fora do DAS."
        : "Se os seus serviços dependem do Fator R, a folha de pagamento pode mudar o anexo (III ou V) e, com ele, a alíquota.",
    ]
    if (acimaDoTeto) {
      pontos.unshift(
        `A RBT12 estimada (${BRL_REFORMA.format(rbt12)}) passa do teto do Simples (${BRL_REFORMA.format(SIMPLES_TETO_RBT12)}). Confirme o enquadramento com o seu contador.`,
      )
    }
    return {
      impactoNivel: "baixo",
      impactoLabel: "Impacto baixo na conta do imposto",
      resumo:
        `No Simples, o seu DAS é calculado pela tabela oficial do Anexo ${anexo} (alíquota efetiva de ${pct(efetiva)} sobre a receita). ` +
        `A reforma preserva o Simples: o DAS em si não muda por causa dela. No ${setorNome}, o ponto-chave é a competitividade — clientes PJ vão pedir a nota com CBS/IBS destacado para se creditarem.`,
      impostoAtual: das,
      impostoNovoMin: das,
      impostoNovoMax: das,
      aliquotaReferencia: 0,
      metodologiaNota:
        `DAS estimado = receita mensal × alíquota efetiva do Anexo ${anexo}. ` +
        (rbt12Informado ? "RBT12 informado por você." : "RBT12 estimado como faturamento × 12.") +
        " É uma estimativa e não substitui a apuração oficial.",
      premissas: [
        entrada.anexo ? `Anexo ${anexo} (informado)` : `Anexo ${anexo} assumido pelo setor (${setorNome})`,
        rbt12Informado ? "RBT12 informado" : "RBT12 = faturamento × 12",
        `Ano-base ${ano}`,
      ],
      pontos,
    }
  }

  // --------------------------------------------------- Regime regular --------
  const atual = f * CARGA_REGULAR_ATUAL[setor]
  const novoMax = f * ALIQUOTA_REFERENCIA // teto: sem créditos
  const novoMin = f * ALIQUOTA_REFERENCIA * 0.5 // piso ilustrativo: com créditos relevantes
  // Nível pelo teto (cenário de atenção) ante a carga atual estimada.
  const nivel: ResultadoReforma["impactoNivel"] =
    novoMax <= atual * 1.05 ? "baixo" : novoMax <= atual * 1.3 ? "medio" : "alto"
  return {
    impactoNivel: nivel,
    impactoLabel: nivel === "alto" ? "Impacto alto" : nivel === "medio" ? "Impacto médio" : "Impacto baixo",
    resumo:
      `No regime regular, PIS/COFINS/ICMS/ISS dão lugar à CBS + IBS (alíquota de referência de ~${pct(ALIQUOTA_REFERENCIA)}). ` +
      `No ${setorNome}, a sua carga real vai depender muito dos créditos que você conseguir aproveitar.`,
    impostoAtual: atual,
    impostoNovoMin: novoMin,
    impostoNovoMax: novoMax,
    aliquotaReferencia: ALIQUOTA_REFERENCIA,
    metodologiaNota:
      `Hoje: carga média estimada do ${setorNome} (varia muito por empresa). Na reforma: alíquota de referência de ~${pct(ALIQUOTA_REFERENCIA)}, ` +
      "do piso (com créditos) ao teto (sem créditos). Estimativa ilustrativa.",
    premissas: [
      `Carga atual = média estimada do ${setorNome}`,
      `Reforma = alíquota de referência (${pct(ALIQUOTA_REFERENCIA)}), piso a teto por créditos`,
      `Ano-base ${ano}`,
    ],
    pontos: [
      "O novo IVA é não-cumulativo: tudo que você compra com nota vira crédito. Organizar as compras passa a valer dinheiro.",
      setor === "servicos"
        ? "Serviços tendem a sentir mais: hoje o ISS é baixo e usam poucos insumos para creditar."
        : "Comércio e indústria costumam ter mais créditos de insumos — o que ajuda a reduzir a carga efetiva.",
      "Na transição (2029 a 2032) os tributos antigos e novos convivem — o acompanhamento mês a mês é essencial.",
    ],
  }
}

export const BRL_REFORMA = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

// Texto da autorização comercial (opcional) exibido na calculadora. O mesmo
// texto é gravado no lead como prova do consentimento — altere nos dois juntos.
export const TEXTO_AUTORIZACAO =
  "Autorizo a DoisB Sistemas a entrar em contato comercialmente por e-mail ou WhatsApp. Posso cancelar quando quiser."

// Fontes oficiais da Reforma Tributária (Receita Federal). As REGRAS e o
// CRONOGRAMA são do governo; os VALORES deste relatório são estimativas da
// DoisB com base nelas, não resultados oficiais. Reaproveitado na tela e no
// e-mail para não divergir.
export const METODOLOGIA_ATUALIZADA_EM = TABELAS_ATUALIZADAS_EM
export const FONTES_OFICIAIS: { titulo: string; url: string }[] = [
  {
    titulo: "Reforma Tributária do Consumo — entenda",
    url: "https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/entenda",
  },
  {
    titulo: "Orientações da Reforma Tributária",
    url: "https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/orientacoes-da-reforma-tributaria",
  },
  {
    titulo: "Cronograma oficial da transição",
    url: "https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/orientacoes-da-reforma-tributaria/cronograma",
  },
  {
    titulo: "Novas regras do Simples Nacional e a transição (nov/2026)",
    url: "https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/novembro/comite-gestor-do-simples-nacional-publica-novas-regras-para-o-simples-nacional-e-para-a-transicao-da-reforma-tributaria",
  },
]

// Base legal citada na metodologia (sem URL fixa — confirmar sempre a versão
// vigente no Planalto / Portal do Simples Nacional).
export const FONTES_LEGAIS: string[] = [
  "LC 123/2006 — Simples Nacional e MEI (Anexos I a V e art. 18-A)",
  "LC 214/2025 — Reforma Tributária do Consumo (CBS e IBS)",
  "LC 227/2026 — ajustes da Reforma Tributária",
  "Resoluções CGSN nº 190, 194 e 196 de 2026",
  "Portal do Simples Nacional (gov.br)",
]

// =============================================================================
// Diferença estimada (resultado livre) e Relatório personalizado (pós-cadastro)
// =============================================================================

export interface DiferencaReforma {
  mensalMin: number // novo mínimo − atual (negativo = pode pagar menos)
  mensalMax: number // novo máximo − atual
  anualMin: number
  anualMax: number
}

export function diferencaReforma(r: ResultadoReforma): DiferencaReforma {
  const mensalMin = r.impostoNovoMin - r.impostoAtual
  const mensalMax = r.impostoNovoMax - r.impostoAtual
  return { mensalMin, mensalMax, anualMin: mensalMin * 12, anualMax: mensalMax * 12 }
}

/** "+ R$ 1.234,00" / "− R$ 500,00" / "R$ 0,00" */
export function formatarDiferenca(v: number): string {
  if (Math.abs(v) < 0.005) return BRL_REFORMA.format(0)
  return `${v > 0 ? "+" : "−"} ${BRL_REFORMA.format(Math.abs(v))}`
}

/** Faixa de diferença: "+ R$ 100,00 a + R$ 300,00" (ou valor único). */
export function formatarFaixaDiferenca(min: number, max: number): string {
  if (Math.abs(max - min) < 0.005) return formatarDiferenca(max)
  return `${formatarDiferenca(min)} a ${formatarDiferenca(max)}`
}

export interface LinhaProjecao {
  ano: number
  fase: string
  impostoMensalMin: number
  impostoMensalMax: number
}

export interface MarcoCronograma {
  quando: string
  oQue: string
}

export interface RelatorioReforma {
  entrada: EntradaReforma
  resultado: ResultadoReforma
  diferenca: DiferencaReforma
  regimeLabel: string
  setorLabel: string
  comparativo: { cenario: string; mensal: number; anual: number; nota: string }[]
  projecao: LinhaProjecao[]
  cronograma: MarcoCronograma[]
  checklist: string[]
}

// Peso ilustrativo do novo modelo em cada ano da transição (SÓ regime regular),
// seguindo a estrutura da LC 214/2025: 2026 fase de teste (compensável); 2027
// a CBS substitui PIS/COFINS; 2028 CBS plena; 2029→2032 ICMS/ISS caem e o IBS
// sobe proporcionalmente; 2033 modelo completo. São pesos ILUSTRATIVOS: as
// alíquotas de cada ano ainda dependem de regulamentação.
const PESO_TRANSICAO: { ano: number; fase: string; peso: number }[] = [
  { ano: 2026, fase: "Teste (CBS 0,9% + IBS 0,1%, compensáveis)", peso: 0 },
  { ano: 2027, fase: "CBS no lugar de PIS/COFINS", peso: 0.33 },
  { ano: 2028, fase: "CBS plena; ICMS/ISS mantidos", peso: 0.33 },
  { ano: 2029, fase: "ICMS/ISS reduzidos; IBS entra em escala", peso: 0.4 },
  { ano: 2030, fase: "ICMS/ISS mais reduzidos; IBS sobe", peso: 0.5 },
  { ano: 2031, fase: "ICMS/ISS mais reduzidos; IBS sobe", peso: 0.6 },
  { ano: 2032, fase: "ICMS/ISS no fim da transição; IBS quase pleno", peso: 0.8 },
  { ano: 2033, fase: "Modelo novo completo (CBS + IBS)", peso: 1 },
]

export function montarRelatorio(entrada: EntradaReforma): RelatorioReforma {
  const resultado = estimarReforma(entrada)
  const diferenca = diferencaReforma(resultado)
  const { regime, setor } = entrada
  const atual = resultado.impostoAtual

  // --- Comparativo de cenários (fundamentado, sem "favorável/atenção" vago) ---
  let comparativo: RelatorioReforma["comparativo"]
  if (regime === "regular") {
    comparativo = [
      { cenario: "Hoje (PIS/COFINS/ICMS/ISS)", mensal: atual, anual: atual * 12, nota: "Carga média estimada do setor" },
      { cenario: "Reforma, com bons créditos", mensal: resultado.impostoNovoMin, anual: resultado.impostoNovoMin * 12, nota: "Compras com nota bem aproveitadas" },
      { cenario: "Reforma, sem créditos", mensal: resultado.impostoNovoMax, anual: resultado.impostoNovoMax * 12, nota: `Teto ilustrativo (${pct(ALIQUOTA_REFERENCIA)} sobre o faturamento)` },
    ]
  } else if (regime === "mei") {
    comparativo = [
      { cenario: "DAS do MEI hoje", mensal: atual, anual: atual * 12, nota: "5% do salário mínimo + taxas fixas da atividade" },
      { cenario: "DAS do MEI na reforma", mensal: atual, anual: atual * 12, nota: "MEI preservado; valor acompanha o salário mínimo a cada ano" },
    ]
  } else {
    comparativo = [
      { cenario: "DAS do Simples hoje", mensal: atual, anual: atual * 12, nota: "Alíquota efetiva da tabela oficial do anexo" },
      { cenario: "DAS do Simples na reforma", mensal: atual, anual: atual * 12, nota: "Simples preservado; o DAS não muda por causa da reforma" },
    ]
  }

  // --- Projeção ano a ano ---
  // Regular: rampa ilustrativa da transição. MEI/Simples: DAS constante (o
  // regime é preservado — nada de aplicar a alíquota do IVA por cima).
  const projecao: LinhaProjecao[] = PESO_TRANSICAO.map(({ ano, fase, peso }) => {
    if (regime === "regular") {
      return {
        ano,
        fase,
        impostoMensalMin: atual + (resultado.impostoNovoMin - atual) * peso,
        impostoMensalMax: atual + (resultado.impostoNovoMax - atual) * peso,
      }
    }
    return {
      ano,
      fase: regime === "mei" ? "MEI preservado (DAS mensal fixo)" : "Simples Nacional preservado",
      impostoMensalMin: atual,
      impostoMensalMax: atual,
    }
  })

  // --- Cronograma macro (datas da transição ≠ obrigações de documento fiscal) ---
  const cronograma: MarcoCronograma[] = [
    { quando: "2026", oQue: "Fase de teste do IBS (0,1%) e da CBS (0,9%), compensáveis. As alíquotas de teste NÃO se aplicam às operações dos optantes pelo Simples Nacional." },
    { quando: "2027", oQue: "A CBS substitui PIS/COFINS (marcos de 1º de janeiro e 1º de março). O IPI é zerado (exceto Zona Franca) e começa o Imposto Seletivo." },
    ...(regime === "simples"
      ? [{ quando: "2027", oQue: "Empresas do Simples podem optar por recolher IBS/CBS pelo regime regular (\"por fora\" do DAS) para dar crédito cheio aos clientes PJ." }]
      : []),
    { quando: "2028", oQue: "CBS em vigor plena; ICMS e ISS seguem mantidos. Ano de ajuste antes do início da substituição do IBS." },
    { quando: "2029 a 2032", oQue: "ICMS e ISS são reduzidos de forma proporcional e o IBS entra na mesma medida, até a virada completa." },
    { quando: "2033", oQue: "ICMS, ISS, PIS, COFINS e IPI deixam de existir. Vale o modelo novo completo: CBS + IBS." },
  ]

  // --- Checklist personalizado por regime, setor e perfil de cliente ---
  const checklist: string[] = [
    "Revisar com o contador o enquadramento tributário para 2027.",
    "Conferir o cadastro de produtos e serviços (NCM, NBS e CFOP corretos) para a nota sair com CBS/IBS.",
    "Garantir que o sistema emissor já gera notas com os campos de CBS e IBS.",
  ]
  if (regime === "regular") {
    checklist.push(
      "Exigir nota fiscal em todas as compras: no modelo novo, cada nota de compra vira crédito.",
      "Mapear fornecedores do Simples e MEI: eles geram menos crédito e isso muda o custo real.",
      "Acompanhar margem e preço mês a mês durante a transição (2029 a 2032).",
    )
  } else if (regime === "simples") {
    checklist.push(
      "Levantar quanto do faturamento vem de clientes PJ para decidir sobre o recolhimento de IBS/CBS por fora.",
      "Simular com o contador o DAS atual contra o recolhimento de IBS/CBS pelo regime regular.",
      "Revisar preços para clientes PJ considerando o crédito que eles podem aproveitar.",
    )
  } else {
    checklist.push(
      "Acompanhar o limite de faturamento do MEI para não ser desenquadrado.",
      "Se vende para empresas, conversar com o contador sobre o impacto do menor crédito gerado pelo MEI na negociação de preço.",
    )
  }
  if (setor === "servicos") {
    checklist.push("Serviços usam poucos insumos: rever contratos de longo prazo e cláusulas de reajuste por mudança tributária.")
  } else {
    checklist.push("Organizar estoque e compras com nota: em comércio e indústria isso aumenta o crédito e reduz a carga efetiva.")
  }

  return {
    entrada,
    resultado,
    diferenca,
    regimeLabel: REGIME_LABEL[regime],
    setorLabel: SETOR_LABEL[setor].charAt(0).toUpperCase() + SETOR_LABEL[setor].slice(1),
    comparativo,
    projecao,
    cronograma,
    checklist,
  }
}
