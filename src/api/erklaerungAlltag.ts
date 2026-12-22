/* Der Weg zur Antwort für die Aufgaben der Lektion «Terme im Alltag» (tv-3-6 bis tv-3-9).
   Vier Bilder: Zettel (Preis pro Stück), Preisturm (einmal und jedes Mal), Maschine (vorwärts und rückwärts), zwei Balken (Angebote).
   Am Schluss steht immer die Aufgabe selbst (erklaerungAufgabe.ts). */
import { ALLTAG_VORLAGEN, alltagTerm, klecksStellen, strahlFarbe } from './alltagSpiel'
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'
import { WAREN } from './lernenL3'
import type { AlltagSpiel, Aufgabe } from './types'

export const ALLTAG_ERKLAERT: string[] = [...ALLTAG_VORLAGEN, 'situation-term', 'situation-bedeutung', 'situation-rechnen', 'angebot-vergleichen']

type Art<A extends AlltagSpiel['art']> = Extract<AlltagSpiel, { art: A }>
type Bild<A extends ErkBild['art']> = Extract<ErkBild, { art: A }>
const FR = 'Franken:'
const ab = 'Ziehe die kleinere Zahl von der grösseren ab.'

/* ═══════ 1. Der Zettel: Preis pro Stück ═══════ */
type Ware = Pick<Bild<'zettel'>, 'ware'> & { eins: string; viele: string }
const zettel = (w: Ware, stueck: number, zeilen: Bild<'zettel'>['zeilen']): ErkBild => ({ art: 'zettel', ware: w.ware, stueck, zeilen })
const vom = (w: Ware, n: number) => (n === 1 ? `1 ${w.eins}` : `${n} ${w.viele}`)
/** Vom Preis für alle zum Preis für ein Stück */
const einStueck = (w: Ware, n: number, zusammen: number, vorher = `${n} ${w.viele} kosten zusammen ${zusammen} Franken.`) =>
  zahlKarte('Ein Stück', `${vorher} Wie viel kostet 1 ${w.eins}?`, FR, zusammen / n, `Verteile die ${zusammen} Franken gleichmässig auf ${n} ${w.viele}.`, `${zusammen} ÷ ${n} = ${zusammen / n}`,
    zettel(w, n, [{ l: vom(w, n), r: `${zusammen} Fr.` }, { l: vom(w, 1), r: `${zusammen / n} Fr.`, offen: true }]))
/** Mehrere Stücke: Der Zettel zeigt, dass sich der Preis pro Stück wiederholt */
const mehrere = (w: Ware, p: number, n: number) =>
  zahlKarte('Der Zettel wächst', `1 ${w.eins} kostet ${p} Franken. Wie viel kosten ${n} ${w.viele}?`, FR, n * p, `Der Preis für ein Stück kommt ${n}-mal vor.`, `${n} ⋅ ${p} = ${n * p}. Der Preis pro Stück bleibt immer gleich.`,
    zettel(w, n, [1, 2, n].filter((k, i, l) => k <= n && l.indexOf(k) === i).map((k) => ({ l: vom(w, k), r: `${k} ⋅ ${p}`, summe: `${k * p} Fr.`, offen: k === n }))))

function zettelWeg(s: AlltagSpiel): ErkKarte[] {
  if (s.art === 'aSchild') {
    const w = { ware: s.bild, eins: s.eins, viele: s.viele }
    const l: ErkKarte[] = []
    const heute = s.gesamt - s.rabatt
    if (s.rabatt) l.push(zahlKarte('Der Preis heute', `${s.anzahl} ${s.viele} kosten sonst ${s.gesamt} Franken. Heute bezahlt man ${s.rabatt} Franken weniger. Wie viel kosten sie heute zusammen?`, FR, heute, `Zieh ab, was man heute weniger bezahlt.`, `${s.gesamt} − ${s.rabatt} = ${heute}`,
      zettel(w, s.anzahl, [{ l: 'sonst', r: `${s.gesamt} Fr.` }, { l: 'weniger', r: `− ${s.rabatt} Fr.` }, { l: 'heute', r: `${heute} Fr.`, offen: true }])))
    if (s.gesamt) l.push(einStueck(w, s.anzahl, heute, s.rabatt ? `${s.anzahl} ${s.viele} kosten heute zusammen ${heute} Franken.` : undefined))
    l.push(mehrere(w, s.preis, s.anzahl === 3 ? 4 : 3))
    return l
  }
  if (s.art === 'aDetektiv') {
    const w = { ware: s.bild, eins: s.eins, viele: s.viele }
    const gut = s.zeilen.filter((_, i) => i !== s.falsch)
    if (s.falsch < 0) return gut.slice(0, 2).map((z, i) => ({ ...einStueck(w, z.n, z.betrag, `Auf dem Zettel steht: ${z.n} ${s.viele} kosten ${z.betrag} Franken.`), titel: i ? 'Eine zweite Zeile' : 'Eine Zeile prüfen', ...(i ? { lob: `${z.betrag} ÷ ${z.n} = ${s.preis}. Beide Zeilen passen zum gleichen Preis. Im Term steht aber ${s.gezeigt}.`, loesung: `${z.betrag} ÷ ${z.n} = ${s.preis}. Beide Zeilen passen zum gleichen Preis. Im Term steht aber ${s.gezeigt}.` } : {}) }))
    const z = gut[0]
    const t = alltagTerm(s.gezeigt)
    return [
      zahlKarte('Der Term', `n ${s.viele} kosten ${t} Franken. Wie viel kostet 1 ${s.eins}?`, FR, s.preis, `Schau auf die Zahl vor dem n.`, `Vor dem n steht der Preis für ein Stück: ${s.preis} Franken.`, zettel(w, 1, [{ l: `n ${s.viele}`, r: `${t} Fr.` }, { l: vom(w, 1), r: `${s.preis} Fr.`, offen: true }])),
      zahlKarte('Eine Zeile prüfen', `Auf dem Zettel steht: ${z.n} ${s.viele} kosten ${z.betrag} Franken. Rechne mit dem Term nach. Wie viel sollen ${z.n} ${s.viele} kosten?`, FR, s.preis * z.n, `Setze ${z.n} für n in ${t} ein.`, `${s.preis} ⋅ ${z.n} = ${s.preis * z.n}. Diese Zeile stimmt. Prüfe so auch die anderen.`,
        zettel(w, z.n, [{ l: `n ${s.viele}`, r: `${t} Fr.` }, { l: vom(w, z.n), r: `${s.preis} ⋅ ${z.n}`, summe: `${s.preis * z.n} Fr.`, offen: true }])),
    ]
  }
  if (s.art === 'aGruppen') {
    const g = s.gruppen[0]
    const ware = WAREN.find((x) => g.text.includes(`${x.eins} kostet`) || g.text.includes(`${x.viele} kosten`))!
    const w = { ware: ware.bild, eins: ware.eins, viele: ware.viele }
    const m = /^(\d+) .+ zusammen (\d+)/.exec(g.text)
    const n = Number(/^\d+/.exec(g.zettel)![0])
    const l = m ? [einStueck(w, Number(m[1]), Number(m[2]))] : []
    const t = alltagTerm(g.preis)
    l.push({ titel: 'Der Term', auftrag: `1 ${w.eins} kostet ${g.preis} Franken. Wie viel kosten n ${w.viele}? Schreibe den Term.`, bild: zettel(w, 3, [{ l: vom(w, 2), r: `2 ⋅ ${g.preis} Fr.` }, { l: vom(w, 3), r: `3 ⋅ ${g.preis} Fr.` }, { l: `n ${w.viele}`, r: `${t} Fr.`, offen: true }]), label: 'Term:', art: 'term', richtig: t, tipp: 'Der Preis für ein Stück steht vor dem n.', loesung: 'Der Preis für ein Stück steht vor dem n.', lob: 'Der Preis für ein Stück steht vor dem n.' })
    l.push(zahlKarte('Der Zettel', `n ${w.viele} kosten ${t} Franken. Wie viel kosten ${n} ${w.viele}?`, FR, n * g.preis, `Setze ${n} für n ein.`, `${g.preis} ⋅ ${n} = ${n * g.preis}`, zettel(w, n, [{ l: `n ${w.viele}`, r: `${t} Fr.` }, { l: vom(w, n), r: `${g.preis} ⋅ ${n}`, summe: `${n * g.preis} Fr.`, offen: true }])))
    return l
  }
  return []
}

/* ═══════ 2. Der Preisturm: einmal und jedes Mal ═══════ */
const turm = (fuss: number, block: number, anzahl: number, namen: [string, string], x: Partial<Bild<'turm'>> = {}): Bild<'turm'> => ({ art: 'turm', fuss, block, anzahl, namen, ...x })

/** Zwei Werte nebeneinander: Was wächst, was bleibt? Für «Was bedeutet die Zahl?» und «Schilder am Term» */
function deuten(kopf: string, a: number, b: number, namen: [string, string], minus: boolean, einheit: string): ErkKarte[] {
  const wert = (n: number) => (minus ? b - a * n : a * n + b)
  const text = (n: number) => (minus ? `${b} − ${a} ⋅ ${n} = ${wert(n)}` : `${a} ⋅ ${n} + ${b} = ${wert(n)}`)
  const setze = (n: number) => zahlKarte(`Setze ${n} ein`, `${kopf} Setze für n die Zahl ${n} ein. Welche Zahl kommt heraus?`, `${einheit}:`, wert(n), minus ? `Rechne zuerst ${a} ⋅ ${n}. Zieh das von ${b} ab.` : `Rechne zuerst ${a} ⋅ ${n}. Zähle dann ${b} dazu.`, text(n), turm(b, a, n, namen, { minus, gesucht: 'summe', platz: 2 }))
  return [
    setze(1), setze(2),
    zahlKarte('Was ändert sich?', `Für n = 1 sind es ${wert(1)} ${einheit}, für n = 2 sind es ${wert(2)}. Um wie viel ${minus ? 'wird es kleiner' : 'wird es grösser'}?`, 'Unterschied:', a, `Vergleiche die beiden Ergebnisse.`, `Die ${a} ${minus ? 'geht' : 'kommt'} jedes Mal ${minus ? 'weg' : 'dazu'}. Die ${b} ist nur einmal da.`, turm(b, a, 2, namen, { minus, gesucht: 'block' })),
  ]
}

function turmWeg(s: AlltagSpiel): ErkKarte[] {
  if (s.art === 'aKoerbe') {
    const alle = s.karten.map((k) => k.text).join(' ')
    const teil = (k: string) => s.karten.filter((x) => x.korb === k).map((x) => x.wert)
    const [e, m] = [teil('e'), teil('m')]
    const [b, a] = [e, m].map((l) => l.reduce((x, y) => x + y, 0))
    const namen: [string, string] = ['einmal', `pro ${s.eins}`]
    const plus = (l: number[]) => (l.length > 1 ? `${l.join(' + ')} = ${l[0] + l[1]}. ` : '')
    return [
      zahlKarte('Nur einmal', `${alle} Wie viele Franken bezahlt man nur einmal?`, FR, b, e.length > 1 ? 'Zwei Beträge bezahlt man nur einmal. Zähle sie zusammen.' : `Was bezahlt man auch bei ${s.zwei} nicht doppelt?`, `${plus(e)}Das bezahlt man nur einmal. Es liegt unten im Turm.`, turm(b, a, 0, namen, { gesucht: 'fuss', platz: 3 })),
      zahlKarte('Jedes Mal', `${alle} Wie viele Franken kommen für ${s.jede} dazu?`, FR, a, m.length > 1 ? 'Zwei Beträge kommen jedes Mal dazu. Zähle sie zusammen.' : `Was bezahlt man bei ${s.zwei} doppelt?`, `${plus(m)}So hoch ist ein gelber Block.`, turm(b, a, 1, namen, { gesucht: 'block', platz: 3 })),
      zahlKarte(`3 ${s.viele}`, `Unten liegen ${b} Franken. Für ${s.jede} kommt ein Block mit ${a} Franken dazu. Wie viel kosten 3 ${s.viele}?`, FR, 3 * a + b, `Zähle ${b} und dreimal ${a} zusammen.`, `3 ⋅ ${a} + ${b} = ${3 * a + b}`, turm(b, a, 3, namen, { gesucht: 'summe' })),
    ]
  }
  if (s.art === 'aAnhaenger') {
    const namen: [string, string] = [s.einmalKurz, `pro ${s.eins}`]
    const t = s.gedreht ? `${s.grund}+${alltagTerm(s.preis)}` : alltagTerm(s.preis, s.grund)
    const l = deuten(`Der Preis für n ${s.viele} ist ${t} Franken.`, s.preis, s.grund, namen, false, 'Franken')
    if (s.neu) {
      const stueck = s.neu.preis !== s.preis
      const [alt, neu] = stueck ? [s.preis, s.neu.preis] : [s.grund, s.neu.grund]
      l.push(zahlKarte('Der neue Preis', `Bisher waren es ${alt} Franken. ${s.neu.satz} Wie viele Franken sind es jetzt?`, FR, neu, `Zähle dazu, was man mehr bezahlt.`, `${alt} + ${neu - alt} = ${neu}. ${stueck ? 'Jeder gelbe Block wird höher.' : 'Nur der graue Block unten wird höher.'}`, turm(s.neu.grund, s.neu.preis, 2, namen, { gesucht: stueck ? 'block' : 'fuss' })))
    }
    return l
  }
  if (s.art === 'aErfinden') {
    const namen: [string, string] = [s.einmalKurz, `pro ${s.eins}`]
    const [a, b] = [s.preis, s.grund]
    if (s.ziele.length > 1) {
      const [x, y] = s.ziele
      const d = y.n - x.n
      const l = [zahlKarte('Der Unterschied', `${x.n} ${s.viele} kosten ${x.preis} Franken, ${y.n} ${s.viele} kosten ${y.preis} Franken. Wie viele Franken sind es mehr?`, 'Mehr:', y.preis - x.preis, ab, `${y.preis} − ${x.preis} = ${y.preis - x.preis}`, turm(b, a, y.n, namen, { gesucht: 'mehr', mehr: d, still: true }))]
      if (d > 1) l.push(zahlKarte('Ein Block', `${d} ${s.viele} mehr kosten ${d * a} Franken mehr. Wie viel kostet 1 ${s.eins}?`, FR, a, `Verteile die ${d * a} Franken auf ${d} ${s.viele}.`, `${d * a} ÷ ${d} = ${a}`, turm(b, a, y.n, namen, { gesucht: 'block', still: true })))
      l.push(zahlKarte('Der Rest unten', `${x.n} ${s.viele} kosten ${x.preis} Franken. ${x.n} Blöcke zu ${a} Franken sind ${x.n * a} Franken. Wie viele Franken bleiben für den Block unten?`, FR, b, `Nimm die gelben Blöcke vom ganzen Preis weg.`, `${x.preis} − ${x.n * a} = ${b}`, turm(b, a, x.n, namen, { gesucht: 'fuss' })))
      return l
    }
    const { n, preis } = s.ziele[0]
    if (s.fest === 'grund') return [
      zahlKarte('Ohne den Block unten', `${n} ${s.viele} kosten ${preis} Franken. Davon bezahlt man ${b} Franken nur einmal. Wie viele Franken bleiben für die ${s.viele}?`, 'Bleiben:', preis - b, `Nimm den einmaligen Betrag vom ganzen Preis weg.`, `${preis} − ${b} = ${preis - b}`, turm(b, a, n, namen, { gesucht: 'mehr', mehr: n, still: true })),
      zahlKarte('Ein Block', `Die ${preis - b} Franken sind für ${n} ${s.viele}. Wie viel kostet 1 ${s.eins}?`, FR, a, `Verteile die Franken gleichmässig.`, `${preis - b} ÷ ${n} = ${a}`, turm(b, a, n, namen, { gesucht: 'block' })),
    ]
    return [
      zahlKarte('Die gelben Blöcke', `${s.fest ? `1 ${s.eins} kostet ${a} Franken.` : `Nimm zum Beispiel ${a} Franken pro ${s.eins}.`} Wie viel kosten nur die ${n} ${s.viele}?`, FR, n * a, `Es sind ${n} Blöcke zu ${a} Franken.`, `${n} ⋅ ${a} = ${n * a}`, turm(b, a, n, namen, { gesucht: 'mehr', mehr: n, ohneFuss: true })),
      zahlKarte('Der Rest unten', `Zusammen sollen es ${preis} Franken sein. ${n * a} Franken sind schon da. Wie viele Franken fehlen noch?`, 'Es fehlen:', b, ab, `${preis} − ${n * a} = ${b}. ${s.fest ? 'Das ist der einmalige Betrag.' : 'Mit anderen Zahlen geht es genauso.'}`, turm(b, a, n, namen, { gesucht: 'fuss' })),
    ]
  }
  return []
}

/** Situation mit Text: «situation-term» und «situation-bedeutung». Die Zahlen stehen in der Kennung */
function situationWeg(a: Aufgabe): ErkKarte[] {
  const [, was, sit, p, g] = /^situation-(term|bedeutung-[a-z]+)-([a-z]+)-(\d+)-(\d+)$/.exec(a.id)!
  const [preis, grund] = [Number(p), Number(g)]
  const minus = sit === 'tank' || sit === 'karte'
  const einheit = sit === 'tank' ? 'Liter' : 'Franken'
  const namen: [string, string] = [minus || sit === 'sparschwein' || sit === 'klassenkasse' ? 'am Anfang' : 'einmal', 'jedes Mal']
  if (was === 'term') {
    const m = /^(.*[.]) (?:Welcher Term passt|Schreibe einen Term) für n (\S+?)[.?]$/.exec(a.frage)!
    const [intro, viele] = [m[1], m[2]]
    const w = 3 * preis
    const l = [zahlKarte(minus || namen[0] === 'am Anfang' ? 'Am Anfang' : 'Nur einmal', `${intro} ${namen[0] === 'am Anfang' ? `Wie viele ${einheit} sind es am Anfang?` : 'Wie viele Franken bezahlt man nur einmal?'}`, `${einheit}:`, grund, namen[0] === 'einmal' ? 'Welcher Betrag bleibt gleich, auch wenn man mehr nimmt?' : `Wie viele sind schon da, bevor etwas ${minus ? 'weggeht' : 'dazukommt'}?`, `${grund} ${einheit}: Diese Zahl steht im Term allein.`, turm(grund, preis, 0, namen, { minus, gesucht: 'fuss', platz: 3 }))]
    if (minus) l.push(zahlKarte('Was geht weg?', `${intro} Nimm 3 ${viele}. Wie viele ${einheit} gehen weg?`, 'Weg:', w, `Es gehen dreimal ${preis} ${einheit} weg.`, `3 ⋅ ${preis} = ${w}`, turm(grund, preis, 3, namen, { minus, gesucht: 'mehr', mehr: 3, still: true })))
    l.push(zahlKarte(minus ? 'Was bleibt?' : `Für 3 ${viele}`, minus ? `Am Anfang sind es ${grund} ${einheit}. ${w} ${einheit} gehen weg. Wie viele bleiben?` : `${intro} Nimm 3 ${viele}. Wie viele Franken sind es dann?`, minus ? 'Bleiben:' : FR, minus ? grund - w : grund + w, minus ? ab : `Zähle ${grund} und dreimal ${preis} zusammen.`, minus ? `${grund} − 3 ⋅ ${preis} = ${grund - w}` : `3 ⋅ ${preis} + ${grund} = ${grund + w}`, turm(grund, preis, 3, namen, { minus, gesucht: 'summe' })))
    return l
  }
  const kopf = /^[^.]*\./.exec(a.frage)![0]
  const l = deuten(kopf, preis, grund, namen, minus, einheit)
  if (was === 'bedeutung-aenderung') {
    const satz = a.frage.slice(kopf.length + 1).replace(/ Welcher Term.*$/, '')
    l.push(zahlKarte('Die Änderung', `Bisher waren es jedes Mal ${preis} ${einheit}. ${satz} Wie viele ${einheit} sind es jetzt jedes Mal?`, `${einheit}:`, preis + 1, `Zähle dazu, was neu ist.`, `${preis} + 1 = ${preis + 1}. Der Block für «jedes Mal» ändert sich, der andere nicht.`, turm(grund, preis + 1, 2, namen, { minus, gesucht: 'block' })))
  }
  return l
}

/* ═══════ 3. Die Maschine: vorwärts und rückwärts ═══════ */
type Namen = [string, string]
function vorwaerts(vor: string, a: number, b: number, n: number, namen: Namen, minus = false): ErkKarte[] {
  const m = a * n
  const r = minus ? b - m : m + b
  const kaesten: [string, string] = [`⋅ ${a}`, minus ? `${b} − …` : `+ ${b}`]
  const bild = (gesucht: 1 | 2): ErkBild => ({ art: 'maschine', kaesten, werte: [n, m, r], gesucht, namen })
  return [
    zahlKarte('Der erste Kasten', `${vor} Gib ${n} in die Maschine. Was kommt aus dem ersten Kasten «⋅\u00a0${a}» heraus?`, 'Ergebnis:', m, `Rechne ${n} mal ${a}.`, `${n} ⋅ ${a} = ${m}`, bild(1)),
    zahlKarte('Der zweite Kasten', minus ? `Am Anfang waren es ${b}. Davon gehen ${m} weg. Was kommt am Schluss heraus?` : `Jetzt kommt der Kasten «+\u00a0${b}». Was kommt am Schluss heraus?`, `${namen[1]}:`, r, minus ? ab : `Zähle ${b} zu deinem Ergebnis aus dem ersten Kasten dazu.`, minus ? `${b} − ${m} = ${r}` : `${m} + ${b} = ${r}`, bild(2)),
  ]
}
function rueckwaerts(vor: string, a: number, b: number, n: number, namen: Namen, minus = false): ErkKarte[] {
  const m = a * n
  const r = minus ? b - m : m + b
  const kaesten: [string, string] = [`÷ ${a}`, minus ? `${b} − …` : `− ${b}`]
  const bild = (gesucht: 0 | 1): ErkBild => ({ art: 'maschine', kaesten, werte: [n, m, r], gesucht, namen, rueck: true })
  return [
    zahlKarte('Rückwärts durch die Maschine', minus ? `${vor} Am Anfang waren es ${b}, jetzt sind es ${r}. Wie viel ist weggegangen?` : `${vor} Rückwärts wird aus «+\u00a0${b}» der Kasten «−\u00a0${b}». Du gibst ${r} hinein. Was kommt heraus?`, 'Ergebnis:', m, ab, minus ? `${b} − ${r} = ${m}` : `${r} − ${b} = ${m}`, bild(1)),
    zahlKarte('Noch ein Kasten zurück', `Rückwärts wird aus «⋅\u00a0${a}» der Kasten «÷\u00a0${a}». Was kommt heraus, wenn du ${m} hineingibst?`, `${namen[0]}:`, n, `Wie oft passt ${a} in ${m}?`, `${m} ÷ ${a} = ${n}`, bild(0)),
  ]
}

function maschinenWeg(s: AlltagSpiel): ErkKarte[] {
  if (s.art === 'aKlecks') {
    const namen: Namen = [s.viele, 'Franken']
    const [a, b] = [s.preis, s.grund]
    const wert = (n: number) => a * n + b
    const l: ErkKarte[] = []
    if (s.termWeg) {
      const [x, y] = s.zeilen
      const zahlen = (gesucht: 'mal' | 'plus'): ErkBild => ({ art: 'maschine', kaesten: [`⋅ ${a}`, `+ ${b}`], werte: [x.n, a * x.n, wert(x.n)], gesucht, namen })
      l.push(zahlKarte('Der erste Kasten', `${x.n} ${s.viele} kosten ${wert(x.n)} Franken, ${y.n} ${s.viele} kosten ${wert(y.n)} Franken. Wie viel kostet 1 ${s.eins} mehr?`, FR, a, ab, `${wert(y.n)} − ${wert(x.n)} = ${a}. Diese Zahl steht vor dem n.`, zahlen('mal')))
      l.push(zahlKarte('Der zweite Kasten', `${x.n} ${s.viele} kosten ${wert(x.n)} Franken. ${x.n} ⋅ ${a} sind aber nur ${x.n * a} Franken. Wie viel fehlt noch?`, 'Es fehlen:', b, ab, `${wert(x.n)} − ${x.n * a} = ${b}. Diese Zahl steht allein.`, zahlen('plus')))
      return l
    }
    const t = `n ${s.viele} kosten ${alltagTerm(a, b)} Franken.`
    const st = klecksStellen(s)
    const p = st.find((k) => k.was === 'p')
    const q = st.find((k) => k.was === 'n')
    if (p) l.push(...vorwaerts(t, a, b, s.zeilen[p.zeile].n, namen))
    if (q) { const r = wert(s.zeilen[q.zeile].n); l.push(...rueckwaerts(`Eine Zeile zeigt nur den Preis: ${r} Franken.`, a, b, s.zeilen[q.zeile].n, namen)) }
    return l
  }
  if (s.art === 'aBudget') {
    const fix = s.fix.reduce((x, f) => x + f.wert, 0)
    const frei = s.budget - fix
    const n = Math.floor(frei / s.preis)
    const rest = frei - n * s.preis
    const w = s.fix[1]
    const bild = (gesucht: 0 | 1): ErkBild => ({ art: 'maschine', kaesten: [`÷ ${s.preis}`, `− ${fix}`], werte: [n, frei, s.budget], gesucht, namen: [s.viele, 'Franken'], rueck: true, ...(rest ? { rest } : {}) })
    return [
      ...(w ? [zahlKarte('Was schon feststeht', `${w.text} kosten je ${w.preis} Franken. Die Lieferung kostet ${s.fix[0].wert} Franken. Wie viel ist das zusammen?`, FR, fix, `Rechne zuerst ${w.anzahl} ⋅ ${w.preis}. Zähle dann die Lieferung dazu.`, `${w.anzahl} ⋅ ${w.preis} + ${s.fix[0].wert} = ${fix}`, zettel({ ware: w.bild!, eins: '', viele: '' }, w.anzahl!, [{ l: w.text, r: `${w.anzahl} ⋅ ${w.preis} Fr.` }, { l: 'Lieferung', r: `${s.fix[0].wert} Fr.` }, { l: 'zusammen', r: `${fix} Fr.`, offen: true }]))] : []),
      zahlKarte('Zuerst abziehen', `${s.wer} hat ${s.budget} Franken. ${w ? `${fix} Franken sind schon vergeben.` : `Die Lieferung kostet ${fix} Franken.`} Wie viele Franken bleiben für die ${s.viele}?`, 'Bleiben:', frei, ab, `${s.budget} − ${fix} = ${frei}`, bild(1)),
      zahlKarte('Dann verteilen', `Es bleiben ${frei} Franken. 1 ${s.eins} kostet ${s.preis} Franken. Wie viele ${s.viele} kann ${s.wer} davon höchstens kaufen?`, `${s.viele}:`, n, `Wie oft passt ${s.preis} ganz in ${frei}?`, rest ? `${n} ⋅ ${s.preis} = ${n * s.preis}. Es ${rest === 1 ? 'bleibt 1 Franken' : `bleiben ${rest} Franken`} übrig.` : `${frei} ÷ ${s.preis} = ${n}`, bild(0)),
    ]
  }
  return []
}
function rechnenWeg(a: Aufgabe): ErkKarte[] {
  const [, richtung, sit, p, g, k] = /^situation-rechnen-(vor|rueck)-([a-z]+)-(\d+)-(\d+)-(\d+)$/.exec(a.id)!
  const minus = sit === 'tank' || sit === 'karte'
  const etikett = a.zahl!.etikett!.replace(/:$/, '')
  const viele: Record<string, string> = { eintritt: 'Getränke', pizza: 'Pizzen', sparschwein: 'Wochen', velo: 'Stunden', klassenkasse: 'Kinder', tank: 'Tage', karte: 'Glaces' }
  const einheit = sit === 'tank' ? 'Liter' : 'Franken'
  const intro = richtung === 'vor' ? a.frage.replace(/ (Was kostet|Wie viele) [^.]*\?$/, '') : a.frage.replace(/ (Es kostet|Jetzt|Noch) \d+ .*$/, '')
  const l = (richtung === 'vor' ? vorwaerts : rueckwaerts)(intro, Number(p), Number(g), Number(k), [viele[sit], einheit], minus)
  l[1].label = `${etikett}:`
  return l
}

/* ═══════ 4. Zwei Balken: Angebote vergleichen ═══════ */
type Angebot = { name: string; preis: number; grund: number }
const kosten = (x: Angebot, n: number) => x.preis * n + x.grund
function preisKarten(a: Angebot, b: Angebot, n: number, eins: string, viele: string): ErkKarte[] {
  return ([['a', a], ['b', b]] as const).map(([seite, x]) => zahlKarte(x.name, `Bei «${x.name}» kosten n ${viele} ${alltagTerm(x.preis, x.grund)} Franken. Wie viel ${n === 1 ? `kostet 1 ${eins}` : `kosten ${n} ${viele}`}?`, FR, kosten(x, n), `Setze ${n} für n ein.${x.grund ? ` Vergiss die ${x.grund} am Schluss nicht.` : ''}`, `${x.preis} ⋅ ${n}${x.grund ? ` + ${x.grund}` : ''} = ${kosten(x, n)}`,
    { art: 'balken', a, b, n, gesucht: seite, viele, eins }))
}
/** Wo es kippt: +1 antippen, bis die Balken gleich lang sind (oder bis das andere Angebot günstiger ist) */
function kippKarte(a: Angebot, b: Angebot, start: number, kipp: number, eins: string, viele: string): ErkKarte {
  const gleich = kosten(a, kipp) === kosten(b, kipp)
  const besser = kosten(a, kipp) < kosten(b, kipp) ? a : b
  const bild: ErkBild = { art: 'balken', a, b, n: start, schieben: kipp, viele, eins }
  return gleich
    ? zahlKarte('Gleich lang', `Tippe auf «+1», bis beide Balken gleich lang sind. Welche Anzahl ist das?`, `${viele}:`, kipp, 'Schau auf die Preise neben den Balken. Sie müssen gleich sein.', `Bei ${kipp} kosten beide ${kosten(a, kipp)} Franken.`, bild)
    : zahlKarte('Hier kippt es', `Tippe auf «+1», bis «${besser.name}» zum ersten Mal günstiger ist. Welche Anzahl ist das?`, `${viele}:`, kipp, 'Schau auf die Preise neben den Balken. Welcher ist kleiner?', `Bei ${kipp} kostet «${besser.name}» ${kosten(besser, kipp)} Franken, das andere Angebot ${kosten(besser === a ? b : a, kipp)} Franken.`, bild)
}
const EINZAHL: Record<string, string> = { 'T-Shirts': 'T-Shirt', Stunden: 'Stunde', 'Bücher': 'Buch', Besuche: 'Besuch' }
function strahlWeg(s: Art<'aStrahl'>): ErkKarte[] {
  const farben = Array.from({ length: s.max }, (_, i) => strahlFarbe(s, i + 1))
  const kipp = farben.findIndex((f) => f !== farben[0]) + 1
  const n = kipp > 2 ? 2 : 1
  const eins = EINZAHL[s.viele]
  const l = [...preisKarten(s.a, s.b, n, eins, s.viele), kippKarte(s.a, s.b, n, kipp, eins, s.viele)]
  if (farben[kipp - 1] === 'G') {
    const besser = strahlFarbe(s, kipp + 1) === 'A' ? s.a : s.b
    const text = `Bei ${kipp + 1} kostet «${s.a.name}» ${kosten(s.a, kipp + 1)} Franken und «${s.b.name}» ${kosten(s.b, kipp + 1)} Franken.`
    l.push({ titel: 'Und danach?', auftrag: `Bei ${kipp} ist es gleich. Welches Angebot ist bei ${kipp + 1} günstiger?`, bild: { art: 'balken', a: s.a, b: s.b, n: kipp, danach: kipp + 1, viele: s.viele, eins }, label: '', art: 'wahl', wahl: [s.a.name, s.b.name, 'beide gleich'], richtig: besser.name, tipp: 'Welcher Balken wächst bei jedem Schritt weniger?', loesung: text, lob: text })
  }
  return l
}
function angebotWeg(a: Aufgabe): ErkKarte[] {
  const [, was, z] = /^angebot-vergleichen-(wahl|unterschied|gleich)-[a-z]+-([\d-]+)$/.exec(a.id)!
  const [a1, b1, a2, b2, k] = z.split('-').map(Number)
  const namen = [...a.frage.matchAll(/(?:^|\. )([^.:]+): /g)].map((m) => m[1])
  const A = { name: namen[0], preis: a1, grund: b1 }
  const B = { name: namen[1], preis: a2, grund: b2 }
  const eins = /pro ([^.]+)\./.exec(a.frage)![1]
  const viele = ({ Stunde: 'Stunden', Lektion: 'Lektionen', Gigabyte: 'Gigabyte', Besuch: 'Besuche' } as Record<string, string>)[eins]
  if (was !== 'gleich') return preisKarten(A, B, k, eins, viele)
  const n = a.zahl!.wert
  const start = n > 2 ? 2 : 1
  return [...preisKarten(A, B, start, eins, viele), kippKarte(A, B, start, n, eins, viele)]
}

/** Rechnungen und «3 Hefte» bleiben am Zeilenende beisammen */
const beisammen = (t: string) => t.replace(/ ([⋅÷=−+]) (?=[\dn])/g, '\u00a0$1\u00a0').replace(/(\d) (?=[A-ZÄÖÜ])/g, '$1\u00a0')
export const alltagWeg = (a: Aufgabe): ErkKarte[] => wegZu(a).map((k) => ({ ...k, auftrag: beisammen(k.auftrag) }))
function wegZu(a: Aufgabe): ErkKarte[] {
  const s = a.spiel as AlltagSpiel | undefined
  switch (a.vorlage) {
    case 'situation-term': case 'situation-bedeutung': return situationWeg(a)
    case 'situation-rechnen': return rechnenWeg(a)
    case 'angebot-vergleichen': return angebotWeg(a)
    case 'alltag-schild': case 'alltag-detektiv': case 'alltag-gruppen': return zettelWeg(s!)
    case 'alltag-koerbe': case 'alltag-anhaenger': case 'alltag-erfinden': return turmWeg(s!)
    case 'alltag-klecks': case 'alltag-budget': return maschinenWeg(s!)
    default: return strahlWeg(s as Art<'aStrahl'>)
  }
}
