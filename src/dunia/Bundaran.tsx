import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LAMPU } from './tataLetak'
import { suasana } from './suasana'

const BATU = '#ece6da'

export function Bundaran() {
  const air = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    air.current?.children.forEach((c, i) => {
      const t = clock.elapsedTime * 3 + i
      c.scale.y = 1 + Math.sin(t) * 0.08
    })
  })
  return (
    <group>
      {/* pulau bundaran */}
      <mesh position-y={0.12} receiveShadow castShadow>
        <cylinderGeometry args={[5.6, 5.6, 0.24, 64]} />
        <meshStandardMaterial color="#d8d3c8" roughness={0.8} />
      </mesh>
      <mesh position-y={0.25} receiveShadow>
        <cylinderGeometry args={[5.2, 5.2, 0.04, 64]} />
        <meshStandardMaterial color="#5f9e4a" roughness={1} />
      </mesh>
      {/* kolam */}
      <mesh position-y={0.55} castShadow receiveShadow>
        <cylinderGeometry args={[4.2, 4.3, 0.6, 48, 1, true]} />
        <meshStandardMaterial color={BATU} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={0.86} rotation-x={-Math.PI / 2} castShadow>
        <ringGeometry args={[3.95, 4.35, 48]} />
        <meshStandardMaterial color={BATU} roughness={0.5} />
      </mesh>
      <mesh position-y={0.7} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[4.1, 48]} />
        <meshStandardMaterial color="#2a8fbf" roughness={0.05} metalness={0.3} />
      </mesh>
      {/* air mancur melingkar */}
      <group ref={air}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.sin(a) * 3.2, 1.6, Math.cos(a) * 3.2]} rotation={[Math.cos(a) * -0.35, 0, Math.sin(a) * 0.35]}>
              <coneGeometry args={[0.18, 1.9, 8, 1, true]} />
              <meshStandardMaterial color="#e0f6ff" transparent opacity={0.55} emissive="#bfe9ff" emissiveIntensity={0.4} roughness={0.1} depthWrite={false} />
            </mesh>
          )
        })}
      </group>
      {/* tugu: undakan, badan ramping, mahkota emas */}
      {[
        [2.2, 0.5, 0.9],
        [1.7, 0.5, 1.4],
        [1.3, 0.6, 1.95],
      ].map(([r, h, y], i) => (
        <mesh key={i} position-y={y} castShadow receiveShadow>
          <cylinderGeometry args={[r, r + 0.1, h, 8]} />
          <meshStandardMaterial color={BATU} roughness={0.55} />
        </mesh>
      ))}
      <mesh position-y={8.2} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.95, 12, 4]} />
        <meshStandardMaterial color="#f6f1e7" roughness={0.4} />
      </mesh>
      <mesh position-y={14.4} castShadow>
        <cylinderGeometry args={[0.7, 0.5, 0.5, 8]} />
        <meshStandardMaterial color="#c9a227" metalness={1} roughness={0.25} />
      </mesh>
      <mesh position-y={15.4} castShadow>
        <octahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color="#ffd54a" emissive="#ffb300" emissiveIntensity={1.6} metalness={1} roughness={0.2} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Tekstur bulatan cahaya lembut untuk genangan cahaya lampu di tanah. */
function teksturGenangan() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,214,150,1)')
  r.addColorStop(0.45, 'rgba(255,190,120,.45)')
  r.addColorStop(1, 'rgba(255,170,100,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function LampuJalan() {
  const tiang = useRef<THREE.InstancedMesh>(null)
  const lengan = useRef<THREE.InstancedMesh>(null)
  const kepala = useRef<THREE.InstancedMesh>(null)
  const genangan = useRef<THREE.InstancedMesh>(null)
  const bahanKepala = useRef<THREE.MeshStandardMaterial>(null)
  const bahanGenangan = useRef<THREE.MeshBasicMaterial>(null)
  const tekstur = useMemo(teksturGenangan, [])
  useFrame(() => {
    const m = suasana.malam
    if (bahanKepala.current) bahanKepala.current.emissiveIntensity = 1.4 + m * 6
    if (bahanGenangan.current) bahanGenangan.current.opacity = m * 0.7
    if (genangan.current) genangan.current.visible = m > 0.02
  })
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    LAMPU.forEach((l, i) => {
      o.position.set(l.x, 3.5, l.z)
      o.rotation.set(0, l.arah, 0)
      o.updateMatrix()
      tiang.current!.setMatrixAt(i, o.matrix)
      o.translateY(3.4)
      o.translateZ(0.9)
      o.updateMatrix()
      lengan.current!.setMatrixAt(i, o.matrix)
      o.translateZ(0.8)
      o.translateY(-0.12)
      o.updateMatrix()
      kepala.current!.setMatrixAt(i, o.matrix)
      const p = o.position.clone()
      o.position.set(p.x, 0.07, p.z)
      o.rotation.set(-Math.PI / 2, 0, 0)
      o.updateMatrix()
      genangan.current!.setMatrixAt(i, o.matrix)
    })
    ;[tiang, lengan, kepala, genangan].forEach((r) => (r.current!.instanceMatrix.needsUpdate = true))
  }, [])
  return (
    <group>
      <instancedMesh ref={tiang} args={[undefined, undefined, LAMPU.length]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 7, 8]} />
        <meshStandardMaterial color="#39414b" metalness={0.7} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={lengan} args={[undefined, undefined, LAMPU.length]} castShadow>
        <boxGeometry args={[0.08, 0.08, 1.9]} />
        <meshStandardMaterial color="#39414b" metalness={0.7} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={kepala} args={[undefined, undefined, LAMPU.length]}>
        <boxGeometry args={[0.32, 0.12, 0.7]} />
        <meshStandardMaterial ref={bahanKepala} color="#fff3d6" emissive="#ffd9a0" emissiveIntensity={2.2} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={genangan} args={[undefined, undefined, LAMPU.length]} frustumCulled={false} renderOrder={1}>
        <planeGeometry args={[9, 9]} />
        <meshBasicMaterial ref={bahanGenangan} map={tekstur} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} polygonOffset polygonOffsetFactor={-2} />
      </instancedMesh>
    </group>
  )
}
