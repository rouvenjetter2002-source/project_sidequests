<script setup lang="ts">
/* Platzhalter, solange etwas lädt: graue Flächen in der Form des Inhalts statt eines Satzes.
   Erst nach einem kurzen Moment sichtbar, damit bei schnellem Laden nichts aufblitzt.
   Ist der Inhalt da, blendet er an derselben Stelle sanft ein. */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const { art = 'liste', anzahl = 5 } = defineProps<{ text: string; art?: 'liste' | 'karten' | 'klasse'; anzahl?: number }>()

const el = ref<HTMLElement | null>(null)
let eltern: HTMLElement | null = null
onMounted(() => { eltern = el.value?.parentElement ?? null })
onBeforeUnmount(async () => {
  if (!eltern || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const vorher = new Set(eltern.children)
  await nextTick()
  for (const kind of eltern.children) {
    if (!vorher.has(kind)) kind.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
  }
})
</script>

<template>
  <div ref="el" class="laden" :class="`laden--${art}`" role="status">
    <span class="nur-vorlesen">{{ text }}</span>
    <template v-if="art === 'klasse'"><i class="kopf" /><i class="reiter" /></template>
    <i v-for="n in anzahl" :key="n" class="teil" />
  </div>
</template>

<style scoped>
.laden { display: grid; gap: var(--abstand-2); margin-top: var(--abstand-4); animation: laden-ein 240ms 160ms ease-out backwards; }
.laden--karten { grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--hub-laden-karte)), 1fr)); gap: var(--abstand-4); }
.laden--klasse { margin-top: 0; }
i { display: block; border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); }
.teil { height: var(--hub-laden-zeile); }
.laden--karten .teil { height: var(--hub-laden-karte-hoehe); }
.kopf { width: 40%; height: var(--hoehe-bedienelement); }
.reiter { width: 75%; height: var(--hoehe-bedienelement); margin-bottom: var(--abstand-4); }
@keyframes laden-ein { from { opacity: 0; } }
@media (prefers-reduced-motion: no-preference) {
  i { animation: laden-puls 1.4s ease-in-out infinite alternate; }
  .teil:nth-child(odd) { animation-delay: 0.2s; }
}
@keyframes laden-puls { to { opacity: 0.45; } }
</style>
