import type { Metadata } from "next"
import { Header } from "@/components/site/header"
import { HomeInstitucional } from "@/components/site/home-institucional"
import { Footer } from "@/components/site/footer"

export const metadata: Metadata = {
  title: "DoisB | O sistema certo para organizar a operação da tua empresa",
  description:
    "A DoisB ajuda pequenos e médios negócios a vender, controlar e crescer com mais clareza — DoisB Web, ZWeb e sistemas sob medida, com implantação acompanhada e atendimento humano.",
  keywords:
    "DoisB Web, ERP completo, software house, sistema de gestão, ZWeb, Zucchetti, sistema sob medida, automação de processos, NF-e, PDV, food service, DoisB Sistemas",
  authors: [{ name: "DoisB Sistemas" }],
  alternates: { canonical: "/" },
  openGraph: {
    title: "DoisB | O sistema certo para organizar a operação da tua empresa",
    description:
      "Venda, controle e cresça num sistema só. DoisB Web, ZWeb e sistemas sob medida, com implantação acompanhada e atendimento humano.",
    type: "website",
    locale: "pt_BR",
    siteName: "DoisB Sistemas",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "DoisB | O sistema certo para organizar a operação da tua empresa",
    description:
      "DoisB Web, ZWeb e sistemas sob medida. Do ERP completo ao sistema do seu jeito.",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HomeInstitucional />
      </main>
      <Footer />
    </>
  )
}
