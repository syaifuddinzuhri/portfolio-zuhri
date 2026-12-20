import { useEffect, useState } from 'react'
import { ZONA } from '../dunia/tataLetak'
import { RUANGMS } from '../konten/ruangms'
import { telemetri } from '../state'

/** Kartu sambutan singkat saat pertama kali masuk area Gedung Sekolah RuangMS. */
export function Sambutan() {
  const [tampil, setTampil] = useState(false)
  useEffect(() => {
    const zona = ZONA.find((z) => z.id === 'ruangms')!
    let sudah = false
    let id = 0
    const loop = () => {
      if (!sudah && telemetri.siap && Math.hypot(telemetri.x - zona.x, telemetri.z - zona.z) < 17) {
        sudah = true
        setTampil(true)
        setTimeout(() => setTampil(false), 6200)
      }
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [])
  if (!tampil) return null
  return (
    <div className="sambutan">
      <img src={RUANGMS.logo} alt="" />
      <h3>{RUANGMS.judul}</h3>
      <p className="sambutan-slogan">{RUANGMS.slogan}</p>
      <p>{RUANGMS.ringkas} Kunjungi keempat titik cahaya di halaman sekolah.</p>
    </div>
  )
}
