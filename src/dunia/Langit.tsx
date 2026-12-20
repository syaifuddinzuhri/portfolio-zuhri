import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Sky } from '@react-three/drei'
import * as THREE from 'three'
import { telemetri } from '../state'

/** Posisi matahari sore (sedikit keemasan, bayangan panjang). */
export const ARAH_MATAHARI = new THREE.Vector3(-0.55, 0.42, 0.72).normalize()

export function Langit({ hp }: { hp: boolean }) {
  const cahaya = useRef<THREE.DirectionalLight>(null)
  const posMatahari = ARAH_MATAHARI.clone().multiplyScalar(1000).toArray()

  useFrame(() => {
    const c = cahaya.current
    if (!c) return
    // bayangan ikut fokus kamera; dibulatkan ke ukuran texel agar tidak berkedip
    const langkah = 0.5
    const x = Math.round(telemetri.x / langkah) * langkah
    const z = Math.round(telemetri.z / langkah) * langkah
    c.position.set(x + ARAH_MATAHARI.x * 120, ARAH_MATAHARI.y * 120, z + ARAH_MATAHARI.z * 120)
    c.target.position.set(x, 0, z)
    c.target.updateMatrixWorld()
  })

  const luas = hp ? 40 : 60
  return (
    <>
      <color attach="background" args={['#9fc8e8']} />
      <fog attach="fog" args={['#b9d3e8', 160, 520]} />
      <Sky sunPosition={posMatahari as [number, number, number]} turbidity={3.2} rayleigh={2.2} mieCoefficient={0.005} mieDirectionalG={0.86} distance={4500} />
      <Environment resolution={256} frames={1} environmentIntensity={0.7}>
        <Sky sunPosition={posMatahari as [number, number, number]} turbidity={5} rayleigh={1.6} mieCoefficient={0.006} mieDirectionalG={0.85} />
        <mesh rotation-x={-Math.PI / 2} position-y={-5}>
          <planeGeometry args={[2000, 2000]} />
          <meshBasicMaterial color="#6b6a66" />
        </mesh>
      </Environment>
      <hemisphereLight args={['#cfe6ff', '#8a7f6e', 0.35]} />
      <directionalLight
        ref={cahaya}
        intensity={4.2}
        color="#ffe3c0"
        castShadow
        shadow-mapSize={hp ? [1024, 1024] : [4096, 4096]}
        shadow-camera-left={-luas}
        shadow-camera-right={luas}
        shadow-camera-top={luas}
        shadow-camera-bottom={-luas}
        shadow-camera-near={1}
        shadow-camera-far={400}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
    </>
  )
}
