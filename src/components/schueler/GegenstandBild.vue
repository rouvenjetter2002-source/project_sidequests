<script setup lang="ts">
/* Kleines Bild für eine Karte in der Sammlung. Nur einfache Formen. */
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { figurKarten, effektBilder, hintergrundBilder, soundBilder } from '../../assets/design'
import { namenStilVon } from '../../api/garderobe'
import { startKey } from '../../composables/testSchueler'
import { istEmote, type Emote } from '../../emotes/zeichnen'
import EmoteBild from './EmoteBild.vue'
import NamenSchrift from './NamenSchrift.vue'
import RahmenLicht from './RahmenLicht.vue'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import AufgabeBuehne from './AufgabeBuehne.vue'
import FortschrittsLeiste from './FortschrittsLeiste.vue'

const props = defineProps<{ id: string; lebt?: boolean }>()
const emote = computed<Emote | null>(() => (props.id.startsWith('emote-') && istEmote(props.id.slice(6)) ? (props.id.slice(6) as Emote) : null))
/* Namensstile zeigen den eigenen Namen des Kindes; lange Namen werden kleiner */
const start = inject(startKey, null)
const eigenerName = computed(() => start?.value?.schueler.spielername || 'Aa')
/* Nach dem Kauf zeigt der Rahmen die eigene Figur statt einer leeren Karte */
const eigeneFigur = computed(() => (props.lebt ? figurKarten[start?.value?.schueler.figur ?? ''] : undefined))
/* Breite eines Buchstabens je Schrift (im Verhältnis zur Schriftgrösse) */
const BREIT: Record<string, number> = { neon: 0.52, eis: 0.46, gold: 0.7, lava: 0.52, galaxie: 0.68 }
const namenGroesse = computed(() => `${Math.min(27, 84 / ((BREIT[namenStilVon(props.id)] ?? 0.58) * Math.max(3, eigenerName.value.length))).toFixed(1)}cqw`)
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
    <span v-else-if="id.startsWith('rahmen-')" class="minikarte" :class="[id.replace('rahmen-', 'rahmen-'), { 'rahmen-linie': id !== 'rahmen-glas' }]"><img v-if="eigeneFigur" :src="eigeneFigur" alt="" class="minikarte__figur" /><RahmenLicht /></span>
    <div v-else-if="id.startsWith('namen-')" class="namen"><span :style="{ fontSize: namenGroesse }"><NamenSchrift :text="eigenerName" :stil="namenStilVon(id)" /></span></div>

    <span v-else-if="id === 'effekt-keiner'" class="keiner">–</span>
    <div v-else-if="id === 'effekt-konfetti'" class="konfetti"><span /><span /><span /><span /><span /><span /></div>
    <img v-else-if="id.startsWith('effekt-')" :src="effektBilder[id.slice(7)]" alt="" class="hgbild" />

    <span v-else-if="emote" class="emotebild"><EmoteBild :art="emote" :lebt="lebt" /></span>

    <svg v-else-if="id === 'sound-aus'" viewBox="0 0 48 48" class="ton" aria-hidden="true">
      <path d="M8 19h8l10-8v26l-10-8H8z" fill="currentColor" />
      <path d="M32 18l10 12M42 18L32 30" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none" />
    </svg>
    <img v-else-if="id.startsWith('sound-')" :src="soundBilder[id.slice(6)]" alt="" class="hgbild" />
    <svg v-else-if="id === 'rang-standard'" viewBox="0 0 48 48" class="ton" aria-hidden="true">
      <path d="M24 6l15 6v12c0 9-7 15-15 18C16 39 9 33 9 24V12z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
    </svg>
  </div>
</template>

<style scoped>
.emotebild { height: 88%; aspect-ratio: 1; }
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
.minikarte__figur { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; object-fit: cover; }
.minikarte { position: relative; height: 70%; aspect-ratio: 1440 / 1980; border-radius: 6% / 4.36%; background: var(--platzhalter-flaeche); --rs: 0.3; overflow: visible; }
.namen { container-type: inline-size; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-weight: 700; line-height: 1; white-space: nowrap; color: var(--farbe-text); background: var(--namen-flaeche); }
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
