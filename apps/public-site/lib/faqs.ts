// Sık sorulanlar. Hem sayfada (Faq.tsx) hem yapılandırılmış veride (FAQPage)
// hem de /llms.txt'te kullanılır; istemci bileşeninden ayrı tutulur ki sunucu
// tarafı da gerçek değeri okuyabilsin.
// Kargo, iade ve garanti cevapları yasal metinlerle (/iade) birebir uyuşmalıdır.
export const FAQS = [
  { q: 'Q-Kart nedir?', a: 'Q-Kart, NFC çipli ve QR kodlu akıllı kartvizittir. Kartı karşındakinin telefonuna yaklaştırdığında ya da QR kodu okuttuğunda dijital profilin açılır; iletişim bilgilerin, sosyal medya hesapların, web siten ve özgeçmişin tek ekranda görünür, kişi seni tek dokunuşla rehberine kaydeder.' },
  { q: 'NFC kart nasıl çalışıyor?', a: 'Kartını karşındakinin telefonuna yaklaştırman yeterli; dijital profilin anında ekranında açılır. Uygulama indirmek gerekmez. NFC desteklemeyen telefonlar için kartın üzerindeki QR kod da aynı işi görür.' },
  { q: 'Hangi telefonlarla uyumlu?', a: 'iPhone XR ve sonrası ile NFC’si olan güncel Android telefonların hepsiyle. NFC’si olmayan ya da kapalı olan telefonlarda kartın üstündeki QR kodu kamerayla okutmak yeterli.' },
  { q: 'Karşımdakinin uygulama indirmesi gerekiyor mu?', a: 'Hayır. Profil, telefonun tarayıcısında açılır. Ne senin ne de karşındakinin bir uygulama kurmasına gerek var.' },
  { q: 'Bilgilerimi sonradan değiştirebilir miyim?', a: 'Evet, istediğin kadar. Panelden bilgilerini, tasarımını, hatta iş ve sosyal görünüm arasında geçişi istediğin an değiştirirsin; kartı yeniden bastırmana gerek kalmaz.' },
  { q: 'Q-Kart ne kadar?', a: 'Klasik PVC kart 399 TL, lazer kazımalı Metal kart 899 TL; ikisi de tek seferlik ücrettir ve KDV dahildir. Ekipler ve şirketler için Kurumsal pakette fiyat, kart adedine göre teklifle belirlenir.' },
  { q: 'Aylık ücret ya da abonelik var mı?', a: 'Hayır. Kart ücreti tek seferliktir; dijital profilin kartla birlikte gelir. İleri düzey özellikler için isteğe bağlı paketler mevcuttur.' },
  { q: 'Kargo ne kadar sürer?', a: 'Siparişler 1-3 iş günü içinde hazırlanıp kargoya verilir ve Türkiye’nin her yerine ücretsiz gönderilir.' },
  { q: 'İade edebilir miyim?', a: 'Evet. Kartını teslim aldıktan sonra 14 gün içinde gerekçe göstermeden iade edebilirsin; üzerine ismin basılmış kişiye özel kartlar da buna dahil. Ücretin tamamı 14 gün içinde iade edilir.' },
  { q: 'Kartımı kaybedersem ne olur?', a: 'Bize bildirdiğinde kart devre dışı bırakılır ve profiline erişimi hemen kesilir. Profilin ve bilgilerin silinmez.' },
  { q: 'Şirketimdeki herkes için kart alabilir miyim?', a: 'Evet. Kurumsal pakette toplu kart üretimi, ekip yönetim paneli ve marka kimliğinize uygun şablon bulunur. Kartlar boş da gönderilebilir; her çalışan kartını ilk okuttuğunda kendi profilini oluşturur.' },
  { q: 'Verilerim güvende mi?', a: 'Ziyaretçi istatistiklerinde IP adresleri KVKK uyumlu şekilde, geri döndürülemez biçimde anonimleştirilir. Profilinde hangi bilgilerin görüneceğine tamamen sen karar verirsin.' },
]

export type Faq = { q: string; a: string }

interface PlanLike { displayName: string; price: number | null; priceLabel: string | null }

// Fiyatlar admin panelinden değişebilir; fiyat cevabını güncel paketlerden üret.
export function faqsWithPlans(plans: PlanLike[]): Faq[] {
  const priced = plans.filter(p => p.price != null)
  if (!priced.length) return FAQS
  const list = priced.map(p => `${p.displayName} kart ${p.price} TL`).join(', ')
  const quoted = plans.filter(p => p.price == null).map(p => p.displayName)
  const a = `${list}; fiyatlar tek seferlik ücrettir ve KDV dahildir.`
    + (quoted.length ? ` ${quoted.join(', ')} pakette fiyat, kart adedine göre teklifle belirlenir.` : '')
  return FAQS.map(f => (f.q === 'Q-Kart ne kadar?' ? { ...f, a } : f))
}
