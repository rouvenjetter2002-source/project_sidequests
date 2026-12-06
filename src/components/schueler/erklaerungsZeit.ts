/* Wie lange die Animation einer Erklärungs-Karte dauert. Der Countdown vor «Weiter» ist genau so lang. */
import type { ErklaerungsRechnen, ErklaerungsAddieren, ErklaerungsGleichnenner, ErklaerungsBild, ErklaerungsErweitern, ErklaerungsKette, ErklaerungsMenge, ErklaerungsVergleich, ErklaerungsZahlenstrahl } from '../../api'

/** Zeit pro Teil beim Zählen (Sekunden) */
export const SCHRITT = 0.13
/** Pause vor dem ersten Teil */
export const START = 0.15
/** Wie lange eine Zahl zum Einblenden braucht */
export const EINBLENDEN = 0.25
/** Kürzer wird der Countdown nie, sonst blitzt er nur kurz auf */
export const MINDESTENS = 1.0

/** Wann das letzte Zählen fertig ist (Sekunden ab Kartenwechsel) */
export const endeAlle = (n: number) => START + n * SCHRITT + 0.05
export const endeGefaerbt = (k: number) => START + k * (SCHRITT + 0.05) + 0.05

/** Dauer der Animation dieser Karte in Sekunden */
export function bildDauer(bild: ErklaerungsBild | null): number {
  if (!bild) return MINDESTENS
  const roh =
    bild.phase === 'alle' ? endeAlle(bild.n) + EINBLENDEN : bild.phase === 'gefaerbt' ? endeGefaerbt(bild.k) + EINBLENDEN : bild.phase === 'bruch' ? 0.5 + EINBLENDEN : 0.6
  return Math.max(MINDESTENS, roh)
}

/** Vergleichsbild: Zeit pro gefärbtem Teil (kürzer, wenn viele Teile gezählt werden) */
export const vergleichSchritt = (v: ErklaerungsVergleich) => Math.min(0.15, 2.0 / Math.max(1, v.zahlen.reduce((a, b) => a + b, 0)))
/** Dauer des Vergleichsbilds in Sekunden */
export function vergleichDauer(v: ErklaerungsVergleich): number {
  if (v.ruhig) return MINDESTENS
  const summe = v.zahlen.reduce((a, b) => a + b, 0)
  return Math.max(MINDESTENS, START + summe * vergleichSchritt(v))
}

/** Zahlenstrahl: Zeit pro gezähltem Abschnitt und pro gefärbtem Abschnitt (Sekunden) */
export const ZS_ZAEHLEN = 0.12
export const ZS_FAERBEN = 0.15
/** t1 = Zählen fertig, ende = alles gezeigt */
export function zahlenstrahlTakt(zs: ErklaerungsZahlenstrahl) {
  const t1 = START + zs.n * ZS_ZAEHLEN + 0.3
  const gefaerbt = zs.modus === 'zaehlen' ? 0 : zs.modus === 'rest' ? zs.n : zs.z
  return { t1, ende: t1 + gefaerbt * ZS_FAERBEN }
}
export function zahlenstrahlDauer(zs: ErklaerungsZahlenstrahl): number {
  return zs.ruhig ? MINDESTENS : Math.max(MINDESTENS, zahlenstrahlTakt(zs).ende)
}

/** Mengenbild: Dinge erscheinen, wandern in Gruppen, eine Gruppe leuchtet auf */
export const ME_ERSCHEINEN = 0.05
export function mengeTakt(m: ErklaerungsMenge) {
  const wandern = START + m.n * ME_ERSCHEINEN + 0.6
  const leuchten = wandern + 1.0
  return { wandern, leuchten, ende: leuchten + 0.6 }
}
export function mengeDauer(m: ErklaerungsMenge): number {
  return m.ruhig ? MINDESTENS : Math.max(MINDESTENS, mengeTakt(m).ende)
}

/** Erweitern: Zeit pro Teil beim Teilen (Sekunden) */
export const ER_TEILEN = 0.07
/** Wann die Animation fertig ist (ohne Satz darunter) */
export function erweiternTakt(e: ErklaerungsErweitern) {
  const nn = e.n * e.f
  const kk = e.k * e.f
  /* Beim Kürzen werden zuerst die vielen Teile gezählt, am Ende die wenigen gefärbten */
  const zaehlenN = e.kuerzen ? nn : e.n
  const zaehlenK = e.kuerzen ? e.k : kk
  const ende = e.phase === 'vorher' ? START + zaehlenN * SCHRITT + 0.1 : e.phase === 'teilen' ? START + nn * ER_TEILEN + 0.3 : e.phase === 'faerben' ? START + zaehlenK * (SCHRITT + 0.05) + 0.1 : e.phase === 'bruch' ? 0.4 : e.phase === 'nenner' || e.phase === 'zaehler' ? 0.9 : 0
  return { ende }
}
export function erweiternDauer(e: ErklaerungsErweitern): number {
  return e.phase === 'merke' ? MINDESTENS : Math.max(MINDESTENS, erweiternTakt(e).ende)
}

/** Kürzungs-Kette: Ein Pfeil wird gezeichnet, dann blendet der neue Bruch ein */
export function ketteDauer(k: ErklaerungsKette): number {
  return k.ruhig || k.schritt === 0 ? MINDESTENS : Math.max(MINDESTENS, 0.9)
}

/** Gleicher Nenner (Level 4): Zeit pro Zahl in einer Reihe */
export const GN_CHIP = 0.1
/** treffer = ab wann die erste gleiche Zahl leuchtet, ende = alles gezeigt */
export function gleichnennerTakt(g: ErklaerungsGleichnenner) {
  const liste = g.liste ?? [g.a, g.b]
  const reihen = liste.map((b) => g.kgv / b.n)
  const reihe = g.phase === 'reihe-a' ? reihen[0] : g.phase === 'reihe-b' ? reihen[1] : g.phase === 'reihen' ? Math.max(...reihen) : 0
  const fertigGezaehlt = START + reihe * GN_CHIP + 0.2
  const treffer = g.phase === 'gemeinsam' ? 0.3 : fertigGezaehlt
  const ende =
    g.phase === 'reihe-a' || g.phase === 'reihe-b' ? fertigGezaehlt : g.phase === 'gemeinsam' ? treffer + 0.6 : g.phase === 'reihen' ? treffer + 0.7 : g.phase === 'erweitern' ? 0.4 + liste.length * 0.8 : g.phase === 'vergleich' ? 1.4 + (liste.length - 2) * 0.3 : 0.9
  return { treffer, ende }
}
export function gleichnennerDauer(g: ErklaerungsGleichnenner): number {
  return g.ruhig ? MINDESTENS : Math.max(MINDESTENS, gleichnennerTakt(g).ende)
}

/** Addieren (Level 5): Zeit pro Teil */
export const AD_TEIL = 0.14
/** Zeit, in der sich zuerst alle (weissen) Teile aufbauen, bevor sie sich färben */
export const BAU = 0.6
export function addierenTakt(d: ErklaerungsAddieren) {
  return { ende: addierenTaktRoh(d).ende + (d.phase === 'ergebnis' ? 0 : BAU) }
}
function addierenTaktRoh(d: ErklaerungsAddieren) {
  if (d.passt) {
    const gruppen = d.b > 0 ? d.a / d.b : 1
    return { ende: d.phase === 'zeigen' ? START + d.a * AD_TEIL + 0.3 : d.phase === 'zusammen' ? START + (gruppen - 1) * 0.5 + 0.6 : 0.9 }
  }
  if (d.flaeche) {
    return { ende: d.phase === 'zeigen' ? START + d.a * 0.3 : d.phase === 'zusammen' ? START + d.flaeche.z * 0.3 : d.phase === 'bleibt' ? START + 1.1 + (d.n + d.flaeche.n) * 0.05 : 0.9 }
  }
  if (d.durch) {
    return { ende: d.phase === 'zeigen' ? START + d.a * AD_TEIL + 0.3 : d.phase === 'zusammen' ? (d.a % d.durch !== 0 ? (d.n - 1) * 0.12 + 0.8 : START + (d.durch - 1) * 0.35 + 0.3) : d.phase === 'bleibt' ? START + d.a * AD_TEIL * 3 + 0.8 : 0.9 }
  }
  if (d.mal) {
    return { ende: d.phase === 'zeigen' ? START + d.mal * 0.25 + 0.4 : d.phase === 'zusammen' ? 0.9 + (d.mal - 1) * 0.45 : 0.9 }
  }
  if (d.op === 'minus') return { ende: d.phase === 'zeigen' ? START + d.a * AD_TEIL + 0.3 : d.phase === 'zusammen' ? START + d.b * AD_TEIL * 1.5 + 1.2 : 0.9 }
  const ende = d.phase === 'zeigen' ? START + (d.a + d.b) * AD_TEIL + 0.3 : d.phase === 'zusammen' ? START + (d.a + d.b) * AD_TEIL * 1.3 + 0.7 : 0.9
  return { ende }
}
export function addierenDauer(d: ErklaerungsAddieren): number {
  return d.ruhig ? MINDESTENS : Math.max(MINDESTENS, addierenTakt(d).ende)
}

/** Rechnen mit Brüchen (Level 6): Länge der Animation. Muss zu RechenBild.vue passen. */
export function rechnenDauer(r: ErklaerungsRechnen): number {
  if (r.ruhig) return MINDESTENS
  if (r.szene === 'prozent' && r.a) return 0.5 + r.a.z * 0.012 + 2.2
  if (r.szene === 'woerter' && r.liste) return 1 + r.liste.length * 0.6 + 0.6
  if (r.szene === 'wort') return 2.6
  if (r.szene === 'ausdruck') return 2.6
  if (r.szene === 'umwandeln') return 2.8
  if (r.szene === 'gruppen' && r.a) return 0.5 + Math.floor(r.a.z / r.a.n) * 0.4 + 2.2
  if (r.szene === 'gemischt') return 3.0
  if (r.szene === 'umrechnen') return 3.5
  if (r.szene === 'ganze') return 3.0
  if (r.szene === 'kehr') return 3.5
  return r.kuerzen ? 6.4 : 5.6
}
