<script setup lang="ts">
/* Bilder zu «Term aufstellen». Alles steht still und ist mittig:
   x: das Kästchen x, die Zahl, die wir nicht kennen.
   was: was passiert mit x? Dazu (Punkte kommen), weg (Punkte durchgestrichen), mehrfach (gleiche Kästchen).
   term: der Term, unter jedem Teil steht, was er bedeutet.
   merke: die drei Arten untereinander. */
import { computed } from 'vue'
import type { ErklaerungsGeschichte } from '../../api'

const props = defineProps<{ geschichte: ErklaerungsGeschichte }>()

const g = computed(() => props.geschichte)
const neu = computed(() => ['plusV', 'minusV', 'geteilt', 'geteiltV', 'malPlus', 'malMinus'].includes(g.value.art))
const zeichen = computed(() => {
  switch (g.value.art) {
    case 'plus': case 'plusV': case 'malPlus': return '+'
    case 'minus': case 'minusV': case 'malMinus': return '−'
    case 'geteilt': case 'geteiltV': return ':'
    default: return '·'
  }
})
const punkte = computed(() => Array.from({ length: g.value.n }, (_, i) => i))
const wort = computed(() => {
  switch (g.value.art) {
    case 'plus': case 'plusV': return 'mehr'
    case 'minus': case 'minusV': return 'weniger'
    case 'geteilt': case 'geteiltV': return 'verteilen'
    case 'malPlus': return 'mehrfach, dann mehr'
    case 'malMinus': return 'mehrfach, dann weniger'
    default: return 'mehrfach'
  }
})
/** Zwei Kästchen: was am Anfang da ist und was passiert */
const paar = computed(() => {
  const n = String(g.value.n)
  const b = String(g.value.b ?? '')
  switch (g.value.art) {
    case 'plusV': return { l: { label: 'Am Anfang', wert: n }, r: { label: 'Dazu', wert: 'x' } }
    case 'minusV': return { l: { label: 'Am Anfang', wert: n }, r: { label: 'Weg', wert: 'x' } }
    case 'geteilt': return { l: { label: 'Alles', wert: 'x' }, r: { label: 'Gruppen', wert: n } }
    case 'geteiltV': return { l: { label: 'Alles', wert: n }, r: { label: 'Gruppen', wert: 'x' } }
    case 'malPlus': return { l: { label: 'Zuerst', wert: `${n} · x` }, r: { label: 'Dann dazu', wert: b } }
    default: return { l: { label: 'Zuerst', wert: `${n} · x` }, r: { label: 'Dann weg', wert: b } }
  }
})
/** Der Term mit den Beschriftungen darunter */
type Teil = { t: string; hl?: boolean; op?: boolean; text: string }
const teile = computed<Teil[]>(() => {
  const { art } = g.value
  const n = String(g.value.n)
  const b = String(g.value.b ?? '')
  switch (art) {
    case 'mal': return [{ t: n, text: 'jedes Mal' }, { t: '·', op: true, text: '' }, { t: 'x', hl: true, text: 'x Mal' }]
    case 'plusV': return [{ t: n, text: 'am Anfang' }, { t: '+', op: true, text: '' }, { t: 'x', hl: true, text: 'kommt dazu' }]
    case 'minusV': return [{ t: n, text: 'am Anfang' }, { t: '−', op: true, text: '' }, { t: 'x', hl: true, text: 'geht weg' }]
    case 'geteilt': return [{ t: 'x', hl: true, text: 'alles' }, { t: ':', op: true, text: '' }, { t: n, text: 'Gruppen' }]
    case 'geteiltV': return [{ t: n, text: 'alles' }, { t: ':', op: true, text: '' }, { t: 'x', hl: true, text: 'Gruppen' }]
    case 'malPlus': return [{ t: n, text: 'jedes Mal' }, { t: '·', op: true, text: '' }, { t: 'x', hl: true, text: 'x Mal' }, { t: '+', op: true, text: '' }, { t: b, text: 'dazu' }]
    case 'malMinus': return [{ t: n, text: 'jedes Mal' }, { t: '·', op: true, text: '' }, { t: 'x', hl: true, text: 'x Mal' }, { t: '−', op: true, text: '' }, { t: b, text: 'geht weg' }]
    default: return [{ t: 'x', hl: true, text: 'am Anfang' }, { t: zeichen.value, op: true, text: '' }, { t: n, text: art === 'plus' ? 'kommt dazu' : 'geht weg' }]
  }
})
const arten = [
  { wort: 'mehr', zeichen: '+', beispiel: 'x + 4' },
  { wort: 'weniger', zeichen: '−', beispiel: 'x − 3' },
  { wort: 'mehrfach gleich viel', zeichen: '·', beispiel: '5 · x' },
  { wort: 'gerecht verteilen', zeichen: ':', beispiel: 'x : 4' },
]
</script>

<template>
  <div class="tg" role="img" :aria-label="geschichte.phase === 'merke' ? 'Mehr heisst plus, weniger heisst minus, mehrfach gleich viel heisst mal.' : 'Bild zur Geschichte mit x'">
    <!-- x: die unbekannte Zahl -->
    <div v-if="geschichte.phase === 'x'" class="tg__mitte">
      <div class="tg__kasten tg__kasten--x tg__ein">x</div>
      <div class="tg__unter tg__ein" style="--d: 0.5s">eine Zahl, die wir nicht kennen</div>
    </div>

    <!-- was passiert -->
    <div v-else-if="geschichte.phase === 'was' && neu" class="tg__mitte">
      <div class="tg__reihe">
        <div class="tg__chip tg__ein"><span class="tg__chip-label">{{ paar.l.label }}</span><span class="tg__chip-wert">{{ paar.l.wert }}</span></div>
        <span class="tg__zeichen tg__ein" style="--d: 0.45s">{{ zeichen }}</span>
        <div class="tg__chip tg__ein" style="--d: 0.9s"><span class="tg__chip-label">{{ paar.r.label }}</span><span class="tg__chip-wert">{{ paar.r.wert }}</span></div>
      </div>
      <div class="tg__unter tg__unter--gold tg__ein" style="--d: 1.5s">{{ wort }}</div>
    </div>

    <div v-else-if="geschichte.phase === 'was'" class="tg__mitte">
      <div class="tg__reihe">
        <template v-if="geschichte.art === 'mal'">
          <div v-for="i in 3" :key="i" class="tg__kasten tg__kasten--n tg__ein" :style="{ '--d': `${(i - 1) * 0.3}s` }">{{ geschichte.n }}</div>
          <span class="tg__punkte-text tg__ein" style="--d: 0.9s">…</span>
        </template>
        <template v-else>
          <div class="tg__kasten tg__kasten--x tg__ein">x</div>
          <span class="tg__zeichen tg__ein" style="--d: 0.45s">{{ zeichen }}</span>
          <div class="tg__punkte">
            <span v-for="i in punkte" :key="i" :class="['tg__punkt', 'tg__ein', { 'tg__punkt--weg': geschichte.art === 'minus' }]" :style="{ '--d': `${0.9 + i * 0.1}s` }" />
          </div>
        </template>
      </div>
      <div class="tg__unter tg__unter--gold tg__ein" :style="{ '--d': `${geschichte.art === 'mal' ? 1.3 : 1.2 + punkte.length * 0.1}s` }">{{ wort }}</div>
    </div>

    <!-- Term schreiben -->
    <div v-else-if="geschichte.phase === 'term'" class="tg__mitte">
      <div class="tg__reihe tg__reihe--term">
        <div v-for="(s, i) in teile" :key="i" class="tg__teil tg__ein" :style="{ '--d': `${i * 0.4}s` }">
          <span :class="['tg__t', { 'tg__t--hl': s.hl, 'tg__t--op': s.op }]">{{ s.t }}</span>
          <span class="tg__beschr">{{ s.text }}</span>
        </div>
      </div>
    </div>

    <!-- Merke: die drei Arten als drei Kacheln -->
    <div v-else class="tg__merke">
      <div v-for="(a, k) in arten" :key="a.zeichen" class="tg__kachel tg__ein" :style="{ '--d': `${k * 0.4}s` }">
        <span class="tg__zeichen-kreis">{{ a.zeichen }}</span>
        <span class="tg__wort">{{ a.wort }}</span>
        <span class="tg__beispiel">{{ a.beispiel }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tg { width: 520px; max-width: 100%; display: flex; justify-content: center; }
.tg__mitte { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.tg__reihe { display: flex; align-items: center; justify-content: center; gap: 16px; min-height: 84px; }
.tg__kasten { display: grid; place-items: center; min-width: 84px; height: 84px; border-radius: 14px; border: 3px solid var(--aufg-gold-rand); font-weight: 800; font-size: 44px; line-height: 1; }
.tg__kasten--x { background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); }
.tg__kasten--n { background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); min-width: 72px; height: 72px; font-size: 38px; }
.tg__zeichen { color: var(--aufg-gold-rand); font-weight: 800; font-size: 44px; line-height: 1; }
.tg__punkte { display: flex; flex-wrap: wrap; gap: 8px; max-width: 180px; justify-content: center; }
.tg__punkt { position: relative; width: 22px; height: 22px; border-radius: 50%; background: var(--aufg-antwort-a-2); border: 2px solid var(--aufg-antwort-a-kante); }
.tg__punkt--weg { opacity: 0.55; }
.tg__punkt--weg::after { content: ''; position: absolute; left: -4px; right: -4px; top: 50%; height: 3px; margin-top: -1.5px; background: var(--aufg-frage-text); border-radius: 2px; transform: rotate(-35deg); }
.tg__punkte-text { color: var(--aufg-gold-rand); font-weight: 800; font-size: 40px; line-height: 1; }
.tg__unter { color: var(--aufg-frage-text); font-weight: 700; font-size: 20px; text-align: center; }
.tg__unter--gold { color: var(--aufg-gold-text); font-size: 24px; font-weight: 800; }
.tg__reihe--term { gap: 10px; align-items: flex-start; }
.tg__teil { display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 64px; }
.tg__t { color: var(--aufg-frage-text); font-weight: 800; font-size: 56px; line-height: 1.1; }
.tg__t--hl { color: var(--aufg-gold-text); }
.tg__t--op { color: var(--aufg-gold-rand); }
.tg__beschr { color: var(--aufg-gold-text); font-weight: 700; font-size: 17px; min-height: 22px; white-space: nowrap; }
.tg__chip { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 110px; padding: 10px 16px 12px; border-radius: 14px; background: var(--aufg-zweit-flaeche); border: 3px solid var(--aufg-gold-rand); }
.tg__chip-label { color: var(--aufg-gold-text); font-weight: 700; font-size: 17px; }
.tg__chip-wert { color: var(--aufg-frage-text); font-weight: 800; font-size: 40px; line-height: 1.1; white-space: nowrap; }
.tg__merke { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; width: 100%; }
.tg__kachel { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 16px 10px 14px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); text-align: center; }
.tg__zeichen-kreis { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; background: var(--aufg-gold-rand); color: var(--aufg-knopf-text); font-weight: 800; font-size: 36px; line-height: 1; }
.tg__wort { color: var(--aufg-gold-text); font-weight: 800; font-size: 18px; line-height: 1.2; min-height: 46px; display: grid; place-items: center; }
.tg__beispiel { color: var(--aufg-frage-text); font-weight: 800; font-size: 28px; line-height: 1; }
.tg__ein { animation: tg-ein 0.4s ease-out var(--d, 0s) both; }
@keyframes tg-ein { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .tg__ein { animation: none; } }
</style>
