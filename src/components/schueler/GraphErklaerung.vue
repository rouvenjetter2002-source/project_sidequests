<script setup lang="ts">
/* Erklärung zum Mitmachen für «Welcher Graph passt?» (Lernziel tv-3-4), im Stil von «Wie viele Hölzchen?» in Level 1.
   Karte 1: Das Kind wählt die Hölzchenzahl von Figur 2. Der Punkt fällt ins Gitter: Die Höhe ist die Hölzchenzahl.
   Karte 2: Das Kind wählt, wie viele Hölzchen von Figur zu Figur dazukommen. Die weiteren Punkte erscheinen mit Bögen und «+z»-Schildchen.
   Karte 3 («Jetzt du!»): Das Kind wählt den passenden Graphen zu einem Term.
   Zwei Versuche: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ErklaerungsGraphMitmach } from '../../api'
import { graphHoehe, graphOptionen, graphSvg } from '../../api/graph'
import { hoelzchenStart, hoelzchenZuwachs } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'

const props = defineProps<{ daten: ErklaerungsGraphMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const A = computed(() => hoelzchenZuwachs(props.daten.form))
const B = computed(() => hoelzchenStart(props.daten.form))
const wert = (n: number) => A.value * n + B.value
const hoehe = computed(() => graphHoehe([{ a: A.value, b: B.value }]))

/* Gitter (Karten 1 und 2) */
const L = 60, BR = 84, OBEN = 40, UNTEN = 268
const gx = (x: number) => L + x * BR
const gy = (y: number) => UNTEN - (y * (UNTEN - OBEN)) / hoehe.value
const yLinien = computed(() => Array.from({ length: hoehe.value / 5 }, (_, i) => (i + 1) * 5))

const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; gewaehlt: number | null }[]>([
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const punkte = ref<number[]>([]) // Figurnummern, die schon einen Punkt haben
const bogen = ref<number[]>([]) // Bogen von Figur i nach i+1
const fuehrung = ref<number | null>(null) // Figur, deren Höhenlinie gerade gezeigt wird
let alive = true
onBeforeUnmount(() => { alive = false })
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/* Auswahl pro Karte */
const zahlenWahl = computed<number[]>(() => {
  if (schritt.value === 0) {
    const y2 = wert(2), y1 = wert(1)
    const l = new Set([y2, y1, y2 + A.value, y2 - A.value > 0 && y2 - A.value !== y1 ? y2 - A.value : y2 + 2 * A.value])
    return [...l].sort((p, q) => p - q)
  }
  if (schritt.value === 1) {
    const l = new Set([A.value, A.value + 1, A.value + 2, A.value > 1 ? A.value - 1 : A.value + 3])
    return [...l].sort((p, q) => p - q)
  }
  return []
})
const optionen = computed(() => {
  const o = graphOptionen(props.daten.frage.a, props.daten.frage.b, props.daten.frage.v, true)
  const h = graphHoehe(o.map((x) => x.folge))
  const k = props.daten.frage.v % o.length
  const gedreht = [...o.slice(k), ...o.slice(0, k)]
  return gedreht.map((x) => ({ ...x, url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(graphSvg(x.folge, h))}`, richtig: x === o[0] }))
})
const richtigIndex = computed(() => optionen.value.findIndex((o) => o.richtig))

function endzustand() {
  if (schritt.value === 0) { punkte.value = [1, 2]; bogen.value = [] }
  else if (schritt.value === 1) { punkte.value = [1, 2, 3, 4, 5]; bogen.value = [1, 2, 3, 4] }
  fuehrung.value = null
}
watch(schritt, () => {
  laeuft.value = false
  fuehrung.value = null
  bogen.value = []
  punkte.value = schritt.value === 0 ? [1] : schritt.value === 1 ? [1, 2] : []
  if (schritt.value === 1) bogen.value = [1]
  if (stand.value.fertig !== 'offen') endzustand()
}, { immediate: true })

async function auswahlZahl(w: number) {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen' || schritt.value === 2) return
  const mein = schritt.value
  const soll = mein === 0 ? wert(2) : A.value
  s.gewaehlt = w
  if (w === soll) {
    s.fertig = 'richtig'
    s.meldung = ''
    await abspielen(mein)
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.meldung = ''
    s.gewaehlt = soll
    await abspielen(mein)
    return
  }
  s.meldung = mein === 0
    ? (w === wert(1) ? `Figur 2 hat mehr Hölzchen als Figur 1 (${wert(1)}). Zähle die neuen dazu.` : `Figur 1 hat ${wert(1)} Hölzchen. Zähle in Figur 2 die neuen dazu.`)
    : `Figur 1 hat ${wert(1)} Hölzchen, Figur 2 hat ${wert(2)}. Was ist der Unterschied?`
}
async function abspielen(mein: number) {
  laeuft.value = true
  await warte(250)
  if (mein === 0) {
    fuehrung.value = 2
    await warte(700)
    if (!alive || schritt.value !== mein) return
    punkte.value = [1, 2]
    await warte(800)
    fuehrung.value = null
  } else {
    bogen.value = [1]
    await warte(600)
    for (let n = 3; n <= 5; n++) {
      if (!alive || schritt.value !== mein) return
      punkte.value = [...punkte.value, n]
      await warte(450)
      if (!alive || schritt.value !== mein) return
      bogen.value = [...bogen.value, n - 1]
      await warte(650)
    }
  }
  if (alive && schritt.value === mein) laeuft.value = false
}
async function auswahlGraph(i: number) {
  const s = stand.value
  if (schritt.value !== 2 || laeuft.value || s.fertig !== 'offen') return
  s.gewaehlt = i
  if (i === richtigIndex.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    laeuft.value = true
    await warte(900)
    if (alive && schritt.value === 2) laeuft.value = false
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.meldung = ''
    s.gewaehlt = richtigIndex.value
    laeuft.value = true
    await warte(1100)
    if (alive && schritt.value === 2) laeuft.value = false
    return
  }
  s.meldung = optionen.value[i].fehler.replace(/ Es kommen immer \d+ dazu\./, '')
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Punkt im Gitter', 'Immer gleich viel mehr', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    if (s.fertig === 'offen') return `Figur 1 hat ${wert(1)} Hölzchen. Sein Punkt liegt auf der Höhe ${wert(1)}. Wie viele Hölzchen hat Figur 2?`
    return `Figur 2 hat ${wert(2)} Hölzchen.\nSein Punkt liegt auf der Höhe ${wert(2)}.`
  }
  if (schritt.value === 1) {
    if (s.fertig === 'offen') return 'Wie viele Hölzchen kommen von Figur zu Figur dazu?'
    return `Es kommen immer ${A.value} dazu.\nDie Punkte steigen immer gleich viel.`
  }
  const f = props.daten.frage
  if (s.fertig === 'offen') return `Welcher Graph gehört zur Folge ${f.a}n+${f.b}?`
  return `Figur 1 hat ${f.a + f.b} Hölzchen. Dann kommen immer ${f.a} dazu.`
})
const aufforderung = computed(() => (schritt.value === 2 ? 'Tippe auf einen Graphen.' : 'Wähle eine Zahl.'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

const sperreRuft = ref(false)
const weiterVersteckt = ref(false)
function zurueck() {
  if (schritt.value > 0) schritt.value -= 1
}
function weiter() {
  if (!geschafft.value) {
    sperreRuft.value = false
    nextTick(() => { sperreRuft.value = true; setTimeout(() => { sperreRuft.value = false }, 900) })
    return
  }
  if (letzte.value) {
    emit('fertig')
    return
  }
  weiterVersteckt.value = true
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
}
const bogenPfad = (i: number) => {
  const x0 = gx(i), x1 = gx(i + 1), y0 = gy(wert(i)) - 12, y1 = gy(wert(i + 1)) - 12
  return `M ${x0} ${y0} Q ${(x0 + x1) / 2 - 14} ${Math.min(y0, y1) - 34} ${x1} ${y1}`
}
const pilleXY = (i: number) => ({ x: (gx(i) + gx(i + 1)) / 2 - 16, y: Math.min(gy(wert(i)), gy(wert(i + 1))) - 52 })
</script>

<template>
  <div class="er">
    <div class="er__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt + 1} von ${ANZAHL}`">
        <li v-for="i in ANZAHL" :key="i" class="punkt" :class="{ 'punkt--jetzt': i - 1 === schritt, 'punkt--da': i - 1 < schritt }" />
      </ol>
    </div>

    <div :key="schritt" class="er__karte" :class="{ 'er__karte--weg': weiterVersteckt }" aria-live="polite">
      <div class="er__text">
        <div class="er__titel"><span class="nr">{{ schritt + 1 }}</span>{{ titel }}</div>
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': geloest }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + stand.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="strahlfeld">
          <template v-if="schritt < 2">
            <div class="figreihe">
              <div v-for="n in 2" :key="n" class="figreihe__fig" :style="{ left: `${(gx(n) / 540) * 100}%` }">
                <HoelzchenFigur :form="daten.form" :figur="n" :breite="n === 1 ? 52 : 74" />
                <span class="figreihe__name">Figur {{ n }}</span>
              </div>
            </div>
            <div class="gitterbox">
              <svg class="gitter" viewBox="0 0 540 316" role="img" aria-label="Gitter mit Punkten: rechts die Figurnummer, oben die Hölzchenzahl">
                <line v-for="x in 5" :key="`gx${x}`" :x1="gx(x)" :x2="gx(x)" :y1="OBEN" :y2="UNTEN" class="raster" />
                <line v-for="y in yLinien" :key="`gy${y}`" :x1="L" :x2="gx(5)" :y1="gy(y)" :y2="gy(y)" class="raster" />
                <line :x1="L" :x2="L" :y1="OBEN" :y2="UNTEN" class="achse" />
                <line :x1="L" :x2="gx(5)" :y1="UNTEN" :y2="UNTEN" class="achse" />
                <text v-for="x in 5" :key="`tx${x}`" :x="gx(x)" :y="UNTEN + 26" class="zahl" text-anchor="middle">{{ x }}</text>
                <text v-for="y in yLinien" :key="`ty${y}`" :x="L - 10" :y="gy(y) + 6" class="zahl" text-anchor="end">{{ y }}</text>
                <text :x="gx(5)" :y="UNTEN + 50" class="achsname" text-anchor="end">Figur</text>
                <text x="8" :y="OBEN - 20" class="achsname" text-anchor="start">Hölzchen</text>
                <g v-if="fuehrung !== null" :key="`f${fuehrung}`" class="fuehrung">
                  <line :x1="L" :x2="gx(fuehrung)" :y1="gy(wert(fuehrung))" :y2="gy(wert(fuehrung))" class="fuehrlinie" />
                  <line :x1="gx(fuehrung)" :x2="gx(fuehrung)" :y1="UNTEN" :y2="gy(wert(fuehrung))" class="fuehrlinie" />
                </g>
                <g v-for="i in bogen" :key="`b${i}`">
                  <path :d="bogenPfad(i)" class="bogen bogen--neu" pathLength="1" fill="none" />
                  <g class="pille"><rect :x="pilleXY(i).x" :y="pilleXY(i).y" width="52" height="32" rx="11" class="pille__form" /><text :x="pilleXY(i).x + 26" :y="pilleXY(i).y + 23" class="pille__zahl" text-anchor="middle">+{{ A }}</text></g>
                </g>
                <circle v-for="n in punkte" :key="`p${n}`" :cx="gx(n)" :cy="gy(wert(n))" r="11" class="gpunkt" />
              </svg>
            </div>
            <div class="aktion">
              <div class="wahl">
                <button
                  v-for="w in zahlenWahl" :key="w" type="button" class="wahl__knopf"
                  :class="{ 'wahl__knopf--ok': stand.gewaehlt === w && stand.fertig !== 'offen', 'wahl__knopf--falsch': stand.gewaehlt === w && stand.fertig === 'offen' }"
                  :disabled="laeuft || stand.fertig !== 'offen'" @click="auswahlZahl(w)"
                >{{ w }}</button>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="graphwahl">
              <button
                v-for="(o, i) in optionen" :key="i" type="button" class="graphkachel"
                :class="{ 'graphkachel--ok': stand.fertig !== 'offen' && i === richtigIndex, 'graphkachel--blass': stand.fertig !== 'offen' && i !== richtigIndex, 'graphkachel--falsch': stand.fertig === 'offen' && stand.gewaehlt === i }"
                :disabled="laeuft || stand.fertig !== 'offen'" :aria-label="`Graph ${i + 1}`" @click="auswahlGraph(i)"
              >
                <img :src="o.url" alt="" />
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>

    <div class="er__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="er__sperre" :class="{ 'er__sperre--ruft': sperreRuft }">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :aria-disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ letzte ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.er { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.er__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.er h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.er__karte { display: flex; flex-direction: column; gap: 8px; padding: 4px 0; animation: karte-rein 0.35s ease-out; }
.er__karte--weg { opacity: 0; }
.er__text { width: 100%; min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); }
.er__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 17px; font-weight: 800; animation: nr-pop 0.4s ease-out; }
.er__satz { margin: 0; min-height: 68px; font-size: 24px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; white-space: pre-line; overflow-wrap: anywhere; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__melde { min-height: 0; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 520px; }
.strahlfeld { width: min(680px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.strahlbox { position: relative; width: min(620px, 100%); aspect-ratio: 520 / 330; }
.strahl { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.strahl__figur { position: absolute; top: 0; height: 40%; translate: -50% 0; display: flex; align-items: flex-end; justify-content: center; }
.fig-rein { animation: fig-rein 0.4s ease-out both; }
.hopser { fill: var(--aufg-antwort-a-1); stroke: #fff; stroke-width: 3; filter: drop-shadow(0 3px 3px rgba(0, 0, 0, 0.5)); }
.hopser__ring { fill: var(--aufg-faerbe-hover); }
.landung { fill: none; stroke: var(--aufg-antwort-a-1); stroke-width: 5; transform-box: fill-box; transform-origin: center; animation: landung 0.7s ease-out both; }
.ende--zahl { transform-origin: 0 0; animation: zahl-pop 0.3s ease-out; }
.achse { stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; }
.strich { stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.bogen { stroke: var(--aufg-antwort-a-1); stroke-width: 5; stroke-linecap: round; stroke-dasharray: 1 1; }
.pfeil { fill: var(--aufg-antwort-a-1); }
.pille { transform-box: fill-box; transform-origin: center; animation: pille-pop 0.45s cubic-bezier(0.2, 1.5, 0.4, 1) both; }
.pille__form { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); stroke-width: 2; }
.pille__zahl { fill: var(--aufg-knopf-text); font-size: 26px; font-weight: 800; }
.ende { fill: var(--aufg-frage-text); font-size: 30px; font-weight: 800; }
.ende--frage { fill: var(--aufg-gold-text); opacity: 0.6; }
.s__figur { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }

.eingabe { width: 96px; height: 78px; box-sizing: border-box; text-align: center; font: inherit; font-size: 48px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--strahl { position: absolute; translate: -50% -50%; width: 92px; height: 42px; font-size: 30px; border-radius: 10px; }
.fragebox { position: absolute; translate: -50% 0; display: grid; place-items: center; box-sizing: border-box; border: 3px dashed var(--aufg-gold-rand); border-radius: 14px; color: var(--aufg-gold-text); font-size: 38px; font-weight: 800; opacity: 0.8; }
.wahl { display: flex; gap: 12px; }
.wahl__knopf { min-width: 72px; height: 56px; padding: 0 14px; border: 0; border-radius: 14px; font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.wahl__knopf:disabled { cursor: default; }
.wahl__knopf--ok { background: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.wahl__knopf--falsch { opacity: 0.45; animation: wackeln 0.45s ease-in-out; }
.bogen--neu { stroke-dashoffset: 1; animation: zeichnen 0.45s ease-out forwards; }
@keyframes zeichnen { to { stroke-dashoffset: 0; } }
.aktion { min-height: 56px; display: flex; align-items: center; justify-content: center; gap: 14px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen { flex: none; height: 56px; min-width: 120px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.sprung { font-size: 28px; font-weight: 800; }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.pruefen:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
.weiter[aria-disabled="true"] { cursor: not-allowed; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes fig-rein { from { opacity: 0; transform: translateY(10px); } }
@keyframes pille-pop { from { opacity: 0; transform: scale(0.3); } }
@keyframes zahl-pop { 0% { transform: scale(0.5); } 60% { transform: scale(1.3); } }
@keyframes landung { from { opacity: 1; transform: scale(0.4); } to { opacity: 0; transform: scale(2.6); } }
@keyframes band-rein { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__meldung, .pille, .fig-rein, .ende--zahl, .landung { animation: none; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .eingabe { width: 84px; height: 66px; font-size: 40px; }
  .eingabe--strahl { width: 58px; height: 36px; font-size: 24px; }
  .er__buehne { min-height: 352px; }
  .wahl { gap: 8px; }
  .wahl__knopf { min-width: 58px; height: 52px; font-size: 24px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}

.termband { min-height: 64px; display: flex; align-items: center; justify-content: center; gap: 0; font-size: 46px; font-weight: 800; color: var(--aufg-frage-text); }
.tb { display: inline-block; animation: zahl-pop 0.45s ease-out both; }
.tb--b { color: var(--aufg-antwort-a-1); }
.tb--leer { opacity: 0.35; animation: none; }
.feldzeile { display: flex; align-items: center; justify-content: center; gap: 14px; }
.eingabe--term { width: 190px; height: 56px; font-size: 32px; }
@media (max-width: 760px) { .termband { font-size: 38px; min-height: 54px; } .eingabe--term { width: 150px; height: 52px; font-size: 28px; } }

.figbox { height: 150px; width: 100%; display: flex; align-items: flex-end; justify-content: center; }
.termband--gross { font-size: 58px; gap: 10px; min-height: 80px; }
.tb--still { animation: none; }
.tb--erg { color: var(--aufg-richtig); }
.tb-n { font: inherit; font-size: inherit; font-weight: 800; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); border: 0; border-radius: 14px; box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); min-width: 64px; padding: 0 14px; cursor: pointer; animation: puls 1.1s ease-in-out infinite; }
.strahl__figur--ziel { top: 0; }
@keyframes puls { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.15); } }
@media (max-width: 760px) { .termband--gross { font-size: 44px; min-height: 64px; } .figbox { height: 120px; } }

.figreihe { position: relative; width: min(560px, 100%); height: 96px; }
.figreihe__fig { position: absolute; bottom: 0; translate: -50% 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; }
.figreihe__name { font-size: 16px; font-weight: 700; color: var(--aufg-text-klein); }
.gitterbox { width: min(560px, 100%); aspect-ratio: 540 / 316; }
.gitter { width: 100%; height: 100%; overflow: visible; }
.raster { stroke: var(--aufg-gold-hinter); stroke-width: 2; opacity: 0.6; }
.zahl { fill: var(--aufg-frage-text); font-size: 20px; font-weight: 700; }
.achsname { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }
.gpunkt { fill: var(--aufg-gold-1); stroke: var(--aufg-gold-kante); stroke-width: 3; transform-box: fill-box; transform-origin: center; animation: tropf 0.5s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
.fuehrlinie { stroke: var(--aufg-antwort-a-1); stroke-width: 3; stroke-dasharray: 8 7; animation: band-rein 0.4s ease-out both; }
@keyframes tropf { from { opacity: 0; transform: translateY(-46px) scale(0.6); } }
.graphwahl { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: min(460px, 100%); }
.graphkachel { padding: 6px; border: 3px solid var(--aufg-gold-rand); border-radius: 16px; background: #fff; cursor: pointer; transition: opacity 0.4s, transform 0.3s; }
.graphkachel img { display: block; width: 100%; height: auto; }
.graphkachel:disabled { cursor: default; }
.graphkachel--ok { border-color: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.graphkachel--blass { opacity: 0.3; transform: scale(0.96); }
.graphkachel--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
@media (max-width: 760px) { .figreihe { height: 66px; } .figreihe__fig { scale: 0.8; transform-origin: bottom center; } .graphwahl { gap: 10px; } .strahlfeld { gap: 8px; } }
@media (prefers-reduced-motion: reduce) { .gpunkt, .fuehrlinie { animation: none; } }
</style>
