import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { input } from './kontrol'
import { ModelMotor, buatRefMotor, JARI_RODA } from './ModelMotor'
import { ModelOrang, POSE_BERDIRI, POSE_DUDUK, TINGGI_PANGGUL, buatSendi, poseJalan, terapkanPose } from './ModelOrang'
import { telemetri, useGame } from '../state'
import { TITIK_INTERAKSI, dalamBangunan, dorongKeluar } from '../dunia/tataLetak'
import { suaraMesin } from '../suara/sfx'
import { suasana } from '../dunia/suasana'

const FISIKA = {
  percepatan: 9,
  rem: 20,
  hambatan: 2.5,
  maks: 15,
  maksNgebut: 23,
  maksMundur: -3.5,
  belok: 2.0,
  jariMotor: 0.75,
  jalan: 3.2,
  lari: 6.8,
  lompat: 4.8,
  gravitasi: 14,
  jariOrang: 0.32,
}

const DURASI_TRANSISI = 0.6
const DURASI_INTRO = 3.2
const KURSI = new THREE.Vector3(0, 1.0, -0.26) // posisi panggul pengendara di atas motor
const TURUN = new THREE.Vector3(0.78, 0, -0.15) // titik berdiri setelah turun (sisi kiri)

type Mode = 'motor' | 'kaki' | 'turun' | 'naik'

const v3 = () => new THREE.Vector3()
const tmp = { a: v3(), b: v3(), c: v3(), fokus: v3(), kam: v3(), lihat: v3(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), e: new THREE.Euler() }
const halus = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const bedaSudut = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b))

/** Sorot lampu depan motor; hanya menyala saat gelap. */
function LampuMotor() {
  const sorot = useRef<THREE.SpotLight>(null)
  const sasaran = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    sasaran.position.set(0, -1.05, 10)
  }, [sasaran])
  useFrame(() => {
    if (sorot.current) sorot.current.intensity = suasana.malam * 90
  })
  return (
    <group position={[0, 1.05, 0.95]}>
      <primitive object={sasaran} />
      <spotLight ref={sorot} target={sasaran} intensity={0} color="#fff1d6" distance={34} angle={0.55} penumbra={0.6} decay={1.6} />
    </group>
  )
}

/** Senter genggam di tangan kanan; arah sorotnya mengikuti lengan bawah (sumbu -Y). */
function buatSenter() {
  const grup = new THREE.Group()
  grup.position.y = -0.3
  grup.visible = false
  const badan = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.2, 12), new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.4, metalness: 0.6 }))
  badan.position.y = -0.04
  const kepalaBahan = new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#fff1c2', emissiveIntensity: 0, roughness: 0.2 })
  const kepala = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.05, 14), kepalaBahan)
  kepala.position.y = -0.16
  const sorot = new THREE.SpotLight('#fff4dc', 0, 32, 0.5, 0.5, 1.3)
  sorot.position.y = -0.18
  const sasaran = new THREE.Object3D()
  sasaran.position.y = -10
  sorot.target = sasaran
  grup.add(badan, kepala, sorot, sasaran)
  return { grup, sorot, kepalaBahan }
}

export function Pemain() {
  const { camera, gl } = useThree()
  const modeGame = useGame((s) => s.mode)

  const motorG = useRef<THREE.Group>(null)
  const condongG = useRef<THREE.Group>(null)
  const kursi = useRef<THREE.Object3D>(null)
  const orangG = useRef<THREE.Group>(null)
  const bagian = useMemo(buatRefMotor, [])
  const sendi = useMemo(buatSendi, [])
  const senter = useMemo(buatSenter, [])
  // pasang senter ke lengan bawah kanan sejak awal (lampu sudah ada di adegan, jadi tidak ada kompilasi ulang shader saat dinyalakan)
  useEffect(() => {
    const siku = sendi.sikuR
    siku?.add(senter.grup)
    return () => void siku?.remove(senter.grup)
  }, [sendi, senter])

  const st = useRef({
    mode: 'motor' as Mode,
    m: { x: 20, z: -1.8, arah: Math.PI / 2, v: 0, setir: 0, condong: -0.12, ingintTurun: false, putarRoda: 0 },
    o: { x: 0, y: 0, z: 0, arah: 0, v: 0, vy: 0, fase: 0, napas: 0 },
    t: 0,
    pernahSenter: false,
    dari: { pos: v3(), q: new THREE.Quaternion() },
    kam: { yaw: Math.PI / 2, offYaw: 0, offPitch: 0, intro: -1, dariPos: v3(), dariLihat: v3(), lihat: v3(), siap: false, fov: 55 },
  })

  // khusus development: pindahkan motor untuk uji otomatis
  useEffect(() => {
    if (!import.meta.env.DEV) return
    Object.assign(window, {
      __pindah: (x: number, z: number, arah: number) => {
        const s = st.current
        Object.assign(s.m, { x, z, arah, v: 0 })
        s.kam.yaw = arah
      },
    })
  }, [])

  // seret layar untuk memutar kamera
  useEffect(() => {
    const el = gl.domElement
    let aktif = -1
    let lx = 0
    let ly = 0
    const turun = (e: PointerEvent) => {
      aktif = e.pointerId
      lx = e.clientX
      ly = e.clientY
    }
    const gerak = (e: PointerEvent) => {
      if (e.pointerId !== aktif) return
      st.current.kam.offYaw -= (e.clientX - lx) * 0.006
      st.current.kam.offPitch = THREE.MathUtils.clamp(st.current.kam.offPitch + (e.clientY - ly) * 0.004, -0.5, 0.9)
      lx = e.clientX
      ly = e.clientY
    }
    const lepas = (e: PointerEvent) => e.pointerId === aktif && (aktif = -1)
    el.addEventListener('pointerdown', turun)
    window.addEventListener('pointermove', gerak)
    window.addEventListener('pointerup', lepas)
    return () => {
      el.removeEventListener('pointerdown', turun)
      window.removeEventListener('pointermove', gerak)
      window.removeEventListener('pointerup', lepas)
    }
  }, [gl])

  useFrame(({ clock }, dtMentah) => {
    const dt = Math.min(dtMentah, 1 / 30)
    const s = st.current
    const m = s.m
    const o = s.o
    const kam = s.kam
    const main = modeGame === 'main'
    const panelTerbuka = useGame.getState().panel !== null || useGame.getState().lencana === 'baru'
    const kendali = main && kam.siap && !panelTerbuka

    // titik interaksi terdekat (dari posisi pemain saat ini)
    const px = s.mode === 'kaki' ? o.x : m.x
    const pz = s.mode === 'kaki' ? o.z : m.z
    let titikDekat: string | null = null
    let jarakDekat = 1.9
    for (const t of TITIK_INTERAKSI) {
      const j = Math.hypot(px - t.dunia.x, pz - t.dunia.z)
      if (j < jarakDekat) {
        jarakDekat = j
        titikDekat = t.id
      }
    }
    if (kendali && input.aksi && titikDekat && (s.mode === 'kaki' || Math.abs(m.v) < 3)) {
      useGame.getState().bukaPanel(titikDekat)
      input.aksi = false
    }
    if (panelTerbuka) {
      input.aksi = false
      input.lompat = false
    }

    // ---------------- motor ----------------
    const naik = s.mode === 'motor'
    let gas = 0
    let setir = 0
    let ngebut = false
    if (naik && kendali) {
      if (input.joyAktif) {
        gas = -input.joyY
        setir = input.joyX
        ngebut = Math.hypot(input.joyX, input.joyY) > 0.95
      } else {
        gas = input.maju
        setir = input.belok
        ngebut = input.ngebut
      }
      if (input.aksi) m.ingintTurun = true
      if (m.ingintTurun) gas = 0
    }
    const remKeras = (naik && input.rem) || m.ingintTurun || panelTerbuka
    const maks = ngebut ? FISIKA.maksNgebut : FISIKA.maks
    if (gas > 0) m.v += (m.v < 0 ? FISIKA.rem : FISIKA.percepatan * (1 - Math.max(0, m.v) / (maks * 1.25))) * gas * dt
    else if (gas < 0) m.v += (m.v > 0 ? FISIKA.rem : FISIKA.percepatan * 0.5) * gas * dt
    else m.v -= Math.sign(m.v) * Math.min(Math.abs(m.v), FISIKA.hambatan * dt)
    if (remKeras) m.v -= Math.sign(m.v) * Math.min(Math.abs(m.v), FISIKA.rem * dt)
    if (m.v > maks) m.v = Math.max(maks, m.v - FISIKA.rem * 0.5 * dt)
    m.v = Math.max(FISIKA.maksMundur, m.v)

    m.setir += (setir - m.setir) * Math.min(1, dt * 7)
    const faktor = Math.min(Math.abs(m.v) / 4, 1) * (1 - Math.min(Math.abs(m.v) / 70, 0.3))
    m.arah -= m.setir * FISIKA.belok * faktor * Math.sign(m.v) * dt
    const fx = Math.sin(m.arah)
    const fz = Math.cos(m.arah)
    m.x += fx * m.v * dt
    m.z += fz * m.v * dt
    const benturan = dorongKeluar(m, FISIKA.jariMotor)
    if (benturan) m.v *= Math.pow(0.25, dt * 4)

    const condongTarget = naik ? m.setir * Math.min(Math.abs(m.v) / 9, 1) * 0.42 * Math.sign(m.v || 1) : s.mode === 'kaki' ? -0.13 : 0
    m.condong += (condongTarget - m.condong) * Math.min(1, dt * 5)
    m.putarRoda += (m.v * dt) / JARI_RODA

    const g = motorG.current!
    g.position.set(m.x, 0, m.z)
    g.rotation.y = m.arah
    condongG.current!.rotation.z = m.condong
    if (bagian.setir) bagian.setir.rotation.y = m.setir * 0.45 * (1 - Math.min(Math.abs(m.v) / 25, 0.6))
    if (bagian.rodaDepan) bagian.rodaDepan.rotation.z = -m.putarRoda
    if (bagian.rodaBelakang) bagian.rodaBelakang.rotation.z = -m.putarRoda
    if (bagian.standar) bagian.standar.visible = s.mode === 'kaki'
    if (bagian.lampu) bagian.lampu.emissiveIntensity = s.mode === 'kaki' ? 0.2 : 3
    g.updateMatrixWorld(true)

    // ---------------- orang ----------------
    const og = orangG.current!
    const kursiPos = kursi.current!.getWorldPosition(tmp.a)
    const kursiQ = kursi.current!.getWorldQuaternion(tmp.q)

    if (s.mode === 'motor') {
      og.position.copy(kursiPos)
      og.quaternion.copy(kursiQ)
      terapkanPose(sendi, POSE_DUDUK, Math.min(1, dt * 14))
      // pengendara condong ke depan saat ngebut
      if (sendi.punggung) sendi.punggung.rotation.x += Math.max(0, m.v - 10) * 0.012
      if (m.ingintTurun && Math.abs(m.v) < 1.2) {
        s.mode = 'turun'
        s.t = 0
        s.dari.pos.copy(kursiPos)
        s.dari.q.copy(kursiQ)
        m.ingintTurun = false
      }
    } else if (s.mode === 'turun' || s.mode === 'naik') {
      s.t = Math.min(1, s.t + dt / DURASI_TRANSISI)
      const k = halus(s.t)
      const berdiri = tmp.b.copy(TURUN).applyAxisAngle(new THREE.Vector3(0, 1, 0), m.arah).add(tmp.c.set(m.x, TINGGI_PANGGUL, m.z))
      if (s.mode === 'turun') {
        og.position.lerpVectors(s.dari.pos, berdiri, k)
        og.position.y += Math.sin(k * Math.PI) * 0.28
        tmp.q2.setFromEuler(tmp.e.set(0, m.arah + 0.5, 0))
        og.quaternion.slerpQuaternions(s.dari.q, tmp.q2, k)
        terapkanPose(sendi, k > 0.5 ? POSE_BERDIRI : { ...POSE_DUDUK, pahaL: -0.6, lututL: 0.8 }, Math.min(1, dt * 10))
        if (s.t >= 1) {
          s.mode = 'kaki'
          Object.assign(o, { x: berdiri.x, z: berdiri.z, y: 0, arah: m.arah + 0.5, v: 0, vy: 0 })
          kam.yaw = o.arah
        }
      } else {
        og.position.lerpVectors(s.dari.pos, kursiPos, k)
        og.position.y += Math.sin(k * Math.PI) * 0.3
        og.quaternion.slerpQuaternions(s.dari.q, kursiQ, k)
        terapkanPose(sendi, k > 0.45 ? POSE_DUDUK : { ...POSE_BERDIRI, pahaR: -1.2, lututR: 1.1 }, Math.min(1, dt * 10))
        if (s.t >= 1) s.mode = 'motor'
      }
    } else {
      // jalan kaki
      let maju = 0
      let laju = 0
      if (kendali) {
        if (input.joyAktif) {
          const besar = Math.min(1, Math.hypot(input.joyX, input.joyY))
          if (besar > 0.15) {
            const tujuan = kam.yaw + kam.offYaw + Math.atan2(-input.joyX, -input.joyY)
            o.arah += bedaSudut(tujuan, o.arah) * Math.min(1, dt * 10)
            maju = besar
          }
          laju = besar > 0.92 ? FISIKA.lari : FISIKA.jalan
        } else {
          o.arah -= input.belok * 2.8 * dt
          maju = input.maju
          laju = input.ngebut ? FISIKA.lari : FISIKA.jalan
          if (maju < 0) laju *= 0.5
        }
        if (input.lompat && o.y <= 0.001) o.vy = FISIKA.lompat
        if (input.aksi) {
          const d = Math.hypot(o.x - m.x, o.z - m.z)
          if (d < 2.6) {
            input.senter = false
            s.mode = 'naik'
            s.t = 0
            s.dari.pos.copy(og.position)
            s.dari.q.copy(og.quaternion)
          }
        }
      }
      const target = maju * laju
      o.v += (target - o.v) * Math.min(1, dt * (target === 0 ? 10 : 6))
      o.x += Math.sin(o.arah) * o.v * dt
      o.z += Math.cos(o.arah) * o.v * dt
      dorongKeluar(o, FISIKA.jariOrang)
      // jangan menembus motor yang diparkir
      const dx = o.x - m.x
      const dz = o.z - m.z
      const d = Math.hypot(dx, dz)
      if (d < 0.85 && d > 0) {
        o.x = m.x + (dx / d) * 0.85
        o.z = m.z + (dz / d) * 0.85
      }
      o.vy -= FISIKA.gravitasi * dt
      o.y = Math.max(0, o.y + o.vy * dt)
      if (o.y === 0) o.vy = 0

      const cepat = Math.abs(o.v)
      o.fase += dt * (cepat > 0.1 ? 2.6 + cepat * 1.25 : 0) * Math.sign(o.v || 1)
      o.napas += dt * 2
      const lari = THREE.MathUtils.clamp((cepat - FISIKA.jalan) / (FISIKA.lari - FISIKA.jalan), 0, 1)
      const pose = poseJalan(o.fase, Math.min(1, cepat / 2), lari, o.napas)
      if (o.y > 0.02) {
        pose.pahaL = -0.7
        pose.lututL = 1.1
        pose.pahaR = 0.2
        pose.lututR = 0.5
        pose.bahuL = pose.bahuR = -0.6
      }
      if (input.senter) {
        // angkat lengan kanan ke depan untuk menyorot jalan
        pose.bahuR = -1.42 + Math.sin(o.fase) * 0.04 * Math.min(1, cepat / 2)
        pose.bahuRz = -0.12
        pose.sikuR = -0.08
      }
      terapkanPose(sendi, pose, Math.min(1, dt * 12))
      og.position.set(o.x, o.y + pose.tinggi, o.z)
      og.quaternion.setFromEuler(tmp.e.set(0, o.arah, 0))
    }
    if (sendi.helm) sendi.helm.visible = s.mode !== 'kaki'
    if (s.mode !== 'kaki') input.senter = false
    const senterNyala = input.senter && s.mode === 'kaki'
    senter.grup.visible = senterNyala
    senter.sorot.intensity = senterNyala ? 40 + suasana.malam * 90 : 0
    senter.kepalaBahan.emissiveIntensity = senterNyala ? 2.5 : 0

    // ---------------- kamera ----------------
    const kaki = s.mode === 'kaki'
    const fokus = tmp.fokus
    if (kaki) fokus.set(o.x, o.y + 1.45, o.z)
    else if (s.mode === 'motor') fokus.set(m.x, 1.35, m.z)
    else fokus.copy(og.position).setY(og.position.y + 0.5)

    const arahTarget = kaki ? o.arah : m.arah
    const bergerak = kaki ? Math.abs(o.v) > 0.3 : Math.abs(m.v) > 0.5
    const laju = kaki ? 2.4 : 3.2
    if (bergerak || !kaki) kam.yaw += bedaSudut(arahTarget, kam.yaw) * Math.min(1, dt * laju)
    if (bergerak) {
      kam.offYaw *= Math.pow(0.4, dt)
      kam.offPitch *= Math.pow(0.5, dt)
    }
    const yaw = kam.yaw + kam.offYaw
    const jarak = (kaki ? 4.4 : 6.0 + Math.abs(m.v) * 0.09) * (1 + kam.offPitch * 0.3)
    const tinggiKam = (kaki ? 1.0 : 1.5) + kam.offPitch * 3.2
    tmp.kam.set(fokus.x - Math.sin(yaw) * jarak, fokus.y + tinggiKam, fokus.z - Math.cos(yaw) * jarak)
    // jangan menembus gedung
    for (let i = 1; i <= 10; i++) {
      const t = i / 10
      if (dalamBangunan(THREE.MathUtils.lerp(fokus.x, tmp.kam.x, t), THREE.MathUtils.lerp(fokus.z, tmp.kam.z, t))) {
        const aman = Math.max(0.15, (i - 1.5) / 10)
        tmp.kam.lerpVectors(fokus, tmp.kam, aman)
        tmp.kam.y = Math.max(tmp.kam.y, fokus.y + 0.6)
        break
      }
    }
    tmp.lihat.set(fokus.x + Math.sin(yaw) * 1.6, fokus.y - (kaki ? 0.1 : 0.35), fokus.z + Math.cos(yaw) * 1.6)

    if (!main) {
      // kamera sinematik halaman pembuka
      const t = clock.elapsedTime * 0.03 + 2.4
      camera.position.set(Math.sin(t) * 118, 104 + Math.sin(t * 2.1) * 6, Math.cos(t) * 118)
      kam.lihat.set(Math.sin(t + Math.PI) * 14, 0, Math.cos(t + Math.PI) * 14)
      camera.lookAt(kam.lihat)
      kam.intro = -1
      kam.siap = false
    } else if (!kam.siap) {
      if (kam.intro < 0) {
        kam.intro = 0
        kam.dariPos.copy(camera.position)
        kam.dariLihat.copy(kam.lihat)
      }
      kam.intro = Math.min(1, kam.intro + dt / DURASI_INTRO)
      const k = halus(kam.intro)
      camera.position.lerpVectors(kam.dariPos, tmp.kam, k)
      camera.position.y += Math.sin(k * Math.PI) * 12
      kam.lihat.lerpVectors(kam.dariLihat, tmp.lihat, k)
      camera.lookAt(kam.lihat)
      if (kam.intro >= 1) kam.siap = true
    } else {
      const k = 1 - Math.exp(-dt * 9)
      camera.position.lerp(tmp.kam, k)
      kam.lihat.lerp(tmp.lihat, 1 - Math.exp(-dt * 14))
      camera.lookAt(kam.lihat)
    }
    const pc = camera as THREE.PerspectiveCamera
    const fov = main && kam.siap ? 55 + (s.mode === 'motor' ? Math.max(0, m.v - 6) * 0.55 : 0) : main ? 55 : 48
    if (Math.abs(pc.fov - fov) > 0.01) {
      pc.fov += (fov - pc.fov) * Math.min(1, dt * 3)
      pc.updateProjectionMatrix()
    }

    // ---------------- telemetri & suara ----------------
    telemetri.kecepatan = kaki ? o.v : m.v
    telemetri.x = main ? fokus.x : 0
    telemetri.z = main ? fokus.z : 0
    telemetri.arah = kaki ? o.arah : m.arah
    telemetri.yawKamera = yaw
    telemetri.naik = s.mode === 'motor' || s.mode === 'naik'
    telemetri.motorX = m.x
    telemetri.motorZ = m.z
    telemetri.siap = kam.siap
    if (senterNyala) s.pernahSenter = true
    const petunjukSenter = kaki && !senterNyala && !s.pernahSenter && suasana.malam > 0.6 ? 'senter' : ''
    telemetri.petunjuk = !kam.siap || panelTerbuka
      ? ''
      : titikDekat && (s.mode === 'kaki' || Math.abs(m.v) < 3)
        ? `buka:${titikDekat}`
        : s.mode === 'motor'
        ? m.ingintTurun
          ? 'Mengerem…'
          : Math.abs(m.v) < 2
            ? 'turun'
            : ''
        : kaki && Math.hypot(o.x - m.x, o.z - m.z) < 2.6
          ? 'naik'
          : petunjukSenter
    suaraMesin(main ? (s.mode === 'motor' ? Math.abs(m.v) : s.mode === 'kaki' ? -1 : 0) : -1, gas)

    input.aksi = false
    input.lompat = false
  })

  return (
    <group>
      <group ref={motorG}>
        <group ref={condongG}>
          <ModelMotor bagian={bagian} />
          <LampuMotor />
          <object3D ref={kursi} position={KURSI} />
        </group>
      </group>
      <group ref={orangG}>
        <ModelOrang sendi={sendi} />
      </group>
    </group>
  )
}
