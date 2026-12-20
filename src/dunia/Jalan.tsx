import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { JARI_ALUN, JARI_LINGKAR1, JARI_LINGKAR2, LEBAR_JALAN, LINGKAR, RUAS, TROTOAR, type Ruas } from './tataLetak'
import { teksturPaving } from './teksturGedung'

const TINGGI_TROTOAR = 0.16

/** Bukaan (rentang sudut) di sisi jalan lingkar tempat jalan lurus masuk. */
function bukaan(R: number, sisi: 'dalam' | 'luar') {
  const tepi = sisi === 'dalam' ? R - LEBAR_JALAN / 2 : R + LEBAR_JALAN / 2
  return RUAS.filter((r) => (sisi === 'dalam' ? Math.abs(r.ke - R) < 0.5 : Math.abs(r.dari - R) < 0.5)).map((r) => ({
    tengah: r.sudut,
    setengah: Math.asin(Math.min(1, LEBAR_JALAN / 2 / tepi)),
  }))
}

/** Bagi lingkaran penuh menjadi rentang sudut [mulai, panjang] di luar bukaan. */
function rentang(lubang: { tengah: number; setengah: number }[]) {
  if (!lubang.length) return [[0, Math.PI * 2]]
  const urut = lubang.map((l) => ((l.tengah % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)).map((t, i) => ({ t, s: lubang[i].setengah })).sort((a, b) => a.t - b.t)
  return urut.map((l, i) => {
    const berikut = urut[(i + 1) % urut.length]
    const mulai = l.t + l.s
    let akhir = berikut.t - berikut.s
    if (akhir <= mulai) akhir += Math.PI * 2
    return [mulai, akhir - mulai]
  })
}

function Trotoar({ R, sisi, bahan, kanstin }: { R: number; sisi: 'dalam' | 'luar'; bahan: THREE.Material; kanstin: THREE.Material }) {
  const rIn = sisi === 'dalam' ? R - LEBAR_JALAN / 2 - TROTOAR : R + LEBAR_JALAN / 2
  const rOut = rIn + TROTOAR
  const tepiJalan = sisi === 'dalam' ? rOut : rIn
  return (
    <group>
      {rentang(bukaan(R, sisi)).map(([a, p], i) => (
        <group key={i}>
          {/* RingGeometry: theta = sudut - PI/2 */}
          <mesh rotation-x={-Math.PI / 2} position-y={TINGGI_TROTOAR} receiveShadow material={bahan}>
            <ringGeometry args={[rIn, rOut, Math.max(8, Math.ceil(p * 40)), 1, a - Math.PI / 2, p]} />
          </mesh>
          <mesh position-y={TINGGI_TROTOAR / 2} receiveShadow castShadow material={kanstin}>
            <cylinderGeometry args={[tepiJalan, tepiJalan, TINGGI_TROTOAR, Math.max(8, Math.ceil(p * 40)), 1, true, a, p]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Trotoar kiri-kanan sepanjang jalan lurus. */
function TrotoarRuas({ r, bahan }: { r: Ruas; bahan: THREE.Material }) {
  const awal = r.dari + (r.dari === JARI_ALUN ? 0 : LEBAR_JALAN / 2 + TROTOAR)
  const akhir = r.ke - (LINGKAR.some((L) => Math.abs(L - r.ke) < 0.5) ? LEBAR_JALAN / 2 + TROTOAR : 0)
  const p = akhir - awal
  if (p <= 0) return null
  const tengah = (awal + akhir) / 2
  return (
    <group rotation-y={r.sudut}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (LEBAR_JALAN / 2 + TROTOAR / 2), TINGGI_TROTOAR / 2, tengah]} castShadow receiveShadow material={bahan}>
          <boxGeometry args={[TROTOAR, TINGGI_TROTOAR, p]} />
        </mesh>
      ))}
    </group>
  )
}

/** Marka putus-putus + zebra cross, semuanya satu InstancedMesh. */
function Marka() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const daftar = useMemo(() => {
    const m: { x: number; z: number; rot: number; sx: number; sz: number }[] = []
    for (const R of LINGKAR) {
      const n = Math.round((Math.PI * 2 * R) / 5)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const x = Math.sin(a) * R
        const z = Math.cos(a) * R
        if (RUAS.some((r) => Math.abs(Math.atan2(Math.sin(a - r.sudut), Math.cos(a - r.sudut))) < (LEBAR_JALAN / 2 + 1) / R && (Math.abs(r.dari - R) < 1 || Math.abs(r.ke - R) < 1))) continue
        m.push({ x, z, rot: a + Math.PI / 2, sx: 0.18, sz: 2.2 })
      }
    }
    for (const r of RUAS) {
      const awal = r.dari + LEBAR_JALAN / 2 + 1
      const akhir = r.ke - LEBAR_JALAN / 2 - 1
      for (let d = awal; d < akhir; d += 5) m.push({ x: Math.sin(r.sudut) * d, z: Math.cos(r.sudut) * d, rot: r.sudut, sx: 0.18, sz: 2.2 })
      // zebra cross di dekat jalan lingkar
      for (const ujung of [r.dari, r.ke]) {
        if (!LINGKAR.some((L) => Math.abs(L - ujung) < 0.5)) continue
        const dz = ujung === r.dari ? ujung + LEBAR_JALAN / 2 + TROTOAR + 1.4 : ujung - LEBAR_JALAN / 2 - TROTOAR - 1.4
        if (dz < r.dari || dz > r.ke) continue
        for (let k = -3; k <= 3; k++) {
          const lat = k * 1.05
          m.push({ x: Math.sin(r.sudut) * dz + Math.cos(r.sudut) * lat, z: Math.cos(r.sudut) * dz - Math.sin(r.sudut) * lat, rot: r.sudut, sx: 0.55, sz: 2.4 })
        }
      }
    }
    return m
  }, [])

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    daftar.forEach((d, i) => {
      o.position.set(d.x, 0.035, d.z)
      o.rotation.set(-Math.PI / 2, 0, d.rot)
      o.scale.set(d.sx, d.sz, 1)
      o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
    })
    ref.current!.instanceMatrix.needsUpdate = true
  }, [daftar])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, daftar.length]} receiveShadow>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial color="#f5f5f0" roughness={0.7} polygonOffset polygonOffsetFactor={-2} />
    </instancedMesh>
  )
}

export function Jalan() {
  const bahan = useMemo(() => {
    const aspalTex = teksturPaving('#3d4148', '#454a52', 32)
    aspalTex.repeat.set(30, 30)
    const pav = teksturPaving('#cfcac0', '#bdb7ab', 6)
    pav.repeat.set(40, 40)
    return {
      aspal: new THREE.MeshStandardMaterial({ color: '#ffffff', map: aspalTex, roughness: 0.92 }),
      trotoar: new THREE.MeshStandardMaterial({ color: '#ffffff', map: pav, roughness: 0.85 }),
      kanstin: new THREE.MeshStandardMaterial({ color: '#d9d6cf', roughness: 0.7 }),
    }
  }, [])

  return (
    <group>
      {/* jalan lingkar */}
      {LINGKAR.map((R) => (
        <mesh key={R} rotation-x={-Math.PI / 2} position-y={0.02} receiveShadow material={bahan.aspal}>
          <ringGeometry args={[R - LEBAR_JALAN / 2, R + LEBAR_JALAN / 2, 160]} />
        </mesh>
      ))}
      {/* jalan bundaran */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} receiveShadow material={bahan.aspal}>
        <ringGeometry args={[5.6, JARI_ALUN, 64]} />
      </mesh>
      {/* jalan lurus */}
      {RUAS.map((r, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} rotation-z={r.sudut} position={[Math.sin(r.sudut) * ((r.dari + r.ke) / 2), 0.022, Math.cos(r.sudut) * ((r.dari + r.ke) / 2)]} receiveShadow material={bahan.aspal}>
          <planeGeometry args={[LEBAR_JALAN, r.ke - r.dari]} />
        </mesh>
      ))}
      <Marka />
      <Trotoar R={JARI_LINGKAR1} sisi="dalam" bahan={bahan.trotoar} kanstin={bahan.kanstin} />
      <Trotoar R={JARI_LINGKAR1} sisi="luar" bahan={bahan.trotoar} kanstin={bahan.kanstin} />
      <Trotoar R={JARI_LINGKAR2} sisi="dalam" bahan={bahan.trotoar} kanstin={bahan.kanstin} />
      <Trotoar R={JARI_LINGKAR2} sisi="luar" bahan={bahan.trotoar} kanstin={bahan.kanstin} />
      {RUAS.map((r, i) => (
        <TrotoarRuas key={i} r={r} bahan={bahan.trotoar} />
      ))}
    </group>
  )
}
