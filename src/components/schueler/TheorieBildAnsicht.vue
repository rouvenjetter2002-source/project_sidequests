<script setup lang="ts">
/* Das Bild der Theorie. Es ist während der ganzen Theorie dasselbe und wächst nur mit: Was noch nicht dran ist, hat schon seinen Platz. */
import { computed } from 'vue'
import type { TheorieBild } from '../../api/lernenTheorie'
import { hoelzchenZuwachs } from '../../api/hoelzchen'
import type { ErkBild } from '../../api/erklaerungKarte'
import AlltagErklaerungBild from './AlltagErklaerungBild.vue'
import TeilsatzBild from './TeilsatzBild.vue'
import ReihenFigur from './ReihenFigur.vue'
import TrickFigur from './TrickFigur.vue'
import BeetFigur from './BeetFigur.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import PlaettchenFigur from './PlaettchenFigur.vue'
import UmformErklaerungBild from './UmformErklaerungBild.vue'
import SprungStrahl from './SprungStrahl.vue'
import FolgeBild from './FolgeBild.vue'
import FigurFeld from './FigurFeld.vue'
import FaktorFeld from './FaktorFeld.vue'
import BandBild from './BandBild.vue'
import FormelBalken from './FormelBalken.vue'
import RaumFeld from './RaumFeld.vue'
import PotenzBild from './PotenzBild.vue'
import FormelFeld from './FormelFeld.vue'
import VierFeld from './VierFeld.vue'
import KoerperFeld from './KoerperFeld.vue'
import SchraegFeld from './SchraegFeld.vue'
import TermBild from './TermBild.vue'
import GraphFeld from './GraphFeld.vue'
import WegBild from './WegBild.vue'
import WerteTabelle from './WerteTabelle.vue'

const props = defineProps<{ bild: TheorieBild; vorher?: TheorieBild | null; /** Plakat: ohne Bewegung, nichts hervorgehoben */ still?: boolean }>()
const b = computed(() => props.bild)
const erkVorher = computed(() => (props.vorher?.art === 'erk' ? props.vorher.bild : null))
type Alltag = Extract<ErkBild, { art: 'zettel' | 'turm' | 'maschine' | 'balken' }>
const blass = (m: number) => 'dran' in b.value && b.value.dran !== undefined && b.value.dran !== m && !(b.value.art === 'hoelzchen' && b.value.neu && b.value.neu - 1 === m)

/** Plättchen: zuerst das Startstück, dann die Spalten */
function pLeuchte(m: number): number[] {
  const x = b.value
  if (x.art !== 'plaettchen' || !x.leuchte || blass(m)) return []
  const [von, bis] = x.leuchte === 'start' ? [0, x.s] : [x.leuchte === 'neu' ? x.s + (m - 1) * x.k : x.s, x.s + m * x.k]
  return Array.from({ length: bis - von }, (_, i) => von + i)
}
/** Quadrat: Plättchen stehen spaltenweise von unten nach oben, die Zusatzreihen liegen unten */
function qPunkte(m: number, z: number, was: 'rand' | 'zusatz'): number[] {
  const hoch = m + z, l: number[] = []
  for (let sp = 0; sp < m; sp++) for (let ze = 0; ze < hoch; ze++) {
    const zusatz = ze < z
    /* Der neue Rand liegt rechts und oben */
    if (was === 'zusatz' ? zusatz : !zusatz && (sp === m - 1 || ze === hoch - 1)) l.push(sp * hoch + ze)
  }
  return l
}
const qLeuchte = (m: number) => { const x = b.value; return x.art === 'quadrat' && x.leuchte && !blass(m) && !(x.leuchte === 'rand' && m === 1) ? qPunkte(m, x.zusatz, x.leuchte) : x.art === 'quadrat' ? qPunkte(m, x.zusatz, 'zusatz') : [] }
const nummern = computed(() => ('platz' in b.value && b.value.art !== 'latten' && b.value.art !== 'beet' && b.value.art !== 'wuerfel' ? Array.from({ length: b.value.platz }, (_, i) => i + 1) : []))
/** Alle Figuren im gleichen Massstab, zusammen nie breiter als der Platz (Masse wie in PlaettchenFigur) */
const figurBreite = (m: number) => { const x = b.value; return ((x.art === 'plaettchen' || x.art === 'tabelle' ? Math.ceil(x.s / 4) : 0) + m) * 24 + 10 }
const summe = computed(() => nummern.value.reduce((a, m) => a + figurBreite(m), 0))
const tabZahlen = computed(() => { const x = b.value; return x.art === 'tabelle' ? Object.fromEntries(x.zahlen.map((n) => [n, x.s + x.k * n])) : {} })
const tabBoegen = computed(() => { const x = b.value; return x.art === 'tabelle' && x.boegen ? Array.from({ length: x.boegen[1] - x.boegen[0] }, (_, i) => x.boegen![0] + i) : [] })
const zahlenSprung = (z: number[], i: number) => z[i + 1] - z[i]
/** Gleiche Bretter behalten ihren Schlüssel: Beim Ordnen gleiten sie an ihren neuen Platz */
const bretter = (teile: ('n' | number)[]) => { const da: Record<string, number> = {}; return teile.map((t) => { da[t] = (da[t] ?? 0) + 1; return { t, id: `${t}-${da[t]}` } }) }
const cm = (t: 'n' | number, n: number) => (t === 'n' ? n : t)
</script>

<template>
  <HoelzchenReihe v-if="b.art === 'hoelzchen'" :folge="{ form: b.form, bis: b.bis, platz: b.platz, anzahl: !!b.anzahl, hell: b.neu, plus: hoelzchenZuwachs(b.form), plusHell: b.plus, fokus: b.dran ? (b.neu ? [b.dran - 1, b.dran] : [b.dran]) : undefined, gruppen: b.gruppen }" class="th-hoelz" :class="{ 'th-ohneplus': !b.plus }" />

  <div v-else-if="b.art === 'plaettchen' || b.art === 'quadrat'" class="th-breit"><div class="th-figuren" :style="{ '--summe': summe, '--anz': b.platz }">
    <div v-for="m in nummern" :key="m" class="th-fig" :class="{ 'th-fig--weg': m > b.bis, 'th-fig--blass': blass(m) }" :style="{ '--b': figurBreite(m) }" :aria-hidden="m > b.bis">
      <b class="th-zahl" :class="{ 'th-da': b.zahlen?.includes(m) }">{{ b.art === 'quadrat' ? m * (m + b.zusatz) : b.s + b.k * m }}</b>
      <PlaettchenFigur v-if="b.art === 'plaettchen'" :p="{ s: b.s, k: b.k }" :n="m" :markiert="pLeuchte(m)" />
      <PlaettchenFigur v-else :p="{ s: 0, k: m + b.zusatz }" :n="m" :markiert="qLeuchte(m)" einfarbig />
      <span class="th-name">Figur {{ m }}</span>
    </div>
  </div></div>

  <div v-else-if="b.art === 'reihen'" class="th-reihen">
    <div v-for="r in b.reihen" :key="r.name" class="th-reihe" :class="{ 'th-reihe--blass': r.blass }">
      <span class="th-rname">{{ r.name }}</span>
      <template v-for="(z, i) in r.zahlen" :key="i">
        <span class="th-chip" :class="{ 'th-chip--weg': i >= r.bis }"><small>Figur {{ i + 1 }}</small><b>{{ z }}</b></span>
        <span v-if="i < r.zahlen.length - 1" class="th-sprung" :class="{ 'th-da': i < r.bogen }"><b>+{{ zahlenSprung(r.zahlen, i) }}</b><i /></span>
      </template>
    </div>
  </div>

  <div v-else-if="b.art === 'latten'" class="th-latten">
    <div v-for="(l, i) in b.latten" :key="i" class="th-lattenzeile">
      <TransitionGroup tag="div" name="th-brett" class="th-latte">
        <span v-for="x in bretter(l.teile)" :key="x.id" class="st-brett" :class="x.t === 'n' ? 'st-brett--lang' : 'st-brett--kurz'" :style="{ width: `${(cm(x.t, b.n) / b.platz) * 100}%` }"><i /><b>{{ x.t }}</b></span>
      </TransitionGroup>
      <p class="th-term">{{ l.term }}</p>
    </div>
    <p v-if="b.mass" class="th-n">n = {{ b.n }}</p>
  </div>

  <BeetFigur v-else-if="b.art === 'beet'" :beet="b.beet" :reihen="b.beet.breit" :platz="b.platz" :hell="b.hell" teilbar-platz :luecke="b.luecke" :texte="b.texte" />

  <ReihenFigur v-else-if="b.art === 'summanden'" :teile="b.teile" :kugeln="b.kugeln" :da="b.da" :werte="b.werte" :hell="b.hell" mit-werten />

  <div v-else-if="b.art === 'tabelle'" class="th-tabelle">
    <div v-if="!b.knapp" class="th-breit"><div class="th-figuren" :style="{ '--summe': [1, 2, 3].reduce((a, m) => a + figurBreite(m), 0), '--anz': 3 }">
      <div v-for="m in 3" :key="m" class="th-fig" :class="{ 'th-fig--weg': b.ohneFiguren }" :style="{ '--b': figurBreite(m) }" :aria-hidden="b.ohneFiguren">
        <PlaettchenFigur :p="{ s: b.s, k: b.k }" :n="m" /><span class="th-name">Figur {{ m }}</span>
      </div>
    </div></div>
    <WerteTabelle :spalten="b.spalten" :zahlen="tabZahlen" :hell="b.hell" mit-boegen :boegen="tabBoegen" :bogen-text="b.bogenText" />
  </div>

  <GraphFeld v-else-if="b.art === 'graph'" :bild="b" :still="still" />

  <FolgeBild v-else-if="b.art === 'tuerme' || b.art === 'stufen' || b.art === 'bogen' || b.art === 'wuerfel'" :bild="b" :still="still" />

  <TermBild v-else-if="b.art === 'murmeln' || b.art === 'korb' || b.art === 'staebe' || b.art === 'packungen'" :bild="b" :still="still" />

  <FormelFeld v-else-if="b.art === 'streifen' || b.art === 'ecke'" :bild="b" :still="still" />
  <VierFeld v-else-if="b.art === 'felder'" :bild="b" :still="still" />
  <FaktorFeld v-else-if="b.art === 'faktor'" :bild="b" :still="still" />
  <BandBild v-else-if="b.art === 'band' || b.art === 'paar' || b.art === 'franken'" :bild="b" :still="still" />
  <RaumFeld v-else-if="b.art === 'plan' || b.art === 'planzeilen'" :bild="b" :still="still" />
  <FormelBalken v-else-if="b.art === 'balken' || b.art === 'wegkette' || b.art === 'zeilen'" :bild="b" :still="still" />
  <PotenzBild v-else-if="b.art === 'nachricht' || b.art === 'ketten' || b.art === 'kette' || b.art === 'bruch'" :bild="b" :still="still" />

  <FigurFeld v-else-if="b.art === 'figur'" :bild="b" :still="still" />

  <KoerperFeld v-else-if="b.art === 'koerper'" :bild="b" :still="still" />

  <SchraegFeld v-else-if="b.art === 'schraeg'" :bild="b" :still="still" />

  <WegBild v-else-if="b.art === 'weg'" :bild="b" :still="still" />

  <SprungStrahl v-else-if="b.art === 'strahl'" :bild="b" :still="still" />

  <TrickFigur v-else-if="b.art === 'trick'" :schritte="b.schritte" :werte="b.werte" :bilder="b.bilder" :terme="b.terme" :hell="b.hell" mit-bild />

  <UmformErklaerungBild v-else-if="b.bild.art === 'umform'" :bild="b.bild.u" :vorher="erkVorher" :fertig="!!b.fertig" :still="still" />
  <!-- Derselbe Satz bleibt stehen und seine Teile gleiten, ein neuer Satz kommt frisch -->
  <TeilsatzBild v-else-if="b.bild.art === 'teilsaetze'" :key="b.bild.teile.map((t) => t.w.join(' ')).join()" :bild="b.bild" :fertig="!!b.fertig" />
  <AlltagErklaerungBild v-else :bild="(b.bild as Alltag)" :vorher="erkVorher" :fertig="!!b.fertig" :still="still" />
</template>

<style scoped>
.th-tabelle { display: grid; gap: 14px; }
.th-ohneplus :deep(.hrr__plus) { visibility: hidden; }
/* Alle vier Figuren stehen in einer Zeile */
.th-hoelz { flex-wrap: nowrap; gap: 8px; }
.th-hoelz:not(.hrr--anzahl) { padding-top: 40px; }
.th-breit { container-type: inline-size; }
.th-figuren { --e: min(1.2px, (100cqw - var(--anz) * 28px) / var(--summe)); display: flex; justify-content: center; align-items: flex-end; gap: 28px; }
.th-fig { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; transition: opacity 0.5s, transform 0.5s; }
.th-fig :deep(svg) { width: calc(var(--b) * var(--e)); }
.th-fig--blass { opacity: 0.35; }
.th-fig.th-fig--weg { opacity: 0; transform: translateX(-16px); }
.th-zahl { font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); opacity: 0; transform: translateY(6px); transition: opacity 0.4s, transform 0.4s; }
.th-da { opacity: 1; transform: none; }
.th-name { font-size: 18px; font-weight: 700; white-space: nowrap; color: var(--aufg-text-klein); }
.th-reihen { display: grid; gap: 22px; }
.th-reihe { display: flex; align-items: flex-end; justify-content: center; padding-top: 44px; transition: opacity 0.5s; }
.th-reihe--blass { opacity: 0.35; }
.th-rname { flex: 0 0 92px; align-self: center; font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.th-chip { display: grid; justify-items: center; gap: 2px; flex: 0 0 62px; box-sizing: border-box; padding: 8px 4px; border: 1px solid var(--aufg-chip-rand); border-radius: var(--radius); background: var(--aufg-karte); transition: opacity 0.5s, transform 0.5s; }
.th-chip--weg { opacity: 0; transform: translateX(-16px); }
.th-chip small { font-size: 12px; white-space: nowrap; color: var(--aufg-text-klein); }
.th-chip b { font-size: 24px; color: var(--aufg-frage-text); }
/* Der Bogen geht von der Mitte einer Zahl zur Mitte der nächsten */
.th-sprung { position: relative; flex: 0 1 44px; align-self: stretch; opacity: 0; transition: opacity 0.5s; }
.th-sprung.th-da { opacity: 1; }
.th-sprung i { position: absolute; left: -26px; right: -26px; top: -14px; height: 12px; border: 3px solid var(--aufg-gold-rand); border-bottom: 0; border-radius: 40px 40px 0 0; }
.th-sprung b { position: absolute; left: 50%; top: -42px; transform: translateX(-50%); font-size: 20px; color: var(--aufg-gold-text); white-space: nowrap; }
.th-latten { display: grid; gap: 14px; }
.th-latte { position: relative; display: flex; justify-content: flex-start; height: 56px; }
.th-latte .st-brett { transition: width 0.6s ease-in-out; }
.th-brett-move { transition: transform 0.7s ease-in-out, width 0.6s ease-in-out !important; }
.th-brett-enter-active { animation: th-brett 0.45s ease-out; }
.th-brett-leave-active { position: absolute; right: 0; opacity: 0; }
@keyframes th-brett { from { opacity: 0; transform: translateX(40px); } }
.th-term { margin: 6px 0 0; min-height: 30px; font-size: 22px; font-weight: 800; color: var(--aufg-gold-text); }
.th-n { margin: 0; font-size: 20px; font-weight: 700; color: var(--aufg-text-klein); }
@media (max-width: 760px) {
  .th-figuren { --e: min(1.2px, (100cqw - var(--anz) * 22px) / var(--summe)); gap: 8px; justify-content: space-evenly; }
  .th-name { font-size: 14px; }
  .th-zahl { font-size: 20px; }
  .th-hoelz, .th-hoelz:not(.hrr--anzahl) { gap: 3px; }
  .th-hoelz:not(.hrr--anzahl) { padding-top: 32px; }
  .th-hoelz :deep(.hrr__wort) { display: none; }
  .th-reihe { position: relative; padding-top: 72px; }
  .th-rname { position: absolute; top: 0; left: 0; right: 0; text-align: center; font-size: 17px; }
  .th-chip { flex: 1 1 0; max-width: 46px; min-width: 0; padding: 6px 0; }
  .th-chip small { display: none; }
  .th-chip b { font-size: 19px; }
  .th-sprung { flex: 0 0 18px; }
  .th-sprung i { left: -15px; right: -15px; }
  .th-sprung b { top: -38px; font-size: 17px; }
}
@media (prefers-reduced-motion: reduce) { .th-fig, .th-zahl, .th-chip, .th-sprung, .th-latte .st-brett { transition: none; } .th-brett-enter-active { animation: none; } }
</style>
