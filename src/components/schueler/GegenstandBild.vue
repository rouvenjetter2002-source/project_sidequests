<script setup lang="ts">
/* Kleines Bild für eine Karte in der Sammlung. Nur einfache Formen. */
import { figurKarten, hintergrundBilder, rahmenBilder } from '../../assets/design'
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
    <svg v-else-if="id === 'fortschritt-weg'" viewBox="0 0 120 50" class="weg" aria-hidden="true">
      <path d="M8 36 C30 44 40 22 62 28 C84 34 94 14 112 20" class="weg__linie" />
      <circle cx="8" cy="36" r="4" class="weg__punkt" /><circle cx="62" cy="28" r="4" class="weg__punkt" /><circle cx="112" cy="20" r="4" class="weg__punkt" />
    </svg>

    <div v-else-if="id === 'hintergrund-schlicht'" class="schlicht" />
    <img v-else-if="id.startsWith('hintergrund-')" :src="hintergrundBilder[id.slice(12)]" alt="" class="hgbild" />
    <div v-else-if="id.startsWith('rahmen-')" class="rahmenbild"><img :src="rahmenBilder[id.slice(7)]" alt="" /></div>
    <span v-else-if="id.startsWith('namen-')" class="namen" :class="`ns-${id.slice(6)}`">Aa</span>

    <span v-else-if="id === 'effekt-keiner'" class="keiner">–</span>
    <div v-else-if="id === 'effekt-konfetti'" class="konfetti"><span /><span /><span /><span /><span /><span /></div>
    <div v-else-if="id === 'effekt-sterne'" class="sterne"><span /><span /><span /><span /><span /></div>
    <div v-else-if="id === 'effekt-blasen'" class="blasen"><span /><span /><span /><span /></div>
    <div v-else-if="id === 'effekt-feuerwerk'" class="feuerwerk"><span /><span /><span /></div>
    <div v-else-if="id === 'effekt-muenzen'" class="muenzen"><span /><span /><span /><span /></div>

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
.weg { width: 80%; }
.weg__linie { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 6; stroke-linecap: round; }
.weg__punkt { fill: var(--aufg-text-klein); }
.hgbild { width: 100%; height: 100%; object-fit: cover; display: block; }
.schlicht { width: 100%; height: 100%; background: var(--farbe-seite); }
.rahmen { width: 42%; height: 72%; border: var(--rahmen-schlicht-breite) solid var(--rahmen-schlicht-farbe); border-radius: var(--rahmen-schlicht-radius); display: flex; }
.rahmen span { flex: 1; background: var(--platzhalter-flaeche); }
.namen { font-size: 36px; font-weight: 700; color: var(--farbe-text); }
.rahmenbild { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; padding: 6%; box-sizing: border-box; }
.rahmenbild img { height: 100%; width: auto; max-width: 100%; object-fit: contain; display: block; }
.sterne, .blasen, .feuerwerk, .muenzen { position: relative; width: 70%; height: 60%; }
.sterne span { position: absolute; width: 14px; height: 14px; background: var(--aufg-gold-1); clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); }
.sterne span:nth-child(1) { left: 8%; top: 10%; }
.sterne span:nth-child(2) { left: 34%; top: 56%; width: 10px; height: 10px; }
.sterne span:nth-child(3) { left: 55%; top: 6%; width: 18px; height: 18px; }
.sterne span:nth-child(4) { left: 78%; top: 50%; }
.sterne span:nth-child(5) { left: 14%; top: 76%; width: 9px; height: 9px; }
.blasen span { position: absolute; border-radius: 50%; border: 2px solid var(--aufg-richtig-1); }
.blasen span:nth-child(1) { left: 10%; top: 50%; width: 22px; height: 22px; }
.blasen span:nth-child(2) { left: 40%; top: 20%; width: 30px; height: 30px; }
.blasen span:nth-child(3) { left: 70%; top: 55%; width: 16px; height: 16px; }
.blasen span:nth-child(4) { left: 62%; top: 8%; width: 12px; height: 12px; }
.feuerwerk span { position: absolute; width: 36px; height: 36px; border-radius: 50%; border: 3px dotted var(--aufg-gold-1); }
.feuerwerk span:nth-child(1) { left: 6%; top: 14%; }
.feuerwerk span:nth-child(2) { left: 52%; top: 4%; border-color: var(--aufg-richtig-1); width: 30px; height: 30px; }
.feuerwerk span:nth-child(3) { left: 40%; top: 52%; border-color: var(--aufg-falsch-1); width: 28px; height: 28px; }
.muenzen span { position: absolute; width: 20px; height: 20px; border-radius: 50%; background: var(--aufg-gold-1); border: 2px solid var(--aufg-gold-2); }
.muenzen span:nth-child(1) { left: 8%; top: 12%; }
.muenzen span:nth-child(2) { left: 36%; top: 54%; }
.muenzen span:nth-child(3) { left: 58%; top: 10%; }
.muenzen span:nth-child(4) { left: 80%; top: 50%; }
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
