<script setup lang="ts">
/* Eine Aufgabe auf der Übungsseite des Dossiers: Frage, Bild, Platz für den Rechenweg, Antwort. Nur für den Druck. */
import { computed } from 'vue'
import { BUCHSTABEN, type DossierAufgabe } from '../../api/dossier'
import TermText from './TermText.vue'
import HoelzchenFolge from './HoelzchenFolge.vue'
import PlaettchenFolge from './PlaettchenFolge.vue'

const props = defineProps<{ aufgabe: DossierAufgabe; nr: number }>()
const alsUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
const svgUrl = computed(() => (props.aufgabe.svg ? alsUrl(props.aufgabe.svg) : ''))
/** Bei Ankreuz-Aufgaben braucht es kaum Platz zum Rechnen */
const platz = computed(() => !props.aufgabe.aussagen && !props.aufgabe.gitter && !props.aufgabe.rechteck)
</script>

<template>
  <article class="da">
    <p class="da__frage"><span class="da__nr">{{ nr }}</span><b><TermText :text="aufgabe.frage" /></b></p>
    <div v-if="aufgabe.folge" class="da__bild da__bild--holz"><HoelzchenFolge :folge="aufgabe.folge" /></div>
    <div v-if="aufgabe.plaettchen" class="da__bild da__bild--platte"><PlaettchenFolge :folge="aufgabe.plaettchen" /></div>
    <div v-if="svgUrl" class="da__svg"><img :src="svgUrl" alt="" /></div>
    <table v-if="aufgabe.zettel" class="da__zettel"><tbody><tr v-for="z in aufgabe.zettel" :key="z.links"><td>{{ z.links }}</td><td>{{ z.rechts }}</td></tr></tbody></table>
    <ul v-if="aufgabe.zeilen" class="da__zeilen" :class="{ 'da__zeilen--frei': aufgabe.ohneNummer }"><li v-for="(z, i) in aufgabe.zeilen" :key="i"><span v-if="aufgabe.zeilen.length > 1 && !aufgabe.ohneNummer">{{ i ? `Zeile ${i}` : 'Aufgabe' }}</span>{{ z }}</li></ul>
    <div v-if="aufgabe.reihe" class="da__reihe"><span v-for="(z, i) in aufgabe.reihe" :key="i">{{ z ?? '' }}</span></div>
    <div v-if="aufgabe.gitter" class="da__gitter"><span v-for="(f, i) in aufgabe.gitter" :key="i">{{ f ?? '' }}</span></div>
    <table v-if="aufgabe.rechteck" class="da__rechteck"><tbody><tr v-for="(z, i) in aufgabe.rechteck" :key="i"><td v-for="(f, k) in z" :key="k">{{ f ?? '' }}</td></tr></tbody></table>
    <table v-if="aufgabe.aussagen" class="da__aussagen">
      <thead><tr><th /><th v-for="k in aufgabe.spalten ?? ['immer', 'manchmal', 'nie']" :key="k">{{ k }}</th></tr></thead>
      <tbody><tr v-for="x in aufgabe.aussagen" :key="x"><td>{{ x }}</td><td v-for="k in 3" :key="k"><i class="da__kasten" /></td></tr></tbody>
    </table>
    <ul v-if="aufgabe.optionen" class="da__optionen" :class="{ 'da__optionen--bild': aufgabe.optionenBild }"><li v-for="(o, i) in aufgabe.optionen" :key="o"><i class="da__kasten" /><b>{{ BUCHSTABEN[i] }}</b><img v-if="aufgabe.optionenBild" :src="alsUrl(aufgabe.optionenBild[o])" alt="" /><span v-else><TermText :text="o" /></span></li></ul>
    <div v-if="platz" class="da__platz" :class="{ 'da__platz--gross': aufgabe.zeichnen, 'da__platz--klein': aufgabe.optionen }" />
    <p v-if="aufgabe.etikett" class="da__antwort"><span>{{ aufgabe.etikett }}</span><i /></p>
  </article>
</template>

<style scoped>
.da { display: flex; flex-direction: column; gap: 2.5mm; min-width: 0; padding: 3mm 4mm; border: 1.5px solid var(--aufg-chip-rand); border-radius: 3mm; font-size: 16px; line-height: 1.3; --aufg-faerbe-leer: transparent; --aufg-antwort-a-1: var(--farbe-akzent-dunkel); --aufg-gold-1: var(--farbe-seite); }
.da__frage { display: flex; align-items: flex-start; gap: 2.5mm; margin: 0; }
.da__nr { flex: none; display: grid; place-items: center; width: 6.5mm; height: 6.5mm; border: 1.5px solid var(--farbe-akzent-dunkel); border-radius: 50%; font-size: 14px; font-weight: 700; color: var(--farbe-akzent-dunkel); }
.da__bild { overflow: hidden; }
.da__bild :deep(.folge) { width: 100%; padding: 0; gap: 4px; }
.da__bild :deep(.folge__kopf) { display: none; }
.da__bild :deep(.folge__liste) { flex-wrap: nowrap; gap: 6mm; }
.da__bild :deep(.folge__bild) { min-height: 0; }
.da__bild :deep(.folge__p) { stroke: var(--aufg-frage-text); }
/* Hölzchen: natürliche Breite, das Dossier verkleinert dann die ganze Reihe. So sind alle Hölzchen gleich gross. */
.da__bild--holz :deep(.folge) { width: max-content; margin: 0 auto; }
.da__bild--holz :deep(.folge__figur) { flex: none; }
.da__bild--holz :deep(:is(.folge__name, .folge__zahl)) { font-size: 21px; }
.da__bild--platte :deep(.folge__liste) { flex-wrap: wrap; gap: 2mm 3.5mm; }
.da__bild--platte :deep(.folge__name) { font-size: 13px; }
.da__bild--platte :deep(.folge__chip) { min-width: 11mm; height: 9mm; padding: 0 1mm; font-size: 18px; }
.da__svg { text-align: center; }
.da__svg img { max-width: 100%; height: 42mm; object-fit: contain; }
.da__zettel { align-self: center; border: 1.5px solid var(--aufg-text-klein); border-collapse: collapse; }
.da__zettel td { padding: 1mm 4mm; border-top: 1px solid var(--aufg-chip-rand); }
.da__zettel td + td { text-align: right; font-weight: 700; }
.da__zeilen { display: grid; gap: 1.5mm; margin: 0; padding: 0; list-style: none; font-size: 18px; font-weight: 700; text-align: center; }
.da__zeilen span { display: inline-block; width: 20mm; font-size: 14px; font-weight: 400; text-align: left; }
.da__zeilen li:has(span) { text-align: left; }
.da__zeilen--frei { justify-content: start; gap: 3mm; text-align: left; white-space: pre-wrap; }
.da__reihe { display: flex; justify-content: center; gap: 2mm; }
.da__reihe span { display: grid; place-items: center; min-width: 11mm; height: 9mm; border: 1.5px solid var(--aufg-text-klein); border-radius: 1.5mm; font-weight: 700; }
.da__gitter { align-self: center; display: grid; grid-template-columns: repeat(3, 21mm); border: 1px solid var(--aufg-text-klein); }
.da__gitter span { display: grid; place-items: center; height: 11mm; border: 1px solid var(--aufg-text-klein); font-weight: 700; }
.da__rechteck { width: 100%; table-layout: fixed; border-collapse: collapse; text-align: center; font-weight: 700; }
.da__rechteck td:first-child:not(:only-child) { width: 20mm; }
.da__rechteck td { height: 15mm; padding: 1mm; border: 1.5px solid var(--aufg-text-klein); }
.da__rechteck tr:first-child td { height: 10mm; }
.da__rechteck tr:first-child td:first-child { font-size: 12px; font-weight: 400; }
.da__aussagen { width: 100%; border-collapse: collapse; }
.da__aussagen th { font-size: 13px; }
.da__aussagen td { padding: 1.2mm 0; border-top: 1px solid var(--aufg-chip-rand); font-weight: 700; }
.da__aussagen td + td { text-align: center; }
.da__kasten { flex: none; display: inline-block; width: 4.5mm; height: 4.5mm; border: 1.5px solid var(--aufg-text-klein); border-radius: 0.8mm; vertical-align: middle; }
.da__optionen { display: grid; gap: 1.5mm; margin: 0; padding: 0; list-style: none; }
.da__optionen li { display: flex; align-items: flex-start; gap: 2mm; }
.da__optionen--bild { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.da__optionen img { flex: 1; min-width: 0; height: 27mm; object-fit: contain; object-position: left; }
.da__platz { flex: 1 0 10mm; }
.da__platz--gross { flex-basis: 24mm; }
.da__platz--klein { flex-basis: 0; }
.da__antwort { display: flex; align-items: flex-end; gap: 2mm; margin: 0; font-weight: 700; }
.da__antwort i { flex: 1; border-bottom: 1.5px solid var(--aufg-text-klein); }
</style>
