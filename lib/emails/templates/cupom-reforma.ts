function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string)
}

// E-mail do cupom da Calculadora da Reforma: 10% na 1ª mensalidade do DoisB Web
// Standard. Entregue também na tela; o código é colado no checkout.
export function templateCupomReforma(cupom: string, linkContratar: string): string {
  const code = esc(cupom)
  const link = esc(linkContratar)

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:48px 16px;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:580px;">
        <tr>
          <td style="background:#0f172a;padding:32px 40px;text-align:center;">
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">Seu cupom de desconto</h1>
            <p style="margin:6px 0 0;color:#bfdbfe;font-size:13px;">DoisB Sistemas</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 20px;">
              Agora que você já sabe o que muda com a Reforma Tributária, dê o próximo passo e prepare a sua empresa.
              Aqui está o seu cupom de <strong style="color:#0f172a;">10% de desconto na primeira mensalidade do DoisB Web Standard</strong>.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr><td align="center" style="padding:8px 0;">
                <div style="display:inline-block;border:2px dashed #10b981;background:#ecfdf5;border-radius:10px;padding:18px 36px;">
                  <p style="margin:0 0 4px;color:#047857;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:700;">Cupom</p>
                  <p style="margin:0;color:#065f46;font-size:28px;font-weight:800;letter-spacing:3px;">${code}</p>
                </div>
              </td></tr>
            </table>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr><td align="center">
                <a href="${link}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;padding:16px 40px;border-radius:8px;font-weight:700;font-size:16px;">
                  Contratar o DoisB Web Standard
                </a>
              </td></tr>
            </table>
            <p style="margin:0 0 20px;color:#475569;font-size:14px;line-height:1.6;">
              No checkout, cole o código <strong>${code}</strong> no campo de cupom. O desconto vale para a
              <strong>primeira mensalidade</strong> do plano Standard.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#eff6ff;border-radius:8px;margin-bottom:24px;">
              <tr><td style="padding:20px 24px;">
                <p style="margin:0 0 8px;color:#1e3a8a;font-size:14px;font-weight:700;">O DoisB Web organiza o seu dia a dia</p>
                <p style="margin:0;color:#374151;font-size:14px;line-height:1.6;">
                  Vendas, estoque, financeiro e emissão de notas fiscais no mesmo sistema, com atualizações fiscais contínuas
                  e atendimento humano. 5 dias grátis no cartão, sem fidelidade.
                </p>
              </td></tr>
            </table>
            <p style="color:#94a3b8;font-size:12px;line-height:1.6;margin:0;">
              Benefício limitado à primeira mensalidade do DoisB Web Standard, conforme as condições comerciais vigentes.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f8fafc;padding:20px 40px;text-align:center;border-top:1px solid #e2e8f0;">
            <p style="margin:0;color:#94a3b8;font-size:12px;">DoisB Sistemas — Venda. Controle. Cresça.</p>
            <p style="margin:6px 0 0;color:#94a3b8;font-size:11px;">Você recebeu este e-mail porque pediu o cupom na Calculadora da Reforma.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}
