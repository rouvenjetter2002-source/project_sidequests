import type { Aufgabe, AufgabeTeil, Schwierigkeit } from './types'
import type { Rechenzeichen } from './grundRechenweg'

export interface Maschinenschritt {
  zeichen: Rechenzeichen
  zahl: number
}

export interface Rechenmaschine {
  start: number
  schritte: Maschinenschritt[]
  fehlenderSchritt?: { ausgang: number; zeichen: Rechenzeichen; zahl: number; vorrechnung?: string }
}

export interface Rechenwege {
  zahlen: [number, number, number]
  ziel: number
  loesungen: string[]
  ablenker: string[]
}

const vorlagen = ['grund-maschine-rueckwaerts', 'grund-mittlere-luecke', 'grund-rueckweg-fehler', 'grund-mehrere-wege'] as const
type Vorlage = typeof vorlagen[number]
const zeichen: Rechenzeichen[] = ['+', '−', '·', ':']
const regel = 'Beginne beim Ergebnis. Mache die Schritte in umgekehrter Reihenfolge rückgängig.'
const tipp = 'Welcher Schritt war auf dem Hinweg der letzte?'

export function rechneSchritt(wert: number, schritt: Maschinenschritt): number {
  const { zeichen, zahl } = schritt
  if (zeichen === '+') return wert + zahl
  if (zeichen === '−') return wert - zahl
  if (zeichen === '·') return wert * zahl
  return wert / zahl
}

export function gegenSchritt(s: Maschinenschritt): Maschinenschritt {
  const gegenzeichen = { '+': '−', '−': '+', '·': ':', ':': '·' } as const
  return { zeichen: gegenzeichen[s.zeichen], zahl: s.zahl }
}

export const schrittText = (s: Maschinenschritt) => `${s.zeichen} ${s.zahl}`

export function maschinenWerte(d: Rechenmaschine): number[] {
  const werte = [d.start]
  for (const s of d.schritte) werte.push(rechneSchritt(werte.at(-1)!, s))
  return werte
}

export function rueckRechnung(d: Rechenmaschine): string {
  const werte = maschinenWerte(d)
  return d.schritte.map((s, i) => `${werte[i + 1]} ${schrittText(gegenSchritt(s))} = ${werte[i]}.`).reverse().join(' ')
}

function maschine(s: Schwierigkeit, i: number, versatz = 0): Rechenmaschine {
  const n = i + versatz
  const faktor = 4 + n % 6
  const teiler = 3 + n % 5
  const start = 11 + n
  const minus = n % 2 === 1
  if (s === 1) return { start, schritte: [{ zeichen: '·', zahl: faktor }, { zeichen: minus ? '−' : '+', zahl: 5 + n % 8 }] }
  if (s === 3 && minus) {
    return { start: start * teiler, schritte: [
      { zeichen: ':', zahl: teiler }, { zeichen: '+', zahl: 8 + n % 10 },
      { zeichen: '·', zahl: faktor }, { zeichen: '−', zahl: 11 + n % 13 },
    ] }
  }
  const rest = start * faktor % teiler
  const zusatz = teiler * (2 + n % 3) + (minus ? rest : (teiler - rest) % teiler)
  const schritte: Maschinenschritt[] = [{ zeichen: '·', zahl: faktor }, { zeichen: minus ? '−' : '+', zahl: zusatz }, { zeichen: ':', zahl: teiler }]
  if (s === 3) schritte.push({ zeichen: '+', zahl: 14 + n % 11 })
  return { start, schritte }
}

function mittlereLuecke(s: Schwierigkeit, i: number) {
  const vorMinus = 12 + i
  const abzug = 5 + i % 5
  const loesung = 6 + i % 9
  const basis = vorMinus - abzug
  if (s === 3 && i % 2 === 1) {
    const dividend = basis * loesung
    const dazu = 11 + i % 8
    const mal = 3 + i % 5
    const ab = 7 + i % 6
    const d: Rechenmaschine = { start: basis, fehlenderSchritt: { ausgang: dividend, zeichen: ':', zahl: loesung },
      schritte: [{ zeichen: '+', zahl: dazu }, { zeichen: '·', zahl: mal }, { zeichen: '−', zahl: ab }] }
    return { d, loesung, vor: `((${dividend} :`, nach: `) + ${dazu}) · ${mal} − ${ab} = ${maschinenWerte(d).at(-1)}` }
  }
  const ausgang = basis * loesung
  const d: Rechenmaschine = {
    start: ausgang,
    fehlenderSchritt: { ausgang: basis, zeichen: '·', zahl: loesung, vorrechnung: `${vorMinus} − ${abzug}` },
    schritte: [],
  }
  if (s === 1) {
    d.schritte.push({ zeichen: '+', zahl: 4 + i % 7 })
    return { d, loesung, vor: `(${vorMinus} − ${abzug}) ·`, nach: `+ ${d.schritte[0].zahl} = ${maschinenWerte(d).at(-1)}` }
  }
  const teiler = 3 + i % 4
  const dazu = teiler * (4 + i % 3) + (teiler - ausgang % teiler) % teiler
  d.schritte.push({ zeichen: '+', zahl: dazu }, { zeichen: ':', zahl: teiler })
  if (s === 3) d.schritte.push({ zeichen: '−', zahl: 4 + i % 7 })
  return { d, loesung, vor: `((${vorMinus} − ${abzug}) ·`,
    nach: `+ ${dazu}) : ${teiler}${s === 3 ? ' − ' + d.schritte[2].zahl : ''} = ${maschinenWerte(d).at(-1)}` }
}

function maschineText(d: Rechenmaschine) {
  return `□ → ${d.schritte.map(schrittText).join(' → ')} → ${maschinenWerte(d).at(-1)}`
}

function zahlfeld(wert: number, etikett: string, weg: string, hilfe: string, rechnung?: { vor: string; nach: string }): NonNullable<Aufgabe['zahl']> {
  return { wert, etikett, stellen: String(wert).length, weg, rechnung, gesamt: -1, nenner: -1, restZahl: -1,
    rueck: { gesamt: hilfe, nenner: hilfe, rest: hilfe, sonst: hilfe } }
}

function wahlTeil(frage: string, korrekt: string, falsch: string[], i: number, hilfe: string): AufgabeTeil {
  const alle = [...new Set([korrekt, ...falsch])]
  const versatz = i % alle.length
  const antworten = [...alle.slice(versatz), ...alle.slice(0, versatz)]
  return { art: 'wahl', frage, richtig: String(antworten.indexOf(korrekt)), antworten, tipp: hilfe }
}

function aufgabeBasis(vorlage: Vorlage, schwierigkeit: Schwierigkeit, i: number, frage: string, antworten: Aufgabe['antworten'], merke: string, weg: string): Aufgabe {
  return {
    id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 6, schwierigkeit,
    frage, antworten, richtig: 0, mischen: antworten.length > 1, bild: null,
    hinweise: [tipp, merke, 'Schreib die Schritte einzeln auf.'],
    erklaerung: { schritte: [{ titel: 'Rechne Schritt für Schritt', text: weg, bild: null }], merke, merkeBild: null, kontrolle: weg },
  }
}

function maschinenAufgabe(s: Schwierigkeit, i: number): Aufgabe {
  const d = maschine(s, i)
  const werte = maschinenWerte(d)
  const weg = rueckRechnung(d)
  const antworten = [{ text: String(d.start), feedback: weg }]
  const a = aufgabeBasis('grund-maschine-rueckwaerts', s, i, `Welche Zahl stand am Anfang? ${maschineText(d)}`, antworten, regel, weg)
  a.erklaerung.grundMaschineMitmach = d
  if (s === 1 && i % 2 === 0) {
    const start = d.start - (1 + i % 3)
    a.frage = `Setze den Punkt auf die Startzahl. ${maschineText(d)}`
    a.strahl = { n: 4, z: d.start - start, skala: { start, schritt: 1 }, rueck: Array(5).fill(tipp) }
  } else if (s === 3 && i % 2 === 0) {
    a.teile = { naechsteFragenVerbergen: true, teile: [
      { art: 'zahl', frage: 'Welche Zahl stand unmittelbar vor dem letzten Schritt?', etikett: 'Zwischenergebnis', richtig: String(werte.at(-2)), tipp },
      { art: 'zahl', frage: 'Rechne bis zur Startzahl zurück. Wie lautet sie?', etikett: 'Startzahl', richtig: String(d.start), tipp: 'Mache auch die übrigen Schritte rückgängig.' },
    ] }
  } else {
    a.zahl = zahlfeld(d.start, 'Startzahl', weg, tipp)
  }
  return a
}

function lueckenAufgabe(s: Schwierigkeit, i: number): Aufgabe {
  const { d, loesung, vor, nach } = mittlereLuecke(s, i)
  const luecke = d.fehlenderSchritt!
  const links = luecke.vorrechnung ? ` Links rechnest du zuerst ${luecke.vorrechnung} = ${luecke.ausgang}.` : ''
  const weg = `${rueckRechnung(d)}${links} Gesucht ist die Zahl in ${luecke.ausgang} ${luecke.zeichen} □ = ${d.start}. Sie lautet ${loesung}.`
  const a = aufgabeBasis('grund-mittlere-luecke', s, i, 'Welche Zahl fehlt in der Mitte?', [{ text: String(loesung), feedback: weg }], regel, weg)
  a.zahl = zahlfeld(loesung, 'Fehlende Zahl', weg, 'Rechne von rechts bis zur Lücke zurück.', { vor, nach })
  a.hinweise = ['Welcher Schritt steht ganz rechts?', 'Rechne vom Ergebnis Schritt für Schritt bis zur Lücke zurück.', 'Berechne auch den Teil links vor der Lücke. Dann kennst du die Zahl davor und danach.']
  a.erklaerung.grundMaschineMitmach = d
  return a
}

function fehlerAufgabe(s: Schwierigkeit, i: number): Aufgabe {
  const d = maschine(s, i, 40)
  const werte = maschinenWerte(d)
  const ziel = werte.at(-1)!
  const erster = gegenSchritt(d.schritte[0])
  const letzter = gegenSchritt(d.schritte.at(-1)!)
  const korrekt = `${ziel} ${schrittText(letzter)}`
  const falsch = `${ziel} ${schrittText(erster)}`
  const weg = rueckRechnung(d)
  const andere = [falsch, `${ziel} ${schrittText(d.schritte.at(-1)!)}`, `${ziel} ${schrittText(d.schritte[0])}`]
  const a = aufgabeBasis('grund-rueckweg-fehler', s, i,
    `Der Hinweg lautet ${maschineText(d)}. Jemand rechnet rückwärts zuerst ${falsch}. Wo fängst du an?`,
    [{ text: korrekt, feedback: weg }, ...andere.map(text => ({ text, feedback: tipp }))], regel, weg)
  a.erklaerung.grundMaschineMitmach = d
  if (s > 1) {
    const grund = 'Die Person macht den ersten Schritt des Hinwegs zuerst rückgängig.'
    a.teile = { naechsteFragenVerbergen: true, teile: [
      wahlTeil('Was ist an diesem Rückweg falsch?', grund, ['Die Person beginnt bei der Zahl am Ende.', 'Die Person rechnet den letzten Schritt zuerst zurück.'], i, tipp),
      s === 2 ? wahlTeil('Welche Rechnung gehört an den Anfang des Rückwegs?', korrekt, andere, i, tipp)
        : { art: 'rechnung', frage: 'Schreib die erste richtige Rechnung des Rückwegs auf. Lass das Ergebnis weg.', richtig: korrekt, etikett: 'Erste Rechnung', tipp },
      ...(s === 3 ? [{ art: 'zahl' as const, frage: 'Welche Zahl stand am Anfang der Maschine?', richtig: String(d.start), etikett: 'Startzahl', tipp: 'Gehe auch die übrigen Schritte rückwärts durch.' }] : []),
    ] }
    a.antworten = [{ text: korrekt, feedback: weg }]
    a.mischen = false
  }
  return a
}

function wegeFuer(zahlen: [number, number, number]): Map<number, string[]> {
  const [a, b, c] = zahlen
  const map = new Map<number, string[]>()
  for (const x of zeichen) for (const y of zeichen) {
    const zwischen = rechneSchritt(a, { zeichen: x, zahl: b })
    const ziel = rechneSchritt(zwischen, { zeichen: y, zahl: c })
    if (zwischen <= 0 || ziel <= 0 || !Number.isInteger(zwischen) || !Number.isInteger(ziel)) continue
    const text = `(${a} ${x} ${b}) ${y} ${c}`
    map.set(ziel, [...(map.get(ziel) ?? []), text])
  }
  return map
}
const wegePool: Partial<Record<Schwierigkeit, Rechenwege[]>> = {}
function findeWege(s: Schwierigkeit): Rechenwege[] {
  if (wegePool[s]) return wegePool[s]
  const pool: Rechenwege[] = []
  const [min, max, teil] = [[5, 15, 8], [16, 31, 11], [32, 80, 17]][s - 1]
  for (let a = min; a <= max; a++) for (let b = 2; b <= teil; b++) for (let c = 2; c <= teil; c++) {
    if (b === c || a === b) continue
    const zahlen: [number, number, number] = [a, b, c]
    const gruppen = wegeFuer(zahlen)
    for (const [ziel, loesungen] of gruppen) {
      if (loesungen.length !== 2) continue
      const ablenker = [...gruppen].filter(([z]) => z !== ziel).flatMap(([, texte]) => texte)
      pool.push({ zahlen, ziel, loesungen, ablenker })
    }
  }
  if (s === 1) {
    const beispiel = pool.findIndex(d => d.zahlen.join(',') === '8,3,2' && d.ziel === 22)
    if (beispiel > 0) pool.unshift(...pool.splice(beispiel, 1))
  }
  const liste = Array.from({ length: 40 }, (_, i) => pool[Math.floor(i * pool.length / 40)])
  if (new Set(liste).size !== 40 || liste.some(d => !d)) throw Error('Zu wenige Rechenwege mit zwei Lösungen.')
  wegePool[s] = liste
  return liste
}

function wegeAufgabe(s: Schwierigkeit, i: number): Aufgabe {
  const d = findeWege(s)[i]
  const [a, b, c] = d.zahlen
  const luecke = `(${a} □ ${b}) □ ${c}`
  const [x, y] = d.loesungen
  const weg = `${x} = ${d.ziel}. Auch ${y} = ${d.ziel}.`
  const hinweis = 'Berechne zuerst die Klammer und prüfe danach das zweite Zeichen.'
  const antworten = s === 1 ? [x, ...d.ablenker.slice(0, 3)]
    : s === 2 ? [`${x} und ${y}`, ...d.ablenker.slice(0, 3).map((z, nr) => `${nr % 2 ? y : x} und ${z}`)] : [x]
  const frage = s === 1 ? `Welche Rechnung passt? Setze die Zeichen bei ${luecke} ein, damit ${d.ziel} herauskommt.`
    : `Finde zwei Rechenwege für ${luecke} = ${d.ziel}. Die Zahlen bleiben an ihrem Platz.`
  const aufgabe = aufgabeBasis('grund-mehrere-wege', s, i, frage,
    antworten.map((text, nr) => ({ text, feedback: nr === 0 ? weg : hinweis })),
    'Prüfe bei jeder Rechnung zuerst die Klammer. Verschiedene Rechenzeichen können zum selben Ergebnis führen.', weg)
  aufgabe.hinweise = ['Wie kannst du das gewünschte Ergebnis in einem letzten Schritt erreichen?', hinweis, 'Probiere in der Klammer ein anderes Rechenzeichen. Prüfe, welches Zeichen dahinter passen könnte.']
  aufgabe.erklaerung.grundWegeMitmach = { ...d, ablenker: d.ablenker.slice(0, 4) }
  if (s === 3) aufgabe.teile = { teile: [
    { art: 'rechnung', frage: 'Schreib eine passende Rechnung mit Klammern. Lass das Ergebnis weg.', etikett: 'Erster Rechenweg', richtig: x, auch: [y], tipp: hinweis },
    { art: 'rechnung', frage: 'Schreib eine andere passende Rechnung. Lass das Ergebnis weg.', etikett: 'Zweiter Rechenweg', richtig: y, auch: [x], andersAls: 0, tipp: hinweis },
  ] }
  return aufgabe
}

export function grundRueckwaerts(v: Vorlage): Aufgabe[] {
  const bauen = [maschinenAufgabe, lueckenAufgabe, fehlerAufgabe, wegeAufgabe][vorlagen.indexOf(v)]
  return ([1, 2, 3] as const).flatMap(s => Array.from({ length: 40 }, (_, i) => bauen(s, i)))
}
