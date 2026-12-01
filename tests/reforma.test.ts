import { test } from "node:test"
import assert from "node:assert/strict"
import {
  dasMei,
  dasSimples,
  aliquotaEfetivaSimples,
  faixaSimples,
  salarioMinimo,
  SIMPLES_TETO_RBT12,
} from "../lib/reforma-tabelas"
import { estimarReforma, montarRelatorio } from "../lib/reforma"

// ---------------------------------------------------------------------------
// MEI 2026 (salário mínimo R$ 1.621,00 → INSS R$ 81,05)
// ---------------------------------------------------------------------------
test("salário mínimo de 2026 é R$ 1.621,00", () => {
  assert.equal(salarioMinimo(2026), 1621)
})

test("MEI comércio 2026 = R$ 82,05", () => {
  assert.equal(dasMei("comercio", 2026), 82.05)
})

test("MEI indústria 2026 = R$ 82,05", () => {
  assert.equal(dasMei("industria", 2026), 82.05)
})

test("MEI serviços 2026 = R$ 86,05", () => {
  assert.equal(dasMei("servicos", 2026), 86.05)
})

test("MEI comércio e serviços 2026 = R$ 87,05", () => {
  assert.equal(dasMei("comercio_servicos", 2026), 87.05)
})

// ---------------------------------------------------------------------------
// Simples Nacional — RBT12 R$ 360.000, receita mensal R$ 30.000
// ---------------------------------------------------------------------------
test("Simples Anexo III: DAS = R$ 2.580,00", () => {
  assert.equal(dasSimples("III", 30_000, 360_000), 2_580)
})

test("Simples Anexo IV (sem CPP no DAS): DAS = R$ 2.025,00", () => {
  assert.equal(dasSimples("IV", 30_000, 360_000), 2_025)
})

test("Simples Anexo V: DAS = R$ 5.025,00", () => {
  assert.equal(dasSimples("V", 30_000, 360_000), 5_025)
})

// ---------------------------------------------------------------------------
// Alíquota efetiva e faixas
// ---------------------------------------------------------------------------
test("Anexo III efetiva em RBT12 360k = 8,6%", () => {
  assert.ok(Math.abs(aliquotaEfetivaSimples("III", 360_000) - 0.086) < 1e-9)
})

test("RBT12 no teto da faixa fica na própria faixa (360k → faixa 2)", () => {
  assert.equal(faixaSimples("III", 360_000).nominal, 0.112)
})

test("RBT12 logo acima de 360k sobe de faixa", () => {
  assert.equal(faixaSimples("III", 360_000.01).nominal, 0.135)
})

test("primeira faixa não tem parcela a deduzir", () => {
  assert.equal(faixaSimples("I", 100_000).deduzir, 0)
  assert.equal(aliquotaEfetivaSimples("I", 100_000), 0.04)
})

test("RBT12 zero não quebra (alíquota 0)", () => {
  assert.equal(aliquotaEfetivaSimples("III", 0), 0)
  assert.equal(dasSimples("III", 30_000, 0), 0)
})

test("acima do teto do Simples usa a última faixa", () => {
  const f = faixaSimples("I", SIMPLES_TETO_RBT12 + 1_000_000)
  assert.equal(f.ate, SIMPLES_TETO_RBT12)
})

// ---------------------------------------------------------------------------
// Integração do motor (estimarReforma / montarRelatorio)
// ---------------------------------------------------------------------------
test("motor MEI: impostoAtual = DAS real e IVA não se aplica", () => {
  const r = estimarReforma({ regime: "mei", setor: "comercio", faturamentoMensal: 5_000 })
  assert.equal(r.impostoAtual, 82.05)
  assert.equal(r.impostoNovoMax, 82.05) // MEI preservado: não muda
  assert.equal(r.aliquotaReferencia, 0) // 26,5% NÃO se aplica ao MEI
})

test("motor Simples serviços: usa Anexo III e RBT12 = faturamento × 12", () => {
  const r = estimarReforma({ regime: "simples", setor: "servicos", faturamentoMensal: 30_000 })
  assert.equal(r.impostoAtual, 2_580) // Anexo III, RBT12 360k
  assert.equal(r.impostoNovoMax, 2_580) // Simples preservado
  assert.equal(r.aliquotaReferencia, 0)
})

test("motor Simples aceita anexo e RBT12 informados", () => {
  const r = estimarReforma({ regime: "simples", setor: "servicos", faturamentoMensal: 30_000, anexo: "IV", rbt12: 360_000 })
  assert.equal(r.impostoAtual, 2_025)
})

test("motor regular: aplica a alíquota de referência (26,5%)", () => {
  const r = estimarReforma({ regime: "regular", setor: "comercio", faturamentoMensal: 100_000 })
  assert.equal(r.aliquotaReferencia, 0.265)
  assert.equal(r.impostoNovoMax, 26_500) // teto: 26,5% sobre o faturamento
})

test("consistência prévia × relatório: mesmo impostoAtual", () => {
  const entrada = { regime: "simples" as const, setor: "comercio" as const, faturamentoMensal: 40_000 }
  const previa = estimarReforma(entrada)
  const rel = montarRelatorio(entrada)
  assert.equal(rel.resultado.impostoAtual, previa.impostoAtual)
  assert.equal(rel.comparativo[0].mensal, previa.impostoAtual)
})
