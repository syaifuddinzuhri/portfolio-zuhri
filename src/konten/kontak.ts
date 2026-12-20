import kontak from './kontak.json'

export { kontak }

/** Tautan wa.me; kosong kalau nomor belum diisi di kontak.json. */
export function tautanWhatsapp(): string {
  if (!kontak.whatsapp) return ''
  return `https://wa.me/${kontak.whatsapp}?text=${encodeURIComponent(kontak.pesanWhatsapp)}`
}

/** Nomor WhatsApp dalam format lokal, mis. 0856-4898-9767. */
export function nomorLokal(): string {
  const n = kontak.whatsapp.replace(/^62/, '0')
  return n.replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3')
}
