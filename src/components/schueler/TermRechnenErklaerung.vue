<script setup lang="ts">
/* Erklärung zum Mitmachen für «Mit dem Term rechnen» (Lernziel tv-3-3), im gleichen Stil wie «Wie viele Hölzchen?» in Level 1.
   Karte 1 («Zahl einsetzen»): Das Kind tippt auf das n im Term. Die Figurnummer ersetzt es. Dann tippt es die Hölzchenzahl. Danach erscheint die Figur.
   Karte 2 («Figur finden»): Das Kind wählt die Schritte rückwärts: zuerst «−b» (der Rest liegt nicht in Blöcken), dann «÷a» (Blöcke zählen).
   Karte 3 («Jetzt du!»): andere Folge. Das Kind tippt die Figurnummer. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung.
   «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ErklaerungsTermRechnenMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenStart, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'

const props = defineProps<{ daten: ErklaerungsTermRechnenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const form = computed<HoelzchenForm>(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const a = computed(() => hoelzchenZuwachs(form.value))
const b = computed(() => hoelzchenStart(form.value))
const N = computed(() => (schritt.value === 2 ? props.daten.frage.figur : props.daten.figur))
const H = (m: number) => hoelzchenAnzahl(form.value, m)
const G = computed(() => H(N.value))
const term = computed(() => `${a.value}n+${b.value}`)

/* Zustand */
const eingesetzt = ref(false) // Karte 1: n ist ersetzt
const bandStufe = ref(0) // Karten 2 und 3: 0 nur Start, 1 Rest abgezogen, 2 Blöcke gezählt
const zeigeFigur = ref(false)
const werte = ref(['', '', ''])
const eingabe = ref('')
const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }[]>([
  { fehler: 0, fertig: 'offen', meldung: '' },
  { fehler: 0, fertig: 'offen', meldung: '' },
  { fehler: 0, fertig: 'offen', meldung: '' },
])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const punktPos = ref<{ x: number; y: number } | null>(null)
let alive = true
onBeforeUnmount(() => { alive = false })
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

function endzustand() {
  eingesetzt.value = true
  bandStufe.value = 2
  zeigeFigur.value = true
  werte.value = [String(G.value), String(G.value - b.value), String(N.value)]
}
watch(schritt, () => {
  laeuft.value = false
  punktPos.value = null
  eingabe.value = ''
  eingesetzt.value = false
  bandStufe.value = 0
  zeigeFigur.value = false
  werte.value = [String(G.value), '', '']
  /* Karte schon gelöst (zum Beispiel nach «Zurück»): Endzustand sofort zeigen, ohne Animation */
  if (stand.value.fertig !== 'offen') {
    endzustand()
    eingabe.value = schritt.value === 0 ? String(G.value) : schritt.value === 2 ? String(N.value) : ''
  }
}, { immediate: true })

/* Strahl für die Karten 2 und 3 */
const SPR = 190
const SY = 240
const x = (i: number) => 260 - SPR + i * SPR
const bogen = (i: number) => `M ${x(i)} ${SY - 8} Q ${(x(i) + x(i + 1)) / 2} ${SY - 80} ${x(i + 1)} ${SY - 9}`
async function huepfe(von: number, nach: number, ms: number, mein: number) {
  const x0 = x(von), x1 = x(nach), cx = (x0 + x1) / 2
  const t0 = performance.now()
  await new Promise<void>((fertig) => {
    const f = (jetzt: number) => {
      if (!alive || schritt.value !== mein) return fertig()
      const p = Math.min(1, (jetzt - t0) / ms)
      const t = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      const u = 1 - t
      punktPos.value = { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * (SY - 8) + 2 * u * t * (SY - 80) + t * t * (SY - 9) }
      if (p < 1) requestAnimationFrame(f)
      else fertig()
    }
    requestAnimationFrame(f)
  })
  punktPos.value = null
}
/** Schritt 1: der Rest wird abgezogen. Die Zahl zählt herunter. */
async function restAbziehen(mein: number) {
  await huepfe(0, 1, 800, mein)
  if (!alive || schritt.value !== mein) return
  bandStufe.value = 1
  for (let w = G.value; w >= G.value - b.value; w--) {
    werte.value[1] = String(w)
    await warte(330)
    if (!alive || schritt.value !== mein) return
  }
}
/** Schritt 2: Blöcke zählen. Die Zahl zählt hoch, dann erscheint die Figur. */
async function bloeckeZaehlen(mein: number) {
  await huepfe(1, 2, 800, mein)
  if (!alive || schritt.value !== mein) return
  bandStufe.value = 2
  for (let k = 1; k <= N.value; k++) {
    werte.value[2] = String(k)
    await warte(Math.max(120, Math.min(300, 1500 / N.value)))
    if (!alive || schritt.value !== mein) return
  }
  zeigeFigur.value = true
  await warte(600)
}
async function ganzeLoesung() {
  const mein = schritt.value
  laeuft.value = true
  await warte(300)
  if (bandStufe.value < 1) await restAbziehen(mein)
  if (!alive || schritt.value !== mein) return
  await warte(300)
  await bloeckeZaehlen(mein)
  if (alive && schritt.value === mein) laeuft.value = false
}

/* Karte 1 */
async function einsetzen() {
  if (schritt.value !== 0 || eingesetzt.value) return
  eingesetzt.value = true
}
function nurZiffern(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 3)
  eingabe.value = el.value
}
async function zeigeLoesungKarte1() {
  const mein = schritt.value
  laeuft.value = true
  await warte(300)
  zeigeFigur.value = true
  await warte(700)
  if (alive && schritt.value === mein) laeuft.value = false
}

/* Karte 2: Schritte wählen */
async function operation(op: 'minus' | 'geteilt') {
  const s = stand.value
  if (schritt.value !== 1 || laeuft.value || s.fertig !== 'offen') return
  const mein = schritt.value
  if (bandStufe.value === 0) {
    if (op === 'minus') {
      laeuft.value = true
      s.meldung = ''
      await restAbziehen(mein)
      if (alive && schritt.value === mein) laeuft.value = false
      return
    }
    s.fehler += 1
    if (s.fehler >= 2) {
      s.fertig = 'loesung'
      s.meldung = ''
      await ganzeLoesung()
      return
    }
    s.meldung = `Die ${b.value} einzelnen Hölzchen liegen nicht in Blöcken. Sie müssen zuerst weg.`
    return
  }
  if (op === 'minus') {
    s.meldung = 'Die einzelnen Hölzchen sind schon abgezogen. Jetzt kommen die Blöcke.'
    return
  }
  s.fertig = 'richtig'
  s.meldung = ''
  laeuft.value = true
  await bloeckeZaehlen(mein)
  if (alive && schritt.value === mein) laeuft.value = false
}

/* Karten 1 und 3: Eingabe prüfen */
function pruefen() {
  const s = stand.value
  if (s.fertig !== 'offen' || eingabe.value === '' || laeuft.value || schritt.value === 1) return
  const v = Number(eingabe.value)
  const soll = schritt.value === 0 ? G.value : N.value
  if (v === soll) {
    s.fertig = 'richtig'
    s.meldung = ''
    if (schritt.value === 0) zeigeLoesungKarte1()
    else ganzeLoesung()
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    eingabe.value = String(soll)
    s.fertig = 'loesung'
    s.meldung = ''
    if (schritt.value === 0) zeigeLoesungKarte1()
    else ganzeLoesung()
    return
  }
  if (schritt.value === 0) {
    s.meldung = v === a.value * N.value
      ? `Das +${b.value} gehört zu jeder Figur.`
      : v === a.value * N.value + N.value
        ? `Für n steht ${N.value}. Das +${b.value} bleibt ${b.value}.`
        : `Rechne zuerst ${a.value} ⋅ ${N.value}. Dann kommen ${b.value} dazu.`
  } else {
    s.meldung = v === G.value - b.value
      ? `${G.value - b.value} Hölzchen liegen in Blöcken zu ${a.value}. Gesucht ist die Zahl der Blöcke.`
      : Math.abs(v - N.value) === 1 && v > 0
        ? `Figur ${v} hätte ${H(v)} Hölzchen, nicht ${G.value}.`
        : `Ziehe zuerst die ${b.value} einzelnen Hölzchen ab. Verteile den Rest auf Blöcke zu ${a.value}.`
  }
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)

/* Figur */
const figMasse = computed(() => hoelzchenMasse(form.value, N.value))
const figBreite = computed(() => {
  const m = figMasse.value
  const ratio = (m.b * 64 + 36) / (m.h * 64 + 36)
  return Math.round(Math.min(schritt.value === 0 ? 420 : 170, (schritt.value === 0 ? 130 : 120) * ratio))
})

const titel = computed(() => (['Zahl einsetzen', 'Figur finden', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    if (!eingesetzt.value) return `Der Term ist ${term.value}. Tippe auf das n.`
    if (s.fertig === 'offen') return `Für n steht jetzt ${N.value}. Wie viele Hölzchen hat Figur ${N.value}?`
    return `${a.value} ⋅ ${N.value} + ${b.value} = ${G.value}\nFigur ${N.value} hat ${G.value} Hölzchen.`
  }
  if (schritt.value === 1) {
    if (bandStufe.value === 0) return `Eine Figur hat ${G.value} Hölzchen. Der Term ist ${term.value}. Welcher Schritt kommt zuerst?`
    if (bandStufe.value === 1) return `Jetzt liegen ${G.value - b.value} Hölzchen in Blöcken zu ${a.value}. Teile sie auf.`
    return `${G.value} − ${b.value} = ${G.value - b.value}\n${G.value - b.value} : ${a.value} = ${N.value}\nEs ist Figur ${N.value}.`
  }
  if (s.fertig === 'offen') return `Eine Figur hat ${G.value} Hölzchen. Der Term ist ${term.value}. Welche Figur ist das?`
  if (bandStufe.value < 2 || !zeigeFigur.value) return `Zuerst die ${b.value} einzelnen Hölzchen abziehen. Dann auf Blöcke zu ${a.value} verteilen.`
  return `${G.value} − ${b.value} = ${G.value - b.value}\n${G.value - b.value} : ${a.value} = ${N.value}\nEs ist Figur ${N.value}.`
})
const aufforderung = computed(() => (schritt.value === 0 ? (eingesetzt.value ? 'Tippe die Zahl ein und dann auf «Prüfen».' : 'Tippe auf das n.') : schritt.value === 1 ? 'Wähle den ersten Schritt.' : 'Tippe die Figur ein und dann auf «Prüfen».'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

const weiterVersteckt = ref(false)
function zurueck() {
  if (schritt.value > 0) schritt.value -= 1
}
const sperreRuft = ref(false)
function weiter() {
  if (!geschafft.value) {
    /* Gesperrter Knopf: der Hinweis daneben zeigt, was noch zu tun ist */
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
          <!-- Karte 1: Term mit antippbarem n, darunter die Figur -->
          <template v-if="schritt === 0">
            <div class="figbox">
              <HoelzchenFigur v-if="zeigeFigur" class="fig-rein" :form="form" :figur="N" :breite="figBreite" />
            </div>
            <div class="termband termband--gross" aria-live="polite">
              <span class="tb tb--still">{{ a }}</span>
              <button v-if="!eingesetzt" type="button" class="tb-n" aria-label="n antippen" @click="einsetzen">n</button>
              <template v-else>
                <span :key="'mal'" class="tb tb--b">⋅ {{ N }}</span>
              </template>
              <span class="tb tb--still">+ {{ b }}</span>
              <span v-if="stand.fertig !== 'offen'" :key="'erg'" class="tb tb--erg">= {{ G }}</span>
            </div>
            <div class="aktion">
              <div v-if="eingesetzt && stand.fertig === 'offen'" class="feldzeile">
                <input class="eingabe eingabe--term" :class="{ 'eingabe--falsch': stand.fehler > 0 }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" :value="eingabe" aria-label="Hölzchen" @input="nurZiffern" @keydown.enter.prevent="pruefen" />
                <button type="button" class="pruefen" :disabled="eingabe === ''" @click="pruefen">Prüfen</button>
              </div>
            </div>
          </template>

          <!-- Karten 2 und 3: Rechenband rückwärts -->
          <template v-else>
            <div class="termband" aria-live="polite"><span class="tb tb--still">{{ term }}</span></div>
            <div class="strahlbox">
              <svg class="strahl" viewBox="0 0 520 330" role="img" aria-hidden="true">
                <defs>
                  <marker id="tr-pfeil" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" class="pfeil" /></marker>
                </defs>
                <line x1="20" x2="500" :y1="SY" :y2="SY" class="achse" />
                <g v-if="bandStufe >= 1">
                  <path :d="bogen(0)" class="bogen bogen--neu" pathLength="1" marker-end="url(#tr-pfeil)" fill="none" />
                  <g class="pille"><rect :x="(x(0) + x(1)) / 2 - 34" :y="SY - 94" width="68" height="38" rx="12" class="pille__form" /><text :x="(x(0) + x(1)) / 2" :y="SY - 66" class="pille__zahl" text-anchor="middle">−{{ b }}</text></g>
                </g>
                <g v-if="bandStufe >= 2">
                  <path :d="bogen(1)" class="bogen bogen--neu" pathLength="1" marker-end="url(#tr-pfeil)" fill="none" />
                  <g class="pille"><rect :x="(x(1) + x(2)) / 2 - 34" :y="SY - 94" width="68" height="38" rx="12" class="pille__form" /><text :x="(x(1) + x(2)) / 2" :y="SY - 66" class="pille__zahl" text-anchor="middle">: {{ a }}</text></g>
                </g>
                <g v-if="punktPos">
                  <circle :cx="punktPos.x" :cy="punktPos.y" r="15" class="hopser__ring" />
                  <circle :cx="punktPos.x" :cy="punktPos.y" r="10" class="hopser" />
                </g>
                <g v-for="i in 3" :key="`t${i}`">
                  <line :x1="x(i - 1)" :x2="x(i - 1)" :y1="SY - 11" :y2="SY + 11" class="strich" />
                  <g v-if="werte[i - 1] !== ''" :transform="`translate(${x(i - 1)} ${SY + 46})`"><text :key="werte[i - 1]" x="0" y="0" class="ende ende--zahl" text-anchor="middle">{{ werte[i - 1] }}</text></g>
                  <text v-else :x="x(i - 1)" :y="SY + 46" class="ende ende--frage" text-anchor="middle">?</text>
                  <text :x="x(i - 1)" :y="SY + 80" class="s__figur" text-anchor="middle">{{ ['Alle Hölzchen', 'In Blöcken', 'Figur'][i - 1] }}</text>
                </g>
              </svg>
              <div class="strahl__figur strahl__figur--ziel" :style="{ left: `${(x(2) / 520) * 100}%`, width: `${(SPR / 520) * 92}%` }">
                <HoelzchenFigur v-if="zeigeFigur" class="fig-rein" :form="form" :figur="N" :breite="figBreite" />
              </div>
            </div>
            <div class="aktion">
              <template v-if="schritt === 1">
                <button type="button" class="pruefen sprung" :disabled="laeuft || stand.fertig !== 'offen' || bandStufe >= 1" @click="operation('minus')">−{{ b }}</button>
                <button type="button" class="pruefen sprung" :disabled="laeuft || stand.fertig !== 'offen'" @click="operation('geteilt')">: {{ a }}</button>
              </template>
              <div v-else-if="stand.fertig === 'offen'" class="feldzeile">
                <input class="eingabe eingabe--term" :class="{ 'eingabe--falsch': stand.fehler > 0 }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" :value="eingabe" aria-label="Figur" @input="nurZiffern" @keydown.enter.prevent="pruefen" />
                <button type="button" class="pruefen" :disabled="eingabe === ''" @click="pruefen">Prüfen</button>
              </div>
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

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 542px; }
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
  .er__buehne { min-height: 350px; }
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
</style>
