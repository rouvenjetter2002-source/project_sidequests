<script setup lang="ts">
/* Ein Teil einer Prüfungsfrage: Frage, Bild und Eingabe. Mit «nurLesen» steht statt der Eingabe die Antwort (Rückgabe und Korrektur). */
import { computed, useId } from 'vue'
import { antwortText, type PruefungTeil } from '../../api'
import { bereinigeFormelFeld } from '../../api/formelUmstellen'
import { bereinigeTermFeld } from '../../api/termEingabe'
import BeetFigur from './BeetFigur.vue'
import BruchEingabe from './BruchEingabe.vue'
import GraphFeld from './GraphFeld.vue'
import PlaettchenFigur from './PlaettchenFigur.vue'
import TabelleAnzeige from './TabelleAnzeige.vue'
import TermText from './TermText.vue'
import TreppenFigur from './TreppenFigur.vue'

const props = defineProps<{ teil: PruefungTeil; buchstabe: string; nurLesen?: boolean; /** Das gleiche Bild steht schon beim Teil davor */ ohneBild?: boolean }>()
const antwort = defineModel<string>({ default: '' })
const id = useId()
const text = computed(() => antwortText(props.teil, antwort.value))
/** Farbige Zusatzreihen unter dem Quadrat: die untersten «z» Zeilen jeder Spalte */
const zusatzPunkte = (m: number, z: number) => Array.from({ length: m * z }, (_, i) => Math.floor(i / z) * (m + z) + (i % z))

function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  const t = props.teil
  el.value = t.feld === 'formel' ? bereinigeFormelFeld(el.value) : t.art === 'term' ? bereinigeTermFeld(el.value) : el.value.replace(/[^0-9.,\-−]/g, '').slice(0, 8)
  antwort.value = el.value
}
</script>

<template>
  <section class="pt" :aria-label="`Teil ${buchstabe}`">
    <p class="pt__frage"><b class="pt__buchstabe">{{ buchstabe }})</b> <span :id="`${id}-f`"><TermText :text="teil.frage" /></span></p>
    <div v-if="!ohneBild && teil.figuren" class="pt__bilder" role="img" :aria-label="`Figur 1 bis ${teil.figuren.bis} aus Plättchen`">
      <figure v-for="n in teil.figuren.bis" :key="n"><PlaettchenFigur :p="{ s: teil.figuren.s, k: teil.figuren.k }" :n="n" :klein="teil.figuren.k > 5" /><figcaption>Figur {{ n }}</figcaption></figure>
    </div>
    <div v-if="!ohneBild && teil.quadrate" class="pt__bilder" role="img" :aria-label="`Die ersten ${teil.quadrate.bis} Quadrate aus Plättchen`">
      <figure v-for="m in teil.quadrate.bis" :key="m"><PlaettchenFigur :p="{ s: 0, k: m + (teil.quadrate.zusatz ?? 0) }" :n="m" :markiert="zusatzPunkte(m, teil.quadrate.zusatz ?? 0)" einfarbig klein /><figcaption>Figur {{ m }}</figcaption></figure>
    </div>
    <div v-if="teil.beet" class="pt__bild"><BeetFigur :beet="teil.beet" :reihen="teil.beet.breit" /></div>
    <div v-if="teil.graph" class="pt__bild"><GraphFeld :bild="teil.graph" /></div>
    <div v-if="teil.folge" class="pt__bild"><TreppenFigur :bild="teil.folge" /></div>
    <div v-if="teil.tabelle" class="pt__bild"><TabelleAnzeige :zahlen="teil.tabelle.zahlen" :dazu="teil.tabelle.dazu" :dazu-zeile="teil.tabelle.dazuZeile" /></div>

    <p v-if="nurLesen" class="pt__antwort"><span class="pt__leise">Antwort:</span> <b v-if="text"><TermText :text="text" /></b><span v-else class="pt__leise">keine</span></p>
    <div v-else-if="teil.art === 'wahl'" class="pt__wahl wahlgruppe" role="radiogroup" :aria-labelledby="`${id}-f`">
      <button v-for="(a, i) in teil.antworten" :key="i" type="button" role="radio" :aria-checked="antwort === String(i)" class="pt__option wahlknopf wahlknopf--feld" :class="[`wahlknopf--${'abcdef'[i % 6]}`, { 'wahlknopf--an': antwort === String(i) }]" @click="antwort = String(i)">
        <small class="wahlknopf__nr">{{ 'ABCDEF'[i] }}</small><span><TermText :text="a" /></span>
      </button>
    </div>
    <div v-else class="pt__eingabe">
      <label v-if="teil.etikett" class="pt__etikett" :for="id">{{ teil.etikett }}</label>
      <BruchEingabe v-if="teil.feld === 'bruch' || teil.feld === 'bruch-buchstabe'" v-model="antwort" :buchstabe-im-nenner="teil.feld === 'bruch-buchstabe'" />
      <input v-else :id="id" class="st-eingabe st-eingabe--breit pt__feld" :class="{ 'pt__feld--term': teil.art === 'term' }" type="text" :inputmode="teil.art === 'zahl' ? 'decimal' : 'text'" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" :aria-describedby="`${id}-f`" :value="antwort" @input="eintippen" />
    </div>
    <slot />
  </section>
</template>

<style scoped>
.pt { display: flex; flex-direction: column; gap: 14px; }
.pt__frage { margin: 0; font-size: 23px; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; }
.pt__buchstabe { color: var(--aufg-gold-text); }
.pt__bilder { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 12px 28px; }
.pt__bilder figure { margin: 0; display: grid; justify-items: center; gap: 4px; }
.pt__bilder figcaption { font-size: 15px; font-weight: 700; color: var(--aufg-text-klein); }
.pt__bild { width: min(420px, 100%); margin: 0 auto; }
.pt__wahl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.pt__option { min-height: 58px; padding: 10px 16px; font: inherit; font-size: 20px; line-height: 1.3; }
.pt__option span { min-width: 0; overflow-wrap: anywhere; }
.pt__eingabe { display: flex; align-items: center; justify-content: center; gap: 12px; }
.pt__etikett { font-size: 21px; font-weight: 700; color: var(--aufg-gold-text); }
.pt__feld--term { width: 214px; }
.pt__antwort { margin: 0; font-size: 20px; }
.pt__leise { color: var(--aufg-text-leise); }
@media (max-width: 760px) {
  .pt__frage { font-size: 19px; }
  .pt__wahl { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .pt__option { font-size: 18px; min-height: 52px; }
  .pt__feld--term { width: 178px; }
}
</style>
