import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Q-Kart — NFC Dijital Kartvizit',
    short_name: 'Q-Kart',
    description: 'NFC çipli ve QR kodlu akıllı kartvizit. Tek dokunuşla iletişim bilgilerini, sosyal medyanı ve özgeçmişini paylaş.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1B1D21',
    theme_color: '#1B1D21',
    lang: 'tr',
    icons: [
      { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/assets/logo-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/assets/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
