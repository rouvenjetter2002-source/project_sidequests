<script setup lang="ts">
/* Zeichen des Coin-Boosters: die Münze mit einem Schild «×2» (blau) oder «×3» (violett). Mit «schild» nur das Schild. */
import type { BoosterFaktor } from '../../api'
import MuenzeSymbol from './MuenzeSymbol.vue'
withDefaults(defineProps<{ faktor: BoosterFaktor; size?: number; schild?: boolean }>(), { size: 64 })
</script>

<template>
  <span class="bo" :class="[`bo--${faktor}`, { 'bo--schild': schild }]" :style="{ fontSize: `${size}px` }" role="img" :aria-label="faktor === 2 ? 'Doppelte Coins' : 'Dreifache Coins'">
    <span v-if="!schild" class="bo__muenze" :style="{ transform: `scale(${(size * 0.9) / 32})` }"><MuenzeSymbol :size="32" /></span>
    <span class="bo__schild"><b>×{{ faktor }}</b></span>
  </span>
</template>

<style scoped>
.bo { --hell: var(--booster-2-hell); --dunkel: var(--booster-2-dunkel); position: relative; display: inline-block; flex: none; width: 1.12em; height: 1em; line-height: 1; }
.bo--3 { --hell: var(--booster-3-hell); --dunkel: var(--booster-3-dunkel); }
.bo__muenze { position: absolute; left: 0; top: 0; display: block; line-height: 0; transform-origin: 0 0; }
.bo__schild { position: absolute; right: 0; bottom: 0; display: grid; place-items: center; height: 0.5em; padding: 0 0.09em; border-radius: 0.14em; background: linear-gradient(var(--stein-winkel), var(--hell) 0 57%, var(--dunkel) 57.2%); box-shadow: 0 0 0 0.05em var(--booster-rand); color: var(--farbe-text-hell); }
.bo__schild b { font-size: 0.4em; font-weight: 800; line-height: 1; letter-spacing: -0.04em; }
.bo--schild { width: auto; height: auto; }
.bo--schild .bo__schild { position: static; height: 1em; padding: 0 0.2em; border-radius: 0.28em; box-shadow: none; }
.bo--schild .bo__schild b { font-size: 0.78em; }
</style>
