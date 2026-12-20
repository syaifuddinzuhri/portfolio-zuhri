import { telemetri } from '../state'
import { bunyiSenter } from '../suara/sfx'

/** Status input gabungan keyboard + layar sentuh, dibaca tiap frame oleh Pemain. */
export const input = {
  maju: 0, // -1..1
  belok: 0, // -1 (kiri)..1 (kanan)
  ngebut: false,
  rem: false,
  joyX: 0,
  joyY: 0,
  joyAktif: false,
  aksi: false, // F/E: naik/turun motor (dipicu sekali)
  lompat: false, // Spasi saat jalan kaki (dipicu sekali)
  senter: false, // senter menyala (hanya berlaku saat jalan kaki)
}

const tombol = new Set<string>()
let pasang = false
let onKlakson: (() => void) | null = null

export function setKlakson(fn: () => void) {
  onKlakson = fn
}
/** Klakson hanya bisa dibunyikan saat naik motor. */
export function klakson() {
  if (telemetri.naik) onKlakson?.()
}
/** Senter hanya bisa dipakai saat jalan kaki. */
export function toggleSenter() {
  if (telemetri.naik) return
  input.senter = !input.senter
  bunyiSenter(input.senter)
}
/** Tombol alat di HP: klakson saat naik motor, senter saat jalan kaki. */
export function pakaiAlat() {
  if (telemetri.naik) klakson()
  else toggleSenter()
}
export function pemicuAksi() {
  input.aksi = true
}
export function pemicuLompat() {
  input.lompat = true
}

function hitung() {
  const atas = tombol.has('KeyW') || tombol.has('ArrowUp')
  const bawah = tombol.has('KeyS') || tombol.has('ArrowDown')
  const kiri = tombol.has('KeyA') || tombol.has('ArrowLeft')
  const kanan = tombol.has('KeyD') || tombol.has('ArrowRight')
  input.maju = (atas ? 1 : 0) - (bawah ? 1 : 0)
  input.belok = (kanan ? 1 : 0) - (kiri ? 1 : 0)
  input.ngebut = tombol.has('ShiftLeft') || tombol.has('ShiftRight')
  input.rem = tombol.has('Space')
}

export function pasangKeyboard() {
  if (pasang) return
  pasang = true
  window.addEventListener('keydown', (e) => {
    if (!e.repeat) {
      if (e.code === 'KeyH') klakson()
      if (e.code === 'KeyL') toggleSenter()
      if (e.code === 'KeyF' || e.code === 'KeyE') pemicuAksi()
      if (e.code === 'Space') pemicuLompat()
    }
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
    tombol.add(e.code)
    hitung()
  })
  window.addEventListener('keyup', (e) => {
    tombol.delete(e.code)
    hitung()
  })
  window.addEventListener('blur', () => {
    tombol.clear()
    hitung()
  })
}
