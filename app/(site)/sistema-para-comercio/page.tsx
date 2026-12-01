import type { Metadata } from "next"
import { MercadoHeader } from "@/components/site/mercado-header"
import { Footer } from "@/components/site/footer"
import { DoisbWebComercioLanding } from "@/components/site/doisb-web-comercio-landing"
import { ViewContentPixel } from "@/components/site/view-content-pixel"

export const metadata: Metadata = {
  title: "Sistema de Gestão para Lojas e Comércio | DoisB Web",
  description:
    "Controle vendas, estoque, custos, caixa e notas fiscais. ERP online atualizado para a Reforma Tributária. A partir de R$ 129,90. 5 dias grátis no cartão.",
  keywords:
    "sistema para comércio, sistema de gestão para lojas, ERP varejo, sistema PDV, controle de estoque, sistema para loja de roupas, NF-e, NFC-e, DoisB Web, Reforma Tributária",
  alternates: { canonical: "/sistema-para-comercio" },
  openGraph: {
    title: "DoisB Web — sistema de gestão para o seu comércio",
    description:
      "Vendas, estoque, custos, caixa e notas fiscais num sistema só. Atualizado para a Reforma Tributária. A partir de R$ 129,90/mês, com 5 dias grátis.",
    type: "website",
    locale: "pt_BR",
    siteName: "DoisB Sistemas",
    url: "/sistema-para-comercio",
  },
  robots: { index: true, follow: true },
}

export default function SistemaParaComercioPage() {
  return (
    <>
      <MercadoHeader />
      <ViewContentPixel contentName="LP Comércio — Reforma Tributária" funil="reforma_tributaria_2027" />
      <main>
        <DoisbWebComercioLanding />
      </main>
      <Footer />
      {/* respiro para a barra fixa de contratação no mobile */}
      <div className="h-20 md:hidden" aria-hidden />
    </>
  )
}
