<script setup lang="ts">
/* Bild zu «Zwei Buchstaben» (2. Sek): zwei Preisschilder und ein Einkaufskorb, darüber der Term.
   Beim Einkaufen stehen im Regal unter jedem Schild sechs Stück zum Hineinlegen, beim Suchen von Preisen lassen sich die Schilder einstellen. */
import { REGAL, type KorbBild } from '../../api/lernenSek2L3Zwei'
import WareBild from './WareBild.vue'

const props = defineProps<{
  bild: KorbBild
  still?: boolean
  nurSchilder?: boolean
  /** Diese Waren sind schon aus dem Regal genommen (Sorte ⋅ 10 + Platz). Ohne: kein Regal */
  raus?: number[]
  ueber?: string | null
  /** Eingestellte Preise. Ohne: feste Schilder */
  preise?: [number, number]
  betrag?: string
}>()
const emit = defineEmits<{ greif: [e: PointerEvent, i: number]; tippe: [i: number]; weg: [sorte: number]; preis: [sorte: number, d: number] }>()
const buchstabe = ['a', 'b']
const fort = (i: number) => !!props.raus?.includes(i)
</script>

<template>
  <div class="kb" :class="{ 'kb--still': still }">
    <div class="kb__schilder">
      <div v-for="(w, s) in bild.waren" :key="s" class="kb__sorte">
        <div class="kb__schild">
          <span class="kb__bild"><WareBild :bild="w.bild" /></span>
          <template v-if="preise">
            <button type="button" class="kb__dreh" :aria-label="`${w.eins}: Preis kleiner`" :disabled="preise[s] <= 1" @click="emit('preis', s, -1)">−</button>
            <b class="kb__preis" aria-live="polite">{{ buchstabe[s] }} = {{ preise[s] }}</b>
            <button type="button" class="kb__dreh" :aria-label="`${w.eins}: Preis grösser`" @click="emit('preis', s, 1)">+</button>
          </template>
          <b v-else class="kb__preis">{{ bild.preise ? `${buchstabe[s]} = ${bild.preise[s]}` : `${buchstabe[s]} Franken` }}</b>
        </div>
        <div v-if="raus" class="kb__regal" role="group" :aria-label="`Regal: ${w.viele}`">
          <button v-for="i in REGAL" :key="i" type="button" class="kb__stueck" :class="{ 'kb__stueck--fort': fort(s * 10 + i - 1) }" :disabled="fort(s * 10 + i - 1)" :data-ziel="`w${s * 10 + i - 1}`" :aria-label="`${w.eins} in den Korb legen`" @pointerdown="emit('greif', $event, s * 10 + i - 1)" @click="emit('tippe', s * 10 + i - 1)"><WareBild :bild="w.bild" /></button>
        </div>
      </div>
    </div>
    <template v-if="!nurSchilder">
      <div v-if="!bild.ohneKorb" class="kb__korb" :class="{ 'kb__korb--ueber': ueber === 'korb' }" :data-ziel="raus ? 'korb' : undefined">
        <div v-for="(w, s) in bild.waren" :key="s" class="kb__reihe">
          <TransitionGroup name="kb">
            <button v-for="i in bild.korb[s]" :key="i" class="kb__drin" type="button" :disabled="!raus" :aria-label="raus ? `${w.eins} zurücklegen` : w.eins" @click="emit('weg', s)"><WareBild :bild="w.bild" /></button>
          </TransitionGroup>
        </div>
      </div>
      <p class="kb__fuss">
        <span v-if="bild.zusatz" class="kb__zusatz">{{ bild.zusatz }}</span>
        <b class="kb__term">{{ bild.term || '\u00a0' }}</b>
        <span v-if="betrag" class="kb__zusatz">Jetzt: {{ betrag }}</span>
      </p>
    </template>
  </div>
</template>

<style scoped>
.kb { --w: var(--ware, 46px); display: grid; gap: 12px; width: 100%; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.kb__schilder { display: grid; grid-template-columns: repeat(2, minmax(0, 300px)); justify-content: center; gap: 12px 20px; }
.kb__sorte { display: grid; align-content: start; justify-items: center; gap: 8px; }
.kb__schild { box-sizing: border-box; display: flex; justify-content: center; align-items: center; gap: 10px; min-height: 52px; padding: 4px 16px 4px 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); }
.kb__bild { width: var(--w); height: var(--w); }
.kb__preis { min-width: 76px; text-align: center; white-space: nowrap; font-size: var(--kb-schrift, 21px); font-weight: 800; color: var(--aufg-gold-text); }
.kb__dreh { width: 44px; height: 44px; padding: 0; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--aufg-gold-hinter); color: inherit; font: inherit; font-size: 26px; line-height: 1; font-weight: 800; cursor: pointer; }
.kb__dreh:disabled { opacity: 0.4; cursor: default; }
.kb__regal { display: grid; grid-template-columns: repeat(6, minmax(0, 46px)); }
.kb__stueck { height: 46px; padding: 3px; border: 0; background: none; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.kb__stueck--fort { opacity: 0.15; cursor: default; }
/* Der Korb hat eine Reihe pro Sorte und ist immer gleich gross */
.kb__korb { box-sizing: border-box; display: grid; gap: 4px; width: min(100%, calc(var(--w) * 6 + 60px)); margin: 0 auto; padding: 10px 16px; border: 3px solid var(--aufg-gold-rand); border-top-style: dashed; border-radius: 10px 10px 26px 26px; background: var(--st-tafel); }
.kb__korb--ueber { border-color: var(--aufg-gold-1); }
.kb__reihe { display: flex; justify-content: center; gap: 4px; height: var(--w); }
.kb__drin { flex: none; width: var(--w); height: var(--w); padding: 0; border: 0; background: none; }
.kb__drin:enabled { cursor: pointer; }
.kb__fuss { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 18px; margin: 0; }
.kb__term { font-size: var(--kb-term, 30px); line-height: 1.3; font-weight: 800; }
.kb__zusatz { padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 18px; font-size: var(--kb-klein, 19px); line-height: 1.7; font-weight: 800; color: var(--aufg-gold-text); }
.kb-enter-active { transition: transform 0.3s ease-out, opacity 0.3s; }
.kb-leave-active { display: none; }
.kb-enter-from { opacity: 0; transform: translateY(-26px); }
.kb--still .kb-enter-active { transition: none; }
@media (max-width: 760px) {
  .kb { --w: 30px; gap: 7px; }
  .kb__schilder { gap: 8px; }
  .kb__sorte { gap: 4px; }
  .kb__schild { min-height: 42px; gap: 6px; padding: 2px 10px 2px 6px; }
  .kb__preis { min-width: 54px; font-size: 17px; }
  /* Beim Einstellen steht der Preis über den zwei Knöpfen */
  .kb__schild:has(.kb__dreh) { flex-wrap: wrap; gap: 2px 8px; width: 100%; padding: 4px 2px; }
  .kb__schild:has(.kb__dreh) .kb__preis { order: -1; width: 100%; }
  .kb__schild:has(.kb__dreh) .kb__bild { display: none; }
  .kb__dreh { width: 42px; height: 42px; }
  .kb__regal { grid-template-columns: repeat(3, minmax(0, 46px)); justify-content: center; width: 100%; }
  .kb__stueck { height: 40px; padding: 3px 6px; }
  .kb__korb { padding: 6px 10px; }
  .kb__term { font-size: 24px; }
  .kb__zusatz { font-size: 16px; }
}
@media (max-width: 380px) {
  .kb__schilder { gap: 6px; }
  .kb__schild { gap: 3px; padding: 2px 4px; }
  .kb__schild .kb__bild { width: 20px; height: 20px; }
  .kb__preis { min-width: 0; font-size: 15px; }
  .kb__dreh { width: 38px; }
}
@media (prefers-reduced-motion: reduce) { .kb-enter-active { transition: none; } }
</style>
