"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

// Header exclusivo da landing de mercado: mantem o visitante na pagina
// (ancoras para secoes proprias) e CTA direto pro teste gratis.
// O institucional (home, outros produtos) vive no rodape.
const CADASTRO = "/cadastro?produto=doisb-web&plano=essencial&intervalo=mensal"

const LINKS = [
  { label: "Funcionalidades", href: "#funcionalidades" },
  { label: "Planos", href: "#planos" },
  { label: "Dúvidas", href: "#duvidas" },
]

export function MercadoHeader() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#inicio" className="flex items-center" aria-label="DoisB Web — início">
          <Image
            src="/logos/doisb-color.png"
            alt="DoisB Sistemas"
            width={120}
            height={63}
            className="h-11 w-auto object-contain sm:h-12"
            priority
          />
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={cn(
                "text-sm font-semibold transition-colors",
                scrolled ? "text-slate-600 hover:text-emerald-700" : "text-white/85 hover:text-white"
              )}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <a
          href={CADASTRO}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-500"
        >
          Testar grátis
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </header>
  )
}
