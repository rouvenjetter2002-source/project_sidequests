<script setup lang="ts">
/* Erklärung zum Mitmachen für «Dieselbe Figur auf verschiedene Arten zählen» (Lernziel tv-4-4).
   Karte 1: Das Kind tippt «Nächste Gruppe». Die Gruppen leuchten nacheinander auf, die Zahlen kommen dazu. Dann wählt es den Term.
   Karte 2: Das Kind tippt «Anders zählen». Die Punkte färben sich neu. Es rechnet mit beiden Termen und wählt die Punktzahl.
   Karte 3 («Jetzt du!»): Eine andere Figur, schon gefärbt. Das Kind wählt den Term zur Zählweise.
   Zwei Versuche: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsZaehlweiseMitmach } from '../../api'
import { ZAEHL_FAMILIEN, zaehlMasse, type ZaehlFigur } from '../../api/zaehlweise'

const props = defineProps<{ daten: ErklaerungsZaehlweiseMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const FIGUREN: ZaehlFigur[] = ['kreuz', 'rahmen', 'ecke']
const ANZAHL = 3
const N_BILD = 3
const N_FRAGE = 5
const FELD = 32
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const fig = computed<ZaehlFigur>(() => FIGUREN[(props.daten.v + (schritt.value === 2 ? 1 : 0)) % 3])
const fam = computed(() => ZAEHL_FAMILIEN[fig.value])
const punkte = computed(() => fam.value.punkte(N_BILD))
const masse = computed(() => zaehlMasse(fig.value, N_BILD))
/* Zählweise, nach der die Karte gefärbt ist: Karte 1 zuerst 0, Karte 2 zuerst 0 und nach dem Tippen 1, Karte 3 gleich 1 */
const tipps = ref(0)
const z = computed(() => (schritt.value === 2 ? 1 : schritt.value === 1 && tipps.value >= 1 ? 1 : 0))
const gruppen = computed(() => {
  const s = new Set<number>()
  for (const p of punkte.value) { const g = p.g[z.value]; s.add(Array.isArray(g) ? g[0] : g) }
  return [...s].sort((a, b) => a - b)
})
const gruppenGroesse = (g: number) => punkte.value.filter((p) => { const x = p.g[z.value]; return (Array.isArray(x) ? x[0] : x) === g || (Array.isArray(x) && x[1] === g) }).length
/* Bei einer doppelt gezählten Ecke: Gruppe 0 und 1 zählen die Ecke beide */
const gezeigteGruppen = computed(() => (schritt.value === 0 ? tipps.value : gruppen.value.length))

const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; gewaehlt: number | string | null }[]>([
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)


const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const einsetzen = (term: string, n: number) =>
  term.replace(/(\d)n/g, `$1 ⋅ ${n}`).replace(/(\d)\(/g, '$1 ⋅ (').replace(/n/g, String(n)).replace(/\+/g, ' + ').replace(/−/g, ' − ')

const richtigTerm = computed(() => fam.value.zw[z.value].term)
const rotiere = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const wahlTerme = computed(() => rotiere([fam.value.zw[z.value].term, ...fam.value.zw[z.value].falsch.slice(0, 3).map((f) => f.term)], (props.daten.v + schritt.value) % 4))
const richtigZahl = computed(() => fam.value.wert(N_FRAGE))
const wahlZahlen = computed(() => {
  const w = richtigZahl.value
  const s = [...new Set([w, fam.value.zw[0].falsch[0].wert(N_FRAGE), fam.value.zw[1].falsch[0].wert(N_FRAGE), w + 3])].filter((x) => x > 0)
  return s.sort((a, b) => a - b)
})
const wahlen = computed<(number | string)[]>(() => (schritt.value === 1 ? wahlZahlen.value : wahlTerme.value))
const richtigWahl = computed<number | string>(() => (schritt.value === 1 ? richtigZahl.value : richtigTerm.value))

watch(schritt, () => {
  laeuft.value = false
  tipps.value = 0
  if (stand.value.fertig !== 'offen') endzustand()
}, { immediate: true })
function endzustand() {
  tipps.value = schritt.value === 0 ? gruppen.value.length : 1
}
const kannTippen = computed(() => (schritt.value === 0 ? tipps.value < gruppen.value.length : schritt.value === 1 ? tipps.value < 1 : false))
async function tippen() {
  if (laeuft.value || !kannTippen.value) return
  tipps.value += 1
  laeuft.value = true
  await warte(800)
  laeuft.value = false
}

async function waehle(w: number | string) {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen' || kannTippen.value) return
  s.gewaehlt = w
  if (w === richtigWahl.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    laeuft.value = true
    await warte(900)
    laeuft.value = false
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.meldung = ''
    s.gewaehlt = richtigWahl.value
    laeuft.value = true
    await warte(1000)
    laeuft.value = false
    return
  }
  const zw = fam.value.zw[z.value]
  s.meldung = schritt.value === 1
    ? `Setze n = ${N_FRAGE} in einen der Terme ein: ${einsetzen(zw.term, N_FRAGE)}.`
    : `Figur ${N_BILD} hat ${fam.value.wert(N_BILD)} Punkte. Bei n = ${N_BILD} muss der Term genau diese Zahl ergeben.`
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Gruppen zählen', 'Anders zählen', 'Jetzt du!'])[schritt.value])
const summe = computed(() => gruppen.value.slice(0, gezeigteGruppen.value).map((g) => gruppenGroesse(g)))
const satz = computed(() => {
  const s = stand.value
  const zw = fam.value.zw[z.value]
  if (schritt.value === 0) {
    if (s.fertig !== 'offen') return `Figur ${N_BILD} hat ${fam.value.wert(N_BILD)} Punkte.\n${zw.term} passt zu jeder Figur.`
    if (tipps.value === 0) return `So zählt man: ${zw.satz}.`
    if (tipps.value < gruppen.value.length) return 'Jede Gruppe hat ihre Farbe.'
    return `Welcher Term gibt die Punkte von jeder Figur an? Figur ${N_BILD} hat ${fam.value.wert(N_BILD)} Punkte.`
  }
  if (schritt.value === 1) {
    if (s.fertig !== 'offen') return `Beide Zählweisen ergeben ${richtigZahl.value} Punkte.`
    if (tipps.value === 0) return 'Dieselbe Figur kann man auch anders zählen.'
    return `Wie viele Punkte hat Figur ${N_FRAGE}? Rechne mit beiden Termen.`
  }
  if (s.fertig !== 'offen') return `${richtigTerm.value} gehört zu dieser Zählweise.`
  return `Welcher Term gehört zu den Farben? Figur ${N_BILD}.`
})
const aufforderung = computed(() => (kannTippen.value ? 'Tippe auf den Knopf.' : 'Wähle eine Antwort.'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))
const knopfText = computed(() => (schritt.value === 0 ? (tipps.value === 0 ? 'Erste Gruppe' : 'Nächste Gruppe') : 'Anders zählen'))

/* Zeichnung */
const B = computed(() => masse.value.b * FELD + 16)
const H = computed(() => masse.value.h * FELD + 16)
const gruppeVon = (p: { g: [number | [number, number], number | [number, number]] }) => { const g = p.g[z.value]; return Array.isArray(g) ? g[0] : g }
const ringVon = (p: { g: [number | [number, number], number | [number, number]] }) => { const g = p.g[z.value]; return Array.isArray(g) ? g[1] : -1 }
const gezeigt = (p: { g: [number | [number, number], number | [number, number]] }) => schritt.value !== 0 || gruppen.value.indexOf(gruppeVon(p)) < tipps.value
const neu = (p: { g: [number | [number, number], number | [number, number]] }) => schritt.value === 0 && laeuft.value && gruppen.value.indexOf(gruppeVon(p)) === tipps.value - 1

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
        <div class="feld">
          <div class="bild">
            <svg :viewBox="`0 0 ${B} ${H}`" :width="B" :height="H" class="bild__svg" role="img" :aria-label="`Figur ${N_BILD} aus Punkten`">
              <template v-for="(p, i) in punkte" :key="i">
                <circle v-if="gezeigt(p) && ringVon(p) >= 0" :cx="8 + (p.x - masse.x0 + 0.5) * FELD" :cy="8 + (p.y - masse.y0 + 0.5) * FELD" :r="FELD * 0.38 + 3" fill="none" stroke-width="4" class="ring" :class="`f${ringVon(p)}`" />
                <circle
                  :cx="8 + (p.x - masse.x0 + 0.5) * FELD" :cy="8 + (p.y - masse.y0 + 0.5) * FELD" :r="FELD * 0.38"
                  class="pt" :class="[gezeigt(p) ? `f${gruppeVon(p)}` : 'fgrau', { 'pt--neu': neu(p) }]"
                />
              </template>
            </svg>
          </div>

          <div class="zeile" aria-live="polite">
            <template v-if="schritt === 0">
              <template v-for="(g, i) in summe" :key="i">
                <span v-if="i > 0" class="plus">+</span>
                <span class="chip" :class="`f${gruppen[i]}`">{{ g }}</span>
              </template>
              <span v-if="summe.length === 0" class="zeile__leer">&nbsp;</span>
            </template>
            <template v-else-if="schritt === 1">
              <span class="term term--a">{{ fam.zw[0].term }}</span>
              <span v-if="tipps >= 1" class="term term--b">{{ fam.zw[1].term }}</span>
            </template>
            <span v-else class="zeile__leer">&nbsp;</span>
          </div>

          <div class="aktion">
            <button v-if="kannTippen" type="button" class="pruefen" :disabled="laeuft" @click="tippen">{{ knopfText }}</button>
            <div v-else class="wahl">
              <button
                v-for="w in wahlen" :key="w" type="button" class="wahl__knopf" :class="{ 'wahl__knopf--text': schritt !== 1, 'wahl__knopf--ok': stand.gewaehlt === w && stand.fertig !== 'offen', 'wahl__knopf--blass': stand.fertig !== 'offen' && stand.gewaehlt !== w, 'wahl__knopf--falsch': stand.gewaehlt === w && stand.fertig === 'offen' }"
                :disabled="laeuft || stand.fertig !== 'offen'" @click="waehle(w)"
              >{{ w }}</button>
            </div>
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
.er__melde { display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 440px; }
.feld { width: min(640px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px; }


.bild { height: 250px; width: 100%; display: flex; align-items: center; justify-content: center; }
.bild__svg { max-width: 100%; max-height: 100%; }
.pt { stroke: var(--aufg-gold-rand); stroke-width: 1.5; transition: fill 0.5s; transform-box: fill-box; transform-origin: center; }
.pt--neu { animation: bereit 0.7s ease-out; }
.fgrau { fill: var(--aufg-gold-hinter); }
.f0 { fill: var(--aufg-antwort-a-1); background: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-1); }
.f1 { fill: var(--aufg-antwort-b-1); background: var(--aufg-antwort-b-1); stroke: var(--aufg-antwort-b-1); }
.f2 { fill: var(--aufg-antwort-c-1); background: var(--aufg-antwort-c-1); stroke: var(--aufg-antwort-c-1); }
.f3 { fill: var(--aufg-antwort-d-1); background: var(--aufg-antwort-d-1); stroke: var(--aufg-antwort-d-1); }
.f4 { fill: var(--aufg-richtig-1); background: var(--aufg-richtig-1); stroke: var(--aufg-richtig-1); }
.ring { fill: none; transition: stroke 0.5s; }
.zeile { min-height: 48px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; color: var(--aufg-frage-text); }
.chip { min-width: 40px; height: 40px; padding: 0 8px; box-sizing: border-box; display: grid; place-items: center; border-radius: 12px; color: var(--aufg-knopf-text); font-size: 22px; font-weight: 800; animation: bereit 0.6s ease-out; stroke: none; }
.plus { font-size: 24px; font-weight: 800; }
.term { padding: 6px 14px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 24px; font-weight: 800; animation: satz-rein 0.4s ease-out; }
.term--b { border-color: var(--aufg-antwort-a-1); }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.wahl__knopf { min-width: 72px; height: 56px; padding: 0 14px; border: 0; border-radius: 14px; font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.wahl__knopf--text { font-size: 20px; }
.wahl__knopf:disabled { cursor: default; }
.wahl__knopf--ok { background: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.wahl__knopf--blass { opacity: 0.35; }
.wahl__knopf--falsch { opacity: 0.45; animation: wackeln 0.45s ease-in-out; }
.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .chip, .term, .pt--neu { animation: none; } .pt { transition: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .bild { height: 230px; }
  .term { font-size: 20px; }
  .zeile { gap: 4px; }
  .chip { min-width: 34px; height: 34px; padding: 0 4px; font-size: 19px; border-radius: 10px; }
  .plus { font-size: 20px; }
  .wahl { gap: 8px; }
  .wahl__knopf { min-width: 58px; height: 52px; font-size: 24px; }
  .wahl__knopf--text { font-size: 17px; padding: 0 10px; }
  .pruefen { min-width: 200px; font-size: 20px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
