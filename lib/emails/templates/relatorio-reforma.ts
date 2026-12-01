import { BRL_REFORMA, formatarFaixaDiferenca, FONTES_OFICIAIS, METODOLOGIA_ATUALIZADA_EM, type RelatorioReforma } from "@/lib/reforma"

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string)
}

export function templateRelatorioReforma(nome: string, relatorio: RelatorioReforma, linkRelatorio: string): string {
  const { resultado, diferenca } = relatorio
  const primeiroNome = esc(nome.trim().split(/\s+/)[0] || nome)
  const novo =
    Math.abs(resultado.impostoNovoMax - resultado.impostoNovoMin) < 0.005
      ? BRL_REFORMA.format(resultado.impostoNovoMax)
      : `${BRL_REFORMA.format(resultado.impostoNovoMin)} a ${BRL_REFORMA.format(resultado.impostoNovoMax)}`
  const link = esc(linkRelatorio)
  const checklist = relatorio.checklist
    .slice(0, 4)
    .map((c) => `<p style="margin:0 0 8px;color:#374151;font-size:14px;line-height:1.6;">✅ ${esc(c)}</p>`)
    .join("")
  const fontes = FONTES_OFICIAIS
    .map((f) => `<p style="margin:0 0 6px;"><a href="${esc(f.url)}" style="color:#1d4ed8;font-size:12px;text-decoration:underline;">${esc(f.titulo)} →</a></p>`)
    .join("")

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:48px 16px;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:580px;">
        <tr>
          <td style="background:#0f172a;padding:32px 40px;text-align:center;">
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">Seu relatório da Reforma Tributária</h1>
            <p style="margin:6px 0 0;color:#bfdbfe;font-size:13px;">DoisB Sistemas</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 20px;">
              Olá, <strong style="color:#0f172a;">${primeiroNome}</strong>! Aqui está o relatório personalizado da sua simulação
              (${esc(relatorio.regimeLabel)} · ${esc(relatorio.setorLabel)}).
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#eff6ff;border-radius:8px;margin-bottom:24px;">
              <tr><td style="padding:20px 24px;">
                <p style="margin:0 0 6px;color:#1e3a8a;font-size:13px;">Você paga hoje (estimado): <strong>${BRL_REFORMA.format(resultado.impostoAtual)}/mês</strong></p>
                <p style="margin:0 0 6px;color:#1e3a8a;font-size:13px;">Estimativa na reforma: <strong>${novo}/mês</strong></p>
                <p style="margin:0;color:#1e3a8a;font-size:13px;">Diferença estimada: <strong>${formatarFaixaDiferenca(diferenca.mensalMin, diferenca.mensalMax)}/mês</strong></p>
              </td></tr>
            </table>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
              <tr><td align="center">
                <a href="${link}" style="display:inline-block;background:#1d4ed8;color:#ffffff;text-decoration:none;padding:16px 40px;border-radius:8px;font-weight:700;font-size:16px;">
                  Ver meu relatório completo
                </a>
              </td></tr>
            </table>
            <p style="margin:0 0 12px;color:#0f172a;font-size:14px;font-weight:700;">No relatório completo:</p>
            <p style="margin:0 0 20px;color:#475569;font-size:14px;line-height:1.6;">
              comparativo de cenários, projeção ano a ano até 2033, cronograma da reforma e checklist de preparação.
            </p>
            <p style="margin:0 0 12px;color:#0f172a;font-size:14px;font-weight:700;">Primeiros passos do seu checklist:</p>
            ${checklist}
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#ecfdf5;border-radius:8px;border-left:4px solid #059669;margin:24px 0;">
              <tr><td style="padding:20px 24px;">
                <p style="margin:0 0 8px;color:#065f46;font-size:14px;font-weight:700;">Prepare sua empresa com o DoisB Web</p>
                <p style="margin:0 0 12px;color:#374151;font-size:14px;line-height:1.6;">
                  Vendas, estoque, financeiro e emissão de notas fiscais no mesmo sistema, com atualizações fiscais contínuas
                  e atendimento humano. A partir de R$ 129,90/mês, com 5 dias grátis.
                </p>
                <a href="https://doisbsistemas.com.br/sistema-para-comercio?utm_source=email&utm_medium=relatorio-reforma&utm_campaign=reforma_tributaria_2027"
                   style="color:#059669;font-weight:700;font-size:14px;">Conhecer o DoisB Web →</a>
              </td></tr>
            </table>
            <p style="color:#94a3b8;font-size:12px;line-height:1.6;margin:0 0 20px;">
              Estimativa ilustrativa, que não substitui a orientação do seu contador. O link do relatório é pessoal: não compartilhe.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e8f0;">
              <tr><td style="padding:20px 0 0;">
                <p style="margin:0 0 6px;color:#0f172a;font-size:13px;font-weight:700;">Fontes oficiais (Receita Federal)</p>
                <p style="margin:0 0 12px;color:#94a3b8;font-size:12px;line-height:1.6;">
                  As regras e o cronograma são do governo. Os valores acima são estimativas da DoisB, não resultados oficiais.
                </p>
                ${fontes}
                <p style="margin:10px 0 0;color:#cbd5e1;font-size:11px;">Metodologia e fontes revisadas em ${METODOLOGIA_ATUALIZADA_EM}.</p>
              </td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background:#f8fafc;padding:20px 40px;text-align:center;border-top:1px solid #e2e8f0;">
            <p style="margin:0;color:#94a3b8;font-size:12px;">DoisB Sistemas — Venda. Controle. Cresça.</p>
            <p style="margin:6px 0 0;color:#94a3b8;font-size:11px;">Você recebeu este e-mail porque solicitou o relatório na Calculadora da Reforma.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}
