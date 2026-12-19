<script setup lang="ts">
/* Die Folge oben in den Hölzchen-Aufgaben: die gezeigten Figuren und ein «?» für die gesuchte Figur. */
import { computed } from 'vue'
import type { AufgabeLegen } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'

/** hell: Bei dieser Figur leuchten die neuen Hölzchen auf */
const props = defineProps<{ folge: AufgabeLegen; ohneGesucht?: boolean; hell?: number }>()
/** Alle Figuren gleich gross, zusammen nicht breiter als die Karte */
const skala = computed(() => {
  const summe = props.folge.zeige.reduce((a, f) => a + hoelzchenMasse(props.folge.form, f).b * 64 + 36 + 40, 0) + 100
  return Math.min(1.05, Math.min(700, window.innerWidth - 90) / summe)
})
/** Mit «zahlen»: Figuren und «?» nach Nummer geordnet */
const reihe = computed(() => {
  const l = props.folge.zeige.map((f) => ({ f, gesucht: false }))
  if (props.folge.zahlen && !props.ohneGesucht && !props.folge.ohneGesucht) l.push({ f: props.folge.n, gesucht: true })
  return props.folge.zahlen ? l.sort((x, y) => x.f - y.f) : l
})
</script>

<template>
  <section class="folge" aria-label="Die Figurenfolge">
    <h4 class="folge__kopf">So sieht die Folge aus</h4>
    <ul class="folge__liste">
      <template v-for="e in reihe" :key="e.f">
        <li v-if="!e.gesucht" class="folge__figur">
          <span class="folge__bild"><HoelzchenRaster :form="folge.form" :figur="e.f" :skala="skala" :hell="e.f === hell ? e.f : 0" /></span>
          <span class="folge__name">Figur {{ e.f }}</span>
          <span v-if="folge.zahlen" class="folge__zahl">{{ hoelzchenAnzahl(folge.form, e.f) }} Hölzchen</span>
        </li>
        <li v-else class="folge__figur folge__figur--gesucht" aria-hidden="true">
          <span class="folge__frage">?</span>
          <span class="folge__name">Figur {{ e.f }}</span>
          <span class="folge__zahl">? Hölzchen</span>
        </li>
      </template>
      <li v-if="!folge.zahlen && !ohneGesucht && !folge.ohneGesucht" class="folge__figur folge__figur--gesucht" aria-hidden="true">
        <span class="folge__frage">{{ folge.rueckwaerts ? hoelzchenAnzahl(folge.form, folge.n) : '?' }}</span>
        <span class="folge__name">{{ folge.rueckwaerts ? 'Hölzchen' : `Figur ${folge.n}` }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.folge { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 14px; border-radius: 16px; background: var(--aufg-faerbe-leer); }
.folge__kopf { margin: 0; font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.folge__liste { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 12px 34px; list-style: none; margin: 0; padding: 0; }
.folge__figur { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.folge__bild { display: flex; align-items: center; min-height: 70px; }
.folge__zahl { font-size: 17px; font-weight: 800; color: var(--aufg-frage-text); }
.folge__name { font-size: 16px; font-weight: 700; white-space: nowrap; color: var(--aufg-text-klein); }
.folge__figur--gesucht .folge__frage { display: grid; place-items: center; width: 70px; height: 70px; border-radius: 14px; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); font-size: 38px; font-weight: 800; }
@media (max-width: 760px) { .folge__liste { gap: 10px 18px; } }
</style>
