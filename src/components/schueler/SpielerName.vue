<script setup lang="ts">
import { computed } from 'vue'

/* Der Spielername. Schlichte Stile sind normale Schrift; «Bild-Stile» setzen den Namen aus Buchstaben-Bildern zusammen.
   Fehlt ein Zeichen im Bilder-Satz (zum Beispiel ein Umlaut), erscheint der Name stattdessen in normaler Schrift. */

interface Zeichen { w: number; h: number; basis: number }
interface Satz { ref: number; zeichen: Record<string, Zeichen> }

const props = defineProps<{ text: string; stil: string }>()

const bilder = import.meta.glob<string>('../../assets/namen/*/*.webp', { eager: true, query: '?url', import: 'default' })
const saetzeRoh = import.meta.glob<Satz>('../../assets/namen/*/zeichen.json', { eager: true, import: 'default' })
/* «../../assets/namen/glas-eis/zeichen.json» → «glas-eis» */
const SAETZE: Record<string, Satz> = Object.fromEntries(Object.entries(saetzeRoh).map(([pfad, satz]) => [pfad.split('/').slice(-2)[0]!, satz]))

/* 1 Bild-Pixel in em: die Grossbuchstaben sind so hoch wie bei der normalen Schrift (etwa 0.72 em) */
const MASS = 0.72
const LUECKE = 0.02
const LEERZEICHEN = 0.28

interface Teil { leer: boolean; src?: string; hoehe?: number; breite?: number; tief?: number }

const teile = computed<Teil[] | null>(() => {
  const satz = SAETZE[props.stil]
  if (!satz) return null
  const k = MASS / satz.ref
  const aus: Teil[] = []
  for (const z of Array.from(props.text.normalize('NFC'))) {
    if (z === ' ') { aus.push({ leer: true }); continue }
    const m = satz.zeichen[z]
    const url = bilder[`../../assets/namen/${props.stil}/u${z.codePointAt(0)!.toString(16).padStart(4, '0')}.webp`]
    if (!m || !url) return null
    aus.push({ leer: false, src: url, hoehe: m.h * k, breite: m.w * k, tief: (m.h - m.basis) * k })
  }
  return aus
})
</script>

<template>
  <span v-if="teile" class="sname" role="img" :aria-label="text">
    <template v-for="(t, i) in teile" :key="i">
      <span v-if="t.leer" class="sname__leer" aria-hidden="true" />
      <img v-else :src="t.src" alt="" aria-hidden="true" draggable="false"
        :style="{ height: `${t.hoehe}em`, width: `${t.breite}em`, verticalAlign: `${-t.tief!}em` }" />
    </template>
  </span>
  <span v-else>{{ text }}</span>
</template>

<style scoped>
.sname { display: inline-block; white-space: nowrap; line-height: 1; letter-spacing: 0; user-select: none; }
.sname img { display: inline-block; filter: drop-shadow(0 0.03em 0.04em rgba(0, 0, 0, 0.35)); margin-right: calc(v-bind('LUECKE') * 1em); }
.sname__leer { display: inline-block; width: calc(v-bind('LEERZEICHEN') * 1em); }
</style>
