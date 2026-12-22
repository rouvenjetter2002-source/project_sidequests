/* Winkel, Level 5: Stufen- und Wechselwinkel an Parallelen, gleichschenklige und rechtwinklige Dreiecke. */
import { von } from './grundStufe1'
import { sammle, eins, inSchritten, wk, zk, type WErzeuger, type WRoh } from './winkelBau'
import { bogen, dorthin, dreieckPunkte, ecke, gerade, namen, quer, type P, type WBogen, type WFarbe, type WFigur } from './winkelFigur'
import { loesungenPunkt, type WBedingung, type WinkelSpiel } from './winkelSpiel'

/** Zwei (oder drei) Parallelen und eine Gerade, die sie schneidet. Winkel 0 bis 3 am ersten Schnittpunkt, 4 bis 7 am zweiten … */
function parallelen(a: number, neigung: number, t: (string | undefined)[], x: { d?: (string | undefined)[]; f?: (WFarbe | undefined)[]; n?: number; neu?: number[]; nur?: number[] } = {}): WFigur {
  const n = x.n ?? 2, m: P = [170, n === 2 ? 135 : 155], d = n === 2 ? 96 : 92, w = neigung + a
  /* Abstand entlang der schneidenden Geraden */
  const l = d / Math.sin((a * Math.PI) / 180), S = Array.from({ length: n }, (_, i) => dorthin(m, w, ((n - 1) / 2 - i) * l))
  const boegen: WBogen[] = [], H = n === 2 ? 270 : 310
  S.forEach((s, i) => { for (let k = 0; k < 4; k++) { const nr = 4 * i + k; if (x.nur && !x.nur.includes(nr)) continue; const v = [neigung, w, neigung + 180, w + 180][k]; boegen.push({ x: s[0], y: s[1], von: v, bis: v + (k % 2 ? 180 - a : a), r: k % 2 ? 36 : 31, t: t[nr], d: x.d?.[nr], f: x.f?.[nr] ?? 'a', ...(x.neu?.includes(nr) ? { neu: true } : {}) }) } })
  return { b: 340, h: H, alt: `${n === 2 ? 'Zwei' : 'Drei'} Parallelen und eine Gerade, die sie schneidet`, linien: [...S.map((s) => quer(s, neigung, 340, H)), quer(m, w, 340, H)], boegen, punkte: S.map((p) => ({ p })) }
}
const NUR = (nr: number, t: string, n = 8) => Array.from({ length: n }, (_, i) => (i === nr ? t : undefined))
const STUFE = 'Stufenwinkel liegen an beiden Parallelen an der gleichen Stelle. Sie sind gleich gross.'
const WECHSEL = 'Wechselwinkel liegen auf verschiedenen Seiten der schneidenden Geraden, wie in einem Z. Sie sind gleich gross.'

const gleiche: WErzeuger = (s) => sammle<WRoh>(5100 + s, (z, i) => {
  const a = eins(z, [50, 55, 60, 65, 70, 110, 115, 120, 125, 130]), neigung = inSchritten(z, -20, 20, 5), drei = s === 3 && i % 2 === 0, n = drei ? 3 : 2
  const m = von(z, 0, 4 * n - 1), oben = Math.floor(m / 4), k = m % 4, alle = Array.from({ length: 4 * n }, (_, x) => x)
  const figur = parallelen(a, neigung, NUR(m, 'α', 4 * n), { n, f: alle.map((x) => (x === m ? 'b' : 'a')) }), ziele = alle.filter((x) => x !== m)
  const zeig = (l: number[]) => parallelen(a, neigung, NUR(m, 'α', 4 * n), { n, f: alle.map((x) => (x === m ? 'b' : 'a')), nur: [m, ...l], neu: l })
  if (s === 1) {
    const stufe = i % 2 === 0, r = 4 * (1 - oben) + (stufe ? k : (k + 2) % 4)
    return {
      spiel: { art: 'wTippen', figur, was: 'winkel', ziele, richtig: [[r]], zuWenig: 'Tippe genau einen Winkel an.', falsch: stufe ? 'Dieser Winkel liegt an einer anderen Stelle als α.' : 'Dieser Winkel ist kein Wechselwinkel von α. Suche an der anderen Parallelen das Z.' },
      frage: `Die zwei Geraden sind parallel. Tippe auf den ${stufe ? 'Stufenwinkel' : 'Wechselwinkel'} von α.`, weg: stufe ? STUFE : WECHSEL,
      hinweise: ['Der gesuchte Winkel liegt an der anderen Parallelen. Wo genau?', stufe ? 'Stufenwinkel liegen an beiden Parallelen an der gleichen Stelle, wie Stufen einer Treppe.' : 'Wechselwinkel liegen auf verschiedenen Seiten der schneidenden Geraden.', stufe ? 'Schiebe α in Gedanken der schneidenden Geraden entlang bis zur anderen Parallelen.' : 'Suche zuerst den Stufenwinkel. Der Wechselwinkel liegt diesem genau gegenüber.'],
      schritte: () => [wk('Verschieben', 'Schiebe α der schneidenden Geraden entlang bis zur anderen Parallelen. Was gilt für den neuen Winkel?', ['Er ist gleich gross.', 'Er ist grösser.', 'Er ist kleiner.'], 'Er ist gleich gross.', 'Die Geraden sind parallel. Sie haben die gleiche Richtung.', STUFE, zeig([4 * (1 - oben) + k])), ...(stufe ? [] : [wk('Gegenüber', 'Der Wechselwinkel liegt dem Stufenwinkel genau gegenüber. Wie heissen Winkel, die sich gegenüberliegen?', ['Nebenwinkel', 'Scheitelwinkel', 'Stufenwinkel'], 'Scheitelwinkel', 'Nebenwinkel liegen nebeneinander.', 'Scheitelwinkel sind gleich gross. Darum ist auch der Wechselwinkel so gross wie α.', zeig([4 * (1 - oben) + (k + 2) % 4]))])],
    }
  }
  const erg = s === 3 && !drei, r = alle.filter((x) => x !== m && (x % 2 === k % 2) !== erg), anzahl = r.length
  return {
    spiel: { art: 'wTippen', figur, was: 'winkel', ziele, richtig: [r], zuWenig: 'Es gibt noch mehr davon. Schau bei jeder Parallelen nach.', falsch: erg ? 'Dieser Winkel ist gleich gross wie α. Er ergibt mit α nicht immer 180°.' : 'Dieser Winkel ist ein Nebenwinkel von einem, der so gross ist wie α.' },
    frage: erg ? 'Die zwei Geraden sind parallel. Tippe auf alle Winkel, die zusammen mit α genau 180° ergeben.' : `Die ${n === 2 ? 'zwei' : 'drei'} Geraden sind parallel. Tippe auf alle Winkel, die gleich gross sind wie α.`,
    weg: erg ? 'Das sind die Nebenwinkel von α und ihre Stufenwinkel an der anderen Parallelen: insgesamt 4.' : `Das sind der Scheitelwinkel von α und bei jeder anderen Parallelen der Stufen- und der Wechselwinkel: insgesamt ${anzahl}.`,
    hinweise: [erg ? 'Welche Winkel an derselben Kreuzung ergeben mit α eine gerade Linie?' : 'Welcher Winkel an derselben Kreuzung ist gleich gross wie α?', 'An jeder Parallelen kommen genau die gleichen Winkel vor.', erg ? 'Suche zuerst die beiden Nebenwinkel von α. Schiebe sie dann zur anderen Parallelen.' : 'Suche zuerst den Scheitelwinkel von α. Schiebe dann beide zur nächsten Parallelen.'],
    schritte: () => [erg ? wk('An derselben Kreuzung', 'Was bildet α mit seinem Nebenwinkel?', ['einen rechten Winkel', 'eine gerade Linie', 'eine ganze Drehung'], 'eine gerade Linie', 'Schau, wie die beiden Winkel nebeneinander liegen.', 'Nebenwinkel ergeben zusammen 180°. Links und rechts von α liegt je einer.', zeig([4 * oben + (k + 1) % 4, 4 * oben + (k + 3) % 4])) : wk('An derselben Kreuzung', 'Welcher Winkel an derselben Kreuzung ist gleich gross wie α?', ['der Winkel daneben', 'der Winkel gegenüber', 'keiner'], 'der Winkel gegenüber', 'Denke an die Scheitelwinkel.', 'Der Scheitelwinkel ist gleich gross.', zeig([4 * oben + (k + 2) % 4])), wk('An den anderen Parallelen', 'Wie sehen die Winkel an einer anderen Parallelen aus?', ['genau gleich', 'alle etwas grösser', 'alle etwas kleiner'], 'genau gleich', 'Schiebe die ganze Kreuzung in Gedanken der schneidenden Geraden entlang.', 'Stufenwinkel sind gleich gross. Alles wiederholt sich.', zeig(r))],
  }
})

const parRechnen: WErzeuger = (s) => sammle<WRoh>(5200 + s, (z) => {
  if (s === 3) {
    const a = von(z, 38, 75), b = von(z, 38, 75), c = 180 - a - b
    if (a === b || c < 35 || c === a || c === b) return null
    const [A, B, C0] = dreieckPunkte(a, b, 0, 300, 250, 46), C: P = C0
    const f = (t: string[], d?: string[]): WFigur => {
      const l: P[] = [A, B, C], q = [ecke(l, 0, { t: t[0], d: d?.[0], f: 'b', r: 34 }), ecke(l, 1, { t: t[1], d: d?.[1], f: 'b', r: 34 }), ecke(l, 2, { t: t[2], d: d?.[2], f: 'c', r: 34 })]
      return { b: 340, h: 250, alt: 'Dreieck zwischen zwei Parallelen', linien: [gerade([170, A[1]], 0, 155), gerade([170, C[1]], 0, 155), { a: A, b: C }, { a: B, b: C }], boegen: [...q, { x: C[0], y: C[1], von: 180, bis: 180 + a, r: 30, t: `${a}°` }, { x: C[0], y: C[1], von: 360 - b, bis: 360, r: 30, t: `${b}°` }], punkte: l.map((p) => ({ p })) }
    }
    const t = ['α', 'β', 'γ']
    return {
      spiel: { art: 'wZahlen', figur: f(t), felder: [{ name: 'α', wert: a, tipp: 'Suche oben den Winkel, der mit α ein Z bildet.', fehler: [{ wert: b, text: 'Dieser Winkel gehört zur anderen Seite. Fahre dem Z nach.' }] }, { name: 'β', wert: b, tipp: 'Suche oben den Winkel, der mit β ein Z bildet.' }, { name: 'γ', wert: c, tipp: 'Oben bilden drei Winkel nebeneinander eine gerade Linie.', fehler: [{ wert: a + b, text: 'Das ist die Summe der beiden anderen Winkel.' }] }] },
      frage: 'Die zwei waagrechten Geraden sind parallel. Wie gross sind α, β und γ?', weg: `Wechselwinkel sind gleich gross: α = ${a}° und β = ${b}°. Oben: γ = 180° − ${a}° − ${b}° = ${c}°.`,
      hinweise: ['Wo siehst du ein Z zwischen den Parallelen?', 'Wechselwinkel an Parallelen sind gleich gross. Winkel an einer Geraden ergeben 180°.', 'Fahre von α aus der linken Dreiecksseite nach bis zur oberen Geraden.'],
      schritte: () => [wk('Das Z links', 'Welcher Winkel oben bildet mit α ein Z?', [`${a}°`, `${b}°`, 'γ'], `${a}°`, 'Fahre der linken Seite des Dreiecks nach oben.', WECHSEL, f(t, [`${a}°`, 'β', 'γ'])), wk('Das Z rechts', 'Und welcher Winkel oben bildet mit β ein Z?', [`${a}°`, `${b}°`, 'γ'], `${b}°`, 'Fahre der rechten Seite des Dreiecks nach oben.', 'Auch β und sein Wechselwinkel sind gleich gross.', f([`${a}°`, 'β', 'γ'], [`${a}°`, `${b}°`, 'γ'])), zk('An der oberen Geraden', `${a}°, γ und ${b}° bilden oben eine gerade Linie. Wie gross ist γ?`, 'γ in Grad:', c, `Ziehe ${a} und ${b} von 180 ab.`, `180 − ${a} − ${b} = ${c}`, f([`${a}°`, `${b}°`, '?'], [`${a}°`, `${b}°`, `${c}°`]))],
    }
  }
  const a = s === 1 ? inSchritten(z, 45, 135, 5) : von(z, 42, 138), neigung = s === 1 ? 0 : inSchritten(z, -20, 20, 5)
  if (Math.abs(a - 90) < 8) return null
  const m = von(z, 0, 3), oben = von(z, 0, 1), g = m % 2 ? 180 - a : a, x = 180 - g, basis = 4 * oben + m
  const plaetze = s === 1 ? [4 * (1 - oben) + m, 4 * (1 - oben) + ((m + 1) % 4)] : [4 * (1 - oben) + ((m + 1) % 4), 4 * (1 - oben) + ((m + 2) % 4), 4 * oben + ((m + 3) % 4)]
  const werte = plaetze.map((p) => (p % 2 === m % 2 ? g : x)), N = ['α', 'β', 'γ'].slice(0, plaetze.length)
  const f = (nam: string[], d?: string[]) => { const t = NUR(basis, `${g}°`), dd: (string | undefined)[] = [...t]; plaetze.forEach((p, i) => { t[p] = nam[i]; dd[p] = d?.[i] ?? nam[i] }); return parallelen(a, neigung, t, { d: d ? dd : undefined, nur: [basis, ...plaetze], f: Array.from({ length: 8 }, (_, i) => (i === basis ? 'a' : 'b')) }) }
  const tipp = (p: number) => (Math.floor(p / 4) === oben ? 'Dieser Winkel und der bekannte sind Nebenwinkel.' : p % 4 === m ? 'Dieser Winkel und der bekannte sind Stufenwinkel.' : p % 2 === m % 2 ? 'Dieser Winkel und der bekannte sind Wechselwinkel.' : 'Suche zuerst den Stufenwinkel des bekannten Winkels. Daneben liegt der gesuchte.')
  const falsch = (w: number) => [{ wert: w === g ? x : g, text: w === g ? 'Diese beiden Winkel sind gleich gross.' : 'Diese beiden Winkel sind nicht gleich gross. Zusammen ergeben sie 180°.' }]
  const gleichNr = plaetze.findIndex((p) => p % 2 === m % 2), ergNr = plaetze.findIndex((p) => p % 2 !== m % 2)
  const halb = N.map((n, i) => (i === gleichNr ? `${g}°` : n))
  return {
    spiel: { art: 'wZahlen', figur: f(N), felder: plaetze.map((p, i) => ({ name: N[i], wert: werte[i], tipp: tipp(p), fehler: falsch(werte[i]) })) },
    frage: `Die zwei ${neigung ? '' : 'waagrechten '}Geraden sind parallel. Wie gross sind ${s === 1 ? 'α und β' : 'α, β und γ'}?`, weg: `${s === 1 ? 'Stufenwinkel' : 'Wechselwinkel'} sind gleich gross: ${N[gleichNr]} = ${g}°. ${s === 1 ? 'Der Nebenwinkel hat' : 'Die anderen haben'} 180° − ${g}° = ${x}°.`,
    hinweise: ['Welche Winkel sind sicher gleich gross wie der bekannte?', 'Stufenwinkel und Wechselwinkel an Parallelen sind gleich gross. Nebenwinkel ergeben zusammen 180°.', `Schiebe den bekannten Winkel in Gedanken zur anderen Parallelen.`],
    schritte: () => [wk('Gleich gross', `Der bekannte Winkel hat ${g}°. Welcher Winkel ist gleich gross?`, N, N[gleichNr], s === 1 ? 'Er liegt an der anderen Parallelen an der gleichen Stelle.' : 'Er bildet mit dem bekannten Winkel ein Z.', s === 1 ? STUFE : WECHSEL, f(N, halb)), zk('Der Nebenwinkel', `${N[ergNr]} liegt neben einem Winkel von ${g}°. Zusammen bilden sie eine gerade Linie. Wie gross ist ${N[ergNr]}?`, `${N[ergNr]} in Grad:`, x, `Ziehe ${g} von 180 ab.`, `180 − ${g} = ${x}`, f(halb.map((n, i) => (i === ergNr ? '?' : n)), halb.map((n, i) => (i === gleichNr ? n : `${x}°`))))],
  }
})

/* ---------- Gleichschenklige Dreiecke ---------- */
const gleichschenklig: WErzeuger = (s) => sammle<WRoh>(5300 + s, (z, i) => {
  const base = s === 1 ? inSchritten(z, 22, 80, 2) : von(z, 24, 82), sp = 180 - 2 * base, dreh = s === 3 ? 0 : (s === 1 ? 0 : 30 * von(z, 0, 11))
  if (sp < 20 || Math.abs(base - 60) < 2) return null
  const l = dreieckPunkte(base, base, dreh, s === 3 ? 270 : 340, 230, 34)
  const f = (t: (string | undefined)[], d?: (string | undefined)[], x: Partial<WFigur> = {}): WFigur => ({ b: 340, h: 230, alt: 'Gleichschenkliges Dreieck', linien: [{ a: l[0], b: l[1] }, { a: l[1], b: l[2], m: 2 }, { a: l[2], b: l[0], m: 2 }, ...(x.linien ?? [])], boegen: [...l.map((_, k) => ecke(l, k, { r: 34, t: t[k], d: d?.[k], f: t[k] && !/\d/.test(t[k]!) ? 'b' : 'a' })), ...(x.boegen ?? [])] })
  const REGEL = 'Die Winkel, die den gleich langen Seiten gegenüberliegen, sind gleich gross. Man nennt sie Basiswinkel.'
  const basisSchritt = (t: string[]) => wk('Gleich gross', 'Die zwei Seiten mit den Strichen sind gleich lang. Welche Winkel sind darum gleich gross?', ['α und β', 'α und γ', 'β und γ'], 'α und β', 'Falte das Dreieck in Gedanken so, dass die gleich langen Seiten aufeinanderliegen.', 'α und β sind gleich gross. Das sind die Basiswinkel.', f(t))
  if (s === 3) {
    const anSpitze = i % 2 === 0
    if (anSpitze) {
      const aus = 180 - sp
      if (l[2][1] < 60) { const v = 60 - l[2][1]; l.forEach((p) => { p[1] += v }) }
      const hoch = Math.max(230, l[0][1] + 24)
      const e2 = dorthin(l[2], base, 52), g2 = (t: string[], d?: string[]): WFigur => ({ ...f(t, d, { linien: [{ a: l[2], b: e2 }], boegen: [bogen(l[2], e2, l[1], { r: 26, t: `${aus}°`, f: 'g' })] }), h: hoch })
      return {
        spiel: { art: 'wZahlen', figur: g2(['α', 'β', 'γ']), felder: [{ name: 'γ', wert: sp, tipp: 'γ und der graue Winkel sind Nebenwinkel.', fehler: [{ wert: aus, text: 'Der graue Winkel liegt ausserhalb des Dreiecks.' }] }, { name: 'α', wert: base, tipp: 'α und β sind gleich gross. Teile auf, was ohne γ übrig bleibt.', fehler: [{ wert: 2 * base, text: 'So gross sind α und β zusammen.' }] }] },
        frage: 'Die Seiten mit den Strichen sind gleich lang. Wie gross sind γ und α?', weg: `γ = 180° − ${aus}° = ${sp}°. α und β sind zusammen 180° − ${sp}° = ${2 * base}°, also α = ${base}°.`,
        hinweise: ['Welcher Winkel liegt neben dem grauen?', 'Nebenwinkel ergeben 180°. Die Winkel im Dreieck auch, und die Basiswinkel sind gleich gross.', 'Rechne zuerst γ aus.'],
        schritte: () => [zk('Der Nebenwinkel', `Der graue Winkel hat ${aus}°. Wie gross ist γ daneben?`, 'γ in Grad:', sp, `Ziehe ${aus} von 180 ab.`, `180 − ${aus} = ${sp}`, g2(['α', 'β', '?'], ['α', 'β', `${sp}°`])), zk('Der Rest', 'Alle drei Winkel ergeben 180°. Wie viele Grad bleiben für α und β?', 'α und β:', 2 * base, `Ziehe ${sp} von 180 ab.`, `180 − ${sp} = ${2 * base}`, g2(['α', 'β', `${sp}°`])), zk('Halbieren', 'α und β sind gleich gross. Wie gross ist α?', 'α in Grad:', base, `Teile ${2 * base} durch 2.`, `${2 * base} : 2 = ${base}`, g2(['?', 'β', `${sp}°`], [`${base}°`, `${base}°`, `${sp}°`]))],
      }
    }
    const aus = 180 - base, ende = dorthin(l[1], 0, 58), g = (t: string[], d?: string[]) => f(t, d, { linien: [{ a: l[1], b: ende }], boegen: [bogen(l[1], ende, l[2], { r: 26, t: `${aus}°`, f: 'g' })] })
    return {
      spiel: { art: 'wZahlen', figur: g(['α', 'β', 'γ']), felder: [{ name: 'β', wert: base, tipp: 'β und der graue Winkel sind Nebenwinkel.', fehler: [{ wert: aus, text: 'Der graue Winkel liegt ausserhalb des Dreiecks.' }] }, { name: 'α', wert: base, tipp: 'α und β sind die Basiswinkel.' }, { name: 'γ', wert: sp, tipp: 'Die drei Winkel im Dreieck ergeben zusammen 180°.', fehler: [{ wert: 2 * base, text: 'So gross sind α und β zusammen.' }, { wert: aus, text: 'Ziehe beide Basiswinkel ab, nicht nur einen.' }] }] },
      frage: 'Die Seiten mit den Strichen sind gleich lang. Wie gross sind β, α und γ?', weg: `β = 180° − ${aus}° = ${base}°. α ist gleich gross: ${base}°. γ = 180° − 2 ⋅ ${base}° = ${sp}°.`,
      hinweise: ['Welcher Winkel liegt neben dem grauen?', 'Nebenwinkel ergeben 180°. Die Basiswinkel sind gleich gross.', 'Rechne zuerst β aus. Dann kennst du auch α.'],
      schritte: () => [zk('Der Nebenwinkel', `Der graue Winkel hat ${aus}°. Wie gross ist β daneben?`, 'β in Grad:', base, `Ziehe ${aus} von 180 ab.`, `180 − ${aus} = ${base}`, g(['α', '?', 'γ'], ['α', `${base}°`, 'γ'])), basisSchritt(['α', `${base}°`, 'γ']), zk('Die Spitze', `α und β haben je ${base}°. Wie gross ist γ?`, 'γ in Grad:', sp, `Ziehe zweimal ${base} von 180 ab.`, `180 − 2 ⋅ ${base} = ${sp}`, g([`${base}°`, `${base}°`, '?'], [`${base}°`, `${base}°`, `${sp}°`]))],
    }
  }
  if (i % 2) return {
    spiel: { art: 'wZahlen', figur: f([`${base}°`, 'β', 'γ']), felder: [{ name: 'β', wert: base, tipp: 'β ist auch ein Basiswinkel.', fehler: [{ wert: sp, text: 'Schau auf die Striche: Welche Seiten sind gleich lang?' }] }, { name: 'γ', wert: sp, tipp: 'Die drei Winkel im Dreieck ergeben zusammen 180°.', fehler: [{ wert: 2 * base, text: 'So gross sind die beiden Basiswinkel zusammen.' }, { wert: 180 - base, text: 'Ziehe beide Basiswinkel ab, nicht nur einen.' }] }] },
    frage: 'Die Seiten mit den Strichen sind gleich lang. Wie gross sind β und γ?', weg: `Basiswinkel sind gleich gross: β = ${base}°. γ = 180° − 2 ⋅ ${base}° = ${sp}°.`,
    hinweise: ['Falte das Dreieck in Gedanken in der Mitte. Welche Winkel liegen aufeinander?', REGEL, 'Beginne mit β. Ziehe dann beide Basiswinkel von der Winkelsumme ab.'],
    schritte: () => [basisSchritt(['α', 'β', 'γ']), zk('Beide zusammen', `Die Basiswinkel haben je ${base}°. Wie viel ist das zusammen?`, 'Zusammen:', 2 * base, `Rechne ${base} + ${base}.`, `2 ⋅ ${base} = ${2 * base}`, f([`${base}°`, '?', 'γ'], [`${base}°`, `${base}°`, 'γ'])), zk('Die Spitze', 'Alle drei Winkel ergeben 180°. Wie gross ist γ?', 'γ in Grad:', sp, `Ziehe ${2 * base} von 180 ab.`, `180 − ${2 * base} = ${sp}`, f([`${base}°`, `${base}°`, '?'], [`${base}°`, `${base}°`, `${sp}°`]))],
  }
  return {
    spiel: { art: 'wZahlen', figur: f(['α', 'β', `${sp}°`]), felder: [{ name: 'α', wert: base, tipp: 'Rechne zuerst aus, was für α und β zusammen übrig bleibt.', fehler: [{ wert: 2 * base, text: 'So gross sind α und β zusammen.' }, { wert: sp, text: 'Schau auf die Striche: Welche Seiten sind gleich lang?' }] }, { name: 'β', wert: base, tipp: 'α und β sind die Basiswinkel.' }] },
    frage: 'Die Seiten mit den Strichen sind gleich lang. Wie gross sind α und β?', weg: `α und β zusammen: 180° − ${sp}° = ${2 * base}°. Beide sind gleich gross: ${2 * base}° : 2 = ${base}°.`,
    hinweise: ['Falte das Dreieck in Gedanken in der Mitte. Welche Winkel liegen aufeinander?', REGEL, `Rechne zuerst 180° − ${sp}°.`],
    schritte: () => [basisSchritt(['α', 'β', 'γ']), zk('Der Rest', `γ hat ${sp}°. Wie viele Grad bleiben für α und β zusammen?`, 'α und β:', 2 * base, `Ziehe ${sp} von 180 ab.`, `180 − ${sp} = ${2 * base}`, f(['α', 'β', `${sp}°`])), zk('Halbieren', 'α und β sind gleich gross. Wie gross ist α?', 'α in Grad:', base, `Teile ${2 * base} durch 2.`, `${2 * base} : 2 = ${base}`, f(['?', 'β', `${sp}°`], [`${base}°`, `${base}°`, `${sp}°`]))],
  }
})

/* ---------- Dreieck auf dem Gitter bauen ---------- */
const bauen: WErzeuger = (s) => sammle<WRoh>(5400 + s, (z, i) => {
  const b = 10, h = 7, A: P = [von(z, 1, 9), von(z, 1, 6)], B: P = [von(z, 1, 9), von(z, 1, 6)]
  const dx = Math.abs(A[0] - B[0]), dy = Math.abs(A[1] - B[1])
  const art = s === 1 ? ['gleich', 'rechtA'][i % 2] : s === 2 ? ['gleich', 'rechtB'][i % 2] : ['beides', 'rechtC'][i % 2]
  if (s === 1 ? !(dx === 0 || dy === 0) || dx + dy < 3 || (art === 'gleich' && (dx + dy) % 2) : !dx || !dy || dx + dy < 4 || dx === dy) return null
  const soll: WBedingung[] = art === 'gleich' ? [{ art: 'gleichlang', seiten: 'AC=BC' }] : art === 'beides' ? [{ art: 'recht', bei: 'A' }, { art: 'gleichlang', seiten: 'AB=AC' }] : [{ art: 'recht', bei: art === 'rechtA' ? 'A' : art === 'rechtB' ? 'B' : 'C' }]
  const roh = { art: 'wPunkt' as const, b, h, fest: [{ p: A, t: 'A' }, { p: B, t: 'B' }], name: 'C', start: [5, 3] as P, soll, loesung: [0, 0] as P, zeige: 'dreieck' as const, tipp: '' }
  const l = loesungenPunkt(roh).filter((c) => Math.abs((B[0] - A[0]) * (c[1] - A[1]) - (B[1] - A[1]) * (c[0] - A[0])) >= 4)
  if (!l.length || (s === 3 && art === 'rechtC' && l.length < 3)) return null
  const c = l[Math.floor(l.length / 2)], spiel: WinkelSpiel = { ...roh, loesung: c }
  const bei = art === 'rechtA' || art === 'beides' ? 'A' : art === 'rechtB' ? 'B' : 'C'
  /* Vergrössert fürs Bild der Erklärung */
  const px = (p: P): P => [20 + p[0] * 30, 20 + p[1] * 30], [a1, b1, c1] = [px(A), px(B), px(c)]
  const n = namen([a1, b1, c1], 'ABC'), S = { A: a1, B: b1, C: c1 }[bei], [u, v] = bei === 'A' ? [b1, c1] : bei === 'B' ? [a1, c1] : [a1, b1]
  const bild: WFigur = { b: 340, h: 250, alt: 'Ein Beispiel', linien: [{ a: a1, b: b1 }, { a: a1, b: c1, neu: true, ...(art === 'gleich' ? { m: 2 } : {}), ...(art === 'beides' ? { m: 2 } : {}) }, { a: b1, b: c1, neu: true, ...(art === 'gleich' ? { m: 2 } : {}) }], punkte: [n[0], n[1], { ...n[2], neu: true }], boegen: art === 'gleich' ? [] : [bogen(S, u, v, { recht: true, neu: true, r: 36 })] }
  const WAS = { gleich: 'die Seiten AC und BC gleich lang sind', rechtA: 'bei A ein rechter Winkel ist', rechtB: 'bei B ein rechter Winkel ist', rechtC: 'bei C ein rechter Winkel ist', beides: 'bei A ein rechter Winkel ist und die Seiten AB und AC gleich lang sind' }[art]!
  const spalten = Math.abs(B[0] - A[0]), reihen = Math.abs(B[1] - A[1])
  const gerade2 = dx === 0 || dy === 0
  const REGEL: Record<string, string> = {
    gleich: 'C muss von A und von B gleich weit entfernt sein. Alle solchen Punkte liegen auf der Mittelsenkrechten von AB.',
    recht: gerade2 ? 'AB liegt auf einer Gitterlinie. Die Gitterlinie, die sie kreuzt, steht senkrecht dazu.' : 'Drehst du einen Weg um einen rechten Winkel, werden aus Schritten zur Seite Schritte nach oben oder unten.',
    rechtC: 'Alle Punkte mit einem rechten Winkel bei C liegen auf dem Kreis mit dem Durchmesser AB.',
  }
  const regel = REGEL[art === 'gleich' ? 'gleich' : art === 'rechtC' ? 'rechtC' : 'recht']
  return {
    spiel, frage: `Setze den Punkt C so, dass ${WAS}.`, weg: `${regel} ${l.length > 1 ? 'Es gibt mehrere richtige Stellen.' : ''}`.trim(),
    hinweise: [art === 'gleich' ? 'Wo liegen alle Punkte, die von A und B gleich weit entfernt sind?' : art === 'rechtC' ? 'Halte in Gedanken die Ecke eines Blatts so, dass ihre Seiten durch A und B gehen.' : 'Halte in Gedanken die Ecke eines Blatts an den Punkt mit dem rechten Winkel.', art === 'gleich' ? 'Suche zuerst die Mitte zwischen A und B. Gehe von dort senkrecht weg.' : art === 'rechtC' ? 'Jeder Punkt auf dem Kreis mit dem Durchmesser AB passt.' : regel, art === 'gleich' ? 'Probiere einen Punkt und zähle die Kästchen zu A und zu B.' : art === 'rechtC' ? 'Suche die Mitte von AB. C ist gleich weit davon entfernt wie A und B.' : gerade2 ? `Folge von ${bei} aus der Gitterlinie, die AB kreuzt.` : `Von A nach B sind es ${spalten} zur Seite und ${reihen} nach oben oder unten. Vertausche die beiden Zahlen.`],
    schritte: () => [art === 'gleich' ? wk('Wo suchen?', 'C soll von A und B gleich weit entfernt sein. Wo liegen solche Punkte?', ['senkrecht über der Mitte von AB', 'auf der Strecke AB bei A', 'überall auf dem Gitter'], 'senkrecht über der Mitte von AB', 'Näher bei A heisst weiter weg von B.', 'C liegt auf der Mittelsenkrechten von AB. Hier siehst du ein Beispiel.', bild)
      : art === 'rechtC' ? wk('Der Kreis', 'Zeichne einen Kreis mit dem Durchmesser AB. Welcher Winkel entsteht bei jedem Punkt C auf dem Kreis?', ['ein spitzer Winkel', 'ein rechter Winkel', 'ein stumpfer Winkel'], 'ein rechter Winkel', 'Das ist der Satz von Thales.', 'Auf dem Thaleskreis ist der Winkel immer recht. Hier siehst du ein Beispiel.', { ...bild, kreise: [{ p: [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2], r: Math.hypot(a1[0] - b1[0], a1[1] - b1[1]) / 2, neu: true }] })
        : gerade2 ? wk('Senkrecht dazu', `Bei ${bei} soll ein rechter Winkel sein. Welche Linie steht senkrecht auf AB?`, ['die Gitterlinie, die AB kreuzt', 'jede schräge Linie', 'die Verlängerung von AB'], 'die Gitterlinie, die AB kreuzt', 'Die Kästchen haben rechte Winkel.', 'Auf dieser Gitterlinie liegt C. Hier siehst du ein Beispiel.', bild)
          : wk('Den Weg drehen', `Von ${bei} zum anderen Punkt sind es ${spalten} zur Seite und ${reihen} nach oben oder unten. Welcher Weg steht senkrecht dazu?`, [`${reihen} zur Seite und ${spalten} nach oben oder unten`, `${spalten} zur Seite und ${reihen} nach oben oder unten`, `${spalten} zur Seite und ${spalten} nach oben oder unten`], `${reihen} zur Seite und ${spalten} nach oben oder unten`, 'Beim Drehen um 90° wird aus «zur Seite» ein «nach oben oder unten».', 'Die beiden Zahlen werden vertauscht. Hier siehst du ein Beispiel.', bild)],
  }
})
export const WINKEL5 = { 'winkel5-gleiche': gleiche, 'winkel5-rechnen': parRechnen, 'winkel5-gleichschenklig': gleichschenklig, 'winkel5-bauen': bauen }
