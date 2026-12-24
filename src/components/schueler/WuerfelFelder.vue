<script setup lang="ts">
/* Bilder aus Kleinwürfeln, unter jedem ein Feld für den passenden Term (Karte ziehen oder antippen). */
import type { WuerfelFigur } from '../../api/lernenSek2L2Wuerfel'
import KleinWuerfel from './KleinWuerfel.vue'

defineProps<{
  figuren: WuerfelFigur[]
  karten: string[]
  /** Karte → Feld */
  korb: Record<number, number>
  ueber: string | null
  wartet: boolean
  aktiv: boolean
}>()
const emit = defineEmits<{ feld: [q: number]; greif: [e: PointerEvent, k: number]; tippe: [k: number] }>()
</script>

<template>
  <div class="wf" :class="{ 'wf--vier': figuren.length === 4 }">
    <div v-for="(g, q) in figuren" :key="q" class="wf__teil" :data-ziel="q" @click="emit('feld', q)">
      <div class="wf__bild"><KleinWuerfel :bild="{ art: 'wuerfel', figuren: [g], platz: g.k }" /></div>
      <template v-for="(t, k) in karten" :key="k">
        <button v-if="korb[k] === q" type="button" class="wf__karte" :disabled="!aktiv" :aria-label="`${t} zurücklegen`" @pointerdown="emit('greif', $event, k)" @click.stop="emit('tippe', k)">{{ t }}</button>
      </template>
      <button v-if="!karten.some((_, k) => korb[k] === q)" type="button" class="wf__karte wf__karte--leer" :class="{ 'wf__karte--ueber': ueber === String(q) || wartet }" :disabled="!aktiv" :aria-label="`Feld unter Bild ${q + 1}`">?</button>
    </div>
  </div>
</template>

<style scoped>
.wf { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; width: 100%; }
.wf--vier { grid-template-columns: repeat(2, minmax(0, 1fr)); max-width: 480px; margin: 0 auto; }
.wf__teil { display: grid; grid-template-rows: 1fr auto; justify-items: center; gap: 10px; }
.wf__bild { --hoch: 170px; align-self: end; width: 100%; }
.wf--vier .wf__bild { --hoch: 118px; }
.wf__karte { box-sizing: border-box; width: 100%; max-width: 116px; height: 48px; padding: 0; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 22px; font-weight: 800; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.wf__karte--leer { border-style: dashed; background: var(--aufg-faerbe-leer); cursor: pointer; }
.wf__karte--ueber { border-color: var(--aufg-gold-1); }
@media (max-width: 760px) {
  .wf { gap: 8px; }
  .wf__bild { --hoch: 110px; }
  .wf--vier .wf__bild { --hoch: 74px; }
  .wf__karte { height: 42px; font-size: 19px; }
}
</style>
