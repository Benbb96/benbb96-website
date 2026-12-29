let ctx: AudioContext | undefined
let voice: SpeechSynthesisVoice | undefined
let enabled = true
let muted = false
const synth = 'speechSynthesis' in window ? window.speechSynthesis : undefined

// Android écrit parfois « fr_FR ».
const langOf = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()

function findVoice() {
  // L'accent de France d'abord, puis une voix locale, qui marche hors ligne.
  const score = (v: SpeechSynthesisVoice) => (langOf(v) === 'fr-fr' ? 2 : 0) + (v.localService ? 1 : 0)
  voice = synth?.getVoices()
    .filter((v) => langOf(v).startsWith('fr'))
    .sort((a, b) => score(b) - score(a))[0]
}
findVoice()
synth?.addEventListener?.('voiceschanged', findVoice)

export const setVoice = (on: boolean) => { enabled = on; if (!on) synth?.cancel() }
/** Coupe tout : la voix et les bruitages. */
export const setMuted = (on: boolean) => { muted = on; if (on) synth?.cancel() }
export const hasVoice = () => !!voice
/** Sans voix française, les jeux écrivent la consigne au lieu de la dire. */
export const canSpeak = () => enabled && !muted && !!voice

export function speak(text: string) {
  if (!synth || !canSpeak()) return
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.voice = voice!
  u.lang = voice!.lang.replace('_', '-')
  u.rate = 0.9
  u.pitch = 1.1
  synth.speak(u)
}
export const hush = () => synth?.cancel()

function tone(freq: number, at: number, length: number, type: OscillatorType, volume: number, to = freq) {
  if (muted) return
  ctx ??= new AudioContext()
  void ctx.resume()
  const t = ctx.currentTime + at
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + length)
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + length)
}
export const sfx = {
  pop: () => tone(700, 0, 0.12, 'triangle', 0.3, 160),
  good: () => [659, 880].forEach((f, i) => tone(f, i * 0.09, 0.5, 'sine', 0.2)),
  oops: () => tone(240, 0, 0.22, 'sine', 0.2, 170),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.12, 0.9, 'sine', 0.18)),
}
