import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, Text } from '@react-three/drei'
import * as THREE from 'three'
import { PapanNama } from './Papan'
import { NPC } from './NPC'
import { APLIKASI, type Aplikasi } from '../konten/ruangms'
import { TITIK_RUANGMS } from '../dunia/tataLetak'
import { useGame } from '../state'
import type { Gaya } from '../pemain/ModelOrang'

const DINDING = '#f4ecdc'
const BIRU = '#2563EB'
const PANJANG = 22
const DALAM_KELAS = 5
const LANTAI = 3.5
const Z_DINDING = -8.6 // pusat ruang kelas
const Z_SELASAR = -4.3 // tepi depan selasar

function Jendela({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh castShadow>
        <boxGeometry args={[1.7, 1.4, 0.12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
      <mesh position-z={0.04}>
        <boxGeometry args={[1.5, 1.2, 0.08]} />
        <meshStandardMaterial color="#6f9fbf" metalness={0.6} roughness={0.08} envMapIntensity={1.5} />
      </mesh>
      <mesh position-z={0.09}>
        <boxGeometry args={[0.05, 1.2, 0.02]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  )
}

function Pintu({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh position-y={1.1} castShadow>
        <boxGeometry args={[1.1, 2.2, 0.1]} />
        <meshStandardMaterial color="#7c4a2a" roughness={0.6} />
      </mesh>
      <mesh position={[0.38, 1.05, 0.07]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  )
}

function Bendera() {
  const kain = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.PlaneGeometry(1.8, 1.2, 16, 8), [])
  const asal = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo])
  const warna = useMemo(() => {
    const p = geo.attributes.position
    const c = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const merah = p.getY(i) > 0
      c.set(merah ? [0.86, 0.1, 0.12] : [0.97, 0.97, 0.97], i * 3)
    }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3))
    return true
  }, [geo])
  useFrame(({ clock }) => {
    const p = geo.attributes.position as THREE.BufferAttribute
    const t = clock.elapsedTime
    for (let i = 0; i < p.count; i++) {
      const x = asal[i * 3] + 0.9
      p.setZ(i, Math.sin(x * 3.2 - t * 5) * 0.12 * x + Math.sin(x * 5 - t * 7) * 0.04 * x)
    }
    p.needsUpdate = true
    geo.computeVertexNormals()
  })
  return (
    <group>
      <mesh position-y={4.5} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 9, 8]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position-y={9.05}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.2} />
      </mesh>
      {warna && (
        <mesh ref={kain} geometry={geo} position={[0.95, 8.3, 0]} castShadow>
          <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.8} />
        </mesh>
      )}
      <mesh position-y={0.2} receiveShadow castShadow>
        <cylinderGeometry args={[0.9, 1, 0.4, 16]} />
        <meshStandardMaterial color="#e7e0d2" />
      </mesh>
    </group>
  )
}

const GAYA_NPC: Record<string, Gaya> = {
  satria: { jaket: '#f1e4c8', kaos: '#f97316', celana: '#1f2937', tutup: 'hijab', warnaTutup: '#ea580c' },
  smart: { jaket: '#166534', kaos: '#ffffff', celana: '#1f2937', tutup: 'peci', warnaTutup: '#111111' },
  sakti: { jaket: '#7f1d1d', kaos: '#fde68a', celana: '#1f2937', tutup: 'hijab', warnaTutup: '#b45309' },
  siaga: { jaket: '#1e3a5f', kaos: '#cbd5e1', celana: '#1e293b', tutup: 'topi', warnaTutup: '#1e3a5f' },
}

function Ring({ app, x, z, sudah }: { app: Aplikasi; x: number; z: number; sudah: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const warna = app.warna
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (ref.current) {
      ref.current.children[0].scale.setScalar(1 + Math.sin(t * 2.5 + x) * 0.06)
      ref.current.children[1].position.y = 1.0 + Math.sin(t * 2 + x) * 0.1
      ref.current.children[1].rotation.y = t * 1.2
    }
  })
  return (
    <group position={[x, 0, z]}>
      <group ref={ref}>
        <mesh rotation-x={-Math.PI / 2} position-y={0.05}>
          <ringGeometry args={[0.95, 1.25, 48]} />
          <meshStandardMaterial color={warna} emissive={warna} emissiveIntensity={sudah ? 1.2 : 2.8} toneMapped={false} transparent opacity={0.9} />
        </mesh>
        <mesh position-y={1.0}>
          {sudah ? <torusKnotGeometry args={[0.16, 0.05, 48, 8]} /> : <octahedronGeometry args={[0.28, 0]} />}
          <meshStandardMaterial color={warna} emissive={warna} emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.04}>
        <circleGeometry args={[0.95, 40]} />
        <meshStandardMaterial color={warna} transparent opacity={0.2} />
      </mesh>
      <Billboard position={[0, 1.7, 0]}>
        <Text position-y={0.17} fontSize={0.3} color="#ffffff" outlineWidth={0.03} outlineColor="#0f172a" anchorX="center">
          {sudah ? `✓ ${app.nama}` : app.nama}
        </Text>
        <Text position-y={-0.15} fontSize={0.19} color="#e2e8f0" outlineWidth={0.02} outlineColor="#0f172a" anchorX="center">
          {app.tempat}
        </Text>
      </Billboard>
    </group>
  )
}

/** Garis cahaya dari keempat titik ke bola emas di tengah lapangan (setelah semua dikunjungi). */
function SatuSumber() {
  const grup = useRef<THREE.Group>(null)
  const pusat = useMemo(() => new THREE.Vector3(-2.5, 6.5, 3.6), [])
  const tabung = useMemo(
    () =>
      TITIK_RUANGMS.map((t) => {
        const a = new THREE.Vector3(t.x, 1.0, t.z)
        const tengah = a.clone().lerp(pusat, 0.5).add(new THREE.Vector3(0, 3, 0))
        return { geo: new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, tengah, pusat), 48, 0.06, 8, false), warna: APLIKASI.find((p) => p.id === t.id)!.warna }
      }),
    [pusat],
  )
  const muncul = useRef(0)
  useFrame(({ clock }, dt) => {
    muncul.current = Math.min(1, muncul.current + dt * 0.5)
    const g = grup.current
    if (!g) return
    g.children.forEach((c, i) => {
      if (i < tabung.length) {
        const geo = (c as THREE.Mesh).geometry
        geo.setDrawRange(0, Math.floor(geo.index!.count * muncul.current))
      }
    })
    const bola = g.children[tabung.length]
    bola.scale.setScalar(muncul.current * (1 + Math.sin(clock.elapsedTime * 3) * 0.08))
    bola.rotation.y += dt
  })
  return (
    <group ref={grup}>
      {tabung.map((t, i) => (
        <mesh key={i} geometry={t.geo}>
          <meshStandardMaterial color={t.warna} emissive={t.warna} emissiveIntensity={3} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={pusat}>
        <icosahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial color="#facc15" emissive="#fbbf24" emissiveIntensity={3.5} toneMapped={false} metalness={1} roughness={0.2} />
      </mesh>
      <Billboard position={[pusat.x, pusat.y + 1.3, pusat.z]}>
        <Text fontSize={0.42} color="#fde68a" outlineWidth={0.03} outlineColor="#0f172a" anchorX="center">
          Satu Sumber Data
        </Text>
      </Billboard>
    </group>
  )
}

export function Sekolah({ lebar, dalam }: { lebar: number; dalam: number }) {
  const dikunjungi = useGame((s) => s.dikunjungi)
  const selesai = APLIKASI.every((a) => dikunjungi.includes(a.id))
  const kolom = useMemo(() => Array.from({ length: 9 }, (_, i) => -PANJANG / 2 + 0.3 + (i * (PANJANG - 0.6)) / 8), [])
  const atap = useMemo(() => {
    const g = new THREE.ConeGeometry(1, 1, 4, 1)
    g.rotateY(Math.PI / 4)
    g.scale((PANJANG + 1.6) / 2 / Math.SQRT1_2 / 1, 2.6, (DALAM_KELAS + 3.4) / 2 / Math.SQRT1_2)
    return g
  }, [])
  const zTengah = (Z_DINDING - DALAM_KELAS / 2 + Z_SELASAR) / 2
  const dalamTotal = Z_SELASAR - (Z_DINDING - DALAM_KELAS / 2)

  return (
    <group>
      {/* halaman */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.04} receiveShadow>
        <planeGeometry args={[lebar, dalam]} />
        <meshStandardMaterial color="#d9d4c7" roughness={0.9} />
      </mesh>
      {/* lapangan basket */}
      <group position={[-2.5, 0.06, 3.6]}>
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[14, 8]} />
          <meshStandardMaterial color="#2f7d57" roughness={0.75} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.01}>
          <ringGeometry args={[1.1, 1.22, 40]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {[
          [0, 0, 0.1, 8],
          [-7, 0, 0.1, 8],
          [7, 0, 0.1, 8],
          [0, -4, 14, 0.1],
          [0, 4, 14, 0.1],
        ].map(([x, z, w, d], i) => (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.01, z]}>
            <planeGeometry args={[w, d]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 7.4, 0, 0]} rotation-y={s > 0 ? -Math.PI / 2 : Math.PI / 2}>
            <mesh position-y={1.6} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 3.2, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 3.2, 0.25]} castShadow>
              <boxGeometry args={[1.6, 1, 0.06]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 2.9, 0.55]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.24, 0.025, 8, 20]} />
              <meshStandardMaterial color="#ea580c" />
            </mesh>
          </group>
        ))}
      </group>

      {/* gedung: dua lantai ruang kelas */}
      <group>
        {[0, 1].map((l) => (
          <group key={l} position-y={l * LANTAI}>
            <mesh position={[0, LANTAI / 2, Z_DINDING]} castShadow receiveShadow>
              <boxGeometry args={[PANJANG, LANTAI, DALAM_KELAS]} />
              <meshStandardMaterial color={DINDING} roughness={0.85} />
            </mesh>
            {/* pita biru di bawah jendela */}
            <mesh position={[0, 0.45, Z_DINDING + DALAM_KELAS / 2 + 0.01]}>
              <boxGeometry args={[PANJANG, 0.9, 0.04]} />
              <meshStandardMaterial color="#cfd9ec" roughness={0.7} />
            </mesh>
            {[-8.25, -2.75, 2.75, 8.25].map((cx) => (
              <group key={cx}>
                <Pintu x={cx - 1.7} y={0} z={Z_DINDING + DALAM_KELAS / 2 + 0.03} />
                <Jendela x={cx} y={1.9} z={Z_DINDING + DALAM_KELAS / 2 + 0.05} />
                <Jendela x={cx + 1.8} y={1.9} z={Z_DINDING + DALAM_KELAS / 2 + 0.05} />
              </group>
            ))}
          </group>
        ))}
        {/* pelat lantai 2 + selasar */}
        <mesh position={[0, LANTAI + 0.1, zTengah]} castShadow receiveShadow>
          <boxGeometry args={[PANJANG + 0.4, 0.25, dalamTotal + 0.2]} />
          <meshStandardMaterial color="#e8e1d1" />
        </mesh>
        <mesh position={[0, LANTAI * 2 + 0.1, zTengah]} castShadow receiveShadow>
          <boxGeometry args={[PANJANG + 0.6, 0.3, dalamTotal + 0.4]} />
          <meshStandardMaterial color="#e8e1d1" />
        </mesh>
        <mesh position={[0, 0.08, zTengah + 0.5]} receiveShadow>
          <boxGeometry args={[PANJANG + 0.4, 0.16, dalamTotal - 1]} />
          <meshStandardMaterial color="#cfc6b4" />
        </mesh>
        {/* pilar biru */}
        {kolom.map((x) => (
          <mesh key={x} position={[x, LANTAI, Z_SELASAR - 0.25]} castShadow>
            <boxGeometry args={[0.36, LANTAI * 2, 0.36]} />
            <meshStandardMaterial color={BIRU} roughness={0.45} />
          </mesh>
        ))}
        {/* pagar balkon lantai 2 */}
        <mesh position={[0, LANTAI + 1.15, Z_SELASAR - 0.25]} castShadow>
          <boxGeometry args={[PANJANG, 0.08, 0.08]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.4} roughness={0.3} />
        </mesh>
        {Array.from({ length: 56 }, (_, i) => (
          <mesh key={i} position={[-PANJANG / 2 + 0.2 + i * ((PANJANG - 0.4) / 55), LANTAI + 0.7, Z_SELASAR - 0.25]}>
            <boxGeometry args={[0.04, 0.9, 0.04]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.4} roughness={0.3} />
          </mesh>
        ))}
        {/* atap genteng */}
        <mesh geometry={atap} position={[0, LANTAI * 2 + 1.55, zTengah]} castShadow receiveShadow>
          <meshStandardMaterial color="#c4552f" roughness={0.7} />
        </mesh>
        {/* papan nama RuangMS */}
        <group position={[0, LANTAI * 2 + 1.3, Z_SELASAR + 0.25]}>
          <mesh castShadow>
            <boxGeometry args={[7.4, 1.5, 0.25]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.3} metalness={0.3} />
          </mesh>
          <mesh position-z={0.13}>
            <boxGeometry args={[7.2, 1.3, 0.02]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.3} />
          </mesh>
          <Text position={[0, 0.08, 0.15]} fontSize={0.78} color="#ffffff" anchorX="center" anchorY="middle" letterSpacing={-0.02}>
            RuangMS
          </Text>
          <Text position={[0, -0.5, 0.15]} fontSize={0.2} color="#fde68a" anchorX="center" anchorY="middle">
            Aplikasi sekolah terhubung
          </Text>
        </group>
      </group>

      {/* tiang bendera */}
      <group position={[8.5, 0, 6]}>
        <Bendera />
      </group>

      {/* pagar keliling + gerbang */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (lebar / 2), 0.7, 0]} castShadow>
            <boxGeometry args={[0.2, 1.4, dalam]} />
            <meshStandardMaterial color="#e7e0d2" />
          </mesh>
          <mesh position={[s * (lebar / 4 + 2.2), 0.7, dalam / 2]} castShadow>
            <boxGeometry args={[lebar / 2 - 4.4, 1.4, 0.2]} />
            <meshStandardMaterial color="#e7e0d2" />
          </mesh>
          <mesh position={[s * 2.6, 2, dalam / 2]} castShadow>
            <boxGeometry args={[0.7, 4, 0.7]} />
            <meshStandardMaterial color={BIRU} roughness={0.45} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.7, -dalam / 2]} castShadow>
        <boxGeometry args={[lebar, 1.4, 0.2]} />
        <meshStandardMaterial color="#e7e0d2" />
      </mesh>
      <group position={[0, 4.3, dalam / 2]}>
        <mesh castShadow>
          <boxGeometry args={[6.2, 0.7, 0.4]} />
          <meshStandardMaterial color="#1e3a8a" />
        </mesh>
        <Text position={[0, 0, 0.21]} fontSize={0.36} color="#ffffff" anchorX="center" anchorY="middle">
          SELAMAT DATANG
        </Text>
      </group>

      {TITIK_RUANGMS.map((t) => (
        <Ring key={t.id} app={APLIKASI.find((a) => a.id === t.id)!} x={t.x} z={t.z} sudah={dikunjungi.includes(t.id)} />
      ))}
      {TITIK_RUANGMS.map((t) => (
        <NPC key={t.id} x={t.npc[0]} z={t.npc[1]} arah={t.id === 'siaga' ? -2.3 : 0} dunia={{ ...t.npcDunia, sudut: t.npcDunia.sudut }} gaya={GAYA_NPC[t.id]} />
      ))}
      {selesai && <SatuSumber />}
      <PapanNama nama="Gedung Sekolah RuangMS" status="Buka · kunjungi 4 titik cahaya" warna={BIRU} aktif z={dalam / 2 + 1.2} x={-lebar / 2 + 3} />
    </group>
  )
}
