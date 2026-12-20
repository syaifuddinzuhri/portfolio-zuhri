import { Text } from '@react-three/drei'

/** Papan nama dua tiang di depan zona. */
export function PapanNama({ nama, status, warna, aktif, z, x = 0 }: { nama: string; status: string; warna: string; aktif: boolean; z: number; x?: number }) {
  return (
    <group position={[x, 0, z]}>
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, 1.2, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 2.4, 8]} />
          <meshStandardMaterial color="#39414b" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      <mesh position-y={2.25} castShadow>
        <boxGeometry args={[4.4, 1.3, 0.14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.84, 0.075]}>
        <boxGeometry args={[4.4, 0.14, 0.02]} />
        <meshStandardMaterial color={warna} emissive={warna} emissiveIntensity={0.4} />
      </mesh>
      <Text position={[0, 2.12, 0.08]} fontSize={0.3} color="#0f172a" anchorX="center" anchorY="bottom" maxWidth={4.1} textAlign="center" lineHeight={1}>
        {nama}
      </Text>
      <Text position={[0, 1.88, 0.08]} fontSize={0.2} color={aktif ? '#15803d' : '#b45309'} anchorX="center" anchorY="middle">
        {status}
      </Text>
    </group>
  )
}
