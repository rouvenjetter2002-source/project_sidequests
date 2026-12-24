/* «Negative Zahlen», Level 1: Unter null (docs/STUFENPLAN-NEGATIVE-ZAHLEN.md). */
import { von } from './grundStufe1'
import { fehler, sammle, sk, waehle, wk, zahlwort, zk, type NErzeuger, type NRoh, type Zufall } from './negativBau'
import { mz, type NegativSpiel, type NSzene } from './negativSpiel'

/** Alle ganzen Zahlen auf dem Weg, ohne den Anfang: −6, −7, −8 */
const wegZahlen = (a: number, b: number) => Array.from({ length: Math.abs(b - a) }, (_, i) => mz(a + Math.sign(b - a) * (i + 1))).join(', ')

/* ═══════ 1. Thermometer einstellen ═══════ */
const EINSTELLEN = ['', 'In der Nacht sind es GRAD. ', 'Auf dem Berg sind es GRAD. ']
const thermometer: NErzeuger = (s) => sammle(8100 + s, (z, i) => {
  const [vo, bi] = s === 1 ? waehle(z, [[-10, 10], [-15, 5]]) : waehle(z, [[-15, 10], [-20, 5]]), jede = s === 1 ? 1 : 5
  const stelle = (titel: string, auftrag: string, wert: number, weg: string, tipp: string, start: number) => {
    const sp: NegativSpiel = { art: 'nThermometer', von: vo, bis: bi, jede, start, wert, fehler: [], tipp }
    return sk(titel, auftrag, sp, `${mz(wert)} °C`, weg)
  }
  const start = bi - von(z, 1, 3)
  if (s < 3) {
    const w = i % 6 === 5 ? von(z, 2, bi - 1) : -von(z, s === 1 ? 2 : 1, -vo - 1), n = Math.abs(w), unter = w < 0
    if (w === start || (s === 2 && w % 5 === 0)) return null
    const satz = waehle(z, EINSTELLEN), grad = `${mz(w)} °C`
    /* Mittel: die angeschriebene Zahl, von der man in gleicher Richtung weiterzählt */
    const anker = s === 2 ? Math.sign(w) * Math.floor(n / 5) * 5 || 0 : 0, d = Math.abs(w - anker), wohin = unter ? 'nach unten' : 'nach oben'
    return {
      schluessel: `${w}|${satz}`,
      frage: `${satz.replace('GRAD', grad)}Stelle das Thermometer ${satz ? 'ein' : `auf ${grad} ein`}.`,
      spiel: {
        art: 'nThermometer', von: vo, bis: bi, jede, start, wert: w,
        fehler: fehler(w, [
          ...(s === 2 ? [[2 * anker - w, anker === 0 ? (unter ? 'Du bist über der Null. Achte auf das Minus vor der Zahl.' : 'Du bist unter der Null. Vor der Zahl steht kein Minus.') : `Du bist von ${mz(anker)} aus nach ${unter ? 'oben' : 'unten'} gegangen. Wo werden die Temperaturen ${unter ? 'kälter' : 'wärmer'}?`] as [number, string]] : []),
          [-w, unter ? 'Du bist über der Null. Achte auf das Minus vor der Zahl.' : 'Du bist unter der Null. Vor der Zahl steht kein Minus.'],
        ]),
        tipp: 'Beginne bei einer angeschriebenen Zahl und zähle Strich für Strich.',
      },
      weg: `Von 0 aus ${zahlwort(n, 'Strich', 'Striche')} ${wohin}: Dort ist ${grad}.`,
      hinweise: ['Liegt die Temperatur über oder unter der Null?', unter ? 'Ein Strich ist ein Grad. Unter der Null zählst du nach unten: −1, −2 und so weiter.' : 'Ein Strich ist ein Grad. Über der Null zählst du nach oben: 1, 2 und so weiter.', anker ? `Suche zuerst ${mz(anker)}.` : 'Stelle die Säule zuerst auf 0.'],
      schritte: () => [
        stelle('Die Null suchen', 'Stelle die Säule auf 0 °C ein.', 0, 'Hier ist die Null. Darüber ist es wärmer, darunter kälter.', 'Suche die Zahl 0 neben dem Thermometer.', start),
        ...(anker ? [stelle('Eine Zahl in der Nähe', `Stelle die Säule auf ${mz(anker)} °C ein. Diese Zahl ist angeschrieben.`, anker, `Bei ${mz(anker)} °C geht es gleich weiter.`, `Suche die Zahl ${mz(anker)} neben dem Thermometer.`, 0)] : []),
        zk('Grad für Grad', `Die Säule ${unter ? 'sinkt' : 'steigt'} von ${mz(anker)} °C aus um ${d} Grad. Bei welcher Zahl kommt sie an?`, 'Temperatur:', w, `Zähle von ${mz(anker)} aus ${wohin}. Ein Strich ist ein Grad.`, `Von ${mz(anker)} aus: ${wegZahlen(anker, w)}.`, { art: 'thermo', von: vo, bis: bi, jede, wert: anker, zu: w }),
      ],
    }
  }
  const kalt = i % 5 < 3, m = kalt ? von(z, -9, 6) : von(z, -14, -2), d = von(z, 2, 9), w = kalt ? m - d : m + d, wann = kalt ? 'Mittag' : 'Morgen'
  if (w <= vo || w >= bi || w === 0 || m === 0 || (m > 0 && w > 0) || start === m || start === w) return null
  const falsch = kalt ? m + d : m - d
  return {
    schluessel: `${m}|${w}`,
    frage: `Am ${wann} waren es ${mz(m)} °C. Jetzt ist es ${d} Grad ${kalt ? 'kälter' : 'wärmer'}. Stelle die Temperatur ein.`,
    spiel: {
      art: 'nThermometer', von: vo, bis: bi, jede, start, wert: w,
      fehler: fehler(w, [
        [falsch, `So wäre es ${kalt ? 'wärmer' : 'kälter'} geworden. Es ist aber ${kalt ? 'kälter' : 'wärmer'} als am ${wann}.`],
        [-d, `${d} Grad ist der Unterschied. Beginne bei der Temperatur vom ${wann}.`], [d, `${d} Grad ist der Unterschied. Beginne bei der Temperatur vom ${wann}.`],
        [-w, w < 0 ? 'Du bist über der Null. Geht die Säule so weit nach oben?' : 'Du bist unter der Null. Geht die Säule so weit nach unten?'],
      ]),
      tipp: 'Beginne bei einer angeschriebenen Zahl und zähle Strich für Strich.',
    },
    weg: `Von ${mz(m)} aus ${d} Grad nach ${kalt ? 'unten' : 'oben'}: ${wegZahlen(m, w)}. Jetzt sind es ${mz(w)} °C.`,
    hinweise: ['Steigt oder sinkt die Säule?', `Stelle zuerst die Temperatur vom ${wann} ein. Gehe dann Grad für Grad weiter.`, `Ein Grad ${kalt ? 'kälter' : 'wärmer'} als ${mz(m)} °C sind ${mz(kalt ? m - 1 : m + 1)} °C.`],
    schritte: () => [
      stelle(`Die Temperatur am ${wann}`, `Am ${wann} waren es ${mz(m)} °C. Stelle diese Temperatur ein.`, m, `So stand die Säule am ${wann}.`, `Suche zuerst die Null. Liegt ${mz(m)} darüber oder darunter?`, start),
      wk('Steigt oder sinkt sie?', `Jetzt ist es ${kalt ? 'kälter' : 'wärmer'} als am ${wann}. Was macht die Säule?`, ['sie steigt', 'sie sinkt'], kalt ? 'sie sinkt' : 'sie steigt', 'Oben am Thermometer ist es warm, unten ist es kalt.', kalt ? 'Wird es kälter, dann sinkt die Säule.' : 'Wird es wärmer, dann steigt die Säule.', { art: 'thermo', von: vo, bis: bi, jede, wert: m, zu: kalt ? m - 1 : m + 1 }),
      zk('Grad für Grad', `Die Säule ${kalt ? 'sinkt' : 'steigt'} von ${mz(m)} °C aus um ${d} Grad. Bei welcher Zahl kommt sie an?`, 'Temperatur:', w, `Zähle von ${mz(m)} aus Grad für Grad.${Math.sign(m) !== Math.sign(w) ? ' Unterwegs kommst du an der Null vorbei.' : ''}`, `Von ${mz(m)} aus: ${wegZahlen(m, w)}.`, { art: 'thermo', von: vo, bis: bi, jede, wert: m, zu: w }),
    ],
  }
})

/* ═══════ 2. Was ist hier null? ═══════ */
const UEBER_UNTER = 'Alles über der Null ist positiv. Alles darunter bekommt ein Minus.'
const SUCHE = 'Suche zuerst, was hier die Null ist.'
const FRAGE1 = 'Was ist in dieser Situation die Null?'
interface Szenentext { boden: string; text: (o: number, u: number) => string; namen: [string, string]; oben: string; unten: string; ohne: string; zuviel: string; h3: string; zeilen: [string, string, string]; wo: [string, string] }
const SZENEN: Record<NSzene['art'], Szenentext> = {
  meer: {
    boden: 'Der Meeresspiegel ist 0.', text: (o, u) => `Die Möwe fliegt ${o} m über dem Meer. Der Fisch schwimmt ${u} m unter dem Meeresspiegel. Welche Zahlen passen?`, namen: ['Möwe', 'Fisch'],
    oben: 'Die Möwe ist über der Null', unten: 'Der Fisch ist darunter', ohne: 'So hoch wäre der Fisch über dem Meer. Er schwimmt aber darunter.', zuviel: 'Die Möwe fliegt über der Null. Braucht ihre Zahl ein Minus?',
    h3: 'Die Möwe ist über der Null. Der Fisch ist darunter.', zeilen: ['Möwe', 'Meeresspiegel', 'Fisch'], wo: ['zur Möwe', 'zum Fisch'],
  },
  baum: {
    boden: 'Der Boden ist 0.', text: (o, u) => `Der Baum ist ${o} m hoch. Seine Wurzeln reichen ${u} m tief in die Erde. Welche Zahlen passen zur Spitze und zum Ende der Wurzeln?`, namen: ['Spitze', 'Wurzeln'],
    oben: 'Die Spitze ist über der Null', unten: 'Die Wurzeln enden darunter', ohne: 'So hoch wäre es über dem Boden. Die Wurzeln sind aber in der Erde.', zuviel: 'Die Spitze ist über der Null. Braucht ihre Zahl ein Minus?',
    h3: 'Die Spitze ist über der Null. Die Wurzeln sind darunter.', zeilen: ['Spitze', 'Boden', 'Ende der Wurzeln'], wo: ['zur Spitze', 'zum Ende der Wurzeln'],
  },
  haus: {
    boden: 'Der Boden ist 0.', text: (o, u) => `Das Haus ist ${o} m hoch. Sein Keller reicht ${u} m tief in die Erde. Welche Zahlen passen zum Dach und zum Kellerboden?`, namen: ['Dach', 'Kellerboden'],
    oben: 'Das Dach ist über der Null', unten: 'Der Kellerboden ist darunter', ohne: 'So hoch wäre es über dem Boden. Der Keller ist aber in der Erde.', zuviel: 'Das Dach ist über der Null. Braucht seine Zahl ein Minus?',
    h3: 'Das Dach ist über der Null. Der Kellerboden ist darunter.', zeilen: ['Dach', 'Boden', 'Kellerboden'], wo: ['zum Dach', 'zum Kellerboden'],
  },
}
const nullKarte = (auftrag: string, zeilen: string[], richtig: number, tipp: string, szene?: NSzene) =>
  sk('Die Null suchen', auftrag, { art: 'nTippen', zeilen, richtig, tipp, ...(szene ? { szene } : {}) }, zeilen[richtig], `«${zeilen[richtig]}» ist hier die Null.`)

type Lage = Omit<NRoh, 'spiel' | 'schritte' | 'hinweise'> & {
  wert: number; einheit: string; name: string; vorzeichen: string; h2?: string; h3: string; zeilen: string[]; null: number; ziel: number; fehler?: [number, string][]
  /** Zuerst wird der Unterschied gesucht: Auftrag und Rechnung */
  unterschied?: [string, string]
}
const PERSONEN = ['Noah', 'Lea', 'Mia', 'Luca', 'Elin', 'Tim'] as const
/** Eine Zahl vor oder nach der Null, Null ist direkt genannt */
function mittel(z: Zufall, minus: boolean): Lage {
  const art = waehle(z, ['lift', 'konto', 'rakete', 'spiel', 'meer'] as const), wer = waehle(z, PERSONEN)
  const v = (n: number) => (minus ? -n : n), zeile = (o: string, n: string, u: string) => ({ zeilen: [o, n, u], null: 1, ziel: minus ? 2 : 0 })
  switch (art) {
    case 'lift': { const n = von(z, 2, minus ? 5 : 9); return {
      sorte: 'lift', frage: `Im Lift hat das Erdgeschoss die Zahl 0. ${minus ? `Das Auto steht im ${n}. Untergeschoss` : `Die Wohnung ist im ${n}. Obergeschoss`}. Welche Zahl drückst du?`, wert: v(n), einheit: '', name: 'Knopf',
      weg: minus ? `Das ${n}. Untergeschoss liegt ${n} Stockwerke unter der Null. Du drückst ${mz(-n)}.` : `Das ${n}. Obergeschoss liegt ${n} Stockwerke über der Null. Du drückst ${n}.`,
      vorzeichen: minus ? 'So weit fährst du nach oben. Das Auto steht aber unter dem Erdgeschoss.' : 'Die Wohnung liegt über der Null. Braucht ihre Zahl ein Minus?', h3: minus ? 'Ein Untergeschoss liegt unter dem Erdgeschoss.' : 'Ein Obergeschoss liegt über dem Erdgeschoss.', ...zeile(minus ? '1. Obergeschoss' : `${n}. Obergeschoss`, 'Erdgeschoss', minus ? `${n}. Untergeschoss` : '1. Untergeschoss') } }
    case 'konto': { const n = von(z, 3, 29); return {
      sorte: 'konto', frage: `Auf dem Konto sind 0 Franken. ${wer} ${minus ? `bezahlt mit der Karte ${n} Franken` : `zahlt ${n} Franken ein`}. Welcher Kontostand steht da?`, wert: v(n), einheit: 'Franken', name: 'Kontostand',
      weg: minus ? `Es sind ${n} Franken weniger als 0. Der Kontostand ist ${mz(-n)} Franken.` : `Es sind ${n} Franken mehr als 0. Der Kontostand ist ${n} Franken.`,
      vorzeichen: minus ? `So viel Geld hätte ${wer} auf dem Konto. Das Geld ist aber ausgegeben.` : `${wer} hat Geld auf dem Konto. Braucht die Zahl ein Minus?`, h3: minus ? 'Wer mehr ausgibt, als auf dem Konto ist, hat Schulden.' : 'Beim Einzahlen kommt Geld dazu.', ...zeile(minus ? 'Geld auf dem Konto' : `${n} Franken auf dem Konto`, 'kein Geld auf dem Konto', minus ? `${n} Franken Schulden` : 'Schulden') } }
    case 'rakete': { const n = von(z, 3, 30); return {
      sorte: 'rakete', frage: `Der Start der Rakete ist 0. Es ist ${n} Sekunden ${minus ? 'vor' : 'nach'} dem Start. Welche Zahl zeigt die Uhr?`, wert: v(n), einheit: 'Sekunden', name: 'Uhr',
      weg: `${n} Sekunden ${minus ? 'vor' : 'nach'} der Null: Die Uhr zeigt ${mz(v(n))}.`, vorzeichen: minus ? 'Dann wäre die Rakete schon gestartet. Es ist aber vor dem Start.' : 'Die Rakete ist schon gestartet. Braucht die Zahl ein Minus?', h2: minus ? 'Alles vor der Null bekommt ein Minus.' : 'Alles nach der Null ist positiv. Alles davor bekommt ein Minus.', h3: minus ? 'Vor dem Start ist vor der Null.' : 'Nach dem Start ist nach der Null.', ...zeile(minus ? 'nach dem Start' : `${n} Sekunden nach dem Start`, 'Start', minus ? `${n} Sekunden vor dem Start` : 'vor dem Start') } }
    case 'spiel': { const n = von(z, 2, 20); return {
      sorte: 'spiel', frage: `Im Spiel hat ${wer} 0 Punkte. ${minus ? `Dann verliert ${wer} ${n} Punkte` : `Dann gewinnt ${wer} ${n} Punkte`}. Welcher Punktestand steht da?`, wert: v(n), einheit: 'Punkte', name: 'Punktestand',
      weg: `Es sind ${n} Punkte ${minus ? 'weniger' : 'mehr'} als 0. Der Punktestand ist ${mz(v(n))}.`, vorzeichen: minus ? `So viele Punkte hätte ${wer} nach einem Gewinn. Die Punkte sind aber verloren.` : `${wer} hat Punkte gewonnen. Braucht die Zahl ein Minus?`, h3: minus ? 'Wer Punkte verliert, hat nachher weniger als vorher.' : 'Wer Punkte gewinnt, hat nachher mehr als vorher.', ...zeile(minus ? 'Punkte gewonnen' : `${n} Punkte gewonnen`, 'Anfang: 0 Punkte', minus ? `${n} Punkte verloren` : 'Punkte verloren') } }
    case 'meer': { const n = 5 * von(z, 2, 24); return {
      sorte: 'meer', frage: `Der Meeresspiegel ist 0. ${minus ? `Ein U-Boot taucht ${n} m unter dem Meeresspiegel` : `Ein Ballon fliegt ${n} m über dem Meeresspiegel`}. Welche Zahl passt zu ihm?`, wert: v(n), einheit: 'm', name: minus ? 'U-Boot' : 'Ballon',
      weg: `${minus ? 'Das U-Boot' : 'Der Ballon'} ist ${n} m ${minus ? 'unter' : 'über'} der Null. Die Zahl ist ${mz(v(n))}.`, vorzeichen: minus ? 'So hoch wäre das U-Boot über dem Meer. Es taucht aber darunter.' : 'Der Ballon fliegt über der Null. Braucht seine Zahl ein Minus?', h3: minus ? 'Das U-Boot ist unter dem Meeresspiegel.' : 'Der Ballon ist über dem Meeresspiegel.', ...zeile(minus ? 'Möwe' : 'Ballon', 'Meeresspiegel', minus ? 'U-Boot' : 'Fisch') } }
  }
}
/** Die Null ist eine andere Zahl, zum Beispiel 240 cm */
function schwer(z: Zufall, minus: boolean): Lage {
  const art = waehle(z, ['fluss', 'packung', 'zeit', 'ballon'] as const), v = (n: number) => (minus ? -n : n), wer = waehle(z, PERSONEN)
  const lage = (sorte: string, soll: number, d: number, eh: string, frage: (ist: number) => string, was: string, vorzeichen: string, ganz: string, normal: string, heute: string, unten: string): Lage => {
    const ist = soll + v(d)
    return {
      sorte, frage: frage(ist), wert: v(d), einheit: eh, name: 'Anzeige', vorzeichen, zeilen: minus ? [`${normal}: ${soll} ${eh}`, `${heute}: ${ist} ${eh}`, unten] : [`${heute}: ${ist} ${eh}`, `${normal}: ${soll} ${eh}`, unten], null: minus ? 0 : 1, ziel: minus ? 1 : 0,
      weg: `${was} sind es ${d} ${eh} ${minus ? 'weniger' : 'mehr'} als ${soll} ${eh}. Die Anzeige zeigt ${mz(v(d))}.`,
      fehler: [[ist, `${ganz} Vergleiche mit ${soll} ${eh}.`], [-ist, `${ganz} Vergleiche mit ${soll} ${eh}.`]], h3: `${ist} ${eh} ist ${minus ? 'weniger' : 'mehr'} als ${soll} ${eh}.`,
      unterschied: [`Die Null ist bei ${soll} ${eh}. Wie gross ist der Unterschied zu ${ist} ${eh}?`, `${Math.max(soll, ist)} − ${Math.min(soll, ist)} = ${d}. Es sind ${d} ${eh} ${minus ? 'weniger als die Null. Darum gehört ein Minus vor die Zahl' : 'mehr als die Null. Darum steht vor der Zahl kein Minus'}.`],
    }
  }
  switch (art) {
    case 'fluss': { const soll = 10 * von(z, 15, 35); return lage('fluss', soll, von(z, 3, 28), 'cm', (n) => `Normalerweise steht das Wasser im Fluss ${soll} cm hoch. Das ist die Null. Heute steht es ${n} cm hoch. Welche Zahl zeigt die Anzeige in Zentimetern?`, 'Heute', 'Der Unterschied stimmt. Steht das Wasser höher oder tiefer als die Null?', 'Die Null ist hier nicht der Boden des Flusses.', 'Normal', 'Heute', 'Boden des Flusses') }
    case 'packung': { const soll = waehle(z, [250, 400, 500, 750]); return lage('packung', soll, von(z, 3, 25), 'g', (n) => `Eine Packung Teigwaren soll ${soll} g wiegen. Das ist die Null. Diese Packung wiegt ${n} g. Welche Zahl zeigt die Anzeige in Gramm?`, 'Hier', 'Der Unterschied stimmt. Ist die Packung schwerer oder leichter als die Null?', 'Die Null ist hier nicht die leere Waage.', 'Soll', 'Diese Packung', 'leere Waage') }
    case 'zeit': { const soll = von(z, 50, 90); return lage('zeit', soll, von(z, 2, 12), 's', (n) => `Die Bestzeit von ${soll} Sekunden ist die Null. ${wer} braucht ${n} Sekunden. Welche Zahl zeigt die Anzeige in Sekunden?`, `Bei ${wer}`, `Der Unterschied stimmt. Braucht ${wer} mehr oder weniger Zeit als die Null?`, 'Die Null ist hier nicht der Startschuss.', 'Bestzeit', wer, 'Startschuss') }
    case 'ballon': { const soll = 50 * von(z, 4, 12); return lage('ballon', soll, 5 * von(z, 2, 8), 'm', (n) => `Ein Ballon soll ${soll} m hoch fliegen. Das ist die Null. Jetzt fliegt er ${n} m hoch. Welche Zahl zeigt die Anzeige in Metern?`, 'Jetzt', 'Der Unterschied stimmt. Fliegt der Ballon höher oder tiefer als die Null?', 'Die Null ist hier nicht der Boden.', 'Soll', 'Jetzt', 'Boden') }
  }
}
const wasIstNull: NErzeuger = (s) => sammle(8200 + s, (z, i) => {
  if (s === 1) {
    const art = waehle(z, ['meer', 'baum', 'haus'] as const), o = von(z, art === 'meer' ? 2 : 4, art === 'meer' ? 9 : 12), u = von(z, 2, art === 'meer' ? 9 : 6)
    if (o === u || o > 3 * u || u > 3 * o || (art !== 'meer' && u >= o)) return null
    const t = SZENEN[art], szene: NSzene = { art, oben: o, unten: u }
    return {
      sorte: art, schluessel: `${art}|${o}|${u}`, frage: `${t.boden} ${t.text(o, u)}`,
      spiel: { art: 'nZahlen', szene, felder: [{ name: t.namen[0], wert: o, einheit: 'm', vorzeichen: t.zuviel }, { name: t.namen[1], wert: -u, einheit: 'm', vorzeichen: t.ohne }], tipp: SUCHE },
      weg: `${t.oben}: ${o}. ${t.unten}: ${mz(-u)}.`, hinweise: [FRAGE1, UEBER_UNTER, t.h3],
      schritte: () => [
        nullKarte('Tippe im Bild an, wo die Null ist.', [...t.zeilen], 1, `Lies den ersten Satz der Aufgabe: ${t.boden}`, szene),
        zk('Über der Null', `Von der Null aus geht es ${o} m nach oben, bis ${t.wo[0]}. Bei welcher Zahl kommst du an?`, 'Zahl:', o, 'Zähle von 0 aus nach oben: 1, 2 und so weiter.', `${o} m über der Null: Die Zahl ist ${o}.`, { art: 'skala', szene, zeilen: [...t.zeilen], null: 1, ziel: 0, wert: o }),
        zk('Unter der Null', `Von der Null aus geht es ${u} m nach unten, bis ${t.wo[1]}. Bei welcher Zahl kommst du an?`, 'Zahl:', -u, 'Unter der Null steht vor jeder Zahl ein Minus.', `${u} m unter der Null: Die Zahl ist ${mz(-u)}.`, { art: 'skala', szene, zeilen: [...t.zeilen], null: 1, ziel: 2, wert: -u }),
      ],
    }
  }
  const minus = s === 2 ? i % 4 !== 3 : i % 5 < 3, l = s === 2 ? mittel(z, minus) : schwer(z, minus), n = Math.abs(l.wert), zeit = l.sorte === 'rakete'
  return {
    sorte: l.sorte, schluessel: l.frage.replace(/Noah|Lea|Mia|Luca|Elin|Tim/g, ''), frage: l.frage,
    spiel: { art: 'nZahlen', felder: [{ name: l.name, wert: l.wert, einheit: l.einheit, vorzeichen: l.vorzeichen, ...(l.fehler ? { fehler: fehler(l.wert, l.fehler) } : {}) }], tipp: SUCHE },
    weg: l.weg, hinweise: [FRAGE1, l.h2 ?? UEBER_UNTER, l.h3],
    schritte: () => [
      nullKarte('Was ist in dieser Situation die Null? Tippe es an.', l.zeilen, l.null, s === 2 ? 'Lies den ersten Satz der Aufgabe noch einmal.' : 'In der Aufgabe steht: Das ist die Null.'),
      ...(l.unterschied ? [zk('Der Unterschied', l.unterschied[0], 'Unterschied:', n, 'Rechne die grössere Zahl minus die kleinere Zahl.', l.unterschied[1], { art: 'skala', zeilen: l.zeilen, null: l.null, ziel: l.ziel, wert: l.wert, still: true })] : []),
      zk(zeit ? 'Vor oder nach der Null?' : 'Darüber oder darunter?', `Geh von der Null aus ${n} Schritte ${zeit ? (minus ? 'zurück' : 'vorwärts') : minus ? 'nach unten' : 'nach oben'}. Bei welcher Zahl kommst du an?`, 'Zahl:', l.wert, minus ? `Zähle von 0 aus: −1, −2 und so weiter.` : 'Zähle von 0 aus: 1, 2 und so weiter.', `${n} Schritte ${zeit ? (minus ? 'vor' : 'nach') : minus ? 'unter' : 'über'} der Null ist ${mz(l.wert)}.`, { art: 'skala', zeilen: l.zeilen, null: l.null, ziel: l.ziel, wert: l.wert }),
    ],
  }
})

/* ═══════ 3. Zahlen aufhängen ═══════ */
const liste = (l: number[]) => { const t = l.map(mz); return `${t.slice(0, -1).join(', ')} und ${t[t.length - 1]}` }
const haken = (n: number) => zahlwort(n, 'Haken', 'Haken')
/** Zuerst ist nur die rechte Seite da, dann klappt der Strahl nach links auf */
const spiegelKarte = (schritt: number, k: number) => zk('Der Strahl wächst nach links', `Links von der Null geht es gleich weiter wie rechts. Welche Zahl steht gleich weit von der Null weg wie ${k * schritt}, aber links?`, 'Zahl:', -k * schritt, 'Links von der Null steht vor jeder Zahl ein Minus.', `${mz(-k * schritt)} und ${k * schritt} sind gleich weit von der Null weg.`, { art: 'spiegel', schritt, gesucht: k })
const schrittKarte = (ziel: number, schritt: number, bis: number) => {
  const n = ziel / schritt
  return zk('Wie gross ist ein Schritt?', `Der Frosch hüpft von 0 zu ${ziel}. Er braucht dafür ${zahlwort(n, 'Sprung', 'Sprünge')}. Wie gross ist ein Sprung?`, 'Ein Sprung:', schritt, n === 1 ? `Wie weit ist es von 0 bis ${ziel}?` : `Teile ${ziel} durch ${n}.`, n === 1 ? `Ein Sprung geht von 0 bis ${ziel}. Er ist ${schritt} gross.` : `${ziel} : ${n} = ${schritt}. Jeder Sprung ist ${schritt} gross.`, { art: 'huepfen', von: 0, bis, strich: schritt, schrift: [0, ziel], start: 0, ziel })
}
const aufhaengen: NErzeuger = (s) => sammle(8300 + s, (z) => {
  const schritt = s === 1 ? 1 : s === 2 ? waehle(z, [2, 5, 10, 20]) : von(z, 3, 9), links = 4, rechts = s === 1 ? 4 : 3
  const frei = Array.from({ length: links + rechts + 1 }, (_, i) => i - links).filter((k) => k !== 0 && k !== (s === 3 ? 2 : 1) && (s !== 3 || k !== 1 || schritt > 3))
  const wahl: number[] = []
  while (wahl.length < 3 - (s === 3 ? 1 : 0)) { const k = waehle(z, frei); if (!wahl.includes(k)) wahl.push(k) }
  const minus = wahl.filter((k) => k < 0)
  if (minus.length !== 2 || (s < 3 && wahl.findIndex((k) => k > 0) === 0)) return null
  const karten = wahl.map((k) => k * schritt), da = s === 3 ? [0, 2 * schritt] : [0, schritt], [a, b] = minus.map((k) => k * schritt).sort((x, y) => x - y)
  const leine = { von: -links * schritt, bis: rechts * schritt, schritt, da }
  return {
    schluessel: [...karten].sort((x, y) => x - y).join() + `|${schritt}`,
    frage: `Hänge die Kärtchen ${liste(karten)} an die Leine. Die Haken haben überall den gleichen Abstand.`,
    spiel: { art: 'nHaengen', ...leine, karten },
    weg: `Von Haken zu Haken ist es ${schritt}. ${karten.map((k) => `${mz(k)} hängt ${haken(Math.abs(k / schritt))} ${k < 0 ? 'links' : 'rechts'} von der Null`).join(', ')}.`,
    hinweise: s === 3
      ? ['Wie viele Schritte sind es zwischen den zwei Zahlen, die schon hängen?', 'Finde zuerst heraus, wie gross ein Schritt ist.', `Von 0 bis ${2 * schritt} sind es zwei Schritte.`]
      : ['Auf welcher Seite der Null hängen die negativen Zahlen?', 'Links von der Null geht es gleich weiter wie rechts, aber mit Minus.', s === 1 ? 'Der erste Haken links von der Null ist −1.' : `Rechts sind es 0, ${schritt}, ${2 * schritt}. Links geht es in gleich grossen Schritten.`],
    schritte: () => [
      ...(s > 1 ? [schrittKarte(da[1], schritt, leine.bis)] : []),
      spiegelKarte(schritt, 1),
      wk('Welche hängt weiter links?', `Schau auf ${mz(b)} und ${mz(a)}. Welches Kärtchen hängt weiter links?`, [mz(b), mz(a)], mz(a), 'Links von der Null gilt: Je weiter weg von der Null, desto weiter links.', `${mz(a)} ist weiter von der Null weg als ${mz(b)}. Darum hängt ${mz(a)} weiter links.`, { art: 'leine', ...leine, karten: [b, a] }),
    ],
  }
})

/* ═══════ 4. Wo sitzt der Frosch? ═══════ */
const FROSCH = 'Bei welcher Zahl sitzt der Frosch?'
const SEITE = 'Der Abstand zur Null stimmt. Auf welcher Seite der Null sitzt der Frosch?'
const ZAEHLE = 'Beginne bei einer angeschriebenen Zahl und zähle in gleichen Schritten.'
const frosch: NErzeuger = (s) => sammle(8400 + s, (z, i) => {
  if (s === 3) {
    const a = -von(z, 2, 24), b = von(z, 2, 20), w = (a + b) / 2, halb = (b - a) / 2
    if (!Number.isInteger(w) || w === 0 || halb < 3 || halb > 16 || (w > 0 && i % 3 !== 2)) return null
    return {
      schluessel: `${a}|${b}`, frage: `Der Frosch sitzt genau in der Mitte zwischen ${mz(a)} und ${b}. Bei welcher Zahl sitzt er?`,
      spiel: { art: 'nFrosch', von: a, bis: b, strich: 0, schrift: [a, b], wert: w, fehler: fehler(w, [[halb, 'So weit ist es vom Frosch bis zu jeder Zahl. Bei welcher Zahl sitzt er?'], [0, `Ist es von 0 bis ${mz(a)} gleich weit wie von 0 bis ${b}?`], [-w, SEITE]]), tipp: 'Prüfe, ob es auf beide Seiten gleich weit ist.' },
      weg: `Von ${mz(a)} bis ${b} sind es ${b - a}. Die Hälfte ist ${halb}. Von ${mz(a)} aus ${halb} nach rechts ist ${mz(w)}.`,
      hinweise: ['Wie weit ist es von der einen Zahl bis zur anderen?', 'Die Mitte ist von beiden Zahlen gleich weit entfernt. Halbiere den Abstand.', `Von ${mz(a)} bis 0 sind es ${-a}, von 0 bis ${b} sind es ${b}.`],
      schritte: () => [
        zk('Wie weit ist es?', `Wie weit ist es von ${mz(a)} bis ${b}?`, 'Abstand:', b - a, `Geh zuerst bis zur Null. Von ${mz(a)} bis 0 sind es ${-a}.`, `${-a} + ${b} = ${b - a}. So weit ist es von ${mz(a)} bis ${b}.`, { art: 'mitte', a, b, zeigt: 'abstand' }),
        zk('Von beiden Seiten zur Mitte', `Zwei Frösche hüpfen von ${mz(a)} und von ${b} aufeinander zu. Beide hüpfen gleich weit. Bei welcher Zahl treffen sie sich?`, 'Zahl:', w, `Zusammen hüpfen sie ${b - a} weit. Jeder hüpft die Hälfte davon.`, `Jeder hüpft ${halb} weit. Sie treffen sich bei ${mz(w)}.`, { art: 'mitte', a, b, zeigt: 'treffen' }),
      ],
    }
  }
  const strich = s === 1 ? 1 : waehle(z, [2, 5, 10]), L = s === 1 ? 1 : strich === 2 ? 10 : strich === 5 ? waehle(z, [10, 20]) : waehle(z, [30, 50]), rechts = von(z, 0, 4) === 0
  const k = rechts ? von(z, 2, 7) : -von(z, 2, s === 1 ? 12 : 9), w = k * strich, n = Math.abs(k), q = L / strich
  if (w === L || w === -L) return null
  const bis = Math.max(L, rechts ? w + strich : 0) + strich, vo = Math.min(-4 * strich, w - von(z, 1, 2) * strich), wohin = rechts ? 'rechts' : 'links'
  return {
    schluessel: `${w}|${strich}|${L}`, frage: FROSCH,
    spiel: {
      art: 'nFrosch', von: vo, bis, strich, schrift: [0, L], wert: w, tipp: ZAEHLE,
      fehler: fehler(w, [[-w, SEITE], ...(s === 2 ? [[k, 'Du hast die Striche gezählt. Ein Strich ist hier mehr als 1.'], [-k, 'Du hast die Striche gezählt. Ein Strich ist hier mehr als 1.'], ...(rechts ? [] : [[-2 * L - w, `Der Frosch sitzt ${-w > L ? 'weiter weg von' : 'näher bei'} der Null als ${mz(-L)}.`]])] as [number, string][] : [])]),
    },
    weg: s === 1 ? `Der Frosch sitzt ${n} Striche ${wohin} von der Null. Das ist ${mz(w)}.` : `Ein Strich ist ${strich}. Der Frosch sitzt ${n} Striche ${wohin} von der Null: ${n} ⋅ ${strich} = ${n * strich}. Das ist ${mz(w)}.`,
    hinweise: s === 1
      ? ['Sitzt der Frosch links oder rechts von der Null?', rechts ? 'Zähle von der Null aus nach rechts. Rechts von der Null steht kein Minus.' : 'Zähle von der Null aus nach links. Links von der Null steht immer ein Minus.', rechts ? 'Der erste Strich rechts von der Null ist 1.' : 'Der erste Strich links von der Null ist −1.']
      : ['Wie viel ist ein Strich?', `Teile den Abstand von 0 bis ${L} durch die Anzahl Schritte.`, `Von 0 bis ${L} sind es ${q} Schritte.`],
    schritte: () => [
      ...(s > 1 ? [schrittKarte(L, strich, bis)] : []),
      spiegelKarte(strich, 1),
      zk('Sprünge zählen', 'Ein zweiter Frosch hüpft von der Null bis zum Frosch. Wie viele Sprünge braucht er?', 'Sprünge:', n, 'Jeder Sprung geht von einem Strich zum nächsten. Beginne bei der Null.', `Es sind ${n} Sprünge nach ${wohin}.${s > 1 ? ` Jeder ist ${strich} gross.` : ''}`, { art: 'huepfen', von: vo, bis, strich, schrift: [0, L], start: 0, ziel: w, sitzt: true }),
    ],
  }
})

export const NEGATIV1: Record<string, NErzeuger> = { 'negativ1-thermometer': thermometer, 'negativ1-null': wasIstNull, 'negativ1-haengen': aufhaengen, 'negativ1-frosch': frosch }
