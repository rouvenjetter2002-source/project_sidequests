<script setup lang="ts">
/* Zahlenstrahl für die Hölzchen-Folgen: Er zeigt, wie man von einer Figur aus Schritt für Schritt weitergeht.
   Unter jedem Strich steht die Hölzchenzahl und darunter die Figur. Über den Sprüngen steht, wie viele Hölzchen dazukommen. */
import { computed } from 'vue'
import type { HoelzchenStrahlDaten } from '../../api'

const props = defineProps<{ strahl: HoelzchenStrahlDaten }>()

const ABSTAND = 96
const Y = 78
const kurz = computed(() => !!props.strahl.kurz && props.strahl.anzahl > 2)
const sprung = computed(() => props.strahl.sprung ?? `+${props.strahl.schritt}`)

interface Strich { x: number; wert: string; figur: string }
const striche = computed<Strich[]>(() => {
  const s = props.strahl
  const liste: Strich[] = []
  const positionen = kurz.value ? [0, 1, s.anzahl] : Array.from({ length: s.anzahl + 1 }, (_, i) => i)
  positionen.forEach((i, k) => {
    const letzter = i === s.anzahl
    let wert = String(s.von + i * s.schritt)
    if (letzter && s.verdeckt === 'wert') wert = '?'
    else if (s.zwischen === false && i > 0 && !letzter) wert = ''
    const figur = letzter && s.verdeckt === 'figur' ? '?' : `Figur ${s.vonFigur + i}`
    liste.push({ x: 50 + k * ABSTAND, wert, figur })
  })
  return liste
})
const breite = computed(() => 100 + (striche.value.length - 1) * ABSTAND)
const spruenge = computed(() => striche.value.slice(1).map((st, i) => ({ von: striche.value[i].x, bis: st.x, weit: kurz.value && i === 1 })))
</script>

<template>
  <figure class="strahl" aria-label="Zahlenstrahl: Schritt für Schritt von Figur zu Figur">
    <svg :viewBox="`0 0 ${breite} 140`" :style="{ maxWidth: `${Math.round(breite * 1.35)}px` }" role="img" aria-hidden="true">
      <line :x1="14" :x2="breite - 14" :y1="Y" :y2="Y" class="strahl__linie" />
      <g v-for="(sp, i) in spruenge" :key="`s${i}`">
        <path :d="`M ${sp.von} ${Y - 8} Q ${(sp.von + sp.bis) / 2} ${Y - 58} ${sp.bis} ${Y - 8}`" class="strahl__bogen" :class="{ 'strahl__bogen--weit': sp.weit }" fill="none" />
        <text :x="(sp.von + sp.bis) / 2" :y="Y - 42" class="strahl__sprung" text-anchor="middle">{{ sp.weit ? '…' : sprung }}</text>
      </g>
      <g v-for="(st, i) in striche" :key="`t${i}`">
        <line :x1="st.x" :x2="st.x" :y1="Y - 8" :y2="Y + 8" class="strahl__strich" />
        <text :x="st.x" :y="Y + 32" class="strahl__wert" :class="{ 'strahl__wert--frage': st.wert === '?' }" text-anchor="middle">{{ st.wert }}</text>
        <text :x="st.x" :y="Y + 52" class="strahl__figur" :class="{ 'strahl__figur--frage': st.figur === '?' }" text-anchor="middle">{{ st.figur }}</text>
      </g>
    </svg>
  </figure>
</template>

<style scoped>
.strahl { margin: 0; display: flex; justify-content: center; padding: 8px 10px; border-radius: 16px; background: var(--aufg-faerbe-leer); }
.strahl svg { width: 100%; height: auto; display: block; }
.strahl__linie { stroke: var(--aufg-text-klein); stroke-width: 3; stroke-linecap: round; }
.strahl__strich { stroke: var(--aufg-text-klein); stroke-width: 3; stroke-linecap: round; }
.strahl__bogen { stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-linecap: round; }
.strahl__bogen--weit { stroke-dasharray: 3 7; }
.strahl__sprung { fill: var(--aufg-gold-text); font-size: 20px; font-weight: 800; }
.strahl__wert { fill: var(--aufg-gold-text); font-size: 24px; font-weight: 800; }
.strahl__wert--frage, .strahl__figur--frage { fill: var(--aufg-gold-text); }
.strahl__figur { fill: var(--aufg-text-klein); font-size: 15px; font-weight: 700; }
.strahl__figur--frage { font-size: 20px; font-weight: 800; }
</style>
