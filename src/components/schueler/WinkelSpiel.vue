<script setup lang="ts">
/* Die Spiel-Aufgaben zu «Winkel und Konstruktionen»: Winkel drehen, Geodreieck anlegen, antippen, sortieren, ordnen, rechnen, Punkt setzen, Plättchen legen, Stäbe wählen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (Regeln in winkelSpiel.ts). */
import { computed, ref } from 'vue'
import type { SpielMarke, WinkelSpiel } from '../../api'
import { istDreieck, KARTEN_NAMEN, WINKEL_FARBEN } from '../../api/winkelSpiel'
import { dorthin, rund, type P, type WBogen, type WFigur, type WLinie } from '../../api/winkelFigur'
import { handStil, useZiehen } from './ziehen'
import WinkelBild from './WinkelBild.vue'

const props = defineProps<{ spiel: WinkelSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `ws-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : x)))
const taste = (e: KeyboardEvent) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }
function zahl(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); setze(i, el.value) }
const einst = (g: number) => ((g % 360) + 360) % 360

/* ---------- Drehen und Geodreieck ---------- */
const flaeche = ref<HTMLElement | null>(null)
const zieht = ref(false)
const M: P = [170, 130]
let versatz = 0
function richtungVon(e: PointerEvent): number {
  const r = flaeche.value!.getBoundingClientRect(), k = 340 / r.width
  const w = (Math.atan2(M[1] - (e.clientY - r.top) * k, (e.clientX - r.left) * k - M[0]) * 180) / Math.PI
  return einst(w)
}
function greifDreh(e: PointerEvent) {
  if (props.gesperrt || (s.value.art !== 'wDrehen' && s.value.art !== 'wMessen')) return
  zieht.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  /* Das Geodreieck dreht sich mit dem Finger mit, der Schenkel springt zum Finger */
  versatz = s.value.art === 'wMessen' ? Number(props.ein[0]) - richtungVon(e) : 0
  if (s.value.art === 'wDrehen') schiebDreh(e)
}
function schiebDreh(e: PointerEvent) {
  if (!zieht.value) return
  const w = richtungVon(e)
  if (s.value.art === 'wDrehen') { const g = Math.round(einst(w - s.value.basis) / 5) * 5 % 360; if (g) setze(0, String(g)) }
  else if (s.value.art === 'wMessen') { let r = Math.round(einst(w + versatz)); for (const z of [s.value.basis, s.value.basis + s.value.grad]) for (const v of [0, 180]) if (Math.abs(einst(r - z - v + 180) - 180) <= 4) r = einst(z + v); setze(0, String(r)) }
}
function drehe(d: number) {
  const g = Number(props.ein[0])
  if (s.value.art === 'wDrehen') setze(0, String(Math.min(355, Math.max(5, g + d))))
  else setze(0, String(einst(g + d)))
}
const drehFigur = computed<WFigur>(() => {
  const x = s.value
  if (x.art === 'wDrehen') {
    const g = Number(props.ein[0]), recht = x.hilfe ? [{ a: M, b: dorthin(M, x.basis + 90, 105), s: 'hilf' as const }] : []
    return { b: 340, h: 260, alt: 'Winkel zum Einstellen', linien: [...recht, { a: M, b: dorthin(M, x.basis, 118) }, { a: M, b: dorthin(M, x.basis + g, 118), s: 'bunt' }], boegen: [{ x: M[0], y: M[1], von: x.basis, bis: x.basis + g, r: 46 }], punkte: [{ p: M }, { p: dorthin(M, x.basis + g, 118), f: 'a' }] }
  }
  if (x.art === 'wMessen') return { b: 340, h: 260, alt: 'Winkel mit Geodreieck', linien: [{ a: M, b: dorthin(M, x.basis, 128) }, { a: M, b: dorthin(M, x.basis + x.grad, 128) }], boegen: [{ x: M[0], y: M[1], von: x.basis, bis: x.basis + x.grad, r: 34 }], punkte: [{ p: M }], geo: { x: M[0], y: M[1], rot: Number(props.ein[0]), r: 112 } }
  return { b: 1, h: 1, alt: '' }
})

/* ---------- Karten in Körbe oder auf Plätze legen ---------- */
const gewaehlt = ref<number | null>(null)
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (k, ziel) => { if (ziel !== null) lege(k, Number(ziel)); else if (liegt(k)) nimm(k) } })
const liegt = (k: number) => (s.value.art === 'wSortieren' ? props.ein[k] !== '' : props.ein.includes(String(k)))
function lege(k: number, ziel: number) {
  if (s.value.art === 'wSortieren') setze(k, String(ziel))
  else { const l = props.ein.map((x) => (x === String(k) ? '' : x)); const alt = props.ein.indexOf(String(k)); if (l[ziel] && alt >= 0) l[alt] = l[ziel]; l[ziel] = String(k); emit('aendern', l) }
  gewaehlt.value = null
}
function nimm(k: number) { if (s.value.art === 'wSortieren') setze(k, ''); else emit('aendern', props.ein.map((x) => (x === String(k) ? '' : x))); gewaehlt.value = null }
/** Antippen: Bei «ordnen» geht die Karte auf den nächsten freien Platz, bei «sortieren» wählt man danach den Korb */
function tippKarte(k: number) {
  if (props.gesperrt) return
  if (liegt(k)) { nimm(k); return }
  if (s.value.art === 'wOrdnen') { const frei = props.ein.indexOf(''); if (frei >= 0) lege(k, frei) }
  else gewaehlt.value = gewaehlt.value === k ? null : k
}
function tippKorb(j: number) { if (!props.gesperrt && gewaehlt.value !== null) lege(gewaehlt.value, j) }
const karten = computed(() => (s.value.art === 'wSortieren' || s.value.art === 'wOrdnen' ? s.value.karten : []))
const mitText = computed(() => !!karten.value[0]?.text)
/** Die Zeichnung wächst mit jedem gelegten Schritt */
const bauFigur = computed<WFigur | null>(() => {
  const x = s.value
  if (x.art !== 'wOrdnen' || !x.teile || !x.grund) return null
  const an = props.ein.filter(Boolean).map((k) => x.teile![Number(k)])
  const alle = <K extends 'linien' | 'boegen' | 'kreise' | 'punkte'>(k: K) => [...(x.grund![k] ?? []), ...an.flatMap((t) => (t[k] ?? []) as object[])] as NonNullable<WFigur[K]>
  return { ...x.grund, linien: alle('linien'), boegen: alle('boegen'), kreise: alle('kreise'), punkte: alle('punkte') }
})

/* ---------- Diagonalen selber ziehen ---------- */
const diagonalen = ref<number[]>([])
const zahlFigur = computed<WFigur | null>(() => {
  const x = s.value
  if (x.art !== 'wZahlen') return null
  return x.ziehen ? { ...x.figur, linien: [...(x.figur.linien ?? []), ...diagonalen.value.map((i) => ({ a: x.ziehen!.von, b: x.ziehen!.zu[i], s: 'bunt' as const }))] } : x.figur
})
const ziehPunkte = computed<WFigur | null>(() => (s.value.art === 'wZahlen' && s.value.ziehen ? { ...zahlFigur.value!, punkte: [...(s.value.figur.punkte ?? []).map((p) => ({ ...p })), ...s.value.ziehen.zu.map((p) => ({ p }))] } : null))
const ziehZiele = computed(() => (s.value.art === 'wZahlen' && s.value.ziehen ? s.value.ziehen.zu.map((_, i) => (s.value.art === 'wZahlen' ? s.value.figur.punkte?.length ?? 0 : 0) + i) : []))
function diagonale(i: number) { diagonalen.value = diagonalen.value.includes(i) ? diagonalen.value.filter((x) => x !== i) : [...diagonalen.value, i] }

/* ---------- Punkt auf dem Gitter ---------- */
const K = 30, R = 28
const px = (p: P): P => [R + p[0] * K, R + p[1] * K]
const meinPunkt = computed<P | null>(() => { const m = /^(\d+),(\d+)$/.exec(props.ein[0] ?? ''); return m && s.value.art === 'wPunkt' ? [Number(m[1]), Number(m[2])] : null })
const gitterMasse = computed(() => (s.value.art === 'wPunkt' ? { b: s.value.b * K + 2 * R, h: s.value.h * K + 2 * R } : { b: 1, h: 1 }))
const gitter = ref<SVGSVGElement | null>(null)
function setzePunkt(e: PointerEvent) {
  const x = s.value
  if (x.art !== 'wPunkt' || props.gesperrt) return
  const r = gitter.value!.getBoundingClientRect(), k = gitterMasse.value.b / r.width
  const p: P = [Math.round(((e.clientX - r.left) * k - R) / K), Math.round(((e.clientY - r.top) * k - R) / K)]
  setze(0, `${Math.min(x.b, Math.max(0, p[0]))},${Math.min(x.h, Math.max(0, p[1]))}`)
}
function greifPunkt(e: PointerEvent) { if (props.gesperrt) return; zieht.value = true; (e.currentTarget as Element).setPointerCapture?.(e.pointerId); setzePunkt(e) }
function schiebPunkt(e: PointerEvent) { if (zieht.value) setzePunkt(e) }
function pfeil(e: KeyboardEvent) {
  const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, P>)[e.key]
  const x = s.value
  if (!d || x.art !== 'wPunkt' || props.gesperrt) return
  e.preventDefault()
  const p = meinPunkt.value ?? x.start
  setze(0, `${Math.min(x.b, Math.max(0, p[0] + d[0]))},${Math.min(x.h, Math.max(0, p[1] + d[1]))}`)
}
const strecken = computed<[P, P][]>(() => {
  const x = s.value, m = meinPunkt.value
  if (x.art !== 'wPunkt') return []
  const f = x.fest.map((y) => px(y.p))
  const l: [P, P][] = x.ecken ? f.map((p, i) => [p, f[(i + 1) % f.length]]) : x.zeige === 'dreieck' ? [[f[0], f[1]]] : []
  return m && x.zeige === 'dreieck' ? [...l, [f[0], px(m)], [f[1], px(m)]] : l
})
/** Der Name eines Punkts steht ausserhalb der Figur, damit keine Linie durch ihn geht */
/** Der Name einer Strasse steht am Ende der Linie, dort, wo kein Punkt und kein Buchstabe im Weg ist */
function linienOrt(l: { a: P; b: P }): P {
  const x = s.value
  const belegt = x.art === 'wPunkt' ? x.fest.flatMap((f) => [px(f.p), nameOrt(f.p, 18)]) : []
  const orte = [l.b, l.a].flatMap((p) => { const q = px(p); return [[-10, -8], [10, -8], [-10, 20], [10, 20]].map(([dx, dy]): P => [q[0] + dx, q[1] + dy]) })
    .filter((o) => o[0] >= 8 && o[0] <= gitterMasse.value.b - 8 && o[1] >= 16 && o[1] <= gitterMasse.value.h - 4)
  const frei = (o: P) => Math.min(99, ...belegt.map((q) => Math.hypot(q[0] - o[0], q[1] - o[1])))
  return orte.find((o) => frei(o) >= K) ?? orte.sort((o, q) => frei(q) - frei(o))[0]!
}
function nameOrt(p: P, weit: number): P {
  const x = s.value, q = px(p)
  if (x.art !== 'wPunkt') return q
  const l = [...x.fest.map((f) => px(f.p)), ...(x.zeige === 'dreieck' && meinPunkt.value ? [px(meinPunkt.value)] : [])]
  const m: P = [l.reduce((a, y) => a + y[0], 0) / l.length, l.reduce((a, y) => a + y[1], 0) / l.length]
  const eck = (x.ecken || x.zeige === 'dreieck') && l.some((y) => y[0] === q[0] && y[1] === q[1])
  const d = eck ? [q[0] - m[0], q[1] - m[1]] : [q[0] > gitterMasse.value.b - 40 ? -1 : 1, -1], n = Math.hypot(d[0], d[1]) || 1
  return [q[0] + (d[0] / n) * weit, q[1] + (d[1] / n) * weit + 6]
}
const helfer = computed<[P, P][]>(() => (s.value.art === 'wPunkt' && s.value.zeige === 'strecken' && meinPunkt.value ? s.value.fest.map((f): [P, P] => [px(f.p), px(meinPunkt.value!)]) : []))
/** Der Umkreis geht immer durch A, der Inkreis berührt immer die erste Seite */
const kreisR = computed(() => {
  const x = s.value, m = meinPunkt.value
  if (x.art !== 'wPunkt' || !m) return 0
  if (x.zeige === 'umkreis' || (props.gesperrt && x.soll[0].art === 'gleichweit' && x.ecken)) return Math.hypot(m[0] - x.fest[0].p[0], m[1] - x.fest[0].p[1]) * K
  if (x.zeige !== 'inkreis') return 0
  const [a, b] = x.fest.map((f) => f.p)
  return (Math.abs((b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])) * K
})

/* ---------- Plättchen legen ---------- */
const schalter = (i: number) => { if (!props.gesperrt) setze(i, props.ein[i] ? '' : '1') }
const reihenfolge = ref<number[]>([])
function platte(i: number) { if (props.gesperrt) return; reihenfolge.value = props.ein[i] ? reihenfolge.value.filter((x) => x !== i) : [...reihenfolge.value.filter((x) => x !== i), i]; schalter(i) }
const legeFigur = computed<WFigur>(() => {
  const x = s.value
  if (x.art !== 'wLegen') return { b: 1, h: 1, alt: '' }
  const m: P = x.ziel === 180 ? [170, 150] : [170, 125], r = x.ziel === 180 ? 120 : 100
  const an = props.ein.map((_, i) => i).filter((i) => props.ein[i]).sort((a, b) => (reihenfolge.value.indexOf(a) + 99) % 99 - (reihenfolge.value.indexOf(b) + 99) % 99)
  let w = 0
  const boegen: WBogen[] = [], grenzen: WLinie[] = []
  if (x.schon) { boegen.push({ x: m[0], y: m[1], von: 0, bis: x.schon, r, f: 'g', t: `${x.schon}°` }); w = x.schon }
  an.forEach((i) => { boegen.push({ x: m[0], y: m[1], von: w, bis: Math.min(w + x.teile[i], w + 359), r: r - (w >= x.ziel ? 14 : 0), f: WINKEL_FARBEN[i % 3], t: `${x.teile[i]}°` }); w += x.teile[i]; if (w < x.ziel) grenzen.push({ a: m, b: dorthin(m, w, r), s: 'duenn' }) })
  return { b: 340, h: x.ziel === 180 ? 190 : 250, alt: `Gelegt sind ${an.length} Plättchen`, boegen, linien: [...grenzen, { a: x.ziel === 180 ? dorthin(m, 180, 140) : m, b: dorthin(m, 0, x.ziel === 180 ? 140 : 118) }], kreise: x.ziel === 180 ? [{ p: m, r, teil: [0, 180] }] : [{ p: m, r }], punkte: [{ p: m }] }
})
const kleinWinkel = (g: number, i: number): WFigur => {
  const l: P[] = [[0, 0], dorthin([0, 0], 0, 40), dorthin([0, 0], g, 40), ...(g > 90 ? [dorthin([0, 0], 90, 40)] : [])]
  const x0 = Math.min(...l.map((p) => p[0])), y1 = Math.min(...l.map((p) => p[1])), m: P = [rund(37 - (x0 + 40) / 2), rund(26 - y1 / 2)]
  return { b: 74, h: 52, alt: `${g} Grad`, boegen: [{ x: m[0], y: m[1], von: 0, bis: g, r: 32, f: WINKEL_FARBEN[i % 3] }], linien: [{ a: m, b: dorthin(m, 0, 34) }, { a: m, b: dorthin(m, g, 34) }] }
}

/* ---------- Stäbe ---------- */
const stabBild = computed(() => {
  const x = s.value
  if (x.art !== 'wStaebe' || !props.gesperrt) return null
  const l = x.laengen.filter((_, i) => props.ein[i]).sort((a, b) => b - a)
  if (l.length !== 3 || !istDreieck(l)) return null
  const [c, a, b] = l, k = Math.min(300 / c, 150 / b), cx = (b * b + c * c - a * a) / (2 * c), h = Math.sqrt(Math.max(0, b * b - cx * cx))
  const A: P = [170 - (c * k) / 2, 160], B: P = [170 + (c * k) / 2, 160], C: P = [A[0] + cx * k, 160 - h * k]
  return { b: 340, h: 190, alt: 'Dreieck aus den gewählten Stäben', linien: [{ a: A, b: B, s: 'bunt' as const, neu: true }, { a: A, b: C, neu: true }, { a: B, b: C, neu: true }], punkte: [{ p: A }, { p: B }, { p: C }] }
})
const laengste = computed(() => (s.value.art === 'wStaebe' ? Math.max(...s.value.laengen) : 1))
</script>

<template>
  <div class="ws" @keydown="taste" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <template v-if="s.art === 'wDrehen' || s.art === 'wMessen'">
      <div ref="flaeche" class="ws-dreh" :class="{ 'ws-dreh--fest': gesperrt }" @pointerdown="greifDreh" @pointermove="schiebDreh" @pointerup="zieht = false" @pointercancel="zieht = false"><WinkelBild :figur="drehFigur" /></div>
      <div v-if="!gesperrt" class="ws-reihe">
        <button type="button" class="ws-knopf" :aria-label="s.art === 'wDrehen' ? 'Winkel kleiner machen' : 'Geodreieck nach rechts drehen'" @click="drehe(s.art === 'wDrehen' ? -5 : -1)">↻</button>
        <span class="ws-klein">{{ s.art === 'wDrehen' ? 'Ziehe den blauen Schenkel.' : 'Drehe das Geodreieck mit dem Finger oder der Maus.' }}</span>
        <button type="button" class="ws-knopf" :aria-label="s.art === 'wDrehen' ? 'Winkel grösser machen' : 'Geodreieck nach links drehen'" @click="drehe(s.art === 'wDrehen' ? 5 : 1)">↺</button>
      </div>
      <label v-if="s.art === 'wMessen'" class="ws-antwort">Winkel: <input type="text" inputmode="numeric" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="zahl($event, 1)" />°</label>
    </template>

    <div v-else-if="s.art === 'wTippen'" class="ws-bild"><WinkelBild :figur="s.figur" :tippbar="s.was" :ziele="s.ziele" :ein="ein" :marken="marken" :gesperrt="gesperrt" @tippen="schalter" /></div>

    <template v-else-if="s.art === 'wSortieren' || s.art === 'wOrdnen'">
      <div v-if="bauFigur" class="ws-bild ws-bild--bau"><WinkelBild :figur="bauFigur" fertig /></div>
      <div class="ws-karten" :class="{ 'ws-karten--text': mitText }" role="group" aria-label="Karten">
        <button v-for="(k, i) in karten" :key="i" type="button" class="ws-karte" :class="{ 'ws-weg': liegt(i), 'ws-karte--an': gewaehlt === i }" :disabled="gesperrt || liegt(i)" :aria-pressed="gewaehlt === i" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))">
          <template v-if="k.figur"><b>{{ KARTEN_NAMEN[i] }}</b><WinkelBild :figur="k.figur" klein /></template><template v-else>{{ k.text }}</template>
        </button>
      </div>
      <div v-if="s.art === 'wSortieren'" class="ws-koerbe" :class="`ws-koerbe--${s.koerbe.length}`">
        <div v-for="(name, j) in s.koerbe" :key="j" class="ws-korb" :class="{ 'ws-korb--bereit': gewaehlt !== null || zug?.aktiv, 'ws-korb--ueber': zug?.aktiv && zug.ueber === String(j) }" :data-ziel="j" @click="tippKorb(j)">
          <button type="button" class="ws-korbname" :disabled="gesperrt || gewaehlt === null" @click.stop="tippKorb(j)">{{ name }}</button>
          <div class="ws-inhalt" :class="{ 'ws-inhalt--text': mitText }">
            <template v-for="(k, i) in karten" :key="i">
              <button v-if="ein[i] === String(j)" type="button" class="ws-karte ws-karte--drin" :class="marke(i)" :disabled="gesperrt" @pointerdown="greif($event, i)" @click.stop="getippt(() => tippKarte(i))"><template v-if="k.figur"><b>{{ KARTEN_NAMEN[i] }}</b><WinkelBild :figur="k.figur" klein /></template><template v-else>{{ k.text }}</template></button>
            </template>
          </div>
        </div>
      </div>
      <ol v-else class="ws-plaetze" :class="{ 'ws-plaetze--text': mitText }">
        <li v-for="(k, j) in ein" :key="j" class="ws-platz" :class="[marke(j), { 'ws-korb--ueber': zug?.aktiv && zug.ueber === String(j) }]" :data-ziel="j">
          <span class="ws-nr">{{ j + 1 }}</span>
          <button v-if="k" type="button" class="ws-karte ws-karte--drin" :disabled="gesperrt" @pointerdown="greif($event, Number(k))" @click="getippt(() => tippKarte(Number(k)))"><template v-if="karten[Number(k)].figur"><b>{{ KARTEN_NAMEN[Number(k)] }}</b><WinkelBild :figur="karten[Number(k)].figur!" klein /></template><template v-else>{{ karten[Number(k)].text }}</template></button>
        </li>
      </ol>
      <Teleport to="body"><div v-if="zug?.aktiv" data-thema="schueler" class="ws-geist" :style="{ width: `${zug.breite}px`, minHeight: `${zug.hoehe}px`, ...handStil(zug, 0) }" aria-hidden="true"><template v-if="karten[zug.teil].figur"><b>{{ KARTEN_NAMEN[zug.teil] }}</b><WinkelBild :figur="karten[zug.teil].figur!" klein /></template><template v-else>{{ karten[zug.teil].text }}</template></div></Teleport>
    </template>

    <template v-else-if="s.art === 'wZahlen'">
      <div class="ws-bild"><WinkelBild v-if="ziehPunkte" :figur="ziehPunkte" tippbar="punkt" :ziele="ziehZiele" :ein="ziehZiele.map((_, i) => (diagonalen.includes(i) ? '1' : ''))" :gesperrt="gesperrt" @tippen="diagonale" /><WinkelBild v-else :figur="zahlFigur!" /></div>
      <p v-if="s.ziehen && !gesperrt" class="ws-klein">Tippe die Ecken an: So ziehst du Diagonalen von A aus.</p>
      <div class="ws-felder">
        <label v-for="(f, i) in s.felder" :key="i" class="ws-antwort"><span>{{ f.name }} =</span><input type="text" inputmode="numeric" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="zahl($event, i)" /><span class="ws-einheit">{{ f.einheit === undefined ? '°' : f.einheit }}</span></label>
      </div>
    </template>

    <template v-else-if="s.art === 'wPunkt'">
      <svg ref="gitter" :viewBox="`0 0 ${gitterMasse.b} ${gitterMasse.h}`" class="ws-gitter" :class="{ 'ws-dreh--fest': gesperrt }" role="application" :tabindex="gesperrt ? -1 : 0" :aria-label="`Gitter. Setze den Punkt ${s.name} mit den Pfeiltasten.`" @pointerdown="greifPunkt" @pointermove="schiebPunkt" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="pfeil">
        <rect :width="gitterMasse.b" :height="gitterMasse.h" class="ws-luft" />
        <path v-for="x in s.b + 1" :key="`x${x}`" :d="`M${R + (x - 1) * K} ${R} V${R + s.h * K}`" class="ws-netz" /><path v-for="y in s.h + 1" :key="`y${y}`" :d="`M${R} ${R + (y - 1) * K} H${R + s.b * K}`" class="ws-netz" />
        <template v-for="(l, i) in s.linien" :key="`g${i}`"><line :x1="px(l.a)[0]" :y1="px(l.a)[1]" :x2="px(l.b)[0]" :y2="px(l.b)[1]" class="ws-gerade" /><text :x="linienOrt(l)[0]" :y="linienOrt(l)[1]" class="ws-text">{{ l.t }}</text></template>
        <line v-for="([a, b], i) in strecken" :key="`s${i}`" :x1="a[0]" :y1="a[1]" :x2="b[0]" :y2="b[1]" class="ws-seite" />
        <line v-for="([a, b], i) in helfer" :key="`h${i}`" :x1="a[0]" :y1="a[1]" :x2="b[0]" :y2="b[1]" class="ws-helfer" />
        <circle v-if="meinPunkt && kreisR" :cx="px(meinPunkt)[0]" :cy="px(meinPunkt)[1]" :r="kreisR" class="ws-kreis" />
        <g v-for="f in s.fest" :key="f.t"><circle :cx="px(f.p)[0]" :cy="px(f.p)[1]" r="6" class="ws-fest" /><text :x="nameOrt(f.p, 18)[0]" :y="nameOrt(f.p, 18)[1]" class="ws-text">{{ f.t }}</text></g>
        <g v-if="meinPunkt" class="ws-mein" :class="marke(0)"><circle :cx="px(meinPunkt)[0]" :cy="px(meinPunkt)[1]" r="9" /><text :x="nameOrt(meinPunkt, 21)[0]" :y="nameOrt(meinPunkt, 21)[1]" class="ws-text">{{ s.name }}</text></g>
      </svg>
      <p v-if="!gesperrt" class="ws-klein">{{ meinPunkt ? `Ziehe ${s.name} an die richtige Stelle.` : `Tippe aufs Gitter, um ${s.name} zu setzen.` }}</p>
    </template>

    <template v-else-if="s.art === 'wLegen'">
      <div class="ws-bild"><WinkelBild :figur="legeFigur" /></div>
      <div class="ws-reihe ws-teile" role="group" aria-label="Winkelplättchen"><button v-for="(t, i) in s.teile" :key="i" type="button" class="ws-karte ws-teil" :class="[ein[i] ? 'ws-karte--an' : '', marke(i)]" :aria-pressed="!!ein[i]" :disabled="gesperrt" @click="platte(i)"><WinkelBild :figur="kleinWinkel(t, i)" klein /><b>{{ t }}°</b></button></div>
    </template>

    <template v-else-if="s.art === 'wStaebe'">
      <div v-if="stabBild" class="ws-bild ws-bild--bau"><WinkelBild :figur="stabBild" fertig /></div>
      <div class="ws-staebe" role="group" aria-label="Stäbe"><button v-for="(l, i) in s.laengen" :key="i" type="button" class="ws-stab" :class="[ein[i] ? 'ws-karte--an' : '', marke(i)]" :aria-pressed="!!ein[i]" :disabled="gesperrt" @click="schalter(i)"><span class="ws-holz" :style="{ width: `${(l / laengste) * 100}%` }" /><b>{{ l }} cm</b></button></div>
    </template>
  </div>
</template>

<style scoped>
.ws { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.ws p { margin: 0; }
button { font: inherit; color: inherit; }
input {
  box-sizing: border-box; width: 4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.ws-klein { text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.ws-bild { width: min(100%, 440px); }
.ws-bild--bau { width: min(100%, 360px); }
.ws-dreh { width: min(100%, 440px); touch-action: none; cursor: grab; }
.ws-dreh:active { cursor: grabbing; }
.ws-dreh--fest, .ws-dreh--fest:active { cursor: default; }
.ws-reihe { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--abstand-3); }
.ws-reihe .ws-klein { flex: 1 1 0; min-width: 0; max-width: 260px; }
.ws-knopf { flex: none; width: var(--spiel-zeile); height: var(--spiel-zeile); padding: 0; font-size: 1.3em; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.ws-felder { display: grid; grid-template-columns: auto; justify-items: end; gap: var(--abstand-2); }
.ws-antwort { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); white-space: nowrap; }
.ws-einheit { min-width: 1.2em; text-align: left; }

.ws-karten { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); justify-content: center; gap: var(--abstand-2); width: var(--spiel-tafel); }
.ws-karten--text { grid-template-columns: 1fr; width: var(--spiel-text); }
.ws-karte { position: relative; box-sizing: border-box; min-width: 0; padding: var(--abstand-2); font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); line-height: 1.35; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.ws-karte > b { position: absolute; top: 2px; left: 7px; color: var(--aufg-gold-1); }
.ws-karten--text .ws-karte, .ws-inhalt--text .ws-karte, .ws-plaetze--text .ws-karte { text-align: left; padding: var(--abstand-2) var(--abstand-3); }
.ws-karte:not(:disabled) { cursor: grab; }
.ws-karte:disabled { opacity: 1; }
.ws-karte.ws-weg { visibility: hidden; }
.ws-karten--text .ws-weg { display: none; }
.ws-karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); outline: var(--linie-mittel) solid var(--aufg-gold-1); }
.ws-koerbe { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-text); }
.ws-koerbe--2, .ws-koerbe--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ws-korb { display: flex; flex-direction: column; gap: var(--abstand-1); min-width: 0; min-height: 104px; padding: var(--abstand-1); background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--aufg-chip-rand); border-radius: var(--radius); }
.ws-korb--bereit { border-color: var(--aufg-gold-rand); cursor: pointer; }
.ws-korb--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ws-korbname { padding: var(--abstand-1) 0; background: none; border: 0; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--aufg-gold-text); hyphens: auto; }
.ws-korbname:disabled { opacity: 1; cursor: default; }
.ws-inhalt { display: grid; grid-template-columns: repeat(auto-fill, minmax(60px, 1fr)); gap: var(--abstand-1); }
.ws-inhalt--text { grid-template-columns: 1fr; }
.ws-inhalt--text .ws-karte { padding: var(--abstand-1) var(--abstand-2); font-size: 15px; }
.ws-karte--drin { width: 100%; }
.ws-plaetze { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: var(--abstand-2); width: var(--spiel-text); margin: 0; padding: 0; list-style: none; }
.ws-plaetze--text { grid-auto-flow: row; }
.ws-platz { display: flex; flex-direction: column; align-items: center; gap: 2px; box-sizing: border-box; min-height: 96px; padding: var(--abstand-1); background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.ws-plaetze--text .ws-platz { flex-direction: row; gap: var(--abstand-2); min-height: 48px; }
.ws-nr { flex: none; min-width: 1.4em; text-align: center; font-weight: var(--gewicht-fett); font-size: var(--text-normal); color: var(--aufg-text-klein); }
.ws-geist { position: fixed; left: 0; top: 0; z-index: var(--ebene-hand); box-sizing: border-box; padding: var(--abstand-2); color: var(--aufg-frage-text); pointer-events: none; font-size: var(--text-normal); background: var(--aufg-karte); border: var(--linie-mittel) solid var(--aufg-gold-1); border-radius: var(--radius-klein); }

.ws-gitter { display: block; width: min(100%, 460px); touch-action: none; cursor: pointer; border-radius: var(--radius); }
.ws-gitter:focus { outline: none; }
.ws-gitter:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.ws-luft { fill: var(--aufg-karte); }
.ws-netz { fill: none; stroke: var(--aufg-trenner); stroke-width: 1; }
.ws-seite { stroke: var(--aufg-frage-text); stroke-width: 3.5; stroke-linecap: round; }
.ws-gerade { stroke: var(--aufg-antwort-a-1); stroke-width: 3; }
.ws-helfer { stroke: var(--aufg-bild-blau); stroke-width: 2.5; stroke-dasharray: 6 5; }
.ws-kreis { fill: var(--aufg-faerbe-leer); stroke: var(--aufg-bild-blau); stroke-width: 3; }
.ws-fest { fill: var(--aufg-frage-text); }
.ws-mein circle { fill: var(--aufg-gold-1); stroke: var(--aufg-karte); stroke-width: 2; }
.ws-mein.ws-richtig circle, .ws-mein.ws-loesung circle { fill: var(--aufg-richtig); }
.ws-mein.ws-fast circle { fill: var(--aufg-fast-ring); }
.ws-text { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 4; stroke-linejoin: round; paint-order: stroke; font-size: 18px; font-weight: 700; text-anchor: middle; pointer-events: none; user-select: none; -webkit-user-select: none; }

.ws-teile { gap: var(--abstand-2); max-width: 460px; }
.ws-teil { display: flex; flex-direction: column; align-items: center; width: 92px; cursor: pointer; }
.ws-teil > b { position: static; color: inherit; }
.ws-staebe { display: grid; gap: var(--abstand-2); width: var(--spiel-kartenliste); }
.ws-stab { display: grid; grid-template-columns: 1fr 4.2em; align-items: center; gap: var(--abstand-2); min-height: var(--spiel-zeile); padding: 0 var(--abstand-3); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.ws-stab:disabled { opacity: 1; }
.ws-stab b { text-align: right; }
.ws-holz { height: 14px; border-radius: 7px; background: var(--aufg-bild-orange); }

.ws .ws-richtig { border-color: var(--aufg-richtig); }
.ws .ws-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.ws .ws-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.ws .ws-karte--an.ws-richtig, .ws .ws-karte--an.ws-loesung { outline-color: var(--aufg-richtig); }
.ws .ws-karte--an.ws-fast { outline-color: var(--aufg-fast-ring); }
@media (max-width: 600px) { .ws-plaetze:not(.ws-plaetze--text) { grid-auto-flow: row; grid-template-columns: repeat(3, minmax(0, 1fr)); } .ws-korbname { font-size: 15px; } .ws-koerbe--3 .ws-inhalt { grid-template-columns: 1fr; } }
</style>
