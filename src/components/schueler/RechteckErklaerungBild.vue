<script setup lang="ts">
/* Die Bilder der Erklärungen zu «Rechtecke und Zahlentricks»: Rechteck, Beutel und Kugeln, Zahlen untereinander, Streifen, Probe.
   Was gesucht ist, steht als «?» da. Nach der Antwort («fertig») bewegen sich die Teile: Reihen wachsen, Kugeln verteilen sich, das Rechteck teilt sich.
   Der Platz dafür ist von Anfang an frei, nichts springt. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { RechteckBild, Schild } from '../../api/erklaerungRechteck'
import { schrittKurz, standTerm, trickSchritt, type TrickStand } from '../../api/trick'
import { termWert } from '../../api/termPruefen'

const props = defineProps<{ bild: RechteckBild; fertig: boolean; /** Auf dem Plakat: ohne Bewegung */ still?: boolean }>()
const b = computed(() => props.bild)
type Bild<K extends RechteckBild['art']> = Extract<RechteckBild, { art: K }>
const offen = (s: Schild) => typeof s !== 'string' && !props.fertig
const text = (s: Schild) => (typeof s === 'string' ? s : props.fertig ? s.f : '?')
const gesucht = (s: Schild) => typeof s !== 'string'

/* ---------- Rechteck ---------- */
const M = 40
const feld = computed(() => {
  if (b.value.art !== 'feld') return null
  const f = b.value as Bild<'feld'>
  const breit = f.glatt ? 4 : f.breit
  const nLang = f.teile.reduce((s, t) => s + t.a, 0)
  const nBreit = M * (nLang > 2 ? 2.2 : nLang > 1 ? 2.7 : 3.4)
  /* Glatte Rechtecke sind nicht im Massstab: Die Grösse soll nichts verraten */
  const w = f.teile.map((t) => (f.glatt ? (t.a ? 190 : 130) : t.a * nBreit + t.b * M))
  const h = breit * M
  const luecke = f.schnitt !== undefined ? 26 : 0
  const nebenB = f.neben ? f.neben.lang * M : 0
  const spalt = f.neben ? 84 : 0
  const ganz = w.reduce((x, y) => x + y, 0)
  const roh = ganz + luecke + spalt + nebenB
  /* Schrift wächst mit der Zeichnung, damit sie auf dem Handy lesbar bleibt */
  const schrift = Math.max(24, roh * 0.05)
  const [li, ob, re, un] = [schrift * 2.1, schrift * 1.75, f.hell === 'rand' ? schrift * 2.1 : 8, f.hell === 'rand' ? schrift * 1.75 : 8]
  const W = li + roh + re, H = ob + Math.max(h, (f.neben?.breit ?? 0) * M) + un
  const x = w.map((_, i) => w.slice(0, i).reduce((s, y) => s + y, 0))
  return { f, breit, nBreit, w, x, h, luecke, spalt, ganz, schrift, li, ob, W, H, mass: Math.min(1, 250 / H, 560 / W) }
})
/** Einzelne Reihen und Felder. Was erst nach der Antwort kommt, hat eine Verzögerung */
const stuecke = computed(() => {
  const g = feld.value
  if (!g || g.f.glatt) return []
  const { f } = g
  const l: { x: number; y: number; w: number; n: boolean; da: boolean; hell: boolean; rechts: boolean; warte: number; teich: boolean }[] = []
  const reihe = (r: number) => f.waechst !== 'reihen' || r === 0 || props.fertig
  f.teile.forEach((t, i) => {
    for (let r = 0; r < g.breit; r++) {
      for (let k = 0; k < t.a; k++) l.push({ x: g.x[i] + k * g.nBreit, y: r * M, w: g.nBreit, n: true, da: reihe(r), hell: f.hell === 'n', rechts: false, warte: r, teich: false })
      if (f.ohneGrau) continue
      for (let k = 0; k < t.b; k++) l.push({ x: g.x[i] + t.a * g.nBreit + k * M, y: r * M, w: M, n: false, da: reihe(r) && (f.waechst !== 'spalten' || props.fertig), hell: f.hell === 'z' || (f.hell === 'spalte' && k === t.b - 1), rechts: f.schnitt !== undefined && k >= f.schnitt, warte: f.waechst === 'spalten' ? k : r,
        /* Der Teich liegt rechts und füllt Spalte um Spalte */
        teich: !!f.teich && props.fertig && (t.b - 1 - k) * g.breit + r < f.teich })
    }
  })
  return l
})
/** Mitten der Flächen: Nach dem Teilen gehören sie zu den beiden getrennten Stücken */
const flaechen = computed(() => {
  const g = feld.value
  if (!g) return []
  if (g.f.schnitt === undefined) return g.f.innen.map((s, i) => ({ s, x: g.x[i] + g.w[i] / 2 }))
  const wo = g.w[0] + g.f.schnitt * M
  return [{ s: g.f.innen[0], x: wo / 2 }, { s: g.f.innen[1], x: (wo + g.ganz) / 2 + g.luecke }]
})
const reihen = (k: number) => Array.from({ length: k }, (_, i) => i)
const schildBreite = (s: Schild) => Math.max(1.5, text(s).length * 0.62 + 0.8) * (feld.value?.schrift ?? 24)

/* ---------- Beutel und Kugeln ---------- */
interface Ort { x: number; y: number; o: number }
interface Ding { art: 'n' | 'k' | 'z'; t?: string; vor: Ort; nach: Ort; warte: number }
const BX = 40, KX = 17, RH = 42
/** So viele Beutel und Kugeln liegen in jeder Reihe: Jede Reihe hat einen Beutel, die Kugeln sind gleichmässig verteilt */
function reihenVon(s: TrickStand): TrickStand[] {
  if (s.a < 1) return [{ a: 0, b: s.b }]
  const k = Math.floor(s.b / s.a)
  return Array.from({ length: s.a }, (_, i) => ({ a: 1, b: k + (i < s.b - k * s.a ? 1 : 0) }))
}
const beutel = computed(() => {
  if (b.value.art !== 'beutel') return null
  const { vor, schritt, platz, kugeln, schrittWeg } = b.value as Bild<'beutel'>
  const nach = trickSchritt(vor, schritt)
  const dinge: Ding[] = []
  const v = reihenVon(vor)
  const n = (r: number, a = 0): Omit<Ort, 'o'> => ({ x: a * BX, y: r * RH })
  const k = (r: number, i: number, a = 1): Omit<Ort, 'o'> => ({ x: a * BX + 4 + i * KX, y: r * RH })
  if (schritt.art === 'mal') {
    /* Die Kopien gleiten aus der ersten Reihe heraus */
    for (let m = 0; m < schritt.z; m++) v.forEach((x, r) => {
      const ziel = m * v.length + r
      for (let i = 0; i < x.a; i++) dinge.push({ art: 'n', vor: { ...n(r, i), o: m ? 0 : 1 }, nach: { ...n(ziel, i), o: 1 }, warte: m })
      for (let i = 0; i < x.b; i++) dinge.push({ art: 'k', vor: { ...k(r, i, x.a), o: m ? 0 : 1 }, nach: { ...k(ziel, i, x.a), o: 1 }, warte: m })
    })
  } else if (schritt.art === 'durch') {
    /* Eine Reihe bleibt hell, die anderen treten zurück */
    const eine = nach.a
    v.forEach((x, r) => {
      const o = r < eine ? 1 : 0.22
      for (let i = 0; i < x.a; i++) dinge.push({ art: 'n', vor: { ...n(r, i), o: 1 }, nach: { ...n(r, i), o }, warte: r })
      for (let i = 0; i < x.b; i++) dinge.push({ art: 'k', vor: { ...k(r, i, x.a), o: 1 }, nach: { ...k(r, i, x.a), o }, warte: r })
    })
  } else if (schritt.art === 'weg') {
    v.forEach((x, r) => {
      for (let i = 0; i < x.a; i++) dinge.push({ art: 'n', vor: { ...n(r, i), o: 1 }, nach: { x: n(r, i).x, y: n(r, i).y - (r === v.length - 1 ? 34 : 0), o: r === v.length - 1 ? 0 : 1 }, warte: 0 })
      for (let i = 0; i < x.b; i++) dinge.push({ art: 'k', vor: { ...k(r, i, x.a), o: 1 }, nach: { ...k(r, i, x.a), o: 1 }, warte: 0 })
    })
  } else if (schritt.art === 'plus') {
    const w = reihenVon(nach)
    w.forEach((x, r) => {
      for (let i = 0; i < x.a; i++) dinge.push({ art: 'n', vor: { ...n(r, i), o: 1 }, nach: { ...n(r, i), o: 1 }, warte: 0 })
      for (let i = 0; i < x.b; i++) { const da = i < (v[r]?.b ?? 0); dinge.push({ art: 'k', vor: { ...k(r, i, x.a), x: k(r, i, x.a).x + (da ? 0 : 26), o: da ? 1 : 0 }, nach: { ...k(r, i, x.a), o: 1 }, warte: da ? 0 : i }) }
    })
  } else {
    /* Geht es auf, verschwinden aus jeder Reihe gleich viele, sonst die letzten Kugeln */
    const proReihe = schritt.z % v.length === 0
    let nochWeg = schritt.z
    const weg = v.map(() => 0)
    if (proReihe) weg.fill(schritt.z / v.length)
    else for (let r = v.length - 1; r >= 0; r--) { weg[r] = Math.min(v[r].b, nochWeg); nochWeg -= weg[r] }
    v.forEach((x, r) => {
      for (let i = 0; i < x.a; i++) dinge.push({ art: 'n', vor: { ...n(r, i), o: 1 }, nach: { ...n(r, i), o: 1 }, warte: 0 })
      for (let i = 0; i < x.b; i++) { const p = k(r, i, x.a), fort = i >= x.b - weg[r]; dinge.push({ art: 'k', vor: { ...p, o: 1 }, nach: { x: p.x + (fort ? 20 : 0), y: p.y - (fort ? 14 : 0), o: fort ? 0 : 1 }, warte: fort ? x.b - i - 1 : 0 }) }
    })
  }
  return { dinge, W: BX + 8 + Math.max(1, kugeln) * KX, H: platz * RH, vor: standTerm(vor), zeichen: schrittWeg && !props.fertig ? `${schrittKurz(schritt).slice(0, 1)} ?` : schrittKurz(schritt), schrittWeg, nach: standTerm(nach) }
})
/* ---------- Zahlen untereinander: Kugeln wandern in gleiche Gruppen ---------- */
const summe = computed(() => {
  if (b.value.art !== 'summe') return null
  const { zahlen, gesucht: was, verteilt } = b.value as Bild<'summe'>
  const A = zahlen.reduce((s, x) => s + x.a, 0), B = zahlen.reduce((s, x) => s + x.b, 0)
  const proGruppe = B / A
  /* Viele Kugeln: Dann steht die Zahl auf einem Schild */
  const schilder = Math.max(...zahlen.map((x) => x.b)) > 12
  const zweite = Math.ceil(A / zahlen.length)
  const eine = BX + 8 + (schilder ? 2.6 : proGruppe) * KX + 14
  const gruppe = (g: number) => ({ x: Math.floor(g / zahlen.length) * eine, y: (g % zahlen.length) * RH })
  const dinge: Ding[] = []
  const a0 = zahlen[0].a
  let nN = 0, nK = 0
  zahlen.forEach((x, r) => {
    for (let i = 0; i < x.a; i++) { const p = { x: i * BX, y: r * RH, o: was === 'z' ? 0.25 : 1 }; dinge.push({ art: 'n', vor: p, nach: was === 'gruppen' ? { ...gruppe(i * zahlen.length + r), o: 1 } : p, warte: nN++ }) }
    if (schilder) { if (x.b) { const p = { x: a0 * BX + 6, y: r * RH, o: was === 'n' ? 0.25 : 1 }; dinge.push({ art: 'z', t: String(x.b), vor: p, nach: was === 'gruppen' ? { ...p, o: 0 } : p, warte: 0 }) } }
    else for (let i = 0; i < x.b; i++) { const p = { x: a0 * BX + 4 + i * KX, y: r * RH, o: was === 'n' ? 0.25 : 1 }; const g = Math.floor(nK / proGruppe); dinge.push({ art: 'k', vor: p, nach: was === 'gruppen' ? { x: gruppe(g).x + BX + 4 + (nK % proGruppe) * KX, y: gruppe(g).y, o: 1 } : p, warte: nK++ / 3 }) }
  })
  if (schilder && was === 'gruppen') for (let g = 0; g < A; g++) { const p = gruppe(g); dinge.push({ art: 'z', t: String(proGruppe), vor: { x: p.x + BX + 6, y: p.y, o: 0 }, nach: { x: p.x + BX + 6, y: p.y, o: 1 }, warte: 2 }) }
  const W = Math.max(zweite * eine, a0 * BX + 8 + (schilder ? 3 : Math.max(...zahlen.map((x) => x.b))) * KX)
  return { dinge: verteilt ? dinge.map((d) => ({ ...d, vor: d.nach })) : dinge, W, H: zahlen.length * RH }
})
const haufen = computed(() => beutel.value ?? summe.value)
const ort = (d: Ding) => { const p = props.fertig ? d.nach : d.vor; return { transform: `translate(${p.x}px, ${p.y}px)`, opacity: p.o, transitionDelay: props.fertig ? `${Math.min(0.9, d.warte * 0.12)}s` : '0s' } }

/* ---------- Probe: n selbst verändern ---------- */
const n = ref(1)
watch(() => props.bild, () => { n.value = 1 }, { immediate: true })
/* Nach der Antwort zeigt das Bild das gesuchte n, sonst der Reihe nach 1, 2 und 3 */
const uhren: ReturnType<typeof setTimeout>[] = []
onBeforeUnmount(() => uhren.forEach(clearTimeout))
watch(() => props.fertig, (f) => {
  if (!f || b.value.art !== 'probe') return
  if (b.value.ziel) { n.value = b.value.ziel; return }
  ;[1, 2, 3].forEach((x, i) => uhren.push(setTimeout(() => { n.value = x }, i * 700)))
})
const probe = computed(() => {
  if (b.value.art !== 'probe') return null
  const { term, gruppe, gegen, bis } = b.value as Bild<'probe'>
  const w = (t: string, x: number) => termWert(t, x) ?? 0
  const wert = w(term, n.value), r = gegen ? w(gegen, n.value) : 0
  const spalten = Math.ceil(w(term, bis) / gruppe)
  /* In breiten Streifen haben die Punkte auf dem Handy zu wenig Platz: Dann gibt es mehrere Zeilen */
  const proZeile = Math.min(spalten, gruppe > 4 ? 12 : 16)
  return { term, gegen, wert, r, max: Math.max(w(term, bis), gegen ? w(gegen, bis) : 0), gruppe, voll: Math.floor(wert / gruppe) * gruppe, proZeile, zeilen: Math.ceil(spalten / proZeile), bis }
})
/** Eine einzelne Zeile steht in der Mitte */
const mitte = computed(() => { const p = probe.value!; return Math.max(0, p.proZeile - Math.ceil(p.wert / p.gruppe)) * 12 })
const punkt = (i: number) => { const p = probe.value!, s = Math.floor(i / p.gruppe); return { x: (s % p.proZeile) * 24 + 12, y: Math.floor(s / p.proZeile) * (p.gruppe * 18 + 12) + (i % p.gruppe) * 18 + 9 } }
const setze = (x: number) => { const p = probe.value; if (p && !props.fertig) n.value = Math.min(p.bis, Math.max(1, n.value + x)) }
</script>

<template>
  <div class="re" :class="{ 're--still': still }">
    <!-- Rechteck -->
    <svg v-if="feld" class="re-feld" :viewBox="`0 0 ${feld.W} ${feld.H}`" :style="{ width: `min(100%, ${feld.W * feld.mass}px)`, fontSize: `${feld.schrift}px` }" role="img" aria-label="Rechteck mit Breite, Länge und Fläche">
      <g :transform="`translate(${feld.li} ${feld.ob})`">
        <template v-if="feld.f.glatt"><rect v-for="(t, i) in feld.f.teile" :key="i" class="re-stueck" :class="t.a ? 're-stueck--n' : 're-stueck--z'" :x="feld.x[i] + 1.5" y="1.5" :width="feld.w[i] - 3" :height="feld.h - 3" rx="7" /></template>
        <rect
          v-for="(s, i) in stuecke" :key="i" class="re-stueck" :class="[s.n ? 're-stueck--n' : 're-stueck--z', { 're-stueck--weg': !s.da, 're-stueck--hell': s.hell, 're-stueck--teich': s.teich }]"
          :x="s.x + 1.5" :y="s.y + 1.5" :width="s.w - 3" :height="M - 3" rx="5"
          :style="{ transitionDelay: fertig ? `${s.warte * 0.12}s` : '0s', transform: !s.da ? (feld.f.waechst === 'spalten' ? 'translateX(-24px)' : 'translateY(-24px)') : fertig && s.rechts ? `translateX(${feld.luecke}px)` : 'none' }"
        />
        <template v-if="feld.f.neben">
          <template v-for="r in reihen(feld.f.neben.breit)" :key="`r${r}`"><rect v-for="k in reihen(feld.f.neben.lang)" :key="k" class="re-stueck re-stueck--z" :x="feld.ganz + feld.spalt + k * M + 1.5" :y="r * M + 1.5" :width="M - 3" :height="M - 3" rx="5" /></template>
          <text v-if="feld.f.neben.breit > 1" class="re-mass" :x="feld.ganz + feld.spalt - feld.schrift * 0.8" :y="feld.f.neben.breit * M / 2">{{ feld.f.neben.breit }}</text>
          <text v-if="feld.f.neben.breit > 1" class="re-mass" :x="feld.ganz + feld.spalt + feld.f.neben.lang * M / 2" :y="-feld.schrift * 0.85">{{ feld.f.neben.lang }}</text>
          <g class="re-schild" :class="{ 're-schild--f': gesucht(feld.f.neben.text), 're-schild--da': gesucht(feld.f.neben.text) && fertig }" :transform="`translate(${feld.ganz + feld.spalt + feld.f.neben.lang * M / 2} ${feld.f.neben.breit * M / 2})`"><g :key="text(feld.f.neben.text)" class="re-pop"><rect :x="-schildBreite(feld.f.neben.text) / 2" :y="-feld.schrift * 0.72" :width="schildBreite(feld.f.neben.text)" :height="feld.schrift * 1.44" :rx="feld.schrift * 0.4" /><text>{{ text(feld.f.neben.text) }}</text></g></g>
        </template>
        <rect v-if="feld.f.hell === 'rand'" class="re-rand" x="0" y="0" :width="feld.ganz" :height="feld.h" rx="7" pathLength="100" :class="{ 're-rand--lauf': fertig }" />
        <!-- Masse -->
        <g v-if="text(feld.f.links)" :transform="`translate(${-feld.schrift * 1.05} ${feld.h / 2})`"><text :key="text(feld.f.links)" class="re-mass re-pop" :class="{ 're-mass--f': gesucht(feld.f.links) }">{{ text(feld.f.links) }}</text></g>
        <template v-for="(o, i) in feld.f.oben" :key="`o${i}`"><g v-if="text(o)" class="re-oben" :style="{ transform: `translate(${feld.x[i] + feld.w[i] / 2 + (i && fertig ? feld.luecke / (feld.f.schnitt ? 2 : 1) : 0)}px, ${-feld.schrift * 0.85}px)` }"><text :key="text(o)" class="re-mass re-pop" :class="{ 're-mass--f': gesucht(o), 're-mass--n': feld.f.teile[i].a && !gesucht(o) }">{{ text(o) }}</text></g></template>
        <template v-if="feld.f.hell === 'rand'">
          <text class="re-mass" :x="feld.ganz + feld.schrift * 1.05" :y="feld.h / 2">{{ text(feld.f.links) }}</text>
          <text v-for="(o, i) in feld.f.oben" :key="`u${i}`" class="re-mass" :class="{ 're-mass--n': feld.f.teile[i].a }" :x="feld.x[i] + feld.w[i] / 2" :y="feld.h + feld.schrift * 0.9">{{ text(o) }}</text>
        </template>
        <!-- Flächen -->
        <template v-for="(x, i) in flaechen" :key="`f${i}`"><g v-if="text(x.s) && !(offen(x.s) && feld.f.schnitt !== undefined)" class="re-schild" :class="{ 're-schild--f': gesucht(x.s), 're-schild--da': gesucht(x.s) && fertig }" :transform="`translate(${x.x} ${feld.h / 2})`"><g :key="text(x.s)" class="re-pop"><rect :x="-schildBreite(x.s) / 2" :y="-feld.schrift * 0.72" :width="schildBreite(x.s)" :height="feld.schrift * 1.44" :rx="feld.schrift * 0.4" /><text>{{ text(x.s) }}</text></g></g></template>
      </g>
    </svg>

    <!-- Beutel und Kugeln -->
    <template v-else-if="haufen">
      <svg class="re-haufen" :viewBox="`-2 -4 ${haufen.W + 4} ${haufen.H + 4}`" :style="{ width: `min(100%, ${(haufen.W + 4) * Math.min(1.25, 230 / haufen.H)}px)` }" role="img" aria-label="Beutel mit n und einzelne Kugeln">
        <g v-for="(d, i) in haufen.dinge" :key="i" class="re-ding" :style="ort(d)">
          <template v-if="d.art === 'n'"><path class="re-sack" d="M10 9C2 16 1 22 1 27C1 34 6 37 16 37S31 34 31 27C31 22 30 16 22 9L25 2C20 4 12 4 7 2Z" /><path class="re-band" d="M9 9H23" /><text class="re-n" x="16" y="25">n</text></template>
          <circle v-else-if="d.art === 'k'" class="re-kugel" cx="8" cy="22" r="7" />
          <template v-else><rect class="re-zahl" x="0" y="5" width="44" height="32" rx="8" /><text class="re-zahltext" x="22" y="21">{{ d.t }}</text></template>
        </g>
      </svg>
      <p v-if="beutel" class="re-kette"><b>{{ beutel.vor }}</b><span class="re-pfeil">{{ beutel.zeichen }}</span><b :key="String(fertig)" class="re-pop re-kette__neu">{{ fertig || beutel.schrittWeg ? beutel.nach : '?' }}</b></p>
    </template>

    <!-- Streifen: oben das Ergebnis, unten die Teile -->
    <div v-else-if="b.art === 'streifen'" class="re-streifen">
      <div class="re-balken re-balken--ganz">{{ b.ganz }}</div>
      <div class="re-zeile">
        <div class="re-zeile__n" :class="{ 're-zeile__n--allein': !b.rest }">
          <div v-for="i in b.k" :key="i" class="re-balken re-balken--n"><span :key="String(fertig)" class="re-pop">{{ b.gesucht === 'n' && fertig ? (b.ganz - b.rest) / b.k : 'n' }}</span></div>
        </div>
        <div v-if="b.rest" class="re-balken re-balken--rest" :class="{ 're-balken--fort': fertig || (b.gesucht === 'n' && b.k > 1) }">{{ b.rest }}</div>
      </div>
      <p v-if="b.k > 1" class="re-streifen__summe"><span :key="String(fertig)" class="re-pop">{{ b.k }}n = {{ b.gesucht === 'rest' && !fertig ? '?' : b.ganz - b.rest }}</span></p>
    </div>

    <!-- Probe: n verändern -->
    <div v-else-if="probe" class="re-probe">
      <div class="re-steller">
        <button v-if="probe.bis > 9" type="button" class="st-knopf re-plus" :disabled="fertig || n === 1" aria-label="n um 5 kleiner" @click="setze(-5)">−5</button>
        <button type="button" class="st-knopf re-plus" :disabled="fertig || n === 1" aria-label="n um 1 kleiner" @click="setze(-1)">−</button>
        <b class="re-wert" aria-live="polite">n = {{ n }}</b>
        <button type="button" class="st-knopf re-plus" :disabled="fertig || n === probe.bis" aria-label="n um 1 grösser" @click="setze(1)">+</button>
        <button v-if="probe.bis > 9" type="button" class="st-knopf re-plus" :disabled="fertig || n === probe.bis" aria-label="n um 5 grösser" @click="setze(5)">+5</button>
      </div>
      <div v-if="probe.gegen" class="re-stabe">
        <div v-for="(s, i) in [[probe.term, probe.wert], [probe.gegen, probe.r]] as [string, number][]" :key="i" class="re-stab"><span class="re-stab__t">{{ s[0] }} = {{ s[1] }}</span><div class="re-stab__b" :class="{ 're-stab__b--zwei': i }" :style="{ width: `${(s[1] / probe.max) * 100}%` }" /></div>
      </div>
      <template v-else>
        <p class="re-ergebnis">{{ probe.term }} = {{ probe.wert }}</p>
        <svg class="re-punkte" :viewBox="`0 0 ${probe.proZeile * 24} ${probe.zeilen * (probe.gruppe * 18 + 12)}`" :style="{ width: `min(100%, ${probe.proZeile * 24 * Math.min(1.2, 190 / (probe.zeilen * (probe.gruppe * 18 + 12)))}px)` }" role="img" :aria-label="`${probe.wert} Punkte in Gruppen zu ${probe.gruppe}`">
          <g class="re-mitte" :style="{ transform: `translateX(${mitte}px)` }"><rect v-for="g in Math.ceil(probe.wert / probe.gruppe)" :key="`g${g}`" class="re-gruppe" :class="{ 're-gruppe--offen': g * probe.gruppe > probe.wert }" :x="punkt((g - 1) * probe.gruppe).x - 10" :y="punkt((g - 1) * probe.gruppe).y - 9" width="20" :height="probe.gruppe * 18" rx="9" />
          <circle v-for="i in probe.wert" :key="i" class="re-punkt" :class="{ 're-punkt--rest': i > probe.voll }" :cx="punkt(i - 1).x" :cy="punkt(i - 1).y" r="6.5" /></g>
        </svg>
      </template>
    </div>
  </div>
</template>

<style scoped>
.re { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: 120px; }
.re svg { display: block; max-width: 100%; overflow: visible; }
.re text { text-anchor: middle; dominant-baseline: central; font-weight: 800; }
.re-stueck { stroke: var(--aufg-gold-rand); stroke-width: 1.5; transition: transform 0.5s ease-out, opacity 0.4s, fill 0.4s; }
.re-stueck--n { fill: var(--st-jedes); }
.re-stueck--z { fill: var(--st-einmal); }
.re-stueck--weg { opacity: 0; }
.re-stueck--hell { stroke: var(--aufg-gold-1); stroke-width: 3; }
.re-stueck--teich { fill: var(--aufg-bild-blau); }
.re-rand { fill: none; stroke: var(--aufg-gold-1); stroke-width: 6; }
.re-rand--lauf { stroke-dasharray: 100; animation: re-lauf 1.2s ease-in-out; }
@keyframes re-lauf { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
.re-oben { transition: transform 0.5s ease-out; }
.re-mass { fill: var(--aufg-frage-text); }
.re-mass--n { fill: var(--aufg-antwort-a-1); }
.re-mass--f { fill: var(--aufg-gold-1); }
.re-schild rect { fill: var(--aufg-karte); stroke: var(--aufg-chip-rand); stroke-width: 2; }
.re-schild text { fill: var(--aufg-frage-text); }
.re-schild--f rect { stroke: var(--aufg-gold-1); stroke-width: 3; }
.re-schild--f text { fill: var(--aufg-gold-1); }
.re-pop { animation: re-pop 0.4s ease-out; transform-box: fill-box; transform-origin: center; }
@keyframes re-pop { from { opacity: 0; transform: scale(0.5); } }
.re-ding { transition: transform 0.55s ease-in-out, opacity 0.45s; }
.re-sack { fill: var(--st-jedes); stroke: var(--aufg-gold-rand); stroke-width: 1.5; stroke-linejoin: round; }
.re-band { fill: none; stroke: var(--aufg-gold-1); stroke-width: 2.5; stroke-linecap: round; }
.re-n { font-size: 17px; fill: var(--farbe-kopf); }
.re-kugel { fill: var(--st-einmal); stroke: var(--aufg-text-leise); stroke-width: 1.5; }
.re-zahl { fill: var(--st-einmal); stroke: var(--aufg-text-leise); stroke-width: 1.5; }
.re-zahltext { font-size: 19px; fill: var(--aufg-frage-text); }
.re-kette { display: flex; align-items: center; justify-content: center; gap: var(--abstand-3); margin: 0; font-size: 24px; color: var(--aufg-frage-text); }
.re-pfeil { padding: 2px var(--abstand-3); font-size: 19px; font-weight: 700; color: var(--aufg-text-leise); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.re-kette__neu { min-width: 3.4em; text-align: center; color: var(--aufg-gold-text); }
.re-streifen { display: flex; flex-direction: column; gap: var(--abstand-1); width: min(100%, 440px); font-size: 22px; font-weight: 800; }
.re-balken { box-sizing: border-box; display: grid; place-items: center; min-width: 0; height: 48px; color: var(--aufg-frage-text); border: var(--linie-duenn) solid var(--aufg-karte); border-radius: var(--radius-klein); transition: opacity 0.6s, transform 0.6s; }
.re-balken--ganz { background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-1); }
.re-zeile { display: flex; }
.re-zeile__n { display: flex; flex: 0 0 72%; }
.re-zeile__n--allein { flex-basis: 100%; }
.re-balken--n { flex: 1; background: var(--st-jedes); color: var(--farbe-kopf); }
.re-balken--rest { flex: 1; background: var(--st-einmal); }
.re-balken--fort { opacity: 0.25; transform: translateX(8px); }
.re-streifen__summe { width: 72%; margin: 0; text-align: center; color: var(--aufg-gold-text); }
.re-streifen__summe span { display: inline-block; }
.re-probe { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.re-steller { display: flex; align-items: center; gap: var(--abstand-2); }
.re-plus { min-width: 52px; padding-inline: var(--abstand-2); }
.re-wert { min-width: 4.2em; text-align: center; font-size: 24px; color: var(--aufg-gold-text); }
.re-ergebnis { margin: 0; font-size: 22px; font-weight: 800; color: var(--aufg-frage-text); }
.re-mitte { transition: transform 0.25s ease-out; }
.re-gruppe { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 1.5; }
.re-gruppe--offen { stroke: var(--aufg-gold-1); stroke-width: 2; stroke-dasharray: 4 3; }
.re-punkt { fill: var(--st-jedes); animation: re-punkt 0.3s ease-out; }
.re-punkt--rest { fill: var(--aufg-gold-1); }
@keyframes re-punkt { from { opacity: 0; } }
.re-stabe { display: flex; flex-direction: column; gap: var(--abstand-2); width: min(100%, 460px); }
.re-stab__t { font-size: 19px; font-weight: 800; color: var(--aufg-frage-text); }
.re-stab__b { height: 26px; background: var(--st-jedes); border-radius: var(--abstand-1); transition: width 0.4s ease-out; }
.re-stab__b--zwei { background: var(--st-einmal); }
.re--still { min-height: 0; gap: var(--abstand-2); }
.re--still * { animation: none !important; transition: none !important; }
.re--still .re-balken--fort { transform: none; }
@media (max-width: 600px) { .re-kette { gap: var(--abstand-2); font-size: 20px; } .re-pfeil { font-size: 17px; } .re-plus { min-width: 46px; } .re-wert { font-size: 21px; } }
@media (prefers-reduced-motion: reduce) { .re *, .re-ding { animation: none !important; transition: none !important; } }
</style>
