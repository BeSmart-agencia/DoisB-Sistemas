// =============================================================================
// Estimativa simplificada da Reforma Tributária do Consumo (CBS + IBS)
// =============================================================================
// ATENÇÃO: isto é uma ESTIMATIVA ILUSTRATIVA para o chamariz (lead magnet),
// não um cálculo fiscal oficial. Usa a alíquota de referência divulgada
// (~26,5%) e cargas médias por setor. A carga real depende de créditos,
// NCM, margem e da transição (2029→2033). O cálculo oficial da Receita
// Federal (repos RTC, licença MIT) entra numa fase seguinte.

export type Regime = "mei" | "simples" | "regular"
export type Setor = "comercio" | "servicos" | "industria"

export interface EntradaReforma {
  regime: Regime
  setor: Setor
  faturamentoMensal: number
}

export interface ResultadoReforma {
  impactoNivel: "baixo" | "medio" | "alto"
  impactoLabel: string
  resumo: string
  impostoAtual: number // R$/mês estimado no modelo de hoje
  impostoNovoMin: number // R$/mês estimado no novo modelo (com créditos)
  impostoNovoMax: number // R$/mês estimado no novo modelo (teto, sem créditos)
  aliquotaReferencia: number // 0,265
  pontos: string[]
}

// Alíquota de referência total CBS + IBS (valor amplamente divulgado).
export const ALIQUOTA_REFERENCIA = 0.265

// Carga efetiva estimada (sobre o faturamento) hoje, por setor.
const CARGA_REGULAR_ATUAL: Record<Setor, number> = { comercio: 0.22, servicos: 0.135, industria: 0.25 }
const CARGA_SIMPLES_ATUAL: Record<Setor, number> = { comercio: 0.08, servicos: 0.14, industria: 0.09 }
const DAS_MEI = 76 // DAS fixo mensal aproximado do MEI

const SETOR_LABEL: Record<Setor, string> = {
  comercio: "comércio",
  servicos: "serviços",
  industria: "indústria",
}

export function estimarReforma({ regime, setor, faturamentoMensal }: EntradaReforma): ResultadoReforma {
  const f = Math.max(0, faturamentoMensal || 0)
  const setorNome = SETOR_LABEL[setor]

  if (regime === "mei") {
    return {
      impactoNivel: "baixo",
      impactoLabel: "Impacto baixo",
      resumo:
        "O MEI foi mantido na reforma. Você continua recolhendo o valor fixo mensal (DAS), sem entrar na complexidade do novo IVA.",
      impostoAtual: DAS_MEI,
      impostoNovoMin: DAS_MEI,
      impostoNovoMax: DAS_MEI,
      aliquotaReferencia: ALIQUOTA_REFERENCIA,
      pontos: [
        "Seu DAS fixo mensal continua — a reforma preserva o MEI.",
        "Atenção ao crédito: empresas que compram de MEI aproveitam menos crédito. Se você vende para outras empresas (PJ), isso pode pesar na negociação.",
        "Se o B2B for importante pra você, dá pra avaliar recolher CBS/IBS por fora para dar crédito cheio ao cliente.",
      ],
    }
  }

  if (regime === "simples") {
    const atual = f * CARGA_SIMPLES_ATUAL[setor]
    return {
      impactoNivel: "medio",
      impactoLabel: "Impacto médio",
      resumo:
        `Você pode continuar no Simples Nacional, e o seu imposto fica parecido com o de hoje. O ponto-chave no ${setorNome} é o crédito: clientes PJ vão querer a nota com CBS/IBS destacado para se creditarem.`,
      impostoAtual: atual,
      impostoNovoMin: atual * 0.95,
      impostoNovoMax: atual * 1.1,
      aliquotaReferencia: ALIQUOTA_REFERENCIA,
      pontos: [
        "Você pode permanecer no Simples (recolhimento unificado no DAS).",
        "Avalie o modelo híbrido: recolher CBS/IBS 'por fora' para dar crédito cheio aos clientes PJ e não perder vendas B2B.",
        "A transição é gradual (fase de testes a partir de 2026/2027, cheia até 2033) — dá tempo de se organizar.",
      ],
    }
  }

  // Regime regular (Lucro Presumido / Real)
  const atual = f * CARGA_REGULAR_ATUAL[setor]
  const novoMax = f * ALIQUOTA_REFERENCIA // sem créditos (teto ilustrativo)
  const novoMin = f * ALIQUOTA_REFERENCIA * 0.5 // com créditos relevantes (piso ilustrativo)
  return {
    impactoNivel: "alto",
    impactoLabel: "Impacto alto",
    resumo:
      `No regime regular, PIS/COFINS/ICMS/ISS dão lugar à CBS + IBS (alíquota de referência de ~26,5%). No ${setorNome}, a sua carga real vai depender muito dos créditos que você conseguir aproveitar.`,
    impostoAtual: atual,
    impostoNovoMin: novoMin,
    impostoNovoMax: novoMax,
    aliquotaReferencia: ALIQUOTA_REFERENCIA,
    pontos: [
      "O novo IVA é não-cumulativo: tudo que você compra com nota vira crédito. Organizar as compras passa a valer dinheiro.",
      setor === "servicos"
        ? "Serviços tendem a sentir mais: hoje o ISS é baixo e usa poucos insumos para creditar."
        : "Comércio e indústria costumam ter mais créditos de insumos — o que ajuda a reduzir a carga efetiva.",
      "Na transição (2029→2033) os tributos antigos e novos convivem — o acompanhamento mês a mês é essencial.",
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
// e-mail para não divergir. Atualize a data quando revisar a metodologia.
export const METODOLOGIA_ATUALIZADA_EM = "novembro de 2026"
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

const REGIME_LABEL: Record<Regime, string> = {
  mei: "MEI",
  simples: "Simples Nacional",
  regular: "Lucro Presumido / Real",
}

// Peso ilustrativo do novo modelo em cada ano da transição (regime regular),
// seguindo a estrutura da LC 214/2025: 2026 é fase de teste (compensável);
// 2027 a CBS substitui PIS/COFINS (~1/3 da alíquota de referência);
// 2029→2032 ICMS/ISS caem 10 p.p. por ano e o IBS sobe; 2033 modelo completo.
const PESO_TRANSICAO: { ano: number; fase: string; peso: number }[] = [
  { ano: 2026, fase: "Teste (CBS 0,9% + IBS 0,1%, compensáveis)", peso: 0 },
  { ano: 2027, fase: "CBS no lugar de PIS/COFINS", peso: 0.33 },
  { ano: 2028, fase: "CBS plena, ICMS/ISS mantidos", peso: 0.33 },
  { ano: 2029, fase: "ICMS/ISS −10%, IBS sobe", peso: 0.4 },
  { ano: 2030, fase: "ICMS/ISS −20%, IBS sobe", peso: 0.47 },
  { ano: 2031, fase: "ICMS/ISS −30%, IBS sobe", peso: 0.53 },
  { ano: 2032, fase: "ICMS/ISS −40%, IBS sobe", peso: 0.6 },
  { ano: 2033, fase: "Modelo novo completo (CBS + IBS)", peso: 1 },
]

export function montarRelatorio(entrada: EntradaReforma): RelatorioReforma {
  const resultado = estimarReforma(entrada)
  const diferenca = diferencaReforma(resultado)
  const { regime, setor } = entrada
  const atual = resultado.impostoAtual

  const comparativo =
    regime === "regular"
      ? [
          { cenario: "Hoje (PIS/COFINS/ICMS/ISS)", mensal: atual, anual: atual * 12, nota: "Carga média estimada do setor" },
          { cenario: "Reforma, com bons créditos", mensal: resultado.impostoNovoMin, anual: resultado.impostoNovoMin * 12, nota: "Compras com nota bem aproveitadas" },
          { cenario: "Reforma, sem créditos", mensal: resultado.impostoNovoMax, anual: resultado.impostoNovoMax * 12, nota: "Teto ilustrativo (26,5% sobre o faturamento)" },
        ]
      : [
          { cenario: regime === "mei" ? "Hoje (DAS do MEI)" : "Hoje (DAS do Simples)", mensal: atual, anual: atual * 12, nota: "Estimativa do recolhimento atual" },
          { cenario: "Reforma, cenário favorável", mensal: resultado.impostoNovoMin, anual: resultado.impostoNovoMin * 12, nota: regime === "mei" ? "MEI preservado" : "Permanecendo no Simples" },
          { cenario: "Reforma, cenário de atenção", mensal: resultado.impostoNovoMax, anual: resultado.impostoNovoMax * 12, nota: regime === "mei" ? "MEI preservado" : "Ajustes de faixa e de preço" },
        ]

  // Projeção ano a ano. No Simples/MEI o DAS continua; a faixa estimada passa
  // a valer a partir de 2027 (opção híbrida e ajustes), sem rampa gradual.
  const projecao: LinhaProjecao[] = PESO_TRANSICAO.map(({ ano, fase, peso }) => {
    const p = regime === "regular" ? peso : ano >= 2027 ? 1 : 0
    return {
      ano,
      fase: regime === "regular" ? fase : regime === "mei" ? "DAS fixo do MEI" : "Simples Nacional (com opção híbrida a partir de 2027)",
      impostoMensalMin: atual + (resultado.impostoNovoMin - atual) * p,
      impostoMensalMax: atual + (resultado.impostoNovoMax - atual) * p,
    }
  })

  const cronograma: MarcoCronograma[] = [
    { quando: "2026", oQue: "Fase de teste: CBS (0,9%) e IBS (0,1%) destacados na nota, compensáveis. Os campos novos já aparecem nos documentos fiscais." },
    { quando: "2027", oQue: "A CBS substitui PIS/COFINS. O IPI é zerado (exceto Zona Franca) e começa o Imposto Seletivo." },
    ...(regime === "simples"
      ? [{ quando: "2027", oQue: "Empresas do Simples podem optar por recolher CBS/IBS por fora do DAS (regime híbrido) para dar crédito cheio aos clientes PJ." }]
      : []),
    { quando: "2029 a 2032", oQue: "ICMS e ISS caem gradualmente (10 p.p. por ano) e o IBS aumenta na mesma proporção." },
    { quando: "2033", oQue: "ICMS e ISS deixam de existir. Vale o modelo novo completo: CBS + IBS." },
  ]

  const checklist: string[] = [
    "Revisar com o contador o enquadramento tributário para 2027.",
    "Conferir o cadastro de produtos e serviços (NCM, NBS e CFOP corretos) para a nota sair com CBS/IBS.",
    "Garantir que o sistema emissor já gera notas com os campos de CBS e IBS.",
  ]
  if (regime === "regular") {
    checklist.push(
      "Exigir nota fiscal em todas as compras: no modelo novo, cada nota de compra vira crédito.",
      "Mapear fornecedores do Simples e MEI: eles geram menos crédito e isso muda o custo real.",
      "Acompanhar margem e preço mês a mês durante a transição (2029 a 2033).",
    )
  } else if (regime === "simples") {
    checklist.push(
      "Levantar quanto do faturamento vem de clientes PJ para decidir sobre o regime híbrido.",
      "Simular com o contador o DAS atual contra o recolhimento de CBS/IBS por fora.",
      "Revisar preços para clientes PJ considerando o crédito que eles podem aproveitar.",
    )
  } else {
    checklist.push(
      "Acompanhar o limite de faturamento do MEI para não ser desenquadrado.",
      "Se vende para empresas, avaliar com o contador se vale recolher CBS/IBS por fora para gerar crédito ao cliente.",
    )
  }
  if (setor === "servicos") {
    checklist.push("Serviços usam poucos insumos: rever contratos de longo prazo e cláusulas de reajuste por mudança tributária.")
  } else {
    checklist.push("Organizar estoque e compras com nota: em comércio e indústria isso reduz a carga efetiva.")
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
