<script setup lang="ts">
/* Tabelle «Figur / Plättchen»: gemeinsames Bild für Theorie und Stationen. Bögen liegen genau über der Grenze zwischen zwei Figuren.
   Was in den Feldern steht, kann eine Station selbst zeichnen (Slot «zelle»); über den Nummern ist Platz für Figuren (Slot «figur»). */
defineProps<{
  spalten: number
  /** Zahlen, die dastehen (Figur → Zahl) */
  zahlen?: Record<number, number | string>
  /** Eingezeichnete Sprünge: 2 heisst von Figur 2 zu Figur 3 */
  boegen?: number[]
  /** Platz für die Bögen halten, auch wenn noch keiner da ist */
  mitBoegen?: boolean
  /** Beschriftung der Bögen */
  bogenText?: string
  mitFiguren?: boolean
  hell?: number[]
}>()
</script>

<template>
  <div class="wt" role="group" :style="{ '--sp': spalten }">
    <div v-if="mitFiguren" class="wt__zeile wt__zeile--figur"><span class="wt__kopf" /><span v-for="n in spalten" :key="n" class="wt__bild"><slot name="figur" :n="n" /></span></div>
    <div v-if="mitBoegen" class="wt__boegen"><span class="wt__kopf" /><div class="wt__bogenfeld"><template v-for="n in spalten - 1" :key="n"><slot name="bogen" :n="n"><span class="wt__bogen" :class="{ 'wt__bogen--da': boegen?.includes(n) }"><b>{{ bogenText }}</b><i /></span></slot></template></div></div>
    <div class="wt__zeile"><span class="wt__kopf">Figur</span><span v-for="n in spalten" :key="n" class="wt__nr">{{ n }}</span></div>
    <div class="wt__zeile"><span class="wt__kopf">Plättchen</span><span v-for="n in spalten" :key="n" class="wt__platz"><slot name="zelle" :n="n"><span class="wt__zelle" :class="{ 'wt__zelle--leer': zahlen?.[n] === undefined, 'wt__zelle--hell': hell?.includes(n) }"><b v-if="zahlen?.[n] !== undefined" :key="zahlen[n]">{{ zahlen[n] }}</b></span></slot></span></div>
  </div>
</template>

<style>
/* Nicht «scoped»: Die Felder in den Slots sehen gleich aus wie die eigenen */
.wt { display: grid; gap: 6px; width: 100%; max-width: 720px; margin: 0 auto; }
.wt__zeile { display: grid; grid-template-columns: 92px repeat(var(--sp), minmax(0, 1fr)); gap: 6px; align-items: center; }
.wt__zeile--figur { align-items: end; }
.wt__kopf { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); white-space: nowrap; }
.wt__nr { text-align: center; font-size: 20px; font-weight: 800; color: var(--aufg-text-klein); }
.wt__bild, .wt__platz { display: block; min-width: 0; }
.wt__zelle { display: grid; place-items: center; box-sizing: border-box; width: 100%; height: 54px; margin: 0; padding: 0; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 23px; font-weight: 800; text-align: center; font-variant-numeric: tabular-nums; }
.wt__zelle > b { animation: wt-rein 0.45s ease-out; }
.wt__zelle--leer { background: var(--aufg-faerbe-leer); border-style: dashed; }
.wt__zelle--hell { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.wt__boegen { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 6px; }
/* Halbe Spalte Rand links und rechts: So geht jeder Bogen von Mitte zu Mitte */
.wt__bogenfeld { display: flex; box-sizing: border-box; padding: 0 calc((100% - (var(--sp) - 1) * 6px) / var(--sp) / 2); }
.wt__bogen { position: relative; flex: 1 1 0; min-width: 0; height: 50px; margin: 0; padding: 0; border: 0; background: none; color: var(--aufg-gold-text); font: inherit; }
.wt__bogen i { position: absolute; left: 3px; right: 3px; bottom: 0; height: 20px; box-sizing: border-box; border: 3px solid var(--aufg-gold-rand); border-bottom: 0; border-radius: 40px 40px 0 0; opacity: 0; transition: opacity 0.4s, border-color 0.2s; }
.wt__bogen b { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-size: 19px; opacity: 0; transition: opacity 0.4s; }
.wt__bogen--da i, .wt__bogen--da b { opacity: 1; }
.wt__bogen--da i { border-color: var(--aufg-gold-text); }
@keyframes wt-rein { from { opacity: 0; transform: translateY(-14px); } }
@media (max-width: 760px) {
  .wt { gap: 4px; }
  .wt__zeile { grid-template-columns: repeat(var(--sp), minmax(0, 1fr)); gap: 4px; }
  .wt__zeile .wt__kopf { grid-column: 1 / -1; font-size: 15px; }
  .wt__zeile--figur .wt__kopf, .wt__boegen .wt__kopf { display: none; }
  .wt__boegen { grid-template-columns: minmax(0, 1fr); }
  .wt__bogenfeld { padding: 0 calc((100% - (var(--sp) - 1) * 4px) / var(--sp) / 2); }
  .wt__zelle { height: 48px; font-size: 18px; border-radius: 8px; }
  .wt__nr { font-size: 17px; }
}
@media (prefers-reduced-motion: reduce) { .wt__zelle > b { animation: none; } .wt__bogen i, .wt__bogen b { transition: none; } }
</style>
