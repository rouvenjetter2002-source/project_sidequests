<script setup lang="ts">
/* Erklärung zum Mitmachen für «Terme für Figuren aus Teilen» (Lernziel tv-5-4).
   Karte 1: Umfang. Das Kind tippt nacheinander alle vier Seiten an (sie leuchten und zeigen ihre Länge) und schreibt den Umfang als Term.
   Karte 2: Fläche. Mit dem Knopf wird die Figur in zwei Rechtecke zerlegt. Das Kind schreibt zuerst den unteren Teil, dann die ganze Fläche als Term.
   Karte 3 («Jetzt du!»): Rauminhalt eines Quaders als Term, danach die Probe mit einer Zahl.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsFigurMitmach } from '../../api'
import { lin5 } from '../../api/klammer'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'

const props = defineProps<{ daten: ErklaerungsFigurMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const L = computed(() => (['n', 'a', 'x'] as const)[props.daten.v % 3])
const v3 = computed(() => props.daten.v % 3)
const K1 = [3, 4, 5]
const K2: [number, number, number][] = [[3, 4, 2], [2, 3, 3], [4, 2, 2]]
const K3: [number, number][] = [[3, 4], [2, 5], [4, 3]]
const WERT = 2
const h1 = computed(() => K1[v3.value])
const f2 = computed(() => { const [a, w, b] = K2[v3.value]; return { h1: a, w2: w, h2: b, unten: lin5(a, 0, L.value), ganz: lin5(a, w * b, L.value) } })
const q3 = computed(() => { const [b, c] = K3[v3.value]; return { b, c, term: lin5(b * c, 0, L.value), wert: b * c * WERT } })
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)

interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; offen: boolean; seiten: boolean[] }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '', offen: false, seiten: [false, false, false, false] })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

const antworten = computed<string[]>(() => {
  if (schritt.value === 0) return ['', lin5(2, 2 * h1.value, L.value)]
  if (schritt.value === 1) return [f2.value.unten, f2.value.ganz]
  return [q3.value.term, String(q3.value.wert)]
})
const frageArt = computed<'term' | 'zahl'>(() => (schritt.value === 2 && stand.value.q === 1 ? 'zahl' : 'term'))
const geteilt = computed(() => schritt.value === 1 && stand.value.offen)
const kannOeffnen = computed(() => schritt.value === 1 && !stand.value.offen)
async function oeffnen() {
  if (laeuft.value || !kannOeffnen.value) return
  laeuft.value = true
  stand.value.offen = true
  await warte(1500)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}

watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

const bereit = computed(() => (schritt.value === 0 ? stand.value.q === 1 : schritt.value === 1 ? stand.value.offen : true))
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && bereit.value && !laeuft.value)
async function ende(art: 'richtig' | 'loesung') {
  stand.value.fertig = art
  stand.value.meldung = ''
  laeuft.value = true
  await warte(art === 'richtig' ? 900 : 1000)
  laeuft.value = false
}
async function naechsteFrage() {
  const s = stand.value
  s.q += 1
  s.fehler = 0
  s.meldung = ''
  eingabe.value = ''
  laeuft.value = true
  await warte(800)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}
const letzteFrage = computed(() => stand.value.q === 1)
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
async function seiteTippen(i: number) {
  const s = stand.value
  if (schritt.value !== 0 || s.q !== 0 || laeuft.value || s.seiten[i]) return
  s.seiten[i] = true
  if (s.seiten.every(Boolean)) {
    laeuft.value = true
    await warte(700)
    laeuft.value = false
    await naechsteFrage()
  }
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !bereit.value || !t) return
  const soll = antworten.value[s.q]
  const ok = frageArt.value === 'term' ? termStimmt(t, soll) : t === soll
  if (ok) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return letzteFrage.value ? ende('loesung') : naechsteFrage()
  s.meldung = tipp()
}
function tipp(): string {
  const q = stand.value.q
  if (schritt.value === 0) return `Zwei Seiten sind ${L.value} lang und zwei Seiten sind ${h1.value} lang.`
  if (schritt.value === 1) {
    const { h1: a, w2, h2 } = f2.value
    return q === 0 ? `Der untere Teil ist ${L.value} breit und ${a} hoch. Schreibe Breite mal Höhe.` : `Der obere Teil hat ${w2} mal ${h2}. Zähle beide Teile zusammen.`
  }
  const { b, c } = q3.value
  return q === 0 ? `Länge, Breite und Höhe werden malgenommen: ${L.value}, ${b} und ${c}.` : `Setze ${L.value} = ${WERT} ein: ${b} ⋅ ${c} ⋅ ${WERT}.`
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Der Umfang', 'Eine Figur zerlegen', 'Jetzt du!'])[schritt.value])
const etikett = computed(() => (frageArt.value === 'zahl' ? 'Inhalt:' : 'Term:'))
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    if (s.fertig !== 'offen') return `Zweimal ${L.value} und zweimal ${h1.value}: ${antworten.value[1]}.\nAlle Seiten am Rand zählen.`
    return s.q === 0 ? `Ein Rechteck, ${L.value} breit und ${h1.value} hoch.\nTippe nacheinander auf alle vier Seiten.` : 'Der Umfang ist der Weg um die Figur.\nSchreibe ihn als Term.'
  }
  if (schritt.value === 1) {
    const { w2, h2, unten, ganz } = f2.value
    if (s.fertig !== 'offen') return `Unten ${unten}, oben ${w2} ⋅ ${h2} = ${w2 * h2}.\nZusammen: ${ganz}.`
    if (!s.offen) return 'Diese Figur hat zwei Teile.\nTeile sie mit dem Knopf.'
    return s.q === 0 ? 'Wie gross ist der untere Teil?\nSchreibe es als Term.' : 'Und die ganze Fläche?\nZähle beide Teile zusammen.'
  }
  const { b, c, term, wert } = q3.value
  if (s.fertig !== 'offen') return `${b} ⋅ ${c} = ${b * c}, also ${term}.\nBei ${L.value} = ${WERT} sind es ${wert}.`
  return s.q === 0 ? `Ein Quader: ${L.value} lang, ${b} breit, ${c} hoch.\nSchreibe den Rauminhalt als Term.` : `Probe: Wie gross ist der Rauminhalt\nbei ${L.value} = ${WERT}?`
})
const aufforderung = computed(() => (schritt.value === 0 && stand.value.q === 0 ? 'Tippe auf die Seiten.' : kannOeffnen.value ? 'Tippe auf den Knopf.' : 'Tippe die Antwort ein und tippe auf «Prüfen».'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))
/* Karte 1: Seiten (oben, rechts, unten, links) */
const SEITEN = [
  { x1: 70, y1: 50, x2: 350, y2: 50, tx: 210, ty: 34, a: 'middle' as const, lang: true },
  { x1: 350, y1: 50, x2: 350, y2: 180, tx: 366, ty: 123, a: 'start' as const, lang: false },
  { x1: 70, y1: 180, x2: 350, y2: 180, tx: 210, ty: 214, a: 'middle' as const, lang: true },
  { x1: 70, y1: 50, x2: 70, y2: 180, tx: 54, ty: 123, a: 'end' as const, lang: false },
]
const quaderMeld = computed(() => `Quader mit den Kanten ${L.value}, ${q3.value.b} und ${q3.value.c}`)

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
          <div class="fig">
            <!-- Karte 1: Rechteck mit vier Seiten zum Antippen -->
            <svg v-if="schritt === 0" viewBox="0 0 420 240" role="img" :aria-label="`Rechteck ${L} breit, ${h1} hoch`">
              <rect x="70" y="50" width="280" height="130" class="fig__rahmen" />
              <g v-for="(s, i) in SEITEN" :key="i">
                <line :x1="s.x1" :y1="s.y1" :x2="s.x2" :y2="s.y2" class="seite" :class="{ 'seite--an': stand.seiten[i] }" />
                <line :x1="s.x1" :y1="s.y1" :x2="s.x2" :y2="s.y2" class="seite__ziel" @click="seiteTippen(i)" />
                <text v-if="stand.seiten[i]" :key="`t${i}`" :x="s.tx" :y="s.ty" :text-anchor="s.a" class="fig__t">{{ s.lang ? L : h1 }}</text>
              </g>
            </svg>
            <!-- Karte 2: L-Form, wird in zwei Rechtecke zerlegt -->
            <svg v-else-if="schritt === 1" viewBox="0 0 420 250" role="img" :aria-label="`L-Form: unten ${L} breit und ${f2.h1} hoch, oben ${f2.w2} breit und ${f2.h2} hoch`">
              <rect x="70" y="130" width="280" height="90" class="teil" :class="geteilt ? 'teil--blau' : 'teil--grau'" />
              <rect x="70" y="50" width="110" height="80" class="teil" :class="geteilt ? 'teil--orange' : 'teil--grau'" />
              <line x1="70" y1="130" x2="180" y2="130" pathLength="1" stroke-dasharray="1" :stroke-dashoffset="geteilt ? 0 : 1" class="schnitt" />
              <text x="210" y="246" text-anchor="middle" class="fig__t">{{ L }}</text>
              <text x="364" y="182" text-anchor="start" class="fig__t">{{ f2.h1 }}</text>
              <text x="125" y="38" text-anchor="middle" class="fig__t">{{ f2.w2 }}</text>
              <text x="56" y="98" text-anchor="end" class="fig__t">{{ f2.h2 }}</text>
              <text v-if="geteilt && (stand.fertig === 'offen' ? stand.q === 0 : true)" :key="`u${stand.q}${stand.fertig}`" x="210" y="186" text-anchor="middle" class="fig__t fig__t--gross">{{ stand.q === 0 && stand.fertig === 'offen' ? '?' : f2.unten }}</text>
              <text v-else-if="geteilt" :key="`v${stand.q}`" x="210" y="186" text-anchor="middle" class="fig__t fig__t--gross">{{ f2.unten }}</text>
              <text v-if="stand.fertig !== 'offen'" x="125" y="100" text-anchor="middle" class="fig__t fig__t--gross">{{ f2.w2 * f2.h2 }}</text>
            </svg>
            <!-- Karte 3: Quader -->
            <svg v-else viewBox="0 0 420 240" role="img" :aria-label="quaderMeld">
              <polygon points="80,70 130,35 340,35 290,70" class="teil teil--orange" />
              <polygon points="290,70 340,35 340,145 290,180" class="teil teil--grau" />
              <rect x="80" y="70" width="210" height="110" class="teil teil--blau" />
              <text x="185" y="214" text-anchor="middle" class="fig__t">{{ L }}</text>
              <text x="64" y="132" text-anchor="end" class="fig__t">{{ q3.c }}</text>
              <text x="332" y="190" text-anchor="start" class="fig__t">{{ q3.b }}</text>
            </svg>
          </div>
          <div class="fig__wert">{{ schritt === 2 && stand.q === 1 ? `${L} = ${WERT}` : '' }}</div>

          <div class="aktion">
            <button v-if="kannOeffnen" type="button" class="pruefen" :disabled="laeuft" @click="oeffnen">Figur teilen</button>
          </div>
          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`fg-eingabe-${schritt}`">{{ etikett }}</label>
            <input
              :id="`fg-eingabe-${schritt}`" ref="feld" v-model="eingabe" class="eingabe" :class="[{ 'eingabe--falsch': falschWackeln }, { 'eingabe--term': frageArt === 'term' }]" type="text"
              :inputmode="frageArt === 'term' ? 'text' : 'numeric'" :maxlength="frageArt === 'term' ? 10 : 3" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="laeuft"
              @input="frageArt === 'term' && (eingabe = bereinigeTermFeld(eingabe))"
            />
            <button type="submit" class="pruefen pruefen--klein" :disabled="!eingabe.trim() || laeuft">Prüfen</button>
          </form>
          <div v-else class="eingaberei eingaberei--leer" />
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


.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 34px; }
.etikett2 { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--term { width: 150px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen--klein { min-width: 120px; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 12px; }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }



.fig { width: min(440px, 100%); height: 250px; }
.fig svg { width: 100%; height: 100%; display: block; }
.fig__rahmen { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.teil { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill 0.8s; }
.teil--blau { fill: var(--aufg-antwort-a-1); }
.teil--orange { fill: var(--aufg-antwort-b-1); }
.teil--grau { fill: var(--aufg-zweit-flaeche); }
.schnitt { stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; transition: stroke-dashoffset 0.9s ease-in-out; }
.fig__t { font-size: 26px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; animation: satz-rein 0.4s ease-out; }
.fig__t--gross { font-size: 30px; fill: var(--aufg-knopf-text); }
.seite { stroke: var(--aufg-gold-rand); stroke-width: 6; stroke-linecap: round; transition: stroke 0.4s, stroke-width 0.4s; fill: none; }
.seite--an { stroke: var(--aufg-antwort-a-1); stroke-width: 10; }
.seite__ziel { stroke: transparent; stroke-width: 34; stroke-linecap: round; cursor: pointer; fill: none; }
.fig__wert { min-height: 30px; font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); text-align: center; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .fig__t { animation: none; } .teil, .schnitt { transition: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .fig { height: 220px; }
  .fig__t { font-size: 24px; }
  .fig__wert { font-size: 20px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett2 { font-size: 18px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett2 { font-size: 18px; }
  .pruefen { min-width: 200px; font-size: 20px; }
  .pruefen--klein { min-width: 110px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
