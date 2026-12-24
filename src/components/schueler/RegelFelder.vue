<script setup lang="ts">
/* Vier Felder, eines pro Regel: Hier legt das Kind Karten mit Folgen hinein (ziehen oder antippen). */
import { REGEL_NAME, REGELN, type Regel } from '../../api/lernenSek2L2Regeln'

defineProps<{
  folgen: { zahlen: number[]; regel: Regel }[]
  /** Karte → Feld */
  korb: Record<number, number>
  /** Über diesem Feld ist der Finger, oder eine Karte ist gewählt und wartet auf ein Feld */
  ueber: string | null
  wartet: boolean
  aktiv: boolean
}>()
const emit = defineEmits<{ feld: [q: number]; greif: [e: PointerEvent, k: number]; tippe: [k: number] }>()
</script>

<template>
  <div class="rf" :style="{ '--plaetze': Math.ceil(folgen.length / 4) }">
    <div v-for="(g, q) in REGELN" :key="g" class="rf__feld" :class="{ 'rf__feld--ueber': ueber === String(q) || wartet }" :data-ziel="q" @click="emit('feld', q)">
      <button type="button" class="rf__name" :disabled="!aktiv" :aria-label="`In das Feld «${REGEL_NAME[g]}» legen`">{{ REGEL_NAME[g] }}</button>
      <div class="rf__liegt">
        <template v-for="(w, k) in folgen" :key="k">
          <button v-if="korb[k] === q" type="button" class="rf__karte" :disabled="!aktiv" :aria-label="`${w.zahlen.join(', ')} zurücklegen`" @pointerdown="emit('greif', $event, k)" @click.stop="emit('tippe', k)">{{ w.zahlen.join(', ') }}</button>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rf { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; width: 100%; max-width: 640px; margin: 0 auto; }
.rf__feld { box-sizing: border-box; min-height: 152px; padding: 8px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); }
.rf__feld--ueber { border-color: var(--aufg-gold-1); cursor: pointer; }
.rf__name { display: block; width: 100%; padding: 0 0 6px; border: 0; background: none; color: var(--aufg-gold-text); font: inherit; font-size: 18px; line-height: 1.25; font-weight: 700; cursor: inherit; }
.rf__liegt { display: grid; justify-items: center; gap: 6px; }
.rf__karte { box-sizing: border-box; min-height: 46px; padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; animation: rf-rein 0.25s ease-out; }
@keyframes rf-rein { from { transform: scale(0.85); } }
@media (prefers-reduced-motion: reduce) { .rf__karte { animation: none; } }
@media (max-width: 760px) {
  .rf { gap: 6px; }
  .rf__feld { min-height: 122px; padding: 6px 3px; }
  .rf__name { min-height: 36px; padding-bottom: 4px; font-size: 14px; }
  .rf__liegt { gap: 4px; }
  .rf__karte { min-height: 34px; padding: 0 8px; font-size: 15px; }
}
</style>
