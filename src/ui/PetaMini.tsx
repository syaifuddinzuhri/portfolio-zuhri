import { useEffect, useRef } from 'react'
import { GEDUNG, JARI_ALUN, JARI_DARAT, LEBAR_JALAN, LINGKAR, RUAS, ZONA, hadapZona } from '../dunia/tataLetak'
import { telemetri } from '../state'

const SKALA = 2.2 // piksel per meter pada lapisan statis
const UKURAN = 156
const LIHAT = 1.15 // zoom tampilan

function gambarStatis() {
  const L = Math.ceil((JARI_DARAT + 30) * 2 * SKALA)
  const c = document.createElement('canvas')
  c.width = c.height = L
  const g = c.getContext('2d')!
  const pusat = L / 2
  const P = (v: number) => pusat + v * SKALA
  g.fillStyle = '#1b6f9c'
  g.fillRect(0, 0, L, L)
  g.fillStyle = '#d3cdc0'
  g.beginPath()
  g.arc(pusat, pusat, JARI_DARAT * SKALA, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#7fb069'
  g.beginPath()
  g.arc(pusat, pusat, (LINGKAR[0] - LEBAR_JALAN / 2 - 2.6) * SKALA, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#4b5059'
  g.lineWidth = LEBAR_JALAN * SKALA
  for (const R of LINGKAR) {
    g.beginPath()
    g.arc(pusat, pusat, R * SKALA, 0, Math.PI * 2)
    g.stroke()
  }
  g.beginPath()
  g.arc(pusat, pusat, (JARI_ALUN - 3.2) * SKALA, 0, Math.PI * 2)
  g.stroke()
  for (const r of RUAS) {
    g.beginPath()
    g.moveTo(P(Math.sin(r.sudut) * r.dari), P(Math.cos(r.sudut) * r.dari))
    g.lineTo(P(Math.sin(r.sudut) * r.ke), P(Math.cos(r.sudut) * r.ke))
    g.stroke()
  }
  const kotak = (x: number, z: number, sudut: number, w: number, d: number, warna: string) => {
    g.save()
    g.translate(P(x), P(z))
    g.rotate(-sudut)
    g.fillStyle = warna
    g.fillRect((-w / 2) * SKALA, (-d / 2) * SKALA, w * SKALA, d * SKALA)
    g.restore()
  }
  for (const b of GEDUNG) kotak(b.x, b.z, b.sudut, b.lebar, b.dalam, '#8b8f99')
  for (const z of ZONA) kotak(z.x, z.z, hadapZona(z), z.lebar, z.dalam, z.warna)
  g.fillStyle = '#facc15'
  g.beginPath()
  g.arc(pusat, pusat, 2.5 * SKALA, 0, Math.PI * 2)
  g.fill()
  return c
}

export function PetaMini() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const statis = gambarStatis()
    const c = ref.current!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = c.height = UKURAN * dpr
    const g = c.getContext('2d')!
    let id = 0
    const loop = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, UKURAN, UKURAN)
      g.save()
      g.beginPath()
      g.arc(UKURAN / 2, UKURAN / 2, UKURAN / 2 - 2, 0, Math.PI * 2)
      g.clip()
      g.translate(UKURAN / 2, UKURAN / 2)
      g.scale(LIHAT, LIHAT)
      g.rotate(telemetri.yawKamera + Math.PI)
      g.drawImage(statis, -statis.width / 2 - telemetri.x * SKALA, -statis.height / 2 - telemetri.z * SKALA)
      // ikon motor saat jalan kaki
      if (!telemetri.naik) {
        g.fillStyle = '#2563eb'
        g.strokeStyle = '#fff'
        g.lineWidth = 2
        g.beginPath()
        g.arc((telemetri.motorX - telemetri.x) * SKALA, (telemetri.motorZ - telemetri.z) * SKALA, 5, 0, Math.PI * 2)
        g.fill()
        g.stroke()
      }
      g.restore()
      // panah pemain
      g.save()
      g.translate(UKURAN / 2, UKURAN / 2)
      g.rotate(-(telemetri.arah - telemetri.yawKamera))
      g.fillStyle = '#facc15'
      g.strokeStyle = '#0f172a'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(0, -9)
      g.lineTo(6.5, 7)
      g.lineTo(0, 3.5)
      g.lineTo(-6.5, 7)
      g.closePath()
      g.fill()
      g.stroke()
      g.restore()
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <div className="peta">
      <canvas ref={ref} style={{ width: UKURAN, height: UKURAN }} />
      <span className="peta-u">U</span>
    </div>
  )
}
