import * as THREE from 'three'

/** Pilihan waktu: 'auto' mengikuti jam perangkat pengunjung. */
export type Waktu = 'auto' | 'pagi' | 'siang' | 'sore' | 'malam'

export const URUTAN_WAKTU: Waktu[] = ['auto', 'pagi', 'siang', 'sore', 'malam']

export const INFO_WAKTU: Record<Waktu, { ikon: string; nama: string }> = {
  auto: { ikon: '🕒', nama: 'Ikuti jam' },
  pagi: { ikon: '🌅', nama: 'Pagi' },
  siang: { ikon: '☀️', nama: 'Siang' },
  sore: { ikon: '🌇', nama: 'Sore' },
  malam: { ikon: '🌙', nama: 'Malam' },
}

const JAM: Record<Exclude<Waktu, 'auto'>, number> = { pagi: 6.75, siang: 12.3, sore: 17.25, malam: 21.5 }

export function jamTarget(w: Waktu) {
  if (w !== 'auto') return JAM[w]
  const d = new Date()
  return d.getHours() + d.getMinutes() / 60
}

/** Nama suasana untuk jam tertentu (dipakai label HUD saat mode otomatis). */
export function namaJam(jam: number): Exclude<Waktu, 'auto'> {
  if (jam >= 5 && jam < 9.5) return 'pagi'
  if (jam >= 9.5 && jam < 15) return 'siang'
  if (jam >= 15 && jam < 18.4) return 'sore'
  return 'malam'
}

/**
 * Keadaan langit saat ini, diperbarui tiap frame oleh <Langit>.
 * Komponen lain membaca nilai ini di useFrame (tanpa render ulang React).
 */
export const suasana = {
  jam: -1,
  /** 0 = siang penuh, 1 = malam penuh. */
  malam: 0,
  /** 0..1, puncak saat matahari rendah (pagi/sore). */
  senja: 0,
  /** Arah ke matahari (ternormalisasi). */
  matahari: new THREE.Vector3(-0.55, 0.42, 0.72).normalize(),
}

/** Arah matahari untuk jam tertentu: terbit di timur (+X), terbenam di barat (-X), condong ke selatan. */
export function arahMatahari(jam: number, keluar: THREE.Vector3) {
  const h = ((jam - 6) / 12) * Math.PI
  return keluar.set(Math.cos(h), Math.sin(h) * 1.15, 0.55).normalize()
}
