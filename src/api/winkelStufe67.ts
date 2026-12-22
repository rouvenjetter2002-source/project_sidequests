/* Winkel, Level 6 (Grundkonstruktionen) und Level 7 (Dreiecke konstruieren, Umkreis, Inkreis, Thaleskreis). */
import { mische, von } from './grundStufe1'
import { buchstaben, sammle, eins, inSchritten, wk, zk, type WErzeuger, type WRoh, type Zufall } from './winkelBau'
import { abstand, bogen, dorthin, dreieckPunkte, ecke, gerade, lotfuss, mitte, namen, quer, richtung, rund, schnitt, seiten, type P, type WFigur, type WLinie } from './winkelFigur'
import { istDreieck, KARTEN_NAMEN, loesungenPunkt, type WBedingung, type WinkelSpiel } from './winkelSpiel'

/** M ist bei Kreisen der Mittelpunkt */
const OHNE_M = buchstaben.filter((x) => !x.includes('M'))
/* ---------- Schritte ordnen ---------- */
interface Bau { name: string; frage: string; grund: WFigur; schritte: [string, Partial<WFigur>][]; falsch: string; warum: string }
/** Schnittpunkte zweier gleich grosser Kreise um p und q */
const zwei = (p: P, q: P, r: number): [P, P] => { const m = mitte(p, q), d = abstand(p, q) / 2, h = Math.sqrt(r * r - d * d), w = richtung(p, q); return [dorthin(m, w + 90, h), dorthin(m, w - 90, h)] }
/** Nur das Stück des Kreises um p bei den Punkten l */
const stueck = (p: P, r: number, l: P[]) => l.map((q) => { const w = richtung(p, q); return { p, r, teil: [w - 24, w + 24] as [number, number] } })
const F0 = { b: 340, h: 250 }
const BAUTEN: Record<string, (z: Zufall) => Bau> = {
  mittelsenkrechte: (z) => {
    const [a, b] = eins(z, buchstaben), w = inSchritten(z, -30, 210, 15), m: P = [170, 125], A = dorthin(m, w + 180, 66), B = dorthin(m, w, 66), [S, T] = zwei(A, B, 98), v = w + 90
    return { name: 'Mittelsenkrechte', frage: `die Mittelsenkrechte der Strecke ${a}${b}`, grund: { ...F0, alt: 'Konstruktion', linien: [{ a: A, b: B }], punkte: [{ p: A, t: a, w: w + 180 }, { p: B, t: b, w }] },
      schritte: [[`Öffne den Zirkel weiter als die Hälfte von ${a}${b}.`, {}], [`Zeichne mit dieser Öffnung einen Kreis um ${a} und einen um ${b}.`, { kreise: [...stueck(A, 98, [S, T]), ...stueck(B, 98, [S, T])] }], ['Markiere die beiden Schnittpunkte der Kreise.', { punkte: [{ p: S, f: 'a' }, { p: T, f: 'a' }] }], ['Verbinde die beiden Schnittpunkte mit einer Geraden.', { linien: [gerade(m, v, 108, { s: 'bunt' })] }]],
      falsch: `Miss den Winkel bei ${a}.`, warum: 'Alle Punkte auf der Geraden sind von beiden Endpunkten gleich weit entfernt.' }
  },
  gleichseitig: (z) => {
    const [a, b, c] = eins(z, buchstaben), w = eins(z, [0, 0, 15, -15, 180, 165, 195]), oben = Math.cos((w * Math.PI) / 180) > 0 ? 1 : -1, A = dorthin([170, 185], w + 180, 70), B = dorthin([170, 185], w, 70), C = zwei(A, B, 140)[oben > 0 ? 0 : 1]
    return { name: 'gleichseitiges Dreieck', frage: `ein gleichseitiges Dreieck ${a}${b}${c}`, grund: { ...F0, h: 240, alt: 'Konstruktion' },
      schritte: [[`Zeichne die Strecke ${a}${b}.`, { linien: [{ a: A, b: B }], punkte: [{ p: A, t: a, w: w + 180 }, { p: B, t: b, w }] }], [`Nimm die Länge ${a}${b} in den Zirkel und zeichne einen Kreis um ${a} und einen um ${b}.`, { kreise: [...stueck(A, 140, [C]), ...stueck(B, 140, [C])] }], [`Nenne den Schnittpunkt der Kreise ${c}.`, { punkte: [{ p: C, t: c, w: 90, f: 'a' }] }], [`Verbinde ${c} mit ${a} und ${b}.`, { linien: [{ a: A, b: C, s: 'bunt' }, { a: B, b: C, s: 'bunt' }] }]],
      falsch: `Zeichne bei ${a} einen rechten Winkel.`, warum: 'Alle drei Seiten sind so lang wie die Öffnung des Zirkels.' }
  },
  winkelhalbierende: (z) => {
    const s = eins(z, ['S', 'A', 'M', 'K']), g = inSchritten(z, 50, 110, 10), w = inSchritten(z, 0, 90, 15) - 30, S: P = [170 - 70 * Math.cos(((w + g / 2) * Math.PI) / 180), 125 + 70 * Math.sin(((w + g / 2) * Math.PI) / 180)].map(rund) as P
    const X = dorthin(S, w, 68), Y = dorthin(S, w + g, 68), T = zwei(X, Y, 66).sort((p, q) => abstand(S, q) - abstand(S, p))[0]
    return { name: 'Winkelhalbierende', frage: `die Winkelhalbierende eines Winkels mit dem Scheitel ${s}`, grund: { ...F0, alt: 'Konstruktion', linien: [{ a: S, b: dorthin(S, w, 135) }, { a: S, b: dorthin(S, w + g, 135) }], punkte: [{ p: S, t: s, w: w + g / 2 + 180 }] },
      schritte: [[`Zeichne einen Kreis um ${s}, der beide Schenkel schneidet.`, { kreise: [{ p: S, r: 68, teil: [w - 12, w + g + 12] }] }], ['Nenne die Schnittpunkte mit den Schenkeln P und Q.', { punkte: [{ p: X, t: 'P', w: w - 80, f: 'a' }, { p: Y, t: 'Q', w: w + g + 80, f: 'a' }] }], ['Zeichne um P und um Q je einen gleich grossen Kreis.', { kreise: [...stueck(X, 66, [T]), ...stueck(Y, 66, [T])] }], [`Verbinde ${s} mit dem Schnittpunkt dieser beiden Kreise.`, { linien: [{ a: S, b: dorthin(S, w + g / 2, 150), s: 'bunt' }] }]],
      falsch: 'Miss die Länge der beiden Schenkel.', warum: 'Der Punkt am Schluss ist von beiden Schenkeln gleich weit entfernt.' }
  },
  lot: (z) => {
    const g = eins(z, ['g', 'h', 'a']), p = eins(z, ['P', 'R', 'T']), w = inSchritten(z, -20, 20, 5), F: P = [170 + von(z, -30, 30), 175], Q = dorthin(F, w + 90, 95), r = 118, d = Math.sqrt(r * r - 95 * 95), X = dorthin(F, w + 180, d), Y = dorthin(F, w, d), T = zwei(X, Y, 92).sort((x, y) => abstand(Q, y) - abstand(Q, x))[0]
    return { name: 'Lot', frage: `das Lot vom Punkt ${p} auf die Gerade ${g}`, grund: { ...F0, h: 270, alt: 'Konstruktion', linien: [gerade(F, w, 125), { a: dorthin(F, w, 100), b: dorthin(F, w, 125), t: g }], punkte: [{ p: Q, t: p, w: w + 90 }] },
      schritte: [[`Zeichne um ${p} einen Kreis, der ${g} zweimal schneidet.`, { kreise: stueck(Q, r, [X, Y]) }], ['Nenne die beiden Schnittpunkte A und B.', { punkte: [{ p: X, t: 'A', w: 120, f: 'a' }, { p: Y, t: 'B', w: 60, f: 'a' }] }], ['Zeichne um A und um B je einen gleich grossen Kreis.', { kreise: [...stueck(X, 92, [T]), ...stueck(Y, 92, [T])] }], [`Verbinde ${p} mit dem Schnittpunkt dieser beiden Kreise.`, { linien: [{ a: Q, b: T, s: 'bunt' }] }]],
      falsch: `Zeichne eine Gerade durch ${p}, die ${g} nicht schneidet.`, warum: 'Das Lot steht senkrecht auf der Geraden.' }
  },
  umkreis: (z) => {
    const t = eins(z, OHNE_M), l = dreieckPunkte(von(z, 48, 70), von(z, 48, 70), 0, 230, 200, 30).map(([x, y]): P => [x + 55, y + 28])
    const [m1, m2] = [mitte(l[0], l[1]), mitte(l[1], l[2])], M = schnitt(m1, richtung(l[0], l[1]) + 90, m2, richtung(l[1], l[2]) + 90)
    return { name: 'Umkreis', frage: `den Umkreis des Dreiecks ${t}`, grund: { ...F0, h: 260, alt: 'Konstruktion', linien: seiten(l), punkte: namen(l, t) },
      schritte: [['Zeichne die Mittelsenkrechte einer Seite.', { linien: [quer(m1, richtung(l[0], l[1]) + 90, 340, 260, { s: 'hilf' })] }], ['Zeichne auch die Mittelsenkrechte einer zweiten Seite.', { linien: [quer(m2, richtung(l[1], l[2]) + 90, 340, 260, { s: 'hilf' })] }], ['Nenne den Schnittpunkt der beiden Mittelsenkrechten M.', { punkte: [{ p: M, t: 'M', w: 200, f: 'a' }] }], [`Zeichne um M den Kreis durch ${t[0]}.`, { kreise: [{ p: M, r: rund(abstand(M, l[0])), s: 'bunt' }] }]],
      falsch: 'Zeichne die Winkelhalbierende eines Winkels.', warum: 'M ist von allen drei Ecken gleich weit entfernt.' }
  },
  inkreis: (z) => {
    const t = eins(z, OHNE_M), al = von(z, 45, 75), be = von(z, 45, 75), l = dreieckPunkte(al, be, 0, 340, 250, 34)
    const M = schnitt(l[0], al / 2, l[1], 180 - be / 2), L = lotfuss(M, l[0], richtung(l[0], l[1])), n = abstand(M, L)
    return { name: 'Inkreis', frage: `den Inkreis des Dreiecks ${t}`, grund: { ...F0, alt: 'Konstruktion', linien: seiten(l), punkte: namen(l, t) },
      schritte: [['Zeichne die Winkelhalbierenden von zwei Winkeln.', { linien: [{ a: l[0], b: dorthin(l[0], al / 2, 190), s: 'hilf' }, { a: l[1], b: dorthin(l[1], 180 - be / 2, 190), s: 'hilf' }] }], ['Nenne den Schnittpunkt der Winkelhalbierenden M.', { punkte: [{ p: M, t: 'M', w: 90, f: 'a' }] }], ['Fälle das Lot von M auf eine Seite.', { linien: [{ a: M, b: L }] }], ['Zeichne um M den Kreis durch den Fusspunkt des Lots.', { kreise: [{ p: M, r: rund(n), s: 'bunt' }] }]],
      falsch: 'Zeichne die Mittelsenkrechte einer Seite.', warum: 'M ist von allen drei Seiten gleich weit entfernt.' }
  },
  sss: (z) => {
    const [a, b, c] = eins(z, buchstaben), al = von(z, 45, 75), be = von(z, 45, 75), l = dreieckPunkte(al, be, 0, 340, 250, 40)
    return { name: 'Dreieck aus drei Seiten', frage: `das Dreieck ${a}${b}${c}, von dem du alle drei Seitenlängen kennst`, grund: { ...F0, alt: 'Konstruktion' },
      schritte: [[`Zeichne die Seite ${a}${b}.`, { linien: [{ a: l[0], b: l[1] }], punkte: [{ p: l[0], t: a, w: 200 }, { p: l[1], t: b, w: -20 }] }], [`Zeichne um ${a} einen Kreis mit der Länge ${a}${c} und um ${b} einen mit der Länge ${b}${c}.`, { kreise: [...stueck(l[0], abstand(l[0], l[2]), [l[2]]), ...stueck(l[1], abstand(l[1], l[2]), [l[2]])] }], [`Nenne den Schnittpunkt der Kreise ${c}.`, { punkte: [{ p: l[2], t: c, w: 90, f: 'a' }] }], [`Verbinde ${c} mit ${a} und ${b}.`, { linien: [{ a: l[0], b: l[2], s: 'bunt' }, { a: l[1], b: l[2], s: 'bunt' }] }]],
      falsch: `Zeichne die Mitte der Seite ${a}${b} ein.`, warum: `${c} hat von ${a} und von ${b} genau den richtigen Abstand.` }
  },
}
const ARTEN: Record<number, string[]> = { 1: ['mittelsenkrechte', 'gleichseitig'], 2: ['winkelhalbierende', 'lot'], 3: ['umkreis', 'inkreis', 'sss'] }
const neu = (t: Partial<WFigur>): Partial<WFigur> => Object.fromEntries(Object.entries(t).map(([k, l]) => [k, (l as object[]).map((x) => ({ ...x, neu: true }))]))
const dazu = (g: WFigur, l: Partial<WFigur>[]): WFigur => ({ ...g, linien: [...(g.linien ?? []), ...l.flatMap((t) => t.linien ?? [])], kreise: [...(g.kreise ?? []), ...l.flatMap((t) => t.kreise ?? [])], punkte: [...(g.punkte ?? []), ...l.flatMap((t) => t.punkte ?? [])] })
const reihenfolge: WErzeuger = (s) => sammle<WRoh>(6100 + s, (z, i) => {
  const b = BAUTEN[ARTEN[s][i % ARTEN[s].length]](z), n = b.schritte.length
  const karten = [...b.schritte.map(([text], k) => ({ text, k })), ...(s === 3 ? [{ text: b.falsch, k: -1 }] : [])], misch = mische(z, karten)
  if (misch.slice(0, 3).every((x, k) => x.k === k)) return null
  const T = b.schritte.map((x) => x[1]), erste = b.schritte[0][0], j = 1
  return {
    spiel: { art: 'wOrdnen', karten: misch.map((x) => ({ text: x.text })), reihenfolge: b.schritte.map((_, k) => misch.findIndex((x) => x.k === k)), teile: misch.map((x) => (x.k < 0 ? {} : T[x.k])), grund: b.grund, tipp: 'Überlege, was für den nächsten Schritt schon gezeichnet sein muss.' },
    frage: `Du konstruierst ${b.frage}. Bringe die Schritte in die richtige Reihenfolge.${s === 3 ? ' Ein Schritt gehört nicht dazu.' : ''}`,
    weg: b.schritte.map(([t], k) => `${k + 1}. ${t}`).join(' '),
    hinweise: ['Was hast du am Anfang schon? Was kannst du damit zeichnen?', 'Ein Schnittpunkt entsteht erst, wenn beide Linien oder Kreise gezeichnet sind.', 'Suche zuerst den letzten Schritt: Womit ist die Konstruktion fertig?'],
    schritte: () => [
      wk('Der Anfang', `Du konstruierst ${b.frage}. Womit beginnst du?`, mische(z, [erste, b.schritte[2][0], b.schritte[3][0]]), erste, 'Die anderen Schritte brauchen etwas, das noch nicht gezeichnet ist.', erste, dazu(b.grund, [neu(T[0])])),
      wk('Der nächste Schritt', 'Was kommt danach?', mische(z, [b.schritte[j][0], b.schritte[3][0]]), b.schritte[j][0], 'Schau, was für den anderen Schritt noch fehlt.', b.schritte[j][0], dazu(b.grund, [T[0], neu(T[1])])),
      wk('Das Ziel', 'Was ist der letzte Schritt?', mische(z, [b.schritte[3][0], b.schritte[2][0]]), b.schritte[3][0], 'Nach dem letzten Schritt ist die gesuchte Figur fertig gezeichnet.', b.warum, dazu(b.grund, [T[0], T[1], T[2], neu(T[3])])),
    ].slice(0, n),
  }
})

/* ---------- Erkennen ---------- */
const ART = ['Mittelsenkrechte', 'Winkelhalbierende', 'Lot', 'Parallele'], K = { b: 130, h: 110 }
function konstruktionsBild(z: Zufall, art: number): WFigur {
  const w = inSchritten(z, -30, 150, 15), m: P = [65, 55]
  if (art === 0) { const A = dorthin(m, w + 180, 36), B = dorthin(m, w, 36); return { ...K, alt: 'Konstruktion', linien: [{ a: A, b: m, m: 1 }, { a: m, b: B, m: 1 }, gerade(m, w + 90, 44, { s: 'bunt' })], boegen: [{ x: m[0], y: m[1], von: w, bis: w + 90, recht: true, r: 22, f: 'g' }], punkte: [{ p: A }, { p: B }] } }
  if (art === 1) { const g = inSchritten(z, 50, 110, 10), S = dorthin(m, w + 180, 36); return { ...K, alt: 'Konstruktion', linien: [{ a: S, b: dorthin(S, w - g / 2, 70) }, { a: S, b: dorthin(S, w + g / 2, 70) }, { a: S, b: dorthin(S, w, 76), s: 'bunt' }], boegen: [{ x: S[0], y: S[1], von: w - g / 2, bis: w, r: 26, f: 'b' }, { x: S[0], y: S[1], von: w, bis: w + g / 2, r: 26, f: 'b' }], punkte: [{ p: S }] } }
  if (art === 2) { const F = dorthin(m, w - 90, 22), F2 = dorthin(F, w, von(z, -14, 14)), Q = dorthin(F2, w + 90, 52); return { ...K, alt: 'Konstruktion', linien: [gerade(F, w, 50), { a: Q, b: F2, s: 'bunt' }], boegen: [{ x: F2[0], y: F2[1], von: w, bis: w + 90, recht: true, r: 22, f: 'g' }], punkte: [{ p: Q }] } }
  const v = von(z, 28, 40); return { ...K, alt: 'Konstruktion', linien: [gerade(dorthin(m, w - 90, v / 2), w, 50), gerade(dorthin(m, w + 90, v / 2), w, 50, { s: 'bunt' })], punkte: [{ p: dorthin(dorthin(m, w + 90, v / 2), w, von(z, -20, 20)) }] }
}
const AUSSAGEN: [string, string][] = [
  ['Alle ihre Punkte sind von A und B gleich weit entfernt.', 'Sie teilt eine Strecke in zwei gleiche Teile und steht senkrecht darauf.'],
  ['Alle ihre Punkte sind von beiden Schenkeln gleich weit entfernt.', 'Sie macht aus einem Winkel zwei gleich grosse.'],
  ['Es zeigt den kürzesten Weg von einem Punkt zu einer Geraden.', 'Es geht von einem Punkt aus und trifft die Gerade senkrecht.'],
  ['Sie hat überall den gleichen Abstand zu einer Geraden.', 'Sie schneidet die andere Gerade nie.'],
]
const MERK = ['Die Mittelsenkrechte steht senkrecht auf der Mitte einer Strecke.', 'Die Winkelhalbierende teilt einen Winkel in zwei gleich grosse Teile.', 'Das Lot geht von einem Punkt senkrecht zu einer Geraden.', 'Die Parallele hat überall den gleichen Abstand zu einer Geraden.']
const erkennen: WErzeuger = (s) => sammle<WRoh>(6200 + s, (z) => {
  const koerbe = s === 1 ? ART.slice(0, 3) : ART, n = s === 1 ? 4 : 5
  const arten = mische(z, [...koerbe.map((_, i) => i), ...Array.from({ length: n - koerbe.length }, () => von(z, 0, koerbe.length - 1))])
  const texte = arten.map((a, i) => (arten.indexOf(a) === i ? von(z, 0, 1) : -1)), doppelt = texte.map((t, i) => (t < 0 ? 1 - texte[arten.indexOf(arten[i])] : t))
  const karten = arten.map((a, i) => (s === 3 ? { text: AUSSAGEN[a][doppelt[i]] } : { figur: konstruktionsBild(z, a) }))
  const zwei2 = [arten.indexOf(0), arten.indexOf(s === 1 ? 2 : 3)]
  return {
    spiel: { art: 'wSortieren', karten, koerbe, richtig: arten, tipps: arten.map((a) => ['Achte auf die Mitte und auf den rechten Winkel.', 'Geht es um einen Winkel oder um eine Strecke?', 'Gibt es einen Punkt, eine Gerade und einen rechten Winkel?', 'Schneiden sich die beiden Geraden?'][a]) },
    frage: s === 3 ? 'Welche Beschreibung passt zu welcher Linie? Sortiere die Karten.' : 'Was zeigt die blaue Linie? Sortiere die Karten.', weg: s === 3 ? 'Strecke: Mittelsenkrechte. Winkel: Winkelhalbierende. Punkt und Gerade: Lot. Überall gleicher Abstand: Parallele.' : `Richtig sortiert: ${koerbe.map((k, i) => `${k}: ${arten.map((a, x) => (a === i ? KARTEN_NAMEN[x] : '')).filter(Boolean).join(' und ')}`).join('; ')}.`,
    hinweise: ['Worauf bezieht sich die Linie: auf eine Strecke, einen Winkel oder eine Gerade?', 'Mittelsenkrechte: Mitte einer Strecke. Winkelhalbierende: Mitte eines Winkels. Lot: von einem Punkt senkrecht zu einer Geraden.', s === 3 ? 'Suche zuerst die Karten, auf denen das Wort «Schenkel» oder «Winkel» steht.' : 'Suche zuerst die Karten, auf denen ein Winkel in zwei Teile geteilt ist.'],
    schritte: () => zwei2.map((k, i) => s === 3 ? wk(i ? 'Noch eine Karte' : 'Eine Karte', `«${karten[k].text}» Was ist gemeint?`, koerbe, koerbe[arten[k]], MERK[arten[k]].replace(/^(Die|Das) \p{L}+ /u, 'Die gesuchte Linie '), MERK[arten[k]], nachher(gross(konstruktionsBild(z, arten[k]))))
      : wk(i ? 'Noch ein Bild' : 'Ein Bild', `Das ist Karte ${KARTEN_NAMEN[k]}. ${arten[k] === 0 ? 'Die blaue Linie steht senkrecht auf der Mitte der Strecke.' : arten[k] === 2 ? 'Die blaue Linie geht von einem Punkt senkrecht zur Geraden.' : 'Die blaue Linie schneidet die andere Gerade nie.'} Wie heisst sie?`, koerbe, koerbe[arten[k]], 'Der Name sagt oft schon, was die Linie macht.', MERK[arten[k]], gross((karten[k] as { figur: WFigur }).figur))),
  }
})
/** Alles wird erst nach der Antwort gezeichnet */
const nachher = (f: WFigur): WFigur => ({ ...f, linien: f.linien?.map((l) => ({ ...l, neu: true })), boegen: f.boegen?.map((b) => ({ ...b, neu: true })), punkte: f.punkte?.map((p) => ({ ...p, neu: true })) })
/** Kartenbild gross für die Erklärung */
function gross(f: WFigur): WFigur {
  const k = 1.9, p = (q: P): P => [rund(q[0] * k + 45), rund(q[1] * k)]
  return { ...f, b: 340, h: 210, linien: f.linien?.map((l) => ({ ...l, a: p(l.a), b: p(l.b) })), boegen: f.boegen?.map((b) => ({ ...b, x: p([b.x, b.y])[0], y: p([b.x, b.y])[1], r: (b.r ?? 30) * 1.5 })), punkte: f.punkte?.map((x) => ({ ...x, p: p(x.p) })) }
}

/* ---------- Den richtigen Ort finden ---------- */
const gitterFigur = (fest: { p: P; t: string }[], linien: { a: P; b: P; t: string }[], c: P | null, x: Partial<WFigur> = {}, name = 'X'): WFigur => {
  const px = (p: P): P => [20 + p[0] * 30, 20 + p[1] * 30]
  return { b: 340, h: 250, alt: 'Lageplan', linien: [...linien.map((l): WLinie => ({ a: px(l.a), b: px(l.b), t: l.t })), ...(x.linien ?? [])], kreise: x.kreise, boegen: x.boegen, punkte: [...fest.map((f) => ({ p: px(f.p), t: f.t, w: 90 })), ...(c ? [{ p: px(c), t: name, w: 45, f: 'a' as const, neu: true }] : [])] }
}
const schatz: WErzeuger = (s) => sammle<WRoh>(6300 + s, (z) => {
  const b = 10, h = 7, A: P = [von(z, 0, 10), von(z, 0, 7)], B: P = [von(z, 0, 10), von(z, 0, 7)], dx = Math.abs(A[0] - B[0]), dy = Math.abs(A[1] - B[1])
  const was = eins(z, ['Der Brunnen', 'Der Spielplatz', 'Die Bushaltestelle', 'Der Kiosk']), art = was.startsWith('Die') ? 'sie' : 'er'
  let linien: { a: P; b: P; t: string }[] = [], soll: WBedingung[] = [{ art: 'gleichweit', punkte: [A, B] }], bed = ''
  if (s < 3) {
    if (s === 1 ? !((dx === 0) !== (dy === 0)) || dx + dy < 4 || (dx + dy) % 2 : !dx || !dy || dx + dy < 4) return null
    const senk = s === 1 ? dx === 0 : z() < 0.5, k = von(z, 1, senk ? 9 : 6)
    linien = [senk ? { a: [k, 0], b: [k, h], t: 'g' } : { a: [0, k], b: [b, k], t: 'g' }]
    if ([A, B].some((p) => (senk ? p[0] === k : p[1] === k))) return null
    soll = [...soll, { art: 'auf', a: linien[0].a, b: linien[0].b, name: 'der Strasse g' }]; bed = 'an der Strasse g liegen'
  } else {
    if (dx + dy < 4 || dx === dy) return null
    const x = von(z, 1, 9), y = von(z, 1, 6)
    linien = [{ a: [0, y], b: [b, y], t: 'g' }, { a: [x, h], b: [x, 0], t: 'h' }]
    if ([A, B].some((p) => p[0] === x || p[1] === y)) return null
    soll = [...soll, { art: 'geraden', x, y }]; bed = 'gleich weit von den Strassen g und h entfernt sein'
  }
  const fest = [{ p: A, t: 'A' }, { p: B, t: 'B' }], roh: WinkelSpiel & { art: 'wPunkt' } = { art: 'wPunkt', b, h, fest, name: 'X', start: [5, 3], soll, loesung: [0, 0], zeige: s === 1 ? 'strecken' : 'nichts', linien, tipp: '' }
  const l = loesungenPunkt(roh)
  if (!l.length || l.length > 3) return null
  const px = (p: P): P => [20 + p[0] * 30, 20 + p[1] * 30], m = mitte(px(A), px(B)), w = richtung(px(A), px(B))
  const ms: WLinie = quer(m, w + 90, 340, 250, { s: 'bunt', neu: true })
  return {
    spiel: { ...roh, loesung: l[0] }, frage: `${was} X soll von A und B gleich weit entfernt sein und ${bed}. Wo muss ${art} hin?`,
    weg: s === 3 ? 'X liegt auf der Mittelsenkrechten von AB und auf einer Winkelhalbierenden von g und h.' : 'X liegt dort, wo die Mittelsenkrechte von AB die Strasse g schneidet.',
    hinweise: ['Wo liegen alle Orte, die von A und B gleich weit entfernt sind?', s === 3 ? 'Gleich weit von zwei Punkten: Mittelsenkrechte. Gleich weit von zwei Geraden: Winkelhalbierende.' : 'Alle Punkte, die von A und B gleich weit entfernt sind, liegen auf der Mittelsenkrechten.', s === 3 ? 'Vom Schnittpunkt der Strassen aus liegen die passenden Punkte schräg durch die Ecken der Kästchen.' : 'Suche die Mitte zwischen A und B. Gehe von dort senkrecht weg bis zur Strasse.'],
    schritte: () => [wk('Gleich weit von A und B', 'Auf welcher Linie liegen alle Punkte, die von A und B gleich weit entfernt sind?', ['auf der Mittelsenkrechten von AB', 'auf der Geraden durch A und B', 'auf einer Parallelen zu AB'], 'auf der Mittelsenkrechten von AB', 'Die Mitte zwischen A und B gehört sicher dazu.', 'Die blaue Linie ist die Mittelsenkrechte.', gitterFigur(fest, linien, null, { linien: [ms] })),
      s === 3 ? wk('Gleich weit von g und h', 'Auf welcher Linie liegen alle Punkte, die von zwei Geraden gleich weit entfernt sind?', ['auf einer Winkelhalbierenden', 'auf einer Mittelsenkrechten', 'auf einem Kreis'], 'auf einer Winkelhalbierenden', 'Die Linie geht durch den Schnittpunkt von g und h.', 'Auf den Winkelhalbierenden ist der Abstand zu beiden Geraden gleich.', (() => { const S = px([(soll[1] as { x: number }).x, (soll[1] as { y: number }).y]); return gitterFigur(fest, linien, null, { linien: [quer(S, 45, 340, 250, { s: 'bunt', neu: true }), quer(S, 135, 340, 250, { s: 'bunt', neu: true })] }) })())
        : wk('An der Strasse', 'X soll auch an der Strasse g liegen. Wo ist X also?', ['wo sich die blaue Linie und g schneiden', 'wo g beginnt', 'genau in der Mitte zwischen A und B'], 'wo sich die blaue Linie und g schneiden', 'X muss auf beiden Linien liegen.', 'Am Schnittpunkt stimmen beide Bedingungen.', gitterFigur(fest, linien, null, { linien: [{ ...ms, neu: false }] }))],
  }
})

/* ---------- Rechnen mit den Grundkonstruktionen ---------- */
const rechnen: WErzeuger = (s) => sammle<WRoh>(6400 + s, (z, i) => {
  if (s === 1 && i % 3 === 2) {
    const h = von(z, 2, 24), ganz = 2 * h, w = inSchritten(z, -30, 30, 10), m: P = [170, 115], A = dorthin(m, w + 180, 95), B = dorthin(m, w, 95), hin = z() < 0.5
    const f = (t?: string): WFigur => ({ b: 340, h: 230, alt: 'Strecke mit Mittelsenkrechte', linien: [{ a: A, b: m, m: 1, t: hin ? t : `${h} cm` }, { a: m, b: B, m: 1 }, gerade(m, w + 90, 95, { s: 'bunt' })], boegen: [{ x: m[0], y: m[1], von: w, bis: w + 90, recht: true, r: 28, f: 'g' }], punkte: [{ p: A, t: 'A', w: w + 180 }, { p: B, t: 'B', w }, { p: m, t: 'M', w: w - 45 }] })
    const [gg, wert] = hin ? [ganz, h] : [h, ganz], N = hin ? 'AM' : 'AB'
    return {
      spiel: { art: 'wZahlen', figur: f(), felder: [{ name: N, wert, einheit: 'cm', tipp: 'Die Mittelsenkrechte geht genau durch die Mitte der Strecke.', fehler: [{ wert: gg, text: 'AM ist nur die Hälfte von AB.' }] }] },
      frage: hin ? `Die blaue Linie ist die Mittelsenkrechte von AB. AB ist ${ganz} cm lang. Wie lang ist AM?` : `Die blaue Linie ist die Mittelsenkrechte von AB. AM ist ${h} cm lang. Wie lang ist AB?`, weg: hin ? `M ist die Mitte: ${ganz} cm : 2 = ${h} cm.` : `M ist die Mitte: 2 ⋅ ${h} cm = ${ganz} cm.`,
      hinweise: ['Wo auf der Strecke liegt M?', 'Die Mittelsenkrechte teilt eine Strecke in zwei gleich lange Teile.', hin ? 'AM ist einer der beiden gleichen Teile.' : 'AB besteht aus AM und einem gleich langen Teil.'],
      schritte: () => [wk('Die Mitte', 'Was macht die Mittelsenkrechte mit der Strecke AB?', ['Sie teilt sie in zwei gleiche Teile.', 'Sie verlängert sie.', 'Sie teilt sie in zwei verschieden lange Teile.'], 'Sie teilt sie in zwei gleiche Teile.', 'Schau auf den Namen und auf die Striche.', 'AM und MB sind gleich lang.', f()), zk(hin ? 'Halbieren' : 'Verdoppeln', hin ? `AB ist ${ganz} cm lang. Wie lang ist die Hälfte?` : `AM ist ${h} cm lang. Wie lang sind beide Teile zusammen?`, `${N} in cm:`, wert, hin ? `Teile ${ganz} durch 2.` : `Rechne zweimal ${h}.`, hin ? `${ganz} : 2 = ${h}` : `2 ⋅ ${h} = ${ganz}`, f())],
    }
  }
  if (s === 1) {
    const h = i % 2 ? von(z, 13, 80) : inSchritten(z, 15, 80, 5), g = 2 * h, hin = i % 3 === 0, w = inSchritten(z, 0, 45, 15), S: P = [80, 180]
    const f = (t: string[], d?: string[]): WFigur => ({ b: 340, h: 230, alt: 'Winkel mit Winkelhalbierender', linien: [{ a: S, b: dorthin(S, w * (g < 100 ? 1 : 0), 150) }, { a: S, b: dorthin(S, w * (g < 100 ? 1 : 0) + g, g > 110 ? 80 : 150) }, { a: S, b: dorthin(S, w * (g < 100 ? 1 : 0) + h, 160), s: 'bunt' }], boegen: [0, 1].map((k) => ({ x: S[0], y: S[1], von: w * (g < 100 ? 1 : 0) + k * h, bis: w * (g < 100 ? 1 : 0) + (k + 1) * h, r: 56, t: t[k], d: d?.[k], f: k ? 'c' as const : 'b' as const })), punkte: [{ p: S }] })
    const wert = hin ? h : g
    if (w && g + w > 125) return null
    return {
      spiel: { art: 'wZahlen', figur: f(hin ? ['α', ''] : [`${h}°`, '']), felder: [{ name: hin ? 'α' : 'Ganzer Winkel', wert, tipp: 'Die Winkelhalbierende macht zwei gleich grosse Winkel.', fehler: [{ wert: hin ? g : h, text: 'Die blaue Linie teilt den Winkel in zwei Teile. Ein Teil ist nicht so gross wie das Ganze.' }] }] },
      frage: hin ? `Die blaue Linie halbiert einen Winkel von ${g}°. Wie gross ist α?` : 'Die blaue Linie ist die Winkelhalbierende. Wie gross ist der ganze Winkel?', weg: hin ? `${g}° : 2 = ${h}°.` : `2 ⋅ ${h}° = ${g}°.`,
      hinweise: ['Was weisst du über die beiden gefärbten Winkel?', 'Die Winkelhalbierende teilt einen Winkel in zwei gleich grosse Teile.', hin ? 'α ist einer von zwei gleich grossen Teilen.' : 'Der zweite Teil ist gleich gross wie der bekannte.'],
      schritte: () => [wk('Zwei Teile', 'Was gilt für die beiden gefärbten Winkel?', ['Sie sind gleich gross.', 'Sie ergeben zusammen 180°.', 'Der untere ist grösser.'], 'Sie sind gleich gross.', 'Schau auf den Namen: Winkel-halb-ierende.', 'Die Winkelhalbierende macht zwei gleich grosse Teile.', f(hin ? ['α', ''] : [`${h}°`, ''])), zk(hin ? 'Halbieren' : 'Verdoppeln', hin ? `Der ganze Winkel hat ${g}°. Wie gross ist α?` : `Beide Teile haben ${h}°. Wie gross ist der ganze Winkel?`, 'Grad:', wert, hin ? `Teile ${g} durch 2.` : `Rechne zweimal ${h}.`, hin ? `${g} : 2 = ${h}` : `2 ⋅ ${h} = ${g}`, f(hin ? ['?', '?'] : [`${h}°`, '?'], [`${h}°`, `${h}°`]))],
    }
  }
  if (s === 2 && i % 2 === 0) {
    /* Winkelhalbierende eines Nebenwinkels */
    const a = inSchritten(z, 20, 150, 2), neb = 180 - a, h = neb / 2, S: P = [170, 160]
    if (a === 90 || h % 1) return null
    const f = (t: string[], d?: string[]): WFigur => ({ b: 340, h: 200, alt: 'Nebenwinkel mit Winkelhalbierender', linien: [gerade(S, 0, 145), { a: S, b: dorthin(S, a, 128) }, { a: S, b: dorthin(S, a + h, 128), s: 'bunt' }], boegen: [{ x: S[0], y: S[1], von: 0, bis: a, r: 40, t: `${a}°`, f: 'g' }, { x: S[0], y: S[1], von: a, bis: a + h, r: 50, t: t[0], d: d?.[0], f: 'b' }, { x: S[0], y: S[1], von: a + h, bis: 180, r: 50, t: t[1], d: d?.[1], f: 'c' }], punkte: [{ p: S }] })
    return {
      spiel: { art: 'wZahlen', figur: f(['α', '']), felder: [{ name: 'α', wert: h, tipp: 'Rechne zuerst den ganzen Nebenwinkel aus. Die blaue Linie halbiert ihn.', fehler: [{ wert: neb, text: 'Das ist der ganze Nebenwinkel. α ist nur die Hälfte.' }, { wert: a / 2, text: 'Die blaue Linie halbiert nicht den grauen Winkel, sondern den daneben.' }] }] },
      frage: 'Die blaue Linie halbiert den Nebenwinkel des grauen Winkels. Wie gross ist α?', weg: `Nebenwinkel: 180° − ${a}° = ${neb}°. Die Hälfte: ${neb}° : 2 = ${h}°.`,
      hinweise: ['Wie gross ist der ganze Winkel neben dem grauen?', 'Nebenwinkel ergeben 180°. Die Winkelhalbierende macht zwei gleich grosse Teile.', `Rechne zuerst 180° − ${a}°.`],
      schritte: () => [zk('Der Nebenwinkel', `Der graue Winkel hat ${a}°. Wie gross ist der ganze Winkel daneben?`, 'Nebenwinkel:', neb, `Ziehe ${a} von 180 ab.`, `180 − ${a} = ${neb}`, f(['α', ''])), zk('Halbieren', `Die blaue Linie halbiert die ${neb}°. Wie gross ist α?`, 'α in Grad:', h, `Teile ${neb} durch 2.`, `${neb} : 2 = ${h}`, f(['?', ''], [`${h}°`, `${h}°`]))],
    }
  }
  if (s === 2) {
    /* Lot: rechtwinkliges Dreieck */
    const a = von(z, 22, 68), c = 90 - a, l = dreieckPunkte(a, 90, 0, 300, 230, 40).map(([x, y]): P => [x + 20, y])
    if (a === 45) return null
    const f = (t: string[], d?: string[]): WFigur => ({ b: 340, h: 240, alt: 'Lot von P auf g', linien: [{ a: [14, l[0][1]], b: [326, l[0][1]], t: undefined }, { a: l[2], b: l[1], s: 'bunt' }, { a: l[0], b: l[2] }], boegen: [ecke(l, 0, { t: `${a}°`, r: 40 }), ecke(l, 1, { recht: true, r: 32, f: 'g' }), ecke(l, 2, { t: t[0], d: d?.[0], f: 'b', r: 40 })], punkte: [{ p: l[0], t: 'A', w: 250 }, { p: l[1], t: 'F', w: 290 }, { p: l[2], t: 'P', w: 90 }] })
    return {
      spiel: { art: 'wZahlen', figur: f(['β']), felder: [{ name: 'β', wert: c, tipp: 'Das Lot steht senkrecht auf der Geraden. Im Dreieck gibt es also einen rechten Winkel.', fehler: [{ wert: 180 - a, text: 'Im Dreieck gibt es noch einen rechten Winkel. Auch er zählt mit.' }, { wert: 90 + a, text: 'Das sind die beiden anderen Winkel zusammen.' }] }] },
      frage: 'Die blaue Linie ist das Lot von P auf die Gerade. Wie gross ist β?', weg: `Beim Lot ist der Winkel recht: β = 180° − 90° − ${a}° = ${c}°.`,
      hinweise: ['Welcher Winkel entsteht dort, wo das Lot auf die Gerade trifft?', 'Das Lot steht senkrecht. Die drei Winkel im Dreieck ergeben zusammen 180°.', `Zähle zuerst den rechten Winkel und die ${a}° zusammen.`],
      schritte: () => [wk('Das Lot', 'Welcher Winkel entsteht bei F, wo das Lot auf die Gerade trifft?', ['ein spitzer Winkel', 'ein rechter Winkel', 'ein stumpfer Winkel'], 'ein rechter Winkel', 'Das Lot ist der kürzeste Weg zur Geraden.', 'Das Lot steht senkrecht auf der Geraden.', f(['β'])), zk('Zwei zusammen', `Der rechte Winkel hat 90°, der andere ${a}°. Wie viel ist das zusammen?`, 'Zusammen:', 90 + a, 'Zähle die beiden Winkel zusammen.', `90 + ${a} = ${90 + a}`, f(['β'])), zk('Der dritte Winkel', 'Die Winkel im Dreieck ergeben 180°. Wie gross ist β?', 'β in Grad:', c, `Ziehe ${90 + a} von 180 ab.`, `180 − ${90 + a} = ${c}`, f(['?'], [`${c}°`]))],
    }
  }
  /* Schwer: zwei Winkelhalbierende im Dreieck */
  const a = 2 * von(z, 18, 44), b = 2 * von(z, 18, 44), h1 = a / 2, h2 = b / 2, x = 180 - h1 - h2
  if (a === b || a + b > 150 || x === 90) return null
  const l = dreieckPunkte(a, b, 0, 340, 240, 34), M = schnitt(l[0], h1, l[1], 180 - h2)
  const f = (t: string[], d?: string[]): WFigur => ({ b: 340, h: 240, alt: 'Dreieck mit zwei Winkelhalbierenden', linien: [...seiten(l), { a: l[0], b: M, s: 'bunt' }, { a: l[1], b: M, s: 'bunt' }], boegen: [bogen(l[0], l[1], M, { r: 52, t: t[0], d: d?.[0], f: 'b' }), bogen(l[1], M, l[0], { r: 52, t: t[1], d: d?.[1], f: 'b' }), bogen(M, l[0], l[1], { r: 26, t: t[2], d: d?.[2], f: 'c' })], punkte: namen(l, 'ABC') })
  return {
    spiel: { art: 'wZahlen', figur: f(['', '', 'δ']), felder: [{ name: 'δ', wert: x, tipp: 'Halbiere zuerst α und β. Rechne dann im unteren Dreieck.', fehler: [{ wert: 180 - a - b, text: 'Das ist der Winkel bei C. Gefragt ist δ im unteren Dreieck.' }, { wert: h1 + h2, text: 'Das sind die beiden halben Winkel zusammen.' }] }] },
    frage: `Im Dreieck ABC hat der Winkel bei A ${a}° und der Winkel bei B ${b}°. Die blauen Linien halbieren sie. Wie gross ist δ?`, weg: `Die halben Winkel: ${h1}° und ${h2}°. δ = 180° − ${h1}° − ${h2}° = ${x}°.`,
    hinweise: ['In welchem Dreieck liegt δ?', 'Die Winkelhalbierende macht zwei gleich grosse Teile. Auch im kleinen Dreieck ergeben die Winkel 180°.', 'Rechne zuerst die beiden halben Winkel bei A und B aus.'],
    schritte: () => [zk('Bei A', `Der Winkel bei A hat ${a}°. Wie gross ist die Hälfte?`, 'Grad:', h1, `Teile ${a} durch 2.`, `${a} : 2 = ${h1}`, f(['?', '', 'δ'], [`${h1}°`, '', 'δ'])), zk('Bei B', `Der Winkel bei B hat ${b}°. Wie gross ist die Hälfte?`, 'Grad:', h2, `Teile ${b} durch 2.`, `${b} : 2 = ${h2}`, f([`${h1}°`, '?', 'δ'], [`${h1}°`, `${h2}°`, 'δ'])), zk('Das untere Dreieck', 'Im unteren Dreieck ergeben die drei Winkel 180°. Wie gross ist δ?', 'δ in Grad:', x, `Ziehe ${h1} und ${h2} von 180 ab.`, `180 − ${h1} − ${h2} = ${x}`, f([`${h1}°`, `${h2}°`, '?'], [`${h1}°`, `${h2}°`, `${x}°`]))],
  }
})
export const WINKEL6 = { 'winkel6-reihenfolge': reihenfolge, 'winkel6-erkennen': erkennen, 'winkel6-ort': schatz, 'winkel6-rechnen': rechnen }

/* ═══════ Level 7 ═══════ */
const DREIECK = 'Die zwei kürzeren Seiten müssen zusammen länger sein als die längste.'
const strich = (l: number[], t: (string | undefined)[]): WFigur => { const k = 280 / Math.max(l[0], l[1] + l[2]); return { b: 340, h: 110, alt: 'Stäbe nebeneinander', linien: [{ b: [30, 80], a: [30 + l[0] * k, 80], s: 'bunt', t: t[0] }, { a: [30, 40], b: [30 + l[1] * k, 40], t: t[1] }, { a: [30 + l[1] * k + 3, 40], b: [30 + (l[1] + l[2]) * k, 40], t: `${l[2]} cm` }], punkte: [[30, 40], [30 + l[1] * k + 1, 40], [30 + (l[1] + l[2]) * k, 40], [30, 80], [30 + l[0] * k, 80]].map(([x, y]) => ({ p: [x, y] as P })) } }
const staebe: WErzeuger = (s) => sammle<WRoh>(7100 + s, (z) => {
  if (s === 3) {
    const a = von(z, 3, 16), b = von(z, 3, 16)
    if (a <= b || a - b < 2 || b < 0.35 * a) return null
    const lo = a - b + 1, hi = a + b - 1, A: P = [60, 190], C = dorthin(A, 0, 180), B = dorthin(A, 48, (180 * b) / a)
    const f = (): WFigur => ({ b: 340, h: 230, alt: 'Zwei Seiten und eine unbekannte dritte', linien: [{ a: C, b: A, t: `${a} cm` }, { a: A, b: B, t: `${b} cm` }, { a: B, b: C, s: 'hilf', t: 'x' }], punkte: [{ p: A }, { p: B }, { p: C }] })
    return {
      spiel: { art: 'wZahlen', figur: f(), felder: [{ name: 'Kürzeste', wert: lo, einheit: 'cm', tipp: `Die kürzeste Länge und ${b} cm müssen zusammen mehr als ${a} cm sein.`, fehler: [{ wert: a - b, text: 'Dann liegen alle drei Seiten flach aufeinander. Es braucht ein wenig mehr.' }, { wert: 1, text: 'So kurz reicht es nicht bis zur anderen Seite.' }] }, { name: 'Längste', wert: hi, einheit: 'cm', tipp: `Die dritte Seite muss kürzer sein als ${a} cm und ${b} cm zusammen.`, fehler: [{ wert: a + b, text: 'Dann liegen die beiden anderen Seiten flach. Es braucht ein wenig weniger.' }] }] },
      frage: `Zwei Seiten eines Dreiecks sind ${a} cm und ${b} cm lang. Wie lang kann die dritte Seite x sein, in ganzen Zentimetern?`, weg: `x muss länger sein als ${a} − ${b} = ${a - b} und kürzer als ${a} + ${b} = ${a + b}. Also von ${lo} cm bis ${hi} cm.`,
      hinweise: ['Klappe die Seiten in Gedanken ganz auf und ganz zu. Wie weit liegen die Enden auseinander?', DREIECK, `Für die längste Seite: Wie weit reichen ${a} cm und ${b} cm zusammen?`],
      schritte: () => [zk('Ganz aufgeklappt', `Klappst du beide Seiten ganz auf, liegen sie auf einer Linie. Wie viele Zentimeter reichen ${a} cm und ${b} cm zusammen?`, 'cm:', a + b, 'Zähle beide Längen zusammen.', `${a} + ${b} = ${a + b}`, f()), zk('Etwas weniger', `Bei ${a + b} cm ist das Dreieck flach. Welche ganze Zahl kommt gerade davor?`, 'Längste Seite:', hi, 'Gesucht ist die nächste kleinere ganze Zahl.', `${a + b} − 1 = ${hi}`, f()), zk('Ganz zugeklappt', 'Klappst du die Seiten ganz zu, liegen sie aufeinander. Wie viele Zentimeter bleiben übrig?', 'cm:', a - b, `Ziehe ${b} von ${a} ab.`, `${a} − ${b} = ${a - b}`, f()), zk('Etwas mehr', `Bei ${a - b} cm ist das Dreieck wieder flach. Welche ganze Zahl kommt gerade danach?`, 'Kürzeste Seite:', lo, 'Gesucht ist die nächste grössere ganze Zahl.', `${a - b} + 1 = ${lo}`, f())],
    }
  }
  const n = s + 3, l = Array.from({ length: n }, () => von(z, 2, s === 1 ? 12 : 18))
  if (new Set(l).size < n) return null
  const alle: number[][] = []
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) alle.push([i, j, k])
  const gut = alle.filter((x) => istDreieck(x.map((i) => l[i])))
  if (gut.length < 1 || gut.length > (s === 1 ? 2 : 2)) return null
  const d = gut[0].map((i) => l[i]).sort((x, y) => y - x), schlecht = alle.find((x) => !istDreieck(x.map((i) => l[i])))!.map((i) => l[i]).sort((x, y) => y - x)
  return {
    spiel: { art: 'wStaebe', laengen: l, loesung: gut[0] }, frage: 'Aus welchen drei Stäben kannst du ein Dreieck legen? Wähle sie aus.', weg: `Zum Beispiel ${d[2]} cm, ${d[1]} cm und ${d[0]} cm: ${d[2]} + ${d[1]} = ${d[1] + d[2]}, das ist mehr als ${d[0]}.`,
    hinweise: ['Lege den längsten Stab hin. Reichen die beiden anderen, um sich zu treffen?', DREIECK, 'Probiere zuerst drei Stäbe, die fast gleich lang sind.'],
    schritte: () => [zk('Reicht es?', `Du nimmst ${schlecht[0]} cm, ${schlecht[1]} cm und ${schlecht[2]} cm. Wie lang sind die zwei kürzeren zusammen?`, 'cm:', schlecht[1] + schlecht[2], 'Zähle die beiden kürzeren Längen zusammen.', `${schlecht[1]} + ${schlecht[2]} = ${schlecht[1] + schlecht[2]}`, strich(schlecht, [`${schlecht[0]} cm`, `${schlecht[1]} cm`])), wk('Der Vergleich', `Die zwei kürzeren sind zusammen ${schlecht[1] + schlecht[2]} cm, der längste ist ${schlecht[0]} cm. Gibt es ein Dreieck?`, ['ja', 'nein'], 'nein', 'Die zwei kürzeren müssen länger sein als der längste, sonst treffen sie sich nicht.', 'Es gibt kein Dreieck. Die kürzeren Stäbe sind zusammen nicht länger als der längste.', strich(schlecht, [`${schlecht[0]} cm`, `${schlecht[1]} cm`]))],
  }
})

/* ---------- Wie viele Dreiecke gibt es? ---------- */
type Angabe = { text: string; art: 0 | 1 | 2; grund: string }
function angabe(z: Zufall, art: 0 | 1 | 2, s: number): Angabe | null {
  const w = (a: number, b: number) => inSchritten(z, a, b, 5)
  if (art === 0) {
    const k = von(z, 0, s === 1 ? 0 : s === 2 ? 2 : 3)
    if (k === 0) { const l = [von(z, 3, 12), von(z, 3, 12), von(z, 3, 12)]; return istDreieck(l) ? { text: `a = ${l[0]} cm, b = ${l[1]} cm, c = ${l[2]} cm`, art, grund: 'Drei Seiten legen das Dreieck fest, wenn sie sich treffen.' } : null }
    if (k === 1) return { text: `b = ${von(z, 3, 10)} cm, c = ${von(z, 3, 10)} cm, α = ${w(30, 140)}°`, art, grund: 'Zwei Seiten und der Winkel dazwischen legen das Dreieck fest.' }
    if (k === 2) { const [a, b] = [w(25, 90), w(25, 85)]; return { text: `c = ${von(z, 3, 10)} cm, α = ${a}°, β = ${b}°`, art, grund: 'Eine Seite und die Winkel an ihren beiden Enden legen das Dreieck fest.' } }
    const c = von(z, 3, 7), a = c + von(z, 1, 5); return { text: `a = ${a} cm, c = ${c} cm, α = ${w(40, 110)}°`, art, grund: 'Der Winkel liegt der längeren Seite gegenüber. Dann gibt es nur ein Dreieck.' }
  }
  if (art === 1) {
    if (s === 3 && z() < 0.5) { const c = 2 * von(z, 3, 6); return { text: `a = ${c - von(z, 1, c / 2 - 1)} cm, c = ${c} cm, α = 30°`, art, grund: 'Der Winkel liegt der kürzeren Seite gegenüber. Der Kreis trifft den Schenkel zweimal.' } }
    const a = w(30, 100), b = w(30, 100), c = 180 - a - b; return c < 20 ? null : { text: `α = ${a}°, β = ${b}°, γ = ${c}°`, art, grund: 'Drei Winkel sagen nichts über die Grösse. Es gibt kleine und grosse Dreiecke.' }
  }
  if (s > 1 && z() < 0.5) { const a = w(90, 130), b = w(60, 110); return a + b < 180 ? null : { text: `c = ${von(z, 3, 10)} cm, α = ${a}°, β = ${b}°`, art, grund: 'Die beiden Winkel haben zusammen schon 180° oder mehr. Für den dritten bleibt nichts.' } }
  if (s === 3 && z() < 0.5) { const c = 2 * von(z, 4, 6); return { text: `a = ${von(z, 1, c / 2 - 1)} cm, c = ${c} cm, α = 30°`, art, grund: 'Die Seite a ist zu kurz. Sie reicht nicht bis zum anderen Schenkel.' } }
  const l = [von(z, 2, 5), von(z, 2, 6), von(z, 8, 16)]; return l[0] + l[1] <= l[2] ? { text: `a = ${l[0]} cm, b = ${l[2]} cm, c = ${l[1]} cm`, art, grund: 'Die zwei kürzeren Seiten treffen sich nicht. Zusammen sind sie nicht länger als die längste.' } : null
}
/** «a = 5 cm» bleibt beim Umbrechen zusammen */
const fest = (t: string) => t.replace(/ (?=[=\dc])/g, (m, i: number) => (t[i - 1] === ',' ? m : '\u00a0'))
const eindeutig: WErzeuger = (s) => sammle<WRoh>(7200 + s, (z) => {
  const koerbe = s === 1 ? ['genau ein Dreieck', 'kein Dreieck'] : ['genau ein Dreieck', 'mehrere Dreiecke', 'kein Dreieck'], n = s + 3 > 5 ? 5 : s + 3
  const arten = mische(z, s === 1 ? [0, 2, eins(z, [0, 2]), 0] : [0, 1, 2, ...Array.from({ length: n - 3 }, () => eins(z, [0, 1, 2]))]) as (0 | 1 | 2)[]
  const l = arten.map((a) => angabe(z, a, s))
  if (l.some((x) => !x) || new Set(l.map((x) => x!.text)).size < l.length) return null
  const k = l as Angabe[], korb = (a: number) => (s === 1 ? (a === 2 ? 1 : 0) : a), b = k.find((x) => x.art === 2)!, m = s === 1 ? k.find((x) => x.art === 0)! : k.find((x) => x.art === 1)!
  const tipp = (x: Angabe) => (x.text.includes('α') && x.text.includes('β') && x.text.includes('γ') ? 'Sagt die Karte etwas darüber, wie gross das Dreieck ist?' : !x.text.includes('α') ? 'Vergleiche die zwei kürzeren Seiten mit der längsten.' : x.text.includes('β') ? 'Wie viele Grad bleiben für den dritten Winkel?' : 'Skizziere das Dreieck und beginne mit dem Winkel.')
  return {
    spiel: { art: 'wSortieren', karten: k.map((x) => ({ text: fest(x.text) })), koerbe, richtig: k.map((x) => korb(x.art)), tipps: k.map(tipp) },
    frage: 'Wie viele verschiedene Dreiecke kannst du mit diesen Angaben zeichnen? Sortiere die Karten.', weg: [...new Set(k.filter((x) => x.art).map((x) => x.grund))].join(' '),
    hinweise: ['Skizziere jedes Dreieck kurz. Treffen sich die Linien?', s === 1 ? DREIECK : 'Drei Winkel allein legen die Grösse nicht fest. Ohne Treffpunkt der Seiten gibt es kein Dreieck.', s === 1 ? 'Zähle bei jeder Karte die zwei kleineren Zahlen zusammen.' : 'Suche zuerst die Karten, die unmöglich sind: Die Seiten sind zu kurz oder die Winkel zu gross.'],
    schritte: () => [b, m].map((x, i) => wk(i ? 'Noch eine Karte' : 'Eine Karte', `Auf der Karte steht: ${x.text}. Was gilt?`, koerbe, koerbe[korb(x.art)], tipp(x), x.grund)),
  }
})

/* ---------- Mittelpunkt finden ---------- */
const kreisMitte: WErzeuger = (s) => sammle<WRoh>(7300 + s, (z, i) => {
  const b = 10, h = 7
  if (s === 3 && i % 2) {
    const [kx, ky, r] = eins(z, [[3, 4, 1], [4, 3, 1], [6, 8, 2], [8, 6, 2]] as const)
    if (ky > h) return null
    const fx = eins(z, [1, -1]), fy = eins(z, [1, -1]), A: P = [von(z, 0, b), von(z, 0, h)], B: P = [A[0] + fx * kx, A[1]], C: P = [A[0], A[1] + fy * ky]
    if ([B, C].some((p) => p[0] < 0 || p[0] > b || p[1] < 0 || p[1] > h)) return null
    const M: P = [A[0] + fx * r, A[1] + fy * r], t = eins(z, OHNE_M), px = (p: P): P => [20 + 30 * p[0], 20 + 30 * p[1]], l = [A, B, C].map(px)
    return {
      spiel: { art: 'wPunkt', b, h, fest: [A, B, C].map((p, k) => ({ p, t: t[k] })), name: 'M', start: [5, 3], soll: [{ art: 'inkreis', ziel: M }], loesung: M, zeige: 'inkreis', ecken: true, tipp: '' },
      frage: `Setze M so, dass der Kreis alle drei Seiten des Dreiecks ${t} berührt.`, weg: 'M ist der Mittelpunkt des Inkreises. Dort schneiden sich die Winkelhalbierenden.',
      hinweise: ['Von welchen Linien soll M überall gleich weit entfernt sein?', 'Der Mittelpunkt des Inkreises liegt auf allen Winkelhalbierenden.', 'Beginne beim rechten Winkel. Die Winkelhalbierende geht dort schräg durch die Ecken der Kästchen.'],
      schritte: () => [wk('Welche Linien?', 'M soll von allen drei Seiten gleich weit entfernt sein. Welche Linien helfen dir?', ['die Winkelhalbierenden', 'die Mittelsenkrechten', 'die Seiten'], 'die Winkelhalbierenden', 'Punkte auf dieser Linie sind von zwei Schenkeln gleich weit entfernt.', 'Die Winkelhalbierenden schneiden sich im Mittelpunkt des Inkreises.', { b: 340, h: 250, alt: 'Dreieck', linien: [...seiten(l), ...l.map((p): WLinie => ({ a: p, b: px(M), s: 'bunt', neu: true }))], punkte: namen(l, t) })],
    }
  }
  const M: P = [von(z, 2, 8), von(z, 2, 5)], q = eins(z, [5, 8, 10, 13, 25]), kreis: P[] = []
  for (let x = 0; x <= b; x++) for (let y = 0; y <= h; y++) if ((x - M[0]) ** 2 + (y - M[1]) ** 2 === q) kreis.push([x, y])
  if (kreis.length < 4) return null
  const [A, B, C] = mische(z, kreis), waag = (p: P, r: P) => p[0] === r[0] || p[1] === r[1]
  const anzahl = [waag(A, B), waag(B, C), waag(A, C)].filter(Boolean).length
  if (s === 1 ? anzahl < 2 : s === 2 ? anzahl !== 1 : anzahl > 0) return null
  if (s === 1 && q === 13) return null
  if (Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) < 4) return null
  const t = eins(z, OHNE_M), px = (p: P): P => [20 + 30 * p[0], 20 + 30 * p[1]], l = [A, B, C].map(px)
  const ms = [[0, 1], [1, 2]].map(([x, y]) => quer(mitte(l[x], l[y]), richtung(l[x], l[y]) + 90, 340, 250, { s: 'bunt', neu: true }))
  return {
    spiel: { art: 'wPunkt', b, h, fest: [A, B, C].map((p, k) => ({ p, t: t[k] })), name: 'M', start: [5, 3], soll: [{ art: 'gleichweit', punkte: [A, B, C] }], loesung: M, zeige: s === 3 ? 'nichts' : 'umkreis', ecken: true, tipp: '' },
    frage: s === 3 ? `Setze M in die Mitte des Kreises, der durch alle drei Ecken von ${t} geht.` : `Setze M so, dass der Kreis durch alle drei Ecken von ${t} geht.`, weg: 'M ist der Mittelpunkt des Umkreises. Dort schneiden sich die Mittelsenkrechten der Seiten.',
    hinweise: ['Wie weit muss M von jeder Ecke entfernt sein?', 'Der Mittelpunkt des Umkreises liegt auf den Mittelsenkrechten aller Seiten.', anzahl ? 'Beginne mit einer Seite, die auf einer Gitterlinie liegt. Suche ihre Mitte.' : 'Probiere einen Punkt und zähle die Kästchen zu jeder Ecke.'],
    schritte: () => [wk('Welche Linien?', 'M soll von allen drei Ecken gleich weit entfernt sein. Welche Linien helfen dir?', ['die Mittelsenkrechten', 'die Winkelhalbierenden', 'die Seiten'], 'die Mittelsenkrechten', 'Punkte auf dieser Linie sind von zwei Ecken gleich weit entfernt.', 'Die Mittelsenkrechten schneiden sich im Mittelpunkt des Umkreises.', { b: 340, h: 250, alt: 'Dreieck', linien: [...seiten(l), ...ms], punkte: namen(l, t) })],
  }
})

/* ---------- Thaleskreis ---------- */
const thales: WErzeuger = (s) => sammle<WRoh>(7400 + s, (z, i) => {
  const a = s === 1 ? von(z, 20, 70) : von(z, 18, 72), b = 90 - a
  if (a === 45) return null
  const M: P = [170, 150], r = 118, A = dorthin(M, 180, r), B = dorthin(M, 0, r), C = dorthin(M, 2 * a, r), l: P[] = [A, B, C]
  const f = (t: (string | undefined)[], d?: (string | undefined)[], radius = false, mt?: string, md?: string): WFigur => ({ b: 340, h: 185, alt: 'Dreieck im Halbkreis', kreise: [{ p: M, r, teil: [0, 180] }], linien: [...seiten(l), ...(radius ? [{ a: M, b: C, s: 'bunt' as const }] : [])], boegen: [...(t[0] ? [ecke(l, 0, { t: t[0], d: d?.[0], r: 38, f: /\d/.test(t[0]) ? 'a' : 'b' })] : []), ...(t[1] ? [ecke(l, 1, { t: t[1], d: d?.[1], r: 38, f: /\d/.test(t[1]) ? 'a' : 'b' })] : []), ...(t[2] ? [ecke(l, 2, { t: t[2], d: d?.[2], r: 32, f: 'c' })] : []), ...(mt ? [bogen(M, A, C, { t: mt, d: md, r: 24, f: 'b' })] : [])], punkte: [...namen(l, 'ABC').map((p, k) => ({ ...p, w: [200, -20, 90][k] })), { p: M, t: 'M', w: 270 }] })
  const THALES = 'Liegt C auf dem Kreis mit dem Durchmesser AB, dann ist der Winkel bei C immer 90°.'
  const thalesSchritt = (t: (string | undefined)[], d: (string | undefined)[], radius = false) => wk('Der Winkel bei C', 'C liegt auf dem Halbkreis über AB. Wie gross ist der ganze Winkel bei C?', ['60°', '90°', '180°'], '90°', 'Das sagt der Satz von Thales. Sieht die Ecke bei C aus wie die Ecke eines Blatts?', THALES, f(t, d, radius))
  if (s === 1 || (s === 2 && i % 2 === 0)) {
    const beiA = z() < 0.5, [g, x] = beiA ? [a, b] : [b, a], N = beiA ? 'β' : 'α', t = beiA ? [`${a}°`, 'β', 'γ'] : ['α', `${b}°`, 'γ']
    const dd = beiA ? [`${a}°`, `${b}°`, '90°'] : [`${a}°`, `${b}°`, '90°'], ohne = beiA ? [`${a}°`, 'β', '90°'] : ['α', `${b}°`, '90°'], frag = beiA ? [`${a}°`, '?', '90°'] : ['?', `${b}°`, '90°']
    return {
      spiel: { art: 'wZahlen', figur: f(s === 1 ? t : [t[0], t[1], undefined]), felder: [...(s === 1 ? [{ name: 'γ', wert: 90, tipp: 'C liegt auf dem Kreis mit dem Durchmesser AB. Denke an Thales.' }] : []), { name: N, wert: x, tipp: 'Die drei Winkel im Dreieck ergeben zusammen 180°. Bei C ist ein besonderer Winkel.', fehler: [{ wert: g, text: 'Dieses Dreieck ist nicht gleichschenklig. Die beiden Winkel sind verschieden.' }, { wert: 180 - g, text: 'Auch der Winkel bei C zählt mit.' }] }] },
      frage: s === 1 ? `C liegt auf dem Halbkreis über AB. Wie gross sind γ und ${N}?` : `C liegt auf dem Halbkreis über AB. Wie gross ist ${N}?`, weg: `Nach Thales ist der Winkel bei C 90°. ${N} = 180° − 90° − ${g}° = ${x}°.`,
      hinweise: ['Was ist besonders, wenn C auf dem Halbkreis über AB liegt?', THALES.replace(' 90°', ' ein rechter'), 'Zähle den Winkel bei C und den bekannten Winkel zusammen.'],
      schritte: () => [thalesSchritt(t, ohne), zk('Der dritte Winkel', `Bei C sind es 90°, ein anderer Winkel hat ${g}°. Wie gross ist ${N}?`, `${N} in Grad:`, x, `Ziehe 90 und ${g} von 180 ab.`, `180 − 90 − ${g} = ${x}`, f(frag, dd))],
    }
  }
  const mw = 180 - 2 * a
  if (s === 2) return {
    spiel: { art: 'wZahlen', figur: f([`${a}°`, undefined, undefined], undefined, true, 'δ'), felder: [{ name: 'δ', wert: mw, tipp: 'MA und MC sind Radien, also gleich lang. Das Dreieck AMC ist gleichschenklig.', fehler: [{ wert: 180 - a, text: 'Im Dreieck AMC gibt es zwei gleich grosse Basiswinkel. Ziehe beide ab.' }, { wert: 2 * a, text: 'So gross sind die beiden Basiswinkel zusammen.' }] }] },
    frage: 'C liegt auf dem Halbkreis um M. Wie gross ist der Winkel δ im Dreieck AMC?', weg: `MA und MC sind gleich lang. Die Basiswinkel haben je ${a}°: δ = 180° − 2 ⋅ ${a}° = ${mw}°.`,
    hinweise: ['Welche Strecken im Bild sind gleich lang?', 'Alle Radien sind gleich lang. Im gleichschenkligen Dreieck sind die Basiswinkel gleich gross.', 'Der Winkel bei C im Dreieck AMC ist gleich gross wie der bei A.'],
    schritte: () => [wk('Gleich lang', 'Welche zwei Strecken sind sicher gleich lang?', ['MA und MC', 'AC und BC', 'AM und AC'], 'MA und MC', 'Suche die Strecken vom Mittelpunkt zum Kreis.', 'MA und MC sind Radien. Das Dreieck AMC ist also gleichschenklig.', f([`${a}°`, undefined, undefined], undefined, true, 'δ')), zk('Die Basiswinkel', `Die beiden Basiswinkel haben je ${a}°. Wie viel ist das zusammen?`, 'Zusammen:', 2 * a, `Rechne zweimal ${a}.`, `2 ⋅ ${a} = ${2 * a}`, f([`${a}°`, undefined, undefined], undefined, true, 'δ')), zk('Der Winkel bei M', 'Alle drei Winkel im Dreieck AMC ergeben 180°. Wie gross ist δ?', 'δ in Grad:', mw, `Ziehe ${2 * a} von 180 ab.`, `180 − ${2 * a} = ${mw}`, f([`${a}°`, undefined, undefined], undefined, true, '?', `${mw}°`))],
  }
  /* Schwer: der Winkel bei M ist gegeben */
  const n = `${mw}°`
  return {
    spiel: { art: 'wZahlen', figur: f(['α', 'β', undefined], undefined, true, n), felder: [{ name: 'α', wert: a, tipp: 'Das Dreieck AMC ist gleichschenklig, denn MA und MC sind Radien.', fehler: [{ wert: 2 * a, text: 'So gross sind die beiden Basiswinkel zusammen.' }, { wert: mw, text: 'Die gleich langen Seiten treffen sich bei M. Die gleich grossen Winkel liegen bei A und C.' }] }, { name: 'β', wert: b, tipp: 'Im grossen Dreieck ABC ist der Winkel bei C ein rechter Winkel.', fehler: [{ wert: a, text: 'A und B haben nicht den gleichen Winkel. Denke an Thales.' }] }] },
    frage: `C liegt auf dem Halbkreis um M. Der Winkel AMC hat ${n}. Wie gross sind α und β?`, weg: `Dreieck AMC ist gleichschenklig: α = (180° − ${mw}°) : 2 = ${a}°. Nach Thales ist bei C ein rechter Winkel: β = 180° − 90° − ${a}° = ${b}°.`,
    hinweise: ['Welche Strecken im Bild sind gleich lang?', 'MA und MC sind Radien. Und C liegt auf dem Thaleskreis über AB.', `Beginne im Dreieck AMC: Rechne 180° − ${mw}°.`],
    schritte: () => [zk('Dreieck AMC', `MA und MC sind Radien, also gleich lang. Der Winkel bei M hat ${mw}°. Wie viele Grad bleiben für die beiden Basiswinkel?`, 'Zusammen:', 2 * a, `Ziehe ${mw} von 180 ab.`, `180 − ${mw} = ${2 * a}`, f(['α', 'β', undefined], undefined, true, n)), zk('Halbieren', 'Die beiden Basiswinkel sind gleich gross. Wie gross ist α?', 'α in Grad:', a, `Teile ${2 * a} durch 2.`, `${2 * a} : 2 = ${a}`, f(['?', 'β', undefined], [`${a}°`, 'β', undefined], true, n)), thalesSchritt([`${a}°`, 'β', undefined], [`${a}°`, 'β', undefined], true), zk('Das grosse Dreieck', `Im Dreieck ABC kennst du 90° und ${a}°. Wie gross ist β?`, 'β in Grad:', b, `Ziehe 90 und ${a} von 180 ab.`, `180 − 90 − ${a} = ${b}`, f([`${a}°`, '?', undefined], [`${a}°`, `${b}°`, undefined], true, n))],
  }
})
export const WINKEL7 = { 'winkel7-staebe': staebe, 'winkel7-anzahl': eindeutig, 'winkel7-kreismitte': kreisMitte, 'winkel7-thales': thales }
