<script setup lang="ts">
/*
  Die Katze. Steht sie, ist es ein einzelnes Bild. Läuft sie, werden die Laufbilder auf eine Fläche
  (Canvas) gezeichnet: kein Bildtausch, dadurch kein Flackern.
  frame = Nummer in katzeFolge (null = steht). mix = Deckkraft des Laufbilds über dem Stehbild
  (für den sanften Übergang beim Losgehen).
*/
import { onMounted, ref, watch } from 'vue'
import { katzeFolge, katzeSteht } from '../../assets/design'
import { KATZE_BREITE, KATZE_HOEHE } from '../../assets/design/katzeAblauf'

const props = defineProps<{ hoehe: number; frame: number | null; mix?: number }>()

const breite = () => (props.hoehe * KATZE_BREITE) / KATZE_HOEHE
const zeichenflaeche = ref<HTMLCanvasElement | null>(null)

/* Alle Bilder einmal laden und gemeinsam benutzen */
const bilder: HTMLImageElement[] = katzeFolge.map((u) => {
  const b = new Image()
  b.src = u
  return b
})
const stehBild = new Image()
stehBild.src = katzeSteht

function zeichne() {
  const c = zeichenflaeche.value
  if (!c) return
  const dpr = window.devicePixelRatio || 1
  const w = Math.round(breite() * dpr)
  const h = Math.round(props.hoehe * dpr)
  if (c.width !== w || c.height !== h) {
    c.width = w
    c.height = h
  }
  const g = c.getContext('2d')
  if (!g) return
  g.clearRect(0, 0, w, h)
  if (props.frame === null) return
  const mix = props.mix ?? 1
  if (mix < 1 && stehBild.complete) g.drawImage(stehBild, 0, 0, w, h)
  const b = bilder[props.frame]
  if (b?.complete && b.naturalWidth) {
    g.globalAlpha = mix
    g.drawImage(b, 0, 0, w, h)
    g.globalAlpha = 1
  }
}
watch(() => [props.frame, props.mix, props.hoehe], zeichne)
onMounted(zeichne)
</script>

<template>
  <span class="katze" :style="{ height: `${hoehe}px`, width: `${breite()}px` }">
    <img :src="katzeSteht" alt="Katze" class="katze__bild" :style="{ height: `${hoehe}px`, opacity: frame === null ? 1 : 0 }" />
    <canvas ref="zeichenflaeche" class="katze__bild katze__lauf" :style="{ width: `${breite()}px`, height: `${hoehe}px` }" />
  </span>
</template>

<style scoped>
.katze { position: relative; display: inline-block; line-height: 0; filter: drop-shadow(0 8px 8px var(--aufg-schatten-dunkel)); }
.katze__bild { display: block; width: auto; }
.katze__lauf { position: absolute; left: 0; top: 0; pointer-events: none; }
</style>
