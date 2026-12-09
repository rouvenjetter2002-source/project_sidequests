<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { QuizPodestPlatz, QuizTeilnehmer } from '../../api'
import QuizKindKachel from './QuizKindKachel.vue'

/* Das Podest am Ende des Live-Quiz: die Plätze erscheinen nacheinander (3, 2, 1), beim ersten Platz regnet Konfetti, die Coins zählen hoch. Ohne Ton. */
const props = defineProps<{
  podest: QuizPodestPlatz[]
  teilnehmer: QuizTeilnehmer[]
  /** Alle Kinder mit Platz, nach Punkten geordnet (für «Alle anderen») */
  uebrige: (QuizTeilnehmer & { platz: number })[]
}>()

const leiseModus = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* Links Platz 2, Mitte Platz 1, rechts Platz 3. Gibt es keinen Platz, bleibt die Stufe leer. */
const spalten = computed(() =>
  [2, 1, 3].map((platz) => {
    const eintraege = props.podest.filter((p) => p.platz === platz)
    return {
      platz,
      coins: eintraege[0]?.coins ?? 0,
      kinder: eintraege.map((e) => ({ ...e, kind: props.teilnehmer.find((t) => t.name === e.name) })),
    }
  }),
)
/* Reihenfolge der Enthüllung: von hinten nach vorn, nur Plätze, die es gibt */
const reihenfolge = computed(() => [3, 2, 1].filter((p) => props.podest.some((e) => e.platz === p)))
const sichtbar = ref<number[]>([])
const coinsAnzeige = ref<Record<number, number>>({})
const konfetti = ref(false)
const rest = ref(leiseModus)
const timers: ReturnType<typeof setTimeout>[] = []
let raf = 0

function coinsHochzaehlen(platz: number, ziel: number) {
  if (ziel <= 0 || leiseModus) { coinsAnzeige.value = { ...coinsAnzeige.value, [platz]: ziel }; return }
  const start = performance.now()
  const schritt = (t: number) => {
    const f = Math.min(1, (t - start) / 1100)
    coinsAnzeige.value = { ...coinsAnzeige.value, [platz]: Math.round(ziel * (1 - (1 - f) ** 3)) }
    if (f < 1) raf = requestAnimationFrame(schritt)
  }
  raf = requestAnimationFrame(schritt)
}
function zeigen(platz: number) {
  sichtbar.value = [...sichtbar.value, platz]
  coinsHochzaehlen(platz, props.podest.find((e) => e.platz === platz)?.coins ?? 0)
  if (platz === 1) {
    konfetti.value = !leiseModus
    timers.push(setTimeout(() => { rest.value = true }, leiseModus ? 0 : 1200))
  }
}
onMounted(() => {
  if (props.podest.length === 0) { rest.value = true; return }
  reihenfolge.value.forEach((platz, i) => timers.push(setTimeout(() => zeigen(platz), leiseModus ? 0 : 900 + i * 2600)))
  if (!reihenfolge.value.includes(1)) timers.push(setTimeout(() => { rest.value = true }, leiseModus ? 0 : 900 + reihenfolge.value.length * 2600))
})
onBeforeUnmount(() => { timers.forEach(clearTimeout); cancelAnimationFrame(raf) })

/* Konfetti: feste, wiederholbare Verteilung (keine Zufallszahlen beim Rendern) */
const STUECKE = Array.from({ length: 56 }, (_, i) => {
  const a = (i * 9301 + 49297) % 233280
  const b = (i * 7919 + 1237) % 10007
  return {
    links: (a % 1000) / 10,
    farbe: (b % 360),
    dauer: 3.2 + ((a >> 3) % 25) / 10,
    verzoegerung: ((b >> 2) % 14) / 10,
    breite: 0.5 + (a % 7) / 10,
    dreh: (b % 2 ? 1 : -1) * (360 + (a % 540)),
  }
})
</script>

<template>
  <section class="pod" data-thema="schueler" aria-label="Das Podest">
    <h2 class="pod__titel">Das Podest</h2>
    <p v-if="podest.length === 0" class="pod__leer">Niemand hat Punkte geholt.</p>
    <div v-else class="pod__buehne">
      <div
        v-for="s in spalten"
        :key="s.platz"
        class="pod__spalte"
        :class="[`pod__spalte--${s.platz}`, { 'pod__spalte--da': sichtbar.includes(s.platz), 'pod__spalte--leer': s.kinder.length === 0 }]"
      >
        <div class="pod__oben">
          <ul class="pod__kinder">
            <QuizKindKachel
              v-for="k in s.kinder"
              :key="k.name"
              :name="k.name"
              :ausruestung="k.kind?.ausruestung"
              :stand="k.kind?.stand"
              :punkte="k.punkte"
              hoehe="6.2rem"
            />
          </ul>
          <p v-if="s.coins > 0" class="pod__coins"><span>+{{ coinsAnzeige[s.platz] ?? 0 }}</span> Coins</p>
        </div>
        <div class="pod__sockel"><span>{{ s.platz }}</span></div>
      </div>
    </div>

    <Transition name="pod-rest">
      <div v-if="rest && uebrige.length > 0" class="pod__rest">
        <h3>Alle anderen</h3>
        <ol aria-label="Alle anderen">
          <li v-for="t in uebrige" :key="t.id"><span class="pod__nr">{{ t.platz }}</span> {{ t.name }} <span class="pod__pkt">{{ t.punkte }}</span></li>
        </ol>
      </div>
    </Transition>
    <p v-if="rest && podest.length > 0" class="pod__hinweis">Die Coins sind den Kindern gutgeschrieben.</p>

    <div v-if="konfetti" class="pod__konfetti" aria-hidden="true">
      <i
        v-for="(k, i) in STUECKE"
        :key="i"
        :style="{ left: `${k.links}%`, background: `hsl(${k.farbe} 90% 62%)`, width: `${k.breite}rem`, height: `${k.breite * 1.6}rem`, animationDuration: `${k.dauer}s`, animationDelay: `${k.verzoegerung}s`, '--dreh': `${k.dreh}deg` }"
      />
    </div>
  </section>
</template>

<style scoped>
.pod { display: flex; flex-direction: column; align-items: center; gap: 1.4rem; width: 100%; color: #fff; }
.pod__titel { margin: 0; font-size: 3rem; text-align: center; }
.pod__leer { margin: 0; font-size: 1.6rem; opacity: 0.75; }
.pod__buehne { display: flex; align-items: flex-end; justify-content: center; gap: 1.2rem; width: 100%; }
.pod__spalte { display: flex; flex: 1 1 0; flex-direction: column; align-items: stretch; justify-content: flex-end; max-width: 30rem; }
.pod__oben { display: flex; flex-direction: column; align-items: stretch; gap: 0.7rem; padding-bottom: 0.7rem; opacity: 0; transform: translateY(5rem) scale(0.85); transition: opacity 0.5s ease, transform 0.9s cubic-bezier(0.2, 1.3, 0.4, 1); }
.pod__spalte--da .pod__oben { opacity: 1; transform: none; }
.pod__kinder { display: flex; flex-direction: column; gap: 0.7rem; margin: 0; padding: 0; list-style: none; }
.pod__coins { margin: 0; font-size: 2rem; font-weight: 800; text-align: center; color: #ffd75a; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6); }
.pod__coins span { font-variant-numeric: tabular-nums; }
.pod__sockel { display: grid; place-items: center; border-radius: 1rem 1rem 0 0; font-size: 4rem; font-weight: 800; color: rgba(20, 14, 2, 0.8); box-shadow: inset 0 3px 0 rgba(255, 255, 255, 0.5), 0 0 3rem rgba(0, 0, 0, 0.4); transition: filter 0.6s; filter: saturate(0.3) brightness(0.6); }
.pod__spalte--da .pod__sockel { filter: none; }
.pod__spalte--1 .pod__sockel { height: 14rem; background: linear-gradient(180deg, #ffe27a, #d99a14); }
.pod__spalte--2 .pod__sockel { height: 10rem; background: linear-gradient(180deg, #f2f5fa, #98a3b5); }
.pod__spalte--3 .pod__sockel { height: 7rem; background: linear-gradient(180deg, #f0b27a, #b06a2c); }
.pod__spalte--1.pod__spalte--da .pod__sockel { box-shadow: inset 0 3px 0 rgba(255, 255, 255, 0.5), 0 0 4rem rgba(255, 210, 80, 0.55); }
.pod__spalte--leer .pod__oben { display: none; }
.pod__rest { width: 100%; max-width: 60rem; }
.pod__rest h3 { margin: 0 0 0.6rem; font-size: 1.6rem; color: #b8c7e0; }
.pod__rest ol { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem 1.5rem; margin: 0; padding: 0; list-style: none; font-size: 1.5rem; }
.pod__rest li { display: flex; gap: 0.8rem; align-items: baseline; padding: 0.4rem 0.9rem; border-radius: 0.7rem; background: rgba(255, 255, 255, 0.07); }
.pod__nr { min-width: 2rem; color: #a9b8cf; font-weight: 700; }
.pod__pkt { margin-left: auto; font-weight: 700; color: #ffd75a; }
.pod__hinweis { margin: 0; font-size: 1.2rem; opacity: 0.7; }
.pod-rest-enter-active { transition: opacity 0.7s, transform 0.7s; }
.pod-rest-enter-from { opacity: 0; transform: translateY(1.2rem); }
.pod__konfetti { position: fixed; inset: 0; z-index: 60; overflow: hidden; pointer-events: none; }
.pod__konfetti i { position: absolute; top: -3rem; border-radius: 0.15rem; animation: konfetti linear both; }
@keyframes konfetti { from { transform: translateY(0) rotate(0); opacity: 1; } to { transform: translateY(115vh) rotate(var(--dreh)); opacity: 0.9; } }
@media (prefers-reduced-motion: reduce) { .pod__oben, .pod__sockel { transition: none; } }
</style>
