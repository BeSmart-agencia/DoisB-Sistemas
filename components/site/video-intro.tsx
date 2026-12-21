"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { Play, X } from "lucide-react"

const VISTO_KEY = "doisbweb-intro-visto"

export function VideoIntro() {
  const [show, setShow] = useState(true)
  const [started, setStarted] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useLayoutEffect(() => {
    if (sessionStorage.getItem(VISTO_KEY)) setShow(false)
  }, [])

  useLayoutEffect(() => {
    if (!show) return
    const original = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = original
    }
  }, [show])

  function fechar() {
    sessionStorage.setItem(VISTO_KEY, "1")
    setShow(false)
  }

  function assistir() {
    setStarted(true)
    videoRef.current?.play()
  }

  if (!show) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        playsInline
        preload="auto"
        poster="/videos/doisbweb-lancamento-poster.jpg"
        onEnded={fechar}
        className="h-full w-full object-contain"
      >
        <source src="/videos/doisbweb-lancamento.mp4" type="video/mp4" />
      </video>

      <button
        onClick={fechar}
        aria-label="Pular vídeo"
        className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur transition-colors hover:bg-white/20"
      >
        Pular
        <X className="h-3.5 w-3.5" />
      </button>

      {!started && (
        <button
          onClick={assistir}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40 transition-colors hover:bg-black/50"
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-xl transition-transform group-hover:scale-105">
            <Play className="ml-1 h-8 w-8 fill-slate-950 text-slate-950" />
          </span>
          <span className="text-sm font-bold text-white">Assistir com som</span>
        </button>
      )}
    </div>
  )
}
