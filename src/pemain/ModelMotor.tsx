import { useMemo } from 'react'
import { RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Motor matic low-poly halus. Model disusun dalam "bidang profil": x = depan, y = atas, z = samping,
 * lalu seluruhnya diputar -90° sehingga depan motor = +Z lokal.
 */

export interface RefMotor {
  setir: THREE.Group | null
  rodaDepan: THREE.Group | null
  rodaBelakang: THREE.Group | null
  standar: THREE.Group | null
  lampu: THREE.MeshStandardMaterial | null
}

const R_BAN = 0.25
const TABUNG = 0.085
export const JARI_RODA = R_BAN + TABUNG
const X_DEPAN = 0.66
const X_BELAKANG = -0.62
const SETANG: [number, number] = [0.42, 1.18]

function ekstrusi(titik: (s: THREE.Shape) => void, lebar: number, bevel = 0.04) {
  const s = new THREE.Shape()
  titik(s)
  const g = new THREE.ExtrudeGeometry(s, { depth: lebar, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 18 })
  g.translate(0, 0, -lebar / 2)
  g.computeVertexNormals()
  return g
}

function useGeometriMotor() {
  return useMemo(() => {
    const belakang = ekstrusi((s) => {
      s.moveTo(-1.0, 0.68)
      s.quadraticCurveTo(-1.0, 0.86, -0.82, 0.9)
      s.lineTo(-0.14, 0.86)
      s.quadraticCurveTo(0.02, 0.84, 0.04, 0.64)
      s.lineTo(0.04, 0.47)
      s.lineTo(-0.5, 0.42)
      s.quadraticCurveTo(-0.88, 0.44, -1.0, 0.68)
    }, 0.36)
    const tameng = ekstrusi((s) => {
      s.moveTo(0.34, 0.4)
      s.lineTo(0.47, 0.4)
      s.quadraticCurveTo(0.6, 0.48, 0.6, 0.72)
      s.lineTo(0.52, 1.04)
      s.quadraticCurveTo(0.48, 1.1, 0.4, 1.06)
      s.lineTo(0.33, 0.96)
      s.quadraticCurveTo(0.28, 0.7, 0.34, 0.4)
    }, 0.44, 0.035)
    const dek = ekstrusi((s) => {
      s.moveTo(0.0, 0.36)
      s.lineTo(0.42, 0.36)
      s.lineTo(0.42, 0.44)
      s.lineTo(0.0, 0.46)
      s.lineTo(0.0, 0.36)
    }, 0.38, 0.02)
    const spakbor = new THREE.TorusGeometry(0.38, 0.05, 8, 24, Math.PI * 0.62).rotateZ(Math.PI * 0.12)
    const ban = new THREE.TorusGeometry(R_BAN, TABUNG, 14, 36)
    const velg = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 28).rotateX(Math.PI / 2)
    const jari = Array.from({ length: 5 }, (_, i) => new THREE.BoxGeometry(0.035, 0.36, 0.06).rotateZ((i / 5) * Math.PI * 2))
    const garpu = (z: number) => {
      const a = new THREE.Vector3(X_DEPAN - 0.6, 0.335, z)
      const b = new THREE.Vector3(SETANG[0] - 0.6 + 0.04, 1.0, z)
      const p = b.clone().sub(a)
      const g = new THREE.CylinderGeometry(0.03, 0.035, p.length(), 10)
      g.rotateZ(-Math.atan2(p.x, p.y))
      g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, z)
      return g
    }
    return { belakang, tameng, dek, spakbor, ban, velg, jari, garpuKiri: garpu(0.1), garpuKanan: garpu(-0.1) }
  }, [])
}

function useBahanMotor() {
  return useMemo(
    () => ({
      cat: new THREE.MeshPhysicalMaterial({ color: '#1d4ed8', metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 }),
      aksen: new THREE.MeshPhysicalMaterial({ color: '#f8fafc', metalness: 0.2, roughness: 0.3, clearcoat: 1 }),
      hitam: new THREE.MeshStandardMaterial({ color: '#16181d', roughness: 0.55 }),
      karet: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.92 }),
      krom: new THREE.MeshStandardMaterial({ color: '#e5e7eb', metalness: 1, roughness: 0.12 }),
      velg: new THREE.MeshStandardMaterial({ color: '#9aa3ad', metalness: 0.9, roughness: 0.3 }),
      jok: new THREE.MeshStandardMaterial({ color: '#2a1f1a', roughness: 0.55 }),
      mesin: new THREE.MeshStandardMaterial({ color: '#4b5563', metalness: 0.6, roughness: 0.45 }),
      lampuBelakang: new THREE.MeshStandardMaterial({ color: '#ff3030', emissive: '#ff1010', emissiveIntensity: 2, toneMapped: false }),
      sein: new THREE.MeshStandardMaterial({ color: '#ffb020', emissive: '#ff9800', emissiveIntensity: 1, toneMapped: false }),
      kaca: new THREE.MeshStandardMaterial({ color: '#cfe3ff', metalness: 1, roughness: 0.02 }),
    }),
    [],
  )
}

type Geo = ReturnType<typeof useGeometriMotor>
type Bahan = ReturnType<typeof useBahanMotor>

function Roda({ g, b, cakram }: { g: Geo; b: Bahan; cakram?: boolean }) {
  return (
    <group>
      <mesh geometry={g.ban} material={b.karet} castShadow />
      <mesh geometry={g.velg} material={b.hitam} />
      {g.jari.map((j, i) => (
        <mesh key={i} geometry={j} material={b.velg} castShadow />
      ))}
      <mesh rotation-x={Math.PI / 2} material={b.krom}>
        <cylinderGeometry args={[0.045, 0.045, 0.2, 12]} />
      </mesh>
      {cakram && (
        <mesh rotation-x={Math.PI / 2} position-z={0.07} material={b.krom}>
          <cylinderGeometry args={[0.13, 0.13, 0.012, 24]} />
        </mesh>
      )}
    </group>
  )
}

export function buatRefMotor(): RefMotor {
  return { setir: null, rodaDepan: null, rodaBelakang: null, standar: null, lampu: null }
}

export function ModelMotor({ bagian }: { bagian: RefMotor }) {
  const g = useGeometriMotor()
  const b = useBahanMotor()
  const r = { current: bagian }

  return (
    <group rotation-y={-Math.PI / 2}>
      {/* bodi */}
      <mesh geometry={g.belakang} material={b.cat} castShadow receiveShadow />
      <mesh geometry={g.tameng} material={b.cat} castShadow receiveShadow />
      <mesh geometry={g.dek} material={b.hitam} castShadow receiveShadow />
      {/* garis aksen samping */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-0.55, 0.72, s * 0.215]} rotation-z={-0.06} material={b.aksen}>
          <boxGeometry args={[0.6, 0.035, 0.01]} />
        </mesh>
      ))}
      {/* jok dua tingkat */}
      <RoundedBox args={[0.5, 0.11, 0.34]} radius={0.05} smoothness={4} position={[-0.32, 0.94, 0]} material={b.jok} castShadow />
      <RoundedBox args={[0.42, 0.13, 0.32]} radius={0.05} smoothness={4} position={[-0.72, 0.97, 0]} material={b.jok} castShadow />
      {/* behel belakang + lampu */}
      <mesh position={[-0.86, 0.98, 0]} rotation-x={Math.PI / 2} material={b.krom}>
        <torusGeometry args={[0.17, 0.018, 8, 20, Math.PI]} />
      </mesh>
      <RoundedBox args={[0.06, 0.08, 0.28]} radius={0.025} position={[-1.03, 0.76, 0]} material={b.lampuBelakang} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-1.0, 0.72, s * 0.17]} material={b.sein}>
          <sphereGeometry args={[0.03, 10, 10]} />
        </mesh>
      ))}
      {/* plat nomor */}
      <group position={[-1.04, 0.58, 0]} rotation-y={-Math.PI / 2}>
        <mesh material={b.hitam}>
          <boxGeometry args={[0.32, 0.12, 0.01]} />
        </mesh>
        <Text position={[0, 0, 0.007]} fontSize={0.06} color="#ffffff" anchorX="center" anchorY="middle">
          N 2026 ZR
        </Text>
      </group>
      {/* mesin + knalpot */}
      <mesh position={[-0.42, 0.36, -0.1]} material={b.mesin} castShadow>
        <boxGeometry args={[0.55, 0.2, 0.16]} />
      </mesh>
      <mesh position={[-0.6, 0.36, 0.2]} rotation-z={Math.PI / 2 + 0.12} material={b.krom} castShadow>
        <cylinderGeometry args={[0.055, 0.045, 0.58, 16]} />
      </mesh>
      <mesh position={[-0.6, 0.39, 0.255]} rotation-z={Math.PI / 2 + 0.12} material={b.hitam}>
        <cylinderGeometry args={[0.04, 0.04, 0.4, 10, 1, true, 0, Math.PI]} />
      </mesh>
      {/* roda belakang */}
      <group position={[X_BELAKANG, JARI_RODA, 0]} ref={(o) => void (r.current.rodaBelakang = o)}>
        <Roda g={g} b={b} />
      </group>
      <mesh position={[X_BELAKANG, JARI_RODA + 0.18, 0]} rotation-z={Math.PI * 0.2} material={b.cat} castShadow>
        <torusGeometry args={[0.37, 0.05, 8, 20, Math.PI * 0.5]} />
      </mesh>
      {/* standar samping (kiri motor = -z profil) */}
      <group ref={(o) => void (r.current.standar = o)} position={[-0.15, 0.38, -0.2]}>
        <mesh position={[0, -0.18, -0.06]} rotation-x={0.35} material={b.mesin}>
          <cylinderGeometry args={[0.018, 0.018, 0.42, 6]} />
        </mesh>
      </group>

      {/* bagian kemudi: berputar pada sumbu tegak di sekitar tameng */}
      <group position={[0.6, 0, 0]}>
        <group ref={(o) => void (r.current.setir = o)}>
          <mesh geometry={g.garpuKiri} material={b.krom} castShadow />
          <mesh geometry={g.garpuKanan} material={b.krom} castShadow />
          <group position={[X_DEPAN - 0.6, JARI_RODA, 0]} ref={(o) => void (r.current.rodaDepan = o)}>
            <Roda g={g} b={b} cakram />
          </group>
          <mesh geometry={g.spakbor} position={[X_DEPAN - 0.6, JARI_RODA, 0]} material={b.cat} castShadow />
          {/* batang setang + grip */}
          <group position={[SETANG[0] - 0.6, SETANG[1], 0]}>
            <mesh rotation-x={Math.PI / 2} material={b.krom} castShadow>
              <cylinderGeometry args={[0.018, 0.018, 0.66, 10]} />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position-z={s * 0.3} rotation-x={Math.PI / 2} material={b.karet}>
                  <cylinderGeometry args={[0.028, 0.028, 0.13, 12]} />
                </mesh>
                <mesh position={[0.02, 0.04, s * 0.22]} rotation-z={-0.3} material={b.hitam}>
                  <boxGeometry args={[0.1, 0.015, 0.03]} />
                </mesh>
                {/* spion */}
                <mesh position={[-0.02, 0.12, s * 0.2]} rotation-x={s * 0.4} material={b.hitam}>
                  <cylinderGeometry args={[0.01, 0.01, 0.24, 6]} />
                </mesh>
                <group position={[-0.03, 0.25, s * 0.25]} rotation-y={Math.PI / 2}>
                  <mesh scale={[1, 0.65, 0.3]} material={b.hitam}>
                    <sphereGeometry args={[0.065, 14, 10]} />
                  </mesh>
                  <mesh position-z={-0.015} scale={[0.92, 0.58, 0.1]} material={b.kaca}>
                    <sphereGeometry args={[0.065, 14, 10]} />
                  </mesh>
                </group>
              </group>
            ))}
            {/* rumah lampu + speedometer */}
            <RoundedBox args={[0.2, 0.13, 0.32]} radius={0.05} smoothness={4} position={[0.02, 0.02, 0]} material={b.cat} castShadow />
            <mesh position={[0.122, 0.0, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.055, 0.06, 0.02, 20]} />
              <meshStandardMaterial ref={(m) => void (r.current.lampu = m)} color="#ffffff" emissive="#fff4d6" emissiveIntensity={3} toneMapped={false} />
            </mesh>
            <mesh position={[-0.05, 0.09, 0]} rotation-z={0.6} material={b.hitam}>
              <boxGeometry args={[0.02, 0.07, 0.16]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}
