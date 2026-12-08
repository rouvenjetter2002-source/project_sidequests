<script setup lang="ts">
/* Die Hölzchen-Figuren einer Grundlage: Figur 1 bis «bis», alle gleich gross, mit Namen darunter.
   «hell» = Nummer der Figur, deren neue Hölzchen leuchten. «plus» = zeigt zwischen den Figuren «+n». «gesucht» = Rahmen mit «?». */
import { computed } from 'vue'
import type { GrundlageFolge } from '../../api'
import { aufbauDauer, hoelzchenAnzahl, hoelzchenMasse } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'

const props = defineProps<{ folge: GrundlageFolge; animiert?: boolean }>()
const nummern = computed(() => Array.from({ length: props.folge.werte ? props.folge.werte.length : props.folge.bis }, (_, i) => i + 1))
/** Liegt die gesuchte Figur weiter weg, steht dazwischen «…» */
const luecke = computed(() => (props.folge.gesucht ?? 0) > nummern.value.length + 1)
/** Alle Figuren gleich gross, zusammen nicht breiter als die Karte */
const skala = computed(() => {
  const summe = nummern.value.reduce((a, f) => a + hoelzchenMasse(props.folge.form, f).b * 64 + 36 + (props.folge.plus ? 70 : 40), 0) + (props.folge.gesucht ? 120 : 0)
  return Math.min(1, Math.min(860, window.innerWidth - 120) / summe)
})
const hoehe = computed(() => hoelzchenMasse(props.folge.form, props.folge.bis).h * 64 * skala.value + 36 * skala.value)
/** Der «?»-Kasten ist mindestens 50 hoch: so viel Platz bekommen dann alle Bilder in der Reihe, damit nichts über die Schrift ragt */
const bildHoehe = computed(() => (props.folge.gesucht ? Math.max(hoehe.value, 50) : hoehe.value))
/** Aufbau-Animation: Figur f fängt nach «start(f)» Sekunden an. Danach erscheinen Name, «+n» und Anzahl, wenn die Figur fertig ist. */
const start = (f: number) => 0.2 + Array.from({ length: f - 1 }, (_, k) => aufbauDauer(props.folge.form, k + 1)).reduce((a, b) => a + b, 0)
const ende = (f: number) => start(f) + aufbauDauer(props.folge.form, f) - 0.4
const stil = (d: number) => (props.animiert ? { '--d': `${d.toFixed(2)}s` } : undefined)
const ein = computed(() => (props.animiert ? 'hrr__ein' : ''))
const gesuchtStart = computed(() => start(nummern.value.length + 1))
</script>

<template>
  <ul class="hrr" :class="{ 'hrr--anzahl': folge.anzahl !== false && !folge.werte, 'hrr--werte': !!folge.werte }" aria-label="Die Figurenfolge">
    <template v-for="f in nummern" :key="f">
      <li v-if="folge.plus && f > 1" class="hrr__plus" :class="animiert ? 'hrr__pop' : ''" :style="stil(start(f) - 0.1)" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li v-if="folge.werte" class="hrr__figur">
        <span class="hrr__chip">{{ folge.werte[f - 1] }}</span>
        <span class="hrr__name">Figur {{ f }}</span>
      </li>
      <li v-else class="hrr__figur">
        <span v-if="folge.anzahl !== false" class="hrr__anzahl" :class="ein" :style="stil(ende(f))"><b>{{ hoelzchenAnzahl(folge.form, f) }}</b> Hölzchen</span>
        <span class="hrr__bild" :style="{ height: `${bildHoehe}px` }"><HoelzchenRaster :form="folge.form" :figur="f" :hell="folge.hell === f ? f : 0" :gruppen="folge.gruppen" :skala="skala" :aufbau="animiert ? start(f) : undefined" /></span>
        <span class="hrr__name" :class="ein" :style="stil(start(f))">Figur {{ f }}</span>
      </li>
    </template>
    <template v-if="folge.gesucht">
      <li v-if="folge.plus && !luecke" class="hrr__plus" :class="animiert ? 'hrr__pop' : ''" :style="stil(gesuchtStart - 0.1)" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li v-if="luecke" class="hrr__plus hrr__punkte" :class="ein" :style="stil(gesuchtStart - 0.1)" aria-hidden="true"><span>…</span></li>
      <li class="hrr__figur" :class="ein" :style="stil(gesuchtStart)">
        <span v-if="folge.anzahl !== false && !folge.werte" class="hrr__anzahl"><b>?</b> Hölzchen</span>
        <span v-if="folge.werte" class="hrr__chip hrr__chip--frage">?</span>
        <span v-else class="hrr__bild" :style="{ height: `${bildHoehe}px` }"><span class="hrr__frage" :style="{ height: `${bildHoehe}px`, width: `${Math.max(hoehe, 70)}px` }">?</span></span>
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
.hrr__chip { display: grid; place-items: center; min-width: 76px; height: 60px; padding: 0 12px; border-radius: 12px; background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-chip-rand); color: var(--aufg-chip-akzent); font-size: 30px; font-weight: 700; }
.hrr__chip--frage { background: transparent; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); }
.hrr--werte .hrr__plus { margin-top: -26px; }
.hrr__ein { animation: hrr-ein 0.5s ease-out var(--d, 0s) backwards; }
.hrr__pop { animation: hrr-pop 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.4) var(--d, 0s) backwards; }
@keyframes hrr-ein { from { opacity: 0; transform: translateY(8px); } }
@keyframes hrr-pop { from { opacity: 0; transform: scale(0.3); } }
@media (prefers-reduced-motion: reduce) { .hrr__ein, .hrr__pop { animation: none; } }
.hrr__punkte { font-size: 28px; }
.hrr__frage { display: grid; place-items: center; border-radius: 12px; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); font-size: 28px; font-weight: 700; }
</style>
