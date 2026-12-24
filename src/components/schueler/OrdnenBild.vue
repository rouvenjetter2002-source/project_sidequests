<script setup lang="ts">
/* Erklärung «Wörter ordnen». dach: Der Oberbegriff senkt sich als Dach über die Wörter. treppe: Die Wörter steigen auf ihre Stufe,
   die erste ist unten. merkmale: Jede Zeile bekommt ein Häkchen oder ein Kreuz. */
import type { ErkBild } from '../../api/erklaerungKarte'

defineProps<{ bild: Extract<ErkBild, { art: 'dach' | 'treppe' | 'merkmale' }>; fertig: boolean }>()
const absteigend = (n: number) => Array.from({ length: n }, (_, k) => n - 1 - k)
</script>

<template>
  <div class="od" :class="{ 'od--fertig': fertig }">
    <div v-if="bild.art === 'dach'" class="od-haus" :class="{ 'od-haus--an': bild.an }">
      <div class="od-dach"><span class="od-frage" :aria-hidden="fertig && !bild.an">?</span><b v-if="!bild.an" class="od-ober" :aria-hidden="!fertig">{{ bild.ober }}</b></div>
      <div class="od-woerter"><span v-for="k in bild.karten" :key="k">{{ k }}</span></div>
    </div>
    <div v-else-if="bild.art === 'treppe'" class="od-treppe">
      <div v-for="i in absteigend(bild.stufen.length)" :key="i" class="od-stufe" :style="{ '--stufe': i }">
        <small>{{ i + 1 }}</small>
        <b v-if="bild.da.includes(i) || bild.neu.includes(i)" :class="{ 'od-neu': bild.neu.includes(i) }" :aria-hidden="bild.neu.includes(i) && !fertig" :style="{ transitionDelay: `${0.15 + bild.neu.indexOf(i) * 0.25}s` }">{{ bild.stufen[i] }}</b>
      </div>
    </div>
    <div v-else class="od-merkmale">
      <b class="od-titel">{{ fertig ? bild.danach ?? bild.titel : bild.titel }}</b>
      <ul>
        <li v-for="(p, i) in bild.punkte" :key="p.t">
          <span class="od-zeichen" :class="[p.ja ? 'od-zeichen--ja' : 'od-zeichen--nein', { 'od-zeichen--da': p.ja !== undefined && (fertig || !p.neu) }]" :style="{ transitionDelay: `${0.15 + (p.neu ? i * 0.2 : 0)}s` }">{{ p.ja === undefined || (p.neu && !fertig) ? '' : p.ja ? '✓' : '✗' }}</span>{{ p.t }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.od { align-self: center; width: 100%; overflow: hidden; color: var(--aufg-frage-text); font-size: clamp(15px, 4.1vw, 19px); line-height: 1.4; text-align: center; }
.od-haus { display: grid; justify-items: center; gap: var(--abstand-2); }
.od-dach { display: grid; place-items: center; width: min(100%, 340px); height: 52px; padding-top: var(--abstand-3); color: var(--aufg-knopf-text); background: var(--baustein-stamm); clip-path: polygon(50% 0, 100% 62%, 100% 100%, 0 100%, 0 62%); }
.od-dach > * { grid-area: 1 / 1; }
.od-ober { transform: translateY(-160%); }
.od-frage, .od-ober, .od-neu, .od-zeichen { transition: transform 0.6s ease-in-out 0.15s, opacity 0.5s ease-in-out 0.15s; }
.od-frage { font-weight: var(--gewicht-fett); }
.od--fertig .od-haus:not(.od-haus--an) .od-frage { opacity: 0; }
.od--fertig .od-ober { transform: none; }
.od-woerter { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.od-woerter > span { padding: var(--abstand-1) var(--abstand-2); font-weight: var(--gewicht-fett); border: 2px solid var(--aufg-gold-1); border-radius: var(--radius-klein); transition: color 0.4s ease, background 0.4s ease; }
.od--fertig .od-haus--an .od-woerter > span { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.od-treppe { display: grid; gap: 3px; width: min(100%, 380px); margin-inline: auto; }
.od-stufe { display: flex; align-items: center; gap: var(--abstand-2); min-height: 28px; margin-left: calc(var(--stufe) * 7%); padding-inline: var(--abstand-2); overflow: hidden; border-left: 3px solid var(--aufg-gold-1); border-bottom: 3px solid var(--aufg-gold-1); }
.od-stufe small { opacity: 0.75; }
.od-neu { opacity: 0; transform: translateY(110%); }
.od--fertig .od-neu { opacity: 1; transform: none; }
.od-merkmale { display: grid; justify-items: center; gap: var(--abstand-1); }
.od-titel { color: var(--aufg-gold-1); }
.od-merkmale ul { display: grid; gap: var(--abstand-1); margin: 0; padding: 0; list-style: none; text-align: left; }
.od-merkmale li { display: flex; align-items: center; gap: var(--abstand-2); }
.od-zeichen { display: grid; flex: none; place-items: center; width: 24px; height: 24px; font-weight: var(--gewicht-fett); border: 2px solid currentColor; border-radius: var(--radius-klein); }
.od-zeichen--da { color: var(--aufg-knopf-text); transform: scale(1.08); }
.od-zeichen--ja.od-zeichen--da { background: var(--baustein-stamm); }
.od-zeichen--nein.od-zeichen--da { background: var(--aufg-gold-1); }
@media (prefers-reduced-motion: reduce) { .od * { transition: none; } }
</style>
