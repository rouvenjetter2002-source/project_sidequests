<script setup lang="ts">
/* Steht der Browser-Zoom sehr tief, ist die Seite winzig. Eine Webseite kann den Zoom nicht selbst zurückstellen, darum sagt sie, wie es geht. */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useWinzig } from '../composables/browserZoom'

const route = useRoute()
const { zoom, winzig } = useWinzig()
/* Die Kinderseite füllt das Fenster immer aus, der Beamer auch */
const zeigen = computed(() => winzig() && !route.path.startsWith('/schueler') && !route.path.startsWith('/lehrperson/beamer'))
const taste = /Mac/.test(navigator.platform) ? 'Cmd' : 'Ctrl'
</script>

<template>
  <!-- In normaler Grösse, auch wenn der Rest winzig ist -->
  <p v-if="zeigen" class="zoomhinweis" role="status" :style="{ zoom: String(1 / zoom) }">
    <strong>Dein Browser zeigt die Seite sehr klein ({{ Math.round(zoom * 100) }} %).</strong>
    Drücke {{ taste }} und 0, dann ist sie wieder normal gross.
  </p>
</template>

<style scoped>
.zoomhinweis {
  position: fixed;
  left: 0;
  right: 0;
  bottom: var(--abstand-5);
  z-index: var(--ebene-hand);
  box-sizing: border-box;
  width: fit-content;
  max-width: 90%;
  margin: 0 auto;
  padding: var(--abstand-4) var(--abstand-5);
  border: var(--linie-mittel) solid var(--farbe-akzent);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
  font-size: var(--text-gross);
}
.zoomhinweis strong { display: block; }
</style>
