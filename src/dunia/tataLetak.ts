/** Tata letak kota (satuan meter). Bundaran di (0,0), sumbu -Z = utara. */

export const JARI_ALUN = 12 // bundaran + tugu
export const JARI_LINGKAR1 = 34 // jalan lingkar dalam
export const JARI_LINGKAR2 = 80 // jalan lingkar luar
export const LEBAR_JALAN = 8
export const TROTOAR = 2.6
export const JARI_DARAT = 108 // tepi tanggul laut
export const BATAS_DUNIA = 105
export const MUKA_AIR = -1.4

export type JenisZona = 'sekolah' | 'warung' | 'proyek' | 'rumah' | 'menara'

export interface Zona {
  id: string
  nama: string
  x: number
  z: number
  lebar: number
  dalam: number
  warna: string
  aktif: boolean
  jenis: JenisZona
  /** Kotak tabrakan dalam ruang lokal zona: [x, z, setengahLebar, setengahDalam]. */
  kotak: [number, number, number, number][]
}

export const ZONA: Zona[] = [
  { id: 'ruangms', nama: 'Gedung Sekolah RuangMS', x: 58, z: 0, lebar: 28, dalam: 24, warna: '#2563EB', aktif: true, jenis: 'sekolah', kotak: [[0, -7.5, 11.2, 3.6]] },
  { id: 'rumah', nama: 'Rumah Zuhri', x: -56, z: 0, lebar: 18, dalam: 16, warna: '#E07A4F', aktif: true, jenis: 'rumah', kotak: [[0, -4.7, 6.4, 3.1], [-5.35, 7.6, 3.65, 0.2], [5.35, 7.6, 3.65, 0.2], [-6.2, 5.8, 0.85, 0.45]] },
  { id: 'skill', nama: 'Menara Skill', x: 0, z: -56, lebar: 22, dalam: 20, warna: '#8B5CF6', aktif: true, jenis: 'menara', kotak: [[0, -4, 3.3, 3.3]] },
  { id: 'karier', nama: 'Kantor Karier', x: -40, z: 40, lebar: 18, dalam: 16, warna: '#0EA5E9', aktif: false, jenis: 'proyek', kotak: [[0, 0, 9, 8]] },
  { id: 'proyek', nama: 'Taman Proyek', x: 40, z: 40, lebar: 18, dalam: 16, warna: '#22C55E', aktif: false, jenis: 'proyek', kotak: [[0, 0, 9, 8]] },
  { id: 'dermaga', nama: 'Dermaga & Warung Kopi', x: 0, z: 96, lebar: 20, dalam: 12, warna: '#F59E0B', aktif: true, jenis: 'warung', kotak: [[0, -2.3, 3.9, 2.8]] },
]

/** Sudut rotasi zona agar bagian depannya (+Z lokal) menghadap bundaran. */
export function hadapZona(z: { x: number; z: number }) {
  return Math.atan2(-z.x, -z.z)
}

const jarakZona = (z: Zona) => Math.hypot(z.x, z.z)
const sudutZona = (z: Zona) => Math.atan2(z.x, z.z)

/** Ruas jalan lurus: sudut arah dari pusat, jarak awal & akhir. */
export interface Ruas {
  sudut: number
  dari: number
  ke: number
}

const DELAPAN = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2 - Math.PI)
const zonaDiArah = (a: number) => ZONA.find((z) => Math.abs(Math.atan2(Math.sin(sudutZona(z) - a), Math.cos(sudutZona(z) - a))) < 0.05)

export const RUAS: Ruas[] = [
  // bundaran ke lingkar dalam (4 arah mata angin)
  ...[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((s) => ({ sudut: s, dari: JARI_ALUN, ke: JARI_LINGKAR1 })),
  // jalan raya lingkar dalam ke lingkar luar (8 arah), berhenti di depan zona kalau ada
  ...DELAPAN.map((s) => {
    const z = zonaDiArah(s)
    const ke = z && jarakZona(z) < JARI_LINGKAR2 ? jarakZona(z) - z.dalam / 2 + 0.5 : JARI_LINGKAR2
    return { sudut: s, dari: JARI_LINGKAR1, ke }
  }),
  // lingkar luar ke zona di tepi laut
  ...ZONA.filter((z) => jarakZona(z) > JARI_LINGKAR2).map((z) => ({ sudut: sudutZona(z), dari: JARI_LINGKAR2, ke: jarakZona(z) - z.dalam / 2 + 0.5 })),
]

export const LINGKAR = [JARI_LINGKAR1, JARI_LINGKAR2]

/** Kota datar; tinggi tanah selalu 0 di darat. */
export function tinggi(_x: number, _z: number): number {
  return 0
}

// ---------- acak deterministik ----------

export function acak(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function jarakKeRuas(x: number, z: number, r: Ruas) {
  const dx = Math.sin(r.sudut)
  const dz = Math.cos(r.sudut)
  const t = Math.min(r.ke, Math.max(r.dari, x * dx + z * dz))
  return Math.hypot(x - dx * t, z - dz * t)
}

/** Apakah titik berada di jalan (termasuk trotoar). */
export function diJalan(x: number, z: number, aman = 0) {
  const d = Math.hypot(x, z)
  const setengah = LEBAR_JALAN / 2 + TROTOAR + aman
  if (LINGKAR.some((r) => Math.abs(d - r) < setengah)) return true
  if (d < JARI_ALUN + aman) return true
  return RUAS.some((r) => jarakKeRuas(x, z, r) < setengah)
}

export function diZona(x: number, z: number, aman = 0) {
  return ZONA.some((zo) => {
    const a = hadapZona(zo)
    const c = Math.cos(a)
    const s = Math.sin(a)
    const dx = x - zo.x
    const dz = z - zo.z
    return Math.abs(c * dx - s * dz) < zo.lebar / 2 + aman && Math.abs(s * dx + c * dz) < zo.dalam / 2 + aman
  })
}

// ---------- gedung kota ----------

export type GayaGedung = 'kaca' | 'kantor' | 'apartemen' | 'ruko'

export interface Gedung {
  x: number
  z: number
  sudut: number
  lebar: number
  dalam: number
  tinggi: number
  gaya: GayaGedung
  warna: number
}

/** Barisan gedung: jari-jari dalam/luar dan rentang tinggi. */
const BARISAN: { rIn: number; rOut: number; tMin: number; tMax: number; lMin: number; lMax: number; celah: number; gaya: GayaGedung[] }[] = [
  { rIn: 42.5, rOut: 51, tMin: 7, tMax: 12, lMin: 5, lMax: 8, celah: 0.3, gaya: ['ruko'] },
  { rIn: 53.5, rOut: 70.5, tMin: 16, tMax: 46, lMin: 7, lMax: 13, celah: 1.5, gaya: ['kaca', 'kantor', 'apartemen', 'kaca'] },
  { rIn: 88.5, rOut: 100, tMin: 22, tMax: 72, lMin: 9, lMax: 15, celah: 2, gaya: ['kaca', 'kaca', 'kantor', 'apartemen'] },
]

export const GEDUNG: Gedung[] = (() => {
  const r = acak(2026)
  const hasil: Gedung[] = []
  for (const b of BARISAN) {
    let a = r() * 0.3
    while (a < Math.PI * 2) {
      const dalam = Math.min(b.rOut - b.rIn, 9 + r() * (b.rOut - b.rIn - 9))
      const rc = b.rIn + dalam / 2
      const lebar = b.lMin + r() * (b.lMax - b.lMin)
      const langkah = (lebar + b.celah) / rc
      const ac = a + langkah / 2
      const x = Math.sin(ac) * rc
      const z = Math.cos(ac) * rc
      const sudut = hadapZona({ x, z })
      // cek sudut-sudut tapak
      const c = Math.cos(sudut)
      const s = Math.sin(sudut)
      const titik = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [-1, 0], [1, 0]].map(([u, v]) => {
        const lx = (u * lebar) / 2
        const lz = (v * dalam) / 2
        return [x + c * lx + s * lz, z - s * lx + c * lz]
      })
      const bebas = titik.every(([px, pz]) => !diJalan(px, pz, 0.5) && !diZona(px, pz, 1.5) && Math.hypot(px, pz) < JARI_DARAT - 3)
      if (bebas) {
        const gaya = b.gaya[Math.floor(r() * b.gaya.length)]
        const t = gaya === 'ruko' ? 7 + r() * 5 : b.tMin + Math.pow(r(), 1.6) * (b.tMax - b.tMin)
        hasil.push({ x, z, sudut, lebar, dalam, tinggi: t, gaya, warna: r() })
        a += langkah
      } else {
        a += 1.5 / rc
      }
    }
  }
  return hasil
})()

// ---------- isi kota ----------

export interface Pohon {
  x: number
  z: number
  y: number
  s: number
  rot: number
  jenis: 'rindang' | 'palem'
  warna: number
}

/** Pohon hanya di taman bundaran, tepi jalan lingkar dalam, dan palem di tepi laut. */
export const POHON: Pohon[] = (() => {
  const r = acak(42)
  const hasil: Pohon[] = []
  // taman di dalam lingkar dalam
  let coba = 0
  while (hasil.length < 26 && coba < 4000) {
    coba++
    const a = r() * Math.PI * 2
    const d = JARI_ALUN + 4 + r() * (JARI_LINGKAR1 - LEBAR_JALAN / 2 - TROTOAR - JARI_ALUN - 6)
    const x = Math.sin(a) * d
    const z = Math.cos(a) * d
    if (diJalan(x, z, 1.5)) continue
    if (hasil.some((p) => Math.hypot(p.x - x, p.z - z) < 5.5)) continue
    hasil.push({ x, z, y: 0, s: 0.9 + r() * 0.5, rot: r() * 6.28, jenis: 'rindang', warna: r() })
  }
  // pohon peneduh di trotoar luar lingkar dalam
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.05
    const d = JARI_LINGKAR1 + LEBAR_JALAN / 2 + TROTOAR * 0.55
    const x = Math.sin(a) * d
    const z = Math.cos(a) * d
    if (RUAS.some((ru) => jarakKeRuas(x, z, ru) < LEBAR_JALAN / 2 + TROTOAR + 2)) continue
    hasil.push({ x, z, y: 0, s: 0.75, rot: r() * 6.28, jenis: 'rindang', warna: r() })
  }
  // palem di promenade tepi laut
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    const d = JARI_DARAT - 3
    const x = Math.sin(a) * d
    const z = Math.cos(a) * d
    if (diZona(x, z, 3) || diJalan(x, z, 1)) continue
    hasil.push({ x, z, y: 0, s: 0.9 + r() * 0.4, rot: r() * 6.28, jenis: 'palem', warna: r() })
  }
  return hasil
})()

/** Lampu jalan di tepi kedua jalan lingkar. */
export const LAMPU = LINGKAR.flatMap((R, k) => {
  const n = k === 0 ? 16 : 30
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.11
    const r = R - LEBAR_JALAN / 2 - 0.5
    return { x: Math.sin(a) * r, z: Math.cos(a) * r, arah: a }
  })
}).filter((l) => !RUAS.some((r) => jarakKeRuas(l.x, l.z, r) < LEBAR_JALAN / 2 + 1.5))

// ---------- tabrakan ----------

export interface Rintangan {
  x: number
  z: number
  r: number
}

export const RINTANGAN: Rintangan[] = [
  ...POHON.map((p) => ({ x: p.x, z: p.z, r: 0.3 * p.s })),
  ...LAMPU.map((l) => ({ x: l.x, z: l.z, r: 0.18 })),
  { x: 0, z: 0, r: 4.2 }, // kolam + tugu bundaran
]

/** Ubah posisi lokal sebuah zona ke koordinat dunia. */
export function keDunia(zonaId: string, lx: number, lz: number) {
  const zo = ZONA.find((z) => z.id === zonaId)!
  const a = hadapZona(zo)
  return { x: zo.x + Math.cos(a) * lx + Math.sin(a) * lz, z: zo.z - Math.sin(a) * lx + Math.cos(a) * lz, sudut: a }
}

/** Titik interaksi RuangMS (koordinat lokal zona sekolah) + posisi NPC-nya. */
export const TITIK_RUANGMS = [
  { id: 'satria', x: -7.5, z: -2.0, npc: [-7.5, -3.3] },
  { id: 'smart', x: 0, z: -2.0, npc: [0.9, -3.3] },
  { id: 'sakti', x: 7.5, z: -2.0, npc: [7.5, -3.3] },
  { id: 'siaga', x: 6.5, z: 9.4, npc: [7.9, 10.6] },
].map((t) => ({ ...t, dunia: keDunia('ruangms', t.x, t.z), npcDunia: keDunia('ruangms', t.npc[0], t.npc[1]) }))

for (const t of TITIK_RUANGMS) RINTANGAN.push({ x: t.npcDunia.x, z: t.npcDunia.z, r: 0.3 })

/** Titik interaksi Rumah Zuhri (lokal zona rumah). Id panel: 'rumah:<tab>'. */
export const TITIK_RUMAH = [
  { id: 'rumah:tentang', x: -2.9, z: 1.3 },
  { id: 'rumah:keahlian', x: -6.2, z: 4.3 },
  { id: 'rumah:perjalanan', x: 3.6, z: 1.8 },
].map((t) => ({ ...t, dunia: keDunia('rumah', t.x, t.z) }))

/** Tokoh Zuhri berdiri di depan pintu. */
export const NPC_ZUHRI = { x: -1.6, z: -0.7, dunia: keDunia('rumah', -1.6, -0.7) }
RINTANGAN.push({ x: NPC_ZUHRI.dunia.x, z: NPC_ZUHRI.dunia.z, r: 0.3 })

/** Pusat menara (lokal zona skill) dan 6 titik lantai yang melengkung di depannya. */
export const PUSAT_MENARA = { x: 0, z: -4 }
export const TITIK_MENARA = Array.from({ length: 6 }, (_, i) => {
  const t = ((i - 2.5) / 2.5) * 1.25 // sudut dari depan menara
  const x = PUSAT_MENARA.x + Math.sin(t) * 7.4
  const z = PUSAT_MENARA.z + Math.cos(t) * 7.4
  return { id: `skill:${i + 1}`, lantai: i + 1, x, z, dunia: keDunia('skill', x, z) }
})

/** Semua titik interaksi yang membuka panel. */
export const TITIK_INTERAKSI: { id: string; dunia: { x: number; z: number } }[] = [...TITIK_RUANGMS, ...TITIK_RUMAH, ...TITIK_MENARA]

/** Rintangan bergerak (mobil), diperbarui tiap frame. */
export const RINTANGAN_GERAK: Rintangan[] = []

interface KotakDunia {
  x: number
  z: number
  c: number
  s: number
  hw: number
  hd: number
}

const KOTAK: KotakDunia[] = []

/** Tambahkan kotak tabrakan berotasi. */
export function tambahKotak(x: number, z: number, sudut: number, hw: number, hd: number) {
  KOTAK.push({ x, z, c: Math.cos(sudut), s: Math.sin(sudut), hw, hd })
}

for (const zo of ZONA) {
  const a = hadapZona(zo)
  const c = Math.cos(a)
  const s = Math.sin(a)
  for (const [lx, lz, hw, hd] of zo.kotak) tambahKotak(zo.x + c * lx + s * lz, zo.z - s * lx + c * lz, a, hw, hd)
}
for (const g of GEDUNG) tambahKotak(g.x, g.z, g.sudut, g.lebar / 2, g.dalam / 2)

function dorongLingkaran(p: { x: number; z: number }, o: Rintangan, jari: number) {
  const dx = p.x - o.x
  const dz = p.z - o.z
  const min = o.r + jari
  const d2 = dx * dx + dz * dz
  if (d2 >= min * min) return false
  const d = Math.sqrt(d2) || 0.001
  p.x = o.x + (dx / d) * min
  p.z = o.z + (dz / d) * min
  return true
}

/** Dorong titik keluar dari pohon, tiang, mobil, dan bangunan. True kalau menabrak. */
export function dorongKeluar(p: { x: number; z: number }, jari: number): boolean {
  let tabrak = false
  for (const o of RINTANGAN) if (dorongLingkaran(p, o, jari)) tabrak = true
  for (const o of RINTANGAN_GERAK) if (dorongLingkaran(p, o, jari)) tabrak = true
  for (const k of KOTAK) {
    const dx = p.x - k.x
    const dz = p.z - k.z
    if (Math.abs(dx) > k.hw + k.hd + jari + 1 || Math.abs(dz) > k.hw + k.hd + jari + 1) continue
    const lx = k.c * dx - k.s * dz
    const lz = k.s * dx + k.c * dz
    const w = k.hw + jari
    const d = k.hd + jari
    if (Math.abs(lx) >= w || Math.abs(lz) >= d) continue
    tabrak = true
    let nx = lx
    let nz = lz
    if (w - Math.abs(lx) < d - Math.abs(lz)) nx = Math.sign(lx || 1) * w
    else nz = Math.sign(lz || 1) * d
    p.x = k.x + k.c * nx + k.s * nz
    p.z = k.z - k.s * nx + k.c * nz
  }
  const jauh = Math.hypot(p.x, p.z)
  // dermaga menjorok ke laut di arah +Z (lebar 4 m, sampai z = 132)
  const diDermaga = p.z > BATAS_DUNIA - 4 && Math.abs(p.x) < 1.7 + jari
  if (diDermaga && jauh > BATAS_DUNIA) {
    const batasX = Math.max(0, 1.9 - jari)
    if (Math.abs(p.x) > batasX) {
      p.x = Math.sign(p.x) * batasX
      tabrak = true
    }
    if (p.z > 131.5) {
      p.z = 131.5
      tabrak = true
    }
  } else if (jauh > BATAS_DUNIA) {
    p.x *= BATAS_DUNIA / jauh
    p.z *= BATAS_DUNIA / jauh
    tabrak = true
  }
  return tabrak
}

/** Apakah titik berada di dalam bangunan (untuk mencegah kamera menembus dinding). */
export function dalamBangunan(x: number, z: number, margin = 0.4) {
  return KOTAK.some((k) => {
    const dx = x - k.x
    const dz = z - k.z
    return Math.abs(k.c * dx - k.s * dz) < k.hw + margin && Math.abs(k.s * dx + k.c * dz) < k.hd + margin
  })
}
