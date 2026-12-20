import { useProgress } from '@react-three/drei'
import { useEffect, useState } from 'react'
import { SITUS } from '../konten/situs'
import { useGame } from '../state'
import { bukaAudio } from '../suara/sfx'
import { Sosial } from './Sosial'

function Huruf({ teks, mulai }: { teks: string; mulai: number }) {
  return (
    <>
      {[...teks].map((h, i) => (
        <span key={i} className="huruf" style={{ animationDelay: `${mulai + i * 0.045}s` }}>
          {h === ' ' ? '\u00a0' : h}
        </span>
      ))}
    </>
  )
}

const TOMBOL: [string[], string][] = [
  [['W', 'A', 'S', 'D'], 'Jalan & belok'],
  [['Shift'], 'Ngebut / lari'],
  [['F'], 'Turun / naik motor'],
  [['Spasi'], 'Rem / lompat'],
  [['H'], 'Klakson'],
  [['🖱️'], 'Seret: putar kamera'],
]

export function LayarMuka({ adaWebGL, keluar, onMulai }: { adaWebGL: boolean; keluar: boolean; onMulai: () => void }) {
  const { suara, toggleSuara } = useGame()
  const { progress, active } = useProgress()
  const [siap, setSiap] = useState(false)

  useEffect(() => {
    if (!active && progress >= 100) {
      const t = setTimeout(() => setSiap(true), 400)
      return () => clearTimeout(t)
    }
    // tetap izinkan mulai kalau tidak ada yang dimuat
    const t = setTimeout(() => setSiap(true), 4000)
    return () => clearTimeout(t)
  }, [active, progress])

  const mulai = () => {
    bukaAudio()
    onMulai()
  }

  return (
    <div className={`muka ${keluar ? 'keluar' : ''}`}>
      <div className="muka-gradasi" />
      <div className="muka-garis" />
      <header className="muka-atas">
        <div className="logo">
          <span className="logo-tanda">Z</span>
          <span>{SITUS.pemilik}</span>
        </div>
        <div className="muka-kanan">
          <Sosial />
          <button className="pil" onClick={() => { bukaAudio(); toggleSuara() }}>
            {suara ? '🔊 Suara' : '🔇 Suara'}
          </button>
        </div>
      </header>

      <section className="muka-isi">
        <p className="alis">
          <span className="titik" /> Portofolio interaktif 3D
        </p>
        <h1 className="judul">
          <span className="judul-1">
            <Huruf teks={SITUS.baris1} mulai={0.2} />
          </span>
          <span className="judul-2">
            <Huruf teks={SITUS.baris2} mulai={0.75} />
          </span>
        </h1>
        <p className="sub">{SITUS.sambutan}</p>
        <div className="cip">
          <span>🏫 RuangMS · 4 aplikasi sekolah</span>
          <span>🏍️ Keliling naik motor</span>
          <span>🚶 Turun & jalan kaki</span>
        </div>
        {adaWebGL ? (
          <div className="mulai-wrap">
            <button className="mulai" onClick={mulai} disabled={!siap}>
              <span>{siap ? 'Mulai Jelajah' : 'Menyiapkan kota…'}</span>
              <span className="panah">→</span>
            </button>
            <div className="muat">
              <div className="muat-isi" style={{ width: `${siap ? 100 : Math.max(8, progress)}%` }} />
            </div>
          </div>
        ) : (
          <p className="peringatan">Perangkat atau browser ini belum mendukung WebGL, jadi kota 3D tidak bisa dibuka. Coba buka lewat Chrome atau Safari terbaru.</p>
        )}
      </section>

      <aside className="kartu-kontrol hanya-laptop">
        <p className="kartu-judul">Kontrol</p>
        {TOMBOL.map(([keys, ket]) => (
          <div className="baris-kontrol" key={ket}>
            <span className="keys">
              {keys.map((k) => (
                <kbd key={k}>{k}</kbd>
              ))}
            </span>
            <span>{ket}</span>
          </div>
        ))}
      </aside>
      <p className="muka-bawah">syaifuddinzuhri.my.id</p>
    </div>
  )
}
