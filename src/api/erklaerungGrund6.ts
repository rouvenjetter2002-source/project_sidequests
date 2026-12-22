/* Der Weg für die Erklärungen zu Grundoperationen, Level 6 (siehe docs/GRUNDOPERATIONEN-ERKLAERUNGEN-6.md).
   Zwei Bilder tragen das Level: Die Maschine läuft rückwärts, und die Waage bleibt gerade. */
import type { Aufgabe, GrundSpiel6, SchlossSatz, SymbolZeile } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import type { Wechsel } from './erklaerungGrund3'
import { auswahl, wahl, zahl } from './erklaerungGrund1'
import { ruhig } from './erklaerungGrund4'
import { satz, tippZu, type Schritt, type Streifen } from './erklaerungGrund5'
import { GEGEN, GRUND6_VORLAGEN, lauf, passende, satzPasst, satzText, spielLoesung6, symbolSicht, tauschText, waageRest } from './grundStufe6'

/** Eine Zahl im Sieb. an: leuchtet, raus: schon durchgefallen */
export interface SiebZahl { n: number; t: Wechsel; raus?: boolean }
/** wert: So schwer ist ein Würfel oder eine Kugel (steht nach der Antwort darauf). weg: fliegt nach der Antwort davon */
export interface Schale6 { w: number; k?: number; kg?: Wechsel; weg?: { w?: number; kg?: boolean } }
/** kipp: vorher und nachher, −1 = links schwerer, 1 = rechts schwerer. nach: So liegt es links nach dem Tauschen */
export interface Waage6 { links: Schale6; rechts: Schale6; kipp?: [number, number]; nach?: Schale6; wert?: { w?: Wechsel; k?: Wechsel } }
export interface ZeichenZeile { zeichen: number[]; op: string; ergebnis: Wechsel; an?: boolean }
export type GrundBild6 =
  /** werte: Zahlen von links nach rechts, hin: Stationen vorwärts, zurueck: Stationen rückwärts. neu: Diese Zahl kommt aus der Station rechts (oder links) davon. probe: Am Schluss läuft die Zahl vorwärts durch */
  | { art: 'film'; werte: Wechsel[]; hin: Wechsel[]; zurueck?: Wechsel[]; neu?: number; probe?: boolean }
  /** Zwei Zahlenpaare mit Pfeilen: links die Schritte, rechts der Zuwachs */
  | { art: 'paare'; paare: [number, number][]; schritte: string; plus: Wechsel; streifen?: Streifen }
  /** Sätze und Zahlen. bleibt: Diese Zahlen bleiben nach der Antwort im Sieb. tausch: Zahl mit vertauschten Ziffern. code: Das Schloss geht am Schluss auf */
  | { art: 'schloss'; saetze: { t: string; an: boolean }[]; zahlen?: SiebZahl[]; zehner?: boolean; bleibt?: number[]; tippbar?: boolean; tausch?: { von: number; zu: Wechsel; plus?: Wechsel }; code?: number }
  | { art: 'waage'; waagen: Waage6[] }
  /** werte: Zahl in jedem Zeichen (leer = noch unbekannt). summe: alle Zeilen zusammengelegt */
  | { art: 'symbole'; zeilen: ZeichenZeile[]; werte: Wechsel[]; tippbar?: boolean; summe?: { t: Wechsel; r: Wechsel } }

type Art<A extends GrundSpiel6['art']> = Extract<GrundSpiel6, { art: A }>
const g = (x: GrundBild6): ErkBild => ({ art: 'grund6', g: x })
const w = (t: string | number, d?: string | number, an?: boolean): Wechsel => ({ t: String(t), ...(d === undefined ? {} : { d: String(d) }), ...(an ? { an } : {}) })
const rechne = (a: number, op: string, b: number) => (op === '+' ? a + b : op === '−' ? a - b : op === '·' ? a * b : a / b)
const schritt = (a: number, op: string, b: number): Schritt => ({ a, op, b, r: rechne(a, op, b), stueck: `${a} ${op} ${b}` })
const gleichung = (s: Schritt) => `${s.stueck} = ${s.r}`
const reihung = (l: (string | number)[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
const ZAHLWORT = ['', 'ein', 'zwei', 'drei', 'vier']
const gross = (t: string) => t[0].toUpperCase() + t.slice(1)

/* ---------- Maschine rückwärts ---------- */
const TAT = { '+': (n: number) => `hat ${n} dazugezählt`, '−': (n: number) => `hat ${n} weggenommen`, '·': (n: number) => `hat mal ${n} gerechnet`, ':': (n: number) => `hat durch ${n} geteilt` }
const TIPP = {
  '+': (n: number) => `Vorwärts kommen ${n} dazu. Was passiert damit, wenn der Film rückwärts läuft?`,
  '−': (n: number) => `Vorwärts gehen ${n} weg. Was passiert damit, wenn der Film rückwärts läuft?`,
  '·': (n: number) => `Vorwärts wird die Zahl ${n}-mal so gross. Rückwärts muss sie wieder kleiner werden.`,
  ':': (n: number) => `Vorwärts wird die Zahl in ${n} gleiche Teile geteilt. Rückwärts kommen alle Teile wieder zusammen.`,
}
function maschinenKarten(s: Art<'maschine'>): ErkKarte[] {
  const l = lauf(s)
  const n = s.stationen.length
  const hin = s.stationen.map((st) => w(`${st.zeichen} ${st.zahl}`))
  const rueck = s.stationen.map((st) => `${GEGEN[st.zeichen]} ${st.zahl}`)
  const zurueck = (ab: number, frage: number) => rueck.map((t, i) => (i === frage ? w('?', t, true) : w(i >= ab ? t : '')))
  const werte = (ab: number, frage: number) => l.map((x, i) => (i === frage ? w('?', x, true) : w(i >= ab ? x : i ? '' : '?')))
  const rechnen = (i: number): ErkKarte => {
    const r = schritt(l[i + 1], GEGEN[s.stationen[i].zeichen], s.stationen[i].zahl)
    const erste = i === 0
    return zahl({
      titel: erste ? 'Die Startzahl' : 'Eine Station zurück', auftrag: erste ? `Schicke ${l[1]} durch ${rueck[0]}. Welche Zahl ging in die Maschine hinein?` : `Schicke ${l[i + 1]} zurück durch ${rueck[i]}. Welche Zahl kommt heraus?`,
      bild: g({ art: 'film', werte: werte(i + 1, i), hin, zurueck: zurueck(n > 2 ? 0 : i, -1), neu: i, probe: erste }), tipp: tippZu(r),
    }, erste ? 'Startzahl:' : 'Zahl:', l[i], `${gleichung(r)}.${erste ? ` Probe: Vorwärts kommt wieder ${l[n]} heraus.` : ''}`)
  }
  if (n > 2) {
    const richtig = [...rueck].reverse().join(', ')
    const falsch = rueck.join(', ')
    return [
      wahl({
        titel: 'Rückwärts durch die Maschine', auftrag: `Der Film läuft rückwärts, von ${l[n]} zurück zum Anfang. Was machen die Stationen der Reihe nach?`,
        bild: g({ art: 'film', werte: werte(n, -1), hin, zurueck: rueck.map((t) => w('?', t, true)) }), tipp: `Welche Station kommt zuerst dran, wenn du bei ${l[n]} beginnst?`,
      }, l[0] % 2 ? [richtig, falsch] : [falsch, richtig], richtig, `Zuerst ${rueck[n - 1]}, dann ${rueck[1]}, dann ${rueck[0]}.`),
      ...Array.from({ length: n }, (_, k) => rechnen(n - 1 - k)),
    ]
  }
  return [n - 1, 0].flatMap((i) => {
    const st = s.stationen[i]
    return [
      wahl({
        titel: i ? 'Rückwärts durch die Maschine' : 'Und die erste Station?', auftrag: i ? `Der Film läuft rückwärts. Die letzte Station ${TAT[st.zeichen](st.zahl)}. Was macht sie jetzt?` : `Die Station davor ${TAT[st.zeichen](st.zahl)}. Was macht sie rückwärts?`,
        bild: g({ art: 'film', werte: werte(i + 1, -1), hin, zurueck: zurueck(i, i) }), tipp: TIPP[st.zeichen](st.zahl),
      }, st.zahl % 2 ? [rueck[i], `${st.zeichen} ${st.zahl}`] : [`${st.zeichen} ${st.zahl}`, rueck[i]], rueck[i], `Rückwärts wird aus ${st.zeichen} ${st.zahl} das Gegenteil: ${rueck[i]}.`),
      rechnen(i),
    ]
  })
}

/* ---------- Was macht die Maschine? ---------- */
function regelKarten(s: Art<'regel'>): ErkKarte[] {
  const [[x1, y1], [x2, y2], [x3, y3]] = s.paare
  const [n, zuwachs, mitte] = [x2 - x1, y2 - y1, x1 * s.mal]
  const paare = { art: 'paare' as const, paare: s.paare, schritte: n === 1 ? '1 Schritt' : `${n} Schritte` }
  const film = (x: number, m: Wechsel, y: Wechsel, plus: Wechsel, neu?: number) => g({ art: 'film', werte: [w(x), m, y], hin: [w(`· ${s.mal}`), plus], neu })
  const mehr = s.zeichen === '+'
  const probe = [schritt(x3, '·', s.mal), schritt(x3 * s.mal, s.zeichen, s.zahl)]
  return [
    zahl({ titel: 'Was wächst mit?', auftrag: `Links geht es von ${x1} auf ${x2}, ${n === 1 ? 'das ist 1 Schritt' : `das sind ${n} Schritte`}. Um wie viel wächst es rechts?${n === 1 ? ' Das ist die Malzahl.' : ''}`, bild: g({ ...paare, plus: w('+ ?', `+ ${zuwachs}`, true) }), tipp: `Wie weit ist es von ${y1} bis ${y2}?` }, 'Rechts:', zuwachs, `${y2} − ${y1} = ${zuwachs}.${n === 1 ? ` Die Maschine rechnet zuerst · ${s.mal}.` : ''}`),
    ...(n === 1 ? [] : [zahl({
      titel: 'Ein Schritt', auftrag: `${n} Schritte geben ${zuwachs}. Wie viel gibt ein Schritt? Das ist die Malzahl.`,
      bild: g({ ...paare, plus: w(`+ ${zuwachs}`), streifen: { stuecke: Array.from({ length: n }, () => ({ b: 1 / n, t: w('?', s.mal, true), f: 'a' as const })), klammer: w(zuwachs) } }), tipp: `Verteile ${zuwachs} auf ${n} Schritte.`,
    }, 'Ein Schritt:', s.mal, `${zuwachs} : ${n} = ${s.mal}. Die Maschine rechnet zuerst · ${s.mal}.`)]),
    zahl({ titel: 'Nur die erste Station', auftrag: `Schicke ${x1} nur durch · ${s.mal}. Welche Zahl kommt heraus?`, bild: film(x1, w('?', mitte, true), w(y1), w(`${s.zeichen} ?`), 1), tipp: ruhig(`Rechne ${x1} · ${s.mal}.`, mitte, `Das ist ${x1}-mal die ${s.mal}.`) }, 'Zahl:', mitte, `${x1} · ${s.mal} = ${mitte}.`),
    zahl({ titel: 'Die zweite Station', auftrag: mehr ? `Die Maschine zeigt aber ${y1}. Wie viel kommt nach ${mitte} noch dazu?` : `Die Maschine zeigt aber nur ${y1}. Wie viel wird von ${mitte} noch weggenommen?`, bild: film(x1, w(mitte), w(y1), w(`${s.zeichen} ?`, `${s.zeichen} ${s.zahl}`, true)), tipp: `Wie weit ist es von ${Math.min(mitte, y1)} bis ${Math.max(mitte, y1)}?` }, mehr ? 'Dazu:' : 'Weg:', s.zahl, `${mitte} ${s.zeichen} ${s.zahl} = ${y1}.`),
    zahl({ titel: 'Die Probe', auftrag: `Mache die Probe mit ${x3}. Was kommt bei · ${s.mal} und ${s.zeichen} ${s.zahl} heraus?`, bild: film(x3, w('', x3 * s.mal), w('?', y3, true), w(`${s.zeichen} ${s.zahl}`), 2), tipp: ruhig(`Rechne zuerst ${probe[0].stueck}.`, y3, 'Rechne eine Station nach der anderen.') }, 'Probe:', y3, `${gleichung(probe[0])}, dann ${gleichung(probe[1])}. Die Maschine rechnet · ${s.mal}, dann ${s.zeichen} ${s.zahl}.`),
  ]
}

/* ---------- Zahlenschloss ---------- */
const ziffern = (n: number) => [Math.floor(n / 10), n % 10]
const quer = (n: number) => ziffern(n)[0] + ziffern(n)[1]
const gedreht = (n: number) => (n % 10) * 10 + Math.floor(n / 10)
/** Höchstens vier Zahlen, der Code ist immer dabei */
function vier(l: number[], code: number): number[] {
  if (l.length <= 4) return l
  const i = Math.min(Math.max(l.indexOf(code) - 1 - (code % 2), 0), l.length - 4)
  return l.slice(i, i + 4)
}
const teilbar = (k: SchlossSatz) => k.art === 'teilbar' || k.art === 'rest'
const geteilt = (n: number, t: number) => `${n} geteilt durch ${t} gibt ${Math.floor(n / t)}${n % t ? `, Rest ${n % t}` : ' ohne Rest'}.`
/** «durch 7 teilbar» oder «Rest 3 beim Teilen durch 8» */
const bedingung = (k: SchlossSatz) => (k.art === 'teilbar' ? `durch ${k.a} teilbar ist` : `beim Teilen durch ${k.a} Rest ${k.b} hat`)
const restTipp = (n: number, t: number) => ruhig(`Welche Zahl aus der ${t}er-Reihe liegt am nächsten unter ${n}?`, n % t, `Wie oft passt ${t} ganz hinein?`)
const code = (s: Art<'schloss'>) => passende(s.saetze)[0]
function schlossKarten(s: Art<'schloss'>): ErkKarte[] {
  const c = code(s)
  const finde = (...arten: SchlossSatz['art'][]) => s.saetze.find((k) => arten.includes(k.art))
  const saetze = (...an: (SchlossSatz | undefined)[]) => s.saetze.map((k) => ({ t: satzText(k).replace(/Rest (?=\d)/, 'Rest\u00a0'), an: an.includes(k) }))
  const nr = (k: SchlossSatz) => s.saetze.indexOf(k) + 1
  const sieb = (l: number[], an: (n: number) => Wechsel = (n) => w(n)): SiebZahl[] => l.map((n) => ({ n, t: an(n) }))
  /** Probieren mit einem falschen Beispiel, dann die richtige Zahl wählen */
  const pruefen = (l: number[], offen: SchlossSatz[]): ErkKarte[] => {
    const k = offen.find((x) => l.filter((n) => satzPasst(x, n)).length === 1) ?? offen[offen.length - 1]
    const falsch = l.find((n) => n !== c && !satzPasst(k, n))!
    const probe = l.length > 2 && (teilbar(k) || k.art === 'summe') ? falsch : null
    const auswahlZahlen = vier(l.filter((n) => n !== probe), c)
    const bild = (x: Partial<Extract<GrundBild6, { art: 'schloss' }>>) => g({ art: 'schloss', saetze: saetze(...(offen.length > 1 && !probe ? offen : [k])), ...x })
    const karten: ErkKarte[] = []
    if (probe) {
      const test = l.filter((n) => n !== probe)
      karten.push(k.art === 'summe'
        ? zahl({ titel: 'Eine Zahl prüfen', auftrag: `Prüfe zuerst ${probe}. Wie viel geben beide Ziffern zusammen?`, bild: bild({ zahlen: sieb(l, (n) => w(n, undefined, n === probe)), bleibt: test }), tipp: `Die Ziffern sind ${reihung(ziffern(probe))}.` }, 'Zusammen:', quer(probe), `${ziffern(probe).join(' + ')} = ${quer(probe)}. Es müssten ${k.a} sein. ${probe} fällt weg.`)
        : zahl({ titel: 'Eine Zahl prüfen', auftrag: `Teile ${probe} durch ${k.a}. Welcher Rest bleibt?`, bild: bild({ zahlen: sieb(l, (n) => w(n, undefined, n === probe)), bleibt: test }), tipp: restTipp(probe, k.a!) }, 'Rest:', probe % k.a!, `${geteilt(probe, k.a!)} ${k.art === 'rest' ? `Es müsste Rest ${k.b} sein.` : 'Es dürfte kein Rest bleiben.'} ${probe} fällt weg.`))
    }
    const alle = offen.length > 1
    const grund = [...new Set([k, ...offen])].map((x) => (teilbar(x) ? geteilt(c, x.a!) : x.art === 'summe' ? `${ziffern(c).join(' + ')} = ${x.a}.` : x.art === 'quadrat' ? `${Math.sqrt(c)} · ${Math.sqrt(c)} = ${c}.` : x.art === 'gerade' ? `${c} ist ${x.a ? 'ungerade' : 'gerade'}.` : '')).filter(Boolean).join(' ')
    const text = k.art === 'summe' ? `Beide Ziffern müssen zusammen ${k.a} geben.` : k.art === 'quadrat' ? 'Der Code ist auch eine Quadratzahl.' : k.art === 'gerade' ? `Der Code ist ${k.a ? 'ungerade' : 'gerade'}.` : k.art === 'teilbar' ? `Der Code ist durch ${k.a} teilbar.` : `Beim Teilen durch ${k.a} muss Rest ${k.b} bleiben.`
    karten.push(wahl({
      titel: 'Das Schloss öffnen', auftrag: alle ? 'Welche dieser Zahlen passt zu allen Sätzen?' : `${text} Welche Zahl passt?`, bild: bild({ ...(alle ? { saetze: saetze(...s.saetze) } : {}), zahlen: sieb(auswahlZahlen), bleibt: [c], code: c }),
      tipp: teilbar(k) ? `Teile jede Zahl durch ${k.a} und schau auf den Rest.` : k.art === 'summe' ? 'Zähle bei jeder Zahl die beiden Ziffern zusammen.' : k.art === 'quadrat' ? 'Eine Quadratzahl ist eine Zahl mal sich selbst, zum Beispiel 3 · 3.' : 'Schau auf die letzte Ziffer.',
      tippZu: (e) => { const x = offen.find((y) => !satzPasst(y, Number(e))); return x ? (teilbar(x) ? geteilt(Number(e), x.a!) : x.art === 'summe' ? `Bei ${e} geben die Ziffern zusammen ${quer(Number(e))}.` : x.art === 'gerade' ? `${e} ist ${x.a ? 'gerade' : 'ungerade'}.` : `Satz ${nr(x)} passt nicht zu ${e}.`) : '' },
    }, auswahlZahlen.map(String), String(c), `${grund} Der Code ist ${c}.`))
    return karten
  }

  const zwischen = finde('zwischen')
  if (zwischen) {
    const bereich = passende([zwischen])
    const rest = s.saetze.filter((k) => k !== zwischen)
    const zahlDer = (k: SchlossSatz) => passende([zwischen, k]).length
    const erster = rest.filter(teilbar).sort((a, b) => zahlDer(a) - zahlDer(b) || (a.art === 'teilbar' ? -1 : 1))[0]
    const l = passende([zwischen, erster])
    const andere = rest.filter((k) => k !== erster)
    return [
      zahl({ titel: 'Die erste Zahl im Sieb', auftrag: `Welches ist die erste Zahl nach ${zwischen.a}, die ${bedingung(erster)}?`, bild: g({ art: 'schloss', saetze: saetze(zwischen, erster), zahlen: sieb(bereich, (n) => (n === l[0] ? w(n, n) : w(n))), zehner: true }), tipp: erster.art === 'teilbar' ? `Welche Zahl aus der ${erster.a}er-Reihe kommt nach ${zwischen.a}?` : `Suche zuerst eine Zahl aus der ${erster.a}er-Reihe. Zähle dann ${erster.b} dazu.` }, 'Zahl:', l[0], geteilt(l[0], erster.a!)),
      auswahl({ titel: 'Das Sieb', auftrag: `Tippe alle Zahlen im Sieb an, bei denen das stimmt: ${erster.art === 'teilbar' ? `durch ${erster.a} teilbar` : `Rest ${erster.b} beim Teilen durch ${erster.a}`}.`, bild: g({ art: 'schloss', saetze: saetze(erster), zahlen: sieb(bereich), zehner: true, bleibt: l, tippbar: true }), tipp: `Beginne bei ${l[0]} und zähle immer ${erster.a} dazu.` }, l, `Im Sieb bleiben ${reihung(l)}.`),
      ...pruefen(l, andere),
    ]
  }

  const tausch = finde('tausch')
  const summe = finde('summe')
  if (tausch) {
    const auf = tausch.a! > 0
    const [d, wort] = [Math.abs(tausch.a!) / 9, auf ? 'grösser' : 'kleiner']
    const abstand = (n: number) => Math.abs(ziffern(n)[0] - ziffern(n)[1])
    const richtung = (n: number) => (auf ? n % 10 > Math.floor(n / 10) : n % 10 < Math.floor(n / 10)) && n % 10 > 0
    const tauschKarten = (n: number, erste: boolean): ErkKarte[] => {
      const [neu, r] = [gedreht(n), abstand(n) * 9]
      const bild = (zu: Wechsel, plus?: Wechsel) => g({ art: 'schloss', saetze: saetze(tausch), tausch: { von: n, zu, plus } })
      const [klein, viel] = [Math.min(n, neu), Math.max(n, neu)]
      const unterschied = zahl({ titel: erste ? 'Der Unterschied' : 'Noch ein Beispiel', auftrag: erste ? `Um wie viel ist ${neu} ${wort} als ${n}?` : `Vertausche die Ziffern von ${n}. Um wie viel wird die Zahl ${wort}?`, bild: bild(erste ? w(neu) : w('?', neu), w('?', `${auf ? '+' : '−'} ${r}`, true)), tipp: erste ? `Wie weit ist es von ${klein} bis ${viel}?` : 'Schreibe zuerst die Zahl mit vertauschten Ziffern auf. Rechne dann den Unterschied aus.' }, 'Unterschied:', r, `${viel} − ${klein} = ${r}.`)
      return [
        ...(erste ? [zahl({ titel: 'Ziffern vertauschen', auftrag: `Vertausche die Ziffern von ${n}. Welche Zahl entsteht?`, bild: bild(w('?', neu, true)), tipp: `Die ${ziffern(n)[0]} und die ${ziffern(n)[1]} wechseln den Platz.` }, 'Zahl:', neu, `Aus ${n} wird ${neu}.`)] : []),
        unterschied,
      ]
    }
    if (summe) {
      const alle = passende([summe]).filter(richtung)
      const beispiel = alle.filter((n) => n !== c).sort((a, b) => Math.abs(abstand(a) - d) - Math.abs(abstand(b) - d) || abstand(a) - abstand(b))[0]
      if (beispiel) {
        const e = abstand(beispiel)
        const ja = d > e ? 'weiter auseinander' : 'näher beieinander'
        const zurWahl = vier([...alle, ...(alle.length < 3 ? [gedreht(c)] : [])].filter((n) => alle.length < 4 || n !== beispiel), c)
        return [
          ...tauschKarten(beispiel, true),
          wahl({ titel: 'Wie weit auseinander?', auftrag: `Der Satz verlangt ${d * 9}, also ${d > e ? 'mehr' : 'weniger'}. Müssen die Ziffern näher beieinander oder weiter auseinander sein?`, bild: g({ art: 'schloss', saetze: saetze(tausch), tausch: { von: beispiel, zu: w(gedreht(beispiel)), plus: w(`${auf ? '+' : '−'} ${e * 9}`) } }), tipp: 'Bei 44 sind die Ziffern gleich. Vertauschst du sie, ändert sich gar nichts.' }, ['näher beieinander', 'weiter auseinander'], ja, `Je weiter die Ziffern auseinander sind, desto grösser ist der Unterschied.`),
          wahl({
            titel: 'Das Schloss öffnen', auftrag: `Beide Ziffern geben zusammen ${summe.a}. Welche Zahl wird beim Vertauschen um ${d * 9} ${wort}?`, bild: g({ art: 'schloss', saetze: saetze(summe, tausch), zahlen: sieb(zurWahl), bleibt: [c], code: c }), tipp: `Die Ziffern müssen ${ja} sein als bei ${beispiel}.`,
            tippZu: (x) => { const v = Number(x); return gedreht(v) === c ? `Bei ${v} wird die Zahl beim Vertauschen ${auf ? 'kleiner' : 'grösser'}, nicht ${wort}.` : `Aus ${v} wird ${gedreht(v)}. Das ist um ${abstand(v) * 9} ${gedreht(v) > v ? 'grösser' : 'kleiner'}.` },
          }, zurWahl.map(String), String(c), `Aus ${c} wird ${gedreht(c)}: Das ist um ${d * 9} ${wort}. Der Code ist ${c}.`),
        ]
      }
    }
    /* Ohne passendes Beispiel aus der Ziffernsumme: Mit jedem Schritt Abstand kommen 9 dazu */
    const [a, b] = [[12, 13], [23, 24]].find((x) => !x.includes(c) && !x.map(gedreht).includes(c))!.map((n) => (auf ? n : gedreht(n)))
    const l = passende([tausch])
    const offen = s.saetze.filter((k) => k !== tausch)
    return [
      ...tauschKarten(a, false).map((k) => ({ ...k, titel: 'Ziffern vertauschen', lob: `${k.lob} Die Ziffern liegen 1 auseinander.`, loesung: `${k.loesung} Die Ziffern liegen 1 auseinander.` })),
      ...tauschKarten(b, false).map((k) => ({ ...k, lob: `${k.lob} Die Ziffern liegen 2 auseinander.`, loesung: `${k.loesung} Die Ziffern liegen 2 auseinander.` })),
      zahl({ titel: 'Wie weit auseinander?', auftrag: `Mit jedem Schritt kommen 9 dazu. Der Satz verlangt ${d * 9}. Wie weit müssen die Ziffern auseinander sein?`, bild: g({ art: 'schloss', saetze: saetze(tausch), tausch: { von: b, zu: w(gedreht(b)), plus: w(`${auf ? '+' : '−'} 18`) } }), tipp: `Wie oft passt 9 in ${d * 9}?` }, 'Abstand:', d, `${d * 9} : 9 = ${d}.${l.length < 8 ? ` Es passen ${reihung(l)}.` : ''}`),
      ...pruefen(l, offen),
    ]
  }

  /* Der Satz über die Ziffern gibt eine kurze Liste */
  const quadrat = finde('quadrat')
  const mal = finde('mal')
  const groesser = finde('groesser')
  const erster = quadrat ?? mal ?? summe ?? groesser!
  const l = passende([erster]).filter((n) => n % 10 || erster === summe || erster === groesser)
  const erste = erster === mal || erster === groesser || erster === summe ? l[0] : 25
  /** Wie die erste Zahl entsteht: eine Ziffer ist gegeben */
  const bekannt = (n: number) => (erster === summe || erster.b ? `${ziffern(n)[0]} ?` : `? ${ziffern(n)[1]}`)
  const teil = (n: number) => w(bekannt(n), n, n === erste)
  const start = ((): ErkKarte => {
    const [z, e] = ziffern(erste)
    const bild = (an: (n: number) => Wechsel) => g({ art: 'schloss', saetze: saetze(erster), zahlen: sieb(l, an) })
    if (quadrat) return zahl({ titel: 'Die Quadratzahlen', auftrag: '4 · 4 = 16 ist die erste Quadratzahl mit zwei Ziffern. Welche kommt danach?', bild: bild((n) => (n === 16 ? w(16) : n === 25 ? w('?', 25, true) : w('?', n))), tipp: 'Rechne als Nächstes 5 · 5.' }, 'Zahl:', 25, `5 · 5 = 25. So geht es weiter bis 9 · 9 = 81.`)
    if (erster === summe) return zahl({ titel: 'Zahlen suchen', auftrag: `Die erste Ziffer ist ${z}. Beide geben zusammen ${summe!.a}. Wie heisst die Zahl?`, bild: bild(teil), tipp: `${z} und wie viel geben zusammen ${summe!.a}?` }, 'Zahl:', erste, `${z} + ${e} = ${summe!.a}. So findest du auch die anderen Zahlen.`)
    const [fest, wort] = erster.b ? [z, 'zweite'] : [e, 'erste']
    const wie = erster === mal ? (erster.a === 2 ? 'doppelt so gross' : 'dreimal so gross') : `um ${erster.a} grösser`
    return zahl({ titel: 'Zahlen suchen', auftrag: `Die ${erster.b ? 'erste' : 'zweite'} Ziffer ist ${fest}. Die ${wort} ist ${wie}. Wie heisst die Zahl?`, bild: bild(teil), tipp: `Rechne zuerst die ${wort} Ziffer aus. ${erster.b ? 'Sie steht hinten.' : 'Sie steht vorne.'}` }, 'Zahl:', erste, `${erster === mal ? `${erster.a} · ${fest}` : `${fest} + ${erster.a}`} = ${erster.b ? e : z}. Die Zahl heisst ${erste}. So findest du auch die anderen Zahlen.`)
  })()
  const offen = s.saetze.filter((k) => k !== erster)
  if (erster === summe && groesser) {
    const [ziel, sonst] = groesser.b ? ['zweite', 'erste'] : ['erste', 'zweite']
    const halb = l.filter((n) => (groesser.b ? n % 10 > Math.floor(n / 10) : n % 10 < Math.floor(n / 10)))
    const zurWahl = vier(halb.length > 1 ? halb : l, c)
    return [start,
      wahl({ titel: 'Welche Ziffer ist grösser?', auftrag: `Lies Satz ${nr(groesser)}. Welche Ziffer ist grösser?`, bild: g({ art: 'schloss', saetze: saetze(groesser), zahlen: sieb(l), bleibt: halb }), tipp: `Suche im Satz das Wort «grösser». Welche Ziffer steht davor?` }, ['die erste', 'die zweite'], `die ${ziel}`, `Die ${ziel} Ziffer ist grösser. ${halb.length > 1 ? `Es bleiben ${reihung(halb)}.` : `Es bleibt nur ${c}.`}`),
      wahl({
        titel: 'Das Schloss öffnen', auftrag: `Bei welcher Zahl ist die ${ziel} Ziffer um ${groesser.a} grösser als die ${sonst}?`, bild: g({ art: 'schloss', saetze: saetze(groesser), zahlen: sieb(zurWahl), bleibt: [c], code: c }), tipp: 'Vergleiche bei jeder Zahl die beiden Ziffern.',
        tippZu: (x) => { const [p, q] = ziffern(Number(x)); return p === q ? `Bei ${x} sind beide Ziffern gleich.` : `Bei ${x} ist die ${p > q ? 'erste' : 'zweite'} Ziffer um ${Math.abs(p - q)} grösser.` },
      }, zurWahl.map(String), String(c), `${Math.max(...ziffern(c))} − ${Math.min(...ziffern(c))} = ${groesser.a}. Der Code ist ${c}.`)]
  }
  const gerade = finde('gerade')
  if (gerade) {
    const halb = l.filter((n) => satzPasst(gerade, n))
    return [start,
      auswahl({ titel: gerade.a ? 'Die ungeraden Zahlen' : 'Die geraden Zahlen', auftrag: `Tippe alle ${gerade.a ? 'ungeraden' : 'geraden'} Zahlen an.`, bild: g({ art: 'schloss', saetze: saetze(gerade), zahlen: sieb(l), bleibt: halb, tippbar: true }), tipp: 'Schau nur auf die letzte Ziffer.' }, halb, `Es bleiben ${reihung(halb)}.`),
      ...pruefen(halb, offen.filter((k) => k !== gerade))]
  }
  if (offen.length > 1) {
    const k = [...offen].sort((a, b) => passende([erster, a]).length - passende([erster, b]).length)[0]
    const halb = l.filter((n) => satzPasst(k, n))
    return [start,
      auswahl({ titel: 'Das Sieb', auftrag: `Tippe alle Zahlen an, bei denen das stimmt: ${k.art === 'teilbar' ? `durch ${k.a} teilbar` : `Rest ${k.b} beim Teilen durch ${k.a}`}.`, bild: g({ art: 'schloss', saetze: saetze(k), zahlen: sieb(l), bleibt: halb, tippbar: true }), tipp: `Teile jede Zahl durch ${k.a} und schau auf den Rest.` }, halb, `Es bleiben ${reihung(halb)}.`),
      ...pruefen(halb, offen.filter((x) => x !== k))]
  }
  return [start, ...pruefen(l, offen)]
}

/* ---------- Waage ---------- */
function waageKarten(s: Art<'waage'>): ErkKarte[] {
  const r = waageRest(s)
  const vielLinks = s.links === r.viel
  const [hier, dort] = vielLinks ? ['links', 'rechts'] : ['rechts', 'links']
  const wert = r.kg / r.wuerfel
  const bild = (viel: Schale6, wenig: Schale6, kipp: [number, number] = [0, 0], wer?: Wechsel) => g({ art: 'waage', waagen: [{ links: vielLinks ? viel : wenig, rechts: vielLinks ? wenig : viel, kipp, ...(wer ? { wert: { w: wer } } : {}) }] })
  /* Die Seite mit mehr Würfeln heisst «viel». Geht dort zuerst etwas weg, ist die andere Seite schwerer. */
  const andereSchwer = vielLinks ? 1 : -1
  const [m, kg] = [r.wenig.wuerfel, r.viel.kg]
  const karten: ErkKarte[] = []
  if (m) {
    karten.push(
      zahl({ titel: 'Auf beiden Seiten gleich viel', auftrag: 'Auf beiden Seiten liegen Würfel. Wie viele kannst du auf jeder Seite wegnehmen?', bild: bild({ w: r.viel.wuerfel, kg: w(`${kg} kg`) }, { w: m, kg: w(`${r.wenig.kg} kg`), weg: { w: m } }, [0, -andereSchwer]), tipp: `${gross(dort)} liegen weniger Würfel. Nimm dort alle weg.` }, 'Würfel:', m, `${gross(dort)} ${m === 1 ? 'liegt nur 1 Würfel' : `liegen nur ${m} Würfel`}. So viele gehen auf jeder Seite weg.`),
      zahl({ titel: 'Die Waage wieder gerade machen', auftrag: `${gross(dort)} ${m === 1 ? 'ist 1 Würfel' : `sind ${m} Würfel`} weg. Nimm ${hier} gleich viele weg. Wie viele Würfel bleiben dort?`, bild: bild({ w: r.viel.wuerfel, kg: w(`${kg} kg`), weg: { w: m } }, { w: 0, kg: w(`${r.wenig.kg} kg`) }, [-andereSchwer, 0]), tipp: `${gross(hier)} lagen ${r.viel.wuerfel} Würfel. ${m === 1 ? 'Einer geht' : `${m} gehen`} weg.` }, 'Würfel:', r.wuerfel, `${r.viel.wuerfel} − ${m} = ${r.wuerfel}.`),
    )
  }
  const rest = schritt(r.wenig.kg, '−', kg)
  return [...karten,
    wahl({ titel: 'Nur noch Würfel', auftrag: `${gross(hier)} sollen nur noch Würfel liegen. Was nimmst du auf beiden Seiten weg?`, bild: bild({ w: r.wuerfel, kg: w(`${kg} kg`), weg: { kg: true } }, { w: 0, kg: w(`${r.wenig.kg} kg`) }, [0, andereSchwer]), tipp: `Was liegt ${hier} neben den Würfeln?` }, wert % 2 ? [`${kg} kg`, '1 Würfel'] : ['1 Würfel', `${kg} kg`], `${kg} kg`, `Die ${kg} kg gehen weg. ${gross(hier)} liegen nur noch Würfel.`),
    zahl({ titel: 'Die Waage wieder gerade machen', auftrag: `${gross(hier)} sind ${kg} kg weg. Nimm auch ${dort} ${kg} kg weg. Wie viel bleibt ${dort}?`, bild: bild({ w: r.wuerfel }, { w: 0, kg: w(`${r.wenig.kg} kg`, `${r.kg} kg`, true) }, [andereSchwer, 0]), tipp: tippZu(rest) }, 'Kilogramm:', r.kg, `${gleichung(rest)}.`),
    zahl({ titel: 'Ein Würfel', auftrag: `${r.wuerfel} Würfel wiegen ${r.kg} kg. Wie schwer ist ein Würfel?`, bild: bild({ w: r.wuerfel }, { w: 0, kg: w(`${r.kg} kg`) }, [0, 0], w('', wert)), tipp: `Verteile ${r.kg} auf ${r.wuerfel} Würfel.` }, 'Kilogramm:', wert, `${r.kg} : ${r.wuerfel} = ${wert}.`),
  ]
}
function tauschKarten6(s: Art<'tausch'>): ErkKarte[] {
  const [kugel, wuerfel] = spielLoesung6(s).map(Number)
  const [neu, plus] = [s.wuerfel * s.kugeln, s.wuerfel * s.plus]
  const alle = neu + s.kugelnDazu
  const rest = s.kg - plus
  const kugeln = (n: number) => (n === 1 ? '1 Kugel' : `${n} Kugeln`)
  const oben: Waage6 = { links: { w: 1 }, rechts: { w: 0, k: s.kugeln, ...(s.plus ? { kg: w(`${s.plus} kg`) } : {}) } }
  const bild = (unten: Waage6, o: Waage6 = oben) => g({ art: 'waage', waagen: [o, unten] })
  const rechts = { w: 0, kg: w(`${s.kg} kg`) }
  const richtig = tauschText(s)
  const falsch = s.plus ? kugeln(s.kugeln) : kugeln(s.kugeln - 1 || 3)
  const einer = s.wuerfel === 1
  const start = { w: s.wuerfel, k: s.kugelnDazu }
  const einerWeg: Schale6 = { w: s.wuerfel - 1, k: s.kugelnDazu + s.kugeln, ...(s.plus ? { kg: w(`${s.plus} kg`) } : {}) }
  const getauscht: Schale6 = { w: 0, k: alle, ...(plus ? { kg: w(`${plus} kg`) } : {}) }
  const weg = schritt(s.kg, '−', plus)
  return [
    wahl({ titel: 'Tauschen', auftrag: `Nimm unten ${einer ? 'den' : 'einen'} Würfel weg. Was legst du dafür hin, damit die Waage gerade bleibt?`, bild: bild({ links: start, rechts, nach: einerWeg }), tipp: 'Schau auf die obere Waage. Was ist gleich schwer wie ein Würfel?' }, kugel % 2 ? [richtig, falsch] : [falsch, richtig], richtig, `Ein Würfel ist so schwer wie ${richtig}.`),
    zahl({ titel: 'Nur noch Kugeln', auftrag: einer ? 'Wie viele Kugeln liegen jetzt unten?' : `Tausche unten ${s.wuerfel === 2 ? 'beide' : 'alle'} Würfel. Wie viele Kugeln liegen dann dort?`, bild: bild(einer ? { links: einerWeg, rechts } : { links: start, rechts, nach: getauscht }), tipp: `${s.kugelnDazu === 1 ? '1 Kugel lag' : `${s.kugelnDazu} Kugeln lagen`} schon da. ${einer ? `Für den Würfel ${s.kugeln === 1 ? 'kommt 1' : `kommen ${s.kugeln}`} dazu.` : `Jeder Würfel gibt ${kugeln(s.kugeln)}.`}` }, 'Kugeln:', alle, einer ? `${s.kugelnDazu} + ${s.kugeln} = ${alle}.` : `${s.kugelnDazu} + ${s.wuerfel} · ${s.kugeln} = ${alle}.`),
    ...(plus ? [zahl({ titel: 'Das Gewicht wegnehmen', auftrag: `Links ${einer ? 'liegen' : 'liegen jetzt'} auch ${plus} kg. Nimm auf beiden Seiten ${plus} kg weg. Wie viel bleibt rechts?`, bild: bild({ links: { ...getauscht, weg: { kg: true } }, rechts: { w: 0, kg: w(`${s.kg} kg`, `${rest} kg`, true) } }), tipp: tippZu(weg) }, 'Kilogramm:', rest, `${gleichung(weg)}.`)] : []),
    zahl({ titel: 'Eine Kugel', auftrag: `${alle} Kugeln wiegen ${rest} kg. Wie schwer ist eine Kugel?`, bild: bild({ links: { w: 0, k: alle }, rechts: { w: 0, kg: w(`${rest} kg`) }, wert: { k: w('', kugel) } }), tipp: `Verteile ${rest} auf ${alle} Kugeln.` }, 'Kugel:', kugel, `${rest} : ${alle} = ${kugel}.`),
    zahl({ titel: 'Ein Würfel', auftrag: `Eine Kugel wiegt ${kugel} kg. Schau wieder auf die obere Waage. Wie schwer ist ein Würfel?`, bild: bild({ links: { w: 0, k: alle }, rechts: { w: 0, kg: w(`${rest} kg`) }, wert: { k: w(kugel) } }, { ...oben, wert: { k: w(kugel), w: w('?', wuerfel, true) } }), tipp: `Zähle alles zusammen, was oben rechts liegt: ${richtig}.` }, 'Würfel:', wuerfel, `${s.kugeln > 1 ? `${s.kugeln} · ` : ''}${kugel}${s.plus ? ` + ${s.plus}` : ''} = ${wuerfel}.`),
  ]
}

/* ---------- Symbolrätsel ---------- */
function symbolKarten(s: Art<'symbole'>, schwierigkeit: Aufgabe['schwierigkeit']): ErkKarte[] {
  const { w: zahlen, n: name } = symbolSicht(s, schwierigkeit as 1 | 2 | 3)
  const [A, B, C] = name
  const [a, b, c] = zahlen
  const bekannt = new Set<number>()
  /** Zeile mit genau diesen Zeichen (A, B, C) */
  const nr = (muster: string, op?: string) => s.zeilen.findIndex((z) => (!op || z.op === op) && [...z.zeichen].sort().join() === [...muster].map((x) => s.platz['ABC'.indexOf(x)]).sort().join())
  const zeilen = (an: number[]): ZeichenZeile[] => s.zeilen.map((z: SymbolZeile, i) => ({ zeichen: z.zeichen, op: z.op, ergebnis: w(z.ergebnis), an: an.includes(i) }))
  /** neu: Dieses Zeichen (0 = A) bekommt nach der Antwort seine Zahl */
  const bild = (an: number[], neu = -1, extra: Partial<Extract<GrundBild6, { art: 'symbole' }>> = {}) => {
    const werte = s.werte.map((x, i) => (neu >= 0 && s.platz[neu] === i ? w('', x, true) : w(bekannt.has(i) ? x : '')))
    if (neu >= 0) bekannt.add(s.platz[neu])
    return g({ art: 'symbole', zeilen: zeilen(an), werte, ...extra })
  }
  const wert = (i: number) => s.zeilen[i].ergebnis
  const einzeln = (muster: string): ErkKarte[] => {
    const z = nr(muster)
    const k = muster.length
    return [
      auswahl({ titel: 'Wo beginnen?', auftrag: 'Welche Zeile kannst du sofort lösen? Tippe sie an.', bild: bild([], -1, { tippbar: true }), tipp: 'In dieser Zeile sind zwei verschiedene Zeichen unbekannt.' }, [z], `In Zeile ${z + 1} kommt nur ${A} vor.`),
      zahl({ titel: `Das Zeichen ${A}`, auftrag: `${gross(ZAHLWORT[k])} ${A} geben zusammen ${k * a}. Welche Zahl ist ${A}?`, bild: bild([z], 0), tipp: `Teile ${k * a} in ${k} gleiche Teile.` }, `${A} =`, a, `${k * a} : ${k} = ${a}.`),
    ]
  }
  /** Ein Zeichen ist bekannt, das andere nicht */
  const einsetzen = (z: number, bekanntName: string, x: number, neu: number): ErkKarte => {
    const [n, r, y] = [name[neu], wert(z), zahlen[neu]]
    return zahl({ titel: `Das Zeichen ${n}`, auftrag: `${bekanntName} ist ${x}. Setze das in Zeile ${z + 1} ein. Welche Zahl ist ${n}?`, bild: bild([z], neu), tipp: `${x} und wie viel geben zusammen ${r}?` }, `${n} =`, y, `${r} − ${x} = ${y}.`)
  }
  const zweiGleiche = (z: number, fest: string, x: number, neu: number): ErkKarte[] => {
    const [n, y] = [name[neu], zahlen[neu]]
    return [
      zahl({ titel: `Zwei ${n} zusammen`, auftrag: `${fest} ist ${x}. Setze das in Zeile ${z + 1} ein. Wie viel geben die zwei ${n} zusammen?`, bild: bild([z]), tipp: `${x} und wie viel geben zusammen ${wert(z)}?` }, `${n} + ${n} =`, 2 * y, `${wert(z)} − ${x} = ${2 * y}.`),
      zahl({ titel: `Das Zeichen ${n}`, auftrag: `Zwei ${n} geben zusammen ${2 * y}. Welche Zahl ist ${n}?`, bild: bild([z], neu), tipp: `Teile ${2 * y} in 2 gleiche Teile.` }, `${n} =`, y, `${2 * y} : 2 = ${y}.`),
    ]
  }
  if (schwierigkeit === 1) {
    const karten = einzeln(s.muster === 1 ? 'AAA' : 'AA')
    const z = nr('AB')
    if (s.muster < 2) return [...karten, einsetzen(z, A, a, 1)]
    return [...karten, zahl({ titel: `Das Zeichen ${B}`, auftrag: `${A} ist ${a}. Setze das in Zeile ${z + 1} ein. Welche Zahl ist ${B}?`, bild: bild([z], 1), tipp: `Von ${B} gehen ${a} weg, dann bleiben ${b - a}. Rechne rückwärts.` }, `${B} =`, b, `${b - a} + ${a} = ${b}.`)]
  }
  if (schwierigkeit === 2) {
    if (s.muster === 0) return [...einzeln('AAA'), ...zweiGleiche(nr('ABB'), A, a, 1)]
    if (s.muster === 3) return [...einzeln('AAAA'), ...zweiGleiche(nr('BBA'), A, a, 1)]
    const karten = einzeln('AA')
    if (s.muster === 1) {
      const z = nr('AB')
      return [...karten, zahl({ titel: `Das Zeichen ${B}`, auftrag: `${A} ist ${a}. Setze das in Zeile ${z + 1} ein. Welche Zahl ist ${B}?`, bild: bild([z], 1), tipp: `${a} mal wie viel gibt ${a * b}?` }, `${B} =`, b, `${a * b} : ${a} = ${b}.`)]
    }
    const z = nr('BBC')
    const zuB = einsetzen(nr('AB'), A, a, 1)
    return [...karten, zuB,
      zahl({ titel: `Zwei ${B} zusammen`, auftrag: `${B} ist ${b}. In Zeile ${z + 1} steht ${B} zweimal. Wie viel geben die zwei ${B} zusammen?`, bild: bild([z]), tipp: `Verdopple ${b}.` }, `${B} + ${B} =`, 2 * b, `2 · ${b} = ${2 * b}.`),
      zahl({ titel: `Das Zeichen ${C}`, auftrag: `Zwei ${B} geben ${2 * b}. Alles zusammen gibt ${wert(z)}. Welche Zahl ist ${C}?`, bild: bild([z], 2), tipp: `${2 * b} und wie viel geben zusammen ${wert(z)}?` }, `${C} =`, c, `${wert(z)} − ${2 * b} = ${c}.`),
    ]
  }
  if (s.muster === 0) {
    const plus = nr('AB', '+')
    const beide = `${a + b} + ${a - b} = ${2 * a}`
    return [
      wahl({ titel: 'Zeilen zusammenlegen', auftrag: `Lege beide Zeilen zusammen. Einmal kommt ${B} dazu, einmal geht ${B} weg. Welches Zeichen bleibt übrig?`, bild: bild([0, 1], -1, { summe: { t: w('? + ?', `${A} + ${A}`, true), r: w('?') } }), tipp: `Zuerst kommt ${B} dazu, dann geht es wieder weg. Was ändert das?` }, a % 2 ? [A, B] : [B, A], A, `${B} fällt weg. Es bleiben zwei ${A}.`),
      zahl({ titel: 'Die Ergebnisse zusammenlegen', auftrag: `Zähle auch die Ergebnisse zusammen. Wie viel geben die zwei ${A}?`, bild: bild([0, 1], -1, { summe: { t: w(`${A} + ${A}`), r: w('?', 2 * a, true) } }), tipp: ruhig(`Rechne ${a + b} + ${a - b}.`, 2 * a, 'Zähle beide Ergebnisse zusammen.') }, `${A} + ${A} =`, 2 * a, `${beide}.`),
      zahl({ titel: `Das Zeichen ${A}`, auftrag: `Zwei ${A} geben zusammen ${2 * a}. Welche Zahl ist ${A}?`, bild: bild([], 0, { summe: { t: w(`${A} + ${A}`), r: w(2 * a) } }), tipp: `Teile ${2 * a} in 2 gleiche Teile.` }, `${A} =`, a, `${2 * a} : 2 = ${a}.`),
      einsetzen(plus, A, a, 1),
    ]
  }
  if (s.muster === 1) {
    const [ab, bc, ac] = ['AB', 'BC', 'AC'].map((m) => nr(m))
    const ganz = a + b + c
    const namen = `${A} + ${B} + ${C}`
    return [
      zahl({ titel: 'Alle Zeilen zusammenlegen', auftrag: 'Zähle alle drei Ergebnisse zusammen. Wie viel gibt das?', bild: bild([0, 1, 2], -1, { summe: { t: w('alles zusammen'), r: w('?', 2 * ganz, true) } }), tipp: ruhig(`Rechne zuerst ${wert(0)} + ${wert(1)}. Dann kommt die dritte Zahl dazu.`, 2 * ganz, 'Zähle zuerst zwei Ergebnisse zusammen.') }, 'Zusammen:', 2 * ganz, `${wert(0)} + ${wert(1)} + ${wert(2)} = ${2 * ganz}.`),
      zahl({ titel: 'Jedes Zeichen nur einmal', auftrag: `In ${2 * ganz} steckt jedes Zeichen zweimal. Wie viel gibt es, wenn jedes nur einmal da ist?`, bild: bild([], -1, { summe: { t: w(namen), r: w('?', ganz, true) } }), tipp: `Teile ${2 * ganz} in 2 gleiche Teile.` }, `${namen} =`, ganz, `${2 * ganz} : 2 = ${ganz}.`),
      zahl({ titel: `Das Zeichen ${A}`, auftrag: `Alle drei geben ${ganz}. ${B} und ${C} geben zusammen ${b + c}. Wie viel bleibt für ${A}?`, bild: bild([bc], 0, { summe: { t: w(namen), r: w(ganz) } }), tipp: `${b + c} und wie viel geben zusammen ${ganz}?` }, `${A} =`, a, `${ganz} − ${b + c} = ${a}.`),
      einsetzen(ab, A, a, 1), einsetzen(ac, A, a, 2),
    ]
  }
  if (s.muster === 2) {
    const [lang, kurz] = [nr('AAB'), nr('AB')]
    const [L, K] = [2 * a + b, a + b]
    return [
      wahl({ titel: 'Zeilen vergleichen', auftrag: `Was hat Zeile ${lang + 1} mehr als Zeile ${kurz + 1}?`, bild: bild([0, 1]), tipp: `Streiche in beiden Zeilen, was gleich ist.` }, a % 2 ? [`ein ${A}`, `ein ${B}`] : [`ein ${B}`, `ein ${A}`], `ein ${A}`, `Zeile ${lang + 1} hat ein ${A} mehr.`),
      zahl({ titel: `Das Zeichen ${A}`, auftrag: `Ein ${A} mehr gibt ${L} statt ${K}. Welche Zahl ist also ${A}?`, bild: bild([0, 1], 0), tipp: `Wie weit ist es von ${K} bis ${L}?` }, `${A} =`, a, `${L} − ${K} = ${a}.`),
      einsetzen(kurz, A, a, 1),
    ]
  }
  const [z1, z2] = [nr('AAB'), nr('ABB')]
  const [r1, r2, eins] = [wert(z1), wert(z2), a + b]
  return [
    zahl({ titel: 'Zeilen zusammenlegen', auftrag: 'Lege beide Zeilen zusammen. Wie viel geben beide Ergebnisse zusammen?', bild: bild([0, 1], -1, { summe: { t: w('alles zusammen'), r: w('?', r1 + r2, true) } }), tipp: tippZu(schritt(wert(0), '+', wert(1))) }, 'Zusammen:', r1 + r2, `${wert(0)} + ${wert(1)} = ${r1 + r2}.`),
    zahl({ titel: 'Jedes Zeichen nur einmal', auftrag: `In ${r1 + r2} steckt jedes Zeichen dreimal. Wie viel geben ein ${A} und ein ${B} zusammen?`, bild: bild([], -1, { summe: { t: w(`${A} + ${B}`), r: w('?', eins, true) } }), tipp: `Teile ${r1 + r2} in 3 gleiche Teile.` }, `${A} + ${B} =`, eins, `${r1 + r2} : 3 = ${eins}.`),
    zahl({ titel: `Das Zeichen ${A}`, auftrag: `Zeile ${z1 + 1} hat ein ${A} mehr als ${A} + ${B}. Welche Zahl ist ${A}?`, bild: bild([z1], 0, { summe: { t: w(`${A} + ${B}`), r: w(eins) } }), tipp: `Wie weit ist es von ${eins} bis ${r1}?` }, `${A} =`, a, `${r1} − ${eins} = ${a}.`),
    zahl({ titel: `Das Zeichen ${B}`, auftrag: `${A} ist ${a}. Ein ${A} und ein ${B} geben zusammen ${eins}. Welche Zahl ist ${B}?`, bild: bild([], 1, { summe: { t: w(`${A} + ${B}`), r: w(eins) } }), tipp: `${a} und wie viel geben zusammen ${eins}?` }, `${B} =`, b, `${eins} − ${a} = ${b}.`),
  ]
}

/* ---------- Anschluss ---------- */
export const hatGrund6 = (a: Aufgabe) => !!a.spiel && (GRUND6_VORLAGEN as readonly string[]).includes(a.vorlage ?? '')
function weg(a: Aufgabe): ErkKarte[] {
  const s = a.spiel as GrundSpiel6
  switch (s.art) {
    case 'maschine': return maschinenKarten(s)
    case 'regel': return regelKarten(s)
    case 'schloss': return schlossKarten(s)
    case 'waage': return waageKarten(s)
    case 'tausch': return tauschKarten6(s)
    case 'symbole': return symbolKarten(s, a.schwierigkeit)
  }
}
export const grundWeg6 = (a: Aufgabe): ErkKarte[] => weg(a).map((k) => ({ ...k, auftrag: satz(k.auftrag), tipp: satz(k.tipp), lob: satz(k.lob), loesung: satz(k.loesung) }))
/** «Jetzt du» braucht den gleichen Weg */
export function grundBauart6(a: Aufgabe): string {
  const s = a.spiel as GrundSpiel6
  const teile = [a.vorlage, a.schwierigkeit, s.art]
  if (s.art === 'maschine') teile.push(s.stationen.map((x) => x.zeichen).join(''))
  if (s.art === 'regel') teile.push(s.zeichen)
  if (s.art === 'schloss') teile.push(s.saetze.some((k) => k.art === 'tausch') ? 'tausch' : s.saetze.some((k) => k.art === 'zwischen') ? 'sieb' : 'ziffern')
  if (s.art === 'tausch') teile.push(s.plus ? 'kg' : '')
  if (s.art === 'symbole') teile.push(String(s.muster))
  return teile.join('|')
}
