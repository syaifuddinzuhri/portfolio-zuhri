import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, Text } from '@react-three/drei'
import * as THREE from 'three'

/** Lingkaran cahaya titik interaksi dengan kristal melayang dan label. */
export function TitikCahaya({ x, z, judul, sub, warna, sudah }: { x: number; z: number; judul: string; sub: string; warna: string; sudah: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (!ref.current) return
    ref.current.children[0].scale.setScalar(1 + Math.sin(t * 2.5 + x) * 0.06)
    ref.current.children[1].position.y = 1.0 + Math.sin(t * 2 + x) * 0.1
    ref.current.children[1].rotation.y = t * 1.2
  })
  return (
    <group position={[x, 0, z]}>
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
