import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { PapanNama } from './Papan'
import { TitikCahaya } from './Titik'
import { PUSAT_MENARA, TITIK_MENARA } from '../dunia/tataLetak'
import { LANTAI_SKILL } from '../konten/profil'
import { useGame } from '../state'

const UNGU = '#8B5CF6'
const T_LOBI = 4.4
const T_LANTAI = 3.6
const JARI = 3.1
const PUTARAN = 0.11 // puntiran tiap lantai (rad)
const segi8 = { radialSegments: 8, thetaStart: Math.PI / 8 }

/** Tinggi alas lantai ke-n (1..6). */
export const yLantai = (n: number) => T_LOBI + (n - 1) * T_LANTAI

function Lantai({ n, warna, nama, isi, sudah }: { n: number; warna: string; nama: string; isi: string[]; sudah: boolean }) {
  const orbit = useRef<THREE.Group>(null)
  const arah = n % 2 ? 1 : -1
  useFrame((_, dt) => {
    if (orbit.current) orbit.current.rotation.y += dt * 0.18 * arah
  })
  const apotema = JARI * Math.cos(Math.PI / 8)
  return (
    <group position-y={yLantai(n)} rotation-y={n * PUTARAN}>
      {/* pelat lantai bercahaya */}
      <mesh position-y={0.12} castShadow receiveShadow>
        <cylinderGeometry args={[JARI + 0.28, JARI + 0.28, 0.24, segi8.radialSegments, 1, false, segi8.thetaStart]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.5} />
      </mesh>
      <mesh position-y={0.12}>
        <cylinderGeometry args={[JARI + 0.3, JARI + 0.3, 0.1, segi8.radialSegments, 1, true, segi8.thetaStart]} />
        <meshStandardMaterial color={warna} emissive={warna} emissiveIntensity={sudah ? 3 : 0.7} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* dinding kaca */}
      <mesh position-y={T_LANTAI / 2 + 0.12}>
        <cylinderGeometry args={[JARI, JARI, T_LANTAI - 0.24, segi8.radialSegments, 1, false, segi8.thetaStart]} />
        <meshStandardMaterial color="#1e293b" emissive={warna} emissiveIntensity={sudah ? 0.35 : 0.06} metalness={0.85} roughness={0.06} envMapIntensity={1.8} />
      </mesh>
      {/* sirip vertikal di tiap sudut */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.sin(a) * (JARI + 0.02), T_LANTAI / 2 + 0.12, Math.cos(a) * (JARI + 0.02)]} rotation-y={a}>
            <boxGeometry args={[0.12, T_LANTAI - 0.24, 0.12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
          </mesh>
        )
      })}
      {/* nama lantai di sisi depan */}
      <group position={[0, T_LANTAI / 2 + 0.15, apotema + 0.04]}>
        <Text position={[0, 0.85, 0]} fontSize={0.24} color={sudah ? '#ffffff' : '#cbd5e1'} anchorX="center" anchorY="middle" letterSpacing={0.15}>
          {`LANTAI ${n}`}
        </Text>
        <Text position={[0, 0.55, 0]} fontSize={0.36} color={warna} anchorX="center" anchorY="top" maxWidth={2.3} textAlign="center" lineHeight={1.05}>
          {nama}
        </Text>
      </group>
      {/* nama-nama skill mengorbit */}
      <group ref={orbit} position-y={0.62}>
        {isi.map((s, i) => {
          const a = (i / isi.length) * Math.PI * 2
          const r = JARI + 1.5
          return (
            <Text
              key={s}
              position={[Math.sin(a) * r, 0, Math.cos(a) * r]}
              rotation-y={a}
              fontSize={0.26}
              color={warna}
              fillOpacity={sudah ? 1 : 0.55}
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.012}
              outlineColor="#0b1220"
            >
              {s}
            </Text>
          )
        })}
      </group>
    </group>
  )
}

function Lobi() {
  return (
    <group>
      <mesh position-y={T_LOBI / 2}>
        <cylinderGeometry args={[JARI - 0.15, JARI - 0.15, T_LOBI, segi8.radialSegments, 1, false, segi8.thetaStart]} />
        <meshStandardMaterial color="#334155" emissive="#ffd9a0" emissiveIntensity={0.25} metalness={0.7} roughness={0.08} />
      </mesh>
      {/* kanopi pintu masuk */}
      <mesh position={[0, 3.2, JARI + 0.6]} castShadow>
        <boxGeometry args={[3.4, 0.18, 1.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.2, JARI + 1.41]}>
        <boxGeometry args={[3.4, 0.2, 0.02]} />
        <meshStandardMaterial color={UNGU} emissive={UNGU} emissiveIntensity={2} toneMapped={false} />
      </mesh>
      <Text position={[0, 3.62, JARI + 1.2]} fontSize={0.36} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#1e1b4b">
        MENARA SKILL
      </Text>
      {/* pintu kaca */}
      <mesh position={[0, 1.3, JARI * Math.cos(Math.PI / 8) - 0.1]}>
        <boxGeometry args={[1.8, 2.6, 0.08]} />
        <meshStandardMaterial color="#0f172a" emissive="#ffd9a0" emissiveIntensity={0.12} metalness={0.8} roughness={0.05} />
      </mesh>
    </group>
  )
}

function Mahkota({ menyala }: { menyala: boolean }) {
  const sinar = useRef<THREE.Mesh>(null)
  const yAtas = yLantai(7)
  useFrame(({ clock }) => {
    if (sinar.current) (sinar.current.material as THREE.MeshBasicMaterial).opacity = 0.18 + Math.sin(clock.elapsedTime * 3) * 0.06
  })
  return (
    <group position-y={yAtas}>
      <mesh position-y={0.2} castShadow>
        <cylinderGeometry args={[JARI + 0.4, JARI + 0.4, 0.4, 8, 1, false, segi8.thetaStart]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <mesh position-y={1.2}>
        <cylinderGeometry args={[1.6, 2.4, 1.6, 8, 1, false, segi8.thetaStart]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position-y={5}>
        <cylinderGeometry args={[0.06, 0.25, 6, 8]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position-y={8.2}>
        <octahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial color={UNGU} emissive={menyala ? '#facc15' : UNGU} emissiveIntensity={3} toneMapped={false} />
      </mesh>
      {menyala && (
        <mesh ref={sinar} position-y={38}>
          <cylinderGeometry args={[0.35, 0.9, 60, 16, 1, true]} />
          <meshBasicMaterial color="#fde68a" transparent opacity={0.2} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

/** Garis cahaya dari titik ke lantainya setelah dikunjungi. */
function Sambungan({ x, z, n, warna }: { x: number; z: number; n: number; warna: string }) {
  const { pos, quat, panjang } = useMemo(() => {
    const a = new THREE.Vector3(x - PUSAT_MENARA.x, 0.1, z - PUSAT_MENARA.z)
    const arah = a.clone().setY(0).normalize()
    const b = arah.multiplyScalar(JARI + 0.3).setY(yLantai(n) + 0.12)
    const d = b.clone().sub(a)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())
    const tengah = a.clone().add(d.clone().multiplyScalar(0.5)).add(new THREE.Vector3(PUSAT_MENARA.x, 0, PUSAT_MENARA.z))
    return { pos: tengah, quat: q, panjang: d.length() }
  }, [x, z, n])
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[0.018, 0.018, panjang, 6]} />
      <meshBasicMaterial color={warna} transparent opacity={0.45} toneMapped={false} />
    </mesh>
  )
}

export function Menara({ lebar, dalam }: { lebar: number; dalam: number }) {
  const dikunjungi = useGame((s) => s.dikunjungi)
  const semua = TITIK_MENARA.every((t) => dikunjungi.includes(t.id))
  return (
    <group>
      {/* pelataran */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.03} receiveShadow>
        <planeGeometry args={[lebar, dalam]} />
        <meshStandardMaterial color="#cfd4dc" roughness={0.85} />
      </mesh>
      <group position={[PUSAT_MENARA.x, 0, PUSAT_MENARA.z]}>
        <mesh rotation-x={-Math.PI / 2} position-y={0.04} receiveShadow>
          <circleGeometry args={[9.6, 64]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.2} />
        </mesh>
        {[4.4, 7.4, 9.4].map((r) => (
          <mesh key={r} rotation-x={-Math.PI / 2} position-y={0.05}>
            <ringGeometry args={[r - 0.05, r + 0.05, 96]} />
            <meshStandardMaterial color={UNGU} emissive={UNGU} emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
        ))}
        <Lobi />
        {LANTAI_SKILL.map((k) => (
          <Lantai key={k.lantai} n={k.lantai} warna={k.warna} nama={k.kelompok} isi={k.isi} sudah={dikunjungi.includes(`skill:${k.lantai}`)} />
        ))}
        <Mahkota menyala={semua} />
      </group>
      {TITIK_MENARA.map((t) => {
        const k = LANTAI_SKILL[t.lantai - 1]
        const sudah = dikunjungi.includes(t.id)
        return (
          <group key={t.id}>
            <TitikCahaya x={t.x} z={t.z} judul={`Lantai ${t.lantai}`} sub={k.kelompok} warna={k.warna} sudah={sudah} />
            {sudah && <Sambungan x={t.x} z={t.z} n={t.lantai} warna={k.warna} />}
          </group>
        )
      })}
      <PapanNama nama="Menara Skill" status={semua ? 'Semua lantai menyala!' : 'Buka · 6 lantai keahlian'} warna={UNGU} aktif z={dalam / 2 + 1.2} x={-lebar / 2 + 3} />
    </group>
  )
}
