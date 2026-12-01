import type { Metadata } from "next"
import { MercadoHeader } from "@/components/site/mercado-header"
import { Footer } from "@/components/site/footer"
import { DoisbWebMercadoLanding } from "@/components/site/doisb-web-mercado-landing"
import { ViewContentPixel } from "@/components/site/view-content-pixel"

export const metadata: Metadata = {
  title: "Sistema para Mercado e Minimercado | DoisB Web",
  description:
    "Controle vendas, estoque, validade, fiado, caixa e notas fiscais num só sistema. Online e atualizado para a Reforma Tributária. A partir de R$ 129,90/mês. 5 dias grátis no cartão.",
  keywords:
    "sistema para mercado, sistema para minimercado, sistema para mercearia, PDV para mercado, PDV offline, controle de validade, controle de fiado, NF-e, NFC-e, balança integrada, DoisB Web, sistema de gestão, Reforma Tributária",
  alternates: { canonical: "/doisb-web-mercado" },
  openGraph: {
    title: "DoisB Web — o sistema de gestão do seu mercado",
    description:
      "Vendas, estoque, validade, fiado, caixa e notas fiscais num sistema só. Atualizado para a Reforma Tributária. A partir de R$ 129,90/mês, com 5 dias grátis.",
    type: "website",
    locale: "pt_BR",
    siteName: "DoisB Sistemas",
    url: "/doisb-web-mercado",
  },
  robots: { index: true, follow: true },
}

export default function DoisbWebMercadoPage() {
  return (
    <>
      <MercadoHeader />
      <ViewContentPixel contentName="LP Mercados — Venda Direta" funil="mercados_venda_direta" />
      <main>
        <DoisbWebMercadoLanding />
      </main>
      <Footer />
      {/* respiro para a barra fixa de contratação no mobile */}
      <div className="h-20 md:hidden" aria-hidden />
    </>
  )
}
