<script setup lang="ts">
/* Whiteboard: Zeichenfläche (16:9) mit Werkzeugleiste. Stift, Text, Radierer, Rückgängig, Hintergrund, Vollbild. */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'
import type { IconName } from '../../icons/icons'
import {
  HINTERGRUND_NAME,
  STRICH_BREITE,
  TAFEL_BREITE,
  TAFEL_DICKEN,
  TAFEL_FARB_NAME,
  TAFEL_FARBEN,
  TAFEL_HINTERGRUENDE,
  TAFEL_HOEHE,
  TEILE_MAX,
  TEXT_GROESSE,
  TEXT_MAX,
  klemmen,
  leererVerlauf,
  merken,
  neueId,
  pfadAus,
  punktDazu,
  rueckgaengig,
  trifft,
  wiederholen,
  type TafelDicke,
  type TafelFarbe,
  type TafelHintergrund,
  type TafelStrich,
  type TafelTeil,
  type Verlauf,
} from '../../api'

const teile = defineModel<TafelTeil[]>('teile', { required: true })
const hintergrund = defineModel<TafelHintergrund>('hintergrund', { required: true })

type Werkzeug = 'stift' | 'text' | 'radierer'
const werkzeug = ref<Werkzeug>('stift')
const farbe = ref<TafelFarbe>('schwarz')
const dicke = ref<TafelDicke>(2)
const verlauf = ref<Verlauf>(leererVerlauf())

const WERKZEUGE: { id: Werkzeug; text: string; icon: IconName }[] = [
  { id: 'stift', text: 'Stift', icon: 'stift' },
  { id: 'text', text: 'Text', icon: 'art-wort' },
  { id: 'radierer', text: 'Radierer', icon: 'radierer' },
]

/* ---------- Koordinaten ---------- */
const svg = ref<SVGSVGElement | null>(null)
function tafelPunkt(e: PointerEvent): [number, number] {
  const el = svg.value
  const m = el?.getScreenCTM()
  if (!el || !m) return [0, 0]
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
  return klemmen(p.x, p.y)
}

/* Wie gross eine Tafel-Einheit auf dem Bildschirm ist (für das Textfeld) */
const massstab = ref(1)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  beobachter = new ResizeObserver(() => {
    const b = svg.value?.getBoundingClientRect()
    if (b && b.width > 0) massstab.value = Math.min(b.width / TAFEL_BREITE, b.height / TAFEL_HOEHE)
  })
  if (svg.value) beobachter.observe(svg.value)
})
onBeforeUnmount(() => beobachter?.disconnect())

/* ---------- Ändern mit Rückgängig ---------- */
function aendern(neu: TafelTeil[]) {
  verlauf.value = merken(verlauf.value, teile.value)
  teile.value = neu
}
function zurueck() {
  textFertig()
  const r = rueckgaengig(verlauf.value, teile.value)
  if (!r) return
  verlauf.value = r.v
  teile.value = r.teile
}
function vor() {
  textFertig()
  const r = wiederholen(verlauf.value, teile.value)
  if (!r) return
  verlauf.value = r.v
  teile.value = r.teile
}
const loeschenFragen = ref(false)
function allesLoeschen() {
  loeschenFragen.value = false
  if (teile.value.length) aendern([])
}

/* ---------- Zeichnen und Radieren ---------- */
const laufend = ref<TafelStrich | null>(null)
let radiertVorher: TafelTeil[] | null = null
const radiererPos = ref<[number, number] | null>(null)
const RADIERER_RADIUS = 18

function unten(e: PointerEvent) {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  const [x, y] = tafelPunkt(e)
  if (werkzeug.value === 'text') {
    e.preventDefault()
    textBeginnen(x, y)
    return
  }
  textFertig()
  ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  if (werkzeug.value === 'stift') {
    if (teile.value.length >= TEILE_MAX) return
    laufend.value = { art: 'strich', id: neueId(), farbe: farbe.value, dicke: dicke.value, punkte: [x, y] }
  } else {
    radiertVorher = teile.value
    radieren(x, y)
  }
}

function bewegt(e: PointerEvent) {
  const [x, y] = tafelPunkt(e)
  if (werkzeug.value === 'radierer') radiererPos.value = [x, y]
  if (laufend.value) {
    /* Gesammelte Zwischenpunkte (schnelle Bewegungen) mitnehmen */
    const alle = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : []
    for (const c of alle.length ? alle : [e]) {
      const [cx, cy] = tafelPunkt(c)
      punktDazu(laufend.value.punkte, cx, cy)
    }
    laufend.value = { ...laufend.value }
  } else if (radiertVorher) {
    radieren(x, y)
  }
}

function radieren(x: number, y: number) {
  const r = RADIERER_RADIUS + (dicke.value - 1) * 10
  const rest = teile.value.filter((t) => !trifft(t, x, y, r))
  if (rest.length !== teile.value.length) teile.value = rest
}

function oben() {
  if (laufend.value) {
    const s = laufend.value
    laufend.value = null
    aendern([...teile.value, s])
  } else if (radiertVorher) {
    /* Ein ganzer Radier-Zug ist ein Schritt beim Rückgängig */
    if (radiertVorher.length !== teile.value.length) verlauf.value = merken(verlauf.value, radiertVorher)
    radiertVorher = null
  }
}

const radiererRadius = computed(() => RADIERER_RADIUS + (dicke.value - 1) * 10)

/* ---------- Text ---------- */
const textEingabe = ref<{ x: number; y: number; text: string } | null>(null)
const textFeld = ref<HTMLInputElement | null>(null)
function textBeginnen(x: number, y: number) {
  textFertig()
  const h = TEXT_GROESSE[dicke.value]
  textEingabe.value = { x, y: Math.max(h, y + h * 0.35), text: '' }
  void nextTick(() => textFeld.value?.focus())
}
function textFertig() {
  const t = textEingabe.value
  if (!t) return
  textEingabe.value = null
  const text = t.text.trim().slice(0, TEXT_MAX)
  if (text && teile.value.length < TEILE_MAX) aendern([...teile.value, { art: 'text', id: neueId(), farbe: farbe.value, dicke: dicke.value, x: t.x, y: t.y, text }])
}
const textFeldStil = computed(() => {
  const t = textEingabe.value
  if (!t) return {}
  const h = TEXT_GROESSE[dicke.value]
  return {
    left: `${(t.x / TAFEL_BREITE) * 100}%`,
    top: `${((t.y - h) / TAFEL_HOEHE) * 100}%`,
    fontSize: `${h * massstab.value}px`,
    color: `var(--tafel-${farbe.value})`,
  }
})

/* ---------- Tastatur ---------- */
function taste(e: KeyboardEvent) {
  if (textEingabe.value) return
  const mod = e.ctrlKey || e.metaKey
  if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault()
    zurueck()
  } else if (mod && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
    e.preventDefault()
    vor()
  }
}
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))

/* ---------- Vollbild (Beamer) ---------- */
const wurzel = ref<HTMLElement | null>(null)
const vollbild = ref(false)
function vollbildWechsel() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void wurzel.value?.requestFullscreen?.()
}
const vollbildGeaendert = () => (vollbild.value = document.fullscreenElement === wurzel.value)
onMounted(() => document.addEventListener('fullscreenchange', vollbildGeaendert))
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', vollbildGeaendert))

/* ---------- Hintergründe ---------- */
const KARO = 40
const KOORD = 50
const MITTE_X = TAFEL_BREITE / 2
const MITTE_Y = TAFEL_HOEHE / 2
const xWerte = Array.from({ length: 31 }, (_, i) => i - 15)
const yWerte = Array.from({ length: 17 }, (_, i) => i - 8)
const STRAHL_START = 100
const STRAHL_SCHRITT = 70
const strahlWerte = Array.from({ length: 21 }, (_, i) => i)

</script>

<template>
  <div ref="wurzel" class="whiteboard" :class="{ 'whiteboard--vollbild': vollbild }">
    <div class="leiste" role="toolbar" aria-label="Werkzeuge">
      <div class="gruppe">
        <button
          v-for="w in WERKZEUGE"
          :key="w.id"
          type="button"
          class="knopf"
          :class="{ 'knopf--an': werkzeug === w.id }"
          :aria-pressed="werkzeug === w.id"
          :title="w.text"
          @click="werkzeug = w.id; textFertig()"
        >
          <AppIcon :name="w.icon" :size="20" />
        </button>
      </div>

      <div class="gruppe">
        <button
          v-for="f in TAFEL_FARBEN"
          :key="f"
          type="button"
          class="knopf knopf--farbe"
          :class="{ 'knopf--an': farbe === f }"
          :aria-pressed="farbe === f"
          :title="TAFEL_FARB_NAME[f]"
          @click="farbe = f"
        >
          <span class="farbpunkt" :style="{ background: `var(--tafel-${f})` }" />
        </button>
      </div>

      <div class="gruppe">
        <button
          v-for="d in TAFEL_DICKEN"
          :key="d"
          type="button"
          class="knopf"
          :class="{ 'knopf--an': dicke === d }"
          :aria-pressed="dicke === d"
          :title="['Dünn', 'Mittel', 'Dick'][d - 1]"
          @click="dicke = d"
        >
          <span class="dickepunkt" :class="`dickepunkt--${d}`" />
        </button>
      </div>

      <div class="gruppe">
        <button type="button" class="knopf" title="Rückgängig (Ctrl+Z)" :disabled="!verlauf.zurueck.length" @click="zurueck">
          <AppIcon name="rueckgaengig" :size="20" />
        </button>
        <button type="button" class="knopf" title="Wiederholen (Ctrl+Y)" :disabled="!verlauf.vor.length" @click="vor">
          <AppIcon name="wiederholen" :size="20" />
        </button>
        <button type="button" class="knopf" title="Alles löschen" :disabled="!teile.length" @click="loeschenFragen = true">
          <AppIcon name="papierkorb" :size="20" />
        </button>
      </div>

      <label class="hintergrund">
        <span class="unsichtbar">Hintergrund</span>
        <select v-model="hintergrund" class="hintergrund__wahl" title="Hintergrund">
          <option v-for="h in TAFEL_HINTERGRUENDE" :key="h" :value="h">{{ HINTERGRUND_NAME[h] }}</option>
        </select>
        <AppIcon name="pfeil-unten" :size="16" class="hintergrund__pfeil" />
      </label>

      <slot name="leiste" />

      <button type="button" class="knopf knopf--rechts" :title="vollbild ? 'Vollbild beenden' : 'Vollbild für den Beamer'" @click="vollbildWechsel">
        <AppIcon :name="vollbild ? 'vollbild-aus' : 'vollbild'" :size="20" />
      </button>
    </div>

    <div v-if="loeschenFragen" class="frage" role="alertdialog" aria-label="Alles löschen?">
      <span>Alles auf diesem Blatt löschen?</span>
      <button type="button" class="frage__ja" @click="allesLoeschen">Löschen</button>
      <button type="button" class="frage__nein" @click="loeschenFragen = false">Abbrechen</button>
      <span class="leise">(Rückgängig bleibt möglich.)</span>
    </div>

    <div class="buehne">
      <div class="blatt">
        <svg
          ref="svg"
          class="flaeche"
          :class="`flaeche--${werkzeug}`"
          :viewBox="`0 0 ${TAFEL_BREITE} ${TAFEL_HOEHE}`"
          role="img"
          aria-label="Whiteboard"
          @pointerdown="unten"
          @pointermove="bewegt"
          @pointerup="oben"
          @pointercancel="oben"
          @pointerleave="radiererPos = null"
        >
          <rect :width="TAFEL_BREITE" :height="TAFEL_HOEHE" class="grund" />

          <!-- Karopapier -->
          <g v-if="hintergrund === 'karo'" class="netz">
            <line v-for="i in Math.floor(TAFEL_BREITE / KARO)" :key="`x${i}`" :x1="i * KARO" :x2="i * KARO" y1="0" :y2="TAFEL_HOEHE" />
            <line v-for="i in Math.floor(TAFEL_HOEHE / KARO)" :key="`y${i}`" x1="0" :x2="TAFEL_BREITE" :y1="i * KARO" :y2="i * KARO" />
          </g>

          <!-- Koordinatensystem -->
          <g v-else-if="hintergrund === 'koordinaten'">
            <g class="netz">
              <line v-for="v in xWerte" :key="`x${v}`" :x1="MITTE_X + v * KOORD" :x2="MITTE_X + v * KOORD" y1="0" :y2="TAFEL_HOEHE" />
              <line v-for="v in yWerte" :key="`y${v}`" x1="0" :x2="TAFEL_BREITE" :y1="MITTE_Y - v * KOORD" :y2="MITTE_Y - v * KOORD" />
            </g>
            <g class="achse">
              <line x1="10" :x2="TAFEL_BREITE - 12" :y1="MITTE_Y" :y2="MITTE_Y" />
              <line :x1="MITTE_X" :x2="MITTE_X" :y1="TAFEL_HOEHE - 10" y2="12" />
              <path :d="`M${TAFEL_BREITE - 26} ${MITTE_Y - 9}L${TAFEL_BREITE - 8} ${MITTE_Y}L${TAFEL_BREITE - 26} ${MITTE_Y + 9}`" />
              <path :d="`M${MITTE_X - 9} 26L${MITTE_X} 8L${MITTE_X + 9} 26`" />
            </g>
            <g class="beschriftung" font-size="18">
              <template v-for="v in xWerte" :key="`lx${v}`">
                <text v-if="v !== 0" :x="MITTE_X + v * KOORD" :y="MITTE_Y + 24" text-anchor="middle">{{ v }}</text>
              </template>
              <template v-for="v in yWerte" :key="`ly${v}`">
                <text v-if="v !== 0" :x="MITTE_X - 10" :y="MITTE_Y - v * KOORD + 6" text-anchor="end">{{ v }}</text>
              </template>
              <text :x="MITTE_X - 10" :y="MITTE_Y + 24" text-anchor="end">0</text>
              <text :x="TAFEL_BREITE - 20" :y="MITTE_Y - 16" class="beschriftung__achse" font-size="26">x</text>
              <text :x="MITTE_X + 16" y="30" class="beschriftung__achse" font-size="26">y</text>
            </g>
          </g>

          <!-- Zahlenstrahl -->
          <g v-else-if="hintergrund === 'zahlenstrahl'">
            <g class="achse">
              <line :x1="STRAHL_START - 40" :x2="STRAHL_START + 20 * STRAHL_SCHRITT + 50" :y1="MITTE_Y" :y2="MITTE_Y" />
              <path :d="`M${STRAHL_START + 20 * STRAHL_SCHRITT + 38} ${MITTE_Y - 10}L${STRAHL_START + 20 * STRAHL_SCHRITT + 56} ${MITTE_Y}L${STRAHL_START + 20 * STRAHL_SCHRITT + 38} ${MITTE_Y + 10}`" />
              <line v-for="v in strahlWerte" :key="`s${v}`" :x1="STRAHL_START + v * STRAHL_SCHRITT" :x2="STRAHL_START + v * STRAHL_SCHRITT" :y1="MITTE_Y - (v % 5 === 0 ? 18 : 11)" :y2="MITTE_Y + (v % 5 === 0 ? 18 : 11)" />
            </g>
            <g class="beschriftung beschriftung--gross" font-size="26">
              <text v-for="v in strahlWerte" :key="`t${v}`" :x="STRAHL_START + v * STRAHL_SCHRITT" :y="MITTE_Y + 52" text-anchor="middle">{{ v }}</text>
            </g>
          </g>

          <!-- Inhalt -->
          <g>
            <template v-for="t in teile" :key="t.id">
              <path v-if="t.art === 'strich'" :d="pfadAus(t.punkte)" class="strich" :style="{ stroke: `var(--tafel-${t.farbe})`, strokeWidth: STRICH_BREITE[t.dicke] }" />
              <text
                v-else
                :x="t.x"
                :y="t.y"
                class="text"
                :style="{ fill: `var(--tafel-${t.farbe})`, fontSize: `${TEXT_GROESSE[t.dicke]}px` }"
              >{{ t.text }}</text>
            </template>
            <path
              v-if="laufend"
              :d="pfadAus(laufend.punkte)"
              class="strich"
              :style="{ stroke: `var(--tafel-${laufend.farbe})`, strokeWidth: STRICH_BREITE[laufend.dicke] }"
            />
          </g>

          <circle v-if="werkzeug === 'radierer' && radiererPos" :cx="radiererPos[0]" :cy="radiererPos[1]" :r="radiererRadius" class="radierer" />
        </svg>

        <input
          v-if="textEingabe"
          ref="textFeld"
          v-model="textEingabe.text"
          class="textfeld"
          :style="textFeldStil"
          :maxlength="TEXT_MAX"
          aria-label="Text auf dem Whiteboard"
          @keydown.enter.prevent="textFertig"
          @keydown.esc.prevent="textEingabe = null"
          @blur="textFertig"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.whiteboard {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-height: 0;
}

.whiteboard--vollbild {
  height: 100vh;
  padding: var(--abstand-3);
  background: var(--hub-hintergrund);
}

.leiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2) var(--abstand-4);
  padding: var(--abstand-2) var(--abstand-3);
  border-radius: var(--radius-gross);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.gruppe {
  display: flex;
  gap: var(--abstand-1);
}

.knopf {
  display: inline-grid;
  place-items: center;
  width: var(--tafel-knopf);
  height: var(--tafel-knopf);
  padding: 0;
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--radius);
  background: transparent;
  color: var(--farbe-text);
  cursor: pointer;
  transition: background var(--dauer-kurz), border-color var(--dauer-kurz);
}

.knopf:hover:not(:disabled) {
  background: var(--farbe-zeile-hover);
}

.knopf:disabled {
  opacity: 0.35;
  cursor: default;
}

.knopf--an {
  border-color: var(--farbe-akzent);
  background: var(--farbe-akzent-sanft);
  color: var(--farbe-akzent);
}

.knopf--rechts {
  margin-left: auto;
}

.farbpunkt {
  width: var(--tafel-farbpunkt);
  height: var(--tafel-farbpunkt);
  border-radius: var(--radius-rund);
  box-shadow: 0 0 0 var(--linie-mittel) var(--tafel-flaeche);
}

.dickepunkt {
  border-radius: var(--radius-rund);
  background: var(--farbe-text);
}

.dickepunkt--1 {
  width: var(--tafel-dicke-1);
  height: var(--tafel-dicke-1);
}

.dickepunkt--2 {
  width: var(--tafel-dicke-2);
  height: var(--tafel-dicke-2);
}

.dickepunkt--3 {
  width: var(--tafel-dicke-3);
  height: var(--tafel-dicke-3);
}

.hintergrund {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.hintergrund__wahl {
  height: var(--tafel-knopf);
  padding: 0 var(--abstand-6) 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius);
  background: var(--farbe-feld);
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
  appearance: none;
  cursor: pointer;
}

.hintergrund__pfeil {
  position: absolute;
  right: var(--abstand-2);
  pointer-events: none;
  color: var(--farbe-text-leise);
}

.frage {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-2) var(--abstand-4);
  border-radius: var(--radius);
  background: var(--farbe-fehler-sanft);
  font-size: var(--text-klein);
}

.frage__ja,
.frage__nein {
  padding: var(--abstand-1) var(--abstand-3);
  border-radius: var(--radius);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.frage__ja {
  border: 0;
  background: var(--farbe-fehler);
  color: var(--farbe-auf-signal);
}

.frage__nein {
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: transparent;
  color: var(--farbe-text);
}

.leise {
  color: var(--farbe-text-leise);
}

/* Das Blatt behält immer 16:9 und füllt den Platz so gut wie möglich */
.buehne {
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
  container-type: size;
}

.whiteboard:not(.whiteboard--vollbild) .buehne {
  container-type: normal;
}

.blatt {
  position: relative;
  /* Ohne Vollbild: ganz sichtbar unter der Werkzeugleiste (Höhe des Fensters minus Kopf und Leiste) */
  width: min(100%, calc((100dvh - var(--tafel-platz-oben)) * 16 / 9));
  aspect-ratio: 16 / 9;
  border-radius: var(--radius-gross);
  border: var(--linie-duenn) solid var(--tafel-rand);
  overflow: hidden;
  box-shadow: var(--tafel-schatten);
}

.whiteboard--vollbild .blatt {
  width: min(100cqw, calc(100cqh * 16 / 9));
}

.flaeche {
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
  user-select: none;
}

.flaeche--stift {
  cursor: crosshair;
}

.flaeche--text {
  cursor: text;
}

.flaeche--radierer {
  cursor: none;
}

.grund {
  fill: var(--tafel-flaeche);
}

.netz line {
  stroke: var(--tafel-linie);
  stroke-width: 1.5;
}

.achse line,
.achse path {
  fill: none;
  stroke: var(--tafel-achse);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.beschriftung text {
  fill: var(--tafel-beschriftung);
  font-family: var(--schrift);
}

.beschriftung--gross text {
  font-weight: var(--gewicht-halbfett);
}

.beschriftung .beschriftung__achse {
  font-style: italic;
  font-weight: var(--gewicht-halbfett);
}

.strich {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.text {
  font-family: var(--schrift);
  font-weight: var(--gewicht-halbfett);
  white-space: pre;
}

.radierer {
  fill: var(--tafel-radierer);
  stroke: var(--tafel-achse);
  stroke-width: 1.5;
  pointer-events: none;
}

.textfeld {
  position: absolute;
  min-width: 8ch;
  padding: 0;
  border: 0;
  border-bottom: var(--linie-mittel) dashed var(--tafel-linie-stark);
  background: transparent;
  font-family: var(--schrift);
  font-weight: var(--gewicht-halbfett);
  line-height: var(--zeilenhoehe-eng);
  outline: none;
}

.unsichtbar {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
