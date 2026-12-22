<script setup lang="ts">
/* Latten auf einem Massstab: Am gelben Griff ziehen ändert n, alle langen Bretter wachsen gleich mit. Eine oder mehrere Latten übereinander, mit ihrem Term darüber. */
import { computed, ref } from 'vue'
import type { Brett } from '../../api/lernenL4'

const props = defineProps<{ latten: { bretter: Brett[]; term?: string }[]; nMax: number; bis: number; an: boolean; /** gelbe Marke auf dem Massstab */ ziel?: number }>()
const n = defineModel<number>({ required: true })
const teil = (cm: number) => `${(cm / props.bis) * 100}%`
const striche = computed(() => Array.from({ length: props.bis + 1 }, (_, i) => i))
/** Gleiche Stücke behalten ihren Schlüssel: Wird eine Latte geordnet, rutschen die Bretter sichtbar an ihren Platz */
const mitSchluessel = (l: Brett[]) => { const z: Record<number, number> = {}; return l.map((b) => ({ b, k: `${b}-${(z[b] = (z[b] ?? 0) + 1)}` })) }
/** Der Griff sitzt am Ende des ersten langen Bretts der obersten Latte */
const vor = computed(() => { const l = props.latten[0].bretter; return l.slice(0, l.indexOf(0)).reduce((a, b) => a + b, 0) })
const strecke = ref<HTMLElement>()
const zieht = ref(false)
function setze(x: number) { n.value = Math.max(1, Math.min(props.nMax, x)) }
function greif(e: PointerEvent) { if (!props.an) return; zieht.value = true; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }
function schieb(e: PointerEvent) {
  const r = strecke.value?.getBoundingClientRect()
  if (zieht.value && r) setze(Math.round(((e.clientX - r.left) / r.width) * props.bis) - vor.value)
}
function taste(e: KeyboardEvent) {
  const schritt = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0
  if (schritt && props.an) { e.preventDefault(); setze(n.value + schritt) }
}
</script>

<template>
  <div class="lg">
    <p class="lg__n">n = <b>{{ n }}</b></p>
    <div ref="strecke" class="lg__strecke" :class="{ 'lg__strecke--zieht': zieht }">
      <div v-for="(l, i) in latten" :key="i" class="lg__zeile">
        <p v-if="l.term" class="lg__term">{{ l.term }}</p>
        <TransitionGroup tag="div" name="lg-ordnen" class="lg__latte">
          <span v-for="x in mitSchluessel(l.bretter)" :key="x.k" class="st-brett" :class="x.b ? 'st-brett--kurz' : 'st-brett--lang'" :style="{ width: teil(x.b || n) }"><i /><b v-if="x.b || n > 1">{{ x.b || 'n' }}</b></span>
        </TransitionGroup>
      </div>
      <button
        type="button" class="lg__griff" :class="{ 'lg__griff--term': latten[0].term }" :style="{ left: teil(vor + n) }" :disabled="!an" role="slider" aria-label="Länge n in Zentimetern" :aria-valuemin="1" :aria-valuemax="nMax" :aria-valuenow="n"
        @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="taste"
      ><i /></button>
      <div class="lg__stab" aria-hidden="true">
        <i v-for="x in striche" :key="x" :class="{ 'lg__fuenf': x % 5 === 0 }" :style="{ left: teil(x) }"><span v-if="x % 5 === 0">{{ x }}</span></i>
        <em v-if="ziel" :style="{ left: teil(ziel) }" />
      </div>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.lg { display: flex; flex-direction: column; gap: 12px; }
.lg__n { align-self: center; margin: 0; padding: 6px 20px; border: 2px solid var(--aufg-gold-rand); border-radius: var(--radius); background: var(--st-tafel); font-size: 22px; font-weight: 700; color: var(--aufg-frage-text); }
.lg__n b { display: inline-block; min-width: 1ch; font-weight: 800; color: var(--aufg-gold-text); }
.lg__strecke { position: relative; margin: 30px 10px 0; }
.lg__latte { display: flex; }
.lg__latte .st-brett { min-width: 0; transition: width 0.16s ease-out; }
.lg__zeile + .lg__zeile { margin-top: 10px; }
.lg__term { position: relative; z-index: 1; margin: 0 0 4px; font-size: 18px; font-weight: 800; line-height: 1.2; text-align: right; color: var(--aufg-gold-text); }
.lg__latte .lg-ordnen-move { transition: transform 0.6s ease-in-out; }
/* Griff: gelber Strich am Ende des ersten langen Bretts, mit grosser Fläche für den Finger */
.lg__griff { position: absolute; top: -34px; width: 48px; height: 96px; margin-left: -24px; padding: 0; border: 0; background: none; cursor: grab; touch-action: none; transition: left 0.16s ease-out; }
.lg__griff i { position: absolute; left: 22px; top: 30px; bottom: 0; width: 4px; border-radius: 2px; background: var(--aufg-gold-1); }
.lg__griff::before { content: '↔'; position: absolute; left: 7px; top: 0; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--aufg-gold-1); color: var(--farbe-kopf); font-size: 20px; font-weight: 800; line-height: 1; }
/* Steht der Term über der Latte, sitzt der Griff etwas höher und lässt ihm Platz */
.lg__griff--term { top: -38px; height: 126px; }
.lg__griff:disabled { opacity: 0.45; cursor: default; }
.lg__strecke--zieht .lg__griff { cursor: grabbing; }
.lg__stab { position: relative; height: 40px; margin-top: 8px; border-top: 3px solid var(--aufg-text-leise); }
.lg__stab i { position: absolute; top: 0; width: 1px; height: 6px; background: var(--aufg-text-leise); }
.lg__stab .lg__fuenf { width: 2px; height: 11px; }
.lg__stab span { position: absolute; top: 13px; left: 50%; transform: translateX(-50%); font-size: 15px; font-style: normal; font-weight: 700; color: var(--aufg-text-leise); }
.lg__stab em { position: absolute; top: -76px; width: 0; height: 84px; border-left: 3px dashed var(--aufg-gold-1); }
@media (prefers-reduced-motion: reduce) { .lg__latte .st-brett, .lg__griff, .lg-ordnen-move { transition: none; } }
</style>
