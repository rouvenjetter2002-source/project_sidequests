<script setup lang="ts">
/* Bilder zu «Besondere Folgen» (2. Sek): Türme aus Kästchen, Zahlenkarten in einer Zeile, Treppe mit Figur, Treppen aus Kästchen, Karten mit Bögen, Wettlauf, Würfel aus Kleinwürfeln.
   Gemeinsam für Theorie, Plakat und Stationen. */
import type { FolgeBilder } from '../../api/lernenSek2L2'
import BogenFigur, { type BogenStand } from './BogenFigur.vue'
import KaestchenTurm from './KaestchenTurm.vue'
import KleinWuerfel from './KleinWuerfel.vue'
import TreppenFigur from './TreppenFigur.vue'

const props = defineProps<{
  bild: FolgeBilder
  /** Plakat: ohne Bewegung */
  still?: boolean
  /** Türme oder Treppenstufen lassen sich anfassen */
  aktiv?: boolean
  /** Diese Türme liegen schon auf dem leeren Platz */
  gelegt?: number[]
  /** Über diesem Ziel ist der Finger gerade */
  ueber?: string | null
  /** Treppe: Hier steht die Figur, diese Stufen hat sie betreten */
  steht?: number
  betreten?: number[]
  /** Treppe aus Kästchen: Stand der Station */
  stufen?: { gelegt?: number; viertel?: number; daran?: boolean; fort?: boolean; max?: number }
  /** Karten mit Bögen: Stand der Station */
  bogen?: BogenStand
  /** Würfel: So viele Schichten liegen schon aufeinander */
  schichten?: number
}>()
const emit = defineEmits<{ greif: [e: PointerEvent, i: number]; tippe: [i: number]; zurueck: []; reihe: [k: number]; reihen: [n: number]; eingabe: [k: number, e: Event]; enter: []; waehle: [i: number]; schichtWeg: [] }>()
/** Aus diesen zwei Türmen besteht der neue */
const quelle = (i: number) => props.bild.art === 'tuerme' && props.bild.stapel !== undefined ? i - props.bild.stapel + 2 : -1
const farbeVon = (i: number): 'a' | 'b' => ((props.gelegt?.[1] === i || quelle(i) === 1) ? 'b' : 'a')
const istStapel = (i: number) => props.bild.art === 'tuerme' && props.bild.stapel === i
</script>

<template>
  <div v-if="bild.art === 'tuerme'" class="fo fo--tuerme" :class="{ 'fo--still': still }" :style="{ '--max': bild.max, '--platz': bild.platz }" role="group">
    <template v-for="i in bild.platz" :key="i">
      <!-- Der neue Turm aus zwei Teilen -->
      <div v-if="istStapel(i - 1)" class="fo__platz">
        <span class="fo__turm fo__stapel"><KaestchenTurm :n="bild.hoehen[i - 2]" farbe="b" /><KaestchenTurm :n="bild.hoehen[i - 3]" farbe="a" /></span>
        <b class="fo__zahl">{{ bild.hoehen[i - 1] ?? '?' }}</b>
      </div>
      <div v-else-if="i <= bild.hoehen.length" class="fo__platz">
        <button v-if="aktiv" type="button" class="fo__turm fo__griff" :class="{ 'fo__griff--an': gelegt?.includes(i - 1) }" :aria-label="`Turm mit ${bild.hoehen[i - 1]} Kästchen ${gelegt?.includes(i - 1) ? 'zurücklegen' : 'auf den leeren Platz legen'}`" @pointerdown="emit('greif', $event, i - 1)" @click="emit('tippe', i - 1)"><KaestchenTurm :n="bild.hoehen[i - 1]" :farbe="farbeVon(i - 1)" /></button>
        <span v-else class="fo__turm"><KaestchenTurm :key="bild.hoehen[i - 1]" :n="bild.hoehen[i - 1]" :farbe="farbeVon(i - 1)" /></span>
        <b class="fo__zahl">{{ bild.hoehen[i - 1] }}</b>
      </div>
      <div v-else class="fo__platz">
        <button v-if="aktiv && i === bild.hoehen.length + 1" type="button" class="fo__turm fo__leer" :class="{ 'fo__leer--ueber': ueber === 'neu' }" data-ziel="neu" aria-label="Leerer Platz. Antippen legt die Türme zurück." @click="emit('zurueck')">
          <KaestchenTurm v-if="gelegt?.[1] !== undefined" :n="bild.hoehen[gelegt[1]]" farbe="b" /><KaestchenTurm v-if="gelegt?.[0] !== undefined" :n="bild.hoehen[gelegt[0]]" farbe="a" />
        </button>
        <span v-else class="fo__turm" />
        <b class="fo__zahl">{{ aktiv && i === bild.hoehen.length + 1 ? '?' : '' }}</b>
      </div>
    </template>
  </div>

  <div v-else-if="bild.art === 'karten'" class="fo fo--karten" :style="{ '--karten': bild.zahlen.length }" role="group">
    <span v-for="(z, i) in bild.zahlen" :key="i" class="fo__spalte">
      <small v-if="bild.namen">{{ bild.namen[i] }}</small>
      <slot name="karte" :i="i"><span class="fo__karte" :class="{ 'fo__karte--leer': z === '?', 'fo__karte--hell': bild.hell === i }"><b :key="z">{{ z }}</b></span></slot>
    </span>
  </div>

  <TreppenFigur v-else-if="bild.art === 'stufen'" :bild="bild" :still="still" :aktiv="aktiv" v-bind="stufen" :ueber="ueber === 'platz'" @greif="emit('greif', $event, 0)" @tippe="emit('tippe', 0)" @reihe="emit('reihe', $event)" @reihen="emit('reihen', $event)" />

  <BogenFigur v-else-if="bild.art === 'bogen' || bild.art === 'wettlauf'" :bild="bild" :still="still" :stand="bogen" @eingabe="(k, e) => emit('eingabe', k, e)" @enter="emit('enter')" @waehle="emit('waehle', $event)" />

  <KleinWuerfel v-else-if="bild.art === 'wuerfel'" :bild="bild" :still="still" :gelegt="schichten" :ueber="ueber === 'turm'" @greif="emit('greif', $event, 0)" @dazu="emit('tippe', 0)" @weg="emit('schichtWeg')" />

  <div v-else class="fo fo--treppe" :style="{ '--stufen': bild.stufen }" role="group">
    <button v-for="s in bild.stufen + 1" :key="s" type="button" class="fo__stufe" :class="{ 'fo__stufe--da': betreten?.includes(s - 1), 'fo__stufe--ueber': ueber === String(s - 1) }" :style="{ '--s': s - 1 }" :data-ziel="s - 1" :disabled="!aktiv" :aria-label="s === 1 ? 'Boden' : `Stufe ${s - 1}`" @click="emit('tippe', s - 1)">
      <span v-if="steht === s - 1" class="fo__figur" @pointerdown="emit('greif', $event, s - 1)"><i /><i /></span>
      <span class="fo__block"><b>{{ s === 1 ? '' : s - 1 }}</b></span>
    </button>
  </div>
</template>

<style scoped>
.fo { width: 100%; margin: 0 auto; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
/* Türme: Alle Kästchen sind gleich gross, der höchste Turm hat gerade Platz */
.fo--tuerme { --hoch: 190px; --k: min(var(--k-max, 26px), calc(var(--hoch) / var(--max))); display: grid; grid-template-columns: repeat(var(--platz), minmax(0, 84px)); justify-content: center; align-items: end; gap: 10px; max-width: 620px; }
.fo__platz { display: grid; justify-items: center; gap: 6px; }
.fo__turm { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; width: 100%; height: calc(var(--k) * var(--max) + 8px); padding: 4px 0; border: 2px solid transparent; border-radius: 10px; background: none; }
.fo__griff { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.fo__griff:hover { border-color: var(--aufg-gold-rand); }
.fo__griff--an { opacity: 0.4; }
.fo__leer { border: 2px dashed var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); cursor: pointer; }
.fo__leer--ueber { border-color: var(--aufg-gold-1); }
.fo__stapel > :first-child { animation: fo-faellt 0.6s 0.35s ease-in backwards; }
.fo__stapel > :last-child { animation: fo-faellt 0.45s ease-in backwards; }
.fo--still .fo__stapel > * { animation: none; }
.fo__zahl { min-height: 30px; font-size: 24px; line-height: 30px; font-weight: 800; color: var(--aufg-gold-text); }
/* Karten */
.fo--karten { display: grid; grid-template-columns: repeat(var(--karten), minmax(0, 88px)); justify-content: center; align-items: end; gap: 10px; }
.fo__spalte { display: grid; gap: 6px; text-align: center; }
.fo__spalte small { font-size: 16px; font-weight: 700; color: var(--aufg-gold-text); }
.fo__karte { display: grid; place-items: center; box-sizing: border-box; width: 100%; height: 64px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); font-size: 26px; font-weight: 800; }
.fo__karte > b { animation: fo-rein 0.35s ease-out; }
.fo__karte--leer { border-style: dashed; background: var(--aufg-faerbe-leer); }
.fo__karte--hell { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
/* Treppe */
.fo--treppe { --s-hoch: 34px; display: grid; grid-template-columns: repeat(calc(var(--stufen) + 1), minmax(0, 96px)); justify-content: center; align-items: end; height: calc(var(--s-hoch) * var(--stufen) + 74px); }
.fo__stufe { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; height: 100%; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.fo__stufe:disabled { cursor: default; }
.fo__block { box-sizing: border-box; display: grid; place-items: start center; width: 100%; height: calc(var(--s) * var(--s-hoch) + 12px); padding-top: 4px; border: solid var(--aufg-text-klein); border-width: 3px 0 0 3px; background: var(--st-tafel); font-size: 18px; transition: background-color 0.25s, border-color 0.25s; }
.fo__stufe:first-child .fo__block { border-left: 0; }
.fo__stufe--da .fo__block { background: var(--aufg-antwort-a-2); border-color: var(--aufg-antwort-a-1); }
.fo__stufe--ueber .fo__block { border-color: var(--aufg-gold-1); }
.fo__figur { display: grid; justify-items: center; width: 44px; padding: 4px 0 2px; cursor: grab; touch-action: none; animation: fo-huepft 0.3s ease-out; }
.fo__figur i:first-child { width: 20px; height: 20px; border-radius: 50%; background: var(--aufg-gold-1); }
.fo__figur i:last-child { width: 26px; height: 26px; margin-top: -2px; border-radius: 13px 13px 4px 4px; background: var(--aufg-gold-1); }
@keyframes fo-rein { from { opacity: 0; transform: translateY(6px); } }
@keyframes fo-faellt { from { opacity: 0; transform: translateY(-60px); } }
@keyframes fo-huepft { from { transform: translate(-30px, 10px); } 50% { transform: translate(-12px, -14px); } }
@media (prefers-reduced-motion: reduce) { .fo *, .fo__stapel > :first-child, .fo__stapel > :last-child { animation: none; } }
@media (max-width: 760px) {
  .fo--tuerme { --hoch: 150px; gap: 6px; }
  .fo__zahl { font-size: 20px; }
  .fo--karten { gap: 5px; }
  .fo__spalte small { font-size: 13px; }
  .fo__karte { height: 54px; font-size: 20px; border-radius: 9px; }
  .fo--treppe { --s-hoch: 28px; }
}
</style>
