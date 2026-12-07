<script setup lang="ts">
/* Die Hölzchen-Figuren einer Grundlage: Figur 1 bis «bis», alle gleich gross, mit Namen darunter.
   «hell» = Nummer der Figur, deren neue Hölzchen leuchten. «plus» = zeigt zwischen den Figuren «+n». «gesucht» = Rahmen mit «?». */
import { computed } from 'vue'
import type { GrundlageFolge } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'

const props = defineProps<{ folge: GrundlageFolge }>()
const nummern = computed(() => Array.from({ length: props.folge.bis }, (_, i) => i + 1))
/** Alle Figuren gleich gross, zusammen nicht breiter als die Karte */
const skala = computed(() => {
  const summe = nummern.value.reduce((a, f) => a + hoelzchenMasse(props.folge.form, f).b * 64 + 36 + (props.folge.plus ? 70 : 40), 0) + (props.folge.gesucht ? 120 : 0)
  return Math.min(1, Math.min(860, window.innerWidth - 120) / summe)
})
const hoehe = computed(() => hoelzchenMasse(props.folge.form, props.folge.bis).h * 64 * skala.value + 36 * skala.value)
</script>

<template>
  <ul class="hrr" :class="{ 'hrr--anzahl': folge.anzahl !== false }" aria-label="Die Figurenfolge">
    <template v-for="f in nummern" :key="f">
      <li v-if="folge.plus && f > 1" class="hrr__plus" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li class="hrr__figur">
        <span v-if="folge.anzahl !== false" class="hrr__anzahl"><b>{{ hoelzchenAnzahl(folge.form, f) }}</b> Hölzchen</span>
        <span class="hrr__bild" :style="{ height: `${hoehe}px` }"><HoelzchenRaster :form="folge.form" :figur="f" :hell="folge.hell === f ? f : 0" :skala="skala" /></span>
        <span class="hrr__name">Figur {{ f }}</span>
      </li>
    </template>
    <template v-if="folge.gesucht">
      <li v-if="folge.plus" class="hrr__plus" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li class="hrr__figur">
        <span v-if="folge.anzahl !== false" class="hrr__anzahl"><b>?</b> Hölzchen</span>
        <span class="hrr__bild" :style="{ height: `${hoehe}px` }"><span class="hrr__frage" :style="{ height: `${Math.max(hoehe, 50)}px`, width: `${Math.max(hoehe, 70)}px` }">?</span></span>
        <span class="hrr__name">Figur {{ folge.gesucht }}</span>
      </li>
    </template>
  </ul>
</template>

<style scoped>
.hrr { display: flex; align-items: flex-start; justify-content: center; gap: 14px clamp(14px, 3vw, 32px); flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.hrr__figur { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.hrr__bild { display: flex; align-items: flex-end; justify-content: center; }
.hrr__anzahl { font-size: 18px; font-weight: 600; color: var(--aufg-gold-text); }
.hrr__anzahl b { font-size: 24px; font-weight: 700; }
.hrr__name { font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); }
.hrr__plus { align-self: center; margin-top: -30px; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.hrr--anzahl .hrr__plus { margin-top: 0; }
.hrr__frage { display: grid; place-items: center; border-radius: 12px; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); font-size: 28px; font-weight: 700; }
</style>
