<script setup lang="ts">
/* Kleines Bild für eine Karte in der Sammlung. Nur einfache Formen. */
import { figurKarten, hintergrundBilder } from '../../assets/design'
import RahmenLicht from './RahmenLicht.vue'
import FigurPlatzhalter from './FigurPlatzhalter.vue'

defineProps<{ id: string }>()
</script>

<template>
  <div class="bild" :class="{ 'bild--platzhalter': id === 'figur-platzhalter' }">
    <FigurPlatzhalter v-if="id === 'figur-platzhalter'" />
    <img v-else-if="id.startsWith('figur-')" :src="figurKarten[id.slice(6)]" alt="" class="figurbild" />

    <div v-else-if="id === 'fortschritt-leiste'" class="leiste">
      <span class="r" /><span class="r" /><span class="f" /><span class="r" /><span /><span /><span />
    </div>
    <!-- Der Weg: nur ein Bild vom Weg mit Stationen (ohne Figur). Die echte Anzeige sieht man im Kauffenster. -->
    <svg v-else-if="id === 'fortschritt-weg'" viewBox="0 0 160 70" class="weg" aria-hidden="true">
      <path d="M12 46 C30 56 42 34 62 40 C82 46 94 24 112 30 C126 34 134 26 148 24" class="weg__rand" />
      <path d="M12 46 C30 56 42 34 62 40 C82 46 94 24 112 30 C126 34 134 26 148 24" class="weg__linie" />
      <circle cx="12" cy="46" r="6" class="weg__punkt weg__punkt--richtig" /><circle cx="62" cy="40" r="6" class="weg__punkt weg__punkt--falsch" />
      <circle cx="112" cy="30" r="6" class="weg__punkt weg__punkt--richtig" /><circle cx="148" cy="24" r="6" class="weg__punkt" />
    </svg>

    <div v-else-if="id === 'hintergrund-schlicht'" class="schlicht" />
    <img v-else-if="id.startsWith('hintergrund-')" :src="hintergrundBilder[id.slice(12)]" alt="" class="hgbild" />
    <span v-else-if="id === 'rahmen-keiner'" class="keiner">–</span>
    <span v-else-if="id.startsWith('rahmen-')" class="minikarte" :class="[id.replace('rahmen-', 'rahmen-'), { 'rahmen-linie': id !== 'rahmen-glas' }]"><RahmenLicht /></span>
    <span v-else-if="id === 'namen-schlicht'" class="namen">Aa</span>

    <span v-else-if="id === 'effekt-keiner'" class="keiner">–</span>
    <div v-else-if="id === 'effekt-konfetti'" class="konfetti"><span /><span /><span /><span /><span /><span /></div>

    <svg v-else-if="id === 'sound-aus'" viewBox="0 0 48 48" class="ton" aria-hidden="true">
      <path d="M8 19h8l10-8v26l-10-8H8z" fill="currentColor" />
      <path d="M32 18l10 12M42 18L32 30" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none" />
    </svg>
    <svg v-else-if="id === 'rang-standard'" viewBox="0 0 48 48" class="ton" aria-hidden="true">
      <path d="M24 6l15 6v12c0 9-7 15-15 18C16 39 9 33 9 24V12z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
    </svg>
  </div>
</template>

<style scoped>
.bild { position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; background: var(--sammlung-bild-flaeche); color: var(--aufg-text-klein); }
.bild > svg:first-child:not(.ton):not(.weg) { width: 100%; height: 100%; }
.bild--platzhalter { background: var(--platzhalter-flaeche); }
.figurbild { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.katze { width: 100%; height: 100%; object-fit: cover; display: block; }
.leiste { display: flex; gap: 3px; width: 70%; }
.leiste span { flex: 1; height: 8px; border-radius: 8px; background: var(--kurse-balken-leer-schatten, var(--aufg-chip-rand)); background: var(--aufg-chip-rand); }
.leiste .r { background: var(--aufg-richtig-2); }
.leiste .f { background: var(--aufg-falsch-2); }
.weg { width: 84%; }
.weg__rand { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 13; stroke-linecap: round; }
.weg__linie { fill: none; stroke: var(--aufg-zweit-flaeche, #243049); stroke-width: 9; stroke-linecap: round; }
.weg__punkt { fill: var(--aufg-text-klein); stroke: var(--aufg-chip-rand); stroke-width: 2; }
.weg__punkt--richtig { fill: var(--aufg-richtig-2); }
.weg__punkt--falsch { fill: var(--aufg-falsch-2); }
.hgbild { width: 100%; height: 100%; object-fit: cover; display: block; }
.schlicht { width: 100%; height: 100%; background: var(--farbe-seite); }
.minikarte { position: relative; height: 70%; aspect-ratio: 1440 / 1980; border-radius: 6% / 4.36%; background: var(--platzhalter-flaeche); --rs: 0.3; overflow: visible; }
.namen { font-size: 30px; font-weight: 700; color: var(--farbe-text); }
.keiner { font-size: 34px; }
.konfetti { position: relative; width: 70%; height: 60%; }
.konfetti span { position: absolute; width: 10px; height: 5px; border-radius: 2px; background: var(--aufg-gold-1); }
.konfetti span:nth-child(1) { left: 6%; top: 10%; transform: rotate(20deg); }
.konfetti span:nth-child(2) { left: 30%; top: 55%; background: var(--aufg-richtig-1); transform: rotate(-30deg); }
.konfetti span:nth-child(3) { left: 52%; top: 8%; background: var(--aufg-falsch-1); transform: rotate(50deg); }
.konfetti span:nth-child(4) { left: 70%; top: 50%; transform: rotate(-10deg); }
.konfetti span:nth-child(5) { left: 86%; top: 14%; background: var(--aufg-richtig-1); transform: rotate(35deg); }
.konfetti span:nth-child(6) { left: 14%; top: 78%; background: var(--aufg-falsch-1); transform: rotate(-45deg); }
.ton { width: 46%; }
</style>
