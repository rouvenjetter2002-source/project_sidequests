<script setup lang="ts">
/* Kleines Bild für eine Karte in der Sammlung. Nur einfache Formen. */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { figurKarten, hintergrundBilder } from '../../assets/design'
import RahmenLicht from './RahmenLicht.vue'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import AufgabeBuehne from './AufgabeBuehne.vue'
import FortschrittsLeiste from './FortschrittsLeiste.vue'

defineProps<{ id: string }>()
/* Die Leiste wird in der Breite der Aufgabenseite gebaut und verkleinert, damit sie genau so aussieht wie dort (Text links, Felder daneben) */
const LEISTE_BREITE = 640
const leistenHuelle = ref<HTMLElement | null>(null)
const leistenMass = ref(0.4)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  if (!leistenHuelle.value) return
  beobachter = new ResizeObserver(() => { if (leistenHuelle.value) leistenMass.value = (leistenHuelle.value.clientWidth * 0.94) / LEISTE_BREITE })
  beobachter.observe(leistenHuelle.value)
})
onBeforeUnmount(() => beobachter?.disconnect())
const WEG_VERLAUF: ('richtig' | 'falsch' | null)[] = ['richtig', 'richtig', 'falsch', 'richtig', null, null, null, null, null, null]
</script>

<template>
  <div class="bild" :class="{ 'bild--platzhalter': id === 'figur-platzhalter' }">
    <FigurPlatzhalter v-if="id === 'figur-platzhalter'" />
    <img v-else-if="id.startsWith('figur-')" :src="figurKarten[id.slice(6)]" alt="" class="figurbild" />

    <!-- Die Leiste: die echte Anzeige aus der Aufgabe als Bild (mitten in einer Runde) -->
    <div v-else-if="id === 'fortschritt-leiste'" ref="leistenHuelle" class="leistenvorschau" aria-hidden="true">
      <div class="leistenvorschau__innen" :style="{ width: `${LEISTE_BREITE}px`, transform: `translateY(-50%) scale(${leistenMass})` }">
        <FortschrittsLeiste :verlauf="WEG_VERLAUF" :stufe="1" :position="4" />
      </div>
    </div>

    <!-- Der Weg: die echte Anzeige aus der Aufgabe als Bild (mitten in einer Runde, ohne Figur, ohne Bewegung) -->
    <div v-else-if="id === 'fortschritt-weg'" class="wegvorschau" aria-hidden="true">
      <AufgabeBuehne :verlauf="WEG_VERLAUF" :stufe="1" :figur="null" :hintergrund="null" :position="4" />
    </div>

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
    <div v-else-if="id === 'sound-arcade'" class="paket paket--arcade">
      <svg viewBox="0 0 48 48" class="ton" aria-hidden="true">
        <path d="M22 14h4v18h-4z" fill="currentColor" /><circle cx="24" cy="11" r="7" class="paket__glanz" />
        <path d="M8 32h32a3 3 0 0 1 3 3v6H5v-6a3 3 0 0 1 3-3z" fill="currentColor" /><circle cx="35" cy="36.5" r="2.4" class="paket__glanz" />
      </svg>
    </div>
    <div v-else-if="id === 'sound-kristall'" class="paket paket--kristall">
      <svg viewBox="0 0 48 48" class="ton" aria-hidden="true">
        <path d="M14 8h20l9 12-19 21L5 20z" fill="currentColor" /><path d="M17 20h14l-7 17z" class="paket__glanz" />
        <path d="M5 20h38M14 8l3 12 7-12 7 12 3-12" class="paket__kante" />
      </svg>
    </div>
    <div v-else-if="id === 'sound-arena'" class="paket paket--arena">
      <svg viewBox="0 0 48 48" class="ton" aria-hidden="true">
        <g fill="currentColor"><path d="M24 1l3.4 5v21h5.6v4.2h-5.6V38a3.4 3.4 0 1 1-6.8 0v-6.8H15V27h5.6V6z" transform="rotate(45 24 24)" /><path d="M24 1l3.4 5v21h5.6v4.2h-5.6V38a3.4 3.4 0 1 1-6.8 0v-6.8H15V27h5.6V6z" transform="rotate(-45 24 24)" /></g>
        <path d="M24 15.5l7.5 3v6c0 4.5-3 7.5-7.500 9.5-4.5-2-7.5-5-7.5-9.5v-6z" class="paket__glanz paket__schild" />
      </svg>
    </div>
    <svg v-else-if="id === 'rang-standard'" viewBox="0 0 48 48" class="ton" aria-hidden="true">
      <path d="M24 6l15 6v12c0 9-7 15-15 18C16 39 9 33 9 24V12z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
    </svg>
  </div>
</template>

<style scoped>
.bild { position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; background: var(--sammlung-bild-flaeche); color: var(--aufg-text-klein); }
.bild > svg:first-child:not(.ton) { width: 100%; height: 100%; }
.bild--platzhalter { background: var(--platzhalter-flaeche); }
.figurbild { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.katze { width: 100%; height: 100%; object-fit: cover; display: block; }
.leistenvorschau { position: absolute; inset: 0; pointer-events: none; }
.leistenvorschau__innen { position: absolute; left: 3%; top: 50%; transform-origin: 0 0; }
.leistenvorschau :deep(.leiste) { flex-wrap: nowrap; gap: 16px; }
.leistenvorschau :deep(.felder) { flex: 1; flex-basis: auto; gap: 6px; }
.wegvorschau { position: absolute; inset: 0; pointer-events: none; }
.wegvorschau :deep(.buehne) { height: 100%; min-height: 0; border-radius: 0; box-shadow: none; }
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
.paket { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--sound-form); }
.paket .ton { width: auto; height: 62%; }
.paket__glanz { fill: var(--sound-glanz); }
.paket__schild { stroke: var(--sound-flaeche); stroke-width: 2; }
.paket__kante { fill: none; stroke: var(--sound-flaeche); stroke-width: 1.4; stroke-linejoin: round; }
.paket--arcade { --sound-flaeche: var(--sound-arcade-flaeche); --sound-glanz: var(--sound-arcade-glanz); }
.paket--kristall { --sound-flaeche: var(--sound-kristall-flaeche); --sound-glanz: var(--sound-kristall-glanz); }
.paket--arena { --sound-flaeche: var(--sound-arena-flaeche); --sound-glanz: var(--sound-arena-glanz); }
.paket { background: var(--sound-flaeche); }
</style>
