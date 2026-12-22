/* Der Weg für die Erklärungen zu Grundoperationen, Level 5 (siehe docs/GRUNDOPERATIONEN-ERKLAERUNGEN-5.md).
   Zwei Bilder tragen das Level: Die Geschichte wird zu einem Streifen, und beim Einkaufen helfen Kassenzettel und Kasse. */
import type { Aufgabe, GrundSpiel5 } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import type { Wechsel } from './erklaerungGrund3'
import { auswahl, wahl, zahl } from './erklaerungGrund1'
import { kette, rechenTipp, ruhig, teileVon, type Teil } from './erklaerungGrund4'
import { lies, musterSchritte } from './grundStufe4'
import { aktionText, auswahlLoesungen, GRUND5_VORLAGEN, kassenWerte, textStuecke } from './grundStufe5'
import { tausender } from './zahlAnzeige'

/** b: Breite im Verhältnis, f: Farbe, weg: wird nach der Antwort blass (abgeschnitten) */
export interface Stueck { b: number; t: Wechsel; f: 'a' | 'b' | 'leer'; weg?: boolean }
/** Ein Streifen mit Klammer darunter. platz: So breit ist der ganze Platz (dann kann der Streifen nach der Antwort wachsen) */
export interface Streifen { stuecke: Stueck[]; klammer?: Wechsel; platz?: number }
/** Ein Stück der Geschichte. nr: Angabe zum Antippen, alt: durchgestrichene Zahl davor, neu: leuchtet, weg: wird nicht gebraucht */
export interface TextStueck { t: string; nr: number; alt?: string; neu?: boolean; weg?: boolean }
export interface Geschichte { stuecke: TextStueck[]; frage: string }
export type GrundBild5 =
  /** Geschichte, darunter Plan, Rechnung oder Streifen. spaet: Der Streifen erscheint erst nach der Antwort, danach: So sieht er nach der Antwort aus */
  | { art: 'geschichte'; text: Geschichte; tippbar?: boolean; plan?: Wechsel[]; rechnung?: { vor: Teil[]; nach: Teil[] }; streifen?: Streifen; danach?: Streifen; spaet?: boolean }
  /** Kassenzettel, darunter Waren mit Preisschild oder ein Streifen */
  | { art: 'kasse'; zeilen: KassenZeile[]; aktion: string; waren?: { n: number; preis: number; fr3?: boolean; neu?: number }; tippbar?: boolean; streifen?: Streifen }
  | { art: 'kind'; text: Geschichte; schilder: { name: string; preis: number }[]; summe: string }
  /** Kosten und Kasse untereinander. diff: Was übrig bleibt oder fehlt */
  | { art: 'vergleich'; kosten: number[]; kasse: number; diff?: Wechsel }
  | { art: 'angebote'; text: Geschichte; angebote: { name: string; preis: number; an?: boolean; spaeter?: boolean }[]; streifen?: Streifen }
/** fleck: Diese Zahl ist verschmiert (nach der Antwort steht sie da, wenn «d» gesetzt ist) */
export interface KassenZeile { anzahl: Wechsel; name: string; preis: Wechsel; r: Wechsel; an?: boolean; fleck?: 'anzahl' | 'preis'; summe?: boolean }

type Art<A extends GrundSpiel5['art']> = Extract<GrundSpiel5, { art: A }>
export type Schritt = { a: number; op: string; b: number; r: number; stueck: string }
const g = (x: GrundBild5): ErkBild => ({ art: 'grund5', g: x })
const z = tausender

function schritteVon(rechnung: string): Schritt[] {
  return musterSchritte(rechnung).map((s) => {
    const [a, op, b] = s.stueck.split(' ')
    return { a: Number(a), op, b: Number(b), r: s.wert, stueck: s.stueck }
  })
}
const gleichung = (s: Schritt) => `${z(s.a)} ${s.op} ${z(s.b)} = ${z(s.r)}`
/** Ein Rechenweg als Tipp, nie das Ergebnis */
export function tippZu(s: Schritt): string {
  const { a, op, b, r } = s
  if (op === '·' && a > 10 && b > 10 && b % 10) return ruhig(`Rechne zuerst ${a} · ${b - (b % 10)}, dann noch ${a} · ${b % 10}.`, r, `Zerlege die ${b} in Zehner und Einer.`)
  if (op === ':' && r > 10 && r % 10) {
    const gross = b * 10 * Math.floor(r / 10)
    return ruhig(`Rechne zuerst ${z(gross)} : ${b}. Teile dann auch den Rest.`, r, `Wie oft passt ${b} in ${z(a)}?`)
  }
  if (op === '−' && b > 100 && b % 10 === 0 && b % 100 && r > 30) return ruhig(`Rechne zuerst ${z(a)} − ${b - (b % 100)}, dann noch − ${b % 100}.`, r, 'Nimm zuerst die Hunderter weg.')
  return rechenTipp(a, op, b)
}

/* ---------- Geschichte ---------- */
const stuecke = (text: string): TextStueck[] => textStuecke(text).map((x) => ({ t: x.text.replace(/(\d) (?=[A-Za-zÄÖÜ])/g, '$1\u00a0'), nr: x.nr }))
const geschichte = (text: string, frage: string, zusatz = ''): Geschichte => ({ stuecke: [...stuecke(text), ...(zusatz ? [{ t: ` ${zusatz}`.replace(/(\d) Fr\./g, '$1\u00a0Fr.'), nr: -1, neu: true }] : [])], frage })
const ohne = (x: Geschichte, weg: number[]): Geschichte => ({ ...x, stuecke: x.stuecke.map((s) => (weg.includes(s.nr) ? { ...s, weg: true } : s)) })

/* ---------- Streifen ---------- */
const MIN = 0.17
/** Schmale Teile bleiben breit genug für ihre Zahl */
const breiten = (a: number, b: number): [number, number] => { const x = Math.min(1 - MIN, Math.max(MIN, a / (a + b))); return [x, 1 - x] }
/** Aufteilen: Die Grösse eines Stücks ist bekannt («Stücke von je 5 Metern»), gesucht ist die Anzahl. Sonst wird verteilt. */
export const aufteilen = (text: string, b: number) => new RegExp(`(zu je|von je|mit je|jeden Tag|schlafen|Topf kommen|Pizza hat) \\[?${b}\\b`).test(text)
type Wo = 'a' | 'b' | 'r'
/** Der Streifen zu einem Rechenschritt. offen: Diese Zahl ist noch ein Fragezeichen, zeigt: Sie erscheint nach der Antwort */
function streifen(s: Schritt, text: string, offen: Wo = 'r', zeigt = true, wort = ''): Streifen {
  const w = (wo: Wo): Wechsel => (wo === offen ? { t: '?', an: true, ...(zeigt ? { d: z(s[wo]) } : {}) } : { t: z(s[wo]) })
  const hinten = (x: Wechsel): Wechsel => (wort ? { ...x, t: `${x.t} ${wort}`, ...(x.d ? { d: `${x.d} ${wort}` } : {}) } : x)
  if (s.op === '+' || s.op === '−') {
    const plus = s.op === '+'
    /* Das Wort «gesucht» braucht Platz */
    const roh = plus ? breiten(s.a, s.b) : breiten(s.r, s.b)
    const p = !plus && offen !== 'r' ? Math.max(roh[0], 0.32) : roh[0]
    const q = 1 - p
    const rest: Wechsel = plus ? w('a') : offen === 'r' ? w('r') : { t: 'gesucht' }
    const ende: Wechsel = plus ? (offen === 'r' ? w('r') : { t: 'gesucht' }) : w('a')
    return { stuecke: [{ b: p, t: rest, f: plus && offen !== 'a' ? 'a' : 'leer' }, { b: q, t: w('b'), f: offen === 'b' ? 'leer' : 'b', weg: !plus && offen === 'r' }], klammer: plus ? hinten(ende) : ende }
  }
  const lauter = (n: number, t: Wechsel, f: Stueck['f']): Stueck[] => (n <= 10 ? Array.from({ length: n }, () => ({ b: 1 / n, t, f })) : [0, 1, 2, 3, 4].map((i) => ({ b: i === 3 ? 0.14 : 0.215, t: i === 3 ? { t: '…' } : t, f: i === 3 ? 'leer' : f })))
  if (s.op === '·') return { stuecke: lauter(s.a, { t: z(s.b) }, 'a'), klammer: s.a > 10 ? { t: `${s.a}-mal ${s.b}, zusammen ?`, ...(zeigt ? { d: `${s.a}-mal ${s.b}, zusammen ${z(s.r)}` } : {}) } : hinten(w('r')) }
  if (offen === 'b') return { stuecke: [{ b: 1, t: { t: `${z(s.a)} auf ? verteilt` }, f: 'a' }] }
  if (aufteilen(text, s.b)) return { stuecke: [0, 1, 2, 3, 4].map((i) => ({ b: i === 3 ? 0.14 : 0.215, t: { t: i === 3 ? '…' : z(s.b) }, f: i === 3 ? 'leer' : 'a' })), klammer: { t: `?-mal ${s.b} gibt ${z(s.a)}`, ...(zeigt ? { d: `${z(s.r)}-mal ${s.b} gibt ${z(s.a)}` } : {}) } }
  return { stuecke: lauter(s.b, w('r'), 'a'), klammer: { t: s.b > 10 ? `${z(s.a)} auf ${s.b} verteilt` : z(s.a) } }
}
const fragezeichen = (s: Schritt, text: string): Streifen => streifen(s, text, 'r', false)

/* ---------- Detektiv ---------- */
/** Eine Zahl im Text ändern: «Stell dir vor, es sind 67 statt 57 Minuten.» */
function andere(angabe: string): { alt: number; neu: number; wort: string } {
  const [, n, wort] = /^(\d+)[\s\u00a0]+(.+)$/.exec(angabe)!
  const alt = Number(n)
  return { alt, neu: alt + (alt >= 30 ? 10 : 1), wort }
}
const vorstellen = (x: ReturnType<typeof andere>) => (x.wort === 'Uhr' ? `Stell dir vor, es ist ${x.neu} statt ${x.alt} Uhr.` : `Stell dir vor, es sind ${x.neu} statt ${x.alt} ${x.wort}`.replace(/([^.])$/, '$1.'))
const geaendert = (t: Geschichte, nr: number, x: ReturnType<typeof andere>): Geschichte => ({ ...t, stuecke: t.stuecke.map((s) => (s.nr === nr ? { ...s, alt: String(x.alt), t: `${x.neu}\u00a0${x.wort}`, neu: true } : s)) })
const jaNein = (k: { titel: string; auftrag: string; bild: ErkBild; tipp: string }, ja: boolean, weg: string) => wahl(k, ['Ja', 'Nein'], ja ? 'Ja' : 'Nein', weg)

/** Zu jeder Geschichte: was man zuerst wissen muss, ein Irrweg, die Zwischenfrage, was man dabei zählt */
const ZWISCHEN: [string, string, string, string, string][] = [
  ['Im Lager', 'Wie viele Kinder noch da sind', 'Wie viele Zelte alle Kinder brauchen', 'Wie viele Kinder sind noch da?', 'Kinder'],
  ['Ein Konzert', 'Was alle Tickets zusammen kosten', 'Wie viel nach einem Ticket übrig ist', 'Was kosten alle Tickets zusammen?', 'Franken'],
  ['Ein Bauer', 'Wie viele Eier es zusammen sind', 'Wie viele Eier jedes Huhn legt', 'Wie viele Eier sind es zusammen?', 'Eier'],
  ['Ein Lastwagen', 'Wie viele Äpfel in allen Kisten sind', 'Wie viele Kisten faule Äpfel haben', 'Wie viele Äpfel sind in allen Kisten zusammen?', 'Äpfel'],
  ['Ein Kinosaal', 'Wie viele Plätze der ganze Saal hat', 'Wie viele Reihen ganz leer sind', 'Wie viele Plätze hat der ganze Saal?', 'Plätze'],
  ['Eine Schule hat', 'Was alle Bälle zusammen kosten', 'Was ein Ball und ein Netz kosten', 'Was kosten alle Bälle zusammen?', 'Franken'],
  ['Jan ist', 'Wie viele Längen Jan zusammen schwimmt', 'An welchem Tag Jan mehr schwimmt', 'Wie viele Längen schwimmt Jan zusammen?', 'Längen'],
  ['Ein Buch hat', 'Wie viele Seiten noch fehlen', 'Wie viele Tage das ganze Buch braucht', 'Wie viele Seiten fehlen noch?', 'Seiten'],
  ['Ein leerer Bus', 'Wie viele Personen zusammen einsteigen', 'Wann mehr Personen einsteigen', 'Wie viele Personen steigen zusammen ein?', 'Personen'],
  ['Tim spart', 'Wie viel Geld Tim gespart hat', 'Wie lange Tim spielen kann', 'Wie viel Geld hat Tim gespart?', 'Franken'],
]
const einheit = (e: string) => (e === 'Fr.' ? 'Franken' : e)
const schluss = (s: Schritt, e: string) => `${gleichung(s)}${e === 'Fr.' ? ' Fr.' : ''}`

function detektivWeg(s: Art<'detektiv'>, leicht: boolean): ErkKarte[] {
  const t = geschichte(s.text, s.frage)
  const angaben = t.stuecke.filter((x) => x.nr >= 0)
  const st = schritteVon(s.rechnung)
  const letzter = st[st.length - 1]
  const wort = einheit(s.einheit)
  const weg = s.unnoetig[s.unnoetig.length - 1]
  const x = andere(angaben[weg].t)
  const titel = 'Ändert sich die Antwort?'
  if (leicht) {
    const [e] = st
    /* Eine nötige Zahl ändern: beim Verteilen die Anzahl der Teile, sonst die erste Zahl */
    const wer = e.op === ':' && !aufteilen(s.text.replace(/[[\]]/g, ''), e.b) ? 'b' : 'a'
    const nr = angaben.find((y) => !s.unnoetig.includes(y.nr) && y.t.startsWith(String(e[wer])))!.nr
    const y = andere(angaben[nr].t)
    const glatt = s.text.replace(/[[\]]/g, '')
    const alt = streifen(e, glatt, 'r', false, wort)
    const neu = { ...e, [wer]: y.neu }
    neu.r = e.op === '+' ? neu.a + neu.b : e.op === '−' ? neu.a - neu.b : e.r
    const ganz = (q: Schritt) => (q.op === '+' ? q.r : q.a)
    const platz = e.op === ':' ? 1 : ganz(neu) / ganz(e)
    const danach = streifen(neu, glatt, 'r', false, wort)
    const falsch = { '·': `${e.a} + ${e.b}`, ':': `${e.a} − ${e.b}`, '−': `${e.a} + ${e.b}`, '+': `${Math.max(e.a, e.b)} − ${Math.min(e.a, e.b)}` }[e.op]!
    return [
      jaNein({ titel, auftrag: `${vorstellen(x)} Ändert sich die Antwort auf die Frage?`, bild: g({ art: 'geschichte', text: geaendert(t, weg, x), streifen: alt }), tipp: 'Lies die Frage noch einmal. Kommt diese Angabe darin vor?' }, false, 'Der Streifen bleibt gleich. Diese Angabe brauchst du nicht.'),
      jaNein({ titel: 'Und jetzt?', auftrag: `${vorstellen(y)} Ändert sich die Antwort jetzt?`, bild: g({ art: 'geschichte', text: geaendert(ohne(t, [weg]), nr, y), streifen: { ...alt, ...(e.op === ':' ? {} : { platz }) }, danach: { ...danach, ...(e.op === ':' ? {} : { platz: 1 }) } }), tipp: 'Lies die Frage noch einmal. Hat diese Angabe damit zu tun?' }, true, 'Der Streifen ändert sich. Diese Angabe brauchst du.'),
      wahl({ titel: 'Die Rechnung', auftrag: 'Welche Rechnung passt zum Streifen?', bild: g({ art: 'geschichte', text: ohne(t, [weg]), streifen: alt }), tipp: e.op === '·' || e.op === ':' ? 'Der Streifen hat lauter gleiche Stücke.' : 'Was ist im Streifen gesucht: ein Teil oder das Ganze?' }, e.a % 2 ? [falsch, e.stueck] : [e.stueck, falsch], e.stueck, `${e.stueck} passt zum Streifen.`),
      zahl({ titel: 'Ausrechnen', auftrag: s.frage, bild: g({ art: 'geschichte', text: ohne(t, [weg]), streifen: streifen(e, glatt, 'r', true, wort) }), tipp: tippZu(e) }, `${wort}:`, e.r, schluss(e, s.einheit)),
    ]
  }
  const glatt = s.text.replace(/[[\]]/g, '')
  const [, richtig, irrweg, frage, was] = ZWISCHEN.find(([a]) => glatt.startsWith(a))!
  const andereNr = s.unnoetig[0]
  const kurz = ohne(t, s.unnoetig)
  const verboten = (e: string) => (s.unnoetig.includes(Number(e)) ? 'Diese Angabe ist schon gestrichen. Es gibt noch eine.' : 'Diese Angabe brauchst du. Ändere in Gedanken eine andere Zahl.')
  return [
    jaNein({ titel, auftrag: `${vorstellen(x)} Ändert sich die Antwort auf die Frage?`, bild: g({ art: 'geschichte', text: geaendert(t, weg, x) }), tipp: 'Lies die Frage noch einmal. Kommt diese Angabe darin vor?' }, false, 'Die Antwort bleibt gleich. Diese Angabe brauchst du nicht.'),
    auswahl({ titel: 'Noch eine', auftrag: 'Eine zweite Angabe brauchst du auch nicht. Tippe sie an.', bild: g({ art: 'geschichte', text: ohne(t, [weg]), tippbar: true }), tipp: verboten('-1'), tippZu: verboten }, [andereNr], `${angaben[andereNr].t} brauchst du nicht.`),
    wahl({ titel: 'Der erste Schritt', auftrag: 'Was musst du zuerst wissen?', bild: g({ art: 'geschichte', text: kurz, streifen: fragezeichen(st[0], glatt), spaet: true }), tipp: 'Was brauchst du, bevor du die Frage beantworten kannst?' }, st[0].a % 2 ? [irrweg, richtig] : [richtig, irrweg], richtig, `Darum rechnest du zuerst ${st[0].stueck}.`),
    zahl({ titel: 'Ausrechnen', auftrag: frage, bild: g({ art: 'geschichte', text: kurz, streifen: streifen(st[0], glatt) }), tipp: tippZu(st[0]) }, `${was}:`, st[0].r, gleichung(st[0])),
    zahl({ titel: 'Der zweite Schritt', auftrag: `Das weisst du jetzt: ${st[0].r} ${was}. ${s.frage}`, bild: g({ art: 'geschichte', text: kurz, streifen: streifen(letzter, glatt) }), tipp: tippZu(letzter) }, `${wort}:`, letzter.r, schluss(letzter, s.einheit)),
  ]
}

/* ---------- Eine Angabe fehlt ---------- */
const BEKANNT: [string, string, string][] = [
  ['gehen in den Zoo', 'Wie viel kostet der Eintritt für alle Kinder?', 'Franken'],
  ['Eine Bäckerei', 'Wie viele Brötchen backt die Bäckerei?', 'Brötchen'],
  ['Ein Bus', 'Wie viele Personen bleiben im Bus, wenn die anderen ausgestiegen sind?', 'Personen'],
  ['Familie Keller', 'Wie viele km ist die Familie schon gefahren?', 'km'],
  ['Nina', 'Wie viel kosten alle T-Shirts zusammen?', 'Franken'],
  ['Turnhalle', 'Wie viele Stühle stehen in der Turnhalle?', 'Stühle'],
  ['Ein Gärtner', 'Wie viele Blumen pflanzt der Gärtner ein?', 'Blumen'],
  ['Freunde kaufen', 'Wie viel kostet beides zusammen?', 'Franken'],
]
function lueckeWeg(s: Art<'luecke'>): ErkKarte[] {
  const t = geschichte(s.text, s.frage)
  const [, frage, was] = BEKANNT.find(([a]) => s.text.includes(a))!
  const st = schritteVon(s.rechnung)
  const fehlt = Number(/\d+/.exec(s.fragen[s.fehlt].angabe)![0])
  const stelle = st.findIndex((x) => (x.a === fehlt || x.b === fehlt) && !s.text.includes(` ${fehlt} `))
  const x = st[stelle < 0 ? st.length - 1 : stelle]
  const voll = geschichte(s.text, s.frage, s.fragen[s.fehlt].angabe)
  const alle = `${s.text} ${s.fragen[s.fehlt].angabe}`
  const wort = einheit(s.einheit)
  const waehle = s.fragen.filter((_, i) => i === s.fehlt || !s.schon.includes(i)).map((f) => f.frage)
  const suche = wahl({ titel: 'Was fehlt noch?', auftrag: 'Im Streifen fehlt eine Zahl. Welche Frage hilft dir weiter?', bild: g({ art: 'geschichte', text: t, streifen: streifen(x, alle, x.a === fehlt ? 'a' : 'b') }), tipp: 'Welche Antwort kannst du beim Fragezeichen hinschreiben?' }, waehle, s.fragen[s.fehlt].frage, s.fragen[s.fehlt].angabe)
  const rechne = (y: Schritt, titel: string, auftrag: string, label: string, text: Geschichte) => zahl({ titel, auftrag, bild: g({ art: 'geschichte', text, streifen: streifen(y, alle) }), tipp: tippZu(y) }, `${label}:`, y.r, y === st[st.length - 1] ? schluss(y, s.einheit) : gleichung(y))
  const ende = rechne(st[st.length - 1], 'Jetzt geht es', `Jetzt weisst du alles. ${s.frage}`, wort, voll)
  return x === st[0]
    ? [suche, rechne(st[0], 'Ausrechnen', frage, was, voll), ende]
    : [rechne(st[0], 'Was weisst du schon?', `Das kannst du schon ausrechnen: ${frage}`, was, t), suche, ende]
}

/* ---------- Plan legen ---------- */
function planWeg(s: Art<'plan'>): ErkKarte[] {
  const t = geschichte(s.text, s.frage)
  const st = schritteVon(s.rechnung)
  const karte = (i: number) => s.karten[s.loesung[i]]
  const falsche = s.karten.filter((_, i) => !s.loesung.includes(i))
  const strich = st[1].op === '+' || st[1].op === '−'
  const irrweg = falsche.find((k) => (strich ? /dazuzählen|wegnehmen/ : /mal | verteilen/).test(k)) ?? falsche[0]
  /** fertige: So viele Karten haben schon ein Ergebnis */
  const plan = (fertige: number, jetzt: number, d: string): Wechsel[] => st.map((x, i) => ({ t: `${i + 1}. ${i < fertige ? z(x.r) : '?'}`, ...(i === jetzt ? { an: true, d: `${i + 1}. ${d}` } : {}) }))
  const mische = (a: string, b: string) => (s.karten.indexOf(a) < s.karten.indexOf(b) ? [a, b] : [b, a])
  const wert = (i: number, letzte: boolean) => zahl({ titel: i ? (letzte ? 'Die letzte Karte' : 'Weiter') : 'Ausrechnen', auftrag: letzte ? `${st.length > 2 ? `Die letzte Karte heisst «${karte(i)}». ` : ''}${s.frage}` : `«${karte(i)}»: Wie viel gibt das?`, bild: g({ art: 'geschichte', text: t, plan: plan(i, i, z(st[i].r)), streifen: streifen(st[i], s.text) }), tipp: tippZu(st[i]) }, letzte ? `${einheit(s.einheit)}:` : 'Ergebnis:', st[i].r, letzte ? schluss(st[i], s.einheit) : gleichung(st[i]))
  return [
    wahl({ titel: 'Die erste Karte', auftrag: 'Welche Karte kannst du sofort rechnen?', bild: g({ art: 'geschichte', text: t, plan: plan(0, 0, st[0].stueck), streifen: fragezeichen(st[0], s.text), spaet: true }), tipp: 'Für diese Karte fehlt dir noch eine Zahl.' }, mische(karte(0), karte(1)), karte(0), `Damit beginnt der Plan: ${st[0].stueck}.`),
    wert(0, false),
    wahl({ titel: 'Die nächste Karte', auftrag: `Du hast ${z(st[0].r)}. Welche Karte kommt jetzt?`, bild: g({ art: 'geschichte', text: t, plan: plan(1, 1, st[1].stueck), streifen: fragezeichen(st[1], s.text), spaet: true }), tipp: strich ? 'Wird es in der Geschichte mehr oder weniger?' : 'Stell dir die Geschichte vor: Was passiert als Nächstes?' }, mische(karte(1), irrweg), karte(1), `Der Plan geht weiter mit ${st[1].stueck}.`),
    wert(1, st.length === 2),
    ...(st.length > 2 ? [wert(2, true)] : []),
  ]
}

/* ---------- Eine Rechnung bauen ---------- */
type Wahl3 = [frage: string, richtig: string, falsch: string, tipp: string]
/** Zu jeder Geschichte: das erste Stück, wie es weitergeht, die ganze Rechnung. a, b, c, d: Zahlen in der Reihenfolge der Rechnung */
const BAU: [string, (a: number, b: number, c: number, d: number) => [Wahl3, Wahl3, Wahl3]][] = [
  ['Schachteln sind je', (a, b, c, d) => [['', `${a} · ${b}`, `${c} : ${d}`, 'Die Kinder teilen alle Stifte, nicht nur die einzelnen.'], ['Nun kommen die einzelnen Stifte dazu. Wie geht die Rechnung weiter?', `${a} · ${b} + ${c}`, `${a} · ${b} − ${c}`, 'Werden es mehr oder weniger Stifte?'], [`${d} Kinder teilen alle Stifte. Welche Rechnung stimmt?`, `(${a} · ${b} + ${c}) : ${d}`, `${a} · ${b} + ${c} : ${d}`, 'Ohne Klammer werden nur die einzelnen Stifte geteilt.']]],
  ['Ein Laden hat', (a, b, c, d) => [['', `${a} · ${b}`, `${c} : ${d}`, 'Die faulen Äpfel kommen nicht in die Körbe.'], ['Die faulen Äpfel kommen weg. Wie geht die Rechnung weiter?', `${a} · ${b} − ${c}`, `${a} · ${b} + ${c}`, 'Werden es mehr oder weniger Äpfel?'], [`Die anderen kommen in ${d} Körbe. Welche Rechnung stimmt?`, `(${a} · ${b} − ${c}) : ${d}`, `${a} · ${b} − ${c} : ${d}`, 'Ohne Klammer werden nur die faulen Äpfel verteilt.']]],
  ['Zu einem Konzert', (a, b, c, d) => [['', `${a} + ${b}`, `${d} : ${c}`, 'Zuerst musst du wissen, wie viele Personen bezahlen.'], [`Alle bezahlen ${c} Fr. Welche Rechnung stimmt?`, `(${a} + ${b}) · ${c}`, `${a} + ${b} · ${c}`, 'Ohne Klammer bezahlen nur die Erwachsenen.'], [`Die Musik kostet ${d} Fr. Wie geht die Rechnung weiter?`, `(${a} + ${b}) · ${c} − ${d}`, `(${a} + ${b}) · ${c} + ${d}`, 'Bleibt danach mehr oder weniger Geld?']]],
  ['krank', (a, b, c, d) => [['', `${a} − ${b}`, `${b} : ${c}`, 'Die kranken Kinder bilden keine Gruppen.'], [`Die anderen bilden Gruppen zu je ${c} Kindern. Welche Rechnung stimmt?`, `(${a} − ${b}) : ${c}`, `${a} − ${b} : ${c}`, 'Ohne Klammer werden nur die kranken Kinder geteilt.'], [`Jede Gruppe bekommt ${d} Seile. Wie geht die Rechnung weiter?`, `(${a} − ${b}) : ${c} · ${d}`, `(${a} − ${b}) : ${c} : ${d}`, 'Braucht es mehr Seile als Gruppen oder weniger?']]],
  ['Eine Klasse hat', (a, b, c, d) => [['', `${b} · ${c}`, `${a} : ${d}`, 'Zuerst kauft die Klasse die Spiele.'], ['Die Klasse bezahlt die Spiele. Wie viel Geld bleibt?', `${a} − ${b} · ${c}`, `${a} + ${b} · ${c}`, 'Hat die Klasse danach mehr oder weniger Geld?'], [`Mit dem Rest kauft sie Bälle zu je ${d} Fr. Welche Rechnung stimmt?`, `(${a} − ${b} · ${c}) : ${d}`, `${a} − ${b} · ${c} : ${d}`, 'Ohne Klammer wird nicht der ganze Rest geteilt.']]],
  ['Zu einem Fest', (a, b, c, d) => [['', `${a} + ${b}`, `${d} : ${c}`, 'Zuerst musst du wissen, wie viele Personen essen.'], [`Jede Person isst ${c} Stück. Welche Rechnung stimmt?`, `(${a} + ${b}) · ${c}`, `${a} + ${b} · ${c}`, `Ohne Klammer essen nur die Erwachsenen je ${c} Stück.`], [`Eine Pizza hat ${d} Stücke. Wie geht die Rechnung weiter?`, `(${a} + ${b}) · ${c} : ${d}`, `(${a} + ${b}) · ${c} · ${d}`, 'Braucht es mehr Pizzen als Stücke oder weniger?']]],
  ['Freunde haben', (a, b, c, d) => [['', `${c} + ${d}`, `${c} · ${d}`, 'Eine Person bezahlt beides: Eintritt und Essen.'], [`Das bezahlen alle ${b} Freunde. Welche Rechnung stimmt?`, `${b} · (${c} + ${d})`, `${b} · ${c} + ${d}`, 'Ohne Klammer bezahlt nur eine Person das Essen.'], [`Zusammen haben sie ${a} Fr. Welche Rechnung stimmt?`, `${a} − ${b} · (${c} + ${d})`, `${a} + ${b} · (${c} + ${d})`, 'Haben sie danach mehr oder weniger Geld?']]],
  ['Eine Klasse bestellt', (a, b, c, d) => [['', `${b} − ${c}`, `${c} + ${d}`, 'Der Rabatt gilt für jedes T-Shirt.'], [`Die Klasse bestellt ${a} T-Shirts. Welche Rechnung stimmt?`, `${a} · (${b} − ${c})`, `${a} · ${b} − ${c}`, 'Ohne Klammer gibt es nur einmal Rabatt.'], [`Der Versand kostet ${d} Fr. Wie geht die Rechnung weiter?`, `${a} · (${b} − ${c}) + ${d}`, `${a} · (${b} − ${c}) − ${d}`, 'Wird die Bestellung durch den Versand teurer?']]],
]
function bauWeg(s: Art<'bauen'>): ErkKarte[] {
  const t = geschichte(s.text, s.frage)
  const st = schritteVon(s.muster)
  const [a, b, c, d] = s.muster.match(/\d+/g)!.map(Number)
  const teile = BAU.find(([k]) => s.text.includes(k))![1](a, b, c, d)
  const bild = (vor: string, nach: string, i: number): ErkBild => g({ art: 'geschichte', text: t, rechnung: { vor: vor ? teileVon(lies(vor)) : [{ t: '?', i: 0 }], nach: teileVon(lies(nach)) }, streifen: fragezeichen(st[i], s.text), spaet: true })
  return [
    ...teile.map(([frage, richtig, falsch, tipp], i) => wahl({ titel: ['Das erste Stück', 'Es geht weiter', 'Die ganze Rechnung'][i], auftrag: frage || 'Was musst du zuerst ausrechnen?', bild: bild(i ? teile[i - 1][1] : '', richtig, i), tipp }, (a + i) % 2 ? [falsch, richtig] : [richtig, falsch], richtig, i ? (richtig.includes('(') && !falsch.includes('(') ? 'Die Tüte kommt zuerst dran.' : `${richtig} erzählt die Geschichte bis hier.`) : `Beginne mit ${richtig}.`)),
    zahl({ titel: 'Ausrechnen', auftrag: `Prüfe mit deiner Rechnung: ${s.frage}`, bild: g({ art: 'geschichte', text: t, rechnung: { vor: teileVon(lies(s.muster)), nach: teileVon(lies(s.muster)) }, streifen: streifen(st[2], s.text) }), tipp: `Rechne zuerst ${st[0].stueck}. Rechne dann Schritt für Schritt weiter.` }, `${einheit(s.einheit)}:`, st[2].r, kette(lies(s.muster))),
  ]
}

/* ---------- Kassenzettel ---------- */
const mal = (a: number, b: number): Schritt => ({ a, op: '·', b, r: a * b, stueck: `${a} · ${b}` })
const plus = (a: number, b: number): Schritt => ({ a, op: '+', b, r: a + b, stueck: `${z(a)} + ${z(b)}` })
const minus = (a: number, b: number): Schritt => ({ a, op: '−', b, r: a - b, stueck: `${z(a)} − ${z(b)}` })
const geteilt = (a: number, b: number): Schritt => ({ a, op: ':', b, r: a / b, stueck: `${z(a)} : ${b}` })
const fr = (n: number) => `${z(n)} Fr.`
function kassenWeg(s: Art<'kasse'>): ErkKarte[] {
  const w = kassenWerte(s)
  const p = s.posten
  const n = p.length
  /** bis: So viele Beträge stehen schon da, jetzt: Diese Zeile füllt sich nach der Antwort (n = Summe) */
  const zeilen = (bis: number[], jetzt: number, x: { preis0?: Wechsel; summe?: Wechsel; fertigD?: boolean } = {}): KassenZeile[] => [
    ...p.map((q, i): KassenZeile => ({ anzahl: { t: String(q.anzahl) }, name: q.name, preis: i === 0 && x.preis0 ? x.preis0 : { t: String(q.preis) }, r: bis.includes(i) ? { t: fr(w.betraege[i]) } : { t: '', ...(i === jetzt ? { d: fr(w.betraege[i]) } : {}) }, an: i === jetzt })),
    { anzahl: { t: '' }, name: 'Summe', preis: { t: '' }, summe: true, r: x.summe ?? { t: '', ...(n === jetzt ? { d: fr(w.summe) } : {}) }, an: n === jetzt },
  ]
  const aktion = s.aktion ? aktionText(s).replace(/(\d) Fr\./g, '$1\u00a0Fr.') : ''
  const kasse = (z0: KassenZeile[], x: Partial<Extract<GrundBild5, { art: 'kasse' }>> = {}) => g({ art: 'kasse', zeilen: z0, aktion, ...x })
  const zusammen = p.map((_, i) => i)
  const posten = (i: number, wie = zeilen(zusammen.slice(0, i), i)) => {
    const x = mal(p[i].anzahl, p[i].preis)
    return zahl({ titel: p[i].name, auftrag: `${i ? 'Wie' : 'Auf jedem Stück klebt ein Preisschild. Wie'} viel kosten die ${p[i].anzahl} ${p[i].name} zusammen?`, bild: kasse(wie, { waren: { n: x.a, preis: x.b } }), tipp: tippZu(x) }, 'Franken:', x.r, `${gleichung(x)} Fr.`)
  }
  const teile = (z0: number[], offen: number | null, ganz: Wechsel): Streifen => {
    const summe = z0.reduce((a, b) => a + b, 0)
    const roh = z0.map((x) => Math.max(x / summe, MIN))
    const alle = roh.reduce((a, b) => a + b, 0)
    return { stuecke: z0.map((x, i) => ({ b: roh[i] / alle, t: i === offen ? { t: '?', d: z(x), an: true } : { t: z(x) }, f: i === offen ? 'leer' : i % 2 ? 'b' : 'a' })), klammer: ganz }
  }

  if (s.fleck) {
    const q = p[s.fleckBei]
    const betrag = w.betraege[s.fleckBei]
    const andere = zusammen.filter((i) => i !== s.fleckBei)
    const bekannt = andere.reduce((a, i) => a + w.betraege[i], 0)
    const fleckig = (bis: number[], jetzt: number[], mitBetrag = false, geloest = false): KassenZeile[] => zeilen(bis, -1, { summe: { t: fr(w.summe) } }).map((zz, i) => ({
      ...zz, an: jetzt.includes(i) || (i === s.fleckBei && (mitBetrag || geloest)),
      ...(jetzt.includes(i) ? { r: { t: '', d: fr(w.betraege[i]) } } : {}),
      ...(i === s.fleckBei ? { fleck: s.fleck as 'preis' | 'anzahl', [s.fleck]: { t: '', ...(geloest ? { d: String(q[s.fleck as 'preis' | 'anzahl']) } : {}) }, r: geloest ? { t: fr(betrag) } : { t: '', ...(mitBetrag ? { d: fr(betrag) } : {}) } } : {}),
    }))
    const rest = minus(w.summe, bekannt)
    const teiler = s.fleck === 'preis' ? q.anzahl : q.preis
    const ende = geteilt(betrag, teiler)
    const summen = andere.map((i) => mal(p[i].anzahl, p[i].preis))
    const eins = q.jedes === 'Jeder' ? 'einer' : q.jedes === 'Jede' ? 'eine' : 'eines'
    return [
      wahl({ titel: 'Der Fleck', auftrag: 'Welche Zeile kannst du noch nicht ausrechnen?', bild: kasse(fleckig([], [])), tipp: 'Suche den Fleck.' }, p.map((x) => x.name), q.name, `Bei «${q.name}» fehlt eine Zahl. ${n > 2 ? 'Die anderen Zeilen' : 'Die andere Zeile'} kannst du ausrechnen.`),
      summen.length === 1
        ? zahl({ titel: p[andere[0]].name, auftrag: `Wie viel kosten die ${p[andere[0]].anzahl} ${p[andere[0]].name} zusammen?`, bild: kasse(fleckig([], andere), { waren: { n: summen[0].a, preis: summen[0].b } }), tipp: tippZu(summen[0]) }, 'Franken:', bekannt, `${gleichung(summen[0])} Fr.`)
        : zahl({ titel: 'Was du schon weisst', auftrag: `Wie viel kosten die ${p[andere[0]].name} und die ${p[andere[1]].name} zusammen?`, bild: kasse(fleckig([], andere)), tipp: `Rechne ${summen[0].stueck} und ${summen[1].stueck}. Zähle dann zusammen.` }, 'Franken:', bekannt, `${summen[0].stueck} + ${summen[1].stueck} = ${z(summen[0].r)} + ${z(summen[1].r)} = ${fr(bekannt)}`),
      zahl({ titel: 'Der Rest', auftrag: `Auf dem Zettel steht die Summe ${fr(w.summe)} Wie viel davon gehört zu «${q.name}»?`, bild: kasse(fleckig(andere, [], true), { streifen: teile([bekannt, betrag], 1, { t: fr(w.summe) }) }), tipp: tippZu(rest) }, 'Franken:', betrag, `${gleichung(rest)} Fr.`),
      s.fleck === 'preis'
        ? zahl({ titel: 'Ein Stück', auftrag: `${q.anzahl} ${q.name} kosten zusammen ${fr(betrag)} Wie viel kostet ${eins}?`, bild: kasse(fleckig(andere, [], false, true), { streifen: streifen(ende, '') }), tipp: `${q.anzahl} mal wie viel gibt ${betrag}?` }, 'Franken:', q.preis, `${gleichung(ende)} Fr.`)
        : zahl({ titel: 'Die Anzahl', auftrag: `Alle ${q.name} kosten zusammen ${fr(betrag)} ${q.jedes} ${q.einzeln} kostet ${fr(q.preis)} Wie viele sind es?`, bild: kasse(fleckig(andere, [], false, true), { streifen: streifen(ende, `zu je ${teiler} `) }), tipp: `Wie oft passt ${q.preis} in ${betrag}?` }, 'Anzahl:', q.anzahl, gleichung(ende)),
    ]
  }

  const summenKarte = (auftrag: string, bis = zusammen, x: { preis0?: Wechsel } = {}, ohneRabatt = false) => {
    const alles = w.betraege.reduce((a, b) => a + b, 0)
    return zahl({ titel: 'Alles zusammen', auftrag, bild: kasse(zeilen(bis, ohneRabatt ? -1 : n, x), { streifen: teile(w.betraege, null, { t: '?', d: fr(alles), an: true }) }), tipp: w.betraege.length > 2 ? `Zähle zuerst ${z(w.betraege[0])} und ${z(w.betraege[1])} zusammen.` : tippZu(plus(w.betraege[0], w.betraege[1])) }, 'Franken:', alles, `${w.betraege.map(z).join(' + ')} = ${fr(alles)}`)
  }
  if (!s.aktion) return [...p.map((_, i) => posten(i)), summenKarte('Alle Beträge stehen auf dem Zettel. Wie viel gibt das zusammen?')]

  const zurueck = minus(s.bezahlt, w.summe)
  const rueck = zahl({ titel: 'Das Rückgeld', auftrag: `Du bezahlst mit ${fr(s.bezahlt)} Wie viel bekommst du zurück?`, bild: kasse(zeilen(zusammen, -1, { summe: { t: fr(w.summe) }, ...(s.aktion === 'abfuenf' ? { preis0: { t: String(p[0].preis - 1) } } : {}) }), { streifen: teile([w.summe, zurueck.r], 1, { t: fr(s.bezahlt) }) }), tipp: tippZu(zurueck) }, 'Franken:', zurueck.r, `${gleichung(zurueck)} Fr.`)
  const zweite = `Die ${p[1].anzahl} ${p[1].name} kosten ${fr(w.betraege[1])}`
  if (s.aktion === 'dritte') {
    const gratis = Array.from({ length: p[0].anzahl }, (_, i) => i).filter((i) => i % 3 === 2)
    const x = mal(p[0].anzahl - gratis.length, p[0].preis)
    return [
      auswahl({ titel: 'Eins, zwei, gratis', auftrag: `${p[0].jedes} dritte ${p[0].einzeln} ist gratis. Tippe alles an, was gratis ist.`, bild: kasse(zeilen([], -1), { waren: { n: p[0].anzahl, preis: p[0].preis, fr3: true }, tippbar: true }), tipp: 'Zähle: eins, zwei, gratis. Beginne dann wieder von vorne.' }, gratis, `${gratis.length} von ${p[0].anzahl} Stück ${gratis.length === 1 ? 'ist' : 'sind'} gratis.`),
      zahl({ titel: 'Nur was kostet', auftrag: `${x.a} ${p[0].name} musst du bezahlen. Wie viel kosten sie zusammen?`, bild: kasse(zeilen([], 0), { waren: { n: p[0].anzahl, preis: p[0].preis, fr3: true } }), tipp: tippZu(x) }, 'Franken:', x.r, `${gleichung(x)} Fr.`),
      summenKarte(`${zweite} Wie viel gibt alles zusammen?`),
      rueck,
    ]
  }
  if (s.aktion === 'abfuenf') {
    const neu = p[0].preis - 1
    const x = mal(p[0].anzahl, neu)
    const eins = p[0].jedes === 'Jeder' ? 'einer' : p[0].jedes === 'Jede' ? 'eine' : 'eines'
    return [
      zahl({ titel: 'Der neue Preis', auftrag: `Du kaufst ${p[0].anzahl} ${p[0].name}, die Aktion gilt also. Wie viel kostet jetzt ${eins}?`, bild: kasse(zeilen([], -1, { preis0: { t: String(p[0].preis), d: String(neu), an: true } }), { waren: { n: p[0].anzahl, preis: p[0].preis, neu } }), tipp: 'Jedes Stück kostet 1 Fr. weniger.' }, 'Franken:', neu, `${p[0].preis} − 1 = ${fr(neu)}`),
      zahl({ titel: p[0].name, auftrag: `Wie viel kosten die ${p[0].anzahl} ${p[0].name} zusammen?`, bild: kasse(zeilen([], 0, { preis0: { t: String(neu) } }), { waren: { n: p[0].anzahl, preis: neu } }), tipp: tippZu(x) }, 'Franken:', x.r, `${gleichung(x)} Fr.`),
      summenKarte(`${zweite} Wie viel gibt alles zusammen?`, zusammen, { preis0: { t: String(neu) } }),
      rueck,
    ]
  }
  const alles = w.summe + s.rabatt
  const ab = minus(alles, s.rabatt)
  return [
    posten(0),
    summenKarte(`${zweite} Wie viel gibt alles zusammen, noch ohne Rabatt?`, zusammen, {}, true),
    wahl({ titel: 'Der Rabatt', auftrag: `Wann gehen die ${fr(s.rabatt)} Rabatt weg?`, bild: kasse(zeilen(zusammen, -1), { streifen: teile(w.betraege, null, { t: fr(alles) }) }), tipp: 'Lies die Aktion auf dem Zettel noch einmal.' }, ['Bei jedem Stück', 'Einmal am Schluss'], 'Einmal am Schluss', 'Der Rabatt gilt für alles zusammen, also nur einmal.'),
    zahl({ titel: 'Mit Rabatt', auftrag: `Ohne Rabatt sind es ${fr(alles)} Wie viel bezahlst du mit dem Rabatt?`, bild: kasse(zeilen(zusammen, n), { streifen: streifen(ab, '') }), tipp: tippZu(ab) }, 'Franken:', w.summe, `${gleichung(ab)} Fr.`),
    rueck,
  ]
}

/* ---------- Schulreise ---------- */
function ausflugWeg(s: Art<'ausflug'>): ErkKarte[] {
  const t = geschichte(s.text, s.genau ? 'Wie viel Geld bleibt übrig oder fehlt?' : 'Reicht das Geld?')
  const st = schritteVon(s.rechnung)
  const kosten = st[st.length - 1].r
  const reicht = kosten <= s.kasse
  if (!s.genau) {
    const [, n1, , n2] = /kostet (?:der|die|das) (.+?) (\d+) Fr\. und (?:der|die|das) (.+?) (\d+) Fr\./.exec(s.text)!
    const [eins, alle] = st
    return [
      zahl({ titel: 'Zuerst nur ein Kind', auftrag: 'Wie viel kostet es für ein einziges Kind?', bild: g({ art: 'kind', text: t, schilder: [{ name: n1, preis: eins.a }, { name: n2, preis: eins.b }], summe: fr(eins.r) }), tipp: `Zähle beide Preise zusammen: ${eins.stueck}.` }, 'Franken:', eins.r, `${gleichung(eins)} Fr.`),
      zahl({ titel: 'Jetzt alle Kinder', auftrag: `${alle.a} Kinder kommen mit. Wie viel kostet es für alle?`, bild: g({ art: 'geschichte', text: t, streifen: streifen(alle, s.text) }), tipp: tippZu(alle) }, 'Franken:', kosten, `${gleichung(alle)} Fr.`),
      jaNein({ titel: 'Kosten und Kasse', auftrag: 'Oben sind die Kosten, unten ist die Kasse. Reicht das Geld?', bild: g({ art: 'vergleich', kosten: [kosten], kasse: s.kasse }), tipp: 'Welcher Streifen ist länger?' }, reicht, reicht ? `${z(s.kasse)} ist mehr als ${z(kosten)}. Das Geld reicht.` : `${z(s.kasse)} ist weniger als ${z(kosten)}. Das Geld reicht nicht.`),
    ]
  }
  const [k, e, alle] = st
  const diff = reicht ? minus(s.kasse, kosten) : minus(kosten, s.kasse)
  const antwort = reicht ? 'Es bleibt Geld übrig' : 'Es fehlt Geld'
  return [
    zahl({ titel: 'Die Kinder', auftrag: `Wie viel bezahlen die ${k.a} Kinder zusammen?`, bild: g({ art: 'geschichte', text: t, streifen: streifen(k, s.text) }), tipp: tippZu(k) }, 'Franken:', k.r, `${gleichung(k)} Fr.`),
    zahl({ titel: 'Die Erwachsenen', auftrag: `Wie viel bezahlen die ${e.a} Erwachsenen zusammen?`, bild: g({ art: 'geschichte', text: t, streifen: streifen(e, s.text) }), tipp: tippZu(e) }, 'Franken:', e.r, `${gleichung(e)} Fr.`),
    zahl({ titel: 'Alle zusammen', auftrag: 'Wie viel kostet es für alle?', bild: g({ art: 'geschichte', text: t, streifen: streifen(alle, s.text) }), tipp: tippZu(alle) }, 'Franken:', kosten, `${gleichung(alle)} Fr.`),
    wahl({ titel: 'Kosten und Kasse', auftrag: 'Oben sind die Kosten, unten ist die Kasse. Was passiert mit dem Geld?', bild: g({ art: 'vergleich', kosten: [k.r, e.r], kasse: s.kasse }), tipp: 'Welcher Streifen ist länger?' }, ['Es bleibt Geld übrig', 'Es fehlt Geld'], antwort, reicht ? `${z(s.kasse)} ist mehr als ${z(kosten)}.` : `${z(s.kasse)} ist weniger als ${z(kosten)}.`),
    zahl({ titel: 'Der Unterschied', auftrag: `Die Kosten sind ${fr(kosten)} In der Kasse sind ${fr(s.kasse)} Wie viel ${reicht ? 'bleibt übrig' : 'fehlt'}?`, bild: g({ art: 'vergleich', kosten: [k.r, e.r], kasse: s.kasse, diff: { t: '?', d: z(diff.r), an: true } }), tipp: tippZu(diff) }, 'Franken:', diff.r, `${gleichung(diff)} Fr.`),
  ]
}
const DEN: Record<string, string> = { Zug: 'den', Zoo: 'den', Schiff: 'das', Museum: 'das', Glace: 'die', Minigolf: 'das', Kino: 'das', Hallenbad: 'das', Picknick: 'das', Seilbahn: 'die' }
function auswahlWeg(s: Art<'auswahl'>): ErkKarte[] {
  const pro = geteilt(s.kasse, s.kinder)
  const gut = auswahlLoesungen(s)[0].map(Boolean)
  const an = s.angebote.filter((_, i) => gut[i])
  const nimm = an.reduce((a, b) => (b.preis > a.preis ? b : a))
  const rest = minus(pro.r, nimm.preis)
  const uebrig = s.angebote.filter((x) => x !== nimm)
  const paare = an.length > 2
  const moeglich = paare ? uebrig.flatMap((x, i) => uebrig.slice(i + 1).map((y) => [x, y])) : uebrig.map((x) => [x])
  const summe = (l: { preis: number }[]) => l.reduce((a, b) => a + b.preis, 0)
  const name = (l: { name: string }[]) => l.map((x) => x.name).join(' und ')
  const richtig = moeglich.find((l) => summe(l) === rest.r)!
  const falsch = moeglich.filter((l) => summe(l) !== rest.r).sort((a, b) => Math.abs(summe(a) - rest.r) - Math.abs(summe(b) - rest.r)).slice(0, 2)
  const antworten = moeglich.filter((l) => l === richtig || falsch.includes(l)).map(name)
  const t: Geschichte = { stuecke: [{ t: `${s.kinder} Kinder haben zusammen genau ${fr(s.kasse)} Die Preise gelten für ein Kind.`.replace(/(\d) Fr\./g, '$1\u00a0Fr.'), nr: -1 }], frage: '' }
  const bild = (genommen: boolean, x: Streifen, spaeter = false) => g({ art: 'angebote', text: t, angebote: s.angebote.map((a) => ({ ...a, ...(genommen && a === nimm ? { an: true } : {}), ...(spaeter && richtig.includes(a) ? { spaeter: true } : {}) })), streifen: x })
  const restBild = streifen(rest, '')
  return [
    zahl({ titel: 'Zuerst nur ein Kind', auftrag: `Verteile das Geld auf die ${s.kinder} Kinder. Wie viel gibt es für ein Kind?`, bild: bild(false, streifen(pro, '')), tipp: tippZu(pro) }, 'Franken:', pro.r, `${gleichung(pro)} Fr.`),
    zahl({ titel: 'Ein Angebot nehmen', auftrag: `Nimm zum Beispiel ${DEN[nimm.name]} ${nimm.name} für ${fr(nimm.preis)} Wie viel Geld bleibt dann für ein Kind?`, bild: bild(true, streifen(rest, '')), tipp: tippZu(rest) }, 'Franken:', rest.r, `${gleichung(rest)} Fr.`),
    wahl({ titel: 'Was passt genau?', auftrag: paare ? `Welche zwei kosten zusammen genau ${fr(rest.r)}?` : `Was kostet genau ${fr(rest.r)}?`, bild: bild(true, { ...restBild, stuecke: restBild.stuecke.map((x) => ({ ...x, t: { t: x.t.d ?? x.t.t } })) }, true), tipp: paare ? 'Zähle die zwei Preise zusammen.' : 'Schau auf die Preisschilder.' }, antworten, name(richtig), `${[nimm, ...richtig].map((x) => x.preis).join(' + ')} = ${fr(pro.r)} Damit ist das Geld genau aufgebraucht.`),
  ]
}

function weg(a: Aufgabe): ErkKarte[] {
  const s = a.spiel as GrundSpiel5
  switch (s.art) {
    case 'detektiv': return detektivWeg(s, a.schwierigkeit === 1)
    case 'luecke': return lueckeWeg(s)
    case 'plan': return planWeg(s)
    case 'bauen': return bauWeg(s)
    case 'kasse': return kassenWeg(s)
    case 'ausflug': return ausflugWeg(s)
    case 'auswahl': return auswahlWeg(s)
  }
}
export const hatGrund5 = (a: Aufgabe) => !!a.spiel && (GRUND5_VORLAGEN as readonly string[]).includes(a.vorlage ?? '')
/** Lange Rechnungen dürfen vor dem Gleichzeichen umbrechen, Zahl und «Fr.» bleiben zusammen */
export const satz = (t: string) => t.replace(/\u00a0=/g, ' =').replace(/(\d) (?=(Fr\.|kg|km|Uhr))/g, '$1\u00a0')
export const grundWeg5 = (a: Aufgabe): ErkKarte[] => weg(a).map((k) => ({ ...k, auftrag: satz(k.auftrag), tipp: satz(k.tipp), lob: satz(k.lob), loesung: satz(k.loesung) }))
/** «Jetzt du» braucht den gleichen Weg: gleiche Bauart der Rechnung, gleiche Aktion, gleicher Fleck */
export const grundBauart5 = (a: Aufgabe) => {
  const s = a.spiel as GrundSpiel5
  const form = (t: string) => t.replace(/\d+/g, 'n')
  return `${a.vorlage}|${a.schwierigkeit}|${s.art === 'kasse' ? s.aktion || s.fleck || s.posten.length : s.art === 'bauen' ? form(s.muster) : s.art === 'auswahl' ? auswahlLoesungen(s)[0].filter(Boolean).length : s.art === 'ausflug' ? '' : form(s.rechnung)}`
}
