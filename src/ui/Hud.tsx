import { useEffect, useRef, useState } from 'react'
import { jumlahRuangMS, telemetri, useGame } from '../state'
import { SITUS } from '../konten/situs'
import { input, pakaiAlat, pemicuAksi, pemicuLompat } from '../pemain/kontrol'
import { PetaMini } from './PetaMini'
import { bukaAudio } from '../suara/sfx'
import { INFO_WAKTU } from '../dunia/suasana'
import { Sosial } from './Sosial'
import { APLIKASI } from '../konten/ruangms'
import { LANTAI_SKILL, TAB_PROFIL } from '../konten/profil'

const BUSUR = 2 * Math.PI * 42 * 0.75

export function Hud() {
  const angka = useRef<HTMLSpanElement>(null)
  const busur = useRef<SVGCircleElement>(null)
  const mode = useRef<HTMLSpanElement>(null)
  const petunjuk = useRef<HTMLDivElement>(null)
  const tombolAksi = useRef<HTMLButtonElement>(null)
  const tombolAlat = useRef<HTMLButtonElement>(null)
  const peta = useRef<HTMLDivElement>(null)
  const progres = useRef<HTMLSpanElement>(null)
  const { suara, toggleSuara, waktu, gantiWaktu } = useGame()
  const [kabarWaktu, setKabarWaktu] = useState('')
  const waktuAwal = useRef(waktu)
  useEffect(() => {
    if (waktu === waktuAwal.current) return
    waktuAwal.current = waktu
    setKabarWaktu(`${INFO_WAKTU[waktu].ikon} ${INFO_WAKTU[waktu].nama}`)
    const t = setTimeout(() => setKabarWaktu(''), 1800)
    return () => clearTimeout(t)
  }, [waktu])

  useEffect(() => {
    let id = 0
    let terakhir = ''
    const loop = () => {
      const kmj = Math.round(Math.abs(telemetri.kecepatan) * 3.6)
      if (angka.current) angka.current.textContent = String(kmj)
      if (busur.current) busur.current.style.strokeDashoffset = String(BUSUR * (1 - Math.min(kmj / 90, 1)))
      if (mode.current) mode.current.textContent = telemetri.naik ? '🏍️ Naik motor' : '🚶 Jalan kaki'
      if (tombolAksi.current) tombolAksi.current.textContent = telemetri.petunjuk.startsWith('buka:') ? '✋' : telemetri.naik ? '🚶' : '🏍️'
      if (tombolAlat.current) {
        const ikon = telemetri.naik ? '📯' : '🔦'
        if (tombolAlat.current.textContent !== ikon) tombolAlat.current.textContent = ikon
        tombolAlat.current.setAttribute('aria-label', telemetri.naik ? 'Klakson' : 'Senter')
        tombolAlat.current.classList.toggle('nyala', !telemetri.naik && input.senter)
      }
      if (progres.current) {
        const n = jumlahRuangMS(useGame.getState().dikunjungi)
        progres.current.textContent = `RuangMS ${Math.min(n, 4)}/4`
        progres.current.classList.toggle('lengkap', n >= 4)
      }
      const p = telemetri.petunjuk
      if (p !== terakhir && petunjuk.current) {
        terakhir = p
        petunjuk.current.classList.toggle('tampil', !!p)
        const hp = matchMedia('(pointer: coarse)').matches
        const k = hp ? '' : '<kbd>F</kbd> '
        const app = p.startsWith('buka:') ? APLIKASI.find((a) => `buka:${a.id}` === p) : undefined
        const tab = p.startsWith('buka:rumah:') ? TAB_PROFIL.find((t) => `buka:rumah:${t.id}` === p) : undefined
        const lantai = p.startsWith('buka:skill:') ? LANTAI_SKILL[Number(p.slice(11)) - 1] : undefined
        if (lantai) petunjuk.current.innerHTML = hp ? `Tekan ✋ untuk melihat <b>Lantai ${lantai.lantai}</b>` : `${k}Lihat <b>Lantai ${lantai.lantai}</b> · ${lantai.kelompok}`
        else if (tab) petunjuk.current.innerHTML = hp ? `Tekan ✋ untuk melihat <b>${tab.judul}</b>` : `${k}Lihat <b>${tab.judul}</b> · ${tab.sub}`
        else if (app) petunjuk.current.innerHTML = hp ? `Tekan ✋ untuk melihat <b>${app.nama}</b>` : `${k}Lihat <b>${app.nama}</b> · ${app.tempat}`
        else if (p === 'turun') petunjuk.current.innerHTML = hp ? 'Tekan 🚶 untuk turun & jalan kaki' : `${k}Turun & jalan kaki`
        else if (p === 'naik') petunjuk.current.innerHTML = hp ? 'Tekan 🏍️ untuk naik motor' : `${k}Naik motor`
        else if (p === 'senter') petunjuk.current.innerHTML = hp ? 'Gelap? Tekan 🔦 untuk menyalakan senter' : '<kbd>L</kbd> Nyalakan senter'
        else if (p) petunjuk.current.textContent = p
      }
      peta.current?.classList.toggle('tampil', telemetri.siap)
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <>
      <div className="hud-kiri-atas">
        <div className="merek">
          <span className="logo-tanda kecil">Z</span>
          <div className="merek-teks">
            <b>{SITUS.nama}</b>
            <span ref={mode} className="mode">🏍️ Naik motor</span>
          </div>
        </div>
        <span ref={progres} className="progres" title="Titik RuangMS yang sudah dikunjungi">RuangMS 0/4</span>
      </div>
      <div className="hud-kanan-atas">
        <Sosial />
        <button className="pil" onClick={gantiWaktu} aria-label={`Waktu: ${INFO_WAKTU[waktu].nama}`} title={`Waktu: ${INFO_WAKTU[waktu].nama} (ketuk untuk ganti)`}>
          {INFO_WAKTU[waktu].ikon}
        </button>
        <button className="pil" onClick={() => { bukaAudio(); toggleSuara() }} aria-label="Suara">
          {suara ? '🔊' : '🔇'}
        </button>
      </div>
      <div ref={peta} className="hud-peta">
        <PetaMini />
      </div>
      <div ref={petunjuk} className="petunjuk-aksi" />
      {kabarWaktu && (
        <div className="kabar-waktu" key={kabarWaktu}>
          {kabarWaktu}
        </div>
      )}
      <div className="speedo">
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" className="speedo-latar" strokeDasharray={`${BUSUR} 999`} />
          <circle ref={busur} cx="50" cy="50" r="42" className="speedo-isi" strokeDasharray={`${BUSUR} 999`} style={{ strokeDashoffset: BUSUR }} />
        </svg>
        <div className="speedo-angka">
          <span ref={angka}>0</span>
          <small>km/j</small>
        </div>
      </div>
      <div className="hud-kiri-bawah hanya-laptop">
        <kbd>WASD</kbd> jalan <kbd>Shift</kbd> ngebut <kbd>F</kbd> turun/naik <kbd>Spasi</kbd> rem/lompat <kbd>H</kbd> klakson <kbd>L</kbd> senter
      </div>
      <div className="tombol-hp-grup hanya-hp">
        <button ref={tombolAksi} className="tombol-hp besar" onPointerDown={pemicuAksi} aria-label="Turun atau naik motor">
          🚶
        </button>
        <button
          className="tombol-hp"
          onPointerDown={() => {
            pemicuLompat()
            input.rem = true
          }}
          onPointerUp={() => (input.rem = false)}
          onPointerCancel={() => (input.rem = false)}
          aria-label="Rem atau lompat"
        >
          ⤒
        </button>
        <button ref={tombolAlat} className="tombol-hp" onPointerDown={pakaiAlat} aria-label="Klakson">
          📯
        </button>
      </div>
    </>
  )
}
