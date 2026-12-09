// Gerçek bir sıra olduğu için numaralı: önce profil, sonra dokunma, sonra kayıt.
const STEPS = [
  {
    title: 'Profilini oluştur',
    desc: 'Adını, numaranı, sosyal hesaplarını ve istersen CV’ni panele ekle. Tasarımı ve renkleri sen seç.',
  },
  {
    title: 'Kartı dokundur',
    desc: 'Q-Kart’ı karşındakinin telefonunun arkasına yaklaştır. NFC’si kapalı telefonlarda kartın üstündeki QR kod aynı işi görür.',
  },
  {
    title: 'Bilgilerin rehbere geçer',
    desc: 'Profilin karşı tarafın ekranında açılır, tek dokunuşla rehberine kaydeder. Sen bilgini güncellersin, kart hep güncel kalır.',
  },
]

export default function HowItWorks() {
  return (
    <section className="qx-sec qx-dark" id="nasil">
      <div className="qx-wrap">
        <header className="qx-head">
          <h2 className="qx-h2">Üç adım,<br />bir dokunuş.</h2>
          <p className="qx-intro">
            Karşındakinin uygulama indirmesine ya da bir şey yüklemesine gerek yok. Telefonun kendi NFC
            okuyucusu ve kamerası yeterli.
          </p>
        </header>
        <ol className="qx-steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="qx-step">
              <span className="qx-step-no" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
