// Ürün teknik föyü düzeni: grup etiketi solda, satırlar ince çizgilerle ayrılmış.
// Yalnızca sistemde GERÇEKTEN olan özellikler yazılıdır (eski sürümdeki
// "kim profili ne zaman güncelledi" gibi olmayan iddialar kaldırıldı).
const GROUPS: { label: string; rows: { title: string; desc: string }[] }[] = [
  {
    label: 'Profilin',
    rows: [
      { title: 'Tüm hesapların tek yerde', desc: 'Telefon, e-posta, WhatsApp, Instagram, LinkedIn, web sitesi ve daha fazlası tek sayfada.' },
      { title: 'Dijital CV ve portfolyo', desc: 'Deneyimlerini, eğitimini, projelerini ve referanslarını profiline ekle.' },
      { title: '11 hazır tema, kendi rengin', desc: 'Açık ya da koyu temalardan birini seç, vurgu rengini ve yazı tipini kendin belirle.' },
      { title: 'İş ve sosyal mod', desc: 'Aynı link, iki görünüm: kurumsal kartvizit ya da kişisel sosyal sayfa. Panelden tek tıkla değişir.' },
      { title: 'Ziyaret istatistikleri', desc: 'Profiline kaç kişinin baktığını, kaçının rehbere kaydettiğini ve hangi bağlantına tıklandığını gör.' },
      { title: 'Bana yaz formu', desc: 'Ziyaretçiler profilinden sana mesaj bırakır; mesajlar panelinde toplanır.' },
    ],
  },
  {
    label: 'Ekibin',
    rows: [
      { title: 'Ekip yönetimi', desc: 'Şirket hesabına ekip üyelerini ekle ya da çıkar, herkesin kartını tek panelden takip et.' },
      { title: 'Kurumsal kart üretimi', desc: 'Ekibinin tamamı için kartlar toplu hazırlanır. Ayrıntılar için Kurumsal paketten teklif iste.' },
    ],
  },
  {
    label: 'Kartın',
    rows: [
      { title: 'NFC ve QR aynı kartta', desc: 'NFC destekleyen telefonlarda dokunmak, diğerlerinde QR’ı okutmak yeterli.' },
      { title: 'PVC ya da metal gövde', desc: 'Mat PVC ya da metal gövde; metal kartta logo ve isim lazerle kazınır.' },
      { title: 'Bilgin değişir, kart değişmez', desc: 'Kart yalnızca profil linkini taşır. Numaran ya da ünvanın değişince profili güncellersin, yeni kart bastırmazsın.' },
    ],
  },
]

export default function Features() {
  return (
    <section className="qx-sec qx-light" id="ozellikler">
      <div className="qx-wrap">
        <header className="qx-head">
          <h2 className="qx-h2">Kartın arkasında<br />ne var?</h2>
          <p className="qx-intro">
            Kart bir anahtar; asıl iş, onun açtığı profilde. Bireyler için akıllı bir kartvizit, şirketler
            için ekibin tamamını yöneten bir panel.
          </p>
        </header>
        <div className="qx-spec">
          {GROUPS.map(g => (
            <div className="qx-spec-group" key={g.label}>
              <h3 className="qx-spec-label">{g.label}</h3>
              <dl className="qx-spec-rows">
                {g.rows.map(r => (
                  <div className="qx-spec-row" key={r.title}>
                    <dt>{r.title}</dt>
                    <dd>{r.desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
