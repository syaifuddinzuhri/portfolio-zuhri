import * as THREE from 'three'
import { acak, type GayaGedung } from './tataLetak'

/** Satu tekstur = 4 petak (lebar) x 4 lantai (tinggi). */
export const PETAK = { lebar: 3.2, lantai: 3.4 }
const S = 512
const C = S / 4

type Gambar = (w: CanvasRenderingContext2D, k: CanvasRenderingContext2D, r: () => number) => void

const kotak = (g: CanvasRenderingContext2D, warna: string, x: number, y: number, w: number, h: number) => {
  g.fillStyle = warna
  g.fillRect(x, y, w, h)
}

const kaca = (r: () => number, gelap = 0) => {
  const l = 26 + r() * 18 - gelap
  return `hsl(${200 + r() * 14}, ${35 + r() * 20}%, ${l}%)`
}

const GAMBAR: Record<GayaGedung, Gambar> = {
  kaca: (w, k, r) => {
    for (let fy = 0; fy < 4; fy++)
      for (let fx = 0; fx < 4; fx++) {
        const x = fx * C
        const y = fy * C
        const grad = w.createLinearGradient(x, y, x + C, y + C)
        grad.addColorStop(0, kaca(r, -6))
        grad.addColorStop(1, kaca(r, 6))
        w.fillStyle = grad
        w.fillRect(x, y, C, C)
        kotak(k, '#1a1a1a', x, y, C, C)
        // tirai / lampu dalam ruangan sesekali
        if (r() < 0.25) kotak(w, `rgba(255,236,200,${0.12 + r() * 0.15})`, x + 6, y + C * 0.35, C - 12, C * 0.6)
      }
    // kusen tipis
    for (let i = 0; i <= 4; i++) {
      kotak(w, '#c9d2da', i * C - 2, 0, 4, S)
      kotak(k, '#9a9a9a', i * C - 2, 0, 4, S)
      kotak(w, '#aab4be', 0, i * C - 5, S, 10)
      kotak(k, '#b0b0b0', 0, i * C - 5, S, 10)
    }
    for (let i = 0; i < 8; i++) kotak(w, 'rgba(210,220,230,.5)', i * (C / 2), 0, 1.5, S)
  },
  kantor: (w, k, r) => {
    kotak(w, '#e9e1d3', 0, 0, S, S)
    kotak(k, '#d8d8d8', 0, 0, S, S)
    for (let fy = 0; fy < 4; fy++) {
      const y = fy * C + C * 0.22
      const h = C * 0.56
      kotak(w, '#3b4d5e', 0, y, S, h)
      kotak(k, '#202020', 0, y, S, h)
      for (let fx = 0; fx < 8; fx++) {
        kotak(w, kaca(r, 4), fx * (C / 2) + 3, y + 3, C / 2 - 6, h - 6)
        if (r() < 0.2) kotak(w, 'rgba(255,240,210,.2)', fx * (C / 2) + 3, y + h * 0.4, C / 2 - 6, h * 0.55)
      }
      kotak(w, '#d4cbbb', 0, fy * C + C - 6, S, 6)
    }
  },
  apartemen: (w, k, r) => {
    kotak(w, '#f4f1ea', 0, 0, S, S)
    kotak(k, '#e0e0e0', 0, 0, S, S)
    const tirai = ['#f4d9a8', '#c8dbe8', '#e8c4c4', '#d9e8c8', '#f0f0f0']
    for (let fy = 0; fy < 4; fy++)
      for (let fx = 0; fx < 4; fx++) {
        const x = fx * C
        const y = fy * C
        kotak(w, '#d8d2c6', x + 10, y + 16, C - 20, C * 0.62)
        kotak(w, kaca(r), x + 16, y + 22, C - 32, C * 0.5)
        kotak(k, '#202020', x + 16, y + 22, C - 32, C * 0.5)
        if (r() < 0.6) kotak(w, tirai[Math.floor(r() * tirai.length)], x + 16, y + 22, (C - 32) * (0.2 + r() * 0.3), C * 0.5)
        // balkon
        kotak(w, '#bdb6aa', x + 6, y + C * 0.78, C - 12, 5)
        for (let i = 0; i < 9; i++) kotak(w, '#9a948a', x + 8 + i * ((C - 16) / 8), y + C * 0.68, 2, C * 0.12)
        // AC luar ruangan
        if (r() < 0.35) kotak(w, '#e5e5e5', x + C - 34, y + C * 0.6, 22, 14)
      }
  },
  ruko: (w, k, r) => {
    const cat = ['#f2e6cf', '#e7d3b5', '#efe9df', '#e3ddd0']
    kotak(w, cat[Math.floor(r() * cat.length)], 0, 0, S, S)
    kotak(k, '#e6e6e6', 0, 0, S, S)
    for (let fy = 0; fy < 4; fy++)
      for (let fx = 0; fx < 4; fx++) {
        const x = fx * C
        const y = fy * C
        if (fy === 3) {
          // lantai dasar: rolling door / etalase
          if (r() < 0.5) {
            kotak(w, '#9aa3ab', x + 8, y + 18, C - 16, C - 18)
            for (let i = 0; i < 14; i++) kotak(w, '#7d858c', x + 8, y + 20 + i * 8, C - 16, 2)
          } else {
            kotak(w, kaca(r), x + 8, y + 18, C - 16, C - 18)
            kotak(k, '#202020', x + 8, y + 18, C - 16, C - 18)
          }
        } else {
          kotak(w, '#6b4f3a', x + 18, y + 22, C - 36, C * 0.55)
          kotak(w, kaca(r), x + 22, y + 26, C - 44, C * 0.55 - 8)
          kotak(k, '#303030', x + 22, y + 26, C - 44, C * 0.55 - 8)
          for (let i = 1; i < 4; i++) kotak(w, '#6b4f3a', x + 22 + i * ((C - 44) / 4), y + 26, 2, C * 0.55 - 8)
          kotak(w, 'rgba(0,0,0,.12)', x, y + C - 8, C, 8)
        }
      }
  },
}

const CACHE = new Map<GayaGedung, { map: THREE.CanvasTexture; rough: THREE.CanvasTexture; nyala: THREE.CanvasTexture }>()

/**
 * Peta jendela yang menyala di malam hari: bagian kaca (roughness gelap) di petak acak
 * diberi cahaya hangat/putih, sisanya hitam.
 */
function jendelaMenyala(kasar: HTMLCanvasElement, r: () => number) {
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, S, S)
  const warna = ['#ffd49a', '#ffe7c2', '#fff4e0', '#cfe2ff', '#ffc27a']
  const sel = C / 2
  for (let y = 0; y < S; y += sel)
    for (let x = 0; x < S; x += sel) {
      if (r() < 0.72) continue
      // lampu plafon: terang di atas, meredup ke bawah
      const gr = g.createLinearGradient(0, y, 0, y + sel)
      gr.addColorStop(0, warna[Math.floor(r() * warna.length)])
      gr.addColorStop(1, '#2a1c10')
      g.fillStyle = gr
      g.globalAlpha = 0.5 + r() * 0.5
      g.fillRect(x, y, sel, sel)
    }
  g.globalAlpha = 1
  // hanya bagian kaca yang boleh menyala
  const data = g.getImageData(0, 0, S, S)
  const k = kasar.getContext('2d')!.getImageData(0, 0, S, S).data
  for (let i = 0; i < k.length; i += 4) {
    if (k[i] > 0x40) data.data[i] = data.data[i + 1] = data.data[i + 2] = 0
  }
  g.putImageData(data, 0, 0)
  return c
}

export function teksturGedung(gaya: GayaGedung) {
  const ada = CACHE.get(gaya)
  if (ada) return ada
  const buat = () => {
    const c = document.createElement('canvas')
    c.width = c.height = S
    return c
  }
  const cw = buat()
  const ck = buat()
  const w = cw.getContext('2d')!
  const k = ck.getContext('2d')!
  GAMBAR[gaya](w, k, acak(gaya.length * 97 + 13))
  const map = new THREE.CanvasTexture(cw)
  map.colorSpace = THREE.SRGBColorSpace
  const rough = new THREE.CanvasTexture(ck)
  for (const t of [map, rough]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
  }
  const nyala = new THREE.CanvasTexture(jendelaMenyala(ck, acak(gaya.length * 31 + 7)))
  nyala.colorSpace = THREE.SRGBColorSpace
  nyala.wrapS = nyala.wrapT = THREE.RepeatWrapping
  nyala.anisotropy = 8
  const hasil = { map, rough, nyala }
  CACHE.set(gaya, hasil)
  return hasil
}

/** Tekstur paving/beton halus untuk tanah kota. */
export function teksturPaving(warna1: string, warna2: string, ubin = 8) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const r = acak(99)
  g.fillStyle = warna1
  g.fillRect(0, 0, 256, 256)
  const u = 256 / ubin
  for (let y = 0; y < ubin; y++)
    for (let x = 0; x < ubin; x++) {
      g.fillStyle = r() < 0.5 ? warna1 : warna2
      g.globalAlpha = 0.35 + r() * 0.4
      g.fillRect(x * u + 1, y * u + 1, u - 2, u - 2)
    }
  g.globalAlpha = 1
  g.strokeStyle = 'rgba(0,0,0,.12)'
  for (let i = 0; i <= ubin; i++) {
    g.beginPath()
    g.moveTo(i * u, 0)
    g.lineTo(i * u, 256)
    g.moveTo(0, i * u)
    g.lineTo(256, i * u)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

/** Normal map ombak yang bisa diulang, untuk permukaan laut. */
export function teksturOmbak() {
  const n = 256
  const data = new Uint8Array(n * n * 4)
  const h = (x: number, y: number) => {
    const a = (x / n) * Math.PI * 2
    const b = (y / n) * Math.PI * 2
    return Math.sin(a * 3 + Math.sin(b * 2) * 1.5) * 0.5 + Math.sin(b * 5 + a * 2) * 0.3 + Math.sin(a * 9 - b * 7) * 0.12 + Math.sin(a * 13 + b * 11) * 0.06
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const dx = h(x + 1, y) - h(x - 1, y)
      const dy = h(x, y + 1) - h(x, y - 1)
      const nx = -dx * 2.2
      const ny = -dy * 2.2
      const l = Math.hypot(nx, ny, 1)
      const i = (y * n + x) * 4
      data[i] = ((nx / l) * 0.5 + 0.5) * 255
      data[i + 1] = ((ny / l) * 0.5 + 0.5) * 255
      data[i + 2] = (1 / l) * 0.5 * 255 + 127
      data[i + 3] = 255
    }
  const t = new THREE.DataTexture(data, n, n)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.needsUpdate = true
  return t
}
