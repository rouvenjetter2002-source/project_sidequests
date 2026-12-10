<script setup lang="ts">
/* Farbwähler: Farbfläche (Sättigung und Helligkeit), Farbband und Eingabe als HEX oder RGB.
   Der Wert ist immer ein Text wie «#F54927». */
import { computed, ref, useId, watch } from 'vue'
import KopierKnopf from './KopierKnopf.vue'

const wert = defineModel<string>({ default: '#2FB8A8' })
const props = defineProps<{ label?: string }>()

const id = useId()

/* ---------- Umrechnung ---------- */
type Rgb = [number, number, number]
const klemme = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
const hexZuRgb = (hex: string): Rgb | null => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()) ?? /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(hex.trim())
  if (!m) return null
  const v = m.length === 2 ? m[1] : m[1] + m[1] + m[2] + m[2] + m[3] + m[3]
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]
}
const rgbZuHex = ([r, g, b]: Rgb) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase()
function rgbZuHsv([r, g, b]: Rgb): [number, number, number] {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  let h = 0
  if (d) h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, max ? d / max : 0, max]
}
function hsvZuRgb(h: number, s: number, v: number): Rgb {
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)) }
  return [f(5) * 255, f(3) * 255, f(1) * 255]
}

/* ---------- Zustand (Farbton bleibt erhalten, auch bei Grau oder Schwarz) ---------- */
const start = rgbZuHsv(hexZuRgb(wert.value) ?? [47, 184, 168])
const h = ref(start[0])
const s = ref(start[1])
const v = ref(start[2])
const rgb = computed(() => hsvZuRgb(h.value, s.value, v.value))
const hex = computed(() => rgbZuHex(rgb.value))

watch(wert, (neu) => {
  const r = hexZuRgb(neu)
  if (!r || rgbZuHex(r) === hex.value) return
  ;[h.value, s.value, v.value] = rgbZuHsv(r)
  if (!hexFokus.value) hexText.value = rgbZuHex(r).slice(1)
})
function melden() {
  wert.value = hex.value
}

/* ---------- Farbfläche und Farbband ziehen ---------- */
const flaeche = ref<HTMLElement | null>(null)
const band = ref<HTMLElement | null>(null)
function flaecheZiehen(e: PointerEvent) {
  const r = flaeche.value!.getBoundingClientRect()
  s.value = klemme((e.clientX - r.left) / r.width, 0, 1)
  v.value = 1 - klemme((e.clientY - r.top) / r.height, 0, 1)
  melden()
}
function bandZiehen(e: PointerEvent) {
  const r = band.value!.getBoundingClientRect()
  h.value = klemme((e.clientX - r.left) / r.width, 0, 0.9999) * 360
  melden()
}
function ziehStart(e: PointerEvent, tun: (e: PointerEvent) => void) {
  const ziel = e.currentTarget as HTMLElement
  ziel.setPointerCapture(e.pointerId)
  tun(e)
  const bewegen = (ev: PointerEvent) => tun(ev)
  const ende = () => { ziel.removeEventListener('pointermove', bewegen); ziel.removeEventListener('pointerup', ende); ziel.removeEventListener('pointercancel', ende) }
  ziel.addEventListener('pointermove', bewegen)
  ziel.addEventListener('pointerup', ende)
  ziel.addEventListener('pointercancel', ende)
}
function flaecheTaste(e: KeyboardEvent) {
  const schritt = e.shiftKey ? 0.1 : 0.02
  const d: Record<string, [number, number]> = { ArrowLeft: [-schritt, 0], ArrowRight: [schritt, 0], ArrowUp: [0, schritt], ArrowDown: [0, -schritt] }
  const z = d[e.key]
  if (!z) return
  e.preventDefault()
  s.value = klemme(s.value + z[0], 0, 1)
  v.value = klemme(v.value + z[1], 0, 1)
  melden()
}
function bandTaste(e: KeyboardEvent) {
  const schritt = e.shiftKey ? 20 : 4
  const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? schritt : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -schritt : 0
  if (!d) return
  e.preventDefault()
  h.value = klemme(h.value + d, 0, 359.9)
  melden()
}

/* ---------- Eingabe ---------- */
const format = ref<'hex' | 'rgb'>('hex')
const hexText = ref(hex.value.slice(1))
const hexFokus = ref(false)
watch(hex, (n) => { if (!hexFokus.value) hexText.value = n.slice(1) })
function hexEingabe() {
  const r = hexZuRgb(hexText.value)
  if (!r) return
  ;[h.value, s.value, v.value] = rgbZuHsv(r)
  melden()
}
function hexFertig() {
  hexFokus.value = false
  hexText.value = hex.value.slice(1)
}
function rgbEingabe(i: number, e: Event) {
  const n = parseInt((e.target as HTMLInputElement).value, 10)
  if (Number.isNaN(n)) return
  const neu = [...rgb.value] as Rgb
  neu[i] = klemme(n, 0, 255)
  ;[h.value, s.value, v.value] = rgbZuHsv(neu)
  melden()
}
const flaecheFarbe = computed(() => `hsl(${h.value} 100% 50%)`)
</script>

<template>
  <div class="fw" role="group" :aria-label="props.label ?? 'Farbe wählen'">
    <div
      ref="flaeche"
      class="fw__flaeche"
      :style="{ '--fw-farbe': flaecheFarbe }"
      tabindex="0"
      role="application"
      aria-label="Helligkeit und Sättigung, mit den Pfeiltasten ändern"
      @pointerdown.prevent="ziehStart($event, flaecheZiehen)"
      @keydown="flaecheTaste"
    >
      <span class="fw__punkt" :style="{ left: `${s * 100}%`, top: `${(1 - v) * 100}%`, background: hex }" />
    </div>

    <div ref="band" class="fw__band" tabindex="0" role="slider" aria-label="Farbton" :aria-valuemin="0" :aria-valuemax="360" :aria-valuenow="Math.round(h)" @pointerdown.prevent="ziehStart($event, bandZiehen)" @keydown="bandTaste">
      <span class="fw__punkt fw__punkt--band" :style="{ left: `${(h / 360) * 100}%`, background: flaecheFarbe }" />
    </div>

    <div class="fw__zeile">
      <span class="fw__vorschau" :style="{ background: hex }" aria-hidden="true" />
      <div v-if="format === 'hex'" class="fw__hex">
        <span class="fw__raute" aria-hidden="true">#</span>
        <input
          :id="`${id}-hex`"
          v-model="hexText"
          class="fw__eingabe"
          type="text"
          maxlength="6"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="characters"
          aria-label="Farbe als HEX-Code"
          @focus="hexFokus = true"
          @input="hexEingabe"
          @blur="hexFertig"
        />
      </div>
      <div v-else class="fw__rgb">
        <input v-for="(name, i) in ['R', 'G', 'B']" :key="name" class="fw__eingabe fw__eingabe--zahl" type="number" min="0" max="255" inputmode="numeric" :aria-label="`${name}-Wert (0 bis 255)`" :value="Math.round(rgb[i])" @change="rgbEingabe(i, $event)" />
      </div>
      <KopierKnopf :text="hex" label="Farbcode kopieren" class="fw__kopieren" />
      <select v-model="format" class="fw__format" aria-label="Schreibweise der Farbe">
        <option value="hex">Hex</option>
        <option value="rgb">RGB</option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.fw { display: flex; flex-direction: column; gap: var(--abstand-4); width: 100%; max-width: 360px; padding: var(--abstand-4); border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius-gross); background: var(--farbe-flaeche); box-shadow: var(--schatten-karte, 0 14px 34px rgba(0, 0, 0, 0.4)); }
.fw__flaeche {
  position: relative; height: var(--farbwahl-flaeche-hoehe); border-radius: var(--radius); cursor: crosshair; touch-action: none; outline: none;
  background: linear-gradient(to top, var(--farbwahl-schwarz), transparent), linear-gradient(to right, var(--farbwahl-weiss), var(--fw-farbe));
}
.fw__band { position: relative; height: var(--farbwahl-band-hoehe); margin: 0 calc(var(--farbwahl-regler) / 2); border-radius: var(--radius-rund); background: var(--farbwahl-band); cursor: pointer; touch-action: none; outline: none; }
.fw__punkt {
  position: absolute; width: var(--farbwahl-regler); height: var(--farbwahl-regler); margin: calc(var(--farbwahl-regler) / -2) 0 0 calc(var(--farbwahl-regler) / -2);
  border: 3px solid var(--farbwahl-weiss); border-radius: var(--radius-rund); box-shadow: var(--farbwahl-regler-schatten); pointer-events: none; transition: transform 120ms ease;
}
.fw__punkt--band { top: 50%; }
.fw__flaeche:focus-visible .fw__punkt, .fw__band:focus-visible .fw__punkt { transform: scale(1.18); box-shadow: var(--farbwahl-regler-schatten), 0 0 0 3px var(--farbe-fokus); }
.fw__flaeche:active .fw__punkt, .fw__band:active .fw__punkt { transform: scale(1.12); }
.fw__zeile { display: flex; align-items: center; gap: var(--abstand-3); padding: var(--abstand-2) var(--abstand-3); border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius); background: var(--farbe-seite); }
.fw__vorschau { flex: none; width: 28px; height: 28px; border-radius: var(--radius-rund); box-shadow: inset 0 0 0 var(--linie-duenn) rgba(255, 255, 255, 0.28); }
.fw__hex, .fw__rgb { flex: 1; min-width: 0; display: flex; align-items: center; gap: var(--abstand-1); }
.fw__raute { color: var(--farbe-text-leise); font-size: var(--text-normal); }
.fw__eingabe { width: 100%; min-width: 0; padding: 0; border: 0; background: none; color: var(--farbe-text); font: inherit; font-size: 18px; font-weight: var(--gewicht-halbfett); letter-spacing: 0.04em; text-transform: uppercase; outline: none; }
.fw__eingabe--zahl { text-align: center; text-transform: none; letter-spacing: 0; font-size: var(--text-normal); -moz-appearance: textfield; appearance: textfield; }
.fw__eingabe--zahl::-webkit-inner-spin-button { appearance: none; }
.fw__zeile:focus-within { border-color: var(--farbe-fokus); }
.fw__kopieren { flex: none; }
.fw__format { flex: none; height: var(--hoehe-bedienelement-klein); padding: 0 var(--abstand-3); border: 0; border-radius: var(--radius-klein); background: var(--farbe-flaeche-hover); color: var(--farbe-text); font: inherit; font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); cursor: pointer; }
.fw__format:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
</style>
