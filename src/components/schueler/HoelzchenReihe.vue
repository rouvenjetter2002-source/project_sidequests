<script setup lang="ts">
/* Die Hölzchen-Figuren einer Grundlage: Figur 1 bis «bis», alle gleich gross, mit Namen darunter.
   «hell» = Nummer der Figur, deren neue Hölzchen leuchten. «plus» = zeigt zwischen den Figuren «+n». «gesucht» = Rahmen mit «?». */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { GrundlageFolge } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'

const props = defineProps<{ folge: GrundlageFolge }>()
const nummern = computed(() => Array.from({ length: props.folge.werte ? props.folge.werte.length : Math.max(props.folge.bis, props.folge.platz ?? 0) }, (_, i) => i + 1))
/** Liegt die gesuchte Figur weiter weg, steht dazwischen «…» */
const luecke = computed(() => (props.folge.gesucht ?? 0) > nummern.value.length + 1)
/** Breite des Platzes, in dem die Figuren stehen (wird gemessen, damit sie den Platz auf dem Handy ausnutzen) */
const platz = ref<HTMLElement | null>(null)
const breite = ref(0)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  if (!platz.value) return
  breite.value = platz.value.clientWidth
  if (typeof ResizeObserver === 'undefined') return
  beobachter = new ResizeObserver(() => { breite.value = platz.value?.clientWidth ?? 0 })
  beobachter.observe(platz.value)
})
onBeforeUnmount(() => beobachter?.disconnect())
/** Alle Figuren gleich gross, zusammen nicht breiter als der Platz */
const skala = computed(() => {
  const handy = window.innerWidth <= 760
  const zusatz = handy ? (props.folge.plus ? 30 : 8) : (props.folge.plus ? 70 : 40)
  const summe = nummern.value.reduce((a, f) => a + hoelzchenMasse(props.folge.form, f).b * 64 + 36 + zusatz, 0) + (props.folge.gesucht ? 120 : 0)
  const verfuegbar = breite.value > 0
    ? Math.min(760, breite.value)
    : (handy ? window.innerWidth - (nummern.value.length + (props.folge.gesucht ? 1 : 0) >= 5 ? 200 : 140) : Math.min(760, window.innerWidth - 240))
  return Math.min(1, verfuegbar / summe)
})
const hellListe = computed(() => (Array.isArray(props.folge.hell) ? props.folge.hell : props.folge.hell ? [props.folge.hell] : []))
/** Mit «fokus» sind nur die genannten Figuren deutlich zu sehen */
/** Figuren, die noch nicht dran sind: der Platz bleibt frei, sie sind aber unsichtbar */
const weg = (f: number) => !props.folge.werte && f > props.folge.bis
const blass = (f: number) => !!props.folge.fokus && !props.folge.fokus.includes(f)
const hoehe = computed(() => hoelzchenMasse(props.folge.form, Math.max(props.folge.bis, props.folge.platz ?? 0)).h * 64 * skala.value + 36 * skala.value)
/** Der «?»-Kasten ist mindestens 50 hoch: so viel Platz bekommen dann alle Bilder in der Reihe, damit nichts über die Schrift ragt */
const bildHoehe = computed(() => (props.folge.gesucht ? Math.max(hoehe.value, 50) : hoehe.value))
</script>

<template>
  <ul ref="platz" class="hrr" :class="{ 'hrr--anzahl': folge.anzahl !== false && !folge.werte, 'hrr--werte': !!folge.werte, 'hrr--dicht': nummern.length + (folge.gesucht ? 1 : 0) >= 5 }" aria-label="Die Figurenfolge">
    <template v-for="f in nummern" :key="f">
      <li v-if="folge.plus && f > 1" class="hrr__plus" :class="{ 'hrr__blass': blass(f), 'hrr__weg': weg(f), 'hrr__plus--hell': folge.plusHell && !blass(f) }" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li v-if="folge.werte" class="hrr__figur">
        <span class="hrr__chip">{{ folge.werte[f - 1] }}</span>
        <span class="hrr__name">Figur {{ f }}</span>
      </li>
      <li v-else class="hrr__figur" :class="{ 'hrr__blass': blass(f), 'hrr__weg': weg(f) }" :aria-hidden="weg(f)">
        <span v-if="folge.anzahl !== false" class="hrr__anzahl"><b>{{ hoelzchenAnzahl(folge.form, f) }}</b> <span class="hrr__wort">Hölzchen</span></span>
        <span class="hrr__bild" :style="{ height: `${bildHoehe}px` }"><HoelzchenRaster :form="folge.form" :figur="f" :hell="!blass(f) && hellListe.includes(f) ? f : 0" :gruppen="folge.gruppen" :leucht-gruppen="blass(f) ? undefined : folge.gruppe" :leucht-grau="blass(f) ? false : folge.grau" :skala="skala" /></span>
        <span class="hrr__name">Figur {{ f }}</span>
      </li>
    </template>
    <template v-if="folge.gesucht">
      <li v-if="folge.plus && !luecke" class="hrr__plus" :class="{ 'hrr__plus--hell': folge.plusHell }" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li v-if="luecke" class="hrr__plus hrr__punkte" aria-hidden="true"><span>…</span></li>
      <li class="hrr__figur">
        <span v-if="folge.anzahl !== false && !folge.werte" class="hrr__anzahl"><b>?</b> <span class="hrr__wort">Hölzchen</span></span>
        <span v-if="folge.werte" class="hrr__chip hrr__chip--frage">?</span>
        <span v-else class="hrr__bild" :style="{ height: `${bildHoehe}px` }"><span class="hrr__frage" :class="{ 'hrr__frage--hell': folge.frageHell }" :style="{ height: `${bildHoehe}px`, width: `${Math.max(hoehe, 70)}px` }">?</span></span>
        <span class="hrr__name">Figur {{ folge.gesucht }}</span>
      </li>
    </template>
  </ul>
</template>

<style scoped>
.hrr { display: flex; align-items: flex-start; justify-content: center; gap: 14px clamp(14px, 3vw, 32px); flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.hrr__figur { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.hrr__figur, .hrr__plus { transition: opacity 0.4s ease; }
.hrr__blass { opacity: 0.25; }
.hrr__weg, .hrr__blass.hrr__weg { opacity: 0; }
.hrr__bild { display: flex; align-items: flex-end; justify-content: center; }
.hrr__anzahl { font-size: 18px; font-weight: 600; color: var(--aufg-gold-text); }
.hrr__anzahl b { font-size: 24px; font-weight: 700; }
.hrr__name { font-size: 18px; font-weight: 700; white-space: nowrap; color: var(--aufg-text-klein); }
.hrr__plus { align-self: center; margin-top: -30px; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.hrr--anzahl .hrr__plus { margin-top: 0; }
.hrr__chip { display: grid; place-items: center; min-width: 76px; height: 60px; padding: 0 12px; border-radius: 12px; background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-chip-rand); color: var(--aufg-chip-akzent); font-size: 30px; font-weight: 700; }
.hrr__chip--frage { background: transparent; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); }
.hrr--werte .hrr__plus { margin-top: -26px; }
.hrr__plus--hell span { display: inline-block; color: var(--aufg-gold-1); text-shadow: 0 0 8px var(--hoelzchen-leuchten), 0 0 16px var(--hoelzchen-leuchten); animation: hrr-puls 1.4s ease-in-out infinite; }
.hrr__frage--hell { border-style: solid; box-shadow: 0 0 10px var(--hoelzchen-leuchten), inset 0 0 10px var(--hoelzchen-leuchten); animation: hrr-puls 1.4s ease-in-out infinite; }
@keyframes hrr-puls { 50% { opacity: 0.6; } }
.hrr__punkte { font-size: 28px; }
.hrr__frage { display: grid; place-items: center; border-radius: 12px; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); font-size: 28px; font-weight: 700; }
/* Handy: Zahl über dem Wort «Hölzchen», damit drei bis vier Figuren nebeneinander Platz haben */
@media (max-width: 760px) {
  .hrr { gap: 14px 3px; flex-wrap: nowrap; }
  .hrr__figur { gap: 8px; }
  .hrr__anzahl { display: flex; flex-direction: column; align-items: center; font-size: 12px; line-height: 1.1; }
  .hrr__anzahl b { font-size: 20px; }
  .hrr--dicht .hrr__wort { display: none; }
  .hrr__name { font-size: 12px; }
  .hrr__chip { min-width: 40px; height: 44px; padding: 0 6px; font-size: 22px; border-width: 1px; }
  .hrr--werte .hrr__plus { margin-top: -22px; }
  .hrr__plus { font-size: 14px; margin-left: 0; margin-right: 0; }
}
</style>
