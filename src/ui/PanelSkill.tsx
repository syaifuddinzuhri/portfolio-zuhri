import { useEffect } from 'react'
import { kontak } from '../konten/kontak'
import { LANTAI_SKILL } from '../konten/profil'
import { useGame } from '../state'
import { bunyiDing } from '../suara/sfx'

const waUrl = (kelompok: string) =>
  `https://wa.me/${kontak.whatsapp}?text=${encodeURIComponent(`Halo Mas Zuhri, saya lihat Menara Skill (${kelompok}). Saya ingin diskusi proyek.`)}`

export function PanelSkill() {
  const { panel, tutupPanel, bukaPanel, dikunjungi } = useGame()
  const n = panel?.startsWith('skill:') ? Number(panel.slice(6)) : 0
  const k = n ? LANTAI_SKILL[n - 1] : undefined

  useEffect(() => {
    if (!n) return
    const tombol = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyF' || e.code === 'KeyE') {
        e.stopPropagation()
        tutupPanel()
      } else if (e.code === 'ArrowUp' || e.code === 'ArrowRight') {
        e.preventDefault()
        if (n < 6) useGame.getState().bukaPanel(`skill:${n + 1}`)
      } else if (e.code === 'ArrowDown' || e.code === 'ArrowLeft') {
        e.preventDefault()
        if (n > 1) useGame.getState().bukaPanel(`skill:${n - 1}`)
      }
    }
    const t = setTimeout(() => window.addEventListener('keydown', tombol, true), 250)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', tombol, true)
    }
  }, [n, tutupPanel])

  const terbuka = n > 0
  useEffect(() => {
    if (terbuka) bunyiDing()
  }, [terbuka])

  if (!k) return null
  const jumlah = LANTAI_SKILL.filter((l) => dikunjungi.includes(`skill:${l.lantai}`)).length

  return (
    <div className="panel-latar" onPointerDown={(e) => e.target === e.currentTarget && tutupPanel()}>
      <article className="skill" style={{ '--s': k.warna } as React.CSSProperties}>
        <button className="panel-tutup" onClick={tutupPanel} aria-label="Tutup">
          ✕
        </button>
        <nav className="sk-menara" aria-label="Lantai menara">
          <span className="sk-puncak" />
          {[...LANTAI_SKILL].reverse().map((l) => (
            <button
              key={l.lantai}
              className={`${l.lantai === n ? 'on' : ''} ${dikunjungi.includes(`skill:${l.lantai}`) ? 'sudah' : ''}`}
              style={{ '--l': l.warna } as React.CSSProperties}
              onClick={() => bukaPanel(`skill:${l.lantai}`)}
            >
              <b>{l.lantai}</b>
              <span>{l.kelompok}</span>
            </button>
          ))}
          <span className="sk-lobi">Lobi</span>
          <p className="sk-progres">{jumlah}/6 lantai menyala</p>
        </nav>
        <div className="sk-isi" key={n}>
          <p className="panel-no">Menara Skill · Lantai {n} dari 6</p>
          <h2>
            <i>{k.ikon}</i>
            {k.kelompok}
          </h2>
          <p className="sk-ringkas">{k.ringkas}</p>
          <div className="sk-cip">
            {k.isi.map((s, i) => (
              <span key={s} style={{ animationDelay: `${0.05 + i * 0.04}s` }}>
                {s}
              </span>
            ))}
          </div>
          <div className="sk-dua">
            <section>
              <h4>Yang bisa saya buat</h4>
              <ul>
                {k.bisa.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </section>
            <section>
              <h4>Pernah dipakai di</h4>
              <ul className="contoh">
                {k.contoh.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          </div>
          <div className="panel-aksi sk-aksi">
            <a className="tombol-wa" href={waUrl(k.kelompok)} target="_blank" rel="noreferrer">
              Butuh {k.kelompok}? Ngobrol via WhatsApp
            </a>
            <button className="tombol-kaca" disabled={n <= 1} onClick={() => bukaPanel(`skill:${n - 1}`)}>
              ↓ Turun
            </button>
            <button className="tombol-kaca" disabled={n >= 6} onClick={() => bukaPanel(`skill:${n + 1}`)}>
              ↑ Naik
            </button>
          </div>
        </div>
      </article>
    </div>
  )
}
