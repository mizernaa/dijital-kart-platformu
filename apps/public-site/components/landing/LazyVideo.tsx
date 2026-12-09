'use client'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

/**
 * Ekrana yaklaşınca yüklenip oynayan, ekrandan çıkınca duran arka plan videosu.
 * `autoPlay` + `preload="metadata"` kombinasyonunda tarayıcı autoPlay yüzünden
 * videoyu sayfa açılır açılmaz TAMAMEN indirir (landing'de ~4.8 MB, mobil veriyle).
 * Burada preload="none" + play() yalnızca görünürken çağrılır; poster ilk karede durur.
 */
export function LazyVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const video = ref.current
    if (!video || reduce) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { rootMargin: '200px 0px', threshold: 0.01 }
    )
    io.observe(video)
    return () => io.disconnect()
  }, [reduce])

  return (
    <video ref={ref} className={className} muted loop playsInline preload="none" poster={poster} aria-hidden="true">
      <source src={src} type="video/mp4" />
    </video>
  )
}
