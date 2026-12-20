import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Sky } from '@react-three/drei'
import type { Sky as SkyImpl } from 'three-stdlib'
import * as THREE from 'three'
import { telemetri, useGame } from '../state'
import { arahMatahari, jamTarget, suasana } from './suasana'

const ARAH_BULAN = new THREE.Vector3(0.35, 0.8, -0.45).normalize()
const lerp = THREE.MathUtils.lerp
const halus = THREE.MathUtils.smoothstep

// palet langit/kabut: siang, senja, malam
const W = {
  latarSiang: new THREE.Color('#9fc8e8'),
  latarSenja: new THREE.Color('#e9b994'),
  latarMalam: new THREE.Color('#0b1430'),
  kabutSiang: new THREE.Color('#b9d3e8'),
  kabutSenja: new THREE.Color('#e8c3a4'),
  kabutMalam: new THREE.Color('#111b33'),
  langitSiang: new THREE.Color('#cfe6ff'),
  langitSenja: new THREE.Color('#ffc999'),
  langitMalam: new THREE.Color('#41558a'),
  tanahSiang: new THREE.Color('#8a7f6e'),
  tanahMalam: new THREE.Color('#1d1b22'),
  mentari: new THREE.Color('#fff1dc'),
  mentariRendah: new THREE.Color('#ff9a4d'),
  bulan: new THREE.Color('#a9c1ff'),
}

/** Bintang di kubah langit; muncul pelan saat malam. */
function Bintang() {
  const bahan = useRef<THREE.PointsMaterial>(null)
  const geo = useMemo(() => {
    const n = 1400
    const p = new Float32Array(n * 3)
    const c = new Float32Array(n * 3)
    let s = 7
    const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2
      const y = 0.08 + r() * 0.92
      const k = Math.sqrt(1 - y * y)
      p.set([Math.cos(a) * k * 900, y * 900, Math.sin(a) * k * 900], i * 3)
      const t = 0.6 + r() * 0.4
      c.set([t, t, Math.min(1, t + 0.15)], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    g.setAttribute('color', new THREE.BufferAttribute(c, 3))
    return g
  }, [])
  const grup = useRef<THREE.Points>(null)
  useFrame(({ camera }) => {
    if (bahan.current) bahan.current.opacity = suasana.malam * 0.95
    if (grup.current) {
      grup.current.visible = suasana.malam > 0.02
      grup.current.position.copy(camera.position)
    }
  })
  return (
    <points ref={grup} geometry={geo} frustumCulled={false} renderOrder={-1}>
      <pointsMaterial ref={bahan} size={2.2} sizeAttenuation={false} vertexColors transparent opacity={0} fog={false} depthWrite={false} />
    </points>
  )
}

function Bulan() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ camera }) => {
    if (!ref.current) return
    ref.current.visible = suasana.malam > 0.05
    ref.current.position.copy(camera.position).addScaledVector(ARAH_BULAN, 800)
    ref.current.lookAt(camera.position)
    ;(ref.current.material as THREE.MeshBasicMaterial).opacity = suasana.malam
  })
  return (
    <mesh ref={ref} frustumCulled={false}>
      <circleGeometry args={[22, 40]} />
      <meshBasicMaterial color="#f4f1e6" transparent opacity={0} fog={false} toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

export function Langit({ hp }: { hp: boolean }) {
  const cahaya = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const langit = useRef<SkyImpl>(null)
  const { scene } = useThree()
  const waktu = useGame((s) => s.waktu)
  const sun0 = useMemo(() => arahMatahari(16.9, new THREE.Vector3()).multiplyScalar(1000).toArray() as [number, number, number], [])

  useFrame((_, dtMentah) => {
    const dt = Math.min(dtMentah, 0.1)
    // jam berjalan halus menuju target (lewat jalur terpendek di lingkaran 24 jam)
    const target = jamTarget(waktu)
    if (suasana.jam < 0) suasana.jam = target
    let beda = target - suasana.jam
    if (beda > 12) beda -= 24
    if (beda < -12) beda += 24
    suasana.jam = (suasana.jam + beda * Math.min(1, dt * 1.4) + 24) % 24

    const m = arahMatahari(suasana.jam, suasana.matahari)
    const tinggiM = m.y
    const malam = 1 - halus(tinggiM, -0.16, 0.04)
    const senja = Math.max(0, 1 - Math.abs(tinggiM - 0.1) / 0.3) * (1 - malam * 0.7)
    suasana.malam = malam
    suasana.senja = senja

    // langit shader: matahari di bawah cakrawala membuat langit gelap sendiri
    const u = langit.current?.material.uniforms
    if (langit.current) langit.current.visible = malam < 0.75
    if (u) {
      u.sunPosition.value.copy(m).multiplyScalar(1000)
      u.rayleigh.value = lerp(2.2, 0.6, malam)
      u.turbidity.value = lerp(3.2, 6, senja)
    }

    // latar & kabut
    const latar = scene.background as THREE.Color
    const kabut = scene.fog as THREE.Fog
    latar.copy(W.latarSiang).lerp(W.latarSenja, senja * 0.85).lerp(W.latarMalam, malam)
    kabut.color.copy(W.kabutSiang).lerp(W.kabutSenja, senja * 0.8).lerp(W.kabutMalam, malam)
    kabut.near = lerp(160, 90, malam)
    kabut.far = lerp(520, 430, malam)
    scene.environmentIntensity = lerp(0.7, 0.14, malam) * lerp(1, 1.15, senja)

    if (hemi.current) {
      hemi.current.intensity = lerp(0.35 + senja * 0.25, 0.5, malam)
      hemi.current.color.copy(W.langitSiang).lerp(W.langitSenja, senja * 0.8).lerp(W.langitMalam, malam)
      hemi.current.groundColor.copy(W.tanahSiang).lerp(W.tanahMalam, malam)
    }

    const c = cahaya.current
    if (!c) return
    // siang: matahari; malam: cahaya bulan kebiruan
    const pakaiMatahari = tinggiM > -0.02
    const arah = pakaiMatahari ? m : ARAH_BULAN
    if (pakaiMatahari) {
      c.intensity = 4.2 * halus(tinggiM, -0.02, 0.25)
      c.color.copy(W.mentariRendah).lerp(W.mentari, halus(tinggiM, 0.12, 0.6))
    } else {
      c.intensity = 0.9 * malam
      c.color.copy(W.bulan)
    }
    // bayangan ikut fokus kamera; dibulatkan ke ukuran texel agar tidak berkedip
    const langkah = 0.5
    const x = Math.round(telemetri.x / langkah) * langkah
    const z = Math.round(telemetri.z / langkah) * langkah
    const tinggiCahaya = Math.max(arah.y, 0.15)
    c.position.set(x + arah.x * 120, tinggiCahaya * 120, z + arah.z * 120)
    c.target.position.set(x, 0, z)
    c.target.updateMatrixWorld()
  })

  const luas = hp ? 40 : 60
  return (
    <>
      <color attach="background" args={['#9fc8e8']} />
      <fog attach="fog" args={['#b9d3e8', 160, 520]} />
      <Sky ref={langit} sunPosition={sun0} turbidity={3.2} rayleigh={2.2} mieCoefficient={0.005} mieDirectionalG={0.86} distance={4500} />
      <Bintang />
      <Bulan />
      <Environment resolution={256} frames={1} environmentIntensity={0.7}>
        <Sky sunPosition={sun0} turbidity={5} rayleigh={1.6} mieCoefficient={0.006} mieDirectionalG={0.85} />
        <mesh rotation-x={-Math.PI / 2} position-y={-5}>
          <planeGeometry args={[2000, 2000]} />
          <meshBasicMaterial color="#6b6a66" />
        </mesh>
      </Environment>
      <hemisphereLight ref={hemi} args={['#cfe6ff', '#8a7f6e', 0.35]} />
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
