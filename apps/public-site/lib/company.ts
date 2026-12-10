// Satıcı / veri sorumlusu bilgileri. Yasal sayfalar, alt bilgi ve WhatsApp
// düğmesi buradan okur; bilgi değişirse tek yerden güncellenir.
export const COMPANY = {
  brand: 'Q-Kart',
  title: 'QANS Bilişim Teknolojileri San. ve Tic. Ltd. Şti.',
  address: 'Kavacık Mah. FSM Cad. Otağcı Sok. No:1, Beykoz / İstanbul',
  email: 'info@qansbilisim.com.tr',
  phone: '+90 546 693 22 02',
  phone2: '+90 216 693 22 02',
  whatsapp: '905466932202', // wa.me biçimi: ülke kodu + numara, boşluksuz
  mersis: '062905511900013',
  taxOffice: 'Beykoz V.D.',
  taxNo: '629055119',
  site: 'qansvizit.com',
  // Şirketin resmi hesapları (axelis.com.tr'de listelenenler). Yeni hesap açılınca buraya ekle.
  socials: [{ name: 'Instagram', url: 'https://www.instagram.com/qansbilisim/' }],
} as const

export const telHref = (p: string) => `tel:${p.replace(/\s/g, '')}`

export function whatsappHref(text = 'Merhaba, Q-Kart hakkında bilgi almak istiyorum.') {
  return `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(text)}`
}
