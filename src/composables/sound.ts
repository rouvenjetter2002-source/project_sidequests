/* Sound-Pakete: spielt die kurzen Töne «richtig», «falsch» und «Stern» aus src/assets/sounds/<paket>.
   Mit jeder richtigen Antwort in Folge steigt der Ton (Stufe 1 bis 6). */
import { ref } from 'vue'

const dateien = import.meta.glob<string>('../assets/sounds/*/*.mp3', { eager: true, query: '?url', import: 'default' })
type Ton = `richtig-${number}` | 'falsch' | 'stern'
export type Antwort = 'richtig' | 'spaeter' | 'falsch'
export const STUFEN = 6
const adresse = (paket: string, ton: Ton): string | undefined => dateien[`../assets/sounds/${paket}/${ton}.mp3`]
/* Geräusche der Stern-Effekte (Feuerwerk knallt, Münzen klimpern); sie laufen gemischt mit der Stern-Melodie */
const geraeusche = import.meta.glob<string>('../assets/effekte/*.mp3', { eager: true, query: '?url', import: 'default' })
const geraeusch = (effekt: string): string | undefined => geraeusche[`../assets/effekte/${effekt}.mp3`]
export const hatGeraeusch = (effekt: string): boolean => geraeusch(effekt) !== undefined
export const hatSounds = (paket: string): boolean => adresse(paket, 'stern') !== undefined

/** Erlaubt die Lehrperson Sounds in der Klasse? (wird mit den Sperren geladen) */
export const soundsErlaubt = ref(true)

/* Schnell stumm schalten: gilt nur für dieses Gerät */
const STUMM = 'sidequests-ton-stumm'
function leseStumm(): boolean {
  try { return localStorage.getItem(STUMM) === '1' } catch { return false }
}
export const stumm = ref(leseStumm())
export function stummUmschalten() {
  stumm.value = !stumm.value
  if (stumm.value) stoppen()
  try { localStorage.setItem(STUMM, stumm.value ? '1' : '0') } catch { /* gilt dann nur bis zum Neuladen */ }
}

/** Welche Stufe kommt als Nächstes? «nachher» ist der Stand der Serie nach dieser Antwort. */
export function comboSchritt(vorher: number, antwort: Antwort): { ton: Ton; nachher: number } {
  if (antwort === 'falsch') return { ton: 'falsch', nachher: 0 }
  if (antwort === 'spaeter') return { ton: 'richtig-1', nachher: 0 }
  return { ton: `richtig-${Math.min(vorher + 1, STUFEN)}`, nachher: vorher + 1 }
}

/* ---------- Abspielen ---------- */
let ctx: AudioContext | null = null
let ausgang: GainNode | null = null
let effektAusgang: GainNode | null = null
const LAUTSTAERKE = 0.7
/* Mischung: Das Geräusch ist gut zu hören, die Melodie liegt etwas leiser darüber */
const MIT_EFFEKT = { melodie: 0.5, geraeusch: 0.75 }
const geladen = new Map<string, Promise<AudioBuffer | null>>()
let laufend: AudioBufferSourceNode[] = []
let laufenderEffekt: AudioBufferSourceNode | null = null
let auftrag = 0

function bereit(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  if (!ctx) {
    ctx = new AudioContext()
    ausgang = ctx.createGain()
    ausgang.gain.value = LAUTSTAERKE
    effektAusgang = ctx.createGain()
    effektAusgang.gain.value = MIT_EFFEKT.geraeusch
    /* Fängt laute Spitzen ab, wenn Melodie und Geräusch zusammenkommen */
    const bremse = ctx.createDynamicsCompressor()
    bremse.threshold.value = -6
    bremse.knee.value = 6
    bremse.ratio.value = 8
    bremse.attack.value = 0.002
    bremse.release.value = 0.15
    ausgang.connect(ctx.destination)
    effektAusgang.connect(bremse)
    bremse.connect(ctx.destination)
    /* Tablets geben den Ton erst nach einer Berührung frei */
    const wecken = () => { if (ctx?.state === 'suspended') void ctx.resume().catch(() => undefined) }
    window.addEventListener('pointerup', wecken, { passive: true })
    window.addEventListener('keydown', wecken)
  }
  return ctx
}

const lade = (paket: string, ton: Ton) => ladeDatei(adresse(paket, ton))
function ladeDatei(url: string | undefined): Promise<AudioBuffer | null> {
  const c = bereit()
  if (!url || !c) return Promise.resolve(null)
  let p = geladen.get(url)
  if (!p) {
    p = fetch(url).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)).catch(() => {
      geladen.delete(url)
      return null
    })
    geladen.set(url, p)
  }
  return p
}

function vorladen(paket: string) {
  for (let i = 1; i <= STUFEN; i++) void lade(paket, `richtig-${i}`)
  void lade(paket, 'falsch')
  void lade(paket, 'stern')
}

export function stoppen() {
  auftrag++
  for (const q of laufend) { q.onended = null; q.stop() }
  laufend = []
  laufenderEffekt?.stop()
  laufenderEffekt = null
  if (ausgang) ausgang.gain.value = LAUTSTAERKE
}

/** Geräusch zu einem Effekt, der jetzt beginnt. Es läuft zusammen mit der Melodie; kommt es etwas zu spät, setzt es mitten drin ein und passt zum Bild. */
async function spieleGeraeusch(effekt: string) {
  const c = bereit()
  if (!c || !effektAusgang || !ausgang || !hatGeraeusch(effekt)) return
  laufenderEffekt?.stop()
  laufenderEffekt = null
  const nr = auftrag
  const beginn = performance.now()
  ausgang.gain.setTargetAtTime(MIT_EFFEKT.melodie, c.currentTime, 0.05)
  try {
    const [ton] = await Promise.all([ladeDatei(geraeusch(effekt)), c.state === 'suspended' ? c.resume() : undefined])
    const spaet = (performance.now() - beginn) / 1000
    if (nr !== auftrag || !ton || spaet > 1.5) return
    const q = c.createBufferSource()
    q.buffer = ton
    q.connect(effektAusgang)
    q.start(0, spaet)
    laufenderEffekt = q
  } catch { /* ohne Geräusch geht es auch */ }
}

/** Spielt Töne zur angegebenen Zeit (Sekunden ab jetzt). Liefert die Dauer; 0, wenn nichts kommt. Fehler stören die Aufgabe nie. */
async function spiele(paket: string, folge: { ton: Ton; nach: number }[]): Promise<number> {
  const c = bereit()
  if (!c || !ausgang) return 0
  stoppen()
  const nr = auftrag
  const gefragt = performance.now()
  try {
    const [toene] = await Promise.all([Promise.all(folge.map((f) => lade(paket, f.ton))), c.state === 'suspended' ? c.resume() : undefined])
    /* Inzwischen etwas anderes gespielt, oder der Ton kam viel zu spät: nichts tun */
    if (nr !== auftrag || performance.now() - gefragt > 1500) return 0
    let ende = 0
    toene.forEach((ton, i) => {
      if (!ton || !ausgang) return
      const q = c.createBufferSource()
      q.buffer = ton
      q.connect(ausgang)
      q.start(c.currentTime + folge[i].nach)
      laufend.push(q)
      ende = Math.max(ende, folge[i].nach + ton.duration)
    })
    return ende
  } catch {
    return 0
  }
}

/* ---------- Für die Aufgabenseite ---------- */
let paketJetzt: string | null = null
let serie = 0
const still = () => !paketJetzt || stumm.value || !soundsErlaubt.value

/** Beginn einer Runde: welches Paket ist ausgerüstet? */
export function rundeBeginnt(paket: string | null, effekt: string | null = null) {
  stoppen()
  serie = 0
  paketJetzt = paket && hatSounds(paket) ? paket : null
  if (!soundsErlaubt.value) return
  if (paketJetzt) vorladen(paketJetzt)
  if (effekt) void effektVorladen(effekt)
}
export function antwortTon(antwort: Antwort) {
  const { ton, nachher } = comboSchritt(serie, antwort)
  serie = nachher
  if (!still()) void spiele(paketJetzt!, [{ ton, nach: 0 }])
}
export function sternTon() {
  if (!still()) void spiele(paketJetzt!, [{ ton: 'stern', nach: 0 }])
}

/** Lädt das Geräusch im Voraus, damit es genau mit dem Bild beginnt */
export async function effektVorladen(effekt: string): Promise<void> {
  if (soundsErlaubt.value && hatGeraeusch(effekt)) await ladeDatei(geraeusch(effekt))
}
/** Geräusch eines Effekts: auch ohne Sound-Paket zu hören, aber nicht, wenn der Ton aus oder von der Lehrperson gesperrt ist */
export function effektTon(effekt: string) {
  if (!stumm.value && soundsErlaubt.value) void spieleGeraeusch(effekt)
}

/* ---------- Anhören im Shop ---------- */
/** Paket, das im Shop gerade zu hören ist */
export const probeLaeuft = ref<string | null>(null)
let probeUhr = 0
export function probeStoppen() {
  window.clearTimeout(probeUhr)
  probeLaeuft.value = null
  stoppen()
}
/** Drei richtige Antworten, eine falsche, dann der Stern. Nochmals tippen stoppt. */
export async function probeUmschalten(paket: string) {
  const warAn = probeLaeuft.value === paket
  probeStoppen()
  if (warAn) return
  probeLaeuft.value = paket
  const dauer = await spiele(paket, [
    { ton: 'richtig-1', nach: 0 }, { ton: 'richtig-2', nach: 0.6 }, { ton: 'richtig-3', nach: 1.2 },
    { ton: 'falsch', nach: 2.1 }, { ton: 'stern', nach: 3.1 },
  ])
  if (probeLaeuft.value !== paket) return
  probeUhr = window.setTimeout(() => (probeLaeuft.value = null), dauer * 1000)
}
