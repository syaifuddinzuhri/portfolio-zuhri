import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

/** Sendi-sendi tokoh yang digerakkan oleh animasi prosedural. */
export interface Sendi {
  akar: THREE.Group | null
  punggung: THREE.Group | null
  kepala: THREE.Group | null
  bahuL: THREE.Group | null
  sikuL: THREE.Group | null
  bahuR: THREE.Group | null
  sikuR: THREE.Group | null
  pahaL: THREE.Group | null
  lututL: THREE.Group | null
  pahaR: THREE.Group | null
  lututR: THREE.Group | null
  helm: THREE.Group | null
}

export function buatSendi(): Sendi {
  return { akar: null, punggung: null, kepala: null, bahuL: null, sikuL: null, bahuR: null, sikuR: null, pahaL: null, lututL: null, pahaR: null, lututR: null, helm: null }
}

/** Pose = sudut tiap sendi (radian). x = ayun depan/belakang (negatif = ke depan). */
export interface Pose {
  tinggi: number // tinggi panggul dari kaki
  punggung: number
  kepala: number
  bahuL: number
  bahuLz: number
  sikuL: number
  bahuR: number
  bahuRz: number
  sikuR: number
  pahaL: number
  pahaLz: number
  lututL: number
  pahaR: number
  pahaRz: number
  lututR: number
}

export const POSE_BERDIRI: Pose = { tinggi: 0.95, punggung: 0, kepala: 0, bahuL: 0, bahuLz: 0.08, sikuL: -0.15, bahuR: 0, bahuRz: -0.08, sikuR: -0.15, pahaL: 0, pahaLz: 0, lututL: 0.02, pahaR: 0, pahaRz: 0, lututR: 0.02 }

export const POSE_DUDUK: Pose = { tinggi: 0, punggung: 0.42, kepala: -0.3, bahuL: -1.08, bahuLz: 0.12, sikuL: -0.45, bahuR: -1.08, bahuRz: -0.12, sikuR: -0.45, pahaL: -1.42, pahaLz: 0.2, lututL: 1.28, pahaR: -1.42, pahaRz: -0.2, lututR: 1.28 }

export const TINGGI_PANGGUL = 0.95

const KULIT = '#c98d66'

/** Gaya pakaian tokoh (pemain atau NPC). */
export interface Gaya {
  kulit?: string
  jaket?: string
  kaos?: string
  celana?: string
  tutup?: 'rambut' | 'hijab' | 'peci' | 'topi'
  warnaTutup?: string
}

export function ModelOrang({ sendi, gaya = {} }: { sendi: Sendi; gaya?: Gaya }) {
  const tutup = gaya.tutup ?? 'rambut'
  const bahan = useMemo(
    () => ({
      kulit: new THREE.MeshStandardMaterial({ color: gaya.kulit ?? KULIT, roughness: 0.6 }),
      jaket: new THREE.MeshStandardMaterial({ color: gaya.jaket ?? '#1e293b', roughness: 0.75 }),
      kaos: new THREE.MeshStandardMaterial({ color: gaya.kaos ?? '#facc15', roughness: 0.8 }),
      celana: new THREE.MeshStandardMaterial({ color: gaya.celana ?? '#c8b48a', roughness: 0.85 }),
      tutup: new THREE.MeshStandardMaterial({ color: gaya.warnaTutup ?? '#1a1410', roughness: 0.8 }),
      sepatu: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }),
      sol: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 }),
      rambut: new THREE.MeshStandardMaterial({ color: '#1a1410', roughness: 0.9 }),
      mata: new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.2 }),
      helm: new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.25, clearcoat: 1 }),
      garisHelm: new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.4 }),
      visor: new THREE.MeshStandardMaterial({ color: '#0b1220', metalness: 0.9, roughness: 0.05 }),
    }),
    [gaya.kulit, gaya.jaket, gaya.kaos, gaya.celana, gaya.warnaTutup],
  )
  const set = <K extends keyof Sendi>(k: K) => (o: THREE.Group | null) => void (sendi[k] = o as Sendi[K])

  const lengan = (s: 1 | -1) => (
    <group position={[s * 0.235, 0.5, 0]} ref={set(s > 0 ? 'bahuL' : 'bahuR')}>
      <mesh position-y={-0.02} material={bahan.jaket} castShadow>
        <sphereGeometry args={[0.075, 14, 12]} />
      </mesh>
      <mesh position-y={-0.14} material={bahan.jaket} castShadow>
        <capsuleGeometry args={[0.058, 0.2, 6, 12]} />
      </mesh>
      <group position-y={-0.29} ref={set(s > 0 ? 'sikuL' : 'sikuR')}>
        <mesh position-y={-0.12} material={bahan.jaket} castShadow>
          <capsuleGeometry args={[0.052, 0.18, 6, 12]} />
        </mesh>
        <mesh position-y={-0.27} scale={[0.85, 1.1, 0.7]} material={bahan.kulit} castShadow>
          <sphereGeometry args={[0.055, 12, 10]} />
        </mesh>
      </group>
    </group>
  )

  const kaki = (s: 1 | -1) => (
    <group position={[s * 0.1, -0.02, 0]} ref={set(s > 0 ? 'pahaL' : 'pahaR')}>
      <mesh position-y={-0.21} material={bahan.celana} castShadow>
        <capsuleGeometry args={[0.078, 0.3, 6, 12]} />
      </mesh>
      <group position-y={-0.43} ref={set(s > 0 ? 'lututL' : 'lututR')}>
        <mesh position-y={-0.2} material={bahan.celana} castShadow>
          <capsuleGeometry args={[0.066, 0.28, 6, 12]} />
        </mesh>
        <group position-y={-0.43}>
          <RoundedBox args={[0.12, 0.09, 0.27]} radius={0.04} smoothness={3} position={[0, -0.0, 0.05]} material={bahan.sepatu} castShadow />
          <mesh position={[0, -0.045, 0.05]} material={bahan.sol}>
            <boxGeometry args={[0.122, 0.02, 0.272]} />
          </mesh>
        </group>
      </group>
    </group>
  )

  return (
    <group ref={set('akar')}>
      {/* panggul */}
      <RoundedBox args={[0.32, 0.17, 0.2]} radius={0.07} smoothness={4} material={bahan.celana} castShadow />
      {kaki(1)}
      {kaki(-1)}
      <group position-y={0.06} ref={set('punggung')}>
        {/* badan: kaos kuning + jaket terbuka */}
        <RoundedBox args={[0.38, 0.5, 0.22]} radius={0.09} smoothness={4} position-y={0.27} material={bahan.jaket} castShadow />
        <RoundedBox args={[0.14, 0.44, 0.03]} radius={0.012} position={[0, 0.27, 0.105]} material={bahan.kaos} />
        <mesh position-y={0.56} material={bahan.kulit}>
          <cylinderGeometry args={[0.05, 0.055, 0.1, 12]} />
        </mesh>
        {lengan(1)}
        {lengan(-1)}
        <group position-y={0.6} ref={set('kepala')}>
          <mesh position-y={0.13} scale={[0.92, 1.05, 1]} material={bahan.kulit} castShadow>
            <sphereGeometry args={[0.12, 24, 20]} />
          </mesh>
          {/* rambut / tutup kepala */}
          {tutup !== 'hijab' && (
            <mesh position={[0, 0.16, -0.012]} scale={[0.97, 1, 1.02]} material={bahan.rambut} castShadow>
              <sphereGeometry args={[0.122, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            </mesh>
          )}
          {tutup === 'hijab' && (
            <group>
              <mesh position={[0, 0.135, -0.005]} scale={[1.02, 1.1, 1.06]} material={bahan.tutup} castShadow>
                <sphereGeometry args={[0.135, 28, 20, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.86]} />
              </mesh>
              <mesh position={[0, 0.2, 0.02]} scale={[1, 0.85, 1.02]} material={bahan.tutup} castShadow>
                <sphereGeometry args={[0.132, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
              </mesh>
              <mesh position-y={-0.06} material={bahan.tutup} castShadow>
                <cylinderGeometry args={[0.11, 0.25, 0.2, 24]} />
              </mesh>
            </group>
          )}
          {tutup === 'peci' && (
            <mesh position-y={0.235} material={bahan.tutup} castShadow>
              <cylinderGeometry args={[0.118, 0.124, 0.085, 24]} />
            </mesh>
          )}
          {tutup === 'topi' && (
            <group position-y={0.23}>
              <mesh material={bahan.tutup} castShadow>
                <cylinderGeometry args={[0.13, 0.126, 0.08, 24]} />
              </mesh>
              <mesh position={[0, -0.03, 0.12]} rotation-x={0.25} material={bahan.tutup}>
                <boxGeometry args={[0.2, 0.012, 0.1]} />
              </mesh>
              <mesh position={[0, 0.0, 0.128]}>
                <sphereGeometry args={[0.022, 8, 8]} />
                <meshStandardMaterial color="#facc15" metalness={1} roughness={0.3} />
              </mesh>
            </group>
          )}
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.04, 0.14, 0.108]} material={bahan.mata}>
                <sphereGeometry args={[0.014, 8, 8]} />
              </mesh>
              <mesh position={[s * 0.112, 0.12, 0]} scale={[0.4, 1, 0.7]} material={bahan.kulit}>
                <sphereGeometry args={[0.03, 8, 8]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.1, 0.118]} material={bahan.kulit}>
            <sphereGeometry args={[0.018, 8, 8]} />
          </mesh>
          {/* helm (tampil saat naik motor) */}
          <group ref={set('helm')} position-y={0.14} visible={false}>
            <mesh material={bahan.helm} castShadow scale={[1, 1.02, 1.08]}>
              <sphereGeometry args={[0.158, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            </mesh>
            <mesh rotation-x={Math.PI / 2} position-y={0.0} material={bahan.garisHelm} scale={[1, 1.08, 1]}>
              <torusGeometry args={[0.148, 0.012, 6, 40]} />
            </mesh>
            <mesh position={[0, 0.03, 0.06]} rotation-x={-0.15} material={bahan.visor} scale={[1, 0.7, 1]}>
              <sphereGeometry args={[0.162, 24, 12, -Math.PI * 0.3, Math.PI * 0.6, Math.PI * 0.35, Math.PI * 0.3]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

const lerp = THREE.MathUtils.lerp

/** Terapkan pose ke sendi dengan pelembutan (k = 0..1). */
export function terapkanPose(s: Sendi, p: Pose, k: number) {
  const r = (o: THREE.Group | null, x: number, z = 0) => {
    if (!o) return
    o.rotation.x = lerp(o.rotation.x, x, k)
    o.rotation.z = lerp(o.rotation.z, z, k)
  }
  r(s.punggung, p.punggung)
  r(s.kepala, p.kepala)
  r(s.bahuL, p.bahuL, p.bahuLz)
  r(s.sikuL, p.sikuL)
  r(s.bahuR, p.bahuR, p.bahuRz)
  r(s.sikuR, p.sikuR)
  r(s.pahaL, p.pahaL, p.pahaLz)
  r(s.lututL, p.lututL)
  r(s.pahaR, p.pahaR, p.pahaRz)
  r(s.lututR, p.lututR)
}

/** Pose jalan/lari: fase siklus langkah, kuat = 0..1 (0 = diam, 1 = lari). */
export function poseJalan(fase: number, kuat: number, lari: number, napas: number): Pose {
  const a = Math.sin(fase)
  const b = Math.cos(fase)
  const ayun = 0.5 + lari * 0.35
  return {
    tinggi: TINGGI_PANGGUL - Math.abs(Math.sin(fase)) * 0.04 * kuat - lari * 0.04 + Math.sin(napas) * 0.004,
    punggung: 0.04 * kuat + lari * 0.18 + Math.sin(napas) * 0.012,
    kepala: -lari * 0.1,
    bahuL: a * ayun * kuat,
    bahuLz: 0.08,
    sikuL: -0.2 - (0.3 + lari * 0.9) * kuat,
    bahuR: -a * ayun * kuat,
    bahuRz: -0.08,
    sikuR: -0.2 - (0.3 + lari * 0.9) * kuat,
    pahaL: -a * (0.55 + lari * 0.3) * kuat,
    pahaLz: 0,
    lututL: (Math.max(0, b) * (0.7 + lari * 0.7) + 0.05) * kuat + 0.02,
    pahaR: a * (0.55 + lari * 0.3) * kuat,
    pahaRz: 0,
    lututR: (Math.max(0, -b) * (0.7 + lari * 0.7) + 0.05) * kuat + 0.02,
  }
}
