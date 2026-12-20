import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ModelOrang, POSE_BERDIRI, buatSendi, terapkanPose, type Gaya, type Pose } from '../pemain/ModelOrang'
import { telemetri } from '../state'

/**
 * Tokoh diam yang bernapas, menoleh ke pemain saat dekat, dan melambai.
 * Posisi & arah dalam ruang lokal induknya; posisi dunia dipakai untuk mengukur jarak ke pemain.
 */
export function NPC({ x, z, arah, dunia, gaya }: { x: number; z: number; arah: number; dunia: { x: number; z: number; sudut: number }; gaya: Gaya }) {
  const sendi = useMemo(buatSendi, [])
  const grup = useRef<THREE.Group>(null)
  const st = useRef({ t: Math.random() * 10, toleh: 0 })

  useFrame((_, dt) => {
    const s = st.current
    s.t += dt
    const dx = telemetri.x - dunia.x
    const dz = telemetri.z - dunia.z
    const jarak = Math.hypot(dx, dz)
    const dekat = jarak < 6 && telemetri.siap
    // sudut ke pemain dalam ruang lokal NPC (dunia → lokal zona → lokal NPC)
    const keArah = Math.atan2(dx, dz) - dunia.sudut - arah
    const target = dekat ? THREE.MathUtils.clamp(Math.atan2(Math.sin(keArah), Math.cos(keArah)), -1.1, 1.1) : 0
    s.toleh += (target - s.toleh) * Math.min(1, dt * 4)

    const pose: Pose = { ...POSE_BERDIRI, punggung: Math.sin(s.t * 1.6) * 0.015, tinggi: POSE_BERDIRI.tinggi + Math.sin(s.t * 1.6) * 0.004 }
    if (dekat && jarak < 4.5) {
      pose.bahuR = -2.75
      pose.bahuRz = -0.35 + Math.sin(s.t * 9) * 0.28
      pose.sikuR = -0.35
    }
    terapkanPose(sendi, pose, Math.min(1, dt * 8))
    if (sendi.kepala) sendi.kepala.rotation.y = s.toleh * 0.7
    if (sendi.punggung) sendi.punggung.rotation.y = s.toleh * 0.25
    if (grup.current) grup.current.position.y = pose.tinggi
  })

  return (
    <group position={[x, 0, z]} rotation-y={arah}>
      <group ref={grup}>
        <ModelOrang sendi={sendi} gaya={gaya} />
      </group>
    </group>
  )
}
