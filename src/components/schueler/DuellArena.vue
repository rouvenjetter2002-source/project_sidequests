<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
/* Das Duell als Bild: links in Blau das Kind selbst, rechts in Rot der Gegner, dazwischen «VS».
   Auf der Duell-Seite, in der Einladung und am Ende (dort mit Punkten). */
import { computed, inject, ref, watch } from 'vue'
import { api, duellFigur } from '../../api'
import { figurKarten } from '../../assets/design'
import { startKey, testSchuelerId } from '../../composables/testSchueler'
import FigurPlatzhalter from './FigurPlatzhalter.vue'

const props = defineProps<{
  /** Leer, solange noch kein Gegner gewählt ist */
  gegnerName?: string
  gegnerAusruestung?: Record<string, string | null | undefined>
  /** Kleine Zeile unter den Namen, zum Beispiel «Level 4» */
  unterIch?: string
  unterGegner?: string
  punkte?: { ich: number; gegner: number }
  sieger?: 'ich' | 'gegner' | null
  klein?: boolean
}>()

/* Der eigene Name kommt aus dem Rahmen der Seite: Nur dort steht bei einem echten Kind sein Vorname */
const startdaten = inject(startKey, null)
const meinName = computed(() => startdaten?.value?.schueler.spielername ?? 'Du')
const meineFigur = ref<string | null>(null)
watch(testSchuelerId, async (kind) => {
  const start = await api.getSchuelerStart(kind)
  if (start && kind === testSchuelerId.value) meineFigur.value = start.schueler.figur
}, { immediate: true })
const bild = (figur: string | null) => (figur ? figurKarten[figur] : undefined)
const gegnerBild = computed(() => bild(duellFigur(props.gegnerAusruestung)))
</script>

<template>
  <div class="arena" :class="{ 'arena--klein': klein, 'arena--ende': !!punkte }">
    <div class="kind" :class="{ 'kind--sieg': sieger === 'ich', 'kind--verloren': sieger === 'gegner' }">
      <span class="bild bild--ich"><img v-if="bild(meineFigur)" :src="bild(meineFigur)" alt="" /><FigurPlatzhalter v-else /></span>
      <b class="name">{{ meinName }}</b>
      <span v-if="punkte" class="punkte">{{ tausender(punkte.ich) }} <small>{{ punkte.ich === 1 ? 'Punkt' : 'Punkte' }}</small></span>
      <span v-else-if="unterIch" class="unter">{{ unterIch }}</span>
    </div>
    <span class="vs" aria-label="gegen">VS</span>
    <div class="kind" :class="{ 'kind--sieg': sieger === 'gegner', 'kind--verloren': sieger === 'ich' }">
      <!-- Ein neuer Gegner kommt von rechts herein -->
      <template v-if="gegnerName">
        <span :key="gegnerName" class="bild bild--gegner"><img v-if="gegnerBild" :src="gegnerBild" alt="" /><FigurPlatzhalter v-else /></span>
        <b class="name">{{ gegnerName }}</b>
        <span v-if="punkte" class="punkte">{{ tausender(punkte.gegner) }} <small>{{ punkte.gegner === 1 ? 'Punkt' : 'Punkte' }}</small></span>
        <span v-else-if="unterGegner" class="unter">{{ unterGegner }}</span>
      </template>
      <template v-else>
        <span class="bild bild--leer" aria-hidden="true">?</span>
        <b class="name">Dein Gegner</b>
        <span v-if="unterIch" class="unter">Wähle unten</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.arena { --bild: 250px; position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); width: 100%; box-sizing: border-box; padding: 24px 0 18px; border-radius: 14px; overflow: hidden; background: var(--duell-arena); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); color: var(--farbe-text-hell); text-align: center; }
.kind { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; padding: 0 36px; }
.bild { display: grid; place-items: center; height: var(--bild); aspect-ratio: 0.72; margin-bottom: 12px; border-radius: 12px; overflow: hidden; box-shadow: var(--duell-karte-schatten); }
.bild img { width: 100%; height: 100%; object-fit: cover; display: block; }
.bild--ich { transform: rotate(-4deg); animation: von-links 0.45s cubic-bezier(0.2, 1.2, 0.4, 1) backwards; }
.bild--gegner { transform: rotate(4deg); animation: von-rechts 0.45s cubic-bezier(0.2, 1.2, 0.4, 1) backwards; }
.bild--leer { box-sizing: border-box; border: 4px dashed var(--duell-leer-rand); background: var(--duell-leer); box-shadow: none; font-size: 96px; font-weight: 800; }
.name { max-width: 100%; font-size: 28px; line-height: 1.15; text-shadow: var(--stein-text-schatten); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.unter { font-size: 17px; font-weight: 600; text-shadow: var(--stein-text-schatten); }
.punkte { font-size: 34px; line-height: 1.1; font-weight: 800; font-variant-numeric: tabular-nums; text-shadow: var(--stein-text-schatten); }
.punkte small { font-size: 17px; font-weight: 600; }
.vs { position: absolute; left: 50%; top: calc(24px + var(--bild) / 2); transform: translate(-50%, -50%) rotate(-6deg); font-size: calc(var(--bild) * 0.34); font-weight: 800; font-style: italic; line-height: 1; color: var(--duell-vs); -webkit-text-stroke: calc(var(--bild) * 0.04) var(--duell-vs-rand); paint-order: stroke fill; animation: vs 0.5s 0.2s cubic-bezier(0.2, 1.6, 0.4, 1) backwards; }
/* Die Schrift liegt über dem Schatten der Karte */
.name, .unter, .punkte { position: relative; }
/* Ende: Wer gewonnen hat, bekommt einen goldenen Rand; das andere Bild tritt zurück */
.kind--sieg .bild { outline: 5px solid var(--duell-vs); outline-offset: 3px; }
.kind--verloren .bild { filter: grayscale(0.8) brightness(0.65); }
.arena--klein { --bild: 150px; border-radius: 12px 12px 0 0; box-shadow: none; }
.arena--klein .kind { padding: 0 22px; }
.arena--klein .name { font-size: 21px; }
@keyframes von-links { from { opacity: 0; transform: translateX(-60px) rotate(-12deg); } }
@keyframes von-rechts { from { opacity: 0; transform: translateX(60px) rotate(12deg); } }
@keyframes vs { from { opacity: 0; transform: translate(-50%, -50%) rotate(-6deg) scale(2); } }
@media (max-width: 700px) {
  .arena { --bild: 132px; padding: 18px 0 14px; }
  .arena--klein { --bild: 122px; }
  .kind { padding: 0 12px; }
  .bild { margin-bottom: 8px; }
  .bild--leer { font-size: 60px; }
  .name, .arena--klein .name { font-size: 19px; }
  .unter { font-size: 15px; }
  .punkte { font-size: 27px; }
  .punkte small { display: block; font-size: 15px; }
  .vs { font-size: 40px; }
  .vs { top: calc(18px + var(--bild) / 2); }
}
@media (prefers-reduced-motion: reduce) { .bild, .vs { animation: none; } }
</style>
