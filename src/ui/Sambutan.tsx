import { useEffect, useState } from 'react'
import { ZONA } from '../dunia/tataLetak'
import { RUANGMS } from '../konten/ruangms'
import { PROFIL } from '../konten/profil'
import { telemetri } from '../state'

interface Kartu {
  zona: string
  logo?: string
  huruf?: string
  judul: string
  slogan: string
  teks: string
  gaya?: string
}

const KARTU: Kartu[] = [
  {
    zona: 'ruangms',
    logo: RUANGMS.logo,
    judul: RUANGMS.judul,
    slogan: RUANGMS.slogan,
    teks: `${RUANGMS.ringkas} Kunjungi keempat titik cahaya di halaman sekolah.`,
  },
  {
    zona: 'rumah',
    huruf: 'Z',
    judul: 'Rumah Zuhri',
    slogan: PROFIL.peran,
    teks: 'Mampir ke tiga titik cahaya di halaman: tentang saya, keahlian, dan perjalanan kerja.',
    gaya: 'rumah',
  },
]

/** Kartu sambutan singkat saat pertama kali masuk area zona tertentu. */
export function Sambutan() {
  const [kartu, setKartu] = useState<Kartu | null>(null)
  useEffect(() => {
    const sudah = new Set<string>()
    let id = 0
    let tutup = 0
    const loop = () => {
      if (telemetri.siap) {
        for (const k of KARTU) {
          const z = ZONA.find((x) => x.id === k.zona)!
          if (!sudah.has(k.zona) && Math.hypot(telemetri.x - z.x, telemetri.z - z.z) < 17) {
            sudah.add(k.zona)
            setKartu(k)
            clearTimeout(tutup)
            tutup = window.setTimeout(() => setKartu(null), 6200)
          }
        }
      }
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => {
      cancelAnimationFrame(id)
      clearTimeout(tutup)
    }
  }, [])
  if (!kartu) return null
  return (
    <div className={`sambutan ${kartu.gaya ?? ''}`} key={kartu.zona}>
      {kartu.logo ? <img src={kartu.logo} alt="" /> : <span className="sambutan-huruf">{kartu.huruf}</span>}
      <h3>{kartu.judul}</h3>
      <p className="sambutan-slogan">{kartu.slogan}</p>
      <p>{kartu.teks}</p>
    </div>
  )
}
