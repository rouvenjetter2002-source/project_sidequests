<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GrundGeschichte } from '../../api/types'
import { rechnungStimmt } from '../../api/termEingabe'
import MitmachAuswahl from './MitmachAuswahl.vue'
import MitmachNavigation from './MitmachNavigation.vue'
import MitmachZahl from './MitmachZahl.vue'

const props = defineProps<{ daten: GrundGeschichte; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const { a, b, art, einpacken, satz, fokus, term, grund } = props.daten
const zahlen = [String(a), String(b)]
const textteile = satz.split(/\d+/)
const schritt = ref(1)
const eingabe = ref('')
const stand = ref<'offen' | 'richtig' | 'loesung'>('offen')
const fertig = computed(() => stand.value !== 'offen')
const fehler = ref(false)
const aktionen = { plus: 'Dazulegen', minus: 'Wegnehmen', mal: 'Wiederholen', geteilt: 'Aufteilen' }
const auswahl = art === 'plus' || art === 'minus'
  ? [aktionen.plus, aktionen.minus] : [aktionen.mal, aktionen.geteilt]
const aktion = auswahl.indexOf(aktionen[art])
const hinweis = computed(() => {
  if (schritt.value === 1) return `Lies die Wörter direkt bei ${a} und ${b}. Worauf bezieht sich jede Zahl?`
  if (schritt.value === 2) return {
    plus: `Du startest mit ${a}. Wird die Menge durch die ${b} grösser oder kleiner?`,
    minus: `Du startest mit ${a}. Was bleibt ohne die ${b} übrig?`,
    mal: `Eine Gruppe enthält ${b}. Du brauchst ${a} solche Gruppen.`,
    geteilt: einpacken ? `Du hast insgesamt ${a}. In jede Gruppe gehören ${b}.` : `Du hast insgesamt ${a}. Es sollen ${b} gleich grosse Gruppen entstehen.`,
  }[art]
  return `Welches Zeichen passt zu «${aktionen[art]}»? Schreibe es zwischen ${a} und ${b}.`
})
function pruefen(ok: boolean) {
  if (fertig.value) return
  if (!ok && !fehler.value) {
    fehler.value = true
    eingabe.value = ''
    return
  }
  stand.value = ok ? 'richtig' : 'loesung'
  if (!ok && schritt.value === 3) eingabe.value = term
}
function wechseln(n: number) {
  if (n === 4) return emit('fertig')
  schritt.value = n
  fehler.value = false
  stand.value = 'offen'
  eingabe.value = ''
}

// Das gleiche Plättchen bleibt beim Aufteilen sichtbar und wandert in seine Gruppe.
const gruppen = art === 'mal' ? a : art === 'geteilt' ? (einpacken ? a / b : b) : 0
const proGruppe = gruppen ? (art === 'mal' ? b : a / gruppen) : 0
const anzahl = art === 'mal' ? a * b : art === 'plus' ? a + b : a
const gelegt = computed(() => schritt.value === 3 || fertig.value)
const spalten = Math.max(1, Math.min(gruppen, 4))
const breite = 360 / spalten
const hoehe = 152 / Math.max(1, Math.ceil(gruppen / spalten))
const reihe = proGruppe > 15 ? 7 : proGruppe > 9 ? 4 : Math.max(1, Math.ceil(proGruppe / 2))
const abstand = Math.min(20, (breite - 12) / reihe, (hoehe - 12) / Math.max(1, Math.ceil(proGruppe / reihe)))
function mitte(g: number) {
  const zeile = Math.floor(g / spalten)
  const n = Math.min(spalten, gruppen - zeile * spalten)
  return [180 + (g % spalten - (n - 1) / 2) * breite, (zeile + .5) * hoehe]
}
function position(i: number) {
  if (gruppen && (gelegt.value || art === 'mal')) {
    const g = Math.floor(i / proGruppe)
    const [x, y] = mitte(g)
    const j = i % proGruppe
    const inZeile = Math.min(reihe, proGruppe - Math.floor(j / reihe) * reihe)
    return { x: x + (j % reihe - (inZeile - 1) / 2) * abstand,
      y: y + (Math.floor(j / reihe) - (Math.ceil(proGruppe / reihe) - 1) / 2) * abstand, r: abstand * .38 }
  }
  const n = anzahl
  const proZeile = Math.min(n, n > 50 ? 14 : 10)
  const distanz = Math.min(26, 340 / proZeile, 144 / Math.ceil(n / proZeile))
  return { x: 180 + (i % proZeile - (proZeile - 1) / 2) * distanz,
    y: 76 + (Math.floor(i / proZeile) - (Math.ceil(n / proZeile) - 1) / 2) * distanz, r: distanz * .38 }
}
const punkte = computed(() => Array.from({ length: anzahl }, (_, i) => {
  const { x, y, r } = position(i)
  const neu = (art === 'plus' && i >= a) || (art === 'mal' && i >= b)
  const weg = art === 'minus' && i >= a - b && gelegt.value
  return { r, neu, weg, stil: {
    transform: `translate(${x}px, ${y}px) scale(${neu && !gelegt.value ? 0 : 1})`,
    transitionDelay: `${(i % 10) * 25}ms`,
  } }
}))
const bildtext = computed(() => {
  if (!gelegt.value) return art === 'mal' ? `Eine Gruppe mit ${b} Plättchen` : `${a} Plättchen`
  if (gruppen) return `${gruppen} Gruppen mit je ${proGruppe} Plättchen`
  return art === 'plus' ? `Zu ${a} kommen ${b} dazu` : `Von ${a} sind ${b} durchgestrichen`
})
</script>

<template>
  <section class="mg geschichte">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt} von 3`">
        <li v-for="i in 3" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === schritt, 'punkt--da': i < schritt }" />
      </ol>
    </header>
    <div class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel"><span :key="schritt" class="nr">{{ schritt }}</span>
          {{ schritt === 1 ? 'Tippe die passende Zahl an' : schritt === 2 ? 'Was machst du mit den Plättchen?' : 'Schreibe die Rechnung ohne Ergebnis' }}
        </div>
        <p v-if="schritt === 1" class="mg__satz">{{ daten.suchfrage }}</p>
        <p v-else class="mg__satz">{{ satz }}</p>
        <div class="mg__melde" role="status">
          <p v-if="fertig" class="mg__meldung">
            {{ stand === 'richtig' ? 'Richtig!' : 'Lösung' }}
            {{ schritt === 1 ? zahlen[fokus] : schritt === 2 ? grund : term }}
          </p>
          <p v-else-if="fehler" class="mg__meldung mg__meldung--fehler">{{ hinweis }}</p>
        </div>
      </div>
      <div class="mg__buehne">
        <MitmachAuswahl v-if="schritt === 1" :optionen="zahlen" :textteile="textteile" :richtig="fokus"
          :geloest="fertig" @wahl="pruefen($event === fokus)" />
        <template v-else>
          <svg viewBox="0 0 360 152" role="img" :aria-label="bildtext">
            <template v-if="gruppen">
              <rect v-for="g in gruppen" :key="g" :x="mitte(g-1)[0] - breite/2 + 3" :y="mitte(g-1)[1] - hoehe/2 + 3"
                :width="breite-6" :height="hoehe-6" rx="8" :class="{ sichtbar: gelegt || (art === 'mal' && g === 1) }" />
            </template>
            <g v-for="(p,i) in punkte" :key="i" :style="p.stil" :class="{ neu: p.neu, weg: p.weg }">
              <circle :r="p.r" />
              <path v-if="p.weg" :d="`M${-p.r} ${p.r} L${p.r} ${-p.r}`" />
            </g>
          </svg>
          <MitmachAuswahl v-if="schritt === 2" :optionen="auswahl" :richtig="aktion"
            :geloest="fertig" @wahl="pruefen($event === aktion)" />
          <MitmachZahl v-else v-model="eingabe" rechnung :ergebnis="stand"
            @pruefen="eingabe.trim() && pruefen(rechnungStimmt(eingabe, term))" />
        </template>
      </div>
    </div>
    <MitmachNavigation :zurueck-moeglich="schritt > 1" :letzte="schritt === 3" :geschafft="fertig || !!ohneSperre"
      @zurueck="wechseln(schritt - 1)" @weiter="wechseln(schritt + 1)" />
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.geschichte { color: var(--aufg-frage-text); text-align: center; }
.geschichte .mg__buehne { padding-bottom: var(--abstand-4); }
.geschichte .mg__melde { min-height: var(--hoehe-kopf); }
svg { display: block; width: min(100%, var(--breite-aufg-breitbild)); height: var(--bild-feld-hoehe); }
rect { fill: var(--aufg-faerbe-leer); stroke: var(--aufg-gold-rand); stroke-width: var(--linie-mittel); opacity: 0; }
.sichtbar { opacity: 1; }
circle { fill: var(--farbe-akzent); }
.neu circle { fill: var(--aufg-gold-1); }
.weg circle { fill: var(--farbe-text-leise); }
path { stroke: var(--aufg-falsch); stroke-width: var(--linie-aktiv); stroke-linecap: round; }
@media (prefers-reduced-motion: no-preference) {
  g, rect, circle { transition: transform .45s ease, opacity .45s ease, r .45s ease, fill .45s ease; }
  path { animation: streichen .4s ease-out; }
  @keyframes streichen { from { transform: scale(0); } }
}
@media (max-width: 760px) {
  svg { height: auto; }
  .geschichte .mg__satz { font-size: var(--text-gross); }
  .geschichte .mg__meldung { font-size: var(--text-normal); }
  .geschichte .mg__melde { min-height: var(--hoehe-aufg-antwort); }
  .geschichte .mg__buehne { gap: var(--abstand-2); }
}
</style>
