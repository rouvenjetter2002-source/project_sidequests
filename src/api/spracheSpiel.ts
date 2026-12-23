/* Spiel-Aufgaben für die Sprachfächer: Karten in Körbe legen, eine Form eintippen, Wörter im Satz anmalen.
   Auswahl-Fragen gehören nicht hierher: Sie sind gewöhnliche Aufgaben mit Antworten, wie bei Mathe.
   Hier stehen Aufbau, Lösung und Prüfung. Gezeichnet wird in SpracheSpiel.vue. */
import type { SpielMarke, SpielPruefung } from './grundStufe1'

export const WORTARTEN = ['Nomen', 'Verb', 'Adjektiv'] as const
/** Namen zu den Farben auf den Wortkarten: 3 Pronomen, 4 nur gewählt (ohne Buchstabe), 5 Partikel */
export const WORTFARBEN = [...WORTARTEN, 'Pronomen', '', 'Partikel'] as const
/** Der Buchstabe auf der Wortkarte. Pronomen und Partikel beginnen beide mit P, darum haben sie zwei */
export const wortBuchstabe = (f: number) => WORTFARBEN[f].slice(0, f === 3 || f === 5 ? 2 : 1)
export type SpracheSpiel =
  /** farbig: Die Körbe sind die Wortarten und tragen ihre Farbe */
  | { art: 'sKoerbe'; koerbe: string[]; karten: string[]; richtig: number[]; farbig?: boolean; tipp: string;
      /** Satz über den Körben, die gefragten Wörter sind markiert. hilfe: kurze Erklärung pro Korb. fragen: Tipp, wenn eine Karte falsch in diesem Korb liegt */ satz?: { t: string; an?: boolean; nr?: number }[]; hilfe?: string[]; fragen?: string[]; /** Farbe der markierten Wörter (sonst Pronomen) */ farbe?: 5 }
  /** reihe: Zeilen mit Formen, «□» ist die Lücke */
  | { art: 'sForm'; reihe: string[]; /** Dieses Wort ist unterstrichen */ unter?: string; /** Der erste Buchstabe steht schon da */ anfang?: string; richtig: string[]; fehler: { wert: string; text: string }[]; schwach?: string; tipp: string }
  /** Ein Satz auf Wortkarten. richtig: pro Wort '0' Nomen, '1' Verb, '2' Adjektiv oder '' (bleibt weiss). farben: Damit darf man malen (nur eine: ohne Farbwahl).
      mia: So hat Mia gemalt, Fehler richtig umfärben. einzeln: Mias Fehler nur antippen. fest: Diese Wörter sind schon angemalt.
      belege: die Probe pro Wort. fallen: Tipp, wenn ein Wort fälschlich zum Verb gezählt wird. vor: Artikel, der nach der Lösung vor das Wort gleitet. klammer: verbindet die Verbteile */
  | { art: 'sSatz'; woerter: string[]; richtig: string[]; farben: number[]; mia?: string[]; einzeln?: boolean; fest?: string[]; belege?: string[]; fallen?: string[]; vor?: string[]; klammer?: boolean; /** Partikeln: Tipp, wenn noch Wörter fehlen */ fehlt?: string; /** Mia: Das Kind weiss nicht, wie viele Fehler es sind */ offen?: boolean; /** Die «Wörter» sind ganze Sätze, darüber steht dieser Bauplan */ plan?: number[] }
  /** Satz bauen: Karten auf die farbigen Felder legen. arten: Wortart jeder Karte. loesungen: pro Feld die Nummer der Karte, jeder richtige Satz zählt. Gemerkt wird pro Karte ihr Feld */
  | { art: 'sPlan'; plan: number[]; karten: string[]; arten: number[]; loesungen: number[][] }
export type PlanSpiel = Extract<SpracheSpiel, { art: 'sPlan' }>
export type SatzSpiel = Extract<SpracheSpiel, { art: 'sSatz' }>
/** Das Wort ohne Satzzeichen */
export const nurWort = (t: string) => t.replace(/[.,!?]/g, '')

/** Die Probe zu jeder Wortart als Frage */
export function wortFrage(gewaehlt: number, wirklich: number): string {
  if (gewaehlt === 0 && wirklich === 2) return 'Passt «der», «die» oder «das» davor, ohne dass danach ein Wort fehlt?'
  if (gewaehlt === 3 && wirklich === 5) return 'Kannst du es verändern, so wie «der, den, dem» oder «ich, mich, mir»?'
  return ['Passt «der», «die» oder «das» davor?', 'Ändert es sich mit der Zeit?', 'Kannst du es steigern?', 'Begleitet es ein Nomen, oder steht es für eines?', '', 'Bleibt es immer gleich?'][gewaehlt]
}
/** Welche Karte liegt auf jedem Feld? -1: leer */
const aufFeld = (s: PlanSpiel, ein: string[]) => s.plan.map((_, f) => ein.indexOf(String(f)))

/** Gross/klein, Umlaute als ae/oe/ue und ß spielen beim Vergleichen keine Rolle */
export const wortSchluessel = (t: string) => t.trim().toLowerCase().normalize('NFC').replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/\s+/g, ' ')

export function spielStartS(s: SpracheSpiel): string[] {
  if (s.art === 'sSatz') return s.mia && !s.einzeln ? [...s.mia] : s.woerter.map((_, i) => s.fest?.[i] ?? '')
  return s.art === 'sKoerbe' || s.art === 'sPlan' ? s.karten.map(() => '') : ['']
}
export function spielLoesungS(s: SpracheSpiel): string[] {
  if (s.art === 'sSatz') return s.einzeln ? s.richtig.map((r, i) => (r === s.mia![i] ? '' : r)) : [...s.richtig]
  if (s.art === 'sPlan') return s.karten.map((_, k) => { const f = s.loesungen[0].indexOf(k); return f < 0 ? '' : String(f) })
  return s.art === 'sKoerbe' ? s.richtig.map(String) : [s.richtig[0]]
}
export const spielBereitS = (s: SpracheSpiel, ein: string[]) => (s.art === 'sSatz' ? ein.join('|') !== spielStartS(s).join('|') : s.art === 'sPlan' ? aufFeld(s, ein).every((k) => k >= 0) : ein.every((x) => x.trim() !== ''))
export function spielTextS(s: SpracheSpiel, ein: string[]): string {
  if (s.art === 'sKoerbe') return s.koerbe.map((k, i) => `${k}: ${s.karten.filter((_, j) => ein[j] === String(i)).join(', ') || '–'}`).join(' | ')
  if (s.art === 'sPlan') { const t = aufFeld(s, ein).map((k) => s.karten[k] ?? '–').join(' '); return `${t[0].toUpperCase()}${t.slice(1)}` }
  if (s.art === 'sSatz') {
    if (s.plan) return s.woerter.filter((_, i) => ein[i]).join(' | ')
    const mit = (f: number) => s.woerter.filter((_, i) => ein[i] === String(f)).map(nurWort).join(', ')
    return s.einzeln || s.farben.length === 1 ? s.woerter.filter((_, i) => ein[i] && !s.fest?.[i]).map(nurWort).join(', ') : s.farben.map((f) => `${WORTFARBEN[f]}: ${mit(f) || '–'}`).join(' | ')
  }
  return ein[0]
}
export function pruefeSpielS(s: SpracheSpiel, ein: string[]): SpielPruefung {
  const nein = (rueck: string, marken: SpielMarke[]): SpielPruefung => ({ richtig: false, rueck, marken })
  const gut: SpielPruefung = { richtig: true, rueck: '', marken: ein.map((): SpielMarke => 'richtig') }
  if (s.art === 'sKoerbe') {
    const weg = s.richtig.map((r, i) => ein[i] !== String(r))
    const n = weg.filter(Boolean).length
    return n ? nein(`${n === 1 ? 'Eine Karte liegt' : `${n} Karten liegen`} noch falsch. ${s.fragen ? `Frage bei «${s.karten[weg.indexOf(true)].replace(/^\d\. /, '')}»: ${s.fragen[Number(ein[weg.indexOf(true)])]}` : s.tipp}`, weg.map((x, i): SpielMarke => (x && ein[i] ? 'fast' : ''))) : gut
  }
  if (s.art === 'sSatz') return pruefeSatz(s, ein)
  if (s.art === 'sPlan') {
    const da = aufFeld(s, ein)
    if (s.loesungen.some((l) => l.every((k, f) => k === da[f]))) return { ...gut, marken: ein.map((x): SpielMarke => (x ? 'richtig' : '')) }
    const f = da.findIndex((k, i) => s.arten[k] !== s.plan[i])
    if (f < 0) return nein('Alle Wortarten stimmen. Lies den Satz laut: Passt jedes Wort an seinen Platz?', ein.map((): SpielMarke => ''))
    return nein(`Auf Feld ${f + 1} liegt «${s.karten[da[f]]}». ${wortFrage(s.plan[f], s.arten[da[f]])}`, ein.map((x, k): SpielMarke => (x && s.arten[k] !== s.plan[Number(x)] ? 'fast' : '')))
  }
  /* Steht der erste Buchstabe schon da, darf man ihn trotzdem nochmals tippen */
  const roh = wortSchluessel(ein[0]), e = s.anfang && roh.startsWith(s.anfang + s.anfang) ? roh.slice(1) : roh
  if (s.richtig.some((r) => wortSchluessel(r) === e)) return gut
  const f = s.fehler.find((x) => wortSchluessel(x.wert) === e)
  return nein(f?.text ?? (s.schwach && /te$/.test(e) ? `«${ein[0].trim()}» sagt man nicht. ${s.schwach}` : s.tipp), ['fast'])
}

function pruefeSatz(s: SatzSpiel, ein: string[]): SpielPruefung {
  const loesung = spielLoesungS(s), start = spielStartS(s)
  const falsch = ein.map((x, i) => x !== '' && x !== loesung[i] && (!s.mia || s.einzeln || x !== start[i]))
  const nein = (rueck: string, marken = falsch): SpielPruefung => ({ richtig: false, rueck, marken: marken.map((x): SpielMarke => (x ? 'fast' : '')) })
  if (ein.every((x, i) => x === loesung[i])) return { richtig: true, rueck: '', marken: ein.map((x, i): SpielMarke => (x && x !== start[i] ? 'richtig' : '')) }
  const fuenf = s.farben.length > 1 && s.farben.includes(5)
  if (s.mia) {
    /* Ein Wort, das Mia richtig angemalt hat */
    const gut = ein.findIndex((x, i) => (s.einzeln ? x !== '' && !loesung[i] : x !== s.mia![i] && s.mia![i] === s.richtig[i]))
    if (gut >= 0) return nein(`«${nurWort(s.woerter[gut])}» hat Mia richtig angemalt: ${s.belege![gut]}. Prüfe ein anderes Wort.`, ein.map((_, i) => i === gut))
    if (fuenf && falsch.some(Boolean)) { const i = falsch.indexOf(true); return nein(`«${nurWort(s.woerter[i])}» braucht noch eine andere Farbe. ${wortFrage(Number(ein[i]), Number(s.richtig[i]))}`) }
    if (falsch.some(Boolean)) return nein(falsch.filter(Boolean).length > 1 ? 'Du hast die richtigen Wörter gefunden, aber ihre neuen Farben stimmen noch nicht. Mache die Probe.' : `«${nurWort(s.woerter[falsch.indexOf(true)])}» braucht noch eine andere Farbe. Mache die Probe.`)
    return nein(s.offen ? 'Bis hier stimmt es. Mia hat aber noch mehr falsch angemalt.' : 'Ein Wort hat noch die falsche Farbe.')
  }
  const n = falsch.filter(Boolean).length, fehlt = loesung.filter((x, i) => x && !ein[i]).length
  if (s.farben.length === 1 && s.farben[0] === 1) {
    if (n) { const i = falsch.indexOf(true), w = nurWort(s.woerter[i]); return nein(s.fallen?.[i] || `«${w}» gehört nicht zum Verb. Was geschieht in diesem Satz?`) }
    return nein(`Das Verb hat noch einen Teil. Lies den Satz ${ein[loesung.findIndex(Boolean)] ? 'bis zum Schluss' : 'von Anfang an'}.`)
  }
  if (s.farben.length === 1 && s.farben[0] === 5) {
    if (n) return nein(s.fallen![falsch.indexOf(true)])
    return nein(`${fehlt === 1 ? 'Ein Wort fehlt' : `${fehlt} Wörter fehlen`} noch. ${s.fehlt}`)
  }
  if (s.farben.length === 1 && s.farben[0] > 2) {
    const i = falsch.indexOf(true)
    if (i >= 0) return nein(s.fallen?.[i] || (i && /^[A-ZÄÖÜ]/.test(s.woerter[i]) ? `«${nurWort(s.woerter[i])}» ist selbst ein Nomen. Gesucht sind Wörter, die ein Nomen begleiten oder ersetzen.` : '') || `«${nurWort(s.woerter[i])}» ist kein Pronomen. Es begleitet kein Nomen und steht nicht für eines.`)
    if (s.farben[0] === 4) return nein(s.plan ? 'Dieser Satz passt. Ein Satz fehlt noch.' : 'Ein Wort fehlt noch.')
    return nein(`${fehlt === 1 ? 'Ein Pronomen fehlt' : `${fehlt} Pronomen fehlen`} noch. Prüfe auch die kleinen Wörter.`)
  }
  if (fuenf && n) { const i = falsch.indexOf(true); return nein(`${n === 1 ? 'Ein Wort stimmt' : `${n} Wörter stimmen`} noch nicht. Prüfe «${nurWort(s.woerter[i])}»: ${wortFrage(Number(ein[i]), Number(s.richtig[i]))}`) }
  if (n) return nein(n === 1 ? 'Ein Wort stimmt noch nicht. Mache die Probe.' : `${n} Wörter stimmen noch nicht. Mache bei jedem die Probe.`)
  return nein(fehlt === 1 ? 'Ein Wort fehlt noch.' : `${fehlt} Wörter fehlen noch.`)
}
