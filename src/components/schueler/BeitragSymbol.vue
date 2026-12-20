<script setup lang="ts">
import { useId } from 'vue'
import type { AktuellesArt } from '../../api'

defineProps<{ art: AktuellesArt }>()
const id = useId()
</script>

<template>
  <svg viewBox="0 0 88 88" aria-hidden="true" fill="none">
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="0.25" y2="1">
        <stop stop-color="var(--kurs-gold-1)" />
        <stop offset="1" stop-color="var(--aufg-gold-2)" />
      </linearGradient>
    </defs>
    <g v-if="art === 'mitteilung'" transform="rotate(-9 44 44)">
      <path d="M5 34 38 8Q44 4 50 8L83 34V71Q83 79 75 79H13Q5 79 5 71Z" fill="var(--aufg-gold-kante)" />
      <path d="M5 34 38 8Q44 4 50 8L83 34 44 63Z" fill="var(--aufg-gold-2)" />
      <rect x="15" y="16" width="58" height="53" rx="5" fill="var(--farbe-text-hell)" />
      <path d="M26 28H61M26 37H51" stroke="var(--kurs-indigo-1)" stroke-width="5" stroke-linecap="round" />
      <path d="M5 34 44 56 83 34V69Q83 76 76 76H12Q5 76 5 69Z" :fill="`url(#${id})`" />
      <path d="M6 72 38 49Q44 45 50 49L82 72Q80 76 75 76H13Q8 76 6 72" fill="var(--kurs-gold-1)" />
      <path d="M7 72 38 51Q44 47 50 51L81 72Q79 76 75 76H13Q9 76 7 72" :fill="`url(#${id})`" />
    </g>
    <g v-else-if="art === 'umfrage'" transform="rotate(-6 44 44)">
      <rect x="8" y="40" width="18" height="34" rx="5" fill="var(--kurs-tuerkis-1)" />
      <rect x="35" y="10" width="18" height="64" rx="5" :fill="`url(#${id})`" />
      <rect x="62" y="26" width="18" height="48" rx="5" fill="var(--kurs-englisch-1)" />
    </g>
    <g v-else transform="rotate(-7 44 44)">
      <rect x="8" y="14" width="72" height="66" rx="10" fill="var(--rang-2)" />
      <rect x="8" y="14" width="72" height="62" rx="10" fill="var(--farbe-text-hell)" />
      <path d="M8 34V24Q8 14 18 14H70Q80 14 80 24V34Z" :fill="`url(#${id})`" />
      <path d="M26 9V22M62 9V22" stroke="var(--farbe-text-hell)" stroke-linecap="round" stroke-width="7" />
      <path v-if="art === 'pruefung'" d="m44 38 5 10 12 2-9 8 2 11-10-5-10 5 2-11-9-8 12-2Z" :fill="`url(#${id})`" />
      <path v-else d="M29 55 39 65 59 44" stroke="var(--kurs-tuerkis-2)" stroke-linecap="round" stroke-linejoin="round" stroke-width="7" />
    </g>
  </svg>
</template>
