import { COMPANY } from './company'

// Yasal metinler. Paragraflarda [metin](/yol) biçimi bağlantıya dönüşür.
// Ödeme altyapısı devreye alındığında "Ödeme" bölümleri somutlaştırılmalı.

export type LegalBlock =
  | string
  | { ul: string[] }
  | { seller: true }                 // satıcı / veri sorumlusu tablosu
  | { form: string[] }               // doldurulacak örnek form kutusu

export interface LegalSection { h: string; blocks: LegalBlock[] }

export interface LegalDoc {
  slug: string
  title: string
  short: string                      // alt bilgide ve bağlantılarda görünen ad
  description: string
  basis: string                      // dayandığı mevzuat
  updated: string                    // GG.AA.YYYY
  intro: string[]
  sections: LegalSection[]
  outro?: string
}

const C = COMPANY
const UPDATED = '10.12.2026'

const kvkk: LegalDoc = {
  slug: 'kvkk',
  title: 'Gizlilik ve KVKK Aydınlatma Metni',
  short: 'KVKK ve gizlilik',
  description: 'Q-Kart’ın hangi kişisel verileri hangi amaçla işlediği, kimlerle paylaştığı ve KVKK kapsamındaki haklarınız.',
  basis: '6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK)',
  updated: UPDATED,
  intro: [
    'Bu metin; Q-Kart dijital kartvizit hizmetini (qansvizit.com, panel ve mobil uygulama) kullanırken hangi kişisel verilerinizi, hangi amaçla ve hangi hukuki sebeple işlediğimizi, kimlerle paylaştığımızı, ne kadar sakladığımızı ve KVKK kapsamındaki haklarınızı açıklar.',
    'Metin; kart sahibi üyelerimizi, sipariş verenleri, profilleri ziyaret edenleri ve profillerdeki mesaj formuyla iletişime geçenleri kapsar.',
  ],
  sections: [
    {
      h: 'Veri sorumlusu',
      blocks: [
        'Kişisel verileriniz, veri sorumlusu sıfatıyla aşağıdaki tüzel kişi tarafından işlenir:',
        { seller: true },
      ],
    },
    {
      h: 'İşlenen kişisel veriler',
      blocks: [
        'Hizmeti nasıl kullandığınıza göre aşağıdaki veriler işlenebilir:',
        { ul: [
          'Hesap bilgileri: ad soyad, kullanıcı adı, e-posta adresi ve şifre. Şifreniz bizde açık hâliyle değil, geri döndürülemez biçimde şifrelenmiş (hash) olarak saklanır.',
          'Profil içeriği: profilinize kendiniz eklediğiniz fotoğraf, logo, unvan, şirket, telefon, e-posta, adres, web ve sosyal medya bağlantıları, özgeçmiş ve benzeri bilgiler.',
          'Sipariş bilgileri: ad soyad, telefon, e-posta, teslimat adresi, seçtiğiniz kart modeli ve kartın üzerine basılmasını istediğiniz isim, unvan gibi notlar.',
          'Ziyaret istatistikleri: profilin görüntülenme zamanı, ziyaretin kaynağı (NFC, QR kod ya da bağlantı), cihaz türü, tarayıcı ve tıklanan butonlar. Ziyaretçinin IP adresi saklanmaz; yalnızca geri döndürülemez bir özet (hash) değeri tutulur.',
          'Mesaj formu: bir profilde ziyaretçinin bıraktığı ad, isteğe bağlı e-posta ve mesaj. Bu bilgiler ilgili profil sahibine iletilir.',
          'Mobil uygulama: size bildirim gönderebilmek için cihazınızın bildirim anahtarı ve platform bilgisi (iOS/Android).',
          'İşlem güvenliği: oturum anahtarları, giriş zamanları ve sunucu kayıtları.',
        ] },
      ],
    },
    {
      h: 'İşleme amaçları',
      blocks: [
        { ul: [
          'Üyeliğin oluşturulması ve dijital profilin yayımlanması,',
          'NFC/QR kartın hazırlanması, size teslim edilmesi ve profilinize bağlanması,',
          'Siparişlerin alınması, fatura ve yasal belgelerin düzenlenmesi,',
          'İade, cayma, değişim ve garanti süreçlerinin yürütülmesi,',
          'Profil sahiplerine ziyaret istatistiklerinin ve gelen mesajların gösterilmesi,',
          'Talep, soru ve şikâyetlerinizin yanıtlanması; şifre sıfırlama gibi hizmet bildirimlerinin gönderilmesi,',
          'Hizmetin güvenliğinin sağlanması, kötüye kullanımın önlenmesi ve hizmetin iyileştirilmesi,',
          'Yasal yükümlülüklerin (vergi, tüketici ve elektronik ticaret mevzuatı) yerine getirilmesi,',
          'Açık rızanız bulunması hâlinde kampanya ve yenilik duyurularının gönderilmesi.',
        ] },
      ],
    },
    {
      h: 'Hukuki sebepler',
      blocks: [
        'Kişisel verileriniz KVKK’nın 5. maddesindeki şu hukuki sebeplere dayanılarak işlenir:',
        { ul: [
          'Üyelik ve satış sözleşmesinin kurulması veya ifası için gerekli olması,',
          'Veri sorumlusunun hukuki yükümlülüğünü yerine getirmesi (fatura, muhasebe, mevzuat),',
          'Bir hakkın tesisi, kullanılması veya korunması,',
          'Temel hak ve özgürlüklerinize zarar vermemek kaydıyla meşru menfaatimiz (ziyaret istatistikleri, hizmet güvenliği),',
          'Profilinizde herkese açık yayımlamayı seçtiğiniz bilgiler bakımından, bu bilgilerin sizin tarafınızdan alenileştirilmiş olması,',
          'Ticari elektronik iletiler bakımından açık rızanız.',
        ] },
      ],
    },
    {
      h: 'Herkese açık profil ve profil sahibinin sorumluluğu',
      blocks: [
        'Dijital profiliniz, kartınızı okutan ya da profil bağlantınızı açan herkes tarafından görüntülenebilir; ziyaretçiler iletişim bilgilerinizi rehberlerine kaydedebilir. Profilde hangi bilgilerin görüneceğine siz karar verirsiniz ve dilediğiniz an panelden değiştirebilir ya da profilinizi yayından kaldırabilirsiniz.',
        'Profilinizde başka kişilere ait bilgi yayımlıyorsanız (örneğin ekip arkadaşlarınızın iletişim bilgileri) bunun için gerekli izni almak sizin sorumluluğunuzdadır. Mesaj formuyla size ulaşan ziyaretçi bilgilerini kendi amaçlarınızla kullanmanız durumunda bu kullanımdan siz sorumlusunuz.',
      ],
    },
    {
      h: 'Verilerin aktarılması',
      blocks: [
        'Kişisel verileriniz yalnızca yukarıdaki amaçlarla sınırlı ve ölçülü olarak şu taraflara aktarılabilir:',
        { ul: [
          'Bulut sunucu sağlayıcısı: hizmetin çalıştığı sunucular Avrupa’da (Hollanda) bulunur,',
          'E-posta gönderim ve mobil bildirim hizmeti sağlayıcıları: hizmet bildirimlerinin iletilmesi için,',
          'Kargo firmaları: kartınızın teslimatı ve iade süreçleri için (ad, adres, telefon),',
          'Banka ve ödeme kuruluşları: ödemenin alınması ve doğrulanması için,',
          'Mali müşavir, muhasebe ve hukuk danışmanları: yasal yükümlülükler kapsamında,',
          'Yetkili kamu kurum ve kuruluşları: kanunen zorunlu hâllerde.',
        ] },
        'Sunucuların ve bazı hizmet sağlayıcılarının yurt dışında bulunması nedeniyle yapılan aktarımlar, KVKK’nın 9. maddesinde öngörülen şartlara uygun olarak gerçekleştirilir. Verileriniz reklam veya pazarlama amacıyla üçüncü kişilere satılmaz.',
      ],
    },
    {
      h: 'Toplama yöntemi',
      blocks: [
        'Kişisel verileriniz; üyelik, sipariş ve mesaj formları, panel ve mobil uygulama, e-posta, telefon ve WhatsApp yazışmaları ile profillerin ziyaret edilmesi sırasında, tamamen elektronik ortamda toplanır.',
      ],
    },
    {
      h: 'Saklama süresi',
      blocks: [
        'Hesap ve profil verileriniz üyeliğiniz devam ettiği sürece saklanır. Hesabınızın kapatılmasını istediğinizde profiliniz yayından kaldırılır; profil içeriği, ziyaret istatistikleri ve gelen mesajlar silinir veya anonim hâle getirilir.',
        'Sipariş ve fatura kayıtları vergi ve ticaret mevzuatı gereği kural olarak 10 yıl saklanır. Süreler sona erdiğinde veriler silinir, yok edilir veya anonim hâle getirilir.',
      ],
    },
    {
      h: 'İlgili kişinin hakları',
      blocks: [
        'KVKK’nın 11. maddesi uyarınca bize başvurarak şu haklarınızı kullanabilirsiniz:',
        { ul: [
          'Kişisel verilerinizin işlenip işlenmediğini öğrenme ve işlenmişse buna ilişkin bilgi talep etme,',
          'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,',
          'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,',
          'Eksik veya yanlış işlenmişse düzeltilmesini isteme,',
          'KVKK’da öngörülen şartlar çerçevesinde silinmesini veya yok edilmesini isteme,',
          'Düzeltme, silme ve yok etme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme,',
          'Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme,',
          'Kanuna aykırı işleme sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme.',
        ] },
      ],
    },
    {
      h: 'Başvuru yöntemi',
      blocks: [
        `Taleplerinizi, Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ’e uygun olarak, kimliğinizi doğrulayan bilgilerle birlikte yazılı olarak yukarıdaki adrese ya da ${C.email} adresine iletebilirsiniz. Başvurunuz en geç 30 gün içinde ücretsiz olarak sonuçlandırılır; işlemin ayrıca bir maliyet gerektirmesi hâlinde Kişisel Verileri Koruma Kurulu’nca belirlenen tarifedeki ücret alınabilir.`,
      ],
    },
    {
      h: 'Çerez politikası',
      blocks: [
        'Tanıtım sitemiz ve herkese açık profil sayfaları çerez kullanmaz; reklam veya üçüncü taraf izleme aracı bulunmaz. Profil ziyaret istatistikleri çerez olmadan, IP adresi özetlenerek ölçülür.',
        'Panelde ve mobil uygulamada oturumunuzu açık tutmak için zorunlu çerezler ve tarayıcının yerel depolama alanı kullanılır. Bunlar olmadan giriş yapılamaz; tarayıcı ayarlarınızdan dilediğiniz zaman silebilirsiniz.',
      ],
    },
    {
      h: 'Veri güvenliği',
      blocks: [
        'Kişisel verilerinizin hukuka aykırı işlenmesini ve yetkisiz erişimi önlemek için uygun teknik ve idari tedbirleri alırız: tüm bağlantılar şifreli (HTTPS) yapılır, şifreler geri döndürülemez biçimde saklanır, sunucu erişimi yetkili kişilerle sınırlıdır ve veritabanı düzenli olarak yedeklenir.',
      ],
    },
    {
      h: 'Değişiklikler',
      blocks: [
        'Bu metin mevzuattaki ve hizmetimizdeki değişikliklere göre güncellenebilir. Güncel sürüm her zaman bu sayfada yayımlanır; üstteki “son güncelleme” tarihi geçerli sürümü gösterir.',
      ],
    },
  ],
}

const kullanim: LegalDoc = {
  slug: 'kullanim-kosullari',
  title: 'Üyelik ve Kullanım Koşulları',
  short: 'Kullanım koşulları',
  description: 'Q-Kart üyeliği, dijital profil ve NFC/QR kart kullanımına ilişkin koşullar.',
  basis: 'Q-Kart üyelik sözleşmesi',
  updated: UPDATED,
  intro: [
    `Bu koşullar, ${C.title} (“Q-Kart”) tarafından sunulan dijital kartvizit hizmetinin (qansvizit.com, panel ve mobil uygulama) kullanımını düzenler. Hesap oluşturduğunuzda ya da bir Q-Kart’ı etkinleştirdiğinizde bu koşulları kabul etmiş olursunuz.`,
  ],
  sections: [
    {
      h: 'Hizmetin kapsamı',
      blocks: [
        'Q-Kart; NFC çipli ve QR kodlu fiziksel bir kart ile bu karta bağlı, panelden yönetilen bir dijital profil sunar. Kart okutulduğunda ya da profil bağlantısı açıldığında profiliniz karşı tarafın telefonunda görüntülenir.',
      ],
    },
    {
      h: 'Üyelik',
      blocks: [
        { ul: [
          'Üyelik sırasında verdiğiniz bilgilerin doğru ve güncel olması gerekir.',
          '18 yaşından küçükler hizmeti veli veya vasilerinin onayıyla kullanabilir.',
          'Hesabınızın ve şifrenizin güvenliğinden siz sorumlusunuz. Hesabınızın izinsiz kullanıldığını fark ederseniz bize hemen bildirin.',
          'Bir kişi veya kurum adına hesap açıyorsanız, bunun için yetkili olduğunuzu kabul edersiniz.',
        ] },
      ],
    },
    {
      h: 'Kullanıcı adı ve profil adresi',
      blocks: [
        'Profiliniz qansvizit.com/u/kullanıcıadı adresinde yayımlanır. Başka bir kişiyi, markayı veya kurumu taklit eden ya da yanıltıcı kullanıcı adları kullanılamaz. Bu tür kullanıcı adlarını değiştirme veya geri alma hakkımız saklıdır.',
      ],
    },
    {
      h: 'Profil içeriği',
      blocks: [
        'Profilinizde yayımladığınız tüm içerikten (metin, fotoğraf, logo, bağlantı ve belgeler) siz sorumlusunuz. Aşağıdaki içerikler yayımlanamaz:',
        { ul: [
          'Hukuka aykırı, hakaret, tehdit veya nefret söylemi içeren içerikler,',
          'Başkalarının telif, marka veya kişilik haklarını ihlal eden içerikler,',
          'Başkalarına ait kişisel verilerin izinsiz paylaşımı,',
          'Dolandırıcılık, kimlik avı, zararlı yazılım veya yanıltıcı ticari içerikler,',
          'Müstehcen veya genel ahlaka aykırı içerikler.',
        ] },
        'Bu koşullara aykırı içerikleri önceden bildirimde bulunmaksızın yayından kaldırabilir, gerekirse hesabı askıya alabiliriz.',
      ],
    },
    {
      h: 'Kart ve profil bağlantısı',
      blocks: [
        'Her kartın benzersiz bir kodu vardır ve tek bir profile bağlanır. Profilinizi kartı yeniden bastırmadan istediğiniz zaman güncelleyebilirsiniz.',
        'Boş olarak teslim edilen kartlar, ilk kez okutulduğunda kartı okutan kişinin hesabına bağlanır. Bu nedenle kartınızı etkinleştirene kadar özenle saklayın.',
        `Kartınızı kaybederseniz ya da çalınırsa ${C.email} adresine veya WhatsApp hattımıza bildirin; kart devre dışı bırakılır ve profilinize erişimi kesilir. Profiliniz bu durumdan etkilenmez.`,
      ],
    },
    {
      h: 'Paketler ve ücretli özellikler',
      blocks: [
        'Kart ücreti tek seferliktir ve dijital profil kartla birlikte gelir. İleri düzey özellikler için isteğe bağlı paketler sunulabilir. Paketlerin içeriği ve kullanım sınırları satın alma sırasında gösterilir.',
        'Kart siparişlerinde [Mesafeli Satış Sözleşmesi](/mesafeli-satis), [Ön Bilgilendirme Formu](/on-bilgilendirme) ve [İade ve Cayma Hakkı](/iade) koşulları geçerlidir.',
      ],
    },
    {
      h: 'Hizmetin sürekliliği',
      blocks: [
        'Hizmeti kesintisiz sunmak için çalışırız; ancak bakım, güncelleme veya elimizde olmayan nedenlerle kısa süreli kesintiler olabilir. Hizmetin özelliklerini geliştirmek amacıyla değiştirebiliriz; profilinizi veya kartınızı olumsuz etkileyecek değişiklikleri önceden duyururuz.',
      ],
    },
    {
      h: 'Fikri mülkiyet',
      blocks: [
        'Q-Kart markası, yazılımı, tasarımları ve tema şablonları QANS Bilişim’e aittir. Profilinize yüklediğiniz içeriklerin hakları sizde kalır; bu içerikleri yalnızca profilinizi yayımlamak ve hizmeti sunmak amacıyla kullanırız.',
      ],
    },
    {
      h: 'Hesabın kapatılması',
      blocks: [
        `Hesabınızın kapatılmasını dilediğiniz zaman ${C.email} adresinden talep edebilirsiniz. Hesap kapatıldığında profiliniz yayından kaldırılır, kartınız profilinizden ayrılır ve verileriniz [KVKK Aydınlatma Metni](/kvkk)’nde belirtilen sürelerle silinir.`,
        'Bu koşulları ağır şekilde ya da tekrar eden biçimde ihlal eden hesapları kapatma hakkımız saklıdır.',
      ],
    },
    {
      h: 'Sorumluluk',
      blocks: [
        'Ziyaretçilerin profilinizdeki bilgileri nasıl kullandığından ve üçüncü taraf bağlantıların içeriğinden Q-Kart sorumlu değildir. Tüketici olarak sahip olduğunuz yasal haklar saklıdır; bu koşullardaki hiçbir hüküm bu hakları sınırlamaz.',
      ],
    },
    {
      h: 'Uygulanacak hukuk ve değişiklikler',
      blocks: [
        'Bu koşullara Türk hukuku uygulanır. Tüketici işlemlerinden doğan uyuşmazlıklarda Tüketici Hakem Heyetleri ve Tüketici Mahkemeleri yetkilidir.',
        'Koşullar güncellenebilir; önemli değişiklikleri e-posta veya panel üzerinden duyururuz. Güncel sürüm her zaman bu sayfada yayımlanır.',
      ],
    },
  ],
}

const iade: LegalDoc = {
  slug: 'iade',
  title: 'İade, Cayma Hakkı ve Garanti',
  short: 'İade ve cayma hakkı',
  description: 'Q-Kart siparişlerinde teslimat, 14 günlük cayma hakkı, iade süreci ve garanti koşulları.',
  basis: '6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği',
  updated: UPDATED,
  intro: [
    'Bu metin, Q-Kart siparişlerinde geçerli teslimat, cayma hakkı, iade ve garanti koşullarını açıklar.',
  ],
  sections: [
    { h: 'Satıcı bilgileri', blocks: [{ seller: true }] },
    {
      h: 'Sipariş ve teslimat',
      blocks: [
        'Kartınız, ödemenin onaylanmasından itibaren 1-3 iş günü içinde hazırlanıp kargoya verilir. Türkiye’nin her yerine kargo ücretsizdir.',
        'Teslim süresi, siparişin bize ulaştığı tarihten itibaren her durumda 30 günü aşamaz. Bu süre içinde teslim gerçekleşmezse sözleşmeyi feshedebilirsiniz; bu durumda ödediğiniz bedel 10 gün içinde iade edilir. Gecikme olursa sizi önceden bilgilendiririz.',
      ],
    },
    {
      h: 'Cayma hakkı (14 gün)',
      blocks: [
        'Kartınızı teslim aldığınız tarihten itibaren 14 gün içinde, herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayabilirsiniz.',
        'Bu hak, üzerine isminiz, unvanınız veya logonuz basılmış kişiye özel kartlar dahil tüm Q-Kart siparişlerinde geçerlidir. Mevzuat kişiye özel ürünleri cayma hakkının dışında tutmaya izin verse de biz bu istisnayı uygulamıyoruz.',
        'Kartı okutarak denemeniz ve profilinize bağlamanız cayma hakkınızı ortadan kaldırmaz. Kartı, taşıma sırasında zarar görmeyecek şekilde paketleyerek geri göndermeniz yeterlidir.',
      ],
    },
    {
      h: 'Cayma bildirimi nasıl yapılır',
      blocks: [
        '14 günlük süre içinde aşağıdaki yollardan biriyle bize açık bir bildirimde bulunmanız yeterlidir:',
        { ul: [
          `E-posta: ${C.email}`,
          `Telefon veya WhatsApp: ${C.phone}`,
          'Aşağıdaki örnek cayma formu (doldurmak zorunlu değildir, kolaylık içindir)',
        ] },
        'Bildirimin süresi içinde gönderilmiş olması yeterlidir; sipariş bilgilerinizi belirtmeniz süreci hızlandırır.',
      ],
    },
    {
      h: 'İade süreci ve bedel iadesi',
      blocks: [
        'Cayma bildiriminiz bize ulaştıktan sonra 14 gün içinde, teslimat masrafları dahil tahsil ettiğimiz tüm ödemeyi, satın alırken kullandığınız ödeme aracına uygun şekilde ve size hiçbir masraf yüklemeden iade ederiz. Bankanın tutarı hesabınıza yansıtma süresi bu sürenin dışındadır.',
        'Cayma hakkını kullandığınızda kart devre dışı bırakılır. Dijital profiliniz ve hesabınız silinmez; dilerseniz ücretsiz olarak kullanmaya devam edebilirsiniz.',
      ],
    },
    {
      h: 'İade kargosu',
      blocks: [
        'Cayma hakkı kapsamındaki iadelerde kargo bedeli Q-Kart tarafından karşılanır. Kartı, size bildireceğimiz anlaşmalı kargo firması ve iade koduyla göndermeniz yeterlidir.',
      ],
    },
    {
      h: 'Garanti ve ayıplı ürün',
      blocks: [
        'Q-Kart’lar teslim tarihinden itibaren 2 yıl garantilidir. Kartın NFC çipi veya QR kodu çalışmazsa ya da kart kusurlu çıkarsa aşağıdaki seçimlik haklardan birini kullanabilirsiniz:',
        { ul: [
          'Kartın ücretsiz olarak yenisiyle değiştirilmesi,',
          'Ayıp oranında bedel indirimi,',
          'Sözleşmeden dönerek bedelin iadesi.',
        ] },
        'Garanti; kartın kırılması, bükülmesi, delinmesi, yüksek ısıya maruz kalması gibi kullanıcı kaynaklı fiziksel hasarları ve olağan aşınmayı kapsamaz.',
      ],
    },
    {
      h: 'Kayıp veya çalıntı kart',
      blocks: [
        'Kartınızı kaybederseniz bize bildirin; kart devre dışı bırakılır ve profilinize erişimi hemen kesilir. Yeni kart talebiniz ayrıca değerlendirilir.',
      ],
    },
    {
      h: 'Uyuşmazlık çözümü',
      blocks: [
        'Her talebinizi öncelikle doğrudan bize iletmenizi rica ederiz. Yasal yol olarak; ilgili yıl için belirlenen parasal sınırlar dahilinde yerleşim yerinizdeki veya ürünü satın aldığınız yerdeki Tüketici Hakem Heyetine, bu sınırın üzerindeki uyuşmazlıklarda Tüketici Mahkemesine başvurabilirsiniz.',
      ],
    },
    {
      h: 'Örnek cayma formu',
      blocks: [
        `Alıcı: ${C.title} — ${C.email}`,
        'Aşağıdaki ürünün satışına ilişkin sözleşmeden cayma hakkımı kullanıyorum:',
        { form: [
          'Sipariş tarihi / teslim tarihi',
          'Kart modeli ve adedi',
          'Adı soyadı',
          'Adres',
          'İade yapılacak hesap / IBAN',
          'Tarih ve imza',
        ] },
      ],
    },
  ],
}

const PAYMENT = [
  'Ürünün adı, adedi, KDV dahil satış bedeli ve varsa ek ücretler, siparişin onaylandığı ekranda ve sipariş onayında gösterildiği gibidir.',
  'Fiyatlar Türk Lirası (TRY) cinsindendir ve KDV dahildir; sipariş onayı anındaki tutar geçerlidir.',
  'Ödeme, sipariş sırasında sunulan ödeme yöntemleriyle alınır. Kartla yapılan ödemelerde kart bilgileri Satıcı tarafından saklanmaz; işlem lisanslı banka veya ödeme kuruluşunun altyapısında gerçekleşir.',
  'Ödeme onaylanmadıkça sipariş kesinleşmez ve Satıcının teslim yükümlülüğü doğmaz.',
]

const mesafeli: LegalDoc = {
  slug: 'mesafeli-satis',
  title: 'Mesafeli Satış Sözleşmesi',
  short: 'Mesafeli satış sözleşmesi',
  description: 'qansvizit.com üzerinden verilen Q-Kart siparişleri için Satıcı ile Alıcı arasındaki mesafeli satış sözleşmesi.',
  basis: '6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği',
  updated: UPDATED,
  intro: [
    'Bu sözleşme, qansvizit.com üzerinden verdiğiniz sipariş için Satıcı ile Alıcı arasında kurulur. Siparişi onayladığınızda bu sözleşmenin koşullarını kabul etmiş olursunuz. Siparişe özel bilgiler (ürün, adet, bedel, teslimat adresi, tarih) sipariş özetinde ve onay bildiriminde yer alır ve bu sözleşmenin ayrılmaz parçasıdır.',
  ],
  sections: [
    {
      h: 'Taraflar',
      blocks: [
        'Satıcı:',
        { seller: true },
        'Alıcı: Siparişi veren kişidir. Alıcının adı soyadı, teslimat ve fatura adresi, e-posta ve telefon bilgileri sipariş sırasında kendisi tarafından girilir ve sipariş özetinde yer alır.',
      ],
    },
    {
      h: 'Konu',
      blocks: [
        'Bu sözleşmenin konusu; Alıcının qansvizit.com üzerinden elektronik ortamda sipariş verdiği, nitelikleri ve satış bedeli sipariş özetinde belirtilen NFC/QR kodlu Q-Kart’ın ve karta bağlı dijital profil hizmetinin satışı ve teslimi ile tarafların 6502 sayılı Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca hak ve yükümlülüklerinin belirlenmesidir.',
      ],
    },
    { h: 'Ürün, bedel ve ödeme', blocks: [{ ul: PAYMENT }] },
    {
      h: 'Teslimat',
      blocks: [
        'Kart, Alıcının siparişte bildirdiği adrese anlaşmalı kargo firmasıyla ücretsiz olarak teslim edilir. Kart, ödemenin onaylanmasından itibaren 1-3 iş günü içinde kargoya verilir. Yasal azami teslim süresi 30 gündür; bu süre içinde teslim gerçekleşmezse Alıcı sözleşmeyi feshedebilir ve ödediği bedel 10 gün içinde iade edilir.',
        'Teslimat sırasında pakette görünür bir hasar varsa Alıcının kargo görevlisine tutanak tutturması ve Satıcıyı bilgilendirmesi önerilir.',
      ],
    },
    {
      h: 'Genel hükümler',
      blocks: [
        { ul: [
          'Alıcı, ürünün temel nitelikleri, bedeli, ödeme ve teslimat bilgileri ile cayma hakkı konusunda [Ön Bilgilendirme Formu](/on-bilgilendirme) ile bilgilendirildiğini ve elektronik ortamda gerekli onayı verdiğini kabul eder.',
          'Satıcı, mücbir sebeplerle kartı teslim edemezse durumu öğrendiği tarihten itibaren Alıcıya bildirir ve ödenen bedeli 14 gün içinde iade eder.',
          'Kartın ayıplı çıkması hâlinde Alıcı, 6502 sayılı Kanun’daki seçimlik haklara sahiptir. Kartlar 2 yıl garantilidir.',
          'Dijital profilin kullanımında [Üyelik ve Kullanım Koşulları](/kullanim-kosullari) geçerlidir.',
          'Bu sözleşmede hüküm bulunmayan hâllerde 6502 sayılı Kanun ve Mesafeli Sözleşmeler Yönetmeliği uygulanır.',
        ] },
      ],
    },
    {
      h: 'Cayma hakkı',
      blocks: [
        `Alıcı, kartı teslim aldığı tarihten itibaren 14 gün içinde gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayabilir. Bu hak, kişiye özel baskılı kartlar dahil tüm siparişlerde geçerlidir. Cayma bildirimi ${C.email} adresine ya da ${C.phone} numaralı telefon/WhatsApp hattına iletilir. Cayma hâlinde bedel, bildirimden itibaren 14 gün içinde aynı ödeme aracına iade edilir; iade kargo bedeli Satıcıya aittir. Ayrıntılar: [İade ve Cayma Hakkı](/iade).`,
      ],
    },
    {
      h: 'Temerrüt ve yetkili merci',
      blocks: [
        'Alıcının kredi kartıyla ödeme yapması ve temerrüde düşmesi hâlinde, kart bankasıyla yaptığı sözleşme çerçevesinde bankaya karşı sorumlu olur. Uyuşmazlıklarda; ilgili yıl için belirlenen parasal sınırlar dahilinde Alıcının yerleşim yerindeki veya ürünü satın aldığı yerdeki Tüketici Hakem Heyeti, bu sınırın üzerinde Tüketici Mahkemesi yetkilidir.',
      ],
    },
    {
      h: 'Yürürlük',
      blocks: [
        'Alıcının siparişi elektronik ortamda onaylamasıyla bu sözleşme kurulur ve yürürlüğe girer. Sözleşme, sipariş özeti ve onay bildirimiyle birlikte bir bütün oluşturur; Alıcı dilediği zaman bu sayfadan erişebilir.',
      ],
    },
  ],
}

const onBilgi: LegalDoc = {
  slug: 'on-bilgilendirme',
  title: 'Ön Bilgilendirme Formu',
  short: 'Ön bilgilendirme formu',
  description: 'Q-Kart siparişini tamamlamadan önce bilmeniz gereken satıcı, ürün, fiyat, teslimat ve cayma hakkı bilgileri.',
  basis: '6502 sayılı Kanun ve Mesafeli Sözleşmeler Yönetmeliği m.5',
  updated: UPDATED,
  intro: [
    'Bu form, siparişinizi tamamlamadan önce yasa gereği bilmeniz gereken koşulları açıklar. Siparişi onaylamadan önce dilediğiniz kadar okuyabilir, çıktısını alabilirsiniz.',
  ],
  sections: [
    { h: 'Satıcı bilgileri', blocks: [{ seller: true }] },
    {
      h: 'Ürünün temel nitelikleri',
      blocks: [
        'Satışa konu ürün, sipariş sırasında seçtiğiniz Q-Kart modelidir: NFC çipli ve QR kodlu, karta bağlı dijital profille birlikte gelen kartvizit. Modellerin malzeme ve özellikleri fiyatlar bölümünde ve sipariş özetinde gösterilir. Kartın üzerine isim, unvan veya logo basılması sipariş notuna göre yapılır. Kartlar 2 yıl garantilidir.',
        'Ürünün adı, adedi ve satış bedeli siparişi onayladığınız ekranda ve size gönderilen sipariş onayında yer alır.',
      ],
    },
    { h: 'Fiyat ve ödeme', blocks: [{ ul: PAYMENT }] },
    {
      h: 'Teslimat',
      blocks: [
        'Kartınız, ödemenin onaylanmasından itibaren 1-3 iş günü içinde kargoya verilir ve siparişte belirttiğiniz adrese anlaşmalı kargo firmasıyla ücretsiz teslim edilir. Teslim süresi her durumda 30 günü aşamaz.',
      ],
    },
    {
      h: 'Cayma hakkı',
      blocks: [
        `Kartı teslim aldığınız tarihten itibaren 14 gün içinde, gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayabilirsiniz. Bu hak, kişiye özel baskılı kartlar dahil tüm siparişlerde geçerlidir. Cayma bildiriminizi ${C.email} adresine ya da ${C.phone} numaralı telefon/WhatsApp hattına iletmeniz yeterlidir. İade kargo bedeli tarafımızca karşılanır; bedel, bildirimden itibaren 14 gün içinde aynı ödeme aracına iade edilir. Ayrıntılar: [İade ve Cayma Hakkı](/iade).`,
      ],
    },
    {
      h: 'Şikâyet ve başvuru',
      blocks: [
        'Talep ve şikâyetlerinizi öncelikle yukarıdaki iletişim kanallarından bize iletebilirsiniz. Yasal yol olarak; ilgili yıl için belirlenen parasal sınırlar dahilinde yerleşim yerinizdeki veya ürünü satın aldığınız yerdeki Tüketici Hakem Heyetine, bu sınırın üzerindeki uyuşmazlıklarda Tüketici Mahkemesine başvurabilirsiniz.',
      ],
    },
  ],
  outro: 'Siparişi onaylayarak bu Ön Bilgilendirme Formu’nu ve [Mesafeli Satış Sözleşmesi](/mesafeli-satis)’ni okuduğunuzu; satıcı bilgileri, ürünün temel nitelikleri, fiyatı, ödeme ve teslimat koşulları ile cayma hakkı konusunda bilgilendirildiğinizi kabul etmiş olursunuz.',
}

export const LEGAL_DOCS: LegalDoc[] = [kvkk, kullanim, iade, mesafeli, onBilgi]

export function getLegalDoc(slug: string) {
  return LEGAL_DOCS.find(d => d.slug === slug)
}
