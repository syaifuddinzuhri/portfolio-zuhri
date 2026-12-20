import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { URUTAN_WAKTU, type Waktu } from './dunia/suasana'

const ID_RUANGMS = ['satria', 'siaga', 'sakti', 'smart']
/** Jumlah aplikasi RuangMS yang sudah dikunjungi (titik rumah tidak dihitung). */
export const jumlahRuangMS = (d: string[]) => d.filter((id) => ID_RUANGMS.includes(id)).length

type Mode = 'muka' | 'main'

interface StatusGame {
  mode: Mode
  suara: boolean
  /** Panel aplikasi RuangMS yang sedang terbuka. */
  panel: string | null
  /** Titik RuangMS yang sudah dikunjungi (disimpan). */
  dikunjungi: string[]
  /** Lencana "Satu Sumber Data": null = belum, 'baru' = perlu ditampilkan, 'sudah' = sudah dilihat. */
  lencana: null | 'baru' | 'sudah'
  /** Suasana waktu: default ikut jam perangkat; pilihan manual hanya berlaku selama halaman terbuka. */
  waktu: Waktu
  gantiWaktu: () => void
  setMode: (m: Mode) => void
  toggleSuara: () => void
  bukaPanel: (id: string) => void
  tutupPanel: () => void
  tutupLencana: () => void
}

export const useGame = create<StatusGame>()(
  persist(
    (set) => ({
      mode: 'muka',
      suara: true,
      panel: null,
      dikunjungi: [],
      lencana: null,
      waktu: 'auto',
      gantiWaktu: () => set((s) => ({ waktu: URUTAN_WAKTU[(URUTAN_WAKTU.indexOf(s.waktu) + 1) % URUTAN_WAKTU.length] })),
      setMode: (mode) => set({ mode }),
      toggleSuara: () => set((s) => ({ suara: !s.suara })),
      bukaPanel: (id) =>
        set((s) => ({ panel: id, dikunjungi: s.dikunjungi.includes(id) ? s.dikunjungi : [...s.dikunjungi, id] })),
      tutupPanel: () =>
        set((s) => ({ panel: null, lencana: s.lencana === null && jumlahRuangMS(s.dikunjungi) >= 4 ? 'baru' : s.lencana })),
      tutupLencana: () => set({ lencana: 'sudah' }),
    }),
    {
      name: 'kampung-zuhri',
      // waktu sengaja tidak disimpan: tiap kunjungan mulai lagi mengikuti jam perangkat
      partialize: (s) => ({ suara: s.suara, dikunjungi: s.dikunjungi, lencana: s.lencana === 'baru' ? null : s.lencana }),
      // abaikan pilihan waktu manual yang mungkin tersimpan dari versi lama
      merge: (simpan, kini) => ({ ...kini, ...(simpan as Partial<StatusGame>), waktu: kini.waktu }),
    },
  ),
)

/** Data per-frame yang dibaca HUD, peta mini, dan bayangan tanpa memicu render React. */
export const telemetri = {
  kecepatan: 0,
  x: 0,
  z: 0,
  arah: 0, // arah hadap pemain
  yawKamera: 0,
  naik: true, // sedang naik motor
  motorX: 0,
  motorZ: 0,
  petunjuk: '',
  siap: false, // kontrol sudah aktif (transisi intro selesai)
}
