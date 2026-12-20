import { useRef } from 'react'
import { input } from '../pemain/kontrol'

const JARI = 52

/** Joystick kiri untuk layar sentuh. */
export function Joystick() {
  const knop = useRef<HTMLDivElement>(null)
  const pusat = useRef({ x: 0, y: 0, id: -1 })

  const gerak = (cx: number, cy: number) => {
    let dx = cx - pusat.current.x
    let dy = cy - pusat.current.y
    const d = Math.hypot(dx, dy)
    if (d > JARI) {
      dx = (dx / d) * JARI
      dy = (dy / d) * JARI
    }
    input.joyX = dx / JARI
    input.joyY = dy / JARI
    knop.current!.style.transform = `translate(${dx}px, ${dy}px)`
  }

  const lepas = () => {
    pusat.current.id = -1
    input.joyAktif = false
    input.joyX = input.joyY = 0
    knop.current!.style.transform = ''
  }

  return (
    <div
      className="joystick hanya-hp"
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        pusat.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, id: e.pointerId }
        e.currentTarget.setPointerCapture(e.pointerId)
        input.joyAktif = true
        gerak(e.clientX, e.clientY)
      }}
      onPointerMove={(e) => e.pointerId === pusat.current.id && gerak(e.clientX, e.clientY)}
      onPointerUp={lepas}
      onPointerCancel={lepas}
    >
      <div className="knop" ref={knop} />
    </div>
  )
}
