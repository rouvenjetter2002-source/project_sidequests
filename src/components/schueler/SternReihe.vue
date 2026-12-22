<script setup lang="ts">
/* Die sieben Sterne eines Themas. Der nächste Stern, den man holen kann, blinkt. */
import { symbolBilder } from '../../assets/design'

withDefaults(defineProps<{ sterne: number; max?: number }>(), { max: 7 })
</script>

<template>
  <span class="sternreihe" role="img" :aria-label="`${sterne} von ${max} Sternen`">
    <span v-for="i in max" :key="i" class="stern">
      <img :src="symbolBilder.stern" alt="" :class="{ aus: i > sterne }" />
      <img v-if="i === sterne + 1" :src="symbolBilder.stern" alt="" class="ruft" />
    </span>
  </span>
</template>

<style scoped>
.sternreihe { flex: none; display: inline-flex; align-items: center; gap: var(--stern-abstand, 3px); }
.stern { position: relative; display: block; height: var(--stern-hoehe, 24px); }
.stern img { display: block; width: auto; height: 100%; }
.aus { filter: brightness(0); opacity: 0.38; }
.ruft { position: absolute; inset: 0; animation: ruft 1.6s ease-in-out infinite; }
@keyframes ruft { 0%, 100% { opacity: 0; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.25); } }
/* Ohne Bewegung: der nächste Stern ist einfach halb hell */
@media (prefers-reduced-motion: reduce) { .ruft { animation: none; opacity: 0.55; } }
</style>
