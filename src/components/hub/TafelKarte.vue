<script setup lang="ts">
import { computed } from 'vue'
import { aufgabenBilder } from '../../assets/aufgaben'
import type { TafelFrage } from '../../api'
import BruchText from '../schueler/BruchText.vue'

const props = defineProps<{ inhalt: TafelFrage }>()
const svgUrl = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
const bild = computed(() => {
  const b = props.inhalt.bild
  if (b?.svg) return svgUrl(b.svg)
  if (b?.name && Object.hasOwn(aufgabenBilder, b.name)) return aufgabenBilder[b.name]
  return undefined
})
</script>

<template>
  <div class="karte">
    <article>
      <strong><BruchText :text="inhalt.frage" /></strong>
      <img v-if="bild" :src="bild" :alt="inhalt.bild?.alt" draggable="false" />
      <div v-if="inhalt.antworten.length" class="optionen">
        <div v-for="(a,i) in inhalt.antworten" :key="i">
          <b>{{ 'ABCDEF'[i] }}</b>
          <img v-if="a.svg" :src="svgUrl(a.svg)" :alt="a.alt" draggable="false" />
          <BruchText v-else :text="a.text" />
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.karte { container-type: inline-size; }
article { background: var(--tafel-flaeche); color: var(--tafel-schwarz); border: var(--linie-duenn) solid var(--tafel-linie-stark); border-radius: var(--radius-gross); display: grid; gap: .7em; padding: 1em; font-size: 4.4cqw; line-height: 1.34; text-align: left; }
strong { white-space: pre-line; }
img { display: block; width: 100%; height: 7em; object-fit: contain; }
.optionen { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: .45em; font-size: .88em; }
.optionen div { display: flex; align-items: center; gap: .5em; padding: .45em; border-radius: var(--radius-klein); border: var(--linie-duenn) solid var(--tafel-linie); }
.optionen img { min-width: 0; height: 4em; }
b { color: var(--tafel-blau); }
</style>
