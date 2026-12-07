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
const zeichen = computed(() => (g.value.art === 'plus' ? '+' : g.value.art === 'minus' ? '−' : '·'))
const punkte = computed(() => Array.from({ length: g.value.n }, (_, i) => i))
const wort = computed(() => (g.value.art === 'plus' ? 'mehr' : g.value.art === 'minus' ? 'weniger' : 'mehrfach'))
/** Der Term mit den Beschriftungen darunter */
const teile = computed(() => {
  const { art, n } = g.value
  if (art === 'mal') return [{ t: String(n), hl: false, text: 'jedes Mal' }, { t: '·', op: true, text: '' }, { t: 'x', hl: true, text: 'x Mal' }]
  return [{ t: 'x', hl: true, text: 'am Anfang' }, { t: zeichen.value, op: true, text: '' }, { t: String(n), hl: false, text: art === 'plus' ? 'kommt dazu' : 'geht weg' }]
})
const arten = [
  { wort: 'mehr', zeichen: '+', beispiel: 'x + 4' },
  { wort: 'weniger', zeichen: '−', beispiel: 'x − 3' },
  { wort: 'mehrfach gleich viel', zeichen: '·', beispiel: '5 · x' },
]
</script>

<template>
  <div class="tg" role="img" :aria-label="geschichte.phase === 'merke' ? 'Mehr heisst plus, weniger heisst minus, mehrfach gleich viel heisst mal.' : 'Bild zur Geschichte mit x'">
    <!-- x: die unbekannte Zahl -->
    <div v-if="geschichte.phase === 'x'" class="tg__mitte">
      <div class="tg__kasten tg__kasten--x">x</div>
      <div class="tg__unter">eine Zahl, die wir nicht kennen</div>
    </div>

    <!-- was passiert -->
    <div v-else-if="geschichte.phase === 'was'" class="tg__mitte">
      <div class="tg__reihe">
        <template v-if="geschichte.art === 'mal'">
          <div v-for="i in 3" :key="i" class="tg__kasten tg__kasten--n">{{ geschichte.n }}</div>
          <span class="tg__punkte-text">…</span>
        </template>
        <template v-else>
          <div class="tg__kasten tg__kasten--x">x</div>
          <span class="tg__zeichen">{{ zeichen }}</span>
          <div class="tg__punkte">
            <span v-for="i in punkte" :key="i" :class="['tg__punkt', { 'tg__punkt--weg': geschichte.art === 'minus' }]" />
          </div>
        </template>
      </div>
      <div class="tg__unter tg__unter--gold">{{ wort }}</div>
    </div>

    <!-- Term schreiben -->
    <div v-else-if="geschichte.phase === 'term'" class="tg__mitte">
      <div class="tg__reihe tg__reihe--term">
        <div v-for="(s, i) in teile" :key="i" class="tg__teil">
          <span :class="['tg__t', { 'tg__t--hl': s.hl, 'tg__t--op': s.op }]">{{ s.t }}</span>
          <span class="tg__beschr">{{ s.text }}</span>
        </div>
      </div>
    </div>

    <!-- Merke: die drei Arten -->
    <div v-else class="tg__merke">
      <div v-for="a in arten" :key="a.zeichen" class="tg__zeile">
        <span class="tg__wort">{{ a.wort }}</span>
        <span class="tg__pfeil" />
        <span class="tg__zeichen-kreis">{{ a.zeichen }}</span>
        <span class="tg__beispiel">{{ a.beispiel }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tg { width: 440px; max-width: 100%; display: flex; justify-content: center; }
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
.tg__merke { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.tg__zeile { display: grid; grid-template-columns: 1fr 34px 46px 84px; align-items: center; gap: 10px; padding: 8px 14px; border-radius: 12px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); }
.tg__wort { color: var(--aufg-gold-text); font-weight: 800; font-size: 20px; }
.tg__pfeil { height: 4px; border-radius: 2px; background: var(--aufg-gold-rand); }
.tg__zeichen-kreis { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: var(--aufg-gold-rand); color: var(--aufg-knopf-text); font-weight: 800; font-size: 28px; line-height: 1; }
.tg__beispiel { color: var(--aufg-frage-text); font-weight: 800; font-size: 26px; text-align: right; }
</style>
