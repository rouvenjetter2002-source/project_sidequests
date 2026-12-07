<script setup lang="ts">
/* Bilder zu «Den Platzhalter x verstehen». Alles steht still, mittig und gleich gross.
   zahl: der Term, jedes x leuchtet. ersetzt: oben der Term mit x, darunter dieselben Stellen mit der Zahl.
   ergebnis: die Rechnung mit der Zahl und dem Ergebnis. werte: mehrere Zahlen für x untereinander mit ihrem Wert. */
import { computed } from 'vue'
import type { ErklaerungsPlatzhalter } from '../../api'

const props = defineProps<{ platzhalter: ErklaerungsPlatzhalter }>()

const stuecke = (term: string) => term.split(' ')
const istOp = (t: string) => t === '+' || t === '−' || t === '·'
/** Wert eines Terms: Mal vor Plus und Minus */
function wertVon(term: string, x: number): number {
  const t = stuecke(term).map((s) => (s === 'x' ? String(x) : s))
  const punkt: string[] = []
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '·') punkt.push(String(Number(punkt.pop()) * Number(t[++i])))
    else punkt.push(t[i])
  }
  let r = Number(punkt[0])
  for (let i = 1; i < punkt.length; i += 2) r = punkt[i] === '+' ? r + Number(punkt[i + 1]) : r - Number(punkt[i + 1])
  return r
}
const mit = (term: string, x: number) => stuecke(term).map((s) => (s === 'x' ? String(x) : s))

const p = computed(() => props.platzhalter)
const zeilen = computed(() => {
  const xs = p.value.xs ?? [p.value.x]
  return xs.map((x, i) => ({ x, teile: mit(p.value.term, x), wert: wertVon(p.value.term, x), delta: i > 0 ? { x: x - xs[i - 1], wert: wertVon(p.value.term, x) - wertVon(p.value.term, xs[i - 1]) } : null }))
})
const ergebnis = computed(() => wertVon(p.value.term, p.value.x))
</script>

<template>
  <div class="tp" role="img" :aria-label="`Der Term ${p.term} mit x = ${p.x}`">
    <!-- zahl -->
    <div v-if="p.phase === 'zahl'" class="tp__spalte">
      <div class="tp__zeile">
        <span v-for="(s, i) in stuecke(p.term)" :key="i" :class="['tp__t', { 'tp__t--x': s === 'x', 'tp__t--puls': s === 'x', 'tp__t--op': istOp(s) }]">{{ s }}</span>
      </div>
      <div v-if="p.beschriftung" class="tp__unter tp__ein" style="--d: 0.2s">{{ p.beschriftung }}</div>
    </div>

    <!-- ersetzt -->
    <div v-else-if="p.phase === 'ersetzt'" class="tp__spalte">
      <div class="tp__zeile">
        <span v-for="(s, i) in stuecke(p.term)" :key="i" :class="['tp__t', { 'tp__t--x': s === 'x', 'tp__t--op': istOp(s) }]">{{ s }}</span>
      </div>
      <div class="tp__chip tp__ein" style="--d: 0.2s">x = {{ p.x }}</div>
      <div class="tp__zeile">
        <span v-for="(s, i) in mit(p.term, p.x)" :key="i" :class="['tp__t', 'tp__ein', { 'tp__t--neu': stuecke(p.term)[i] === 'x', 'tp__t--op': istOp(s) }]" :style="{ '--d': stuecke(p.term)[i] === 'x' ? '0.9s' : '0.6s' }">{{ s }}</span>
      </div>
    </div>

    <!-- ergebnis -->
    <div v-else-if="p.phase === 'ergebnis'" class="tp__spalte">
      <div class="tp__zeile">
        <span v-for="(s, i) in mit(p.term, p.x)" :key="i" :class="['tp__t', { 'tp__t--neu': stuecke(p.term)[i] === 'x', 'tp__t--op': istOp(s) }]">{{ s }}</span>
        <span class="tp__t tp__t--op tp__ein" style="--d: 0.3s">=</span>
        <span class="tp__ergebnis tp__ein" style="--d: 0.6s">{{ ergebnis }}</span>
      </div>
    </div>

    <!-- werte -->
    <div v-else class="tp__werte">
      <template v-for="(z, i) in zeilen" :key="i">
        <div v-if="p.delta && z.delta" class="tp__delta tp__ein" :style="{ '--d': `${i * 0.5 - 0.2}s` }">
          <span>x: +{{ z.delta.x }}</span>
          <span>Wert: +{{ z.delta.wert }}</span>
        </div>
        <div class="tp__reihe tp__ein" :style="{ '--d': `${i * 0.5}s` }">
          <span class="tp__xchip">x = {{ z.x }}</span>
          <span class="tp__rechnung">
            <span v-for="(s, j) in z.teile" :key="j" :class="['tp__t', 'tp__t--klein', { 'tp__t--neu': stuecke(p.term)[j] === 'x', 'tp__t--op': istOp(s) }]">{{ s }}</span>
          </span>
          <span class="tp__gleich">=</span>
          <span class="tp__wert">{{ z.wert }}</span>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.tp { width: 440px; max-width: 100%; display: flex; justify-content: center; }
.tp__spalte { display: flex; flex-direction: column; align-items: center; gap: 16px; }
.tp__zeile { display: flex; align-items: center; justify-content: center; gap: 12px; }
.tp__t { color: var(--aufg-frage-text); font-weight: 800; font-size: 56px; line-height: 1.1; }
.tp__t--x { color: var(--aufg-gold-text); }
.tp__t--neu { color: var(--aufg-gold-text); }
.tp__t--op { color: var(--aufg-gold-rand); }
.tp__t--klein { font-size: 34px; }
.tp__unter { color: var(--aufg-frage-text); font-weight: 700; font-size: 20px; text-align: center; max-width: 340px; }
.tp__chip, .tp__xchip { text-align: center; padding: 4px 14px; border-radius: 999px; background: var(--aufg-gold-hinter); border: 2px solid var(--aufg-gold-rand); color: var(--aufg-gold-text); font-weight: 800; font-size: 22px; white-space: nowrap; }
.tp__ergebnis { min-width: 84px; padding: 4px 14px; text-align: center; border-radius: 14px; background: var(--aufg-antwort-a-2); border: 3px solid var(--aufg-antwort-a-kante); color: var(--aufg-frage-text); font-weight: 800; font-size: 50px; line-height: 1.1; }
.tp__werte { display: flex; flex-direction: column; align-items: stretch; gap: 8px; width: 100%; }
.tp__reihe { display: grid; grid-template-columns: 110px 1fr auto 70px; align-items: center; gap: 12px; padding: 8px 14px; border-radius: 14px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); }
.tp__rechnung { display: flex; gap: 8px; align-items: center; justify-content: center; }
.tp__gleich { color: var(--aufg-gold-rand); font-weight: 800; font-size: 34px; }
.tp__wert { color: var(--aufg-frage-text); font-weight: 800; font-size: 38px; text-align: center; padding: 2px 8px; border-radius: 10px; background: var(--aufg-antwort-a-2); }
.tp__delta { display: flex; justify-content: space-between; padding: 0 18px; color: var(--aufg-gold-text); font-weight: 800; font-size: 18px; }
.tp__ein { animation: tp-ein 0.4s ease-out var(--d, 0s) both; }
.tp__t--puls { display: inline-block; animation: tp-puls 0.5s ease-in-out 0.3s 2 both; }
@keyframes tp-ein { from { opacity: 0; } }
@keyframes tp-puls { 50% { transform: scale(1.25); } }
@media (prefers-reduced-motion: reduce) { .tp__ein, .tp__t--puls { animation: none; } }
</style>
