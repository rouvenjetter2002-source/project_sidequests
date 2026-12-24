<script setup lang="ts">
/* Zahlenfolgen aus Karten: Über den Karten führt ein Bogen von Zahl zu Zahl, darauf steht, was dazukommt.
   Dazu der Wettlauf von zwei Folgen als Säulen. Gemeinsam für Theorie, Plakat und Stationen. */
import { computed } from 'vue'
import type { BogenBild, WettlaufBild } from '../../api/lernenSek2L2Regeln'
import { tausender } from '../../api/zahlAnzeige'

export interface BogenStand {
  /** Diese Zahlen schreibt das Kind selbst ins Bild */
  felder?: { ort: 'zahl' | 'dazu'; r: number; i: number }[]
  ein?: Record<number, string>
  /** Karten lassen sich antippen, diese ist gewählt */
  tippbar?: boolean
  gewaehlt?: number | null
}
const props = defineProps<{ bild: BogenBild | WettlaufBild; still?: boolean; stand?: BogenStand }>()
const emit = defineEmits<{ eingabe: [k: number, e: Event]; enter: []; waehle: [i: number] }>()
const feld = (ort: 'zahl' | 'dazu', r: number, i: number) => props.stand?.felder?.findIndex((f) => f.ort === ort && f.r === r && f.i === i) ?? -1

/** Wettlauf: Die Säulen passen sich der grössten sichtbaren Zahl an */
const lauf = computed(() => {
  const b = props.bild
  if (b.art !== 'wettlauf') return []
  const l = Array.from({ length: b.bis }, (_, i) => ({ n: i + 1, a: b.a * (i + 1), b: b.b * 2 ** i, da: i < b.stelle }))
  const max = Math.max(...l.filter((x) => x.da).flatMap((x) => [x.a, x.b]))
  return l.map((x) => ({ ...x, ha: x.da ? (100 * x.a) / max : 0, hb: x.da ? (100 * x.b) / max : 0 }))
})
</script>

<template>
  <div v-if="bild.art === 'bogen'" class="bf" :class="[`bf--${bild.reihen.length}`, { 'bf--still': still }]" :style="{ '--platz': bild.platz }">
    <div v-for="(reihe, r) in bild.reihen" :key="r" class="bf__reihe" role="group" :aria-label="reihe.name ?? 'Folge'">
      <b v-if="reihe.name" class="bf__name">{{ reihe.name }}</b>
      <div class="bf__folge" :style="{ '--zahl': bild.reihen.length > 1 ? bild.platz : reihe.zahlen.length }">
        <template v-for="(z, i) in reihe.zahlen" :key="`z${i}`">
          <span v-if="i && reihe.dazu" class="bf__bogen" :style="{ gridColumn: `${2 * i} / span 2` }">
            <input v-if="feld('dazu', r, i - 1) >= 0" class="st-eingabe bf__ein bf__ein--dazu" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Zuwachs beim ${i}. Bogen`" :value="stand?.ein?.[feld('dazu', r, i - 1)] ?? ''" @input="emit('eingabe', feld('dazu', r, i - 1), $event)" @keydown.enter.prevent="emit('enter')">
            <small v-else :key="reihe.dazu[i - 1]">{{ reihe.dazu[i - 1] }}</small>
            <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M8 20 Q50 -14 92 20" /></svg>
          </span>
          <span class="bf__platz" :style="{ gridColumn: `${2 * i + 1} / span 2` }">
            <input v-if="feld('zahl', r, i) >= 0" class="st-eingabe bf__ein" type="text" inputmode="numeric" autocomplete="off" :aria-label="`${reihe.name ?? 'Folge'}: ${i + 1}. Zahl`" :value="stand?.ein?.[feld('zahl', r, i)] ?? ''" @input="emit('eingabe', feld('zahl', r, i), $event)" @keydown.enter.prevent="emit('enter')">
            <button v-else-if="stand?.tippbar" type="button" class="bf__karte bf__karte--tippbar" :class="{ 'bf__karte--hell': stand.gewaehlt === i }" :aria-pressed="stand.gewaehlt === i" @click="emit('waehle', i)">{{ z }}</button>
            <span v-else class="bf__karte" :class="{ 'bf__karte--leer': z === '?', 'bf__karte--hell': bild.hell?.[0] === r && bild.hell[1] === i }"><b :key="z">{{ z }}</b></span>
            <small v-if="bild.namen" class="bf__unten">{{ bild.namen[i] }}</small>
          </span>
        </template>
      </div>
    </div>
  </div>

  <div v-else class="bf bf--lauf" role="group">
    <p class="bf__legende"><span><i class="bf__a" />Folge A: immer +{{ bild.a }}</span><span><i class="bf__b" />Folge B: immer ⋅ 2</span></p>
    <div class="bf__saeulen" :style="{ '--n': bild.bis }">
      <div v-for="x in lauf" :key="x.n" class="bf__stelle" :class="{ 'bf__stelle--jetzt': x.n === bild.stelle }">
        <span class="bf__paar"><i class="bf__a" :style="{ height: `${x.ha}%` }" /><i class="bf__b" :style="{ height: `${x.hb}%` }" /></span>
        <small>{{ x.n }}.</small>
        <b>{{ x.da ? tausender(x.a) : '' }}</b>
        <b class="bf__zahl-b">{{ x.da ? tausender(x.b) : '' }}</b>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bf { --karte: 60px; display: grid; gap: 14px; width: 100%; margin: 0 auto; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.bf__folge { display: grid; grid-template-columns: repeat(calc(2 * var(--zahl)), min(var(--halb, 48px), calc(50% / var(--platz)))); justify-content: center; }
.bf__bogen { grid-row: 1; display: grid; grid-template-rows: 1fr 16px; justify-items: center; align-items: end; min-height: 52px; }
.bf__bogen small { font-size: 21px; line-height: 30px; font-weight: 800; color: var(--aufg-gold-text); animation: bf-rein 0.35s ease-out; }
.bf__bogen svg { width: 100%; height: 16px; overflow: visible; }
.bf__bogen path { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 3; vector-effect: non-scaling-stroke; }
.bf__platz { grid-row: 2; padding: 4px 5px 0; }
.bf__karte { box-sizing: border-box; display: grid; place-items: center; width: 100%; height: var(--karte); padding: 0; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: inherit; font: inherit; font-size: 25px; font-weight: 800; }
.bf__karte > b { animation: bf-rein 0.35s ease-out; }
.bf__karte--leer { border-style: dashed; background: var(--aufg-faerbe-leer); }
.bf__karte--hell { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.bf__karte--tippbar { cursor: pointer; }
.bf__unten { display: block; padding-top: 4px; text-align: center; font-size: 16px; font-weight: 700; color: var(--aufg-gold-text); }
.bf__ein { box-sizing: border-box; width: 100%; height: var(--karte); margin: 0; padding: 0; text-align: center; font-size: 24px; }
.bf__ein--dazu { width: calc(100% - 22px); height: 42px; margin-bottom: 4px; font-size: 21px; }
/* Mehrere Folgen untereinander: Der Name steht links, bei vier Folgen darüber */
.bf--2, .bf--3, .bf--4 { --karte: 46px; gap: 8px; }
.bf--2 .bf__karte, .bf--3 .bf__karte, .bf--4 .bf__karte, .bf--2 .bf__ein, .bf--3 .bf__ein { border-radius: 10px; font-size: 21px; }
.bf--2 .bf__bogen, .bf--3 .bf__bogen, .bf--4 .bf__bogen { min-height: 36px; grid-template-rows: 1fr 12px; }
.bf--2 .bf__bogen small, .bf--3 .bf__bogen small, .bf--4 .bf__bogen small { font-size: 17px; line-height: 22px; }
.bf--2 .bf__bogen svg, .bf--3 .bf__bogen svg, .bf--4 .bf__bogen svg { height: 12px; }
.bf--2 .bf__reihe, .bf--3 .bf__reihe { display: grid; grid-template-columns: minmax(0, 170px) minmax(0, calc(96px * var(--platz))); justify-content: center; align-items: end; gap: 16px; }
.bf--2 .bf__folge, .bf--3 .bf__folge { justify-content: start; }
.bf__name { font-size: 18px; line-height: 1.25; color: var(--aufg-gold-text); }
.bf--2 .bf__name, .bf--3 .bf__name { display: grid; align-items: center; text-align: right; min-height: var(--karte); }
.bf--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 28px; }
.bf--4 .bf__reihe { display: grid; gap: 2px; text-align: center; }
/* Wettlauf */
.bf--lauf { gap: 10px; }
.bf__legende { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 28px; margin: 0; font-size: 18px; font-weight: 700; }
.bf__legende i { display: inline-block; width: 14px; height: 14px; margin-right: 8px; border-radius: 4px; }
.bf__a { background: var(--aufg-antwort-a-1); }
.bf__b { background: var(--aufg-antwort-b-1); }
.bf__saeulen { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 62px)); justify-content: center; }
.bf__stelle { display: grid; justify-items: center; padding: 6px 0 4px; border-radius: 10px; font-size: 18px; text-align: center; }
.bf__stelle--jetzt { background: var(--aufg-gold-hinter); }
.bf__paar { display: flex; align-items: flex-end; justify-content: center; gap: 4px; width: 100%; height: 130px; border-bottom: 2px solid var(--aufg-gold-rand); }
.bf__paar i { width: 28%; border-radius: 4px 4px 0 0; transition: height 0.5s ease-out; }
.bf__stelle small { font-size: 15px; line-height: 24px; color: var(--aufg-text-klein); }
.bf__stelle b { min-height: 24px; line-height: 24px; color: var(--aufg-antwort-a-1); }
.bf__stelle .bf__zahl-b { color: var(--aufg-antwort-b-1); }
.bf--still * { animation: none; }
@keyframes bf-rein { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .bf * { animation: none; transition: none; } }
@media (max-width: 760px) {
  .bf { --karte: 50px; }
  .bf__platz { padding: 3px 3px 0; }
  .bf__karte, .bf__ein { border-radius: 9px; font-size: 20px; }
  .bf__unten { font-size: 14px; }
  .bf__ein--dazu { width: calc(100% - 12px); font-size: 19px; }
  .bf--2, .bf--3, .bf--4 { --karte: 40px; gap: 6px; }
  .bf--2 .bf__karte, .bf--3 .bf__karte, .bf--4 .bf__karte, .bf--2 .bf__ein, .bf--3 .bf__ein { font-size: 18px; }
  .bf--2 .bf__reihe, .bf--3 .bf__reihe { grid-template-columns: minmax(0, 92px) minmax(0, 1fr); gap: 8px; }
  .bf--2 .bf__name, .bf--3 .bf__name { font-size: 14px; }
  .bf--2 .bf__reihe { grid-template-columns: minmax(0, 260px); gap: 0; }
  .bf--2 .bf__name { min-height: 0; text-align: center; }
  .bf--2 .bf__folge { justify-content: center; }
  .bf--4 { gap: 10px 14px; }
  .bf--4 .bf__name { font-size: 13px; }
  .bf--4 .bf__karte { font-size: 15px; }
  .bf--4 .bf__platz { padding: 3px 1px 0; }
  .bf--4 .bf__bogen small { font-size: 14px; }
  .bf__legende { font-size: 15px; }
  .bf__paar { height: 90px; }
  /* Für alle Zahlen ist es zu eng: Nur die Stelle, an der das Kind steht, zeigt ihre Zahlen */
  .bf__stelle b { visibility: hidden; white-space: nowrap; }
  .bf__stelle--jetzt b { visibility: visible; }
}
</style>
