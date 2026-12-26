<script setup lang="ts">
/* Eine Prüfungsaufgabe: Frage, Bild und Eingabe. Mit «nurLesen» steht statt der Eingabe die Antwort (Rückgabe und Korrektur). */
import { computed, useId } from 'vue'
import { antwortText, type PruefungFrage } from '../../api'
import { bereinigeFormelFeld } from '../../api/formelUmstellen'
import { bereinigeTermFeld } from '../../api/termEingabe'
import { hoelzchenMasse } from '../../api/hoelzchen'
import BeetFigur from './BeetFigur.vue'
import BruchEingabe from './BruchEingabe.vue'
import GraphFeld from './GraphFeld.vue'
import HoelzchenFigur from './HoelzchenFigur.vue'
import PlaettchenFigur from './PlaettchenFigur.vue'
import TabelleAnzeige from './TabelleAnzeige.vue'
import TermText from './TermText.vue'
import TreppenFigur from './TreppenFigur.vue'

const props = defineProps<{ aufgabe: PruefungFrage; nurLesen?: boolean; /** Bei «mehrfach» nach der Prüfung: die richtigen Nummern */ richtig?: string }>()
const antwort = defineModel<string>({ default: '' })
const id = useId()
const text = computed(() => antwortText(props.aufgabe, antwort.value))
/** Farbige Zusatzreihen unter dem Quadrat: die untersten «z» Zeilen jeder Spalte */
const zusatzPunkte = (m: number, z: number) => Array.from({ length: m * z }, (_, i) => Math.floor(i / z) * (m + z) + (i % z))

/* ---------- Aussagen ankreuzen ---------- */
const gewaehlt = computed(() => antwort.value.split(',').filter(Boolean).map(Number))
const richtige = computed(() => props.richtig?.split(',').map(Number))
const zuViele = computed(() => gewaehlt.value.length > (props.aufgabe.stimmen ?? 99))
function kreuze(i: number) {
  const neu = gewaehlt.value.includes(i) ? gewaehlt.value.filter((x) => x !== i) : [...gewaehlt.value, i]
  antwort.value = neu.sort((a, b) => a - b).join(',')
}
/** Alle Figuren im gleichen Massstab: Die Breite richtet sich nach der Zeichnung */
const holzBreite = (n: number) => hoelzchenMasse(props.aufgabe.hoelzchen!.form, n).b + 0.56

function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  const t = props.aufgabe
  el.value = t.feld === 'formel' ? bereinigeFormelFeld(el.value) : t.art === 'term' ? bereinigeTermFeld(el.value) : el.value.replace(/[^0-9.,\-−]/g, '').slice(0, 8)
  antwort.value = el.value
}
</script>

<template>
  <div class="pt">
    <p :id="`${id}-f`" class="pt__frage"><TermText :text="aufgabe.frage" /></p>
    <div v-if="aufgabe.hoelzchen" class="pt__holz" role="img" :aria-label="`Figur 1 bis ${aufgabe.hoelzchen.bis} aus Hölzchen`">
      <figure v-for="m in aufgabe.hoelzchen.bis" :key="m" :style="{ flex: `${holzBreite(m)} 1 0` }"><HoelzchenFigur :form="aufgabe.hoelzchen.form" :figur="m" /><figcaption>Figur {{ m }}</figcaption></figure>
    </div>
    <div v-if="aufgabe.strecke" class="pt__strecke" role="img" :aria-label="`Teilstücke: ${aufgabe.strecke.join(', ')}`">
      <span v-for="(x, i) in aufgabe.strecke" :key="i" :class="`pt__stueck--${x}`">{{ x }}</span>
    </div>
    <div v-if="aufgabe.quadrate" class="pt__bilder" role="img" :aria-label="`Die ersten ${aufgabe.quadrate.bis} Quadrate aus Plättchen`">
      <figure v-for="m in aufgabe.quadrate.bis" :key="m"><PlaettchenFigur :p="{ s: 0, k: m + (aufgabe.quadrate.zusatz ?? 0) }" :n="m" :markiert="zusatzPunkte(m, aufgabe.quadrate.zusatz ?? 0)" einfarbig klein /><figcaption>Figur {{ m }}</figcaption></figure>
    </div>
    <div v-if="aufgabe.beet" class="pt__bild pt__bild--beet"><BeetFigur :beet="aufgabe.beet" :reihen="aufgabe.beet.breit" /></div>
    <div v-if="aufgabe.graph" class="pt__bild"><GraphFeld :bild="aufgabe.graph" /></div>
    <div v-if="aufgabe.folge" class="pt__bild"><TreppenFigur :bild="aufgabe.folge" /></div>
    <div v-if="aufgabe.tabelle" class="pt__bild"><TabelleAnzeige :zahlen="aufgabe.tabelle.zahlen" :dazu="aufgabe.tabelle.dazu" :dazu-zeile="aufgabe.tabelle.dazuZeile" /></div>

    <div v-if="aufgabe.art === 'mehrfach'" class="pt__aussagen">
      <p v-if="!nurLesen" class="pt__klein" :class="{ 'pt__klein--achtung': zuViele }" role="status">{{ zuViele ? `Du hast ${gewaehlt.length} angekreuzt. Es stimmen aber nur ${aufgabe.stimmen}.` : `Kreuze an. Es stimmen ${aufgabe.stimmen} Aussagen.` }}</p>
      <component :is="nurLesen ? 'p' : 'label'" v-for="(a, i) in aufgabe.antworten" :key="i" class="pt__aussage" :class="{ 'pt__aussage--an': gewaehlt.includes(i), 'pt__aussage--fest': nurLesen }">
        <input type="checkbox" :checked="gewaehlt.includes(i)" :disabled="nurLesen" @change="kreuze(i)" />
        <span><TermText :text="a" /></span>
        <b v-if="nurLesen && richtige" class="pt__stimmt" :class="{ 'pt__stimmt--ja': richtige.includes(i) }">{{ richtige.includes(i) ? '✓ stimmt' : '✗ stimmt nicht' }}</b>
      </component>
    </div>
    <p v-else-if="nurLesen && aufgabe.art === 'text' && text" class="pt__antwort pt__antwort--text"><span class="pt__leise">Antwort:</span> <b>{{ text }}</b></p>
    <textarea v-else-if="aufgabe.art === 'text' && !nurLesen" class="pt__text" rows="4" maxlength="600" placeholder="Schreibe deine Rechnung und einen Satz." :aria-labelledby="`${id}-f`" :value="antwort" @input="antwort = ($event.target as HTMLTextAreaElement).value" />
    <p v-else-if="nurLesen" class="pt__antwort"><span class="pt__leise">Antwort:</span> <b v-if="text"><TermText :text="text" /></b><span v-else class="pt__leise">keine</span></p>
    <div v-else-if="aufgabe.art === 'wahl'" class="pt__wahl wahlgruppe" role="radiogroup" :aria-labelledby="`${id}-f`">
      <button v-for="(a, i) in aufgabe.antworten" :key="i" type="button" role="radio" :aria-checked="antwort === String(i)" class="pt__option wahlknopf wahlknopf--feld" :class="[`wahlknopf--${'abcdef'[i % 6]}`, { 'wahlknopf--an': antwort === String(i) }]" @click="antwort = String(i)">
        <small class="wahlknopf__nr">{{ 'ABCDEF'[i] }}</small><span><TermText :text="a" /></span>
      </button>
    </div>
    <div v-else class="pt__eingabe">
      <label v-if="aufgabe.etikett" class="pt__etikett" :for="id">{{ aufgabe.etikett }}</label>
      <BruchEingabe v-if="aufgabe.feld === 'bruch' || aufgabe.feld === 'bruch-buchstabe'" v-model="antwort" :buchstabe-im-nenner="aufgabe.feld === 'bruch-buchstabe'" />
      <input v-else :id="id" class="st-eingabe st-eingabe--breit pt__feld" :class="{ 'pt__feld--term': aufgabe.art === 'term' }" type="text" :inputmode="aufgabe.art === 'zahl' ? 'decimal' : 'text'" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" :aria-describedby="`${id}-f`" :value="antwort" @input="eintippen" />
    </div>
    <p v-if="aufgabe.beispiel && !nurLesen" class="pt__klein pt__klein--mitte">Beispiel für die Eingabe: {{ aufgabe.beispiel }}</p>
    <p v-if="aufgabe.rechenweg && !nurLesen" class="pt__rechenweg"><b>Mit Rechenweg:</b> Schreibe ihn auf dein Prüfungsblatt. Ohne Rechenweg gibt es nur 0.5 Punkte.</p>
    <slot />
  </div>
</template>

<style scoped>
.pt { display: flex; flex-direction: column; gap: 14px; }
.pt__frage { margin: 0; font-size: 23px; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; white-space: pre-line; }
.pt__bilder { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 12px 28px; }
.pt__bilder figure { margin: 0; display: grid; justify-items: center; gap: 4px; }
.pt__bilder figcaption { font-size: 15px; font-weight: 700; color: var(--aufg-text-klein); }
.pt__bild { width: min(420px, 100%); margin: 0 auto; }
.pt__holz { display: flex; align-items: flex-end; gap: 12px 24px; width: min(460px, 100%); margin: 0 auto; }
.pt__holz figure { margin: 0; min-width: 0; display: grid; justify-items: center; gap: 4px; }
.pt__holz figure :deep(.fig) { width: 100%; height: auto; }
.pt__holz figcaption { font-size: 15px; font-weight: 700; color: var(--aufg-text-klein); }
.pt__strecke { display: flex; gap: 3px; width: min(520px, 100%); margin: 0 auto; }
.pt__strecke span { display: grid; place-items: center; min-width: 0; height: 46px; border-radius: 6px; font-size: 21px; font-weight: 700; flex: 2 1 0; color: var(--aufg-frage-text); text-shadow: var(--stein-text-schatten); background: var(--aufg-antwort-b-2); }
.pt__strecke .pt__stueck--a { flex-grow: 3; background: var(--aufg-antwort-a-2); }
.pt__strecke .pt__stueck--c { flex-grow: 1.4; background: var(--aufg-antwort-c-2); }
.pt__klein { margin: 0; font-size: 16px; font-weight: 600; color: var(--aufg-text-leise); }
.pt__klein--mitte { text-align: center; }
.pt__klein--achtung { color: var(--aufg-gold-text); }
.pt__rechenweg { margin: 0; padding: 10px 14px; border: var(--st-rand) solid var(--st-hinweis-rand); border-radius: 10px; background: var(--st-hinweis-flaeche); color: var(--st-hinweis-text); font-size: 17px; line-height: 1.35; }
.pt__aussagen { display: grid; gap: 8px; }
.pt__aussage { display: flex; align-items: center; gap: 12px; margin: 0; min-height: 48px; padding: 8px 14px; border: var(--st-rand) solid var(--aufg-chip-rand); border-radius: 10px; background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; line-height: 1.3; cursor: pointer; }
.pt__aussage--fest { cursor: default; min-height: 0; }
.pt__aussage:not(.pt__aussage--fest):hover { filter: brightness(1.12); }
.pt__aussage--an { border-color: var(--aufg-gold-1); }
.pt__aussage input { flex: none; width: 24px; height: 24px; margin: 0; accent-color: var(--aufg-gold-1); cursor: inherit; }
.pt__aussage span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.pt__stimmt { flex: none; font-size: 16px; color: var(--aufg-text-leise); }
.pt__stimmt--ja { color: var(--aufg-richtig-ring); }
.pt__text { box-sizing: border-box; width: 100%; min-height: 116px; padding: 12px 14px; border: var(--st-rand) solid var(--aufg-gold-1); border-radius: 10px; background: var(--aufg-zweit-flaeche); color: inherit; font: inherit; font-size: 19px; line-height: 1.4; resize: vertical; }
.pt__text::placeholder { color: var(--aufg-text-leise); }
.pt__antwort--text b { white-space: pre-line; overflow-wrap: anywhere; }
.pt__bild--beet { width: min(290px, 100%); }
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
  .pt__aussage, .pt__text { font-size: 17px; }
  .pt__option { font-size: 18px; min-height: 52px; }
  .pt__feld--term { width: 178px; }
}
</style>
