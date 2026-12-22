<script setup lang="ts">
/* Die vier Bilder der Erklärungen zu «Terme im Alltag»: Zettel, Preisturm, Maschine, zwei Balken.
   Was gesucht ist, steht als «?» da. Ist die Karte gelöst («fertig»), steht dort die Zahl. Der Platz bleibt gleich, nichts springt.
   Bewegung: Was schon auf der Karte davor stand («vorher»), bleibt stehen. Nur das Neue bewegt sich, und nach dem Lösen die Antwort. */
import { computed, onMounted, ref, watch } from 'vue'
import type { ErkAngebot, ErkBild } from '../../api/erklaerungKarte'
import { alltagTerm } from '../../api'
import WareBild from './WareBild.vue'

type Bild = Extract<ErkBild, { art: 'zettel' | 'turm' | 'maschine' | 'balken' }>
const props = defineProps<{ bild: Bild; vorher?: ErkBild | null; fertig: boolean; /** Lernplakat: ohne Bewegung, kompakt, nichts hervorgehoben */ still?: boolean }>()
const b = computed(() => props.bild)
/** Dasselbe Bild auf der Karte davor (sonst nichts) */
const alt = computed(() => (props.vorher?.art === props.bild.art ? (props.vorher as Bild) : null))
/** Beim Öffnen steht das Bild zuerst wie auf der Karte davor, dann gleitet es an seinen Platz */
const da = ref(false)
onMounted(() => requestAnimationFrame(() => requestAnimationFrame(() => { da.value = true })))
const spaeter = (i: number, takt = 0.18) => ({ animationDelay: `${(i * takt).toFixed(2)}s` })
const warenVorher = computed(() => { const [x, y] = [b.value, alt.value]; return x.art === 'zettel' && y?.art === 'zettel' && x.ware === y.ware ? y.stueck : 0 })
const zeig = (gesucht: boolean, wert: number | string) => (gesucht && !props.fertig ? '?' : String(wert))

/* ---------- Turm: Die Höhen stimmen zueinander, der ganze Turm hat immer Platz ---------- */
const TURM_HOEHE = props.still ? 150 : 220
type Turm = Extract<Bild, { art: 'turm' }>
/* Bei «wird weniger» ist der Start die ganze Säule, davon gehen oben Blöcke weg */
const massstab = (t: Turm) => Math.min(TURM_HOEHE / (t.minus ? t.fuss : t.fuss + Math.max(t.anzahl, t.platz ?? 1) * t.block), 14)
const turm = computed(() => {
  const t = b.value
  if (t.art !== 'turm') return null
  const v = alt.value?.art === 'turm' ? alt.value : null
  /* Ändert sich ein Preis, wächst der Block erst, wenn das Kind die neue Zahl gefunden hat */
  const neuerPreis = !!v && (v.fuss !== t.fuss || v.block !== t.block)
  const m = v && !t.minus && (neuerPreis ? !props.fertig : !da.value) ? v : t
  const px = massstab(m)
  const gemeint = (i: number) => t.gesucht === 'mehr' && i > t.anzahl - (t.mehr ?? 0)
  return {
    fuss: (t.minus ? t.fuss - t.anzahl * t.block : m.fuss) * px,
    block: m.block * px,
    fussNeu: !v || !!v.ohneFuss,
    standen: v ? v.anzahl : 0,
    bloecke: Array.from({ length: t.anzahl }, (_, k) => t.anzahl - k).map((i) => ({ i, gemeint: gemeint(i) })),
    fussText: t.minus ? (t.anzahl ? zeig(t.gesucht !== undefined, t.fuss - t.anzahl * t.block) : zeig(t.gesucht === 'fuss', t.fuss)) : t.ohneFuss ? '' : zeig(t.gesucht === 'fuss' || !!t.still, t.fuss),
    blockText: zeig(t.gesucht === 'block' || (!!t.still && !t.minus), t.block),
    summe: t.minus ? t.fuss - t.anzahl * t.block : t.fuss + t.anzahl * t.block,
  }
})

/* ---------- Balken ---------- */
const n = ref(1)
watch(b, (x) => { if (x.art === 'balken') n.value = x.n }, { immediate: true })
watch(() => props.fertig, (f) => { const x = b.value; if (f && x.art === 'balken') n.value = x.schieben ?? x.danach ?? x.n })
/** Stücke, die beim Öffnen schon da sind, wachsen nicht nochmals */
const nStart = computed(() => (b.value.art === 'balken' ? b.value.n : 0))
const gleichLang = computed(() => { const x = b.value; return x.art === 'balken' && !!x.schieben && props.fertig && kosten(x.a, n.value) === kosten(x.b, n.value) })
const kosten = (x: ErkAngebot, k: number) => x.preis * k + x.grund
const laengste = computed(() => {
  const x = !da.value && alt.value?.art === 'balken' ? alt.value : b.value
  if (x.art !== 'balken') return 1
  const bis = Math.max(x.n, x.danach ?? 0, x.schieben ? x.schieben + 2 : 0)
  return Math.max(kosten(x.a, bis), kosten(x.b, bis))
})
/* ---------- Maschine: Die Zahl fährt in den Kasten und kommt verändert heraus ---------- */
const fahrt = computed(() => {
  const x = b.value
  if (x.art !== 'maschine' || typeof x.gesucht !== 'number' || !props.fertig || props.still) return null
  const von = x.rueck ? x.gesucht + 1 : x.gesucht - 1
  return { rein: x.werte[von], raus: x.werte[x.gesucht], spalte: Math.min(von, x.gesucht) * 4 + 1, rueck: !!x.rueck }
})

const grenze = computed(() => (b.value.art === 'balken' && b.value.schieben ? b.value.schieben + 2 : 0))
const balken = computed(() => (b.value.art === 'balken' ? (['a', 'b'] as const).map((k) => ({ k, x: (b.value as Extract<Bild, { art: 'balken' }>)[k] })) : []))
</script>

<template>
  <!-- Zettel -->
  <div v-if="b.art === 'zettel'" class="ab ab--zettel" :class="{ 'ab--still': still }">
    <div class="ab-waren"><span v-for="i in b.stueck" :key="i" class="ab-ware" :class="{ 'ab-faellt': i > warenVorher }" :style="spaeter(Math.max(0, i - 1 - warenVorher), 0.1)"><WareBild :bild="b.ware" /></span></div>
    <ul class="ab-zettel">
      <li v-for="(z, i) in b.zeilen" :key="i" class="ab-zeile" :class="{ 'ab-zeile--jetzt': z.offen }" :style="spaeter(i + 1, 0.3)">
        <span>{{ z.l }}</span>
        <span class="ab-rechnung"><template v-if="z.summe">{{ z.r }} = </template><b :key="String(fertig)" :class="{ 'ab-loest': fertig && z.offen }">{{ zeig(!!z.offen, z.summe ?? z.r) }}</b></span>
      </li>
    </ul>
  </div>

  <!-- Preisturm -->
  <div v-else-if="b.art === 'turm' && turm" class="ab ab--turm" :class="{ 'ab--still': still }">
    <div class="ab-turm" :style="{ height: `${TURM_HOEHE + 24}px` }">
      <div
        v-for="x in turm.bloecke" :key="x.i" class="ab-block"
        :class="{ 'ab-block--weg': b.minus, 'ab-block--gemeint': x.gemeint, 'ab-block--jetzt': b.gesucht === 'block' && x.i === b.anzahl, 'ab-faellt': !b.minus && x.i > turm.standen }" :style="{ height: `${turm.block}px`, ...spaeter(Math.max(0, x.i - turm.standen - (turm.fussNeu ? 0 : 1)), 0.25) }"
      ><i v-if="b.minus && x.i > turm.standen" class="ab-stein" :style="spaeter(b.anzahl - x.i + 1, 0.3)" /><span :key="String(fertig)" :class="{ 'ab-loest': fertig && b.gesucht === 'block' }">{{ b.minus ? '− ' : '' }}{{ turm.blockText }}</span></div>
      <div v-if="!b.ohneFuss" class="ab-block ab-block--fuss" :class="{ 'ab-block--jetzt': b.gesucht === 'fuss', 'ab-faellt': turm.fussNeu }" :style="{ height: `${turm.fuss}px` }"><span :key="String(fertig)" :class="{ 'ab-loest': fertig && b.gesucht === 'fuss' }">{{ turm.fussText }}</span></div>
    </div>
    <ul class="ab-legende">
      <li v-if="b.gesucht === 'summe' || !b.gesucht" class="ab-summe">{{ b.minus ? 'übrig' : 'zusammen' }} <b :key="String(fertig)" :class="{ 'ab-loest': fertig && b.gesucht }">{{ zeig(b.gesucht === 'summe', turm.summe) }}</b></li>
      <li v-if="b.gesucht === 'mehr'" class="ab-summe">{{ b.mehr }} {{ b.mehr === 1 ? 'Block' : 'Blöcke' }} <b :key="String(fertig)" :class="{ 'ab-loest': fertig }">{{ zeig(true, (b.mehr ?? 0) * b.block) }}</b></li>
      <li v-if="b.anzahl || b.gesucht === 'block'"><i class="ab-farbe" :class="{ 'ab-block--weg': b.minus }" />{{ b.namen[1] }}</li>
      <li v-if="!b.ohneFuss"><i class="ab-farbe ab-block--fuss" />{{ b.minus && b.anzahl ? 'noch da' : b.namen[0] }}</li>
    </ul>
  </div>

  <!-- Maschine -->
  <div v-else-if="b.art === 'maschine'" class="ab ab--maschine" :class="{ 'ab--rueck': b.rueck, 'ab--still': still }">
    <template v-for="i in [0, 1, 2]" :key="i">
      <div class="ab-wert" :class="{ 'ab-wert--ende': i === 2, 'ab-wert--jetzt': b.gesucht === i, 'ab-wert--fertig': b.gesucht === i && fertig }">
        <b :key="String(fertig)" :class="{ 'ab-kommt': fertig && b.gesucht === i }">{{ b.gesucht === i ? zeig(true, b.werte[i]) : (b.gesucht === 'mal' && i === 1) || (typeof b.gesucht === 'number' && (b.rueck ? i < b.gesucht : i > b.gesucht)) ? '' : b.werte[i] }}</b>
        <small>{{ i === 0 ? b.namen[0] : i === 2 ? b.namen[1] : '' }}</small>
      </div>
      <template v-if="i < 2">
        <i class="ab-pfeil">{{ b.rueck ? '←' : '→' }}</i>
        <div class="ab-kasten" :class="{ 'ab-kasten--ruettelt': fahrt && fahrt.spalte === i * 4 + 1, 'ab-kasten--jetzt': b.gesucht === (i ? 'plus' : 'mal') || (b.rueck ? b.gesucht === i : b.gesucht === i + 1) }">{{ i === 0 ? (b.gesucht === 'mal' && !fertig ? '⋅ ?' : b.kaesten[0]) : (b.gesucht === 'mal' || (b.gesucht === 'plus' && !fertig) ? '+ ?' : b.kaesten[1]) }}</div>
        <i class="ab-pfeil">{{ b.rueck ? '←' : '→' }}</i>
      </template>
    </template>
    <div v-if="fahrt" class="ab-fahrt" :class="{ 'ab-fahrt--rueck': fahrt.rueck }" :style="{ gridColumn: `${fahrt.spalte} / ${fahrt.spalte + 5}` }" aria-hidden="true"><b class="ab-rein">{{ fahrt.rein }}</b><b class="ab-raus">{{ fahrt.raus }}</b></div>
    <p class="ab-rest"><span v-if="b.rest && b.gesucht === 0 && fertig" class="ab-kommt">Rest: {{ b.rest }} {{ b.namen[1] }}</span></p>
  </div>

  <!-- Zwei Balken -->
  <div v-else-if="b.art === 'balken'" class="ab ab--balken" :class="{ 'ab--still': still }">
    <p v-if="still" class="ab-titel">{{ n }} {{ n === 1 ? b.eins : b.viele }}</p>
    <div v-for="x in balken" :key="x.k" class="ab-angebot">
      <p><b>{{ x.x.name }}</b> <span>{{ alltagTerm(x.x.preis, x.x.grund) }}</span></p>
      <div class="ab-schiene">
        <div class="ab-balken" :class="[`ab-balken--${x.k}`, { 'ab-balken--neu': !alt, 'ab-balken--gleich': gleichLang }]" :style="{ width: `${(78 * kosten(x.x, n)) / laengste}%` }">
          <span v-if="x.x.grund" class="ab-stueck ab-stueck--grund" :style="{ flexGrow: x.x.grund }" />
          <span v-for="i in n" :key="i" class="ab-stueck" :class="{ 'ab-stueck--neu': i > nStart }" :style="{ flexGrow: x.x.preis }" />
        </div>
        <b :key="`${x.k}${fertig}`" class="ab-preis" :class="{ 'ab-preis--jetzt': b.gesucht === x.k, 'ab-loest': fertig && b.gesucht === x.k }">{{ b.gesucht && !(b.gesucht === 'b' && x.k === 'a') ? (b.gesucht === x.k ? zeig(true, kosten(x.x, n)) : '…') : kosten(x.x, n) }} Fr.</b>
      </div>
    </div>
    <div v-if="!still" class="ab-anzahl">
      <button v-if="b.schieben" type="button" class="st-knopf ab-knopf" :disabled="fertig || n <= b.n" @click="n -= 1">−1</button>
      <b>{{ n }} {{ n === 1 ? b.eins : b.viele }}</b>
      <button v-if="b.schieben" type="button" class="st-knopf ab-knopf" :disabled="fertig || n >= grenze" @click="n += 1">+1</button>
    </div>
  </div>
</template>

<style scoped>
.ab { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: var(--abstand-5); width: 100%; min-height: 260px; color: var(--aufg-frage-text); font-size: var(--text-gross); font-weight: var(--gewicht-halbfett); }
.ab p, .ab ul { margin: 0; padding: 0; list-style: none; }

.ab--zettel { flex-direction: column; gap: var(--abstand-3); min-height: 230px; }
.ab-waren { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.ab-ware { width: 40px; height: 40px; }
.ab-zettel { width: min(100%, 340px); background: var(--st-tafel); color: var(--aufg-frage-text); border: var(--linie-duenn) solid var(--aufg-chip-rand); border-radius: var(--radius); }
.ab .ab-zettel { padding: var(--abstand-2); }
.ab-zettel li { display: flex; justify-content: space-between; gap: var(--abstand-2); padding: var(--abstand-2); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); }
.ab-zettel .ab-zeile--jetzt { border-color: var(--aufg-gold-2); }
.ab-rechnung { white-space: nowrap; }

.ab-turm { display: flex; flex-direction: column; justify-content: flex-end; width: 116px; border-bottom: var(--linie-aktiv) solid var(--aufg-text-leise); }
.ab-block { position: relative; flex: none; transition: height 0.6s ease-in-out; box-sizing: border-box; display: flex; align-items: center; justify-content: center; overflow: hidden; line-height: 1; background: var(--st-jedes); color: var(--farbe-kopf); border: var(--linie-duenn) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.ab-block--fuss, .ab-farbe.ab-block--fuss, .ab-stueck--grund { background: var(--st-einmal); color: var(--aufg-frage-text); }
.ab-block--weg { background: none; color: var(--aufg-gold-1); border: var(--linie-mittel) dashed var(--aufg-gold-1); }
.ab-block--jetzt, .ab-block--gemeint { outline: var(--linie-aktiv) solid var(--farbe-text); outline-offset: calc(-1 * var(--linie-aktiv)); }
.ab-legende { display: flex; flex-direction: column; gap: var(--abstand-3); width: 150px; }
.ab-legende li { display: flex; align-items: center; gap: var(--abstand-2); }
.ab-farbe { flex: none; box-sizing: border-box; width: 22px; height: 22px; background: var(--st-jedes); border-radius: var(--abstand-1); }
.ab-farbe.ab-block--weg { background: none; }
.ab-summe b { color: var(--aufg-gold-text); font-size: var(--text-titel); }

.ab--maschine { position: relative; display: grid; grid-template-columns: 1fr auto 1.2fr auto 1fr auto 1.2fr auto 1fr; gap: var(--abstand-1); max-width: 520px; min-height: 190px; margin: 0 auto; align-content: center; }
.ab-wert { position: relative; box-sizing: border-box; display: flex; align-items: center; justify-content: center; min-width: 0; height: 64px; background: var(--st-tafel); color: var(--aufg-frage-text); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius); }
.ab-wert b { font-size: var(--text-titel); }
/* Der Name steht unter dem Feld, dann hat die Zahl viel Platz */
.ab-wert small { position: absolute; top: calc(100% + var(--abstand-2)); font-size: var(--text-klein); white-space: nowrap; color: var(--aufg-text-leise); }
/* Lange Namen am Rand laufen nach innen */
.ab-wert:first-child small { left: 0; }
.ab-wert--ende small { right: 0; }
.ab-wert--jetzt { border-color: var(--aufg-gold-2); }
.ab-wert--fertig { border-color: var(--aufg-richtig-2); }
.ab-kasten { display: flex; align-items: center; justify-content: center; min-width: 0; height: 96px; white-space: nowrap; background: var(--aufg-gold-hinter); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.ab-kasten--jetzt { background: var(--st-tafel); color: var(--aufg-gold-text); }
.ab-pfeil { font-style: normal; color: var(--aufg-gold-text); }
.ab .ab-rest { grid-column: 1 / -1; min-height: 1.5em; padding-top: var(--abstand-3); text-align: center; color: var(--aufg-gold-text); }

.ab--balken { flex-direction: column; gap: var(--abstand-3); min-height: 240px; }
.ab-angebot { width: 100%; }
.ab-angebot p span { margin-left: var(--abstand-2); color: var(--aufg-text-leise); }
.ab-schiene { display: flex; align-items: center; gap: var(--abstand-2); height: 48px; }
.ab-balken { transition: width 0.4s ease-out; display: flex; height: 40px; overflow: hidden; border-radius: var(--radius-klein); }
.ab-stueck { box-sizing: border-box; flex: 1 1 0; min-width: 0; border-right: var(--linie-duenn) solid var(--farbe-kopf); }
.ab-balken { background: var(--st-jedes); }
.ab-preis { flex: none; white-space: nowrap; }
.ab-preis--jetzt { color: var(--aufg-gold-text); }
.ab-anzahl { display: flex; align-items: center; justify-content: center; gap: var(--abstand-3); min-height: 56px; }
.ab-anzahl b { min-width: 7.5em; text-align: center; }

/* ---------- Im Lernplakat: steht still und braucht wenig Platz ---------- */
.ab--still { min-height: 0; }
.ab--still, .ab--still * { animation: none !important; transition: none !important; }
.ab--still .ab-turm { width: 96px; }
.ab--still.ab--turm { gap: var(--abstand-3); }
.ab--still .ab-wert--jetzt, .ab--still .ab-wert--fertig { border-color: var(--aufg-chip-rand); }
.ab--still.ab--maschine { min-height: 0; padding-bottom: var(--abstand-5); }
.ab--still .ab-rest { display: none; }
.ab--still .ab-kasten { height: 64px; background: var(--st-tafel); color: var(--aufg-gold-text); }
.ab--still.ab--balken { gap: var(--abstand-1); align-items: stretch; }
.ab--still .ab-angebot { display: grid; grid-template-columns: 5.5em 1fr; align-items: center; }
.ab--still .ab-angebot p span { display: none; }
.ab--still .ab-schiene { height: 30px; }
.ab--still .ab-balken { height: 24px; }
.ab--still .ab-titel { color: var(--aufg-gold-text); }

/* ---------- Bewegung ---------- */
.ab-faellt { animation: ab-fall 0.45s cubic-bezier(0.4, 0, 0.7, 1.15) both; }
.ab-zeile { animation: ab-zeile 0.35s ease-out both; }
.ab-loest { display: inline-block; animation: ab-loest 0.5s ease-out; }
/* Der Stein war Teil der Säule. Er fliegt weg, zurück bleibt der gestrichelte Platz */
.ab-stein { position: absolute; inset: calc(-1 * var(--linie-mittel)); background: var(--st-einmal); border: var(--linie-duenn) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); animation: ab-weg 0.6s ease-in both; }
.ab-block--weg { overflow: visible; }
.ab-fahrt { grid-row: 1 / 2; position: absolute; inset: 0; z-index: 1; pointer-events: none; }
.ab-fahrt b { box-shadow: 0 0 0 var(--linie-mittel) var(--aufg-gold-1); position: absolute; top: 50%; display: flex; align-items: center; justify-content: center; min-width: 40px; height: 40px; margin: -20px 0 0 -20px; background: var(--st-tafel); color: var(--aufg-frage-text); border-radius: var(--radius-rund); opacity: 0; }
.ab-rein { animation: ab-fahre 0.6s ease-in; --von: 14%; --bis: 50%; }
.ab-raus { animation: ab-fahre 0.6s ease-out 0.7s; --von: 50%; --bis: 86%; }
.ab-fahrt--rueck .ab-rein { --von: 86%; }
.ab-fahrt--rueck .ab-raus { --bis: 14%; }
.ab-kommt { display: inline-block; animation: ab-loest 0.4s ease-out 1.25s both; }
.ab-kasten--ruettelt { animation: ab-ruettel 0.3s ease-in-out 0.5s; }
.ab-balken--neu { transform-origin: left; animation: ab-wachse 0.7s ease-out both; }
.ab-stueck--neu { animation: ab-stueck 0.4s ease-out; }
.ab-balken--gleich { animation: ab-gleich 0.5s ease-in-out 0.4s 2; }
@keyframes ab-fall { from { opacity: 0; transform: translateY(-120px); } 40% { opacity: 1; } }
@keyframes ab-zeile { from { opacity: 0; transform: translateY(-10px); } }
@keyframes ab-loest { from { opacity: 0; transform: scale(0.4); } 60% { opacity: 1; transform: scale(1.25); } }
@keyframes ab-weg { 0%, 20% { opacity: 1; transform: none; } to { opacity: 0; transform: translate(90px, -60px) rotate(12deg); } }
@keyframes ab-fahre { from { left: var(--von); opacity: 1; } 85% { opacity: 1; } to { left: var(--bis); opacity: 0; } }
@keyframes ab-ruettel { 25% { transform: rotate(-3deg); } 75% { transform: rotate(3deg); } }
@keyframes ab-wachse { from { transform: scaleX(0); } }
@keyframes ab-stueck { from { flex-grow: 0; } }
@keyframes ab-gleich { 50% { transform: scaleY(1.18); } }
@media (prefers-reduced-motion: reduce) {
  .ab *, .ab { animation: none !important; transition: none !important; }
  .ab-stein, .ab-fahrt { display: none; }
}

@media (max-width: 600px) {
  .ab { gap: var(--abstand-3); }
  .ab--maschine { gap: 1px; }
  .ab-pfeil { font-size: var(--text-klein); }
  .ab-wert b { font-size: var(--text-gross); }
  .ab-kasten { font-size: var(--text-normal); }
}
</style>
