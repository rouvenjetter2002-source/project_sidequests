/* Winkel, Level 1: Winkel entdecken. Sortieren, Einstellen, Scheitel und Schenkel, Ordnen. */
import { mische, von } from './grundStufe1'
import type { Schwierigkeit } from './types'
import { sammle, buchstaben, eins, inSchritten, karteWinkel, winkelBild, wk, type WErzeuger, type WRoh, type Zufall } from './winkelBau'
import { bogen, dorthin, dreieckPunkte, ecke, einpassen, namen, seiten, type P, type WFigur, type WLinie } from './winkelFigur'
import { KARTEN_NAMEN } from './winkelSpiel'

const ERKLAERT: Record<string, string> = {
  spitz: 'Ein spitzer Winkel ist kleiner als ein rechter Winkel.', recht: 'Ein rechter Winkel ist so gross wie die Ecke eines Blatts.',
  stumpf: 'Ein stumpfer Winkel ist grösser als ein rechter, aber noch nicht gestreckt.', gestreckt: 'Beim gestreckten Winkel bilden die Schenkel eine gerade Linie.',
  überstumpf: 'Ein überstumpfer Winkel ist grösser als ein gestreckter Winkel.',
}

/* ---------- Körbe ---------- */
const sortieren: WErzeuger = (s) => sammle<WRoh>(3100 + s, (z) => {
  const koerbe = ['spitz', 'recht', 'stumpf', ...(s > 1 ? ['gestreckt'] : []), ...(s > 2 ? ['überstumpf'] : [])]
  const wurf = (a: string) => (a === 'spitz' ? inSchritten(z, s === 1 ? 25 : 20, [60, 70, 80][s - 1], 5) : a === 'recht' ? 90 : a === 'stumpf' ? inSchritten(z, [120, 110, 100][s - 1], 160, 5) : a === 'gestreckt' ? 180 : inSchritten(z, 200, 330, 5))
  const arten = mische(z, [...koerbe, ...Array.from({ length: s === 1 ? 1 : s === 2 ? 1 : 1 }, () => eins(z, koerbe.filter((k) => k !== 'gestreckt')))])
  const grad = arten.map(wurf)
  if (new Set(grad.filter((g) => g !== 90)).size !== grad.filter((g) => g !== 90).length) return null
  const basis = grad.map(() => (s === 1 ? 90 * von(z, 0, 3) : inSchritten(z, 0, 345, 15)))
  const wo = koerbe.map((k) => `${k}: ${arten.map((a, i) => (a === k ? KARTEN_NAMEN[i] : '')).filter(Boolean).join(' und ')}`)
  const i = arten.findIndex((a) => a === 'spitz'), j = arten.findIndex((a) => a === (s === 3 ? 'überstumpf' : 'stumpf'))
  return {
    spiel: { art: 'wSortieren', karten: grad.map((g, k) => ({ figur: karteWinkel(basis[k], g) })), koerbe, richtig: arten.map((a) => koerbe.indexOf(a)), tipps: arten.map((a) => (a === 'gestreckt' || a === 'überstumpf' ? 'Vergleiche den gefärbten Winkel mit einer geraden Linie.' : 'Vergleiche den gefärbten Winkel mit der Ecke eines Blatts.')) },
    frage: 'Welcher Winkel gehört in welchen Korb? Sortiere die Karten.', weg: `Richtig sortiert: ${wo.join('; ')}.`,
    hinweise: ['Halte in Gedanken die Ecke eines Blatts an jeden Winkel. Welche sind kleiner, welche grösser?', s === 1 ? 'Kleiner als die Blattecke heisst spitz, gleich gross heisst recht, grösser heisst stumpf.' : 'Kleiner als die Blattecke heisst spitz, grösser heisst stumpf. Eine gerade Linie heisst gestreckt.', s === 3 ? 'Beginne mit den Winkeln, die grösser sind als eine gerade Linie. Das sind die überstumpfen.' : 'Suche zuerst alle Winkel, die genau zur Blattecke passen.'],
    schritte: () => [
      wk('Der Vergleich', `Das ist Winkel ${KARTEN_NAMEN[i]}. Die gestrichelte Linie zeigt einen rechten Winkel. Was stimmt?`, ['Er ist kleiner.', 'Er ist gleich gross.', 'Er ist grösser.'], 'Er ist kleiner.', 'Schau, welche Linie zuerst kommt: der Schenkel oder die gestrichelte.', 'Kleiner als ein rechter Winkel heisst spitz.', winkelBild(0, grad[i], { recht: true })),
      s === 3
        ? wk('Über die Gerade hinaus', `Winkel ${KARTEN_NAMEN[j]} geht über die gerade Linie hinaus. Wie heisst er?`, ['stumpf', 'gestreckt', 'überstumpf'], 'überstumpf', 'Gestreckt ist genau eine gerade Linie. Dieser Winkel ist noch grösser.', ERKLAERT.überstumpf, winkelBild(0, grad[j], { dreh: true }))
        : wk('Noch ein Vergleich', `Das ist Winkel ${KARTEN_NAMEN[j]}. Wie heisst er?`, ['spitz', 'recht', 'stumpf'], 'stumpf', 'Er geht über die gestrichelte Linie hinaus.', ERKLAERT.stumpf, winkelBild(0, grad[j], { recht: true, dreh: true })),
    ],
  }
})

/* ---------- Einstellen ---------- */
interface Ziel { text: string; min: number; max: number; ziel: number; regel: string; schritt: string; frage: [string, string[], string, string]; zeige: number }
const spitz: Ziel['frage'] = ['Wie gross ist ein spitzer Winkel?', ['kleiner als ein rechter', 'grösser als ein rechter', 'eine gerade Linie'], 'kleiner als ein rechter', 'Spitz wie eine Nadel: Er ist nur wenig offen.']
/** Ein Winkel als Teil eines anderen, zum Beispiel «ein Drittel eines rechten Winkels» */
const teil = (was: string, grad: number, regel: string, schritt: string): Ziel => {
  const recht = grad <= 135, als = recht ? 90 : 180, name = recht ? 'ein rechter Winkel' : 'ein gestreckter Winkel'
  const wahl = [`kleiner als ${name}`, `gleich gross wie ${name}`, `grösser als ${name}`], w = wahl[grad < als ? 0 : grad === als ? 1 : 2]
  return { text: `einen Winkel ein, der so gross ist wie ${was}`, min: grad - 10, max: grad + 10, ziel: grad, zeige: grad, regel, schritt, frage: [`Wie gross ${/^ei?ne? /.test(was) || was.startsWith('die ') ? 'ist' : 'sind'} ${was}?`, wahl, w, recht ? 'Ein rechter Winkel ist ein halber gestreckter Winkel oder ein Viertel einer ganzen Drehung.' : 'Ein gestreckter Winkel ist eine halbe Drehung.'] }
}
const uhr = (h: number): Ziel => ({
  text: `den Winkel ein, den die Uhrzeiger um ${h} Uhr bilden`, min: h * 30 - 10, max: h * 30 + 10, ziel: h * 30, zeige: h * 30,
  regel: h < 3 ? `Um 3 Uhr bilden die Zeiger einen rechten Winkel. Um ${h} Uhr ist es weniger.` : h === 3 ? 'Um 3 Uhr bilden die Zeiger einen rechten Winkel.' : h === 6 ? 'Um 6 Uhr bilden die Zeiger eine gerade Linie.' : `Um 3 Uhr bilden die Zeiger einen rechten Winkel. Um ${h} Uhr ist es mehr.`,
  schritt: `Der Minutenzeiger zeigt auf die 12, der Stundenzeiger auf die ${h}. Stell dir das Zifferblatt vor.`,
  frage: [`Was für einen Winkel bilden die Uhrzeiger um ${h} Uhr?`, ['einen spitzen Winkel', 'einen rechten Winkel', 'einen stumpfen Winkel', 'einen gestreckten Winkel'], h < 3 ? 'einen spitzen Winkel' : h === 3 ? 'einen rechten Winkel' : h < 6 ? 'einen stumpfen Winkel' : 'einen gestreckten Winkel', 'Um 3 Uhr zeigt ein Zeiger nach oben und einer nach rechts. Vergleiche damit.'],
})
const DREHUNG = 'Ein rechter Winkel sind zwei Achtel einer ganzen Drehung.'
const ZIELE: Record<Schwierigkeit, Ziel[]> = {
  1: [
    { text: 'einen spitzen Winkel', min: 5, max: 85, ziel: 45, zeige: 40, regel: ERKLAERT.spitz, schritt: 'Drehe den Schenkel nur ein kleines Stück auf.', frage: spitz },
    { text: 'einen rechten Winkel', min: 85, max: 95, ziel: 90, zeige: 90, regel: ERKLAERT.recht, schritt: 'Denke dir die Ecke eines Blatts an den weissen Schenkel.', frage: ['Woran erkennst du einen rechten Winkel?', ['Er sieht aus wie die Ecke eines Blatts.', 'Er zeigt immer nach rechts.', 'Er ist eine gerade Linie.'], 'Er sieht aus wie die Ecke eines Blatts.', '«Recht» hat nichts mit der Richtung zu tun. Denke an ein Blatt Papier.'] },
    { text: 'einen stumpfen Winkel', min: 95, max: 175, ziel: 130, zeige: 130, regel: ERKLAERT.stumpf, schritt: 'Drehe den Schenkel über die Blattecke hinaus.', frage: ['Wie gross ist ein stumpfer Winkel?', ['kleiner als ein rechter', 'grösser als ein rechter', 'genau ein rechter'], 'grösser als ein rechter', 'Spitz ist kleiner als ein rechter Winkel. Stumpf ist das Gegenteil.'] },
    { text: 'einen Winkel ein, der kleiner ist als ein rechter', min: 5, max: 85, ziel: 40, zeige: 40, regel: 'Er ist weniger weit offen als die Ecke eines Blatts.', schritt: 'Drehe den Schenkel nur ein kleines Stück auf.', frage: ['Wie heisst ein Winkel, der kleiner ist als ein rechter?', ['spitz', 'stumpf', 'gestreckt'], 'spitz', 'Er ist nur wenig offen, wie eine Nadel.'] },
    { text: 'einen Winkel ein, wie er in jeder Ecke eines Quadrats liegt', min: 84, max: 96, ziel: 90, zeige: 90, regel: 'In jeder Ecke eines Quadrats liegt ein rechter Winkel.', schritt: 'Denke dir ein Quadrat, das auf dem weissen Schenkel steht.', frage: ['Welche Winkel hat ein Quadrat?', ['spitze', 'rechte', 'stumpfe'], 'rechte', 'Lege in Gedanken eine Blattecke in die Ecke des Quadrats.'] },
    ...[1, 2, 3, 4, 5, 6].map(uhr),
    teil('ein Viertel einer ganzen Drehung', 90, 'Vier rechte Winkel sind eine ganze Drehung.', 'Teile einen Kreis in Gedanken in vier gleiche Stücke.'),
  ],
  2: [
    { text: 'einen gestreckten Winkel', min: 175, max: 185, ziel: 180, zeige: 180, regel: ERKLAERT.gestreckt, schritt: 'Der blaue Schenkel zeigt genau in die andere Richtung als der weisse.', frage: ['Wie sieht ein gestreckter Winkel aus?', ['wie eine gerade Linie', 'wie die Ecke eines Blatts', 'wie ein ganzer Kreis'], 'wie eine gerade Linie', 'Streckst du den Arm, ist er gerade.'] },
    { text: 'einen halben rechten Winkel', min: 40, max: 50, ziel: 45, zeige: 45, regel: 'Ein halber rechter Winkel teilt die Blattecke in zwei gleiche Teile.', schritt: 'Denke dir zuerst einen rechten Winkel. Drehe dann bis zur Mitte.', frage: ['Was für ein Winkel ist ein halber rechter Winkel?', ['ein spitzer Winkel', 'ein stumpfer Winkel', 'ein gestreckter Winkel'], 'ein spitzer Winkel', 'Er ist halb so gross wie ein rechter Winkel, also kleiner.'] },
    { text: 'einen Winkel ein, der grösser ist als ein rechter und kleiner als ein gestreckter', min: 95, max: 175, ziel: 135, zeige: 135, regel: 'Zwischen dem rechten und dem gestreckten Winkel liegen die stumpfen Winkel.', schritt: 'Drehe über die Blattecke hinaus, aber nicht bis zur geraden Linie.', frage: ['Wie heissen die Winkel zwischen dem rechten und dem gestreckten?', ['spitze Winkel', 'stumpfe Winkel', 'überstumpfe Winkel'], 'stumpfe Winkel', 'Spitze Winkel sind kleiner als ein rechter Winkel.'] },
    { text: 'einen Winkel ein, der so gross ist wie zwei rechte Winkel zusammen', min: 175, max: 185, ziel: 180, zeige: 180, regel: 'Zwei rechte Winkel nebeneinander ergeben eine gerade Linie.', schritt: 'Drehe eine Blattecke weit, dann noch eine.', frage: ['Was entsteht aus zwei rechten Winkeln nebeneinander?', ['ein spitzer Winkel', 'ein gestreckter Winkel', 'ein stumpfer Winkel'], 'ein gestreckter Winkel', 'Lege in Gedanken zwei Blattecken nebeneinander.'] },
    teil('eine halbe Drehung', 180, 'Nach einer halben Drehung zeigt der Schenkel in die andere Richtung.', 'Drehe den blauen Schenkel, bis er dem weissen genau gegenüberliegt.'),
    teil('ein Drittel eines rechten Winkels', 30, 'Drei solche Winkel ergeben zusammen einen rechten Winkel.', 'Teile die Blattecke in Gedanken in drei gleiche Stücke.'),
    teil('zwei Drittel eines rechten Winkels', 60, 'Ein rechter Winkel hat drei Drittel. Zwei davon sind gesucht.', 'Teile die Blattecke in Gedanken in drei gleiche Stücke.'),
    teil('zwei Drittel eines gestreckten Winkels', 120, 'Ein gestreckter Winkel hat drei Drittel. Zwei davon sind gesucht.', 'Teile die gerade Linie in Gedanken in drei gleiche Winkel.'),
    teil('drei Viertel eines gestreckten Winkels', 135, 'Ein gestreckter Winkel hat vier Viertel. Drei davon sind gesucht.', 'Zwei Viertel davon sind schon ein rechter Winkel.'),
    teil('die Hälfte eines gestreckten Winkels', 90, 'Zwei rechte Winkel ergeben einen gestreckten Winkel.', 'Denke dir eine gerade Linie. Drehe nur bis zur Mitte.'),
    teil('ein Sechstel eines gestreckten Winkels', 30, 'Sechs solche Winkel ergeben zusammen eine gerade Linie.', 'Drei Sechstel sind ein rechter Winkel. Teile ihn in drei Stücke.'),
    teil('fünf Sechstel eines gestreckten Winkels', 150, 'Bis zur geraden Linie fehlt ein Sechstel.', 'Drehe zuerst bis zur geraden Linie. Gehe dann ein Stück zurück.'),
  ],
  3: [
    { text: 'einen überstumpfen Winkel', min: 185, max: 355, ziel: 250, zeige: 250, regel: ERKLAERT.überstumpf, schritt: 'Drehe den Schenkel über die gerade Linie hinaus.', frage: ['Wie gross ist ein überstumpfer Winkel?', ['kleiner als ein gestreckter', 'grösser als ein gestreckter', 'genau ein gestreckter'], 'grösser als ein gestreckter', '«Über» heisst hier: über die gerade Linie hinaus.'] },
    { text: 'einen Winkel ein, der so gross ist wie drei rechte Winkel zusammen', min: 262, max: 278, ziel: 270, zeige: 270, regel: 'Drei rechte Winkel sind drei Viertel einer ganzen Drehung.', schritt: 'Zwei rechte Winkel sind eine gerade Linie. Drehe von dort noch einen weiter.', frage: ['Was für ein Winkel sind drei rechte Winkel zusammen?', ['ein stumpfer Winkel', 'ein gestreckter Winkel', 'ein überstumpfer Winkel'], 'ein überstumpfer Winkel', 'Schon zwei rechte Winkel ergeben eine gerade Linie.'] },
    { text: 'einen Winkel ein, der so gross ist wie anderthalb rechte Winkel', min: 128, max: 142, ziel: 135, zeige: 135, regel: 'Anderthalb rechte Winkel sind ein ganzer und ein halber rechter Winkel.', schritt: 'Drehe eine Blattecke weit und dann noch eine halbe.', frage: ['Was für ein Winkel sind anderthalb rechte Winkel?', ['ein spitzer Winkel', 'ein stumpfer Winkel', 'ein überstumpfer Winkel'], 'ein stumpfer Winkel', 'Er ist grösser als ein rechter, aber kleiner als zwei rechte Winkel.'] },
    { text: 'einen Winkel ein, der grösser ist als zwei und kleiner als drei rechte Winkel', min: 185, max: 265, ziel: 225, zeige: 225, regel: 'Zwei rechte Winkel sind eine gerade Linie. Gesucht ist ein überstumpfer Winkel.', schritt: 'Drehe über die gerade Linie hinaus, aber nicht einen ganzen rechten Winkel weiter.', frage: ['Was sind zwei rechte Winkel zusammen?', ['ein stumpfer Winkel', 'ein gestreckter Winkel', 'eine ganze Drehung'], 'ein gestreckter Winkel', 'Lege in Gedanken zwei Blattecken nebeneinander.'] },
    teil('zwei Drittel einer ganzen Drehung', 240, 'Eine ganze Drehung hat drei Drittel. Zwei davon sind gesucht.', 'Teile einen Kreis in Gedanken in drei gleiche Stücke.'),
    teil('ein Drittel einer ganzen Drehung', 120, 'Drei solche Winkel ergeben zusammen eine ganze Drehung.', 'Teile einen Kreis in Gedanken in drei gleiche Stücke.'),
    teil('ein Achtel einer ganzen Drehung', 45, DREHUNG, 'Zwei Achtel sind ein rechter Winkel. Gesucht ist nur eines davon.'),
    teil('fünf Achtel einer ganzen Drehung', 225, DREHUNG, 'Vier Achtel sind eine halbe Drehung. Es kommt noch eines dazu.'),
    teil('sieben Achtel einer ganzen Drehung', 315, DREHUNG, 'Bis zur ganzen Drehung fehlt noch ein Achtel.'),
    teil('ein Sechstel einer ganzen Drehung', 60, 'Sechs solche Winkel ergeben zusammen eine ganze Drehung.', 'Teile eine halbe Drehung in Gedanken in drei gleiche Stücke.'),
    teil('fünf Sechstel einer ganzen Drehung', 300, 'Bis zur ganzen Drehung fehlt ein Sechstel.', 'Drei Sechstel sind eine halbe Drehung. Es kommen noch zwei dazu.'),
    teil('sieben Zwölftel einer ganzen Drehung', 210, 'Eine halbe Drehung sind sechs Zwölftel.', 'Drehe zuerst bis zur geraden Linie. Es kommt noch ein kleines Stück dazu.'),
  ],
}
const drehen: WErzeuger = (s) => sammle<WRoh>(3200 + s, (z, i) => {
  const t = ZIELE[s][i % ZIELE[s].length], basis = inSchritten(z, 0, s === 1 ? 180 : 345, s === 1 ? 30 : 15)
  const start = inSchritten(z, 20, s === 3 ? 330 : 170, 5)
  if (start >= t.min - 15 && start <= t.max + 15) return null
  return {
    spiel: { art: 'wDrehen', basis, start, min: t.min, max: t.max, ziel: t.ziel, klein: 'Dein Winkel ist noch zu klein.', gross: 'Dein Winkel ist zu gross.' },
    frage: `Drehe den blauen Schenkel. Stelle ${t.text}${t.text.includes(' ein,') ? '' : ' ein'}.`, weg: t.regel,
    hinweise: ['Wo ist die Ecke eines Blatts? Vergleiche deinen Winkel damit.', t.regel, t.schritt],
    schritte: () => [wk('Was ist gesucht?', t.frage[0], t.frage[1], t.frage[2], t.frage[3], t.regel, winkelBild(basis, t.zeige, { dreh: true, h: 210 }))],
  }
})

/* ---------- Scheitel und Schenkel ---------- */
const strahlen = (z: Zufall, n: number, min: number): number[] | null => {
  const l = [von(z, 0, 90)]
  for (let i = 1; i < n; i++) l.push(l[i - 1] + von(z, min, min + 45))
  return l[n - 1] - l[0] > 360 - min ? null : l
}
const S_WAS = 'Der Scheitel ist der Punkt, an dem die beiden Schenkel zusammenkommen.', K_WAS = 'Die Schenkel sind die zwei Linien, die den Winkel einschliessen.'
function scheitelRoh(figur: WFigur, richtig: number, frage: string, name: string, l1: string, l2: string): WRoh {
  return {
    spiel: { art: 'wTippen', figur, was: 'punkt', ziele: figur.punkte!.map((_, i) => i), richtig: [[richtig]], zuWenig: S_WAS, falsch: 'Dieser Punkt ist nicht der Scheitel. Suche, wo die Schenkel zusammenkommen.' },
    frage, weg: `${S_WAS} Hier ist das der Punkt ${name}.`,
    hinweise: ['Von welchem Punkt gehen beide Schenkel aus?', S_WAS, `Fahre mit dem Finger ${l1} nach und dann ${l2}. Welcher Punkt liegt auf beiden?`],
    schritte: () => [wk('Der Scheitel', 'Was ist der Scheitel eines Winkels?', ['Der Punkt, an dem sich die Schenkel treffen', 'Das Ende eines Schenkels', 'Der Bogen zwischen den Schenkeln'], 'Der Punkt, an dem sich die Schenkel treffen', 'Denke an den Scheitel im Haar: Dort teilt es sich nach zwei Seiten.', S_WAS, winkelBild(10, 60, { t: '' }))],
  }
}
function schenkelRoh(figur: WFigur, richtig: number[], frage: string): WRoh {
  return {
    spiel: { art: 'wTippen', figur, was: 'linie', ziele: figur.linien!.map((_, i) => i), richtig: [richtig], zuWenig: 'Das ist erst einer. Ein Winkel hat zwei Schenkel.', falsch: 'Diese Linie begrenzt den gefärbten Winkel nicht.' },
    frage, weg: `${K_WAS} Hier sind es die Linien ${richtig.map((r) => figur.linien![r].t).join(' und ')}.`,
    hinweise: ['Wo beginnt der farbige Bogen, und wo hört er auf?', K_WAS, 'Fahre dem Bogen entlang bis zum Rand. Dort liegt der erste Schenkel.'],
    schritte: () => [wk('Die Schenkel', 'Wie viele Schenkel hat jeder Winkel?', ['einen', 'zwei', 'drei'], 'zwei', 'Der Bogen reicht von einer Linie bis zur nächsten.', K_WAS, winkelBild(10, 60, { dreh: true }))],
  }
}
const teile: WErzeuger = (s) => sammle<WRoh>(3300 + s, (z, nr) => {
  const scheitel = nr % 2 === 0
  if (s === 1) {
    const g = inSchritten(z, 30, 140, 5), basis = inSchritten(z, 0, 345, 15), n = eins(z, buchstaben)
    if (scheitel) {
      const [S, A, B] = einpassen([[0, 0], dorthin([0, 0], basis, 100), dorthin([0, 0], basis + g, von(z, 70, 120))], 340, 220, 40)
      const t = mische(z, [...n]), figur: WFigur = { b: 340, h: 220, alt: 'Winkel mit drei Punkten', linien: [{ a: S, b: A }, { a: S, b: B }], boegen: [bogen(S, A, B)], punkte: [{ p: S, t: t[0], w: basis + g / 2 + 180 }, { p: A, t: t[1], w: basis }, { p: B, t: t[2], w: basis + g }].sort((x, y) => x.t.localeCompare(y.t)) }
      return scheitelRoh(figur, figur.punkte!.findIndex((p) => p.t === t[0]), 'Tippe auf den Scheitel des Winkels.', t[0], 'dem einen Schenkel', 'dem anderen')
    }
    const pts = einpassen([[0, 0], dorthin([0, 0], basis, 120), dorthin([0, 0], basis + g, 120), dorthin([0, 0], basis, 85), dorthin([0, 0], basis + g, 60)], 340, 230, 34)
    const [S, A, B, Q, R] = pts
    if (g < 40) return null
    const k = mische(z, ['a', 'b', 'c'])
    const linien: WLinie[] = [{ a: S, b: A, t: k[0] }, { a: S, b: B, t: k[1] }, { a: Q, b: R, t: k[2], s: 'duenn' }]
    return schenkelRoh({ b: 340, h: 230, alt: 'Winkel mit einer Querlinie', linien, boegen: [bogen(S, A, B, { r: 30 })] }, [0, 1], 'Tippe auf die beiden Schenkel des gefärbten Winkels.')
  }
  if (scheitel && s === 2) {
    const al = von(z, 35, 80), be = von(z, 35, 80), l = dreieckPunkte(al, be, von(z, 0, 11) * 30, 340, 230, 38), t = eins(z, buchstaben), g = mische(z, ['α', 'β', 'γ']), i = von(z, 0, 2)
    return scheitelRoh({ b: 340, h: 230, alt: `Dreieck ${t}`, linien: seiten(l), boegen: l.map((_, k) => ecke(l, k, { t: g[k], r: 32, f: k === i ? 'b' : 'a' })), punkte: namen(l, t) }, i, `Tippe auf den Scheitel des Winkels ${g[i]}.`, t[i], 'der einen Seite des Bogens', 'der anderen')
  }
  if (scheitel) {
    const l = einpassen([[von(z, 0, 25), von(z, 0, 25)], [von(z, 85, 115), von(z, 0, 25)], [von(z, 85, 115), von(z, 60, 85)], [von(z, 0, 25), von(z, 60, 85)]], 340, 230, 38)
    const t = eins(z, ['ABCD', 'PQRS', 'KLMN', 'EFGH', 'STUV']), i = von(z, 0, 3), j = eins(z, [[1, 3], [1, 2], [2, 3]])
    const [p, q] = mische(z, j.map((x) => t[(i + x) % 4]))
    return scheitelRoh({ b: 340, h: 230, alt: `Viereck ${t} mit Diagonalen`, linien: [...seiten(l), { a: l[0], b: l[2] }, { a: l[1], b: l[3] }], punkte: namen(l, t) }, i, `Ein Winkel hat die Schenkel ${t[i]}${p} und ${t[i]}${q}. Tippe auf seinen Scheitel.`.replace(`${t[i]}${p} und ${t[i]}${q}`, eins(z, [`${p}${t[i]} und ${t[i]}${q}`, `${p}${t[i]} und ${q}${t[i]}`])), t[i], 'der ersten Linie', 'der zweiten')
  }
  if (s === 2) {
    const w = strahlen(z, 4, 35)
    if (!w) return null
    const m: P = [170, 120], i = von(z, 0, 2), t = mische(z, ['a', 'b', 'c', 'd'])
    return schenkelRoh({ b: 340, h: 240, alt: 'Vier Linien aus einem Punkt', linien: w.map((x, k) => ({ a: m, b: dorthin(m, x, 100), t: t[k] })), boegen: [{ x: m[0], y: m[1], von: w[i], bis: w[i + 1], r: 34 }], punkte: [{ p: m }] }, [i, i + 1], 'Tippe auf die beiden Schenkel des gefärbten Winkels.')
  }
  const l = einpassen([[von(z, 0, 25), von(z, 0, 20)], [von(z, 90, 115), von(z, 0, 20)], [von(z, 90, 115), von(z, 65, 85)], [von(z, 0, 25), von(z, 65, 85)]], 340, 230, 30)
  const d = von(z, 0, 1), i = d + 2 * von(z, 0, 1), vor = von(z, 0, 1), n = (i + (vor ? 1 : 3)) % 4, t = mische(z, ['a', 'b', 'c', 'd', 'e'])
  const linien: WLinie[] = [...seiten(l).map((x, k) => ({ ...x, t: t[k] })), { a: l[d], b: l[d + 2], t: t[4] }]
  return schenkelRoh({ b: 340, h: 230, alt: 'Viereck mit Diagonale', linien, boegen: [bogen(l[i], l[n], l[(i + 2) % 4], { r: 44 })] }, [vor ? i : n, 4], 'Tippe auf die beiden Schenkel des gefärbten Winkels.')
})

/* ---------- Ordnen ---------- */
const ordnen: WErzeuger = (s) => sammle<WRoh>(3400 + s, (z) => {
  const n = s + 2, luecke = [30, 22, 16][s - 1]
  const l = [inSchritten(z, 20, 50, 5)]
  for (let i = 1; i < n; i++) l.push(l[i - 1] + inSchritten(z, luecke, luecke + 30, 2))
  if (l[n - 1] > (s === 3 ? 260 : 170) || l.some((x) => Math.abs(x - 180) < 12) || (s === 3 && l[n - 1] < 195)) return null
  const reihe = mische(z, l.map((_, i) => i)), grad = reihe.map((i) => l[i])
  /* Kleine Winkel haben oft lange Schenkel: Die Länge zählt nicht */
  const lang = grad.map((g) => (s === 1 ? 44 : g < l[Math.floor(n / 2)] ? von(z, 42, 50) : von(z, 24, 34)))
  const reihenfolge = l.map((_, i) => reihe.indexOf(i)), basis = grad.map(() => (s === 1 ? 0 : inSchritten(z, 0, 330, 30)))
  const [k, g] = [reihenfolge[0], reihenfolge[1]], [ka, ga] = [KARTEN_NAMEN[k], KARTEN_NAMEN[g]]
  const neben: WFigur = (() => { const x = winkelBild(0, l[0], { b: 170, len: 78, t: ka }), y = winkelBild(0, l[1], { b: 170, len: s === 1 ? 78 : 52, t: ga }); return { b: 340, h: 190, alt: `Winkel ${ka} und ${ga}`, linien: [...x.linien!, ...y.linien!.map((q) => ({ ...q, a: [q.a[0] + 170, q.a[1]] as P, b: [q.b[0] + 170, q.b[1]] as P }))], boegen: [x.boegen![0], { ...y.boegen![0], x: y.boegen![0].x + 170, f: 'b' }] } })()
  return {
    spiel: { art: 'wOrdnen', karten: grad.map((x, i) => ({ figur: karteWinkel(basis[i], x, lang[i]) })), reihenfolge, tipp: 'Achte nur darauf, wie weit der Winkel offen ist.' },
    frage: 'Ordne die Winkel. Beginne mit dem kleinsten.', weg: `Vom kleinsten zum grössten: ${reihenfolge.map((i) => KARTEN_NAMEN[i]).join(', ')}.`,
    hinweise: ['Welcher Winkel ist am wenigsten weit offen?', 'Es zählt nur die Öffnung. Wie lang die Schenkel sind, spielt keine Rolle.', s === 1 ? 'Lege zuerst den Winkel hin, der am spitzesten ist.' : 'Teile zuerst auf: Welche Winkel sind kleiner als ein rechter, welche grösser?'],
    schritte: () => [
      wk('Was zählt?', 'Woran siehst du, wie gross ein Winkel ist?', ['wie weit er offen ist', 'wie lang die Schenkel sind', 'in welche Richtung er zeigt'], 'wie weit er offen ist', 'Verlängere in Gedanken die Schenkel. Wird der Winkel dadurch grösser?', 'Längere Schenkel machen den Winkel nicht grösser.', winkelBild(0, l[0], { dreh: true })),
      wk('Zwei vergleichen', `Welcher der beiden Winkel ist kleiner?`, [ka, ga].sort(), ka, 'Vergleiche nur die Öffnung.', `Winkel ${ka} ist weniger weit offen als Winkel ${ga}.`, neben),
    ],
  }
})

export const WINKEL1 = { 'winkel1-sortieren': sortieren, 'winkel1-drehen': drehen, 'winkel1-teile': teile, 'winkel1-ordnen': ordnen }
