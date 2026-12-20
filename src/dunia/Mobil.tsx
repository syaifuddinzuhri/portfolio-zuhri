import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { JARI_LINGKAR1, JARI_LINGKAR2, RINTANGAN_GERAK, acak } from './tataLetak'
import { telemetri } from '../state'

type Jenis = 'sedan' | 'angkot'

const WARNA_CAT = ['#e11d48', '#f8fafc', '#0f172a', '#2563eb', '#94a3b8', '#facc15', '#16a34a', '#f97316']

function buatGeometri(jenis: Jenis) {
  const badan =
    jenis === 'sedan'
      ? new RoundedBoxGeometry(1.82, 0.72, 4.3, 4, 0.22).translate(0, 0.68, 0)
      : new RoundedBoxGeometry(1.75, 1.75, 4.1, 4, 0.2).translate(0, 1.2, 0.05)
  const kabin =
    jenis === 'sedan'
      ? new RoundedBoxGeometry(1.6, 0.62, 2.2, 4, 0.2).translate(0, 1.27, -0.25)
      : new RoundedBoxGeometry(1.79, 0.62, 3.2, 3, 0.12).translate(0, 1.62, -0.05)
  const roda = mergeGeometries(
    [-1, 1].flatMap((sx) =>
      [-1, 1].map((sz) =>
        new THREE.CylinderGeometry(0.35, 0.35, 0.26, 18)
          .rotateZ(Math.PI / 2)
          .translate(sx * 0.82, 0.35, sz * (jenis === 'sedan' ? 1.35 : 1.3))
          .toNonIndexed(),
      ),
    ),
  )!
  const depan = jenis === 'sedan' ? 2.13 : 2.08
  const yLampu = jenis === 'sedan' ? 0.78 : 0.75
  const lampuDepan = mergeGeometries([-0.6, 0.6].map((x) => new THREE.BoxGeometry(0.38, 0.14, 0.06).translate(x, yLampu, depan).toNonIndexed()))!
  const lampuBelakang = mergeGeometries([-0.62, 0.62].map((x) => new THREE.BoxGeometry(0.34, 0.14, 0.06).translate(x, yLampu + 0.05, -depan - 0.03).toNonIndexed()))!
  return { badan, kabin, roda, lampuDepan, lampuBelakang }
}

interface Kendaraan {
  jalur: number // jari-jari lajur
  arah: 1 | -1
  sudut: number
  v: number
  vMaks: number
  jenis: Jenis
  warna: string
}

function buatLalin(): Kendaraan[] {
  const r = acak(808)
  const daftar: Kendaraan[] = []
  const lajur: [number, 1 | -1, number][] = [
    [JARI_LINGKAR1 - 2, -1, 4],
    [JARI_LINGKAR1 + 2, 1, 4],
    [JARI_LINGKAR2 - 2, -1, 7],
    [JARI_LINGKAR2 + 2, 1, 7],
  ]
  for (const [jalur, arah, n] of lajur)
    for (let i = 0; i < n; i++) {
      const vMaks = 7 + r() * 3
      daftar.push({ jalur, arah, sudut: (i / n) * Math.PI * 2 + r() * 0.3, v: vMaks, vMaks, jenis: r() < 0.25 ? 'angkot' : 'sedan', warna: WARNA_CAT[Math.floor(r() * WARNA_CAT.length)] })
    }
  return daftar
}

export function LaluLintas() {
  const geo = useMemo(() => ({ sedan: buatGeometri('sedan'), angkot: buatGeometri('angkot') }), [])
  const bahan = useMemo(
    () => ({
      kaca: new THREE.MeshStandardMaterial({ color: '#0b1220', metalness: 0.9, roughness: 0.08, envMapIntensity: 1.6 }),
      roda: new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.9 }),
      depan: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff6e0', emissiveIntensity: 2, toneMapped: false }),
      belakang: new THREE.MeshStandardMaterial({ color: '#ff3b3b', emissive: '#ff1a1a', emissiveIntensity: 1.5, toneMapped: false }),
      cat: Object.fromEntries(WARNA_CAT.map((w) => [w, new THREE.MeshPhysicalMaterial({ color: w, metalness: 0.5, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 })])),
      angkot: new THREE.MeshPhysicalMaterial({ color: '#0ea5b7', metalness: 0.3, roughness: 0.35, clearcoat: 0.8 }),
    }),
    [],
  )
  const lalin = useMemo(buatLalin, [])
  const grup = useRef<THREE.Group>(null)

  useMemo(() => {
    RINTANGAN_GERAK.length = 0
    for (let i = 0; i < lalin.length * 2; i++) RINTANGAN_GERAK.push({ x: 9999, z: 9999, r: 1.05 })
  }, [lalin])

  useFrame((_, dtMentah) => {
    const dt = Math.min(dtMentah, 1 / 30)
    lalin.forEach((k, i) => {
      // posisi di depan kendaraan
      const maju = k.sudut + (k.arah * 5.5) / k.jalur
      const fx = Math.sin(maju) * k.jalur
      const fz = Math.cos(maju) * k.jalur
      let target = k.vMaks
      if (Math.hypot(fx - telemetri.x, fz - telemetri.z) < 4) target = 0
      for (const lain of lalin) {
        if (lain === k || lain.jalur !== k.jalur) continue
        const selisih = Math.atan2(Math.sin(lain.sudut - k.sudut), Math.cos(lain.sudut - k.sudut)) * k.arah * k.jalur
        if (selisih > 0 && selisih < 7.5) target = Math.min(target, Math.max(0, (selisih - 5.5) * 2))
      }
      k.v += Math.max(-14 * dt, Math.min(4 * dt, target - k.v))
      k.sudut += (k.arah * k.v * dt) / k.jalur
      const x = Math.sin(k.sudut) * k.jalur
      const z = Math.cos(k.sudut) * k.jalur
      const hadap = k.sudut + (k.arah * Math.PI) / 2
      const g = grup.current!.children[i]
      g.position.set(x, 0, z)
      g.rotation.y = hadap
      const hx = Math.sin(hadap) * 1.15
      const hz = Math.cos(hadap) * 1.15
      Object.assign(RINTANGAN_GERAK[i * 2], { x: x + hx, z: z + hz })
      Object.assign(RINTANGAN_GERAK[i * 2 + 1], { x: x - hx, z: z - hz })
    })
  })

  return (
    <group ref={grup}>
      {lalin.map((k, i) => {
        const g = geo[k.jenis]
        return (
          <group key={i}>
            <mesh geometry={g.badan} material={k.jenis === 'angkot' ? bahan.angkot : bahan.cat[k.warna]} castShadow receiveShadow />
            <mesh geometry={g.kabin} material={bahan.kaca} castShadow />
            <mesh geometry={g.roda} material={bahan.roda} castShadow />
            <mesh geometry={g.lampuDepan} material={bahan.depan} />
            <mesh geometry={g.lampuBelakang} material={bahan.belakang} />
          </group>
        )
      })}
    </group>
  )
}
