import { useGame } from '../state'

let ctx: AudioContext | null = null
function audio() {
  ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  if (ctx.state !== 'running') void ctx.resume()
  return ctx
}

/** WAV hening 0,1 dtk; diputar lewat <audio> agar iPhone memakai jalur "playback" (tetap bunyi walau sakelar senyap aktif). */
function wavHening() {
  const n = 4410
  const buf = new ArrayBuffer(44 + n * 2)
  const v = new DataView(buf)
  const tulis = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  tulis(0, 'RIFF')
  v.setUint32(4, 36 + n * 2, true)
  tulis(8, 'WAVEfmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, 44100, true)
  v.setUint32(28, 88200, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  tulis(36, 'data')
  v.setUint32(40, n * 2, true)
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}

let elHening: HTMLAudioElement | null = null
let pemantau = false

/** Dipanggil dari sentuhan/klik pengguna agar browser (terutama di HP) mengizinkan suara. */
export function bukaAudio() {
  // Safari 16.4+: minta jalur audio "playback" agar tidak ikut dibisukan sakelar senyap
  const sesi = (navigator as unknown as { audioSession?: { type: string } }).audioSession
  if (sesi) sesi.type = 'playback'
  const a = audio()
  // bunyi hening sesaat membuka kunci audio di iOS lama
  const b = a.createBuffer(1, 1, 22050)
  const s = a.createBufferSource()
  s.buffer = b
  s.connect(a.destination)
  s.start(0)
  if (!elHening) {
    elHening = new Audio(wavHening())
    elHening.loop = true
    elHening.volume = 0.01
    elHening.setAttribute('playsinline', '')
  }
  void elHening.play().catch(() => {})

  // HP sering menidurkan audio (pindah tab, layar mati): bangunkan lagi di sentuhan berikutnya
  if (!pemantau) {
    pemantau = true
    const bangun = () => {
      if (ctx && ctx.state !== 'running') void ctx.resume()
      if (elHening?.paused && useGame.getState().suara) void elHening.play().catch(() => {})
    }
    for (const ev of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(ev, bangun, { passive: true })
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') bangun()
    })
  }
}

/** Klakson motor "tin-tin" sintetis. */
export function bunyiKlakson() {
  if (!useGame.getState().suara) return
  const a = audio()
  const t = a.currentTime
  for (const mulai of [0, 0.2]) {
    const g = a.createGain()
    g.gain.setValueAtTime(0, t + mulai)
    g.gain.linearRampToValueAtTime(0.12, t + mulai + 0.01)
    g.gain.setValueAtTime(0.12, t + mulai + 0.13)
    g.gain.linearRampToValueAtTime(0, t + mulai + 0.17)
    const f = a.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 2200
    g.connect(f).connect(a.destination)
    for (const hz of [415, 523]) {
      const o = a.createOscillator()
      o.type = 'square'
      o.frequency.value = hz
      o.connect(g)
      o.start(t + mulai)
      o.stop(t + mulai + 0.19)
    }
  }
}

/** Bunyi "klik" sakelar senter. */
export function bunyiSenter(nyala: boolean) {
  if (!useGame.getState().suara) return
  const a = audio()
  const t = a.currentTime
  const g = a.createGain()
  g.gain.setValueAtTime(0.09, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
  g.connect(a.destination)
  const o = a.createOscillator()
  o.type = 'square'
  o.frequency.setValueAtTime(nyala ? 1900 : 1300, t)
  o.frequency.exponentialRampToValueAtTime(nyala ? 900 : 600, t + 0.04)
  o.connect(g)
  o.start(t)
  o.stop(t + 0.06)
}

let mesin: { o1: OscillatorNode; o2: OscillatorNode; lfo: OscillatorNode; filter: BiquadFilterNode; gain: GainNode } | null = null

function buatMesin(a: AudioContext) {
  const o1 = a.createOscillator()
  const o2 = a.createOscillator()
  const lfo = a.createOscillator()
  const lfoGain = a.createGain()
  const filter = a.createBiquadFilter()
  const gain = a.createGain()
  o1.type = 'sawtooth'
  o2.type = 'square'
  lfo.type = 'sine'
  lfo.frequency.value = 22
  lfoGain.gain.value = 0.35
  filter.type = 'lowpass'
  filter.frequency.value = 500
  filter.Q.value = 3
  gain.gain.value = 0
  // modulasi amplitudo memberi kesan "brebet" mesin satu silinder
  const am = a.createGain()
  am.gain.value = 0.65
  lfo.connect(lfoGain).connect(am.gain)
  o1.connect(am)
  o2.connect(am)
  am.connect(filter).connect(gain).connect(a.destination)
  o1.start()
  o2.start()
  lfo.start()
  return { o1, o2, lfo, filter, gain }
}

/** v < 0: mesin mati. v >= 0: kecepatan motor (m/dtk). */
export function suaraMesin(v: number, gas: number) {
  if (!ctx) return
  const nyala = v >= 0 && useGame.getState().suara
  if (!mesin) {
    if (!nyala) return
    mesin = buatMesin(ctx)
  }
  const t = ctx.currentTime
  const rpm = 38 + v * 5.2 + Math.max(0, gas) * 14
  mesin.o1.frequency.setTargetAtTime(rpm, t, 0.08)
  mesin.o2.frequency.setTargetAtTime(rpm * 0.5, t, 0.08)
  mesin.lfo.frequency.setTargetAtTime(rpm * 0.5, t, 0.08)
  mesin.filter.frequency.setTargetAtTime(380 + v * 45 + Math.max(0, gas) * 300, t, 0.1)
  mesin.gain.gain.setTargetAtTime(nyala ? 0.05 + Math.min(v, 20) * 0.0025 + Math.max(0, gas) * 0.02 : 0, t, 0.15)
}

/** Bunyi "ding" saat panel dibuka; versi meriah untuk lencana. */
export function bunyiDing(meriah = false) {
  if (!useGame.getState().suara || !ctx) return
  const a = audio()
  const t = a.currentTime
  const nada = meriah ? [523, 659, 784, 1047] : [880, 1318]
  nada.forEach((hz, i) => {
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = 'sine'
    o.frequency.value = hz
    const mulai = t + i * (meriah ? 0.11 : 0.08)
    g.gain.setValueAtTime(0, mulai)
    g.gain.linearRampToValueAtTime(0.12, mulai + 0.01)
    g.gain.exponentialRampToValueAtTime(0.001, mulai + (meriah ? 0.7 : 0.45))
    o.connect(g).connect(a.destination)
    o.start(mulai)
    o.stop(mulai + 0.8)
  })
}
