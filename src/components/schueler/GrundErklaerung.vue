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
const vorschau = computed(() => schritt.value === 1 && !!original)
function gestrichen(i: number) {
  return i > a - (vorschau.value ? b : schon) || gemacht.value.includes(i)
}
const titel = computed(() => {
  if (schritt.value === 1) return original ? 'Welches Zeichen passt?' : 'Was bedeuten die Zahlen?'
  if (schritt.value === 3) return schon ? 'Wie viel fehlt?' : 'Wie lautet das Ergebnis?'
  return { plus: 'Dazulegen', minus: 'Wegnehmen', mal: 'Schachteln füllen', geteilt: 'Gleichmässig verteilen' }[art]
})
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
  plus: 'Du legst die Plättchen beider Farben zusammen.',
  minus: 'Du nimmst die markierten Plättchen weg.',
  mal: 'In jeder Schachtel liegen gleich viele Plättchen. Du suchst die Gesamtzahl.',
  geteilt: 'Du verteilst alles gleichmässig.',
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
  if (vorschau.value) return b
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
  <section class="mg grund" :style="{ '--eins': farben[farbe], '--zwei': farben[(farbe + 1) % 3] }">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt} von 3`">
        <li v-for="i in 3" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === schritt, 'punkt--da': i < schritt }" />
      </ol>
    </header>
    <div :key="schritt" class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel"><span class="nr">{{ schritt }}</span>{{ titel }}</div>
        <p class="mg__satz" aria-live="polite">{{ schritt === 1 ? start : schritt === 2 ? aktion : frage }}</p>
        <div class="mg__melde">
          <p role="status" class="mg__meldung" :class="{ 'mg__meldung--fehler tipp': hinweis, ok: fertig || (schritt === 2 && !offen) }">
            <template v-if="hinweis">{{ hinweis }}</template>
            <template v-else-if="fertig">{{ fehler === 2 ? 'Lösung' : 'Richtig' }} ·
              {{ schritt === 1 ? rechnung : schon ? `${b} − ${schon} = ${b - schon}` : `${rechnung} = ${ergebnis}` }}
            </template>
            <template v-else-if="schritt === 2 && !offen">Das Bild ist vollständig.</template>
          </p>
        </div>
      </div>
      <div class="mg__buehne">
        <strong v-if="!vorschau" class="rechnung">{{ rechnung }}<template v-if="schritt === 3 && fertig"> = {{ ergebnis }}</template></strong>
        <strong v-else-if="art === 'geteilt'" class="gesamt">{{ a * b }} Plättchen</strong>
        <div v-if="vorschau || schritt !== 1" class="brett" :class="{ vorschau }" :aria-label="vorschau ? original?.alt : undefined">
          <button v-if="schritt === 2 && (art === 'plus' || art === 'geteilt')" ref="quelle" class="quelle pruefen" :disabled="!bauen" @click="legen(gemacht.length + 1)">
            <i :class="{ zweite: art === 'plus' }" /> Vorrat · {{ offen * (art === 'geteilt' ? a : 1) }}
          </button>
          <div v-if="gruppen" class="boxen" :style="{ '--spalten': Math.ceil(b / 2) }">
            <button v-for="i in a" :key="i" class="box" :class="{ voll: !vorschau && anzahl(i) === b }"
              :disabled="!bauen || art !== 'mal' || gemacht.includes(i)" :aria-label="`Schachtel ${i}, ${anzahl(i)} Plättchen`" @click="legen(i)">
              <TransitionGroup name="legen" @enter="fliegen">
                <i v-for="j in anzahl(i)" :key="j" :class="{ neu: schon && j > schon }" />
              </TransitionGroup>
              <span v-if="!anzahl(i)" class="leer">{{ art === 'mal' ? '+' : i }}</span>
            </button>
          </div>
          <div v-else-if="art === 'minus'" class="feld">
            <button v-for="i in a" :key="i" class="einzeln" :disabled="!bauen || gestrichen(i)"
              :aria-label="`Plättchen ${i}`" :aria-pressed="gestrichen(i)" @click="legen(i)">
              <i :class="{ weg: gestrichen(i), neu: schon && gemacht.includes(i) }" />
            </button>
          </div>
          <div v-else class="felder" :style="{ '--links': Math.min(5, a), '--rechts': Math.min(5, b) }">
            <div class="feld"><i v-for="i in a" :key="i" /></div>
            <TransitionGroup tag="div" class="feld rechts" @enter="fliegen">
              <i v-for="i in (vorschau ? b : schon + gemacht.length)" :key="i" :class="{ neu: schon && i > schon }" />
            </TransitionGroup>
          </div>
          <span v-if="schritt === 2" class="stand" aria-live="polite">{{ gemacht.length }}<template v-if="art === 'mal' || (!schon && art !== 'geteilt')"> von {{ ziel }}</template>
            {{ art === 'mal' ? 'Schachteln gefüllt' : art === 'geteilt' ? 'pro Schachtel verteilt' : art === 'minus' ? 'weggenommen' : 'dazugelegt' }}</span>
          <span v-else-if="schon">Goldener Rand = neu</span>
        </div>
        <div v-if="vorschau" class="wahl">
          <button class="pruefen zeichen" v-for="z in ['+', '−', '·', ':']" :key="z" :disabled="fertig" :class="{ korrekt: fertig && z === zeichen }" @click="pruefen(z)">{{ z }}</button>
        </div>
        <form v-else-if="schritt !== 2" class="antwortzeile" @submit.prevent="pruefen(eingabe)">
          <input class="eingabe" :class="{ 'eingabe--ok': fertig && fehler < 2, 'eingabe--loesung': fehler === 2 }" v-model="eingabe" aria-label="Deine Antwort" inputmode="numeric" maxlength="2" pattern="[0-9]+" :disabled="fertig" />
          <button type="submit" class="pruefen" :disabled="fertig || !eingabe">Prüfen</button>
        </form>
      </div>
    </div>
    <footer class="mg__fuss">
      <button v-if="schritt > 1" type="button" class="zurueck" @click="wechseln(schritt - 1)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <button type="button" class="weiter" :class="{ 'weiter--frei': frei }" :disabled="!frei" @click="wechseln(schritt + 1)">
        <svg v-if="frei" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ schritt === 3 ? 'Verstanden' : 'Weiter' }}
      </button>
    </footer>
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.grund { font-family: var(--schrift); color: var(--aufg-frage-text); }
.grund .mg__karte { min-height: var(--hoehe-held); }
.grund .mg__text { min-height: 0; }
.grund .mg__buehne { padding-bottom: var(--abstand-5); gap: var(--abstand-6); }
.ok { color: var(--aufg-richtig); }
.rechnung { font-size: var(--text-aufg-frage); line-height: 1.2; letter-spacing: var(--abstand-code); }
.gesamt { font-size: var(--text-abschnitt); }
.wahl, .felder, .boxen, .quelle, .brett { display: flex; align-items: center; justify-content: center; gap: var(--abstand-4); }
.zeichen { width: var(--hoehe-aufg-antwort); padding: 0; font-size: var(--text-seite); }
.zeichen:disabled:not(.korrekt) { opacity: .35; }
.zeichen.korrekt { background: var(--aufg-richtig); box-shadow: 0 var(--abstand-1) var(--aufg-richtig-rand); }
.pruefen:disabled { cursor: default; }
.pruefen:enabled:hover { filter: brightness(1.1); }
.brett { width: 100%; flex-direction: column; --punkt: var(--text-seite); --luecke: var(--abstand-2); }
.feld, .box { display: grid; justify-content: center; align-content: center; gap: var(--luecke); }
.feld { grid-template-columns: repeat(7, auto); }
.felder { align-items: flex-start; gap: var(--abstand-5); }
.felder .feld { grid-template-columns: repeat(var(--links), auto); }
.felder .rechts { grid-template-columns: repeat(var(--rechts), var(--punkt)); }
.felder .rechts:empty { grid-template-columns: none; }
.felder .feld:empty { min-width: var(--punkt); min-height: var(--punkt); border: var(--linie-aktiv) dashed var(--aufg-gold-rand); border-radius: 50%; }
.boxen { flex-wrap: wrap; max-width: var(--breite-aufg-breitbild); gap: var(--abstand-3); --punkt: var(--text-kachel); }
.box { grid-template-columns: repeat(var(--spalten), var(--punkt)); min-height: calc(var(--punkt) * 2 + var(--luecke) + 2 * var(--abstand-3) + 2 * var(--linie-aktiv)); padding: var(--abstand-3); background: var(--aufg-faerbe-leer); border: var(--linie-aktiv) dashed var(--aufg-gold-rand); border-radius: var(--abstand-4); }
.box:enabled, .einzeln:enabled { cursor: pointer; }
.box:enabled:hover, .voll { background: var(--aufg-faerbe-hover); border-color: var(--aufg-antwort-a-1); }
.voll { border-style: solid; }
.leer { grid-column: 1 / -1; font-size: var(--text-kachel); color: var(--aufg-gold-text); font-weight: var(--gewicht-fett); }
.stand { color: var(--aufg-gold-text); font-weight: var(--gewicht-halbfett); font-size: var(--text-muenze-handy); }
.einzeln { display: grid; place-items: center; padding: 0; border: none; background: transparent; }
i { display: block; position: relative; width: var(--punkt); aspect-ratio: 1; border-radius: 50%; background: var(--eins); box-shadow: inset 0 calc(-1 * var(--abstand-1)) var(--aufg-schatten-mittel); }
.quelle i { width: var(--abstand-5); border: var(--linie-mittel) solid var(--aufg-knopf-text); }
.rechts i, .quelle .zweite { background: var(--zwei); }
.weg { background: var(--farbe-text-leise); }
.weg::after { content: ''; position: absolute; left: -15%; top: 45%; width: 130%; height: var(--abstand-1); border-radius: var(--radius-rund); background: var(--aufg-falsch); transform: rotate(-45deg); }
.neu, .einzeln:enabled:hover i { outline: var(--linie-mittel) solid var(--aufg-gold-1); outline-offset: var(--linie-duenn); }
@media (prefers-reduced-motion: no-preference) {
  .weg::after { animation: streichen var(--dauer-mittel) ease-out; }
  .vorschau i, .legen-enter-active { animation: setzen var(--dauer-mittel) ease-out backwards; }
  .vorschau .felder .feld { animation: zusammen var(--dauer-mittel) ease-out backwards; }
  .vorschau .rechts { --richtung: 1; }
  @keyframes zusammen { from { transform: translateX(calc(var(--richtung, -1) * var(--abstand-6))); } }
  @keyframes streichen { from { transform: rotate(-45deg) scaleX(0); } }
  @keyframes setzen { from { transform: scale(.15); } }
}
@media (max-width: 760px) {
  .grund .mg__karte { min-height: 0; }
  .grund .mg__buehne { padding-bottom: var(--abstand-2); gap: var(--abstand-4); }
  .wahl { gap: var(--abstand-2); }
  .zeichen { width: min(17vw, var(--hoehe-kopf-handy)); font-size: var(--text-kachel); }
  .brett { --punkt: min(8vw, var(--text-kachel)); --luecke: var(--abstand-1); }
  .felder { --punkt: min(6vw, var(--text-kachel)); gap: var(--abstand-2); }
  .boxen { --punkt: min(5.5vw, var(--abstand-5)); gap: var(--abstand-2); }
  .box { padding: var(--abstand-2); min-height: calc(var(--punkt) * 2 + var(--luecke) + 2 * var(--abstand-2) + 2 * var(--linie-aktiv)); }
  .rechnung { font-size: var(--text-seite); }
  .eingabe { width: 2em; }
  .mg__fuss { gap: var(--abstand-2); }
  .zurueck, .weiter, .pruefen:not(.zeichen) { padding-inline: var(--abstand-3); }
}
</style>
