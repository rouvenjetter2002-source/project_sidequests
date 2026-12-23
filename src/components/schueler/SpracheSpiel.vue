<script setup lang="ts">
/* Spiel-Aufgaben der Sprachfächer: Karten in Körbe legen, eine Form eintippen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (Regeln in spracheSpiel.ts). */
import { computed, ref } from 'vue'
import type { SpielMarke, SpracheSpiel } from '../../api'
import { useZiehen } from './ziehen'

const props = defineProps<{ spiel: SpracheSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `sp-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? wert : x))) }
const karten = computed(() => (s.value.art === 'sForm' ? [] : s.value.karten))

/* ---------- Karten: ziehen oder antippen ---------- */
const gewaehlt = ref<number | null>(null)
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (k, ziel) => (ziel === null ? weg(k) : lege(k, ziel)) })
const liegt = (k: number) => s.value.art === 'sKoerbe' && props.ein[k] !== ''
function lege(k: number, ziel: string) { gewaehlt.value = null; setze(k, ziel) }
function weg(k: number) { gewaehlt.value = null; if (liegt(k)) setze(k, '') }
function tippKarte(k: number) {
  if (props.gesperrt) return
  if (liegt(k)) weg(k)
  else gewaehlt.value = gewaehlt.value === k ? null : k
}
function tippKorb(j: number) { if (!props.gesperrt && gewaehlt.value !== null) lege(gewaehlt.value, String(j)) }
const farbe = (j: number) => (s.value.art === 'sKoerbe' && s.value.farbig ? `sp-art--${j}` : '')

/* ---------- Eintippen ---------- */
const zeilen = computed(() => (s.value.art === 'sForm' ? s.value.reihe.map((t) => t.split('□')) : []))
</script>

<template>
  <div class="sp" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <template v-if="s.art === 'sKoerbe'">
      <p v-if="!gesperrt" class="sp-klein">Ziehe jede Karte in einen Korb. Oder tippe zuerst die Karte an und dann den Korb.</p>
      <div class="sp-karten">
        <button v-for="(k, i) in karten" :key="i" type="button" class="sp-karte" :class="{ 'sp-weg': liegt(i), 'sp-karte--an': gewaehlt === i }" :disabled="gesperrt || liegt(i)" :aria-pressed="gewaehlt === i" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))">{{ k }}</button>
      </div>
      <div class="sp-koerbe" :class="`sp-koerbe--${s.koerbe.length}`">
        <div v-for="(name, j) in s.koerbe" :key="j" class="sp-korb" :class="[farbe(j), { 'sp-korb--bereit': gewaehlt !== null || zug?.aktiv, 'sp-korb--ueber': zug?.aktiv && zug.ueber === String(j) }]" :data-ziel="j" @click="tippKorb(j)">
          <button type="button" class="sp-korbname" :disabled="gesperrt || gewaehlt === null" @click.stop="tippKorb(j)">{{ name }}</button>
          <template v-for="(k, i) in karten" :key="i">
            <button v-if="ein[i] === String(j)" type="button" class="sp-karte sp-karte--drin" :class="marke(i)" :disabled="gesperrt" @pointerdown="greif($event, i)" @click.stop="getippt(() => tippKarte(i))">{{ k }}</button>
          </template>
        </div>
      </div>
    </template>

    <div v-else class="sp-reihe">
      <p v-for="(z, i) in zeilen" :key="i" class="sp-form">
        <span>{{ z[0] }}</span>
        <template v-if="z.length > 1"><input class="sp-feld" :class="marke(0)" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="24" aria-label="Die fehlende Form" :value="ein[0]" :disabled="gesperrt" @input="setze(0, ($event.target as HTMLInputElement).value)" @keydown.enter.prevent.stop="emit('pruefen')" /><span>{{ z[1] }}</span></template>
      </p>
    </div>

    <div v-if="zug?.aktiv" class="sp-geist" :style="{ left: `${zug.x}px`, top: `${zug.y}px`, width: `${zug.breite}px` }" aria-hidden="true">{{ karten[zug.teil] }}</div>
  </div>
</template>

<style scoped>
.sp { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.sp p { margin: 0; }
.sp-klein { font-size: var(--text-normal); text-align: center; }
.sp-karten { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-tafel); }
.sp-karte { box-sizing: border-box; min-width: 0; min-height: 48px; padding: var(--abstand-2) var(--abstand-1); font: inherit; font-size: clamp(13px, 3.7vw, 20px); font-weight: var(--gewicht-fett); line-height: 1.3; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.sp-karte:disabled { opacity: 1; }
.sp-weg { visibility: hidden; }
.sp-karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); outline: var(--linie-mittel) solid var(--aufg-gold-1); }
.sp-koerbe { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-text); }
.sp-koerbe--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sp-korb { display: flex; flex-direction: column; gap: var(--abstand-1); min-width: 0; min-height: 210px; padding: var(--abstand-1); background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--farbe-art, var(--aufg-chip-rand)); border-radius: var(--radius); }
.sp-korb--bereit { cursor: pointer; border-style: solid; }
.sp-korb--ueber { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.sp-korbname { padding: var(--abstand-1) 0; background: none; border: 0; font: inherit; font-size: clamp(14px, 4vw, 19px); font-weight: var(--gewicht-fett); color: var(--farbe-art, var(--aufg-gold-text)); }
.sp-korbname:disabled { opacity: 1; cursor: default; }
.sp-karte--drin { width: 100%; min-height: 44px; font-size: clamp(11px, 3vw, 16px); border-color: var(--farbe-art, var(--aufg-gold-rand)); }
.sp-art--0 { --farbe-art: var(--wort-nomen); }
.sp-art--1 { --farbe-art: var(--wort-verb); }
.sp-art--2 { --farbe-art: var(--wort-adjektiv); }
.sp-reihe { display: flex; flex-direction: column; gap: var(--abstand-3); align-items: center; }
.sp-form { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); min-height: 48px; font-size: var(--spiel-schrift); }
.sp-form > span:empty { display: none; }
.sp-feld { box-sizing: border-box; width: clamp(150px, 46vw, 230px); height: 54px; padding: 0 var(--abstand-2); font: inherit; font-weight: var(--gewicht-halbfett); text-align: center; color: var(--aufg-frage-text); background: var(--aufg-karte); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.sp-feld:focus { outline: var(--linie-mittel) solid var(--aufg-gold-1); }
.sp-feld:disabled { opacity: 1; }
.sp-geist { position: fixed; z-index: 50; box-sizing: border-box; padding: var(--abstand-2); transform: translate(-50%, -50%); pointer-events: none; text-align: center; font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); background: var(--aufg-karte); border: var(--linie-mittel) solid var(--aufg-gold-1); border-radius: var(--radius-klein); }
.sp .sp-richtig { border-color: var(--aufg-richtig); outline-color: var(--aufg-richtig); }
.sp .sp-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); outline-color: var(--aufg-fast-ring); }
.sp .sp-loesung { border-color: var(--aufg-richtig); border-style: dashed; outline-color: var(--aufg-richtig); }
</style>
