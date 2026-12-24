<script setup lang="ts">
/* Kreis-Aufgaben zum Anfassen: das Rad mit dem Finger abrollen («fRad») und den Kreis in immer feinere Stücke schneiden («fSchneiden»).
   «wert» ist die erste Eingabe: Prozent einer Umdrehung oder Anzahl Stücke. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { FlaechenSpiel, SpielMarke } from '../../api'
import type { FKreis } from '../../api/flaechenFigur'
import KreisBild from './KreisBild.vue'

const props = defineProps<{ spiel: Extract<FlaechenSpiel, { art: 'fRad' | 'fSchneiden' }>; wert: string; marke: SpielMarke; gesperrt?: boolean }>()
const emit = defineEmits<{ setze: [wert: string] }>()
const s = computed(() => props.spiel)

/* ---------- Rad: Es folgt dem Finger. Kurz vor dem Ziel rastet es ein ---------- */
const prozent = computed(() => Number(props.wert || 0))
/** So breit ist eine Umdrehung, gemessen an der Breite des Bildes (KreisBild.vue) */
const WEG = (2 * Math.PI * 40) / 340
let griff: { x: number; von: number; breit: number } | null = null
const rolle = (p: number) => { const q = Math.round(Math.min(100, Math.max(0, p))), w = q >= 97 ? '100' : String(q); if (w !== props.wert) emit('setze', w) }
function greif(e: PointerEvent) {
  if (props.gesperrt || s.value.art !== 'fRad' || (e.pointerType === 'mouse' && e.button !== 0)) return
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture?.(e.pointerId)
  griff = { x: e.clientX, von: prozent.value, breit: (el.querySelector('svg') ?? el).getBoundingClientRect().width }
}
function schieb(e: PointerEvent) { if (griff && !props.gesperrt) rolle(griff.von + ((e.clientX - griff.x) / (griff.breit * WEG)) * 100) }
function taste(e: KeyboardEvent) {
  const d = e.key === 'ArrowRight' ? 10 : e.key === 'ArrowLeft' ? -10 : 0
  if (!d || props.gesperrt || s.value.art !== 'fRad') return
  e.preventDefault(); rolle(prozent.value + d)
}

/* ---------- Stücke: Nach jedem Schnitt legen sie sich neu zum Streifen ---------- */
const lauf = ref(props.wert ? 1 : 0)
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let uhr = 0
watch(() => props.wert, (w) => {
  if (s.value.art !== 'fSchneiden') return
  cancelAnimationFrame(uhr)
  if (!w || ruhig) { lauf.value = w ? 1 : 0; return }
  let t0 = 0
  lauf.value = 0
  const schritt = (t: number) => { t0 ||= t; const u = Math.min(1, (t - t0) / 1100); lauf.value = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; if (u < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))
const naechste = computed(() => ({ '': 8, 8: 16, 16: 32 } as Record<string, number>)[props.wert])
const bild = computed<FKreis>(() => (s.value.art === 'fRad' ? { art: 'rad', d: `${s.value.d} ${s.value.einheit}`, von: prozent.value / 100, bis: 1, stuecke: 'da' } : { art: 'streifen', n: Number(props.wert || 0), r: `${s.value.r} ${s.value.einheit}` }))
</script>

<template>
  <div class="fk" :class="[marke ? `fk-${marke}` : '', { 'fk--rollt': s.art === 'fRad' && !gesperrt }]" :role="s.art === 'fRad' ? 'slider' : undefined" :tabindex="s.art === 'fRad' && !gesperrt ? 0 : undefined" :aria-label="s.art === 'fRad' ? 'Rad abrollen, mit den Pfeiltasten' : undefined" :aria-valuenow="s.art === 'fRad' ? prozent : undefined" :aria-valuemin="s.art === 'fRad' ? 0 : undefined" :aria-valuemax="s.art === 'fRad' ? 100 : undefined" @pointerdown="greif" @pointermove="schieb" @pointerup="griff = null" @pointercancel="griff = null" @keydown="taste">
    <KreisBild :bild="bild" :t="s.art === 'fRad' ? 0 : lauf" />
  </div>
  <p v-if="s.art === 'fRad'" class="fk-klein" :class="{ 'fk-unsichtbar': gesperrt }">Ziehe das Rad nach rechts, bis der Punkt wieder unten ist.</p>
  <button v-else type="button" class="fk-knopf" :class="{ 'fk-unsichtbar': gesperrt }" :disabled="!naechste || gesperrt" @click="emit('setze', String(naechste))">{{ naechste ? `In ${naechste} Stücke schneiden` : 'Fertig geschnitten' }}</button>
</template>

<style scoped>
.fk { box-sizing: border-box; width: 100%; max-width: 480px; padding: var(--abstand-1); border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.fk:focus { outline: none; }
.fk:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.fk--rollt { touch-action: pan-y; cursor: grab; }
.fk-klein { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.fk-unsichtbar { visibility: hidden; }
.fk-knopf { min-height: 44px; padding: 0 var(--abstand-4); font: inherit; color: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.fk-knopf:disabled { opacity: 0.45; }
.fk-richtig { border-color: var(--aufg-richtig); }
.fk-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.fk-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
