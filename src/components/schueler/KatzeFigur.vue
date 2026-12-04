<script setup lang="ts">
/*
  Die Katze. Alle Bilder liegen fest übereinander, es wird nur ein- und ausgeblendet
  (kein Bildtausch, dadurch kein Flackern).
  phase = null: Katze steht. Sonst: Fortschritt in ganzen Schrittzyklen (0 bis n).
  weich = Laufbilder werden ineinander überblendet; sonst springt es hart von Bild zu Bild.
*/
import { computed } from 'vue'
import { katzeLauf, katzeSteht } from '../../assets/design'

const props = defineProps<{ hoehe: number; phase: number | null; weich?: boolean }>()
defineEmits<{ geladen: [] }>()

const anzahl = katzeLauf.length
const pos = computed(() => {
  if (props.phase === null) return null
  const t = (props.phase % 1) * anzahl
  const i = Math.min(anzahl - 1, Math.floor(t))
  const f = t - i
  return { i, f: props.weich ? f * f * (3 - 2 * f) : 0 }
})
function deckkraft(k: number): number {
  const p = pos.value
  if (!p) return 0
  if (k === p.i) return 1
  if (k === (p.i + 1) % anzahl) return p.f
  return 0
}
</script>

<template>
  <span class="katze" :style="{ height: `${hoehe}px` }">
    <img :src="katzeSteht" alt="Katze" class="katze__bild" :style="{ height: `${hoehe}px`, opacity: pos ? 0 : 1 }" @load="$emit('geladen')" />
    <img
      v-for="(u, k) in katzeLauf"
      :key="k"
      :src="u"
      alt=""
      class="katze__bild katze__lauf"
      :style="{ height: `${hoehe}px`, opacity: deckkraft(k), zIndex: pos && k === pos.i ? 1 : 2 }"
    />
  </span>
</template>

<style scoped>
.katze { position: relative; display: inline-block; line-height: 0; }
.katze__bild { display: block; width: auto; filter: drop-shadow(0 8px 8px var(--aufg-schatten-dunkel)); }
.katze__lauf { position: absolute; left: 0; top: 0; pointer-events: none; }
</style>
