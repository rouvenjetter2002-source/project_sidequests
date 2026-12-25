<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu «Teilbarkeit und Primzahlen» (Daten: TBild in teilerBau.ts).
   «fertig»: Die Karte ist gelöst. Erst dann bewegt sich etwas. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { TBild } from '../../api/teilerBau'
import { ggt, kgv, kreisPrim, primfaktoren, produkt, teilerVon } from '../../api/teilerSpiel'
import TeilerBaum from './TeilerBaum.vue'
import TeilerBild7 from './TeilerBild7.vue'
import TeilerBoden from './TeilerBoden.vue'
import TeilerBogen from './TeilerBogen.vue'
import TeilerHuepfen from './TeilerHuepfen.vue'
import TeilerKreise from './TeilerKreise.vue'
import TeilerLicht from './TeilerLicht.vue'
import TeilerPlaettchen from './TeilerPlaettchen.vue'
import TeilerRaeder from './TeilerRaeder.vue'
import TeilerRunde from './TeilerRunde.vue'
import TeilerSaeckli from './TeilerSaeckli.vue'
import TeilerSchachteln from './TeilerSchachteln.vue'
import TeilerTafel from './TeilerTafel.vue'

const props = defineProps<{ bild: TBild; fertig: boolean }>()
/* ---------- Eine Uhr von 0 bis 1, sobald die Karte gelöst ist ---------- */
const lauf = ref(props.fertig ? 1 : 0)
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let uhr = 0
watch(() => props.fertig, (f) => {
  cancelAnimationFrame(uhr)
  if (!f || ruhig) { lauf.value = f ? 1 : 0; return }
  const dauer = props.bild.art === 'sprung' ? Math.min(3200, Math.max(1000, (props.bild.klein ?? 2) * 400)) : ['huepfen', 'raeder', 'uhr', 'runde', 'tuer', 'drehen'].includes(props.bild.art) ? 2600 : 900
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; lauf.value = Math.min(1, (t - t0) / dauer); if (lauf.value < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))

/* ---------- Ziffern: das vordere Stück fliegt weg oder tritt zurück ---------- */
const ziffern = computed(() => {
  const b = props.bild
  if (b.art !== 'ziffern') return []
  const t = String(b.zahl).split(''), n = t.length
  return t.map((z, i) => { const hinten = i >= n - b.hinten, weg = b.weg && !hinten; return { z, hinten, x: 240 + (i - (n - 1) / 2) * 66 + (b.weg && hinten ? lauf.value * 14 : 0), y: weg ? -lauf.value * 46 : 0, o: hinten ? 1 : 1 - lauf.value * (weg ? 0.75 : 0.5) } })
})
/* ---------- 100 Plättchen, eines rutscht weg ---------- */
const hundert = Array.from({ length: 100 }, (_, i) => ({ x: 34 + (i % 20) * 19 + Math.floor((i % 20) / 5) * 8, y: 34 + Math.floor(i / 20) * 19 }))
/* ---------- Zwei Reihen Lampen ---------- */
const paar = computed(() => {
  const b = props.bild
  if (b.art !== 'lampen') return null
  const x = (v: number) => 34 + (v / b.ziel) * 406, reihe = (k: number, y: number) => Array.from({ length: b.ziel / k }, (_, i) => ({ v: (i + 1) * k, x: x((i + 1) * k), y, ziel: (i + 1) * k === b.ziel }))
  return { oben: reihe(b.a, 34), unten: reihe(b.b, 82), x: x(b.ziel) }
})
/* ---------- Halbieren: Eine Zeile nach der anderen klappt auf ---------- */
const haelften = computed(() => {
  const b = props.bild
  if (b.art !== 'haelften') return []
  const n = b.zahlen.length - 1
  return b.zahlen.map((z, i) => ({ z, y: 10 + i * 42, o: i ? Math.min(1, Math.max(0, lauf.value * n - i + 1)) : 1, teile: Array.from({ length: 2 ** i }, (_, k) => ({ x: 20 + (k * 440) / 2 ** i, b: 440 / 2 ** i - 4 })) }))
})
const lampen = computed(() => { const b = props.bild; return b.art === 'reihe' ? Array.from({ length: b.da + 1 }, (_, i) => b.k * (b.ab + i)) : [] })
/* ---------- Sprünge auf dem Zahlenstrahl ---------- */
const sprung = computed(() => {
  const b = props.bild
  if (b.art !== 'sprung') return null
  const weit = b.gross * b.k, ende = Math.max(b.ziel, weit) * 1.08, x = (v: number) => 24 + (v / ende) * 440
  const bogen = (v: number, w: number, h: number) => `M${x(v)} 118Q${(x(v) + x(w)) / 2} ${118 - 2 * h} ${x(w)} 118`
  const erst = b.klein === undefined ? lauf.value : 1, n = b.klein ?? 0
  return {
    x, weit, erst, gross: bogen(0, weit, 74), ziel: b.ziel === weit ? null : b.ziel,
    klein: Array.from({ length: n }, (_, i) => ({ d: bogen(weit + i * b.k, weit + (i + 1) * b.k, 26), t: Math.min(1, Math.max(0, lauf.value * n - i)) })),
    ende: weit + n * b.k,
  }
})
/* ---------- Zahlensieb: Die Vielfachen fallen durch ---------- */
const sieb = computed(() => {
  const b = props.bild
  if (b.art !== 'sieb') return []
  return Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
    const alt = n === 1 || b.weg.some((k) => n % k === 0 && n > k), jetzt = !alt && n % b.neu === 0 && n > b.neu
    return { n, x: 30 + ((n - 1) % 10) * 46.6, y: 30 + Math.floor((n - 1) / 10) * 50 + (jetzt ? Math.sin(Math.PI * lauf.value) * 12 : 0), o: alt ? 0.18 : jetzt ? 1 - lauf.value * 0.82 : 1, hell: n === b.neu && lauf.value > 0 }
  })
})
/* ---------- Zahlenbaum ---------- */
const baum = computed(() => {
  const b = props.bild
  return b.art === 'baum' ? { werte: b.baum.map((x, i) => (b.neu?.includes(i) && !props.fertig ? '?' : x)), sicht: b.baum.map((_, i) => (b.dazu?.includes(i) ? lauf.value : 1)), hell: props.fertig ? [...(b.neu ?? []), ...(b.dazu ?? [])] : [] } : null
})
/* ---------- Teiler untereinander: Die gemeinsamen leuchten auf ---------- */
const listen = computed(() => {
  const b = props.bild
  if (b.art !== 'listen') return []
  const alle = b.zahlen.map(teilerVon), gemeinsam = alle[0].filter((t) => alle.every((l) => l.includes(t))), viel = Math.max(6, ...alle.map((l) => l.length)), breit = 472 / viel
  return alle.map((l, i) => ({ n: b.zahlen[i], y: i * 74, breit, teile: l.map((t, j) => ({ t, x: 4 + j * breit, gut: gemeinsam.includes(t), ggt: t === gemeinsam[gemeinsam.length - 1] })) }))
})
/* ---------- Zwei Kreise: Die gemeinsamen Primfaktoren rutschen in die Mitte ---------- */
const kreise = computed(() => {
  const b = props.bild
  if (b.art !== 'kreise') return null
  const da = primfaktoren(ggt(b.a, b.b))
  return { mitte: kreisPrim(b).map((p) => (b.voll || props.fertig ? da.filter((x) => x === p).length : 0)), namen: (b.namen === false ? ['links', 'rechts'] : [String(b.a), String(b.b)]) as [string, string], hell: props.fertig ? b.hell : undefined }
})
/* ---------- Bausteine: Die gewählten heben sich ab ---------- */
const steine = computed(() => { const b = props.bild; return b.art === 'steine' ? b.steine.map((p, i) => ({ p, x: 240 + (i - (b.steine.length - 1) / 2) * 78, hell: b.hell.includes(i) })) : [] })
const FARBIG = [2, 3, 5, 7, 11]
/* ---------- Kreis: Mehr als drei Runden muss niemand anschauen, die Zahl zählt trotzdem ganz ---------- */
const runde = computed(() => {
  const b = props.bild
  if (b.art !== 'runde') return null
  const k = b.teile.length, weg = b.bis - b.von, zeig = weg > 3 * k ? 3 * k + (weg % k) : weg
  return { stand: (b.von % k) + zeig * lauf.value, zahl: b.von + weg * lauf.value }
})
/* ---------- Zeigeruhr ---------- */
const zeiger = computed(() => { const b = props.bild; if (b.art !== 'uhr') return null; const min = b.start + b.dazu * lauf.value; return { min: min * 6, std: min / 2 } })
/* ---------- Regenbogen ---------- */
const bogen = computed(() => {
  const b = props.bild
  if (b.art !== 'bogen') return null
  const l = b.zahlen.length, boegen = Array.from({ length: Math.ceil(l / 2) }, (_, i): [number, number] => [i, l - 1 - i]), neu = b.neu === undefined ? -1 : Math.min(b.neu, l - 1 - b.neu)
  return {
    werte: b.zahlen.map((z, i) => (b.zu.includes(i) && !(b.neu === i && lauf.value === 1) ? '?' : String(z))), boegen,
    hell: lauf.value > 0 ? [b.hell ?? -1, neu].filter((i) => i >= 0) : [], lauf: boegen.map((_, i) => (i === neu ? lauf.value : 1)), neu: b.neu === undefined ? [] : [b.neu],
  }
})
</script>

<template>
  <div class="tb">
    <TeilerLicht v-if="bild.art === 'reihe'" :zahlen="lampen" :an="fertig ? bild.da + 1 : bild.da" :grenze="bild.grenze" />
    <TeilerPlaettchen v-else-if="bild.art === 'platten'" :n="bild.n" :reihen="fertig ? bild.reihen : 0" :erste="fertig && bild.erste" />
    <TeilerBogen v-else-if="bogen" :werte="bogen.werte" :boegen="bogen.boegen" :hell="bogen.hell" :lauf="bogen.lauf" :neu="bogen.neu" />
    <svg v-else-if="bild.art === 'sprung' && sprung" viewBox="0 0 480 176" class="tb-strahl" role="img" aria-label="Zahlenstrahl mit Sprüngen">
      <path d="M10 118H470" class="tb-linie" /><path d="M24 108V128" class="tb-linie" /><text x="24" y="156" class="tb-text">0</text>
      <template v-if="sprung.erst > 0">
        <path :d="sprung.gross" pathLength="1" :stroke-dasharray="`${sprung.erst} 2`" class="tb-bogen" /><text :x="sprung.x(sprung.weit / 2)" y="34" class="tb-text tb-text--gross">{{ bild.gross }} ⋅ {{ bild.k }}</text>
      </template>
      <path v-for="(k, i) in sprung.klein" v-show="k.t > 0" :key="i" :d="k.d" pathLength="1" :stroke-dasharray="`${k.t} 2`" class="tb-bogen tb-bogen--klein" />
      <g v-if="sprung.erst === 1"><path :d="`M${sprung.x(sprung.weit)} 108V128`" class="tb-linie" /><text :x="sprung.x(sprung.weit)" y="156" class="tb-text">{{ sprung.weit }}</text></g>
      <g v-if="sprung.ziel"><path :d="`M${sprung.x(sprung.ziel)} 44V128`" class="tb-ziel" /><text :x="sprung.x(sprung.ziel)" y="34" class="tb-text tb-text--ziel">{{ sprung.ziel }}</text></g>
    </svg>
    <svg v-else-if="bild.art === 'ziffern'" viewBox="0 0 480 150" class="tb-strahl" role="img" :aria-label="`Die Zahl ${bild.zahl}`">
      <g v-for="(z, i) in ziffern" :key="i" :transform="`translate(${z.x} ${z.y})`" :opacity="z.o"><rect x="-29" y="54" width="58" height="76" rx="10" class="tb-ziffer" :class="{ 'tb-ziffer--hinten': z.hinten && lauf > 0 }" /><text y="105" class="tb-text tb-text--ziffer">{{ z.z }}</text></g>
    </svg>
    <TeilerBaum v-else-if="baum" :baum="baum.werte" :sicht="baum.sicht" :hell="baum.hell" />
    <svg v-else-if="bild.art === 'sieb'" viewBox="0 0 480 176" class="tb-strahl" role="img" aria-label="Zahlensieb von 1 bis 30">
      <g v-for="f in sieb" :key="f.n" :transform="`translate(${f.x} ${f.y})`" :opacity="f.o"><rect x="-20" y="-20" width="40" height="40" rx="8" class="tb-ziffer" :class="{ 'tb-ziffer--hinten': f.hell }" /><text y="8" class="tb-text">{{ f.n }}</text></g>
    </svg>
    <svg v-else-if="bild.art === 'listen'" :viewBox="`0 0 480 ${bild.zahlen.length * 74 - 6}`" class="tb-strahl" role="img" :aria-label="`Teiler von ${bild.zahlen.join(', ')}`">
      <g v-for="r in listen" :key="r.n" :transform="`translate(0 ${r.y})`">
        <text x="6" y="20" class="tb-text tb-text--links">Teiler von {{ r.n }}</text>
        <g v-for="t in r.teile" :key="t.t" :opacity="t.gut ? 1 : 1 - lauf * 0.6"><rect :x="t.x + 1.5" y="28" :width="r.breit - 3" height="38" rx="7" class="tb-ziffer" :class="{ 'tb-ziffer--hinten': t.gut && lauf > 0, 'tb-ziffer--ggt': t.ggt && lauf > 0 }" /><text :x="t.x + r.breit / 2" y="54" class="tb-text" :class="{ 'tb-text--eng': r.breit < 48 }">{{ t.t }}</text></g>
      </g>
    </svg>
    <TeilerKreise v-else-if="bild.art === 'kreise' && kreise" :a="bild.a" :b="bild.b" :mitte="kreise.mitte" :namen="kreise.namen" :hell="kreise.hell" />
    <svg v-else-if="bild.art === 'steine'" viewBox="0 0 480 160" class="tb-strahl" role="img" :aria-label="`Bausteine ${bild.steine.join(', ')}`">
      <text v-if="!bild.ohne" x="240" y="34" class="tb-text tb-text--ziel" :opacity="lauf">{{ bild.hell.map((i) => (bild.art === 'steine' ? bild.steine[i] : 0)).join(' ⋅ ') }} = {{ produkt(bild.hell.map((i) => (bild.art === 'steine' ? bild.steine[i] : 0))) }}</text>
      <text v-for="(t, i) in steine.slice(1)" :key="`m${i}`" :x="t.x - 39" y="118" class="tb-text">⋅</text>
      <g v-for="(t, i) in steine" :key="i" :transform="`translate(${t.x} ${110 - (t.hell ? lauf * 26 : 0)})`" :opacity="t.hell ? 1 : 1 - lauf * 0.55"><rect x="-27" y="-27" width="54" height="54" rx="9" :class="['tb-baustein', `tb-b${FARBIG.includes(t.p) ? t.p : 'x'}`, { 'tb-ziffer--ggt': t.hell && lauf > 0 }]" /><text y="9" class="tb-text">{{ t.p }}</text></g>
    </svg>
    <TeilerRunde v-else-if="bild.art === 'runde' && runde" :teile="bild.teile" :start="bild.start" :stand="runde.stand" :zahl="runde.zahl" :ding="bild.ding" />
    <TeilerSchachteln v-else-if="bild.art === 'schachteln'" :name="bild.name" :n="bild.n" :k="bild.k" :voll="fertig ? Math.floor(bild.n / bild.k) : bild.vorher" />
    <TeilerSaeckli v-else-if="bild.art === 'fuellen'" :namen="bild.namen" :mengen="bild.mengen" :k="bild.k" :voll="fertig" />
    <TeilerBoden v-else-if="bild.art === 'boden'" :b="bild.b" :l="bild.l" :seite="fertig ? bild.seite : 0" einheit="" />
    <TeilerHuepfen v-else-if="bild.art === 'huepfen'" :takte="bild.takte" :lauf="lauf" />
    <TeilerRaeder v-else-if="bild.art === 'raeder'" :a="bild.a" :b="bild.b" :stand="lauf * kgv(bild.a, bild.b)" />
    <svg v-else-if="bild.art === 'uhr' && zeiger" viewBox="0 0 200 200" class="tb-uhr" role="img" aria-label="Uhr">
      <circle cx="100" cy="100" r="92" class="tb-ziffer" /><path v-for="i in 12" :key="i" d="M100 14V26" class="tb-linie" :transform="`rotate(${i * 30} 100 100)`" />
      <path d="M100 100V56" class="tb-zeiger" :transform="`rotate(${zeiger.std} 100 100)`" /><path d="M100 100V32" class="tb-zeiger tb-zeiger--min" :transform="`rotate(${zeiger.min} 100 100)`" /><circle cx="100" cy="100" r="6" class="tb-lampe" />
    </svg>
    <TeilerBild7 v-else-if="bild.art === 'tuer' || bild.art === 'drehen' || bild.art === 'schraenke' || bild.art === 'summe' || bild.art === 'einzeln' || bild.art === 'spalten' || bild.art === 'tausch' || bild.art === 'abstand'" :bild="bild" :lauf="lauf" />
    <TeilerTafel v-else-if="bild.art === 'tafel'" :stellen="bild.stellen" :sammeln="bild.sammeln" :wandern="bild.wandern" :los="fertig" />
    <svg v-else-if="bild.art === 'eins'" viewBox="0 0 480 176" class="tb-strahl" role="img" aria-label="100 Plättchen">
      <circle v-for="(p, i) in hundert" :key="i" r="7.5" :cx="p.x + (i === 99 ? lauf * 14 : 0)" :cy="p.y + (i === 99 ? lauf * 36 : 0)" class="tb-stein" :class="{ 'tb-stein--eins': i === 99 && lauf > 0 }" />
      <text x="200" y="164" class="tb-text tb-text--gross" :opacity="lauf">99</text><text x="400" y="164" class="tb-text tb-text--eins" :opacity="lauf">1</text>
    </svg>
    <svg v-else-if="paar && bild.art === 'lampen'" viewBox="0 0 480 146" class="tb-strahl" role="img" :aria-label="`Lampen bei der ${bild.a}er-Reihe und bei der ${bild.b}er-Reihe`">
      <text x="14" y="42" class="tb-text tb-text--gross">{{ bild.a }}</text><text x="14" y="90" class="tb-text tb-text--eins">{{ bild.b }}</text>
      <path d="M34 108H452" class="tb-linie" />
      <rect :x="paar.x - 16" y="16" width="32" height="86" rx="14" class="tb-beide" :opacity="lauf" />
      <circle v-for="l in paar.oben" :key="`o${l.v}`" :cx="l.x" :cy="l.y" r="8" class="tb-gross" :class="{ 'tb-dunkel': l.ziel && lauf === 0 }" />
      <g v-for="l in paar.unten" :key="`u${l.v}`"><circle :cx="l.x" :cy="l.y" r="8" class="tb-klein" :class="{ 'tb-dunkel': l.ziel && lauf === 0 }" /><text :x="l.x" y="136" class="tb-text" :class="{ 'tb-text--ziel': l.ziel }">{{ l.ziel && lauf === 0 ? '?' : l.v }}</text></g>
    </svg>
    <svg v-else-if="bild.art === 'haelften'" :viewBox="`0 0 480 ${bild.zahlen.length * 42 + 12}`" class="tb-strahl" role="img" :aria-label="`${bild.zahlen[0]} wird halbiert`">
      <g v-for="(r, i) in haelften" :key="i" :opacity="r.o"><g v-for="(t, k) in r.teile" :key="k"><rect :x="t.x" :y="r.y" :width="t.b" height="34" rx="6" class="tb-ziffer" :class="{ 'tb-ziffer--hinten': k === 0 }" /><text :x="t.x + t.b / 2" :y="r.y + 25" class="tb-text">{{ r.z }}</text></g></g>
    </svg>
    <svg v-else-if="bild.art === 'zwischen'" viewBox="0 0 480 130" class="tb-strahl" role="img" :aria-label="`Zahlenstrahl von ${bild.a} bis ${bild.b}`">
      <path d="M20 74H460" class="tb-linie" />
      <g v-for="i in bild.b - bild.a + 1" :key="i"><path v-if="bild.b - bild.a <= 10 || (i - 1) % 5 === 0" :d="`M${50 + ((i - 1) * 380) / (bild.b - bild.a)} ${i === 1 || i > bild.b - bild.a ? 58 : 66}V${i === 1 || i > bild.b - bild.a ? 90 : 82}`" class="tb-linie" /></g>
      <circle cx="50" cy="34" r="14" class="tb-lampe" /><circle cx="430" cy="34" r="14" class="tb-lampe" />
      <text x="50" y="120" class="tb-text">{{ bild.a }}</text><text x="430" y="120" class="tb-text">{{ bild.b }}</text>
      <g :style="{ opacity: lauf }"><circle :cx="50 + ((bild.x - bild.a) * 380) / (bild.b - bild.a)" cy="74" r="10" class="tb-punkt" /><text v-if="bild.x !== bild.a && bild.x !== bild.b" :x="50 + ((bild.x - bild.a) * 380) / (bild.b - bild.a)" y="46" class="tb-text tb-text--ziel">{{ bild.x }}</text></g>
    </svg>
  </div>
</template>

<style scoped>
.tb { display: flex; justify-content: center; width: 100%; padding: 8px 0; }
.tb-strahl { display: block; width: min(100%, 520px); }
.tb-linie { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.tb-bogen { fill: none; stroke: var(--aufg-bild-blau); stroke-width: 6; }
.tb-bogen--klein { stroke: var(--aufg-bild-orange); stroke-width: 4; }
.tb-ziel { stroke: var(--aufg-bild-rosa); stroke-width: 4; stroke-dasharray: 7 6; }
.tb-text { fill: var(--aufg-frage-text); font-size: 24px; font-weight: 700; text-anchor: middle; }
.tb-text--gross { fill: var(--aufg-bild-blau); }
.tb-text--ziel { fill: var(--aufg-bild-rosa); }
.tb-text--ziffer { font-size: 36px; }
.tb-ziffer { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 3; }
.tb-ziffer--hinten { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); }
.tb-ziffer--ggt { stroke: var(--aufg-bild-gelb); stroke-width: 5; }
.tb-baustein { fill: var(--aufg-antwort-f-kante); stroke: var(--aufg-antwort-f-1); stroke-width: 3; }
.tb-b2 { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); }
.tb-b3 { fill: var(--aufg-antwort-b-kante); stroke: var(--aufg-antwort-b-1); }
.tb-b5 { fill: var(--aufg-antwort-c-kante); stroke: var(--aufg-antwort-c-1); }
.tb-b7 { fill: var(--aufg-antwort-d-kante); stroke: var(--aufg-antwort-d-1); }
.tb-b11 { fill: var(--aufg-antwort-e-kante); stroke: var(--aufg-antwort-e-2); }
.tb-baustein.tb-ziffer--ggt { stroke: var(--aufg-bild-gelb); }
.tb-text--links { font-size: 19px; text-anchor: start; }
.tb-text--eng { font-size: 21px; }
.tb-uhr { display: block; width: 176px; }
.tb-zeiger { stroke: var(--aufg-bild-blau); stroke-width: 8; stroke-linecap: round; }
.tb-zeiger--min { stroke: var(--aufg-bild-orange); stroke-width: 5; }
.tb-stein, .tb-gross { fill: var(--aufg-bild-blau); }
.tb-stein--eins, .tb-klein { fill: var(--aufg-bild-orange); }
.tb-text--eins { fill: var(--aufg-bild-orange); }
.tb-dunkel { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 3; }
.tb-beide { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 4; }
.tb-lampe { fill: var(--aufg-bild-gelb); }
.tb-punkt { fill: var(--aufg-bild-rosa); }
</style>
