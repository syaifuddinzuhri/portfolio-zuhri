import { useEffect } from 'react'
import { kontak } from '../konten/kontak'
import { PROFIL, TAB_PROFIL, type TabProfil } from '../konten/profil'
import { useGame } from '../state'
import { bunyiDing } from '../suara/sfx'

const PESAN_WA = 'Halo Mas Zuhri, saya lihat portofolio Kota Digital Zuhri. Saya ingin diskusi proyek.'
const waUrl = `https://wa.me/${kontak.whatsapp}?text=${encodeURIComponent(PESAN_WA)}`

function Tentang() {
  return (
    <div className="pr-isi">
      <p className="pr-tagline">{PROFIL.tagline}</p>
      {PROFIL.tentang.map((p) => (
        <p key={p} className="pr-paragraf">
          {p}
        </p>
      ))}
      <div className="pr-angka">
        {PROFIL.angka.map((a) => (
          <div key={a.label}>
            <b>{a.nilai}</b>
            <span>{a.label}</span>
          </div>
        ))}
      </div>
      <div className="pr-terbuka">
        <span className="pr-label">Terbuka untuk</span>
        {PROFIL.terbukaUntuk.map((t) => (
          <span key={t} className="pr-cip">
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}

function Keahlian() {
  return (
    <div className="pr-isi pr-grid">
      {PROFIL.keahlian.map((k, i) => (
        <section key={k.kelompok} className="pr-kartu" style={{ '--k': k.warna, animationDelay: `${i * 0.05}s` } as React.CSSProperties}>
          <h4>
            <i>{k.ikon}</i>
            {k.kelompok}
          </h4>
          <div className="pr-cip-wadah">
            {k.isi.map((s) => (
              <span key={s} className="pr-cip">
                {s}
              </span>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Perjalanan() {
  return (
    <div className="pr-isi pr-dua">
      <section>
        <h4 className="pr-sub">Pengalaman kerja</h4>
        <ol className="pr-garis">
          {PROFIL.karier.map((k, i) => (
            <li key={k.tempat} style={{ animationDelay: `${i * 0.05}s` }}>
              <span className="pr-tahun">{k.tahun}</span>
              <b>{k.peran}</b>
              <span className="pr-tempat">{k.tempat}</span>
              <span className="pr-jenis">{k.jenis}</span>
              <span className="pr-tek">
                {k.teknologi.map((t) => (
                  <em key={t}>{t}</em>
                ))}
              </span>
            </li>
          ))}
        </ol>
      </section>
      <section>
        <h4 className="pr-sub">Pendidikan</h4>
        <ol className="pr-garis pendidikan">
          {PROFIL.pendidikan.map((p) => (
            <li key={p.tempat}>
              <span className="pr-tahun">{p.tahun}</span>
              <b>{p.tempat}</b>
              <span className="pr-tempat">{p.jurusan}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export function PanelProfil() {
  const { panel, tutupPanel, bukaPanel } = useGame()
  const tab = panel?.startsWith('rumah:') ? (panel.slice(6) as TabProfil) : null

  useEffect(() => {
    if (!tab) return
    const tutup = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyF' || e.code === 'KeyE') {
        e.stopPropagation()
        tutupPanel()
      } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
        const i = TAB_PROFIL.findIndex((t) => t.id === tab)
        const j = (i + (e.code === 'ArrowRight' ? 1 : TAB_PROFIL.length - 1)) % TAB_PROFIL.length
        useGame.getState().bukaPanel(`rumah:${TAB_PROFIL[j].id}`)
      }
    }
    const t = setTimeout(() => window.addEventListener('keydown', tutup, true), 250)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', tutup, true)
    }
  }, [tab, tutupPanel])

  // bunyi hanya saat panel pertama dibuka, bukan saat pindah tab
  const terbuka = tab !== null
  useEffect(() => {
    if (terbuka) bunyiDing()
  }, [terbuka])

  if (!tab) return null
  const aktif = TAB_PROFIL.find((t) => t.id === tab)!

  return (
    <div className="panel-latar" onPointerDown={(e) => e.target === e.currentTarget && tutupPanel()}>
      <article className="profil" style={{ '--a': aktif.warna } as React.CSSProperties}>
        <button className="panel-tutup" onClick={tutupPanel} aria-label="Tutup">
          ✕
        </button>
        <header className="pr-kepala">
          <div className="pr-avatar" aria-hidden>
            Z
          </div>
          <div>
            <p className="panel-no">Rumah Zuhri · {PROFIL.kota}</p>
            <h2>{PROFIL.nama}</h2>
            <p className="pr-peran">{PROFIL.peran}</p>
          </div>
        </header>
        <nav className="pr-tab" role="tablist">
          {TAB_PROFIL.map((t) => (
            <button key={t.id} role="tab" aria-selected={t.id === tab} className={t.id === tab ? 'on' : ''} style={{ '--t': t.warna } as React.CSSProperties} onClick={() => bukaPanel(`rumah:${t.id}`)}>
              {t.judul}
            </button>
          ))}
        </nav>
        <div className="pr-badan" key={tab}>
          {tab === 'tentang' && <Tentang />}
          {tab === 'keahlian' && <Keahlian />}
          {tab === 'perjalanan' && <Perjalanan />}
        </div>
        <footer className="panel-aksi pr-kaki">
          <a className="tombol-wa" href={waUrl} target="_blank" rel="noreferrer">
            Diskusi proyek lewat WhatsApp
          </a>
          {kontak.linkedin && (
            <a className="tombol-kaca" href={kontak.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          )}
          <button className="tombol-kaca" onClick={tutupPanel}>
            Lanjut jelajah
          </button>
        </footer>
      </article>
    </div>
  )
}
