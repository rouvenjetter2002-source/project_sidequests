<script setup lang="ts">
/* Die Spiel-Aufgaben zu «Flächen und Umfang»: Zahl zur Figur, Gehege bauen, Figuren ordnen, Figur ergänzen,
   Rechteck aufziehen, Zahlen berechnen, Figur zerschneiden, Dreiecke und Parallelogramme (FlaechenLinien.vue), vorher und nachher vergleichen, Kästchen wegnehmen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (Regeln in flaechenSpiel.ts). */
import { computed, reactive, ref } from 'vue'
import type { FlaechenSpiel, SpielMarke } from '../../api'
import { alsText, ausText, ecken, masse, randStuecke, rechteck, schnittBei, schnitte, type FFigur, type Z } from '../../api/flaechenFigur'
import { FIGUR_NAMEN, gezogen, PIZZA_WAHL, VERGLEICH } from '../../api/flaechenSpiel'
import { handStil, useZiehen } from './ziehen'
import AmeiseBild from './AmeiseBild.vue'
import FlaechenFigur from './FlaechenFigur.vue'
import FlaechenLinien from './FlaechenLinien.vue'
import FlaechenGrund from './FlaechenGrund.vue'
import FlaechenKreis from './FlaechenKreis.vue'
import FlaechenGehege from './FlaechenGehege.vue'
import KreisBild from './KreisBild.vue'
import ZusammenhangBild from './ZusammenhangBild.vue'
import FlaechenSkizze from './FlaechenSkizze.vue'

const props = defineProps<{ spiel: FlaechenSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `fs-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : x)))
function zahl(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); setze(0, el.value) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }

/* ---------- Den Rand nachfahren: Jede berührte Kästchenseite leuchtet ---------- */
const rand = computed(() => (s.value.art === 'fZahl' ? randStuecke(s.value.figur.ganz) : []))
const spur = reactive(new Set<number>())
const ameise = ref<{ x: number; y: number; w: number } | null>(null)
let letzte: Z | null = null
function fahre(p: Z) {
  let beste = -1, nah = 0.45
  rand.value.forEach(([a, b], i) => { const t = Math.min(1, Math.max(0, (p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1]))), d = Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])); if (d < nah) { nah = d; beste = i } })
  if (beste < 0) return
  const [a, b] = rand.value[beste]
  spur.add(beste)
  ameise.value = { x: ((a[0] + b[0]) / 2) * 40, y: ((a[1] + b[1]) / 2) * 40, w: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }
}
/** Bei schnellem Wischen meldet der Browser nur wenige Stellen: Dazwischen wird ergänzt */
function entlang(p: Z, tun: (q: Z) => void) {
  const von = letzte ?? p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - von[0], p[1] - von[1]) / 0.3))
  for (let i = 1; i <= n; i++) tun([von[0] + ((p[0] - von[0]) * i) / n, von[1] + ((p[1] - von[1]) * i) / n])
  letzte = p
}
function randStart(p: Z) { letzte = null; entlang(p, fahre) }
function nochmals() { spur.clear(); ameise.value = null }
const start = computed(() => { const [a] = rand.value[0] ?? [[0, 0]]; return { x: a[0] * 40, y: a[1] * 40, w: 0 } })

/* ---------- Kästchen färben ---------- */
const feld = computed(() => { const x = s.value; return x.art === 'fBauen' || x.art === 'fErgaenzen' || x.art === 'fZiehen' ? { b: x.b, h: x.h } : x.art === 'fZahl' ? masse(x.figur) : { b: 1, h: 1 } })
const fest = computed(() => new Set(s.value.art === 'fErgaenzen' ? [...s.value.zu.ganz, ...(s.value.zu.halb ?? []).map((q): Z => [q.x, q.y])].map(String) : []))
let art: 'dazu' | 'weg' = 'dazu'
let bild: FFigur = { ganz: [] }
const gleich = (p: Z) => (q: Z) => q[0] === p[0] && q[1] === p[1]
const zelle = (p: Z): Z | null => { const z: Z = [Math.floor(p[0]), Math.floor(p[1])]; return z[0] < 0 || z[1] < 0 || z[0] >= feld.value.b || z[1] >= feld.value.h || fest.value.has(String(z)) ? null : z }
const hatHalb = (z: Z) => (bild.halb ?? []).some((q) => q.x === z[0] && q.y === z[1])
function ohne(z: Z) { bild = { ganz: bild.ganz.filter((q) => !gleich(z)(q)), halb: (bild.halb ?? []).filter((q) => q.x !== z[0] || q.y !== z[1]) } }
function male(i: number, p: Z) {
  const z = zelle(p)
  if (!z || (art === 'dazu') === bild.ganz.some(gleich(z)) || (art === 'dazu' && hatHalb(z))) return
  ohne(z)
  if (art === 'dazu') bild.ganz.push(z)
  setze(i, alsText(bild))
}
/** Antippen: leer, ganz (bei «ergänzen» danach halb), wieder leer. Wer weiterfährt, färbt oder löscht alles auf dem Weg */
function malStart(i: number, p: Z) {
  if (props.gesperrt) return
  letzte = p; bild = ausText(props.ein[i])
  const z = zelle(p)
  if (!z) { art = 'dazu'; return }
  const ganz = bild.ganz.some(gleich(z)), halb = hatHalb(z)
  art = ganz || halb ? 'weg' : 'dazu'
  ohne(z)
  if (!ganz && !halb) bild.ganz.push(z)
  else if (ganz && s.value.art === 'fErgaenzen') bild.halb!.push({ x: z[0], y: z[1], e: 3 })
  setze(i, alsText(bild))
}
const start0 = ref<Z | null>(null)
function malWeiter(i: number, p: Z) {
  if (props.gesperrt) return
  const hier = zelle(p), vorher = letzte && zelle(letzte)
  /* Im gleichen Kästchen bleibt es beim Antippen */
  if (hier && vorher && gleich(hier)(vorher)) return
  if (start0.value && art === 'weg') { const z = zelle(start0.value); if (z) { ohne(z); setze(i, alsText(bild)) } }
  start0.value = null
  entlang(p, (q) => male(i, q))
}
/* Mit der Tastatur: Pfeile bewegen das Feld, Leertaste färbt */
const zeiger = ref<{ i: number; p: Z } | null>(null)
function pfeil(e: KeyboardEvent, i: number) {
  if (props.gesperrt) return
  const p = zeiger.value?.i === i ? zeiger.value.p : ([0, 0] as Z), d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, Z>)[e.key]
  if (d) { e.preventDefault(); zeiger.value = { i, p: [Math.min(feld.value.b - 1, Math.max(0, p[0] + d[0])), Math.min(feld.value.h - 1, Math.max(0, p[1] + d[1]))] } }
  else if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); malStart(i, [p[0] + 0.5, p[1] + 0.5]) }
}

/* ---------- Rechteck aufziehen: von einer Ecke zur gegenüberliegenden ---------- */
const figurVon = (t: string): FFigur => { const r = gezogen(t); return { ganz: r ? rechteck(r.b, r.h).map(([x, y]): Z => [x + r.x, y + r.y]) : [] } }
let ecke: Z = [0, 0]
const imFeld = (p: Z): Z => [Math.min(feld.value.b - 1, Math.max(0, Math.floor(p[0]))), Math.min(feld.value.h - 1, Math.max(0, Math.floor(p[1])))]
function ziehe(i: number, p: Z, neu = false) {
  if (props.gesperrt) return
  const z = imFeld(p)
  if (neu) ecke = z
  setze(i, [Math.min(ecke[0], z[0]), Math.min(ecke[1], z[1]), Math.abs(ecke[0] - z[0]) + 1, Math.abs(ecke[1] - z[1]) + 1].join())
}
/** Mit der Tastatur: Die Pfeile machen das Rechteck breiter, schmaler, höher oder niedriger */
function dehne(e: KeyboardEvent, i: number) {
  const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, Z>)[e.key]
  if (!d || props.gesperrt) return
  e.preventDefault()
  const r = gezogen(props.ein[i])
  setze(i, r ? [r.x, r.y, Math.min(feld.value.b - r.x, Math.max(1, r.b + d[0])), Math.min(feld.value.h - r.y, Math.max(1, r.h + d[1]))].join() : '0,0,1,1')
}
const seitenText = (t: string) => { const r = gezogen(t); return r ? `Seiten: ${r.b} und ${r.h}` : 'Noch kein Rechteck' }

/* ---------- Zahlen berechnen, leicht mit einem Plan ---------- */
/* ---------- Schnitte: mit dem Finger durch die Figur ziehen, sie rasten bei den Ecken ein ---------- */
const kontur = computed<Z[]>(() => (s.value.art === 'fSchnitt' ? ecken(s.value.figur) : []))
const strich = ref<{ a: Z; b: Z } | null>(null)
/** Schnitt zu einem gezogenen Strich, oder nichts */
function rasten(a: Z, b: Z): string | null {
  if (s.value.art !== 'fSchnitt') return null
  const quer = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]), r = quer ? 'h' : 'v', i = quer ? 1 : 0, mitte = (a[i] + b[i]) / 2, figur = s.value.figur
  /* Zuerst die Linien bei einer Ecke, dann die nächste ganze Linie */
  const linien = [...new Set([...kontur.value.map((p) => p[i]).filter((p) => Math.abs(p - mitte) < 0.75).sort((p, q) => Math.abs(p - mitte) - Math.abs(q - mitte)), Math.round(mitte)])]
  for (const p of linien) for (const t of [0.5, 0.3, 0.7, 0.1, 0.9]) { const c = schnittBei(figur, r, p, a[1 - i] + (b[1 - i] - a[1 - i]) * t); if (c) return c }
  return null
}
const liste = computed(() => (props.ein[0] ?? '').split(';').filter(Boolean))
const umschalten = (c: string) => setze(0, (liste.value.includes(c) ? liste.value.filter((x) => x !== c) : [...liste.value, c].slice(-5)).join(';'))
const vorschau = computed(() => (strich.value && Math.hypot(strich.value.b[0] - strich.value.a[0], strich.value.b[1] - strich.value.a[1]) > 0.4 ? rasten(strich.value.a, strich.value.b) : null))
function strichEnde() {
  const x = strich.value, c = vorschau.value
  strich.value = null
  if (!x || props.gesperrt) return
  if (c) { if (!liste.value.includes(c)) umschalten(c); return }
  /* Nur angetippt: Ein Schnitt an dieser Stelle geht wieder weg */
  const nah = schnitte(props.ein[0]).findIndex((q) => { const [l, m] = q.r === 'h' ? [x.a[1], x.a[0]] : [x.a[0], x.a[1]]; return Math.abs(l - q.p) < 0.5 && m >= q.von && m <= q.bis })
  if (nah >= 0) umschalten(liste.value[nah])
}
const linie = (t: string, k: number) => { const [q] = schnitte(t); return q.r === 'h' ? `M${q.von * k} ${q.p * k}H${q.bis * k}` : `M${q.p * k} ${q.von * k}V${q.bis * k}` }
/** Mit der Tastatur: Die Pfeile wählen einen Schnitt bei einer Ecke, die Leertaste setzt ihn oder nimmt ihn weg */
const moeglich = computed(() => { const x = s.value; return x.art !== 'fSchnitt' ? [] : [...new Set(kontur.value.flatMap(([p, q]) => [schnittBei(x.figur, 'h', q, p), schnittBei(x.figur, 'h', q, p - 1), schnittBei(x.figur, 'v', p, q), schnittBei(x.figur, 'v', p, q - 1)]).filter((c) => c !== null))] })
const gewaehlt = ref(-1)
function schnittTaste(e: KeyboardEvent) {
  const n = moeglich.value.length, d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
  if (props.gesperrt || !n) return
  if (d) { e.preventDefault(); gewaehlt.value = gewaehlt.value < 0 ? 0 : (gewaehlt.value + d + n) % n }
  else if (e.key === ' ' && gewaehlt.value >= 0) { e.preventDefault(); e.stopPropagation(); umschalten(moeglich.value[gewaehlt.value]) }
}

/* ---------- Vorher und nachher, Kästchen wegnehmen ---------- */
const FARBE = { kleiner: '', gleich: 'wahlknopf--b', grösser: 'wahlknopf--c' }
const beide = computed(() => (s.value.art === 'fSchere' ? masse({ ganz: [...s.value.vorher, ...s.value.nachher] }) : { b: 1, h: 1 }))
const tippMass = computed(() => (s.value.art === 'fTippen' ? masse({ ganz: s.value.figur }) : { b: 1, h: 1 }))
const bleibt = computed(() => (s.value.art === 'fTippen' ? s.value.figur.filter((p) => p.join() !== props.ein[0]) : []))
const wahlZelle = computed<Z | null>(() => (props.ein[0] ? (props.ein[0].split(',').map(Number) as Z) : null))
function nimmWeg(p: Z) {
  const x = s.value, z = [Math.floor(p[0]), Math.floor(p[1])].join()
  if (!props.gesperrt && x.art === 'fTippen' && z !== props.ein[0] && x.figur.some((q) => q.join() === z)) setze(0, z)
}
function tippPfeil(e: KeyboardEvent) {
  const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, Z>)[e.key]
  if (!d || props.gesperrt || s.value.art !== 'fTippen') return
  e.preventDefault()
  const p = wahlZelle.value
  if (p) nimmWeg([p[0] + d[0], p[1] + d[1]]); else setze(0, s.value.figur[0].join())
}

/** Felder bei Grundstück und Insel */
const grundFelder = computed(() => { const x = s.value; return x.art === 'fGrund' ? [{ name: 'Fläche', einheit: 'm²' }] : x.art !== 'fInsel' ? [] : x.farbig ? [{ name: 'Ganze', einheit: '' }, { name: 'Angeschnittene', einheit: '' }, { name: 'Fläche', einheit: 'Kästchen' }] : [{ name: 'Fläche etwa', einheit: x.pro ? 'km²' : 'Kästchen' }] })
function dezimal(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/[^\d.,]/g, '').slice(0, 7); setze(i, el.value) }
const plan = computed(() => {
  const p = s.value.art === 'fRechnen' ? s.value.plan : undefined
  if (!p) return null
  /* Ein zerrissener Plan ist immer gleich breit gezeichnet: Das Bild verrät die Länge nicht */
  const k = Math.min(36, 300 / p.b, 190 / p.h), b = p.riss ? 250 : p.b * k, h = p.riss ? 150 : p.h * k
  const zacken = [[0, 0], [16, 21], [-6, 43], [20, 64], [2, 86], [22, 107], [-4, 129], [10, 150]]
  const umriss = p.riss ? `M${b} 0H0V${h}H${b + 10}` : `M0 0H${b}V${h}H0Z`
  const loch = p.loch && { x: (b - p.loch.b * k) / 2, y: (h - p.loch.h * k) / 2, b: p.loch.b * k, h: p.loch.h * k }
  return { ...p, ort: loch, bb: b, hh: h, umriss, flaeche: p.riss ? `M0 0${zacken.map(([x, y]) => `L${b + x} ${y}`).join('')}L0 ${h}Z` : umriss, netz: p.riss || p.loch ? '' : [...Array.from({ length: p.b - 1 }, (_, i) => `M${(i + 1) * k} 0V${h}`), ...Array.from({ length: p.h - 1 }, (_, i) => `M0 ${(i + 1) * k}H${b}`)].join('') }
})

/* ---------- Figuren ordnen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (k, ziel) => { if (ziel !== null) lege(k, Number(ziel)); else nimm(k) } })
const liegt = (k: number) => props.ein.includes(String(k))
function lege(k: number, ziel: number) { const l = props.ein.map((x) => (x === String(k) ? '' : x)), alt = props.ein.indexOf(String(k)); if (l[ziel] && alt >= 0) l[alt] = l[ziel]; l[ziel] = String(k); emit('aendern', l) }
function nimm(k: number) { if (liegt(k)) emit('aendern', props.ein.map((x) => (x === String(k) ? '' : x))) }
function tippKarte(k: number) { if (props.gesperrt) return; if (liegt(k)) { nimm(k); return } const frei = props.ein.indexOf(''); if (frei >= 0) lege(k, frei) }
/** Alle Karten im gleichen Massstab */
const kartenFeld = computed(() => { const l = s.value.art === 'fOrdnen' ? s.value.karten.map(masse) : [{ b: 1, h: 1 }]; return { b: Math.max(...l.map((m) => m.b)), h: Math.max(...l.map((m) => m.h)) } })
const amA = computed(() => (s.value.art === 'fErgaenzen' ? masse(s.value.a) : { b: 1, h: 1 }))
</script>

<template>
  <div class="fs" :class="{ 'fs--breit': s.art === 'fRad' || s.art === 'fSchneiden' || s.art === 'fPizza' || (s.art === 'fRechnen' && s.felder.some((f) => f.genau !== undefined)) }" @keydown="taste" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <template v-if="s.art === 'fZahl'">
      <FlaechenFigur class="fs-bild" :figur="s.figur" :b="feld.b" :h="feld.h" :teppich="s.teppich" :teppich-weg="gesperrt" :randbar="s.nachfahren && !gesperrt" @start="randStart" @bewegt="(p) => entlang(p, fahre)">
        <template v-if="s.ameise">
          <path v-for="i in spur" :key="i" :d="`M${rand[i][0][0] * 40} ${rand[i][0][1] * 40}L${rand[i][1][0] * 40} ${rand[i][1][1] * 40}`" class="fs-spur" />
          <AmeiseBild v-bind="(({ x, y, w }) => ({ x, y, winkel: w }))(ameise ?? start)" />
        </template>
      </FlaechenFigur>
      <div v-if="s.nachfahren" class="fs-hilfe" :class="{ 'fs-unsichtbar': gesperrt }"><p class="fs-klein">Fahre mit dem Finger oder der Maus dem Rand entlang.</p><button type="button" class="fs-knopf" :disabled="!spur.size || gesperrt" @click="nochmals">Nochmals</button></div>
      <label class="fs-antwort"><span>{{ s.name }}:</span><input type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="zahl" /><span>{{ s.einheit }}</span></label>
    </template>

    <template v-else-if="s.art === 'fBauen'">
      <div class="fs-felder" :class="{ 'fs-felder--zwei': s.ziele.length > 1 }">
        <figure v-for="(z, i) in s.ziele" :key="i" class="fs-feld" :class="marke(i)">
          <figcaption v-if="s.ziele.length > 1">Umfang {{ z.umfang }}</figcaption>
          <div class="fs-gitter" role="application" :tabindex="gesperrt ? -1 : 0" :aria-label="`Gitter für das Gehege mit Umfang ${z.umfang}. Bewege dich mit den Pfeiltasten und färbe mit der Leertaste.`" @keydown="pfeil($event, i)" @blur="zeiger = null">
            <FlaechenFigur :figur="ausText(ein[i])" :b="s.b" :h="s.h" zaun :malbar="!gesperrt" :zeiger="zeiger?.i === i ? zeiger.p : null" @start="(p) => { start0 = p; malStart(i, p) }" @bewegt="(p) => malWeiter(i, p)" />
          </div>
          <button type="button" class="fs-knopf" :class="{ 'fs-unsichtbar': gesperrt }" :disabled="!ein[i] || gesperrt" @click="setze(i, '')">Leeren</button>
        </figure>
      </div>
      <p class="fs-klein" :class="{ 'fs-unsichtbar': gesperrt }">Tippe Kästchen an oder fahre darüber.</p>
    </template>

    <template v-else-if="s.art === 'fZiehen'">
      <div class="fs-felder" :class="{ 'fs-felder--zwei': s.ziele.length > 1 }">
        <figure v-for="(z, i) in s.ziele" :key="i" class="fs-feld" :class="marke(i)">
          <figcaption v-if="s.ziele.length > 1">Rechteck {{ i + 1 }}{{ z.seite ? `, eine Seite ${z.seite} lang` : '' }}</figcaption>
          <div class="fs-gitter" role="application" :tabindex="gesperrt ? -1 : 0" :aria-label="`Gitter für Rechteck ${i + 1}. ${seitenText(ein[i])}. Mit den Pfeiltasten änderst du die Seiten.`" @keydown="dehne($event, i)">
            <FlaechenFigur :figur="figurVon(ein[i])" :b="s.b" :h="s.h" zaun :malbar="!gesperrt" @start="(p) => ziehe(i, p, true)" @bewegt="(p) => ziehe(i, p)" />
          </div>
          <p class="fs-seiten" aria-live="polite">{{ seitenText(ein[i]) }}</p>
        </figure>
      </div>
      <p class="fs-klein" :class="{ 'fs-unsichtbar': gesperrt }">Ziehe mit dem Finger oder der Maus von einer Ecke zur anderen.</p>
    </template>

    <template v-else-if="s.art === 'fRechnen'">
      <FlaechenSkizze v-if="s.skizze" :skizze="s.skizze" />
      <KreisBild v-if="s.kreis" :bild="s.kreis" :t="0" />
      <ZusammenhangBild v-if="s.zusammen" :bild="s.zusammen" :t="0" />
      <svg v-if="plan" class="fs-plan" :viewBox="`-64 -40 ${plan.bb + 128} ${plan.hh + 52}`" :style="{ '--b': plan.bb + 128 }" role="img" :aria-label="plan.riss ? 'Zerrissener Plan, rechts fehlt ein Stück' : plan.loch ? 'Rahmen mit Öffnung' : 'Plan mit Länge und Breite'">
        <path :d="plan.flaeche" class="fs-planinnen" /><path v-if="plan.netz" :d="plan.netz" class="fs-plannetz" /><path :d="plan.umriss" class="fs-planrand" />
        <text v-if="plan.tb" :x="plan.bb / 2" y="-14">{{ plan.tb }}</text><text v-if="plan.th" x="-34" :y="plan.hh / 2 + 7">{{ plan.th }}</text><text v-if="plan.innen" :x="plan.bb / 2" :y="plan.hh / 2 + 8">{{ plan.innen }}</text>
        <template v-if="plan.ort && plan.loch"><rect :x="plan.ort.x" :y="plan.ort.y" :width="plan.ort.b" :height="plan.ort.h" class="fs-loch" /><text :x="plan.bb / 2 + 14" :y="plan.ort.y + 25" class="fs-lochtext">{{ plan.loch.tb }}</text><text :x="plan.ort.x + 28" :y="plan.hh / 2 + 18" class="fs-lochtext">{{ plan.loch.th }}</text></template>
      </svg>
      <div class="fs-zahlen" :class="{ 'fs-zahlen--zwei': s.felder.length > 1 }">
        <label v-for="(f, i) in s.felder" :key="i" class="fs-antwort"><span>{{ f.name }}:</span><input type="text" :inputmode="Number.isInteger(f.wert) ? 'numeric' : 'decimal'" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="dezimal($event, i)" /><span class="fs-einheit">{{ f.einheit }}</span></label>
      </div>
    </template>

    <template v-else-if="s.art === 'fSchnitt'">
      <div class="fs-gitter fs-schnittfeld" :class="marke(0)" role="application" :tabindex="gesperrt ? -1 : 0" aria-label="Figur zum Zerschneiden. Wähle mit den Pfeiltasten einen Schnitt und setze ihn mit der Leertaste." @keydown="schnittTaste" @blur="gewaehlt = -1">
        <FlaechenSkizze :skizze="{ ecken: kontur, lab: s.lab }" :netz="s.netz" :schneidbar="!gesperrt" @start="(p) => (strich = { a: p, b: p })" @bewegt="(p) => { if (strich) strich = { a: strich.a, b: p } }" @ende="strichEnde">
          <template #default="{ k }">
            <path v-for="c in liste" :key="c" :d="linie(c, k)" class="fs-schnitt" />
            <path v-if="vorschau" :d="linie(vorschau, k)" class="fs-schnitt fs-schnitt--vor" /><path v-if="gewaehlt >= 0" :d="linie(moeglich[gewaehlt], k)" class="fs-schnitt fs-schnitt--vor" />
          </template>
        </FlaechenSkizze>
      </div>
      <div class="fs-hilfe" :class="{ 'fs-unsichtbar': gesperrt }"><p class="fs-klein">Ziehe mit dem Finger oder der Maus einen Schnitt durch die Figur.</p><button type="button" class="fs-knopf" :disabled="!ein[0] || gesperrt" @click="setze(0, '')">Schnitte löschen</button></div>
      <label class="fs-antwort"><span>Fläche:</span><input type="text" inputmode="numeric" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="dezimal($event, 1)" /><span>cm²</span></label>
    </template>

    <template v-else-if="s.art === 'fSchieben' || s.art === 'fTrapez' || s.art === 'fLinie' || s.art === 'fEcke'">
      <FlaechenLinien :spiel="s" :wert="ein[0] ?? ''" :marke="marken[0] ?? ''" :gesperrt="gesperrt" @setze="(w) => setze(0, w)" />
      <label v-if="s.art === 'fSchieben' || s.art === 'fTrapez'" class="fs-antwort"><span>{{ s.art === 'fTrapez' ? 'Ein Trapez:' : 'Fläche:' }}</span><input type="text" inputmode="numeric" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="dezimal($event, 1)" /><span>cm²</span></label>
    </template>

    <template v-else-if="s.art === 'fGrund' || s.art === 'fInsel'">
      <FlaechenGrund :spiel="s" :gesperrt="gesperrt" />
      <div class="fs-zahlen">
        <label v-for="(f, i) in grundFelder" :key="i" class="fs-antwort"><span>{{ f.name }}:</span><input type="text" inputmode="decimal" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="dezimal($event, i)" /><span>{{ f.einheit }}</span></label>
      </div>
    </template>

    <template v-else-if="s.art === 'fRad' || s.art === 'fSchneiden'">
      <FlaechenKreis :spiel="s" :wert="ein[0] ?? ''" :marke="marken[0] ?? ''" :gesperrt="gesperrt" @setze="(w) => setze(0, w)" />
      <label class="fs-antwort"><span>{{ s.art === 'fRad' ? 'Spur:' : 'Fläche:' }}</span><input type="text" inputmode="decimal" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="dezimal($event, 1)" /><span>{{ s.einheit }}{{ s.art === 'fSchneiden' ? '²' : '' }}</span></label>
    </template>

    <template v-else-if="s.art === 'fGehege'">
      <FlaechenGehege :zaun="s.zaun" :wert="ein[0] ?? ''" :gesperrt="gesperrt" @setze="(w) => setze(0, w)" />
      <label class="fs-antwort"><span>Grösste Fläche:</span><input type="text" inputmode="numeric" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="dezimal($event, 1)" /><span>m²</span></label>
    </template>

    <template v-else-if="s.art === 'fBeispiel'">
      <div v-for="(z, i) in s.ziele" :key="i" class="fs-beispiel" role="group" :aria-label="z === 'ja' ? 'Rechteck, bei dem es stimmt' : 'Rechteck, bei dem es nicht stimmt'">
        <b v-if="s.ziele.length > 1">{{ z === 'ja' ? 'Hier stimmt es' : 'Hier stimmt es nicht' }}</b>
        <div class="fs-zahlen"><label v-for="(n, j) in ['Länge', 'Breite']" :key="n" class="fs-antwort"><span>{{ n }}:</span><input type="text" inputmode="decimal" autocomplete="off" :value="ein[2 * i + j]" :disabled="gesperrt" :class="marke(2 * i + j)" @input="dezimal($event, 2 * i + j)" /><span>cm</span></label></div>
      </div>
    </template>

    <template v-else-if="s.art === 'fPizza'">
      <div class="fs-zahlen">
        <label v-for="(n, i) in ['Angebot A', 'Angebot B']" :key="n" class="fs-antwort"><span>{{ n }}:</span><input type="text" inputmode="decimal" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="dezimal($event, i)" /><span>cm²</span></label>
      </div>
      <div class="fs-zeile" role="group" aria-label="Wo bekommst du mehr Pizza?">
        <b>Mehr Pizza</b>
        <div class="fs-wahl wahlgruppe"><button v-for="(w, i) in PIZZA_WAHL" :key="w" type="button" class="wahlknopf" :class="[['', 'wahlknopf--b', 'wahlknopf--c'][i], ein[2] === w ? ['wahlknopf--an', marke(2)] : '']" :aria-pressed="ein[2] === w" :disabled="gesperrt" @click="setze(2, w)">{{ w === 'gleich' ? 'beide gleich' : `bei ${w}` }}</button></div>
      </div>
    </template>

    <template v-else-if="s.art === 'fSchere'">
      <div class="fs-paar">
        <figure class="fs-feld"><figcaption>vorher</figcaption><FlaechenFigur :figur="{ ganz: s.vorher }" :b="beide.b" :h="beide.h" zaun alt="Figur vorher" /></figure>
        <figure class="fs-feld"><figcaption>nachher</figcaption><FlaechenFigur :figur="{ ganz: s.nachher }" :b="beide.b" :h="beide.h" zaun alt="Figur nachher" /></figure>
      </div>
      <div v-for="(t, i) in ['Umfang', 'Fläche']" :key="t" class="fs-zeile" role="group" :aria-label="t">
        <b>{{ i ? 'Die Fläche' : 'Der Umfang' }}</b>
        <div class="fs-wahl wahlgruppe"><button v-for="w in VERGLEICH" :key="w" type="button" class="wahlknopf" :class="[FARBE[w], ein[i] === w ? ['wahlknopf--an', marke(i)] : '']" :aria-pressed="ein[i] === w" :disabled="gesperrt" @click="setze(i, w)">{{ w === 'gleich' ? 'bleibt gleich' : `wird ${w}` }}</button></div>
      </div>
    </template>

    <template v-else-if="s.art === 'fTippen'">
      <div class="fs-gitter fs-tippfeld" :class="marke(0)" role="application" :tabindex="gesperrt ? -1 : 0" :aria-label="`Figur aus Kästchen. Wähle mit den Pfeiltasten ein Kästchen. ${wahlZelle ? `Gewählt: Reihe ${wahlZelle[1] + 1}, Spalte ${wahlZelle[0] + 1}` : ''}`" @keydown="tippPfeil">
        <FlaechenFigur :figur="{ ganz: bleibt }" :b="tippMass.b" :h="tippMass.h" zaun :malbar="!gesperrt" @start="nimmWeg" @bewegt="nimmWeg"><rect v-if="wahlZelle" :x="wahlZelle[0] * 40 + 5" :y="wahlZelle[1] * 40 + 5" width="30" height="30" rx="3" class="fs-geistzelle" /></FlaechenFigur>
      </div>
      <p class="fs-klein" :class="{ 'fs-unsichtbar': gesperrt }">Tippe ein anderes Kästchen an, wenn du es dir anders überlegst.</p>
    </template>

    <template v-else-if="s.art === 'fErgaenzen'">
      <div class="fs-felder fs-felder--zwei">
        <figure class="fs-feld"><figcaption>Figur A</figcaption><FlaechenFigur :figur="s.a" :b="Math.max(s.b, amA.b)" :h="Math.max(s.h, amA.h)" alt="Figur A" /></figure>
        <figure class="fs-feld" :class="marke(0)">
          <figcaption>Figur B</figcaption>
          <div class="fs-gitter" role="application" :tabindex="gesperrt ? -1 : 0" aria-label="Gitter mit Figur B. Bewege dich mit den Pfeiltasten und lege mit der Leertaste Kästchen dazu." @keydown="pfeil($event, 0)" @blur="zeiger = null">
            <FlaechenFigur :figur="ausText(ein[0])" :fest="s.zu" :b="s.b" :h="s.h" :malbar="!gesperrt" :zeiger="zeiger ? zeiger.p : null" @start="(p) => { start0 = p; malStart(0, p) }" @bewegt="(p) => malWeiter(0, p)" />
          </div>
        </figure>
      </div>
      <p class="fs-klein" :class="{ 'fs-unsichtbar': gesperrt }">Einmal tippen: ganzes Kästchen. Nochmals tippen: halbes Kästchen.</p>
    </template>

    <template v-else-if="s.art === 'fOrdnen'">
      <div class="fs-karten" role="group" aria-label="Figuren">
        <button v-for="(f, i) in s.karten" :key="i" type="button" class="fs-karte" :class="{ 'fs-weg': liegt(i) }" :disabled="gesperrt || liegt(i)" :aria-label="`Figur ${FIGUR_NAMEN[i]}`" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))"><b>{{ FIGUR_NAMEN[i] }}</b><FlaechenFigur :figur="f" v-bind="kartenFeld" klein /></button>
      </div>
      <ol class="fs-plaetze">
        <li v-for="(k, j) in ein" :key="j" class="fs-platz" :class="[marke(j), { 'fs-platz--ueber': zug?.aktiv && zug.ueber === String(j) }]" :data-ziel="j">
          <span class="fs-nr">{{ j + 1 }}</span>
          <button v-if="k" type="button" class="fs-karte" :disabled="gesperrt" :aria-label="`Figur ${FIGUR_NAMEN[Number(k)]} auf Platz ${j + 1}`" @pointerdown="greif($event, Number(k))" @click="getippt(() => tippKarte(Number(k)))"><b>{{ FIGUR_NAMEN[Number(k)] }}</b><FlaechenFigur :figur="s.karten[Number(k)]" v-bind="kartenFeld" klein /></button>
        </li>
      </ol>
      <p class="fs-klein" :class="{ 'fs-unsichtbar': gesperrt }">Auf Platz 1 kommt die Figur mit der kleinsten Fläche.</p>
      <Teleport to="body"><div v-if="zug?.aktiv" data-thema="schueler" class="fs-karte fs-geist" :style="{ width: `${zug.breite}px`, minHeight: `${zug.hoehe}px`, ...handStil(zug, 0) }" aria-hidden="true"><b>{{ FIGUR_NAMEN[zug.teil] }}</b><FlaechenFigur :figur="s.karten[zug.teil]" v-bind="kartenFeld" klein /></div></Teleport>
    </template>
  </div>
</template>

<style scoped>
.fs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.fs p { margin: 0; }
button { font: inherit; color: inherit; }
.fs-bild { max-width: 460px; }
.fs-klein { text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.fs-hilfe { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); }
.fs-unsichtbar { visibility: hidden; }
.fs-knopf { min-height: 44px; padding: 0 var(--abstand-4); font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.fs-knopf:disabled { opacity: 0.45; }
.fs-spur { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 7; stroke-linecap: round; }
.fs-antwort { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input {
  box-sizing: border-box; width: 4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
.fs--breit input { width: 5.2em; }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }

.fs-zahlen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
.fs-zahlen--zwei .fs-antwort > span:first-child { min-width: 4.4em; text-align: right; }
.fs-beispiel { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); }
.fs-einheit { min-width: 1.6em; }
.fs .fs-seiten { font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); }
.fs-plan { display: block; width: min(100%, calc(var(--b) * 1px)); }
.fs-plan text { fill: var(--aufg-frage-text); font-size: 21px; font-weight: 700; text-anchor: middle; }
.fs-planinnen { fill: var(--aufg-bild-blau); opacity: 0.35; }
.fs-plannetz { fill: none; stroke: var(--aufg-karte); stroke-width: 2; }
.fs-planrand { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 5; stroke-linejoin: round; stroke-linecap: round; }

.fs-loch { fill: var(--aufg-karte); stroke: var(--aufg-bild-orange); stroke-width: 5; stroke-linejoin: round; }
.fs-plan .fs-lochtext { font-size: 18px; }

.fs-schnittfeld { box-sizing: border-box; padding: var(--abstand-1); border: var(--linie-mittel) solid transparent; max-width: 480px; }
.fs-schnitt { fill: none; stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; }
.fs-schnitt--vor { stroke: var(--aufg-gold-1); stroke-dasharray: 9 8; }
.fs-tippfeld { box-sizing: border-box; max-width: 360px; border: var(--linie-mittel) solid transparent; }
.fs-geistzelle { fill: none; stroke: var(--aufg-gold-1); stroke-width: 3; stroke-dasharray: 6 5; }
.fs-paar { display: grid; grid-template-columns: repeat(2, minmax(0, 250px)); justify-content: center; gap: var(--abstand-4); width: 100%; }
.fs-zeile { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2) var(--abstand-3); width: 100%; }
.fs-zeile > b { min-width: 6em; }
.fs-wahl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-3); width: min(100%, 460px); }
.fs-wahl button { min-height: 48px; padding: var(--abstand-1); font-size: var(--text-normal); }

.fs-felder { display: grid; grid-template-columns: minmax(0, 400px); justify-content: center; gap: var(--abstand-4); width: 100%; }
.fs-felder--zwei { grid-template-columns: repeat(2, minmax(0, 300px)); }
.fs-feld { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); box-sizing: border-box; min-width: 0; margin: 0; padding: var(--abstand-1); border: var(--linie-mittel) solid transparent; border-radius: var(--radius); }
.fs-feld figcaption { font-weight: var(--gewicht-fett); }
.fs-gitter { width: 100%; border-radius: var(--radius-klein); }
.fs-gitter:focus { outline: none; }
.fs-gitter:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }

.fs-karten, .fs-plaetze { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-text); margin: 0; padding: 0; list-style: none; }
.fs-karte { position: relative; box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 100%; min-width: 0; min-height: 118px; padding: 22px var(--abstand-1) var(--abstand-1); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.fs-karte > b { position: absolute; top: 2px; left: 8px; font-size: var(--text-normal); color: var(--aufg-gold-1); }
.fs-karte:not(:disabled) { cursor: grab; }
.fs-karte:disabled { opacity: 1; }
.fs-weg { visibility: hidden; }
.fs-platz { display: flex; flex-direction: column; align-items: center; gap: 2px; box-sizing: border-box; min-height: 156px; padding: var(--abstand-1); background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.fs-platz--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.fs-nr { font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--aufg-text-klein); }
.fs-geist { position: fixed; left: 0; top: 0; z-index: var(--ebene-hand); color: var(--aufg-frage-text); pointer-events: none; background: var(--aufg-karte); border-color: var(--aufg-gold-1); }

.fs .fs-richtig { border-color: var(--aufg-richtig); }
.fs .fs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.fs .fs-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (max-width: 600px) {
  .fs-karten, .fs-plaetze { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fs-felder--zwei { grid-template-columns: minmax(0, 300px); }
}
</style>
