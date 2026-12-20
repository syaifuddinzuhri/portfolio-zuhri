import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'
import { PapanNama } from './Papan'
import { NPC } from './NPC'
import { NPC_ZUHRI, TITIK_RUMAH } from '../dunia/tataLetak'
import { PROFIL, TAB_PROFIL } from '../konten/profil'
import { useGame } from '../state'
import type { Gaya } from '../pemain/ModelOrang'

const TERAKOTA = '#E07A4F'
const PUTIH = '#f3efe7'
const ARANG = '#2b2f36'
const KAYU = '#9a6a43'
const LAMPU_HANGAT = '#ffcf8a'

// denah rumah (lokal zona, +Z menghadap jalan)
const X_KIRI = -6.2
const X_KANAN = 6.2
const Z_BELAKANG = -7.8
const Z_DEPAN = -1.6
const T1 = 3.2 // tinggi lantai 1
const T2 = 3.0 // tinggi lantai 2

const GAYA_ZUHRI: Gaya = { jaket: '#1f2937', kaos: '#f8fafc', celana: '#334155', tutup: 'rambut', warnaTutup: '#111111' }

function Kotak({ p, s, warna, kasar = 0.8, logam = 0, emisi, kuat = 0, bayangan = true }: {
  p: [number, number, number]
  s: [number, number, number]
  warna: string
  kasar?: number
  logam?: number
  emisi?: string
  kuat?: number
  bayangan?: boolean
}) {
  return (
    <mesh position={p} castShadow={bayangan} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={warna} roughness={kasar} metalness={logam} emissive={emisi ?? '#000000'} emissiveIntensity={kuat} />
    </mesh>
  )
}

/** Kaca jendela besar dengan cahaya hangat dari dalam. */
function Kaca({ p, s, terang = 0.55 }: { p: [number, number, number]; s: [number, number]; terang?: number }) {
  return (
    <group position={p}>
      <mesh>
        <boxGeometry args={[s[0], s[1], 0.06]} />
        <meshStandardMaterial color="#2c3e50" emissive={LAMPU_HANGAT} emissiveIntensity={terang} roughness={0.04} metalness={0.7} envMapIntensity={2} />
      </mesh>
      {/* kusen hitam */}
      {[-1, 1].map((k) => (
        <mesh key={'v' + k} position={[(k * s[0]) / 2, 0, 0.03]}>
          <boxGeometry args={[0.08, s[1] + 0.08, 0.1]} />
          <meshStandardMaterial color="#15181d" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      {[-1, 1].map((k) => (
        <mesh key={'h' + k} position={[0, (k * s[1]) / 2, 0.03]}>
          <boxGeometry args={[s[0] + 0.08, 0.08, 0.1]} />
          <meshStandardMaterial color="#15181d" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      {s[0] > 2.4 && (
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[0.05, s[1], 0.08]} />
          <meshStandardMaterial color="#15181d" roughness={0.4} metalness={0.6} />
        </mesh>
      )}
    </group>
  )
}

/** Bilah kayu vertikal untuk fasad. */
function BilahKayu({ x0, x1, y0, y1, z }: { x0: number; x1: number; y0: number; y1: number; z: number }) {
  const jumlah = Math.round((x1 - x0) / 0.16)
  const geo = useMemo(() => new THREE.BoxGeometry(0.09, y1 - y0, 0.07), [y0, y1])
  const ref = useRef<THREE.InstancedMesh>(null)
  const sudah = useRef(false)
  useFrame(() => {
    if (sudah.current || !ref.current) return
    const m = new THREE.Matrix4()
    const c = new THREE.Color()
    for (let i = 0; i < jumlah; i++) {
      m.makeTranslation(x0 + (i + 0.5) * ((x1 - x0) / jumlah), (y0 + y1) / 2, z)
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set(KAYU).offsetHSL(0, 0, ((i * 37) % 7) * 0.008 - 0.02))
    }
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    sudah.current = true
  })
  return (
    <instancedMesh ref={ref} args={[geo, undefined, jumlah]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  )
}

function Bangunan() {
  const zt = (Z_BELAKANG + Z_DEPAN) / 2
  const dalam = Z_DEPAN - Z_BELAKANG
  const lebar = X_KANAN - X_KIRI
  // lantai 2 menjorok ke depan
  const l2 = { x0: -6.6, x1: 2.6, z0: Z_BELAKANG, z1: -0.5 }
  const l2x = (l2.x0 + l2.x1) / 2
  const l2z = (l2.z0 + l2.z1) / 2
  return (
    <group>
      {/* pondasi */}
      <Kotak p={[0, 0.12, zt]} s={[lebar + 0.3, 0.24, dalam + 0.3]} warna="#9ca3af" kasar={0.9} />
      {/* lantai 1: dinding samping & belakang */}
      <Kotak p={[0, T1 / 2 + 0.24, Z_BELAKANG + 0.12]} s={[lebar, T1, 0.24]} warna={PUTIH} />
      <Kotak p={[X_KIRI + 0.12, T1 / 2 + 0.24, zt]} s={[0.24, T1, dalam]} warna={PUTIH} />
      <Kotak p={[X_KANAN - 0.12, T1 / 2 + 0.24, zt]} s={[0.24, T1, dalam]} warna={PUTIH} />
      {/* fasad depan lantai 1: kiri tembok putih + jendela besar */}
      <Kotak p={[(X_KIRI - 0.8) / 2, T1 / 2 + 0.24, Z_DEPAN - 0.12]} s={[-0.8 - X_KIRI, T1, 0.24]} warna={PUTIH} />
      <Kaca p={[-3.6, 1.75, Z_DEPAN + 0.02]} s={[3.6, 2.2]} terang={0.16} />
      {/* pintu kayu tinggi */}
      <group position={[0, 0.24, Z_DEPAN - 0.05]}>
        <Kotak p={[0, 1.35, 0]} s={[1.5, 2.7, 0.14]} warna="#6b4226" kasar={0.55} />
        <Kotak p={[0.52, 1.3, 0.09]} s={[0.04, 0.9, 0.05]} warna="#c9a34a" logam={1} kasar={0.2} />
        <Kotak p={[-0.45, 1.35, 0.08]} s={[0.22, 2.3, 0.02]} warna="#3d4a57" emisi={LAMPU_HANGAT} kuat={0.6} kasar={0.1} />
      </group>
      {/* fasad kanan: bilah kayu + kaca */}
      <Kotak p={[(0.8 + X_KANAN) / 2, T1 / 2 + 0.24, Z_DEPAN - 0.12]} s={[X_KANAN - 0.8, T1, 0.24]} warna={ARANG} />
      <BilahKayu x0={0.85} x1={X_KANAN - 0.05} y0={0.3} y1={T1 + 0.2} z={Z_DEPAN + 0.03} />
      <Kaca p={[3.4, 1.85, Z_DEPAN + 0.1]} s={[2.6, 1.6]} terang={0.14} />
      {/* plafon lantai 1 / lantai 2 */}
      <Kotak p={[0, T1 + 0.34, zt]} s={[lebar + 0.2, 0.2, dalam + 0.2]} warna="#e5e1d8" />

      {/* lantai 2: kotak arang menjorok */}
      <group position={[0, T1 + 0.44, 0]}>
        <Kotak p={[l2x, T2 / 2, l2z]} s={[l2.x1 - l2.x0, T2, l2.z1 - l2.z0]} warna={ARANG} kasar={0.6} />
        {/* jendela pita panjang */}
        <Kaca p={[l2x, T2 / 2 + 0.1, l2.z1 + 0.04]} s={[l2.x1 - l2.x0 - 1.2, 1.25]} terang={0.2} />
        {/* bingkai putih tebal */}
        <Kotak p={[l2x, T2 + 0.1, l2z]} s={[l2.x1 - l2.x0 + 0.3, 0.2, l2.z1 - l2.z0 + 0.3]} warna="#f8fafc" />
        <Kotak p={[l2x, -0.02, l2.z1 + 0.06]} s={[l2.x1 - l2.x0 + 0.3, 0.2, 0.12]} warna="#f8fafc" />
        {/* teras atap kanan + pagar kaca */}
        <Kotak p={[(l2.x1 + X_KANAN) / 2, 0.06, zt]} s={[X_KANAN - l2.x1, 0.12, dalam]} warna="#cbbfae" kasar={0.9} />
        <mesh position={[(l2.x1 + X_KANAN) / 2, 0.6, Z_DEPAN - 0.05]}>
          <boxGeometry args={[X_KANAN - l2.x1, 1.0, 0.04]} />
          <meshStandardMaterial color="#bfe3f2" transparent opacity={0.28} roughness={0.05} metalness={0.2} />
        </mesh>
        <Kotak p={[(l2.x1 + X_KANAN) / 2, 1.12, Z_DEPAN - 0.05]} s={[X_KANAN - l2.x1, 0.05, 0.08]} warna="#1f2937" logam={0.7} kasar={0.3} />
        {/* tanaman pot di teras atas */}
        {[3.6, 5.4].map((x) => (
          <group key={x} position={[x, 0.12, -6.8]}>
            <Kotak p={[0, 0.3, 0]} s={[0.6, 0.6, 0.6]} warna="#57534e" />
            <mesh position-y={0.95} castShadow>
              <icosahedronGeometry args={[0.5, 1]} />
              <meshStandardMaterial color="#3f7d3a" roughness={0.9} flatShading />
            </mesh>
          </group>
        ))}
        {/* panel surya di atap */}
        {[-5.2, -3.2, -1.2].map((x) => (
          <group key={x} position={[x, T2 + 0.45, -4.4]} rotation-x={-0.35}>
            <Kotak p={[0, 0, 0]} s={[1.7, 0.06, 2.6]} warna="#1e3a5f" kasar={0.15} logam={0.6} />
            <Kotak p={[0, -0.25, 0.6]} s={[0.06, 0.45, 0.06]} warna="#9ca3af" bayangan={false} />
          </group>
        ))}
      </group>

      {/* tulisan nomor rumah & lampu dinding */}
      <Text position={[-1.25, 2.45, Z_DEPAN + 0.02]} fontSize={0.42} color="#2b2f36" anchorX="center" anchorY="middle">
        19
      </Text>
      {[-1.15, 1.15].map((x) => (
        <Kotak key={x} p={[x, 2.15, Z_DEPAN + 0.08]} s={[0.12, 0.45, 0.12]} warna="#111" emisi={LAMPU_HANGAT} kuat={2.2} bayangan={false} />
      ))}
    </group>
  )
}

function Teras() {
  return (
    <group>
      {/* dek kayu */}
      <Kotak p={[0, 0.1, -0.7]} s={[12.4, 0.2, 1.8]} warna="#b07a4f" kasar={0.75} />
      {Array.from({ length: 12 }, (_, i) => (
        <Kotak key={i} p={[0, 0.205, -1.5 + i * 0.15]} s={[12.4, 0.01, 0.02]} warna="#7d5233" bayangan={false} />
      ))}
      {/* bangku + meja kopi (titik Tentang) */}
      <group position={[-4.2, 0.2, -1.05]}>
        <Kotak p={[0, 0.42, 0]} s={[1.8, 0.1, 0.5]} warna="#5b3a22" kasar={0.6} />
        <Kotak p={[0, 0.75, -0.22]} s={[1.8, 0.5, 0.08]} warna="#5b3a22" kasar={0.6} />
        {[-0.8, 0.8].map((x) => (
          <Kotak key={x} p={[x, 0.21, 0]} s={[0.08, 0.42, 0.45]} warna="#1f2937" logam={0.6} />
        ))}
        <mesh position={[1.25, 0.25, 0.1]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.5, 20]} />
          <meshStandardMaterial color="#e5e1d8" roughness={0.6} />
        </mesh>
        <mesh position={[1.25, 0.56, 0.1]}>
          <cylinderGeometry args={[0.06, 0.05, 0.12, 14]} />
          <meshStandardMaterial color={TERAKOTA} roughness={0.4} />
        </mesh>
      </group>
      {/* tangga */}
      <Kotak p={[0, 0.05, 0.35]} s={[2.4, 0.1, 0.4]} warna="#a8a29e" kasar={0.9} />
    </group>
  )
}

/** Meja kerja luar ruang dengan laptop dan hologram ikon keahlian. */
function MejaKerja() {
  const holo = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!holo.current) return
    const t = clock.elapsedTime
    holo.current.rotation.y = t * 0.6
    holo.current.children.forEach((c, i) => {
      c.position.y = Math.sin(t * 1.8 + i) * 0.12
      c.rotation.x = t * (0.8 + i * 0.1)
      c.rotation.z = t * 0.5
    })
  })
  return (
    <group position={[-6.2, 0, 5.8]} rotation-y={Math.PI}>
      <Kotak p={[0, 0.74, 0]} s={[1.6, 0.06, 0.75]} warna="#e7dccb" kasar={0.5} />
      {[-0.7, 0.7].map((x) => (
        <Kotak key={x} p={[x, 0.37, 0]} s={[0.06, 0.74, 0.6]} warna="#1f2937" logam={0.6} />
      ))}
      {/* laptop */}
      <group position={[0, 0.78, 0.05]}>
        <Kotak p={[0, 0.01, 0]} s={[0.5, 0.02, 0.34]} warna="#9ca3af" logam={0.8} kasar={0.3} />
        <group position={[0, 0.02, -0.17]} rotation-x={-0.25}>
          <Kotak p={[0, 0.17, 0]} s={[0.5, 0.34, 0.015]} warna="#9ca3af" logam={0.8} kasar={0.3} />
          <Kotak p={[0, 0.17, 0.01]} s={[0.46, 0.3, 0.005]} warna="#0b1220" emisi="#38bdf8" kuat={1.2} bayangan={false} />
        </group>
      </group>
      {/* hologram keahlian */}
      <group ref={holo} position={[0, 2.0, 0]}>
        {PROFIL.keahlian.map((k, i) => {
          const a = (i / PROFIL.keahlian.length) * Math.PI * 2
          return (
            <group key={k.kelompok} position={[Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9]}>
              <mesh>
                {i % 3 === 0 ? <icosahedronGeometry args={[0.16, 0]} /> : i % 3 === 1 ? <boxGeometry args={[0.22, 0.22, 0.22]} /> : <octahedronGeometry args={[0.18, 0]} />}
                <meshStandardMaterial color={k.warna} emissive={k.warna} emissiveIntensity={2.2} toneMapped={false} />
              </mesh>
            </group>
          )
        })}
      </group>
      <mesh position={[0, 2.0, 0]}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={2.5} toneMapped={false} transparent opacity={0.85} />
      </mesh>
    </group>
  )
}

/** Papan penunjuk arah perjalanan (pendidikan & kerja). */
function TiangPerjalanan() {
  const papan = [
    { teks: PROFIL.karier[0]?.tempat.split(' ')[0] ?? '', y: 2.5, r: 0.25, w: '#a78bfa' },
    { teks: 'Polinema', y: 2.05, r: -0.3, w: '#fcd34d' },
    { teks: `Sejak 2019`, y: 1.6, r: 0.15, w: '#e2e8f0' },
  ]
  return (
    <group position={[5.8, 0, 3.2]}>
      <Kotak p={[0, 1.45, 0]} s={[0.12, 2.9, 0.12]} warna="#3f3f46" logam={0.5} kasar={0.4} />
      {papan.map((p) => (
        <group key={p.teks} position={[0, p.y, 0]} rotation-y={p.r}>
          <Kotak p={[0.55, 0, 0]} s={[1.2, 0.32, 0.06]} warna={p.w} kasar={0.5} />
          <mesh position={[1.2, 0, 0]} rotation-z={-Math.PI / 2}>
            <coneGeometry args={[0.16, 0.18, 3]} />
            <meshStandardMaterial color={p.w} roughness={0.5} />
          </mesh>
          <Text position={[0.55, 0, 0.035]} fontSize={0.15} color="#111827" anchorX="center" anchorY="middle" maxWidth={1.1}>
            {p.teks}
          </Text>
        </group>
      ))}
    </group>
  )
}

function Taman({ lebar, dalam }: { lebar: number; dalam: number }) {
  const semak = useMemo(() => {
    const out: [number, number, number][] = []
    for (const x of [-8.2, 8.2]) for (let z = -7; z <= 6; z += 1.6) out.push([x, z, 0.45 + ((z * 13) % 3) * 0.06])
    for (const x of [-7.6, 6.4, 7.6]) out.push([x, 6.9, 0.4])
    return out
  }, [])
  return (
    <group>
      {/* rumput & jalan setapak */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.03} receiveShadow>
        <planeGeometry args={[lebar, dalam]} />
        <meshStandardMaterial color="#7fae5c" roughness={0.95} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[i % 2 ? 0.35 : -0.35, 0.06, 0.95 + i * 0.85]} receiveShadow>
          <planeGeometry args={[1.25, 0.7]} />
          <meshStandardMaterial color="#d6cfc2" roughness={0.9} />
        </mesh>
      ))}
      {/* semak */}
      {semak.map(([x, z, r]) => (
        <mesh key={`${x}:${z}`} position={[x, r * 0.8, z]} castShadow receiveShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color="#3f7d3a" roughness={0.9} flatShading />
        </mesh>
      ))}
      {/* pohon kecil kiri & kanan */}
      {[
        [-7.4, -0.6],
        [7.6, -1.4],
      ].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <Kotak p={[0, 1.1, 0]} s={[0.18, 2.2, 0.18]} warna="#6b4a2f" />
          <mesh position-y={2.7} castShadow>
            <icosahedronGeometry args={[1.15, 1]} />
            <meshStandardMaterial color="#4c8a3f" roughness={0.9} flatShading />
          </mesh>
        </group>
      ))}
      {/* lampu taman kecil di sisi setapak */}
      {[1.6, 3.4, 5.2, 7.0].flatMap((z) =>
        [-1.1, 1.1].map((x) => (
          <group key={`${x}:${z}`} position={[x, 0, z]}>
            <Kotak p={[0, 0.25, 0]} s={[0.12, 0.5, 0.12]} warna="#1f2937" logam={0.5} />
            <Kotak p={[0, 0.52, 0]} s={[0.14, 0.06, 0.14]} warna="#111" emisi={LAMPU_HANGAT} kuat={3} bayangan={false} />
          </group>
        )),
      )}
    </group>
  )
}

function Pagar({ lebar, dalam }: { lebar: number; dalam: number }) {
  const z = dalam / 2 - 0.4
  const seg = (x0: number, x1: number) => {
    const w = x1 - x0
    const cx = (x0 + x1) / 2
    return (
      <group key={x0}>
        <Kotak p={[cx, 0.3, z]} s={[w, 0.6, 0.3]} warna="#e7e0d2" />
        {Array.from({ length: Math.floor(w / 0.22) }, (_, i) => (
          <Kotak key={i} p={[x0 + 0.11 + i * 0.22, 0.95, z]} s={[0.1, 0.7, 0.06]} warna={KAYU} kasar={0.7} />
        ))}
        <Kotak p={[cx, 1.32, z]} s={[w, 0.06, 0.12]} warna={ARANG} />
      </group>
    )
  }
  return (
    <group>
      {seg(-lebar / 2, -1.6)}
      {seg(1.6, lebar / 2)}
      {/* pilar gerbang + papan nama */}
      {[-1.75, 1.75].map((x) => (
        <Kotak key={x} p={[x, 0.8, z]} s={[0.4, 1.6, 0.4]} warna={ARANG} />
      ))}
      <group position={[-1.75, 1.1, z + 0.21]}>
        <Kotak p={[0, 0, 0]} s={[0.36, 0.5, 0.02]} warna="#f8fafc" bayangan={false} />
        <Text position={[0, 0.05, 0.012]} fontSize={0.1} color="#111827" anchorX="center" anchorY="middle">
          ZUHRI
        </Text>
        <Text position={[0, -0.1, 0.012]} fontSize={0.07} color={TERAKOTA} anchorX="center" anchorY="middle">
          no. 19
        </Text>
      </group>
      {[-1.75, 1.75].map((x) => (
        <Kotak key={'l' + x} p={[x, 1.68, z]} s={[0.3, 0.16, 0.3]} warna="#111" emisi={LAMPU_HANGAT} kuat={2.5} bayangan={false} />
      ))}
    </group>
  )
}

function RingProfil({ id, x, z, judul, sub, warna, sudah }: { id: string; x: number; z: number; judul: string; sub: string; warna: string; sudah: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (!ref.current) return
    ref.current.children[0].scale.setScalar(1 + Math.sin(t * 2.5 + x) * 0.06)
    ref.current.children[1].position.y = 1.0 + Math.sin(t * 2 + x) * 0.1
    ref.current.children[1].rotation.y = t * 1.2
  })
  return (
    <group position={[x, 0, z]} name={id}>
      <group ref={ref}>
        <mesh rotation-x={-Math.PI / 2} position-y={0.07}>
          <ringGeometry args={[0.95, 1.25, 48]} />
          <meshStandardMaterial color={warna} emissive={warna} emissiveIntensity={sudah ? 1.2 : 2.8} toneMapped={false} transparent opacity={0.9} />
        </mesh>
        <mesh position-y={1.0}>
          {sudah ? <torusKnotGeometry args={[0.16, 0.05, 48, 8]} /> : <octahedronGeometry args={[0.28, 0]} />}
          <meshStandardMaterial color={warna} emissive={warna} emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.06}>
        <circleGeometry args={[0.95, 40]} />
        <meshStandardMaterial color={warna} transparent opacity={0.2} />
      </mesh>
      <Billboard position={[0, 1.7, 0]}>
        <Text position-y={0.17} fontSize={0.3} color="#ffffff" outlineWidth={0.03} outlineColor="#0f172a" anchorX="center">
          {sudah ? `✓ ${judul}` : judul}
        </Text>
        <Text position-y={-0.15} fontSize={0.19} color="#e2e8f0" outlineWidth={0.02} outlineColor="#0f172a" anchorX="center">
          {sub}
        </Text>
      </Billboard>
    </group>
  )
}

/** Papan sapaan melayang di atas teras. */
function Sapaan() {
  return (
    <Billboard position={[-1.6, 3.0, -0.7]}>
      <RoundedBox args={[2.9, 0.62, 0.06]} radius={0.14} smoothness={4}>
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </RoundedBox>
      <Text position={[0, 0.06, 0.04]} fontSize={0.2} color="#0f172a" anchorX="center" anchorY="middle">
        Halo, saya {PROFIL.panggilan}!
      </Text>
      <Text position={[0, -0.16, 0.04]} fontSize={0.12} color="#475569" anchorX="center" anchorY="middle">
        {PROFIL.peran}
      </Text>
    </Billboard>
  )
}

export function Rumah({ lebar, dalam }: { lebar: number; dalam: number }) {
  const dikunjungi = useGame((s) => s.dikunjungi)
  return (
    <group>
      <Taman lebar={lebar} dalam={dalam} />
      <Bangunan />
      <Teras />
      <MejaKerja />
      <TiangPerjalanan />
      <Pagar lebar={lebar} dalam={dalam} />
      {TITIK_RUMAH.map((t) => {
        const tab = TAB_PROFIL.find((x) => `rumah:${x.id}` === t.id)!
        return <RingProfil key={t.id} id={t.id} x={t.x} z={t.z} judul={tab.judul} sub={tab.sub} warna={tab.warna} sudah={dikunjungi.includes(t.id)} />
      })}
      <group position-y={0.2}>
        <NPC x={NPC_ZUHRI.x} z={NPC_ZUHRI.z} arah={0} dunia={NPC_ZUHRI.dunia} gaya={GAYA_ZUHRI} />
      </group>
      <Sapaan />
      <PapanNama nama="Rumah Zuhri" status="Buka · profil, keahlian, perjalanan" warna={TERAKOTA} aktif z={dalam / 2 + 1.2} x={-lebar / 2 + 3} />
    </group>
  )
}
