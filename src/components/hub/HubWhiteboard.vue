<script setup lang="ts">
/*
  Whiteboard: unendliche Zeichenfläche mit Werkzeugleiste.
  Finger verschieben (zwei Finger zoomen), Eingabestift und Maus zeichnen.
  Werkzeuge: Hand, Stift, Textmarker, Text, Radierer, Lineal. Im Vollbild schwebt die Leiste unten.
*/
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import AppIcon from "../../icons/AppIcon.vue";
import type { IconName } from "../../icons/icons";
import {
  HINTERGRUND_NAME,
  LINEAL_CM,
  TAFEL_BREITE,
  TAFEL_DICKEN,
  TAFEL_FARB_NAME,
  TAFEL_FARBEN,
  TAFEL_HINTERGRUENDE,
  TAFEL_HOEHE,
  TEILE_MAX,
  TEXT_GROESSE,
  TEXT_MAX,
  ausschnitt,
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
  type Kamera,
  type Lineal,
  type TafelDicke,
  type TafelFarbe,
  type TafelHintergrund,
  type TafelStrich,
  type TafelTeil,
  type Verlauf,
} from "../../api";

const teile = defineModel<TafelTeil[]>("teile", { required: true });
const hintergrund = defineModel<TafelHintergrund>("hintergrund", {
  required: true,
});

type Werkzeug = "hand" | "stift" | "marker" | "text" | "radierer";
const werkzeug = ref<Werkzeug>("stift");
const dicke = ref<TafelDicke>(2);
const verlauf = ref<Verlauf>(leererVerlauf());

const WERKZEUGE: { id: Werkzeug; text: string; icon: IconName }[] = [
  { id: "hand", text: "Verschieben (Hand)", icon: "hand" },
  { id: "stift", text: "Stift", icon: "stift" },
  { id: "marker", text: "Textmarker", icon: "textmarker" },
  { id: "text", text: "Text", icon: "art-wort" },
  { id: "radierer", text: "Radierer", icon: "radierer" },
];

/* Stift und Text teilen eine Farbe, der Textmarker hat seine eigene */
const stiftFarbe = ref<TafelFarbe>("schwarz");
const markerFarbe = ref<TafelFarbe>("gelb");
const farbe = computed<TafelFarbe>({
  get: () =>
    werkzeug.value === "marker" ? markerFarbe.value : stiftFarbe.value,
  set: (f) => {
    if (werkzeug.value === "marker") markerFarbe.value = f;
    else stiftFarbe.value = f;
  },
});
const farbenOffen = ref(false);
function farbeWaehlen(f: TafelFarbe) {
  farbe.value = f;
  farbenOffen.value = false;
  if (werkzeug.value === "hand" || werkzeug.value === "radierer")
    werkzeug.value = "stift";
}
function werkzeugWaehlen(w: Werkzeug) {
  werkzeug.value = w;
  farbenOffen.value = false;
  textFertig();
}

/* ---------- Grösse der Fläche und Ausschnitt ---------- */
const blatt = ref<HTMLElement | null>(null);
const groesse = ref({ w: TAFEL_BREITE, h: TAFEL_HOEHE });
const kamera = ref<Kamera>(startKamera());
const sicht = computed(() =>
  ausschnitt(kamera.value, groesse.value.w, groesse.value.h),
);
const viewBox = computed(
  () => `${sicht.value.x} ${sicht.value.y} ${sicht.value.w} ${sicht.value.h}`,
);
const zoomProzent = computed(() => `${Math.round(kamera.value.zoom * 100)} %`);

let beobachter: ResizeObserver | null = null;
onMounted(() => {
  beobachter = new ResizeObserver(() => {
    const b = blatt.value?.getBoundingClientRect();
    if (!b || b.width <= 0) return;
    groesse.value = { w: b.width, h: b.height };
    if (lineal.value) linealInSicht();
  });
  if (blatt.value) beobachter.observe(blatt.value);
});
onBeforeUnmount(() => beobachter?.disconnect());

/** Bildschirm-Punkt (Pixel in der Fläche) eines Ereignisses */
function bildPunkt(e: { clientX: number; clientY: number }): [number, number] {
  const b = blatt.value?.getBoundingClientRect();
  return b ? [e.clientX - b.left, e.clientY - b.top] : [0, 0];
}
/** Bildschirm-Punkt → Tafel-Punkt */
function welt(
  px: number,
  py: number,
  k: Kamera = kamera.value,
): [number, number] {
  const a = ausschnitt(k, groesse.value.w, groesse.value.h);
  return [a.x + px / a.s, a.y + py / a.s];
}
function weltGerundet(px: number, py: number): [number, number] {
  const [x, y] = welt(px, py);
  return klemmen(x, y);
}

function zurMitte() {
  kamera.value = startKamera();
}

/* ---------- Ändern mit Rückgängig ---------- */
function aendern(neu: TafelTeil[]) {
  verlauf.value = merken(verlauf.value, teile.value);
  teile.value = neu;
}
function zurueck() {
  textFertig();
  const r = rueckgaengig(verlauf.value, teile.value);
  if (!r) return;
  verlauf.value = r.v;
  teile.value = r.teile;
}
function vor() {
  textFertig();
  const r = wiederholen(verlauf.value, teile.value);
  if (!r) return;
  verlauf.value = r.v;
  teile.value = r.teile;
}
const loeschenFragen = ref(false);
function allesLoeschen() {
  loeschenFragen.value = false;
  if (teile.value.length) aendern([]);
}

/* ---------- Lineal ---------- */
const lineal = ref<Lineal | null>(null);
function linealMasse() {
  const { w, h } = groesse.value;
  return {
    laenge: Math.min(w * 0.72, 900),
    hoehe: Math.min(96, Math.max(64, h * 0.11)),
  };
}
function linealWechsel() {
  farbenOffen.value = false;
  if (lineal.value) {
    lineal.value = null;
    return;
  }
  const { w, h } = groesse.value;
  lineal.value = { x: w / 2, y: h / 2, winkel: 0, ...linealMasse() };
}
/* Nach einer Grössenänderung (zum Beispiel Vollbild) bleibt das Lineal sichtbar */
function linealInSicht() {
  const l = lineal.value;
  if (!l) return;
  const { w, h } = groesse.value;
  Object.assign(l, linealMasse(), {
    x: Math.min(Math.max(l.x, 0), w),
    y: Math.min(Math.max(l.y, 0), h),
  });
}

/** Striche der Skala: alle Millimeter (wenn Platz), lange Striche bei jedem Zentimeter, Zahlen mit genug Abstand */
const linealSkala = computed(() => {
  const l = lineal.value;
  if (!l) return { striche: [], zahlen: [] };
  const cmPx = LINEAL_CM * sicht.value.s;
  const mitMm = cmPx / 10 >= 5;
  const halbCm = cmPx / 2 >= 6;
  const schritt = teilung(cmPx, 34);
  const rand = 16;
  const start = -l.laenge / 2 + rand;
  const ende = l.laenge / 2 - rand;
  const striche: { u: number; lang: number }[] = [];
  const zahlen: { u: number; text: string }[] = [];
  const unterteilung = mitMm ? 10 : halbCm ? 2 : 1;
  for (let i = 0; start + (i * cmPx) / unterteilung <= ende && i < 4000; i++) {
    const u = start + (i * cmPx) / unterteilung;
    const cm = i / unterteilung;
    const ganz = i % unterteilung === 0;
    const halb = !ganz && unterteilung === 10 && i % 5 === 0;
    striche.push({ u, lang: ganz ? 0.3 : halb ? 0.2 : 0.12 });
    if (ganz && cm % schritt === 0) zahlen.push({ u, text: String(cm) });
  }
  return { striche, zahlen };
});

/* ---------- Zeiger: Zeichnen, Radieren, Verschieben, Lineal ---------- */
type Geste =
  | { art: "zeichnen" }
  | { art: "gerade"; kante: "oben" | "unten"; start: [number, number] }
  | { art: "radieren" }
  | { art: "schieben" }
  | { art: "lineal" }
  | { art: "tippen"; x: number; y: number };

const laufend = ref<TafelStrich | null>(null);
let geste: Geste | null = null;
let radiertVorher: TafelTeil[] | null = null;
const radiererPos = ref<[number, number] | null>(null);
const RADIERER_RADIUS = 18;
const radiererRadius = computed(() => RADIERER_RADIUS + (dicke.value - 1) * 10);

/* Finger (oder Hand) auf der Fläche bzw. auf dem Lineal: Startlage für die Geste */
const finger = new Map<number, [number, number]>();
let fingerStart: {
  punkte: [number, number][];
  kamera: Kamera;
  lineal: Lineal | null;
} | null = null;

/* Zeiger festhalten, damit die Bewegung auch ausserhalb der Fläche ankommt */
function fangen(e: PointerEvent) {
  try {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  } catch {
    /* Zeiger schon weg: nichts zu tun */
  }
}

function fingerStartMerken() {
  fingerStart = {
    punkte: [...finger.values()]
      .slice(0, 2)
      .map((p) => [p[0], p[1]] as [number, number]),
    kamera: { ...kamera.value },
    lineal: lineal.value ? { ...lineal.value } : null,
  };
}

const mitte = (p: [number, number][]): [number, number] =>
  p.length > 1
    ? [
        ((p[0]?.[0] ?? 0) + (p[1]?.[0] ?? 0)) / 2,
        ((p[0]?.[1] ?? 0) + (p[1]?.[1] ?? 0)) / 2,
      ]
    : [p[0]?.[0] ?? 0, p[0]?.[1] ?? 0];
const abstand = (p: [number, number][]) =>
  Math.hypot(
    (p[1]?.[0] ?? 0) - (p[0]?.[0] ?? 0),
    (p[1]?.[1] ?? 0) - (p[0]?.[1] ?? 0),
  );
const richtung = (p: [number, number][]) =>
  (Math.atan2(
    (p[1]?.[1] ?? 0) - (p[0]?.[1] ?? 0),
    (p[1]?.[0] ?? 0) - (p[0]?.[0] ?? 0),
  ) *
    180) /
  Math.PI;

function fingerBewegen() {
  const start = fingerStart;
  if (!start) return;
  const jetzt = [...finger.values()].slice(0, 2);
  if (jetzt.length !== start.punkte.length) return;
  const m0 = mitte(start.punkte);
  const m1 = mitte(jetzt);
  if (geste?.art === "lineal" && start.lineal && lineal.value) {
    const neu = {
      ...lineal.value,
      x: start.lineal.x + m1[0] - m0[0],
      y: start.lineal.y + m1[1] - m0[1],
    };
    if (jetzt.length === 2)
      neu.winkel = winkelEinrasten(
        start.lineal.winkel + richtung(jetzt) - richtung(start.punkte),
      );
    lineal.value = neu;
    return;
  }
  const zoom =
    jetzt.length === 2 && abstand(start.punkte) > 0
      ? start.kamera.zoom * (abstand(jetzt) / abstand(start.punkte))
      : start.kamera.zoom;
  const anker = welt(m0[0], m0[1], start.kamera);
  kamera.value = kameraMitAnker(
    anker,
    m1[0],
    m1[1],
    zoom,
    groesse.value.w,
    groesse.value.h,
  );
}

function unten(e: PointerEvent) {
  if ((e.target as HTMLElement).closest(".textfeld")) return;
  farbenOffen.value = false;
  const [px, py] = bildPunkt(e);
  const aufLineal = !!lineal.value && aufLinealFlaeche(lineal.value, px, py);
  const istFinger = e.pointerType === "touch";
  const mittlereTaste = e.pointerType === "mouse" && e.button === 1;
  if (e.pointerType === "mouse" && e.button !== 0 && !mittlereTaste) return;

  /* Finger, Hand-Werkzeug, mittlere Maustaste oder Lineal: verschieben (bzw. Lineal bewegen) */
  if (istFinger || mittlereTaste || werkzeug.value === "hand" || aufLineal) {
    if (
      geste &&
      geste.art !== "schieben" &&
      geste.art !== "lineal" &&
      geste.art !== "tippen"
    )
      return;
    e.preventDefault();
    if (finger.size === 0) {
      geste = aufLineal
        ? { art: "lineal" }
        : istFinger && werkzeug.value === "text"
          ? { art: "tippen", x: px, y: py }
          : { art: "schieben" };
      textFertig();
    } else if (geste?.art === "tippen") {
      geste = { art: "schieben" };
    }
    if (finger.size >= 2) return;
    finger.set(e.pointerId, [px, py]);
    fangen(e);
    fingerStartMerken();
    return;
  }

  /* Eingabestift oder Maus: das gewählte Werkzeug */
  if (geste) return;
  if (werkzeug.value === "text") {
    e.preventDefault();
    const [x, y] = weltGerundet(px, py);
    textBeginnen(x, y);
    return;
  }
  textFertig();
  fangen(e);
  if (werkzeug.value === "stift" || werkzeug.value === "marker") {
    if (teile.value.length >= TEILE_MAX) return;
    const marker = werkzeug.value === "marker";
    const strich: TafelStrich = {
      art: "strich",
      id: neueId(),
      farbe: farbe.value,
      dicke: dicke.value,
      punkte: [],
    };
    if (marker) strich.marker = true;
    const kante = lineal.value ? linealKante(lineal.value, px, py) : null;
    if (lineal.value && kante) {
      const luft = (strichBreite(strich) / 2) * sicht.value.s;
      const s = aufLinealKante(lineal.value, kante, px, py, luft);
      const [x, y] = weltGerundet(s[0], s[1]);
      strich.punkte = [x, y];
      geste = { art: "gerade", kante, start: [x, y] };
    } else {
      const [x, y] = weltGerundet(px, py);
      strich.punkte = [x, y];
      geste = { art: "zeichnen" };
    }
    laufend.value = strich;
  } else if (werkzeug.value === "radierer") {
    geste = { art: "radieren" };
    radiertVorher = teile.value;
    radieren(...weltGerundet(px, py));
  }
}

function bewegt(e: PointerEvent) {
  const [px, py] = bildPunkt(e);
  if (finger.has(e.pointerId)) {
    finger.set(e.pointerId, [px, py]);
    if (geste?.art === "tippen" && Math.hypot(px - geste.x, py - geste.y) > 10)
      geste = { art: "schieben" };
    if (geste?.art !== "tippen") fingerBewegen();
    return;
  }
  if (e.pointerType !== "touch" && werkzeug.value === "radierer")
    radiererPos.value = weltGerundet(px, py);
  if (!geste) return;
  if (geste.art === "zeichnen" && laufend.value) {
    /* Gesammelte Zwischenpunkte (schnelle Bewegungen) mitnehmen */
    const alle =
      typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : [];
    for (const c of alle.length ? alle : [e]) {
      const [cx, cy] = bildPunkt(c);
      punktDazu(laufend.value.punkte, ...weltGerundet(cx, cy));
    }
    laufend.value = { ...laufend.value };
  } else if (geste.art === "gerade" && laufend.value && lineal.value) {
    /* Entlang der Lineal-Kante: immer eine gerade Linie vom Start bis hier */
    const luft = (strichBreite(laufend.value) / 2) * sicht.value.s;
    const s = aufLinealKante(lineal.value, geste.kante, px, py, luft);
    laufend.value = {
      ...laufend.value,
      punkte: [...geste.start, ...weltGerundet(s[0], s[1])],
    };
  } else if (geste.art === "radieren") {
    radieren(...weltGerundet(px, py));
  }
}

function radieren(x: number, y: number) {
  const r = radiererRadius.value;
  const rest = teile.value.filter((t) => !trifft(t, x, y, r));
  if (rest.length !== teile.value.length) teile.value = rest;
}

function oben(e: PointerEvent) {
  if (finger.has(e.pointerId)) {
    finger.delete(e.pointerId);
    if (geste?.art === "tippen" && e.type === "pointerup") {
      const [x, y] = weltGerundet(geste.x, geste.y);
      geste = null;
      textBeginnen(x, y);
      return;
    }
    if (finger.size === 0) geste = null;
    else fingerStartMerken();
    return;
  }
  if (laufend.value) {
    const s = laufend.value;
    laufend.value = null;
    aendern([...teile.value, s]);
  } else if (radiertVorher) {
    /* Ein ganzer Radier-Zug ist ein Schritt beim Rückgängig */
    if (radiertVorher.length !== teile.value.length)
      verlauf.value = merken(verlauf.value, radiertVorher);
    radiertVorher = null;
  }
  if (geste && geste.art !== "schieben" && geste.art !== "lineal") geste = null;
}

/* Mausrad: verschieben; mit Ctrl (oder Zwei-Finger-Zoom am Touchpad) zoomen; über dem Lineal drehen */
function rad(e: WheelEvent) {
  e.preventDefault();
  const [px, py] = bildPunkt(e);
  const l = lineal.value;
  if (l && !e.ctrlKey && aufLinealFlaeche(l, px, py)) {
    const schritt = e.shiftKey ? 15 : 1;
    lineal.value = {
      ...l,
      winkel: winkelEinrasten(
        Math.round(l.winkel) + (e.deltaY > 0 ? schritt : -schritt),
        0,
      ),
    };
    return;
  }
  textFertig();
  if (e.ctrlKey || e.metaKey) {
    const zoom = kamera.value.zoom * Math.exp(-e.deltaY * 0.01);
    kamera.value = kameraMitAnker(
      welt(px, py),
      px,
      py,
      zoom,
      groesse.value.w,
      groesse.value.h,
    );
    return;
  }
  const s = sicht.value.s;
  const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
  const dy = e.shiftKey && !e.deltaX ? 0 : e.deltaY;
  kamera.value = {
    ...kamera.value,
    x: kamera.value.x + dx / s,
    y: kamera.value.y + dy / s,
  };
}

/* ---------- Text ---------- */
const textEingabe = ref<{ x: number; y: number; text: string } | null>(null);
const textFeld = ref<HTMLInputElement | null>(null);
function textBeginnen(x: number, y: number) {
  textFertig();
  const h = TEXT_GROESSE[dicke.value];
  textEingabe.value = { x, y: y + h * 0.35, text: "" };
  void nextTick(() => textFeld.value?.focus());
}
function textFertig() {
  const t = textEingabe.value;
  if (!t) return;
  textEingabe.value = null;
  const text = t.text.trim().slice(0, TEXT_MAX);
  if (text && teile.value.length < TEILE_MAX)
    aendern([
      ...teile.value,
      {
        art: "text",
        id: neueId(),
        farbe: stiftFarbe.value,
        dicke: dicke.value,
        x: t.x,
        y: t.y,
        text,
      },
    ]);
}
const textFeldStil = computed(() => {
  const t = textEingabe.value;
  if (!t) return {};
  const h = TEXT_GROESSE[dicke.value];
  const a = sicht.value;
  return {
    left: `${(t.x - a.x) * a.s}px`,
    top: `${(t.y - h - a.y) * a.s}px`,
    fontSize: `${h * a.s}px`,
    color: `var(--tafel-${stiftFarbe.value})`,
  };
});

/* ---------- Tastatur ---------- */
function taste(e: KeyboardEvent) {
  if (textEingabe.value) return;
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) {
    e.preventDefault();
    zurueck();
  } else if (
    mod &&
    (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))
  ) {
    e.preventDefault();
    vor();
  } else if (e.key === "Escape") {
    farbenOffen.value = false;
  }
}
onMounted(() => window.addEventListener("keydown", taste));
onBeforeUnmount(() => window.removeEventListener("keydown", taste));

/* ---------- Vollbild (Beamer) ---------- */
const wurzel = ref<HTMLElement | null>(null);
const vollbild = ref(false);
function vollbildWechsel() {
  farbenOffen.value = false;
  if (document.fullscreenElement) void document.exitFullscreen();
  else void wurzel.value?.requestFullscreen?.();
}
const vollbildGeaendert = () =>
  (vollbild.value = document.fullscreenElement === wurzel.value);
onMounted(() =>
  document.addEventListener("fullscreenchange", vollbildGeaendert),
);
onBeforeUnmount(() =>
  document.removeEventListener("fullscreenchange", vollbildGeaendert),
);

/* ---------- Hintergründe (laufen beim Verschieben immer weiter) ---------- */
const KARO = 40;
const KOORD = 50;
const MITTE_X = TAFEL_BREITE / 2;
const MITTE_Y = TAFEL_HOEHE / 2;
const STRAHL_START = 100;
const STRAHL_SCHRITT = 70;

/** Ganze Zahlen n, deren Linie (start + n · schritt) im Ausschnitt liegt */
function sichtbar(
  von: number,
  bis: number,
  start: number,
  schritt: number,
): number[] {
  const a = Math.ceil((von - start) / schritt);
  const b = Math.floor((bis - start) / schritt);
  const liste: number[] = [];
  for (let n = a; n <= b && liste.length < 2000; n++) liste.push(n);
  return liste;
}

const karo = computed(() => {
  const a = sicht.value;
  return {
    xs: sichtbar(a.x, a.x + a.w, 0, KARO).map((n) => n * KARO),
    ys: sichtbar(a.y, a.y + a.h, 0, KARO).map((n) => n * KARO),
  };
});

/* Masse, die auf dem Bildschirm gleich gross bleiben (in Tafel-Einheiten umgerechnet) */
const fest = (n: number) => n / sicht.value.s;

const koord = computed(() => {
  const a = sicht.value;
  const xs = sichtbar(a.x, a.x + a.w, MITTE_X, KOORD);
  const ys = sichtbar(a.y, a.y + a.h, MITTE_Y, KOORD);
  const schritt = teilung(KOORD * a.s, 30);
  return {
    xs,
    ys,
    xZahlen: xs.filter((n) => n !== 0 && n % schritt === 0),
    yZahlen: ys.filter((n) => n !== 0 && n % schritt === 0).map((n) => -n),
  };
});

const strahl = computed(() => {
  const a = sicht.value;
  const werte = sichtbar(a.x, a.x + a.w, STRAHL_START, STRAHL_SCHRITT).filter(
    (n) => n >= 0,
  );
  const schritt = teilung(STRAHL_SCHRITT * a.s, 40);
  return {
    werte,
    zahlen: werte.filter((n) => n % schritt === 0),
    ende: a.x + a.w,
  };
});

const marker = computed(() =>
  teile.value.filter((t): t is TafelStrich => t.art === "strich" && !!t.marker),
);
const tinte = computed(() =>
  teile.value.filter((t) => !(t.art === "strich" && t.marker)),
);
</script>

<template>
  <div
    ref="wurzel"
    class="whiteboard"
    :class="{ 'whiteboard--vollbild': vollbild }"
  >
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
          :aria-label="w.text"
          @click="werkzeugWaehlen(w.id)"
        >
          <AppIcon :name="w.icon" :size="20" />
        </button>
      </div>

      <div class="gruppe">
        <div class="farbwahl">
          <button
            type="button"
            class="knopf knopf--farbe"
            :class="{ 'knopf--an': farbenOffen }"
            :aria-expanded="farbenOffen"
            :title="`Farbe: ${TAFEL_FARB_NAME[farbe]}`"
            :aria-label="`Farbe: ${TAFEL_FARB_NAME[farbe]}`"
            @click="farbenOffen = !farbenOffen"
          >
            <span
              class="farbpunkt"
              :class="{ 'farbpunkt--marker': werkzeug === 'marker' }"
              :style="{ background: `var(--tafel-${farbe})` }"
            />
          </button>
          <div
            v-if="farbenOffen"
            class="farben"
            role="group"
            aria-label="Farben"
          >
            <button
              v-for="f in TAFEL_FARBEN"
              :key="f"
              type="button"
              class="knopf knopf--farbe"
              :class="{ 'knopf--an': farbe === f }"
              :aria-pressed="farbe === f"
              :title="TAFEL_FARB_NAME[f]"
              :aria-label="TAFEL_FARB_NAME[f]"
              @click="farbeWaehlen(f)"
            >
              <span
                class="farbpunkt"
                :style="{ background: `var(--tafel-${f})` }"
              />
            </button>
          </div>
        </div>
        <button
          v-for="d in TAFEL_DICKEN"
          :key="d"
          type="button"
          class="knopf"
          :class="{ 'knopf--an': dicke === d }"
          :aria-pressed="dicke === d"
          :title="['Dünn', 'Mittel', 'Dick'][d - 1]"
          :aria-label="['Dünn', 'Mittel', 'Dick'][d - 1]"
          @click="dicke = d"
        >
          <span class="dickepunkt" :class="`dickepunkt--${d}`" />
        </button>
      </div>

      <div class="gruppe">
        <button
          type="button"
          class="knopf"
          :class="{ 'knopf--an': !!lineal }"
          :aria-pressed="!!lineal"
          :title="lineal ? 'Lineal wegnehmen' : 'Lineal hinlegen'"
          :aria-label="lineal ? 'Lineal wegnehmen' : 'Lineal hinlegen'"
          @click="linealWechsel"
        >
          <AppIcon name="lineal" :size="20" />
        </button>
      </div>

      <div class="gruppe">
        <button
          type="button"
          class="knopf"
          title="Rückgängig (Ctrl+Z)"
          aria-label="Rückgängig"
          :disabled="!verlauf.zurueck.length"
          @click="zurueck"
        >
          <AppIcon name="rueckgaengig" :size="20" />
        </button>
        <button
          type="button"
          class="knopf"
          title="Wiederholen (Ctrl+Y)"
          aria-label="Wiederholen"
          :disabled="!verlauf.vor.length"
          @click="vor"
        >
          <AppIcon name="wiederholen" :size="20" />
        </button>
        <button
          type="button"
          class="knopf"
          title="Alles löschen"
          aria-label="Alles löschen"
          :disabled="!teile.length"
          @click="loeschenFragen = true"
        >
          <AppIcon name="papierkorb" :size="20" />
        </button>
      </div>

      <label class="hintergrund">
        <span class="unsichtbar">Hintergrund</span>
        <select
          v-model="hintergrund"
          class="hintergrund__wahl"
          title="Hintergrund"
        >
          <option v-for="h in TAFEL_HINTERGRUENDE" :key="h" :value="h">
            {{ HINTERGRUND_NAME[h] }}
          </option>
        </select>
        <AppIcon name="pfeil-unten" :size="16" class="hintergrund__pfeil" />
      </label>

      <button
        type="button"
        class="zoom"
        title="Zurück zur Mitte (100 %)"
        @click="zurMitte"
      >
        {{ zoomProzent }}
      </button>

      <div v-if="!vollbild" class="eigenes"><slot name="leiste" /></div>

      <button
        type="button"
        class="knopf knopf--rechts"
        :title="vollbild ? 'Vollbild beenden' : 'Vollbild für den Beamer'"
        :aria-label="vollbild ? 'Vollbild beenden' : 'Vollbild für den Beamer'"
        @click="vollbildWechsel"
      >
        <AppIcon :name="vollbild ? 'vollbild-aus' : 'vollbild'" :size="20" />
      </button>
    </div>

    <div
      v-if="loeschenFragen"
      class="frage"
      role="alertdialog"
      aria-label="Alles löschen?"
    >
      <span>Alles auf diesem Blatt löschen?</span>
      <button type="button" class="frage__ja" @click="allesLoeschen">
        Löschen
      </button>
      <button type="button" class="frage__nein" @click="loeschenFragen = false">
        Abbrechen
      </button>
      <span class="leise">(Rückgängig bleibt möglich.)</span>
    </div>

    <div class="buehne">
      <div
        ref="blatt"
        class="blatt"
        :class="`blatt--${werkzeug}`"
        @pointerdown="unten"
        @pointermove="bewegt"
        @pointerup="oben"
        @pointercancel="oben"
        @pointerleave="radiererPos = null"
        @wheel="rad"
      >
        <svg
          class="flaeche"
          :viewBox="viewBox"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Whiteboard"
        >
          <rect
            :x="sicht.x"
            :y="sicht.y"
            :width="sicht.w"
            :height="sicht.h"
            class="grund"
          />

          <!-- Karopapier -->
          <g v-if="hintergrund === 'karo'" class="netz">
            <line
              v-for="x in karo.xs"
              :key="`x${x}`"
              :x1="x"
              :x2="x"
              :y1="sicht.y"
              :y2="sicht.y + sicht.h"
            />
            <line
              v-for="y in karo.ys"
              :key="`y${y}`"
              :x1="sicht.x"
              :x2="sicht.x + sicht.w"
              :y1="y"
              :y2="y"
            />
          </g>

          <!-- Koordinatensystem -->
          <g v-else-if="hintergrund === 'koordinaten'">
            <g class="netz">
              <line
                v-for="n in koord.xs"
                :key="`x${n}`"
                :x1="MITTE_X + n * KOORD"
                :x2="MITTE_X + n * KOORD"
                :y1="sicht.y"
                :y2="sicht.y + sicht.h"
              />
              <line
                v-for="n in koord.ys"
                :key="`y${n}`"
                :x1="sicht.x"
                :x2="sicht.x + sicht.w"
                :y1="MITTE_Y + n * KOORD"
                :y2="MITTE_Y + n * KOORD"
              />
            </g>
            <g class="achse">
              <line
                :x1="sicht.x"
                :x2="sicht.x + sicht.w - fest(4)"
                :y1="MITTE_Y"
                :y2="MITTE_Y"
              />
              <line
                :x1="MITTE_X"
                :x2="MITTE_X"
                :y1="sicht.y + sicht.h"
                :y2="sicht.y + fest(4)"
              />
              <path
                :d="`M${sicht.x + sicht.w - fest(18)} ${MITTE_Y - fest(7)}L${sicht.x + sicht.w - fest(4)} ${MITTE_Y}L${sicht.x + sicht.w - fest(18)} ${MITTE_Y + fest(7)}`"
              />
              <path
                :d="`M${MITTE_X - fest(7)} ${sicht.y + fest(18)}L${MITTE_X} ${sicht.y + fest(4)}L${MITTE_X + fest(7)} ${sicht.y + fest(18)}`"
              />
            </g>
            <g class="beschriftung" :font-size="fest(14)">
              <text
                v-for="n in koord.xZahlen"
                :key="`lx${n}`"
                :x="MITTE_X + n * KOORD"
                :y="MITTE_Y + fest(19)"
                text-anchor="middle"
              >
                {{ n }}
              </text>
              <text
                v-for="n in koord.yZahlen"
                :key="`ly${n}`"
                :x="MITTE_X - fest(8)"
                :y="MITTE_Y - n * KOORD + fest(5)"
                text-anchor="end"
              >
                {{ n }}
              </text>
              <text
                :x="MITTE_X - fest(8)"
                :y="MITTE_Y + fest(19)"
                text-anchor="end"
              >
                0
              </text>
              <text
                :x="sicht.x + sicht.w - fest(16)"
                :y="MITTE_Y - fest(12)"
                class="beschriftung__achse"
                :font-size="fest(20)"
              >
                x
              </text>
              <text
                :x="MITTE_X + fest(12)"
                :y="sicht.y + fest(22)"
                class="beschriftung__achse"
                :font-size="fest(20)"
              >
                y
              </text>
            </g>
          </g>

          <!-- Zahlenstrahl -->
          <g v-else-if="hintergrund === 'zahlenstrahl'">
            <g class="achse">
              <line
                :x1="STRAHL_START - 40"
                :x2="strahl.ende - fest(4)"
                :y1="MITTE_Y"
                :y2="MITTE_Y"
              />
              <path
                :d="`M${strahl.ende - fest(18)} ${MITTE_Y - fest(8)}L${strahl.ende - fest(4)} ${MITTE_Y}L${strahl.ende - fest(18)} ${MITTE_Y + fest(8)}`"
              />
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
              <text
                v-for="n in strahl.zahlen"
                :key="`t${n}`"
                :x="STRAHL_START + n * STRAHL_SCHRITT"
                :y="MITTE_Y + 18 + fest(24)"
                text-anchor="middle"
              >
                {{ n }}
              </text>
            </g>
          </g>

          <!-- Textmarker liegen unter der Tinte -->
          <g class="marker">
            <path
              v-for="t in marker"
              :key="t.id"
              :d="pfadAus(t.punkte)"
              class="strich"
              :style="{
                stroke: `var(--tafel-${t.farbe})`,
                strokeWidth: strichBreite(t),
              }"
            />
          </g>
          <path
            v-if="laufend?.marker"
            :d="pfadAus(laufend.punkte)"
            class="strich strich--marker-laufend"
            :style="{
              stroke: `var(--tafel-${laufend.farbe})`,
              strokeWidth: strichBreite(laufend),
            }"
          />

          <!-- Stift und Text -->
          <g>
            <template v-for="t in tinte" :key="t.id">
              <path
                v-if="t.art === 'strich'"
                :d="pfadAus(t.punkte)"
                class="strich"
                :style="{
                  stroke: `var(--tafel-${t.farbe})`,
                  strokeWidth: strichBreite(t),
                }"
              />
              <text
                v-else
                :x="t.x"
                :y="t.y"
                class="text"
                :style="{
                  fill: `var(--tafel-${t.farbe})`,
                  fontSize: `${TEXT_GROESSE[t.dicke]}px`,
                }"
              >
                {{ t.text }}
              </text>
            </template>
            <path
              v-if="laufend && !laufend.marker"
              :d="pfadAus(laufend.punkte)"
              class="strich"
              :style="{
                stroke: `var(--tafel-${laufend.farbe})`,
                strokeWidth: strichBreite(laufend),
              }"
            />
          </g>

          <circle
            v-if="werkzeug === 'radierer' && radiererPos"
            :cx="radiererPos[0]"
            :cy="radiererPos[1]"
            :r="radiererRadius"
            class="radierer"
          />
        </svg>

        <!-- Lineal: liegt auf dem Bildschirm, bleibt beim Verschieben liegen -->
        <svg v-if="lineal" class="lineal-ebene" aria-hidden="true">
          <g
            class="lineal"
            :transform="`translate(${lineal.x} ${lineal.y}) rotate(${lineal.winkel})`"
          >
            <rect
              :x="-lineal.laenge / 2"
              :y="-lineal.hoehe / 2"
              :width="lineal.laenge"
              :height="lineal.hoehe"
              rx="8"
              class="lineal__koerper"
            />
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
            <text
              x="0"
              :y="lineal.hoehe / 2 - 14"
              text-anchor="middle"
              class="lineal__winkel"
            >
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
  min-height: 0;
}

.whiteboard--vollbild {
  height: 100vh;
  background: var(--tafel-flaeche);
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

/* Im Vollbild: schmale Leiste, die unten in der Mitte über der Tafel schwebt */
.whiteboard--vollbild .leiste {
  position: absolute;
  bottom: var(--abstand-4);
  left: 50%;
  z-index: 2;
  flex-wrap: nowrap;
  gap: var(--abstand-3);
  max-width: calc(100% - 2 * var(--abstand-4));
  transform: translateX(-50%);
  border-radius: var(--radius-rund);
  padding: var(--abstand-2) var(--abstand-4);
  background: var(--hub-hintergrund);
  box-shadow: var(--tafel-leiste-schatten);
}

.gruppe {
  display: flex;
  gap: var(--abstand-1);
}

.eigenes {
  display: contents;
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
  transition:
    background var(--dauer-kurz),
    border-color var(--dauer-kurz);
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

.farbwahl {
  position: relative;
}

/* Die 10 Farben klappen unter (im Vollbild über) dem Farbknopf auf */
.farben {
  position: absolute;
  top: calc(100% + var(--abstand-2));
  left: 50%;
  z-index: 3;
  display: grid;
  grid-template-columns: repeat(5, var(--tafel-knopf));
  gap: var(--abstand-1);
  padding: var(--abstand-2);
  transform: translateX(-50%);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--hub-hintergrund);
  box-shadow: var(--tafel-leiste-schatten);
}

.whiteboard--vollbild .farben {
  top: auto;
  bottom: calc(100% + var(--abstand-3));
}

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

.zoom {
  min-width: 4.5ch;
  height: var(--tafel-knopf);
  padding: 0 var(--abstand-2);
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--radius);
  background: transparent;
  color: var(--farbe-text-leise);
  font: inherit;
  font-size: var(--text-klein);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  cursor: pointer;
}

.zoom:hover {
  background: var(--farbe-zeile-hover);
  color: var(--farbe-text);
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

.whiteboard--vollbild .frage {
  position: absolute;
  top: var(--abstand-4);
  left: 50%;
  z-index: 2;
  transform: translateX(-50%);
  background: var(--hub-hintergrund);
  box-shadow: var(--tafel-leiste-schatten);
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

.buehne {
  display: grid;
  place-items: center;
}

.whiteboard--vollbild .buehne {
  position: absolute;
  inset: 0;
}

/* Ohne Vollbild: ein Rahmen im Format 16:9, ganz sichtbar unter der Werkzeugleiste */
.blatt {
  position: relative;
  width: min(100%, calc((100dvh - var(--tafel-platz-oben)) * 16 / 9));
  aspect-ratio: 16 / 9;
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
  width: 100%;
  height: 100%;
  aspect-ratio: auto;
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

.strich--marker-laufend {
  opacity: var(--tafel-marker-deckkraft);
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
