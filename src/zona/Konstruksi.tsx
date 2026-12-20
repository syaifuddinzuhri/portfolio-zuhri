import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Zona } from '../dunia/tataLetak'
import { PapanNama } from './Papan'

const KUNING = '#f5b400'

/** Rangka beton gedung yang sedang dibangun. */
function Rangka({ lantai, w, d }: { lantai: number; w: number; d: number }) {
  const geo = useMemo(() => {
    const bagian: THREE.BufferGeometry[] = []
    const T = 3.4
    for (let l = 0; l < lantai; l++) {
      for (const x of [-w / 2, 0, w / 2])
        for (const z of [-d / 2, 0, d / 2]) bagian.push(new THREE.BoxGeometry(0.45, T, 0.45).translate(x, l * T + T / 2, z))
      if (l < lantai - 1) bagian.push(new THREE.BoxGeometry(w + 0.8, 0.3, d + 0.8).translate(0, (l + 1) * T, 0))
    }
    return mergeGeometries(bagian.map((b) => b.toNonIndexed()))!
  }, [lantai, w, d])
  const besi = useMemo(() => {
    const bagian: THREE.BufferGeometry[] = []
    const y = (lantai - 1) * 3.4
    for (const x of [-w / 2, 0, w / 2])
      for (const z of [-d / 2, 0, d / 2])
        for (let k = 0; k < 4; k++) bagian.push(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 4).translate(x + ((k % 2) - 0.5) * 0.25, y + 3.4 + 0.8, z + (Math.floor(k / 2) - 0.5) * 0.25))
    return mergeGeometries(bagian.map((b) => b.toNonIndexed()))!
  }, [lantai, w, d])
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#a9a59c" roughness={0.95} />
      </mesh>
      <mesh geometry={besi}>
        <meshStandardMaterial color="#7a4a2a" metalness={0.5} roughness={0.6} />
      </mesh>
    </group>
  )
}

/** Tower crane: tiang rangka, lengan berputar, kabel dan beban. */
function Crane({ tinggi }: { tinggi: number }) {
  const lengan = useRef<THREE.Group>(null)
  const tiang = useMemo(() => {
    const b: THREE.BufferGeometry[] = []
    const s = 0.75
    for (const [x, z] of [[-s, -s], [s, -s], [s, s], [-s, s]]) b.push(new THREE.BoxGeometry(0.12, tinggi, 0.12).translate(x, tinggi / 2, z))
    for (let y = 1; y < tinggi; y += 1.5) {
      b.push(new THREE.BoxGeometry(1.5, 0.07, 0.07).translate(0, y, -s), new THREE.BoxGeometry(1.5, 0.07, 0.07).translate(0, y, s))
      b.push(new THREE.BoxGeometry(0.07, 0.07, 1.5).translate(-s, y, 0), new THREE.BoxGeometry(0.07, 0.07, 1.5).translate(s, y, 0))
      const diag = new THREE.BoxGeometry(0.05, 2.1, 0.05).rotateZ(Math.PI / 4)
      b.push(diag.clone().translate(0, y + 0.75, -s), diag.clone().translate(0, y + 0.75, s))
    }
    return mergeGeometries(b.map((g) => g.toNonIndexed()))!
  }, [tinggi])
  const jib = useMemo(() => {
    const b: THREE.BufferGeometry[] = []
    const L = 22
    const B = 7
    for (const [y, z] of [[0, -0.5], [0, 0.5], [1.1, 0]]) b.push(new THREE.BoxGeometry(L + B, 0.1, 0.1).translate((L - B) / 2, y, z))
    for (let x = -B; x < L; x += 1.4) {
      b.push(new THREE.BoxGeometry(0.06, 1.25, 0.06).rotateX(0.42).translate(x, 0.55, -0.25))
      b.push(new THREE.BoxGeometry(0.06, 1.25, 0.06).rotateX(-0.42).translate(x, 0.55, 0.25))
    }
    return mergeGeometries(b.map((g) => g.toNonIndexed()))!
  }, [])
  useFrame((_, dt) => {
    if (lengan.current) lengan.current.rotation.y += dt * 0.12
  })
  return (
    <group>
      <mesh geometry={tiang} castShadow>
        <meshStandardMaterial color={KUNING} metalness={0.3} roughness={0.5} />
      </mesh>
      <group ref={lengan} position-y={tinggi}>
        <mesh geometry={jib} castShadow>
          <meshStandardMaterial color={KUNING} metalness={0.3} roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.4, 0]} castShadow>
          <boxGeometry args={[0.3, 4.8, 0.3]} />
          <meshStandardMaterial color={KUNING} />
        </mesh>
        <mesh position={[-5.8, -0.4, 0]} castShadow>
          <boxGeometry args={[2.2, 1.4, 1.6]} />
          <meshStandardMaterial color="#6b7280" roughness={0.9} />
        </mesh>
        <mesh position={[1.4, -0.6, 0.9]} castShadow>
          <boxGeometry args={[1.4, 1.3, 1.1]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        <mesh position={[14, -tinggi * 0.3, 0]}>
          <cylinderGeometry args={[0.02, 0.02, tinggi * 0.6, 4]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        <mesh position={[14, -tinggi * 0.6, 0]} castShadow>
          <boxGeometry args={[1.6, 0.4, 1.6]} />
          <meshStandardMaterial color="#8b5a33" />
        </mesh>
        <mesh position={[0, 4.9, 0]}>
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshStandardMaterial color="#ff2020" emissive="#ff2020" emissiveIntensity={5} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Kerucut({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.35} castShadow>
        <coneGeometry args={[0.22, 0.7, 16]} />
        <meshStandardMaterial color="#f97316" roughness={0.6} />
      </mesh>
      <mesh position-y={0.4}>
        <cylinderGeometry args={[0.135, 0.165, 0.12, 16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position-y={0.03}>
        <boxGeometry args={[0.5, 0.06, 0.5]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
    </group>
  )
}

/** Lokasi proyek "Segera dibuka": pagar seng, rangka gedung, crane, tumpukan material. */
export function Konstruksi({ zona }: { zona: Zona }) {
  const { lebar: W, dalam: D } = zona
  const lantai = zona.id === 'skill' ? 6 : zona.id === 'proyek' ? 1 : 3
  const pakaiCrane = zona.id === 'skill' || zona.id === 'karier'
  const panel = useMemo(() => {
    const p: [number, number, number, number][] = [] // x, z, rotY, panjang
    const L = 3
    for (let x = -W / 2 + L / 2; x < W / 2; x += L) {
      p.push([x, -D / 2, 0, L])
      if (Math.abs(x) > 3) p.push([x, D / 2, 0, L])
    }
    for (let z = -D / 2 + L / 2; z < D / 2; z += L) {
      p.push([-W / 2, z, Math.PI / 2, L])
      p.push([W / 2, z, Math.PI / 2, L])
    }
    return p
  }, [W, D])

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.04} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#9b8467" roughness={1} />
      </mesh>
      {panel.map(([x, z, r, L], i) => (
        <group key={i} position={[x, 0, z]} rotation-y={r}>
          <mesh position-y={1.25} castShadow receiveShadow>
            <boxGeometry args={[L - 0.05, 2.5, 0.06]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.2} roughness={0.5} />
          </mesh>
          <mesh position-y={2.35}>
            <boxGeometry args={[L - 0.04, 0.22, 0.08]} />
            <meshStandardMaterial color={zona.warna} />
          </mesh>
        </group>
      ))}
      {/* gerbang proyek (tertutup) */}
      <mesh position={[0, 1.25, D / 2]} castShadow>
        <boxGeometry args={[6, 2.5, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.5} />
      </mesh>
      <Text position={[0, 1.55, D / 2 + 0.07]} fontSize={0.42} color="#facc15" anchorX="center" anchorY="middle">
        SEGERA DIBUKA
      </Text>
      <Text position={[0, 0.95, D / 2 + 0.07]} fontSize={0.24} color="#e2e8f0" anchorX="center" anchorY="middle">
        {zona.nama}
      </Text>
      {lantai > 1 && <Rangka lantai={lantai} w={W * 0.45} d={D * 0.4} />}
      {zona.id === 'proyek' && (
        <group>
          {Array.from({ length: 12 }, (_, i) => (
            <group key={i} position={[-W * 0.3 + (i % 4) * (W * 0.2), 0, -D * 0.25 + Math.floor(i / 4) * (D * 0.25)]}>
              <mesh position-y={0.25}>
                <cylinderGeometry args={[0.02, 0.03, 0.5, 5]} />
                <meshStandardMaterial color="#6b4a33" />
              </mesh>
              <mesh position-y={0.55} castShadow>
                <icosahedronGeometry args={[0.28, 1]} />
                <meshStandardMaterial color="#4ade80" roughness={0.8} />
              </mesh>
            </group>
          ))}
        </group>
      )}
      {pakaiCrane && (
        <group position={[W * 0.36, 0, -D * 0.3]}>
          <Crane tinggi={zona.id === 'skill' ? 34 : 26} />
        </group>
      )}
      {/* material */}
      <mesh position={[-W * 0.32, 0.6, D * 0.25]} castShadow receiveShadow>
        <coneGeometry args={[1.6, 1.2, 12]} />
        <meshStandardMaterial color="#c9a46b" roughness={1} />
      </mesh>
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[W * 0.28, 0.15 + k * 0.3, D * 0.28]} rotation-y={k * 0.1} castShadow>
          <boxGeometry args={[2.4, 0.28, 1]} />
          <meshStandardMaterial color="#9ca3af" roughness={0.9} />
        </mesh>
      ))}
      <Kerucut x={-2.6} z={D / 2 + 1} />
      <Kerucut x={2.6} z={D / 2 + 1} />
      <Kerucut x={0} z={D / 2 + 1.4} />
      <PapanNama nama={zona.nama} status="Segera dibuka" warna={zona.warna} aktif={false} z={D / 2 + 1.2} x={-W / 2 + 3} />
    </group>
  )
}
