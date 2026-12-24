<script setup lang="ts">
/*
  Eine laufende Figur (Katze, Roboter …). Steht sie, ist es ein einzelnes Bild. Läuft sie, werden die Laufbilder auf eine Fläche
  (Canvas) gezeichnet: kein Bildtausch, dadurch kein Flackern.
  frame = Nummer in anim.folge (null = steht). mix = Deckkraft des Laufbilds über dem Stehbild
  (für den sanften Übergang beim Losgehen).
*/
import { onMounted, ref, watch } from 'vue'
import type { FigurAnimation } from '../../assets/design'

const props = defineProps<{ anim: FigurAnimation; hoehe: number; frame: number | null; mix?: number }>()

/** Auf ganze Bildschirmpunkte gerundet: Sonst wird die Figur beim Zeichnen ein zweites Mal umgerechnet und dadurch unscharf */
const aufPunkte = (n: number) => Math.round(n * (window.devicePixelRatio || 1)) / (window.devicePixelRatio || 1)
const hoehePx = () => aufPunkte(props.hoehe)
const breite = () => aufPunkte((props.hoehe * props.anim.breite) / props.anim.hoehe)
const zeichenflaeche = ref<HTMLCanvasElement | null>(null)

/* Alle Bilder einmal laden und gemeinsam benutzen */
let bilder: HTMLImageElement[] = []
let stehBild = new Image()
function laden() {
  bilder = props.anim.folge.map((u) => {
    const b = new Image()
    b.src = u
    return b
  })
  stehBild = new Image()
  stehBild.src = props.anim.steht
}
laden()

function zeichne() {
  const c = zeichenflaeche.value
  if (!c) return
  /* Doppelt so fein wie der Bildschirm (höchstens so gross wie das Laufbild selbst): sonst ist die laufende Figur unscharf */
  const h = Math.round(Math.min(props.anim.hoehe, 2 * hoehePx() * (window.devicePixelRatio || 1)))
  const w = Math.round((h * props.anim.breite) / props.anim.hoehe)
  if (c.width !== w || c.height !== h) {
    c.width = w
    c.height = h
  }
  const g = c.getContext('2d')
  if (!g) return
  g.imageSmoothingQuality = 'high'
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
watch(
  () => props.anim.id,
  () => {
    laden()
    zeichne()
  },
)
watch(() => [props.frame, props.mix, props.hoehe], zeichne)
onMounted(zeichne)
</script>

<template>
  <span class="katze" :style="{ height: `${hoehePx()}px`, width: `${breite()}px` }">
    <img :src="anim.steht" :alt="anim.id" class="katze__bild" :style="{ height: `${hoehePx()}px`, width: `${breite()}px`, opacity: frame === null ? 1 : 0 }" />
    <canvas ref="zeichenflaeche" class="katze__bild katze__lauf" :style="{ width: `${breite()}px`, height: `${hoehePx()}px` }" />
  </span>
</template>

<style scoped>
.katze { position: relative; display: inline-block; line-height: 0; filter: drop-shadow(0 8px 8px var(--aufg-schatten-dunkel)); }
.katze__bild { display: block; width: auto; }
.katze__lauf { position: absolute; left: 0; top: 0; pointer-events: none; }
</style>
