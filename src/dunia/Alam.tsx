import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { JARI_ALUN, JARI_DARAT, JARI_LINGKAR1, LEBAR_JALAN, MUKA_AIR, POHON, TROTOAR, acak, diJalan } from './tataLetak'
import { teksturOmbak, teksturPaving } from './teksturGedung'
import { suasana } from './suasana'

const JARI_TAMAN = JARI_LINGKAR1 - LEBAR_JALAN / 2 - TROTOAR

export function Tanah() {
  const tex = useMemo(() => {
    const t = teksturPaving('#c4bfb4', '#b3ada0', 4)
    t.repeat.set(60, 60)
    return t
  }, [])
  return (
    <group>
      {/* lantai kota (beton/paving) */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[JARI_DARAT, 128]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
      {/* taman hijau di dalam jalan lingkar */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} receiveShadow>
        <ringGeometry args={[JARI_ALUN, JARI_TAMAN, 96]} />
        <meshStandardMaterial color="#5f9e4a" roughness={1} />
      </mesh>
      {/* tanggul laut */}
      <mesh position-y={-1.5}>
        <cylinderGeometry args={[JARI_DARAT, JARI_DARAT, 3, 128, 1, true]} />
        <meshStandardMaterial color="#a8a294" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.03} receiveShadow>
        <ringGeometry args={[JARI_DARAT - 6, JARI_DARAT, 128]} />
        <meshStandardMaterial color="#d8cfbd" roughness={0.8} />
      </mesh>
      <Pagar />
    </group>
  )
}

/** Pagar besi di tepi tanggul. */
function Pagar() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const n = 220
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      // celah untuk dermaga (arah +Z)
      const r = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.03 ? 0 : 1
      o.position.set(Math.sin(a) * (JARI_DARAT - 0.3), 0.5, Math.cos(a) * (JARI_DARAT - 0.3))
      o.scale.setScalar(r)
      o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
    }
    ref.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, n]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1, 6]} />
        <meshStandardMaterial color="#2f3640" metalness={0.6} roughness={0.4} />
      </instancedMesh>
      <mesh position-y={1} rotation-x={Math.PI / 2}>
        <torusGeometry args={[JARI_DARAT - 0.3, 0.045, 6, 256, Math.PI * 2 - 0.12]} />
        <meshStandardMaterial color="#2f3640" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  )
}

export function Laut() {
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  const normal = useMemo(() => {
    const t = teksturOmbak()
    t.repeat.set(40, 40)
    return t
  }, [])
  const normal2 = useMemo(() => {
    const t = normal.clone()
    t.repeat.set(17, 17)
    return t
  }, [normal])
  useFrame((_, dt) => {
    normal.offset.x += dt * 0.006
    normal.offset.y += dt * 0.004
    normal2.offset.x -= dt * 0.003
  })
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} rotation-z={Math.PI / 4} position-y={MUKA_AIR} receiveShadow>
        <ringGeometry args={[JARI_DARAT - 1, 900, 128, 1]} />
        <meshStandardMaterial ref={mat} color="#1f6f9a" roughness={0.08} metalness={0.35} normalMap={normal} normalScale={new THREE.Vector2(0.55, 0.55)} envMapIntensity={1.4} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={MUKA_AIR + 0.01}>
        <ringGeometry args={[JARI_DARAT - 1, 900, 128, 1]} />
        <meshStandardMaterial color="#2d8fb8" transparent opacity={0.25} roughness={0.2} normalMap={normal2} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Pohon rindang (batang + 3 gumpalan daun) dan palem, semua instanced. */
export function Pohon() {
  const rindang = POHON.filter((p) => p.jenis === 'rindang')
  const palem = POHON.filter((p) => p.jenis === 'palem')
  const batang = useRef<THREE.InstancedMesh>(null)
  const daun = useRef<THREE.InstancedMesh>(null)
  const batangPalem = useRef<THREE.InstancedMesh>(null)
  const pelepah = useRef<THREE.InstancedMesh>(null)
  const N_PELEPAH = 8

  const geoDaun = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 2)
    const p = g.attributes.position as THREE.BufferAttribute
    const r = acak(5)
    const v = new THREE.Vector3()
    const peta = new Map<string, number>()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`
      if (!peta.has(key)) peta.set(key, 0.85 + r() * 0.3)
      v.multiplyScalar(peta.get(key)!)
      p.setXYZ(i, v.x, v.y * 0.85, v.z)
    }
    g.computeVertexNormals()
    return g
  }, [])

  const geoPelepah = useMemo(() => {
    // daun palem: bidang memanjang yang melengkung ke bawah
    const g = new THREE.PlaneGeometry(0.9, 3.2, 1, 6)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 1.6
      const x = p.getX(i) * (1 - y / 3.6)
      p.setXYZ(i, x, -0.12 * y * y, y)
    }
    g.computeVertexNormals()
    return g
  }, [])

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    const hijau = ['#3f7d36', '#4a8f3c', '#5a9b45', '#356e30', '#6aa84f']
    rindang.forEach((p, i) => {
      o.position.set(p.x, 1.4 * p.s, p.z)
      o.rotation.set(0, p.rot, 0)
      o.scale.set(p.s, p.s, p.s)
      o.updateMatrix()
      batang.current!.setMatrixAt(i, o.matrix)
      const posisi = [
        [0, 3.4, 0, 1.7],
        [0.9, 2.9, 0.4, 1.25],
        [-0.8, 3.0, -0.5, 1.3],
      ]
      posisi.forEach(([dx, dy, dz, s], k) => {
        const cos = Math.cos(p.rot)
        const sin = Math.sin(p.rot)
        o.position.set(p.x + (dx * cos + dz * sin) * p.s, dy * p.s, p.z + (-dx * sin + dz * cos) * p.s)
        o.rotation.set(p.rot * k, p.rot, 0)
        o.scale.setScalar(s * p.s)
        o.updateMatrix()
        daun.current!.setMatrixAt(i * 3 + k, o.matrix)
        c.set(hijau[Math.floor((p.warna * 7 + k * 0.37) % 1 * hijau.length)])
        daun.current!.setColorAt(i * 3 + k, c)
      })
    })
    palem.forEach((p, i) => {
      const t = 6 * p.s
      o.position.set(p.x, t / 2, p.z)
      o.rotation.set(0.06, p.rot, 0.05)
      o.scale.set(1, t, 1)
      o.updateMatrix()
      batangPalem.current!.setMatrixAt(i, o.matrix)
      for (let k = 0; k < N_PELEPAH; k++) {
        o.position.set(p.x + 0.2, t - 0.1, p.z + 0.18)
        o.rotation.set(0, p.rot + (k / N_PELEPAH) * Math.PI * 2, 0, 'YXZ')
        o.rotateX(-0.25)
        o.scale.setScalar(p.s)
        o.updateMatrix()
        pelepah.current!.setMatrixAt(i * N_PELEPAH + k, o.matrix)
        c.set(hijau[(k + i) % hijau.length])
        pelepah.current!.setColorAt(i * N_PELEPAH + k, c)
      }
    })
    for (const r of [batang, daun, batangPalem, pelepah]) {
      r.current!.instanceMatrix.needsUpdate = true
      if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true
    }
  }, [rindang, palem])

  return (
    <group>
      <instancedMesh ref={batang} args={[undefined, undefined, rindang.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.26, 2.8, 8]} />
        <meshStandardMaterial color="#6b4a33" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={daun} args={[geoDaun, undefined, rindang.length * 3]} castShadow receiveShadow>
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={batangPalem} args={[undefined, undefined, palem.length]} castShadow>
        <cylinderGeometry args={[0.13, 0.2, 1, 8]} />
        <meshStandardMaterial color="#8a7560" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={pelepah} args={[geoPelepah, undefined, palem.length * N_PELEPAH]} castShadow>
        <meshStandardMaterial roughness={0.8} side={THREE.DoubleSide} />
      </instancedMesh>
    </group>
  )
}

/** Rumput 3D yang bergoyang tertiup angin, hanya di taman bundaran. */
export function Rumput({ jumlah = 6000 }: { jumlah?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const waktu = useRef({ value: 0 })

  const geo = useMemo(() => {
    // 3 helai segitiga bersilang
    const pos: number[] = []
    const warna: number[] = []
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI
      const c = Math.cos(a) * 0.07
      const s = Math.sin(a) * 0.07
      const lean = (k - 1) * 0.08
      pos.push(-c, 0, -s, c, 0, s, lean, 0.26 + k * 0.05, lean * 0.5)
      warna.push(0.16, 0.38, 0.1, 0.16, 0.38, 0.1, 0.48, 0.72, 0.24)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(27).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
    return g
  }, [])

  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 })
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uWaktu = waktu.current
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uWaktu;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec3 pusat = instanceMatrix[3].xyz;
          float goyang = sin(uWaktu * 1.8 + pusat.x * 0.35 + pusat.z * 0.25) * 0.5 + sin(uWaktu * 3.1 + pusat.x) * 0.2;
          transformed.x += goyang * 0.12 * position.y * 2.0;
          transformed.z += goyang * 0.06 * position.y * 2.0;`,
        )
    }
    return m
  }, [])

  useLayoutEffect(() => {
    const r = acak(11)
    const o = new THREE.Object3D()
    let i = 0
    while (i < jumlah) {
      const a = r() * Math.PI * 2
      const d = JARI_ALUN + 0.5 + Math.sqrt(r()) * (JARI_TAMAN - JARI_ALUN - 1)
      const x = Math.sin(a) * d
      const z = Math.cos(a) * d
      if (diJalan(x, z, 0.2)) continue
      o.position.set(x, 0, z)
      o.rotation.set(0, r() * 6.28, 0)
      o.scale.setScalar(0.7 + r() * 0.8)
      o.updateMatrix()
      ref.current!.setMatrixAt(i++, o.matrix)
    }
    ref.current!.instanceMatrix.needsUpdate = true
  }, [jumlah])

  useFrame((_, dt) => {
    waktu.current.value += dt
  })

  return <instancedMesh ref={ref} args={[geo, mat, jumlah]} receiveShadow />
}

/** Awan empuk dari gumpalan bola, bergerak pelan. */
export function Awan() {
  const grup = useRef<THREE.Group>(null)
  const awan = useMemo(() => {
    const r = acak(31)
    return Array.from({ length: 16 }, () => {
      const a = r() * Math.PI * 2
      const d = 120 + r() * 220
      return {
        x: Math.sin(a) * d,
        z: Math.cos(a) * d,
        y: 70 + r() * 40,
        s: 6 + r() * 8,
        gumpal: Array.from({ length: 6 }, (_, k) => [(k - 2.5) * 1.1 + (r() - 0.5), (r() - 0.3) * 0.8, (r() - 0.5) * 1.6, 0.9 + r() * 0.9] as const),
      }
    })
  }, [])
  const bahan = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#dfe9f5', emissiveIntensity: 0.35, roughness: 1, fog: false }), [])
  const warna = useMemo(
    () => ({ siang: new THREE.Color('#dfe9f5'), senja: new THREE.Color('#ffb98a'), malam: new THREE.Color('#1c2440'), putih: new THREE.Color('#ffffff'), gelap: new THREE.Color('#3b4766') }),
    [],
  )
  useFrame((_, dt) => {
    if (grup.current) grup.current.rotation.y += dt * 0.004
    // awan ikut warna langit: keemasan saat senja, kelabu-biru saat malam
    bahan.emissive.copy(warna.siang).lerp(warna.senja, suasana.senja * 0.8).lerp(warna.malam, suasana.malam)
    bahan.color.copy(warna.putih).lerp(warna.gelap, suasana.malam)
  })
  return (
    <group ref={grup}>
      {awan.map((a, i) => (
        <group key={i} position={[a.x, a.y, a.z]} scale={a.s} rotation-y={a.x}>
          {a.gumpal.map(([x, y, z, s], k) => (
            <mesh key={k} position={[x, y, z]} scale={[s, s * 0.7, s]} material={bahan}>
              <icosahedronGeometry args={[1, 2]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

export { JARI_TAMAN }
