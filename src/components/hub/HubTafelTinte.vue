<script lang="ts">
import { toRaw } from 'vue'
import { pfadAus, type TafelStrich } from '../../api'
/* Ein fertiger Strich ändert sich nie mehr: Sein Pfad wird nur einmal gerechnet */
const pfade = new WeakMap<TafelStrich, string>()
function pfad(t: TafelStrich): string {
  const roh = toRaw(t)
  let d = pfade.get(roh)
  if (d === undefined) pfade.set(roh, (d = pfadAus(toRaw(roh.punkte))))
  return d
}
</script>

<script setup lang="ts">
/* Fertige Striche und Texte auf dem Whiteboard. Eigener Baustein, damit sie beim Zeichnen, Verschieben und Zoomen nicht neu aufgebaut werden. */
import { strichBreite, TEXT_GROESSE, type TafelText } from '../../api'

defineProps<{ teile: (TafelStrich | TafelText)[] }>()
</script>

<template>
  <g>
    <template v-for="t in teile" :key="t.id">
      <path v-if="t.art === 'strich'" :d="pfad(t)" class="strich" :style="{ stroke: `var(--tafel-${t.farbe})`, strokeWidth: strichBreite(t) }" />
      <text v-else :x="t.x" :y="t.y" class="text" :style="{ fill: `var(--tafel-${t.farbe})`, fontSize: `${TEXT_GROESSE[t.dicke]}px` }">{{ t.text }}</text>
    </template>
  </g>
</template>

<style scoped>
.strich {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.text {
  font-family: var(--schrift);
  font-weight: var(--gewicht-halbfett);
  white-space: pre;
}
</style>
