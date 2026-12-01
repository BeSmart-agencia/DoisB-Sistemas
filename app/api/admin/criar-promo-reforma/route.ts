import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin/require-admin"
import { stripe } from "@/lib/stripe/client"
import { CUPOM_REFORMA } from "@/lib/planos"

// Cria, uma única vez, o cupom da Calculadora da Reforma no Stripe:
//   - Coupon: 10% off, duration=once (só a 1ª fatura = "primeira mensalidade"),
//     restrito ao produto do DoisB Web Standard (applies_to.products).
//   - Promotion code REFORMA10: o código que o cliente cola no checkout
//     (o checkout do DoisB Web já vai com allow_promotion_codes: true).
// Acesse /api/admin/criar-promo-reforma uma vez, logado como admin.

const COUPON_ID = "REFORMA_DOISB_WEB_STD_10"

export async function GET() {
  const { response } = await requireAdmin()
  if (response) return response

  // Produto(s) do Standard a partir dos price ids (mensal e anual).
  const priceIds = [
    process.env.STRIPE_PRICE_DOISB_STANDARD_MENSAL,
    process.env.STRIPE_PRICE_DOISB_STANDARD_ANUAL,
  ].filter(Boolean) as string[]

  if (priceIds.length === 0) {
    return NextResponse.json(
      { error: "STRIPE_PRICE_DOISB_STANDARD_MENSAL/_ANUAL não configurados." },
      { status: 500 },
    )
  }

  const products = new Set<string>()
  for (const pid of priceIds) {
    try {
      const price = await stripe.prices.retrieve(pid)
      const prod = typeof price.product === "string" ? price.product : price.product?.id
      if (prod) products.add(prod)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      return NextResponse.json({ error: `Falha ao ler o price ${pid}: ${msg}` }, { status: 500 })
    }
  }
  if (products.size === 0) {
    return NextResponse.json({ error: "Não encontrei o produto do DoisB Web Standard no Stripe." }, { status: 500 })
  }

  const resultado: Record<string, unknown> = { produtos: Array.from(products) }

  // 1. Cupom 10% once, restrito ao(s) produto(s) do Standard.
  try {
    const coupon = await stripe.coupons.create({
      id: COUPON_ID,
      name: "Reforma 10% 1a mensalidade (Standard)", // Stripe limita a 40 chars
      percent_off: 10,
      duration: "once",
      applies_to: { products: Array.from(products) },
      metadata: { promo: "reforma_2027", funil: "reforma_tributaria_2027" },
    })
    resultado.cupom = coupon.id
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    resultado.cupom = msg.toLowerCase().includes("already exists") ? `${COUPON_ID} (já existia)` : `ERRO: ${msg}`
  }

  // 2. Código de promoção REFORMA10 → cupom.
  try {
    const promo = await stripe.promotionCodes.create({
      promotion: { type: "coupon", coupon: COUPON_ID },
      code: CUPOM_REFORMA,
      active: true,
      metadata: { promo: "reforma_2027" },
    })
    resultado.promotion_code = `${promo.code} (${promo.id})`
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    resultado.promotion_code = msg.toLowerCase().includes("already")
      ? `${CUPOM_REFORMA} (já existia)`
      : `ERRO: ${msg}`
  }

  return NextResponse.json({ ok: true, ...resultado })
}
