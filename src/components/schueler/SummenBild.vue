<script setup lang="ts">
/* Bilder zu «Zusammenfassen» (Terme mit Brüchen, 3. Sek): Bänder von gleicher Länge, die in gleich grosse Stücke geschnitten werden, und eine Flasche, aus der getrunken wurde.
   Jeder Teil hat überall dieselbe Farbe. Der Platz für das Ergebnis ist immer da, damit nichts springt. */
import { computed } from 'vue'
import type { FlascheBild, PaarBild } from '../../api/lernenSek3L2Zusammen'
import TermText from './TermText.vue'

const props = defineProps<{ bild: PaarBild | FlascheBild; still?: boolean }>()
const reihen = computed(() => (props.bild.art === 'paar' ? props.bild.baender.map((b) => ({ ...b, k: props.bild.k ?? b.d, breit: (b.c / b.d) * 100, krumm: !!props.bild.k && (b.c * props.bild.k) % b.d > 0 })) : []))
const schnitte = (k: number) => Array.from({ length: k - 1 }, (_, i) => ((i + 1) / k) * 100)
/** Portionen liegen übereinander, die erste zuoberst */
const portionen = computed(() => { if (props.bild.art !== 'flasche') return []; let y = 0; return props.bild.portionen.map((p) => { const h = (p.c / p.d) * 100, r = { ...p, y, h }; y += h; return r }) })
const weg = computed(() => portionen.value.reduce((x, p) => x + p.h, 0))
/** Höhe der Schilder: neben ihrer Portion, bei dünnen Portionen auseinandergerückt, damit sich nichts berührt */
const schilder = computed(() => {
  const mitte = [...portionen.value.map((p) => p.y + p.h / 2), weg.value + (100 - weg.value) / 2], abstand = 19
  mitte[mitte.length - 1] = Math.min(mitte[mitte.length - 1], 94)
  for (let i = mitte.length - 2; i >= 0; i--) mitte[i] = Math.min(mitte[i], mitte[i + 1] - abstand)
  return mitte
})
</script>

<template>
  <div v-if="bild.art === 'paar'" class="sb" :class="{ 'sb--still': still }">
    <div class="sb__zeile sb__zeile--mass"><span /><b class="sb__mass"><TermText :text="bild.laenge" /></b></div>
    <div v-for="(b, i) in reihen" :key="i" class="sb__zeile" :class="`sb__farbe--${i}`">
      <b class="sb__name"><TermText :text="b.text" /></b>
      <div class="sb__band"><span class="sb__farbe" :class="{ 'sb__farbe--krumm': b.krumm }" :style="{ width: `${b.breit}%` }" /><i v-for="x in schnitte(b.k)" :key="x" :style="{ left: `${x}%` }" /></div>
    </div>
    <div class="sb__zeile sb__zeile--summe">
      <template v-if="bild.zusammen !== undefined">
        <b class="sb__name sb__name--summe"><TermText :text="bild.zusammen" /></b>
        <div class="sb__band sb__band--summe"><span v-for="(b, i) in reihen" :key="i" class="sb__farbe" :class="`sb__farbe--${i}`" :style="{ width: `${b.breit}%`, left: `${reihen.slice(0, i).reduce((x, r) => x + r.breit, 0)}%` }" /><i v-for="x in schnitte(bild.k ?? 1)" :key="x" :style="{ left: `${x}%` }" /></div>
      </template>
    </div>
  </div>
  <div v-else class="sb__flasche" :class="{ 'sb--still': still }">
    <b class="sb__inhalt"><TermText :text="bild.laenge" /></b>
    <div class="sb__glas"><span class="sb__hals" />
      <div class="sb__bauch">
        <span v-for="(p, i) in portionen" :key="i" class="sb__portion" :class="`sb__farbe--${i}`" :style="{ top: `${p.y}%`, height: `${p.h}%` }" />
        <span class="sb__rest" :style="{ top: `${weg}%`, height: `${100 - weg}%` }" />
        <i v-for="y in schnitte(bild.k ?? 1)" :key="y" :style="{ top: `${y}%` }" />
      </div>
    </div>
    <div class="sb__schilder">
      <b v-for="(p, i) in portionen" :key="i" :class="`sb__farbe--${i}`" :style="{ top: `${schilder[i]}%` }"><TermText :text="`${p.name}: ${p.text}`" /></b>
      <b class="sb__restname" :style="{ top: `${schilder[portionen.length]}%` }"><TermText :text="bild.rest" /></b>
    </div>
  </div>
</template>

<style scoped>
.sb { display: grid; margin-inline: auto; justify-self: center; gap: calc(12px * var(--kr-mass, 1)); width: 100%; max-width: calc(560px * var(--kr-mass, 1)); user-select: none; -webkit-user-select: none; }
.sb__zeile { display: grid; grid-template-columns: calc(66px * var(--kr-mass, 1)) minmax(0, 1fr); align-items: center; gap: 10px; min-height: calc(52px * var(--kr-mass, 1)); }
.sb__zeile--mass { min-height: 0; }
.sb__mass { padding-bottom: 4px; border-bottom: 3px solid var(--aufg-frage-text); text-align: center; font-size: calc(21px * var(--kr-mass, 1)); line-height: 1.3; color: var(--aufg-frage-text); }
.sb__zeile--summe { min-height: calc(62px * var(--kr-mass, 1)); padding-top: 8px; border-top: 2px dashed var(--aufg-gold-rand); }
.sb__name { justify-self: end; font-size: calc(26px * var(--kr-mass, 1)); line-height: 1.15; white-space: nowrap; color: var(--aufg-frage-text); }
.sb__name--summe { color: var(--aufg-gold-text); }
.sb__band { position: relative; height: calc(48px * var(--kr-mass, 1)); overflow: hidden; border: 2px solid var(--aufg-frage-text); border-radius: 6px; background: var(--st-tafel); }
.sb__band--summe { animation: sb-rein 0.45s ease-out; }
.sb__farbe { position: absolute; inset: 0 auto 0 0; background: var(--teil); transition: width 0.3s; }
.sb__farbe--krumm { border-right: 4px dashed var(--aufg-frage-text); }
.sb__band i { position: absolute; top: 0; bottom: 0; width: 3px; margin-left: -1.5px; background: var(--aufg-frage-text); animation: sb-schnitt 0.3s ease-out; }
.sb__farbe--0 { --teil: var(--aufg-antwort-a-1); }
.sb__farbe--1 { --teil: var(--aufg-antwort-b-1); }
.sb__farbe--2 { --teil: var(--aufg-antwort-d-1); }
.sb__flasche { display: grid; grid-template-columns: auto auto auto; align-items: center; justify-content: center; gap: 18px; width: 100%; user-select: none; -webkit-user-select: none; }
.sb__inhalt { padding: 6px 12px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; font-size: 22px; line-height: 1.25; color: var(--aufg-frage-text); }
.sb__glas { display: grid; justify-items: center; }
.sb__hals { width: 38px; height: 26px; border: 3px solid var(--aufg-frage-text); border-bottom: 0; border-radius: 6px 6px 0 0; }
.sb__bauch { position: relative; box-sizing: border-box; width: 112px; height: 250px; overflow: hidden; border: 3px solid var(--aufg-frage-text); border-radius: 22px 22px 12px 12px; background: var(--st-tafel); }
.sb__portion { position: absolute; left: 0; right: 0; box-sizing: border-box; border-bottom: 3px dashed var(--aufg-frage-text); background: repeating-linear-gradient(135deg, var(--teil) 0 4px, transparent 4px 13px); }
.sb__rest { position: absolute; left: 0; right: 0; background: var(--aufg-gold-1); }
.sb__bauch i { position: absolute; left: 0; right: 0; height: 2px; margin-top: -1px; background: var(--aufg-frage-text); animation: sb-schnitt 0.3s ease-out; }
.sb__schilder { position: relative; align-self: end; width: 158px; height: 250px; }
.sb__schilder b { position: absolute; left: 0; transform: translateY(-50%); white-space: nowrap; font-size: 21px; line-height: 1; color: var(--teil); }
.sb__schilder .sb__restname { color: var(--aufg-gold-text); }
.sb--still * { transition: none !important; animation: none !important; }
@keyframes sb-rein { from { opacity: 0; transform: translateY(-14px); } }
@keyframes sb-schnitt { from { opacity: 0; } }
@media print { .sb__farbe, .sb__band i { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) {
  .sb { gap: 8px; }
  .sb__zeile { grid-template-columns: 48px minmax(0, 1fr); min-height: 42px; gap: 8px; }
  .sb__band { height: 38px; }
  .sb__name { font-size: 21px; }
  .sb__mass { font-size: 18px; }
  .sb__zeile--summe { min-height: 52px; }
  .sb__flasche { gap: 10px; }
  .sb__inhalt { padding: 4px 6px; font-size: 17px; }
  .sb__bauch { width: 84px; height: 200px; }
  .sb__schilder { width: 124px; height: 200px; }
  .sb__schilder b { font-size: 18px; }
}
@media (max-width: 380px) { .sb__flasche { gap: 6px; } .sb__inhalt { padding: 4px; font-size: 15px; } .sb__bauch { width: 70px; } .sb__schilder { width: 110px; } .sb__schilder b { font-size: 16px; } }
@media (prefers-reduced-motion: reduce) { .sb *, .sb__flasche * { transition: none; animation: none; } }
</style>
