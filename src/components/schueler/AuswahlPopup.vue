<script setup lang="ts">
/* Kleines Auswahl-Fenster, das genau bei der angeklickten Kachel aufgeht (Modus oder Niveau wählen).
   Ein Klick daneben oder «Esc» schliesst es wieder. Der Inhalt (Zeilen mit der Klasse «ap-zeile») kommt von aussen. */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ anker: HTMLElement; titel: string; farbe: string; farbeStil?: Record<string, string> }>()
const emit = defineEmits<{ zu: [] }>()

const BREITE = 300
const RAND = 12
const fenster = ref<HTMLElement | null>(null)
const lage = ref({ left: 0, top: 0, pfeil: 0, oben: false })

function platziere() {
  const r = props.anker.getBoundingClientRect()
  const b = Math.min(BREITE, window.innerWidth - 2 * RAND)
  const h = fenster.value?.offsetHeight ?? 220
  const mitte = r.left + r.width / 2
  const left = Math.max(RAND, Math.min(mitte - b / 2, window.innerWidth - b - RAND))
  /* Unter der Kachel; wenn dort kein Platz ist, darüber */
  const unten = r.bottom + 12
  const oben = unten + h > window.innerHeight - RAND && r.top - 12 - h > RAND
  const top = oben ? r.top - 12 - h : Math.min(unten, Math.max(RAND, window.innerHeight - h - RAND))
  lage.value = { left, top, pfeil: Math.max(24, Math.min(mitte - left, b - 24)), oben }
}
const taste = (e: KeyboardEvent) => e.key === 'Escape' && emit('zu')
const neuLegen = () => emit('zu')

onMounted(async () => {
  await nextTick()
  platziere()
  window.addEventListener('keydown', taste)
  window.addEventListener('resize', neuLegen)
  fenster.value?.querySelector<HTMLElement>('.ap-zeile')?.focus()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', taste)
  window.removeEventListener('resize', neuLegen)
})
</script>

<template>
  <Teleport to="body">
    <div class="ap-hinten" @click="emit('zu')" />
    <div
      ref="fenster"
      class="ap"
      :class="[farbe, { 'ap--oben': lage.oben }]"
      role="dialog"
      :aria-label="titel"
      :style="{ ...farbeStil, left: `${lage.left}px`, top: `${lage.top}px`, width: `${BREITE}px`, '--pfeil': `${lage.pfeil}px` }"
    >
      <div class="ap__titel">{{ titel }}</div>
      <slot />
    </div>
  </Teleport>
</template>

<style>
.ap-hinten { position: fixed; inset: 0; z-index: 50; background: rgba(0, 0, 0, 0.35); }
.ap {
  position: fixed; z-index: 51; max-width: calc(100vw - 24px); box-sizing: border-box; padding: var(--abstand-3);
  display: flex; flex-direction: column; gap: var(--abstand-2);
  border-radius: var(--radius-kachel); border: 2px solid var(--thema-rand);
  background: var(--thema-flaeche), #16233a; box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6), var(--thema-schatten);
  color: var(--farbe-text-hell); animation: ap-auf 0.16s ease-out;
}
.ap::before {
  content: ''; position: absolute; left: var(--pfeil); top: -9px; width: 14px; height: 14px; margin-left: -7px; transform: rotate(45deg);
  background: #243449; border-left: 2px solid var(--thema-rand); border-top: 2px solid var(--thema-rand);
}
.ap--oben::before { top: auto; bottom: -9px; transform: rotate(225deg); background: #16233a; }
.ap__titel { padding: 2px var(--abstand-1) var(--abstand-1); font-size: var(--text-klein); font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--farbe-text-leise); }
.ap-zeile {
  position: relative; overflow: hidden; display: flex; align-items: center; gap: var(--abstand-3); width: 100%; box-sizing: border-box; padding: var(--abstand-3) var(--abstand-4);
  border: 2px solid var(--thema-rand); border-radius: var(--radius-kachel); color: var(--farbe-text-hell); font-family: inherit; text-align: left; cursor: pointer;
  background: rgba(255, 255, 255, 0.05); transition: border-color 0.18s ease, background 0.18s ease;
}
.ap-zeile::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--k1); }
.ap-zeile:hover, .ap-zeile:focus-visible { background: rgba(255, 255, 255, 0.1); border-color: color-mix(in srgb, var(--k1) 55%, transparent); outline: none; }
.ap-sym { flex: none; width: 38px; height: 38px; display: grid; place-items: center; border-radius: 50%; background: color-mix(in srgb, var(--k1) 22%, transparent); color: var(--k1); }
.ap-text { flex: 1; display: flex; flex-direction: column; min-width: 0; line-height: 1.2; }
.ap-text b { font-size: 20px; font-weight: 700; }
.ap-text small { font-size: var(--text-klein); font-weight: 500; color: var(--farbe-text-leise); }
.ap-rechts { flex: none; font-size: var(--text-normal); font-weight: 700; color: var(--farbe-text-leise); display: flex; align-items: center; gap: 6px; }
@keyframes ap-auf { from { opacity: 0; transform: translateY(-4px) scale(0.97); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .ap { animation: none; } .ap-zeile { transition: none; } }
</style>
