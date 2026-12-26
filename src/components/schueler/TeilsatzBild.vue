<script setup lang="ts">
/* Erklärung «Haupt- und Nebensätze»: Der Satz steht Wort für Wort da. Nach der Antwort leuchtet die Personalform auf, jeder Teilsatz gleitet in eine eigene Zeile
   und bekommt einen Rahmen oder seine Farbe mit Namen. */
import { computed } from 'vue'
import { WORTFARBEN } from '../../api'
import type { ErkBild } from '../../api/erklaerungKarte'

const p = defineProps<{ bild: Extract<ErkBild, { art: 'teilsaetze' }>; fertig: boolean }>()
const stand = computed(() => (p.fertig ? p.bild.nach : p.bild.vor))
const gross = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}`
/** Über der Konjunktion steht ihr Name: Dafür braucht jede Zeile von Anfang an Platz */
const mitKonj = computed(() => !!(p.bild.vor.konj || p.bild.nach.konj || p.bild.vor.luecke !== undefined))
/** Hier setzt die Erklärung die Kommas erst nach und nach */
const mitKomma = computed(() => !!(p.bild.vor.komma || p.bild.nach.komma))
const reihe = computed(() => p.bild.teile.flatMap((x, nr) => {
  const s = stand.value, name = s.namen?.[nr], n = x.w.length - 1, letzter = nr === p.bild.teile.length - 1, nomen = (i: number) => !!s.bezug?.some((k) => p.bild.relativ?.[k]?.[0] === nr && p.bild.relativ[k][1] === i)
  const worte = x.w.map((w, i) => {
    const verb = i === x.v && s.verben.includes(nr), schild = name ? '' : verb ? { name: 'Personalform', zahl: String(nr + 1), stelle: x.v === n ? 'Schluss' : '2. Stelle', '': '' }[s.schild ?? ''] : ''
    return {
      key: `${nr}-${i}`, t: nr || i || p.bild.allein ? w : gross(w), ende: i < n || p.bild.allein ? '' : letzter ? '.' : ',', komma: mitKomma.value && i === n && !letzter ? (s.komma?.includes(nr) ? 'tb__komma' : 'tb__komma tb__komma--fehlt') : '', schild, name: name && i === 0 ? (name === 28 && p.bild.relativ ? 'Relativsatz' : WORTFARBEN[name]) : '', konj: i === 0 && !!s.konj?.includes(nr),
      klassen: { tb__wort: true, 'tb__wort--konj': (i === 0 && s.konj?.includes(nr)) || nomen(i), 'tb__wort--luecke': (i === 0 && s.luecke === nr) || (i === x.v && s.leer?.includes(nr)), 'tb__wort--verb': verb, 'tb__wort--band': s.rahmen?.includes(nr) || name, 'tb__wort--erst': i === 0, 'tb__wort--letzt': i === n, [`tb__wort--art${name}`]: name } as Record<string, unknown>,
    }
  })
  /* Ein leeres Stück über die ganze Breite: Danach beginnt eine neue Zeile */
  return s.auf?.includes(nr) ? [{ key: `neu${nr}`, t: '', ende: '', komma: '', schild: '', name: '', konj: false, klassen: { tb__umbruch: true } as Record<string, unknown> }, ...worte] : worte
}))
</script>

<template>
  <TransitionGroup tag="p" name="tb" class="tb" :class="[`tb--${bild.teile.length}`, { 'tb--konj': mitKonj, 'tb--komma': mitKomma }]">
    <span v-for="x in reihe" :key="x.key" :class="x.klassen"><template v-if="x.t"><span class="tb__text">{{ x.t }}</span><b v-if="x.komma" :class="x.komma">,</b><template v-else>{{ x.ende }}</template><small v-if="x.schild">{{ x.schild }}</small><small v-if="x.name" class="tb__name">{{ x.name }}</small><small v-if="x.konj && !bild.ohneName" class="tb__konj">{{ bild.relativ ? 'Relativpronomen' : 'Konjunktion' }}</small></template></span>
  </TransitionGroup>
</template>

<style scoped>
/* Rahmen und Schild haben immer Platz, darum springt nichts, wenn sie erscheinen */
.tb { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-content: center; row-gap: 1.7em; align-self: center; width: 100%; min-height: 130px; margin: 0; padding: var(--abstand-1) var(--abstand-4) 1.5em; color: var(--aufg-frage-text); font-size: clamp(15px, 4.2vw, 20px); line-height: 1.35; }
/* Platz für jeden Teilsatz in einer eigenen Zeile */
.tb--2 { min-height: 190px; }
.tb--3 { min-height: 235px; }
.tb__umbruch { flex-basis: 100%; height: 0; }
.tb__wort { --band: transparent; position: relative; padding: 3px 1px; border: 2px solid transparent; border-inline-width: 0; transition: border-color 0.4s ease, color 0.4s ease; }
.tb__text { display: inline-block; padding-inline: 3px; border-radius: var(--radius-klein); transition: color 0.4s ease, background 0.4s ease; }
.tb__wort--band { --band: var(--aufg-gold-1); border-block-color: var(--band); }
.tb__wort--art27 { --band: var(--satz-haupt); }
.tb__wort--art28 { --band: var(--satz-neben); }
.tb__wort--erst::before, .tb__wort--letzt::after { content: ''; position: absolute; top: -2px; bottom: -2px; width: 7px; border: 2px solid var(--band); transition: border-color 0.4s ease; }
.tb__wort--erst::before { left: -6px; border-right: 0; border-radius: var(--radius-klein) 0 0 var(--radius-klein); }
.tb__wort--letzt::after { right: -6px; border-left: 0; border-radius: 0 var(--radius-klein) var(--radius-klein) 0; }
.tb__wort--verb .tb__text { color: var(--aufg-knopf-text); background: var(--verb-personalform); font-weight: var(--gewicht-fett); }
.tb__wort small { position: absolute; top: calc(100% + 3px); left: 50%; transform: translateX(-50%); color: var(--verb-personalform-text, var(--verb-personalform)); font-size: var(--text-klein); font-weight: var(--gewicht-fett); line-height: 1.3; white-space: nowrap; animation: tb-da 0.4s ease; }
.tb__wort small.tb__name { left: 0; transform: none; color: var(--band); }
.tb--konj { row-gap: 1.8em; padding-top: 1.7em; }
.tb--konj.tb--2 { min-height: 195px; }
.tb--konj.tb--3 { min-height: 240px; }
.tb__wort--konj .tb__text { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); font-weight: var(--gewicht-fett); }
.tb__wort small.tb__konj { top: auto; bottom: calc(100% + 3px); left: 0; transform: none; color: var(--aufg-gold-text); }
/* Das fehlende Wort hat seinen Platz schon, man sieht nur noch die leere Karte */
.tb__wort--luecke .tb__text { color: transparent; background: none; box-shadow: inset 0 0 0 2px var(--aufg-chip-rand); }
/* Solange das Komma fehlt, braucht es keinen Platz: Eine Lücke würde die Grenze verraten */
.tb--komma .tb__wort small.tb__konj { left: 50%; transform: translateX(-50%); }
.tb__komma { display: inline-block; color: var(--aufg-gold-1); font-size: 1.7em; line-height: 0; transition: transform 0.5s ease, opacity 0.3s ease; }
.tb__komma--fehlt { width: 0; opacity: 0; transform: translateY(-0.8em); }
.tb-move { transition: transform 0.8s ease-in-out; }
@keyframes tb-da { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .tb__wort, .tb__text, .tb-move { transition: none; } .tb__wort small { animation: none; } }
</style>
