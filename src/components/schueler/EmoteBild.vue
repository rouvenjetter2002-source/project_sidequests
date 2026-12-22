<script setup lang="ts">
/* Ein Emote. Es ruht, bis man mit der Maus darauf zeigt oder «lebt» gesetzt ist (dann spielt es immer wieder). */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { bewegungAus } from '../../composables/bewegung'
import { emoteTeile } from '../../emotes/teile'
import { EMOTE_DAUER, EMOTE_STILL, maleEmote, type Emote, type Teile } from '../../emotes/zeichnen'

const props = defineProps<{ art: Emote; lebt?: boolean }>()
const flaeche = ref<HTMLCanvasElement | null>(null)
const SEITE = 320
let teile: Teile | null = null
let bild = 0
let start = 0

function zeichne(t: number) {
  const c = flaeche.value?.getContext('2d')
  if (!c || !teile) return
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, SEITE, SEITE)
  c.scale(SEITE / 400, SEITE / 400)
  maleEmote(c, props.art, t, teile)
}
function lauf(jetzt: number) {
  /* Beginnt und endet beim ruhenden Bild, damit nichts verschwindet */
  const t = (jetzt - start) / 1000
  if (t >= EMOTE_DAUER + 0.4) {
    if (!props.lebt) {
      bild = 0
      return zeichne(EMOTE_STILL)
    }
    start = jetzt
  }
  zeichne(Math.max(0, t))
  bild = requestAnimationFrame(lauf)
}
function spielen() {
  if (bild || !teile || bewegungAus()) return
  start = performance.now()
  bild = requestAnimationFrame(lauf)
}
onMounted(async () => {
  try {
    teile = await emoteTeile()
  } catch {
    return /* ohne Bild weiter */
  }
  zeichne(EMOTE_STILL)
  if (props.lebt) spielen()
})
watch(() => props.lebt, (an) => an && spielen())
watch(() => props.art, () => !bild && zeichne(EMOTE_STILL))
onBeforeUnmount(() => cancelAnimationFrame(bild))
</script>

<template>
  <canvas ref="flaeche" class="emote" :width="SEITE" :height="SEITE" aria-hidden="true" @pointerenter="spielen" />
</template>

<style scoped>
.emote { display: block; width: 100%; height: 100%; object-fit: contain; }
</style>
