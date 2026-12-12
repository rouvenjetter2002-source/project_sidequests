<script setup lang="ts">
/* Eine Reihe von Zahlenkärtchen mit gleichen Sprüngen. Eine Karte kann eine Lücke sein (gestrichelt mit «?»).
   «bogen»: Sprünge über den Kärtchen. 'keine', 'nur-erste' (ein Bogen mit «?» oder der Zahl), 'alle'. */
import { computed } from 'vue'

const props = defineProps<{
  zahlen: number[]
  luecke?: number
  sprung: number
  /** Welche Bögen zu sehen sind: keine, nur einer (erste Karten ohne Lücke) oder alle */
  bogen?: 'keine' | 'einer' | 'einer-zahl' | 'alle'
  /** Die Lücke zeigt ihre Zahl (gelöst) */
  geloest?: boolean
  /** Karten, die hervorgehoben sind */
  markiert?: number[]
  /** Beschriftung unter den Karten (zum Beispiel «Figur 1») */
  beschriftung?: string[]
  /** Karten, deren Zahl noch unbekannt ist (gestrichelt, ohne «?»-Frage) */
  versteckt?: number[]
}>()

const B = 90
const breite = computed(() => props.zahlen.length * B)
const cx = (i: number) => i * B + B / 2
const istLuecke = (i: number) => i === props.luecke
const bogenListe = computed(() => {
  const b = props.bogen ?? 'keine'
  const l: { von: number; bis: number; text: string; neu: boolean }[] = []
  if (b === 'keine') return l
  for (let i = 0; i < props.zahlen.length - 1; i++) {
    const beruehrtLuecke = istLuecke(i) || istLuecke(i + 1)
    if (beruehrtLuecke && !props.geloest && b !== 'alle') continue
    if (b === 'einer' || b === 'einer-zahl') {
      if (l.length >= 1) break
      l.push({ von: i, bis: i + 1, text: b === 'einer' ? '?' : `+${props.sprung}`, neu: true })
      continue
    }
    l.push({ von: i, bis: i + 1, text: `+${props.sprung}`, neu: false })
  }
  return l
})
</script>

<template>
  <svg class="reihe" :viewBox="`0 0 ${breite} ${beschriftung ? 172 : 150}`" role="img" :aria-label="`Zahlenreihe: ${zahlen.map((z, i) => (i === luecke && !geloest ? 'Lücke' : z)).join(', ')}`">
    <g v-for="(b, k) in bogenListe" :key="`b${k}${b.text}`" class="bogen">
      <path :d="`M ${cx(b.von) + 12} 64 C ${cx(b.von) + 24} 16, ${cx(b.bis) - 24} 16, ${cx(b.bis) - 12} 62`" fill="none" class="bogen__linie" />
      <path :d="`M ${cx(b.bis) - 20} 54 L ${cx(b.bis) - 12} 64 L ${cx(b.bis) - 4} 54`" fill="none" class="bogen__linie bogen__pfeil" />
      <rect :x="(cx(b.von) + cx(b.bis)) / 2 - 30" y="14" width="60" height="32" rx="10" class="bogen__pille" />
      <text :x="(cx(b.von) + cx(b.bis)) / 2" y="38" text-anchor="middle" class="bogen__text">{{ b.text }}</text>
    </g>
    <g v-for="(z, i) in zahlen" :key="i">
      <rect :x="cx(i) - 34" y="70" width="68" height="64" rx="14" class="karte" :class="{ 'karte--luecke': istLuecke(i) && !geloest, 'karte--richtig': istLuecke(i) && geloest, 'karte--markiert': markiert?.includes(i), 'karte--versteckt': versteckt?.includes(i) }" />
      <text :x="cx(i)" y="115" text-anchor="middle" class="zahl" :class="{ 'zahl--frage': istLuecke(i) && !geloest, 'zahl--leise': versteckt?.includes(i) }">{{ versteckt?.includes(i) ? '·' : istLuecke(i) && !geloest ? '?' : z }}</text>
      <text v-if="beschriftung" :x="cx(i)" y="160" text-anchor="middle" class="name">{{ beschriftung[i] }}</text>
    </g>
  </svg>
</template>

<style scoped>
.reihe { display: block; width: 100%; max-width: 620px; height: auto; margin: 0 auto; }
.karte { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.karte--luecke { fill: var(--aufg-faerbe-leer); stroke-dasharray: 8 6; }
.karte--richtig { stroke: var(--aufg-richtig-ring); fill: rgba(47, 224, 107, 0.16); }
.karte--markiert { stroke: var(--aufg-antwort-a-1); stroke-width: 5; }
.zahl { fill: var(--aufg-frage-text); font-size: 36px; font-weight: 800; }
.zahl--frage { fill: var(--aufg-gold-text); }
.zahl--leise { fill: var(--aufg-text-klein); }
.karte--versteckt { fill: var(--aufg-faerbe-leer); stroke-dasharray: 3 6; opacity: 0.8; }
.name { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }
.bogen__linie { stroke: var(--aufg-antwort-a-1); stroke-width: 4; stroke-linecap: round; }
.bogen__pille { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); stroke-width: 2; }
.bogen__pfeil { stroke-width: 3.5; stroke-linejoin: round; }
.bogen__text { fill: var(--aufg-knopf-text); font-size: 24px; font-weight: 800; }
.bogen { animation: reihe-rein 0.35s ease-out both; }
@keyframes reihe-rein { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .bogen { animation: none; } }
</style>
