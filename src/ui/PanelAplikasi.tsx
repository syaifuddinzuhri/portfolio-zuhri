import { useEffect, useState } from 'react'
import { kontak } from '../konten/kontak'
import { ALUR, APLIKASI, RUANGMS, pesanWa, type Aplikasi } from '../konten/ruangms'
import { useGame } from '../state'
import { bunyiDing } from '../suara/sfx'

const waUrl = (teks: string) => `https://wa.me/${kontak.whatsapp}?text=${encodeURIComponent(teks)}`

function Centang() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12.5 10 17 19 7.5" />
    </svg>
  )
}

function Baris({ av, nama, ket, status, merah }: { av?: string; nama: string; ket: string; status: string; merah?: boolean }) {
  return (
    <div className="m-baris">
      {av && <span className="m-av">{av}</span>}
      <div className="m-teks">
        <b>{nama}</b>
        <span>{ket}</span>
      </div>
      <span className={`m-pil ${merah ? 'merah' : ''}`}>{status}</span>
    </div>
  )
}

function Timer() {
  const [d, setD] = useState(42 * 60 + 10)
  useEffect(() => {
    const t = setInterval(() => setD((x) => (x > 0 ? x - 1 : 45 * 60)), 1000)
    return () => clearInterval(t)
  }, [])
  return <span className="m-pil">{`${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`}</span>
}

/** Contoh tampilan aplikasi (data contoh). */
function Layar({ app }: { app: Aplikasi }) {
  return (
    <div className="m-layar">
      <div className="m-bar">
        <img src={app.logo} alt="" />
        {app.nama}
        <span>{app.peran}</span>
      </div>
      {app.id === 'satria' && (
        <>
          <div className="m-kpi">
            <div><b>742</b><span>Siswa aktif</span></div>
            <div><b>24</b><span>Rombel</span></div>
            <div><b>61</b><span>Guru</span></div>
          </div>
          <Baris av="AR" nama="Aisyah Rahmawati" ket="XI IPA 2 · NISN 0081234567" status="Aktif" />
          <Baris av="MF" nama="M. Fadil Akbar" ket="X Agama 1 · NISN 0089876543" status="Aktif" />
          <Baris av="NS" nama="Nadia Salsabila" ket="XII IPS 1 · NISN 0076543210" status="Mutasi" merah />
          <Baris nama="Surat Keterangan Aktif" ket="No. 112/TU/XII/2026" status="PDF" />
        </>
      )}
      {app.id === 'siaga' && (
        <>
          <div className="m-pindai">
            <svg viewBox="0 0 120 120" fill="none" strokeLinecap="round">
              <path d="M14 38V14h24M82 14h24v24M14 82v24h24M106 82v24H82" stroke="#CCFBF1" strokeWidth="5" />
              <ellipse cx="60" cy="58" rx="22" ry="27" stroke="#5EEAD4" strokeWidth="3" />
              <path d="M51 54h.01M69 54h.01" stroke="#5EEAD4" strokeWidth="6" />
              <path d="M52 70q8 6 16 0" stroke="#5EEAD4" strokeWidth="3" />
            </svg>
            <span className="m-garis-pindai" />
          </div>
          <Baris av="RH" nama="Rizky Hidayat" ket="Masuk 06.48 · Wajah cocok" status="Hadir" />
          <Baris av="SA" nama="Siti Aminah" ket="Masuk 07.21" status="Terlambat" merah />
          <Baris av="DP" nama="Dimas Prasetyo" ket="Surat dari orang tua" status="Izin" />
        </>
      )}
      {app.id === 'sakti' && (
        <>
          <div className="m-kpi">
            <div><b>Rp84 jt</b><span>Diterima bulan ini</span></div>
            <div><b>91%</b><span>Tagihan lunas</span></div>
            <div><b>Rp12 jt</b><span>Tabungan</span></div>
          </div>
          <Baris nama="SPP Desember" ket="Aisyah Rahmawati · XI IPA 2" status="Lunas" />
          <Baris nama="Daftar ulang" ket="M. Fadil Akbar · X Agama 1" status="Cicilan 2/3" merah />
          <Baris nama="Setoran tabungan" ket="Nadia Salsabila · XII IPS 1" status="Rp50.000" />
        </>
      )}
      {app.id === 'smart' && (
        <>
          <div className="m-baris">
            <div className="m-teks">
              <b>Matematika · Soal 7 dari 30</b>
            </div>
            <Timer />
          </div>
          <div className="m-soal">Jika f(x) = 2x² − 3x + 1, nilai f(3) adalah…</div>
          <div className="m-opsi">
            <div>A. 8</div>
            <div className="on">B. 10</div>
            <div>C. 12</div>
            <div>D. 14</div>
          </div>
          <div className="m-baris">
            <div className="m-teks">
              <span>Browser terkunci · 0 kali pindah tab</span>
            </div>
            <span className="m-pil">Aman</span>
          </div>
        </>
      )}
      <p className="m-catatan">Data contoh, bukan data siswa asli.</p>
    </div>
  )
}

export function PanelAplikasi() {
  const { panel, tutupPanel, dikunjungi } = useGame()
  const app = APLIKASI.find((a) => a.id === panel)

  useEffect(() => {
    if (!app) return
    bunyiDing()
    const tutup = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyF' || e.code === 'KeyE') {
        e.stopPropagation()
        tutupPanel()
      }
    }
    // tunda sedikit agar tombol F yang membuka panel tidak langsung menutupnya
    const t = setTimeout(() => window.addEventListener('keydown', tutup, true), 250)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', tutup, true)
    }
  }, [app, tutupPanel])

  if (!app) return null
  const urutan = APLIKASI.findIndex((a) => a.id === app.id) + 1

  return (
    <div className="panel-latar" onPointerDown={(e) => e.target === e.currentTarget && tutupPanel()}>
      <article className="panel" style={{ '--p1': app.gelap, '--p2': app.warna, '--p3': app.terang } as React.CSSProperties}>
        <button className="panel-tutup" onClick={tutupPanel} aria-label="Tutup">
          ✕
        </button>
        <div className="panel-kiri">
          <p className="panel-no">
            0{urutan} / 04 · {app.peran} · {app.tempat}
          </p>
          <div className="panel-judul">
            <img src={app.logo} alt="" />
            <div>
              <h2>{app.nama}</h2>
              <p>{app.panjang}</p>
            </div>
          </div>
          <p className="panel-inti">{app.inti}</p>
          <ul className="panel-fitur">
            {app.fitur.map((f, i) => (
              <li key={f} style={{ animationDelay: `${0.15 + i * 0.07}s` }}>
                <Centang />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <div className="panel-aksi">
            <a className="tombol-wa" href={waUrl(pesanWa(app))} target="_blank" rel="noreferrer">
              Tanya {app.singkat} lewat WhatsApp
            </a>
            <button className="tombol-kaca" onClick={tutupPanel}>
              Lanjut jelajah
            </button>
          </div>
          <p className="panel-progres">
            {RUANGMS.judul}: {Math.min(dikunjungi.length, 4)} dari 4 aplikasi dikunjungi
            <span className="titik-progres">
              {APLIKASI.map((a) => (
                <i key={a.id} className={dikunjungi.includes(a.id) ? 'on' : ''} style={{ background: dikunjungi.includes(a.id) ? a.warna : undefined }} />
              ))}
            </span>
          </p>
        </div>
        <div className="panel-kanan">
          <Layar app={app} />
          <div className="panel-andalan">
            {app.andalan.map(([j, d]) => (
              <div key={j}>
                <b>{j}</b>
                <span>{d}</span>
              </div>
            ))}
          </div>
        </div>
      </article>
    </div>
  )
}

export function Lencana() {
  const { lencana, tutupLencana } = useGame()
  useEffect(() => {
    if (lencana !== 'baru') return
    bunyiDing(true)
    const tutup = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'Enter') tutupLencana()
    }
    window.addEventListener('keydown', tutup)
    return () => window.removeEventListener('keydown', tutup)
  }, [lencana, tutupLencana])
  if (lencana !== 'baru') return null
  return (
    <div className="panel-latar">
      <article className="lencana">
        <div className="lencana-medali">
          <img src={RUANGMS.logo} alt="" />
        </div>
        <p className="panel-no">Lencana didapat</p>
        <h2>Satu Sumber Data</h2>
        <p className="panel-inti">
          Keempat aplikasi sudah kamu kunjungi. Ini intinya RuangMS: data siswa diisi sekali di SATRIA, lalu dipakai otomatis oleh absensi, keuangan, dan ujian. Lihat garis cahaya di lapangan sekolah.
        </p>
        <ul className="alur">
          {ALUR.map((a) => (
            <li key={a.dari + a.ke} style={{ '--c': a.warna } as React.CSSProperties}>
              <b>
                {a.dari} → {a.ke}
              </b>
              <span>{a.ket}</span>
            </li>
          ))}
        </ul>
        <div className="panel-aksi">
          <a className="tombol-wa" href={waUrl(pesanWa())} target="_blank" rel="noreferrer">
            Ingin RuangMS di sekolah Anda? Konsultasi via WhatsApp
          </a>
          <button className="tombol-kaca" onClick={tutupLencana}>
            Lanjut jelajah kota
          </button>
        </div>
      </article>
    </div>
  )
}
