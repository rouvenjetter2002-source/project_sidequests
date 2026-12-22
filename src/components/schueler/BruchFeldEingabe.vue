<script setup lang="ts">
/* Der Bruch zum Schreiben (zwei Felder) oder zum Legen (zwei Zahlenkarten). Wert: «Zähler|Nenner». */
import { computed, nextTick, onMounted, ref } from 'vue'
import type { BruchFeld } from '../../api/erklaerungBruch1'

const props = defineProps<{ feld: BruchFeld; wert: string; gesperrt: boolean; falsch: boolean }>()
const emit = defineEmits<{ aendern: [wert: string]; pruefen: [] }>()
const teile = computed(() => { const [z = '', n = ''] = props.wert.split('|'); return { z, n } })
const fest = (wo: 'z' | 'n') => typeof props.feld[wo] === 'number'
const text = (wo: 'z' | 'n') => (fest(wo) ? String(props.feld[wo]) : teile.value[wo])
const melden = (z: string, n: string) => emit('aendern', z || n ? `${z}|${n}` : '')
function tippen(wo: 'z' | 'n', e: Event) {
  const feld = e.target as HTMLInputElement
  const x = feld.value.replace(/\D/g, '').slice(0, 3)
  feld.value = x
  melden(wo === 'z' ? x : text('z'), wo === 'n' ? x : text('n'))
}
/* Legen: Die erste Karte ist schon in der Hand. Tippt das Kind auf ein Feld, kommt sie dorthin, die andere ins freie Feld */
const hand = ref(0)
const liegt = computed(() => !!teile.value.z)
function legen(wo: 'z' | 'n') {
  const l = props.feld.legen
  if (!l || props.gesperrt) return
  const a = String(l[hand.value]), b = String(l[1 - hand.value])
  melden(wo === 'z' ? a : b, wo === 'n' ? a : b)
}
function karteNehmen(i: number) { hand.value = i; if (liegt.value) emit('aendern', '') }
const erstes = ref<HTMLInputElement[]>([])
onMounted(() => nextTick(() => erstes.value[0]?.focus({ preventScroll: true })))
</script>

<template>
  <div class="bf">
    <div v-if="feld.legen" class="bf-karten" role="group" aria-label="Zahlenkarten">
      <button v-for="(x, i) in feld.legen" :key="x" type="button" class="bf-karte" :class="{ 'bf-karte--hand': hand === i && !liegt, 'bf-karte--liegt': liegt }" :disabled="gesperrt" :aria-pressed="hand === i" @click="karteNehmen(i)">{{ x }}</button>
    </div>
    <div class="bf-bruch" :class="{ 'bf-bruch--falsch': falsch }" role="group" aria-label="Bruch">
      <template v-for="wo in (['z', 'n'] as const)" :key="wo">
        <span v-if="wo === 'n'" class="bf-strich" />
        <button v-if="feld.legen" type="button" class="bf-platz" :class="{ 'bf-platz--voll': teile[wo] }" :data-platz="wo" :disabled="gesperrt" :aria-label="wo === 'z' ? 'Feld über dem Strich' : 'Feld unter dem Strich'" @click="legen(wo)"><b v-if="teile[wo]" :key="teile[wo]" class="bf-faellt">{{ teile[wo] }}</b></button>
        <b v-else-if="fest(wo)" class="bf-platz bf-platz--fest">{{ text(wo) }}</b>
        <span v-else-if="feld[wo] === 'leer'" class="bf-platz bf-platz--leer" />
        <input v-else ref="erstes" class="st-eingabe bf-ein" :value="teile[wo]" type="text" inputmode="numeric" autocomplete="off" maxlength="3" :disabled="gesperrt" :data-platz="wo" :aria-label="wo === 'z' ? 'Zahl über dem Strich' : 'Zahl unter dem Strich'" @input="tippen(wo, $event)" @keydown.enter="emit('pruefen')" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.bf { display: flex; align-items: center; gap: 22px; }
.bf-karten { display: flex; gap: 10px; }
.bf-karte { min-width: 56px; height: 60px; padding: 0 10px; font: inherit; font-size: 26px; font-weight: 800; color: var(--aufg-knopf-text); background: var(--aufg-antwort-a-1); border: 0; border-radius: 12px; box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); cursor: pointer; transition: opacity 0.3s, transform 0.2s; }
.bf-karte--hand { outline: 3px solid var(--aufg-gold-1); outline-offset: 3px; transform: translateY(-5px); }
.bf-karte--liegt { opacity: 0.3; }
.bf-bruch { display: inline-flex; flex-direction: column; align-items: center; gap: 6px; }
.bf-strich { width: 78px; height: 4px; border-radius: 2px; background: var(--aufg-frage-text); }
.bf-platz { display: grid; place-items: center; box-sizing: border-box; width: 66px; height: 48px; padding: 0; font: inherit; font-size: 26px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: 3px dashed var(--aufg-gold-rand); border-radius: 12px; cursor: pointer; }
.bf-platz--voll { border-style: solid; }
.bf-platz--fest { border-color: transparent; background: none; cursor: default; }
.bf-platz--leer { border-color: var(--aufg-chip-rand); opacity: 0.6; cursor: default; }
.bf-ein.st-eingabe { width: 66px; height: 48px; margin: 0; }
.bf-bruch--falsch { animation: st-wackeln 0.45s ease-in-out; }
.bf-faellt { animation: bf-faellt 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
@keyframes bf-faellt { from { opacity: 0; transform: translateX(-60px); } }
@media (max-width: 600px) { .bf { gap: 14px; } .bf-karte { min-width: 46px; } }
@media (prefers-reduced-motion: reduce) { .bf * { animation: none !important; transition: none !important; } }
</style>
