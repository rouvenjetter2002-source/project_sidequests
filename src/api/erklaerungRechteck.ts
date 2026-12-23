/* Der Weg zur Antwort für die Aufgaben der Lektion «Rechtecke und Zahlentricks» (tv-5-6, tv-5-2, tv-7-7 und tv-7-1).
   Bilder: Feld (Rechteck mit Reihen und Teilen), Beutel (n) und Kugeln, Streifen (rückwärts rechnen), Probe (n selbst verändern).
   Am Schluss steht immer die Aufgabe selbst (erklaerungAufgabe.ts). */
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'
import { beetFlaeche, beetZaun, beweisSumme, gegenText, KORB_NAME, RECHTECK_VORLAGEN, tabelleFeld } from './rechteckSpiel'
import { schrittKurz, schrittText, standTerm, trickSchritt, trickStaende, trickWert, type TrickSchritt, type TrickStand } from './trick'
import type { ANB, Aufgabe, RechteckSpiel } from './types'
import { umTerm } from './umformSpiel'
import { netto } from './erklaerungUmform'

export const RECHTECK_ERKLAERT: string[] = [...RECHTECK_VORLAGEN]

/** Eine Beschriftung. f: Das ist gesucht (zuerst «?», nach der Antwort dieser Text) */
export type Schild = string | { f: string }
export type RechteckBild =
  /** Rechteck: links die Breite, oben die Längen, darin die Flächen.
      glatt: ohne Reihen (sie würden die Antwort verraten). waechst: Reihen oder graue Spalten kommen erst nach der Antwort.
      schnitt: Nach der Antwort teilt sich das Rechteck so viele Meter rechts vom n. rand: Alle vier Seiten sind gemeint */
  | { art: 'feld'; breit: number; teile: ANB[]; links: Schild; oben: Schild[]; innen: Schild[]; hell?: 'n' | 'z' | 'spalte' | 'rand'; glatt?: boolean; waechst?: 'reihen' | 'spalten'; ohneGrau?: boolean; schnitt?: number; teich?: number; neben?: { breit: number; lang: number; text: Schild } }
  /** Beutel und Kugeln vor und nach einer Anweisung. platz: so viele Reihen haben Platz */
  | { art: 'beutel'; vor: TrickStand; schritt: TrickSchritt; platz: number; kugeln: number; /** Gesucht ist die Anweisung, nicht das Ergebnis */ schrittWeg?: boolean }
  /** Zahlen untereinander. gesucht: alle n, alle Kugeln oder gleiche Gruppen */
  | { art: 'summe'; zahlen: ANB[]; gesucht: 'n' | 'z' | 'gruppen'; /** Die gleichen Gruppen liegen schon da */ verteilt?: boolean }
  /** Oben das Ergebnis, unten die Teile: k-mal n und ein Rest */
  | { art: 'streifen'; k: number; rest: number; ganz: number; gesucht: 'rest' | 'n' }
  /** Das Kind verändert n. gruppe: Die Punkte liegen in Gruppen dieser Grösse. gegen: zwei Balken vergleichen. ziel: Nach der Antwort zeigt das Bild dieses n */
  | { art: 'probe'; term: string; gruppe: number; gegen?: string; bis: number; ziel?: number }

const bild = (r: RechteckBild): ErkBild => ({ art: 'recht', r })
const N = (a: number) => umTerm({ a, b: 0 })
type Beet = { breit: number; lang: number; kurz: number }
type Feld = Extract<RechteckBild, { art: 'feld' }>
const beetTeile = (b: Beet): ANB[] => [{ a: b.lang, b: 0 }, { a: 0, b: b.kurz }]
const feld = (b: Beet, x: Partial<Feld> = {}): ErkBild => bild({ art: 'feld', breit: b.breit, teile: beetTeile(b), links: String(b.breit), oben: [N(b.lang), String(b.kurz)], innen: ['', ''], ...x })
const termKarte = (titel: string, auftrag: string, label: string, richtig: string, tipp: string, weg: string, b: ErkBild | null): ErkKarte =>
  /^\d+$/.test(richtig) ? zahlKarte(titel, auftrag, label, Number(richtig), tipp, weg, b) : { titel, auftrag, bild: b, label, art: 'term', richtig, tipp, loesung: weg, lob: weg }
const laenge = (b: Beet) => umTerm({ a: b.lang, b: b.kurz })
const reihenText = (k: number) => (k === 1 ? '1 Reihe' : `${k} Reihen`)

/* ═══════ 1. Beete ═══════ */
/** Zuerst der türkise Teil, dann der graue */
function zweiTeile(b: Beet, vorher: string): ErkKarte[] {
  const f = beetFlaeche(b)
  return [
    termKarte('Der türkise Teil', `${vorher} Der türkise Teil ist ${b.breit} m breit und ${N(b.lang)} m lang. Wie gross ist seine Fläche?`, 'Türkis:', N(f.a), `Es sind ${b.breit} Reihen. In jeder liegt ${N(b.lang)}.`, `${b.breit} ⋅ ${N(b.lang)} = ${N(f.a)}`, feld(b, { innen: [{ f: N(f.a) }, ''], hell: 'n' })),
    zahlKarte('Der graue Teil', `Der graue Teil hat auch ${b.breit} Reihen. Jede ist ${b.kurz} m lang. Wie gross ist seine Fläche?`, 'Grau:', f.b, `In jeder der ${b.breit} Reihen liegen ${b.kurz} Felder.`, `${b.breit} ⋅ ${b.kurz} = ${f.b}`, feld(b, { innen: [N(f.a), { f: String(f.b) }], hell: 'z' })),
  ]
}
function absteckenWeg(s: Extract<RechteckSpiel, { art: 'rBeet' }>): ErkKarte[] {
  const f = beetFlaeche(s)
  const auf = s.term.includes('(')
  return [
    auf
      ? zahlKarte('Wie viele Reihen?', `${s.term} heisst Breite mal Länge. Jeder Meter Breite ist eine Reihe. Wie viele Reihen hat das Beet?`, 'Reihen:', s.breit, `In der Klammer steht die Länge. Wo steht die Breite?`, `Vor der Klammer steht die Breite: ${reihenText(s.breit)}.`, feld(s, { links: { f: String(s.breit) }, oben: [N(s.lang), ''], waechst: 'reihen', ohneGrau: true }))
      : zahlKarte('Wie viele Reihen?', `Die Fläche ist ${s.term}. Der türkise Teil ist also ${N(f.a)} gross. In jeder Reihe liegt ${N(s.lang)}. Wie viele Reihen sind es?`, 'Reihen:', s.breit, `Wie oft brauchst du ${N(s.lang)}, bis es ${N(f.a)} sind?`, `${s.breit} ⋅ ${N(s.lang)} = ${N(f.a)}`, feld(s, { links: { f: String(s.breit) }, oben: [N(s.lang), ''], waechst: 'reihen', ohneGrau: true })),
    auf
      ? zahlKarte('Wie lang ist der graue Teil?', `In der Klammer steht die ganze Länge: ${laenge(s)}. Der türkise Teil ist ${N(s.lang)} m lang. Wie lang ist der graue Teil?`, 'Meter:', s.kurz, `Schau in der Klammer nach dem Teil ohne n.`, `Türkis ${N(s.lang)} und grau ${s.kurz}: zusammen ${laenge(s)}.`, feld(s, { oben: [N(s.lang), { f: String(s.kurz) }], waechst: 'spalten' }))
      : zahlKarte('Wie lang ist der graue Teil?', `Der graue Teil ist ${f.b} m² gross. Er hat auch ${reihenText(s.breit)}. Wie lang ist er?`, 'Meter:', s.kurz, `Verteile die ${f.b} Felder auf ${reihenText(s.breit)}.`, `${f.b} ÷ ${s.breit} = ${s.kurz}`, feld(s, { innen: [N(f.a), String(f.b)], oben: [N(s.lang), { f: String(s.kurz) }], waechst: 'spalten' })),
  ]
}
const flaecheKarte = (b: Beet, titel: string, vorher: string, auf: boolean): ErkKarte => {
  const f = umTerm(beetFlaeche(b))
  return termKarte(titel, `${vorher} Rechne Breite mal Länge. Wie heisst der Term für die Fläche?`, 'Fläche:', auf ? `${b.breit}(${laenge(b)})` : f, `Die Breite ${b.breit} gilt für die ganze Länge ${laenge(b)}, also für beide Teile.`, `${b.breit}(${laenge(b)}) = ${f}`, feld(b, { innen: [{ f: N(b.breit * b.lang) }, { f: String(b.breit * b.kurz) }] }))
}
function zaunKarte(b: Beet): ErkKarte {
  const z = umTerm(beetZaun(b))
  return termKarte('Der Zaun', `Der Zaun geht rund um das Beet: oben und unten je ${laenge(b)}, links und rechts je ${b.breit}. Zähle alle vier Seiten zusammen.`, 'Zaun:', z, `Zähle zuerst alle n zusammen, dann alle Zahlen: ${b.kurz} und ${b.kurz}, ${b.breit} und ${b.breit}.`, `${laenge(b)}+${laenge(b)}+${b.breit}+${b.breit} = ${z}`, feld(b, { hell: 'rand' }))
}
/** «Fläche: 5 m breit und n+3 m lang» */
function beetAus(text: string): Beet {
  const [, breit, lang] = /(\d+) m breit und (\S+) m lang/.exec(text)!
  const l = netto(lang)
  return { breit: Number(breit), lang: l.a, kurz: l.b }
}
function paareWeg(s: Extract<RechteckSpiel, { art: 'rPaare' }>): ErkKarte[] {
  const extra = s.karten.find((_, i) => !s.loesung.includes(i))!
  if (s.plaetze[0].beet) {
    /* Die übrige Karte rechnet nur den türkisen Teil mal die Breite: Das zeigt sich am Beet mit denselben Zahlen */
    const e = netto(extra)
    const i = Math.max(0, s.plaetze.findIndex((p) => p.beet!.breit === e.a && p.beet!.kurz === e.b))
    const b = s.plaetze[i].beet!
    return [
      zahlKarte('Vor der Klammer', `Schau Beet ${i + 1} an. Vor der Klammer steht die Breite. Welche Zahl ist das?`, 'Breite:', b.breit, `Zähle die Reihen von oben nach unten.`, `Beet ${i + 1} hat ${reihenText(b.breit)}.`, feld(b, { links: { f: String(b.breit) } })),
      termKarte('In der Klammer', `In der Klammer steht die ganze Länge von Beet ${i + 1}. Wie heisst sie?`, 'Länge:', laenge(b), `Zähle den türkisen und den grauen Teil zusammen.`, `Zu Beet ${i + 1} gehört ${b.breit}(${laenge(b)}).`, feld(b)),
      zahlKarte('Die übrige Karte', `Auf einer Karte steht ${extra}. Der türkise Teil ${N(b.breit)} stimmt. Wie gross ist der graue Teil wirklich?`, 'Grau:', b.breit * b.kurz, `Der graue Teil hat gleich viele Reihen wie der türkise.`, `${b.breit} ⋅ ${b.kurz} = ${b.breit * b.kurz}. Auf der Karte steht nur ${b.kurz}. Sie bleibt übrig.`, feld(b, { innen: [N(b.breit), { f: String(b.breit * b.kurz) }], hell: 'z' })),
    ]
  }
  const b = beetAus(s.plaetze.find((p) => p.text.startsWith('Fläche') && !p.text.includes('Weg'))!.text)
  const auf = s.karten.some((t) => t.includes('('))
  const l = [flaecheKarte(b, 'Die Fläche', `Ein Beet ist ${b.breit} m breit und ${laenge(b)} m lang.`, auf), zaunKarte(b)]
  const weg = s.plaetze.find((p) => p.text.includes('Weg'))
  if (weg) {
    const [, x, y] = /(\d+) m breit und n m lang, dazu (\d+) m² Weg/.exec(weg.text)!
    l.push(termKarte('Mit dem Weg', `Dieses Beet ist ${x} m breit und nur n m lang. Dazu kommt ein Weg von ${y} m². Wie gross ist alles zusammen?`, 'Fläche:', `${N(Number(x))}+${y}`, `Rechne zuerst nur das Beet: ${x} mal n. Der Weg kommt einmal dazu.`, `Das Beet ist ${N(Number(x))} gross, der Weg ${y}.`, bild({ art: 'feld', breit: Number(x), teile: [{ a: 1, b: 0 }], links: x, oben: ['n'], innen: [{ f: N(Number(x)) }], neben: { breit: 1, lang: Number(y), text: y } })))
  }
  return l
}
function termWeg(s: Extract<RechteckSpiel, { art: 'rTerm' }>): ErkKarte[] {
  const b = s.beet
  const f = beetFlaeche(b)
  const l = zweiTeile(b, s.form === 'zwei' ? 'Beginne mit einem Beet.' : s.form === 'teich' ? 'Beginne mit dem ganzen Garten.' : s.form === 'neben' ? 'Beginne mit dem ersten Beet.' : '').map((k) => ({ ...k, auftrag: k.auftrag.trim() }))
  if (s.form === 'zwei') l.push(termKarte('Zwei Beete', `Ein Beet ist ${umTerm(f)} gross. Es sind zwei gleiche. Wie viel ist der türkise Teil von beiden zusammen?`, 'Türkis:', N(2 * f.a), `Nimm ${N(f.a)} doppelt.`, `2 ⋅ ${N(f.a)} = ${N(2 * f.a)}. Auch der graue Teil kommt zweimal vor.`, feld(b, { innen: [N(f.a), String(f.b)], hell: 'n' })))
  if (s.form === 'teich') l.push(zahlKarte('Ohne den Teich', `Der Teich braucht ${s.extra[0]} m². Wie viel bleibt von den ${f.b} m²?`, 'Es bleiben:', f.b - s.extra[0], `Wird die Fläche mit dem Teich grösser oder kleiner?`, `${f.b} − ${s.extra[0]} = ${f.b - s.extra[0]}. Die ${N(f.a)} bleiben, wie sie sind.`, feld(b, { innen: [N(f.a), { f: String(f.b - s.extra[0]) }], teich: s.extra[0] })))
  if (s.form === 'neben') {
    const [k, m] = s.extra
    l.push(zahlKarte('Das zweite Beet', `Das zweite Beet ist ${k} m breit und ${m} m lang. Wie gross ist seine Fläche?`, 'Fläche:', k * m, `Rechne auch hier Breite mal Länge.`, `${k} ⋅ ${m} = ${k * m}`, feld(b, { innen: [N(f.a), String(f.b)], neben: { breit: k, lang: m, text: { f: String(k * m) } } })))
  }
  return l
}
function schnittWeg(s: Extract<RechteckSpiel, { art: 'rSchnitt' }>): ErkKarte[] {
  const b = s.beet
  const f = beetFlaeche(b)
  const rechts = b.kurz - s.stelle
  const teil = b.breit * (s.seite === 'rechts' ? rechts : s.stelle)
  const l = [
    zahlKarte('Eine Spalte', `Verschiebst du die Schnur um einen Meter, wechselt eine ganze Spalte die Seite. Wie viele Felder hat eine Spalte?`, 'Felder:', b.breit, `Zähle die Felder von oben nach unten.`, `Eine Spalte hat ${b.breit} Felder, weil das Beet ${reihenText(b.breit)} hat.`, feld(b, { hell: 'spalte' })),
    s.seite === 'rechts'
      ? zahlKarte('Wie viele Spalten?', `Der rechte Teil soll ${teil} m² gross sein. Eine Spalte hat ${b.breit} Felder. Wie viele Spalten braucht er?`, 'Spalten:', rechts, `Wie oft passt ${b.breit} in ${teil}?`, `${teil} ÷ ${b.breit} = ${rechts}`, feld(b, { schnitt: s.stelle, innen: ['', { f: String(teil) }] }))
      : zahlKarte('Wie viele Spalten?', `Der linke Teil soll ${umTerm({ a: f.a, b: teil })} m² gross sein. Die ${N(f.a)} sind der türkise Teil. Eine graue Spalte hat ${b.breit} Felder. Wie viele Spalten braucht es für die ${teil}?`, 'Spalten:', s.stelle, `Wie oft passt eine Spalte in ${teil}?`, `${teil} ÷ ${b.breit} = ${s.stelle}`, feld(b, { schnitt: s.stelle, innen: [{ f: umTerm({ a: f.a, b: teil }) }, ''] })),
  ]
  if (s.ganz) l.push(zahlKarte('Die ganze Fläche', `Der türkise Teil ist ${N(f.a)} gross. Der graue Teil hat ${b.breit} Reihen mit je ${b.kurz} Feldern. Wie viele graue Felder sind es?`, 'Grau:', f.b, `Rechne Reihen mal Felder in einer Reihe.`, `${b.breit} ⋅ ${b.kurz} = ${f.b}`, feld(b, { innen: [N(f.a), { f: String(f.b) }], hell: 'z' })))
  return l
}
function tabelleWeg(s: Extract<RechteckSpiel, { art: 'rTabelle' }>): ErkKarte[] {
  /* Was schon gefunden ist, steht auf der nächsten Karte da */
  return s.weg.map((w, nr) => {
    const da = (f: string): Schild => (f === w ? { f: tabelleFeld(s, f) } : s.weg.indexOf(f) > nr ? '…' : tabelleFeld(s, f))
    const b = bild({ art: 'feld', breit: s.breit, teile: s.laengen, links: da('b'), oben: s.laengen.map((_, i) => da(`l${i}`)), innen: s.laengen.map((_, i) => da(`f${i}`)), glatt: true })
    const richtig = tabelleFeld(s, w)
    const wo = (i: number) => (s.laengen.length === 2 ? ['linken', 'rechten'] : ['linken', 'mittleren', 'rechten'])[i]
    if (w === 'b') return zahlKarte('Die Breite', `Vom mittleren Teil kennst du Länge und Fläche: ${tabelleFeld(s, 'l1')} und ${tabelleFeld(s, 'f1')}. Wie breit ist er?`, 'Breite:', s.breit, `Welche Zahl mal ${tabelleFeld(s, 'l1')} ergibt ${tabelleFeld(s, 'f1')}?`, `${tabelleFeld(s, 'f1')} ÷ ${tabelleFeld(s, 'l1')} = ${s.breit}. Die Breite gilt für alle Teile.`, b)
    const i = Number(w[1])
    const [l, f] = [tabelleFeld(s, `l${i}`), tabelleFeld(s, `f${i}`)]
    if (w[0] === 'f') return termKarte('Eine Fläche', `Beim ${wo(i)} Teil fehlt die Fläche. Er ist ${s.breit} breit und ${l} lang. Wie gross ist er?`, 'Fläche:', richtig, `Rechne Breite mal Länge.`, `${s.breit} ⋅ ${l} = ${f}`, b)
    return termKarte('Eine Länge', `Beim ${wo(i)} Teil fehlt die Länge. Er ist ${s.breit} breit und hat die Fläche ${f}. Wie lang ist er?`, 'Länge:', richtig, `Teile die Fläche ${f} durch die Breite.`, `${s.breit} ⋅ ${l} = ${f}`, b)
  })
}
function findenWeg(s: Extract<RechteckSpiel, { art: 'rFinden' }>): ErkKarte[] {
  const { a, b } = s.flaeche
  const f = umTerm(s.flaeche)
  const r = (k: number, x: Partial<Feld>) => bild({ art: 'feld', breit: 4, teile: [{ a: 1, b: 0 }, { a: 0, b: 3 }], glatt: true, links: String(k), oben: ['…', '…'], innen: [N(a), String(b)], ...x })
  const teilen = (k: number): ErkKarte[] => [
    termKarte('Der türkise Teil', `Das Rechteck ist ${k} breit. Sein türkiser Teil hat die Fläche ${N(a)}. Wie lang ist er?`, 'Länge:', N(a / k), `Teile ${N(a)} durch ${k}.`, `${k} ⋅ ${N(a / k)} = ${N(a)}`, r(k, { oben: [{ f: N(a / k) }, '…'] })),
    zahlKarte('Der graue Teil', `Der graue Teil ist auch ${k} breit und hat die Fläche ${b}. Wie lang ist er?`, 'Länge:', b / k, `Welche Zahl mal ${k} ergibt ${b}?`, `${b} ÷ ${k} = ${b / k}. Die ganze Länge ist ${umTerm({ a: a / k, b: b / k })}.`, r(k, { oben: [N(a / k), { f: String(b / k) }] })),
  ]
  const teiler = (k: number) => a % k === 0 && b % k === 0
  const suche = (k: number, titel: string): ErkKarte => {
    const falsch = Array.from({ length: 18 }, (_, i) => i + 2).filter((x) => !teiler(x))
    /* Zuerst Zahlen, die nur in einem der beiden Teile stecken: Das ist der typische Fehler */
    const wahl = [...falsch.filter((x) => a % x === 0 || b % x === 0), ...falsch.filter((x) => a % x && b % x)].slice(0, 3)
    return { titel, auftrag: `Die Fläche ist ${f}. Die Breite muss in ${N(a)} und in ${b} aufgehen. Welche dieser Breiten passt?`, bild: bild({ art: 'feld', breit: 4, teile: [{ a: 1, b: 0 }, { a: 0, b: 3 }], glatt: true, links: { f: String(k) }, oben: ['…', '…'], innen: [N(a), String(b)] }), label: '', art: 'wahl', wahl: [...wahl, k].sort((x, y) => x - y).map(String), richtig: String(k), tipp: `Teile zuerst ${a} durch diese Zahl, dann ${b}. Beides muss aufgehen.`, loesung: `${a} ÷ ${k} = ${a / k} und ${b} ÷ ${k} = ${b / k}. Beides geht auf.`, lob: `${a} ÷ ${k} = ${a / k} und ${b} ÷ ${k} = ${b / k}. Beides geht auf.` }
  }
  const [k, k2] = s.loesung
  if (s.breiten[0] === null) return [suche(k, 'Eine Breite suchen'), ...teilen(k)]
  if (s.breiten[1] === null) return [...teilen(k), suche(k2, 'Eine andere Breite')]
  return [...teilen(k), termKarte('Das andere Rechteck', `Das andere Rechteck ist ${k2} breit und hat dieselbe Fläche ${f}. Wie lang ist es?`, 'Länge:', umTerm({ a: a / k2, b: b / k2 }), `Teile beide Teile der Fläche durch ${k2}.`, `${k2}(${umTerm({ a: a / k2, b: b / k2 })}) = ${f}`, r(k2, { oben: [{ f: N(a / k2) }, { f: String(b / k2) }] }))]
}

/* ═══════ 2. Zahlentricks ═══════ */
/** Eine Anweisung am Bild: Beutel sind n, Kugeln sind einzelne Zahlen */
function schrittKarte(vor: TrickStand, s: TrickSchritt, platz: number, kugeln: number, vorher = ''): ErkKarte {
  const nach = trickSchritt(vor, s)
  const [v, n] = [standTerm(vor), standTerm(nach)]
  const b = bild({ art: 'beutel', vor, schritt: s, platz, kugeln })
  const auf = `${vorher || `Du hast ${v}.`} ${schrittText(s)}`
  if (s.art === 'mal') return vor.b
    ? zahlKarte(`Mal ${s.z}`, `${auf} Jetzt hast du ${s.z}-mal ${v}. Das sind ${nach.a} Beutel. Wie viele Kugeln sind es?`, 'Kugeln:', nach.b, `Die ${vor.b} Kugeln gibt es nicht nur einmal.`, `${s.z} ⋅ ${vor.b} = ${nach.b}. Als Term: ${s.z}(${v}) = ${n}`, b)
    : zahlKarte(`Mal ${s.z}`, `${auf} Wie viele Beutel hast du jetzt?`, 'Beutel:', nach.a, `Du hast ${s.z}-mal so viel wie vorher.`, `${s.z} ⋅ ${v} = ${n}`, b)
  if (s.art === 'durch') {
    const eins = `${/[+−]/.test(n) ? `${s.z}(${n})` : `${s.z} ⋅ ${n}`} = ${v}`
    return termKarte(s.z === 2 ? 'Halbieren' : `Durch ${s.z}`, `${auf} Verteile alles auf ${s.z} gleiche Reihen. Was liegt in einer Reihe?`, 'Term:', n, `Verteile die Beutel und die Kugeln.`, eins, b)
  }
  if (s.art === 'weg') return nach.a ? termKarte('Deine Zahl weg', `${auf} Was bleibt?`, 'Term:', n, `Nimm einen Beutel weg.`, `${v}−n = ${n}`, b) : zahlKarte('Deine Zahl weg', `${auf} Deine Zahl ist der Beutel. Wie viel bleibt?`, 'Es bleibt:', nach.b, `Nimm nur den Beutel weg.`, `${v}−n = ${n}. Das gilt für jede Zahl.`, b)
  return zahlKarte(s.art === 'plus' ? 'Dazuzählen' : 'Wegzählen', `${auf} Wie viele Kugeln sind es jetzt?`, 'Kugeln:', nach.b, `Die Beutel bleiben gleich. Nur die Zahl ohne n ändert sich.`, `${vor.b} ${s.art === 'plus' ? '+' : '−'} ${s.z} = ${nach.b}. Als Term: ${n}`, b)
}
/** Alle Anweisungen als Karten. Das Dazuzählen am Anfang (n+3) ist klar und steht im Text */
function kette(schritte: TrickSchritt[]): ErkKarte[] {
  const st = trickStaende(schritte)
  const [platz, kugeln] = [Math.max(...st.map((x) => x.a)), Math.max(...st.map((x) => Math.ceil(x.b / Math.max(1, x.a))))]
  return schritte.flatMap((s, i) => {
    if (s.art === 'plus') return []
    const davor = schritte[i - 1]
    return [schrittKarte(st[i], s, platz, kugeln, `${i === 0 || (i === 1 && davor?.art === 'plus') ? 'Deine Zahl ist n, ein Beutel. ' : ''}${davor?.art === 'plus' ? `${i === 1 ? '' : `Du hast ${standTerm(st[i - 1])}. `}Mit «${schrittKurz(davor)}» wird daraus ${standTerm(st[i])}.` : i ? `Du hast ${standTerm(st[i])}.` : ''}`.trim())]
  })
}
function rueckKarten(e: TrickStand, p: { name: string; zahl: number }): ErkKarte[] {
  const w = trickWert(e, p.zahl)
  const t = standTerm(e)
  const rest = w - e.b
  const st = (gesucht: 'rest' | 'n') => bild({ art: 'streifen', k: e.a, rest: e.b, ganz: w, gesucht })
  if (e.a === 1) return [e.b ? zahlKarte('Rückwärts rechnen', `Der ganze Trick ist kurz ${t}. ${p.name} hat am Schluss ${w}. Welche Zahl war es am Anfang?`, 'Zahl:', p.zahl, `n und der graue Teil sind zusammen ${w}.`, `${w} − ${e.b} = ${p.zahl}`, st('n')) : zahlKarte('Rückwärts rechnen', `Der ganze Trick ist kurz ${t}. ${p.name} hat am Schluss ${w}. Welche Zahl war es am Anfang?`, 'Zahl:', p.zahl, `Am Schluss steht wieder die gedachte Zahl.`, `n ist hier ${w}.`, st('n'))]
  const teilen = zahlKarte('Durch die Anzahl n', `${N(e.a)} ist ${rest}. Wie gross ist ein n?`, 'Zahl:', p.zahl, `Verteile ${rest} gleichmässig auf alle n.`, `${rest} ÷ ${e.a} = ${p.zahl}. Das ist die Zahl von ${p.name}.`, st('n'))
  return e.b ? [zahlKarte('Rückwärts rechnen', `Der ganze Trick ist kurz ${t}. ${p.name} hat am Schluss ${w}. Wie viel davon gehört zu ${N(e.a)}?`, `${N(e.a)}:`, rest, `${N(e.a)} und ${e.b} sind zusammen ${w}.`, `${w} − ${e.b} = ${rest}`, st('rest')), teilen] : [teilen]
}
function lesenWeg(s: Extract<RechteckSpiel, { art: 'rLesen' }>): ErkKarte[] {
  const st = trickStaende(s.schritte)
  const [erste, dann] = s.schritte
  /* Beim leichten Trick (mal, plus, durch) ist das erste Mal schon im Text */
  const k = erste.art === 'mal' && dann.art === 'plus' ? kette(s.schritte).slice(1) : kette(s.schritte)
  if (erste.art === 'mal') k[0].auftrag = `Deine Zahl ist n, ein Beutel. Mit «${schrittKurz(erste)}» und «${schrittKurz(dann)}» wird daraus ${standTerm(st[2])}. ${schrittText(s.schritte[2])} Verteile alles auf gleiche Reihen. Was liegt in einer Reihe?`
  return [...k, ...rueckKarten(st[st.length - 1], s.personen[0])]
}
function bauenWeg(s: Extract<RechteckSpiel, { art: 'rTrick' }>): ErkKarte[] {
  const k = s.loesung.map((i) => s.karten[i])
  const st = trickStaende(k)
  if (k[0].art !== 'mal') return kette(k)
  const mal = k[0].z
  const ziel = standTerm(s.ziel)
  return [
    termKarte('Vom Ende her denken', `Am Schluss soll ${ziel} dastehen. Davor wird durch ${mal} geteilt. Was muss also vor dem Teilen dastehen?`, 'Term:', standTerm(st[2]), `Vor dem Teilen gibt es ${mal} gleiche Reihen. In jeder liegt ${ziel}.`, `${mal}(${ziel}) = ${standTerm(st[2])}`, bild({ art: 'beutel', vor: s.ziel, schritt: { art: 'mal', z: mal }, platz: mal, kugeln: s.ziel.b })),
    zahlKarte('Der Anfang', `Am Anfang ist es nur n. «${schrittKurz(k[0])}» macht daraus ${standTerm(st[1])}. Du brauchst ${standTerm(st[2])}. Wie viel musst du noch dazuzählen?`, 'Dazu:', st[2].b, `Vergleiche ${standTerm(st[1])} und ${standTerm(st[2])}.`, `Zu ${standTerm(st[1])} fehlen noch ${st[2].b}. Danach teilst du durch ${mal}.`, bild({ art: 'beutel', vor: st[1], schritt: k[1], platz: mal, kugeln: s.ziel.b, schrittWeg: true })),
  ]
}

/* ═══════ 3. Stimmt das immer? ═══════ */
/** Warum ein Term gerade, ungerade oder mal so, mal so ist */
function warum(t: string, korb: 'g' | 'u' | 'm'): string {
  const x = netto(t)
  const k = umTerm(x)
  const vor = k === t ? '' : `${t} ist dasselbe wie ${k}. `
  if (korb === 'm') return `${vor}Bei n = 1 ergibt es ${x.a + x.b}, bei n = 2 ergibt es ${2 * x.a + x.b}. Also mal so, mal so.`
  return `${vor}${N(x.a)} ist immer gerade. ${x.b ? `Dazu kommt ${x.b}, das ist ${x.b % 2 ? 'ungerade. Es bleibt immer 1 übrig' : 'auch gerade'}.` : ''}`.trim()
}
function koerbeWeg(s: Extract<RechteckSpiel, { art: 'rKoerbe' }>): ErkKarte[] {
  const wahl = [KORB_NAME.g, KORB_NAME.u, KORB_NAME.m]
  return s.terme.filter((x, i) => s.terme.findIndex((y) => y.korb === x.korb) === i).slice(0, 3).map((x, i) => ({
    titel: ['Eine Karte prüfen', 'Die zweite Karte', 'Die dritte Karte'][i], auftrag: i ? `Jetzt ${x.t}. Verändere n und schau auf die Paare. Wie ist das Ergebnis?` : `Verändere n bei ${x.t}. Lassen sich alle Punkte zu Paaren legen, ist das Ergebnis gerade. Wie ist es hier?`,
    bild: bild({ art: 'probe', term: x.t, gruppe: 2, bis: 5 }), label: '', art: 'wahl' as const, wahl, richtig: KORB_NAME[x.korb], tipp: `Probiere mindestens drei Zahlen für n. Schau, ob ein Punkt übrig bleibt.`, loesung: warum(x.t, x.korb), lob: warum(x.t, x.korb),
  }))
}
function gegenWeg(s: Extract<RechteckSpiel, { art: 'rGegen' }>): ErkKarte[] {
  const wert = (t: ANB, n: number) => t.a * n + t.b
  const l = s.saetze.map((x, i) => {
    const m = x.art === 'teilbar' ? x.r.b : 2
    const [w, r] = [wert(x.l, x.bei), wert(x.r, x.bei)]
    const [tl, tr] = [umTerm(x.l), umTerm(x.r)]
    const weg = x.art === 'groesser' ? `Bei n = ${x.bei} ist ${tl} = ${w} und ${tr} = ${r}. ${w === r ? 'Beide sind gleich gross.' : `${w} ist kleiner als ${r}.`} Der Satz ist falsch.`
      : `Bei n = ${x.bei} ist ${tl} = ${w}. ${x.art === 'teilbar' ? `${w} ist nicht durch ${m} teilbar.` : `${w} ist ${w % 2 ? 'ungerade' : 'gerade'}.`} Der Satz ist falsch.`
    const was = x.art === 'groesser' ? 'Schau auf die Länge der Balken.' : x.art === 'teilbar' ? `Die Punkte liegen in ${m}er-Gruppen.` : 'Die Punkte liegen in Paaren.'
    return zahlKarte(i ? ['', 'Der zweite Satz', 'Der dritte Satz'][i] : 'Zahlen probieren', `«${gegenText(x)}» Verändere n. ${was} Bei welcher Zahl ist der Satz zum ersten Mal falsch?`, 'n =', x.bei, x.art === 'groesser' ? `Falsch ist der Satz, sobald der obere Balken nicht mehr länger ist.` : x.art === 'teilbar' ? `Falsch ist der Satz, wenn die letzte Gruppe nicht voll ist.` : x.art === 'gerade' ? `Falsch ist der Satz, sobald ein Punkt übrig bleibt.` : `Falsch ist der Satz, sobald kein Punkt übrig bleibt.`, weg,
      bild({ art: 'probe', term: tl, gruppe: m, ...(x.art === 'groesser' ? { gegen: tr } : {}), bis: Math.max(5, x.bei + 2), ziel: x.bei }))
  })
  if (l.length > 1) return l
  const x = s.saetze[0]
  const [w, r] = [wert(x.l, 1), wert(x.r, 1)]
  const t = umTerm(x.l)
  const stimmt = x.art === 'groesser' ? `${umTerm(x.r)} ist dann ${r}. ${w} ist grösser` : x.art === 'teilbar' ? `${w} ist durch ${x.r.b} teilbar` : `${w} ist ${x.art}`
  return [zahlKarte('Eine Zahl einsetzen', `«${gegenText(x)}» Beginne mit n = 1. Wie viel ergibt ${t}?`, 'Ergebnis:', w, `Schreibe 1 für n und rechne aus.`, `${stimmt}. Hier stimmt der Satz. Für «immer» reicht das aber nicht.`), ...l]
}
function beweisWeg(s: Extract<RechteckSpiel, { art: 'rBeweis' }>): ErkKarte[] {
  const summe = beweisSumme(s)
  const { a, b } = netto(summe)
  const eins = umTerm({ a: 1, b: b / a })
  const su = (gesucht: 'n' | 'z' | 'gruppen', verteilt = false) => bild({ art: 'summe', zahlen: s.zahlen, gesucht, verteilt })
  const l = s.summeDa ? [] : [
    zahlKarte('Alle n', `Jede Zeile ist eine Zahl. Ein Beutel ist n. Wie viele n sind es zusammen?`, 'Anzahl n:', a, `Zähle nur die Beutel.`, `Zusammen sind es ${N(a)}.`, su('n')),
    zahlKarte('Alle Kugeln', `Jetzt die Kugeln.${s.zahlen.some((x) => x.b > 12) ? ' Auf den Schildern steht, wie viele es sind.' : ''} Wie viele sind es zusammen?`, 'Kugeln:', b, `Zähle nur die Zahlen ohne n zusammen.`, `${s.zahlen.filter((x) => x.b).map((x) => x.b).join(' + ')} = ${b}. Die Summe ist ${summe}.`, su('z')),
  ]
  l.push(termKarte('Gleiche Gruppen', `Die Summe ist ${summe}. Verteile sie auf ${a} gleiche Gruppen, also in jede einen Beutel. Was liegt in einer Gruppe?`, 'Term:', eins, `Verteile auch die ${b} Kugeln auf ${a} Gruppen.`, `${summe} = ${a}(${eins})`, su('gruppen')))
  if (s.summeDa) l.push(zahlKarte('Was heisst das?', `${summe} = ${a}(${eins}). Das sind immer gleiche Gruppen, egal welche Zahl n ist. Wie viele Gruppen sind es?`, 'Gruppen:', a, `Schau auf die Zahl vor der Klammer.`, `Es sind immer ${a} gleiche Gruppen. Darum ist die Summe immer durch ${a} teilbar.`, su('gruppen', true)))
  return l
}

/* ═══════ Der Weg zu einer Aufgabe ═══════ */
export function rechteckWeg(a: Aufgabe): ErkKarte[] {
  const s = a.spiel as RechteckSpiel
  switch (s.art) {
    case 'rBeet': return absteckenWeg(s)
    case 'rPaare': return paareWeg(s)
    case 'rTerm': return termWeg(s)
    case 'rSchnitt': return schnittWeg(s)
    case 'rTabelle': return tabelleWeg(s)
    case 'rFinden': return findenWeg(s)
    case 'rKette': return kette(s.schritte)
    case 'rTrick': return bauenWeg(s)
    case 'rLesen': return lesenWeg(s)
    case 'rKoerbe': return koerbeWeg(s)
    case 'rGegen': return gegenWeg(s)
    case 'rBeweis': return beweisWeg(s)
  }
}
/** Aufgaben derselben Art: gleiche Vorlage, gleiche Schwierigkeit, gleiche Form */
export const rechteckBauart = (a: Aufgabe): string => { const s = a.spiel as RechteckSpiel; return `${a.vorlage}|${a.schwierigkeit}|${s.art === 'rTerm' ? s.form : ''}` }
