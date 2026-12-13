<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GrundMitmach } from '../../api/types'

const props = defineProps<{ daten: GrundMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const { a, b, art, original, schon, rechnung, farbe } = props.daten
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
    <header>Erklärung <span>{{ schritt }} von 3</span></header>
    <h3>{{ schritt === 1 ? start : schritt === 2 ? aktion : frage }}</h3>
    <div class="buehne">
      <img v-if="schritt === 1 && original" :src="'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(original.svg)" :alt="original.alt" />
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
    <footer>
      <button class="zurueck" @click="wechseln(Math.max(1, schritt - 1))">{{ schritt === 1 ? 'Neu starten' : 'Zurück' }}</button>
      <button class="weiter" :disabled="!frei" @click="wechseln(schritt + 1)">{{ schritt === 3 ? 'Verstanden' : 'Weiter' }}</button>
    </footer>
  </section>
</template>

<style scoped>
.grund { width: 100%; display: grid; gap: var(--abstand-3); color: var(--aufg-frage-text); text-align: center; font-size: var(--text-gross); }
header, footer, form, .wahl, .felder { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); }
header, footer { justify-content: space-between; }
header { padding-right: var(--hoehe-bedienelement); color: var(--farbe-text-leise); }
h3, p { margin: 0; min-height: 2.5em; display: grid; place-content: center; text-wrap: balance; }
h3 { font-size: var(--text-abschnitt); }
p { color: var(--aufg-richtig); font-weight: var(--gewicht-halbfett); }
.tipp { background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); border-radius: var(--radius); padding: var(--abstand-2); }
.buehne { min-height: calc(var(--bild-feld-hoehe) + var(--hoehe-kopf) * 2); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); }
img { width: min(100%, var(--breite-aufg-breitbild)); height: var(--bild-feld-hoehe); object-fit: contain; background: var(--farbe-text-hell); border-radius: var(--radius); }
button, input { box-sizing: border-box; min-height: var(--hoehe-bedienelement); border-radius: var(--radius); font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-chip-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); padding: var(--abstand-2) var(--abstand-4); }
button:enabled { cursor: pointer; border-color: var(--farbe-akzent); }
button:enabled:hover { box-shadow: 0 0 0 var(--linie-aktiv) var(--farbe-akzent-sanft); }
button:enabled:active { transform: scale(.96); }
button:focus-visible, input:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--abstand-1); }
.weiter:enabled, button[type=submit]:enabled, .korrekt { background: var(--farbe-akzent); color: var(--aufg-knopf-text); }
.weiter:disabled, button[type=submit]:disabled { opacity: .5; }
input { text-align: center; width: 4em; }
.wahl button, input, .rechnung { font-size: var(--text-kachel); }
.wahl button { width: 2em; padding: var(--abstand-1); }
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
.einzeln:disabled { background: transparent; border-color: transparent; }
i { display: block; position: relative; width: clamp(var(--abstand-4), 5vw, var(--abstand-5)); aspect-ratio: 1; border-radius: 50%; background: var(--eins); box-shadow: inset 0 calc(-1 * var(--linie-aktiv)) var(--aufg-chip-flaeche); }
.rechts i, .quelle .zweite { background: var(--zwei); }
.weg { background: var(--farbe-text-leise); }
.weg::after { content: ''; position: absolute; left: -15%; top: 45%; width: 130%; height: var(--linie-aktiv); background: var(--aufg-falsch); transform: rotate(-45deg); }
.neu { outline: var(--linie-mittel) solid var(--aufg-gold-1); outline-offset: var(--linie-duenn); }
@media (prefers-reduced-motion: no-preference) {
  .weg::after { animation: streichen var(--dauer-mittel) ease-out; }
  .legen-enter-active { animation: setzen var(--dauer-mittel) ease-out; }
  @keyframes streichen { from { transform: rotate(-45deg) scaleX(0); } }
  @keyframes setzen { from { transform: scale(.15); } }
}
@media (max-width: 540px) {
  .grund, .buehne { gap: var(--abstand-2); }
  h3 { font-size: var(--text-gross); }
  .feld { grid-template-columns: repeat(6, auto); }
  .box { width: 46%; min-height: var(--hoehe-kopf); }
  .felder .feld { grid-template-columns: repeat(4, auto); }
  .buehne { min-height: var(--bild-vorschau-hoehe); }
  .wahl button { font-size: var(--text-titel); }
}
</style>
