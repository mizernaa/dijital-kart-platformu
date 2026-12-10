import { LazyVideo } from './LazyVideo'

// Önce somut olan: kartın kendisi ve ekip setleri, hareketli görüntüyle.
// Ardından profilin yetenekleri kısa bir ızgarada. Yalnızca sistemde GERÇEKTEN
// olan özellikler yazılıdır.
const DUO: { label: string; media: string; rows: { title: string; desc: string }[] }[] = [
  {
    label: 'Kartın',
    media: 'ozellik-kart',
    rows: [
      { title: 'NFC ve QR aynı kartta', desc: 'NFC destekleyen telefonlarda dokunmak, diğerlerinde QR’ı okutmak yeterli.' },
      { title: 'PVC ya da metal gövde', desc: 'Metal kartta logo ve isim lazerle kazınır.' },
      { title: 'Bilgin değişir, kart değişmez', desc: 'Kart yalnızca profil linkini taşır; numaran değişince profili güncellersin.' },
    ],
  },
  {
    label: 'Ekibin',
    media: 'ozellik-ekip',
    rows: [
      { title: 'Ekip yönetimi', desc: 'Şirket hesabına üye ekle ya da çıkar, herkesin kartını tek panelden takip et.' },
      { title: 'Kurumsal kart üretimi', desc: 'Ekibin tamamının kartları toplu hazırlanır. Ayrıntılar için Kurumsal paketten teklif iste.' },
    ],
  },
]

const PROFILE = [
  { title: 'Tüm hesapların tek yerde', desc: 'Telefon, e-posta, WhatsApp, Instagram, LinkedIn ve web siten tek sayfada.' },
  { title: 'Dijital CV ve portfolyo', desc: 'Deneyimlerin, eğitimin, projelerin ve referansların.' },
  { title: '11 tema, kendi rengin', desc: 'Açık ya da koyu tema; vurgu rengini ve yazı tipini sen seç.' },
  { title: 'İş ve sosyal mod', desc: 'Aynı link, iki görünüm. Panelden tek tıkla değişir.' },
  { title: 'Ziyaret istatistikleri', desc: 'Kaç kişi baktı, kaçı rehbere kaydetti, hangi bağlantına tıklandı.' },
  { title: 'Bana yaz formu', desc: 'Ziyaretçilerin mesajları panelinde toplanır.' },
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

        <div className="qx-duo">
          {DUO.map(g => (
            <article className="qx-duo-tile" key={g.label}>
              <div className="qx-duo-media">
                <LazyVideo
                  className="qx-media"
                  src={`/assets/v2/${g.media}.mp4`}
                  poster={`/assets/v2/${g.media}.webp`}
                />
              </div>
              <h3 className="qx-spec-label">{g.label}</h3>
              <dl className="qx-duo-rows">
                {g.rows.map(r => (
                  <div key={r.title}>
                    <dt>{r.title}</dt>
                    <dd>{r.desc}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>

        <div className="qx-profile">
          <h3 className="qx-spec-label">Profilin</h3>
          <dl className="qx-profile-grid">
            {PROFILE.map(r => (
              <div key={r.title}>
                <dt>{r.title}</dt>
                <dd>{r.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
