// Fiyat paketleri (admin panelindeki PricingPlan). Sunucuda çekilir ki fiyatlar
// sayfanın HTML'inde, yapılandırılmış veride ve /llms.txt'te görünsün.
export interface Plan {
  id: string
  slug: string
  displayName: string
  tagline: string
  price: number | null
  priceLabel: string | null
  currency: string
  period: string
  featured: boolean
  features: string[]
  ctaText: string
}

const API_URL = process.env.API_URL || 'http://localhost:3001'

export async function fetchPlans(): Promise<Plan[]> {
  try {
    const res = await fetch(`${API_URL}/p/plans`, { next: { revalidate: 600 } })
    if (!res.ok) return []
    const json = await res.json()
    return json?.success ? json.data : []
  } catch {
    return [] // API erişilemezse sayfa yine açılır; fiyat bölümü istemcide yeniden dener
  }
}
