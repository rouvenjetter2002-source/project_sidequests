<script setup lang="ts">
/* Erklärung zum Mitmachen für «Weit entfernte Figur» (Lernziel tv-3-1).
   Karte 1: Das Kind tippt «+z» und zeichnet Figur für Figur weiter, bis Figur 6 da ist. Es dauert lange.
   Karte 2: Wie viele Sprünge sind es von Figur 1 bis Figur 8? Das Kind wählt. Die Sprünge leuchten danach einzeln auf.
   Karte 3: Jetzt du! Andere Folge, Figur 10 oder weiter: Das Kind tippt die Hölzchenzahl. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung.
   «Weiter» geht erst, wenn die Karte gelöst ist und nichts mehr in Bewegung ist. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ErklaerungsWeitFigurMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenZuwachs } from '../../api/hoelzchen'

const props = defineProps<{ daten: ErklaerungsWeitFigurMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const form = computed(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const z = computed(() => hoelzchenZuwachs(form.value))
const H = (m: number) => hoelzchenAnzahl(form.value, m)

/* Wie viele Figuren zeigt die Zeile? Karte 1: 6, Karte 2: 8, Karte 3: nur Anfang und Ziel */
const ZIEL = computed(() => [6, 8, props.daten.frage.figur][schritt.value])
const sprungZahl = computed(() => ZIEL.value - 1)

/* Zustand je Karte */
const erreicht = ref(0) // Karte 1: Anzahl gezeichneter Sprünge
const leuchtet = ref(0) // Karte 2 und 3: Anzahl aufgeleuchteter Sprünge
const stand = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }[]>([
  { fehler: 0, fertig: 'offen', meldung: '' },
  { fehler: 0, fertig: 'offen', meldung: '' },
  { fehler: 0, fertig: 'offen', meldung: '' },
])
const s = computed(() => stand.value[schritt.value])
const eingabe = ref('')
const zaehlwert = ref(0) // Karte 3: Zahl am Ziel, zählt hoch
const laeuft = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null
function stoppen() {
  if (timer) clearTimeout(timer)
  timer = null
  laeuft.value = false
}
onBeforeUnmount(stoppen)
watch(schritt, () => {
  stoppen()
  erreicht.value = 0
  leuchtet.value = 0
  zaehlwert.value = 0
  eingabe.value = ''
})

/* Karte 1 */
function weiterzeichnen() {
  if (schritt.value !== 0 || erreicht.value >= sprungZahl.value) return
  erreicht.value += 1
}
const fertig1 = computed(() => erreicht.value >= sprungZahl.value)

/* Karte 2: Auswahl der Sprünge */
const optionen = computed(() => [sprungZahl.value - 1, sprungZahl.value, sprungZahl.value + 1, sprungZahl.value + 2])
const gewaehlt = ref<number | null>(null)
function waehle(n: number) {
  if (schritt.value !== 1 || s.value.fertig !== 'offen' || laeuft.value) return
  gewaehlt.value = n
  if (n === sprungZahl.value) {
    s.value.fertig = 'richtig'
    s.value.meldung = ''
    abspielen(sprungZahl.value, 380, () => {})
    return
  }
  s.value.fehler += 1
  if (s.value.fehler >= 2) {
    s.value.fertig = 'loesung'
    s.value.meldung = ''
    gewaehlt.value = sprungZahl.value
    abspielen(sprungZahl.value, 380, () => {})
    return
  }
  s.value.meldung = n === ZIEL.value
    ? `Das sind die Figuren. Gezählt werden die Sprünge zwischen den Figuren.`
    : n > sprungZahl.value
      ? 'Das sind zu viele. Zähle die Lücken zwischen den Figuren.'
      : 'Das sind zu wenige. Zähle die Lücken zwischen den Figuren.'
}

/** Sprünge nacheinander aufleuchten lassen */
function abspielen(bis: number, takt: number, ende: () => void) {
  stoppen()
  laeuft.value = true
  leuchtet.value = 0
  const schritt_ = () => {
    if (leuchtet.value >= bis) {
      laeuft.value = false
      ende()
      return
    }
    leuchtet.value += 1
    timer = setTimeout(schritt_, takt)
  }
  timer = setTimeout(schritt_, 250)
}

/* Karte 3: Eingabe */
const gesucht = computed(() => H(ZIEL.value))
function nurZiffern(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 3)
  eingabe.value = el.value
}
function pruefen() {
  const st = s.value
  if (schritt.value !== 2 || st.fertig !== 'offen' || eingabe.value === '' || laeuft.value) return
  const v = Number(eingabe.value)
  if (v === gesucht.value) {
    st.fertig = 'richtig'
    st.meldung = ''
    zeigeLoesung()
    return
  }
  st.fehler += 1
  if (st.fehler >= 2) {
    eingabe.value = String(gesucht.value)
    st.fertig = 'loesung'
    st.meldung = ''
    zeigeLoesung()
    return
  }
  const n = ZIEL.value
  st.meldung = v === H(1) + n * z.value
    ? `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge, nicht ${n}.`
    : v === n * z.value
      ? `Figur 1 hat schon ${H(1)} Hölzchen. Sie fehlen in deiner Rechnung.`
      : `Zähle die Sprünge von Figur 1 bis Figur ${n}. Jeder Sprung bringt ${z.value} Hölzchen.`
}
function zeigeLoesung() {
  stoppen()
  laeuft.value = true
  leuchtet.value = sprungZahl.value
  zaehlwert.value = H(1)
  const ziel = gesucht.value
  const takt = () => {
    if (zaehlwert.value >= ziel) {
      laeuft.value = false
      return
    }
    zaehlwert.value = Math.min(ziel, zaehlwert.value + z.value)
    timer = setTimeout(takt, Math.max(40, Math.min(160, 1800 / sprungZahl.value)))
  }
  timer = setTimeout(takt, 500)
}

const geloest = computed(() => {
  if (schritt.value === 0) return fertig1.value
  return s.value.fertig !== 'offen' && !laeuft.value
})
const geschafft = computed(() => !!props.ohneSperre || geloest.value)

/* Zeile mit Figuren (Karte 1 und 2) */
const BREIT = 520
const plaetze = computed(() => (schritt.value === 2 ? 2 : ZIEL.value))
const R = computed(() => [30, 24, 38][schritt.value])
const xAt = (i: number) => {
  const n = plaetze.value
  const rand = 56
  return n === 1 ? BREIT / 2 : rand + (i * (BREIT - 2 * rand)) / (n - 1)
}
const YM = 118
const bogen = (i: number) => {
  const a = xAt(i), b = xAt(i + 1)
  return `M ${a + R.value - 4} ${YM - R.value + 6} Q ${(a + b) / 2} ${YM - R.value - 54} ${b - R.value + 4} ${YM - R.value + 6}`
}
const zeigeChip = (i: number) => (schritt.value === 0 ? i <= erreicht.value : true)
const chipZahl = (i: number): string | null => {
  if (schritt.value === 0) return i <= erreicht.value ? String(H(i + 1)) : null
  if (schritt.value === 2) return i === 0 ? String(H(1)) : s.value.fertig !== 'offen' ? String(zaehlwert.value) : null
  return null
}
const bogenAn = (i: number) => (schritt.value === 0 ? i < erreicht.value : i < leuchtet.value)
const figNr = (i: number) => (schritt.value === 2 ? (i === 0 ? 1 : ZIEL.value) : i + 1)

const titel = computed(() => ['Weiterzeichnen', 'Wie viele Sprünge?', 'Jetzt du!'][schritt.value])
const satz = computed(() => {
  if (schritt.value === 0) {
    if (erreicht.value === 0) return `Figur 1 hat ${H(1)} Hölzchen. Bei jeder neuen Figur kommen ${z.value} dazu. Zeichne weiter bis Figur ${ZIEL.value}.`
    if (!fertig1.value) return `Figur ${erreicht.value + 1} hat ${H(erreicht.value + 1)} Hölzchen.`
    return `Figur ${ZIEL.value} hat ${H(ZIEL.value)} Hölzchen.\nFigur 20 so zu zeichnen dauert sehr lange.`
  }
  if (schritt.value === 1) {
    if (s.value.fertig === 'offen') return `Wie viele Sprünge sind es von Figur 1 bis Figur ${ZIEL.value}?`
    return `Von Figur 1 bis Figur ${ZIEL.value} sind es ${sprungZahl.value} Sprünge.\nEin Sprung weniger als Figuren.`
  }
  const n = ZIEL.value
  if (s.value.fertig === 'offen') return `Figur 1 hat ${H(1)} Hölzchen. Bei jeder neuen Figur kommen ${z.value} dazu. Wie viele Hölzchen hat Figur ${n}?`
  return `${H(1)} + ${n - 1} ⋅ ${z.value} = ${gesucht.value}\nFigur ${n} hat ${gesucht.value} Hölzchen.`
})
const aufforderung = computed(() => (schritt.value === 0 ? `Tippe auf «+${z.value}».` : schritt.value === 1 ? 'Wähle eine Zahl.' : 'Tippe die Zahl ein und dann auf «Prüfen».'))
const fehlerText = computed(() => (schritt.value >= 1 && s.value.fertig === 'offen' ? s.value.meldung : ''))

const weiterVersteckt = ref(false)
function zurueck() {
  if (schritt.value > 0) schritt.value -= 1
}
function weiter() {
  if (!geschafft.value) return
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
          <p v-if="fehlerText" :key="fehlerText + s.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="feld">
          <svg class="zeile" :viewBox="`0 0 ${BREIT} 230`" role="img" aria-hidden="true">
            <g v-for="i in plaetze - 1" :key="`b${schritt}-${i}`">
              <path :d="bogen(i - 1)" class="bogen-grau" fill="none" />
              <path v-if="bogenAn(i - 1)" :d="bogen(i - 1)" class="bogen" pathLength="1" fill="none" />
              <g v-if="bogenAn(i - 1) && schritt !== 2" class="pille" :transform="`translate(${(xAt(i - 1) + xAt(i)) / 2} ${YM - R - 40})`">
                <rect x="-24" y="-17" width="48" height="30" rx="10" class="pille__form" />
                <text x="0" y="5" class="pille__zahl" text-anchor="middle">{{ schritt === 1 ? i : `+${z}` }}</text>
              </g>
            </g>
            <g v-if="schritt === 2">
              <path v-if="leuchtet > 0" :d="`M ${xAt(0) + R - 4} ${YM - R + 6} Q ${BREIT / 2} ${YM - R - 70} ${xAt(1) - R + 4} ${YM - R + 6}`" class="bogen bogen--lang" pathLength="1" fill="none" />
              <g v-if="leuchtet > 0" class="pille" :transform="`translate(${BREIT / 2} ${YM - R - 58})`">
                <rect x="-70" y="-18" width="140" height="32" rx="10" class="pille__form" />
                <text x="0" y="5" class="pille__zahl pille__zahl--klein" text-anchor="middle">{{ sprungZahl }} ⋅ {{ z }}</text>
              </g>
            </g>
            <g v-for="i in plaetze" :key="`c${schritt}-${i}`">
              <circle :cx="xAt(i - 1)" :cy="YM" :r="R" class="chip-leer" />
              <g v-if="zeigeChip(i - 1)" class="chip" :style="{ transformOrigin: `${xAt(i - 1)}px ${YM}px` }">
                <circle :cx="xAt(i - 1)" :cy="YM" :r="R" class="chip__form" />
                <text :x="xAt(i - 1)" :y="YM + (schritt === 1 ? 8 : 14)" class="chip__nr" text-anchor="middle">{{ figNr(i - 1) }}</text>
                <text v-if="schritt !== 1" :x="xAt(i - 1)" :y="YM - 8" class="chip__fig" text-anchor="middle">Figur</text>
              </g>
              <text v-if="chipZahl(i - 1) !== null || (schritt === 2 && i === 2)" :x="xAt(i - 1)" :y="YM + R + 22" class="figur" text-anchor="middle">Hölzchen</text>
              <text v-if="chipZahl(i - 1) !== null" :key="chipZahl(i - 1)!" :x="xAt(i - 1)" :y="YM + R + 56" class="anzahl" text-anchor="middle">{{ chipZahl(i - 1) }}</text>
              <text v-else-if="schritt === 2 && i === 2" :x="xAt(i - 1)" :y="YM + R + 56" class="anzahl anzahl--frage" text-anchor="middle">?</text>
            </g>
          </svg>
          <div class="aktion">
            <button v-if="schritt === 0" type="button" class="pruefen sprung" :disabled="fertig1" @click="weiterzeichnen">+{{ z }}</button>
            <div v-else-if="schritt === 1" class="wahl">
              <button v-for="o in optionen" :key="o" type="button" class="wahl__knopf" :class="{ 'wahl__knopf--ok': s.fertig !== 'offen' && o === sprungZahl, 'wahl__knopf--falsch': s.fertig === 'offen' && gewaehlt === o && s.fehler > 0 }" :disabled="s.fertig !== 'offen'" @click="waehle(o)">{{ o }}</button>
            </div>
            <template v-else>
              <input v-if="s.fertig === 'offen'" class="eingabe" :class="{ 'eingabe--falsch': s.fehler > 0 }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" :value="eingabe" :aria-label="`Wie viele Hölzchen hat Figur ${ZIEL}?`" @input="nurZiffern" @keydown.enter.prevent="pruefen" />
              <button v-if="s.fertig === 'offen'" type="button" class="pruefen" :disabled="eingabe === ''" @click="pruefen">Prüfen</button>
            </template>
          </div>
        </div>
      </div>
    </div>

    <div class="er__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="er__sperre">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :disabled="!geschafft" @click="weiter">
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
.er__satz { margin: 0; min-height: 68px; font-size: 24px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; white-space: pre-line; overflow-wrap: anywhere; animation: satz-rein 0.3s ease-out; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__melde { min-height: 0; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 352px; }
.feld { width: min(620px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.zeile { width: 100%; height: auto; aspect-ratio: 520 / 230; overflow: visible; }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; gap: 14px; }
.chip-leer { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 2.5; stroke-dasharray: 4 6; opacity: 0.6; }
.chip { animation: chip-rein 0.4s cubic-bezier(0.2, 1.4, 0.4, 1) both; }
.chip__form { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); stroke-width: 3; }
.chip__nr { fill: var(--aufg-knopf-text); font-size: 26px; font-weight: 800; }
.chip__fig { fill: var(--aufg-knopf-text); font-size: 12px; font-weight: 700; }
.figur { fill: var(--aufg-text-klein); font-size: 15px; font-weight: 700; }
.anzahl { fill: var(--aufg-frage-text); font-size: 30px; font-weight: 800; animation: zahl-pop 0.3s ease-out; transform-box: fill-box; transform-origin: center; }
.anzahl--frage { fill: var(--aufg-gold-text); opacity: 0.6; animation: none; }
.bogen-grau { stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-linecap: round; opacity: 0.45; }
.bogen { stroke: var(--aufg-antwort-a-1); stroke-width: 5; stroke-linecap: round; stroke-dasharray: 1 1; stroke-dashoffset: 1; animation: zeichnen 0.35s ease-out forwards; }
.bogen--lang { animation-duration: 0.8s; }
.pille { animation: pille-pop 0.4s cubic-bezier(0.2, 1.5, 0.4, 1) both; }
.pille__form { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); stroke-width: 2; }
.pille__zahl { fill: var(--aufg-knopf-text); font-size: 22px; font-weight: 800; }
.pille__zahl--klein { font-size: 20px; }

.wahl { display: flex; gap: 12px; }
.wahl__knopf { min-width: 72px; height: 56px; padding: 0 14px; border: 0; border-radius: 14px; font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.wahl__knopf:disabled { cursor: default; }
.wahl__knopf--ok { background: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.wahl__knopf--falsch { opacity: 0.45; animation: wackeln 0.45s ease-in-out; }

.eingabe { width: 120px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen { flex: none; height: 56px; min-width: 120px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.sprung { font-size: 28px; font-weight: 800; }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.pruefen:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes chip-rein { from { opacity: 0; transform: scale(0.3); } }
@keyframes pille-pop { from { opacity: 0; scale: 0.3; } }
@keyframes zahl-pop { 0% { transform: scale(0.5); } 60% { transform: scale(1.3); } }
@keyframes zeichnen { to { stroke-dashoffset: 0; } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__meldung, .er__satz, .pille, .chip, .anzahl, .bogen { animation: none; }
  .bogen { stroke-dashoffset: 0; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 270px; }
  .wahl { gap: 8px; }
  .wahl__knopf { min-width: 58px; height: 52px; font-size: 24px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
