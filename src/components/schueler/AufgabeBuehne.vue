<script setup lang="ts">
/* Die Bühne oben auf der Aufgaben-Seite: Weg mit einem Punkt pro Aufgabe, Figur und Fahne am Ziel. */
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { figurBilder, figurKarten, hintergrundBilder } from '../../assets/design'

const props = defineProps<{
  /** Pro Aufgabe: richtig, falsch oder noch offen */
  verlauf: ('richtig' | 'falsch' | null)[]
  stufe: number
  figur: string | null
  hintergrund: string | null
  /** Bei welcher Aufgabe (0 beginnend) die Figur steht */
  position: number
}>()

const HOEHE = 330
const RAND = 88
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
const fahnenMass = computed(() => (istHandy.value ? 0.46 : 1))
const REIHE_OBEN = 82
const REIHE_UNTEN = 136
const RAND_HANDY = 46
const reihenLaenge = computed(() => Math.ceil(anzahl.value / 2))

/** Bei welcher Aufgabe das Kind gerade ist (am Ende: die letzte) */
const aktuelleNr = computed(() => Math.min(props.position + 1, props.verlauf.length))

function hoehe(i: number): number {
  const t = anzahl.value <= 1 ? 0 : (i / (anzahl.value - 1)) * (WELLE.length - 1)
  const a = Math.floor(t)
  const b = Math.min(WELLE.length - 1, a + 1)
  return WELLE[a] + (WELLE[b] - WELLE[a]) * (t - a)
}

/** Punkte 1 bis n−1; der letzte Punkt ist die Fahne */
const punkte = computed(() =>
  props.verlauf.map((status, i) => {
    if (istHandy.value) {
      const reihe = reihenLaenge.value
      const schritt = (breite.value - 2 * RAND_HANDY) / Math.max(1, reihe - 1)
      const oben = i < reihe
      const nr = oben ? i : i - reihe
      const x = oben ? RAND_HANDY + nr * schritt : breite.value - RAND_HANDY - nr * schritt
      const welle = Math.sin(nr * 1.3 + (oben ? 0 : 2)) * 6
      return { nr: i + 1, status, x, y: (oben ? REIHE_OBEN : REIHE_UNTEN) + welle }
    }
    return {
      nr: i + 1,
      status,
      x: RAND + ((breite.value - 2 * RAND) * i) / Math.max(1, anzahl.value - 1),
      y: hoehe(i),
    }
  }),
)

/** Kurve von einem Punkt zum nächsten; zwischen den zwei Reihen gibt es eine Wende */
function kurve(von: { x: number; y: number }, nach: { x: number; y: number }, i: number): string {
  if (istHandy.value && i === reihenLaenge.value) {
    const aus = 44
    return `C${von.x + aus} ${von.y} ${nach.x + aus} ${nach.y} ${nach.x} ${nach.y}`
  }
  const mitte = (von.x + nach.x) / 2
  return `C${mitte} ${von.y} ${mitte} ${nach.y} ${nach.x} ${nach.y}`
}
const wegStart = computed(() => (istHandy.value ? 8 : 20))
const weg = computed(() => {
  const p = punkte.value
  if (p.length === 0) return ''
  let d = `M${wegStart.value} ${p[0].y} L${p[0].x} ${p[0].y}`
  for (let i = 1; i < p.length; i++) d += ` ${kurve(p[i - 1], p[i], i)}`
  return d
})
/** Ein Stück Weg vor jeder Aufgabe, gefärbt nach der Antwort (grün richtig, rot falsch) */
const segmente = computed(() => {
  const p = punkte.value
  return p.map((pt, i) => {
    const von = i === 0 ? { x: wegStart.value, y: pt.y } : p[i - 1]
    return { d: `M${von.x} ${von.y} ${kurve(von, pt, i)}`, status: pt.status }
  })
})
/** Die Figur steht auf dem Punkt ihrer Aufgabe. Bei der letzten Aufgabe vor der Fahne, am Ende direkt daneben. */
const figurPunkt = computed(() => {
  const p = punkte.value
  if (p.length === 0) return { x: RAND, y: 288 }
  const letzter = p[p.length - 1]
  if (props.position >= p.length - 1) {
    const davor = p[p.length - 2] ?? letzter
    const richtung = letzter.x >= davor.x ? 1 : -1
    /* Bei der letzten Aufgabe steht sie auf halbem Weg zur Fahne, am Ende kurz davor */
    const strecke = Math.abs(letzter.x - davor.x) || 100
    const abstand = props.position >= p.length ? strecke * 0.22 : strecke * 0.55
    return { x: letzter.x - richtung * abstand, y: letzter.y }
  }
  return p[Math.max(0, props.position)]
})

/** Der Punkt, auf dem das Kind gerade steht (noch ohne Antwort). Bei der letzten Aufgabe ist es die Fahne. */
const aktuellerKnoten = computed(() => {
  const p = punkte.value[props.position]
  return p && props.position < punkte.value.length - 1 && p.status === null ? p : null
})

/** Kurzes Hüpfen, solange die Figur zum nächsten Punkt läuft */
const geht = ref(false)
let gehtZeit: ReturnType<typeof setTimeout> | undefined
watch(
  () => props.position,
  () => {
    geht.value = true
    clearTimeout(gehtZeit)
    gehtZeit = setTimeout(() => (geht.value = false), 1100)
  },
)

/** Ohne gewählten Hintergrund (z. B. neu angemeldet) bleibt die Bühne schlicht */
const bild = computed(() => (props.hintergrund ? hintergrundBilder[props.hintergrund] : undefined))
/** Bevorzugt die freigestellte Figur; fehlt sie noch, dient die Figurenkarte als Ersatz */
const freigestellt = computed(() => (props.figur ? figurBilder[props.figur] : undefined))
const karte = computed(() => freigestellt.value ?? (props.figur ? figurKarten[props.figur] : undefined))
/** Auf dem Handy ist die Bühne schmal, darum steht die Figur dort kleiner auf dem Weg */
const FIGUR_HOEHE = computed(() => (istHandy.value ? 44 : 170))
const FIGUR_BREITE = computed(() => (istHandy.value ? 66 : 220))
/** Wirkliche halbe Breite der Figur (je nach Figur verschieden), damit sie genau auf dem Punkt steht und nur am Rand nach innen rutscht */
const figurBild = ref<HTMLImageElement | null>(null)
const figurHalb = ref(FIGUR_BREITE.value / 2)
function messeFigur() {
  const b = figurBild.value?.offsetWidth
  if (b) figurHalb.value = b / 2
}
watch([mass, istHandy, freigestellt], () => nextTick(messeFigur))
const figurX = computed(() => {
  const p = punkte.value
  /* Bei der letzten Aufgabe und am Ende steht die Figur direkt links neben der Fahne, ganz sichtbar und auf derselben Wegkante */
  const richtung = p.length > 1 && p[p.length - 1].x < p[p.length - 2].x ? -1 : 1
  const ziel = p.length > 0 && props.position >= p.length - 1 ? p[p.length - 1].x * mass.value - richtung * (figurHalb.value + 22 * fahnenMass.value * mass.value) : figurPunkt.value.x * mass.value
  return Math.min(pixelBreite.value - figurHalb.value - 4, Math.max(figurHalb.value + 4, ziel))
})
</script>

<template>
  <div ref="buehne" class="buehne" :class="{ 'buehne--schlicht': !bild }">
    <img v-if="bild" class="buehne__bild" :src="bild" alt="" />
    <div v-if="bild" class="buehne__dunkel" />
    <svg class="buehne__weg" :width="pixelBreite" :height="pixelHoehe" :viewBox="`0 0 ${breite} ${viewHoehe}`" aria-hidden="true">
      <defs>
        <linearGradient id="knoten-richtig" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="stop-richtig-1" />
          <stop offset="1" class="stop-richtig-2" />
        </linearGradient>
        <linearGradient id="knoten-falsch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="stop-falsch-1" />
          <stop offset="1" class="stop-falsch-2" />
        </linearGradient>
      </defs>
      <path :d="weg" class="weg weg--schatten" transform="translate(0,7)" />
      <path :d="weg" class="weg weg--rand" />
      <path :d="weg" class="weg weg--flaeche" />
      <path :d="weg" class="weg weg--punkte" />
      <template v-for="(seg, i) in segmente" :key="i">
        <path :d="seg.d" pathLength="1" class="weg weg--farbe" :class="seg.status ? `weg--${seg.status}` : i === position ? 'weg--aktuell' : ''" />
        <path :d="seg.d" pathLength="1" class="weg weg--farbe-punkte" :class="seg.status ? `weg--${seg.status}-punkte` : i === position ? 'weg--aktuell-punkte' : ''" />
      </template>

      <!-- Hier bist du: grauer Ring flach auf dem Weg, hinter der Figur -->
      <g v-if="aktuellerKnoten" :transform="`translate(${aktuellerKnoten.x},${aktuellerKnoten.y + 3}) scale(${knotenMass})`">
        <ellipse cx="0" cy="0" rx="34" ry="12" class="knoten-ring-jetzt" />
        <ellipse cx="0" cy="0" rx="34" ry="12" class="knoten-puls" />
      </g>

      <template v-for="(p, i) in punkte" :key="p.nr">
        <g v-if="i < punkte.length - 1" :key="`${p.nr}-${p.status}`" :transform="`translate(${p.x},${p.y}) scale(${knotenMass})`">
          <g :class="{ 'knoten-neu': p.status }">
            <ellipse cx="0" cy="22" rx="19" ry="5" class="schatten" />
            <template v-if="p.status">
              <circle cx="0" cy="0" r="21" :fill="p.status === 'richtig' ? 'url(#knoten-richtig)' : 'url(#knoten-falsch)'" />
              <circle cx="0" cy="0" r="20" class="knoten-ring" />
              <path v-if="p.status === 'richtig'" d="M-8 1l5.5 5.5 10.5-11.5" class="haken" />
              <path v-else d="M-7 -6l14 14M7 -6l-14 14" class="kreuz" />
            </template>
            <template v-else>
              <circle cx="0" cy="0" r="19" class="knoten-leer" :class="{ 'knoten-leer--jetzt': i === position }" />
              <text x="0" y="6" text-anchor="middle" class="knoten-nr">{{ p.nr }}</text>
            </template>
          </g>
        </g>
      </template>
    </svg>

    <div class="figur" :class="{ 'figur--geht': geht }" :style="{ left: `${figurX}px`, top: `${(figurPunkt.y - FIGUR_HOEHE - (istHandy ? 2 : freigestellt ? -22 : 4)) * mass}px` }">
      <img v-if="karte" ref="figurBild" :src="karte" @load="messeFigur" :alt="figur ?? ''" :class="{ 'figur--karte': !freigestellt }" :style="{ height: `${FIGUR_HOEHE * mass}px`, maxWidth: `${FIGUR_BREITE * mass}px` }" />
    </div>

    <!-- Die Fahne liegt vor der Figur, damit die Figur «bei» der Fahne steht und sie nicht verdeckt -->
    <svg class="buehne__weg buehne__fahne" :width="pixelBreite" :height="pixelHoehe" :viewBox="`0 0 ${breite} ${viewHoehe}`" aria-hidden="true">
      <template v-if="punkte.length">
        <g :transform="`translate(${punkte[punkte.length - 1].x},${punkte[punkte.length - 1].y}) scale(${fahnenMass})`">
          <ellipse cx="8" cy="9" rx="30" ry="7" class="fahne-schatten" />
          <ellipse cx="0" cy="5" rx="15" ry="5.5" class="weg-rand" />
          <ellipse cx="0" cy="3.5" rx="15" ry="5" class="fahne-sockel" />
          <rect x="-2.6" y="-92" width="5.2" height="97" rx="2.6" class="fahne-stange" />
          <circle cx="0" cy="-95" r="5.5" class="fahne-knauf" />
          <path d="M2.6 -88C17 -97 29 -80 47 -88C55 -91.5 62 -91 67 -88L59 -68L67 -48C62 -51 55 -51.5 47 -48C29 -40 17 -57 2.6 -48Z" class="fahne-tuch" />
          <path d="M35 -77l8.5 9-8.5 9-8.5-9z" class="fahne-raute" />
        </g>
      </template>
    </svg>

    <span class="chip chip--links">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 20h5v-5h5v-5h5V5h3" />
      </svg>
      Stufe {{ stufe }}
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
.buehne__fahne { pointer-events: none; }
.weg {
  fill: none;
  stroke-linecap: round;
}
.weg--schatten { stroke: var(--aufg-schatten-dunkel); stroke-width: 50; }
.weg--rand { stroke: var(--aufg-weg-rand); stroke-width: 44; }
.weg--flaeche { stroke: var(--aufg-weg-flaeche); stroke-width: 38; }
.weg--punkte { stroke: var(--aufg-weg-punkte); stroke-width: 3; stroke-dasharray: 3 14; }
.weg--farbe { stroke-width: 38; stroke-dasharray: 1; stroke-dashoffset: 1; stroke: transparent; transition: stroke-dashoffset 0.7s ease-out, stroke 0.45s ease, stroke-opacity 0.45s ease; }
/* Hier bist du gerade: erst grau, nach der Antwort wird das Stück grün oder rot */
.weg--farbe.weg--aktuell { stroke: var(--aufg-weg-grau); stroke-opacity: 0.7; stroke-dashoffset: 0; }
.weg--farbe.weg--richtig { stroke: var(--aufg-weg-gruen); stroke-opacity: 0.5; stroke-dashoffset: 0; }
.weg--farbe.weg--falsch { stroke: var(--aufg-weg-rot); stroke-opacity: 0.5; stroke-dashoffset: 0; }
.weg--farbe-punkte { stroke-width: 4; stroke: transparent; stroke-dasharray: 3 14; transition: stroke 0.45s ease; }
.weg--farbe-punkte.weg--aktuell-punkte { stroke: var(--aufg-weg-grau-hell); }
.weg--farbe-punkte.weg--richtig-punkte { stroke: var(--aufg-weg-gruen-hell); }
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
.stop-falsch-1 { stop-color: var(--aufg-knoten-falsch-1); }
.stop-falsch-2 { stop-color: var(--aufg-knoten-falsch-2); }
.knoten-ring { fill: none; stroke: var(--aufg-weiss-leicht); stroke-width: 1.5; }
.haken { fill: none; stroke: var(--aufg-frage-text); stroke-width: 4.2; stroke-linecap: round; stroke-linejoin: round; }
.kreuz { fill: none; stroke: var(--aufg-frage-text); stroke-width: 4.2; stroke-linecap: round; }
.knoten-leer { fill: var(--aufg-knoten-leer); stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; }
.knoten-nr { fill: var(--aufg-knoten-leer-text); font-size: 19px; font-weight: 700; font-family: inherit; }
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
/* Nur beim Weiterlaufen gleiten; beim Öffnen der Seite bleibt die Figur einfach stehen */
.figur--geht { transition: left 1s cubic-bezier(0.45, 0, 0.25, 1), top 1s cubic-bezier(0.45, 0, 0.25, 1); }
.figur--geht img { transform-origin: 50% 100%; animation: schritt 0.25s ease-in-out 4; }
@keyframes schritt { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-4px) rotate(-1.2deg); } }
.buehne--schlicht { background: var(--aufg-buehne-schlicht); }
@media (prefers-reduced-motion: reduce) {
  .figur, .figur--geht img, .knoten-neu, .weg--farbe, .knoten-puls { transition: none; animation: none; }
}
.figur img {
  display: block;
  width: auto;
  object-fit: contain;
  object-position: 50% 100%;
  filter: drop-shadow(0 8px 8px var(--aufg-schatten-dunkel));
}
.figur .figur--karte { border-radius: 8px; }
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
