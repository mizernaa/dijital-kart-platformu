// Yapılandırılmış veriyi (<script type="application/ld+json">) güvenle basar.
// JSON.stringify "<" karakterini kaçırmaz: profil biyografisine "</script><script>…"
// yazan biri, sayfada kendi betiğini çalıştırabilirdi (kayıtlı XSS). <, >, & ve
// satır ayırıcıları (U+2028/2029) JSON unicode kaçışı olarak yazılır; JSON anlamı değişmez.
const BACKSLASH = String.fromCharCode(92)
const UNSAFE = new RegExp('[<>&' + String.fromCharCode(0x2028, 0x2029) + ']', 'g')
const escapeChar = (c: string) => BACKSLASH + 'u' + c.charCodeAt(0).toString(16).padStart(4, '0')

export function jsonLdHtml(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(UNSAFE, escapeChar) }
}
