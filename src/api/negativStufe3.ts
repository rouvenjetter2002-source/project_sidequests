/* «Negative Zahlen», Level 3: Über die Null rechnen (docs/STUFENPLAN-NEGATIVE-ZAHLEN.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, feld, sammle, waehle, wk, zk, type NBild, type NErzeuger } from './negativBau'
import { mz } from './negativSpiel'

/** Richtung: 1 nach oben oder rechts, −1 nach unten oder links */
type Richtung = 1 | -1
const hoch = (v: Richtung) => (v > 0 ? 'nach oben' : 'nach unten')
const seite = (v: Richtung) => (v > 0 ? 'nach rechts' : 'nach links')
const zeichen = (v: Richtung) => (v > 0 ? '+' : '−')
const wort = (v: Richtung) => (v > 0 ? 'plus' : 'minus')
const term = (a: number, v: Richtung, b: number) => `${mz(a)} ${zeichen(v)} ${b}`
/** «sind es 3 Stockwerke», «ist es 1 Stockwerk» */
const sinds = (n: number, eins: string, viele: string) => (n === 1 ? `ist es 1 ${eins}` : `sind es ${n} ${viele}`)
const stoecke = (n: number) => sinds(n, 'Stockwerk', 'Stockwerke')
const schritte = (n: number) => sinds(n, 'Schritt', 'Schritte')
/** Geht der Weg von a nach b über die Null? */
const ueber = (a: number, b: number) => a * b < 0
/** Eine Rechnung bricht am Zeilenende nicht mittendrin um */
const fest = (t: string) => t.replace(/ /g, '\u00a0')
/** Zahlen aus lo bis hi */
const reihe = (lo: number, hi: number) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i)

/* ═══════ 1. Lift fahren ═══════ */
const UNTEN = -6, OBEN = 7
const liftBild = (start: number, ziel: number, ...mit: number[]): NBild => ({ art: 'lift', von: Math.min(-2, start, ziel, ...mit) - 1, bis: Math.max(2, start, ziel, ...mit) + 1, start, ziel })
/** Der Lift fährt von «start» in die Richtung v: Wie weit ist es bis zum Erdgeschoss? */
const bisErdgeschoss = (start: number, v: Richtung, ziel: number, titel = 'Halt im Erdgeschoss') => zk(titel, `Der Lift ist im Stock ${mz(start)} und fährt ${hoch(v)}. Wie viele Stockwerke sind es bis zum Erdgeschoss?`, 'Stockwerke:', Math.abs(start), 'Das Erdgeschoss ist Stock 0. Zähle die Fahrten von Stock zu Stock.', `Von Stock ${mz(start)} bis Stock 0 ${stoecke(Math.abs(start))}.`, liftBild(start, 0, ziel))
const WO = 'Liegt das Stockwerk über oder unter dem Erdgeschoss?'
const lift: NErzeuger = (s) => sammle(8900 + s, (z, i) => {
  if (s === 1) {
    const start = von(z, UNTEN + 1, OBEN - 1), d = von(z, 2, 9), v: Richtung = von(z, 0, 2) ? -1 : 1, wert = start + v * d, quer = ueber(start, wert), n = Math.abs(start)
    if (!start || !wert || wert < UNTEN || wert > OBEN || quer !== i % 4 < 3) return null
    return {
      schluessel: `${start}|${wert}`, sorte: quer ? 'quer' : 'seite', frage: `Der Lift startet im Stock ${mz(start)}. Er fährt ${d} Stockwerke ${hoch(v)}. Stelle ein, wo er hält.`,
      spiel: {
        art: 'nLift', von: UNTEN, bis: OBEN, start, wert, tipp: quer ? 'Fahre zuerst bis zum Stock 0 und dann weiter.' : 'Zähle die Fahrten von Stock zu Stock.',
        fehler: fehler(wert, [
          ...(quer ? [[wert + v, 'Hast du das Erdgeschoss mitgezählt? Es ist Stock 0.'] as [number, string]] : []), [wert - v, 'Zähle die Fahrten von Stock zu Stock. Der Start zählt noch nicht.'],
          ...(v > 0 ? reihe(UNTEN, start) : reihe(start, OBEN)).map((x): [number, string] => [x, `Der Lift fährt ${hoch(v)}. Liegt dein Stockwerk ${v > 0 ? 'über' : 'unter'} dem Start?`]),
        ]),
      },
      weg: quer ? `Bis zum Stock 0 ${stoecke(n)}. Dann fährt der Lift noch ${d - n} weiter bis zum Stock ${mz(wert)}.` : `Von Stock ${mz(start)} fährt der Lift ${d} Stockwerke ${hoch(v)} bis zum Stock ${mz(wert)}.`,
      hinweise: ['Fährt der Lift am Erdgeschoss vorbei?', quer ? 'Fahre zuerst bis zum Stock 0 und dann weiter.' : `${v > 0 ? 'Nach oben werden die Zahlen grösser' : 'Nach unten werden die Zahlen kleiner'}.`, quer ? `Von Stock ${mz(start)} bis Stock 0 ${stoecke(n)}.` : `Nach dem ersten Stockwerk ist der Lift im Stock ${mz(start + v)}.`],
      schritte: () => quer ? [
        bisErdgeschoss(start, v, wert),
        zk('Der Rest vom Weg', `Der Lift fährt im Ganzen ${d} Stockwerke. ${n} ${n === 1 ? 'ist' : 'sind'} geschafft. Wie viele sind es noch?`, 'Stockwerke:', d - n, `Von den ${d} Stockwerken ${n === 1 ? 'ist 1' : `sind ${n}`} schon weg.`, `Es ${d - n === 1 ? 'ist' : 'sind'} noch ${d - n}. Der Lift fährt ${v < 0 ? 'unter' : 'über'} das Erdgeschoss.`, liftBild(0, wert, start)),
      ] : [
        wk('Grösser oder kleiner?', `Der Lift fährt ${hoch(v)}. Werden die Zahlen der Stockwerke grösser oder kleiner?`, ['grösser', 'kleiner'], v > 0 ? 'grösser' : 'kleiner', 'Schau dir die Zahlen am Haus an. Unter der Null liegen die negativen Zahlen.', `Ganz oben ist die grösste Zahl, ganz unten die kleinste.`, liftBild(start, start + v, wert)),
        zk('Das erste Stockwerk', `Der Lift ist im Stock ${mz(start)}. Wo ist er nach einem Stockwerk ${hoch(v)}?`, 'Stock:', start + v, `Die Zahlen werden ${v > 0 ? 'grösser' : 'kleiner'}.`, `Ein Stockwerk ${hoch(v)} ist Stock ${mz(start + v)}. So geht es weiter.`, liftBild(start, start + v, wert)),
      ],
    }
  }
  const v: Richtung = von(z, 0, 1) ? 1 : -1, w = -v as Richtung, start = von(z, -7, 8), d1 = von(z, 3, 12), d2 = von(z, 3, 12), mitte = start + v * d1, ende = mitte + w * d2
  if (!start || !mitte || !ende || d1 === d2 || Math.min(mitte, ende) < -8 || Math.max(mitte, ende) > 9 || !(ueber(start, mitte) || ueber(mitte, ende))) return null
  if (s === 2) return {
    schluessel: `${start}|${mitte}|${ende}`, frage: `Der Lift startet im Stock ${mz(start)}. Er fährt ${d1} Stockwerke ${hoch(v)} und dann ${d2} ${hoch(w)}. Wo hält er?`,
    spiel: { art: 'nZahlen', tipp: 'Rechne zuerst nur die erste Fahrt aus.', felder: [feld('Stock', ende, WO, [
      [mitte, 'Dort hält der Lift nach der ersten Fahrt. Danach fährt er noch weiter.'], [mitte + v * d2, `Die zweite Fahrt geht ${hoch(w)}.`], [start - v * d1 + w * d2, `Die erste Fahrt geht ${hoch(v)}.`], [start - v * d1 - w * d2, 'Du hast beide Richtungen vertauscht.'],
    ])] },
    weg: `Nach der ersten Fahrt ist der Lift im Stock ${mz(mitte)}. Dann fährt er ${d2} ${hoch(w)} bis zum Stock ${mz(ende)}.`,
    hinweise: ['Wo ist der Lift nach der ersten Fahrt?', ueber(start, mitte) ? 'Fahre zuerst bis zum Stock 0 und dann weiter.' : 'Rechne zuerst die erste Fahrt aus und dann die zweite.', ueber(start, mitte) ? `Von Stock ${mz(start)} bis Stock 0 ${stoecke(Math.abs(start))}.` : `Nach der ersten Fahrt ist der Lift im Stock ${mz(mitte)}.`],
    schritte: () => [
      ...(ueber(start, mitte) ? [bisErdgeschoss(start, v, mitte)] : []),
      zk('Die erste Fahrt', `Der Lift startet im Stock ${mz(start)} und fährt ${d1} Stockwerke ${hoch(v)}. Wo hält er?`, 'Stock:', mitte, ueber(start, mitte) ? 'Zieh vom ganzen Weg die Stockwerke bis zum Erdgeschoss ab.' : `${v > 0 ? 'Nach oben werden die Zahlen grösser' : 'Nach unten werden die Zahlen kleiner'}.`, `Nach der ersten Fahrt hält der Lift im Stock ${mz(mitte)}.`, liftBild(start, mitte, ende)),
      ...(ueber(mitte, ende) ? [bisErdgeschoss(mitte, w, ende, 'Wieder zum Erdgeschoss')] : []),
    ],
  }
  return {
    schluessel: `${start}|${mitte}|${ende}`, frage: `Der Lift fährt ${d1} Stockwerke ${hoch(v)} und dann ${d2} ${hoch(w)}. Jetzt hält er im Stock ${mz(ende)}. Wo ist er gestartet?`,
    spiel: { art: 'nZahlen', tipp: 'Geh den Weg Fahrt für Fahrt zurück.', felder: [feld('Stock', start, WO, [
      [ende + v * d1 + w * d2, `Im Stock ${mz(ende)} hält der Lift am Schluss. Geh den Weg rückwärts.`], [mitte, 'Dort war der Lift nach der ersten Fahrt. Geh noch eine Fahrt weiter zurück.'], [mitte + v * d1, `Die erste Fahrt ging ${hoch(v)}. In welche Richtung geht es zurück?`], [ende + w * d2 - v * d1, `Die letzte Fahrt ging ${hoch(w)}. In welche Richtung geht es zurück?`],
    ])] },
    weg: `Rückwärts: Vor der letzten Fahrt war der Lift im Stock ${mz(mitte)}, davor im Stock ${mz(start)}.`,
    hinweise: ['Welche Fahrt war die letzte?', `Geh rückwärts: Aus ${hoch(w)} wird ${hoch(v)}.`, `Vor der letzten Fahrt war der Lift ${d2} Stockwerke weiter ${v > 0 ? 'oben' : 'unten'} als Stock ${mz(ende)}.`],
    schritte: () => [
      zk('Die letzte Fahrt zurück', `Zuletzt ist der Lift ${d2} Stockwerke ${hoch(w)} gefahren und hält im Stock ${mz(ende)}. Wo war er vorher?`, 'Stock:', mitte, `Zurück geht es ${hoch(v)}.`, `Von Stock ${mz(ende)} aus ${d2} ${hoch(v)}: Er war im Stock ${mz(mitte)}.`, liftBild(ende, mitte, start)),
      zk('Die erste Fahrt zurück', `Davor ist der Lift ${d1} Stockwerke ${hoch(v)} gefahren, bis zum Stock ${mz(mitte)}. Wo ist er gestartet?`, 'Stock:', start, `Zurück geht es ${hoch(w)}.`, `Von Stock ${mz(mitte)} aus ${d1} ${hoch(w)}: Er ist im Stock ${mz(start)} gestartet.`, liftBild(mitte, start, ende)),
    ],
  }
})

/* ═══════ 2. Kontoauszug ═══════ */
const WAREN = [['wird ein Rucksack', 'Der Rucksack kostet', 'Rucksack'], ['wird ein Velohelm', 'Der Velohelm kostet', 'Velohelm'], ['wird ein Pullover', 'Der Pullover kostet', 'Pullover'], ['wird eine Lampe', 'Die Lampe kostet', 'Lampe'], ['wird ein Spiel', 'Das Spiel kostet', 'Spiel'], ['werden Kopfhörer', 'Die Kopfhörer kosten', 'Kopfhörer']] as const
/** Weg auf dem Zahlenstrahl von a nach b. «alle»: Diese Zahlen bestimmen, wie viel vom Strahl zu sehen ist */
const geldBild = (a: number, b: number, alle: number[], schrift: number[], still = false): NBild => ({ art: 'strecke', still, a, b, von: Math.min(0, ...alle), bis: Math.max(0, ...alle), schrift: [...new Set([0, ...schrift])] })
const FR = (n: number) => `${mz(n)} Franken`
const konto: NErzeuger = (s) => sammle(9000 + s, (z, i) => {
  /** Im Bild brauchen die Zahlen Platz */
  const eng = (...l: number[]) => { const p = [0, ...l].sort((a, b) => a - b), breit = p[p.length - 1] - p[0]; return p.some((x, k) => k > 0 && x - p[k - 1] < breit * 0.12) }
  const stand = (wert: number, vorzeichen: string, l: [number, string][]) => ({ ...feld('Stand', wert, vorzeichen, l), einheit: 'Franken' })
  if (s === 1) {
    const a = von(z, 8, 60), b = von(z, 15, 80), wert = a - b, minus = wert < 0, [wird, kostet, name] = waehle(z, WAREN)
    if (minus !== i % 4 < 3 || eng(a, wert)) return null
    return {
      schluessel: `${a}|${b}`, sorte: minus ? 'minus' : 'plus', frage: `Auf dem Konto sind ${FR(a)}. Dann ${wird} für ${FR(b)} bezahlt. Wie ist der neue Stand?`,
      spiel: { art: 'nZahlen', auszug: [['Stand', a], [name, -b]], tipp: minus ? 'Rechne zuerst bis null und dann weiter.' : 'Vom Stand geht der Preis weg.', felder: [stand(wert, minus ? 'Der Einkauf kostet mehr, als auf dem Konto ist. Liegt der neue Stand über oder unter null?' : 'Reicht das Geld auf dem Konto? Liegt der neue Stand über oder unter null?', [[a + b, 'Bei einem Einkauf wird der Stand kleiner.'], [b, 'So viel kostet der Einkauf. Gesucht ist der neue Stand.']])] },
      weg: minus ? `Mit ${FR(a)} ist das Konto bei null. Es fehlen noch ${b - a} Franken: Der Stand ist ${FR(wert)}.` : `Das Geld reicht: ${a} − ${b} = ${wert}. Der neue Stand ist ${FR(wert)}.`,
      hinweise: ['Reicht das Geld auf dem Konto?', minus ? 'Rechne zuerst bis null und dann weiter.' : 'Bei einem Einkauf wird der Stand kleiner.', minus ? `Mit ${FR(a)} ist das Konto bei null.` : 'Das Geld reicht. Zieh den Preis vom Stand ab.'],
      schritte: () => minus ? [
        zk('Bis zum Stand null', `Auf dem Konto sind ${FR(a)}. Wie viel kann man bezahlen, bis der Stand null ist?`, 'Franken:', a, 'So viel, wie auf dem Konto ist.', `Mit ${FR(a)} ist das Konto bei null.`, geldBild(a, 0, [a, wert], [a])),
        zk('Der Rest', `${kostet} ${FR(b)}. ${a} Franken sind schon bezahlt. Wie viel fehlt noch?`, 'Franken:', b - a, `Zieh ${a} von ${b} ab.`, `Es fehlen noch ${b - a} Franken. So weit geht der Stand unter die Null.`, geldBild(0, wert, [a, wert], [a])),
      ] : [
        wk('Reicht das Geld?', `Auf dem Konto sind ${FR(a)}. ${kostet} ${FR(b)}. Reicht das Geld?`, ['ja', 'nein'], 'ja', 'Vergleiche den Stand und den Preis.', 'Ja. Der Preis ist kleiner als der Stand.', geldBild(a, wert, [a, 0], [a])),
        wk('Über oder unter null?', 'Das Geld reicht. Liegt der neue Stand über oder unter null?', ['über null', 'unter null'], 'über null', 'Nach dem Einkauf ist noch Geld übrig.', 'Es bleibt Geld übrig. Der Stand liegt über null.', geldBild(a, wert, [a, 0], [a])),
      ],
    }
  }
  if (s === 2) {
    const rein = i % 5 < 3, a = von(z, 8, 60), b = von(z, 8, 80), wert = rein ? b - a : -a - b
    if (!wert || (rein && (wert > 0) !== i % 5 < 2) || eng(-a, wert)) return null
    const [wird] = waehle(z, WAREN)
    return {
      schluessel: `${rein}|${a}|${b}`, sorte: !rein ? 'raus' : wert > 0 ? 'rein' : 'reinMinus', frage: `Der Stand auf dem Konto ist ${FR(-a)}. Dann ${rein ? `werden ${FR(b)} einbezahlt` : `${wird} für ${FR(b)} bezahlt`}. Wie ist der neue Stand?`,
      spiel: {
        art: 'nZahlen', tipp: rein ? 'Rechne zuerst bis null und dann weiter.' : 'Zu den Schulden kommen neue Schulden dazu.',
        felder: [rein ? stand(wert, wert > 0 ? 'Die Schulden sind weg. Liegt der neue Stand über oder unter null?' : 'Reicht die Einzahlung für alle Schulden?', [[-a - b, 'Bei einer Einzahlung wird der Stand grösser.'], [a + b, 'Das Konto hat zuerst Schulden. Ein Teil der Einzahlung deckt sie.']])
          : stand(wert, 'Das Konto hat schon vor dem Einkauf Schulden. Liegt der neue Stand über oder unter null?', [[b - a, 'Bei einem Einkauf wird der Stand kleiner. Werden die Schulden grösser oder kleiner?'], [a - b, 'Bei einem Einkauf wird der Stand kleiner. Werden die Schulden grösser oder kleiner?']])],
      },
      weg: !rein ? `Zu ${a} Franken Schulden kommen ${b} Franken dazu. Der neue Stand ist ${FR(wert)}.` : wert > 0 ? `Mit ${FR(a)} ist das Konto bei null. Es bleiben noch ${FR(wert)} übrig.` : `Die Einzahlung deckt ${b} Franken der Schulden. Es bleiben ${-wert} Franken Schulden, der Stand ist ${FR(wert)}.`,
      hinweise: ['Wird der Stand grösser oder kleiner?', !rein ? 'Zu den Schulden kommen neue Schulden dazu.' : 'Rechne zuerst bis null und dann weiter. Prüfe, ob die Einzahlung dafür reicht.', rein && wert > 0 ? `Mit ${FR(a)} ist das Konto bei null.` : `Das Konto hat ${rein ? '' : 'schon '}${a} Franken Schulden.`],
      schritte: () => !rein ? [
        wk('Grösser oder kleiner?', `Das Konto hat Schulden. Dann wird noch etwas bezahlt. Wird der Stand grösser oder kleiner?`, ['grösser', 'kleiner'], 'kleiner', 'Bei einem Einkauf geht Geld weg.', 'Es geht Geld weg. Der Stand wird kleiner und geht weiter nach links.', geldBild(-a, wert, [wert], [-a])),
        zk('Alle Schulden', `Das Konto hat ${a} Franken Schulden. Es kommen ${b} Franken dazu. Wie viele Franken Schulden sind es jetzt?`, 'Franken:', a + b, 'Zähle die alten und die neuen Schulden zusammen.', `${a} + ${b} = ${a + b}. So weit liegt der Stand unter null.`, geldBild(0, wert, [wert], [-a])),
      ] : wert > 0 ? [
        zk('Zuerst die Schulden', `Der Stand ist ${FR(-a)}. Wie viel braucht es, bis der Stand null ist?`, 'Franken:', a, 'Wie weit ist der Stand von der Null weg?', `Mit ${FR(a)} sind die Schulden weg. Der Stand ist null.`, geldBild(-a, 0, [-a, wert], [-a])),
        zk('Der Rest', `${b} Franken werden einbezahlt. ${a} Franken decken die Schulden. Wie viel bleibt übrig?`, 'Franken:', wert, `Zieh ${a} von ${b} ab.`, `Es bleiben ${FR(wert)} übrig. So weit geht der Stand über die Null.`, geldBild(0, wert, [-a, wert], [-a])),
      ] : [
        wk('Reicht die Einzahlung?', `Das Konto hat ${a} Franken Schulden. ${b} Franken werden einbezahlt. Reicht das für alle Schulden?`, ['ja', 'nein'], 'nein', 'Vergleiche die Schulden und die Einzahlung.', 'Nein. Die Schulden sind grösser als die Einzahlung.', geldBild(-a, wert, [-a], [-a])),
        zk('Was bleibt?', `Das Konto hat ${a} Franken Schulden. ${b} Franken davon sind bezahlt. Wie viele Franken Schulden bleiben?`, 'Franken:', -wert, `Zieh ${b} von ${a} ab.`, `Es bleiben ${-wert} Franken Schulden. Der Stand liegt immer noch unter null.`, geldBild(0, wert, [-a], [-a])),
      ],
    }
  }
  /* schwer: Was ist zwischen den zwei Ständen passiert? */
  const quer = i % 5 < 3, x = von(z, 8, 70) * (quer && i % 2 ? 1 : -1), y = von(z, 8, 70) * (quer ? -Math.sign(x) : -1), betrag = Math.abs(y - x), mehr = y > x, ax = Math.abs(x), ay = Math.abs(y)
  if (betrag < 5 || eng(x, y)) return null
  const bis = (v: number, titel: string, hin: boolean) => zk(titel, `Wie weit ist es ${hin ? `von ${mz(v)} bis null` : `von null bis ${mz(v)}`}?`, 'Franken:', Math.abs(v), 'Ein Abstand hat nie ein Minus.', `${hin ? `Von ${mz(v)} bis 0` : `Von 0 bis ${mz(v)}`} sind es ${Math.abs(v)} Franken.`, geldBild(hin ? v : 0, hin ? 0 : v, [x, y], [x, y]))
  return {
    schluessel: `${x}|${y}`, sorte: `${quer}|${mehr}`, frage: `Vorher war der Stand auf dem Konto ${FR(x)}, nachher ${FR(y)}. Was ist passiert?`,
    spiel: { art: 'nBuchung', vorher: x, nachher: y, tipp: quer ? 'Rechne von einem Stand bis null und dann weiter.' : 'Beide Stände liegen unter null. Wie weit sind sie auseinander?', fehler: fehler(betrag, quer ? [[Math.abs(ax - ay), 'Ein Stand liegt unter null, der andere darüber. Geh über die Null.']] : [[ax + ay, 'Beide Stände liegen unter null. Du musst nicht über die Null gehen.']]) },
    weg: `${quer ? `Bis null sind es ${ax} Franken, dann noch ${ay}: ${ax} + ${ay} = ${betrag}.` : `Beide Stände liegen unter null: ${Math.max(ax, ay)} − ${Math.min(ax, ay)} = ${betrag}.`} Der Stand ist ${mehr ? 'grösser' : 'kleiner'} geworden, also wurden ${betrag} Franken ${mehr ? 'einbezahlt' : 'ausgegeben'}.`,
    hinweise: ['Ist nachher mehr oder weniger auf dem Konto?', quer ? 'Rechne zuerst bis null und dann weiter.' : 'Vergleiche, wie weit die beiden Stände von der Null weg sind.', `Von ${mz(x)} bis 0 sind es ${ax} Franken.`],
    schritte: () => [
      wk('Mehr oder weniger?', `Der Stand geht von ${mz(x)} auf ${mz(y)}. Ist jetzt mehr oder weniger auf dem Konto?`, ['mehr', 'weniger'], mehr ? 'mehr' : 'weniger', 'Welche der beiden Zahlen ist grösser? Auf dem Zahlenstrahl liegt sie weiter rechts.', mehr ? 'Der Stand geht nach rechts. Es wurde Geld einbezahlt.' : 'Der Stand geht nach links. Es wurde Geld ausgegeben.', geldBild(x, y, [x, y], [x, y], true)),
      bis(x, quer ? 'Bis zur Null' : 'Der Stand vorher', true), bis(y, quer ? 'Und weiter' : 'Der Stand nachher', !quer),
    ],
  }
})

/* ---------- Karten der Erklärung zu Lernziel B ---------- */
/** Welche Zahlen auf dem Strahl zu sehen sind */
export const sicht = (...l: number[]) => { const a = Math.min(0, ...l), b = Math.max(0, ...l), r = (b - a) * 0.12; return { von: a - r, bis: b + r } }
const richtungKarte = (a: number, v: Richtung, b: number) => wk('Links oder rechts?', `Der Frosch sitzt bei ${mz(a)}. Die Rechnung heisst ${term(a, v, b)}. In welche Richtung springt er?`, ['nach links', 'nach rechts'], seite(v), 'Nach rechts werden die Zahlen grösser, nach links kleiner.', `Bei ${wort(v)} springt der Frosch ${seite(v)}.`, { art: 'richtung', ...sicht(a, a + v * b), schrift: [a, 0], start: a, nach: v })
const haltKarten = (a: number, v: Richtung, b: number): ErkKarte[] => {
  const n = Math.abs(a), r = b - n, w = a + v * b
  return [
    zk('Bis zur Null', `Zuerst springt der Frosch von ${mz(a)} bis zur Null. Wie viele Schritte sind das?`, 'Schritte:', n, `Wie weit ist ${mz(a)} von der Null weg?`, `Von ${mz(a)} bis 0 ${schritte(n)}. Dort macht der Frosch Halt.`, { art: 'satz', ...sicht(a, w), schrift: [a, 0], start: a, ziel: 0 }),
    zk('Und weiter', `Der ganze Sprung ist ${b} lang. ${n === 1 ? '1 Schritt ist' : `${n} Schritte sind`} geschafft. Wie viele sind es noch?`, 'Schritte:', r, `Zieh ${n} von ${b} ab.`, `${b} − ${n} = ${r}. So weit springt der Frosch noch ${seite(v)}.`, { art: 'satz', ...sicht(a, w), schrift: [a, 0], start: 0, ziel: w, vorher: a }),
  ]
}

/* ═══════ 3. Sprung zeichnen ═══════ */
const sprung: NErzeuger = (s) => sammle(9100 + s, (z, i) => {
  if (s < 3) {
    const quer = s === 1 ? i % 4 < 3 : i % 3 === 2, a = s === 1 || quer ? von(z, -8, 8) : -von(z, 1, 8), b = von(z, 2, 12), v: Richtung = von(z, 0, 1) ? 1 : -1, wert = a + v * b, n = Math.abs(a)
    if (!a || !wert || Math.abs(wert) > 10 || ueber(a, wert) !== quer) return null
    return {
      schluessel: `${a}|${wert}`, sorte: `${quer}`, frage: s === 1 ? `Zeichne den Sprung zu ${fest(term(a, v, b))}. Wo landet der Frosch?` : `Zeichne den Sprung zu ${fest(term(a, v, b))}. Setze zuerst den Start.`,
      spiel: {
        art: 'nSprung', von: -10, bis: 10, start: a, offen: s === 2, wert, tipp: 'Zähle die Schritte vom Start aus.',
        fehler: fehler(wert, [
          ...[1, -1].map((x): [number, string] => [wert + x, 'Fast. Zähle die Schritte noch einmal. Der Start zählt nicht mit.']).filter(([x]) => (x - a) * v > 0),
          ...(v > 0 ? reihe(-10, a) : reihe(a, 10)).map((x): [number, string] => [x, `Bei ${wort(v)} springt der Frosch ${seite(v)}.${a < 0 ? ' Das gilt auch links von der Null.' : ''}`]),
        ]),
      },
      weg: quer ? `Von ${mz(a)} bis 0 ${schritte(n)}, dann noch ${b - n} ${seite(v)}. Der Frosch landet bei ${mz(wert)}.` : `Der Frosch startet bei ${mz(a)} und springt ${b} ${seite(v)}. Er landet bei ${mz(wert)}.`,
      hinweise: ['In welche Richtung springt der Frosch?', 'Bei plus geht es nach rechts, bei minus nach links.', s === 2 ? `Der Frosch startet bei ${mz(a)}.` : quer ? `Von ${mz(a)} bis 0 ${schritte(n)}.` : `Nach dem ersten Schritt ist der Frosch bei ${mz(a + v)}.`],
      schritte: () => [
        richtungKarte(a, v, b),
        ...(quer ? haltKarten(a, v, b) : [zk('Der erste Schritt', `Der Frosch sitzt bei ${mz(a)}. Bei welcher Zahl ist er nach 1 Schritt ${seite(v)}?`, 'Zahl:', a + v, `Nach ${v > 0 ? 'rechts werden die Zahlen grösser' : 'links werden die Zahlen kleiner'}.`, `1 Schritt ${seite(v)} von ${mz(a)} ist ${mz(a + v)}. So geht es weiter.`, { art: 'huepfen', von: -10, bis: 10, strich: 1, schrift: [-10, -5, 0, 5, 10], start: a, ziel: a + v })]),
      ],
    }
  }
  const x = von(z, -15, 15), d = von(z, 3, 19), v: Richtung = von(z, 0, 1) ? 1 : -1, y = x + v * d, quer = ueber(x, y), ax = Math.abs(x), ay = Math.abs(y), b = sicht(x, y)
  if (!x || !y || (x > 0 && y > 0) || Math.abs(y) > 18 || ax === ay || Math.min(ax, ay, d) < (Math.max(x, y, 0) - Math.min(x, y, 0)) * 0.12) return null
  const teile = ['der Start', 'der Sprung', 'die Landung'], frageTeil = 'Was fehlt: der Start, der Sprung oder die Landung?', tippTeil = 'Die erste Zahl ist der Start, die zweite der Sprung, das Ergebnis die Landung.'
  if (i % 2) return {
    schluessel: `sprung|${x}|${y}`, sorte: `sprung|${quer}`, frage: `Welche Zahl fehlt? ${fest(`${mz(x)} ${zeichen(v)} □ = ${mz(y)}`)}`,
    spiel: { art: 'nZahlen', tipp: `Der Frosch springt von ${mz(x)} bis ${mz(y)}. Wie weit ist das?`, felder: [feld('Fehlende Zahl', d, `Das ${v > 0 ? 'Plus' : 'Minus'} steht schon in der Rechnung. Gesucht ist nur, wie weit der Frosch springt.`, quer ? [[Math.abs(ax - ay), 'Die Zahlen liegen auf verschiedenen Seiten der Null. Geh über die Null.']] : [[ax + ay, 'Die Zahlen liegen auf der gleichen Seite der Null. Du musst nicht über die Null gehen.']])] },
    weg: quer ? `Von ${mz(x)} bis 0 ${schritte(ax)}, dann noch ${ay} bis ${mz(y)}. ${ax} + ${ay} = ${d}.` : `Beide Zahlen liegen links von der Null: ${Math.max(ax, ay)} − ${Math.min(ax, ay)} = ${d}.`,
    hinweise: ['Was weisst du schon: den Start, den Sprung oder die Landung?', 'Suche den Abstand zwischen Start und Landung.', `Von ${mz(x)} bis 0 ${schritte(ax)}.`],
    schritte: () => [
      wk('Was fehlt?', `${mz(x)} ${zeichen(v)} □ = ${mz(y)}. ${frageTeil}`, teile, 'der Sprung', tippTeil, `Der Frosch springt von ${mz(x)} bis ${mz(y)}. Gesucht ist, wie weit das ist.`, { art: 'satz', ...b, schrift: [x, y, 0], start: x, ziel: y }),
      ...[x, y].map((k, j) => zk(j ? (quer ? 'Und weiter' : 'Von der Landung zur Null') : quer ? 'Bis zur Null' : 'Vom Start zur Null', j && quer ? `Wie weit ist es von der Null bis ${mz(k)}?` : `Wie weit ist es von ${mz(k)} bis zur Null?`, 'Schritte:', Math.abs(k), 'Ein Abstand hat nie ein Minus.', j && quer ? `Von 0 bis ${mz(k)} ${schritte(Math.abs(k))}.` : `Von ${mz(k)} bis 0 ${schritte(Math.abs(k))}.`, { art: 'strecke', a: j && quer ? 0 : k, b: j && quer ? k : 0, von: Math.min(x, y, 0), bis: Math.max(x, y, 0), schrift: [x, y, 0] })),
    ],
  }
  const w = -v as Richtung
  return {
    schluessel: `start|${x}|${y}`, sorte: 'start', frage: `Welche Zahl fehlt? ${fest(`□ ${zeichen(v)} ${d} = ${mz(y)}`)}`,
    spiel: { art: 'nZahlen', tipp: `Der Frosch landet bei ${mz(y)}. Wo war er vor dem Sprung?`, felder: [feld('Fehlende Zahl', x, `Rechne nach: Wie viel gibt ${term(-x, v, d)}?`, [[y + v * d, `Der Frosch ist ${seite(v)} gesprungen. In welche Richtung geht es zurück?`]])] },
    weg: `Geh von ${mz(y)} aus ${d} ${seite(w)} zurück. Der Frosch ist bei ${mz(x)} gestartet.`,
    hinweise: ['Was weisst du schon: den Start, den Sprung oder die Landung?', 'Geh von der Landung aus zurück.', `Zurück geht es ${d} Schritte ${seite(w)}.`],
    schritte: () => [
      wk('Was fehlt?', `□ ${zeichen(v)} ${d} = ${mz(y)}. ${frageTeil}`, teile, 'der Start', tippTeil, `Der Frosch springt ${d} ${seite(v)} und landet bei ${mz(y)}. Gesucht ist der Start.`, { art: 'satz', ...b, schrift: [y], start: x, ziel: y }),
      wk('Zurück zum Start', `Der Frosch ist ${seite(v)} gesprungen und sitzt bei ${mz(y)}. In welche Richtung geht es zurück zum Start?`, ['nach links', 'nach rechts'], seite(w), 'Zurück geht es immer in die andere Richtung.', `Zurück geht es ${seite(w)}, wieder ${d} Schritte.`, { art: 'satz', ...b, schrift: [y], start: y, ziel: x }),
      ...(quer ? haltKarten(y, w, d) : []),
    ],
  }
})

/* ═══════ 4. Halt bei null ═══════ */
const halt: NErzeuger = (s) => sammle(9200 + s, (z) => {
  const n = s === 1 ? von(z, 2, 9) : s === 2 ? von(z, 4, 19) : von(z, 16, 69), r = s === 1 ? von(z, 2, 9) : s === 2 ? von(z, 3, 19) : von(z, 11, 39), v: Richtung = von(z, 0, 1) ? 1 : -1, a = -v * n, b = n + r, wert = v * r, zusammen = `Beide Sprünge zusammen sind ${b} lang.`
  if (n === r || Math.min(n, r) < b * 0.14 || (s === 3 && b > 99)) return null
  const laenge = 'Hier steht nur, wie weit der Frosch springt. Das ist nie negativ.'
  const erst = feld('Erster Sprung', n, laenge, [[r, `Nach dem ersten Sprung sitzt der Frosch bei der Null. Wie weit ist es von ${mz(a)} bis dorthin?`], [b, 'So lang ist der ganze Weg. Der erste Sprung geht nur bis zur Null.']])
  const zweit = feld('Zweiter Sprung', r, laenge, [[b, zusammen], [b + n, zusammen]])
  const gemeinsam = { schluessel: `${a}|${b}`, sorte: v > 0 ? 'plus' : 'minus', schritte: () => [richtungKarte(a, v, b), ...haltKarten(a, v, b)] }
  if (s === 1) return {
    ...gemeinsam, frage: `Der Frosch macht bei der Null Halt. Welche Zahl fehlt? ${fest(term(a, v, b))} = ${fest(`${term(a, v, n)} ${zeichen(v)} □`)}`,
    spiel: { art: 'nZahlen', strahl: { von: -10, bis: 10, schrift: [a, 0], sprung: [a, 0] }, tipp: zusammen, felder: [feld('Fehlende Zahl', r, `Das ${v > 0 ? 'Plus' : 'Minus'} steht schon in der Rechnung. Gesucht ist nur, wie weit der Frosch noch springt.`, [[b, 'So lang ist der ganze Weg. Einen Teil davon ist der Frosch schon gesprungen.'], [b + n, zusammen], [n, 'So lang ist der erste Sprung. Wie viel vom ganzen Weg bleibt übrig?']])] },
    weg: `Der ganze Weg ist ${b} lang. ${n} Schritte bis zur Null sind schon weg: ${b} − ${n} = ${r}.`,
    hinweise: ['Wo sitzt der Frosch nach dem ersten Sprung?', 'Beide Sprünge zusammen sind so lang wie der ganze Weg.', `Vom ganzen Weg sind ${n} Schritte schon weg.`],
  }
  const hinweise: [string, string, string] = ['Wo sitzt der Frosch nach dem ersten Sprung?', 'Beide Sprünge zusammen sind so lang wie der ganze Weg.', `Der erste Sprung geht von ${mz(a)} bis 0.`]
  if (s === 2) return {
    ...gemeinsam, frage: `Der Frosch macht bei der Null Halt. Welche Zahlen fehlen? ${fest(term(a, v, b))} = ${fest(`${mz(a)} ${zeichen(v)} □ ${zeichen(v)} □`)}`, hinweise,
    spiel: { art: 'nZahlen', tipp: `Der erste Sprung geht bis zur Null. ${zusammen}`, felder: [erst, zweit] }, weg: `Bis zur Null sind es ${n} Schritte. Dann bleiben noch ${b} − ${n} = ${r}.`,
  }
  return {
    ...gemeinsam, frage: `Rechne ${fest(term(a, v, b))}. Der Frosch macht bei der Null Halt. Wie lang sind die beiden Sprünge, und wie heisst das Ergebnis?`, hinweise,
    spiel: { art: 'nZahlen', tipp: `Der erste Sprung geht bis zur Null. ${zusammen}`, felder: [erst, zweit, feld('Ergebnis', wert, 'Auf welcher Seite der Null landet der Frosch?', [[a, 'Dort startet der Frosch. Wo landet er nach dem zweiten Sprung?']])] },
    weg: `Bis zur Null sind es ${n} Schritte, dann noch ${b} − ${n} = ${r} ${seite(v)}. Das Ergebnis ist ${mz(wert)}.`,
  }
})

export const NEGATIV3: Record<string, NErzeuger> = { 'negativ3-lift': lift, 'negativ3-konto': konto, 'negativ3-sprung': sprung, 'negativ3-halt': halt }
