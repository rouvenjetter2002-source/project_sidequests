<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GrundMitmach } from '../../api/types'

const props = defineProps<{ daten: GrundMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const { a, b, art, original, schon, rechnung, farbe } = props.daten
const bild = original ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(original.svg.replace('fill="#172d43"', 'fill="white"')) : undefined
const zeichen = { plus: '+', minus: '−', mal: '·', geteilt: ':' }[art]
const gruppen = art === 'mal' || art === 'geteilt'
const ergebnis = { plus: a + b, minus: a - b, mal: a * b, geteilt: b }[art]
const farben = ['var(--farbe-akzent)', 'var(--aufg-gold-1)', 'var(--aufg-antwort-a-1)']
const schritt = ref(1)
const eingabe = ref('')
const fehler = ref(0)
const fertig = ref(false)
const hinweis = ref('')
const gemacht = ref<number[]>([])
const ziel = art === 'mal' ? a : b - schon
const offen = computed(() => ziel - gemacht.value.length)
const bauen = computed(() => schritt.value === 2 && offen.value > 0)
const frei = computed(() => props.ohneSperre || (schritt.value === 2 ? !bauen.value : fertig.value))
const loesung = computed(() => schritt.value === 1 ? (original ? zeichen : String(a)) : String(schon ? b - schon : ergebnis))
const start = original ? {
  plus: 'Du legst beide Farben zusammen. Welches Zeichen passt?',
  minus: 'Du nimmst die markierten Plättchen weg. Welches Zeichen passt?',
  mal: 'Du suchst die Gesamtzahl in gleich vollen Schachteln. Welches Zeichen passt?',
  geteilt: 'Du verteilst alles gleichmässig. Welches Zeichen passt?',
}[art] : {
  plus: 'Wie viele Plättchen liegen zuerst links?',
  minus: 'Mit wie vielen Plättchen beginnst du?',
  mal: 'Wie viele Schachteln brauchst du?',
  geteilt: 'Auf wie viele Schachteln verteilst du die Plättchen?',
}[art]
const aktion = {
  plus: 'Tippe auf den Vorrat. Lege alle Plättchen dazu.',
  minus: `Tippe Plättchen an, bis ${b} durchgestrichen sind.`,
  mal: `Tippe jede Schachtel an. Fülle sie mit je ${b} Plättchen.`,
  geteilt: 'Tippe auf den Vorrat. Jede Schachtel erhält ein Plättchen.',
}[art]
const frage = schon ? {
  plus: 'Wie viele Plättchen hast du rechts ergänzt?',
  minus: 'Wie viele Plättchen hast du zusätzlich durchgestrichen?',
  mal: 'Wie viele Plättchen hast du pro Schachtel ergänzt?',
  geteilt: 'Wie viele Plättchen hast du pro Schachtel ergänzt?',
}[art] : {
  plus: 'Wie viele Plättchen liegen jetzt zusammen?',
  minus: 'Wie viele Plättchen bleiben übrig?',
  mal: 'Wie viele Plättchen liegen in allen Schachteln zusammen?',
  geteilt: 'Wie viele Plättchen liegen in einer Schachtel?',
}[art]
const tipp = computed(() => {
  if (schritt.value === 1) return {
    plus: original ? `Zu ${a} Plättchen kommen ${b} dazu.` : 'Die erste Zahl steht für die linke Farbe.',
    minus: original ? `Von ${a} Plättchen fallen ${b} weg.` : 'Die erste Zahl gibt die Anfangsmenge an.',
    mal: original ? `Die Menge ${b} kommt ${a}-mal vor.` : 'Die erste Zahl zählt die Schachteln.',
    geteilt: original ? `Verteile ${a*b} Plättchen auf ${a} Schachteln.` : 'Die Zahl nach dem Doppelpunkt zählt die Schachteln.',
  }[art]
  if (schon) return `Am Anfang waren es schon ${schon}. Zähle nur die neuen Markierungen.`
  return {
    plus: `Beginne bei ${a} und zähle die zweite Farbe dazu.`,
    minus: `Zähle nur die Plättchen ohne Strich. Lass die ${b} gestrichenen aus.`,
    mal: `Zähle in ${b}er-Schritten. Du hast ${a} Schachteln.`,
    geteilt: `Zähle nur in einer der ${a} Schachteln.`,
  }[art]
})

function pruefen(wert: string) {
  if (fertig.value || !wert) return
  if (wert !== loesung.value && ++fehler.value === 1) {
    hinweis.value = tipp.value
    eingabe.value = ''
    return
  }
  fertig.value = true
  eingabe.value = loesung.value
  hinweis.value = ''
}

function wechseln(n: number) {
  if (n === 4) return emit('fertig')
  schritt.value = n
  fehler.value = 0
  fertig.value = false
  eingabe.value = ''
  hinweis.value = ''
  if (n === 3 && !offen.value) return
  gemacht.value = n === 3 ? Array.from({ length: ziel }, (_, i) => art === 'minus' ? a - schon - i : i + 1) : []
}
function legen(i: number) {
  if (bauen.value && !gemacht.value.includes(i)) gemacht.value.push(i)
}
function anzahl(i: number) {
  return art === 'geteilt' ? schon + gemacht.value.length : gemacht.value.includes(i) ? b : schon
}
const quelle = ref<HTMLElement>()
function fliegen(el: Element) {
  if (!quelle.value || !el.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const von = quelle.value.getBoundingClientRect()
  const zu = el.getBoundingClientRect()
  const x = von.left + von.width / 2 - zu.left - zu.width / 2
  const y = von.top + von.height / 2 - zu.top - zu.height / 2
  el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'translate(0,0)' }], { duration: 370, easing: 'ease-out' })
}
</script>

<template>
  <section class="grund" :style="{ '--eins': farben[farbe], '--zwei': farben[(farbe + 1) % 3] }">
    <header>
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt} von 3`">
        <li v-for="i in 3" :key="i" :class="{ jetzt: i === schritt, da: i < schritt }" />
      </ol>
    </header>
    <div :key="schritt" class="karte">
      <div class="titel"><span>{{ schritt }}</span>{{ schritt === 1 ? (original ? 'Bild verstehen' : 'Rechnung verstehen') : schritt === 2 ? 'Mach mit' : 'Zähle nach' }}</div>
      <div class="satz" aria-live="polite">{{ schritt === 1 ? start : schritt === 2 ? aktion : frage }}</div>
      <div class="buehne">
        <img v-if="schritt === 1 && original" :src="bild" :alt="original.alt" />
        <strong v-else class="rechnung">{{ rechnung }}<template v-if="schritt === 3 && fertig"> = {{ ergebnis }}</template></strong>
        <template v-if="schritt !== 1">
          <button v-if="art === 'plus' || art === 'geteilt'" ref="quelle" class="quelle" :disabled="!bauen" @click="legen(gemacht.length + 1)">
            <i :class="{ zweite: art === 'plus' }" /> Vorrat · {{ offen * (art === 'geteilt' ? a : 1) }}
          </button>
          <div v-if="gruppen" class="boxen">
            <button v-for="i in a" :key="i" class="box" :class="{ voll: anzahl(i) === b }"
              :disabled="!bauen || art !== 'mal' || gemacht.includes(i)" :aria-label="`Schachtel ${i}, ${anzahl(i)} Plättchen`" @click="legen(i)">
              <TransitionGroup name="legen" @enter="fliegen">
                <i v-for="j in anzahl(i)" :key="j" :class="{ neu: schon && j > schon }" />
              </TransitionGroup>
              <span v-if="!anzahl(i)" class="leer">{{ art === 'mal' ? '+' : i }}</span>
            </button>
          </div>
          <div v-else-if="art === 'minus'" class="feld">
            <button v-for="i in a" :key="i" class="einzeln" :disabled="!bauen || i > a - schon || gemacht.includes(i)"
              :aria-label="`Plättchen ${i}`" :aria-pressed="i > a - schon || gemacht.includes(i)" @click="legen(i)">
              <i :class="{ weg: i > a - schon || gemacht.includes(i), neu: schon && gemacht.includes(i) }" />
            </button>
          </div>
          <div v-else class="felder">
            <div class="feld"><i v-for="i in a" :key="i" /></div>
            <TransitionGroup tag="div" class="feld rechts" @enter="fliegen">
              <i v-for="i in schon + gemacht.length" :key="i" :class="{ neu: schon && i > schon }" />
            </TransitionGroup>
          </div>
          <span v-if="schritt === 2" aria-live="polite">{{ gemacht.length }}<template v-if="art === 'mal' || (!schon && art !== 'geteilt')"> von {{ ziel }}</template>
            {{ art === 'mal' ? 'Schachteln gefüllt' : art === 'geteilt' ? 'pro Schachtel verteilt' : art === 'minus' ? 'weggenommen' : 'dazugelegt' }}</span>
          <span v-else-if="schon">Goldener Rand = neu</span>
        </template>
        <div v-if="schritt === 1 && original" class="wahl">
          <button v-for="z in ['+', '−', '·', ':']" :key="z" :disabled="fertig" :class="{ korrekt: fertig && z === zeichen }" @click="pruefen(z)">{{ z }}</button>
        </div>
        <form v-else-if="schritt !== 2" @submit.prevent="pruefen(eingabe)">
          <input v-model="eingabe" aria-label="Deine Antwort" inputmode="numeric" maxlength="2" pattern="[0-9]+" :disabled="fertig" />
          <button type="submit" :disabled="fertig || !eingabe">Prüfen</button>
        </form>
      </div>
      <p role="status" :class="{ tipp: hinweis }">
        <template v-if="hinweis">{{ hinweis }}</template>
        <template v-else-if="fertig">{{ fehler === 2 ? 'Lösung' : 'Richtig' }} ·
          {{ schritt === 1 ? rechnung : schon ? `${b} − ${schon} = ${b - schon}` : `${rechnung} = ${ergebnis}` }}
        </template>
        <template v-else-if="schritt === 2 && !offen">Das Bild ist vollständig.</template>
      </p>
    </div>
    <footer>
      <button v-if="schritt > 1" type="button" class="zurueck" @click="wechseln(schritt - 1)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <button type="button" class="weiter" :disabled="!frei" @click="wechseln(schritt + 1)">
        <svg v-if="frei" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ schritt === 3 ? 'Verstanden' : 'Weiter' }}
      </button>
    </footer>
  </section>
</template>

<style scoped>
.grund { width: 100%; color: var(--aufg-frage-text); text-align: center; font-size: var(--text-gross); --gold: linear-gradient(var(--aufg-gold-1), var(--aufg-gold-2)); }
header, footer, .punkte, .titel, button, form, .wahl, .felder { display: flex; align-items: center; justify-content: center; gap: var(--abstand-3); }
header { justify-content: space-between; padding-right: var(--hoehe-bedienelement); }
h3, p, .punkte { margin: 0; padding: 0; }
h3 { font-size: var(--text-kachel); color: var(--aufg-gold-text); }
.punkte { list-style: none; gap: var(--abstand-2); }
li { width: var(--abstand-3); aspect-ratio: 1; border-radius: 50%; background: var(--aufg-gold-hinter); border: var(--linie-duenn) solid var(--aufg-gold-rand); }
.da { background: var(--aufg-gold-rand); }
.jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }
.karte, .buehne { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); }
.karte { padding-block: var(--abstand-3); }
.titel { font-size: var(--text-abschnitt); font-weight: var(--gewicht-fett); color: var(--aufg-gold-text); }
.titel span { display: grid; place-items: center; width: var(--hoehe-bedienelement-klein); aspect-ratio: 1; border-radius: 50%; background: var(--gold); color: var(--aufg-knopf-text); font-size: var(--text-muenze-handy); }
.satz { font-size: var(--text-logo); line-height: 1.3; font-weight: var(--gewicht-halbfett); text-wrap: balance; }
p { min-height: 1.5em; color: var(--aufg-richtig); font-size: var(--text-titel); font-weight: var(--gewicht-halbfett); }
.tipp { background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); border: var(--linie-mittel) solid var(--aufg-falsch-rand); border-radius: var(--radius); padding: var(--abstand-2); }
.buehne { width: 100%; min-height: var(--hoehe-aufg-buehne-hoch); justify-content: center; gap: var(--abstand-4); }
img { width: 100%; height: var(--bild-feld-hoehe); object-fit: contain; }
button, input { box-sizing: border-box; min-height: var(--hoehe-bedienelement); border-radius: var(--radius-gross); font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-gold-rand); padding: var(--abstand-2) var(--abstand-4); }
button:enabled { cursor: pointer; }
button:enabled:hover { filter: brightness(1.15); }
button:enabled:active { transform: translateY(var(--linie-mittel)); }
button:focus-visible, input:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--abstand-1); }
footer { justify-content: flex-end; }
.zurueck { margin-right: auto; background: transparent; border: none; opacity: .85; }
.weiter, button[type=submit], .quelle { min-height: var(--hoehe-kopf-handy); padding-inline: var(--abstand-5); font-size: var(--text-titel); }
.weiter:enabled { background: var(--gold); border-color: transparent; color: var(--aufg-knopf-text); box-shadow: 0 var(--abstand-1) var(--aufg-gold-kante); }
button[type=submit], .quelle:enabled { background: linear-gradient(var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); border: none; color: var(--aufg-knopf-text); box-shadow: 0 var(--abstand-1) var(--aufg-antwort-a-kante); }
button[type=submit]:disabled, .wahl button:disabled:not(.korrekt) { opacity: .55; }
input { text-align: center; width: 2.5em; font-size: var(--text-seite); }
.rechnung { font-size: var(--text-aufg-frage); }
.wahl button { font-size: var(--text-seite); width: var(--hoehe-aufg-antwort); aspect-ratio: 1; padding: 0; }
.wahl button:enabled:hover, .zurueck:hover { background: var(--aufg-gold-hinter); }
.korrekt { background: var(--aufg-richtig-hinter); border-color: var(--aufg-richtig-rand); }
.feld, .box { display: grid; gap: var(--abstand-1); align-content: center; justify-content: center; justify-items: center; }
.feld { grid-template-columns: repeat(7, auto); }
.felder { width: 100%; }
.felder .feld { width: 45%; grid-template-columns: repeat(5, auto); }
.boxen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); width: min(100%, var(--breite-aufg-breitbild)); }
.box { width: 30%; min-height: calc(var(--hoehe-bedienelement) * 2); grid-template-columns: repeat(4, auto); padding: var(--abstand-1); }
.box:enabled { border-style: dashed; }
.voll { background: var(--farbe-akzent-sanft); }
.leer { grid-column: 1 / -1; color: var(--farbe-text-leise); font-size: var(--text-titel); }
.quelle { display: flex; align-items: center; gap: var(--abstand-2); }
.einzeln { padding: var(--abstand-1); display: grid; place-items: center; min-height: var(--hoehe-bedienelement-klein); }
.einzeln { background: transparent; border-color: transparent; }
i { display: block; position: relative; width: clamp(var(--abstand-4), 5vw, var(--abstand-5)); aspect-ratio: 1; border-radius: 50%; background: var(--eins); box-shadow: inset 0 calc(-1 * var(--linie-aktiv)) var(--aufg-chip-flaeche); }
.rechts i, .quelle .zweite { background: var(--zwei); }
.weg { background: var(--farbe-text-leise); }
.weg::after { content: ''; position: absolute; left: -15%; top: 45%; width: 130%; height: var(--linie-aktiv); background: var(--aufg-falsch); transform: rotate(-45deg); }
.neu { outline: var(--linie-mittel) solid var(--aufg-gold-1); outline-offset: var(--linie-duenn); }
@media (prefers-reduced-motion: no-preference) {
  .karte { animation: rein var(--dauer-mittel) ease-out; }
  @keyframes rein { from { opacity: 0; transform: translateX(var(--abstand-3)); } }
  .weg::after { animation: streichen var(--dauer-mittel) ease-out; }
  .legen-enter-active { animation: setzen var(--dauer-mittel) ease-out; }
  @keyframes streichen { from { transform: rotate(-45deg) scaleX(0); } }
  @keyframes setzen { from { transform: scale(.15); } }
}
@media (max-width: 540px) {
  .karte, .wahl, .buehne { gap: var(--abstand-2); }
  h3 { font-size: var(--text-abschnitt); }
  .titel, .satz, p, .weiter, .zurueck, button[type=submit], .quelle { font-size: var(--text-gross); }
  .weiter, .zurueck, button[type=submit], .quelle { min-height: var(--hoehe-bedienelement); padding-inline: var(--abstand-2); gap: var(--abstand-1); }
  .rechnung { font-size: var(--text-kachel); }
  img { height: min(45vw, var(--bild-feld-hoehe)); }
  .feld { grid-template-columns: repeat(6, auto); }
  .box { width: 46%; min-height: var(--hoehe-kopf); }
  .felder .feld { grid-template-columns: repeat(4, auto); }
  .buehne { min-height: var(--bild-vorschau-hoehe); }
  .wahl button { width: min(17vw, var(--hoehe-kopf-handy)); font-size: var(--text-kachel); }
}
</style>
