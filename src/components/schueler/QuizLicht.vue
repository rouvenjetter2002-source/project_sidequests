<script setup lang="ts">
/* Das ruhig wandernde Farblicht hinter dem Live-Quiz: gleich an der Tafel und auf den Geräten. Jeder Abschnitt hat seine Farben. */
defineProps<{ status: string }>()
</script>

<template>
  <div class="licht" :class="`licht--${status}`" aria-hidden="true"><i /><i /><i /></div>
</template>

<style scoped>
.licht { --licht-a: #2b4f9e; --licht-b: #1f7a8c; --licht-c: #5b3a9e; }
.licht--frage { --licht-a: #1f6fb8; --licht-b: #1a9c8a; --licht-c: #3a56c4; }
.licht--auswertung { --licht-a: #8a6a1f; --licht-b: #2f8a5a; --licht-c: #6a3a9e; }
.licht--ende { --licht-a: #9e6b1f; --licht-b: #9e3a6b; --licht-c: #3a56c4; }
.licht { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
.licht i {
  position: absolute;
  width: 60vmax;
  height: 60vmax;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.4;
  background: var(--licht-a);
  transition: background 1.5s;
  animation: licht-a 26s ease-in-out infinite alternate;
}
.licht i:nth-child(2) { background: var(--licht-b); animation-name: licht-b; animation-duration: 32s; }
.licht i:nth-child(3) { background: var(--licht-c); animation-name: licht-c; animation-duration: 38s; }
@keyframes licht-a { from { left: -20vmax; top: -25vmax; } to { left: 35vw; top: 5vh; } }
@keyframes licht-b { from { right: -25vmax; top: 10vh; } to { right: 20vw; top: -20vmax; } }
@keyframes licht-c { from { left: 10vw; bottom: -30vmax; } to { left: 50vw; bottom: -15vmax; } }
</style>
