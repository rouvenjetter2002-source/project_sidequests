/* Mitmach-Erklärung zu einer Aufgabe von «Terme und Variablen».
   Feste Regel (auch für neue Lektionen): Die Erklärung passt zur Aufgabe.
   1. Karten mit dem Weg, mit den Zahlen und Figuren genau dieser Aufgabe.
   2. Am Ende des Wegs steht die Frage der Aufgabe selbst (dieselbe Antwort).
   3. «Jetzt du»: dieselbe Art Frage mit neuen Zahlen (eine andere Aufgabe derselben Art). */
import { formelFertig, formelStimmt } from './formelUmstellen'
import { hatWortartenErklaerung, wortartenBauart, wortartenKarte, wortartenWeg } from './wortarten'
import { hatWurzelErklaerung, wurzelBauart, wurzelKarte, wurzelWeg } from './wurzelAufgaben'
import { gleichungBauart, gleichungKarte, gleichungWeg, hatGleichungErklaerung } from './gleichungAufgaben'
import { dezimalBauart, dezimalKarte, dezimalWeg, hatDezimalErklaerung } from './dezimalAufgaben'
import { hatTeilerErklaerung, teilerBauart, teilerKarte, teilerWeg } from './teilerAufgaben'
import { hatNegativErklaerung, negativBauart, negativKarte, negativWeg } from './negativAufgaben'
import { flaechenBauart, flaechenKarte, flaechenWeg, hatFlaechenErklaerung } from './flaechenAufgaben'
import { hatWinkelErklaerung, winkelBauart, winkelKarte, winkelWeg } from './winkelAufgaben'
import type { Aufgabe } from './types'
import { hoelzchenAnzahl, hoelzchenZuwachs, type HoelzchenForm } from './hoelzchen'
import { erklaerungZeigt, ohneGleiche, rundenAufgaben } from './gleicheAufgabe'
import { aufgabenPool } from './dummyAufgaben'
import { termStimmt } from './termEingabe'
import { bruchTermStatus, istBruchTerm } from './bruchTerm'
import { lernzielVon } from './lernziele'
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'
import { grundBauart, grundJetztDu, grundWeg, hatGrund1 } from './erklaerungGrund1'
import { grundBauart2, grundWeg2, hatGrund2 } from './erklaerungGrund2'
import { grundBauart3, grundWeg3, hatGrund3 } from './erklaerungGrund3'
import { grundBauart4, grundWeg4, hatGrund4 } from './erklaerungGrund4'
import { grundBauart5, grundWeg5, hatGrund5 } from './erklaerungGrund5'
import { grundBauart6, grundWeg6, hatGrund6 } from './erklaerungGrund6'
import { grundBauart7, grundWeg7, hatGrund7 } from './erklaerungGrund7'
import { dazuWeg } from './erklaerungBruchDazu'
import { bruchBauart1, bruchJetztDu, bruchWeg1, gemischt, hatBruch1 } from './erklaerungBruch1'
import { heftJetztDu } from './erklaerungHeft'
import { BRUCH2_WEGE } from './erklaerungBruch2'
import { BRUCH5_WEGE } from './erklaerungBruch5'
import { KOPF_WEGE, kopfArt } from './erklaerungKopf'
import { TERM_WEGE } from './erklaerungTerm'
import { TERM5_WEGE } from './erklaerungTerm5'
import { gleicherTerm } from './termRechner'
import { ALLTAG_ERKLAERT, alltagWeg } from './erklaerungAlltag'
import { UMFORM_ERKLAERT, umformBauart, umformFrageBild, umformWeg } from './erklaerungUmform'
import { RECHTECK_ERKLAERT, rechteckBauart, rechteckWeg } from './erklaerungRechteck'
import { spielLoesungR, spielTextR } from './rechteckSpiel'
import { spielLoesungU, spielTextU } from './umformSpiel'
import { istKurzerTerm, termGleich } from './termPruefen'
import { spielLoesungA, spielTextA } from './alltagSpiel'
import type { AlltagSpiel, RechteckSpiel, UmformSpiel } from './types'
import { quadratWeg, QUADRAT_VORLAGEN } from './erklaerungQuadrat'

export type { ErkBild, ErkKarte }
/** Wege mit dem gemeinsamen Bildbaustein (Bild und Rechenzeilen) */
/* Die neuen Aufgaben (Kennung «-neu-») haben eigene Wege */
const BRUCH_WEGE = Object.fromEntries(Object.entries({ ...BRUCH2_WEGE, ...BRUCH5_WEGE }).map(([v, weg]) => [v, (a: Aufgabe) => dazuWeg(a) ?? weg(a)]))
export const HEFT_WEGE: Record<string, (a: Aufgabe) => ErkKarte[]> = { ...BRUCH_WEGE, ...TERM_WEGE, ...TERM5_WEGE, ...KOPF_WEGE }
const hatHeft = (a: Aufgabe) => (a.vorlage ?? '') in HEFT_WEGE
export type ErkLernziel = string & {} | 'tv-4-1' | 'tv-4-2' | 'tv-4-3' | 'tv-5-1' | 'tv-6-6' | 'tv-6-7' | 'tv-6-8' | 'tv-6-1' | 'tv-1-1' | 'tv-1-2' | 'tv-3-2' | 'tv-2-4' | 'tv-3-6' | 'tv-3-7' | 'tv-3-8' | 'tv-3-9' | 'grund1-plusminus' | 'grund1-malteilen' | 'grund2-plusminus' | 'grund2-pruefen' | 'grund3-mal' | 'grund3-teilen' | 'grund4-reihenfolge' | 'grund4-klammern' | 'grund5-plan' | 'grund5-alltag' | 'grund6-umkehren' | 'grund6-unbekannt' | 'grund7-nutzen' | 'grund7-begruenden' | 'l1-erkennen' | 'l1-zaehler-nenner' | 'l1-sprechen'
export interface ErkAblauf { lernziel: ErkLernziel; karten: ErkKarte[] }

const DAZU = ['figur-dazu', 'figur-legen', 'figur-zahl']
const REGEL = ['figur-rueckwaerts', 'regel-waehlen', 'zwei-angaben', 'zahlenreihe']
const LEKTION_1 = [...DAZU, ...REGEL, 'term-entwickeln', 'einsetzen']

const hatGrundErklaerung = (a: Aufgabe) => hatGrund1(a) || hatGrund2(a) || hatGrund3(a) || hatGrund4(a) || hatGrund5(a) || hatGrund6(a) || hatGrund7(a)

/** Hat diese Aufgabe eine Erklärung zum Mitmachen? */
export function hatMitmachErklaerung(a: Aufgabe): boolean {
  const v = a.vorlage ?? ''
  return hatWortartenErklaerung(a) || hatWinkelErklaerung(a) || hatFlaechenErklaerung(a) || hatNegativErklaerung(a) || hatTeilerErklaerung(a) || hatDezimalErklaerung(a) || hatGleichungErklaerung(a) || hatWurzelErklaerung(a) || hatGrundErklaerung(a) || hatBruch1(a) || hatHeft(a) || QUADRAT_VORLAGEN.includes(v) || ALLTAG_ERKLAERT.includes(v) || UMFORM_ERKLAERT.includes(v) || RECHTECK_ERKLAERT.includes(v) || (!!a.mitmachen && LEKTION_1.includes(v))
}

const H = (form: HoelzchenForm, n: number) => hoelzchenAnzahl(form, n)
export const termText = (a: number, b: number) => `${a === 1 ? '' : a}n${b > 0 ? `+${b}` : b < 0 ? `−${-b}` : ''}`
const schritte = (k: number) => (k === 1 ? '1 Schritt' : `${k} Schritte`)

/* ═══════ Die Frage der Aufgabe als Karte (Ende des Wegs und «Jetzt du») ═══════ */

/** Genau das Bild, das bei der Aufgabe steht */
export function aufgabenBild(a: Aufgabe): ErkBild | null {
  if (UMFORM_ERKLAERT.includes(a.vorlage ?? '')) return umformFrageBild(a)
  if (a.plaettchenFolge) return { art: 'pfolge', folge: a.plaettchenFolge }
  if (a.folge) return { art: 'hfolge', folge: a.folge, ohneGesucht: !a.zahl }
  if (a.legen) return { art: 'hfolge', folge: { form: a.legen.form, n: a.legen.n, zeige: a.legen.zeige }, ohneGesucht: true }
  if (a.zahl?.reihe) return { art: 'reihe', ...a.zahl.reihe }
  if (a.zahl?.schachtel) return { art: 'schachtel', anzahl: a.zahl.schachtel.anzahl, stifte: a.zahl.schachtel.stifte ?? 0, lose: a.zahl.schachtel.lose, schild: a.zahl.schachtel.schild ?? '' }
  if (a.bild && a.vorlage === 'quadrat-fliesen') return { art: 'quadrat', seiten: [Number(/mit (\d+) Plättchen/.exec(a.bild.alt)?.[1] ?? 2)] }
  return null
}

/** Die richtige Antwort der Aufgabe, so wie eine Karte sie braucht */
export function antwortDer(a: Aufgabe): { art: ErkKarte['art']; richtig: string } {
  if (a.spiel && UMFORM_ERKLAERT.includes(a.vorlage ?? '')) return { art: 'spiel', richtig: spielTextU(a.spiel as UmformSpiel, spielLoesungU(a.spiel as UmformSpiel)) }
  if (a.spiel && RECHTECK_ERKLAERT.includes(a.vorlage ?? '')) return { art: 'spiel', richtig: spielTextR(a.spiel as RechteckSpiel, spielLoesungR(a.spiel as RechteckSpiel)) }
  if (a.spiel && hatWortartenErklaerung(a)) return { art: 'spiel', richtig: a.antworten[a.richtig].text }
  if (a.spiel) return { art: 'spiel', richtig: spielTextA(a.spiel as AlltagSpiel, spielLoesungA(a.spiel as AlltagSpiel)) }
  if (a.legen) return { art: 'zahl', richtig: String(H(a.legen.form, a.legen.n)) }
  if (a.zahl?.term) return { art: 'term', richtig: a.zahl.term.richtig }
  if (a.zahl) return { art: 'zahl', richtig: String(a.zahl.wert) }
  return { art: 'wahl', richtig: a.antworten[a.richtig].text }
}

export function frageKarte(a: Aufgabe, neu = false): ErkKarte {
  const { art, richtig } = antwortDer(a)
  const auftrag = a.legen ? `Wie viele Hölzchen braucht Figur ${a.legen.n}?` : a.frage
  const weg = a.legen ? `Figur ${a.legen.n} braucht ${richtig} Hölzchen.` : a.zahl?.weg ?? a.antworten[a.richtig].feedback ?? `Richtig ist: ${richtig}`
  const tipp = a.hinweise?.[0] ?? 'Gehe wie in den Schritten vorher vor.'
  return {
    titel: neu ? 'Jetzt du' : 'Deine Aufgabe',
    auftrag,
    bild: aufgabenBild(a),
    label: art === 'wahl' || art === 'spiel' ? '' : a.legen ? 'Hölzchen:' : a.zahl?.etikett ?? 'Antwort:',
    art,
    ...(art === 'wahl' ? { wahl: neu ? gemischt(a.antworten.map((x) => x.text), a.id) : a.antworten.map((x) => x.text) } : {}),
    ...(art === 'spiel' ? { spiel: a.spiel as AlltagSpiel } : {}),
    richtig,
    tipp,
    loesung: weg,
    lob: weg,
    ...(neu ? { neu: true } : {}),
  }
}

/* «Dieselbe Art»: gleiche Vorlage, gleiche Schwierigkeit, gleicher Aufbau (Kennung ohne Zahlen und Formen) */
/* Kopfrechnen: gleiche Form der Rechnung, zum Beispiel «7 ⋅ ? = 56» */
const heftArt = (a: Aufgabe) => (a.vorlage ?? '') in KOPF_WEGE ? `${a.vorlage}|${kopfArt(a)}` : `${a.vorlage}|${a.id.replace(/[-_]\d+/g, '').replace(/-(quadrate|dreiecke|treppe|zickzack|rechtecke|sechsecke|winkel)/g, '')}|${/^textaufgabe-\d/.exec(a.id)?.[0] ?? ''}`
const artVon = (a: Aufgabe) => (hatWortartenErklaerung(a) ? wortartenBauart(a) : hatWinkelErklaerung(a) ? winkelBauart(a) : hatFlaechenErklaerung(a) ? flaechenBauart(a) : hatNegativErklaerung(a) ? negativBauart(a) : hatTeilerErklaerung(a) ? teilerBauart(a) : hatDezimalErklaerung(a) ? dezimalBauart(a) : hatGleichungErklaerung(a) ? gleichungBauart(a) : hatWurzelErklaerung(a) ? wurzelBauart(a) : UMFORM_ERKLAERT.includes(a.vorlage ?? '') ? umformBauart(a) : RECHTECK_ERKLAERT.includes(a.vorlage ?? '') ? rechteckBauart(a) : hatHeft(a) ? `${heftArt(a)}|${a.schwierigkeit}` : hatBruch1(a) ? bruchBauart1(a) : hatGrund7(a) ? grundBauart7(a) : hatGrund6(a) ? grundBauart6(a) : hatGrund5(a) ? grundBauart5(a) : hatGrund4(a) ? grundBauart4(a) : hatGrund3(a) ? grundBauart3(a) : hatGrund2(a) ? grundBauart2(a) : hatGrund1(a) ? grundBauart(a) : `${a.vorlage}|${a.schwierigkeit}|${a.id.replace(/quadrate|dreiecke|treppe|zickzack|rechtecke|sechsecke/g, '').replace(/-(eintritt|pizza|sparschwein|velo|klassenkasse|tank|karte|kurs|abo|bad)(?=-)/, '').replace(/-?\d+/g, '').replace(/-+/g, '-').replace(/-$/, '')}`)
let nachArt: Map<string, Aufgabe[]> | null = null
let heftNach: Map<string, Aufgabe[]> | null = null
/** Eine andere Aufgabe derselben Art mit neuen Zahlen (für «Jetzt du») */
export function geschwister(a: Aufgabe): Aufgabe | undefined {
  if (!nachArt) {
    nachArt = new Map()
    for (const x of aufgabenPool) {
      if (!hatMitmachErklaerung(x)) continue
      const l = nachArt.get(artVon(x))
      if (l) l.push(x)
      else nachArt.set(artVon(x), [x])
    }
  }
  let liste = nachArt.get(artVon(a)) ?? []
  /* Gibt es bei dieser Schwierigkeit zu wenige, zählen auch die anderen Schwierigkeiten */
  if (hatHeft(a) && liste.length < 3) {
    if (!heftNach) { heftNach = new Map(); for (const x of aufgabenPool) if (hatHeft(x)) heftNach.set(heftArt(x), [...(heftNach.get(heftArt(x)) ?? []), x]) }
    liste = heftNach.get(heftArt(a)) ?? liste
    /* In manchen Kennungen steckt der ganze Term: Dann zählt jede Aufgabe derselben Vorlage und Schwierigkeit mit gleicher Antwortart */
    if (liste.length < 2) liste = aufgabenPool.filter((x) => x.vorlage === a.vorlage && x.schwierigkeit === a.schwierigkeit && !x.zahl === !a.zahl)
  }
  const i = liste.findIndex((x) => x.id === a.id)
  const meine = antwortDer(a).richtig
  const alle = liste.map((_, k) => liste[(Math.max(i, 0) + 1 + k) % liste.length])
  const neue = ohneGleiche(alle, [a, ...rundenAufgaben()]).filter((x) => !rundenAufgaben().some((r) => r.id === x.id))
  const reihum = neue.length ? neue : alle
  /* Bei Fragen wie «Was geschieht mit dem Zuwachs?» ist die Antwort immer gleich: dann zählt ein anderes Bild */
  return erklaerungZeigt(reihum.find((x) => antwortDer(x).richtig !== meine && x.id !== a.id) ?? reihum.find((x) => x.frage !== a.frage) ?? reihum.find((x) => x.id !== a.id))
}

/* ═══════ Der Weg: Hölzchen (tv-1-1 und tv-1-2) ═══════ */
/** Die gezeigten Figuren und ihr Zuwachs: antippen, wenn zwei nebeneinander stehen; sonst «zusammen, dann pro Schritt» */
function zuwachsWeg(form: HoelzchenForm, zeige: number[], bild: ErkBild | null): ErkKarte[] {
  const z = hoelzchenZuwachs(form)
  const l = [...zeige].sort((x, y) => x - y)
  /* Steht nur eine Figur da, wird sie mit der nächsten verglichen */
  const p = l.length === 1 ? l[0] : l.find((f, i) => l[i + 1] === f + 1)
  if (p !== undefined) {
    return [zahlKarte('Was kommt dazu?', `Vergleiche Figur ${p} und Figur ${p + 1}. Tippe die Hölzchen an, die neu sind.`, 'Neue Hölzchen:', z,
      `Figur ${p} hat ${H(form, p)} Hölzchen, Figur ${p + 1} hat ${H(form, p + 1)}. Zähle nur die neuen.`,
      `${H(form, p + 1)} − ${H(form, p)} = ${z}`, { art: 'figuren', form, figuren: [p, p + 1] }, { tippen: { form, von: p } })]
  }
  const [a, b] = [l[0], l[l.length - 1]]
  const diff = H(form, b) - H(form, a)
  return [
    zahlKarte('Zusammen', `Figur ${a} hat ${H(form, a)} Hölzchen, Figur ${b} hat ${H(form, b)}. Wie viele kommen zusammen dazu?`, 'Zusammen:', diff,
      `Ziehe die kleinere Zahl von der grösseren ab.`, `${H(form, b)} − ${H(form, a)} = ${diff}`, bild),
    zahlKarte('Pro Schritt', `Von Figur ${a} bis Figur ${b} sind es ${schritte(b - a)}. Wie viele Hölzchen kommen bei jedem Schritt dazu?`, 'Neue Hölzchen:', z,
      `Teile die Hölzchen auf die Schritte auf.`, `${diff} : ${b - a} = ${z}`, bild),
  ]
}

function hoelzchenWeg(a: Aufgabe): ErkKarte[] {
  const m = a.mitmachen
  const v = a.vorlage ?? ''
  const bild = aufgabenBild(a)

  if (v === 'zahlenreihe' && a.zahl?.reihe) {
    const { zahlen, luecke, sprung } = a.zahl.reihe
    const i = [...zahlen.keys()].find((k) => k !== luecke && k + 1 !== luecke && k + 1 < zahlen.length) ?? 0
    return [zahlKarte('Ein Sprung', `Wie gross ist der Sprung von ${zahlen[i]} zu ${zahlen[i + 1]}?`, 'Sprung:', sprung,
      `Ziehe die kleinere Zahl von der grösseren ab.`, `${zahlen[i + 1]} − ${zahlen[i]} = ${sprung}`, bild)]
  }

  const form = a.folge?.form ?? a.legen?.form ?? (m?.art === 'folge' ? m.form : undefined)
  if (!form) return []
  /* Ohne Bild stehen die bekannten Figuren im Text: «Figur 2 hat 7 Hölzchen. Figur 4 hat 13 Hölzchen.» */
  const imText = [...a.frage.matchAll(/Figur (\d+) hat \d+/g)].map((t) => Number(t[1]))
  const zeige = a.folge?.zeige ?? a.legen?.zeige ?? imText
  const z = hoelzchenZuwachs(form)
  const weg = zuwachsWeg(form, zeige, bild ?? { art: 'figuren', form, figuren: zeige })
  const q = Math.max(...zeige)
  const n = a.folge?.n ?? a.legen?.n ?? 0

  if (v === 'figur-zahl' || v === 'figur-legen') {
    if (n - q >= 2) {
      weg.push(zahlKarte('Wie viele Schritte?', `Wie viele Schritte sind es von Figur ${q} bis Figur ${n}?`, 'Schritte:', n - q,
        `Zähle: Von Figur ${q} zu Figur ${q + 1} ist es 1 Schritt.`, `${n} − ${q} = ${n - q}`, bild))
    }
  } else if (v === 'figur-rueckwaerts') {
    const ziel = H(form, n)
    const fehlt = ziel - H(form, q)
    if (fehlt > 0) {
      weg.push(zahlKarte('Wie viel fehlt?', `Figur ${q} hat ${H(form, q)} Hölzchen. Gesucht ist die Figur mit ${ziel}. Wie viele fehlen noch?`, 'Es fehlen:', fehlt,
        `Ziehe die Hölzchen von Figur ${q} ab.`, `${ziel} − ${H(form, q)} = ${fehlt}`, bild))
      weg.push(zahlKarte('Wie viele Schritte?', `Jeder Schritt bringt ${z} Hölzchen. Wie viele Schritte sind es?`, 'Schritte:', fehlt / z,
        `Teile die fehlenden Hölzchen durch den Zuwachs.`, `${fehlt} : ${z} = ${fehlt / z}`, bild))
    }
  } else if (v === 'zwei-angaben') {
    const p = Math.min(...zeige)
    const k = Math.abs(n - p)
    weg.push(zahlKarte('Wie viele Schritte?', `Wie viele Schritte sind es von Figur ${p} bis Figur ${n}?`, 'Schritte:', k,
      `Zähle die Schritte zwischen den beiden Nummern.`, `Von Figur ${p} bis Figur ${n}: ${schritte(k)}.`, bild))
  }
  return weg
}

/* ═══════ Der Weg: Terme entwickeln (tv-3-2) ═══════ */
function termWeg(a: Aufgabe): ErkKarte[] {
  const m = a.mitmachen
  if (m?.art !== 'term') return []
  const { a: z, b, form } = m
  const wert = (n: number) => z * n + b
  const bild = aufgabenBild(a)

  /* «Welche Zahlen gehören zu 2n+1?»: hier wird eingesetzt, nicht ein Term gesucht */
  if (a.frage.startsWith('Welche Zahlen gehören')) {
    const t = termText(z, b)
    return [1, 2].map((n) => zahlKarte(`Figur ${n}`, `Setze ${n} für n in ${t} ein. Welche Zahl gehört zu Figur ${n}?`, `Figur ${n}:`, wert(n),
      `${t}: Zuerst ${z} mal ${n}, dann den Rest.`, `${z} ⋅ ${n}${b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}`} = ${wert(n)}`))
  }

  /* Die Figuren, die bei der Aufgabe stehen (im Bild oder im Text), sonst Figur 1 und 2 */
  const imText = /Figur (\d+) hat (\d+), Figur (\d+) hat (\d+)/.exec(a.frage)
  const p = imText ? Number(imText[1]) : a.folge?.zeige[0] ?? 1
  const q = imText ? Number(imText[3]) : a.folge?.zeige[1] ?? p + 1
  const zeigBild: ErkBild = bild ?? (form ? { art: 'figuren', form, figuren: [p, q] } : { art: 'zahlen', zahlen: [wert(p), wert(q)], namen: [`Figur ${p}`, `Figur ${q}`] })
  const zuwachs = q - p === 1
    ? zahlKarte('Der Zuwachs', `Figur ${p} hat ${wert(p)} Hölzchen, Figur ${q} hat ${wert(q)}. Wie viele kommen bei jeder neuen Figur dazu?`, 'Dazu:', z,
      `Ziehe die kleinere Zahl von der grösseren ab.`, `${wert(q)} − ${wert(p)} = ${z}`, zeigBild)
    : zahlKarte('Der Zuwachs', `Figur ${p} hat ${wert(p)} Hölzchen, Figur ${q} hat ${wert(q)}. Das sind ${schritte(q - p)}. Wie viele kommen bei jedem dazu?`, 'Dazu:', z,
      `Ziehe ab und teile durch die Schritte.`, `${wert(q) - wert(p)} : ${q - p} = ${z}`, zeigBild)
  const start = b < 0
    ? zahlKarte('Das Startstück', `Figur ${p} hat ${wert(p)} Hölzchen. ${p === 1 ? 'Ein Block' : `${p} Blöcke`} hätte${p === 1 ? '' : 'n'} aber ${z * p}. Wie viele Hölzchen fehlen?`, 'Fehlen:', -b,
      `Rechne den Unterschied zwischen den beiden Zahlen.`, `${z * p} − ${wert(p)} = ${-b}`, zeigBild)
    : zahlKarte('Das Startstück', `Figur ${p} hat ${wert(p)} Hölzchen. Gehe ${schritte(p)} zurück: Wie viele Hölzchen hätte Figur 0?`, 'Figur 0:', b,
      `Bei jedem Schritt zurück nimmst du weg, was dazugekommen ist.`, `${wert(p)} − ${p === 1 ? z : `${p} ⋅ ${z}`} = ${b}`, zeigBild)
  return [zuwachs, start]
}

/* ═══════ Der Weg: Zahlen einsetzen (tv-2-4): Schachteln mit Stiften ═══════ */
function einsetzenWeg(a: Aufgabe): ErkKarte[] {
  const m = a.mitmachen
  if (m?.art !== 'einsetzen') return []
  const { k, n, r, minus, mitN } = m
  const term = r === 0 ? `${k}n` : `${k}n${mitN ? '+n' : minus ? `−${r}` : `+${r}`}`
  const total = k * n + (r === 0 ? 0 : minus ? -r : r)
  /* Mehr als 6 Schachteln passen nicht ins Bild: dann gibt es nur den Text */
  const zeichne = k <= 6
  const karten = [zahlKarte('Die Schachteln', `In ${term} steht ${k}n für ${k} Schachteln. In jeder liegen n = ${n} Stifte. Wie viele Stifte sind in den Schachteln?`, 'Stifte:', k * n,
    `${k} Schachteln mit je ${n} Stiften.`, `${k} ⋅ ${n} = ${k * n}`, zeichne ? { art: 'schachtel', anzahl: k, stifte: n, verteilen: true, schild: `n = ${n}` } : null)]
  /* Bei Auswahl-Fragen wird der Wert zuerst ausgerechnet, dann die Frage beantwortet */
  if (r !== 0 && !a.zahl) {
    karten.push(zahlKarte(minus ? 'Stifte wegnehmen' : 'Stifte dazulegen',
      mitN ? `Dazu kommen noch n = ${n} lose Stifte. Wie viele sind es zusammen?` : minus ? `Davon werden ${r} weggenommen. Wie viele Stifte bleiben?` : `Dazu ${r === 1 ? 'kommt 1 loser Stift' : `kommen ${r} lose Stifte`}. Wie viele sind es zusammen?`,
      minus ? 'Bleiben:' : 'Zusammen:', total, minus ? `Nimm sie von den Stiften in den Schachteln weg.` : `Zähle sie zu den Stiften in den Schachteln.`, `${k * n} ${minus ? '−' : '+'} ${r} = ${total}`,
      !zeichne ? null : minus ? { art: 'schachtel', anzahl: k, stifte: n, weg: r, schild: `n = ${n}` } : { art: 'schachtel', anzahl: k, stifte: n, lose: r, schild: `n = ${n}` }))
  }
  return karten
}

/** Tipp bei «Deine Aufgabe»: die eigenen Ergebnisse aus den Schritten davor */
function tippAusSchritten(karten: ErkKarte[]): string {
  const label = karten.map((k) => k.label.replace(/:$/, ''))
  const eindeutig = new Set(label).size === label.length
  return `Nimm deine Ergebnisse aus den Schritten: ${karten.map((k, i) => `${eindeutig ? label[i] : k.titel.replace(/\?$/, '')} ${k.richtig.replace('-', '−')}`).join(', ')}.`
}

function weg(a: Aufgabe): ErkKarte[] {
  const v = a.vorlage ?? ''
  if (QUADRAT_VORLAGEN.includes(v)) return quadratWeg(a)
  if (ALLTAG_ERKLAERT.includes(v)) return alltagWeg(a)
  if (UMFORM_ERKLAERT.includes(v)) return umformWeg(a)
  if (RECHTECK_ERKLAERT.includes(v)) return rechteckWeg(a)
  if (v === 'term-entwickeln') return termWeg(a)
  if (v === 'einsetzen') return einsetzenWeg(a)
  return hoelzchenWeg(a)
}

/* Beim Deuten von Termen bleibt der Preisturm bei der Frage stehen, mit allen Zahlen */
const TURM_BLEIBT = ['situation-term', 'situation-bedeutung']
const ohneFrage = (b: ErkBild | null): ErkBild | null => (b?.art === 'turm' ? { ...b, gesucht: undefined } : b)

/** Der Ablauf der Erklärung für diese Aufgabe, oder nichts */
export function erklaerungFuer(a: Aufgabe): ErkAblauf | null {
  if (!hatMitmachErklaerung(a)) return null
  if (hatWortartenErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...wortartenWeg(a), ...(andere ? [wortartenKarte(andere, 'Neue Aufgabe', true)] : [])] }
  }
  if (hatWinkelErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...winkelWeg(a), ...(andere ? [winkelKarte(andere, 'Neue Aufgabe', true)] : [])] }
  }
  if (hatFlaechenErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...flaechenWeg(a), ...(andere ? [flaechenKarte(andere, 'Neue Aufgabe', true)] : [])] }
  }
  if (hatWurzelErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...wurzelWeg(a), ...(andere ? [wurzelKarte(andere, 'Neue Aufgabe', true)] : [])] }
  }
  if (hatGleichungErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...gleichungWeg(a), ...(andere ? [gleichungKarte(andere, 'Neue Aufgabe', true)] : [])] }
  }
  if (hatDezimalErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...dezimalWeg(a), ...(andere ? [dezimalKarte(andere, 'Neue Aufgabe', true)] : [])] }
  }
  if (hatTeilerErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...teilerWeg(a), ...(andere ? [teilerKarte(andere, 'Neue Aufgabe', true)] : [])] }
  }
  if (hatNegativErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...negativWeg(a), ...(andere ? [negativKarte(andere, 'Neue Aufgabe', true)] : [])] }
  }
  if (hatGrundErklaerung(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id as ErkLernziel, karten: [...(hatGrund7(a) ? grundWeg7(a) : hatGrund6(a) ? grundWeg6(a) : hatGrund5(a) ? grundWeg5(a) : hatGrund4(a) ? grundWeg4(a) : hatGrund3(a) ? grundWeg3(a) : hatGrund2(a) ? grundWeg2(a) : grundWeg(a)), ...(andere ? [grundJetztDu(andere)] : [])] }
  }
  if (hatBruch1(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id as ErkLernziel, karten: [...bruchWeg1(a), ...(andere ? [bruchJetztDu(andere)] : [])] }
  }
  if (hatHeft(a)) {
    const andere = geschwister(a)
    return { lernziel: lernzielVon(a.vorlage)?.id ?? '', karten: [...HEFT_WEGE[a.vorlage!](a), ...(andere ? [heftJetztDu(andere, HEFT_WEGE[andere.vorlage!](andere))] : [])] }
  }
  const karten = weg(a)
  const { art, richtig } = antwortDer(a)
  const letzte = karten[karten.length - 1]
  /* Der Weg endet bei der Frage der Aufgabe; steht sie schon da, kommt sie nicht doppelt */
  /* Bei «Terme umformen» kann eine Zahl im Weg zufällig gleich sein wie die Antwort: Die Frage kommt trotzdem */
  const zufall = art === 'zahl' && UMFORM_ERKLAERT.includes(a.vorlage ?? '') && !/vor dem n\?/.test(a.frage)
  if (!letzte || letzte.art !== art || letzte.richtig !== richtig || zufall) karten.push({ ...frageKarte(a), ...(karten.length ? { tipp: tippAusSchritten(karten) } : {}), ...(TURM_BLEIBT.includes(a.vorlage ?? '') ? { bild: ohneFrage(letzte.bild), tipp: a.hinweise?.[1] ?? '' } : {}) })
  else if (!letzte.bild) letzte.bild = aufgabenBild(a)
  const andere = geschwister(a)
  if (andere) karten.push(frageKarte(andere, true))
  return { lernziel: (lernzielVon(a.vorlage)?.id ?? 'tv-1-1') as ErkLernziel, karten }
}

/** Stimmt die Eingabe? Zahlen: Punkt und Komma gelten beide. Terme: Leerzeichen, «*» und das Minuszeichen werden gleich behandelt. */
export function eingabeStimmt(karte: ErkKarte, eingabe: string): boolean {
  if (karte.art === 'wahl' || karte.art === 'mehr' || karte.art === 'spiel' || karte.art === 'bruch') return eingabe === karte.richtig || !!karte.auch?.includes(eingabe)
  if (karte.art === 'term' && karte.richtig.includes('²') && termStimmt(eingabe, karte.richtig)) return true
  if (karte.art === 'term' && /π|^\d+[a-z]²?[a-z]+$/.test(karte.richtig)) return formelStimmt(eingabe, karte.richtig) && formelFertig(eingabe, karte.richtig)
  if (karte.art === 'term' && istBruchTerm(karte.richtig)) return bruchTermStatus(eingabe, karte.richtig) === 'richtig'
  const t = eingabe.trim().replace(/\s+/g, '').replace(/[−–-]/g, '−').replace(/,/g, '.')
  /* Grosse Zahlen auch mit Apostroph: 6'000 */
  if (karte.art === 'zahl') return t.replace(/['’]/g, '').replace('−', '-') === karte.richtig.replace('−', '-') || !!karte.auch?.includes(t.replace(/['’]/g, ''))
  if (t.toLowerCase() === karte.richtig.replace(/\s+/g, '').replace(/-/g, '−').toLowerCase()) return true
  if (karte.art === 'term' && gleicherTerm(t, karte.richtig)) return true
  /* «4+3n» gilt wie «3n+4», aber nur fertig zusammengefasst */
  const v = /[a-z]/.exec(karte.richtig)?.[0]
  if (!v || !t.toLowerCase().includes(v)) return false
  const mitN = (x: string) => x.toLowerCase().replace(new RegExp(v, 'g'), 'n')
  return (v === 'n' || !t.toLowerCase().includes('n')) && istKurzerTerm(mitN(t)) && termGleich(mitN(t), mitN(karte.richtig))
}
