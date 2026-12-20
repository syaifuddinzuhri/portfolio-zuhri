import { useGame } from '../state'

let ctx: AudioContext | null = null
function audio() {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** Dipanggil dari klik pengguna agar browser mengizinkan suara. */
export function bukaAudio() {
  audio()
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
