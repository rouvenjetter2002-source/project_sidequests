<script setup lang="ts">
import { computed } from 'vue'
import { dunklesBild } from '../../api/dunkelBild'
import { aufgabenBilder } from '../../assets/aufgaben'
import type { TafelFrage } from '../../api'
import BruchText from '../schueler/BruchText.vue'

const props = defineProps<{ inhalt: TafelFrage }>()
const svgUrl = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(dunklesBild(svg))
const bild = computed(() => {
  const b = props.inhalt.bild
  if (b?.svg) return svgUrl(b.svg)
  if (b?.name && Object.hasOwn(aufgabenBilder, b.name)) return aufgabenBilder[b.name]
  return undefined
})
// Wie im Solo-Modus, skaliert auf die Breite der Karte im Whiteboard.
const faktor = computed(() => {
  const n = props.inhalt.frage.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2').length
  return n <= 50 ? 1 : n <= 90 ? .82 : n <= 140 ? .68 : .56
})
const bilder = computed(() => props.inhalt.antworten.every(a => a.svg))
const buchstaben = 'ABCDEF'
function farben(i: number) {
  const buchstabe = buchstaben.charAt(i).toLowerCase()
  const basis = '--aufg-antwort-' + buchstabe
  return {
    '--oben': 'var(' + basis + (buchstabe === 'e' ? '-licht)' : '-1)'),
    '--unten': 'var(' + basis + '-2)',
    '--kante': 'var(' + basis + '-kante)',
    '--buchstabe': 'var(' + basis + '-buchstabe)',
  }
}
</script>

<template>
  <div class="karte" data-thema="schueler">
    <article>
      <div class="kopf" :class="{ breit: inhalt.bild?.breit }">
        <strong :style="{ '--faktor': faktor }"><BruchText :text="inhalt.frage" /></strong>
        <img v-if="bild" :src="bild" :alt="inhalt.bild?.alt" draggable="false" />
      </div>
      <div v-if="inhalt.antworten.length" class="antworten" :class="{ bilder }">
        <div v-for="(a,i) in inhalt.antworten" :key="i" class="antwort" :style="farben(i)">
          <b>{{ buchstaben[i] }}</b>
          <img v-if="a.svg" :src="svgUrl(a.svg)" :alt="a.alt" draggable="false" />
          <BruchText v-if="a.text" :text="a.text" />
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.karte { container-type: inline-size; font-family: var(--schrift); }
article {
  background: var(--aufg-karte);
  color: var(--aufg-frage-text);
  border-radius: 2cqw;
  box-shadow: var(--aufg-buehne-schatten);
  display: grid;
  gap: 3cqw;
  padding: 3cqw 3.5cqw 4cqw;
  font-size: 4.6cqw;
  font-weight: 700;
  line-height: 1.2;
  text-align: left;
}
.kopf { display: flex; align-items: center; gap: 3cqw; min-width: 0; }
strong { min-width: 0; flex: 1; font-size: max(3.5cqw, calc(1em * var(--faktor))); font-weight: inherit; white-space: pre-line; text-wrap: pretty; }
img { display: block; object-fit: contain; border-radius: 1.5cqw; }
.kopf img { width: 37%; height: 27cqw; }
.breit { flex-direction: column; align-items: stretch; }
.breit img { align-self: center; width: 90%; height: auto; max-height: 48cqw; }
.antworten { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 2.6cqw 2cqw; }
.antwort {
  display: flex;
  align-items: center;
  min-height: 12cqw;
  gap: 2cqw;
  padding: 1.5cqw 2cqw;
  border-radius: 1.7cqw;
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--oben) 40%, var(--unten)) 0 57%, var(--unten) 57.2%);
  box-shadow: 0 .65cqw 0 var(--kante);
  font-size: 3.9cqw;
  line-height: 1.15;
  overflow-wrap: anywhere;
}
.antwort:last-child:nth-child(odd) { grid-column: 1/-1; justify-self: center; width: calc(50% - 1cqw); }
b {
  flex: none;
  display: grid;
  place-items: center;
  width: 6.5cqw;
  height: 6.5cqw;
  border-radius: 1.5cqw;
  font-size: 3.5cqw;
  background: var(--aufg-buchstabe-flaeche);
  color: var(--buchstabe);
}
/* Wie auf der Kinderseite: Antwort-Bilder auf dunklem Grund */
.antwort img { width: 100%; min-width: 0; height: 19cqw; padding: 1cqw; background: var(--aufg-karte); }
.bilder .antwort { flex-direction: column; gap: 1cqw; }
.bilder b { align-self: flex-start; }
</style>
