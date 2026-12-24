/* 2. Sek, Lektion 2 «Besondere Folgen», Schritt 4 (mittel und schwer): Würfel aus Kleinwürfeln.
   Ein Würfel mit Kante n hat n Schichten mit je n² Kleinwürfeln, zusammen n³. Alle Zahlen hängen vom Kind ab. */
import type { Folge, FolgeAufgabe, FolgeBilder, Plan } from './lernenSek2L2'
import type { KontrollAufgabe } from './lernenL1'
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { bis, fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { tausender } from './zahlAnzeige'

/** Eine Figur aus Kleinwürfeln: k ist die Länge einer Kante */
export interface WuerfelFigur {
  k: number
  /** So viele Schichten liegen aufeinander, ohne Angabe ist es ein ganzer Würfel */
  schichten?: number
  /** Die Schichten sind auseinandergezogen */
  auf?: boolean
  /** Einzelne Reihen, so lang wie eine Kante, und einzelne Kleinwürfel, vor dem Würfel */
  staebe?: number
  einzeln?: number
  name?: string
  /** Zahl an der vorderen Kante */
  seite?: string | number
}
/** platz: Für einen Würfel mit dieser Kante ist in jedem Feld Platz (die Zeichnung springt nicht) */
export interface WuerfelBild { art: 'wuerfel'; figuren: WuerfelFigur[]; platz?: number; /** Platz nach der Höhe, in Kleinwürfeln */ hoch?: number }

export const ZIEL_WUERFEL = 'tv-7-3'
const T = tausender
const hoch3 = (n: number) => n ** 3
const drei = (k: number) => `${k} ⋅ ${k} ⋅ ${k} = ${T(hoch3(k))}`
const W = (...figuren: WuerfelFigur[]): WuerfelBild => ({ art: 'wuerfel', figuren })
const NUR_SCHICHT = 'Das ist nur eine Schicht. Wie viele Schichten hat der Würfel?'
const DREI_KANTEN = 'Du hast ⋅ 3 gerechnet. Gesucht sind aber alle Kleinwürfel in allen Schichten.'
const wuerfelFallen = (k: number): [number, string][] => [[k * k, NUR_SCHICHT], [3 * k, DREI_KANTEN], [6 * k * k, 'So viele Felder siehst du aussen. Gesucht sind alle Kleinwürfel, auch die im Innern.']]
/** Terme und ihre Werte */
const WERT: Record<string, (n: number) => number> = { '3n': (n) => 3 * n, 'n+3': (n) => n + 3, 'n²': (n) => n * n, 'n³': hoch3, 'n³+n': (n) => hoch3(n) + n, '3n²': (n) => 3 * n * n }

/* ═══════ Station 1: Schichten stapeln (der erste Würfel ist der aus der Theorie) ═══════ */
function stapeln(r: Zufall, niveau: Niveau): Folge {
  const schwer = niveau === 'schwer', a = schwer ? r.int(4, 5) : r.int(3, 4), b = schwer ? r.int(6, 8) : r.wahl([5, 6]), [c, e] = r.mischen((schwer ? [4, 5, 6, 7, 8, 9] : [3, 4, 5, 6, 7, 8]).filter((x) => x !== a && x !== b))
  const turm = (k: number, rede?: string): FolgeAufgabe => ({ art: 'schichten', kante: k, rede, bild: { ...W({ k, schichten: 1, name: 'Eine Schicht' }, { k, schichten: 0, name: 'Dein Würfel' }), hoch: k + 2 }, geloest: { ...W({ k, schichten: 1, name: 'Eine Schicht' }, { k, name: 'Dein Würfel' }), hoch: k + 2 }, text: 'Lege so viele Schichten aufeinander, bis ein Würfel entsteht.', tipp: 'Das ist noch kein Würfel. Vergleiche die Höhe mit der Länge einer Kante.', hinweise: ['Ein Würfel ist gleich hoch wie breit.', 'Zähle die Kleinwürfel an einer Kante. So hoch muss der Turm werden.'], danach: `Der Würfel hat ${k} Schichten.` })
  const ganz = (k: number): FolgeAufgabe => ({ art: 'zahl', bild: W({ k, auf: true }), geloest: W({ k, seite: k }), vor: 'Der Würfel hat ', nach: ' Kleinwürfel.', richtig: hoch3(k), fallen: fallen(hoch3(k), wuerfelFallen(k)), text: 'Wie viele Kleinwürfel hat der ganze Würfel?', tipp: 'Rechne zuerst eine Schicht aus. Denk dann an alle Schichten.', hinweise: ['Wie viele Kleinwürfel liegen in einer Schicht? Und wie viele Schichten sind es?', 'Rechne die Kleinwürfel einer Schicht ⋅ die Anzahl Schichten.'], danach: `${drei(k)}.` })
  const aufgaben: FolgeAufgabe[] = [
    turm(a), ganz(a),
    { art: 'zahl', rede: `Das ist eine Schicht von einem anderen Würfel. An jeder Kante liegen ${b} Kleinwürfel.`, bild: W({ k: b, schichten: 1, seite: b }), vor: 'In der Schicht liegen ', nach: ' Kleinwürfel.', richtig: b * b, fallen: fallen(b * b, [[2 * b, 'Eine Schicht ist ein Quadrat. Rechne mit ⋅, nicht mit +.'], [4 * b, 'Das ist nur der Rand. Zähle auch die Kleinwürfel in der Mitte.'], [hoch3(b), 'Das ist schon der ganze Würfel. Gefragt ist eine Schicht.']]), text: 'Wie viele Kleinwürfel liegen in dieser Schicht?', tipp: 'Eine Schicht hat gleich viele Reihen wie Kleinwürfel pro Reihe.', hinweise: ['Die Schicht ist ein Quadrat. Wie viele Reihen hat sie?', 'Rechne die Anzahl Reihen ⋅ die Kleinwürfel pro Reihe.'], danach: `${b} ⋅ ${b} = ${b * b}.` },
    turm(b),
    { art: 'zahl', rede: `Von einem Würfel kennst du nur eine Schicht. Darin liegen ${e * e} Kleinwürfel.`, bild: W({ k: e, schichten: 1 }), geloest: W({ k: e, seite: e }), vor: 'Der Würfel hat ', nach: ' Kleinwürfel.', richtig: hoch3(e), fallen: fallen(hoch3(e), [[e * e * 3, 'Der Würfel hat nicht 3 Schichten. Wie lang ist eine Kante?'], [e * e * 4, 'Finde zuerst heraus, wie lang eine Kante ist.'], [e * e * 6, 'Es geht nicht um die Flächen aussen, sondern um die Schichten.'], [e ** 4, 'Es gibt so viele Schichten, wie die Kante lang ist.']]), text: 'Wie viele Kleinwürfel hat der ganze Würfel?', tipp: 'Finde zuerst heraus, wie viele Kleinwürfel an einer Kante liegen.', hinweise: ['Die Schicht ist ein Quadrat. Wie viele Kleinwürfel liegen an einer Kante?', 'Es gibt so viele Schichten, wie Kleinwürfel an einer Kante liegen.'], danach: `Kante ${e}: ${drei(e)}.` },
    { art: 'zahl', rede: `Ein Würfel hat ${hoch3(c)} Kleinwürfel. Er ist hier nicht gezeichnet, das Bild zeigt nur einen Kleinwürfel.`, bild: W({ k: 1 }), geloest: W({ k: c, seite: c }), vor: 'An jeder Kante liegen ', nach: ' Kleinwürfel.', richtig: c, fallen: fallen(c, [[c * c, 'So viele liegen in einer Schicht. Gefragt ist eine Kante.'], [hoch3(c) / 3, 'Teilen durch 3 hilft hier nicht. Du brauchst dreimal dieselbe Zahl mit ⋅.'], [c + 1, 'Rechne nach: Dieser Würfel wäre zu gross.'], [c - 1, 'Rechne nach: Dieser Würfel wäre zu klein.']]), text: 'Wie viele Kleinwürfel liegen an einer Kante?', tipp: 'Probiere eine Zahl aus und rechne Zahl ⋅ Zahl ⋅ Zahl.', hinweise: ['Gesucht ist eine Zahl, die dreimal in der Rechnung steht: Zahl ⋅ Zahl ⋅ Zahl.', 'Probiere aus: Rechne für eine Kante erst die Schicht, dann den ganzen Würfel.'], danach: `${drei(c)}.` },
  ]
  if (schwer) aufgaben.push({ art: 'satz', bild: W({ k: a, auf: true }), rede: 'Das ist noch einmal dein erster Würfel.', text: 'Warum schreibt man die Anzahl Kleinwürfel mit einer Hochzahl 3? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Man rechnet dreimal mit der gleichen Zahl: Reihen ⋅ Kleinwürfel pro Reihe ⋅ Schichten.' })
  return { rede: 'Das ist eine Schicht des Würfels aus der Theorie. Daraus baust du den ganzen Würfel.', bildText: 'Würfel aus Kleinwürfeln', aufgaben, lob: 'Merke dir: Rechne zuerst eine Schicht aus, dann alle Schichten.' }
}

/* ═══════ Station 2: 3n, n² oder n³? ═══════ */
function termBilder(r: Zufall, niveau: Niveau): Folge {
  const schwer = niveau === 'schwer', k = r.int(4, 5) /* nicht 3, dort wäre 3n = n² */, z = r.int(...(schwer ? [6, 9] : [4, 7]) as [number, number]), wurzel = r.wahl((schwer ? [4, 5, 6, 7, 8, 9] : [2, 4, 5, 6]).filter((x) => x !== z)), name = r.wahl(NAMEN)
  const bilder: { term: string; figur: WuerfelFigur }[] = r.mischen([{ term: '3n', figur: { k, schichten: 0, staebe: 3 } }, { term: 'n²', figur: { k, schichten: 1 } }, { term: 'n³', figur: { k } }, ...(schwer ? [{ term: 'n³+n', figur: { k, staebe: 1 } }] : [])])
  const karten = r.mischen([...bilder.map((x) => x.term), ...(schwer ? ['3n²'] : ['n+3'])])
  const TIPP: Record<string, string> = { '3n': 'Hier liegen drei einzelne Reihen. Jede Reihe hat n Kleinwürfel.', 'n²': 'Hier liegt nur eine Schicht. Sie hat n Reihen mit je n Kleinwürfeln.', 'n³': 'Dieser Würfel hat nicht nur eine Schicht, sondern n Schichten.', 'n³+n': 'Neben dem ganzen Würfel liegt noch etwas. Beides gehört in den Term.' }
  /* Zu welchem Term gehören diese zwei Werte? */
  const [n1, n2] = r.wahl(schwer ? [[2, 5], [3, 5], [2, 6], [4, 5], [3, 6]] : [[2, 4], [2, 5], [4, 5], [2, 3], [4, 6]]), ziel = r.wahl(schwer ? ['n³', 'n³+n', '3n²'] : ['n³', 'n²']), l = r.mischen(schwer ? ['3n²', 'n²', 'n³', 'n³+n'] : ['3n', 'n²', 'n³', 'n+3'])
  const falsch = (t: string) => { const n = [n1, n2].find((x) => WERT[t](x) !== WERT[ziel](x))!; return `Setze n = ${n} ein: ${t} ergibt ${WERT[t](n)}, nicht ${WERT[ziel](n)}.` }
  const drei3: FolgeBilder = W({ k: z, schichten: 0, staebe: 3, name: '3n' }, { k: z, schichten: 1, name: 'n²' }, { k: z, name: 'n³' })
  const aufgaben: FolgeAufgabe[] = [
    { art: 'zuordnen', figuren: bilder.map((x) => x.figur), karten, richtig: bilder.map((x) => karten.indexOf(x.term)), tipps: bilder.map((x) => TIPP[x.term]), bild: W(...bilder.map((x) => x.figur)), text: 'Lege zu jedem Bild den passenden Term. Eine Karte bleibt übrig.', tipp: '', hinweise: ['Zähle bei jedem Bild: Sind es Reihen, eine Schicht oder ein ganzer Würfel?', 'Eine Reihe hat n Kleinwürfel, eine Schicht hat n Reihen, ein Würfel hat n Schichten.'], danach: 'Jeder Term steht bei seinem Bild.' },
    { art: 'zahlen', rede: `Jetzt ist n = ${z}. Das Bild zeigt drei Reihen, eine Schicht und den ganzen Würfel.`, bild: drei3, teile: ['3n = ', ', n² = ', ', n³ = ', ''], richtig: [3 * z, z * z, hoch3(z)], fallen: [{ [z + 3]: '3n heisst 3 ⋅ n, nicht n + 3.' }, fallen(z * z, [[2 * z, 'n² heisst n ⋅ n, nicht 2 ⋅ n.']]), fallen(hoch3(z), [[3 * z, 'n³ heisst n ⋅ n ⋅ n, nicht 3 ⋅ n.'], [z * z, 'Das ist n², also nur eine Schicht.']])], text: `Rechne alle drei Terme für n = ${z} aus.`, tipp: 'Schau bei jedem Term das Bild an, das dazugehört.', hinweise: ['Die Hochzahl sagt, wie oft n in der Rechnung steht.', 'n² ist n ⋅ n, und n³ ist n ⋅ n ⋅ n.'], danach: `3 ⋅ ${z} = ${3 * z}, ${z} ⋅ ${z} = ${z * z} und ${drei(z)}.` },
    { art: 'zahl', rede: `${name} setzt für n eine Zahl ein. Dann hat n³ den Wert ${hoch3(wurzel)}.`, bild: W({ k: 1 }), geloest: W({ k: wurzel, seite: wurzel }), vor: 'n = ', nach: '', richtig: wurzel, fallen: fallen(wurzel, [[hoch3(wurzel) / 3, 'n³ heisst nicht 3 ⋅ n. Du brauchst dreimal dieselbe Zahl mit ⋅.'], [wurzel * wurzel, 'Das ist n². Gesucht ist n.']]), text: 'Welche Zahl wurde für n eingesetzt?', tipp: 'Setze eine Zahl ein und rechne nach. Ist das Ergebnis zu gross oder zu klein?', hinweise: ['Stell dir den Würfel vor. Gesucht ist die Länge einer Kante.', 'Probiere mehrere Zahlen aus und rechne jedes Mal n ⋅ n ⋅ n.'], danach: `${drei(wurzel)}.` },
    { art: 'wahl', rede: `Für n = ${n1} ergibt ein Term ${WERT[ziel](n1)}. Für n = ${n2} ergibt er ${WERT[ziel](n2)}.`, bild: { art: 'karten', zahlen: [WERT[ziel](n1), WERT[ziel](n2)], namen: [`n = ${n1}`, `n = ${n2}`] }, text: 'Welcher Term ist es?', antworten: l, richtig: l.indexOf(ziel), tipps: l.map((t) => (t === ziel ? '' : falsch(t))), tipp: '', hinweise: ['Setze die erste Zahl in jeden Term ein.', 'Prüfe den Term auch mit der zweiten Zahl.'], danach: `Der Term ist ${ziel}.` },
  ]
  if (schwer) aufgaben.push({ art: 'satz', rede: `Jemand schreibt: «${k}³ ergibt ${3 * k}.»`, bild: W({ k, auf: true }), text: 'Was wurde hier verwechselt? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: `Es wurde 3 ⋅ ${k} gerechnet, aber ${k}³ heisst ${k} ⋅ ${k} ⋅ ${k}.` })
  return { rede: 'Hier ist n die Länge einer Kante. Jedes Bild gehört zu einem Term.', bildText: 'Reihen, Schichten und Würfel aus Kleinwürfeln', aufgaben, lob: 'Merke dir: 3n sind drei Reihen, n² ist eine Schicht, n³ ist der ganze Würfel.' }
}

/* ═══════ Station 3: Der Vorrat ═══════ */
/** Vorrat für einen Würfel mit Kante k: Es bleibt etwas übrig, reicht aber nicht für den nächsten */
const vorratFuer = (r: Zufall, k: number) => hoch3(k) + r.int(2, hoch3(k + 1) - hoch3(k) - 2)
function vorrat(r: Zufall, niveau: Niveau): Folge {
  const schwer = niveau === 'schwer', [k, m] = r.mischen(schwer ? [5, 6, 7, 8, 9] : [3, 4, 5]), v = vorratFuer(r, k), w = vorratFuer(r, m), max = schwer ? 11 : 7, m3 = hoch3(m), n3 = hoch3(m + 1)
  const rest = (alle: number, ecke: number, frage: string, bild: WuerfelBild): FolgeAufgabe => ({ art: 'zahlen', bild, teile: ['Der Würfel braucht ', ' Kleinwürfel, es bleiben ', ' übrig.'], richtig: [hoch3(ecke), alle - hoch3(ecke)], fallen: [fallen(hoch3(ecke), wuerfelFallen(ecke)), fallen(alle - hoch3(ecke), [[hoch3(ecke), 'So viele stecken im Würfel. Wie viele bleiben vom Vorrat?'], [alle - ecke * ecke, 'Du hast nur eine Schicht abgezogen.']])], text: frage, tipp: 'Rechne den Würfel aus und ziehe ihn vom Vorrat ab.', hinweise: ['Wie viele Kleinwürfel stecken im ganzen Würfel?', 'Der Rest ist der Vorrat − die Kleinwürfel im Würfel.'], danach: `${T(alle)} − ${hoch3(ecke)} = ${alle - hoch3(ecke)}.` })
  const aufgaben: FolgeAufgabe[] = [
    { art: 'vorrat', vorrat: v, max, richtig: k, bild: { ...W({ k: 1 }), platz: max }, text: 'Baue den grössten Würfel, für den der Vorrat reicht.', tipp: '', hinweise: ['Rechne bei jeder Grösse aus, wie viele Kleinwürfel der Würfel braucht.', 'Mach den Würfel grösser, bis der Vorrat nicht mehr reicht. Dann geh einen Schritt zurück.'], danach: `Der grösste Würfel hat Kante ${k}.` },
    rest(v, k, 'Wie viele Kleinwürfel braucht dieser Würfel, und wie viele bleiben übrig?', { ...W({ k, seite: k }), platz: max }),
    { art: 'zahl', rede: `Ein anderer Vorrat hat ${w} Kleinwürfel. Du baust wieder den grössten Würfel, der möglich ist.`, bild: W({ k: 1 }), geloest: W({ k: m, seite: m }), vor: 'Der grösste Würfel hat Kante ', nach: '.', richtig: m, fallen: fallen(m, [[m + 1, 'Dafür reicht der Vorrat nicht. Rechne nach.'], [m - 1, 'Es geht noch grösser. Rechne auch den nächsten Würfel aus.'], [Math.floor(Math.sqrt(w)), 'So gross wäre eine einzige Schicht. Du brauchst aber einen ganzen Würfel.'], [Math.floor(w / 3), 'Teilen durch 3 hilft hier nicht. Rechne verschiedene Würfel aus.']]), text: 'Welche Kante hat der grösste Würfel?', tipp: 'Rechne mehrere Würfel aus und vergleiche sie mit dem Vorrat.', hinweise: ['Schreibe auf, wie viele Kleinwürfel die ersten Würfel haben.', 'Suche die grösste dieser Zahlen, die nicht grösser ist als der Vorrat.'], danach: `${drei(m)}. Der nächste Würfel braucht ${T(n3)}.` },
    { art: 'zahl', bild: W({ k: m, seite: m }), geloest: W({ k: m + 1, seite: m + 1 }), vor: 'Es fehlen ', nach: ' Kleinwürfel.', richtig: n3 - w, fallen: fallen(n3 - w, [[n3 - m3, 'So viele kommen zum Würfel dazu. Einen Teil davon hast du schon als Rest.'], [w - m3, 'Das ist der Rest. Wie viele fehlen noch zum nächsten Würfel?'], [n3, 'So viele braucht der nächste Würfel. Den Vorrat hast du aber schon.']]), text: `Du hast ${w} Kleinwürfel. Wie viele fehlen dir für den nächstgrösseren Würfel?`, tipp: 'Rechne zuerst aus, wie viele Kleinwürfel der nächste Würfel braucht.', hinweise: ['Der nächste Würfel hat an jeder Kante 1 Kleinwürfel mehr.', 'Ziehe deinen Vorrat von den Kleinwürfeln des nächsten Würfels ab.'], danach: `${T(n3)} − ${w} = ${n3 - w}.` },
  ]
  return { rede: `Du hast einen Vorrat von ${v} Kleinwürfeln. Daraus baust du einen möglichst grossen Würfel.`, bildText: 'Ein Würfel, der grösser und kleiner wird', aufgaben, lob: 'Merke dir: Der grösste Würfel braucht höchstens so viele Kleinwürfel, wie du hast.' }
}

/* ═══════ Station 4: Der Würfel wächst ═══════ */
function waechst(r: Zufall, niveau: Niveau): Folge {
  const schwer = niveau === 'schwer', a = schwer ? r.int(4, 7) : r.int(3, 5), c = r.int(2, 9), n = schwer ? r.int(5, 9) : r.int(4, 6), s = schwer ? 2 : 1, d = hoch3(a + 1) - hoch3(a)
  const w = bis(4).map((i) => hoch3(i + s - 1)), z = w.slice(1).map((x, i) => x - w[i]), namen = bis(4).map((i) => `Kante ${i + s - 1}`)
  const antworten = r.mischen([['Es kommen jedes Mal mehr dazu.', ''], ['Es kommen immer gleich viele dazu.', `Vergleiche die Bögen. Zuerst kommen ${z[0]} dazu, dann ${z[1]}.`], ['Es kommt jedes Mal genau 1 mehr dazu.', `Von ${z[0]} auf ${z[1]} ist es viel mehr als 1.`], ['Der Zuwachs verdoppelt sich jedes Mal.', `Das Doppelte von ${z[0]} ist ${2 * z[0]}. Über dem zweiten Bogen steht aber ${z[1]}.`]])
  const reihe = (mehr: Partial<WuerfelFigur>, stufe = 1) => W(...[1, 2, 3].map((k) => ({ k: k + stufe - 1, ...mehr, name: `n = ${k + stufe - 1}` })))
  const aufgaben: FolgeAufgabe[] = [
    { art: 'zahlen', bild: W({ k: a, name: 'Vorher', seite: a }, { k: a + 1, name: 'Nachher', seite: a + 1 }), teile: ['Vorher: ', ', nachher: ', ''], richtig: [hoch3(a), hoch3(a + 1)], fallen: [fallen(hoch3(a), wuerfelFallen(a)), fallen(hoch3(a + 1), wuerfelFallen(a + 1))], text: 'Wie viele Kleinwürfel hat der Würfel vorher, und wie viele nachher?', tipp: 'Rechne bei beiden Würfeln zuerst eine Schicht aus.', hinweise: ['Wie viele Kleinwürfel liegen in einer Schicht? Und wie viele Schichten sind es?', 'Rechne bei jedem Würfel Kante ⋅ Kante ⋅ Kante.'], danach: `${drei(a)} und ${drei(a + 1)}.` },
    { art: 'zahl', bild: W({ k: a, name: 'Vorher', seite: a }, { k: a + 1, name: 'Nachher', seite: a + 1 }), vor: 'Es kommen ', nach: ' Kleinwürfel dazu.', richtig: d, fallen: fallen(d, [[1, 'Nur die Kante wächst um 1. Wie viele Kleinwürfel sind es mehr?'], [(a + 1) ** 2, 'Es kommt nicht nur eine Schicht dazu. Auch die anderen Schichten werden grösser.'], [a * a, 'Es kommt nicht nur eine Schicht dazu. Auch die anderen Schichten werden grösser.'], [hoch3(a + 1), 'Das ist der ganze neue Würfel. Was war vorher schon da?']]), text: 'Wie viele Kleinwürfel kommen dazu?', tipp: 'Vergleiche den neuen Würfel mit dem alten.', hinweise: ['Du kennst beide Anzahlen schon.', 'Rechne den neuen Würfel − den alten Würfel.'], danach: `${hoch3(a + 1)} − ${hoch3(a)} = ${d}.` },
    { art: 'eintragen', rede: `Diese Würfel haben die Kanten ${s}, ${s + 1}, ${s + 2} und ${s + 3}. Auf den Karten steht, wie viele Kleinwürfel sie haben.`, bild: { art: 'bogen', platz: 4, namen, reihen: [{ zahlen: w, dazu: ['', '', ''] }] }, geloest: { art: 'bogen', platz: 4, namen, reihen: [{ zahlen: w, dazu: z.map((x) => `+${x}`) }] }, felder: z.map((richtig, i) => ({ ort: 'dazu', r: 0, i, richtig, tipp: `Der ${i + 1}. Bogen stimmt nicht. Rechne die Zahl nach dem Bogen − die Zahl davor.` })), text: 'Wie viele Kleinwürfel kommen von Würfel zu Würfel dazu?', tipp: '', hinweise: ['Wie gross ist der Unterschied zwischen den zwei Zahlen am Bogen?', 'Rechne bei jedem Bogen die Zahl danach − die Zahl davor.'], danach: `Es kommen ${z[0]}, ${z[1]} und ${z[2]} dazu.` },
    { art: 'wahl', bild: { art: 'bogen', platz: 4, namen, reihen: [{ zahlen: w, dazu: z.map((x) => `+${x}`) }] }, text: 'Was stimmt für den Zuwachs?', antworten: antworten.map((x) => x[0]), richtig: antworten.findIndex((x) => !x[1]), tipps: antworten.map((x) => x[1]), tipp: '', hinweise: ['Vergleiche die Zahlen über den Bögen.', 'Vergleiche den ersten Bogen mit dem zweiten, dann den zweiten mit dem dritten.'], danach: 'Es kommen jedes Mal mehr dazu.' },
    { art: 'term', rede: `Jetzt liegen neben jedem Würfel ${c} einzelne Kleinwürfel.`, bild: reihe({ einzeln: c }), vor: 'Zusammen sind es ', nach: ' Kleinwürfel.', richtig: `n³+${c}`, fallen: [['n³', 'Das ist nur der Würfel. Die einzelnen Kleinwürfel fehlen noch.'], [`n²+${c}`, 'n² ist nur eine Schicht. Hier liegen ganze Würfel.'], [`3n+${c}`, 'n³ heisst n ⋅ n ⋅ n, nicht 3 ⋅ n.'], [`${c}n³`, 'Die einzelnen Kleinwürfel kommen nur einmal dazu.'], [`n+${c}`, 'n ist nur eine Kante. Hier liegen ganze Würfel.']], text: 'Ein Würfel hat Kante n. Schreibe einen Term für alle Kleinwürfel.', tipp: 'Schreibe zuerst den Würfel als Term. Was kommt noch dazu?', hinweise: ['Was ist bei jeder Figur gleich, was wird grösser?', 'Schreibe den Würfel mit einer Hochzahl. Zähle die einzelnen Kleinwürfel dazu.'], danach: `Der Term ist n³+${c}.` },
    { art: 'zahl', bild: reihe({ einzeln: c }), vor: `Für n = ${n} sind es `, nach: ' Kleinwürfel.', richtig: hoch3(n) + c, fallen: fallen(hoch3(n) + c, [[hoch3(n), `Die ${c} einzelnen Kleinwürfel fehlen noch.`], [3 * n + c, 'n³ heisst n ⋅ n ⋅ n, nicht 3 ⋅ n.'], [n * n + c, 'Das ist nur eine Schicht und die einzelnen Kleinwürfel.'], [hoch3(n) * c, 'Die einzelnen Kleinwürfel zählst du dazu, du rechnest nicht mit ⋅.']]), text: `Setze n = ${n} in deinen Term ein.`, tipp: 'Rechne zuerst den Würfel aus, dann die einzelnen Kleinwürfel dazu.', hinweise: ['Was bedeutet die Hochzahl 3?', 'Rechne zuerst n³ aus, erst danach +.'], danach: `${n} ⋅ ${n} ⋅ ${n} + ${c} = ${hoch3(n) + c}.` },
  ]
  if (schwer) aufgaben.push(
    { art: 'term', rede: 'Jetzt liegt neben jedem Würfel eine ganze Reihe. Sie ist so lang wie eine Kante.', bild: reihe({ staebe: 1 }, 2), vor: 'Zusammen sind es ', nach: ' Kleinwürfel.', richtig: 'n³+n', fallen: [['n³+1', 'In der Reihe liegt nicht nur 1 Kleinwürfel. Sie ist so lang wie eine Kante.'], ['n³', 'Das ist nur der Würfel. Die Reihe fehlt noch.'], ['n³+n²', 'Neben dem Würfel liegt keine ganze Schicht, nur eine Reihe.'], ['n²+n', 'n² ist nur eine Schicht. Hier liegen ganze Würfel.'], ['4n', 'n³ heisst n ⋅ n ⋅ n, nicht 3 ⋅ n.']], text: 'Schreibe auch dafür einen Term.', tipp: 'Wie viele Kleinwürfel hat die Reihe bei Kante n?', hinweise: ['Vergleiche die Länge der Reihe mit der Kante des Würfels.', 'Schreibe den Würfel als Term und zähle die Kleinwürfel der Reihe dazu.'], danach: 'Der Term ist n³+n.' },
    { art: 'satz', bild: W({ k: a, name: 'Vorher', seite: a }, { k: a + 1, name: 'Nachher', seite: a + 1 }), rede: 'Das ist noch einmal der Würfel vom Anfang.', text: 'Warum kommt beim Wachsen mehr als eine Schicht dazu? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Der Würfel wird nicht nur höher, sondern auch breiter und tiefer, darum wird jede Schicht grösser.' })
  return { rede: `Ein Würfel hat Kante ${a}. Er wächst, bis er Kante ${a + 1} hat.`, bildText: 'Würfel aus Kleinwürfeln, die grösser werden', aufgaben, lob: 'Merke dir: Wird die Kante um 1 länger, kommen viele Kleinwürfel dazu.' }
}

export const STATIONEN_4: Plan[] = [
  { id: 'wu1', titel: 'Schichten stapeln', bau: stapeln },
  { id: 'wu2', titel: '3n, n² oder n³?', bau: termBilder },
  { id: 'wu3', titel: 'Der Vorrat', bau: vorrat },
  { id: 'wu4', titel: 'Der Würfel wächst', bau: waechst },
]
export const MERKE_4 = ['n² ist eine Schicht, n³ ist der ganze Würfel.', 'Rechne zuerst eine Schicht aus, dann ⋅ die Anzahl Schichten.']

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleWuerfel(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  if (niveau === 'leicht') return []
  const schwer = niveau === 'schwer', nr = hash(`${wurzel}#kontrolleWuerfel#${samen}`) + platz
  /* Jeder Platz in der Klasse hat eigene Zahlen */
  const eigene = <X,>(name: string, l: X[]): X => zufall(hash(`${wurzel}|${name}|${samen}`)).mischen(l)[nr % l.length]
  const zahl = (frage: string, richtig: number, hinweise: string[], fehler: [number, string][]): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett: 'Zahl:', hinweise, fehler: Object.entries(fallen(richtig, fehler)).map(([antwort, text]) => ({ antwort, text })) })
  const [k, m, rest] = eigene('wuerfelVorrat', (schwer ? [5, 6, 7, 8, 9] : [4, 5, 6, 7]).flatMap((x) => (schwer ? [4, 5, 6, 7, 8, 9] : [3, 4, 5]).filter((y) => y !== x).flatMap((y) => bis(12).map((q) => [x, y, q + 9])))), v = hoch3(m) + rest
  const [c, n] = eigene('wuerfelTerm', bis(9).slice(1).flatMap((x) => (schwer ? [4, 5, 6, 7, 8, 9] : [3, 4, 5, 6, 7]).map((y) => [x, y])))
  const satz = schwer ? `Ein Würfel hat Kante n. Du nimmst ${c} Kleinwürfel weg.` : `Ein Würfel hat Kante n. Daneben liegen ${c} einzelne Kleinwürfel.`, zeichen = schwer ? '−' : '+', f = schwer ? -1 : 1, wert = hoch3(n) + f * c
  return [
    { id: 'k7', station: 'wu1', lernziel: ZIEL_WUERFEL, titel: 'Würfel', teile: [
      zahl(`Ein Würfel besteht aus Kleinwürfeln. An jeder Kante liegen ${k} Kleinwürfel. Wie viele Kleinwürfel hat der ganze Würfel?`, hoch3(k), ['Wie viele Kleinwürfel liegen in einer Schicht? Und wie viele Schichten sind es?', 'Rechne die Kleinwürfel einer Schicht ⋅ die Anzahl Schichten.', `Eine Schicht hat ${k * k} Kleinwürfel.`], wuerfelFallen(k)),
      zahl(`Du hast ${v} Kleinwürfel und baust daraus den grössten Würfel, der möglich ist. Wie viele Kleinwürfel bleiben übrig?`, rest, ['Welcher Würfel ist gerade noch möglich?', 'Rechne mehrere Würfel aus. Ziehe den grössten möglichen vom Vorrat ab.', `Der grösste mögliche Würfel hat Kante ${m}.`], [[hoch3(m), 'So viele stecken im Würfel. Wie viele bleiben übrig?'], [m, 'Das ist die Kante. Gefragt ist der Rest.'], [v - hoch3(m - 1), 'Es ist noch ein grösserer Würfel möglich.']]),
    ] },
    { id: 'k8', station: 'wu4', lernziel: ZIEL_WUERFEL, titel: 'Terme mit n³', teile: [
      { frage: `${satz} Schreibe einen Term für die Anzahl Kleinwürfel. Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².`, art: 'term', gleichwertig: true, richtig: `n³${zeichen}${c}`, etikett: 'Term:', hinweise: ['Wie schreibst du den ganzen Würfel als Term?', schwer ? 'Schreibe den Würfel mit einer Hochzahl. Ziehe ab, was fehlt.' : 'Schreibe den Würfel mit einer Hochzahl. Zähle dazu, was daneben liegt.', 'Der Würfel hat n Schichten mit je n² Kleinwürfeln.'], fehler: [{ antwort: `n²${zeichen}${c}`, text: 'n² ist nur eine Schicht, nicht der ganze Würfel.' }, { antwort: `3n${zeichen}${c}`, text: 'Ein Würfel hat n ⋅ n ⋅ n Kleinwürfel, nicht 3 ⋅ n.' }, { antwort: 'n³', text: schwer ? 'Das ist der ganze Würfel. Die Kleinwürfel, die fehlen, musst du noch abziehen.' : 'Das ist nur der Würfel. Die einzelnen Kleinwürfel fehlen noch.' }] },
      zahl(`${satz} Wie viele Kleinwürfel sind es für n = ${n}?`, wert, ['Setze die Zahl für n in deinen Term ein.', `Rechne zuerst den ganzen Würfel aus, dann ${zeichen}.`, `Eine Schicht hat ${n * n} Kleinwürfel.`], [[hoch3(n), schwer ? 'Du hast noch nichts weggenommen.' : 'Die einzelnen Kleinwürfel fehlen noch.'], [n * n + f * c, 'Du hast nur eine Schicht gerechnet.'], [3 * n + f * c, 'Du hast 3 ⋅ n gerechnet. Der Würfel hat aber n ⋅ n ⋅ n Kleinwürfel.'], [hoch3(n) - f * c, schwer ? 'Die Kleinwürfel nimmst du weg. Rechne mit −.' : 'Die Kleinwürfel kommen dazu. Rechne mit +.']]),
    ] },
  ]
}
