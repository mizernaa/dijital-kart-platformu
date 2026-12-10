import { redirect } from 'next/navigation'

// "NFC Siparişler" sayfası "Siparişler" ile birleşti; eski bağlantılar oraya gider.
export default function NfcOrdersRedirect() {
  redirect('/admin/orders')
}
