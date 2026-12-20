import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GEDUNG, acak, type Gedung, type GayaGedung } from './tataLetak'
import { PETAK, teksturGedung } from './teksturGedung'
import { suasana } from './suasana'

const GAYA: GayaGedung[] = ['kaca', 'kantor', 'apartemen', 'ruko']

const TINT: Record<GayaGedung, string[]> = {
  kaca: ['#ffffff', '#e6f3ff', '#e9fff8', '#f3ecff'],
  kantor: ['#ffffff', '#f6efe4', '#eef2f6', '#fff4e8'],
  apartemen: ['#ffffff', '#fdf3e7', '#eef6ff', '#f6fff0', '#fff0f0'],
  ruko: ['#ffffff', '#fff1dd', '#f2fbff', '#fff5f0'],
}
const KANOPI = ['#c2410c', '#1d4ed8', '#15803d', '#b91c1c', '#a16207', '#0f766e']

function tingkatkan(g: Gedung) {
  return Math.max(2, Math.round(g.tinggi / PETAK.lantai)) * PETAK.lantai
}

/** Matriks dunia sebuah gedung (posisi + rotasi menghadap bundaran). */
function matriksGedung(g: Gedung, y = 0) {
  return new THREE.Matrix4().compose(new THREE.Vector3(g.x, y, g.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), g.sudut), new THREE.Vector3(1, 1, 1))
}

function warnai(geo: THREE.BufferGeometry, warna: THREE.Color) {
  const n = geo.attributes.position.count
  const arr = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) arr.set([warna.r, warna.g, warna.b], i * 3)
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3))
  return geo
}

/** Kotak dinding dengan UV diskalakan per sisi agar jendela tidak melar. */
function badan(g: Gedung, h: number) {
  const geo = new THREE.BoxGeometry(g.lebar, h, g.dalam)
  const uv = geo.attributes.uv as THREE.BufferAttribute
  const ox = Math.floor(g.warna * 4) / 4
  const oy = Math.floor(g.warna * 16) / 4
  const lantai = h / PETAK.lantai / 4
  const sisi = [g.dalam, g.dalam, 0, 0, g.lebar, g.lebar]
  for (let f = 0; f < 6; f++)
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v
      if (sisi[f] === 0) {
        uv.setXY(i, 0.01, 0.01)
        continue
      }
      const ulang = Math.max(1, Math.round(sisi[f] / PETAK.lebar)) / 4
      uv.setXY(i, uv.getX(i) * ulang + ox, uv.getY(i) * lantai + oy)
    }
  geo.translate(0, h / 2, 0)
  return geo
}

function bangun() {
  const r = acak(77)
  const dinding: Record<GayaGedung, THREE.BufferGeometry[]> = { kaca: [], kantor: [], apartemen: [], ruko: [] }
  const atap: THREE.BufferGeometry[] = []
  const kanopi: THREE.BufferGeometry[] = []
  const lampuMerah: THREE.Vector3[] = []

  for (const g of GEDUNG) {
    const h = tingkatkan(g)
    const m = matriksGedung(g)
    const tint = new THREE.Color(TINT[g.gaya][Math.floor(g.warna * TINT[g.gaya].length)])

    // menara kaca tinggi kadang bertingkat (bagian atas lebih ramping)
    if (g.gaya === 'kaca' && h > 36 && r() < 0.6) {
      const bawah = Math.round((h * (0.55 + r() * 0.15)) / PETAK.lantai) * PETAK.lantai
      dinding.kaca.push(warnai(badan(g, bawah), tint).applyMatrix4(m))
      const atasG = { ...g, lebar: g.lebar * 0.72, dalam: g.dalam * 0.72 }
      const atasH = h - bawah
      dinding.kaca.push(warnai(badan(atasG, atasH).translate(0, bawah, 0), tint).applyMatrix4(m))
      atap.push(new THREE.BoxGeometry(g.lebar + 0.3, 0.6, g.dalam + 0.3).translate(0, bawah + 0.3, 0).applyMatrix4(m))
      atap.push(new THREE.BoxGeometry(atasG.lebar + 0.3, 0.8, atasG.dalam + 0.3).translate(0, h + 0.4, 0).applyMatrix4(m))
    } else {
      dinding[g.gaya].push(warnai(badan(g, h), tint).applyMatrix4(m))
      atap.push(new THREE.BoxGeometry(g.lebar + 0.3, 0.7, g.dalam + 0.3).translate(0, h + 0.35, 0).applyMatrix4(m))
    }

    // lantai dasar: lobi gelap untuk gedung tinggi
    if (g.gaya !== 'ruko') {
      atap.push(new THREE.BoxGeometry(g.lebar + 0.2, 0.5, g.dalam + 0.2).translate(0, PETAK.lantai, 0).applyMatrix4(m))
    } else {
      const k = new THREE.Color(KANOPI[Math.floor(r() * KANOPI.length)])
      kanopi.push(warnai(new THREE.BoxGeometry(g.lebar - 0.2, 0.18, 1.6).translate(0, PETAK.lantai - 0.3, g.dalam / 2 + 0.8), k).applyMatrix4(m))
      // papan nama toko
      kanopi.push(warnai(new THREE.BoxGeometry(g.lebar * 0.7, 0.7, 0.12).translate(0, PETAK.lantai + 0.5, g.dalam / 2 + 0.07), new THREE.Color(r() < 0.5 ? '#fde68a' : '#ffffff')).applyMatrix4(m))
    }

    // isi atap: AC, tandon air, antena
    const topY = h + 0.7
    const lebarAtap = g.gaya === 'kaca' && h > 36 ? g.lebar * 0.6 : g.lebar * 0.8
    const n = 1 + Math.floor(r() * 3)
    for (let i = 0; i < n; i++) {
      const w = 1 + r() * 2.2
      const d = 1 + r() * 2
      const t = 0.8 + r() * 1.6
      atap.push(new THREE.BoxGeometry(w, t, d).translate((r() - 0.5) * (lebarAtap - w), topY + t / 2, (r() - 0.5) * (g.dalam * 0.5)).applyMatrix4(m))
    }
    if (r() < 0.4) atap.push(new THREE.CylinderGeometry(0.8, 0.8, 1.8, 12).translate((r() - 0.5) * lebarAtap * 0.6, topY + 1.6, 0).applyMatrix4(m))
    if (h > 40 && r() < 0.6) {
      const tA = 5 + r() * 6
      atap.push(new THREE.CylinderGeometry(0.08, 0.14, tA, 6).translate(0, topY + tA / 2, 0).applyMatrix4(m))
      lampuMerah.push(new THREE.Vector3(0, topY + tA, 0).applyMatrix4(m))
    }
  }

  const gabung = (arr: THREE.BufferGeometry[]) => {
    const bersih = arr.map((g) => {
      const n = g.index ? g.toNonIndexed() : g
      for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k)
      if (!n.attributes.color) warnai(n, new THREE.Color('#ffffff'))
      return n
    })
    return mergeGeometries(bersih, false)!
  }

  return {
    dinding: GAYA.filter((g) => dinding[g].length).map((g) => ({ gaya: g, geo: gabung(dinding[g]) })),
    atap: gabung(atap),
    kanopi: kanopi.length ? gabung(kanopi) : null,
    lampuMerah,
  }
}

const BAHAN: Record<GayaGedung, { metal: number; rough: number }> = {
  kaca: { metal: 0.55, rough: 1 },
  kantor: { metal: 0.15, rough: 1 },
  apartemen: { metal: 0.05, rough: 1 },
  ruko: { metal: 0.05, rough: 1 },
}

export function GedungKota() {
  const data = useMemo(bangun, [])
  const bahan = useRef<THREE.MeshStandardMaterial[]>([])
  useFrame(() => {
    const k = suasana.malam * 1.25
    for (const b of bahan.current) if (b) b.emissiveIntensity = k
  })
  return (
    <group>
      {data.dinding.map(({ gaya, geo }, i) => {
        const t = teksturGedung(gaya)
        return (
          <mesh key={gaya} geometry={geo} castShadow receiveShadow>
            <meshStandardMaterial
              ref={(m) => {
                if (m) bahan.current[i] = m
              }}
              map={t.map}
              roughnessMap={t.rough}
              roughness={BAHAN[gaya].rough}
              metalness={BAHAN[gaya].metal}
              vertexColors
              envMapIntensity={1.2}
              emissive="#ffffff"
              emissiveMap={t.nyala}
              emissiveIntensity={0}
            />
          </mesh>
        )
      })}
      <mesh geometry={data.atap} castShadow receiveShadow>
        <meshStandardMaterial color="#b9b5ad" roughness={0.85} vertexColors />
      </mesh>
      {data.kanopi && (
        <mesh geometry={data.kanopi} castShadow receiveShadow>
          <meshStandardMaterial roughness={0.6} vertexColors />
        </mesh>
      )}
      {data.lampuMerah.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color="#ff2020" emissive="#ff2020" emissiveIntensity={6} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
