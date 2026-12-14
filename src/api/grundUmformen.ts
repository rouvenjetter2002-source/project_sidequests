import type { Aufgabe, GrundProduktteile, GrundUmformung, Schwierigkeit } from './types'

const vorlagen = ['grund-passendes-produkt', 'grund-fehlender-faktor', 'grund-fasse-zusammen', 'grund-umformfehler'] as const
type Vorlage = typeof vorlagen[number]
const produkt = (a: number, b: number) => `${a} · ${b}`
const vorzeichen = (minus: boolean) => minus ? '−' : '+'

export function umformung(daten: GrundUmformung) {
  const { a, b } = daten
  if (daten.art === 'faktoren') {
    const links = a / daten.teiler
    const rechts = b * daten.teiler
    return {
      original: produkt(a, b), neu: produkt(links, rechts), wert: a * b,
      regel: 'Teile einen Faktor und multipliziere den anderen mit derselben Zahl. Das Produkt bleibt gleich.',
    }
  }
  const { faktor, minus } = daten
  const zeichen = vorzeichen(minus)
  const zusammen = a + (minus ? -b : b)
  const klammer = `(${a} ${zeichen} ${b}) · ${faktor}`
  const verteilt = `${produkt(a, faktor)} ${zeichen} ${produkt(b, faktor)}`
  return daten.art === 'klammer'
    ? { original: verteilt, neu: klammer, wert: zusammen * faktor, regel: 'Beide Rechnungen haben denselben Faktor. Du kannst die anderen Zahlen zuerst zusammenzählen oder voneinander abziehen.' }
    : { original: produkt(zusammen, faktor), neu: verteilt, wert: zusammen * faktor, regel: 'Rechne zuerst mit der runden Zahl. Multipliziere auch den kleinen Teil und rechne ihn dazu oder ziehe ihn ab.' }
}

function zahlfeld(wert: number, weg: string, tipp: string, rechnung?: { vor: string; nach: string }): NonNullable<Aufgabe['zahl']> {
  return {
    wert, etikett: 'Fehlende Zahl', stellen: String(wert).length, weg, rechnung,
    gesamt: -1, nenner: -1, restZahl: -1, rueck: { gesamt: tipp, nenner: tipp, rest: tipp, sonst: tipp },
  }
}
function termfeld(richtig: string, weg: string, tipp: string, produktteile?: GrundProduktteile): NonNullable<Aufgabe['zahl']> {
  return {
    ...zahlfeld(0, weg, tipp), etikett: 'Rechnung',
    term: { richtig, maxLaenge: 40, produktteile, fehler: [], tipp },
  }
}

function aufgabe(vorlage: Vorlage, daten: GrundUmformung, schwierigkeit: Schwierigkeit, i: number): Aufgabe {
  const { a, b } = daten
  const { original, neu, wert, regel } = umformung(daten)
  const weg = `${original} = ${neu} = ${wert}.`
  const tipp = daten.art === 'faktoren' ? 'Wie muss sich der andere Faktor ändern, damit das Produkt gleich bleibt?'
    : daten.art === 'klammer' ? 'Welche Zahl kommt in beiden Malrechnungen vor?'
    : 'Wurde auch der kleine Teil malgenommen?'
  const loesung = (text: string) => ({ text, feedback: weg })
  const antwort = (richtig: string, ablenker: string[]) => [
    loesung(richtig), ...[...new Set(ablenker)].filter(s => s !== richtig).slice(0, 3).map(text => ({ text, feedback: tipp })),
  ]
  let hinweise = [tipp, regel, 'Prüfe, wie sich die beiden Teile ändern.']
  let frage: string
  let antworten: Aufgabe['antworten']
  let zahl: Aufgabe['zahl']
  let strahl: Aufgabe['strahl']
  let teile: Aufgabe['teile']

  if (daten.art === 'faktoren') {
    const k = daten.teiler
    const x = a / k
    const y = b * k
    // In dieser Aufgabe reicht der Blick auf die Faktoren. Das ganze Produkt muss nicht berechnet werden.
    hinweise = [tipp, regel, `Vergleiche den ersten Faktor mit ${x}. Was machst du mit ${b}?`]
    if (vorlage === 'grund-passendes-produkt') {
      if (schwierigkeit === 1 && i % 2 === 0) {
        const zusatz = produkt(x + 1, y)
        frage = 'Ordne die passenden Malrechnungen zu.'
        const karten = [produkt(x + 2, y), zusatz, neu, produkt(x - 1, y)]
        const dreh = i % karten.length
        const gedreht = [...karten.slice(dreh), ...karten.slice(0, dreh)]
        teile = { teile: [{
          art: 'karten', frage: 'Tippe eine Karte und dann auf die passende Lücke.',
          text: `${original} = {0}\n${produkt(a + k, b)} = {1}`, felder: [{}, {}],
          karten: gedreht, richtig: [gedreht.indexOf(neu), gedreht.indexOf(zusatz)].join(','), tipp,
        }] }
        antworten = [loesung(neu + ' und ' + zusatz)]
      } else if (schwierigkeit === 3) {
        frage = `Schreib ${original} als neue Malrechnung. Einer der beiden Faktoren soll ${y} sein. Lass das Ergebnis weg.`
        zahl = termfeld(neu, weg, tipp)
        antworten = [loesung(neu)]
        hinweise = [tipp, regel, `Prüfe, wie oft ${b} in ${y} steckt.`]
      } else {
        frage = `Welche Malrechnung ergibt gleich viel wie ${original}?`
        antworten = antwort(neu, [produkt(x, b), produkt(a, y), produkt(x + 1, y)])
      }
    } else {
      const gesucht = schwierigkeit === 1 ? y : schwierigkeit === 2 ? x : a
      const rechnung = schwierigkeit === 1 ? { vor: `${original} = ${x} ·`, nach: '' }
        : schwierigkeit === 2 ? { vor: `${original} =`, nach: `· ${y}` }
        : { vor: '', nach: `· ${b} = ${neu}` }
      frage = schwierigkeit === 3 ? `Welche Zahl stand am Anfang? Rechne von ${neu} zurück.`
        : `Welche Zahl fehlt, damit ${original} auf beiden Seiten gleich viel ergibt?`
      if (schwierigkeit === 2 && i % 4 === 0) {
        const start = Math.max(1, gesucht - 1 - (i / 4) % 3)
        strahl = { n: 4, z: gesucht - start, skala: { start, schritt: 1 }, rueck: Array(5).fill(tipp) }
        frage = `Setze den Punkt auf die fehlende Zahl. ${original} = □ · ${y}.`
      } else {
        zahl = zahlfeld(gesucht, weg, tipp, rechnung)
      }
      antworten = [loesung(String(gesucht))]
      // Bei einer Lücke bleibt die gesuchte Zahl auch im dritten Hinweis verdeckt.
      hinweise = [tipp, regel, schwierigkeit === 3 ? `Vergleiche ${y} mit ${b}.` : 'Vergleiche die beiden Faktoren, die du schon kennst.']
    }
  } else {
    const { faktor, minus } = daten
    const zeichen = vorzeichen(minus)
    const r = a + (minus ? -b : b)
    hinweise = [tipp, regel, daten.art === 'klammer'
      ? 'Schau nach, welche Zahl beim Zusammenfassen neben der Klammer stehen bleibt.'
      : `Prüfe zuerst ${a} · ${faktor}. Was kommt noch dazu oder wird abgezogen?`]
    if (daten.art === 'klammer') {
      if (schwierigkeit === 1) {
        frage = `Welche Malrechnung passt zu ${original}?`
        antworten = antwort(neu, [`(${a} ${zeichen} ${b}) · ${faktor + 1}`, `(${a} + ${b}) · ${faktor + 2}`, `(${a} ${zeichen} ${b + 1}) · ${faktor}`])
      } else if (schwierigkeit === 2) {
        frage = `Fasse ${original} zusammen. Welche Zahl gehört in die Klammer?`
        zahl = zahlfeld(r, weg, tipp, { vor: `${original} = (`, nach: `) · ${faktor}` })
        antworten = [loesung(String(r))]
      } else {
        frage = `Fasse ${original} zu einer Malrechnung zusammen. Schreib in die Klammer, was du zuerst zusammenzählst oder abziehst. Lass das Ergebnis weg.`
        zahl = termfeld(neu, weg, tipp, { a, b, faktor, minus, form: 'klammer' })
        antworten = [loesung(neu)]
      }
    } else {
      const fehlversuch = `${produkt(a, faktor)} ${zeichen} ${b}`
      if (schwierigkeit === 1) {
        frage = `${original} = ${fehlversuch} stimmt nicht. Welche Rechnung auf der rechten Seite wäre richtig?`
        antworten = antwort(neu, [fehlversuch, `${produkt(a, faktor)} ${minus ? '+' : '−'} ${produkt(b, faktor)}`, `${produkt(a, faktor)} ${zeichen} ${produkt(b, faktor + 1)}`])
      } else if (schwierigkeit === 2 && i % 2 === 0) {
        frage = `Hier steckt ein Fehler. ${original} = ${fehlversuch}. Prüfe, was mit dem kleinen Teil passiert.`
        const gruende = ['Auch der kleine Teil muss malgenommen werden.', 'Beim kleinen Teil wurde Plus und Minus vertauscht.', 'Das erste Produkt müsste weggelassen werden.']
        const start = i % gruende.length
        const gedreht = [...gruende.slice(start), ...gruende.slice(0, start)]
        teile = { naechsteFragenVerbergen: true, teile: [
          { art: 'wahl', frage: 'Was ist falsch?', antworten: gedreht, richtig: String(gedreht.indexOf(gruende[0])), tipp },
          { art: 'zahl', frage: `Welche Zahl fehlt hier? ${original} = ${produkt(a, faktor)} ${zeichen} □`, richtig: String(b * faktor), etikett: 'Fehlende Zahl', tipp },
        ] }
        antworten = [loesung(neu)]
      } else if (schwierigkeit === 2) {
        frage = `Verbessere ${original} = ${fehlversuch}. Welche Zahl muss nach dem letzten Zeichen stehen?`
        zahl = zahlfeld(b * faktor, weg, tipp, { vor: `${original} = ${produkt(a, faktor)} ${zeichen}`, nach: '' })
        antworten = [loesung(String(b * faktor))]
      } else {
        frage = `${original} = ${fehlversuch} stimmt nicht. Schreibe die rechte Seite mit beiden Malrechnungen richtig auf. Lass das Ergebnis weg.`
        zahl = termfeld(neu, weg, tipp, { a, b, faktor, minus, form: 'verteilt' })
        antworten = [loesung(neu)]
      }
    }
  }

  return {
    id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 5, schwierigkeit,
    frage, bild: null, antworten, richtig: 0, mischen: antworten.length > 1, hinweise, zahl, strahl, teile,
    erklaerung: {
      schritte: [{ titel: 'Rechne geschickt', text: weg, bild: null }], merke: regel,
      merkeBild: null, kontrolle: weg, grundUmformungMitmach: daten,
    },
  }
}

function datenFuer(vorlage: Vorlage, schwierigkeit: Schwierigkeit, i: number): GrundUmformung {
  const gruppe = Math.floor(i / 8)
  const spalte = i % 8
  const grad = schwierigkeit - 1
  if (vorlage === 'grund-passendes-produkt' || vorlage === 'grund-fehlender-faktor') {
    const b = [[2, 3, 4, 5, 6, 7, 8, 9], [5, 10, 12, 15, 20, 25, 35, 50], [25, 15, 16, 20, 24, 35, 45, 75]][grad][spalte]
    const teiler = schwierigkeit === 1 ? 2 : schwierigkeit === 2 ? [2, 4, 5][spalte % 3] : [2, 4, 5, 10][spalte % 4]
    const schritt = vorlage === 'grund-fehlender-faktor' ? 1 : 0
    const links = [6, 9, 24][grad] + 3 * gruppe + schritt + spalte % 2
    const a = (links === b ? links + 1 : links) * teiler
    return { art: 'faktoren', a, b, teiler }
  }
  const faktor = [[2, 3, 4, 5, 6, 7, 8, 9], [4, 5, 6, 7, 8, 9, 12, 15], [25, 7, 8, 9, 16, 18, 26, 32]][grad][spalte]
  const minus = spalte % 2 === 0
  if (vorlage === 'grund-fasse-zusammen') {
    const a = [14, 26, 37][grad] + 4 * gruppe + spalte % 3
    const b = minus ? 4 + 2 * gruppe + spalte % 3 : [40, 60, 100][grad] - a
    return { art: 'klammer', a, b, faktor, minus }
  }
  const a = [20, 40, 50][grad] + gruppe * (schwierigkeit === 3 ? 25 : 10)
  const b = 2 + (spalte + gruppe) % 8
  return { art: 'runden', a, b, faktor, minus }
}

export function grundUmformen(vorlage: Vorlage): Aufgabe[] {
  return ([1, 2, 3] as const).flatMap(s => Array.from({ length: 40 }, (_, i) => aufgabe(vorlage, datenFuer(vorlage, s, i), s, i)))
}
