<script setup lang="ts">
/* Erklärung zum Mitmachen für «Weit entfernte Figur» (Lernziel tv-3-1), im gleichen Stil wie «Wie viele Hölzchen?» in Level 1.
   Karte 1: Das Kind springt mit «+z» von Figur zu Figur. Die Hölzchen werden gelegt, die Zahl zählt mit.
   Karte 2: Wie viele Sprünge sind es von Figur 1 bis Figur 5? Das Kind wählt. Dann hüpft der Punkt und zählt die Sprünge.
   Karte 3 («Jetzt du!»): Andere Folge, Figur 11 bis 13. Das Kind tippt die Hölzchenzahl. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung.
   «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ErklaerungsWeitFigurMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'
import { useHuepfen } from './huepfen'

const props = defineProps<{ daten: ErklaerungsWeitFigurMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const H = (f: HoelzchenForm, m: number) => hoelzchenAnzahl(f, m)
const form = computed(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const z = computed(() => hoelzchenZuwachs(form.value))

/** Alle Karten starten bei Figur 1 */
const START = 1
const figurNr = (i: number) => (schritt.value === 2 ? (i === 0 ? 1 : props.daten.frage.figur) : START + i)
/** Anzahl Sprünge der Karte: 2, 4 und (Karte 3) Figur − 1 */
const ziel = computed(() => (schritt.value === 0 ? 2 : schritt.value === 1 ? 4 : props.daten.frage.figur - 1))
const striche = computed(() => (schritt.value === 0 ? 3 : schritt.value === 1 ? 5 : 2))
const SPR = computed(() => [190, 118, 300][schritt.value])
const SY = 240
const x = (i: number) => 260 - ((striche.value - 1) * SPR.value) / 2 + i * SPR.value
const bogen = (i: number) => `M ${x(i)} ${SY - 8} Q ${(x(i) + x(i + 1)) / 2} ${SY - (schritt.value === 2 ? 100 : 80)} ${x(i + 1)} ${SY - 9}`

/* Zustand je Karte */
const spruenge = ref([0, 0, 0]) // Karte 1: erreichte Sprünge
const leuchtet = ref(0) // Karte 2 und 3: sichtbare Bögen
const zaehlwert = ref(0) // Karte 3: Zahl am Ziel zählt hoch
const eingabe = ref('')
const gewaehlt = ref<number | null>(null)
const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }[]>([
  { fehler: 0, fertig: 'offen', meldung: '' },
  { fehler: 0, fertig: 'offen', meldung: '' },
  { fehler: 0, fertig: 'offen', meldung: '' },
])
const stand = computed(() => stands.value[schritt.value])
const erreicht = computed(() => spruenge.value[schritt.value])
const laeuft = ref(false)
const punktPos = ref<{ x: number; y: number } | null>(null)

const wertAm = (i: number) => H(form.value, figurNr(i))
const { lauf, busy, hupf, abbrechen } = useHuepfen({
  wert: wertAm,
  z,
  erreicht,
  setErreicht: (n) => { spruenge.value[schritt.value] = n },
})
let alive = true
onBeforeUnmount(() => { alive = false; abbrechen() })
watch(schritt, () => {
  abbrechen()
  leuchtet.value = 0
  zaehlwert.value = 0
  punktPos.value = null
  laeuft.value = false
  eingabe.value = ''
  gewaehlt.value = null
  /* Karte schon gelöst (zum Beispiel nach «Zurück»): Endzustand sofort zeigen, ohne Animation */
  if (schritt.value > 0 && stand.value.fertig !== 'offen') {
    leuchtet.value = schritt.value === 1 ? ziel.value : 1
    if (schritt.value === 1) gewaehlt.value = ziel.value
    if (schritt.value === 2) {
      zaehlwert.value = gesucht.value
      eingabe.value = String(gesucht.value)
    }
  }
})

const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
/** Der Punkt hüpft auf dem Bogen i; der Bogen wird dabei gezeichnet */
async function huepfeBogen(i: number, ms: number, mein: number) {
  const x0 = x(i), x1 = x(i + 1), cx = (x0 + x1) / 2
  const y0 = SY - 8, y1 = SY - 9, cy = SY - (schritt.value === 2 ? 100 : 80)
  const t0 = performance.now()
  await new Promise<void>((fertig) => {
    const f = (jetzt: number) => {
      if (!alive || schritt.value !== mein) return fertig()
      const p = Math.min(1, (jetzt - t0) / ms)
      const t = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      const u = 1 - t
      punktPos.value = { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 }
      if (p < 1) requestAnimationFrame(f)
      else fertig()
    }
    requestAnimationFrame(f)
  })
}

/* Karte 1 */
/** Tippt das Kind während eines Sprungs, merkt sich die Karte den nächsten Sprung (kein «toter» Knopf) */
let wartend = 0
async function springen() {
  const mein = schritt.value
  if (mein !== 0) return
  if (erreicht.value + (busy.value ? 1 : 0) + wartend >= ziel.value) return
  wartend += 1
  while (wartend > 0 && alive && schritt.value === mein) {
    if (busy.value) {
      await new Promise((r) => setTimeout(r, 80))
      continue
    }
    if (erreicht.value >= ziel.value) break
    wartend -= 1
    await hupf()
  }
  wartend = 0
}

/* Karte 2: Wahl */
const sprungZahl = computed(() => ziel.value)
const optionen = computed(() => [ziel.value - 1, ziel.value, ziel.value + 1, ziel.value + 2])
function waehle(n: number) {
  if (schritt.value !== 1 || stand.value.fertig !== 'offen' || laeuft.value) return
  gewaehlt.value = n
  const s = stand.value
  if (n === ziel.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    zaehleSpruenge()
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.meldung = ''
    gewaehlt.value = ziel.value
    zaehleSpruenge()
    return
  }
  s.meldung = n === striche.value
    ? 'Das sind die Figuren. Zähle die Sprünge zwischen den Figuren.'
    : n > ziel.value
      ? 'Das sind zu viele. Springe von Figur zu Figur und zähle die Sprünge.'
      : 'Das sind zu wenige. Springe von Figur zu Figur und zähle die Sprünge.'
}
async function zaehleSpruenge() {
  const mein = schritt.value
  laeuft.value = true
  leuchtet.value = 0
  await warte(350)
  for (let i = 0; i < ziel.value; i++) {
    if (!alive || schritt.value !== mein) return
    await huepfeBogen(i, 520, mein)
    if (!alive || schritt.value !== mein) return
    leuchtet.value = i + 1
    await warte(380)
  }
  punktPos.value = null
  laeuft.value = false
}

/* Karte 3: Eingabe */
const gesucht = computed(() => H(form.value, props.daten.frage.figur))
function nurZiffern(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 3)
  eingabe.value = el.value
}
function pruefen() {
  const s = stand.value
  if (schritt.value !== 2 || s.fertig !== 'offen' || eingabe.value === '' || laeuft.value) return
  const v = Number(eingabe.value)
  if (v === gesucht.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    loesungZeigen()
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    eingabe.value = String(gesucht.value)
    s.fertig = 'loesung'
    s.meldung = ''
    loesungZeigen()
    return
  }
  const n = props.daten.frage.figur
  const st = H(form.value, 1)
  s.meldung = v === st + n * z.value
    ? `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge, nicht ${n}.`
    : v === n * z.value && st !== z.value
      ? `Figur 1 hat schon ${st} Hölzchen. Sie gehören dazu.`
      : v === H(form.value, n - 1)
        ? `Das sind die Hölzchen von Figur ${n - 1}. Es kommt noch ein Sprung dazu.`
        : `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge. Jeder Sprung bringt ${z.value} Hölzchen.`
}
async function loesungZeigen() {
  const mein = schritt.value
  laeuft.value = true
  zaehlwert.value = H(form.value, 1)
  await warte(300)
  if (!alive || schritt.value !== mein) return
  await huepfeBogen(0, 900, mein)
  if (!alive || schritt.value !== mein) return
  punktPos.value = null
  leuchtet.value = 1
  await warte(700)
  const ende = gesucht.value
  const takt = Math.max(30, Math.min(120, 1500 / ziel.value))
  while (alive && schritt.value === mein && zaehlwert.value < ende) {
    zaehlwert.value = Math.min(ende, zaehlwert.value + z.value)
    await warte(takt)
  }
  laeuft.value = false
}

const geloest = computed(() => {
  if (schritt.value === 0) return erreicht.value >= ziel.value && !busy.value
  return stand.value.fertig !== 'offen' && !laeuft.value
})
const geschafft = computed(() => !!props.ohneSperre || geloest.value)

/* Figuren und Zahlen */
const boxB = computed(() => Math.min(540, (typeof window !== 'undefined' ? window.innerWidth : 700) - 64))
const figurBreiten = computed(() => {
  const n = striche.value
  const nr = Array.from({ length: n }, (_, i) => (schritt.value === 2 ? (i === 0 ? 1 : 1) : START + i))
  const m = nr.map((f) => hoelzchenMasse(form.value, f))
  const b = m.map((v) => v.b * 64 + 36)
  const h = m.map((v) => v.h * 64 + 36)
  const zellB = boxB.value * (SPR.value / 520) * 0.98
  const zellH = boxB.value * (330 / 520) * 0.40
  const sk = Math.min(...b.map((v, i) => Math.min(zellB / v, zellH / h[i])))
  return b.map((v) => Math.round(v * sk))
})
const luftOben = computed(() => {
  const n = striche.value
  const nr = Array.from({ length: n }, (_, i) => (schritt.value === 2 ? 1 : START + i))
  const m = nr.map((f) => hoelzchenMasse(form.value, f))
  const hoehen = m.map((v, i) => (figurBreiten.value[i] * (v.h * 64 + 36)) / (v.b * 64 + 36))
  const breite = Math.min(620, (typeof window !== 'undefined' ? window.innerWidth : 700) - 64)
  const feld = breite * (330 / 520) * 0.40
  return Math.max(0, Math.round(feld - Math.max(...hoehen) - 14))
})
const figurSichtbar = (i: number) => {
  if (schritt.value === 1) return true
  if (schritt.value === 2) return i === 0
  return i <= erreicht.value || (lauf.value?.idx === i && lauf.value.phase === 2)
}
const zahlText = (i: number): string | null => {
  if (schritt.value === 0) {
    if (lauf.value?.idx === i && lauf.value.phase === 2) return String(lauf.value.zahl)
    return i <= erreicht.value ? String(wertAm(i)) : null
  }
  if (schritt.value === 2) {
    if (i === 0) return String(H(form.value, 1))
    return stand.value.fertig !== 'offen' ? String(zaehlwert.value) : null
  }
  return null
}
const bogenAn = (i: number) => (schritt.value === 0 ? i <= erreicht.value + (lauf.value ? 1 : 0) : i <= leuchtet.value)
const pilleText = (i: number) => (schritt.value === 0 ? `+${z.value}` : schritt.value === 1 ? String(i) : `${ziel.value} ⋅ ${z.value}`)
const punkt = computed(() => {
  if (schritt.value !== 0) return punktPos.value
  const l = lauf.value
  if (!l || l.phase !== 1) return null
  const x0 = x(l.idx - 1), x1 = x(l.idx), cx = (x0 + x1) / 2
  const y0 = SY - 8, y1 = SY - 9, cy = SY - 80
  const u = 1 - l.t
  return { x: u * u * x0 + 2 * u * l.t * cx + l.t * l.t * x1, y: u * u * y0 + 2 * u * l.t * cy + l.t * l.t * y1 }
})

const titel = computed(() => (['Von Figur zu Figur', 'Wie viele Sprünge?', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const f = form.value
  const a = H(f, START)
  if (schritt.value === 0) {
    if (erreicht.value === 0) return `Figur 1 hat ${a} Hölzchen. Springe bis Figur 3.`
    if (erreicht.value === 1) return `Figur 2 hat ${H(f, 2)} Hölzchen. Springe weiter bis Figur 3.`
    return `${a} + ${z.value} + ${z.value} = ${H(f, 3)}\nFigur 3 hat ${H(f, 3)} Hölzchen.`
  }
  if (schritt.value === 1) {
    if (stand.value.fertig === 'offen') return 'Wie viele Sprünge sind es von Figur 1 bis Figur 5?'
    return `Von Figur 1 bis Figur 5 sind es ${ziel.value} Sprünge.\nEs sind immer einer weniger als Figuren.`
  }
  const n = props.daten.frage.figur
  if (stand.value.fertig === 'offen') return `Figur 1 hat ${a} Hölzchen, bei jeder neuen Figur kommen ${z.value} dazu. Wie viele Hölzchen hat Figur ${n}?`
  return `${a} + ${ziel.value} ⋅ ${z.value} = ${gesucht.value}\nBis Figur ${n} sind es ${ziel.value} Sprünge.`
})
const aufforderung = computed(() => (schritt.value === 0 ? `Tippe auf «+${z.value}».` : schritt.value === 1 ? 'Wähle eine Zahl.' : 'Tippe die Zahl ein und dann auf «Prüfen».'))
const gruen = computed(() => geloest.value)
const fehlerText = computed(() => (schritt.value >= 1 && stand.value.fertig === 'offen' ? stand.value.meldung : ''))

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
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': gruen, 'er__satz--zwei': schritt >= 1 || erreicht > 0 }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + stand.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="strahlfeld">
          <div class="strahlbox" :style="{ marginTop: `-${luftOben}px` }">
            <svg class="strahl" viewBox="0 0 520 330" role="img" aria-hidden="true">
              <defs>
                <marker id="wf-pfeil" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" class="pfeil" /></marker>
              </defs>
              <line x1="20" x2="500" :y1="SY" :y2="SY" class="achse" />
              <g v-for="i in striche - 1" :key="`${schritt}-b${i}`">
                <g v-if="bogenAn(i)">
                  <path :d="bogen(i - 1)" class="bogen" :class="{ 'bogen--neu': schritt !== 0 }" pathLength="1" :stroke-dashoffset="schritt === 0 && lauf && lauf.idx === i ? 1 - lauf.t : undefined" :marker-end="(schritt === 0 && lauf && lauf.idx === i && lauf.phase === 1) ? undefined : 'url(#wf-pfeil)'" fill="none" />
                  <g v-if="schritt !== 0 || i <= erreicht || (lauf && lauf.idx === i && lauf.pille)" class="pille">
                    <rect :x="(x(i - 1) + x(i)) / 2 - (schritt === 2 ? 56 : 34)" :y="SY - (schritt === 2 ? 114 : 94)" :width="schritt === 2 ? 112 : 68" height="38" rx="12" class="pille__form" />
                    <text :x="(x(i - 1) + x(i)) / 2" :y="SY - (schritt === 2 ? 86 : 66)" class="pille__zahl" text-anchor="middle">{{ pilleText(i) }}</text>
                  </g>
                </g>
              </g>
              <g v-if="punkt">
                <circle :cx="punkt.x" :cy="punkt.y" r="15" class="hopser__ring" />
                <circle :cx="punkt.x" :cy="punkt.y" r="10" class="hopser" />
              </g>
              <circle v-if="schritt === 0 && lauf && lauf.phase === 2 && lauf.sticks < 1" :key="`ring${lauf.idx}`" :cx="x(lauf.idx)" :cy="SY" r="12" class="landung" />
              <g v-for="(_, i) in striche" :key="`${schritt}-t${i}`">
                <line :x1="x(i)" :x2="x(i)" :y1="SY - 11" :y2="SY + 11" class="strich" />
                <g v-if="zahlText(i) !== null" :transform="`translate(${x(i)} ${SY + 46})`"><text :key="zahlText(i)!" x="0" y="0" class="ende ende--zahl" text-anchor="middle">{{ zahlText(i) }}</text></g>
                <text v-else-if="(schritt === 0 && i > 0) || (schritt === 2 && i === 1)" :x="x(i)" :y="SY + 46" class="ende ende--frage" text-anchor="middle">?</text>
                <text :x="x(i)" :y="SY + 80" class="s__figur" text-anchor="middle">Figur {{ figurNr(i) }}</text>
              </g>
            </svg>
            <div v-for="(_, i) in striche" :key="`${schritt}-f${i}`" class="strahl__figur" :style="{ left: `${(x(i) / 520) * 100}%`, width: `${(SPR / 520) * 92}%` }">
              <HoelzchenFigur v-if="figurSichtbar(i)" class="fig-rein" :form="form" :figur="schritt === 2 ? 1 : figurNr(i)" :breite="figurBreiten[i]" :neu-fig="schritt === 0 && i > 0 ? figurNr(i) : undefined" :neu-sichtbar="schritt === 0 && lauf && lauf.idx === i ? lauf.sticks : undefined" :animiert="schritt === 0 && i > 0" />
            </div>
            <div v-if="schritt === 2 && stand.fertig === 'offen'" class="fragebox" :style="{ left: `${(x(1) / 520) * 100}%`, top: '2%', width: '18%', height: '30%' }">?</div>
            <input v-if="schritt === 2 && stand.fertig === 'offen'" class="eingabe eingabe--strahl" :class="{ 'eingabe--falsch': stand.fehler > 0 }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" :value="eingabe" :aria-label="`Wie viele Hölzchen hat Figur ${daten.frage.figur}?`" :style="{ left: `${(x(1) / 520) * 100}%`, top: `${((SY - 52) / 330) * 100}%` }" @input="nurZiffern" @keydown.enter.prevent="pruefen" />
          </div>
          <div class="aktion">
            <button v-if="schritt === 0" type="button" class="pruefen sprung" :disabled="erreicht >= ziel" @click="springen">+{{ z }}</button>
            <div v-else-if="schritt === 1" class="wahl">
              <button v-for="o in optionen" :key="o" type="button" class="wahl__knopf" :class="{ 'wahl__knopf--ok': stand.fertig !== 'offen' && o === sprungZahl, 'wahl__knopf--falsch': stand.fertig === 'offen' && gewaehlt === o && stand.fehler > 0 }" :disabled="stand.fertig !== 'offen'" @click="waehle(o)">{{ o }}</button>
            </div>
            <button v-else-if="stand.fertig === 'offen'" type="button" class="pruefen" :disabled="eingabe === ''" @click="pruefen">Prüfen</button>
          </div>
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

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 462px; }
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
</style>
