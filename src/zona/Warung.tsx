import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'
import { PapanNama } from './Papan'
import { kontak, nomorLokal } from '../konten/kontak'

const KAYU = '#8b5a33'
const KAYU_TUA = '#6b4226'

function MejaPayung({ x, z, warna }: { x: number; z: number; warna: string }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.75} castShadow receiveShadow>
        <cylinderGeometry args={[0.6, 0.6, 0.06, 20]} />
        <meshStandardMaterial color="#f5efe3" roughness={0.6} />
      </mesh>
      <mesh position-y={0.37}>
        <cylinderGeometry args={[0.05, 0.08, 0.74, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      {[0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2
        return (
          <mesh key={k} position={[Math.sin(a) * 0.95, 0.42, Math.cos(a) * 0.95]} castShadow>
            <cylinderGeometry args={[0.2, 0.18, 0.08, 14]} />
            <meshStandardMaterial color={KAYU} roughness={0.7} />
          </mesh>
        )
      })}
      <mesh position-y={1.6}>
        <cylinderGeometry args={[0.03, 0.03, 1.8, 6]} />
        <meshStandardMaterial color="#e5e7eb" />
      </mesh>
      <mesh position-y={2.45} castShadow>
        <coneGeometry args={[1.5, 0.55, 8, 1, true]} />
        <meshStandardMaterial color={warna} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function Perahu({ x, z, rot, warna }: { x: number; z: number; rot: number; warna: string }) {
  const ref = useRef<THREE.Group>(null)
  const lambung = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.9, 0.5)
    s.quadraticCurveTo(-0.85, -0.35, 0, -0.45)
    s.quadraticCurveTo(0.85, -0.35, 0.9, 0.5)
    s.lineTo(-0.9, 0.5)
    const g = new THREE.ExtrudeGeometry(s, { depth: 4.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 3 })
    g.translate(0, 0, -2.1)
    // runcingkan haluan
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const zz = p.getZ(i)
      if (zz > 0.8) p.setX(i, p.getX(i) * Math.max(0.05, 1 - (zz - 0.8) / 1.5))
    }
    g.computeVertexNormals()
    return g
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + x
    if (!ref.current) return
    ref.current.position.y = -1.25 + Math.sin(t * 1.3) * 0.08
    ref.current.rotation.z = Math.sin(t * 1.1) * 0.05
    ref.current.rotation.x = Math.sin(t * 0.9) * 0.03
  })
  return (
    <group ref={ref} position={[x, -1.25, z]} rotation-y={rot}>
      <mesh geometry={lambung} castShadow>
        <meshStandardMaterial color={warna} roughness={0.5} />
      </mesh>
      <mesh position-y={0.42}>
        <boxGeometry args={[1.5, 0.06, 3.4]} />
        <meshStandardMaterial color={KAYU} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.75, -0.6]} castShadow>
        <boxGeometry args={[1.2, 0.6, 1]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
    </group>
  )
}

/** Warung kopi di tepi laut + dermaga kayu yang menjorok ke laut (ke arah -Z lokal). */
export function Warung({ lebar, dalam }: { lebar: number; dalam: number }) {
  const atap = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-3.3, 0)
    s.lineTo(0, 1.7)
    s.lineTo(3.3, 0)
    s.lineTo(-3.3, 0)
    const g = new THREE.ExtrudeGeometry(s, { depth: 6.4, bevelEnabled: false })
    g.translate(0, 0, -3.2)
    g.rotateY(Math.PI / 2)
    return g
  }, [])
  const lampu = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const t = i / 13
        return [-5 + t * 10, 2.9 - Math.sin(t * Math.PI) * 0.5, 2.3] as const
      }),
    [],
  )
  const papanDermaga = 26
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.04} receiveShadow>
        <planeGeometry args={[lebar, dalam]} />
        <meshStandardMaterial color="#cdb58e" roughness={0.9} />
      </mesh>
      {/* bangunan warung */}
      <group position={[0, 0, -2.5]}>
        <mesh position-y={0.12} receiveShadow>
          <boxGeometry args={[7.8, 0.24, 5]} />
          <meshStandardMaterial color={KAYU_TUA} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.55, -2.2]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 2.9, 0.15]} />
          <meshStandardMaterial color={KAYU} roughness={0.8} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 3.65, 1.55, -0.3]} castShadow receiveShadow>
            <boxGeometry args={[0.15, 2.9, 3.9]} />
            <meshStandardMaterial color={KAYU} roughness={0.8} />
          </mesh>
        ))}
        {/* meja bar depan */}
        <mesh position={[0, 0.6, 1.3]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 1, 0.5]} />
          <meshStandardMaterial color={KAYU_TUA} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.13, 1.35]} castShadow>
          <boxGeometry args={[6.9, 0.08, 0.75]} />
          <meshStandardMaterial color="#d6a96b" roughness={0.4} />
        </mesh>
        {[-2.4, -0.8, 0.8, 2.4].map((x) => (
          <mesh key={x} position={[x, 0.45, 2.1]} castShadow>
            <cylinderGeometry args={[0.2, 0.15, 0.9, 12]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        ))}
        {/* rak & toples */}
        {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x, i) => (
          <mesh key={x} position={[x, 1.5 + (i % 2) * 0.05, -1.95]}>
            <cylinderGeometry args={[0.16, 0.16, 0.42, 12]} />
            <meshStandardMaterial color={['#fbbf24', '#f87171', '#a3e635'][i % 3]} transparent opacity={0.85} roughness={0.1} />
          </mesh>
        ))}
        <mesh position={[0, 1.25, -1.95]}>
          <boxGeometry args={[6.6, 0.06, 0.4]} />
          <meshStandardMaterial color={KAYU_TUA} />
        </mesh>
        {/* atap seng */}
        <mesh geometry={atap} position={[0, 3, -0.3]} castShadow receiveShadow>
          <meshStandardMaterial color="#b45309" roughness={0.55} metalness={0.3} />
        </mesh>
        {[-3.2, 3.2].map((x) =>
          [-2.1, 1.6].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 1.5, z]} castShadow>
              <boxGeometry args={[0.16, 3, 0.16]} />
              <meshStandardMaterial color={KAYU_TUA} />
            </mesh>
          )),
        )}
        {/* papan warung */}
        <group position={[0, 2.7, 3.12]}>
          <RoundedBox args={[3.6, 0.78, 0.14]} radius={0.08} smoothness={3} castShadow>
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </RoundedBox>
          <mesh position={[0, -0.33, 0.075]}>
            <boxGeometry args={[3.3, 0.04, 0.01]} />
            <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={1.5} toneMapped={false} />
          </mesh>
          <Text position={[0, 0.02, 0.08]} fontSize={0.4} color="#fbbf24" anchorX="center" anchorY="middle" letterSpacing={0.02}>
            Warung Kopi
          </Text>
        </group>
      </group>
      {/* lampu gantung */}
      {lampu.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshStandardMaterial color="#fff2c4" emissive="#ffcf70" emissiveIntensity={4} toneMapped={false} />
        </mesh>
      ))}
      {[-5, 5].map((x) => (
        <mesh key={x} position={[x, 1.5, 2.3]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 3, 6]} />
          <meshStandardMaterial color={KAYU_TUA} />
        </mesh>
      ))}
      <MejaPayung x={-6.5} z={3.6} warna="#dc2626" />
      <MejaPayung x={6.5} z={3.6} warna="#2563eb" />
      <MejaPayung x={-6.8} z={-1} warna="#16a34a" />
      <MejaPayung x={6.8} z={-1} warna="#f59e0b" />

      {/* dermaga kayu: dari tepi tanggul menjorok ke laut */}
      <group position={[0, 0, -dalam / 2 - 6]}>
        <mesh position={[0, -0.08, -papanDermaga / 2 + 6]} castShadow receiveShadow>
          <boxGeometry args={[4, 0.2, papanDermaga]} />
          <meshStandardMaterial color="#9c6b43" roughness={0.85} />
        </mesh>
        {Array.from({ length: 22 }, (_, i) => (
          <mesh key={i} position={[0, 0.03, 6 - i * 1.2]}>
            <boxGeometry args={[4.02, 0.02, 0.04]} />
            <meshStandardMaterial color="#5c3b22" />
          </mesh>
        ))}
        {Array.from({ length: 8 }, (_, i) =>
          [-1.9, 1.9].map((x) => (
            <group key={`${i}${x}`} position={[x, 0, 4 - i * 3.6]}>
              <mesh position-y={-1.2} castShadow>
                <cylinderGeometry args={[0.15, 0.15, 2.8, 8]} />
                <meshStandardMaterial color={KAYU_TUA} roughness={0.9} />
              </mesh>
              <mesh position-y={0.55}>
                <cylinderGeometry args={[0.06, 0.06, 1.1, 6]} />
                <meshStandardMaterial color={KAYU_TUA} />
              </mesh>
            </group>
          )),
        )}
        {[-1.9, 1.9].map((x) => (
          <mesh key={x} position={[x, 1.05, -papanDermaga / 2 + 6]}>
            <boxGeometry args={[0.08, 0.08, papanDermaga]} />
            <meshStandardMaterial color={KAYU} />
          </mesh>
        ))}
        {/* lampu ujung dermaga */}
        <mesh position={[1.6, 1.8, -19]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 3.6, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[1.6, 3.7, -19]}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial color="#fff6dd" emissive="#ffd890" emissiveIntensity={3} toneMapped={false} />
        </mesh>
        <Perahu x={-4.4} z={-8} rot={0.08} warna="#dc2626" />
        <Perahu x={4.4} z={-14} rot={-0.12} warna="#0ea5e9" />
      </group>
      {/* papan kontak */}
      <PapanKontak x={lebar / 2 - 1.8} z={dalam / 2 - 0.4} />
      <PapanNama nama="Dermaga & Warung Kopi" status="Buka · ngopi & kontak" warna="#F59E0B" aktif z={dalam / 2 + 1.2} x={-lebar / 2 + 3} />
    </group>
  )
}

const BARIS_KONTAK = () => [
  { ikon: 'WA', warna: '#22c55e', label: 'WhatsApp', isi: nomorLokal() },
  { ikon: 'in', warna: '#0a66c2', label: 'LinkedIn', isi: 'Mochammad Syaifuddin Zuhri' },
  { ikon: 'IG', warna: '#e1306c', label: 'Instagram', isi: `@${kontak.instagram.replace(/\/$/, '').split('/').pop()}` },
]

/** Papan kontak bergaya kartu: pita judul, ikon bulat, dan teks rata kiri. */
function PapanKontak({ x, z }: { x: number; z: number }) {
  const baris = BARIS_KONTAK()
  const L = 3.8
  const T = 2.3
  const kiri = -L / 2 + 0.3
  return (
    <group position={[x, 0, z]} rotation-y={-0.35}>
      {[-1.6, 1.6].map((px) => (
        <mesh key={px} position={[px, 0.9, -0.08]} castShadow>
          <boxGeometry args={[0.12, 1.8, 0.12]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <group position-y={2.05}>
        <RoundedBox args={[L, T, 0.12]} radius={0.12} smoothness={4} castShadow>
          <meshStandardMaterial color="#fffaf0" roughness={0.5} />
        </RoundedBox>
        {/* pita judul */}
        <RoundedBox args={[L, 0.56, 0.13]} radius={0.12} smoothness={4} position={[0, T / 2 - 0.28, 0.01]}>
          <meshStandardMaterial color="#f59e0b" roughness={0.45} />
        </RoundedBox>
        <Text position={[kiri, T / 2 - 0.28, 0.08]} fontSize={0.27} color="#1f2937" anchorX="left" anchorY="middle">
          Ngobrol yuk!
        </Text>
        {baris.map((b, i) => {
          const y = T / 2 - 0.85 - i * 0.44
          return (
            <group key={b.label} position={[0, y, 0.07]}>
              <mesh position={[kiri + 0.16, 0, 0]} rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[0.17, 0.17, 0.03, 32]} />
                <meshStandardMaterial color={b.warna} roughness={0.4} />
              </mesh>
              <Text position={[kiri + 0.16, 0, 0.02]} fontSize={0.13} color="#ffffff" anchorX="center" anchorY="middle">
                {b.ikon}
              </Text>
              <Text position={[kiri + 0.45, 0.09, 0.005]} fontSize={0.1} color="#64748b" anchorX="left" anchorY="middle">
                {b.label}
              </Text>
              <Text position={[kiri + 0.45, -0.07, 0.005]} fontSize={0.16} color="#0f172a" anchorX="left" anchorY="middle">
                {b.isi}
              </Text>
            </group>
          )
        })}
        <mesh position={[0, -T / 2 + 0.3, 0.065]}>
          <boxGeometry args={[L - 0.5, 0.01, 0.005]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
        <Text position={[0, -T / 2 + 0.17, 0.07]} fontSize={0.11} color="#94a3b8" anchorX="center" anchorY="middle">
          syaifuddinzuhri.my.id
        </Text>
      </group>
    </group>
  )
}
