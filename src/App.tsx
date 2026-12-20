import { Suspense, useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Kota } from './dunia/Kota'
import { Langit } from './dunia/Langit'
import { Efek } from './dunia/Efek'
import { Pemain } from './pemain/Pemain'
import { pasangKeyboard, setKlakson } from './pemain/kontrol'
import { bunyiKlakson } from './suara/sfx'
import { useGame } from './state'
import { Hud } from './ui/Hud'
import { Joystick } from './ui/Joystick'
import { LayarMuka } from './ui/LayarMuka'
import { Lencana, PanelAplikasi } from './ui/PanelAplikasi'
import { Sambutan } from './ui/Sambutan'
import { PanelProfil } from './ui/PanelProfil'
import { PanelSkill } from './ui/PanelSkill'

function cekWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!c.getContext('webgl2')
  } catch {
    return false
  }
}

const HP = typeof window !== 'undefined' && (matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600)

export default function App() {
  const { mode, setMode } = useGame()
  const adaWebGL = useMemo(cekWebGL, [])
  const [tampilMuka, setTampilMuka] = useState(true)

  useEffect(() => {
    pasangKeyboard()
    setKlakson(bunyiKlakson)
    setMode('muka')
  }, [setMode])

  const mulai = () => {
    setMode('main')
    setTimeout(() => setTampilMuka(false), 1300)
  }

  return (
    <>
      {adaWebGL && (
        <Canvas shadows="soft" flat dpr={HP ? [1, 1.5] : [1, 2]} gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }} camera={{ fov: 42, near: 0.1, far: 1500, position: [60, 40, 80] }}>
          <Suspense fallback={null}>
            <Langit hp={HP} />
            <Kota hp={HP} />
            <Pemain />
            <Efek hp={HP} />
          </Suspense>
        </Canvas>
      )}
      {tampilMuka && <LayarMuka adaWebGL={adaWebGL} keluar={mode === 'main'} onMulai={mulai} />}
      {mode === 'main' && (
        <>
          <Hud />
          <Joystick />
          <Sambutan />
          <PanelAplikasi />
          <PanelProfil />
          <PanelSkill />
          <Lencana />
        </>
      )}
    </>
  )
}
