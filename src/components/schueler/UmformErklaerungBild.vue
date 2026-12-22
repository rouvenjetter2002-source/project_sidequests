<script setup lang="ts">
/* Die Bilder der Erklärungen zu «Terme umformen»: Latte, zwei Balken, Sortieren, Pakete, Wegnehmen.
   Was gesucht ist, steht als «?» da. Ist die Karte gelöst («fertig»), steht dort die Antwort. Der Platz bleibt gleich, nichts springt.
   Bewegung: Was schon auf der Karte davor stand («vorher»), bleibt stehen. Nach der Antwort wandern die Teile sichtbar dorthin, wo sie gezählt werden. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { kurz, type UmformBild } from '../../api/erklaerungUmform'
import type { ANB } from '../../api'
import type { ErkBild } from '../../api/erklaerungKarte'

const props = defineProps<{ bild: UmformBild; vorher?: ErkBild | null; fertig: boolean; still?: boolean }>()
const b = computed(() => props.bild)
const wurzel = ref<HTMLElement | null>(null)
/** Zeigt die Karte zum ersten Mal dieses Bild? Dann erscheinen die Teile der Reihe nach */
const neu = computed(() => !props.still && !(props.vorher?.art === 'umform' && props.vorher.u.art === props.bild.art))
const ruhig = () => props.still || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
const uhren: ReturnType<typeof setTimeout>[] = []
const spaeter = (ms: number, f: () => void) => { uhren.push(setTimeout(f, ms)) }
onBeforeUnmount(() => uhren.forEach(clearTimeout))
/** Am Beamer ist das Bild vergrössert: gemessene Bildschirm-Punkte in die Masse des Bildes umrechnen */
const faktor = (el: HTMLElement) => (el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1) || 1
/** Lässt ein Element von einem anderen Platz an seinen eigenen gleiten */
function gleite(el: HTMLElement, von: DOMRect, wartet = 0) {
  const z = el.getBoundingClientRect()
  const [dx, dy] = [von.left + von.width / 2 - z.left - z.width / 2, von.top + von.height / 2 - z.top - z.height / 2]
  if (Math.abs(dx) + Math.abs(dy) < 2) return
  const f = faktor(el)
  el.animate([{ transform: `translate(${dx / f}px, ${dy / f}px)` }, { transform: 'none' }], { duration: 550, delay: wartet, easing: 'ease-in-out', fill: 'backwards' })
}
/** Breite eines n in Zentimetern: absichtlich keine ganze Zahl */
const N_CM = 7.4
const cm = (t: ANB) => Math.abs(t.a) * N_CM + Math.abs(t.b)
const t = (x: ANB) => kurz(x, b.value.v)
const N = (a: number): ANB => ({ a, b: 0 })
const Z = (z: number): ANB => ({ a: 0, b: z })
const teile = (x: ANB) => [N(x.a), Z(x.b)].filter((y) => y.a || y.b)

/* ---------- Latte ---------- */
/** Nach der Antwort rücken gleiche Stücke zusammen */
const bretter = computed(() => {
  const x = b.value
  if (x.art !== 'latte') return []
  const l = x.teile.map((y, i) => ({ y, i }))
  const ordnen = x.gesucht === 'z' || (x.gesucht === 'n' && props.fertig)
  return ordnen ? [...l.filter((e) => e.y.a), ...l.filter((e) => !e.y.a)] : l
})
/** Das gesuchte Brett: Was schon bekannt ist, steht da */
const gesucht = computed(() => {
  const x = b.value
  if (x.art !== 'latte' || x.luecke === undefined) return ''
  const y = x.teile[x.luecke]
  if (!x.schritt) return props.fertig ? t(y) : '?'
  if (x.schritt === 2) return props.fertig ? t(y) : y.a ? `${t(N(y.a))}+?` : '?'
  return props.fertig && y.a ? `${t(N(y.a))}+?` : '?'
})
const laenge = computed(() => (b.value.art === 'latte' ? b.value.teile.reduce((s, y) => s + cm(y), 0) : 1))

/* ---------- Sortieren: Teile antippen, sie wandern auf ihre Seite ---------- */
const sortiert = ref<number[]>([])
const wackelt = ref(-1)
const liegt = (i: number) => { const x = b.value; return x.art === 'sortieren' && (props.fertig ? x.gesucht === 'z' || !!x.teile[i].a : sortiert.value.includes(i) || (x.gesucht === 'z' && !!x.teile[i].a)) }
function lege(i: number) {
  const x = b.value
  if (x.art !== 'sortieren' || props.fertig) return
  if (!!x.teile[i].a !== (x.gesucht === 'n')) { wackelt.value = -1; requestAnimationFrame(() => { wackelt.value = i }); return }
  sortiert.value = sortiert.value.includes(i) ? sortiert.value.filter((k) => k !== i) : [...sortiert.value, i]
}
/** Platz für alle Teile von Anfang an, damit nichts springt */
const reserve = computed(() => { const x = b.value; if (x.art !== 'sortieren') return 0; const z = x.teile.filter((y) => y.a).length; return Math.max(1, Math.ceil(Math.max(z, x.teile.length - z) / 2)) })
/* Jede Änderung wird als Weg gezeigt: vorher messen, danach vom alten Platz an den neuen gleiten */
const teileAmPlatz = () => new Map([...(wurzel.value?.querySelectorAll<HTMLElement>('[data-teil]') ?? [])].filter((e) => !e.classList.contains('ue-teil--weg')).map((e) => [e.dataset.teil!, e]))
watch([sortiert, () => props.fertig], () => {
  if (b.value.art !== 'sortieren' || ruhig()) return
  const alt = new Map([...teileAmPlatz()].map(([k, e]) => [k, e.getBoundingClientRect()]))
  nextTick(() => { let i = 0; teileAmPlatz().forEach((e, k) => { const r = alt.get(k); if (r) gleite(e, r, props.fertig ? i++ * 90 : 0) }) })
}, { flush: 'pre' })
const auf = (seite: 'n' | 'z') => (b.value.art === 'sortieren' ? b.value.teile.map((y, i) => ({ y, i })).filter((e) => !!e.y.a === (seite === 'n') && liegt(e.i)) : [])

/* ---------- Pakete ---------- */
const paketZahl = computed(() => (b.value.art === 'pakete' ? (b.value.k > 6 ? 3 : b.value.k) : 0))
const offen = (was: 'n' | 'z', innen: boolean) => { const x = b.value; return x.art === 'pakete' && innen === !!x.verteilen && (x.gesucht === was || x.gesucht === 'beide') && (!props.fertig || fliegt.value) }
const nochNicht = (was: 'n' | 'z', innen: boolean) => { const x = b.value; return x.art === 'pakete' && innen === !!x.verteilen && !!x.rest && x.gesucht !== was }

/* Nach der Antwort fliegen die Teile aus den Paketen in die Summe (oder aus der Summe in die Pakete) */
interface Flug { text: string; n: boolean; breit: number; hoch: number; x: number; y: number; dx: number; dy: number; wartet: number }
const flug = ref<Flug[]>([])
watch(() => props.fertig, (f) => {
  const x = b.value
  const w = wurzel.value
  if (!f || x.art !== 'pakete' || x.gesucht === 'k' || !w || ruhig()) return
  const o = w.getBoundingClientRect(), f1 = faktor(w)
  const l: Flug[] = []
  for (const was of ['n', 'z'] as const) {
    if (x.gesucht !== was && x.gesucht !== 'beide') continue
    const summe = w.querySelector(`[data-summe="${was}"]`)!.getBoundingClientRect()
    w.querySelectorAll<HTMLElement>(`[data-inhalt="${was}"]`).forEach((e, i) => {
      const r = e.getBoundingClientRect()
      const weg = { dx: summe.left + summe.width / 2 - r.left - r.width / 2, dy: summe.top + summe.height / 2 - r.top - r.height / 2 }
      const innen = t(was === 'n' ? N(x.innen.a) : Z(x.innen.b))
      l.push({ text: innen, n: was === 'n', breit: r.width, hoch: r.height, x: r.left - o.left + (x.verteilen ? weg.dx : 0), y: r.top - o.top + (x.verteilen ? weg.dy : 0), dx: x.verteilen ? -weg.dx : weg.dx, dy: x.verteilen ? -weg.dy : weg.dy, wartet: i * 130 })
    })
  }
  flug.value = f1 === 1 ? l : l.map((e) => ({ ...e, breit: e.breit / f1, hoch: e.hoch / f1, x: e.x / f1, y: e.y / f1, dx: e.dx / f1, dy: e.dy / f1 }))
  spaeter(650 + Math.max(0, ...l.map((e) => e.wartet)), () => { flug.value = [] })
}, { flush: 'post' })
/** Solange die Teile unterwegs sind, steht am Ziel noch ein «?» */
const fliegt = computed(() => flug.value.length > 0)

/* ---------- Wegnehmen: links bleibt, rechts geht weg ---------- */
const wegStuecke = computed(() => {
  const x = b.value
  if (x.art !== 'weg') return []
  const [s, w] = [x.start, x.weg]
  const zwei = x.schritt === 2 && (props.fertig || w.b > 0)
  const nBreit = s.a ? N_CM : Math.min(N_CM, (0.6 * (s.b - Math.max(w.b, 0))) / w.a)
  const l: { breit: number; text: string; art: 'n' | 'z' | 'weg' | 'zurueck' }[] = []
  const wegB = zwei && w.b > 0 ? w.b : 0
  const zurueck = zwei && w.b < 0 ? -w.b : 0
  /* Vom weggenommenen Stück bleibt immer ein Rest sichtbar */
  const zurueckBreit = Math.min(zurueck, 0.65 * w.a * nBreit)
  const nRest = s.a - w.a
  const vonN = s.b < Math.max(w.b, 0)
  if (s.a) {
    if (nRest > 0) l.push({ breit: nRest * nBreit - (vonN ? wegB : 0), text: t(N(nRest)), art: 'n' })
    if (vonN && wegB) l.push({ breit: wegB, text: String(wegB), art: 'weg' })
    if (zurueck) l.push({ breit: zurueckBreit, text: `+${zurueck}`, art: 'zurueck' })
    l.push({ breit: w.a * nBreit - zurueckBreit, text: t(N(w.a)), art: 'weg' })
    if (s.b > 0) { l.push({ breit: s.b - (vonN ? 0 : wegB), text: String(s.b - (vonN ? 0 : wegB)), art: 'z' }); if (!vonN && wegB) l.push({ breit: wegB, text: String(wegB), art: 'weg' }) }
  } else {
    l.push({ breit: s.b - wegB - w.a * nBreit, text: '', art: 'z' })
    if (zurueck) l.push({ breit: zurueckBreit, text: `+${zurueck}`, art: 'zurueck' })
    if (wegB) l.push({ breit: wegB, text: x.verdeckt && !props.fertig ? '?' : String(wegB), art: 'weg' })
    l.push({ breit: w.a * nBreit - zurueckBreit, text: t(N(w.a)), art: 'weg' })
  }
  const summe = l.reduce((y, e) => y + e.breit, 0)
  return l.filter((e) => e.breit > 0).map((e) => ({ ...e, breit: (e.breit / summe) * 100 }))
})
const uebrig = computed(() => { const x = b.value; return x.art === 'weg' ? t({ a: x.start.a - x.weg.a, b: x.start.b - (x.schritt === 2 ? x.weg.b : 0) }) : '' })

/* ---------- Zwei Balken ---------- */
const n = ref(b.value.art === 'paar' ? b.value.n : 1)
/** Nach der Antwort läuft n von selbst weiter: bis die Balken gleich sind, sonst drei Schritte. So sieht man, ob sich der Unterschied ändert */
watch(() => props.fertig, (f) => {
  const x = b.value
  if (!f || x.art !== 'paar' || x.fest || props.still) return
  const g = x.l.a === x.r.a ? 0 : (x.r.b - x.l.b) / (x.l.a - x.r.a)
  const ziel = g > 0 && Number.isInteger(g) ? g : n.value + 3 <= x.bis ? n.value + 3 : Math.max(1, n.value - 3)
  const schritte = Math.abs(ziel - n.value)
  const richtung = Math.sign(ziel - n.value)
  for (let i = 1; i <= schritte; i++) spaeter(ruhig() ? 0 : i * 450, () => { n.value += richtung })
})
const laeuft = computed(() => props.fertig)
const wert = (x: ANB) => x.a * n.value + x.b
const hoechst = computed(() => (b.value.art === 'paar' ? Math.max(...[b.value.l, b.value.r].map((x) => x.a * (b.value as Extract<UmformBild, { art: 'paar' }>).bis + Math.max(x.b, 0))) : 1))
const balken = computed(() => { const x = b.value; return x.art === 'paar' ? ([['l', x.l], ['r', x.r]] as const).map(([seite, y]) => ({ ...y, wert: wert(y), offen: x.gesucht === seite && !props.fertig, spaeter: x.gesucht === 'l' && seite === 'r' })) : [] })
const gleich = computed(() => balken.value.length === 2 && balken.value[0].wert === balken.value[1].wert)
</script>

<template>
  <div ref="wurzel" class="ue" :class="[`ue--${b.art}`, { 'ue--neu': neu, 'ue--fertig': fertig, 'ue--still': still }]">
    <!-- Latte -->
    <template v-if="b.art === 'latte'">
      <p v-if="b.ganz" class="ue-mass"><span>{{ b.ganz }}</span></p>
      <TransitionGroup tag="div" name="ue-ordnen" class="ue-latte">
        <template v-for="(e, nr) in bretter" :key="e.i">
          <span v-if="e.i === b.luecke" :key="`${e.i}-l`" class="ue-brett ue-brett--offen" :class="{ 'ue-brett--da': fertig && b.schritt !== 1 }" :style="{ width: `${(cm(e.y) / laenge) * 100}%` }">{{ gesucht }}</span>
          <template v-else><span v-for="(x, k) in teile(e.y)" :key="`${e.i}-${k}`" class="ue-brett" :class="{ 'ue-brett--n': x.a, 'ue-brett--zaehlt': b.gesucht && !!x.a === (b.gesucht === 'n'), 'ue-brett--blass': b.gesucht && !!x.a !== (b.gesucht === 'n') }" :style="{ width: `${(cm(x) / laenge) * 100}%`, animationDelay: `${nr * 0.12}s` }">{{ t(x) }}</span></template>
        </template>
      </TransitionGroup>
      <div v-if="b.n !== undefined" class="ue-seiten">
        <div v-for="s in (['n', 'z'] as const)" :key="s" class="ue-seite" :class="{ 'ue-seite--jetzt': b.gesucht === s }"><i :class="{ 'ue-brett--n': s === 'n' }" /><small>{{ s === 'n' ? b.v : 'Zahl' }}</small><b>{{ (b.gesucht === s && !fertig) ? '?' : s === 'z' && b.gesucht === 'n' ? '' : b[s] }}</b></div>
      </div>
    </template>

    <!-- Sortieren -->
    <template v-else-if="b.art === 'sortieren'">
      <div class="ue-vorrat" role="group" aria-label="Teile"><button v-for="(x, i) in b.teile" :key="i" :data-teil="i" type="button" class="ue-teil" :class="{ 'ue-brett--n': x.a, 'ue-teil--weg': liegt(i), 'ue-teil--falsch': wackelt === i }" :disabled="fertig || liegt(i)" @click="lege(i)">{{ t(x) }}</button></div>
      <div class="ue-seiten ue-seiten--gross">
        <div v-for="s in (['n', 'z'] as const)" :key="s" class="ue-schale" :class="{ 'ue-seite--jetzt': b.gesucht === s }">
          <small>{{ s === 'n' ? `mit ${b.v}` : 'Zahlen' }}</small>
          <div class="ue-inhalt" :style="{ minHeight: `${reserve * 54 + 8}px` }"><button v-for="e in auf(s)" :key="e.i" :data-teil="e.i" type="button" class="ue-teil" :class="{ 'ue-brett--n': e.y.a }" :disabled="fertig || s !== b.gesucht" @click="lege(e.i)">{{ t(e.y) }}</button></div>
          <b :class="{ 'ue-pop': fertig && b.gesucht === s }" :style="{ '--ankunft': `${(auf(s).length * 90 + 450) / 1000}s` }">{{ b.gesucht === s && !fertig ? '= ?' : s === 'z' && b.gesucht === 'n' ? '' : `= ${b[s]}` }}</b>
        </div>
      </div>
    </template>

    <!-- Pakete -->
    <template v-else-if="b.art === 'pakete'">
      <div class="ue-pakete">
        <div v-for="i in paketZahl" :key="i" class="ue-paket" :style="{ animationDelay: `${(i - 1) * 0.12}s` }">
          <span data-inhalt="n" class="ue-brett ue-brett--n" :class="{ 'ue-brett--offen': offen('n', true) || nochNicht('n', true) }">{{ offen('n', true) || nochNicht('n', true) ? '?' : t(N(b.innen.a)) }}</span>
          <span data-inhalt="z" class="ue-brett" :class="{ 'ue-brett--offen': offen('z', true) || nochNicht('z', true), 'ue-brett--minus': b.innen.b < 0 }">{{ offen('z', true) || nochNicht('z', true) ? '?' : t(Z(b.innen.b)) }}</span>
        </div>
        <p v-if="b.k > 6" class="ue-mehr">… {{ b.gesucht === 'k' && !fertig ? '?' : b.k }}-mal</p>
      </div>
      <div class="ue-seiten">
        <div v-for="s in (['n', 'z'] as const)" :key="s" class="ue-seite" :class="{ 'ue-seite--jetzt': b.gesucht === s || b.gesucht === 'beide' }"><i :class="{ 'ue-brett--n': s === 'n' }" /><small>zusammen</small><b :data-summe="s" :class="{ 'ue-pop': fertig && !fliegt && (b.gesucht === s || b.gesucht === 'beide') }">{{ offen(s, false) ? '?' : nochNicht(s, false) ? '' : t(s === 'n' ? N(b.k * b.innen.a) : Z(b.k * b.innen.b)) }}</b></div>
      </div>
    </template>

    <!-- Wegnehmen -->
    <template v-else-if="b.art === 'weg'">
      <p class="ue-mass"><span>{{ t(b.start) }}</span></p>
      <div class="ue-latte"><span v-for="(e, i) in wegStuecke" :key="`${e.art}-${e.text || i}`" class="ue-brett" :data-n="/[a-z]/.test(e.text)" :class="{ 'ue-brett--n': e.art === 'n', 'ue-brett--weg': e.art === 'weg', 'ue-brett--zurueck': e.art === 'zurueck' }" :style="{ width: `${e.breit}%` }">{{ e.text || (e.breit > 24 ? 'bleibt' : '') }}</span></div>
      <p class="ue-uebrig">Übrig: <b>{{ b.verdeckt ? t({ a: b.start.a - b.weg.a, b: b.start.b - b.weg.b }) : fertig ? uebrig : '?' }}</b></p>
    </template>

    <!-- Zwei Balken -->
    <template v-else>
      <div class="ue-regler">
        <button v-if="!b.fest" type="button" class="ue-rund" :disabled="laeuft || n <= 1" aria-label="n um 1 kleiner" @click="n -= 1">−</button>
        <p>{{ b.v }} = <b>{{ n }}</b></p>
        <button v-if="!b.fest" type="button" class="ue-rund" :disabled="laeuft || n >= b.bis" aria-label="n um 1 grösser" @click="n += 1">+</button>
      </div>
      <div class="ue-paar" :class="{ 'ue-paar--gleich': gleich && !b.fest }">
        <div v-for="(x, i) in balken" :key="i" class="ue-zeile">
          <p>{{ x.text }}</p>
          <div class="ue-schiene">
            <span v-if="x.a" class="ue-stab ue-brett--n" :style="{ width: `${((x.a * n + Math.min(x.b, 0)) / hoechst) * 100}%` }"><i v-for="k in x.a" :key="k" /></span>
            <span v-if="x.b > 0" class="ue-stab" :style="{ width: `${(x.b / hoechst) * 100}%` }" />
            <b :class="{ 'ue-jetzt': x.offen }">{{ x.offen || x.spaeter ? '?' : x.wert }}</b>
          </div>
        </div>
      </div>
    </template>
    <span v-for="(e, i) in flug" :key="`f${i}`" class="ue-brett ue-flug" :class="{ 'ue-brett--n': e.n }" :style="{ left: `${e.x}px`, top: `${e.y}px`, width: `${e.breit}px`, height: `${e.hoch}px`, '--dx': `${e.dx}px`, '--dy': `${e.dy}px`, animationDelay: `${e.wartet}ms` }" aria-hidden="true">{{ e.text }}</span>
  </div>
</template>

<style scoped>
.ue { box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; gap: var(--abstand-4); width: 100%; max-width: 560px; min-height: 210px; margin: 0 auto; color: var(--aufg-frage-text); font-size: var(--text-gross); font-weight: var(--gewicht-halbfett); }
.ue p { margin: 0; }
.ue button { font: inherit; }
.ue small { font-size: var(--text-normal); font-weight: normal; color: var(--aufg-text-leise); }
/* Bretter */
.ue-brett { box-sizing: border-box; display: grid; place-items: center; min-width: 0; height: 54px; overflow: hidden; white-space: nowrap; background: var(--st-einmal); border: var(--linie-duenn) solid var(--aufg-karte); border-radius: var(--radius-klein); font-weight: var(--gewicht-fett); }
.ue .ue-brett--n { background: var(--st-jedes); color: var(--farbe-kopf); }
.ue .ue-brett--offen, .ue .ue-brett--weg, .ue .ue-brett--minus { background: none; color: var(--aufg-gold-text); border: var(--linie-mittel) dashed var(--aufg-gold-1); }
.ue .ue-brett--da { border-color: var(--aufg-richtig-2); }
.ue .ue-brett--weg { color: var(--aufg-text-leise); border-color: var(--aufg-text-leise); text-decoration: line-through; }
.ue .ue-brett--zurueck { background: var(--aufg-gold-1); color: var(--farbe-kopf); }
.ue-brett--blass { opacity: 0.35; }
.ue-latte { display: flex; }
.ue-mass { text-align: center; border: solid var(--aufg-gold-text); border-width: 0 var(--linie-mittel); color: var(--aufg-gold-text); font-weight: var(--gewicht-fett); background: linear-gradient(var(--aufg-gold-text), var(--aufg-gold-text)) center / 100% var(--linie-mittel) no-repeat; }
.ue-mass span { padding: 0 var(--abstand-2); background: var(--aufg-karte); }
.ue-latte + .ue-seiten { margin-top: var(--abstand-2); }
.ue-mass + .ue-latte { margin-top: calc(-1 * var(--abstand-2)); }
/* Was es zusammen ist */
.ue-seiten { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--abstand-3); }
.ue-seite { box-sizing: border-box; display: flex; align-items: center; gap: var(--abstand-2); min-height: 52px; padding: var(--abstand-2) var(--abstand-3); background: var(--st-tafel); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.ue-seite i { flex: none; width: 18px; height: 18px; background: var(--st-einmal); border-radius: var(--abstand-1); }
@media (max-width: 480px) { .ue--pakete .ue-seite small { display: none; } }
.ue-seite b { margin-left: auto; color: var(--aufg-gold-text); white-space: nowrap; }
.ue .ue-seite--jetzt { border-color: var(--aufg-gold-1); }
/* Sortieren */
.ue-vorrat, .ue-inhalt { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: var(--abstand-2); }
.ue-teil { box-sizing: border-box; min-width: 50px; min-height: 46px; padding: 0 var(--abstand-2); background: var(--st-einmal); color: var(--aufg-frage-text); border: 0; border-radius: var(--radius-klein); }
.ue button.ue-teil { font-weight: var(--gewicht-fett); }
.ue-teil:disabled { opacity: 1; }
.ue-teil--weg { visibility: hidden; }
.ue-teil--falsch { animation: ue-wackeln 0.35s; }
@keyframes ue-wackeln { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
.ue-schale { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); padding: var(--abstand-2); background: var(--st-tafel); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius); }
.ue-inhalt { flex: 1; }
.ue-schale > b { min-height: 1.4em; color: var(--aufg-gold-text); }
/* Pakete */
.ue-pakete { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); }
.ue-paket { display: flex; flex-direction: column; gap: var(--abstand-1); width: 76px; padding: var(--abstand-2); background: var(--aufg-gold-hinter); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.ue-paket .ue-brett { height: 40px; }
.ue-mehr { color: var(--aufg-gold-text); }
.ue-uebrig { text-align: center; }
.ue-uebrig b { display: inline-block; min-width: 3em; color: var(--aufg-gold-text); font-size: 1.2em; text-align: left; }
/* Zwei Balken */
.ue-regler { display: flex; align-items: center; justify-content: center; gap: var(--abstand-4); min-height: 52px; }
.ue-regler p { min-width: 3.6em; text-align: center; font-size: 1.2em; }
.ue-regler b { display: inline-block; min-width: 1.2em; color: var(--aufg-gold-text); }
.ue-rund { width: 48px; height: 48px; padding: 0; background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); border: var(--linie-mittel) solid var(--aufg-gold-1); border-radius: var(--radius-rund); }
.ue button.ue-rund { font-size: 1.4em; }
.ue-rund:disabled { opacity: 0.35; }
.ue-paar { display: flex; flex-direction: column; gap: var(--abstand-3); padding: var(--abstand-3); background: var(--st-tafel); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius); }
.ue-paar--gleich { border-color: var(--aufg-richtig-2); }
.ue-schiene { display: flex; align-items: center; height: 40px; padding-right: 2.6em; }
.ue-schiene b { flex: none; width: 2.6em; margin-right: -2.6em; padding-left: var(--abstand-2); box-sizing: border-box; }
.ue-jetzt { color: var(--aufg-gold-text); }
.ue-stab { box-sizing: border-box; display: flex; flex: none; height: 34px; overflow: hidden; background: var(--st-einmal); border-radius: var(--abstand-1); }
.ue-stab i { flex: 1; border-right: var(--linie-duenn) solid var(--farbe-kopf); }
.ue-stab i:last-child { border: 0; }
.ue--still { min-height: 0; gap: var(--abstand-2); }
/* ---------- Bewegung ---------- */
.ue { position: relative; }
.ue-ordnen-move { transition: transform 0.6s ease-in-out; }
/* Beim ersten Mal legen sich die Bretter der Reihe nach hin */
.ue--neu.ue--latte:not(.ue--fertig) .ue-brett, .ue--neu:not(.ue--fertig) .ue-paket { animation: ue-hinlegen 0.35s ease-out backwards; }
@keyframes ue-hinlegen { from { transform: translateY(-14px); opacity: 0; } }
/* Nach der Antwort leuchten die gezählten Bretter nacheinander auf */
.ue--fertig .ue-brett--zaehlt { animation: ue-leuchten 0.5s ease-in-out 0.6s; }
@keyframes ue-leuchten { 50% { filter: brightness(1.35); transform: translateY(-4px); } }
.ue--fertig .ue-brett--da, .ue-pop { animation: ue-pop 0.4s ease-out; }
@keyframes ue-pop { from { transform: scale(0.85); } 60% { transform: scale(1.08); } }
.ue-pop { display: inline-block; }
/* Das Ergebnis erscheint erst, wenn alle Teile angekommen sind */
.ue--sortieren .ue-pop { animation: ue-ankunft 0.35s ease-out var(--ankunft, 0.8s) backwards; }
@keyframes ue-ankunft { from { opacity: 0; transform: scale(0.85); } }
/* Das weggenommene Stück löst sich nach oben, zurück bleibt der leere Platz */
.ue--weg .ue-latte { position: relative; }
.ue--weg .ue-brett { transition: width 0.5s ease-in-out; overflow: visible; }
.ue--weg .ue-brett--weg { position: relative; }
.ue--weg .ue-brett--weg::after { content: ''; position: absolute; inset: 0; background: var(--st-einmal); border-radius: var(--radius-klein); opacity: 0; animation: ue-loesen 0.8s ease-in 0.25s backwards; pointer-events: none; }
.ue--weg .ue-brett--weg[data-n='true']::after { background: var(--st-jedes); }
@keyframes ue-loesen { from { opacity: 0.9; transform: none; } to { opacity: 0; transform: translateY(-38px); } }
.ue--weg .ue-brett--zurueck { animation: ue-zurueck 0.6s ease-out backwards; }
@keyframes ue-zurueck { from { transform: translateY(-38px); opacity: 0; } }
/* Teile auf dem Weg zwischen Paket und Summe */
.ue-flug { position: absolute; z-index: 2; pointer-events: none; animation: ue-fliegen 0.6s ease-in-out both; }
@keyframes ue-fliegen { 15% { opacity: 1; } 80% { opacity: 1; } to { transform: translate(var(--dx), var(--dy)); opacity: 0.4; } }
.ue-stab { transition: width 0.35s ease-out; }
.ue-paar { transition: border-color 0.3s; }
.ue--still .ue-brett--weg::after, .ue--still .ue-vorrat { display: none; }
.ue--still .ue-regler { min-height: 0; }
.ue--still, .ue--still * { animation: none !important; transition: none !important; }
@media (prefers-reduced-motion: reduce) { .ue *, .ue *::after { animation: none !important; transition: none !important; } }
</style>
