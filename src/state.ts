import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Mode = 'muka' | 'main'

interface StatusGame {
  mode: Mode
  suara: boolean
  setMode: (m: Mode) => void
  toggleSuara: () => void
}

export const useGame = create<StatusGame>()(
  persist(
    (set) => ({
      mode: 'muka',
      suara: true,
      setMode: (mode) => set({ mode }),
      toggleSuara: () => set((s) => ({ suara: !s.suara })),
    }),
    { name: 'kampung-zuhri', partialize: (s) => ({ suara: s.suara }) },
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
