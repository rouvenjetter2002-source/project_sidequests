<script setup lang="ts">
/* Das Lernplakat: am Bildschirm Teil für Teil (Pfeil-Tasten blättern), gedruckt alles auf einer A4-Seite im selben Aussehen.
   Wird am Ende der Grundlage gezeigt und bei «Zusammenfassungen» zum Nachschlagen. */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import ZusammenfassungInhalt from './ZusammenfassungInhalt.vue'
import Lernplakat from './Lernplakat.vue'
import type { Theorie } from '../../api/lernenTheorie'
import { hatPlakatFuer } from '../../api/plakatZiele'

const props = defineProps<{ lernziel?: string; niveau?: string; /** In den Lektionen: Die Theorie des Schritts ist das Plakat */ theorie?: Theorie }>()
const anzahl = computed(() => (props.lernziel === 'tv-3-2' || ((props.lernziel === 'tv-1-1' || props.lernziel === 'tv-1-2') && props.niveau === 'schwer') ? 4 : 3))
const hatPlakat = computed(() => !!props.theorie || hatPlakatFuer(props.lernziel))
const aktiv = ref(0)
const blaettern = (d: number) => { aktiv.value = Math.max(0, Math.min(anzahl.value - 1, aktiv.value + d)) }
function taste(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { blaettern(1); e.preventDefault() }
  else if (e.key === 'ArrowLeft') { blaettern(-1); e.preventDefault() }
}
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
/* Die Druckfassung gibt es nur, solange gedruckt wird, und nur für das Blatt, bei dem «Drucken» angeklickt wurde */
const druckt = ref(false)
async function drucken() {
  druckt.value = true
  await nextTick()
  const fertig = () => { druckt.value = false; window.removeEventListener('afterprint', fertig) }
  window.addEventListener('afterprint', fertig)
  window.print()
}
</script>

<template>
  <Lernplakat v-if="hatPlakat" :lernziel="lernziel ?? ''" :theorie="theorie" @drucken="drucken" />
  <div v-else class="zbw">
    <button type="button" class="zb__pfeil zb__pfeil--links zb__keindruck" :disabled="aktiv === 0" aria-label="Vorheriger Teil" @click="blaettern(-1)">←</button>
    <ZusammenfassungInhalt class="zbw__inhalt" :lernziel="lernziel" :niveau="niveau" :aktiv="aktiv" />
    <button type="button" class="zb__pfeil zb__pfeil--rechts zb__keindruck" :disabled="aktiv === anzahl - 1" aria-label="Nächster Teil" @click="blaettern(1)">→</button>
    <nav class="zb__nav zb__keindruck" aria-label="Zusammenfassung durchblättern">
      <span class="zb__punkte" aria-hidden="true"><i v-for="k in anzahl" :key="k" :class="{ 'zb__punkt--jetzt': k - 1 === aktiv }" /></span>
      <button type="button" class="zb__drucken" @click="drucken">Drucken</button>
    </nav>
  </div>
  <!-- Druckfassung: liegt direkt im body, ist am Bildschirm unsichtbar und beim Drucken das Einzige, was man sieht -->
  <Teleport v-if="druckt" to="body">
    <div class="zb-druck" aria-hidden="true"><Lernplakat v-if="hatPlakat" :lernziel="lernziel ?? ''" :theorie="theorie" druck /><ZusammenfassungInhalt v-else :lernziel="lernziel" :niveau="niveau" :aktiv="-1" /></div>
  </Teleport>
</template>

<style scoped>
.zbw { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--abstand-3); width: 100%; }
.zbw__inhalt { min-width: 0; }
.zb__nav { grid-column: 1 / -1; }
.zb__nav { display: flex; justify-content: center; align-items: center; gap: var(--abstand-3); }
.zb__pfeil { width: 56px; height: 48px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 26px; font-weight: 700; cursor: pointer; }
.zb__pfeil:disabled { opacity: 0.35; cursor: default; }
.zb__punkte { display: inline-flex; gap: 8px; }
/* Handy: Das Blatt nutzt die ganze Breite, die Pfeile liegen darunter */
@media (max-width: 700px) {
  .zbw { grid-template-columns: 1fr 1fr; gap: var(--abstand-2); }
  .zbw__inhalt { grid-column: 1 / -1; grid-row: 1; }
  .zb__pfeil { width: 56px; }
  .zb__pfeil--links { grid-row: 2; grid-column: 1; justify-self: start; }
  .zb__pfeil--rechts { grid-row: 2; grid-column: 2; justify-self: end; }
  .zb__nav { grid-row: 3; }
}
.zb__punkte i { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-chip-rand); }
.zb__punkte i.zb__punkt--jetzt { background: var(--aufg-gold-text); }
.zb__drucken { height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-gold-text); font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; }
</style>

<style>
.zb-druck { display: none; }
@media print {
  .zb-druck { --aufg-karte: #fff; --farbe-seite: #fff; --aufg-chip-flaeche: #f3f3f3; --aufg-chip-rand: #bdbdbd; --aufg-frage-text: #111; --aufg-text-klein: #444; --aufg-gold-text: #7a4b00; --aufg-gold-rand: #c99a2e; --aufg-falsch: #b3001b; --aufg-richtig: #14702f; --aufg-buehne-schatten: none; --aufg-chip-akzent: #3bbfa5; --farbe-akzent-dunkel: #1f8a76; --farbe-kopf: #fff; --aufg-hinweis-etikett: #7a4b00; --aufg-zweit-flaeche: #fff; color: #111; }
  /* Weisser Grund (spart Tinte), Farbe nur für Linien, Zahlen und Zeichen. Alle Farben sind dunkel genug, damit das Blatt auch in Schwarzweiss lesbar bleibt. */
  .zb-druck { --aufg-gold-text: #7a4b00; --aufg-gold-rand: #c99a2e; --aufg-falsch: #b3001b; --aufg-richtig: #14702f; --aufg-chip-flaeche: #fff; --aufg-chip-rand: #9aa7b4; --aufg-text-klein: #333; --aufg-chip-akzent: #2aa58f; --farbe-akzent-dunkel: #176f60; --farbe-kopf: #fff; --st-tafel: #fff; --st-einmal: #98a3b0; --st-jedes: #c4eef4; }
  .zb-druck * { box-shadow: none !important; text-shadow: none !important; }
  @page { size: A4; margin: 0; }
  html, body { background: #fff !important; color: #111 !important; width: 210mm !important; min-width: 0 !important; max-width: 210mm !important; min-height: 297mm !important; margin: 0 !important; overflow: visible !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body > *:not(.zb-druck) { display: none !important; }
  .zb-druck { display: block; width: 210mm; max-width: 210mm; min-height: 297mm; padding: 8mm; box-sizing: border-box; background: #fff; }
  .zb-druck .zb { max-width: none; margin: 0; grid-template-columns: 1fr 1fr; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .zb-druck .zb__aus { display: grid !important; }
  .zb-druck .zb__titel, .zb-druck .zb__beispiel, .zb-druck .zb__voll { grid-column: 1 / -1; }
  .zb-druck .zb__voll { order: 3; }
}
</style>
