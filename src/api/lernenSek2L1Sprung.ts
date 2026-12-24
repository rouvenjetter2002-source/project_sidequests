/* 2. Sek, Lektion 1 «Folgen darstellen», Schritt 2: Weit entfernte Figuren.
   Von einer bekannten Figur aus zählt man die Sprünge und rechnet sie auf einmal: bekannte Figur + Anzahl Sprünge ⋅ Zuwachs. */
import { hash, zufall } from './plaettchen'
import type { KontrollAufgabe, StandSchritt } from './lernenL1'
import { bis, NAMEN, ohne, reihe, tabWert, VON, ZUWACHS, type Bauplan, type Niveau, type StrahlBild, type TabReihe, type GraphBilder, type KartenArt, type WegBilder, type Zufall } from './lernenSek2Basis'

interface Grund extends StandSchritt {
  /** Neues Bild: Diese Sätze stehen dann statt der Einleitung darüber */
  rede?: string
  bild: StrahlBild | WegBilder | GraphBilder
  /** So sieht das Bild nach der Lösung aus */
  geloest?: StrahlBild | WegBilder | GraphBilder
}
export type SprungAufgabe = Grund & (
  /** Den Punkt von Figur 1 bis zu dieser Figur ziehen */
  | { art: 'springen'; reihe: TabReihe; ziel: number }
  /** fallen: typische falsche Zahlen mit ihrem Tipp */
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string> }
  /** Karten in die Lücken legen: _ + _ ⋅ _ . richtig = [bekannte Figur, Sprünge, Zuwachs] */
  | { art: 'rechnung'; karten: number[]; richtig: [number, number, number]; fallen: Record<number, string> }
  /** tipps: ein Tipp pro Antwort (bei der richtigen leer) */
  | { art: 'wahl'; antworten: string[]; richtig: number; tipps: string[] }
  | { art: 'satz'; muster: string }
  /** Zwei Rechenschritte für den Hin- oder Rückweg legen, richtig = in der Reihenfolge, wie man rechnet. verkehrt: Tipp, wenn nur die Reihenfolge falsch ist */
  | { art: 'schritte'; reihe: TabReihe; richtung: 'hin' | 'rueck'; karten: string[]; richtig: [string, string]; verkehrt: string }
  /** Zahlen in die Felder «Gibt es» (richtig = true) und «Gibt es nicht» legen */
  | { art: 'koerbe'; reihe: TabReihe; zahlen: number[]; richtig: boolean[] }
  /** Regler von Figur 1 bis «bis»: Das Bild geht mit */
  | { art: 'regler'; bis: number; ziel: number; zuKlein: string; zuGross: string }
  /** Punkte im Graphen an die richtige Höhe ziehen */
  | { art: 'punkte'; reihe: TabReihe; setzen: number[] }
  /** Term eintippen, fallen: typische falsche Terme mit ihrem Tipp */
  | { art: 'term'; vor: string; richtig: string; fallen: [string, string][] }
  /** Karten auf vier Graphen legen: richtig[Karte] = Nummer des Graphen */
  | { art: 'zuordnen'; karten: string[]; richtig: number[] }
  /** Karten zweier Reihen auseinandersortieren */
  | { art: 'sorten'; a: TabReihe; b: TabReihe; max: number; karten: { typ: KartenArt; r: 0 | 1 }[] }
)
export interface Springen { rede: string; bildText: string; aufgaben: SprungAufgabe[]; lob: string }

const ZU_VIEL = 'Das ist ein Sprung zu viel. Figur 1 ist schon da.'
const NICHT_DA = 'Figur 1 ist schon da. Zähle die Sprünge von Figur 1 aus.'
/** Eine typische falsche Zahl, die zufällig stimmt, bekommt keinen Tipp */
const fallen = (richtig: number, l: [number, string][]): Record<number, string> => Object.fromEntries(l.filter(([z]) => z !== richtig).reverse())
/** So weit weg liegt die gesuchte Figur */
const weit = (r: Zufall, n: Niveau, ab = 0) => { const [a, b] = [[9, 12], [14, 25], [28, 50]][VON[n]]; return r.int(Math.max(a, ab), b) }
/** Eine andere Figur als die schon gesuchten */
function andere(r: Zufall, n: Niveau, meide: number[]) { let z = weit(r, n); while (meide.includes(z)) z = weit(r, n); return z }
const viele = (n: number) => (n === 1 ? '1 Sprung' : `${n} Sprünge`)
const kennt = (R: TabReihe, a: number, b: number) => `Figur ${a} hat ${tabWert(R, a)} Plättchen, Figur ${b} hat ${tabWert(R, b)} Plättchen.`

/** Die Rechnung aus Karten: genau zwei Karten passen nicht */
function rechnungKarten(r: Zufall, richtig: [number, number, number], falsch: number[]) {
  const [, j, k] = richtig, ersatz = [k + 1, j + 2, j + 3]
  return r.mischen([...richtig, ...[...new Set([...falsch, ...ersatz])].filter((x) => !richtig.includes(x)).slice(0, 2)])
}
/** Vom bekannten Ort «von» zur Figur «zu»: Anzahl Sprünge, Rechnung, Ergebnis */
const weg = (R: TabReihe, von: number, zu: number) => { const j = zu - von, a = tabWert(R, von); return { j, a, text: `${a} + ${j} ⋅ ${R.k}`, w: tabWert(R, zu) } }

/* ═══════ Station 1: Springen (gleiche Reihe wie die Theorie) ═══════ */
function springen(r: Zufall, niveau: Niveau): Springen {
  const R = reihe(r, niveau), ziel = r.int(4, 6), F = weit(r, niveau), X = F - 1, k = R.k
  const nah: StrahlBild = { orte: bis(6), werte: { 1: tabWert(R, 1), 2: tabWert(R, 2) }, punkt: 1 }
  const fern: StrahlBild = { orte: [1, 2, 3, 4, F], werte: { ...Object.fromEntries(bis(4).map((n) => [n, tabWert(R, n)])), [F]: '?' }, punkt: 1, gross: { von: 1, bis: F, text: '? Sprünge' } }
  const fertig = { ...fern, gross: { von: 1, bis: F, text: viele(X) } }
  const v = r.int(3, niveau === 'schwer' ? 9 : 6), F2 = weit(r, niveau, v + 8), j2 = F2 - v
  const mitte: StrahlBild = { orte: [v, v + 1, v + 2, F2], werte: {}, punkt: v, gross: { von: v, bis: F2, text: '? Sprünge' } }
  const aufgaben: SprungAufgabe[] = [
    { art: 'springen', reihe: R, ziel, bild: nah, text: `Ziehe den Punkt von Figur 1 bis Figur ${ziel}.`, tipp: `Der Punkt ist noch nicht bei Figur ${ziel}.`, hinweise: ['Ein Sprung geht immer zur nächsten Figur.', 'Du kannst den Punkt ziehen oder auf eine Figurnummer tippen.'], danach: `Bis Figur ${ziel} sind es ${ziel - 1} Sprünge.` },
    { art: 'zahl', bild: fern, geloest: fertig, rede: 'Figur 1 bis Figur 4 stehen schon da. Der Punkt springt aber noch viel weiter.', text: `Wie viele Sprünge sind es von Figur 1 bis Figur ${F}?`, vor: 'Das sind ', nach: ' Sprünge.', richtig: X, fallen: fallen(X, [[F, NICHT_DA]]), tipp: `Bis Figur ${ziel} waren es ${ziel - 1} Sprünge. Vergleiche ${ziel - 1} mit ${ziel}.`, hinweise: ['Springt der Punkt auch zu Figur 1?', 'Es ist immer ein Sprung weniger als die Figurnummer.'], danach: `${F} − 1 = ${X}. Das sind ${X} Sprünge.` },
    { art: 'zahl', bild: { ...fertig, boegen: [1, 2, 3], plus: `+${k}` }, rede: 'Figur 1 bis Figur 4 stehen schon da. Der Punkt springt aber noch viel weiter.', text: `Bei jedem Sprung kommen ${k} Plättchen dazu. Wie viele kommen bei allen ${X} Sprüngen zusammen dazu?`, vor: 'Zusammen kommen ', nach: ' Plättchen dazu.', richtig: X * k, fallen: fallen(X * k, [[X + k, `Es kommen nicht nur einmal ${k} dazu, sondern bei jedem Sprung.`], [tabWert(R, F), 'Zähle hier nur, was dazukommt. Figur 1 gehört nicht dazu.'], [F * k, NICHT_DA]]), tipp: `Es sind ${X} Sprünge. Jeder bringt ${k} Plättchen.`, hinweise: ['Kommt bei jedem Sprung gleich viel dazu?', 'Rechne Anzahl Sprünge ⋅ Zuwachs.'], danach: `${X} ⋅ ${k} = ${X * k}. Zusammen kommen ${X * k} Plättchen dazu.` },
    ...(niveau === 'leicht' ? [] : [{ art: 'zahl' as const, bild: mitte, geloest: { ...mitte, gross: { von: v, bis: F2, text: viele(j2) } }, rede: `Jetzt startet der Punkt nicht bei Figur 1, sondern bei Figur ${v}.`, text: `Wie viele Sprünge sind es von Figur ${v} bis Figur ${F2}?`, vor: 'Das sind ', nach: ' Sprünge.', richtig: j2, fallen: fallen(j2, [[j2 + 1, `Figur ${v} ist schon da. Zähle die Sprünge von Figur ${v} aus.`], [F2 - 1, `Der Punkt startet bei Figur ${v}, nicht bei Figur 1.`], [F2, `Der Punkt startet erst bei Figur ${v}.`]]), tipp: `Der erste Sprung geht zu Figur ${v + 1}. Wie viele folgen noch?`, hinweise: ['Zu welcher Figur führt der erste Sprung?', 'Rechne die eine Figurnummer minus die andere.'], danach: `${F2} − ${v} = ${j2}. Das sind ${j2} Sprünge.` }]),
  ]
  return { aufgaben, bildText: 'Ein Strahl mit Figurnummern und einem Punkt', rede: 'Das ist eine Reihe aus Plättchen. Unter jeder Figurnummer steht die Anzahl Plättchen. Der Punkt steht bei Figur 1.', lob: 'Merke dir: Zähle die Sprünge, nicht die Figuren.' }
}

/* ═══════ Bausteine für «Die Abkürzung» und «Mitten in der Folge starten» ═══════ */
const legen = (r: Zufall, R: TabReihe, von: number, zu: number, bild: StrahlBild, falsch: number[]): SprungAufgabe => {
  const g = weg(R, von, zu)
  return { art: 'rechnung', bild, karten: rechnungKarten(r, [g.a, g.j, R.k], falsch), richtig: [g.a, g.j, R.k], text: `Lege die Rechnung für Figur ${zu}. Zwei Karten bleiben übrig.`,
    fallen: { [zu]: von === 1 ? ZU_VIEL : `Du startest bei Figur ${von}. So viele Sprünge sind es nicht.` },
    tipp: `Vorne steht, wie viele Plättchen Figur ${von} hat. Danach kommt Anzahl Sprünge ⋅ Zuwachs.`, hinweise: [`Womit startest du bei Figur ${von}?`, 'Zähle zu den Plättchen am Start alle Sprünge dazu: Anzahl Sprünge ⋅ Zuwachs.'], danach: `Die Rechnung für Figur ${zu} ist ${g.text}.` }
}
const ausrechnen = (R: TabReihe, von: number, zu: number, bild: StrahlBild, text: string, neu?: string): SprungAufgabe => {
  const g = weg(R, von, zu)
  return { art: 'zahl', bild, geloest: { ...bild, werte: { ...bild.werte, [zu]: g.w }, gross: { von, bis: zu, text: viele(g.j) } }, rede: neu, text, vor: `Figur ${zu} hat `, nach: ' Plättchen.', richtig: g.w,
    fallen: fallen(g.w, [[g.w + R.k, von === 1 ? ZU_VIEL : 'Das ist ein Sprung zu viel. Zähle die Sprünge noch einmal.'], [g.j * R.k, `Das sind nur die Sprünge. Die Plättchen von Figur ${von} fehlen noch.`], [(g.a + g.j) * R.k, 'Rechne zuerst ⋅ und erst danach +.']]),
    tipp: neu ? `Zähle die Sprünge von Figur ${von} bis Figur ${zu}. Rechne dann Anzahl Sprünge ⋅ Zuwachs.` : `Rechne zuerst ${g.j} ⋅ ${R.k}.`,
    hinweise: neu ? ['Wie viel kommt bei jedem Sprung dazu, und wie viele Sprünge sind es?', `Rechne Anzahl Sprünge ⋅ Zuwachs. Zähle dann die Plättchen von Figur ${von} dazu.`] : ['Was rechnest du zuerst, ⋅ oder +?', 'Rechne zuerst alle Sprünge zusammen. Zähle dann die Plättchen am Start dazu.'],
    danach: `${g.text} = ${g.w}. Figur ${zu} hat ${g.w} Plättchen.` }
}

/* ═══════ Station 2: Die Abkürzung ═══════ */
function abkuerzung(r: Zufall, niveau: Niveau): Springen {
  const R = reihe(r, niveau), Z = weit(r, niveau), g = weg(R, 1, Z), k = R.k, a2 = tabWert(R, 2)
  const R2 = reihe(r, niveau, [k]), Z2 = andere(r, niveau, [Z])
  const start = (q: TabReihe, z: number): StrahlBild => ({ orte: [1, 2, 3, z], werte: { 1: tabWert(q, 1), 2: tabWert(q, 2), [z]: '?' }, punkt: 1 })
  const b = start(R, Z), mitPlus = { ...b, boegen: [1, 2], plus: `+${k}` }, frage = niveau === 'schwer' ? mitPlus : { ...mitPlus, gross: { von: 1, bis: Z, text: '? Sprünge' } }, ganz = { ...mitPlus, gross: { von: 1, bis: Z, text: viele(g.j) } }
  const b2 = start(R2, Z2)
  const aufgaben: SprungAufgabe[] = [
    { art: 'zahl', bild: { ...b, boegen: [1], plus: '?', hell: [1, 2] }, geloest: mitPlus, text: 'Wie viel kommt bei jedem Sprung dazu?', vor: 'Es kommen immer ', nach: ' Plättchen dazu.', richtig: k, fallen: fallen(k, [[a2, 'So viele Plättchen hat die ganze Figur 2. Wie viele sind neu?'], [g.a + a2, 'Zähle die Zahlen nicht zusammen. Wie gross ist der Unterschied?']]), tipp: 'Vergleiche Figur 1 mit Figur 2. Wie viele Plättchen sind neu?', hinweise: ['Welche zwei Figuren kennst du?', 'Der Unterschied der zwei Zahlen ist der Zuwachs.'], danach: `${a2} − ${g.a} = ${k}. Der Zuwachs ist ${k}.` },
    { art: 'zahl', bild: frage, geloest: ganz, text: `Wie viele Sprünge sind es von Figur 1 bis Figur ${Z}?`, vor: 'Das sind ', nach: ' Sprünge.', richtig: g.j, fallen: fallen(g.j, [[Z, NICHT_DA]]), tipp: 'Bis Figur 3 sind es 2 Sprünge. Wie ist es hier?', hinweise: ['Springt der Punkt auch zu Figur 1?', 'Es ist immer ein Sprung weniger als die Figurnummer.'], danach: `${Z} − 1 = ${g.j}. Das sind ${g.j} Sprünge.` },
    legen(r, R, 1, Z, ganz, [Z, a2]),
    ausrechnen(R, 1, Z, ganz, `Rechne ${g.text}.`),
    ausrechnen(R2, 1, Z2, niveau === 'leicht' ? { ...b2, gross: { von: 1, bis: Z2, text: '? Sprünge' } } : b2, `Wie viele Plättchen hat Figur ${Z2}?`, `Das ist eine andere Reihe. ${kennt(R2, 1, 2)}`),
  ]
  return { aufgaben, bildText: 'Ein Strahl mit Figur 1, 2, 3 und einer weit entfernten Figur', rede: `Diese Reihe aus Plättchen wächst immer gleich weiter. ${kennt(R, 1, 2)} Gesucht ist Figur ${Z}.`, lob: 'Merke dir: Rechne alle Sprünge auf einmal. Figur 1 + Anzahl Sprünge ⋅ Zuwachs.' }
}

/* ═══════ Station 3: Mitten in der Folge starten ═══════ */
/** Zwei bekannte Figuren v und m: leicht und mittel nebeneinander, schwer mit Lücke dazwischen */
function mitten(r: Zufall, niveau: Niveau, R: TabReihe) {
  const v = r.int(...([[3, 5], [5, 8], [6, 14]] as [number, number][])[VON[niveau]]), d = niveau === 'schwer' ? r.wahl(ohne([2, 3, 4], [R.k])) : 1, m = v + d
  const Z = weit(r, niveau, m + [4, 8, 12][VON[niveau]])
  return { v, d, m, Z, bild: { orte: [...Array.from({ length: d + 1 }, (_, i) => v + i), Z], werte: { [v]: tabWert(R, v), [m]: tabWert(R, m), [Z]: '?' }, punkt: m } as StrahlBild }
}
function mittendrin(r: Zufall, niveau: Niveau): Springen {
  const R = reihe(r, niveau), k = R.k, x = mitten(r, niveau, R), { v, d, m, Z } = x, g = weg(R, m, Z), a = tabWert(R, v), u = g.a - a
  const R2 = reihe(r, niveau, [k]), y = mitten(r, niveau, R2)
  const kleine = Array.from({ length: d }, (_, i) => v + i)
  const mitPlus = { ...x.bild, boegen: kleine, plus: `+${k}` }, frage = niveau === 'schwer' ? mitPlus : { ...mitPlus, gross: { von: m, bis: Z, text: '? Sprünge' } }, ganz = { ...mitPlus, gross: { von: m, bis: Z, text: viele(g.j) } }
  const aufgaben: SprungAufgabe[] = [
    { art: 'zahl', bild: { ...x.bild, boegen: kleine, plus: '?', hell: [v, m] }, geloest: mitPlus, text: 'Wie viel kommt bei jedem Sprung dazu?', vor: 'Es kommen immer ', nach: ' Plättchen dazu.', richtig: k, fallen: fallen(k, d > 1 ? [[u, 'Das ist der Unterschied für alle Sprünge zusammen. Wie viele Sprünge sind es?']] : [[g.a, `So viele Plättchen hat die ganze Figur ${m}. Wie viele sind neu?`]]), tipp: d > 1 ? `Von Figur ${v} bis Figur ${m} sind es ${d} Sprünge. Verteile den Unterschied auf sie.` : `Vergleiche Figur ${v} mit Figur ${m}. Wie viele Plättchen sind neu?`, hinweise: ['Wie gross ist der Unterschied der zwei Zahlen?', d > 1 ? 'Teile den Unterschied durch die Anzahl Sprünge.' : 'Liegen die Figuren nebeneinander, ist der Unterschied der Zuwachs.'], danach: d > 1 ? `${g.a} − ${a} = ${u} und ${u} ÷ ${d} = ${k}. Der Zuwachs ist ${k}.` : `${g.a} − ${a} = ${k}. Der Zuwachs ist ${k}.` },
    { art: 'zahl', bild: frage, geloest: ganz, text: `Du startest bei Figur ${m}. Wie viele Sprünge sind es bis Figur ${Z}?`, vor: 'Das sind ', nach: ' Sprünge.', richtig: g.j, fallen: fallen(g.j, [[g.j + 1, `Figur ${m} ist schon da. Zähle die Sprünge von Figur ${m} aus.`], [Z, `Du startest bei Figur ${m}, nicht am Anfang der Reihe.`], [Z - 1, `Du startest bei Figur ${m}, nicht bei Figur 1.`], [Z - v, `Du startest bei Figur ${m}, nicht bei Figur ${v}.`]]), tipp: `Der erste Sprung geht zu Figur ${m + 1}. Wie viele folgen noch?`, hinweise: ['Wo startet der Punkt, und wo soll er hin?', 'Rechne die eine Figurnummer minus die andere.'], danach: `${Z} − ${m} = ${g.j}. Das sind ${g.j} Sprünge.` },
    legen(r, R, m, Z, ganz, [Z, a]),
    ausrechnen(R, m, Z, ganz, `Rechne ${g.text}.`),
    ...(niveau === 'leicht' ? [] : [ausrechnen(R2, y.m, y.Z, y.bild, `Wie viele Plättchen hat Figur ${y.Z}?`, `Das ist eine andere Reihe. ${kennt(R2, y.v, y.m)}`)]),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild: ganz, rede: `Hier siehst du noch einmal die erste Reihe. Figur 1 brauchst du nicht.`, text: `Warum darfst du bei Figur ${m} starten statt bei Figur 1? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: 'Bei jedem Sprung kommt gleich viel dazu. Darum kann ich bei jeder bekannten Figur starten.' }] : []),
  ]
  return { aufgaben, bildText: 'Ein Strahl mit zwei bekannten Figuren und einer weit entfernten Figur', rede: `In dieser Reihe aus Plättchen kennst du Figur 1 nicht. ${kennt(R, v, m)} Gesucht ist Figur ${Z}.`, lob: 'Merke dir: Du kannst bei jeder bekannten Figur starten. Zähle die Sprünge von dort aus.' }
}

/* ═══════ Station 4: Wer hat recht? ═══════ */
const GRUENDE = ['Es ist ein Sprung zu viel.', 'Die Plättchen von Figur 1 fehlen.', 'Der Zuwachs ist falsch.', 'Die Rechnung startet mit der falschen Figur.']
function werHatRecht(r: Zufall, niveau: Niveau): Springen {
  const R = reihe(r, niveau), Z = weit(r, niveau), g = weg(R, 1, Z), k = R.k, a2 = tabWert(R, 2), R2 = reihe(r, niveau, [k]), Z2 = andere(r, niveau, [Z]), h = weg(R2, 1, Z2)
  const [n0, n1, n2, n3, n4] = r.mischen(NAMEN)
  const wege = r.mischen([
    { name: n0, text: g.text, tipp: '' },
    { name: n1, text: `${g.a} + ${Z} ⋅ ${k}`, tipp: `Zähle die Sprünge von Figur 1 bis Figur ${Z} noch einmal.` },
    { name: n2, text: `${g.j} ⋅ ${k}`, tipp: 'Schau, womit diese Rechnung startet. Wo sind die Plättchen von Figur 1?' },
    { name: n3, text: `${a2} + ${g.j} ⋅ ${k}`, tipp: 'Diese Rechnung startet bei Figur 2. Von dort sind es weniger Sprünge.' },
  ])
  const start = (q: TabReihe, z: number): StrahlBild => ({ orte: [1, 2, 3, z], werte: { 1: tabWert(q, 1), 2: tabWert(q, 2), [z]: '?' }, punkt: 1 })
  const b = start(R, Z), hilfe = niveau === 'leicht' ? { ...b, boegen: [1, 2], plus: `+${k}` } : b, ganz: StrahlBild = { ...b, boegen: [1, 2], plus: `+${k}`, werte: { ...b.werte, [Z]: g.w }, gross: { von: 1, bis: Z, text: viele(g.j) } }
  const gruende = r.mischen(GRUENDE), falschW = h.w + R2.k, b2 = start(R2, Z2)
  /* «Ohne Figur 1» bei der zweiten Reihe: dort fehlt nicht der Sprung, sondern der Start */
  const R3 = reihe(r, niveau, [k, R2.k]), Z3 = andere(r, niveau, [Z, Z2]), q = weg(R3, 1, Z3), g3 = r.mischen(GRUENDE), b3 = start(R3, Z3)
  const aufgaben: SprungAufgabe[] = [
    { art: 'wahl', bild: hilfe, geloest: ganz, text: `Welche Rechnung passt zu Figur ${Z}?`, antworten: wege.map((x) => `${x.name}: ${x.text}`), richtig: wege.findIndex((x) => !x.tipp), tipps: wege.map((x) => x.tipp), tipp: '', hinweise: ['Was muss vorne stehen, und wie viele Sprünge sind es?', `Prüfe jede Rechnung: Plättchen am Start + Anzahl Sprünge ⋅ Zuwachs.`], danach: `${n0} hat recht: ${g.text} = ${g.w}.` },
    { art: 'wahl', bild: ganz, text: `${n1} rechnet ${g.a} + ${Z} ⋅ ${k}. Was ist daran falsch?`, antworten: gruende, richtig: gruende.indexOf(GRUENDE[0]), tipps: gruende.map((x) => (x === GRUENDE[0] ? '' : x === GRUENDE[1] ? `Die ${g.a} Plättchen von Figur 1 stehen in der Rechnung.` : x === GRUENDE[2] ? `Der Zuwachs stimmt. Es kommen immer ${k} dazu.` : `Der Start stimmt. Figur 1 hat ${g.a} Plättchen.`)), tipp: '', hinweise: [`Vergleiche mit der Rechnung von ${n0}. Welche Zahl ist anders?`, 'Überlege bei jeder Zahl, wofür sie steht.'], danach: `Es ist ein Sprung zu viel. Von Figur 1 bis Figur ${Z} sind es nur ${g.j} Sprünge.` },
    { art: 'zahl', bild: b2, geloest: { ...b2, werte: { ...b2.werte, [Z2]: h.w }, gross: { von: 1, bis: Z2, text: viele(h.j) } }, rede: `Das ist eine andere Reihe. ${kennt(R2, 1, 2)}`, text: `${n4} rechnet für Figur ${Z2}: ${h.a} + ${Z2} ⋅ ${R2.k} = ${falschW}. Das stimmt nicht. Verbessere das Ergebnis.`, vor: `Figur ${Z2} hat `, nach: ' Plättchen.', richtig: h.w, fallen: fallen(h.w, [[falschW, `Das ist das Ergebnis von ${n4}. Prüfe die Anzahl Sprünge.`], [h.j * R2.k, 'Die Plättchen von Figur 1 fehlen noch.'], [h.w - R2.k, 'Jetzt ist es ein Sprung zu wenig.']]), tipp: `Wie viele Sprünge sind es von Figur 1 bis Figur ${Z2}? Prüfe die Rechnung.`, hinweise: ['Welche Zahl in der Rechnung ist die Anzahl Sprünge?', 'Figur 1 ist schon da. Rechne mit der richtigen Anzahl Sprünge noch einmal.'], danach: `${h.text} = ${h.w}. Figur ${Z2} hat ${h.w} Plättchen.` },
    ...(niveau === 'leicht' ? [] : [
      { art: 'wahl' as const, bild: b3, rede: `Noch eine Reihe. ${kennt(R3, 1, 2)}`, text: `${n2} rechnet für Figur ${Z3}: ${q.j} ⋅ ${R3.k} = ${q.j * R3.k}. Was ist daran falsch?`, antworten: g3, richtig: g3.indexOf(GRUENDE[1]), tipps: g3.map((x) => (x === GRUENDE[1] ? '' : x === GRUENDE[0] ? `Die Anzahl Sprünge stimmt. Figur 1 ist schon da.` : x === GRUENDE[2] ? `Der Zuwachs stimmt. Es kommen immer ${R3.k} dazu.` : 'In dieser Rechnung kommt gar kein Start vor.')), tipp: '', hinweise: ['Wie viele Plättchen sind schon da, bevor der Punkt springt?', 'Eine Rechnung braucht drei Teile: Start, Anzahl Sprünge und Zuwachs.'], danach: `Die ${q.a} Plättchen von Figur 1 fehlen.` },
      ausrechnen(R3, 1, Z3, b3, `Wie viele Plättchen hat Figur ${Z3} wirklich?`, `Noch eine Reihe. ${kennt(R3, 1, 2)}`),
    ]),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild: ganz, rede: 'Hier siehst du noch einmal die erste Reihe.', text: `Warum sind es von Figur 1 bis Figur ${Z} nur ${g.j} Sprünge? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: 'Figur 1 ist schon da. Der erste Sprung führt erst zu Figur 2.' }] : []),
  ]
  return { aufgaben, bildText: 'Ein Strahl mit Figur 1, 2, 3 und einer weit entfernten Figur', rede: `Vier Kinder suchen Figur ${Z} einer Reihe aus Plättchen. ${kennt(R, 1, 2)}`, lob: 'Merke dir: Prüfe bei jeder Rechnung den Start, die Anzahl Sprünge und den Zuwachs.' }
}

export const STATIONEN_2: Bauplan[] = [
  { id: 'we1', titel: 'Springen', bau: (r, n) => ({ sprung: springen(r, n) }) },
  { id: 'we2', titel: 'Die Abkürzung', bau: (r, n) => ({ sprung: abkuerzung(r, n) }) },
  { id: 'we3', titel: 'Mitten in der Folge starten', bau: (r, n) => ({ sprung: mittendrin(r, n) }) },
  { id: 'we4', titel: 'Wer hat recht?', bau: (r, n) => ({ sprung: werHatRecht(r, n) }) },
]

/* ═══════ Lernkontrolle: leicht eine Aufgabe, mittel und schwer zwei ═══════ */
export function kontrolleSprung(niveau: Niveau, kind: string, samen: number, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind, [ab, zu] = [[9, 12], [14, 25], [28, 50]][VON[niveau]]
  /* Jeder Platz in der Klasse bekommt eine eigene Reihe mit eigener Figur */
  const alle = ZUWACHS[VON[niveau]].flatMap((k) => bis(9).filter((s) => s !== k).flatMap((s) => Array.from({ length: zu - ab + 1 }, (_, i) => ({ s, k, F: ab + i }))))
  const x = zufall(hash(`${wurzel}|mischenS2L1b|${samen}`)).mischen(alle)[(hash(`${wurzel}#kontrolleS2L1b#${samen}`) + (platz ?? 0)) % alle.length]
  const r = zufall(hash(`${kind}|${platz}|kontrolleS2L1b|${x.s}-${x.k}-${x.F}|${samen}`)), g = weg(x, 1, x.F)
  const k3: KontrollAufgabe = { id: 'k3', station: 'we2', lernziel: 'tv-3-1', titel: 'Weit entfernte Figur', teile: [
    { frage: `In einer Reihe aus Plättchen kennst du zwei Figuren. ${kennt(x, 1, 2)} Bei jeder neuen Figur kommen gleich viele dazu. Wie viele Sprünge sind es von Figur 1 bis Figur ${x.F}?`, art: 'zahl', richtig: String(g.j), etikett: 'Sprünge:', fehler: [{ antwort: String(x.F), text: NICHT_DA }], tipp: 'Ein Sprung geht immer von einer Figur zur nächsten. Zähle von Figur 1 aus.', hinweise: ['Springt man auch zu Figur 1?', 'Es ist immer ein Sprung weniger als die Figurnummer.', 'Von Figur 1 bis Figur 3 sind es zum Beispiel 2 Sprünge.'] },
    { frage: `Wie viele Plättchen hat Figur ${x.F}?`, art: 'zahl', richtig: String(g.w), etikett: 'Plättchen:', fehler: [{ antwort: String(g.w + x.k), text: ZU_VIEL }, { antwort: String(g.j * x.k), text: 'Das sind nur die Sprünge. Die Plättchen von Figur 1 fehlen noch.' }], tipp: 'Rechne alle Sprünge zusammen. Zähle dann die Plättchen von Figur 1 dazu.', hinweise: ['Wie viel kommt bei jedem Sprung dazu?', 'Rechne Figur 1 + Anzahl Sprünge ⋅ Zuwachs.', `Der Zuwachs ist ${x.k}.`] },
  ] }
  if (niveau === 'leicht') return [k3]
  const q = reihe(r, niveau, [x.k]), F = weit(r, niveau), h = weg(q, 1, F)
  const wege = r.mischen([[h.text, ''], [`${h.a} + ${F} ⋅ ${q.k}`, `Zähle die Sprünge von Figur 1 bis Figur ${F} noch einmal.`], [`${h.j} ⋅ ${q.k}`, 'Hier fehlen die Plättchen von Figur 1.'], [`${h.a + q.k} + ${h.j} ⋅ ${q.k}`, 'Diese Rechnung startet mit der falschen Anzahl Plättchen.']])
  const p = reihe(r, niveau, [x.k, q.k]), y = mitten(r, niveau, p), m = weg(p, y.m, y.Z)
  return [k3, { id: 'k4', station: 'we3', lernziel: 'tv-3-1', titel: 'Rechnung und Start', teile: [
    { frage: `Das ist eine andere Reihe aus Plättchen. Figur 1 hat ${h.a} Plättchen. Bei jeder neuen Figur kommen ${q.k} dazu. Welche Rechnung passt zu Figur ${F}?`, art: 'wahl', antworten: wege.map((w) => w[0]), richtig: String(wege.findIndex((w) => !w[1])), fehler: wege.flatMap((w, i) => (w[1] ? [{ antwort: String(i), text: w[1] }] : [])), hinweise: ['Womit startet die Rechnung?', 'Suche Plättchen am Start + Anzahl Sprünge ⋅ Zuwachs.', 'Prüfe bei jeder Rechnung zuerst die Anzahl Sprünge. Figur 1 ist schon da.'] },
    { frage: `In einer dritten Reihe kennst du nur zwei Figuren. ${kennt(p, y.v, y.m)} Bei jeder neuen Figur kommen gleich viele dazu. Wie viele Plättchen hat Figur ${y.Z}?`, art: 'zahl', richtig: String(m.w), etikett: 'Plättchen:', fehler: [{ antwort: String(m.w + p.k), text: `Das ist ein Sprung zu viel. Figur ${y.m} ist schon da.` }, { antwort: String(m.j * p.k), text: `Die Plättchen von Figur ${y.m} fehlen noch.` }], tipp: `Berechne zuerst den Zuwachs. Zähle dann die Sprünge von Figur ${y.m} aus.`, hinweise: ['Wie viel kommt bei jedem Sprung dazu?', `Starte bei Figur ${y.m}. Rechne Anzahl Sprünge ⋅ Zuwachs und zähle die Plättchen am Start dazu.`, y.d > 1 ? `Von Figur ${y.v} bis Figur ${y.m} sind es ${y.d} Sprünge. Teile den Unterschied durch ${y.d}.` : `Der Unterschied von Figur ${y.v} zu Figur ${y.m} ist der Zuwachs.`] },
  ] }]
}
