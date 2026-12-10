<script setup lang="ts">
/* Die Bühne oben auf der Aufgaben-Seite: Weg mit einem Punkt pro Aufgabe, Figur und Fahne am Ziel. */
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { figurAnimation, hintergrundBilder } from '../../assets/design'
import FigurLaeufer from './FigurLaeufer.vue'
import HintergrundBild from './HintergrundBild.vue'

const emit = defineEmits<{ angekommen: [] }>()
const props = defineProps<{
  /** Pro Aufgabe: richtig, falsch oder noch offen */
  verlauf: ('richtig' | 'spaeter' | 'falsch' | null)[]
  stufe: number
  figur: string | null
  hintergrund: string | null
  /** Bei welcher Aufgabe (0 beginnend) die Figur steht */
  position: number
  ohneLevel?: boolean
}>()

const HOEHE = 330
const RAND = 118
/** Höhe des Weges, aus dem Design (zehn Punkte), dazwischen wird gleichmässig gemischt */
const WELLE = [288.2, 297.2, 295.8, 285, 272.2, 266, 270.7, 283.1, 294.7, 297.7]

const buehne = ref<HTMLElement | null>(null)
const pixelBreite = ref(1324)
const pixelHoehe = ref(HOEHE)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  if (!buehne.value) return
  const messen = () => {
    pixelBreite.value = buehne.value?.offsetWidth || 1324
    pixelHoehe.value = buehne.value?.offsetHeight || HOEHE
  }
  messen()
  beobachter = new ResizeObserver(messen)
  beobachter.observe(buehne.value)
})
onUnmounted(() => beobachter?.disconnect())

const anzahl = computed(() => props.verlauf.length)

/** Ist die Bühne niedriger als im Design, wird alles gleichmässig kleiner gezeichnet */
/** Auf dem Handy läuft der Weg in zwei Reihen (Schlangenlinie), damit die Punkte Platz haben */
const istHandy = computed(() => pixelBreite.value <= 760)
const mass = computed(() => (istHandy.value ? 1 : pixelHoehe.value / HOEHE))
const breite = computed(() => pixelBreite.value / mass.value)
const viewHoehe = computed(() => (istHandy.value ? pixelHoehe.value : HOEHE))
const knotenMass = computed(() => (istHandy.value ? 0.72 : 1))
/** Handy: ein gerader Weg, der länger ist als die Bühne. Die Bühne zeigt nur einen Ausschnitt, der mit der Katze mitläuft. */
const HANDY_Y = 126
const RAND_HANDY = 46
const SCHRITT_HANDY = 104
const weltBreite = computed(() => (istHandy.value ? 2 * RAND_HANDY + Math.max(0, anzahl.value - 1) * SCHRITT_HANDY : breite.value))
/** Wo die Katze beim Laufen gerade steht (Weltkoordinate, nur Handy); sonst null */
const laufX = ref<number | null>(null)
/** Der Ausschnitt folgt der Katze: sie bleibt etwas links der Mitte, an den Enden hält der Weg an */
const kamera = computed(() => {
  if (!istHandy.value) return 0
  const x = laufX.value ?? punkte.value[Math.min(punkte.value.length - 1, Math.max(0, props.position))]?.x ?? 0
  return Math.min(Math.max(0, weltBreite.value - breite.value), Math.max(0, x - breite.value * 0.35))
})

/** Bei welcher Aufgabe das Kind gerade ist (am Ende: die letzte) */
const aktuelleNr = computed(() => Math.min(props.position + 1, props.verlauf.length))

function hoehe(i: number): number {
  const t = anzahl.value <= 1 ? 0 : (i / (anzahl.value - 1)) * (WELLE.length - 1)
  const a = Math.floor(t)
  const b = Math.min(WELLE.length - 1, a + 1)
  return WELLE[a] + (WELLE[b] - WELLE[a]) * (t - a)
}

/** Ein Punkt pro Aufgabe (1 bis n) */
const punkte = computed(() =>
  props.verlauf.map((status, i) => {
    if (istHandy.value) {
      return { nr: i + 1, status, x: RAND_HANDY + i * SCHRITT_HANDY, y: HANDY_Y }
    }
    return {
      nr: i + 1,
      status,
      x: RAND + ((breite.value - 2 * RAND) * i) / Math.max(1, anzahl.value - 1),
      y: hoehe(i),
    }
  }),
)

/** Kurve von einem Punkt zum nächsten */
function kurve(von: { x: number; y: number }, nach: { x: number; y: number }): string {
  const mitte = (von.x + nach.x) / 2
  return `C${mitte} ${von.y} ${mitte} ${nach.y} ${nach.x} ${nach.y}`
}
const wegStart = computed(() => (istHandy.value ? 8 : 20))
const weg = computed(() => {
  const p = punkte.value
  if (p.length === 0) return ''
  let d = `M${wegStart.value} ${p[0].y} L${p[0].x} ${p[0].y}`
  for (let i = 1; i < p.length; i++) d += ` ${kurve(p[i - 1], p[i])}`
  return d
})
/** Ein Stück Weg vor jeder Aufgabe, gefärbt nach der Antwort auf diese Aufgabe (grün richtig, rot falsch): sofort nach dem Antworten, hinter der Figur */
const segmente = computed(() => {
  const p = punkte.value
  return p.map((pt, i) => {
    const von = i === 0 ? { x: wegStart.value, y: pt.y } : p[i - 1]
    /* Das Stück vor Punkt i wird gefärbt, sobald die Aufgabe i beantwortet ist */
    return { d: `M${von.x} ${von.y} ${kurve(von, pt)}`, status: i <= props.position ? (p[i]?.status ?? null) : null }
  })
})
/** Die Figur steht auf dem Punkt ihrer Aufgabe, am Ende auf dem letzten Punkt. */
const figurPunkt = computed(() => {
  const p = punkte.value
  if (p.length === 0) return { x: RAND, y: 288 }
  return p[Math.min(p.length - 1, Math.max(0, props.position))]
})

/** Der Punkt, auf dem das Kind gerade steht (noch ohne Antwort) */
const aktuellerKnoten = computed(() => {
  const p = punkte.value[props.position]
  return p && p.status === null ? p : null
})

/**
 * Die Katze läuft von Punkt zu Punkt. Die Bewegung stammt aus einem echten Video: Anlauf, beliebig viele
 * ganze Schritte, Abbremsen bis zum Stillstand. Die Zahl der Schritte wird so gewählt, dass die Katze
 * möglichst genau so weit läuft, wie der Weg lang ist (dann rutschen die Füsse nicht).
 * Position, Beine und die Linie unten laufen im selben Takt. Am Ende steht sie auf dem Stehbild.
 */
const geht = ref(false)
const frame = ref<number | null>(null)
const mischung = ref(1)
/** Wie weit die Linie zum neuen Punkt schon gezeichnet ist (0 bis 1); gleicher Takt wie die Katze. null = nicht am Laufen */
const linie = ref<number | null>(null)
/** Abstand zur Zielstelle, wird beim Laufen von (Start - Ziel) auf 0 gezogen */
const versatz = ref({ x: 0, y: 0 })
/** Nur beim Fliegen: zusätzliche Höhe (Bildschirmpunkte) und Höhe der Füsse über dem Boden (0 bis 1, für den Schatten) */
const hebung = ref(0)
const luft = ref<number | null>(null)
let laufRaf = 0
watch(
  () => props.position,
  (neu, alt) => {
    const p = punkte.value
    const von = p[Math.min(p.length - 1, Math.max(0, alt))]
    const nach = p[Math.min(p.length - 1, Math.max(0, neu))]
    if (!von || !nach) return
    const handy = istHandy.value
    const dx = handy ? von.x - nach.x : klemmeX(von.x * mass.value) - klemmeX(nach.x * mass.value)
    const dy = handy ? 0 : (von.y - nach.y) * mass.value
    const weg = Math.hypot(dx, dy)
    cancelAnimationFrame(laufRaf)
    const a = anim.value
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !a) {
      emit('angekommen')
      return
    }
    const plan = a.plan((weg * a.hoehe) / (FIGUR_ANZEIGE.value * mass.value))
    geht.value = true
    const start = performance.now()
    const takt = (jetzt: number) => {
      const t = ((jetzt - start) / 1000) * a.fps
      if (t >= plan.frames.length) {
        frame.value = null
        linie.value = null
        versatz.value = { x: 0, y: 0 }
        laufX.value = null
        hebung.value = 0
        luft.value = null
        geht.value = false
        mischung.value = 1
        emit('angekommen')
        return
      }
      const i = Math.floor(t)
      const f = t - i
      const fertig = (plan.x[i] + (plan.x[i + 1] - plan.x[i]) * f) / plan.gesamt
      frame.value = plan.frames[i]
      mischung.value = plan.mischung ? plan.mischung[Math.min(i, plan.mischung.length - 1)] : i < UEBERGANG ? (i + 1) / (UEBERGANG + 1) : 1
      linie.value = fertig
      const bildzuPx = (FIGUR_ANZEIGE.value * mass.value) / a.hoehe
      const zwischen = (w: number[]) => w[i] + ((w[i + 1] ?? w[i]) - w[i]) * f
      hebung.value = plan.hebung ? zwischen(plan.hebung) * bildzuPx : 0
      luft.value = plan.boden ? Math.min(1, zwischen(plan.boden) / (a.hoehe * 0.6)) : null
      if (handy) laufX.value = von.x + (nach.x - von.x) * fertig
      else versatz.value = { x: dx * (1 - fertig), y: dy * (1 - fertig) }
      laufRaf = requestAnimationFrame(takt)
    }
    if (handy) laufX.value = von.x
    else versatz.value = { x: dx, y: dy }
    linie.value = 0
    laufRaf = requestAnimationFrame(takt)
  },
)
/** Die ersten Bilder werden sanft über das Stehbild geblendet (die Katze steht da noch) */
const UEBERGANG = 4
onUnmounted(() => cancelAnimationFrame(laufRaf))

/** Ohne gewählten Hintergrund (z. B. neu angemeldet) bleibt die Bühne schlicht */
const bild = computed(() => (props.hintergrund ? hintergrundBilder[props.hintergrund] : undefined))
/** Auf dem Handy ist die Bühne schmal, darum steht die Figur dort kleiner auf dem Weg */
const FIGUR_HOEHE = computed(() => (istHandy.value ? 56 : 210))
/** Die Figur, die gerade läuft (null = keine Figur auf dem Weg) */
const anim = computed(() => figurAnimation(props.figur))
/** Gezeichnete Höhe der Figur: je nach Figur etwas grösser oder kleiner */
const FIGUR_ANZEIGE = computed(() => FIGUR_HOEHE.value * (anim.value?.anzeige ?? 1))
/** Halbe Breite der Katze: Die Bilder sind alle 431 x 420 gross, also sofort bekannt (kein Nachmessen, kein Springen beim Laden) */
const figurHalb = computed(() => (anim.value ? (FIGUR_ANZEIGE.value * mass.value * anim.value.breite) / anim.value.hoehe / 2 : 0))
const klemmeX = (x: number) => Math.min(pixelBreite.value - figurHalb.value - 4, Math.max(figurHalb.value + 4, x))
const figurX = computed(() => (istHandy.value ? (laufX.value ?? figurPunkt.value.x) - kamera.value : klemmeX(figurPunkt.value.x * mass.value)))
</script>

<template>
  <div ref="buehne" class="buehne" :class="{ 'buehne--schlicht': !bild, 'buehne--hoch': anim?.hoch }">
    <HintergrundBild v-if="bild && hintergrund" class="buehne__bild" :name="hintergrund" />
    <div v-if="bild" class="buehne__dunkel" />
    <svg class="buehne__weg" :class="{ 'buehne__weg--ausschnitt': istHandy }" :width="pixelBreite" :height="pixelHoehe" :viewBox="`0 0 ${breite} ${viewHoehe}`" aria-hidden="true">
      <defs>
        <linearGradient id="knoten-richtig" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="stop-richtig-1" />
          <stop offset="1" class="stop-richtig-2" />
        </linearGradient>
        <linearGradient id="knoten-spaeter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="stop-spaeter-1" />
          <stop offset="1" class="stop-spaeter-2" />
        </linearGradient>
        <linearGradient id="knoten-falsch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="stop-falsch-1" />
          <stop offset="1" class="stop-falsch-2" />
        </linearGradient>
      </defs>
      <g :transform="`translate(${-kamera},0)`">
      <path :d="weg" class="weg weg--schatten" transform="translate(0,7)" />
      <path :d="weg" class="weg weg--rand" />
      <path :d="weg" class="weg weg--flaeche" />
      <path :d="weg" class="weg weg--punkte" />
      <template v-for="(seg, i) in segmente" :key="i">
        <!-- Maske: die weisse Punktlinie wächst im selben Takt wie die Farblinie und die Katze -->
        <mask :id="`lauf-${i}`" maskUnits="userSpaceOnUse" x="0" y="0" :width="weltBreite" :height="viewHoehe">
          <path :d="seg.d" pathLength="1" fill="none" stroke="#fff" stroke-width="40" stroke-dasharray="1 2" :stroke-dashoffset="linie !== null && i === position ? 1 - linie : 0" />
        </mask>
        <path :d="seg.d" pathLength="1" class="weg weg--farbe" :class="seg.status ? `weg--${seg.status}` : i === position && i > 0 ? 'weg--aktuell' : ''" :style="linie !== null && i === position ? { strokeDashoffset: 1 - linie, transition: 'stroke 0.45s ease, stroke-opacity 0.45s ease' } : undefined" />
        <path :d="seg.d" pathLength="1" class="weg weg--farbe-punkte" :class="seg.status ? `weg--${seg.status}-punkte` : i === position && i > 0 ? 'weg--aktuell-punkte' : ''" :mask="`url(#lauf-${i})`" :style="linie !== null && i === position ? { transition: 'none' } : undefined" />
      </template>

      <!-- Hier bist du: grauer Ring flach auf dem Weg, hinter der Figur -->
      <g v-if="aktuellerKnoten && !geht" :transform="`translate(${aktuellerKnoten.x},${aktuellerKnoten.y + 3}) scale(${knotenMass})`">
        <ellipse cx="0" cy="0" rx="34" ry="12" class="knoten-ring-jetzt" />
        <ellipse cx="0" cy="0" rx="34" ry="12" class="knoten-puls" />
      </g>

      <g v-for="(p, i) in punkte" :key="`${p.nr}-${p.status}`" :transform="`translate(${p.x},${p.y}) scale(${knotenMass})`">
          <g :class="{ 'knoten-neu': p.status }">
            <ellipse cx="0" cy="22" rx="19" ry="5" class="schatten" />
            <template v-if="p.status">
              <circle cx="0" cy="0" r="21" :fill="p.status === 'richtig' ? 'url(#knoten-richtig)' : p.status === 'spaeter' ? 'url(#knoten-spaeter)' : 'url(#knoten-falsch)'" />
              <circle cx="0" cy="0" r="20" class="knoten-ring" />
              <path v-if="p.status === 'richtig' || p.status === 'spaeter'" d="M-8 1l5.5 5.5 10.5-11.5" class="haken" />
              <path v-else d="M-7 -6l14 14M7 -6l-14 14" class="kreuz" />
            </template>
            <template v-else>
              <circle cx="0" cy="0" r="19" class="knoten-leer" :class="{ 'knoten-leer--jetzt': i === position && !geht }" />
              <text x="0" y="0" text-anchor="middle" dominant-baseline="central" class="knoten-nr">{{ p.nr }}</text>
            </template>
          </g>
        </g>
      </g>
    </svg>

    <div v-if="anim" class="figur" :style="{ left: `${figurX}px`, top: `${(figurPunkt.y - FIGUR_ANZEIGE * (1 - anim.unten) - (istHandy ? -2 : -8)) * mass}px`, transform: `translate(calc(-50% + ${versatz.x}px), ${versatz.y - hebung}px)` }">
      <!-- Schatten am Boden, solange die Figur fliegt: je höher, desto kleiner und blasser -->
      <span v-if="luft !== null" class="figur__schatten" :style="{ transform: `translate(-50%, ${hebung}px) scale(${1 - luft * 0.45})`, opacity: Math.min(1, luft * 8) * (1 - luft * 0.4) }" />
      <FigurLaeufer :anim="anim" :hoehe="FIGUR_ANZEIGE * mass" :frame="frame" :mix="mischung" />
    </div>

    <span v-if="!ohneLevel" class="chip chip--links">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 20h5v-5h5v-5h5V5h3" />
      </svg>
      Level {{ stufe }}
    </span>
    <span class="chip chip--rechts">
      <svg width="16" height="22" viewBox="-6 -101 76 108" aria-hidden="true">
        <rect x="-2.6" y="-92" width="5.2" height="97" rx="2.6" class="fahne-stange" />
        <circle cx="0" cy="-95" r="5.5" class="fahne-knauf" />
        <path d="M2.6 -88C17 -97 29 -80 47 -88C55 -91.5 62 -91 67 -88L59 -68L67 -48C62 -51 55 -51.5 47 -48C29 -40 17 -57 2.6 -48Z" class="fahne-tuch" />
      </svg>
      {{ aktuelleNr }} / {{ anzahl }}
    </span>
  </div>
</template>

<style scoped>
.buehne.buehne--hoch { height: var(--hoehe-aufg-buehne-hoch); min-height: var(--hoehe-aufg-buehne-hoch); flex: none; }
.buehne {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: var(--hoehe-aufg-buehne);
  min-height: var(--hoehe-aufg-buehne-min);
  flex: 0 1 var(--hoehe-aufg-buehne);
  border-radius: 12px;
  box-shadow: var(--aufg-buehne-schatten);
}
.buehne__bild {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 40%;
}
.buehne__dunkel {
  position: absolute;
  inset: 0;
  background: var(--aufg-buehne-abdunkeln);
}
.buehne__weg {
  position: absolute;
  inset: 0;
}
/* Handy: Der Weg läuft links und rechts weich aus */
.buehne__weg--ausschnitt {
  -webkit-mask-image: linear-gradient(to right, transparent 0, #000 12%, #000 88%, transparent 100%);
  mask-image: linear-gradient(to right, transparent 0, #000 12%, #000 88%, transparent 100%);
}
.weg {
  fill: none;
  stroke-linecap: round;
}
.weg--schatten { stroke: var(--aufg-schatten-dunkel); stroke-width: 50; }
.weg--rand { stroke: var(--aufg-weg-rand); stroke-width: 44; }
.weg--flaeche { stroke: var(--aufg-weg-flaeche); stroke-width: 38; }
.weg--punkte { stroke: var(--aufg-weg-punkte); stroke-width: 3; stroke-dasharray: 3 14; }
.weg--farbe { stroke-width: 38; stroke-dasharray: 1 2; stroke-dashoffset: 1; stroke: transparent; transition: stroke-dashoffset 0.7s ease-out, stroke 0.45s ease, stroke-opacity 0.45s ease; }
/* Hier bist du gerade: erst grau, nach der Antwort wird das Stück grün oder rot */
.weg--farbe.weg--aktuell { stroke: var(--aufg-weg-grau); stroke-opacity: 0.7; stroke-dashoffset: 0; }
.weg--farbe.weg--richtig { stroke: var(--aufg-weg-gruen); stroke-opacity: 0.5; stroke-dashoffset: 0; }
.weg--farbe.weg--spaeter { stroke: var(--aufg-weg-orange); stroke-opacity: 0.5; stroke-dashoffset: 0; }
.weg--farbe.weg--falsch { stroke: var(--aufg-weg-rot); stroke-opacity: 0.5; stroke-dashoffset: 0; }
.weg--farbe-punkte { stroke-width: 4; stroke: transparent; stroke-dasharray: 3 14; transition: stroke 0.45s ease; }
.weg--farbe-punkte.weg--aktuell-punkte { stroke: var(--aufg-weg-grau-hell); }
.weg--farbe-punkte.weg--richtig-punkte { stroke: var(--aufg-weg-gruen-hell); }
.weg--farbe-punkte.weg--spaeter-punkte { stroke: var(--aufg-weg-orange-hell); }
.weg--farbe-punkte.weg--falsch-punkte { stroke: var(--aufg-weg-rot-hell); }
.knoten-leer--jetzt { stroke: var(--aufg-weg-grau-hell); stroke-width: 3; fill: var(--aufg-knoten-leer); }
.knoten-ring-jetzt { fill: none; stroke: var(--aufg-weg-grau-hell); stroke-width: 3; opacity: 0.9; }
.knoten-puls { fill: none; stroke: var(--aufg-weg-grau-hell); stroke-width: 2; opacity: 0; transform-box: fill-box; transform-origin: center; animation: puls 1.6s ease-out infinite; }
@keyframes puls { 0% { transform: scale(1); opacity: 0.8; } 100% { transform: scale(1.5); opacity: 0; } }
.knoten-neu { transform-box: fill-box; transform-origin: center; animation: knoten-pop 0.55s cubic-bezier(0.2, 1.6, 0.4, 1); }
@keyframes knoten-pop { from { transform: scale(0.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.schatten { fill: var(--aufg-schatten-mittel); }
.stop-richtig-1 { stop-color: var(--aufg-knoten-richtig-1); }
.stop-richtig-2 { stop-color: var(--aufg-knoten-richtig-2); }
.stop-spaeter-1 { stop-color: var(--aufg-knoten-spaeter-1); }
.stop-spaeter-2 { stop-color: var(--aufg-knoten-spaeter-2); }
.stop-falsch-1 { stop-color: var(--aufg-knoten-falsch-1); }
.stop-falsch-2 { stop-color: var(--aufg-knoten-falsch-2); }
.knoten-ring { fill: none; stroke: var(--aufg-weiss-leicht); stroke-width: 1.5; }
.haken { fill: none; stroke: var(--aufg-frage-text); stroke-width: 4.2; stroke-linecap: round; stroke-linejoin: round; }
.kreuz { fill: none; stroke: var(--aufg-frage-text); stroke-width: 4.2; stroke-linecap: round; }
.knoten-leer { fill: var(--aufg-knoten-leer); stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; }
.knoten-nr { fill: var(--aufg-weg-grau-hell); font-size: 21px; font-weight: 800; font-family: inherit; font-variant-numeric: tabular-nums; }
.weg-rand { fill: var(--aufg-weg-flaeche); }
.fahne-schatten { fill: var(--aufg-schatten-mittel); }
.fahne-sockel { fill: var(--aufg-weg-flaeche); opacity: 0.85; }
.fahne-stange { fill: var(--aufg-fahne-stange); }
.fahne-knauf { fill: var(--aufg-frage-text); stroke: var(--aufg-fahne-rand); stroke-width: 1.2; }
.fahne-tuch { fill: var(--aufg-fahne-tuch); stroke: var(--aufg-fahne-rand); stroke-width: 1.6; stroke-linejoin: round; }
.fahne-raute { fill: var(--aufg-weg-flaeche); fill-opacity: 0.9; }
.figur {
  position: absolute;
  transform: translateX(-50%);
}
.figur__schatten {
  position: absolute;
  left: 50%;
  bottom: 2%;
  width: 46%;
  height: 10%;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--aufg-flug-schatten), transparent);
  pointer-events: none;
}
.buehne--schlicht { background: var(--aufg-buehne-schlicht); }
@media (prefers-reduced-motion: reduce) {
  .figur, .knoten-neu, .weg--farbe, .knoten-puls { transition: none; animation: none; }
}
.chip {
  position: absolute;
  top: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  box-sizing: border-box;
  padding: 0 14px;
  border-radius: 9px;
  border: 1px solid var(--aufg-chip-rand);
  background: var(--aufg-chip-flaeche);
  color: var(--aufg-chip-text);
  font-size: 18px;
  font-weight: 700;
}
.chip--links { left: 18px; }
.chip--links svg { color: var(--aufg-chip-akzent); }
.chip--rechts { right: 18px; }

@media (max-width: 760px) {
  .buehne { height: 172px; min-height: 172px; flex: none; }
  .buehne.buehne--hoch { height: 236px; min-height: 236px; }
  .weg--schatten { stroke-width: 28; }
  .weg--rand { stroke-width: 24; }
  .weg--flaeche { stroke-width: 20; }
  .weg--punkte { stroke-width: 2; stroke-dasharray: 2 10; }
  .weg--farbe { stroke-width: 20; }
  .weg--farbe-punkte { stroke-width: 3; }
  .chip { top: 8px; height: 30px; font-size: 13px; padding: 0 9px; }
  .chip--links { left: 10px; }
  .chip--rechts { right: 10px; }
}
</style>
