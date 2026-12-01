// =============================================================================
// Parâmetros tributários versionados por ano — Calculadora da Reforma (DoisB)
// =============================================================================
// Fonte legal e data de atualização em cada bloco. REGRA DURA: a alíquota de
// referência do IVA (CBS + IBS, ~26,5%) vale SÓ para o regime regular. NÃO
// aplicar aos regimes MEI nem Simples Nacional. Ver lib/reforma.ts.
//
// Fontes:
//   - LC 123/2006 (Simples Nacional e MEI), Anexos I a V e art. 18-A.
//   - LC 155/2016 (redação vigente dos Anexos e do Fator R).
//   - LC 214/2025 e LC 227/2026 (Reforma Tributária do Consumo — CBS/IBS).
//   - Resoluções CGSN nº 190, 194 e 196 de 2026.
//   - Portal do Simples Nacional e Receita Federal (ver FONTES em lib/reforma.ts).

export const ANO_BASE = 2026

// Data da última revisão da metodologia e das tabelas abaixo.
export const TABELAS_ATUALIZADAS_EM = "novembro de 2026"

function round2(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100
}

// -----------------------------------------------------------------------------
// MEI — DAS mensal por atividade
// -----------------------------------------------------------------------------
// Composição (LC 123/2006, art. 18-A, § 3º, V):
//   INSS = 5% do salário mínimo vigente
//   + ICMS R$ 1,00 (comércio/indústria)
//   + ISS  R$ 5,00 (serviços)
// O valor NÃO é congelado: acompanha o salário mínimo de cada ano. Para anos
// futuros sem salário mínimo oficial, projeta-se a valores constantes do
// ano-base, com aviso explícito (ver salarioMinimo / isSalarioProjetado).

// Salário mínimo oficial por ano (R$). 2026 = R$ 1.621,00.
const SALARIO_MINIMO: Record<number, number> = { 2026: 1621 }

export const MEI_ICMS = 1
export const MEI_ISS = 5

export type AtividadeMei = "comercio" | "industria" | "servicos" | "comercio_servicos"

/** Salário mínimo do ano. Se não houver valor oficial, usa o do ano-base. */
export function salarioMinimo(ano: number = ANO_BASE): number {
  return SALARIO_MINIMO[ano] ?? SALARIO_MINIMO[ANO_BASE]
}

/** true quando o salário mínimo do ano ainda não é oficial (valor projetado). */
export function isSalarioProjetado(ano: number): boolean {
  return SALARIO_MINIMO[ano] === undefined
}

/** INSS do MEI (5% do salário mínimo do ano). */
export function inssMei(ano: number = ANO_BASE): number {
  return round2(salarioMinimo(ano) * 0.05)
}

/** DAS mensal do MEI por atividade, no ano informado. */
export function dasMei(atividade: AtividadeMei, ano: number = ANO_BASE): number {
  const temIcms = atividade === "comercio" || atividade === "industria" || atividade === "comercio_servicos"
  const temIss = atividade === "servicos" || atividade === "comercio_servicos"
  return round2(inssMei(ano) + (temIcms ? MEI_ICMS : 0) + (temIss ? MEI_ISS : 0))
}

// -----------------------------------------------------------------------------
// Simples Nacional — Anexos I a V
// -----------------------------------------------------------------------------
// LC 123/2006, Anexos I a V (redação da LC 155/2016, vigente em 2026).
// Cada faixa: teto da RBT12, alíquota nominal (fração) e parcela a deduzir (R$).
// Alíquota efetiva = (RBT12 × nominal − deduzir) / RBT12.

export type Anexo = "I" | "II" | "III" | "IV" | "V"

export interface FaixaSimples {
  ate: number // teto da Receita Bruta dos últimos 12 meses (RBT12) nesta faixa
  nominal: number // alíquota nominal (fração: 0,112 = 11,2%)
  deduzir: number // parcela a deduzir (R$)
}

export const SIMPLES_ANEXOS: Record<Anexo, FaixaSimples[]> = {
  // Anexo I — Comércio
  I: [
    { ate: 180_000, nominal: 0.04, deduzir: 0 },
    { ate: 360_000, nominal: 0.073, deduzir: 5_940 },
    { ate: 720_000, nominal: 0.095, deduzir: 13_860 },
    { ate: 1_800_000, nominal: 0.107, deduzir: 22_500 },
    { ate: 3_600_000, nominal: 0.143, deduzir: 87_300 },
    { ate: 4_800_000, nominal: 0.19, deduzir: 378_000 },
  ],
  // Anexo II — Indústria
  II: [
    { ate: 180_000, nominal: 0.045, deduzir: 0 },
    { ate: 360_000, nominal: 0.078, deduzir: 5_940 },
    { ate: 720_000, nominal: 0.1, deduzir: 13_860 },
    { ate: 1_800_000, nominal: 0.112, deduzir: 22_500 },
    { ate: 3_600_000, nominal: 0.147, deduzir: 85_500 },
    { ate: 4_800_000, nominal: 0.3, deduzir: 720_000 },
  ],
  // Anexo III — Serviços (locação de bens, e serviços do art. 18, § 5º-B)
  III: [
    { ate: 180_000, nominal: 0.06, deduzir: 0 },
    { ate: 360_000, nominal: 0.112, deduzir: 9_360 },
    { ate: 720_000, nominal: 0.135, deduzir: 17_640 },
    { ate: 1_800_000, nominal: 0.16, deduzir: 35_640 },
    { ate: 3_600_000, nominal: 0.21, deduzir: 125_640 },
    { ate: 4_800_000, nominal: 0.33, deduzir: 648_000 },
  ],
  // Anexo IV — Serviços (art. 18, § 5º-C). CPP patronal RECOLHIDA FORA do DAS.
  IV: [
    { ate: 180_000, nominal: 0.045, deduzir: 0 },
    { ate: 360_000, nominal: 0.09, deduzir: 8_100 },
    { ate: 720_000, nominal: 0.102, deduzir: 12_420 },
    { ate: 1_800_000, nominal: 0.14, deduzir: 39_780 },
    { ate: 3_600_000, nominal: 0.22, deduzir: 183_780 },
    { ate: 4_800_000, nominal: 0.33, deduzir: 828_000 },
  ],
  // Anexo V — Serviços (art. 18, § 5º-I). Fator R < 28% cai aqui; ≥ 28% vai ao III.
  V: [
    { ate: 180_000, nominal: 0.155, deduzir: 0 },
    { ate: 360_000, nominal: 0.18, deduzir: 4_500 },
    { ate: 720_000, nominal: 0.195, deduzir: 9_900 },
    { ate: 1_800_000, nominal: 0.205, deduzir: 17_100 },
    { ate: 3_600_000, nominal: 0.23, deduzir: 62_100 },
    { ate: 4_800_000, nominal: 0.305, deduzir: 540_000 },
  ],
}

/** Teto de faturamento do Simples (RBT12). Acima disso, desenquadra. */
export const SIMPLES_TETO_RBT12 = 4_800_000
/** Teto de faturamento do MEI em 2026 (LC 123/2006; sem o MEI caminhoneiro). */
export const MEI_TETO_ANUAL = 81_000
/** Fator R: folha / receita. ≥ 28% tributa pelo Anexo III; abaixo, Anexo V. */
export const FATOR_R_LIMITE = 0.28

/** Faixa do Anexo para a RBT12 dada (primeira cujo teto comporta a RBT12). */
export function faixaSimples(anexo: Anexo, rbt12: number): FaixaSimples {
  const faixas = SIMPLES_ANEXOS[anexo]
  return faixas.find((f) => rbt12 <= f.ate) ?? faixas[faixas.length - 1]
}

/** Alíquota efetiva do Simples: (RBT12 × nominal − deduzir) / RBT12. */
export function aliquotaEfetivaSimples(anexo: Anexo, rbt12: number): number {
  if (rbt12 <= 0) return 0
  const f = faixaSimples(anexo, rbt12)
  return Math.max(0, (rbt12 * f.nominal - f.deduzir) / rbt12)
}

/**
 * DAS estimado do Simples: receita mensal tributável × alíquota efetiva.
 * NÃO inclui a CPP patronal do Anexo IV (recolhida à parte, fora do DAS).
 */
export function dasSimples(anexo: Anexo, receitaMensalTributavel: number, rbt12: number): number {
  return round2(Math.max(0, receitaMensalTributavel) * aliquotaEfetivaSimples(anexo, rbt12))
}
