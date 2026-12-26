<script setup lang="ts">
/* Erklärung «Kommasetzung»: Der Satz steht Wort für Wort da. Nach der Antwort bekommt jeder Teil der Aufzählung einen Rahmen, das Bindewort leuchtet auf,
   und die Kommas fallen an ihren Platz oder fliegen weg. einzeln: Zuerst steht jeder Teil in einem eigenen Satz, dann gleiten alle in einen zusammen. */
import { computed } from 'vue'
import type { ErkBild } from '../../api/erklaerungKarte'

const p = defineProps<{ bild: Extract<ErkBild, { art: 'aufzaehlung' }>; fertig: boolean }>()
const stand = computed(() => (p.fertig ? p.bild.nach : p.bild.vor))
/** Hier kommt irgendwann ein Komma: Der Platz bleibt gleich, die Lücke verrät nichts */
interface Stueck { key: string; t: string; ende: string; komma: '' | 'da' | 'fehlt'; klassen: Record<string, unknown>; name: string; rechts: boolean; oben: boolean }
const namen = (r: number) => (Array.isArray(p.bild.name) ? p.bild.name[r] : p.bild.name) ?? 'Aufzählung'
/** Ein eigener Name steht unter dem letzten Wort, ausser am Anfang des Satzes: Dort ragt er links hinaus */
const rechts = (r: number) => !!p.bild.name && p.bild.woerter.findIndex((x) => x.r === r) > 1
/** Folgt ein Rahmen direkt auf einen anderen, steht sein Name darüber: Nebeneinander haben zwei Namen keinen Platz */
const oben = (r: number) => { const w = p.bild.woerter, i = w.findIndex((x) => x.r === r); return Array.isArray(p.bild.name) && i > 0 && w[i - 1].r >= 0 }
const wort = (i: number, key: string, einzeln: boolean): Stueck => {
  const w = p.bild.woerter, x = w[i], s = stand.value, erst = w[i - 1]?.g !== x.g, letzt = w[i + 1]?.g !== x.g, rahmen = x.g >= 0 && s.reihen.includes(x.r)
  const reihe = x.binde ? (w.slice(i).find((y) => y.r >= 0)?.r ?? -1) : -1
  return {
    key, t: x.t, ende: einzeln || i === (s.ohne ? w.map((y) => y.g < 0).lastIndexOf(true) : w.length - 1) ? (p.bild.ende ?? '.') : '', komma: s.kommas.includes(i) ? 'da' : 'fehlt', name: p.bild.name !== '' && rahmen && (rechts(x.r) ? w.map((y) => y.r).lastIndexOf(x.r) : w.findIndex((y) => y.r === x.r)) === i ? namen(x.r) : '', rechts: rechts(x.r), oben: oben(x.r),
    klassen: { ab__wort: true, 'ab__wort--rahmen': rahmen, [`ab__wort--reihe${x.r}`]: x.r >= 0, 'ab__wort--erst': rahmen && erst, 'ab__wort--letzt': rahmen && letzt, 'ab__wort--binde': x.binde && s.binde.includes(reihe), 'ab__wort--ganz': s.ganz },
  }
}
const liste = computed<Stueck[]>(() => {
  const w = p.bild.woerter, erste = w.findIndex((x) => x.g >= 0), letzte = w.length - 1 - [...w].reverse().findIndex((x) => x.g >= 0)
  if (!stand.value.einzeln) return w.flatMap((x, i) => (stand.value.ohne && x.g >= 0 ? [] : [wort(i, i > letzte && letzte < w.length ? `h${w[letzte]?.g}-${i}` : i < erste ? `v0-${i}` : `m${i}`, false)]))
  const zahl = w[letzte].g + 1
  return Array.from({ length: zahl }, (_, g) => {
    /* «sowohl» kommt erst im einen Satz dazu, «nicht» gilt nur für den ersten Teil */
    const davor = w.slice(0, erste).flatMap((x, i) => (x.binde || (g > 0 && x.t === 'nicht') ? [] : [{ ...wort(i, `v${g}-${i}`, true), ende: '' }]))
    const teil = w.flatMap((x, i) => (x.g === g ? [{ ...wort(i, `m${i}`, true), ende: '' }] : [])), danach = w.slice(letzte + 1).map((_, i) => ({ ...wort(letzte + 1 + i, `h${g}-${letzte + 1 + i}`, true), ende: '' }))
    const satz = [...davor, ...teil, ...danach]
    satz[satz.length - 1].ende = '.'
    return [...satz, { key: `neu${g}`, t: '', ende: '', komma: '' as const, name: '', rechts: false, oben: false, klassen: { ab__umbruch: true } }]
  }).flat()
})
</script>

<template>
  <TransitionGroup tag="p" name="ab" class="ab" :class="{ 'ab--hoch': bild.vor.einzeln, 'ab--platz': bild.vor.ohne }">
    <span v-for="x in liste" :key="x.key" :class="x.klassen"><template v-if="x.t"><span class="ab__text">{{ x.t }}</span><b v-if="x.komma && !x.ende" class="ab__komma" :class="{ 'ab__komma--fehlt': x.komma === 'fehlt' }">,</b><span v-if="x.ende" class="ab__ende">{{ x.ende }}</span><small v-if="x.name" class="ab__name" :class="{ 'ab__name--rechts': x.rechts, 'ab__name--oben': x.oben }">{{ x.name }}</small></template></span>
  </TransitionGroup>
</template>

<style scoped>
/* Rahmen, Komma und Name haben immer Platz, darum springt nichts, wenn sie erscheinen */
.ab { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-content: center; row-gap: 1.5em; align-self: center; width: 100%; min-height: 150px; margin: 0; padding: var(--abstand-1) var(--abstand-4) 1.5em; color: var(--aufg-frage-text); font-size: clamp(16px, 4.4vw, 21px); line-height: 1.35; }
.ab--hoch { row-gap: 0.55em; min-height: 215px; }
/* Der Einschub kommt erst dazu: Sein Platz ist schon da, damit nichts springt */
.ab--platz { min-height: 215px; }
.ab__umbruch { flex-basis: 100%; height: 0; }
.ab__wort { --band: var(--komma-reihe); position: relative; padding: 3px 0; white-space: nowrap; }
.ab__wort--reihe1 { --band: var(--komma-reihe-2); }
.ab__wort--reihe2 { --band: var(--satz-neben); }
.ab__text { display: inline-block; padding: 2px 5px; border: 2px solid transparent; border-inline-width: 0; margin-inline: 2px; transition: border-color 0.4s ease, color 0.4s ease, background 0.4s ease; }
.ab__wort--rahmen .ab__text { border-color: var(--band); }
.ab__wort--rahmen:not(.ab__wort--erst) .ab__text { margin-left: 0; }
.ab__wort--rahmen:not(.ab__wort--letzt) .ab__text { margin-right: 0; }
.ab__wort--erst .ab__text { border-radius: var(--radius-klein) 0 0 var(--radius-klein); box-shadow: inset 2px 0 0 var(--band); }
.ab__wort--letzt .ab__text { border-radius: 0 var(--radius-klein) var(--radius-klein) 0; box-shadow: inset -2px 0 0 var(--band); }
.ab__wort--erst.ab__wort--letzt .ab__text { border-radius: var(--radius-klein); box-shadow: inset 2px 0 0 var(--band), inset -2px 0 0 var(--band); }
.ab__ende { display: inline-block; transition: transform 0.4s ease; }
.ab__wort:not(.ab__wort--rahmen) .ab__ende { transform: translateX(-6px); }
/* Fett mit einer Kontur: So wird das Wort nicht breiter, und die Zeile bricht nicht plötzlich um */
.ab__wort--binde .ab__text { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); border-radius: var(--radius-klein); -webkit-text-stroke: 0.5px currentColor; }
.ab__wort--ganz { color: var(--aufg-richtig); transition: color 0.4s ease; }
.ab__name { position: absolute; top: calc(100% + 1px); left: 2px; color: var(--band); font-size: var(--text-klein); font-weight: var(--gewicht-fett); line-height: 1.2; animation: ab-da 0.4s ease; }
/* Ein eigener Name ist länger: Er steht rechtsbündig unter dem letzten Wort, sonst ragt er auf dem Handy hinaus */
.ab__name--rechts { left: auto; right: 2px; }
.ab__name--oben { top: auto; bottom: calc(100% + 1px); }
/* Das Komma liegt über der Lücke: Es braucht keinen Platz, darum verrät nichts, wo es fehlt */
.ab__komma { position: absolute; right: -3px; bottom: 0.32em; z-index: 1; color: var(--aufg-gold-1); font-size: 1.7em; line-height: 0.5; transition: transform 0.6s ease, opacity 0.3s ease; }
/* Neben einem goldenen Wort rücken Komma und Punkt hinaus, sonst sieht man sie nicht */
.ab__wort--binde .ab__komma { right: -9px; }
.ab__wort.ab__wort--binde .ab__ende { transform: none; }
.ab__komma--fehlt { opacity: 0; transform: translateY(-1.4em); }
.ab-move { transition: transform 0.8s ease-in-out; }
.ab-enter-active { transition: opacity 0.6s ease 0.3s; }
.ab-enter-from { opacity: 0; }
/* Ein weggelassener Einschub fliegt nach oben weg, der Rest rückt zusammen */
.ab-leave-active { position: absolute; transition: transform 0.6s ease, opacity 0.6s ease; }
.ab-leave-to { opacity: 0; transform: translateY(-2.5em); }
@keyframes ab-da { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .ab__text, .ab__komma, .ab__wort--ganz, .ab-move, .ab-enter-active, .ab-leave-active { transition: none; } .ab__name { animation: none; } }
</style>
