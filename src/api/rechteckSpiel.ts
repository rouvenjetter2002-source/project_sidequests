/*
  Handlungs-Aufgaben zu «Rechtecke und Zahlentricks» (Lernziele tv-5-6, tv-5-2, tv-7-7 und tv-7-1).
  Zwölf Typen: Beet abstecken, Terme zu Beeten, Fläche schreiben, Beet teilen, Beet-Tabelle, Rechtecke finden, Terme zum Trick, Trick bauen,
  Gedanken lesen, Gerade oder ungerade, Gegenbeispiel, Beweis Zeile für Zeile. Bis 40 Aufgaben pro Schwierigkeit.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in RechteckSpiel.vue.
*/
import { mische, sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import { istKurzerTerm, klammerFaktor, termGleich, termWert } from './termPruefen'
import { schrittText, standTerm, trickStaende, trickWert, type TrickSchritt } from './trick'
import type { ANB, Aufgabe, RechteckSpiel, Schwierigkeit, Stufe } from './types'
import { umTerm } from './umformSpiel'

export const RECHTECK_VORLAGEN = ['beet-abstecken', 'beet-paare', 'beet-term', 'beet-schnitt', 'beet-tabelle', 'beet-finden', 'trick-terme', 'trick-bauen', 'trick-lesen', 'beweis-koerbe', 'beweis-gegen', 'beweis-zeilen'] as const
export type RechteckVorlage = (typeof RECHTECK_VORLAGEN)[number]
/** Beete im Level 5, Zahlentricks und Beweise im Level 7 */
export const rechteckStufe = (v: RechteckVorlage): Stufe => (v.startsWith('beet-') ? 5 : 7)
type Zufall = Parameters<typeof von>[0]
type Beet = { breit: number; lang: number; kurz: number }
type Art<K extends RechteckSpiel['art']> = Extract<RechteckSpiel, { art: K }>
const wahl = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]

/* ---------- Beete ---------- */
/** So gross ist die Wiese beim Abstecken */
export const WIESE = 6
const laenge = (b: Beet): string => umTerm({ a: b.lang, b: b.kurz })
export const beetFlaeche = (b: Beet): ANB => ({ a: b.breit * b.lang, b: b.breit * b.kurz })
export const beetZaun = (b: Beet): ANB => ({ a: 2 * b.lang, b: 2 * (b.breit + b.kurz) })
const klammer = (b: Beet) => `${b.breit}(${laenge(b)})`
const beetText = (b: Beet) => `${b.breit} m breit und ${laenge(b)} m lang`
/** Gleich viel wert, mit oder ohne n */
const gleichViel = (x: string, soll: string) => (soll.includes('n') ? termGleich(x, soll) : /^\d+$/.test(x.trim()) && Number(x) === Number(soll))
const kurzer = (t: string) => istKurzerTerm(t)

/* ---------- Tabelle ---------- */
/** Was in einem Feld steht: «b» Breite, «l1» Länge, «f1» Fläche */
export function tabelleFeld(s: Art<'rTabelle'>, feld: string): string {
  if (feld === 'b') return String(s.breit)
  const t = s.laengen[Number(feld.slice(1))]
  return feld[0] === 'l' ? umTerm(t) : umTerm({ a: s.breit * t.a, b: s.breit * t.b })
}

/* ---------- Gegenbeispiel ---------- */
type Satz = Art<'rGegen'>['saetze'][number]
const bei = (t: ANB, n: number) => t.a * n + t.b
/** «3n+2 ist immer gerade.» */
export const gegenText = (x: Satz): string => `${umTerm(x.l)} ist immer ${x.art === 'groesser' ? `grösser als ${umTerm(x.r)}` : x.art === 'teilbar' ? `durch ${x.r.b} teilbar` : x.art}.`
const satzStimmt = (x: Satz, n: number): boolean => {
  const w = bei(x.l, n)
  return x.art === 'groesser' ? w > bei(x.r, n) : x.art === 'teilbar' ? w % x.r.b === 0 : (w % 2 === 0) === (x.art === 'gerade')
}
const probe = (x: Satz, n: number): string => (x.art === 'groesser' ? `n = ${n}: links ${bei(x.l, n)}, rechts ${bei(x.r, n)}` : `n = ${n}: ${bei(x.l, n)}`)

/* ---------- Beweis ---------- */
const summeVon = (l: ANB[]): ANB => l.reduce((x, t) => ({ a: x.a + t.a, b: x.b + t.b }), { a: 0, b: 0 })
export const beweisSumme = (s: Art<'rBeweis'>): string => umTerm(summeVon(s.zahlen))
const beweisKlammer = (s: Art<'rBeweis'>): string => { const { a, b } = summeVon(s.zahlen); return `${a}(${umTerm({ a: 1, b: b / a })})` }

/* ---------- Regeln ---------- */
export function spielStartR(s: RechteckSpiel): string[] {
  if (s.art === 'rBeet') return ['1', '0']
  if (s.art === 'rSchnitt') return [String(s.beet.kurz), ...(s.ganz ? [''] : [])]
  if (s.art === 'rFinden') return s.breiten.flatMap((k) => [k ? String(k) : '', ''])
  return spielLoesungR(s).map(() => '')
}
export function spielLoesungR(s: RechteckSpiel): string[] {
  switch (s.art) {
    case 'rBeet': return [String(s.breit), String(s.kurz)]
    case 'rPaare': case 'rTrick': return s.loesung.map(String)
    case 'rTerm': return [s.richtig]
    case 'rSchnitt': return [String(s.stelle), ...(s.ganz ? [umTerm(beetFlaeche(s.beet))] : [])]
    case 'rTabelle': return s.weg.map((f) => tabelleFeld(s, f))
    case 'rFinden': return s.loesung.flatMap((k) => [String(k), umTerm({ a: s.flaeche.a / k, b: s.flaeche.b / k })])
    case 'rGegen': return s.saetze.map((x) => String(x.bei))
    case 'rKette': { const l = trickStaende(s.schritte); return s.weg.map((i) => standTerm(l[i + 1])) }
    case 'rLesen': return s.personen.map((p) => String(p.zahl))
    case 'rKoerbe': return s.terme.map((t) => t.korb)
    case 'rBeweis': return [...(s.summeDa ? [] : [beweisSumme(s)]), beweisKlammer(s), String(summeVon(s.zahlen).a)]
  }
}
export function spielBereitR(s: RechteckSpiel, ein: string[]): boolean {
  if (s.art === 'rBeet') return ein[0] !== '1' || ein[1] !== '0'
  if (s.art === 'rSchnitt') return ein[0] !== String(s.beet.kurz) && ein.every((x) => x.trim() !== '')
  return ein.every((x) => x.trim() !== '')
}
const beetAus = (s: Art<'rBeet'>, ein: string[]): Beet => ({ breit: Number(ein[0]), lang: s.lang, kurz: Number(ein[1]) })
export const KORB_NAME = { g: 'immer gerade', u: 'immer ungerade', m: 'mal\u00a0so, mal\u00a0so' } as const
export function spielTextR(s: RechteckSpiel, ein: string[]): string {
  switch (s.art) {
    case 'rBeet': return beetText(beetAus(s, ein))
    case 'rPaare': return ein.map((x) => (x ? s.karten[Number(x)] : '?')).join(', ')
    case 'rTerm': return ein[0]
    case 'rSchnitt': return `${Number(ein[0]) < 0 ? 'Schnur im Teil mit n' : `rechts ${s.beet.kurz - Number(ein[0])} m`}${s.ganz ? `, ganze Fläche ${ein[1] || '?'}` : ''}`
    case 'rTrick': return ein.map((x) => (x ? schrittText(s.karten[Number(x)]) : '?')).join(' ')
    case 'rKoerbe': return s.terme.map((t, i) => `${t.t}: ${KORB_NAME[ein[i] as 'g'] ?? '?'}`).join('; ')
    case 'rBeweis': { const [k, t] = ein.slice(-2); return `${s.summeDa ? '' : `${ein[0] || '?'} = `}${k || '?'}, durch ${t || '?'} teilbar` }
    case 'rFinden': return s.breiten.map((_, i) => `${ein[2 * i] || '?'} m breit und ${ein[2 * i + 1] || '?'} m lang`).join('; ')
    case 'rGegen': return ein.map((x) => `n = ${x || '?'}`).join(', ')
    default: return ein.map((x) => x || '?').join(', ')
  }
}
const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((): SpielMarke => 'richtig') })
const nein = (ein: string[], rueck: string, falsch: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i): SpielMarke => (falsch.includes(i) ? 'fast' : '')) })
const KAPUTT = 'Das ist noch kein fertiger Term. Schau nach, ob ein Zeichen fehlt oder zu viel ist.'

/** Was heisst eine Anweisung für den Term? */
function kettenTipp(x: TrickSchritt, vorher: string): string {
  const anfang = `Vorher war es ${vorher}. `
  const zwei = /[+−]/.test(vorher)
  if (x.art === 'mal') return !zwei ? `${anfang}Wie viele n sind es, wenn du mal ${x.z} rechnest?` : `${anfang}Beim Malnehmen werden beide Teile mal ${x.z} gerechnet.`
  if (x.art === 'durch') return `${anfang}Teile beide Teile durch ${x.z}.`
  if (x.art === 'weg') return `${anfang}Die gedachte Zahl heisst n. Nimm ein n weg.`
  return `${anfang}Hier ändert sich nur die Zahl ohne n.`
}

/** Stimmt die Eingabe? Wenn nicht: ein Tipp zum Fehler, der die Lösung nicht verrät */
export function pruefeSpielR(s: RechteckSpiel, ein: string[]): SpielPruefung {
  switch (s.art) {
    case 'rBeet': {
      const b = beetAus(s, ein), breit = b.breit === s.breit, lang = b.kurz === s.kurz
      if (breit && lang) return ja(ein)
      if (b.breit === s.kurz && b.kurz === s.breit) return nein(ein, 'Breite und Länge sind vertauscht. Wie viele Reihen braucht es?', [0, 1])
      if (!breit) return nein(ein, `Dein Beet hat ${b.breit === 1 ? '1 Reihe' : `${b.breit} Reihen`}, das gibt ${umTerm({ a: b.breit * b.lang, b: 0 })} im türkisen Teil. Vergleiche mit dem Auftrag.`, [0])
      return nein(ein, `Die Breite stimmt. Der graue Teil hat jetzt ${b.breit * b.kurz} Quadratmeter. Ist das zu viel oder zu wenig?`, [1])
    }
    case 'rPaare': {
      const i = ein.findIndex((x, k) => !termGleich(s.karten[Number(x)], s.karten[s.loesung[k]]))
      if (i < 0) return ja(ein)
      const p = s.plaetze[i]
      return nein(ein, p.beet ? `Schau beim ${i + 1}. Beet zuerst auf die Breite. Sie gilt für die ganze Länge.` : `Schau bei «${p.text}» nochmals hin: Zählst du Seiten zusammen, oder rechnest du Breite mal Länge?`, [i])
    }
    case 'rTerm': {
      const t = ein[0], b = s.beet
      if (termGleich(t, s.richtig)) return ja(ein)
      if (termWert(t, 2) === null) return nein(ein, KAPUTT, [0])
      if (termGleich(t, umTerm({ a: b.breit * b.lang, b: b.kurz }))) return nein(ein, `Die ${b.kurz} m gehören auch zur Länge. Die Breite gilt für die ganze Länge.`, [0])
      if (termGleich(t, umTerm(beetZaun(b))) || termGleich(t, umTerm({ a: b.lang, b: b.breit + b.kurz }))) return nein(ein, 'Du hast Längen zusammengezählt. Für die Fläche rechnest du Breite mal Länge.', [0])
      if (s.form !== 'text' && s.form !== 'bild' && termGleich(t, klammer(b))) return nein(ein, s.form === 'teich' ? 'Das ist die Fläche mit dem Teich. Der Teich gehört nicht dazu.' : 'Das ist erst eines der beiden Beete.', [0])
      if (s.form === 'teich' && termGleich(t, `${klammer(b)}+${s.extra[0]}`)) return nein(ein, 'Der Teich braucht Platz. Wird die Fläche für die Pflanzen grösser oder kleiner?', [0])
      return nein(ein, `Setze n = 2 ein und rechne beide Male: Dein Term ergibt ${String(termWert(t, 2)).replace('-', '−')}. Passt das zum Beet?`, [0])
    }
    case 'rSchnitt': {
      const x = Number(ein[0]), b = s.beet
      if (x !== s.stelle) {
        if (x < 0) return nein(ein, 'Die Schnur liegt mitten im türkisen Teil. Dort weisst du nicht, wie lang die Stücke sind.', [0])
        if (s.seite === 'rechts') return nein(ein, `Rechts von der Schnur sind es jetzt ${b.breit * (b.kurz - x)} Quadratmeter. Das ist ${x > s.stelle ? 'zu wenig' : 'zu viel'}.`, [0])
        return nein(ein, `Links von der Schnur sind es jetzt ${umTerm({ a: b.breit * b.lang, b: b.breit * x })} Quadratmeter. Das ist ${x > s.stelle ? 'zu viel' : 'zu wenig'}.`, [0])
      }
      if (!s.ganz) return ja(ein)
      const f = beetFlaeche(b)
      if (termWert(ein[1], 2) === null) return nein(ein, `Die Schnur liegt richtig. ${KAPUTT}`, [1])
      if (!termGleich(ein[1], umTerm(f))) return nein(ein, `Die Schnur liegt richtig. ${termGleich(ein[1], umTerm({ a: f.a, b: b.kurz })) ? 'Auch der graue Teil hat mehrere Reihen.' : 'Zähle jetzt beide Teile zusammen.'}`, [1])
      return kurzer(ein[1]) ? ja(ein) : nein(ein, 'Die Schnur liegt richtig. Dein Term stimmt auch, aber schreibe ihn kurz und ohne Klammer.', [1])
    }
    case 'rTabelle': {
      const i = s.weg.findIndex((f, k) => !gleichViel(ein[k], tabelleFeld(s, f)))
      if (i < 0) return ja(ein)
      const f = s.weg[i]
      if (f === 'b') return nein(ein, 'Die Breite gilt für alle Teile. Suche einen Teil, von dem du Länge und Fläche kennst.', [i])
      if (f[0] === 'l') return nein(ein, `Die Breite mal diese Länge muss ${tabelleFeld(s, `f${f[1]}`)} ergeben.`, [i])
      return nein(ein, `Diese Fläche ist Breite mal Länge. Die Länge ist hier ${s.weg.includes(`l${f[1]}`) ? 'oben über der Fläche' : tabelleFeld(s, `l${f[1]}`)}.`, [i])
    }
    case 'rFinden': {
      const f = umTerm(s.flaeche)
      for (let i = 0; i < s.breiten.length; i++) {
        const k = Number(ein[2 * i]), t = ein[2 * i + 1]
        if (termWert(t, 2) === null) return nein(ein, KAPUTT, [2 * i + 1])
        if (k < 2) return nein(ein, 'Nimm für die Breite eine Zahl ab 2.', [2 * i])
        if (s.flaeche.a % k || s.flaeche.b % k) return nein(ein, `Die Breite ${k} geht nicht auf. Sie muss in ${umTerm({ a: s.flaeche.a, b: 0 })} und in ${s.flaeche.b} stecken.`, [2 * i])
        if (!termGleich(`${k}(${t})`, f)) return nein(ein, `Breite ${k} mal Länge ${t} ergibt nicht ${f}. Teile beide Teile der Fläche durch ${k}.`, [2 * i + 1])
        if (ein.slice(0, 2 * i).some((x, j) => j % 2 === 0 && Number(x) === k)) return nein(ein, 'Dieses Rechteck hast du schon. Suche ein anderes.', [2 * i])
      }
      return ja(ein)
    }
    case 'rGegen': {
      const i = s.saetze.findIndex((x, k) => Number(ein[k]) < 1 || satzStimmt(x, Number(ein[k])))
      if (i < 0) return ja(ein)
      const n = Number(ein[i])
      return nein(ein, n < 1 ? 'Nimm für n eine Zahl ab 1.' : `${probe(s.saetze[i], n)}. Hier stimmt der Satz noch. Probiere eine ${s.saetze[i].art === 'groesser' ? 'viel grössere' : 'andere'} Zahl.`, [i])
    }
    case 'rKette': {
      const l = trickStaende(s.schritte)
      const i = s.weg.findIndex((z, k) => !gleichViel(ein[k], standTerm(l[z + 1])))
      if (i < 0) return ja(ein)
      const zeile = s.weg[i]
      return nein(ein, termWert(ein[i], 2) === null ? KAPUTT : `Zeile ${zeile + 1}: ${kettenTipp(s.schritte[zeile], standTerm(l[zeile]))}`, [i])
    }
    case 'rTrick': {
      const l = trickStaende(ein.map((x) => s.karten[Number(x)])), e = l[l.length - 1]
      if (e.a === s.ziel.a && e.b === s.ziel.b) return ja(ein)
      const [e1, e2] = [trickWert(e, 10), trickWert(e, 20)]
      return nein(ein, `Probiere deinen Trick aus: Aus 10 wird ${String(e1).replace('-', '−')}, aus 20 wird ${String(e2).replace('-', '−')}. Das passt noch nicht.`, [])
    }
    case 'rLesen': {
      const l = trickStaende(s.schritte), e = l[l.length - 1]
      const i = s.personen.findIndex((p, k) => Number(ein[k]) !== p.zahl)
      if (i < 0) return ja(ein)
      return nein(ein, `Prüfe mit dem Trick: Aus ${ein[i]} wird am Schluss ${String(trickWert(e, Number(ein[i]))).replace('-', '−')}, ${s.personen[i].name} hat aber ${trickWert(e, s.personen[i].zahl)}.`, [i])
    }
    case 'rKoerbe': {
      const i = s.terme.findIndex((t, k) => t.korb !== ein[k])
      if (i < 0) return ja(ein)
      const t = s.terme[i].t, w = [2, 3].map((n) => termWert(t, n))
      return nein(ein, s.terme[i].korb === 'm' ? `Probiere bei ${t} eine gerade und eine ungerade Zahl für n aus.` : `Setze bei ${t} ein: n = 2 ergibt ${w[0]}, n = 3 ergibt ${w[1]}. Was fällt dir auf?`, [i])
    }
    case 'rBeweis': {
      const v = s.summeDa ? 0 : 1, { a } = summeVon(s.zahlen), summe = beweisSumme(s)
      if (v && !termGleich(ein[0], summe)) return nein(ein, termWert(ein[0], 2) === null ? KAPUTT : `Bei der Summe stimmt etwas nicht. Zähle zuerst die n (${s.zahlen.length} Zahlen), dann die Zahlen ohne n.`, [0])
      if (v && !kurzer(ein[0])) return nein(ein, 'Die Summe stimmt. Schreibe sie noch kürzer.', [0])
      if (!termGleich(ein[v], summe)) return nein(ein, `Löse deine Klammer wieder auf. Kommt ${summe} heraus?`, [v])
      if (klammerFaktor(ein[v]) !== a) return nein(ein, klammerFaktor(ein[v]) === null ? 'Schreibe die Summe als Zahl mal Klammer.' : 'Es geht noch eine grössere Zahl vor der Klammer.', [v])
      if (Number(ein[v + 1]) !== a) return nein(ein, 'Die Klammer stimmt. Schau auf die Zahl davor: Durch welche Zahl kannst du sicher teilen?', [v + 1])
      return ja(ein)
    }
  }
}

/* ---------- Die Aufgaben würfeln ---------- */
const PERSONEN = ['Lena', 'Noah', 'Mia', 'Luca', 'Elif', 'Ben', 'Sara', 'Tim', 'Nora', 'Leo']
function nurEinmal(wurf: (z: Zufall, i: number) => RechteckSpiel | null, kern: (s: RechteckSpiel) => string) {
  const da = new Set<string>()
  return (z: Zufall, i: number) => { const s = wurf(z, i); if (!s) return null; const k = kern(s); if (da.has(k)) return null; da.add(k); return s }
}
/** Trick, der am Schluss einen einfachen Term ergibt */
const P = (z: number): TrickSchritt => ({ art: 'plus', z }), M = (z: number): TrickSchritt => ({ art: 'minus', z }), X = (z: number): TrickSchritt => ({ art: 'mal', z }), D = (z: number): TrickSchritt => ({ art: 'durch', z }), WEG: TrickSchritt = { art: 'weg' }
const verschieden = (l: string[]) => new Set(l).size === l.length

const ERZEUGER: Record<RechteckVorlage, (s: Schwierigkeit) => RechteckSpiel[]> = {
  'beet-abstecken': (s) => sammle<RechteckSpiel>(5610 + s, (z) => {
    const b: Beet = { breit: von(z, 2, WIESE), lang: s === 3 ? 2 : 1, kurz: von(z, 1, s === 3 ? WIESE - 1 : WIESE) }
    return { art: 'rBeet', term: s === 1 ? klammer(b) : umTerm(beetFlaeche(b)), ...b }
  }, 4000),
  'beet-paare': (s) => sammle<RechteckSpiel>(5620 + s, nurEinmal((z) => {
    const x = von(z, 2, s === 1 ? 5 : 8), y = von(z, 1, s === 1 ? 5 : 8)
    if (x === y) return null
    if (s === 1) {
      /* Gleiche Zahlen, anders verteilt */
      const beete = mische(z, [{ breit: x, lang: 1, kurz: y }, y > 1 ? { breit: y, lang: 1, kurz: x } : { breit: x + 1, lang: 1, kurz: y }, { breit: x, lang: 1, kurz: y + 1 }])
      const gut = beete.map(klammer), extra = umTerm({ a: x, b: y })
      if (!verschieden(gut)) return null
      const karten = mische(z, [...gut, extra])
      return { art: 'rPaare', plaetze: beete.map((beet, i) => ({ text: `Beet ${i + 1}`, beet })), karten, loesung: gut.map((t) => karten.indexOf(t)) }
    }
    const b: Beet = { breit: x, lang: s === 3 ? von(z, 1, 2) : 1, kurz: y }, c: Beet = { breit: y === 1 ? x + 2 : y, lang: b.lang, kurz: x }
    const orte = s === 2 ? [b] : [b, c]
    const plaetze = orte.flatMap((o) => [{ text: `Fläche: ${beetText(o)}`, t: s === 2 ? klammer(o) : umTerm(beetFlaeche(o)) }, { text: `Zaun rundherum: ${beetText(o)}`, t: umTerm(beetZaun(o)) }])
    if (s === 2) plaetze.push({ text: `Fläche: ${x} m breit und n m lang, dazu ${y} m² Weg`, t: umTerm({ a: x, b: y }) })
    const extra = s === 2 ? [umTerm({ a: 1, b: x + y })] : [umTerm({ a: b.breit * b.lang, b: b.kurz })]
    /* Zwei gleiche Zäune wären nicht zu unterscheiden */
    const da = plaetze.map((p) => p.t)
    if (s === 3 && termGleich(da[1], da[3])) { plaetze.pop(); da.pop() }
    const terme = [...da, ...extra]
    if (terme.some((t, i) => terme.some((u, k) => k < i && termGleich(t, u)))) return null
    const reihe = mische(z, plaetze), karten = mische(z, terme)
    return { art: 'rPaare', plaetze: reihe.map(({ text }) => ({ text })), karten, loesung: reihe.map((p) => karten.indexOf(p.t)) }
  }, (x) => (x.art === 'rPaare' ? [...x.karten].sort().join() : '')), 3000),
  'beet-term': (s) => sammle<RechteckSpiel>(5630 + s, (z, i) => {
    const beet: Beet = { breit: von(z, 2, s === 1 ? 6 : 9), lang: s === 2 ? von(z, 1, 3) : 1, kurz: von(z, 2, s === 1 ? 6 : 9) }
    if (beet.breit === beet.kurz) return null
    if (s === 1) return { art: 'rTerm', form: 'bild', beet, extra: [], richtig: klammer(beet) }
    if (s === 2 && i % 3 < 2) return { art: 'rTerm', form: 'text', beet, extra: [], richtig: klammer(beet) }
    if (s === 2) { const f = beetFlaeche(beet); return { art: 'rTerm', form: 'zwei', beet, extra: [], richtig: umTerm({ a: 2 * f.a, b: 2 * f.b }) } }
    if (i % 2) { const teich = von(z, 2, 9); return teich < beet.breit * beet.kurz ? { art: 'rTerm', form: 'teich', beet, extra: [teich], richtig: umTerm({ a: beet.breit, b: beet.breit * beet.kurz - teich }) } : null }
    const [k, l] = [von(z, 2, 6), von(z, 2, 6)]
    return k === l ? null : { art: 'rTerm', form: 'neben', beet, extra: [k, l], richtig: umTerm({ a: beet.breit, b: beet.breit * beet.kurz + k * l }) }
  }),
  'beet-schnitt': (s) => sammle<RechteckSpiel>(5210 + s, (z) => {
    const beet: Beet = { breit: von(z, 2, 5), lang: s === 3 ? von(z, 1, 2) : 1, kurz: von(z, 3, 6) }
    if (beet.lang === 2 && beet.kurz > 5) return null
    return { art: 'rSchnitt', beet, seite: s === 1 ? 'rechts' : s === 2 ? 'links' : wahl(z, ['links', 'rechts'] as const), stelle: von(z, 1, beet.kurz - 1), ganz: s === 3 }
  }),
  'beet-tabelle': (s) => sammle<RechteckSpiel>(5220 + s, (z) => {
    const breit = von(z, s === 1 ? 2 : 3, s === 1 ? 6 : 9), y = von(z, 2, s === 1 ? 7 : 9), y2 = von(z, 2, 9)
    if (breit === y || y === y2 || breit === y2) return null
    if (s === 1) return { art: 'rTabelle', breit, laengen: [{ a: 1, b: 0 }, { a: 0, b: y }], weg: ['f0', 'f1'] }
    const a = s === 3 ? von(z, 2, 4) : von(z, 1, 3)
    if (s === 2) return { art: 'rTabelle', breit, laengen: [{ a, b: 0 }, { a: 0, b: y }], weg: ['l1', 'f0'] }
    /* Die Breite findet man nur über den mittleren Teil */
    return { art: 'rTabelle', breit, laengen: [{ a, b: 0 }, { a: 0, b: y }, { a: 0, b: y2 }], weg: ['b', 'l0', 'l2'] }
  }),
  'beet-finden': (s) => sammle<RechteckSpiel>(5230 + s, (z) => {
    const g = wahl(z, s === 1 ? [4, 6, 8, 9, 10] : s === 2 ? [6, 8, 10, 12, 14, 15] : [8, 12, 16, 18, 20, 24]), a = g * von(z, 1, s === 1 ? 1 : 2), b = g * von(z, 1, s === 3 ? 3 : 5)
    if (a === b) return null
    const teiler = Array.from({ length: g - 1 }, (_, i) => i + 2).filter((k) => a % k === 0 && b % k === 0)
    const loesung = mische(z, teiler).slice(0, s === 3 ? 3 : 2).sort((x, y) => x - y)
    if (loesung.length < (s === 3 ? 3 : 2)) return null
    return { art: 'rFinden', flaeche: { a, b }, breiten: loesung.map((k, i) => (s === 1 || (s === 2 && i === 0) ? k : null)), loesung }
  }, 4000),
  'trick-terme': (s) => sammle<RechteckSpiel>(7710 + s, (z) => {
    const c = von(z, 2, s === 1 ? 6 : 9), k = von(z, 2, s === 1 ? 3 : 5)
    if (s === 1) { const w = von(z, 1, c * k - 1); return { art: 'rKette', schritte: [P(c), X(k), M(w)], weg: [1, 2] } }
    const d = von(z, 1, c - 1)
    if (s === 2) return { art: 'rKette', schritte: [P(c), X(k), M(k * d), D(k)], weg: [1, 2, 3] }
    const v = von(z, 2, 3)
    return { art: 'rKette', schritte: [X(v), P(v * c), D(v), X(k), M(k * d)], weg: [0, 1, 2, 3, 4] }
  }),
  'trick-bauen': (s) => sammle<RechteckSpiel>(7720 + s, nurEinmal((z) => {
    const k = von(z, 2, s === 1 ? 4 : 5), c = von(z, 2, s === 1 ? 6 : 8)
    const d = von(z, 1, c - 1)
    const gut = s === 1 ? [X(k), P(k * c), D(k)] : s === 2 ? [P(c), X(k), M(k * c), D(k)] : [P(c), X(k), M(k * d), D(k), WEG]
    const ziel = s === 1 ? { a: 1, b: c } : s === 2 ? { a: 1, b: 0 } : { a: 0, b: c - d }
    const reihe = mische(z, [...gut.map((x, nr) => ({ x, nr })), ...(s === 1 ? [] : [{ x: M(s === 2 ? c + 1 : k * d + 1), nr: -1 }])])
    if (reihe.slice(0, gut.length).every((r, i) => r.nr === i)) return null
    return { art: 'rTrick', ziel, karten: reihe.map((r) => r.x), plaetze: gut.length, loesung: gut.map((_, nr) => reihe.findIndex((r) => r.nr === nr)) }
  }, (x) => (x.art === 'rTrick' ? x.loesung.map((i) => schrittText(x.karten[i])).join() : '')), 3000),
  'trick-lesen': (s) => sammle<RechteckSpiel>(7730 + s, (z) => {
    const c = von(z, 2, 9), k = von(z, 2, s === 1 ? 3 : 5), d = von(z, 1, c - 1)
    const schritte = s === 1 ? [X(k), P(k * c), D(k)] : s === 2 ? [P(c), X(k), M(k * d), D(k)] : [P(c), X(k), M(von(z, 1, c * k - 1))]
    const zahlen = mische(z, Array.from({ length: s === 3 ? 12 : 30 }, (_, i) => i + 3)).slice(0, s === 1 ? 2 : 3)
    const namen = mische(z, PERSONEN)
    return { art: 'rLesen', schritte, personen: zahlen.map((zahl, i) => ({ name: namen[i], zahl })) }
  }),
  'beweis-koerbe': (s) => sammle<RechteckSpiel>(7110 + s, (z) => {
    const g = 2 * von(z, 1, 4), u = 2 * von(z, 1, 4) + 1, gn = 2 * von(z, 1, 3), un = 2 * von(z, 1, 2) + 1
    const T = (a: number, b: number) => umTerm({ a, b })
    const eine = (korb: 'g' | 'u' | 'm') => {
      const l = korb === 'g' ? [T(gn, 0), T(gn, g), ...(s > 1 ? [`${gn}(n+${u})`] : []), ...(s > 2 ? [`n+n+${g}`, `${un}n+n+${g}`] : [])]
        : korb === 'u' ? [T(gn, 1), T(gn, u), ...(s > 1 ? [`${gn}(n+${g})+1`] : []), ...(s > 2 ? [`n+(n+${u})`, `${un}n+${u}+n`] : [])]
          : [T(1, s === 1 ? 1 : u), T(1, g), ...(s > 1 ? [T(un, u), T(un, g)] : []), ...(s > 2 ? [`${un}(n+${u})`, `n+${gn}n+${g}`] : [])]
      return { t: wahl(z, s === 3 ? l.slice(1) : l), korb }
    }
    const alle = ['g', 'u', 'm'] as const
    const terme = mische(z, [...alle, ...mische(z, [...alle]).slice(0, s - 1)]).map(eine)
    return verschieden(terme.map((t) => t.t)) ? { art: 'rKoerbe', terme } : null
  }),
  'beweis-gegen': (s) => sammle<RechteckSpiel>(7130 + s, (z) => {
    const eine = (art: Satz['art']): Satz | null => {
      const a = von(z, 2, 6), b = von(z, 1, 9)
      const x: Satz = art === 'groesser' ? { art, l: { a: 1, b: von(z, s === 1 ? 3 : 8, s === 1 ? 9 : 30) }, r: { a: von(z, 2, s === 1 ? 2 : 4), b: 0 }, bei: 0 }
        : art === 'teilbar' ? { art, l: { a, b }, r: { a: 0, b: von(z, 3, s === 1 ? 5 : 9) }, bei: 0 } : { art, l: { a: 2 * von(z, 0, 3) + 1, b }, r: { a: 0, b: 0 }, bei: 0 }
      const stimmt = Array.from({ length: 40 }, (_, i) => satzStimmt(x, i + 1))
      x.bei = stimmt.indexOf(false) + 1
      /* Bei n = 1 soll der Satz noch stimmen, sonst ist es zu einfach */
      return x.bei > 1 && stimmt.includes(true) ? x : null
    }
    const arten = mische(z, ['groesser', 'teilbar', 'gerade', 'ungerade'] as const).slice(0, s)
    const saetze = arten.map(eine)
    return saetze.every((x) => x !== null) ? { art: 'rGegen', saetze } : null
  }, 9000),
  'beweis-zeilen': (s) => sammle<RechteckSpiel>(7120 + s, (z) => {
    const m = s === 1 ? 3 : s === 2 ? wahl(z, [3, 5]) : wahl(z, [3, 4, 5]), a = s === 3 ? von(z, 1, 2) : 1
    const d = von(z, 1, s === 1 ? 4 : 3) * (s === 3 && (a === 2 || m === 4) ? 2 : 1), start = von(z, 0, 3) * a
    const zahlen = Array.from({ length: m }, (_, i) => ({ a, b: start + i * d }))
    const x = summeVon(zahlen)
    return x.b > 0 && x.b % x.a === 0 ? { art: 'rBeweis', zahlen, summeDa: s === 1 } : null
  }, 4000),
}

/** Frage, Rechenweg und drei Hinweise (der erste ohne Zahl, der dritte höchstens mit dem ersten Rechenschritt) */
function texte(s: RechteckSpiel): { frage: string; weg: string; hinweise: string[] } {
  const l = spielLoesungR(s)
  switch (s.art) {
    case 'rBeet': {
      const auf = s.term.includes('(')
      return {
        frage: `Stecke ein Beet mit der Fläche ${s.term} Quadratmeter ab. Ziehe am gelben Griff.`,
        weg: `${s.breit} Reihen, jede ${laenge(s)} m lang: ${klammer(s)}${auf ? '' : ` = ${s.term}`}.`,
        hinweise: auf
          ? ['Welche Zahl im Term sagt, wie viele Reihen es sind?', 'Vor der Klammer steht die Breite, in der Klammer die ganze Länge.', 'Ziehe den Griff zuerst nach unten, bis die Breite stimmt.']
          : ['Welcher Teil der Fläche ist türkis, welcher grau?', 'Der Teil mit n verrät dir die Anzahl Reihen. Danach suchst du die Länge des grauen Teils.', s.lang === 1 ? 'In jeder Reihe liegt oben ein n. Wie viele n brauchst du?' : `In jeder Reihe liegen 2n. Wie viele Reihen ergeben ${umTerm({ a: s.breit * 2, b: 0 })}?`],
      }
    }
    case 'rPaare': {
      const bild = !!s.plaetze[0].beet
      return {
        frage: bild ? 'Welcher Term gibt die Fläche an? Lege zu jedem Beet die passende Karte. Eine Karte bleibt übrig.' : 'Welcher Term passt wozu? Lege die Karten an den richtigen Platz. Eine Karte bleibt übrig.',
        weg: s.plaetze.map((p, i) => `${p.text}: ${s.karten[s.loesung[i]]}`).join('. ') + '.',
        hinweise: bild
          ? ['Wie rechnest du die Fläche eines Rechtecks aus?', 'Die Breite steht vor der Klammer. Die ganze Länge steht in der Klammer.', 'Beginne mit dem Beet, das am meisten Reihen hat.']
          : ['Wo rechnest du mal, und wo zählst du Seiten zusammen?', 'Für die Fläche rechnest du Breite mal Länge. Für den Zaun zählst du alle vier Seiten zusammen.', 'Beginne mit einem Zaun: Die Länge kommt zweimal vor, die Breite auch.'],
      }
    }
    case 'rTerm': {
      const b = s.beet, [k, m] = s.extra
      const frage = {
        bild: 'Schreibe die Fläche dieses Beets als Term.',
        text: `Ein Beet ist ${beetText(b)}. Schreibe seine Fläche als Term.`,
        zwei: `Zwei Beete sind gleich gross. Jedes ist ${beetText(b)}. Schreibe die Fläche von beiden zusammen als Term.`,
        teich: `Ein Garten ist ${beetText(b)}. Darin liegt ein Teich von ${k} m². Schreibe die Fläche ohne den Teich als Term.`,
        neben: `Ein Beet ist ${beetText(b)}. Daneben liegt ein zweites Beet: ${k} m breit und ${m} m lang. Schreibe die Fläche von beiden zusammen als Term.`,
      }[s.form]
      const f = klammer(b), aus = umTerm(beetFlaeche(b))
      return {
        frage,
        weg: s.form === 'bild' || s.form === 'text' ? `Breite mal Länge: ${f} = ${aus}. Beide Schreibweisen stimmen.` : s.form === 'zwei' ? `Ein Beet: ${f} = ${aus}. Zwei Beete: 2(${aus}) = ${s.richtig}.` : s.form === 'teich' ? `Der ganze Garten: ${f} = ${aus}. Ohne den Teich: ${aus}−${k} = ${s.richtig}.` : `Das erste Beet: ${f} = ${aus}. Das zweite: ${k} ⋅ ${m} = ${k * m}. Zusammen: ${s.richtig}.`,
        hinweise: ['Wie rechnest du die Fläche eines Rechtecks aus?', 'Breite mal Länge: Besteht die Länge aus zwei Teilen, kommt sie in eine Klammer.', s.form === 'bild' || s.form === 'text' ? `Die Breite ist ${b.breit}. Sie steht vor der Klammer.` : s.form === 'zwei' ? 'Schreibe zuerst die Fläche von einem Beet auf. Nimm sie dann doppelt.' : s.form === 'teich' ? 'Schreibe zuerst die Fläche des ganzen Gartens auf. Zähle dann den Teich weg.' : `Rechne zuerst das zweite Beet aus: ${k} ⋅ ${m}.`],
      }
    }
    case 'rSchnitt': {
      const b = s.beet, links = umTerm({ a: b.breit * b.lang, b: b.breit * s.stelle }), rechts = b.breit * (b.kurz - s.stelle)
      return {
        frage: `Teile das Beet mit der Schnur. ${s.seite === 'rechts' ? `Der rechte Teil soll ${rechts} m² gross sein.` : `Der linke Teil soll ${links} m² gross sein.`}${s.ganz ? ' Schreibe danach die ganze Fläche ohne Klammer.' : ''}`,
        weg: `Links ${links}, rechts ${b.breit} ⋅ ${b.kurz - s.stelle} = ${rechts}. Zusammen ${umTerm(beetFlaeche(b))}.`,
        hinweise: ['Wie viele Reihen hat jeder Teil?', 'Jeder Meter weiter nach rechts oder links ändert die Fläche um eine ganze Spalte.', `Eine Spalte hat ${b.breit} Felder. Wie viele Spalten ${s.seite === 'rechts' ? 'braucht der rechte Teil' : 'mit einzelnen Feldern braucht der linke Teil'}?`],
      }
    }
    case 'rTabelle': return {
      frage: `Ein Rechteck ist in ${s.laengen.length === 2 ? 'zwei' : 'drei'} Teile geteilt. Links steht die Breite, oben stehen die Längen, in den Feldern die Flächen. Was fehlt?`,
      weg: `Die Breite ist ${s.breit}. ` + s.laengen.map((t, i) => (t.a ? `Länge ${umTerm(t)}: Die Fläche ist ${tabelleFeld(s, `f${i}`)}` : `${s.breit} ⋅ ${t.b} = ${tabelleFeld(s, `f${i}`)}`)).join('. ') + '.',
      hinweise: ['Wie hängen Breite, Länge und Fläche zusammen?', 'Breite mal Länge gibt die Fläche. Fehlt eine Seite, teilst du die Fläche durch die andere.', s.weg[0] === 'b' ? `Beginne beim mittleren Teil: ${tabelleFeld(s, 'f1')} ÷ ${tabelleFeld(s, 'l1')}.` : s.weg[0] === 'l1' ? `Rechne ${tabelleFeld(s, 'f1')} ÷ ${s.breit}.` : `Beginne rechts: ${s.breit} ⋅ ${tabelleFeld(s, 'l1')}.`],
    }
    case 'rFinden': {
      const f = umTerm(s.flaeche), g = s.loesung[0]
      return {
        frage: s.breiten.every((k) => k) ? `Zwei Rechtecke haben dieselbe Fläche ${f}. Ihre Breiten kennst du. Wie lang sind sie?` : `Ein Rechteck hat die Fläche ${f}. Es gibt mehrere solche Rechtecke. Finde ${s.breiten.length === 3 ? 'drei verschiedene' : 'zwei davon'}.${s.breiten.includes(null) ? ' Nimm für jede Breite eine Zahl ab 2.' : ''}`,
        weg: `${s.breiten.includes(null) ? 'Zum Beispiel: ' : ''}${s.loesung.map((k) => `${k}(${umTerm({ a: s.flaeche.a / k, b: s.flaeche.b / k })})`).join(' und ')}. Alle ergeben ${f}.`,
        hinweise: ['Wie findest du die Länge, wenn du die Fläche und die Breite kennst?', 'Die Breite muss in beiden Teilen der Fläche stecken. Die Länge ist die Fläche geteilt durch die Breite.', s.breiten[0] ? `Teile zuerst ${umTerm({ a: s.flaeche.a, b: 0 })} durch ${g}. Mach danach dasselbe mit ${s.flaeche.b}.` : `Suche Zahlen, durch die du ${s.flaeche.a} und ${s.flaeche.b} teilen kannst.`],
      }
    }
    case 'rGegen': return {
      frage: s.saetze.length === 1 ? 'Dieser Satz stimmt nicht für jede Zahl. Finde eine Zahl für n, bei der er falsch ist.' : 'Diese Sätze stimmen nicht für jede Zahl. Finde zu jedem Satz eine Zahl für n, bei der er falsch ist.',
      weg: `Zum Beispiel: ${s.saetze.map((x) => `Bei n = ${x.bei} ist ${umTerm(x.l)} = ${bei(x.l, x.bei)}${x.art === 'groesser' ? ` und ${umTerm(x.r)} = ${bei(x.r, x.bei)}` : ''}`).join('. ')}.`,
      hinweise: ['Wie viele Gegenbeispiele brauchst du, damit ein «immer» nicht mehr stimmt?', 'Setze verschiedene Zahlen für n ein: kleine und grosse, gerade und ungerade.', s.saetze[0].bei === 2 ? 'Beginne mit n = 1. Dort stimmt der Satz noch. Gehe dann weiter.' : `Beim ersten Satz stimmt es mit ${probe(s.saetze[0], 1)}. Probiere weiter.`],
    }
    case 'rKette': {
      const t = trickStaende(s.schritte).map(standTerm)
      return {
        frage: 'Die gedachte Zahl heisst n. Schreibe zu jeder Anweisung den Term, der dabei herauskommt.',
        weg: `${t.join(' → ')}.`,
        hinweise: ['Was steht in der Zeile darüber? Was ändert die Anweisung daran?', 'Dazuzählen und Wegzählen ändern nur die Zahl ohne n. Mal und Teilen ändern beide Teile.', s.weg[0] === 0 ? 'Beginne bei n. Die erste Anweisung macht daraus mehrere n.' : `Nimm ${t[s.weg[0]]} mal ${(s.schritte[s.weg[0]] as { z: number }).z}: zuerst das n, dann die Zahl.`],
      }
    }
    case 'rTrick': {
      const k = s.loesung.map((i) => s.karten[i]), t = trickStaende(k).map(standTerm)
      return {
        frage: `Baue einen Zahlentrick: Am Schluss soll ${s.ziel.a ? (s.ziel.b ? `immer die gedachte Zahl plus ${s.ziel.b}` : 'immer die gedachte Zahl') : `immer ${s.ziel.b}`} herauskommen. Lege die Anweisungen in die richtige Reihenfolge.${s.karten.length > s.plaetze ? ' Eine Karte bleibt übrig.' : ''}`,
        weg: `Zum Beispiel: ${k.map(schrittText).join(' ')} Als Terme: ${t.join(' → ')}.`,
        hinweise: ['Welche Anweisungen heben sich gegenseitig auf?', 'Schreibe zu jeder Reihenfolge die Terme auf. Mal und Teilen gelten für beide Teile.', 'Das Teilen kommt nach dem Malnehmen. Überlege, was dazwischen passieren muss.'],
      }
    }
    case 'rLesen': {
      const t = trickStaende(s.schritte), e = t[t.length - 1]
      return {
        frage: `${s.personen.length === 2 ? 'Zwei' : 'Drei'} Kinder machen diesen Trick. Du kennst nur ihre Ergebnisse. Welche Zahlen haben sie sich gedacht?`,
        weg: `Als Term kommt ${standTerm(e)} heraus. ${s.personen.map((p) => `${p.name}: ${trickWert(e, p.zahl)} gehört zu ${p.zahl}`).join('. ')}.`,
        hinweise: ['Kannst du den ganzen Trick mit einem kurzen Term schreiben?', 'Schreibe zu jeder Anweisung den Term. Mit dem letzten Term kannst du rückwärts rechnen.', `Nach der ersten Anweisung ist es ${standTerm(t[1])}.`],
      }
    }
    case 'rKoerbe': return {
      frage: 'Für n setzt du ganze Zahlen ein. Ist das Ergebnis immer gerade, immer ungerade oder mal so, mal so? Lege jede Karte in den passenden Korb.',
      weg: s.terme.map((t) => `${t.t}: ${KORB_NAME[t.korb]}`).join('. ') + '.',
      hinweise: ['Reicht es, eine einzige Zahl einzusetzen?', 'Eine gerade Zahl mal n ist immer gerade. Kommt etwas Gerades dazu, bleibt es gerade.', 'Setze in jeden Term zuerst n = 1 und dann n = 2 ein.'],
    }
    case 'rBeweis': {
      const x = summeVon(s.zahlen)
      return {
        frage: `Hier sind ${{ 3: 'drei', 4: 'vier', 5: 'fünf' }[s.zahlen.length]} Zahlen. Zeige, dass ihre Summe immer durch dieselbe Zahl teilbar ist. Finde die grösste solche Zahl.`,
        weg: `Summe: ${beweisSumme(s)} = ${beweisKlammer(s)}. Vor der Klammer steht ${l[l.length - 1]}, also ist die Summe immer durch ${l[l.length - 1]} teilbar.`,
        hinweise: ['Woran sieht man an einem Term, dass er durch eine Zahl teilbar ist?', 'Schreibe die Summe als Zahl mal Klammer. Die Zahl davor muss in beiden Teilen stecken.', `Schau auf ${umTerm({ a: x.a, b: 0 })} und ${x.b}: Welche grösste Zahl steckt in beiden?`],
      }
    }
  }
}

export function rechteckSpiele(vorlage: RechteckVorlage, themaId: string, stufe: Stufe): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg, hinweise } = texte(spiel)
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId, stufe, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielTextR(spiel, spielLoesungR(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}
