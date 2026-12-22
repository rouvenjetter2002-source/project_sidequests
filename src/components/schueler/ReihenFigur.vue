<script setup lang="ts">
/* Summanden untereinander: eine Reihe pro Zahl, mit Beutel (n) und einzelnen Kugeln. Mit «schiebbar» lassen sich die Kugeln von Reihe zu Reihe ziehen oder antippen. */
import { computed } from 'vue'
import { standTerm, type TrickStand } from '../../api/lernenL5'
import BeutelBild from './BeutelBild.vue'

const props = defineProps<{ teile: TrickStand[]; kugeln: number[]; da?: number; werte?: string[]; mitWerten?: boolean; hell?: number; schiebbar?: boolean; /** Aus dieser Reihe ist eine Kugel in der Hand */ hand?: number; ueber?: string | null }>()
const emit = defineEmits<{ greif: [e: PointerEvent, reihe: number]; kugel: [reihe: number]; reihe: [reihe: number] }>()
const bis = computed(() => props.da ?? props.teile.length)
</script>

<template>
  <div class="rf" :class="{ 'rf--werte': mitWerten }">
    <div v-for="(t, i) in teile" :key="i" class="rf__reihe" :class="{ 'rf__reihe--hell': hell === i || ueber === String(i) }" :data-ziel="schiebbar ? i : undefined" @click="emit('reihe', i)">
      <span v-if="mitWerten" class="rf__zahl">{{ werte?.[i] }}</span>
      <span class="rf__inhalt">
        <Transition name="rf"><span v-if="bis > i" class="rf__beutel"><BeutelBild :a="t.a" :b="0" /></span></Transition>
        <TransitionGroup v-if="bis > i" name="rf" tag="span" class="rf__kugeln">
          <component :is="schiebbar ? 'button' : 'span'" v-for="k in kugeln[i]" :key="k" :type="schiebbar ? 'button' : undefined" class="rf__kugel" :class="{ 'rf__kugel--hand': hand === i && k === kugeln[i] }" :aria-label="schiebbar ? `Kugel aus Reihe ${i + 1} nehmen` : undefined" @pointerdown="schiebbar && emit('greif', $event, i)" @click.stop="emit('kugel', i)"><BeutelBild :a="0" :b="1" /></component>
        </TransitionGroup>
      </span>
      <b class="rf__term"><Transition name="rf"><span v-if="bis > i">{{ standTerm({ a: t.a, b: kugeln[i] }) }}</span></Transition></b>
    </div>
  </div>
</template>

<style scoped>
.rf { display: flex; flex-direction: column; gap: 8px; width: min(100%, 520px); margin: 0 auto; }
.rf__reihe { display: grid; grid-template-columns: minmax(0, 1fr) 76px; align-items: center; gap: 8px; min-height: 58px; box-sizing: border-box; padding: 4px 12px; border: 2px solid var(--aufg-chip-rand); border-radius: 12px; background: var(--st-tafel); transition: border-color 0.25s; }
.rf--werte .rf__reihe { grid-template-columns: 56px minmax(0, 1fr) 76px; }
.rf__reihe--hell { border-color: var(--aufg-gold-1); }
.rf__zahl { font-size: 22px; font-weight: 800; text-align: center; color: var(--aufg-frage-text); }
.rf__inhalt { display: flex; align-items: center; gap: 8px; min-width: 0; }
.rf__beutel { --bb-mass: 1.25px; flex: none; width: 43px; }
.rf__kugeln { display: flex; gap: 2px; }
.rf__kugel { --bb-mass: 1.75px; flex: none; display: block; width: 28px; padding: 0; border: 0; background: none; touch-action: none; user-select: none; -webkit-user-select: none; }
button.rf__kugel { cursor: grab; padding: 6px 0; }
.rf__kugel--hand { outline: 3px solid var(--aufg-gold-1); outline-offset: -3px; border-radius: 50%; }
.rf__term { font-size: 21px; font-weight: 800; text-align: center; color: var(--aufg-gold-text); }
.rf-enter-active { transition: opacity 0.4s, transform 0.4s; }
.rf-enter-from { opacity: 0; transform: translateY(-10px); }
@media (max-width: 760px) { .rf { gap: 6px; } .rf__reihe { grid-template-columns: minmax(0, 1fr) 48px; gap: 4px; min-height: 50px; padding: 3px 7px; } .rf--werte .rf__reihe { grid-template-columns: 34px minmax(0, 1fr) 48px; } .rf__zahl, .rf__term { font-size: 18px; } .rf__inhalt { gap: 5px; } .rf__beutel { --bb-mass: 1px; width: 34px; } .rf__kugeln { gap: 0; } .rf__kugel { --bb-mass: 1.4px; width: 23px; } }
@media (prefers-reduced-motion: reduce) { .rf-enter-active { transition: none; } }
</style>
