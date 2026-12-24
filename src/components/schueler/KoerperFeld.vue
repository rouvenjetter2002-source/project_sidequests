<script setup lang="ts">
/* Quader aus Würfeln, schräg von vorne gesehen. Die Länge geht nach rechts, die Breite nach hinten.
   Am Ende sieht man die letzte Scheibe mit ihren Würfeln. Eine leere Kiste lässt sich mit Scheiben füllen. */
import { computed } from 'vue'
import type { KoerperBild } from '../../api/lernenSek2L4Raum'

const props = defineProps<{ bild: KoerperBild; still?: boolean; /** Scheiben in der Kiste lassen sich dazulegen und herausnehmen */ aktiv?: boolean; ueber?: boolean; /** Nur der Körper, ohne Masse und Rand (Scheibe in der Hand) */ ohneSchrift?: boolean }>()
const emit = defineEmits<{ greif: [e: PointerEvent]; dazu: []; weg: [] }>()

const U = 30, DX = 0.5, DY = 0.36
type P = [number, number, number]
/** x: nach rechts, t: nach hinten, y: nach oben */
const ort = ([x, t, y]: P): [number, number] => [+((x + DX * t) * U).toFixed(2), +(-(y + DY * t) * U).toFixed(2)]
const flaeche = (...l: P[]) => `M${l.map((p) => ort(p).join(' ')).join('L')}Z`
const linie = (a: P, b: P) => `M${ort(a).join(' ')}L${ort(b).join(' ')}`
interface Kasten { vorne: string; deckel: string; seite: string; linien: string }
/** Ein Quader ab dieser Ecke (vorne unten): n lang, b breit, h hoch */
function kasten([x, t, y]: P, n: number, b: number, h: number, alle: boolean): Kasten {
  const l: string[] = [], X = x + n, T = t + b, Y = y + h
  for (let i = 1; i < b; i++) l.push(linie([X, t + i, y], [X, t + i, Y]))
  for (let i = 1; i < h; i++) l.push(linie([X, t, y + i], [X, T, y + i]))
  if (alle) {
    for (let i = 1; i < b; i++) l.push(linie([x, t + i, Y], [X, t + i, Y]))
    for (let i = 1; i < h; i++) l.push(linie([x, t, y + i], [X, t, y + i]))
    for (let i = 1; i < n; i++) l.push(linie([x + i, t, y], [x + i, t, Y]), linie([x + i, t, Y], [x + i, T, Y]))
  }
  return { vorne: flaeche([x, t, y], [X, t, y], [X, t, Y], [x, t, Y]), deckel: flaeche([x, t, Y], [X, t, Y], [X, T, Y], [x, T, Y]), seite: flaeche([X, t, y], [X, T, y], [X, T, Y], [X, t, Y]), linien: l.join('') }
}
interface Text { x: number; y: number; t: string }
const plan = computed(() => {
  const k = props.bild, n = k.n, [A, B] = k.teile, voll = k.scheiben === undefined, schrift: Text[] = [], namen: Text[] = []
  const mass = (p: P, dx: number, dy: number, t: string) => { const [x, y] = ort(p); schrift.push({ x: x + dx, y: y + dy, t }) }
  const masse = (x0: number, t0: number, y0: number, b: number, h: number, mitB: boolean) => {
    mass([x0, t0, y0 + h / 2], -17, 0, String(h))
    if (mitB) mass([x0 + n, t0 + b / 2, y0], 15, 13, String(b))
  }
  const ecke: P[] = [[0, 0, 0]]
  if (B) ecke.push(k.neben ? [n + DX * Math.max(A.b, k.feldMass?.b ?? 0) * 0.75 + 1.4, 0, 0] : [0, A.b - B.b, A.h])
  const kaesten = voll ? k.teile.map((q, i) => ({ ...kasten(ecke[i], n, q.b, q.h, !!k.alle), art: i ? 'b' : 'a' })) : []
  k.teile.forEach((q, i) => {
    const [x, t, y] = ecke[i]
    if (i && !k.neben) {
      mass([x, t, y + q.h / 2], -17, 0, String(q.h))
      /* Die Breite steht an der freien Kante hinten: Vorne wäre sie auf dem unteren Quader */
      mass([x, t + q.b / 2, y + q.h], -13, -11, String(q.b))
    } else masse(x, t, y, q.b, q.h, true)
    if (!i || k.neben) mass([x + n / 2, t, y], 0, 19, k.zahl ? String(n) : k.L)
    if (q.text && voll) { const [nx, ny] = ort([x + (n - (k.weg ?? 0)) / 2, t, y + q.h / 2]); namen.push({ x: nx, y: ny, t: q.text }) }
  })
  /* Fehlender Würfel an der Ecke vorne rechts: Man sieht die drei Wände der Lücke */
  const w = k.weg ?? 0, x = n - w, y = A.h - w, wand: string[] = []
  for (let i = 1; i < w; i++) wand.push(linie([x + i, w, y], [x + i, w, A.h]), linie([x, w, y + i], [n, w, y + i]), linie([x + i, 0, y], [x + i, w, y]), linie([x, i, y], [n, i, y]), linie([x, i, y], [x, i, A.h]), linie([x, 0, y + i], [x, w, y + i]))
  const luecke = w ? { hinten: flaeche([x, w, y], [n, w, y], [n, w, A.h], [x, w, A.h]), wand: flaeche([x, 0, y], [x, w, y], [x, w, A.h], [x, 0, A.h]), boden: flaeche([x, 0, y], [n, 0, y], [n, w, y], [x, w, y]), linien: wand.join('') } : null
  /* Kiste ohne Deckel: hintere Kanten gestrichelt, vordere durchgezogen */
  const c = (x1: number, t: number, y1: number): P => [x1 * n, t * A.b, y1 * A.h]
  const kiste = voll ? null : {
    hinten: [linie(c(0, 1, 0), c(1, 1, 0)), linie(c(0, 1, 0), c(0, 1, 1)), linie(c(0, 0, 0), c(0, 1, 0))].join(''),
    vorne: [linie(c(0, 0, 0), c(1, 0, 0)), linie(c(1, 0, 0), c(1, 1, 0)), linie(c(0, 0, 1), c(1, 0, 1)), linie(c(1, 0, 1), c(1, 1, 1)), linie(c(0, 1, 1), c(1, 1, 1)), linie(c(0, 0, 1), c(0, 1, 1)), linie(c(0, 0, 0), c(0, 0, 1)), linie(c(1, 0, 0), c(1, 0, 1)), linie(c(1, 1, 0), c(1, 1, 1))].join(''),
    fang: `${flaeche(c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(1, 1, 1), c(0, 1, 1), c(0, 0, 1))}`,
  }
  const inKiste = Array.from({ length: k.scheiben ?? 0 }, (_, i) => kasten([i, 0, 0], 1, A.b, A.h, true))
  const lx = n + DX * A.b + 1, lose = k.lose ? kasten([lx, 0, 0], 1, A.b, A.h, true) : null
  /* Zeichenfläche */
  const pb = Math.max(A.b, k.feldMass?.b ?? 0), ph = Math.max(A.h, k.feldMass?.h ?? 0), letzte = ecke.at(-1)!, lb = B && k.neben ? Math.max(B.b, pb) : pb
  const breit = Math.max((k.neben ? letzte[0] : 0) + n + DX * lb, lose ? lx + 1 + DX * A.b : 0, ...k.teile.map((q, i) => ecke[i][0] + n + DX * (ecke[i][1] + q.b)))
  const hoch = Math.max(ph + DY * pb, ...k.teile.map((q, i) => ecke[i][2] + q.h + DY * (ecke[i][1] + q.b)))
  return { kaesten, schrift: schrift.filter((s) => s.t), namen, luecke, kiste, inKiste, lose, ende: k.hell ? kaesten[0]?.seite : undefined, x: breit * U + 66, y: hoch * U, gross: Math.min(1.35, Math.max(1, (hoch * U + 66) / 260, (breit * U + 66) / 330)) }
})
const greifbar = computed(() => props.aktiv && !!plan.value.kiste)
</script>

<template>
  <div class="kf" :class="{ 'kf--still': still }">
    <p v-if="bild.term || bild.wert" class="kf__kopf"><b v-if="bild.term" class="kf__term">{{ bild.term }}</b><span v-if="bild.wert" class="kf__wert">{{ bild.wert }}</span></p>
    <svg class="kf__bild" :viewBox="ohneSchrift ? `0 ${-plan.y} ${plan.x - 66} ${plan.y}` : `-34 ${-plan.y - 30} ${plan.x} ${plan.y + 66}`" :class="{ 'kf__bild--voll': ohneSchrift }" :style="{ '--vb': plan.x, '--vh': plan.y + 66, '--gross': plan.gross }" role="group" aria-label="Quader aus Würfeln">
      <path v-if="plan.kiste" class="kf__hinten" :d="plan.kiste.hinten" />
      <g v-for="(q, i) in plan.kaesten" :key="`k${i}`" :class="`kf__quader--${q.art}`"><path class="kf__deckel" :d="q.deckel" /><path class="kf__vorne" :d="q.vorne" /><path class="kf__seite" :d="q.seite" /><path class="kf__linien" :d="q.linien" /></g>
      <g v-if="plan.luecke" class="kf__luecke"><path class="kf__hell" :d="plan.luecke.hinten" /><path class="kf__dunkel" :d="plan.luecke.wand" /><path class="kf__boden" :d="plan.luecke.boden" /><path class="kf__linien" :d="plan.luecke.linien" /></g>
      <path v-if="plan.ende" class="kf__ende" :d="plan.ende" />
      <g v-for="(q, i) in plan.inKiste" :key="`s${i}`" class="kf__quader--a kf__rein"><path class="kf__deckel" :d="q.deckel" /><path class="kf__vorne" :d="q.vorne" /><path class="kf__seite" :d="q.seite" /><path class="kf__linien" :d="q.linien" /></g>
      <template v-if="plan.kiste">
        <path class="kf__kante" :class="{ 'kf__kante--ueber': ueber }" :d="plan.kiste.vorne" />
        <path v-if="greifbar" class="kf__fang" :d="plan.kiste.fang" data-ziel="kiste" role="button" tabindex="0" :aria-label="`Kiste mit ${bild.scheiben} Scheiben. Antippen nimmt eine Scheibe heraus.`" @click="emit('weg')" @keydown.enter.prevent="emit('weg')" />
      </template>
      <g v-if="plan.lose" class="kf__quader--a" :class="{ kf__griff: greifbar }" :role="greifbar ? 'button' : undefined" :tabindex="greifbar ? 0 : undefined" aria-label="Eine Scheibe in die Kiste legen" @pointerdown="greifbar && emit('greif', $event)" @click="greifbar && emit('dazu')" @keydown.enter.prevent="greifbar && emit('dazu')"><path class="kf__deckel" :d="plan.lose.deckel" /><path class="kf__vorne" :d="plan.lose.vorne" /><path class="kf__seite" :d="plan.lose.seite" /><path class="kf__linien" :d="plan.lose.linien" /></g>
      <text v-for="(s, i) in ohneSchrift ? [] : plan.schrift" :key="`t${i}`" class="kf__text" :x="s.x" :y="s.y">{{ s.t }}</text>
      <text v-for="(s, i) in plan.namen" :key="`n${i}`" class="kf__name" :x="s.x" :y="s.y">{{ s.t }}</text>
    </svg>
  </div>
</template>

<style scoped>
.kf { display: grid; justify-items: center; gap: 6px; width: 100%; }
.kf__kopf { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 16px; margin: 0; }
.kf__term { font-size: var(--ff-term, 24px); line-height: 1.3; color: var(--aufg-frage-text); }
.kf__wert { padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 18px; font-size: var(--ff-wert, 19px); line-height: 1.6; font-weight: 800; color: var(--aufg-gold-text); }
.kf__bild { display: block; width: min(100%, var(--vb) * var(--ff-mass, 1.5px), var(--ff-hoch, 270px) * var(--vb) / var(--vh)); height: auto; overflow: visible; user-select: none; -webkit-user-select: none; }
.kf__bild--voll { width: 100%; }
.kf__quader--a { --v: var(--aufg-antwort-a-2); --d: var(--aufg-antwort-a-1); --s: var(--aufg-antwort-a-kante); }
.kf__quader--b { --v: var(--aufg-antwort-b-2); --d: var(--aufg-antwort-b-1); --s: var(--aufg-antwort-b-kante); }
.kf path { stroke: var(--st-tafel); stroke-width: 1.8; stroke-linejoin: round; }
.kf .kf__vorne { fill: var(--v); }
.kf .kf__deckel { fill: var(--d); }
.kf .kf__seite { fill: var(--s); }
.kf .kf__linien { fill: none; stroke-width: 1.4; }
.kf .kf__hell { fill: var(--aufg-antwort-a-2); }
.kf .kf__dunkel { fill: var(--aufg-antwort-a-kante); }
.kf .kf__boden { fill: var(--aufg-antwort-a-1); }
.kf .kf__ende { fill: none; stroke: var(--aufg-gold-1); stroke-width: 5; }
.kf .kf__hinten { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2; stroke-dasharray: 6 6; opacity: 0.6; }
.kf .kf__kante { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; pointer-events: none; }
.kf .kf__kante--ueber { stroke: var(--aufg-gold-1); stroke-width: 4; }
.kf .kf__fang { fill: transparent; stroke: none; cursor: pointer; outline: none; }
.kf .kf__fang:focus-visible { stroke: var(--aufg-gold-1); stroke-width: 3; }
.kf__griff { cursor: grab; touch-action: none; outline: none; }
.kf__griff:hover, .kf__griff:focus-visible { filter: brightness(1.12); }
.kf__rein { animation: kf-rein 0.35s ease-out backwards; }
/* Hohe und lange Bilder sind kleiner gezeichnet, die Zahlen bleiben gleich gut lesbar */
.kf__text { font-size: calc(22px * var(--gross, 1)); font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-gold-text); font-variant-numeric: tabular-nums; }
.kf__name { font-size: 24px; font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-frage-text); pointer-events: none; }
.kf--still * { animation: none; }
@keyframes kf-rein { from { opacity: 0; transform: translateX(60px); } }
/* Gedruckt: helle Flächen (spart Tinte), damit die Zahlen auch in Schwarzweiss lesbar sind */
@media print {
  .kf__quader--a { --v: color-mix(in srgb, var(--aufg-antwort-a-2) 38%, var(--st-tafel)); --d: color-mix(in srgb, var(--aufg-antwort-a-2) 18%, var(--st-tafel)); --s: color-mix(in srgb, var(--aufg-antwort-a-2) 60%, var(--st-tafel)); }
  .kf path { stroke: var(--aufg-frage-text); }
}
@media print { .kf path { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) { .kf__bild { --ff-hoch: 200px; } .kf__text { font-size: calc(25px * var(--gross, 1)); } .kf__term { font-size: 20px; } .kf__wert { font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .kf * { animation: none; } }
</style>
