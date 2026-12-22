/*
  Grundoperationen, Stufe 5 «Geschichten mit mehreren Schritten» (siehe docs/GRUNDOPERATIONEN-STUFE-5.md).
  Vier Aufgabentypen: Detektiv, Plan legen, Kassenzettel, Schulreise planen. Je 40 Aufgaben pro Schwierigkeit.
  Die Geschichten stehen in grundStufe5Geschichten.ts. Gezeichnet wird in GrundSpiel5.vue.
*/
import { rechenkette, rechenText, type Rechenzeichen } from './grundRechenweg'
import { mische, sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import { ersterSchritt, irrwege, ketteText, lies, wertVon } from './grundStufe4'
import { AUSFLUG_LEICHT, AUSFLUG_MITTEL, BAUEN, DETEKTIV_LEICHT, DETEKTIV_MITTEL, LUECKE, PLAN_LEICHT, PLAN_MITTEL, ANGEBOTE, LAEDEN } from './grundStufe5Geschichten'
import type { Aufgabe, GrundSpiel5, Schwierigkeit } from './types'
import { tausender } from './zahlAnzeige'

export const GRUND5_VORLAGEN = ['grund5-detektiv', 'grund5-plan', 'grund5-kasse', 'grund5-reise'] as const
export type Grund5Vorlage = (typeof GRUND5_VORLAGEN)[number]
type Art<A extends GrundSpiel5['art']> = Extract<GrundSpiel5, { art: A }>

const nein = (ein: string[], rueck: string, stellen: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i) => (stellen.includes(i) ? 'fast' : '')) })
const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((x): SpielMarke => (x ? 'richtig' : '')) })
const wert = (rechnung: string) => wertVon(lies(rechnung))
const liste = (text: string) => text.split(',').filter(Boolean).map(Number)

/** Der Text einer Geschichte in Stücken. Angaben zum Durchstreichen haben eine Nummer. */
export function textStuecke(text: string): { text: string; nr: number }[] {
  let nr = 0
  /* Zahl und «Fr.» bleiben auf einer Zeile */
  return text.replace(/(\d) Fr\./g, '$1\u00a0Fr.').split(/(\[[^\]]+\])/).filter(Boolean).map((t) => (t[0] === '[' ? { text: t.slice(1, -1), nr: nr++ } : { text: t, nr: -1 }))
}
const ohneKlammern = (text: string) => text.replace(/[[\]]/g, '')

/* ---------- Kassenzettel ---------- */
/** So viele Stücke sind bei «Jedes dritte ist gratis» gratis */
const gratis = (s: Art<'kasse'>, i: number) => (s.aktion === 'dritte' && i === 0 ? Math.floor(s.posten[0].anzahl / 3) : 0)
const stueckpreis = (s: Art<'kasse'>, i: number) => s.posten[i].preis - (s.aktion === 'abfuenf' && i === 0 ? 1 : 0)
export function kassenWerte(s: Art<'kasse'>): { betraege: number[]; summe: number; rueckgeld: number } {
  const betraege = s.posten.map((p, i) => (p.anzahl - gratis(s, i)) * stueckpreis(s, i))
  const summe = betraege.reduce((a, b) => a + b, 0) - s.rabatt
  return { betraege, summe, rueckgeld: s.bezahlt - summe }
}
export function aktionText(s: Art<'kasse'>): string {
  const p = s.posten[0]
  if (s.aktion === 'dritte') return `Aktion: ${p.jedes} dritte ${p.einzeln} ist gratis.`
  if (s.aktion === 'abfuenf') return `Aktion: Ab 5 Stück kostet ${p.jedes.toLowerCase()} ${p.einzeln} 1 Fr. weniger.`
  return s.aktion ? `Aktion: Auf alles zusammen gibt es ${s.rabatt} Fr. Rabatt.` : ''
}
const fleckWert = (s: Art<'kasse'>) => (s.fleck ? s.posten[s.fleckBei][s.fleck] : 0)
function pruefeKasse(s: Art<'kasse'>, ein: string[]): SpielPruefung {
  const w = kassenWerte(s)
  if (s.fleck) {
    const [zahl, p] = [Number(ein[0]), s.posten[s.fleckBei]]
    if (zahl === fleckWert(s)) return ja(ein)
    if (zahl === w.betraege[s.fleckBei]) return nein(ein, s.fleck === 'preis' ? `Das ist der Preis für alle ${p.name} zusammen. Gesucht ist der Preis für ein Stück.` : `So viele Franken kosten die ${p.name} zusammen. Gesucht ist die Anzahl.`, [0])
    const probe = w.summe + (zahl - fleckWert(s)) * (s.fleck === 'preis' ? p.anzahl : p.preis)
    return nein(ein, `Mit deiner Zahl wäre die Summe ${tausender(probe)} Fr. Auf dem Zettel steht ${w.summe} Fr.`, [0])
  }
  const n = s.posten.length
  for (let i = 0; i < n; i++) {
    const zahl = Number(ein[i])
    if (zahl === w.betraege[i]) continue
    const p = s.posten[i]
    if (i === 0 && (s.aktion === 'dritte' || s.aktion === 'abfuenf') && zahl === p.anzahl * p.preis) return nein(ein, 'Schau dir die Aktion genau an.', [i])
    if (zahl === p.preis) return nein(ein, 'Das ist der Preis für ein Stück. Wie viele Stück sind es?', [i])
    return nein(ein, 'Rechne die orange Zeile nach.', [i])
  }
  if (Number(ein[n]) !== w.summe) return nein(ein, s.rabatt && Number(ein[n]) === w.summe + s.rabatt ? 'Schau dir die Aktion genau an.' : 'Die Beträge stimmen. Rechne die Summe nach.', [n])
  return s.bezahlt && Number(ein[n + 1]) !== w.rueckgeld ? nein(ein, 'Die Summe stimmt. Wie viel vom bezahlten Geld kommt zurück?', [n + 1]) : ja(ein)
}

/* ---------- Rechnung bauen: passt sie zur Geschichte? ---------- */
/** Mit anderen Zahlen gerechnet, muss immer noch dasselbe herauskommen. So zählt jede Rechnung, die wirklich passt. */
function passtZurGeschichte(s: Art<'bauen'>, rechnung: string): boolean {
  return [[7.3, 2.9, 5.7, 3.1], [11.9, 6.1, 1.7, 4.3], [3.7, 8.3, 9.1, 2.3]].every((werte) => {
    const ersetzt = (t: string) => wertVon(lies(t).map((x) => (typeof x === 'number' ? werte[s.zahlen.indexOf(x)] : x)))
    return Math.abs(ersetzt(rechnung) - ersetzt(s.muster)) < 1e-6
  })
}
function pruefeBauen(s: Art<'bauen'>, ein: string[]): SpielPruefung {
  const rechnung = ein.join('')
  if (passtZurGeschichte(s, rechnung)) return ja(ein)
  if (!rechnung.includes('(')) {
    const st = lies(rechnung)
    for (let a = 0; a < st.length; a += 2) for (let b = a + 2; b < st.length; b += 2) {
      const neu = [...st.slice(0, a), '(' as const, ...st.slice(a, b + 1), ')' as const, ...st.slice(b + 1)]
      if (passtZurGeschichte(s, rechenText(neu))) return nein(ein, 'Zahlen und Zeichen stimmen. Aber so wird in der falschen Reihenfolge gerechnet. Was hilft?', [])
    }
  }
  if (wert(rechnung) === wert(s.muster)) return nein(ein, 'Das Ergebnis passt nur zufällig. Die Rechnung erzählt nicht diese Geschichte.', [])
  return nein(ein, 'Diese Rechnung passt nicht zur Geschichte. Was passiert der Reihe nach?', [])
}

/* ---------- Schulreise ---------- */
const auswahlPreis = (s: Art<'auswahl'>, ein: string[]) => s.angebote.reduce((a, x, i) => a + (ein[i] ? x.preis : 0), 0) * s.kinder
export function auswahlLoesungen(s: Art<'auswahl'>): string[][] {
  return Array.from({ length: 2 ** s.angebote.length }, (_, m) => s.angebote.map((_, i) => ((m >> i) & 1 ? '1' : ''))).filter((e) => auswahlPreis(s, e) === s.kasse)
}
const ausflugLoesung = (s: Art<'ausflug'>) => {
  const kosten = wert(s.rechnung)
  return s.genau ? [String(Math.abs(s.kasse - kosten)), kosten <= s.kasse ? '0' : '1'] : [String(kosten), kosten <= s.kasse ? '0' : '1']
}
function pruefeAusflug(s: Art<'ausflug'>, ein: string[]): SpielPruefung {
  const [betrag, wahl] = ausflugLoesung(s)
  if (ein[0] !== betrag) return nein(ein, s.irr.find(([w]) => String(w) === ein[0])?.[1] ?? (s.genau ? 'Der Betrag stimmt nicht. Was kostet es für alle zusammen?' : 'Die Kosten stimmen nicht. Was kostet es für ein Kind?'), [0])
  return ein[1] === wahl ? ja(ein) : nein(ein, 'Der Betrag stimmt. Vergleiche nun die Kosten mit der Kasse.', [1])
}

/* ---------- Start, Lösung, Text, Prüfen ---------- */
export function spielStart5(s: GrundSpiel5): string[] {
  if (s.art === 'bauen') return []
  const n = s.art === 'plan' ? s.loesung.length + 1 : s.art === 'auswahl' ? s.angebote.length : s.art === 'kasse' ? (s.fleck ? 1 : s.posten.length + (s.bezahlt ? 2 : 1)) : 2
  return Array(n).fill('')
}
export function spielLoesung5(s: GrundSpiel5): string[] {
  switch (s.art) {
    case 'detektiv': return [s.unnoetig.join(','), String(wert(s.rechnung))]
    case 'luecke': return [String(s.fehlt), String(wert(s.rechnung))]
    case 'plan': return [...s.loesung.map(String), String(wert(s.rechnung))]
    case 'bauen': return lies(s.muster).map(String)
    case 'ausflug': return ausflugLoesung(s)
    case 'auswahl': return auswahlLoesungen(s)[0]
    case 'kasse': { const w = kassenWerte(s); return (s.fleck ? [fleckWert(s)] : [...w.betraege, w.summe, ...(s.bezahlt ? [w.rueckgeld] : [])]).map(String) }
  }
}
export function spielBereit5(s: GrundSpiel5, ein: string[]): boolean {
  if (s.art === 'auswahl') return ein.some(Boolean)
  if (s.art === 'bauen') return s.zahlen.every((n) => ein.includes(String(n))) && ein.filter((x) => x === '(').length === ein.filter((x) => x === ')').length
  return ein.every(Boolean)
}
export function spielText5(s: GrundSpiel5, ein: string[]): string {
  const zahl = (x: string | undefined) => (x ? tausender(Number(x)) : '?')
  switch (s.art) {
    case 'detektiv': { const a = textStuecke(s.text).filter((t) => t.nr >= 0); return `Gestrichen: ${liste(ein[0] ?? '').map((i) => a[i].text).join(' und ') || '?'}. Antwort: ${zahl(ein[1])} ${s.einheit}`.replace('..', '.') }
    case 'luecke': return `${ein[0] ? s.fragen[+ein[0]].frage : '?'} Antwort: ${zahl(ein[1])} ${s.einheit}`
    case 'plan': return `${ein.slice(0, -1).map((x, i) => `${i + 1}. ${x ? s.karten[+x] : '?'}`).join(', ')}. Antwort: ${zahl(ein.at(-1))} ${s.einheit}`
    case 'bauen': return ein.length ? rechenText(ein.map((x) => (/\d/.test(x) ? Number(x) : (x as Rechenzeichen)))) : '?'
    case 'kasse': return s.fleck ? `${zahl(ein[0])}${s.fleck === 'preis' ? ' Fr.' : ` ${s.posten[s.fleckBei].name}`}` : ein.map((x, i) => `${s.posten[i]?.name ?? (i === s.posten.length ? 'Summe' : 'Rückgeld')}: ${zahl(x)} Fr.`).join(', ')
    case 'ausflug': return `${zahl(ein[0])} Fr., ${ein[1] ? s.wahl[+ein[1]] : '?'}`
    case 'auswahl': return s.angebote.filter((_, i) => ein[i]).map((a) => a.name).join(', ') || '?'
  }
}
export function pruefeSpiel5(s: GrundSpiel5, ein: string[]): SpielPruefung {
  if (s.art === 'kasse') return pruefeKasse(s, ein)
  if (s.art === 'bauen') return pruefeBauen(s, ein)
  if (s.art === 'ausflug') return pruefeAusflug(s, ein)
  if (s.art === 'auswahl') {
    const p = auswahlPreis(s, ein)
    return p === s.kasse ? ja(ein) : nein(ein, `Deine Auswahl kostet für alle Kinder ${tausender(p)} Fr. In der Kasse sind ${tausender(s.kasse)} Fr.`, ein.flatMap((x, i) => (x ? [i] : [])))
  }
  const letzte = ein.length - 1
  const stimmt = Number(ein[letzte]) === wert(s.rechnung)
  if (s.art === 'detektiv') {
    const weg = liste(ein[0])
    if (weg.some((i) => !s.unnoetig.includes(i))) return nein(ein, 'Eine gestrichene Angabe brauchst du noch.', [0])
    if (weg.length < s.unnoetig.length) return nein(ein, 'Es steht noch eine Angabe da, die für die Frage nicht wichtig ist.', [0])
    return stimmt ? ja(ein) : nein(ein, 'Du hast die richtigen Angaben gefunden. Das Ergebnis stimmt aber nicht.', [1])
  }
  if (s.art === 'luecke') {
    const f = Number(ein[0])
    if (f !== s.fehlt) return nein(ein, s.schon.includes(f) ? 'Das steht schon in der Geschichte. Was weisst du noch nicht?' : 'Diese Angabe hilft dir bei der Frage nicht.', [0])
    return stimmt ? ja(ein) : nein(ein, 'Du hast die richtige Frage gewählt. Das Ergebnis stimmt aber nicht.', [1])
  }
  const plan = ein.slice(0, -1).map(Number)
  if (plan.some((k) => !s.loesung.includes(k))) return nein(ein, 'Eine Karte passt nicht zur Geschichte.', plan.map((_, i) => i))
  if (plan.some((k, i) => k !== s.loesung[i])) return nein(ein, 'Die Karten stimmen. Was musst du zuerst wissen?', plan.map((_, i) => i))
  return stimmt ? ja(ein) : nein(ein, 'Dein Plan stimmt. Das Ergebnis stimmt aber nicht.', [letzte])
}

/* ---------- Aufgaben ---------- */
/** Alle Zwischenergebnisse sind ganze Zahlen von 2 bis 999 */
const sauber = (rechnung: string) => !!rechenkette(lies(rechnung))?.every((z) => z.every((x) => typeof x !== 'number' || (Number.isInteger(x) && x >= 2 && x <= 999)))
const zahlenIn = (text: string) => (text.match(/\d+/g) ?? []).map(Number)
const alleVerschieden = <T,>(l: T[]) => new Set(l).size === l.length

function detektiv(s: Schwierigkeit): GrundSpiel5[] {
  return sammle<GrundSpiel5>(1700 + s, (z, i) => {
    const v = (a: number, b: number) => von(z, a, b)
    if (s === 3) {
      const g = LUECKE[i % LUECKE.length](v)
      if (!sauber(g.rechnung) || !alleVerschieden(zahlenIn(g.rechnung))) return null
      const reihe = mische(z, [0, 1, 2, 3])
      return { art: 'luecke', text: g.text, frage: g.frage, fragen: reihe.map((k) => ({ frage: g.fragen[k][0], angabe: g.fragen[k][1] })), fehlt: reihe.indexOf(0), schon: [reihe.indexOf(1), reihe.indexOf(2)], rechnung: g.rechnung, einheit: g.einheit }
    }
    const l = s === 1 ? DETEKTIV_LEICHT : DETEKTIV_MITTEL
    const g = l[i % l.length](v)
    if (!sauber(g.rechnung) || !alleVerschieden(zahlenIn(g.text))) return null
    return { art: 'detektiv', text: g.text, frage: g.frage, unnoetig: g.unnoetig, rechnung: g.rechnung, einheit: g.einheit }
  })
}
function plan(s: Schwierigkeit): GrundSpiel5[] {
  return sammle<GrundSpiel5>(1800 + s, (z, i) => {
    const v = (a: number, b: number) => von(z, a, b)
    if (s === 3) {
      const g = BAUEN[i % BAUEN.length](v)
      const zahlen = zahlenIn(g.rechnung)
      return sauber(g.rechnung) && alleVerschieden(zahlen) ? { art: 'bauen', text: g.text, frage: g.frage, zahlen: mische(z, zahlen), muster: g.rechnung, einheit: g.einheit } : null
    }
    const l = s === 1 ? PLAN_LEICHT : PLAN_MITTEL
    const g = l[i % l.length](v)
    if (!sauber(g.rechnung) || !alleVerschieden(zahlenIn(g.rechnung))) return null
    const reihe = mische(z, g.karten.map((_, k) => k))
    return { art: 'plan', text: g.text, frage: g.frage, karten: reihe.map((k) => g.karten[k]), loesung: Array.from({ length: s + 1 }, (_, k) => reihe.indexOf(k)), rechnung: g.rechnung, einheit: g.einheit }
  })
}
function kasse(s: Schwierigkeit): GrundSpiel5[] {
  return sammle<GrundSpiel5>(1900 + s, (z, i) => {
    const laden = LAEDEN[i % LAEDEN.length]
    const n = s === 3 ? 2 : 2 + (Math.floor(i / 2) % 2)
    const posten = mische(z, laden.waren).slice(0, n).map(([name, jedes, einzeln, min, max]) => ({ name, jedes, einzeln, anzahl: von(z, 2, s === 1 ? 6 : 8), preis: von(z, min, max) }))
    const spiel: Art<'kasse'> = { art: 'kasse', laden: laden.name, posten, aktion: '', rabatt: 0, bezahlt: 0, fleck: '', fleckBei: 0 }
    if (posten.some((p) => p.anzahl === p.preis)) return null
    if (s === 2) return { ...spiel, fleck: i % 3 === 2 ? 'anzahl' : 'preis', fleckBei: von(z, 0, n - 1) }
    if (s === 3) {
      spiel.aktion = (['dritte', 'abfuenf', 'rabatt'] as const)[i % 3]
      if (spiel.aktion !== 'rabatt') posten[0].anzahl = von(z, 5, 9)
      if (posten[0].preis < 3 || posten[0].anzahl === posten[0].preis) return null
      if (spiel.aktion === 'rabatt') spiel.rabatt = von(z, 3, 9)
      const { summe } = kassenWerte(spiel)
      if (summe < 12) return null
      spiel.bezahlt = [20, 50, 100, 200].find((x) => x > summe) ?? 0
      if (!spiel.bezahlt) return null
    }
    return spiel
  })
}
function reise(s: Schwierigkeit): GrundSpiel5[] {
  return sammle<GrundSpiel5>(2000 + s, (z, i) => {
    const v = (a: number, b: number) => von(z, a, b)
    if (s === 3) {
      const angebote = mische(z, ANGEBOTE).slice(0, 5).map(([name, min, max]) => ({ name, preis: v(min, max) }))
      const kinder = v(12, 25)
      const wahl = mische(z, [0, 1, 2, 3, 4]).slice(0, i % 4 === 0 ? 2 : 3)
      const spiel: Art<'auswahl'> = { art: 'auswahl', kinder, kasse: kinder * wahl.reduce((a, k) => a + angebote[k].preis, 0), angebote }
      return spiel.kasse <= 900 && alleVerschieden(angebote.map((a) => a.preis)) && auswahlLoesungen(spiel).length === 1 ? spiel : null
    }
    const l = s === 1 ? AUSFLUG_LEICHT : AUSFLUG_MITTEL
    const g = l[i % l.length](v)
    const kosten = wert(g.rechnung)
    /* Abwechselnd reicht das Geld und reicht nicht, aber immer knapp */
    const kasse = Math.round((kosten + (Math.floor(i / l.length) % 2 ? -1 : 1) * v(8, 70)) / 10) * 10
    if (!sauber(g.rechnung) || kasse === kosten || kasse < 50 || !alleVerschieden(zahlenIn(g.rechnung))) return null
    const irr: [number, string][] = s === 1 ? g.irr : [...g.irr, [kosten, 'Das sind die Kosten für alle. Vergleiche sie mit dem Geld in der Kasse.']]
    return { art: 'ausflug', text: `${g.text} In der Kasse sind ${kasse} Fr.`, rechnung: g.rechnung, kasse, genau: s === 2, wahl: s === 1 ? ['Das Geld reicht', 'Das Geld reicht nicht'] : ['bleiben übrig', 'fehlen'], irr }
  })
}
const ERZEUGER: Record<Grund5Vorlage, (s: Schwierigkeit) => GrundSpiel5[]> = { 'grund5-detektiv': detektiv, 'grund5-plan': plan, 'grund5-kasse': kasse, 'grund5-reise': reise }

function kassenWeg(s: Art<'kasse'>): string {
  const w = kassenWerte(s)
  if (s.fleck) {
    const p = s.posten[s.fleckBei]
    const andere = s.posten.filter((_, i) => i !== s.fleckBei)
    const rest = w.betraege[s.fleckBei]
    return `${andere.map((x) => `${x.name}: ${x.anzahl} · ${x.preis} = ${x.anzahl * x.preis} Fr.`).join(' ')} Für die ${p.name} bleiben ${[w.summe, ...andere.map((x) => x.anzahl * x.preis)].join(' − ')} = ${rest} Fr. ${rest} : ${s.fleck === 'preis' ? p.anzahl : p.preis} = ${fleckWert(s)}.`
  }
  const teile = s.posten.map((p, i) => `${p.name}: ${gratis(s, i) ? `${p.anzahl} − ${gratis(s, i)} = ${p.anzahl - gratis(s, i)} bezahlen, ` : ''}${p.anzahl - gratis(s, i)} · ${stueckpreis(s, i)} = ${w.betraege[i]} Fr.`)
  return `${teile.join(' ')} Summe: ${w.betraege.join(' + ')}${s.rabatt ? ` − ${s.rabatt}` : ''} = ${w.summe} Fr.${s.bezahlt ? ` Rückgeld: ${s.bezahlt} − ${w.summe} = ${w.rueckgeld} Fr.` : ''}`
}
function texte(s: GrundSpiel5): { frage: string; weg: string; hinweise: string[] } {
  if (s.art === 'kasse') {
    const p = s.posten[s.fleck ? (s.fleckBei ? 0 : 1) : 0]
    return {
      frage: s.fleck ? 'Eine Zahl auf dem Kassenzettel ist verschmiert. Wie heisst sie?' : 'Fülle den Kassenzettel aus.',
      weg: kassenWeg(s),
      hinweise: ['Was kostet ein Stück? Wie viele Stück sind es?', s.fleck ? 'Nimm von der Summe weg, was du schon kennst. Was übrig bleibt, gehört zur verschmierten Zeile.' : s.aktion ? 'Überlege zuerst, was sich durch die Aktion ändert. Rechne dann Zeile für Zeile.' : 'Rechne zuerst jede Zeile aus. Zähle dann alles zusammen.',
        s.aktion === 'dritte' ? `Wie oft findest du in ${p.anzahl} eine Dreiergruppe? So viele sind gratis.` : `Rechne zuerst ${p.anzahl} · ${stueckpreis(s, 0) !== s.posten[0].preis ? stueckpreis(s, 0) : p.preis}.`],
    }
  }
  if (s.art === 'auswahl') {
    const proKind = s.kasse / s.kinder
    const gewaehlt = s.angebote.filter((_, i) => auswahlLoesungen(s)[0][i])
    return {
      frage: 'Wähle Angebote aus, damit das Geld genau aufgebraucht wird.',
      weg: `Pro Kind: ${s.kasse} : ${s.kinder} = ${proKind} Fr. ${gewaehlt.map((a) => a.name).join(', ')}: ${gewaehlt.map((a) => a.preis).join(' + ')} = ${proKind} Fr.`,
      hinweise: ['Wie viel Geld gibt es für ein einziges Kind?', 'Verteile das Geld zuerst auf alle Kinder. Suche dann Preise, die zusammen so viel geben.', `Rechne zuerst ${s.kasse} : ${s.kinder}.`],
    }
  }
  const rechnung = s.art === 'bauen' ? s.muster : s.rechnung
  const erster = `Rechne zuerst ${ersterSchritt(rechnung)}.`
  const loesung = `${ketteText(rechnung)} ${s.art === 'ausflug' ? 'Fr.' : s.einheit}`.replace(/\.?$/, '.')
  if (s.art === 'ausflug') {
    const k = wert(rechnung)
    return {
      frage: s.genau ? 'Wie viel Geld bleibt übrig oder fehlt?' : 'Was kostet der Ausflug? Reicht das Geld?',
      weg: `Kosten: ${loesung} ${s.genau ? `${Math.max(k, s.kasse)} − ${Math.min(k, s.kasse)} = ${Math.abs(k - s.kasse)} Fr. ${s.wahl[k <= s.kasse ? 0 : 1]}.` : `In der Kasse sind ${s.kasse} Fr. ${s.wahl[k <= s.kasse ? 0 : 1]}.`}`,
      hinweise: [s.genau ? 'Wer kommt alles mit? Zahlen alle gleich viel?' : 'Was kostet es für ein einziges Kind?', 'Rechne zuerst alle Kosten aus. Vergleiche sie dann mit dem Geld in der Kasse.', erster],
    }
  }
  if (s.art === 'plan' || s.art === 'bauen') return {
    frage: s.art === 'plan' ? 'Lege den Plan in der richtigen Reihenfolge. Rechne dann.' : 'Schreibe die ganze Geschichte als eine Rechnung.',
    weg: s.art === 'plan' ? `Plan: ${s.loesung.map((k, i) => `${i + 1}. ${s.karten[k]}`).join(', ')}. ${loesung}` : `Zum Beispiel: ${loesung}`,
    hinweise: ['Stell dir die Geschichte vor. Was passiert der Reihe nach?', s.art === 'plan' ? 'Welche Karte kannst du nur mit den Angaben aus der Geschichte rechnen? Mit ihr beginnst du.' : 'Soll Plus oder Minus vor Mal oder Geteilt drankommen? Dann brauchst du eine Klammer.', erster],
  }
  const da = s.art === 'detektiv' ? `Unwichtig: ${textStuecke(s.text).filter((t) => s.unnoetig.includes(t.nr)).map((t) => t.text).join(' und ')}.`.replace('..', '.') : `Es fehlt: «${s.fragen[s.fehlt].frage}» ${s.fragen[s.fehlt].angabe}`
  return {
    frage: s.art === 'detektiv' ? 'Streiche durch, was du nicht brauchst. Rechne dann.' : 'Eine Angabe fehlt. Welche Frage hilft dir weiter? Wähle sie aus und rechne dann.',
    weg: `${da} ${loesung}`,
    hinweise: ['Lies zuerst die Frage am Schluss. Was willst du herausfinden?', s.art === 'detektiv' ? 'Überlege bei jeder Angabe: Ändert sich die Antwort, wenn diese Zahl anders ist?' : 'Überlege, wie du rechnen möchtest. Welche Zahl hast du dafür noch nicht?', erster],
  }
}

export function grundStufe5(vorlage: Grund5Vorlage): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg: rechenweg, hinweise } = texte(spiel)
    const weg = rechenweg.replace(/ ([+−·:]) /g, '\u00a0$1\u00a0')
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 5, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielText5(spiel, spielLoesung5(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}

/* ---------- Als Frage mit vier Antworten (Live-Quiz und Wandtafel) ---------- */
/** Drei falsche Zahlen: zuerst typische Fehler, sonst Zahlen in der Nähe */
function vier(richtig: number, fehler: number[]): string[] {
  const nahe = [richtig + 10, richtig - 2, richtig + 2, richtig + 1, richtig + 3]
  return [richtig, ...[...new Set([...fehler, ...nahe])].filter((x) => x !== richtig && Number.isInteger(x) && x > 0 && x < 1000).slice(0, 3)].map(String)
}
const reihung = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l.at(-1)}`)
function wahl(s: GrundSpiel5): { frage: string; antworten: string[] } {
  if (s.art === 'kasse') {
    const w = kassenWerte(s)
    const ware = (p: Art<'kasse'>['posten'][number], i: number) => (s.fleck && i === s.fleckBei ? (s.fleck === 'preis' ? `${p.anzahl} ${p.name}` : `einige ${p.name} zu je ${p.preis} Fr.`) : `${p.anzahl} ${p.name} zu je ${p.preis} Fr.`)
    const korb = `Im Einkaufskorb: ${reihung(s.posten.map(ware))}.`.replace('..', '.')
    if (s.fleck) {
      const p = s.posten[s.fleckBei]
      return { frage: `${korb} Alles zusammen kostet ${w.summe} Fr. ${s.fleck === 'preis' ? `Wie viele Franken kostet ${p.jedes.toLowerCase()} ${p.einzeln}?` : `Wie viele ${p.name} sind es?`}`, antworten: vier(fleckWert(s), [w.betraege[s.fleckBei]]) }
    }
    const ohneAktion = s.posten.reduce((a, p) => a + p.anzahl * p.preis, 0)
    const einzeln = s.posten.reduce((a, p) => a + p.preis, 0)
    return s.bezahlt
      ? { frage: `${korb} ${aktionText(s)} Bezahlt wird mit ${s.bezahlt} Fr. Wie viele Franken beträgt das Rückgeld?`, antworten: vier(w.rueckgeld, [s.bezahlt - ohneAktion, w.summe]) }
      : { frage: `${korb} Wie viele Franken kostet alles zusammen?`, antworten: vier(w.summe, [einzeln, w.betraege[0], w.summe - w.betraege[0] + s.posten[0].preis]) }
  }
  if (s.art === 'auswahl') return { frage: `${s.kinder} Kinder haben zusammen ${s.kasse} Fr. Wie viele Franken sind das für jedes Kind?`, antworten: vier(s.kasse / s.kinder, []) }
  if (s.art === 'ausflug') {
    const k = wert(s.rechnung)
    return { frage: `${s.text.replace(/ In der Kasse.*/, '')} Wie viele Franken kostet das für alle zusammen?`, antworten: vier(k, s.irr.map(([w]) => w)) }
  }
  if (s.art === 'bauen') {
    const ohne = s.muster.replace(/[()]/g, '')
    const tausch: Record<string, string> = { '+': '−', '−': '+', '·': ':', ':': '·' }
    const andere = [ohne, ...[0, 1, 2].map((n) => { let k = 0; return s.muster.replace(/[+−·:]/g, (x) => (k++ === n ? tausch[x] : x)) }), ohne.replace(/[+−]/, (x) => tausch[x])]
    return { frage: `${s.text} ${s.frage} Welche Rechnung passt?`, antworten: [s.muster, ...[...new Set(andere)].filter((x) => !passtZurGeschichte(s, x)).slice(0, 3)] }
  }
  const zwischen = rechenkette(lies(s.rechnung))!.slice(1, -1).map((z) => z.find((x) => typeof x === 'number') as number)
  const text = s.art === 'luecke' ? `${s.text} ${s.fragen[s.fehlt].angabe}` : ohneKlammern(s.text)
  return { frage: `${text} ${s.frage}`, antworten: vier(wert(s.rechnung), [...irrwege(s.rechnung), ...zwischen]) }
}
export function grundStufe5Auswahl(): Aufgabe[] {
  return GRUND5_VORLAGEN.flatMap((v) => grundStufe5(v)).map((a): Aufgabe => {
    const { spiel, ...rest } = a
    const w = wahl(spiel as GrundSpiel5)
    const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
    return { ...rest, id: `${a.id}-wahl`, frage: w.frage, richtig: 0, mischen: true, antworten: w.antworten.map((text, n) => ({ text, feedback: n ? 'Das passt nicht zur Geschichte. Lies sie nochmals genau.' : weg })) }
  })
}
