<script setup lang="ts">
/* Die Folge zu den Plättchen-Aufgaben, im selben Kasten wie die Hölzchen-Folge (HoelzchenFolge.vue). Kein v-html. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { PlaettchenFigurBild, PlaettchenReihen } from '../../api/types'

const props = defineProps<{ folge: PlaettchenReihen }>()
const SP = 14
const R = SP * 0.38
const LUECKE = 8

interface Punkt { x: number; y: number; art: 'fest' | 'zusatz' | 'fehlt' }
function zeichne(f: PlaettchenFigurBild): { punkte: Punkt[]; breite: number; hoehe: number } {
  const punkte: Punkt[] = []
  let x = 0
  let hoehe = 0
  const block = (spalten: number, zeilen: number, art: Punkt['art'] = 'fest') => {
    for (let j = 0; j < spalten; j++) for (let i = 0; i < zeilen; i++) punkte.push({ x: x + j * SP + SP / 2, y: i * SP + SP / 2, art })
    x += spalten * SP
    hoehe = Math.max(hoehe, zeilen * SP)
  }
  if (f.gruppen !== undefined) {
    for (let g = 0; g < f.gruppen; g++) { block(1, f.je ?? 1); x += 3 }
  } else {
    const s = f.seite ?? 0
    for (let q = 0; q < (f.quadrate ?? 1); q++) {
      if (q > 0) x += LUECKE
      block(s, s)
      if (q === 0 && f.zusatz) block(f.zusatz, s, 'zusatz')
    }
  }
  const c = f.einzeln ?? 0
  if (c > 0) {
    /* Einzelne Plättchen stehen unten daneben, in anderer Farbe: so verwechselt man sie nicht mit dem Quadrat */
    x += LUECKE
    const zeilen = Math.min(c, 2)
    hoehe = Math.max(hoehe, zeilen * SP)
    for (let i = 0; i < c; i++) punkte.push({ x: x + Math.floor(i / zeilen) * SP + SP / 2, y: hoehe - (i % zeilen) * SP - SP / 2, art: 'zusatz' })
    x += Math.ceil(c / zeilen) * SP
  }
  /* Fehlende Plättchen: die letzten bleiben als gestrichelte Kreise stehen */
  if (c < 0) for (let i = punkte.length + c; i < punkte.length; i++) if (punkte[i]) punkte[i].art = 'fehlt'
  return { punkte, breite: Math.max(x, SP), hoehe: Math.max(hoehe, SP) }
}
const reihen = computed(() => props.folge.reihen.map((r) => ({ titel: r.titel, figuren: r.figuren.map((f) => ({ f, bild: f.zahl === undefined ? zeichne(f) : null })) })))
/* Alle Figuren im gleichen Massstab, so gross wie der Platz es erlaubt (wie bei den Hölzchen). Wird es zu klein, brechen die Reihen um. */
const platz = ref<HTMLElement | null>(null)
const breite = ref(0)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  if (!platz.value) return
  breite.value = platz.value.clientWidth
  if (typeof ResizeObserver === 'undefined') return
  beobachter = new ResizeObserver(() => { breite.value = platz.value?.clientWidth ?? 0 })
  beobachter.observe(platz.value)
})
onBeforeUnmount(() => beobachter?.disconnect())
const skala = computed(() => {
  if (!breite.value) return 1
  const handy = breite.value < 500
  const bedarf = Math.max(...reihen.value.map((r) => r.figuren.reduce((s, e) => s + Math.max((e.bild?.breite ?? 56) + 4, handy ? 46 : 60), 0) + (r.figuren.length - 1) * (handy ? 12 : 34)))
  return Math.min(1.15, Math.max(0.55, (breite.value - 30) / bedarf))
})
const beschreibung = (f: PlaettchenFigurBild) => {
  if (f.gruppen !== undefined) return `${f.name}: ${f.gruppen} Gruppen mit je ${f.je} Plättchen${f.einzeln ? ` und ${f.einzeln} einzelne` : ''}`
  const q = (f.quadrate ?? 1) === 1 ? 'ein Quadrat' : `${f.quadrate} Quadrate`
  const c = f.einzeln ?? 0
  return `${f.name}: ${q} mit ${f.seite} Plättchen pro Seite${f.zusatz ? ` und ${f.zusatz} Zusatzreihen` : ''}${c > 0 ? `, dazu ${c} einzelne` : c < 0 ? `, es fehlen ${-c}` : ''}`
}
</script>

<template>
  <section ref="platz" class="folge" aria-label="Die Figurenfolge">
    <h4 class="folge__kopf">So sieht die Folge aus</h4>
    <div v-for="(r, i) in reihen" :key="i" class="folge__reihe">
      <p v-if="r.titel" class="folge__titel">{{ r.titel }}</p>
      <ul class="folge__liste">
        <li v-for="e in r.figuren" :key="e.f.name" class="folge__figur">
          <span v-if="e.bild" class="folge__bild">
            <svg role="img" :aria-label="beschreibung(e.f)" :viewBox="`-2 -2 ${e.bild.breite + 4} ${e.bild.hoehe + 4}`" :width="(e.bild.breite + 4) * skala" :height="(e.bild.hoehe + 4) * skala" class="folge__svg">
              <circle v-for="(p, k) in e.bild.punkte" :key="k" :cx="p.x" :cy="p.y" :r="R" class="folge__p" :class="`folge__p--${p.art}`" />
            </svg>
          </span>
          <span v-else class="folge__bild"><span class="folge__chip" :class="{ 'folge__chip--frage': e.f.zahl === null || e.f.gesucht }">{{ e.f.zahl ?? '?' }}</span></span>
          <span class="folge__name">{{ e.f.name }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.folge { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 14px; border-radius: 16px; background: var(--aufg-faerbe-leer); }
.folge__kopf { margin: 0; font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.folge__reihe { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 100%; }
.folge__titel { margin: 0; font-size: 16px; font-weight: 700; color: var(--aufg-frage-text); }
.folge__liste { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 12px 34px; list-style: none; margin: 0; padding: 0; }
.folge__figur { display: flex; flex-direction: column; align-items: center; gap: 6px; max-width: 100%; }
.folge__bild { display: flex; align-items: flex-end; justify-content: center; min-height: 40px; max-width: 100%; }
.folge__svg { max-width: 100%; height: auto; }
.folge__p { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-gold-rand); stroke-width: 1.2; }
.folge__p--zusatz { fill: var(--aufg-gold-1); }
.folge__p--fehlt { fill: transparent; stroke: var(--aufg-text-klein); stroke-dasharray: 2 2; }
.folge__chip { display: grid; place-items: center; min-width: 60px; height: 48px; padding: 0 10px; border-radius: 12px; background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-chip-rand); color: var(--aufg-chip-akzent); font-size: 26px; font-weight: 700; }
.folge__chip--frage { background: transparent; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); }
.folge__name { font-size: 16px; font-weight: 700; white-space: nowrap; color: var(--aufg-text-klein); }
@media (max-width: 760px) { .folge__liste { gap: 10px 16px; } .folge__name { font-size: 13px; } }
</style>
