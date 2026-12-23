<script setup lang="ts">
/* Der Bauplan eines Satzes: farbige Felder mit Nummer und Name der Wortart (nur zum Anschauen) */
import { WORTFARBEN } from '../../api'
defineProps<{ plan: number[] }>()
</script>

<template>
  <ol class="bp" :class="{ 'bp--drei': plan.length > 4 }" aria-label="Bauplan">
    <li v-for="(a, i) in plan" :key="i" :class="`bp__art${a}`"><small>{{ i + 1 }}</small><b>{{ WORTFARBEN[a] }}</b></li>
  </ol>
</template>

<style scoped>
.bp { display: flex; align-self: center; justify-content: center; gap: var(--abstand-1); width: 100%; margin: 0; padding: 0; list-style: none; }
.bp li { display: flex; flex-direction: column; align-items: center; min-width: 0; flex: 0 1 112px; padding: var(--abstand-1); color: var(--farbe-art); background: var(--aufg-karte); border: var(--linie-mittel) solid var(--farbe-art); border-radius: var(--radius-klein); font-size: clamp(13px, 3.6vw, 17px); line-height: 1.3; }
.bp--drei li { font-size: clamp(13px, 3.6vw, 15px); padding-inline: 2px; }
.bp small { font-size: var(--text-klein); color: var(--aufg-frage-text); }
@media (max-width: 700px) { .bp { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); } .bp--drei { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.bp__art0 { --farbe-art: var(--wort-nomen); }
.bp__art1 { --farbe-art: var(--wort-verb); }
.bp__art2 { --farbe-art: var(--wort-adjektiv); }
.bp__art3 { --farbe-art: var(--wort-pronomen); }
.bp__art5 { --farbe-art: var(--wort-partikel); }
</style>
