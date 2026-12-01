import { Resend } from "resend"
import type { DadosNovaVenda } from "./templates/interna-nova-venda"
import type { DadosNovoChamado } from "./templates/interna-novo-chamado"
import type { DadosAtivacaoPendente } from "./templates/interna-ativacao-pendente"
import { templatePosCadastro } from "./templates/pos-cadastro"
import { templateAcessoLiberado } from "./templates/acesso-liberado"
import { templatePagamentoFalho } from "./templates/pagamento-falho"
import { templateChamadoConfirmacao } from "./templates/chamado-confirmacao"
import { templateChamadoResposta } from "./templates/chamado-resposta"
import { templateChamadoResolvido } from "./templates/chamado-resolvido"
import { templateInternaNovaVenda } from "./templates/interna-nova-venda"
import { templateInternaNewChamado } from "./templates/interna-novo-chamado"
import { templatePixCobranca } from "./templates/pix-cobranca"
import { templateInternaAtivacaoPendente } from "./templates/interna-ativacao-pendente"
import { templateInternaLeadMarketing, type DadosLeadMarketing } from "./templates/interna-lead-marketing"
import { templateInternaResumoSemanal, type DadosResumoSemanal } from "./templates/interna-resumo-semanal"
import { templateAgendabConvite } from "./templates/agendab-convite"
import { templateDoisbWebAtivacao } from "./templates/doisb-web-ativacao"
import { templateRelatorioReforma } from "./templates/relatorio-reforma"
import { templateCupomReforma } from "./templates/cupom-reforma"
import type { RelatorioReforma } from "@/lib/reforma"
import { PRODUTO_NOME } from "@/lib/planos"

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = "DoisB Sistemas <noreply@doisbsistemas.com.br>"
const INTERNO = ["barthlaisa@gmail.com", "laisabarth@doisbsistemas.com.br", "abelbarth@doisbsistemas.com.br"]

export async function enviarEmailPosCadastro(email: string, nome: string, plano: string, produto: string = "zweb") {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Bem-vindo à DoisB Sistemas — pagamento confirmado!",
    html: templatePosCadastro(nome, plano, produto),
  })
}

export async function enviarEmailAcessoLiberado(
  email: string,
  nome: string,
  credenciais: { usuario: string; senha: string; url: string }
) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Seu acesso ao ZWeb está liberado!",
    html: templateAcessoLiberado(nome, credenciais),
  })
}

/** Relatório personalizado da Calculadora da Reforma. Lança erro se o envio falhar. */
export async function enviarEmailRelatorioReforma(email: string, nome: string, relatorio: RelatorioReforma, link: string) {
  const { error } = await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Seu relatório da Reforma Tributária — DoisB Sistemas",
    html: templateRelatorioReforma(nome, relatorio, link),
  })
  if (error) throw new Error(`Resend: ${error.message}`)
}

/** Cupom da Calculadora da Reforma (10% na 1ª mensalidade do Standard). Lança erro se falhar. */
export async function enviarEmailCupomReforma(email: string, cupom: string, linkContratar: string) {
  const { error } = await resend.emails.send({
    from: FROM,
    to: email,
    subject: `Seu cupom ${cupom} — 10% no DoisB Web Standard`,
    html: templateCupomReforma(cupom, linkContratar),
  })
  if (error) throw new Error(`Resend: ${error.message}`)
}

export async function enviarEmailDoisbWebAtivacao(email: string, nome: string, plano: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Seu DoisB Web está pronto — ative agora!",
    html: templateDoisbWebAtivacao(nome, plano),
  })
}

export async function enviarEmailConviteAgendab(email: string, conviteUrl: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Seu AgendaB está pronto — crie sua clínica!",
    html: templateAgendabConvite(conviteUrl),
  })
}

export async function enviarEmailInternoVendaAgendab(email: string, customerId: string) {
  await resend.emails.send({
    from: FROM,
    to: INTERNO,
    subject: "🎉 Nova assinatura AgendaB!",
    html: `<p>Nova assinatura do <strong>AgendaB</strong> (R$ 249/mês).</p>
           <p>E-mail do cliente: <strong>${email}</strong><br/>
           Stripe customer: ${customerId}</p>
           <p>O convite de cadastro foi enviado automaticamente ao cliente.</p>`,
  })
}

export async function enviarEmailPagamentoFalho(email: string, nome: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Problema com seu pagamento — DoisB Sistemas",
    html: templatePagamentoFalho(nome),
  })
}

export async function enviarEmailConfirmacaoChamado(email: string, nome: string, protocolo: number, assunto: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: `Chamado #${protocolo} recebido — DoisB Sistemas`,
    html: templateChamadoConfirmacao(nome, protocolo, assunto),
  })
}

export async function enviarEmailRespostaChamado(email: string, nome: string, protocolo: number, assunto: string, mensagem: string, atendenteNome: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: `Resposta ao chamado #${protocolo} — DoisB Sistemas`,
    html: templateChamadoResposta(nome, protocolo, assunto, mensagem, atendenteNome),
  })
}

export async function enviarEmailChamadoResolvido(email: string, nome: string, protocolo: number, assunto: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: `Chamado #${protocolo} resolvido — DoisB Sistemas`,
    html: templateChamadoResolvido(nome, protocolo, assunto),
  })
}

export async function enviarEmailInternoNovaVenda(dados: DadosNovaVenda) {
  const nomeProduto = PRODUTO_NOME[dados.produto ?? "zweb"] ?? "ZWeb"
  await resend.emails.send({
    from: FROM,
    to: INTERNO,
    subject: `🎉 Nova venda ${nomeProduto} — ${dados.nome_empresa}`,
    html: templateInternaNovaVenda(dados),
  })
}

export async function enviarEmailInternoNovoChamado(dados: DadosNovoChamado) {
  await resend.emails.send({
    from: FROM,
    to: INTERNO,
    subject: `🎫 Novo chamado — ${dados.assunto}`,
    html: templateInternaNewChamado(dados),
  })
}

export async function enviarEmailInternoAtivacaoPendente(dados: DadosAtivacaoPendente) {
  const nomeProduto = PRODUTO_NOME[dados.produto ?? "zweb"] ?? "ZWeb"
  await resend.emails.send({
    from: FROM,
    to: INTERNO,
    subject: `⚡ Ativar no ${nomeProduto} — ${dados.nome_empresa} (${dados.plano})`,
    html: templateInternaAtivacaoPendente(dados),
  })
}

export async function enviarEmailInternoLeadMarketing(dados: DadosLeadMarketing) {
  const scoreTag = dados.score !== null ? ` — score ${dados.score}` : ""
  await resend.emails.send({
    from: FROM,
    to: INTERNO,
    subject: `📥 Lead novo — ${dados.empresa} (${dados.linha === "sob_medida" ? "sob medida" : "ZWeb"})${scoreTag}`,
    html: templateInternaLeadMarketing(dados),
  })
}

export async function enviarEmailResumoSemanal(assunto: string, dados: DadosResumoSemanal) {
  // Rotina semanal do Marketing OS — vai só para a Laisa (quem lê na segunda)
  await resend.emails.send({
    from: FROM,
    to: ["barthlaisa@gmail.com", "laisabarth@doisbsistemas.com.br"],
    subject: assunto,
    html: templateInternaResumoSemanal(dados),
  })
}

export async function enviarEmailPixCobranca(
  email: string,
  nome: string,
  plano: string,
  vencimento: string,
  linkPagamento: string,
  diasRestantes: number,
) {
  const urgente = diasRestantes <= 1
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: urgente
      ? "⚠️ Último dia — pague seu PIX hoje para não perder o acesso"
      : `PIX vence em ${diasRestantes} dias — DoisB Sistemas`,
    html: templatePixCobranca(nome, plano, vencimento, linkPagamento, diasRestantes),
  })
}
