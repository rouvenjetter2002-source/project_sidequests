<script setup lang="ts">
/* Wochentage oder Bilder einer Reihe im Kreis. Ein Punkt läuft innen von Feld zu Feld. «frei»: Das Kind schiebt den Punkt selbst weiter und tippt das Feld an. */
import { computed, ref, watch } from 'vue'
import type { SpielMarke } from '../../api'

const props = defineProps<{ teile: string[]; /** Hier steht der Punkt bei 0 */ start: number; /** So weit ist der Punkt gelaufen */ stand?: number; /** Zahl in der Mitte, sonst der Stand */ zahl?: number; ding: string; frei?: boolean; bis?: number; gewaehlt?: string; marke?: SpielMarke; gesperrt?: boolean }>()
const emit = defineEmits<{ waehle: [i: number] }>()
const selbst = ref(props.gesperrt ? props.bis ?? 0 : 0)
watch(() => props.gesperrt, (g) => { if (g && props.bis) selbst.value = props.bis })
const weit = computed(() => (props.frei ? selbst.value : props.stand ?? 0)), k = computed(() => props.teile.length)
const winkel = (i: number) => (i / k.value) * 2 * Math.PI
const felder = computed(() => props.teile.map((t, i) => ({ t, i, x: 200 + 142 * Math.sin(winkel(i)), y: 160 - 124 * Math.cos(winkel(i))})))
const anzeige = computed(() => Math.round(props.zahl ?? weit.value))
const wort = computed(() => (anzeige.value === 1 ? ({ Tage: 'Tag', Tiere: 'Tier' } as Record<string, string>)[props.ding] ?? props.ding : props.ding))
const tippe = (i: number) => { if (props.frei && !props.gesperrt) emit('waehle', i) }
</script>

<template>
  <div class="tu">
    <svg viewBox="0 0 400 320" class="tu-bild" :role="frei ? 'group' : 'img'" :aria-label="`Im Kreis: ${teile.join(', ')}`">
      <circle cx="200" cy="160" r="74" class="tu-bahn" />
      <g
        v-for="f in felder" :key="f.t" :transform="`translate(${f.x} ${f.y})`" :class="{ 'tu-knopf': frei, 'tu-an': gewaehlt === String(f.i), [`tu-${marke}`]: gewaehlt === String(f.i) && marke }"
        :role="frei ? 'button' : undefined" :tabindex="frei && !gesperrt ? 0 : undefined" :aria-pressed="frei ? gewaehlt === String(f.i) : undefined" :aria-label="f.t" @click="tippe(f.i)" @keydown.enter.stop.prevent="tippe(f.i)" @keydown.space.prevent="tippe(f.i)"
      >
        <rect x="-54" y="-20" width="108" height="40" rx="9" class="tu-feld" /><text y="6" class="tu-text">{{ f.t }}</text>
      </g>
      <g class="tu-lauf" :class="{ 'tu-weich': frei }" :style="{ transform: `rotate(${((start + weit) / k) * 360}deg)` }"><circle cx="200" cy="86" r="10" class="tu-punkt" /></g>
      <text x="200" y="160" class="tu-text tu-text--gross">{{ anzeige }}</text><text x="200" y="184" class="tu-text">{{ wort }}</text>
    </svg>
    <div v-if="frei" class="tu-knoepfe" :class="{ 'tu-weg': gesperrt }">
      <button type="button" :disabled="gesperrt || !selbst" aria-label="Einen Tag zurück" @click="selbst--">−</button><span>Tag für Tag</span><button type="button" :disabled="gesperrt || selbst >= (bis ?? 0)" aria-label="Einen Tag weiter" @click="selbst++">+</button>
    </div>
    <p v-if="frei" class="tu-klein" :class="{ 'tu-weg': gesperrt }">Tippe zum Schluss den richtigen Wochentag an.</p>
  </div>
</template>

<style scoped>
.tu { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.tu-bild { display: block; width: min(100%, 420px); }
.tu-bahn { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 3; }
.tu-feld { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 2.5; }
.tu-knopf { cursor: pointer; }
.tu-knopf:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.tu-knopf:hover .tu-feld { stroke: var(--aufg-antwort-a-1); }
.tu-an .tu-feld { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); }
.tu-richtig .tu-feld { stroke: var(--aufg-richtig); stroke-width: 4; }
.tu-loesung .tu-feld { stroke: var(--aufg-richtig); stroke-width: 4; stroke-dasharray: 7 5; }
.tu-fast .tu-feld { fill: var(--aufg-fast-flaeche); stroke: var(--aufg-fast-ring); }
.tu-text { fill: var(--aufg-frage-text); font-size: 18px; font-weight: 700; text-anchor: middle; }
.tu-text--gross { font-size: 34px; }
.tu-lauf { transform-origin: 200px 160px; }
.tu-weich { transition: transform 0.45s ease-in-out; }
.tu-punkt { fill: var(--aufg-bild-rosa); }
.tu-knoepfe { display: flex; align-items: center; gap: var(--abstand-3); font-weight: var(--gewicht-fett); }
.tu-knoepfe button { width: 48px; height: 48px; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.tu-knoepfe button:disabled { opacity: 0.45; }
.tu-klein { margin: 0; font-size: var(--text-normal); text-align: center; }
.tu-weg { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .tu-weich { transition: none; } }
</style>
