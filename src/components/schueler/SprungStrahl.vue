<script setup lang="ts">
/* Strahl mit Figurnummern, darunter die Anzahl Plättchen. Ein Punkt springt von Figur zu Figur, ein grosser Bogen fasst viele Sprünge zusammen.
   Gemeinsames Bild für Theorie, Plakat und Stationen. Mit «ziehbar» zieht das Kind den Punkt selbst (oder tippt auf eine Nummer, oder nimmt die Pfeiltasten). */
import { computed, onBeforeUnmount, ref } from 'vue'
import type { StrahlBild } from '../../api/lernenSek2Basis'

const props = defineProps<{ bild: StrahlBild; ziehbar?: boolean; /** Plakat: ohne Bewegung */ still?: boolean }>()
const emit = defineEmits<{ zu: [n: number] }>()
const orte = computed(() => props.bild.orte)
/** Mitte jedes Ortes in Prozent. Zwischen weit entfernten Figuren ist mehr Platz */
const breiten = computed(() => orte.value.slice(1).map((n, i) => (n - orte.value[i] > 1 ? 1.7 : 1)))
const ganz = computed(() => breiten.value.reduce((a, b) => a + b, 0) + 1)
const x = computed(() => orte.value.map((_, i) => ((0.5 + breiten.value.slice(0, i).reduce((a, b) => a + b, 0)) / ganz.value) * 100))
const xVon = (n: number) => x.value[orte.value.indexOf(n)] ?? 0
const strecken = computed(() => breiten.value.map((b, i) => ({ von: orte.value[i], left: x.value[i], width: x.value[i + 1] - x.value[i], weit: b > 1 })))

const feld = ref<HTMLElement | null>(null)
function naechster(e: PointerEvent): number {
  const r = feld.value!.getBoundingClientRect(), p = ((e.clientX - r.left) / r.width) * 100
  return orte.value.reduce((a, n) => (Math.abs(xVon(n) - p) < Math.abs(xVon(a) - p) ? n : a))
}
const zieht = ref(false)
function geh(n: number) { if (n !== props.bild.punkt) emit('zu', n) }
function start(e: PointerEvent) {
  if (!props.ziehbar || (e.pointerType === 'mouse' && e.button !== 0)) return
  zieht.value = true
  geh(naechster(e))
  window.addEventListener('pointermove', weiter); window.addEventListener('pointerup', ende); window.addEventListener('pointercancel', ende)
}
const weiter = (e: PointerEvent) => { if (props.ziehbar && feld.value) geh(naechster(e)) }
function ende() { zieht.value = false; window.removeEventListener('pointermove', weiter); window.removeEventListener('pointerup', ende); window.removeEventListener('pointercancel', ende) }
onBeforeUnmount(ende)
function taste(richtung: number) {
  const n = orte.value[orte.value.indexOf(props.bild.punkt ?? orte.value[0]) + richtung]
  if (n !== undefined && props.ziehbar) geh(n)
}
</script>

<template>
  <div class="ss" :class="{ 'ss--still': still }" role="group" :style="{ '--breit': `${100 / ganz}%` }">
    <span class="ss__kopf ss__kopf--figur">Figur</span>
    <span class="ss__kopf ss__kopf--zahl">Plättchen</span>
    <div ref="feld" class="ss__feld">
      <div class="ss__bogenfeld">
        <span v-for="s in strecken" v-show="!s.weit" :key="s.von" class="ss__bogen" :class="{ 'ss__bogen--da': bild.boegen?.includes(s.von) }" :style="{ left: `${s.left}%`, width: `${s.width}%` }"><b>{{ bild.plus }}</b><i /></span>
        <span v-if="bild.gross" :key="`${bild.gross.von}-${bild.gross.bis}`" class="ss__gross" :style="{ left: `${xVon(bild.gross.von)}%`, width: `${xVon(bild.gross.bis) - xVon(bild.gross.von)}%` }"><i /><b :key="bild.gross.text">{{ bild.gross.text }}</b></span>
      </div>
      <div class="ss__linie" :class="{ 'ss__linie--ziehbar': ziehbar }" @pointerdown="start">
        <i v-for="s in strecken" :key="s.von" class="ss__strecke" :class="{ 'ss__strecke--weit': s.weit }" :style="{ left: `${s.left}%`, width: `${s.width}%` }" />
        <i v-for="(n, i) in orte" :key="n" class="ss__strich" :style="{ left: `${x[i]}%` }" />
        <span v-if="bild.punkt !== undefined" class="ss__lauf" :style="{ left: `${xVon(bild.punkt)}%` }">
          <button v-if="ziehbar" type="button" class="ss__punkt ss__punkt--griff" :class="{ 'ss__punkt--zieht': zieht }" role="slider" :aria-valuenow="bild.punkt" :aria-valuemin="orte[0]" :aria-valuemax="orte[orte.length - 1]" :aria-valuetext="`Figur ${bild.punkt}`" aria-label="Punkt" @keydown.right.prevent="taste(1)" @keydown.left.prevent="taste(-1)" />
          <i v-else :key="bild.punkt" class="ss__punkt" />
        </span>
      </div>
      <div class="ss__nummern" :class="{ 'ss__linie--ziehbar': ziehbar }" @pointerdown="start"><b v-for="(n, i) in orte" :key="n" class="ss__nr" :style="{ left: `${x[i]}%` }">{{ n }}</b></div>
      <div class="ss__zahlen"><span v-for="(n, i) in orte" :key="n" class="ss__zahl" :class="{ 'ss__zahl--leer': bild.werte[n] === undefined, 'ss__zahl--hell': bild.hell?.includes(n) || bild.werte[n] === '?' }" :style="{ left: `${x[i]}%` }"><b v-if="bild.werte[n] !== undefined" :key="bild.werte[n]">{{ bild.werte[n] }}</b></span></div>
    </div>
  </div>
</template>

<style scoped>
.ss { position: relative; display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 0 6px; width: 100%; max-width: 720px; margin: 0 auto; user-select: none; -webkit-user-select: none; }
.ss__feld { grid-column: 2; grid-row: 1; position: relative; }
.ss__kopf { grid-column: 1; grid-row: 1; align-self: end; font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); white-space: nowrap; }
.ss__kopf--figur { margin-bottom: 66px; }
.ss__kopf--zahl { margin-bottom: 15px; }
.ss__bogenfeld { position: relative; height: 112px; }
.ss__bogen { position: absolute; bottom: 0; height: 46px; opacity: 0; transition: opacity 0.4s; }
.ss__bogen--da { opacity: 1; }
.ss__bogen i { position: absolute; left: 4px; right: 4px; bottom: 0; height: 18px; border: 3px solid var(--aufg-gold-text); border-bottom: 0; border-radius: 40px 40px 0 0; box-sizing: border-box; }
.ss__bogen b { position: absolute; left: -8px; right: -8px; top: 0; text-align: center; font-size: 18px; color: var(--aufg-gold-text); }
.ss__gross { position: absolute; top: 0; bottom: 0; }
.ss__gross i { position: absolute; left: -1px; right: -1px; top: 30px; bottom: 0; border: 3px solid var(--aufg-antwort-a-1); border-bottom: 0; border-radius: 48px 48px 0 0; box-sizing: border-box; animation: ss-weit 0.8s ease-out; }
.ss__gross b { position: absolute; left: 0; right: 0; top: 0; text-align: center; white-space: nowrap; font-size: 20px; color: var(--aufg-frage-text); animation: ss-rein 0.5s ease-out; }
.ss__linie { position: relative; height: 34px; }
.ss__linie--ziehbar { cursor: pointer; touch-action: none; }
.ss__strecke { position: absolute; top: 16px; height: 0; border-top: 3px solid var(--aufg-text-klein); }
.ss__strecke--weit { border-top-style: dashed; }
.ss__strich { position: absolute; top: 10px; width: 3px; height: 15px; margin-left: -1.5px; border-radius: 2px; background: var(--aufg-text-klein); }
.ss__lauf { position: absolute; top: 17px; width: 0; height: 0; transition: left 0.45s ease-in-out; }
.ss__punkt { position: absolute; left: -11px; top: -11px; box-sizing: border-box; width: 22px; height: 22px; padding: 0; border: 3px solid var(--aufg-karte); border-radius: 50%; background: var(--aufg-gold-1); animation: ss-hupf 0.45s ease-in-out; }
.ss__punkt--griff { left: -17px; top: -17px; width: 34px; height: 34px; cursor: grab; touch-action: none; animation: none; }
.ss__punkt--zieht { cursor: grabbing; }
.ss__punkt:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 2px; }
.ss__nummern { position: relative; height: 34px; }
.ss__nr { position: absolute; top: 2px; transform: translateX(-50%); font-size: 20px; font-weight: 800; color: var(--aufg-text-klein); }
.ss__zahlen { position: relative; height: 50px; }
.ss__zahl { position: absolute; top: 0; transform: translateX(-50%); display: grid; place-items: center; box-sizing: border-box; width: min(calc(var(--breit) - 6px), 72px); height: 50px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); font-size: 22px; font-weight: 800; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.ss__zahl > b { animation: ss-rein 0.45s ease-out; }
.ss__zahl--leer { border-style: dashed; background: var(--aufg-faerbe-leer); }
.ss__zahl--hell { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ss--still * { animation: none !important; transition: none !important; }
@keyframes ss-rein { from { opacity: 0; transform: translateY(-10px); } }
@keyframes ss-weit { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes ss-hupf { from { transform: none; } 50% { transform: translateY(-30px); } to { transform: none; } }
@media (max-width: 760px) {
  .ss { display: block; padding-top: 0; }
  .ss__kopf { position: absolute; left: 0; z-index: 1; font-size: 14px; }
  .ss__kopf--figur { bottom: 94px; margin: 0; }
  .ss__kopf--zahl { bottom: 48px; margin: 0; }
  .ss__bogenfeld { height: 100px; }
  .ss__linie { height: 48px; }
  .ss__nummern { height: 46px; }
  .ss__zahlen { height: 46px; }
  .ss__zahl { width: calc(var(--breit) - 4px); height: 46px; font-size: 18px; border-radius: 8px; }
  .ss__nr { font-size: 17px; }
  .ss__bogen b { font-size: 15px; }
  .ss__gross b { font-size: 17px; }
}
@media (prefers-reduced-motion: reduce) { .ss *, .ss__lauf { animation: none; transition: none; } }
</style>
