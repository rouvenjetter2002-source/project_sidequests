<script setup lang="ts">
/*
  Whiteboard: unendliche Zeichenfläche mit Werkzeugleiste.
  Finger verschieben und setzen Figuren. Zwei Finger zoomen. Eingabestift und Maus zeichnen.
  Werkzeuge: Auswahl, Hand, Stift, Textmarker, Text, Radierer, Geometrie, Lineal. Die Werkzeugleiste schwebt unten über dem Blatt.
*/
import AppAuswahl from '../ui/AppAuswahl.vue'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import HubTafelAuswahl from './HubTafelAuswahl.vue'
import TafelKarte from './TafelKarte.vue'
import ChatAufgabe from '../ChatAufgabe.vue'
import ChatBild from '../ChatBild.vue'
import HubEchteAufgabe from './HubEchteAufgabe.vue'
import HubTafelFiguren from './HubTafelFiguren.vue'
import HubTafelTinte from './HubTafelTinte.vue'
import { useTafelFiguren, type TafelWerkzeug } from './useTafelFiguren'
import AppButton from '../ui/AppButton.vue'
import AppIcon from '../../icons/AppIcon.vue'
import type { IconName } from '../../icons/icons'
import {
  HINTERGRUND_NAME,
  LINEAL_CM,
  TAFEL_BREITE,
  TAFEL_DICKEN,
  TAFEL_FARB_NAME,
  TAFEL_FARBEN,
  TAFEL_HINTERGRUENDE,
  TAFEL_HOEHE,
  TAFEL_FORMEN,
  TAFEL_KARO,
  TAFEL_KOORD,
  TEILE_MAX,
  TEXT_GROESSE,
  TEXT_MAX,
  ZOOM_MAX,
  ZOOM_MIN,
  zoomKlemmen,
  ausschnitt,
  kameraFuerAlles,
  aufLinealFlaeche,
  aufLinealKante,
  kameraMitAnker,
  klemmen,
  leererVerlauf,
  linealKante,
  merken,
  neueId,
  pfadAus,
  punktDazu,
  rueckgaengig,
  startKamera,
  strichBreite,
  teilung,
  trifft,
  wiederholen,
  winkelEinrasten,
  winkelText,
  glaettung,
  type Glaettung,
  type Kamera,
  type Lineal,
  type TafelAufgabe,
  type TafelFrage,
  type TafelDicke,
  type TafelFarbe,
  type TafelHintergrund,
  type TafelStrich,
  type TafelText,
  type TafelTeil,
  type Verlauf,
} from '../../api'

import HubLiveTeilen from './HubLiveTeilen.vue'
import type { TafelBild } from '../../api'
const props = defineProps<{ klassenname: string; klasseId?: string; folgen?: TafelBild['sicht']; stift?: boolean; lesemodus?: Kamera; ohneBeamer?: boolean; naeher?: boolean }>()
const emit = defineEmits<{ zeichnen: [strich: TafelStrich] }>()
const teile = defineModel<TafelTeil[]>('teile', { required: true })
const hintergrund = defineModel<TafelHintergrund>('hintergrund', {
  required: true,
})

const werkzeug = ref<TafelWerkzeug>(props.lesemodus ? 'hand' : 'stift')
const dicke = ref<TafelDicke>(2)
const verlauf = ref<Verlauf>(leererVerlauf())

const WERKZEUGE: { id: TafelWerkzeug; text: string; icon: IconName }[] = [
  { id: 'auswahl', text: 'Figur auswählen und verschieben', icon: 'auswahl' },
  { id: 'hand', text: 'Verschieben (oder mit Rechtsklick ziehen)', icon: 'hand' },
  { id: 'stift', text: 'Stift', icon: 'stift' },
  { id: 'marker', text: 'Textmarker', icon: 'textmarker' },
  { id: 'text', text: 'Text', icon: 'art-wort' },
  { id: 'radierer', text: 'Radierer', icon: 'radierer' },
]

/* Stift und Text teilen eine Farbe, der Textmarker hat seine eigene */
const stiftFarbe = ref<TafelFarbe>('schwarz')
const markerFarbe = ref<TafelFarbe>('gelb')
const farbe = computed<TafelFarbe>({
  get: () => (werkzeug.value === 'marker' ? markerFarbe.value : stiftFarbe.value),
  set: (f) => {
    if (werkzeug.value === 'marker') markerFarbe.value = f
    else stiftFarbe.value = f
  },
})
const farbenOffen = ref(false)
function menuesSchliessen(e: Event) {
  const ziel = e.target
  if (!(ziel instanceof Element)) return
  if (!ziel.closest('.geowahl')) geo.offen = false
  if (!ziel.closest('.farbwahl')) farbenOffen.value = false
  if (!ziel.closest('.frage')) loeschenFragen.value = false
}
function farbeWaehlen(f: TafelFarbe) {
  farbe.value = f
  farbenOffen.value = false
  if (werkzeug.value === 'hand' || werkzeug.value === 'radierer') werkzeug.value = 'stift'
}
function werkzeugWaehlen(w: TafelWerkzeug) {
  geo.zuruecksetzen()
  werkzeug.value = w
  farbenOffen.value = false
  textFertig()
}

/* ---------- Grösse der Fläche und Ausschnitt ---------- */
const blatt = ref<HTMLElement | null>(null)
const groesse = ref({ w: TAFEL_BREITE, h: TAFEL_HOEHE })
/** Auf der Schülerseite ist das ganze Fenster verkleinert: so viele Seiten-Pixel hat ein Bildschirm-Pixel */
const seitenMass = ref(1)
const kamera = ref<Kamera>({ ...(props.lesemodus ?? startKamera()) })
let zuletztGestellt = { ...kamera.value }
const sicht = computed(() => {
  const { w, h } = groesse.value
  const a = props.folgen
  if (!a || !w || !h) return ausschnitt(kamera.value, w, h)
  const s = Math.min(w / a.w, h / a.h)
  return { x: a.x + (a.w - w/s)/2, y: a.y + (a.h - h/s)/2, w: w/s, h: h/s, s }
})
const aufgabe = computed(() => teile.value.find((t): t is TafelAufgabe => t.art === 'aufgabe'))
const platzierung = ref<TafelAufgabe>()
const karte = computed(() => platzierung.value ?? aufgabe.value)
/** Ganze Aufgaben werden in fester Breite gezeichnet und dann auf die Karte verkleinert */
const ECHT_BREITE = 1040
const kartenBreite = computed(() => (karte.value?.echt || (karte.value?.chat && 'datei' in karte.value.chat) ? ECHT_BREITE : (karte.value?.breite ?? 1)))
const kartenStil = computed(() => {
  const k = karte.value, a = sicht.value
  if (!k) return undefined
  const s = a.s * seitenMass.value
  return {
    width: `${kartenBreite.value}px`,
    transform: `translate(${(k.x - a.x) * s}px, ${(k.y - a.y) * s}px) scale(${(k.breite * s) / kartenBreite.value})`,
    pointerEvents: werkzeug.value === 'auswahl' ? 'auto' as const : 'none' as const,
  }
})
/** Die Tinte liegt über der Aufgabe: getroffen ist sie, wenn an dieser Stelle keine Figur darüber liegt */
function trifftKarte(e: PointerEvent) {
  const [oben, ...rest] = document.elementsFromPoint(e.clientX, e.clientY)
  return !!oben && (oben.classList.contains('flaeche') || !!oben.closest('.tafelkarte')) && rest.concat(oben).some(x => x.closest('.tafelkarte'))
}
function einsetzen(frage: TafelFrage | null) {
  werkzeugWaehlen('stift')
  const rest: TafelTeil[] = teile.value.filter(t => t.art !== 'aufgabe')
  if (frage) {
    const a = sicht.value
    const breite = a.w <= a.h ? a.w * .9 : frage.echt ? Math.min(a.w * .62, a.h * 1.1) : Math.min(a.w * .54, a.h * .72)
    rest.push({ ...frage, art: 'aufgabe', id: neueId(), breite,
      x: a.x + a.w * .05, y: a.y + Math.min(a.h * .2, 84 / a.s) })
  }
  aendern(rest)
}

const viewBox = computed(() => `${sicht.value.x} ${sicht.value.y} ${sicht.value.w} ${sicht.value.h}`)
const zoomProzent = computed(() => `${Math.round(kamera.value.zoom * 100)} %`)

const geo = reactive(useTafelFiguren(teile, werkzeug, hintergrund, farbe, dicke, sicht, aendern))
watch(hintergrund, () => geo.zuruecksetzen())

let beobachter: ResizeObserver | null = null
onMounted(() => {
  beobachter = new ResizeObserver(() => {
    const b = blatt.value?.getBoundingClientRect()
    if (!b || b.width <= 0) return
    /* Beim Nachlesen alles ins Bild holen, solange das Kind die Ansicht nicht selbst verschoben hat */
    const k = kamera.value
    const unberuehrt = props.lesemodus && k.x === zuletztGestellt.x && k.y === zuletztGestellt.y && k.zoom === zuletztGestellt.zoom
    groesse.value = { w: b.width, h: b.height }
    seitenMass.value = (blatt.value?.clientWidth ?? b.width) / b.width
    if (unberuehrt) zurMitte()
    if (lineal.value) linealInSicht()
  })
  if (blatt.value) beobachter.observe(blatt.value)
})
onBeforeUnmount(() => beobachter?.disconnect())
/* Die Aufgabe lädt nach dem Blatt und wird dann höher: Beim Nachlesen nochmals alles ins Bild holen */
const kartenFeld = ref<HTMLElement | null>(null)
watch(kartenFeld, (neu, alt) => {
  if (alt) beobachter?.unobserve(alt)
  if (neu) beobachter?.observe(neu)
}, { flush: 'post' })

/* Während einer Geste bewegt sich das Blatt nicht: Seine Lage wird nur einmal gemessen */
let lage: DOMRect | null = null
/** Bildschirm-Punkt (Pixel in der Fläche) eines Ereignisses */
function bildPunkt(e: { clientX: number; clientY: number }): [number, number] {
  const b = lage ?? blatt.value?.getBoundingClientRect()
  return b ? [e.clientX - b.left, e.clientY - b.top] : [0, 0]
}
/** Bildschirm-Punkt → Tafel-Punkt */
function welt(px: number, py: number, k: Kamera = kamera.value): [number, number] {
  const a = props.folgen ? sicht.value : ausschnitt(k, groesse.value.w, groesse.value.h)
  return [a.x + px / a.s, a.y + py / a.s]
}
function weltGerundet(px: number, py: number): [number, number] {
  const [x, y] = welt(px, py)
  return klemmen(x, y)
}

function zoomen(schritt: number) {
  kamera.value.zoom = zoomKlemmen(kamera.value.zoom + schritt)
}

function zurMitte() {
  kamera.value = startAnsicht()
  zuletztGestellt = { ...kamera.value }
}
/** Womit das Whiteboard aufgeht: Beim Nachlesen sieht das Kind alles, was die Lehrperson gezeigt hat */
function startAnsicht(): Kamera {
  if (!props.lesemodus) return startKamera()
  const hoehe = blatt.value?.querySelector<HTMLElement>('.tafelkarte')?.offsetHeight
  return kameraFuerAlles(props.lesemodus, teile.value, groesse.value.w, groesse.value.h, hoehe && karte.value && (hoehe * karte.value.breite) / kartenBreite.value, props.naeher)
}

/* ---------- Ändern mit Rückgängig ---------- */
function aendern(neu: TafelTeil[]) {
  verlauf.value = merken(verlauf.value, teile.value)
  teile.value = neu
}
function zurueck() {
  if (geste) return
  if (geo.gesetzt.length) {
    geo.punktZurueck()
    return
  }
  geo.zuruecksetzen()
  textFertig()
  const r = rueckgaengig(verlauf.value, teile.value)
  if (!r) return
  verlauf.value = r.v
  teile.value = r.teile
}
function vor() {
  if (geste || geo.gesetzt.length) return
  geo.zuruecksetzen()
  textFertig()
  const r = wiederholen(verlauf.value, teile.value)
  if (!r) return
  verlauf.value = r.v
  teile.value = r.teile
}
const loeschenFragen = ref(false)
function allesLoeschen() {
  geo.zuruecksetzen()
  loeschenFragen.value = false
  if (teile.value.length) aendern([])
}

/* ---------- Lineal ---------- */
const lineal = ref<Lineal | null>(null)
function linealMasse() {
  const { w, h } = groesse.value
  return {
    laenge: Math.min(w * 0.72, 900),
    hoehe: Math.min(96, Math.max(64, h * 0.11)),
  }
}
function linealWechsel() {
  farbenOffen.value = false
  if (lineal.value) {
    lineal.value = null
    return
  }
  const { w, h } = groesse.value
  lineal.value = { x: w / 2, y: h / 2, winkel: 0, ...linealMasse() }
}
/* Nach einer Grössenänderung (zum Beispiel Vollbild) bleibt das Lineal sichtbar */
function linealInSicht() {
  const l = lineal.value
  if (!l) return
  const { w, h } = groesse.value
  Object.assign(l, linealMasse(), {
    x: Math.min(Math.max(l.x, 0), w),
    y: Math.min(Math.max(l.y, 0), h),
  })
}

/** Striche der Skala: alle Millimeter (wenn Platz), lange Striche bei jedem Zentimeter, Zahlen mit genug Abstand */
const linealSkala = computed(() => {
  const l = lineal.value
  if (!l) return { striche: [], zahlen: [] }
  const cmPx = LINEAL_CM * sicht.value.s
  const mitMm = cmPx / 10 >= 5
  const halbCm = cmPx / 2 >= 6
  const schritt = teilung(cmPx, 34)
  const rand = 16
  const start = -l.laenge / 2 + rand
  const ende = l.laenge / 2 - rand
  const striche: { u: number; lang: number }[] = []
  const zahlen: { u: number; text: string }[] = []
  const unterteilung = mitMm ? 10 : halbCm ? 2 : 1
  for (let i = 0; start + (i * cmPx) / unterteilung <= ende && i < 4000; i++) {
    const u = start + (i * cmPx) / unterteilung
    const cm = i / unterteilung
    const ganz = i % unterteilung === 0
    const halb = !ganz && unterteilung === 10 && i % 5 === 0
    striche.push({ u, lang: ganz ? 0.3 : halb ? 0.2 : 0.12 })
    if (ganz && cm % schritt === 0) zahlen.push({ u, text: String(cm) })
  }
  return { striche, zahlen }
})

/* ---------- Zeiger: Zeichnen, Radieren, Verschieben, Lineal ---------- */
type Geste =
  | { art: 'karte'; id: number; x: number; y: number }
  | { art: 'figur'; id: number; x: number; y: number; ziehen: ((x: number, y: number) => void) | null; radius: number }
  | { art: 'zeichnen' }
  | { art: 'gerade'; kante: 'oben' | 'unten'; start: [number, number] }
  | { art: 'radieren' }
  | { art: 'schieben' }
  | { art: 'lineal' }
  | { art: 'tippen'; x: number; y: number }

/* Der laufende Strich wird direkt gezeichnet, höchstens einmal pro Bild. So bleibt der Stift auch auf einem vollen Blatt flüssig. */
const laufend = shallowRef<TafelStrich | null>(null)
const laufendPfad = ref<SVGPathElement | null>(null)
let glatt: Glaettung | null = null
let bild = 0
function strichMalen() {
  bild ||= requestAnimationFrame(() => {
    bild = 0
    const s = laufend.value
    if (s) laufendPfad.value?.setAttribute('d', pfadAus(glatt ? [...s.punkte, ...glatt.spitze] : s.punkte))
  })
}
onBeforeUnmount(() => cancelAnimationFrame(bild))
/** Punkt eines Strichs. Herangezoomt zählt auch eine Zehntel-Einheit, sonst wird die Linie treppig. Striche der Kinder sind immer ganzzahlig. */
function strichPunkt(px: number, py: number): [number, number] {
  const [x, y] = welt(px, py)
  return props.folgen || sicht.value.s <= 1 ? klemmen(x, y) : klemmen(x, y, 10)
}
let geste: Geste | null = null
let radiertVorher: TafelTeil[] | null = null
const radiererPos = ref<[number, number] | null>(null)
const RADIERER_RADIUS = 18
const radiererRadius = computed(() => RADIERER_RADIUS + (dicke.value - 1) * 10)

/* Finger (oder Hand) auf der Fläche bzw. auf dem Lineal: Startlage für die Geste */
const finger = new Map<number, [number, number]>()
let fingerStart: {
  punkte: [number, number][]
  kamera: Kamera
  lineal: Lineal | null
} | null = null

/* Zeiger festhalten, damit die Bewegung auch ausserhalb der Fläche ankommt */
function fangen(e: PointerEvent) {
  try {
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  } catch {
    /* Zeiger schon weg: nichts zu tun */
  }
}

function fingerStartMerken() {
  fingerStart = {
    punkte: [...finger.values()].slice(0, 2).map((p) => [p[0], p[1]] as [number, number]),
    kamera: { ...kamera.value },
    lineal: lineal.value ? { ...lineal.value } : null,
  }
}

const mitte = (p: [number, number][]): [number, number] =>
  p.length > 1 ? [((p[0]?.[0] ?? 0) + (p[1]?.[0] ?? 0)) / 2, ((p[0]?.[1] ?? 0) + (p[1]?.[1] ?? 0)) / 2] : [p[0]?.[0] ?? 0, p[0]?.[1] ?? 0]
const abstand = (p: [number, number][]) => Math.hypot((p[1]?.[0] ?? 0) - (p[0]?.[0] ?? 0), (p[1]?.[1] ?? 0) - (p[0]?.[1] ?? 0))
const richtung = (p: [number, number][]) => (Math.atan2((p[1]?.[1] ?? 0) - (p[0]?.[1] ?? 0), (p[1]?.[0] ?? 0) - (p[0]?.[0] ?? 0)) * 180) / Math.PI

function fingerBewegen() {
  const start = fingerStart
  if (!start) return
  const jetzt = [...finger.values()].slice(0, 2)
  if (jetzt.length !== start.punkte.length) return
  const m0 = mitte(start.punkte)
  const m1 = mitte(jetzt)
  if (geste?.art === 'lineal' && start.lineal && lineal.value) {
    const neu = {
      ...lineal.value,
      x: start.lineal.x + m1[0] - m0[0],
      y: start.lineal.y + m1[1] - m0[1],
    }
    if (jetzt.length === 2) neu.winkel = winkelEinrasten(start.lineal.winkel + richtung(jetzt) - richtung(start.punkte))
    lineal.value = neu
    return
  }
  const zoom = jetzt.length === 2 && abstand(start.punkte) > 0 ? start.kamera.zoom * (abstand(jetzt) / abstand(start.punkte)) : start.kamera.zoom
  const anker = welt(m0[0], m0[1], start.kamera)
  kamera.value = kameraMitAnker(anker, m1[0], m1[1], zoom, groesse.value.w, groesse.value.h)
}

function unten(e: PointerEvent) {
  lage = blatt.value?.getBoundingClientRect() ?? null
  if (props.folgen && (!props.stift || !e.isPrimary || e.button !== 0)) return
  if (geo.offen || loeschenFragen.value || (e.target as HTMLElement).closest('.textfeld')) return
  farbenOffen.value = false
  const [px, py] = bildPunkt(e)
  const aufLineal = !!lineal.value && aufLinealFlaeche(lineal.value, px, py)
  const istFinger = !props.folgen && e.pointerType === 'touch'
  /* Rechte oder mittlere Maustaste: verschieben wie mit der Hand */
  const schiebeTaste = e.pointerType === 'mouse' && (e.button === 1 || e.button === 2)
  if (e.pointerType === 'mouse' && e.button !== 0 && !schiebeTaste) return

  if (!geste && !schiebeTaste && werkzeug.value === 'auswahl' && aufgabe.value && trifftKarte(e)) {
    e.preventDefault()
    fangen(e)
    geo.zuruecksetzen()
    geste = { art: 'karte', id: e.pointerId, x: px, y: py }
    return
  }
  // Ein Finger setzt oder bewegt Punkte. Zwei Finger bleiben für den Zoom frei.
  if (istFinger && geste?.art === 'figur' && finger.has(geste.id)) {
    geo.verschoben = null
    geste = { art: 'schieben' }
  }
  if (geo.aktiv && !geste && !schiebeTaste && !aufLineal) {
    const [x, y] = weltGerundet(px, py)
    const radius = (istFinger ? 18 : 10) / sicht.value.s
    const ziehen = werkzeug.value === 'auswahl' ? geo.waehlen(x, y, radius) : null
    e.preventDefault()
    fangen(e)
    if (ziehen || werkzeug.value === 'figur') {
      geste = { art: 'figur', id: e.pointerId, x: px, y: py, ziehen, radius }
      if (istFinger) finger.set(e.pointerId, [px, py])
      return
    }
    geste = { art: 'schieben' }
    finger.set(e.pointerId, [px, py])
    fingerStartMerken()
    return
  }

  /* Finger, Hand-Werkzeug, mittlere Maustaste oder Lineal: verschieben (bzw. Lineal bewegen) */
  if (istFinger || schiebeTaste || werkzeug.value === 'hand' || aufLineal) {
    if (geste && geste.art !== 'schieben' && geste.art !== 'lineal' && geste.art !== 'tippen') return
    e.preventDefault()
    if (finger.size === 0) {
      geste = aufLineal ? { art: 'lineal' } : istFinger && werkzeug.value === 'text' ? { art: 'tippen', x: px, y: py } : { art: 'schieben' }
      textFertig()
    } else if (geste?.art === 'tippen') {
      geste = { art: 'schieben' }
    }
    if (finger.size >= 2) return
    finger.set(e.pointerId, [px, py])
    fangen(e)
    fingerStartMerken()
    return
  }

  /* Eingabestift oder Maus: das gewählte Werkzeug */
  if (geste) return
  if (werkzeug.value === 'text') {
    e.preventDefault()
    const [x, y] = weltGerundet(px, py)
    textBeginnen(x, y)
    return
  }
  textFertig()
  fangen(e)
  if (werkzeug.value === 'stift' || werkzeug.value === 'marker') {
    if (teile.value.length >= TEILE_MAX) return
    glatt = null
    const marker = werkzeug.value === 'marker'
    const strich: TafelStrich = {
      art: 'strich',
      id: neueId(),
      farbe: props.folgen ? 'violett' : farbe.value,
      dicke: dicke.value,
      punkte: [],
    }
    if (marker) strich.marker = true
    const kante = lineal.value ? linealKante(lineal.value, px, py) : null
    if (lineal.value && kante) {
      const luft = (strichBreite(strich) / 2) * sicht.value.s
      const s = aufLinealKante(lineal.value, kante, px, py, luft)
      const [x, y] = weltGerundet(s[0], s[1])
      strich.punkte = [x, y]
      geste = { art: 'gerade', kante, start: [x, y] }
    } else {
      strich.punkte = strichPunkt(px, py)
      glatt = glaettung(px, py)
      geste = { art: 'zeichnen' }
    }
    laufend.value = strich
    strichMalen()
  } else if (werkzeug.value === 'radierer') {
    geste = { art: 'radieren' }
    radiertVorher = teile.value
    radiertBis = null
    radieren(...weltGerundet(px, py))
  }
}

function bewegt(e: PointerEvent) {
  if (!geste) lage = null
  const [px, py] = bildPunkt(e)
  if (geste?.art === 'karte') {
    const a = aufgabe.value
    if (a && geste.id === e.pointerId) {
      platzierung.value = { ...a, x: a.x + (px - geste.x) / sicht.value.s, y: a.y + (py - geste.y) / sicht.value.s }
    }
    return
  }
  if (geste?.art === 'figur') {
    if (geste.id !== e.pointerId) return
    if (finger.has(e.pointerId)) finger.set(e.pointerId, [px, py])
    const [x, y] = weltGerundet(px, py)
    if (geste.ziehen) {
      if (Math.hypot(px - geste.x, py - geste.y) > 3 || geo.verschoben) geste.ziehen(x, y)
    } else geo.vorschauBei(x, y)
    return
  }
  if (!geste && werkzeug.value === 'figur') geo.vorschauBei(...weltGerundet(px, py))
  if (finger.has(e.pointerId)) {
    finger.set(e.pointerId, [px, py])
    if (geste?.art === 'tippen' && Math.hypot(px - geste.x, py - geste.y) > 10) geste = { art: 'schieben' }
    if (geste?.art !== 'tippen') fingerBewegen()
    return
  }
  if (e.pointerType !== 'touch' && werkzeug.value === 'radierer') radiererPos.value = weltGerundet(px, py)
  if (!geste) return
  if (geste.art === 'zeichnen' && laufend.value) {
    /* Gesammelte Zwischenpunkte (schnelle Bewegungen) mitnehmen */
    const alle = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : []
    for (const c of alle.length ? alle : [e]) {
      if (!glatt) break
      const [gx, gy] = glatt.dazu(...bildPunkt(c), c.timeStamp)
      punktDazu(laufend.value.punkte, ...strichPunkt(gx, gy), Math.max(props.folgen ? 1 : 0.2, 1.5 / sicht.value.s))
    }
    if (glatt) glatt.spitze = strichPunkt(px, py)
    strichMalen()
  } else if (geste.art === 'gerade' && laufend.value && lineal.value) {
    /* Entlang der Lineal-Kante: immer eine gerade Linie vom Start bis hier */
    const luft = (strichBreite(laufend.value) / 2) * sicht.value.s
    const s = aufLinealKante(lineal.value, geste.kante, px, py, luft)
    laufend.value.punkte = [...geste.start, ...weltGerundet(s[0], s[1])]
    strichMalen()
  } else if (geste.art === 'radieren') {
    const alle = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : []
    for (const c of alle.length ? alle : [e]) radieren(...weltGerundet(...bildPunkt(c)))
  }
}

/* Bis hierhin ist schon radiert. Dazwischen wird alles mitgenommen, sonst bleiben bei schnellen Bewegungen Lücken stehen. */
let radiertBis: [number, number] | null = null
function radieren(x: number, y: number) {
  const r = radiererRadius.value
  const [vonX, vonY] = radiertBis ?? [x, y]
  const schritte = Math.max(1, Math.ceil(Math.hypot(x - vonX, y - vonY) / r))
  const weg = Array.from({ length: schritte }, (_, i) => [vonX + ((x - vonX) * (i + 1)) / schritte, vonY + ((y - vonY) * (i + 1)) / schritte] as const)
  radiertBis = [x, y]
  const rest = teile.value.filter((t) => !weg.some(([wx, wy]) => trifft(t, wx, wy, r)))
  if (rest.length !== teile.value.length) teile.value = rest
}

function oben(e: PointerEvent) {
  try {
    loslassen(e)
  } finally {
    if (!geste) lage = null
  }
}
function loslassen(e: PointerEvent) {
  if (geste?.art === 'karte') {
    if (geste.id !== e.pointerId) return
    const neu = platzierung.value
    if (neu && e.type === 'pointerup') aendern(teile.value.map(t => t.id === neu.id ? neu : t))
    platzierung.value = undefined
    geste = null
    return
  }
  if (geste?.art === 'figur') {
    if (geste.id !== e.pointerId) return
    const aktion = geste
    finger.delete(e.pointerId)
    geste = null
    if (e.type === 'pointerup') {
      const [px, py] = bildPunkt(e)
      const [x, y] = weltGerundet(px, py)
      if (aktion.ziehen) {
        if (Math.hypot(px - aktion.x, py - aktion.y) > 3) aktion.ziehen(x, y)
        geo.ablegen()
      } else geo.setzen(x, y, aktion.radius)
    } else geo.verschoben = null
    geo.maus = null
    return
  }
  if (finger.has(e.pointerId)) {
    finger.delete(e.pointerId)
    if (geste?.art === 'tippen' && e.type === 'pointerup') {
      const [x, y] = weltGerundet(geste.x, geste.y)
      geste = null
      textBeginnen(x, y)
      return
    }
    if (finger.size === 0) geste = null
    else fingerStartMerken()
    return
  }
  if (laufend.value) {
    const s = laufend.value
    /* Bis dorthin, wo der Stift abgehoben hat */
    if (glatt && e.type === 'pointerup') punktDazu(s.punkte, ...strichPunkt(...bildPunkt(e)), 0.2)
    glatt = null
    laufend.value = null
    if (!props.folgen) aendern([...teile.value, s])
    else if (props.stift) emit('zeichnen', s)
  } else if (radiertVorher) {
    /* Ein ganzer Radier-Zug ist ein Schritt beim Rückgängig */
    if (radiertVorher.length !== teile.value.length) verlauf.value = merken(verlauf.value, radiertVorher)
    radiertVorher = null
  }
  if (geste && geste.art !== 'schieben' && geste.art !== 'lineal') geste = null
}

/* Mausrad: verschieben; mit Ctrl (oder Zwei-Finger-Zoom am Touchpad) zoomen; über dem Lineal drehen */
function rad(e: WheelEvent) {
  if (props.folgen) return
  e.preventDefault()
  const [px, py] = bildPunkt(e)
  const l = lineal.value
  if (l && !e.ctrlKey && aufLinealFlaeche(l, px, py)) {
    const schritt = e.shiftKey ? 15 : 1
    lineal.value = {
      ...l,
      winkel: winkelEinrasten(Math.round(l.winkel) + (e.deltaY > 0 ? schritt : -schritt), 0),
    }
    return
  }
  textFertig()
  if (e.ctrlKey || e.metaKey) {
    const zoom = kamera.value.zoom * Math.exp(-e.deltaY * 0.01)
    kamera.value = kameraMitAnker(welt(px, py), px, py, zoom, groesse.value.w, groesse.value.h)
    return
  }
  const s = sicht.value.s
  const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
  const dy = e.shiftKey && !e.deltaX ? 0 : e.deltaY
  kamera.value = {
    ...kamera.value,
    x: kamera.value.x + dx / s,
    y: kamera.value.y + dy / s,
  }
}

/* ---------- Text ---------- */
const textEingabe = ref<{ x: number; y: number; text: string } | null>(null)
const textFeld = ref<HTMLInputElement | null>(null)
function textBeginnen(x: number, y: number) {
  textFertig()
  const h = TEXT_GROESSE[dicke.value]
  textEingabe.value = { x, y: y + h * 0.35, text: '' }
  void nextTick(() => textFeld.value?.focus())
}
function textFertig() {
  const t = textEingabe.value
  if (!t) return
  textEingabe.value = null
  const text = t.text.trim().slice(0, TEXT_MAX)
  if (text && teile.value.length < TEILE_MAX)
    aendern([
      ...teile.value,
      {
        art: 'text',
        id: neueId(),
        farbe: stiftFarbe.value,
        dicke: dicke.value,
        x: t.x,
        y: t.y,
        text,
      },
    ])
}
const textFeldStil = computed(() => {
  const t = textEingabe.value
  if (!t) return {}
  const h = TEXT_GROESSE[dicke.value]
  const a = sicht.value
  return {
    left: `${(t.x - a.x) * a.s}px`,
    top: `${(t.y - h - a.y) * a.s}px`,
    fontSize: `${h * a.s}px`,
    color: `var(--tafel-${stiftFarbe.value})`,
  }
})

/* ---------- Tastatur ---------- */
function taste(e: KeyboardEvent) {
  if (props.folgen || props.lesemodus) return
  if (textEingabe.value || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  if (!wurzel.value?.getClientRects().length) return
  const mod = e.ctrlKey || e.metaKey
  if (e.key === 'Escape' && geo.offen) {
    e.preventDefault()
    geo.offen = false
  } else if (e.key === 'Escape' && !farbenOffen.value && !loeschenFragen.value && (werkzeug.value === 'figur' || geo.gewaehlt)) {
    e.preventDefault()
    if (geste?.art === 'figur') {
      finger.delete(geste.id)
      geste = null
    }
    geo.abbrechen()
  } else if (e.key === 'Delete' && geo.gewaehlt && !geste) {
    e.preventDefault()
    geo.loeschen()
  } else if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault()
    zurueck()
  } else if (mod && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
    e.preventDefault()
    vor()
  } else if (e.key === 'Escape' && (farbenOffen.value || loeschenFragen.value)) {
    e.preventDefault()
    loeschenFragen.value = false
    farbenOffen.value = false
  } else if (e.key === 'Escape' && vollbild.value && !document.fullscreenElement) {
    e.preventDefault()
    vollbild.value = false
  }
}
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))

/* ---------- Vollbild (Beamer) ---------- */
const wurzel = ref<HTMLElement | null>(null)
const vollbild = ref(false)
async function vollbildWechsel() {
  farbenOffen.value = false
  loeschenFragen.value = false
  if (vollbild.value) {
    if (document.fullscreenElement === wurzel.value) await document.exitFullscreen()
    vollbild.value = false
    return
  }
  // Auch ohne Vollbild-API (z. B. auf dem iPhone) das ganze Browserfenster nutzen.
  vollbild.value = true
  if (document.fullscreenEnabled) {
    try {
      await wurzel.value?.requestFullscreen()
    } catch {
      // Der Browser hat das Systemvollbild abgelehnt. Die Beameransicht bleibt aktiv.
    }
  }
}
const vollbildGeaendert = () => (vollbild.value = document.fullscreenElement === wurzel.value)
onMounted(() => document.addEventListener('fullscreenchange', vollbildGeaendert))
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', vollbildGeaendert))

/* ---------- Hintergründe (laufen beim Verschieben immer weiter) ---------- */
const KARO = TAFEL_KARO
const KOORD = TAFEL_KOORD
const MITTE_X = TAFEL_BREITE / 2
const MITTE_Y = TAFEL_HOEHE / 2
const STRAHL_START = 100
const STRAHL_SCHRITT = 70

/** Ganze Zahlen n, deren Linie (start + n · schritt) im Ausschnitt liegt */
function sichtbar(von: number, bis: number, start: number, schritt: number): number[] {
  const a = Math.ceil((von - start) / schritt)
  const b = Math.floor((bis - start) / schritt)
  const liste: number[] = []
  for (let n = a; n <= b && liste.length < 2000; n++) liste.push(n)
  return liste
}

const karo = computed(() => {
  const a = sicht.value
  return {
    xs: sichtbar(a.x, a.x + a.w, 0, KARO).map((n) => n * KARO),
    ys: sichtbar(a.y, a.y + a.h, 0, KARO).map((n) => n * KARO),
  }
})

/* Masse, die auf dem Bildschirm gleich gross bleiben (in Tafel-Einheiten umgerechnet) */
const fest = (n: number) => n / sicht.value.s

const koord = computed(() => {
  const a = sicht.value
  const xs = sichtbar(a.x, a.x + a.w, MITTE_X, KOORD)
  const ys = sichtbar(a.y, a.y + a.h, MITTE_Y, KOORD)
  const schrift = vollbild.value ? 18 : 16
  const schritt = teilung(KOORD * a.s, 2 * schrift)
  // Am Rand Platz für die Pfeilspitzen lassen, damit keine Zahl angeschnitten wird.
  const platz = fest(24)
  return {
    xs,
    ys,
    schrift,
    xZahlen: xs.filter((n) => {
      const x = MITTE_X + n * KOORD
      return n !== 0 && n % schritt === 0 && x > a.x + platz && x < a.x + a.w - platz
    }),
    yZahlen: ys.filter((n) => {
      const y = MITTE_Y + n * KOORD
      return n !== 0 && n % schritt === 0 && y > a.y + platz && y < a.y + a.h - platz
    }).map((n) => -n),
  }
})

const strahl = computed(() => {
  const a = sicht.value
  const werte = sichtbar(a.x, a.x + a.w, STRAHL_START, STRAHL_SCHRITT).filter((n) => n >= 0)
  const schritt = teilung(STRAHL_SCHRITT * a.s, 40)
  return {
    werte,
    zahlen: werte.filter((n) => n % schritt === 0),
    ende: a.x + a.w,
  }
})

const marker = computed(() => teile.value.filter((t): t is TafelStrich => t.art === 'strich' && !!t.marker))
const tinte = computed(() => teile.value.filter((t): t is TafelStrich | TafelText => t.art === 'text' || (t.art === 'strich' && !t.marker)))
</script>

<template>
  <div
    ref="wurzel"
    class="whiteboard"
    :class="{ 'whiteboard--vollbild': vollbild }"
    @pointerdown="menuesSchliessen"
    @focusin="menuesSchliessen"
  >
    <div class="tafelkopf">
      <div v-if="vollbild" class="beamerklasse"><AppIcon name="tafel" :size="24" /><span>{{ klassenname }}</span></div>
      <slot v-else name="kopf" :kamera="kamera" />
      <HubTafelAuswahl v-if="!folgen && !lesemodus" :hat-aufgabe="!!aufgabe" :voll="!aufgabe && teile.length >= TEILE_MAX" @einsetzen="einsetzen" />
      <HubLiveTeilen v-if="klasseId" :klasse="klasseId" :bild="{ teile, hintergrund, sicht }"
        @striche="neu => aendern([...teile, ...neu])" />
      <AppButton v-if="!folgen && !lesemodus && !ohneBeamer"
        class="beamerknopf"
        :variante="vollbild ? 'sekundaer' : 'primaer'"
        :icon="vollbild ? 'vollbild-aus' : 'vollbild'"
        :text="vollbild ? 'Beameransicht beenden' : 'Beameransicht'"
        @click="vollbildWechsel"
      />
    </div>

    <div class="buehne">
      <div v-if="!folgen && !lesemodus" class="hintergrund">
        <AppAuswahl v-model="hintergrund" class="hintergrund__wahl" label="Hintergrund" :optionen="TAFEL_HINTERGRUENDE.map((h) => ({ wert: h, label: HINTERGRUND_NAME[h] }))">
          <template #vorne><AppIcon name="raster" :size="18" class="hintergrund__icon" /></template>
        </AppAuswahl>
      </div>
      <div v-if="!folgen" class="zoom" role="group" aria-label="Zoom">
        <button type="button" title="Verkleinern" aria-label="Verkleinern" :disabled="kamera.zoom <= ZOOM_MIN" @click="zoomen(-0.25)">
          <AppIcon name="minus" :size="18" />
        </button>
        <button type="button" :title="lesemodus ? 'Zurück zur Startansicht' : 'Zurück zur Mitte (100 %)'" @click="zurMitte">{{ zoomProzent }}</button>
        <button type="button" title="Vergrössern" aria-label="Vergrössern" :disabled="kamera.zoom >= ZOOM_MAX" @click="zoomen(0.25)">
          <AppIcon name="plus" :size="18" />
        </button>
      </div>

      <div v-if="geo.hinweis" class="geohinweis">
        <span role="status">{{ geo.hinweis }}</span>
        <button v-if="geo.gewaehlt" type="button" title="Figur löschen" aria-label="Figur löschen" @click="geo.loeschen">
          <AppIcon name="papierkorb" :size="18" />
        </button>
        <button type="button" :aria-label="geo.gewaehlt ? 'Auswahl aufheben' : 'Zeichnen abbrechen'" @click="geo.abbrechen">
          <AppIcon name="schliessen" :size="18" />
        </button>
      </div>

      <div v-if="!folgen && !lesemodus" class="leiste" role="group" aria-label="Werkzeuge">
        <div class="gruppe">
          <button
            v-for="w in WERKZEUGE"
            :key="w.id"
            type="button"
            class="werkknopf"
            :class="{ 'werkknopf--an': werkzeug === w.id }"
            :aria-pressed="werkzeug === w.id"
            :title="w.text"
            :aria-label="w.text"
            @click="werkzeugWaehlen(w.id)"
          >
            <AppIcon :name="w.icon" :size="22" />
          </button>
        </div>
        <div class="gruppe">
          <div class="geowahl">
            <button
              type="button" class="werkknopf geoknopf" aria-label="Geometrie" title="Geometrie"
              :aria-expanded="geo.offen" :class="{ 'werkknopf--an': werkzeug === 'figur' || geo.offen }"
              @click="geo.offen = !geo.offen"
            >
              <AppIcon :name="werkzeug === 'figur' ? geo.form : 'dreieck'" :size="22" />
            </button>
            <div v-if="geo.offen" class="formen" role="group" aria-label="Figur wählen" @keydown.esc.prevent.stop="geo.offen = false">
              <button v-for="(titel, art) in TAFEL_FORMEN" :key="art" type="button"
                :aria-pressed="werkzeug === 'figur' && geo.form === art"
                @click="textFertig(); geo.beginnen(art)">
                <AppIcon :name="art" :size="20" />{{ titel }}
              </button>
              <label v-if="geo.raster"><input v-model="geo.einrasten" type="checkbox" />Am Raster einrasten</label>
            </div>
          </div>
          <button
            type="button"
            class="werkknopf"
            :class="{ 'werkknopf--an': !!lineal }"
            :aria-pressed="!!lineal"
            :title="lineal ? 'Lineal wegnehmen' : 'Lineal hinlegen'"
            :aria-label="lineal ? 'Lineal wegnehmen' : 'Lineal hinlegen'"
            @click="linealWechsel"
          >
            <AppIcon name="lineal" :size="22" />
          </button>
          <div class="farbwahl">
            <button
              type="button"
              class="werkknopf auswahl"
              :class="{ 'werkknopf--an': farbenOffen }"
              :aria-expanded="farbenOffen"
              title="Farbe und Strichstärke"
              :aria-label="`Farbe und Strichstärke: ${TAFEL_FARB_NAME[farbe]}`"
              @click="farbenOffen = !farbenOffen"
            >
              <span class="farbpunkt" :class="{ 'farbpunkt--marker': werkzeug === 'marker' }" :style="{ background: `var(--tafel-${farbe})` }" />
              <AppIcon name="pfeil-unten" :size="16" />
            </button>
            <div v-if="farbenOffen" class="farben" role="group" aria-label="Farben">
              <button
                v-for="f in TAFEL_FARBEN"
                :key="f"
                type="button"
                class="werkknopf"
                :class="{ 'werkknopf--an': farbe === f }"
                :aria-pressed="farbe === f"
                :title="TAFEL_FARB_NAME[f]"
                :aria-label="TAFEL_FARB_NAME[f]"
                @click="farbeWaehlen(f)"
              >
                <span class="farbpunkt" :style="{ background: `var(--tafel-${f})` }" />
              </button>
              <div class="dicken" role="group" aria-label="Strichstärke">
                <button
                  v-for="d in TAFEL_DICKEN"
                  :key="d"
                  type="button"
                  class="werkknopf"
                  :class="{ 'werkknopf--an': dicke === d }"
                  :aria-pressed="dicke === d"
                  :title="['Dünn', 'Mittel', 'Dick'][d - 1]"
                  :aria-label="['Dünn', 'Mittel', 'Dick'][d - 1]"
                  @click="dicke = d; farbenOffen = false"
                >
                  <span class="dickepunkt" :class="`dickepunkt--${d}`" />
                </button>
              </div>
            </div>
          </div>
          <span class="trenner"></span>
          <button type="button" class="werkknopf" title="Rückgängig (Ctrl+Z)" aria-label="Rückgängig" :disabled="!verlauf.zurueck.length && !geo.gesetzt.length" @click="zurueck">
            <AppIcon name="rueckgaengig" :size="22" />
          </button>
          <button type="button" class="werkknopf" title="Wiederholen (Ctrl+Y)" aria-label="Wiederholen" :disabled="!verlauf.vor.length || !!geo.gesetzt.length" @click="vor">
            <AppIcon name="wiederholen" :size="22" />
          </button>
          <button type="button" class="werkknopf" title="Alles löschen" aria-label="Alles löschen" :disabled="!teile.length" @click="loeschenFragen = true">
            <AppIcon name="papierkorb" :size="22" />
          </button>
        </div>
      </div>

      <div v-if="loeschenFragen" class="frage" role="alertdialog" aria-label="Alles löschen?">
        <span>Alles auf diesem Blatt löschen?</span>
        <button type="button" class="frage__ja" @click="allesLoeschen">Löschen</button>
        <button type="button" class="frage__nein" @click="loeschenFragen = false">Abbrechen</button>
        <span class="leise">(Rückgängig bleibt möglich.)</span>
      </div>

      <div
        ref="blatt"
        class="blatt"
        :style="folgen ? {marginTop: 0, cursor: stift ? 'crosshair' : 'default'} : undefined"
        :class="`blatt--${werkzeug}`"
        @pointerdown="unten"
        @pointermove="bewegt"
        @pointerup="oben"
        @pointercancel="oben"
        @pointerleave="radiererPos = null; geo.maus = null"
        @wheel="rad"
        @contextmenu.prevent
      >
        <svg class="flaeche" :viewBox="viewBox" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Whiteboard">
          <rect :x="sicht.x" :y="sicht.y" :width="sicht.w" :height="sicht.h" class="grund" />

          <!-- Karopapier -->
          <g v-if="hintergrund === 'karo'" class="netz">
            <line v-for="x in karo.xs" :key="`x${x}`" :x1="x" :x2="x" :y1="sicht.y" :y2="sicht.y + sicht.h" />
            <line v-for="y in karo.ys" :key="`y${y}`" :x1="sicht.x" :x2="sicht.x + sicht.w" :y1="y" :y2="y" />
          </g>

          <!-- Koordinatensystem -->
          <g v-else-if="hintergrund === 'koordinaten'">
            <g class="netz">
              <line v-for="n in koord.xs" :key="`x${n}`" :x1="MITTE_X + n * KOORD" :x2="MITTE_X + n * KOORD" :y1="sicht.y" :y2="sicht.y + sicht.h" />
              <line v-for="n in koord.ys" :key="`y${n}`" :x1="sicht.x" :x2="sicht.x + sicht.w" :y1="MITTE_Y + n * KOORD" :y2="MITTE_Y + n * KOORD" />
            </g>
            <g class="achse">
              <line :x1="sicht.x" :x2="sicht.x + sicht.w - fest(4)" :y1="MITTE_Y" :y2="MITTE_Y" />
              <line :x1="MITTE_X" :x2="MITTE_X" :y1="sicht.y + sicht.h" :y2="sicht.y + fest(4)" />
              <path
                :d="`M${sicht.x + sicht.w - fest(18)} ${MITTE_Y - fest(7)}L${sicht.x + sicht.w - fest(4)} ${MITTE_Y}L${sicht.x + sicht.w - fest(18)} ${MITTE_Y + fest(7)}`"
              />
              <path :d="`M${MITTE_X - fest(7)} ${sicht.y + fest(18)}L${MITTE_X} ${sicht.y + fest(4)}L${MITTE_X + fest(7)} ${sicht.y + fest(18)}`" />
            </g>
            <g class="beschriftung" :font-size="fest(koord.schrift)">
              <text v-for="n in koord.xZahlen" :key="`lx${n}`" :x="MITTE_X + n * KOORD" :y="MITTE_Y + fest(koord.schrift + 5)" text-anchor="middle">
                {{ n }}
              </text>
              <text v-for="n in koord.yZahlen" :key="`ly${n}`" :x="MITTE_X - fest(8)" :y="MITTE_Y - n * KOORD + fest(5)" text-anchor="end">
                {{ n }}
              </text>
              <text :x="MITTE_X - fest(8)" :y="MITTE_Y + fest(koord.schrift + 5)" text-anchor="end">0</text>
              <text :x="sicht.x + sicht.w - fest(16)" :y="MITTE_Y - fest(12)" class="beschriftung__achse" :font-size="fest(20)">x</text>
              <text :x="MITTE_X + fest(12)" :y="sicht.y + fest(22)" class="beschriftung__achse" :font-size="fest(20)">y</text>
            </g>
          </g>

          <!-- Zahlenstrahl -->
          <g v-else-if="hintergrund === 'zahlenstrahl'">
            <g class="achse">
              <line :x1="STRAHL_START - 40" :x2="strahl.ende - fest(4)" :y1="MITTE_Y" :y2="MITTE_Y" />
              <path :d="`M${strahl.ende - fest(18)} ${MITTE_Y - fest(8)}L${strahl.ende - fest(4)} ${MITTE_Y}L${strahl.ende - fest(18)} ${MITTE_Y + fest(8)}`" />
              <line
                v-for="n in strahl.werte"
                :key="`s${n}`"
                :x1="STRAHL_START + n * STRAHL_SCHRITT"
                :x2="STRAHL_START + n * STRAHL_SCHRITT"
                :y1="MITTE_Y - (n % 5 === 0 ? 18 : 11)"
                :y2="MITTE_Y + (n % 5 === 0 ? 18 : 11)"
              />
            </g>
            <g class="beschriftung beschriftung--gross" :font-size="fest(19)">
              <text v-for="n in strahl.zahlen" :key="`t${n}`" :x="STRAHL_START + n * STRAHL_SCHRITT" :y="MITTE_Y + 18 + fest(24)" text-anchor="middle">
                {{ n }}
              </text>
            </g>
          </g>
        </svg>

        <!-- Die Aufgabe liegt als gewöhnliche Seite zwischen Papier und Tinte. In einem «foreignObject» verschiebt Safari ihre Teile. -->
        <div v-if="karte" ref="kartenFeld" class="tafelkarte" :style="kartenStil">
          <ChatAufgabe v-if="karte.chat && 'ansicht' in karte.chat" :key="karte.id" :ansicht="karte.chat.ansicht" gross ohne-knoepfe />
          <ChatBild v-else-if="karte.chat" :key="karte.id" class="tafelkarte__bild" :quelle="karte.chat.datei" />
          <HubEchteAufgabe v-else-if="karte.echt" :key="karte.id" :aufgabe="karte.echt" karte />
          <TafelKarte v-else :inhalt="karte" />
        </div>

        <svg class="flaeche" :viewBox="viewBox" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <!-- Textmarker liegen unter der Tinte -->
          <HubTafelTinte class="marker" :teile="marker" />
          <HubTafelFiguren :figuren="geo.figuren" :entwurf="geo.entwurf" :auswahl="geo.auswahl" :sicht="sicht" />
          <!-- Stift und Text -->
          <HubTafelTinte :teile="tinte" />

          <circle v-if="werkzeug === 'radierer' && radiererPos" :cx="radiererPos[0]" :cy="radiererPos[1]" :r="radiererRadius" class="radierer" />
        </svg>

        <!-- Der Strich, der gerade gezeichnet wird: eigene Ebene, damit nicht bei jeder Bewegung das ganze Blatt neu gemalt wird -->
        <svg v-if="laufend" class="flaeche laufend" :viewBox="viewBox" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path
            ref="laufendPfad"
            class="strich"
            :class="{ 'strich--marker-laufend': laufend.marker }"
            :style="{ stroke: `var(--tafel-${laufend.farbe})`, strokeWidth: strichBreite(laufend) }"
          />
        </svg>

        <!-- Lineal: liegt auf dem Bildschirm, bleibt beim Verschieben liegen -->
        <svg v-if="lineal" class="lineal-ebene" aria-hidden="true">
          <g class="lineal" :transform="`translate(${lineal.x} ${lineal.y}) rotate(${lineal.winkel})`">
            <rect :x="-lineal.laenge / 2" :y="-lineal.hoehe / 2" :width="lineal.laenge" :height="lineal.hoehe" rx="8" class="lineal__koerper" />
            <line
              v-for="(s, i) in linealSkala.striche"
              :key="`s${i}`"
              :x1="s.u"
              :x2="s.u"
              :y1="-lineal.hoehe / 2"
              :y2="-lineal.hoehe / 2 + lineal.hoehe * s.lang"
              class="lineal__strich"
            />
            <text
              v-for="z in linealSkala.zahlen"
              :key="`z${z.u}`"
              :x="z.u"
              :y="-lineal.hoehe / 2 + lineal.hoehe * 0.3 + 14"
              text-anchor="middle"
              class="lineal__zahl"
            >
              {{ z.text }}
            </text>
            <text x="0" :y="lineal.hoehe / 2 - 14" text-anchor="middle" class="lineal__winkel">
              {{ winkelText(lineal.winkel) }}
            </text>
          </g>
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
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  flex: 1;
}

.tafelkarte { position: absolute; top: 0; left: 0; transform-origin: 0 0; cursor: move; user-select: none; }
/* Das Bild kommt aus dem Chat und füllt die Karte */
.tafelkarte .tafelkarte__bild { width: 100%; }
.tafelkopf { position: relative; flex-wrap: wrap; }
.tafelkopf, .beamerklasse {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
}

.beamerklasse {
  font-size: var(--text-tafel-kopf);
  font-weight: var(--gewicht-halbfett);
  min-width: 0;
}

.beamerklasse span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.beamerklasse svg { color: var(--farbe-akzent); }
.beamerknopf { flex-shrink: 0; margin-left: auto; }

.whiteboard--vollbild {
  height: 100dvh;
  gap: 0;
  background: var(--hub-hintergrund);
}

.whiteboard--vollbild .tafelkopf { padding: var(--abstand-3) var(--abstand-5); }

.buehne {
  position: relative;
  display: grid;
  flex: 1;
  min-height: var(--werkzeuge-buehne);
  container-type: inline-size;
  grid-template-rows: 1fr auto;
}

.leiste, .farben, .formen, .frage {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--tafel-leiste);
  box-shadow: var(--tafel-leiste-schatten);
}

.leiste {
  bottom: var(--abstand-4);
  display: flex;
  align-items: center;
  width: max-content;
  gap: var(--abstand-3);
  padding: var(--abstand-2);
  --tafel-knopf: var(--hoehe-bedienelement);
}

.gruppe, .dicken {
  display: flex;
  align-items: center;
  gap: var(--abstand-1);
}

.gruppe + .gruppe {
  border-left: var(--linie-duenn) solid var(--farbe-rand);
  padding-left: var(--abstand-3);
}

.trenner {
  height: var(--abstand-5);
  width: var(--linie-duenn);
  background: var(--farbe-rand);
  margin-inline: var(--abstand-2);
}

.werkknopf {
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
  transition:
    background var(--dauer-kurz),
    border-color var(--dauer-kurz);
}

.werkknopf:hover:not(:disabled, .werkknopf--an) { background: var(--farbe-zeile-hover); }
.werkknopf:disabled, .zoom button:disabled { opacity: 0.35; cursor: default; }

.werkknopf--an {
  background: var(--farbe-akzent);
  color: var(--farbe-auf-akzent);
}

.auswahl {
  display: flex;
  justify-content: center;
  gap: var(--abstand-2);
  width: auto;
  padding: 0 var(--abstand-2);
}

.geoknopf { position: relative; }
.geoknopf::after {
  content: '';
  position: absolute;
  bottom: var(--abstand-1);
  right: var(--abstand-1);
  border: var(--abstand-1) solid transparent;
  border-width: 0 0 var(--abstand-1) var(--abstand-1);
  border-bottom-color: currentColor;
}

.formen {
  bottom: calc(100% + var(--abstand-2));
  padding: var(--abstand-2);
  display: grid;
  width: max-content;
  grid-template-columns: 1fr 1fr;
  gap: var(--abstand-1);
}

.formen button, .formen label, .geohinweis button {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--tafel-knopf);
  padding: 0 var(--abstand-2);
  color: inherit;
  font: inherit;
  background: transparent;
  border: 0;
  border-radius: var(--radius-klein);
  cursor: pointer;
}

.formen label {
  grid-column: 1 / -1;
  border-top: var(--linie-duenn) solid var(--farbe-rand);
  font-size: var(--text-klein);
}
.formen input { accent-color: var(--farbe-akzent); }
.formen button:hover, .formen button[aria-pressed=true] {
  background: var(--farbe-akzent-sanft);
  color: var(--farbe-akzent);
}

.geohinweis {
  position: absolute;
  pointer-events: none;
  z-index: 1;
  top: var(--abstand-4);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  min-height: var(--tafel-knopf);
  width: max-content;
  max-width: 96%;
  padding: 0 var(--abstand-1) 0 var(--abstand-3);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  color: var(--tafel-achse);
  background: var(--tafel-flaeche);
  border: var(--linie-duenn) solid var(--tafel-linie);
  border-radius: var(--radius);
  box-shadow: var(--tafel-bedienung-schatten);
}
.geohinweis button:hover { background: var(--tafel-linie); }
.geohinweis button { pointer-events: auto; }
@container (max-width: 880px) {
  .geohinweis { top: calc(var(--tafel-knopf) + var(--abstand-5)); }
}
@container (min-width: 881px) {
  .geohinweis { max-width: 44%; }
}

.farben {
  bottom: calc(100% + var(--abstand-2));
  display: grid;
  grid-template-columns: repeat(5, var(--tafel-knopf));
  gap: var(--abstand-1);
  padding: var(--abstand-2);
}

.dicken {
  grid-column: 1 / -1;
  border-top: var(--linie-duenn) solid var(--farbe-rand);
  padding-top: var(--abstand-2);
}

.dicken .werkknopf { flex: 1; }
.farbpunkt {
  width: var(--tafel-farbpunkt);
  height: var(--tafel-farbpunkt);
  border-radius: var(--radius-rund);
  box-shadow: 0 0 0 var(--linie-mittel) var(--tafel-flaeche);
}

/* Beim Textmarker zeigt der Farbknopf einen breiten Strich statt eines Punktes */
.farbpunkt--marker {
  height: calc(var(--tafel-farbpunkt) / 2);
  border-radius: var(--radius-klein);
}

.dickepunkt {
  border-radius: var(--radius-rund);
  background: currentColor;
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

.hintergrund, .zoom {
  position: absolute;
  top: var(--abstand-4);
  z-index: 1;
  display: flex;
  align-items: center;
  border-radius: var(--radius);
  background: var(--tafel-flaeche);
  color: var(--tafel-achse);
  border: var(--linie-duenn) solid var(--tafel-linie);
  box-shadow: var(--tafel-bedienung-schatten);
}

.hintergrund { left: var(--abstand-4); }
.zoom { right: var(--abstand-4); }

.zoom button {
  display: grid;
  place-items: center;
  height: var(--tafel-knopf);
  border: 0;
  border-radius: inherit;
  color: inherit;
  background: transparent;
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

/* Auf der weissen Tafel ist auch der Knopf für den Hintergrund hell */
.hintergrund__wahl :deep(.aw__knopf) { min-height: var(--tafel-knopf); background: transparent; box-shadow: none; color: inherit; font-size: var(--text-klein); }
.hintergrund__wahl :deep(.aw__knopf:hover) { background: var(--tafel-linie); }
.zoom button { min-width: var(--tafel-knopf); font-variant-numeric: tabular-nums; }
.zoom button:hover:not(:disabled) { background: var(--tafel-linie); }

.frage {
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-4);
  width: max-content;
  max-width: 96%;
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

@media (max-width: 600px) {
  .tafelkopf { flex-wrap: wrap; gap: var(--abstand-1); }
  .whiteboard--vollbild .tafelkopf { padding: var(--abstand-2); flex-wrap: wrap; }
  .beamerklasse { font-size: var(--text-klein); gap: var(--abstand-1); }
  .beamerknopf { font-size: var(--text-klein); padding-inline: var(--abstand-3); }
}

@media (max-width: 375px) {
  .beamerklasse svg { display: none; }
  .whiteboard--vollbild .beamerknopf { padding-inline: var(--abstand-1); }
}

/* Auf schmalen Geräten liegen die Werkzeuge in zwei Reihen unter dem Blatt. */
@container (max-width: 680px) {
  .leiste {
    position: relative;
    grid-row: 2;
    bottom: auto;
    margin-block: var(--abstand-2);
    flex-direction: column;
    gap: var(--abstand-1);
    --tafel-knopf: var(--hoehe-bedienelement-klein);
  }
  .formen { font-size: var(--text-klein); }
  .gruppe { gap: 0; }
  .trenner { display: none; }
  .geohinweis { top: calc(var(--tafel-knopf) + var(--abstand-4)); --tafel-knopf: var(--hoehe-bedienelement-klein); }
  .gruppe + .gruppe { padding-left: 0; border-left: none; }
  .blatt {
    margin-top: calc(var(--hoehe-bedienelement-klein) + var(--abstand-3));
    min-height: var(--werkzeuge-buehne);
  }
  .hintergrund, .zoom { top: 0; --tafel-knopf: var(--hoehe-bedienelement-klein); }
  .hintergrund { left: 0; }
  .zoom { right: 0; }
}
@container (max-width: 380px) {
  .hintergrund__icon { display: none; }
  .zoom button { padding-inline: var(--abstand-1); }
  .hintergrund__wahl {
    max-width: calc(100cqw - var(--tafel-knopf) * 4 + var(--abstand-3));
  }
}

/* Die Zeichenfläche nutzt den Platz unter der Werkzeugleiste. */
.blatt {
  position: relative;
  border-radius: var(--radius-gross);
  border: var(--linie-duenn) solid var(--tafel-rand);
  overflow: hidden;
  box-shadow: var(--tafel-schatten);
  background: var(--tafel-flaeche);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

/* Im Vollbild füllt die Tafel den ganzen Bildschirm */
.whiteboard--vollbild .blatt {
  border: 0;
  border-radius: 0;
  box-shadow: none;
}

.flaeche,
.lineal-ebene {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.lineal-ebene {
  overflow: visible;
  pointer-events: none;
}

.blatt--auswahl { cursor: grab; }
.blatt--auswahl:active { cursor: grabbing; }
.blatt--figur,
.blatt--stift,
.blatt--marker {
  cursor: crosshair;
}

.blatt--text {
  cursor: text;
}

.blatt--radierer {
  cursor: none;
}

.blatt--hand {
  cursor: grab;
}

.blatt--hand:active {
  cursor: grabbing;
}

.grund {
  fill: var(--tafel-flaeche);
}

.netz line {
  stroke: var(--tafel-linie);
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
}

.achse line,
.achse path {
  fill: none;
  stroke: var(--tafel-achse);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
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

/* Textmarker: durchsichtig, die Striche einer Farbe überdecken sich nicht doppelt */
.marker {
  opacity: var(--tafel-marker-deckkraft);
}

.laufend {
  pointer-events: none;
}

.strich--marker-laufend {
  opacity: var(--tafel-marker-deckkraft);
}

.radierer {
  fill: var(--tafel-radierer);
  stroke: var(--tafel-achse);
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
  pointer-events: none;
}

.lineal {
  pointer-events: all;
  cursor: move;
  filter: var(--tafel-lineal-schatten);
}

.lineal__koerper {
  fill: var(--tafel-lineal);
  stroke: var(--tafel-lineal-rand);
  stroke-width: 1.5;
}

.lineal__strich {
  stroke: var(--tafel-lineal-strich);
  stroke-width: 1.2;
}

.lineal__zahl {
  fill: var(--tafel-lineal-strich);
  font-family: var(--schrift);
  font-size: var(--text-klein);
}

.lineal__winkel {
  fill: var(--tafel-lineal-strich);
  font-family: var(--schrift);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  font-variant-numeric: tabular-nums;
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
