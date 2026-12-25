<script setup lang="ts">
/* Der Bauplan eines Satzes: farbige Felder mit Nummer und Name der Wortart oder des Satzglieds (nur zum Anschauen) */
import { WORTFARBEN } from '../../api'
defineProps<{ /** -1: Dieses Feld ist gesucht */ plan: number[] }>()
/** Lange Namen trennt das Handy vor «objekt» */
const name = (a: number) => (a < 0 ? '?' : WORTFARBEN[a].replace(/(?<=.)objekt$/, '\u00adobjekt'))
</script>

<template>
  <ol class="bp" :class="{ 'bp--drei': plan.length > 4, 'bp--zwei': plan.length === 4 && plan.some((a) => a >= 20), 'bp--glieder': plan.length === 3 && plan.some((a) => a >= 20) }" aria-label="Bauplan">
    <li v-for="(a, i) in plan" :key="i" :class="`bp__art${a}`"><small>{{ i + 1 }}</small><b>{{ name(a) }}</b></li>
  </ol>
</template>

<style scoped>
.bp { display: flex; align-self: center; justify-content: center; gap: var(--abstand-1); width: 100%; margin: 0; padding: 0; list-style: none; }
.bp li { display: flex; flex-direction: column; align-items: center; min-width: 0; flex: 0 1 var(--bp-breite, 112px); padding: var(--abstand-1); color: var(--farbe-art); background: var(--aufg-karte); border: var(--linie-mittel) solid var(--farbe-art); border-radius: var(--radius-klein); font-size: clamp(13px, 3.6vw, 17px); line-height: 1.3; text-align: center; }
.bp--zwei, .bp--glieder { --bp-breite: 150px; }
.bp--glieder li { padding-inline: 2px; }
.bp--drei li { font-size: clamp(13px, 3.6vw, 15px); padding-inline: 2px; }
.bp small { font-size: var(--text-klein); color: var(--aufg-frage-text); }
@media (max-width: 700px) { .bp { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); } .bp--drei { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
/* Die Namen der Satzglieder sind zu lang für vier schmale Felder */
@media (max-width: 700px) { .bp--zwei { grid-template-columns: repeat(2, minmax(0, 1fr)); } .bp--glieder { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.bp__art0 { --farbe-art: var(--wort-nomen); }
.bp__art1 { --farbe-art: var(--wort-verb); }
.bp__art2 { --farbe-art: var(--wort-adjektiv); }
.bp__art3 { --farbe-art: var(--wort-pronomen); }
.bp__art5 { --farbe-art: var(--wort-partikel); }
.bp__art-1 { --farbe-art: var(--aufg-frage-text); }
.bp__art20 { --farbe-art: var(--glied-praedikat); }
.bp__art21 { --farbe-art: var(--glied-subjekt); }
.bp__art22 { --farbe-art: var(--glied-akkusativobjekt); }
.bp__art23 { --farbe-art: var(--glied-dativobjekt); }
.bp__art24 { --farbe-art: var(--glied-adverbiale); }
.bp__art25 { --farbe-art: var(--glied-praepositionalobjekt); }
</style>
