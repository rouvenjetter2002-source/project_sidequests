<script setup lang="ts">
/* Erklärung zum Mitmachen für «Welche Figur?» (von der Hölzchenzahl auf die Figurnummer schliessen).
   Schritt 1 und 2: Das Kind springt mit «+z» auf dem Zahlenstrahl, bis die Zielzahl erreicht ist. Dann zeigt die Rechnung: Startfigur + Schritte = gesuchte Figur.
   Schritt 3 («Jetzt du!»): andere Folge. Das Kind tippt ein, wie viele Schritte es sind und welche Figur das ist.
   Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung. «Weiter» geht erst, wenn der Schritt gelöst ist. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsHoelzchenWeiterMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'
import { useHuepfen } from './huepfen'

const props = defineProps<{ daten: ErklaerungsHoelzchenWeiterMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const H = (f: HoelzchenForm, m: number) => hoelzchenAnzahl(f, m)

const form = computed(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const z = computed(() => hoelzchenZuwachs(form.value))
/** Startfigur und Anzahl Sprünge je Schritt */
const START = computed(() => [2, 3, 2][schritt.value])
const ziel = computed(() => [2, 3, 3][schritt.value])
const striche = computed(() => ziel.value + 1)
const SPR = computed(() => (striche.value <= 3 ? 190 : 145))
const SY = 240
const x = (i: number) => 260 - ((striche.value - 1) * SPR.value) / 2 + i * SPR.value
const bogen = (i: number) => `M ${x(i)} ${SY - 8} Q ${(x(i) + x(i + 1)) / 2} ${SY - 80} ${x(i + 1)} ${SY - 9}`
const figurNr = (i: number) => START.value + i
const zielFigur = computed(() => START.value + ziel.value)
const zielWert = computed(() => H(form.value, zielFigur.value))

const spruenge = ref([0, 0, 1])
const eingabe = ref([''])
const stand = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }>({ fehler: 0, fertig: 'offen', meldung: '' })

/** Wie viele Sprünge sind aufgedeckt? Schritt 3 startet mit dem ersten Sprung als Vorgabe. */
const erreicht = computed(() => spruenge.value[schritt.value])
const geloest = computed(() => (schritt.value < 2 ? erreicht.value >= ziel.value : stand.value.fertig !== 'offen' && erreicht.value >= ziel.value))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const angekommen = computed(() => erreicht.value >= ziel.value)

const wertAm = (i: number) => H(form.value, figurNr(i))
const { lauf, busy, hupf, abbrechen } = useHuepfen({
  wert: wertAm,
  z,
  erreicht,
  setErreicht: (n) => { spruenge.value[schritt.value] = n },
})
watch(schritt, abbrechen)
function springen() {
  if (schritt.value > 1 || busy.value || erreicht.value >= ziel.value) return
  hupf()
}
/** Nach der richtigen Antwort in «Jetzt du!» springt der Punkt die restlichen Schritte selbst */
async function abspielen() {
  const mein = schritt.value
  while (schritt.value === mein && erreicht.value < ziel.value) await hupf()
}

function nurZiffern(e: Event, k: number) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 2)
  eingabe.value[k] = el.value
}
function pruefen() {
  const s = stand.value
  if (s.fertig !== 'offen' || eingabe.value[0] === '') return
  const v = Number(eingabe.value[0])
  if (v === zielFigur.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    abspielen()
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    eingabe.value = [String(zielFigur.value)]
    s.fertig = 'loesung'
    s.meldung = ''
    abspielen()
    return
  }
  s.meldung = v === zielWert.value
    ? 'Das ist die Zahl der Hölzchen. Gesucht ist die Nummer der Figur.'
    : v === ziel.value
      ? `Das sind die Schritte. Zähle sie zu Figur ${START.value} dazu.`
      : `Springe von Figur ${START.value} mit +${z.value} bis ${zielWert.value}. Wie viele Schritte sind das?`
}

const boxB = computed(() => Math.min(620, (typeof window !== 'undefined' ? window.innerWidth : 700) - 64))
const figurBreiten = computed(() => {
  const n = striche.value
  const m = Array.from({ length: n }, (_, i) => hoelzchenMasse(form.value, figurNr(i)))
  const b = m.map((v) => v.b * 64 + 36)
  const h = m.map((v) => v.h * 64 + 36)
  const zellB = boxB.value * (SPR.value / 520) * 0.98
  const zellH = boxB.value * (330 / 520) * 0.36
  const sk = Math.min(...b.map((v, i) => Math.min(zellB / v, zellH / h[i])))
  return b.map((v) => Math.round(v * sk))
})
/** Leerraum über den Figuren: so viel rückt der Zahlenstrahl nach oben (die Figuren sind oft niedriger als ihr Feld) */
const luftOben = computed(() => {
  const n = striche.value
  const m = Array.from({ length: n }, (_, i) => hoelzchenMasse(form.value, figurNr(i)))
  const hoehen = m.map((v, i) => (figurBreiten.value[i] * (v.h * 64 + 36)) / (v.b * 64 + 36))
  const breite = Math.min(620, (typeof window !== 'undefined' ? window.innerWidth : 700) - 64)
  const feld = breite * (330 / 520) * 0.36
  return Math.max(0, Math.round(feld - Math.max(...hoehen) - 14))
})
const figurSichtbar = (i: number) => i <= erreicht.value || (lauf.value?.idx === i && lauf.value.phase === 2)
/** Zahl unter dem Strich: schon erreicht, oder gerade am Hochzählen */
const zahlText = (i: number): string | null => {
  if (lauf.value?.idx === i && lauf.value.phase === 2) return String(lauf.value.zahl)
  if (i <= erreicht.value || i === ziel.value) return String(wertAm(i))
  return null
}
/** Punkt auf dem Bogen */
const punkt = computed(() => {
  const l = lauf.value
  if (!l || l.phase !== 1) return null
  const x0 = x(l.idx - 1), x1 = x(l.idx), cx = (x0 + x1) / 2
  const y0 = SY - 8, y1 = SY - 9, cy = SY - 80
  const u = 1 - l.t
  return { x: u * u * x0 + 2 * u * l.t * cx + l.t * l.t * x1, y: u * u * y0 + 2 * u * l.t * cy + l.t * l.t * y1 }
})
const anzeige = computed(() => erreicht.value + (lauf.value ? 1 : 0))

const titel = computed(() => (['Bis zur Zielzahl springen', 'Noch mehr Schritte', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const f = form.value
  const s = START.value
  const a = H(f, s)
  if (schritt.value < 2) {
    if (erreicht.value === 0) return `Figur ${s} hat ${a} Hölzchen. Gesucht ist die Figur mit ${zielWert.value} Hölzchen. Springe mit «+${z.value}».`
    if (!angekommen.value) return `Figur ${figurNr(erreicht.value)} hat ${H(f, figurNr(erreicht.value))} Hölzchen. Springe weiter bis ${zielWert.value}.`
    return `${s} + ${ziel.value} = ${zielFigur.value}\nDas ist Figur ${zielFigur.value}. Sie hat ${zielWert.value} Hölzchen.`
  }
  if (!geloest.value) return `Eine andere Folge: Figur 2 hat ${a} Hölzchen, Figur 3 hat ${H(f, 3)}. Welche Figur hat ${zielWert.value} Hölzchen?`
  return `${ziel.value} Schritte nach Figur ${s}:\n${s} + ${ziel.value} = ${zielFigur.value}\nDas ist Figur ${zielFigur.value}.`
})
const aufforderung = computed(() => (schritt.value < 2 ? `Tippe auf «+${z.value}».` : 'Tippe die Zahl ein und dann auf «Prüfen».'))
const gruen = computed(() => geloest.value)
const fehlerText = computed(() => (schritt.value === 2 && stand.value.fertig === 'offen' ? stand.value.meldung : ''))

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
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': gruen, 'er__satz--zwei': schritt === 2 || erreicht > 0 }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + stand.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="strahlfeld">
          <div class="strahlbox" :style="{ marginTop: `-${luftOben}px` }">
            <svg class="strahl" viewBox="0 0 520 330" role="img" aria-hidden="true">
              <defs>
                <marker id="hr-pfeil" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" class="pfeil" /></marker>
              </defs>
              <line x1="20" x2="500" :y1="SY" :y2="SY" class="achse" />
              <g v-for="i in anzeige" :key="`${schritt}-b${i}`">
                <path :d="bogen(i - 1)" class="bogen" pathLength="1" :stroke-dashoffset="lauf && lauf.idx === i ? 1 - lauf.t : 0" :marker-end="lauf && lauf.idx === i && lauf.phase === 1 ? undefined : 'url(#hr-pfeil)'" fill="none" />
                <g v-if="i <= erreicht || (lauf && lauf.idx === i && lauf.pille)" class="pille">
                  <rect :x="(x(i - 1) + x(i)) / 2 - 34" :y="SY - 94" width="68" height="38" rx="12" class="pille__form" />
                  <text :x="(x(i - 1) + x(i)) / 2" :y="SY - 66" class="pille__zahl" text-anchor="middle">+{{ z }}</text>
                  <circle :cx="(x(i - 1) + x(i)) / 2 - 34" :cy="SY - 94" r="13" class="pille__nr" />
                  <text :x="(x(i - 1) + x(i)) / 2 - 34" :y="SY - 88" class="pille__nrzahl" text-anchor="middle">{{ i }}</text>
                </g>
              </g>
              <g v-if="punkt">
                <circle :cx="punkt.x" :cy="punkt.y" r="15" class="hopser__ring" />
                <circle :cx="punkt.x" :cy="punkt.y" r="10" class="hopser" />
              </g>
              <circle v-if="lauf && lauf.phase === 2 && lauf.sticks < 1" :key="`ring${lauf.idx}`" :cx="x(lauf.idx)" :cy="SY" r="12" class="landung" />
              <g v-for="(_, i) in striche" :key="`${schritt}-t${i}`">
                <line :x1="x(i)" :x2="x(i)" :y1="SY - 11" :y2="SY + 11" class="strich" />
                <g v-if="zahlText(i) !== null" :transform="`translate(${x(i)} ${SY + 46})`"><text :key="zahlText(i)!" x="0" y="0" class="ende ende--zahl" :class="{ 'ende--ziel': i === ziel && erreicht < ziel }" text-anchor="middle">{{ zahlText(i) }}</text></g>
                <text v-else-if="i > 0 && !(schritt === 2 && i >= 2)" :x="x(i)" :y="SY + 46" class="ende ende--frage" text-anchor="middle">?</text>
                <text :x="x(i)" :y="SY + 80" class="s__figur" text-anchor="middle">Figur {{ i === ziel && erreicht < ziel ? '?' : figurNr(i) }}</text>
              </g>
            </svg>
            <div v-for="(_, i) in striche" :key="`${schritt}-f${i}`" class="strahl__figur" :style="{ left: `${(x(i) / 520) * 100}%`, width: `${(SPR / 520) * 92}%` }">
              <HoelzchenFigur v-if="figurSichtbar(i)" class="fig-rein" :form="form" :figur="figurNr(i)" :breite="figurBreiten[i]" :neu-fig="i > 0 ? figurNr(i) : undefined" :neu-sichtbar="lauf && lauf.idx === i ? lauf.sticks : undefined" :animiert="i > 0" />
            </div>

            <input v-if="schritt === 2 && stand.fertig === 'offen'" class="eingabe eingabe--strahl" :class="{ 'eingabe--falsch': stand.fehler > 0 }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="eingabe[0]" aria-label="Welche Figur hat so viele Hölzchen?" :style="{ left: `${(x(ziel) / 520) * 100}%`, top: `${((SY - 52) / 330) * 100}%` }" @input="nurZiffern($event, 0)" @keydown.enter.prevent="pruefen" />
          </div>
          <button v-if="schritt < 2" type="button" class="pruefen sprung" :disabled="busy || erreicht >= ziel" @click="springen">+{{ z }}</button>
          <button v-else-if="stand.fertig === 'offen'" type="button" class="pruefen" :disabled="eingabe.some((e) => e === '')" @click="pruefen">Prüfen</button>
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
.er__satz { margin: 0; min-height: 68px; font-size: 24px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; white-space: pre-line; overflow-wrap: anywhere; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__melde { min-height: 0; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.er__buehne--felder { height: 500px; }
.er__buehne--felder .strahlbox { width: min(440px, 100%); }
.felder { display: flex; gap: 22px; align-items: center; justify-content: center; flex-wrap: wrap; }
.feld { display: flex; align-items: center; gap: 10px; font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); }
.ende--ziel { fill: var(--aufg-gold-text); }
.strahlfeld { width: min(680px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.strahlbox { position: relative; width: min(620px, 100%); aspect-ratio: 520 / 330; }
.strahl { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.strahl__figur { position: absolute; top: 0; height: 36%; translate: -50% 0; display: flex; align-items: flex-end; justify-content: center; }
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
.pille__nr { fill: var(--aufg-gold-1); stroke: var(--aufg-gold-kante); stroke-width: 2; }
.pille__nrzahl { fill: var(--aufg-knopf-text); font-size: 16px; font-weight: 800; }
.pille__zahl { fill: var(--aufg-knopf-text); font-size: 26px; font-weight: 800; }
.ende { fill: var(--aufg-frage-text); font-size: 30px; font-weight: 800; }
.ende--frage { fill: var(--aufg-gold-text); opacity: 0.6; }
.s__figur { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }

.eingabe { width: 96px; height: 78px; box-sizing: border-box; text-align: center; font: inherit; font-size: 48px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--strahl { position: absolute; translate: -50% -50%; width: 92px; height: 42px; font-size: 30px; border-radius: 10px; }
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
  .er__buehne--felder { height: 460px; }
  .eingabe { width: 84px; height: 66px; font-size: 40px; }
  .eingabe--strahl { width: 58px; height: 36px; font-size: 24px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
