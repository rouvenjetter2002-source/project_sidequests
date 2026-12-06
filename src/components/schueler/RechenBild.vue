<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte beim Rechnen mit Brüchen (Level 6): grosse Zahlen, die sich bewegen.
   ganze: Eine Zahl wird zum Bruch ({3|1}).
   kehr: Zähler und Nenner tauschen den Platz, aus «:» wird «·».
   mal: Oben mal oben, unten mal unten. Pfeile zeigen, woher die Zahlen kommen.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsRechnen } from '../../api'

const props = defineProps<{ rechnen: ErklaerungsRechnen }>()

type Farbe = 'n' | 'a' | 'b' | 'g'
interface Teil {
  art: 'text' | 'linie' | 'pfad' | 'pille'
  x: number
  y: number
  x2?: number
  text?: string
  pfad?: string
  farbe: Farbe
  /** Zeit, ab der der Teil da ist */
  ein: number
  /** Er färbt sich zu dieser Zeit von «von» (Standard: weiss) in «farbe» */
  wechsel?: number
  von?: Farbe
  /** Er hüpft beim Färben ein wenig */
  puls?: boolean
  /** Er verschwindet zu dieser Zeit */
  aus?: number
  /** Er taucht mit einem Hüpfer auf */
  pop?: boolean
  /** Er wandert zu dieser Zeit um dx, dy */
  tausch?: { zeit: number; dx: number; dy: number }
  /** Er kommt von links hergeschoben */
  schieben?: { zeit: number; dx: number }
  gross?: boolean
  matt?: boolean
  marker?: boolean
  doppelt?: boolean
}

const ruhig = computed(() => {
  if (props.rechnen.ruhig) return true
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
})

const W = 340
const H = 196
const ZY = 88
const LY = 100
const NY = 142

const zahlen = computed(() => {
  const r = props.rechnen
  const alle: number[] = []
  for (const f of [r.a, r.b, r.kuerzen]) if (f) alle.push(f.z, f.n)
  if (r.szene === 'mal' && r.a && r.b) alle.push(r.a.z * r.b.z, r.a.n * r.b.n)
  if (r.ganz !== undefined) alle.push(r.ganz)
  return alle
})
const FS = computed(() => (Math.max(...zahlen.value.map((z) => String(z).length)) >= 3 ? 33 : 40))
const halb = (z: number, n: number) => Math.max(String(z).length, String(n).length) * (FS.value * 0.33) + 10

const teile = computed<Teil[]>(() => {
  const r = props.rechnen
  const t: Teil[] = []
  const bruch = (cx: number, z: number | string, n: number | string, o: { zf?: Farbe; nf?: Farbe; ein?: number; zWechsel?: number; nWechsel?: number; puls?: boolean; zTausch?: Teil['tausch']; nTausch?: Teil['tausch']; aus?: number; pop?: number; matt?: boolean } = {}) => {
    const hw = halb(Number(z) || 0, Number(n) || 0) + (String(z) === '?' ? 6 : 0)
    const ein = o.ein ?? 0.1
    t.push({ art: 'text', x: cx, y: ZY, text: String(z), farbe: o.zf ?? 'n', ein: o.pop !== undefined ? o.pop : ein, pop: o.pop !== undefined, wechsel: o.zWechsel, puls: o.puls, tausch: o.zTausch, aus: o.aus, matt: o.matt })
    t.push({ art: 'linie', x: cx - hw, x2: cx + hw, y: LY, farbe: 'n', ein, aus: o.aus, matt: o.matt })
    t.push({ art: 'text', x: cx, y: NY, text: String(n), farbe: o.nf ?? 'n', ein: o.pop !== undefined ? o.pop : ein, pop: o.pop !== undefined, wechsel: o.nWechsel, puls: o.puls, tausch: o.nTausch, aus: o.aus, matt: o.matt })
  }
  const zeichen = (x: number, s: string, ein: number, o: { aus?: number; farbe?: Farbe; pop?: boolean } = {}) =>
    t.push({ art: 'text', x, y: LY + 14, text: s, farbe: o.farbe ?? 'n', ein, aus: o.aus, pop: o.pop, gross: true })

  if (r.szene === 'ganze' && r.ganz !== undefined) {
    const g = r.ganz
    t.push({ art: 'text', x: 78, y: LY + 22, text: String(g), farbe: 'n', ein: 0.1, gross: true })
    zeichen(152, '=', 0.8)
    const cx = 248
    const hw = halb(g, 1)
    t.push({ art: 'linie', x: cx - hw, x2: cx + hw, y: LY, farbe: 'n', ein: 1.3 })
    t.push({ art: 'text', x: cx, y: ZY, text: String(g), farbe: 'a', ein: 1.3, schieben: { zeit: 1.3, dx: -170 } })
    t.push({ art: 'text', x: cx, y: NY, text: '1', farbe: 'b', ein: 2.2, pop: true, wechsel: 2.2, puls: true })
    return t
  }

  if (r.szene === 'kehr' && r.b) {
    const mitA = !!r.a
    const bx = mitA ? 214 : 170
    const dy = NY - ZY
    const zT = { zeit: 1.4, dx: -38, dy }
    const nT = { zeit: 1.4, dx: 38, dy: -dy }
    if (r.a) {
      bruch(66, r.a.z, r.a.n)
      zeichen(136, ':', 0.1, { aus: 1.5 })
      zeichen(136, '·', 1.7, { farbe: 'g', pop: true })
    }
    // vorher: Zähler oben (blau), Nenner unten (rosa). Nachher: getauscht.
    bruch(bx, r.b.z, r.b.n, { zf: 'a', nf: 'b', zWechsel: 0.9, nWechsel: 0.9, zTausch: zT, nTausch: nT })
    const hw = halb(r.b.z, r.b.n)
    t.push({ art: 'pfad', x: 0, y: 0, pfad: `M ${bx + hw + 14} ${ZY - 14} C ${bx + hw + 44} ${ZY + 4}, ${bx + hw + 44} ${NY - 24}, ${bx + hw + 14} ${NY - 6}`, farbe: 'g', ein: 1.0, marker: true, doppelt: true })
    t.push({ art: 'pille', x: bx, y: 184, text: 'Kehrbruch', farbe: 'g', ein: 2.7 })
    return t
  }

  if (r.szene === 'mal' && r.a && r.b) {
    const { a, b } = r
    const z = a.z * b.z
    const n = a.n * b.n
    const ax = 52
    const bx = 168
    const rx = 288
    bruch(ax, a.z, a.n, { zf: 'a', nf: 'b', zWechsel: 1.0, nWechsel: 2.6, puls: true })
    zeichen(110, '·', 0.1)
    bruch(bx, b.z, b.n, { zf: 'a', nf: 'b', zWechsel: 1.0, nWechsel: 2.6, puls: true })
    zeichen(226, '=', 0.1)
    const rz = String(z)
    const rn = String(n)
    const kuerzen = r.kuerzen
    const rhw = halb(z, n)
    const rAus = kuerzen ? 5.0 : undefined
    const pfAus = kuerzen ? 4.4 : undefined
    // Platzhalter «?»
    t.push({ art: 'text', x: rx, y: ZY, text: '?', farbe: 'n', ein: 0.4, aus: 1.6, matt: true })
    t.push({ art: 'text', x: rx, y: NY, text: '?', farbe: 'n', ein: 0.4, aus: 3.2, matt: true })
    t.push({ art: 'linie', x: rx - rhw, x2: rx + rhw, y: LY, farbe: 'n', ein: 0.4, aus: rAus })
    t.push({ art: 'text', x: rx, y: ZY, text: rz, farbe: kuerzen ? 'a' : 'g', von: 'a', ein: 1.6, pop: true, aus: rAus, wechsel: kuerzen ? undefined : 4.1, puls: true })
    t.push({ art: 'text', x: rx, y: NY, text: rn, farbe: kuerzen ? 'b' : 'g', von: 'b', ein: 3.2, pop: true, aus: rAus, wechsel: kuerzen ? undefined : 4.1, puls: true })
    // Pfeile (oben für den Zähler, unten für den Nenner)
    const pf = (x: number, ziel: number, oben: boolean, ein: number, farbe: Farbe) =>
      t.push({ art: 'pfad', x: 0, y: 0, farbe, ein, aus: pfAus, marker: true, pfad: oben ? `M ${x} 52 C ${x} 2, ${ziel} 2, ${ziel} 48` : `M ${x} 152 C ${x} 200, ${ziel} 200, ${ziel} 156` })
    pf(ax, rx - 9, true, 1.0, 'a')
    pf(bx, rx + 9, true, 1.2, 'a')
    pf(ax, rx - 9, false, 2.6, 'b')
    pf(bx, rx + 9, false, 2.8, 'b')
    if (kuerzen) {
      const kz = String(kuerzen.z)
      const kn = String(kuerzen.n)
      const ganz = kuerzen.n === 1
      t.push({ art: 'pille', x: rx, y: 184, text: 'kürzen', farbe: 'g', ein: 4.5 })
      if (ganz) {
        t.push({ art: 'text', x: rx, y: LY + 22, text: kz, farbe: 'g', ein: 5.0, pop: true, puls: true, wechsel: 5.0, von: 'n', gross: true })
      } else {
        const hw = halb(kuerzen.z, kuerzen.n)
        t.push({ art: 'text', x: rx, y: ZY, text: kz, farbe: 'g', ein: 5.0, pop: true, wechsel: 5.0, puls: true })
        t.push({ art: 'linie', x: rx - hw, x2: rx + hw, y: LY, farbe: 'n', ein: 5.0 })
        t.push({ art: 'text', x: rx, y: NY, text: kn, farbe: 'g', ein: 5.0, pop: true, wechsel: 5.0, puls: true })
      }
    }
    return t
  }
  return t
})

function bauStil(x: Teil): Record<string, string> {
  const s: Record<string, string> = {}
  const farbe = x.wechsel !== undefined && !ruhig.value ? (x.von ?? 'n') : x.farbe
  s['--c'] = `var(--rb-${farbe})`
  const anim: string[] = []
  if (!ruhig.value) {
    if (x.art === 'pfad') anim.push(`zeichnen 0.55s ease-out ${x.ein}s both`)
    else if (x.pop) anim.push(`pop 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.3) ${x.ein}s both`)
    else if (x.schieben) anim.push(`schieben 0.8s cubic-bezier(0.3, 0.7, 0.2, 1) ${x.schieben.zeit}s both`)
    else anim.push(`ein 0.4s ease-out ${x.ein}s both`)
    if (x.wechsel !== undefined) {
      s['--von'] = `var(--rb-${x.von ?? 'n'})`
      s['--zu'] = `var(--rb-${x.farbe})`
      anim.push(`${x.puls ? 'faerben-puls' : 'faerben'} 0.6s ease-in-out ${x.wechsel}s forwards`)
    }
    if (x.tausch) {
      s['--dx'] = `${x.tausch.dx}px`
      s['--dy'] = `${x.tausch.dy}px`
      anim.push(`tausch 1.0s ease-in-out ${x.tausch.zeit}s forwards`)
    }
    if (x.aus !== undefined) anim.push(`aus 0.4s ease-in ${x.aus}s forwards`)
  } else if (x.tausch) {
    s.transform = `translateY(${x.tausch.dy}px)`
  }
  if (anim.length) s.animation = anim.join(', ')
  return s
}

const sichtbarTeile = computed(() => {
  if (!ruhig.value) return teile.value
  const kuerz = !!props.rechnen.kuerzen && props.rechnen.szene === 'mal'
  return teile.value.filter((x) => {
    if (x.art === 'pfad') return false
    if (x.aus !== undefined) return false
    if (x.art === 'pille') return false
    if (x.matt) return false
    if (kuerz && x.art !== 'text' && x.art !== 'linie') return false
    return true
  })
})

const beschreibung = computed(() => {
  const r = props.rechnen
  const f = (q: { z: number; n: number }) => `${q.z} durch ${q.n}`
  if (r.szene === 'ganze') return `${r.ganz} ist dasselbe wie ${r.ganz} durch 1.`
  if (r.szene === 'kehr') return r.a && r.b ? `${f(r.a)} geteilt durch ${f(r.b)}. Beim Kehrbruch tauschen Zähler und Nenner den Platz, aus geteilt wird mal.` : r.b ? `Der Kehrbruch von ${f(r.b)} tauscht Zähler und Nenner.` : ''
  if (r.a && r.b) return `${f(r.a)} mal ${f(r.b)}: Oben mal oben, unten mal unten.`
  return ''
})
</script>

<template>
  <div class="rb" :class="{ 'rb--ruhig': ruhig }" role="img" :aria-label="beschreibung">
    <svg class="rb__svg" :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
      <defs>
        <marker id="rb-pfeil-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="rb__kopf rb__kopf--a" /></marker>
        <marker id="rb-pfeil-b" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="rb__kopf rb__kopf--b" /></marker>
        <marker id="rb-pfeil-g" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="rb__kopf rb__kopf--g" /></marker>
      </defs>
      <template v-for="(x, i) in sichtbarTeile" :key="i">
        <text v-if="x.art === 'text'" class="rb__zahl" :class="{ 'rb__zahl--gross': x.gross, 'rb__zahl--matt': x.matt }" :x="x.x" :y="x.y" text-anchor="middle" :font-size="x.gross ? FS + 12 : FS" :style="bauStil(x)">{{ x.text }}</text>
        <line v-else-if="x.art === 'linie'" class="rb__linie" :x1="x.x" :x2="x.x2" :y1="x.y" :y2="x.y" :style="bauStil(x)" />
        <path v-else-if="x.art === 'pfad'" class="rb__pfad" :class="`rb__pfad--${x.farbe}`" :d="x.pfad" pathLength="1" :marker-end="`url(#rb-pfeil-${x.farbe})`" :marker-start="x.doppelt ? `url(#rb-pfeil-${x.farbe})` : undefined" :style="bauStil(x)" />
        <g v-else class="rb__pille" :style="bauStil(x)">
          <rect :x="x.x - 62" :y="x.y - 17" width="124" height="30" rx="15" />
          <text :x="x.x" :y="x.y + 5" text-anchor="middle">{{ x.text }}</text>
        </g>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.rb {
  --rb-n: var(--aufg-frage-text);
  --rb-a: var(--aufg-teil-a);
  --rb-b: var(--aufg-teil-b);
  --rb-g: var(--aufg-gold-text);
  display: flex;
  justify-content: center;
  width: 340px;
  max-width: 100%;
  padding: 12px 10px 8px;
  border-radius: var(--radius-gross);
  background: var(--aufg-teil-flaeche-erk);
}
.rb__svg { width: 100%; height: auto; overflow: visible; }
.rb__zahl { fill: var(--c); font-weight: 800; transform-box: fill-box; transform-origin: center; }
.rb__zahl--matt { opacity: 0.45; }
.rb__linie { stroke: var(--c); stroke-width: 4; stroke-linecap: round; transform-box: fill-box; transform-origin: center; }
.rb__pfad { fill: none; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 0; opacity: 0.95; }
.rb__pfad--a { stroke: var(--rb-a); }
.rb__pfad--b { stroke: var(--rb-b); }
.rb__pfad--g { stroke: var(--rb-g); }
.rb__kopf--a { fill: var(--rb-a); }
.rb__kopf--b { fill: var(--rb-b); }
.rb__kopf--g { fill: var(--rb-g); }
.rb__pille rect { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-rand); stroke-width: 1.5; }
.rb__pille text { fill: var(--aufg-gold-text); font-size: 18px; font-weight: 800; }
.rb__pille { transform-box: fill-box; transform-origin: center; }
</style>

<style>
@keyframes ein { from { opacity: 0; } }
@keyframes aus { to { opacity: 0; } }
@keyframes pop { 0% { opacity: 0; transform: scale(0.3); } 100% { opacity: 1; transform: scale(1); } }
@keyframes zeichnen { from { stroke-dashoffset: 1; opacity: 0; } 10% { opacity: 0.95; } to { stroke-dashoffset: 0; } }
@keyframes faerben { from { fill: var(--von); } to { fill: var(--zu); } }
@keyframes faerben-puls { 0% { fill: var(--von); transform: scale(1); } 45% { transform: scale(1.35); } 100% { fill: var(--zu); transform: scale(1); } }
@keyframes tausch { 0% { transform: translate(0, 0); } 50% { transform: translate(var(--dx), calc(var(--dy) * 0.5)); } 100% { transform: translate(0, var(--dy)); } }
@keyframes schieben { from { opacity: 0; transform: translateX(-170px); } 15% { opacity: 1; } to { transform: translateX(0); } }
</style>
