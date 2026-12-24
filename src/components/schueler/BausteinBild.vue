<script setup lang="ts">
/* Erklärung «Vorsilben und Nachsilben»: ein Wort aus Bausteinen. Nach der Antwort bekommt jeder Baustein seine Farbe und seinen Namen.
   farbe: Das Wort geht auseinander. zu: Der Anfang wird zugedeckt. auf: Der zugedeckte Anfang wird zur Vorsilbe. ganz: Das Wort wächst wieder zusammen.
   dazu: Der letzte bunte Baustein gleitet an den Stamm. Die Zeichnung springt nicht. */
import { computed } from 'vue'
import { WORTFARBEN } from '../../api'
import type { ErkBild } from '../../api/erklaerungKarte'

const props = defineProps<{ bild: Extract<ErkBild, { art: 'bausteine' }>; fertig: boolean }>()
/** Dieser Baustein fehlt am Anfang noch */
const neu = computed(() => (props.bild.modus !== 'dazu' ? -1 : props.bild.teile[0].f === 17 ? 0 : 1))
const bedeckt = (i: number) => i === 0 && (props.bild.modus === 'zu' ? props.fertig : ['auf', 'ganz'].includes(props.bild.modus) && !props.fertig)
</script>

<template>
  <p class="bb" :class="[`bb--${bild.modus}`, { 'bb--fertig': fertig, 'bb--lang': bild.teile.map((x) => x.t).join('').length > 13 }]">
    <span v-for="(x, i) in bild.teile" :key="i" class="bb-teil" :class="[x.f ? `bb-f${x.f}` : '', { 'bb-bunt': fertig && x.f && bild.modus !== 'zu', 'bb-zu': bedeckt(i), 'bb-rest': i > 0 && bild.modus === 'zu' && fertig, 'bb-neu': i === neu }]">
      <b>{{ i === neu && !fertig ? '?' : !fertig && x.vorher ? x.vorher : x.t }}</b>
      <small v-if="!bild.ohneNamen && bild.teile.some((y) => y.f)" aria-hidden="true">{{ fertig && x.f && bild.modus !== 'zu' && (neu < 0 || i === neu) ? WORTFARBEN[x.f] : '' }}</small>
    </span>
  </p>
</template>

<style scoped>
.bb { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: center; width: 100%; min-height: 96px; margin: 0; padding-top: var(--abstand-3); color: var(--aufg-frage-text); font-size: clamp(19px, 5.4vw, 28px); font-weight: var(--gewicht-fett); line-height: 1.3; }
.bb--lang { font-size: clamp(16px, 4.6vw, 24px); }
.bb-teil { display: flex; flex-direction: column; align-items: center; margin: 0; transition: margin 0.6s ease-in-out; }
.bb-teil b { padding: var(--abstand-2) 1px; border-block: var(--linie-mittel) solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); transition: padding 0.6s ease-in-out, background 0.4s ease 0.2s, color 0.4s ease 0.2s; }
.bb-teil:first-child b { padding-left: var(--abstand-3); border-left: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein) 0 0 var(--radius-klein); }
.bb-teil:last-child b { padding-right: var(--abstand-3); border-right: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: 0 var(--radius-klein) var(--radius-klein) 0; }
.bb-teil:only-child b { border-radius: var(--radius-klein); }
.bb-teil small { display: flex; justify-content: center; width: 0; white-space: nowrap; min-height: 1.4em; margin-top: var(--abstand-1); font-size: var(--text-klein); font-weight: var(--gewicht-fett); }
.bb-f17 { --farbe-art: var(--baustein-vorsilbe); }
.bb-f18 { --farbe-art: var(--baustein-stamm); }
.bb-f19 { --farbe-art: var(--baustein-nachsilbe); }
.bb .bb-bunt b { color: var(--aufg-knopf-text); background: var(--farbe-art); }
.bb-bunt small { color: var(--farbe-art); }
/* Zugedeckt: Die Buchstaben verschwinden unter einem Streifen */
.bb-teil b { position: relative; overflow: hidden; }
.bb-teil:first-child b::after { content: ''; position: absolute; inset: 0; background: var(--aufg-gold-1); transform: translateY(-102%); transition: transform 0.6s ease-in-out; }
.bb .bb-zu b::after { transform: none; }
/* Auseinander */
.bb--fertig.bb--farbe .bb-teil:not(:only-child), .bb--fertig.bb--auf .bb-teil, .bb--dazu:not(.bb--fertig) .bb-teil { margin: 0 var(--abstand-1); }
.bb--fertig.bb--farbe .bb-teil b, .bb--fertig.bb--auf .bb-teil b, .bb--dazu:not(.bb--fertig) .bb-teil b { padding-inline: var(--abstand-3); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.bb--dazu:not(.bb--fertig) .bb-neu b { min-width: 1.6em; border-style: dashed; text-align: center; }
.bb--dazu.bb--fertig .bb-neu { animation: bb-links 0.7s ease-out backwards; }
.bb--dazu.bb--fertig .bb-neu:first-child { animation-name: bb-rechts; }
.bb-rest b { color: var(--aufg-gold-text); }
@keyframes bb-links { from { transform: translateX(56px); opacity: 0; } }
@keyframes bb-rechts { from { transform: translateX(-56px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .bb, .bb * { transition: none; animation: none !important; } .bb-teil:first-child b::after { transition: none; } }
</style>
