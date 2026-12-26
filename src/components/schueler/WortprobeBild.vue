<script setup lang="ts">
/* Erklärung «Wortarten»: Die Wortkarte gleitet nach der Antwort in den Testsatz. Passt sie, trägt sie ihre Wortart und Farbe, sonst ✗. */
import { computed } from 'vue'
import { WORTARTEN } from '../../api'
import type { ErkBild } from '../../api/erklaerungKarte'

const props = defineProps<{ bild: Extract<ErkBild, { art: 'wortprobe' }>; fertig: boolean }>()
const passt = computed(() => props.bild.wortart !== null)
/** Nur das Bild der Aufgabe, ohne Satz */
const nurBild = computed(() => !props.bild.form && !props.bild.satz.join(''))
const svg = computed(() => (props.bild.svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(props.bild.svg)}` : ''))
</script>

<template>
  <div class="wp" :class="{ 'wp--fertig': fertig && !bild.still, 'wp--nur-bild': nurBild, 'wp--finde': bild.finde, 'wp--gefunden': bild.finde && fertig }">
    <img v-if="svg" class="wp-bild" :src="svg" :alt="bild.alt ?? ''" />
    <p v-if="!bild.still" class="wp-karte" :class="passt ? `wp-art--${bild.wortart}` : ''">{{ bild.raten ? '?' : bild.wort }}</p>
    <p v-if="!nurBild" class="wp-satz"><span>{{ bild.satz[0] }}</span><b class="wp-luecke" :class="[passt && fertig ? `wp-art--${bild.wortart}` : '', { 'wp-nein': fertig && !passt && !bild.still }]"><span>{{ bild.raten && !fertig ? '…' : bild.form }}</span></b><span :class="{ 'wp-nah': /^[.,?]/.test(bild.satz[1]) }">{{ bild.satz[1] }}</span></p>
    <p v-if="!bild.still" class="wp-schild" :class="passt ? `wp-art--${bild.wortart}` : 'wp-nein'">{{ passt ? `✓ ${bild.schild ?? WORTARTEN[bild.wortart!]}` : '✗ passt nicht' }}</p>
  </div>
</template>

<style scoped>
.wp { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: 190px; color: var(--aufg-frage-text); }
.wp--nur-bild { min-height: 0; }
.wp p { margin: 0; }
.wp-bild { width: min(100%, var(--breite-ort-bild)); height: var(--hoehe-ort-bild); object-fit: contain; }
.wp-karte { padding: var(--abstand-2) var(--abstand-4); font-size: var(--spiel-geschichte); font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); transition: transform 0.6s ease-in-out, opacity 0.25s ease-in 0.45s; }
.wp--fertig .wp-karte { transform: translateY(62px); opacity: 0; }
.wp-satz { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); font-size: var(--spiel-geschichte); text-align: center; }
.wp-satz > .wp-nah { margin-left: calc(-1 * var(--abstand-1)); }
.wp-satz > span:empty { display: none; }
.wp-luecke { box-sizing: border-box; padding: var(--abstand-2) var(--abstand-3); min-width: 90px; border: var(--linie-mittel) dashed var(--farbe-art, var(--aufg-gold-rand)); border-radius: var(--radius-klein); transition: border-color 0.3s 0.6s, color 0.3s 0.6s; }
.wp--fertig .wp-luecke { border-style: solid; color: var(--farbe-art, inherit); }
.wp--finde .wp-luecke { min-width: 0; font-weight: inherit; padding-inline: var(--abstand-1); border-color: transparent; }
.wp--gefunden .wp-luecke { border: var(--linie-mittel) solid var(--farbe-art); color: var(--farbe-art); }
.wp-schild { font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--farbe-art); opacity: 0; transition: opacity 0.3s 0.7s; }
.wp--fertig .wp-schild { opacity: 1; }
.wp-art--0 { --farbe-art: var(--wort-nomen); }
.wp-art--1 { --farbe-art: var(--wort-verb); }
.wp-art--2 { --farbe-art: var(--wort-adjektiv); }
.wp-art--6 { --farbe-art: var(--fall-nominativ); }
.wp-art--7 { --farbe-art: var(--fall-akkusativ); }
.wp-art--8 { --farbe-art: var(--fall-dativ); }
.wp-art--9 { --farbe-art: var(--fall-genitiv); }
.wp-art--10 { --farbe-art: var(--verb-personalform); }
.wp-art--11 { --farbe-art: var(--verb-infinitiv); }
.wp-art--12 { --farbe-art: var(--zeit-praesens); }
.wp-art--13 { --farbe-art: var(--zeit-praeteritum); }
.wp-art--22 { --farbe-art: var(--glied-akkusativobjekt); }
.wp-art--23 { --farbe-art: var(--glied-dativobjekt); }
.wp-art--24 { --farbe-art: var(--glied-adverbiale); }
.wp-art--25 { --farbe-art: var(--glied-praepositionalobjekt); }
.wp-art--14 { --farbe-art: var(--zeit-perfekt); }
.wp-art--27 { --farbe-art: var(--satz-haupt); }
.wp-art--28 { --farbe-art: var(--satz-neben); }
.wp-nein { --farbe-art: var(--aufg-falsch); }
@media (prefers-reduced-motion: reduce) { .wp * { transition: none; } }
</style>
