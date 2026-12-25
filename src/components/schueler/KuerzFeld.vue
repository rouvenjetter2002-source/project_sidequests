<script setup lang="ts">
/* Ein Bruch aus Karten: a⁵ : a² mit fünf a im Zähler und zwei im Nenner. Beide Reihen beginnen am selben Rand, darum liegen die Paare genau untereinander.
   Gebraucht in Theorie und Stationen von «Potenzen teilen», in den Erklärungen der Übungsaufgaben und auf dem Plakat. */
import { computed } from 'vue'
import type { BruchBild } from '../../api/lernenSek3L1Teilen'

const props = defineProps<{ bild: BruchBild; still?: boolean; /** Karten lassen sich antippen und ziehen */ greifbar?: boolean; gesperrt?: boolean; /** Diese Karte ist gerade in der Hand */ hand?: string }>()
const emit = defineEmits<{ greif: [e: PointerEvent, teil: string]; tippe: [seite: 'z' | 'n', i: number] }>()
const mitZahl = computed(() => (props.bild.z.k ?? 1) > 1 || (props.bild.n.k ?? 1) > 1)
const breite = computed(() => Math.max(props.bild.z.e, props.bild.n.e) + (mitZahl.value ? 1.25 : 0))
const reihen = computed(() => (['z', 'n'] as const).map((seite) => ({ seite, name: seite === 'z' ? 'Zähler' : 'Nenner', teil: props.bild[seite], weg: (seite === 'z' ? props.bild.wegZ : props.bild.wegN) ?? Array.from({ length: props.bild.weg ?? 0 }, (_, i) => i), leer: !!props.bild.ohne?.includes(seite) })))
</script>

<template>
  <div class="kf" :class="{ 'kf--still': still }" :style="{ '--spalten': breite }">
    <b v-if="bild.titel" class="kf__titel">{{ bild.titel }}</b>
    <div class="kf__bruch" role="group" :aria-label="`Bruch mit ${bild.z.e} ${bild.b} im Zähler und ${bild.n.e} ${bild.b} im Nenner`">
      <template v-for="r in reihen" :key="r.seite">
        <i v-if="r.seite === 'n'" class="kf__strich" />
        <span class="kf__name">{{ r.name }}</span>
        <div class="kf__reihe" :class="`kf__reihe--${r.seite}`">
          <b v-if="r.leer" class="kf__frage">?</b>
          <template v-else>
            <b v-if="mitZahl" class="kf__karte kf__karte--zahl" :class="{ 'kf__karte--nichts': (r.teil.k ?? 1) === 1 }">{{ r.teil.k }}</b>
            <component :is="greifbar ? 'button' : 'b'" v-for="i in r.teil.e" :key="i" :type="greifbar ? 'button' : undefined" class="kf__karte" :class="{ 'kf__karte--weg': r.weg.includes(i - 1), 'kf__karte--hell': bild.hell === i, 'kf__karte--greif': greifbar, 'kf__karte--fort': hand === `${r.seite}${i - 1}` }" :style="{ '--nr': i }" :disabled="greifbar ? gesperrt || r.weg.includes(i - 1) : undefined" :aria-label="greifbar ? `${bild.b} aus dem ${r.name} wegnehmen` : undefined" @pointerdown="greifbar && emit('greif', $event, `${r.seite}${i - 1}`)" @click="greifbar && emit('tippe', r.seite, i - 1)">{{ bild.b }}</component>
          </template>
        </div>
      </template>
    </div>
    <b v-if="!greifbar" class="kf__kurz">{{ bild.kurz ?? '' }}</b>
  </div>
</template>

<style scoped>
.kf { container-type: inline-size; display: grid; justify-items: center; gap: 12px; width: 100%; user-select: none; -webkit-user-select: none; }
.kf__titel { font-size: 32px; line-height: 1.2; color: var(--aufg-gold-text); }
.kf__bruch { --karte: min(52px * var(--kr-mass, 1), (100cqw - 72px) / (var(--spalten) * 1.18)); display: grid; grid-template-columns: auto auto; align-items: center; justify-content: center; gap: 9px 12px; }
.kf__name { font-size: 16px; font-weight: 700; color: var(--aufg-text-klein); }
.kf__strich { grid-column: 2; height: 4px; border-radius: 2px; background: var(--aufg-frage-text); }
.kf__reihe { display: flex; gap: calc(var(--karte) * 0.18); min-height: calc(var(--karte) * 1.12); min-width: calc(var(--karte) * 1.18 * var(--spalten) - var(--karte) * 0.18); }
.kf__reihe--z { --teil: var(--aufg-antwort-a-1); }
.kf__reihe--n { --teil: var(--aufg-antwort-b-1); }
.kf__karte { position: relative; box-sizing: border-box; display: grid; place-items: center; width: var(--karte); height: calc(var(--karte) * 1.12); padding: 0; border: 2px solid var(--teil); border-radius: 9px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: calc(var(--karte) * 0.54); font-weight: 800; transition: opacity 0.4s, box-shadow 0.4s; transition-delay: calc(var(--nr, 0) * 0.12s); }
.kf__karte--greif { cursor: grab; touch-action: none; transition-delay: 0s; }
.kf__karte--zahl { width: calc(var(--karte) * 1.25); border-color: var(--aufg-gold-1); }
.kf__karte--nichts { visibility: hidden; }
.kf__karte--hell { box-shadow: 0 0 0 4px var(--aufg-gold-1); }
/* Weggenommen: Der Platz bleibt, die Karte ist blass und durchgestrichen */
.kf__karte--weg { opacity: 0.5; border-style: dashed; }
.kf__karte--weg::after { content: ''; position: absolute; left: 8%; top: calc(50% - 2px); width: 84%; height: 4px; border-radius: 2px; background: var(--aufg-antwort-d-1); transform: rotate(-48deg); animation: kf-strich 0.35s ease-out backwards; animation-delay: calc(var(--nr, 0) * 0.12s); }
.kf__karte--fort { opacity: 0.25; border-style: dashed; }
.kf__frage { display: grid; place-items: center; width: 100%; font-size: calc(var(--karte) * 0.7); color: var(--aufg-gold-text); }
.kf__kurz { min-height: 1.2em; font-size: 34px; line-height: 1.2; color: var(--aufg-gold-text); }
.kf--still * , .kf--still .kf__karte--weg::after { transition: none !important; animation: none !important; }
@keyframes kf-strich { from { transform: rotate(-48deg) scaleX(0); } }
@media print { .kf__karte { background: none; } .kf__karte--weg { opacity: 0.7; } .kf__karte--weg::after { background: currentColor; } .kf__strich, .kf__karte--weg::after { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) {
  .kf { gap: 6px; }
  .kf__titel { font-size: 24px; }
  .kf__name { font-size: 14px; }
  .kf__bruch { gap: 5px 8px; --karte: min(40px * var(--kr-mass, 1), (100cqw - 60px) / (var(--spalten) * 1.18)); }
  .kf__kurz { font-size: 28px; }
}
@media (prefers-reduced-motion: reduce) { .kf__karte { transition: none; } .kf__karte--weg::after { animation: none; } }
</style>
