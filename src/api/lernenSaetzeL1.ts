/* Deutsch, Thema «Sätze» (d15), 3. Sek, Lektion 1 «Einfache und zusammengesetzte Sätze».
   Schritt 1 Personalformen finden, 2 einfach oder zusammengesetzt, 3 Hauptsatz und Nebensatz, 4 Bauplan eines Satzes (nicht auf leicht).
   Die Stationen laufen in SatzStation.vue. Die Sätze stehen in saetzeBank.ts, jedes Kind bekommt andere. Lernkontrolle: lernenSaetzeKontrolle.ts, Theorie: lernenSaetzeTheorie.ts. */
import type { ErkBild } from './erklaerungKarte'
import { gross } from './faelle2'
import { klassenKind, PLATZ_MAX, type Schritt, type Seeds, type Station } from './lernenL1'
import type { Niveau, Zufall } from './lernenSek2Basis'
import { keineForm, pfListe } from './nebensaetze'
import { alleWoerter, nur, ORD, satzBild, type Gefuege } from './nebensatzSatz'
import { hash, zufall } from './plaettchen'
import { einfachWahl, einfachWeg, einleiteTipps, formTipps, geloest, mitVerb, pfVon, planKurz, planText, planWahl, ZWEI, zweiSatz } from './saetze1'
import { EINFACHE, GRUND, grundSatz, HAUPTSAETZE, MITTE, NEBENSAETZE, PERSONEN, personSatz, UMBAU, VORNAMEN, ZWEITEILIG } from './saetzeBank'

interface Basis { rede?: string; text: string; hinweise: string[]; /** Steht nach der Lösung da */ danach: string; /** Der Satz im Bild. Nach der Lösung zeigt er den Stand «nach» */ bild?: ErkBild; /** Nach der Lösung steht ein anderer Satz im Bild */ bildDanach?: ErkBild; /** Ganze Sätze als Text im Bild */ saetze?: string[] }
export type SatzAufgabe = Basis & (
  /** Wörter im Satz antippen. tipps: pro Wort, falls es nicht dazugehört */
  | { art: 'tippen'; woerter: string[]; richtig: number[]; tipps: string[]; fehlt: string; farbe: 'verb' | 'haupt' | 'neben' }
  /** Den Satz zwischen den Wörtern trennen. grenzen: nach diesen Wörtern */
  | { art: 'schneiden'; woerter: string[]; grenzen: number[]; tipps: string[]; fehlt: string }
  | { art: 'koerbe'; koerbe: string[]; farbig?: boolean; karten: { text: string; korb: number; tipp: string }[] }
  | { art: 'wahl'; antworten: { text: string; tipp: string }[]; richtig: number; /** Die gewählte Antwort steht als ganzer Satz im Bild */ alsSatz?: boolean }
  /** Ein Wort oder einen Teilsatz schreiben. fallen: Tipp zu einer bestimmten falschen Antwort (Schlüssel aus wortSchluessel) */
  | { art: 'wort'; vor: string; nach: string; richtig: string[]; fallen: Record<string, string>; tipp: string; breit?: boolean; zahl?: boolean }
  /** Karten in die richtige Reihenfolge legen */
  | { art: 'bauen'; vor: string; karten: string[]; richtig: string[]; tipps: string[] }
  /** Jedem Teilsatz den Namen geben */
  | { art: 'schilder'; teile: { text: string; neben: boolean; tipp: string }[] }
  | { art: 'satz'; muster: string })
/** g: der Satz, an dem die Theorie erklärt. einfach: ein langer einfacher Satz. paar: derselbe Inhalt mit «denn» und «weil» */
export interface SatzStation { rede: string; bildText: string; lob: string; aufgaben: SatzAufgabe[]; g?: Gefuege; einfach?: Gefuege; paar?: { denn: Gefuege; weil: Gefuege } }

const STUFE: Record<Niveau, 0 | 1 | 2> = { leicht: 0, mittel: 1, schwer: 2 }
const ZAHL = ['null', 'eins', 'zwei', 'drei', 'vier']
/** So viele verschiedene Einträge, zufällig */
const zieh = <T,>(r: Zufall, l: T[], n: number, ohne: T[] = []) => r.mischen(l.filter((x) => !ohne.includes(x))).slice(0, n)
const ruhig = (g: Gefuege): ErkBild => satzBild(g, {}, geloest(g))
const nurVerben = (g: Gefuege): ErkBild => satzBild(g, {}, { verben: mitVerb(g), schild: 'name' })
function auswahl(r: Zufall, l: { text: string; feedback: string }[]): { antworten: { text: string; tipp: string }[]; richtig: number } {
  const m = r.mischen(l)
  return { antworten: m.map((x) => ({ text: x.text, tipp: x.feedback })), richtig: m.findIndex((x) => !x.feedback) }
}

/* ---------- Aufgaben, die mehrmals vorkommen ---------- */
const formenTippen = (g: Gefuege, rede?: string): SatzAufgabe => {
  const l = alleWoerter(g)
  return { art: 'tippen', rede, bild: nurVerben(g), farbe: 'verb', text: g.teile.length > 1 ? 'Tippe alle Personalformen an.' : 'Tippe an, was sich mit der Person ändert.', woerter: l.map((w) => w.t), richtig: l.flatMap(({ nr, i }, k) => (g.teile[nr].v === i ? [k] : [])), tipps: l.map(({ nr, i }) => (g.teile[nr].v === i ? '' : keineForm(g.teile[nr], i))),
    fehlt: 'Bis hier stimmt es. Es gibt noch eine Personalform.', hinweise: ['Setze «ich» oder «wir» ein. Welches Wort ändert sich?', 'Suche in jedem Teil des Satzes ein Verb, das zu einer Person passt.'], danach: g.teile.length > 1 ? `Personalformen: ${pfListe(g)}` : `Personalform: «${pfVon(g.teile[0])}»` }
}
const teilTippen = (g: Gefuege, neben: boolean, rede?: string): SatzAufgabe => {
  const l = alleWoerter(g), was = neben ? 'Nebensatz' : 'Hauptsatz'
  return { art: 'tippen', rede, bild: ruhig(g), farbe: neben ? 'neben' : 'haupt', text: `Tippe den ganzen ${was} an.`, woerter: l.map((w) => w.t), richtig: l.flatMap(({ nr }, k) => (g.teile[nr].neben === neben ? [k] : [])), tipps: l.map(({ nr, i }) => `«${nur(g.teile[nr].w[i])}» gehört zu einem anderen Teilsatz. Schau, wo dort die Personalform steht.`),
    fehlt: `Bis hier stimmt es. Zum ${was} gehören noch mehr Wörter.`, hinweise: ['Suche zuerst alle Personalformen.', neben ? 'Welche Personalform steht am Schluss ihres Teilsatzes? Dort ist der Nebensatz.' : 'Welcher Teil bleibt übrig, wenn du alle Nebensätze weglässt?'], danach: `Der ${was}: «${g.teile.filter((x) => x.neben === neben).map((x) => x.text).join(' … ')}»` }
}
function trennen(g: Gefuege, rede?: string): SatzAufgabe {
  const l = alleWoerter(g), woerter = l.map((w) => (w.i === g.teile[w.nr].w.length - 1 ? w.t.replace(/,$/, '') : w.t)), grenzen = l.flatMap((w, k) => (k < l.length - 1 && l[k + 1].nr !== w.nr ? [k] : []))
  return { art: 'schneiden', rede, bild: satzBild(g, {}, { verben: mitVerb(g), auf: g.teile.map((_, i) => i).slice(1), rahmen: g.teile.map((_, i) => i), schild: 'zahl' }), text: grenzen.length > 1 ? 'Trenne den Satz in seine drei Teilsätze. Tippe zwischen die Wörter.' : 'Trenne den Satz in seine zwei Teilsätze. Tippe zwischen die Wörter.', woerter, grenzen,
    tipps: l.map(({ nr }) => `Hier trennst du etwas, das zusammengehört. Zu «${pfVon(g.teile[nr])}» gehören noch mehr Wörter.`), fehlt: 'Bis hier stimmt es. Es fehlt noch eine Grenze.', hinweise: ['Suche zuerst die Personalformen.', 'Welche Wörter gehören zu welcher Personalform? Dazwischen liegt die Grenze.'], danach: g.teile.map((x) => `«${x.text}»`).join(' und ') }
}
const wahlAufgabe = (r: Zufall, x: Omit<Extract<SatzAufgabe, { art: 'wahl' }>, 'art' | 'antworten' | 'richtig'>, l: [string, string][]): SatzAufgabe => ({ art: 'wahl', ...x, ...auswahl(r, l.map(([text, feedback]) => ({ text, feedback }))) })
const bauWahl = (r: Zufall, g: Gefuege, rede?: string): SatzAufgabe => ({ art: 'wahl', rede, bild: satzBild(g, {}, { verben: mitVerb(g), schild: 'zahl' }), text: 'Ist das ein einfacher oder ein zusammengesetzter Satz?', hinweise: ['Lass dich nicht von der Länge täuschen.', 'Zähle, wie viele Personalformen der Satz hat.'], danach: einfachWeg(g), ...auswahl(r, einfachWahl(g)) })
const zaehlen = (g: Gefuege, rede?: string): SatzAufgabe => {
  const n = g.teile.length
  return { art: 'wort', zahl: true, rede, bild: satzBild(g, {}, { verben: mitVerb(g), auf: g.teile.map((_, i) => i).slice(1), rahmen: g.teile.map((_, i) => i), schild: 'zahl' }), text: 'Wie viele Teilsätze hat dieser Satz?', vor: 'Teilsätze:', nach: '', richtig: [String(n)], fallen: Object.fromEntries([0, 1, 2, 3, 4, 5].filter((z) => z !== n).map((z) => [String(z), z > n ? 'So viele Personalformen hat der Satz nicht. Prüfe jedes Verb einzeln.' : z ? 'Es gibt noch eine Personalform. Lies bis zum Schluss.' : 'Jeder Satz hat mindestens eine Personalform.'])), tipp: 'Zähle die Personalformen.', hinweise: ['Suche zuerst alle Verben.', 'Zu jeder Personalform gehört genau ein Teilsatz.'], danach: n > 1 ? `${gross(ZAHL[n])} Personalformen, also ${ZAHL[n]} Teilsätze.` : `Nur «${pfVon(g.teile[0])}» ist eine Personalform. Der Satz ist einfach.` }
}
const schilder = (g: Gefuege, rede?: string): SatzAufgabe => ({ art: 'schilder', rede, bild: ruhig(g), text: 'Gib jedem Teilsatz den richtigen Namen.', teile: g.teile.map((x) => ({ text: x.text, neben: x.neben, tipp: `Schau auf «${pfVon(x)}» in «${x.text}». Steht es am Schluss oder an zweiter Stelle?` })), hinweise: ['Lies jeden Teilsatz einzeln vor. Klingt er fertig?', 'Am Schluss steht die Personalform nur im Nebensatz.'], danach: planText(planKurz(g)) })
const eigener = (text: string, muster: string, rede: string, hinweise: string[]): SatzAufgabe => ({ art: 'satz', rede, text, muster, hinweise, danach: '' })

/* ═══════ Schritt 1: Personalformen finden ═══════ */
const THEMEN: [string, string][] = [['Beruf', 'Ich schnuppere in einer Schreinerei, weil ich gern mit Holz arbeite.'], ['Reise', 'Wir fuhren ans Meer, obwohl es dort oft regnet.'], ['Sport', 'Unser Team trainiert hart, damit wir das Turnier gewinnen.'], ['Musik', 'Mein Bruder spielt Schlagzeug, aber die Nachbarn mögen das nicht.'], ['Freundschaft', 'Ich vertraue Lea, denn sie hört mir immer zu.'], ['Essen', 'Wenn meine Tante kocht, riecht das ganze Haus nach Gewürzen.']]
function personWechseln(r: Zufall, niveau: Niveau): SatzStation {
  const p = r.wahl(PERSONEN), name = r.wahl(VORNAMEN), g = personSatz(p, name), x = g.teile[0], v = pfVon(x), rest = x.w.slice(x.v + 1).join(' ')
  const mit = (wer: 'ich' | 'wir', rede?: string): SatzAufgabe => ({ art: 'wort', rede, bild: satzBild(g, {}, { verben: [0] }), text: `Setze «${wer}» statt «${name}» ein. Schreibe das Verb so, dass es passt.`, vor: gross(wer), nach: `${rest}.`, richtig: [p[wer]], fallen: { [v]: `So heisst es bei ${name}. Sprich den Satz mit «${wer}».`, [p[wer === 'ich' ? 'wir' : 'ich']]: `So heisst es bei «${wer === 'ich' ? 'wir' : 'ich'}».` }, tipp: `Sprich laut: «${gross(wer)} … ${rest}.» Achte auf die Endung.`, hinweise: [`Ersetze nur den Namen. Was sagst du dann?`, `Gesucht ist dasselbe Verb wie «${v}», nur mit einer anderen Endung.`], danach: `${name} ${v}, ${wer} ${p[wer]}: Das Verb richtet sich nach der Person.` })
  const woran = wahlAufgabe(r, { rede: 'Fasse es zusammen.', bild: nurVerben(g), text: 'Woran erkennst du eine Personalform sicher?', hinweise: ['Denke daran, was beim Wechseln der Person passiert ist.', 'Nur eine Antwort gilt in jedem Satz.'], danach: 'Wechselst du die Person, ändert sich die Personalform.' },
    [['Sie ändert sich, wenn die Person wechselt.', ''], ['Sie steht immer an zweiter Stelle.', `Schau auf «${pfVon(g.teile[1])}». An welcher Stelle steht es in seinem Teilsatz?`], ['Sie ist immer das letzte Wort im Satz.', `Schau auf «${v}». Steht es am Schluss?`], ['Sie sagt immer, was jemand gerade tut.', 'Auch «ist» oder «hat» sind Personalformen. Was passiert, wenn du die Person wechselst?']])
  return { g, rede: 'Das Verb passt sich der Person an.', bildText: 'Ein Satz mit zwei Personalformen', lob: 'Merke dir: Was sich mit der Person ändert, ist die Personalform.', aufgaben: niveau === 'leicht' ? [mit('ich'), mit('wir'), formenTippen(g, 'Jetzt suchst du im ganzen Satz.')] : [mit(niveau === 'schwer' ? 'wir' : 'ich'), formenTippen(g, 'Jetzt suchst du im ganzen Satz.'), woran] }
}
const zweiteilig = (n: 0 | 1 | 2) => (n === 0 ? ZWEITEILIG : [...NEBENSAETZE[n], ...HAUPTSAETZE[n]].filter((g) => g.teile.some((x) => x.starr.length)))
function formOderNicht(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], [a, b, c, d] = zieh(r, zweiteilig(n), 4)
  const sortieren = (...l: Gefuege[]): SatzAufgabe => ({ art: 'koerbe', saetze: l.map((g) => g.text), text: 'Lege jedes Wort in den richtigen Korb.', koerbe: ['Personalform', 'anderer Teil des Verbs'], karten: einmal(r.mischen(l.flatMap((g) => g.teile.flatMap((x) => [...(x.v < 0 ? [] : [{ text: pfVon(x), korb: 0, tipp: `«${pfVon(x)}»: Sprich den Teilsatz mit «ich» und mit «wir». Ändert sich das Wort?` }]), ...x.starr.map((i) => ({ text: nur(x.w[i]), korb: 1, tipp: `«${nur(x.w[i])}»: Sprich den Teilsatz mit «ich» und mit «wir». Ändert sich das Wort?` }))])))),
    hinweise: ['Ein Verb kann aus zwei Teilen bestehen. Nur einer davon richtet sich nach der Person.', 'Wechsle die Person: Was gleich bleibt, ist keine Personalform.'], danach: 'Partizip, Infinitiv und Vorsilbe bleiben gleich. Nur die Personalform ändert sich.' })
  const suche = (g: Gefuege, rede?: string): SatzAufgabe => {
    const k = g.teile.findIndex((x) => x.starr.length), x = g.teile[k], teil = nur(x.w[x.starr[0]])
    return { art: 'wort', rede, bild: satzBild(g, {}, { verben: [k], schild: 'name' }), text: `«${teil}» ist nur ein Teil des Verbs. Schreibe die Personalform auf, die dazugehört.`, vor: 'Personalform:', nach: '', richtig: [pfVon(x)], fallen: formTipps(g, k), tipp: `Suche im gleichen Teilsatz wie «${teil}».`, hinweise: [`Lies nur den Teilsatz, in dem «${teil}» steht.`, 'Welches Wort ändert sich dort mit «ich» und «wir»?'], danach: `«${pfVon(x)} … ${teil}» gehört zusammen. Die Personalform ist «${pfVon(x)}».` }
  }
  return { rede: 'Viele Verben bestehen aus zwei Teilen.', bildText: 'Sätze mit zweiteiligen Verben', lob: 'Merke dir: Bei zweiteiligen Verben ist nur ein Teil die Personalform.', aufgaben: [sortieren(a, b), suche(c, 'Jetzt suchst du den passenden Teil.'), suche(d)] }
}
/** Dasselbe Wort nur einmal */
const einmal = <T extends { text: string }>(l: T[]) => l.filter((x, i) => l.findIndex((y) => y.text === x.text) === i)
function formenSuchen(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], a = r.wahl(NEBENSAETZE[n]), b = r.wahl(HAUPTSAETZE[n]), c = r.wahl(n ? EINFACHE[n] : NEBENSAETZE[0].filter((x) => x !== a))
  return { rede: 'Jetzt suchst du ohne Hilfe.', bildText: 'Ein Satz, in dem du Personalformen antippst', lob: 'Du findest die Personalformen auch in langen Sätzen.', aufgaben: [formenTippen(a), formenTippen(b), formenTippen(c, n ? 'Vorsicht: Dieser Satz ist anders gebaut.' : undefined)] }
}
function formenPruefen(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], [wer] = zieh(r, VORNAMEN, 1), a = r.wahl(HAUPTSAETZE[n ? 1 : 0]), b = r.wahl(NEBENSAETZE[n]), c = r.wahl(zweiteilig(n).filter((x) => x !== a && x !== b)), k = c.teile.findIndex((x) => x.starr.length), teil = nur(c.teile[k].w[c.teile[k].starr[0]])
  const [x0, x1] = a.teile, nomen = nur(x1.w.find((w, i) => i !== x1.v && !x1.starr.includes(i) && /^[A-ZÄÖÜ]/.test(w) && !VORNAMEN.includes(nur(w))) ?? x1.w[x1.v ? 0 : 1])
  const urteil = wahlAufgabe(r, { bild: nurVerben(a), text: `${wer} sagt: «Dieser Satz hat nur eine Personalform, nämlich ‹${pfVon(x0)}›.» Stimmt das?`, hinweise: ['Lies den Satz bis zum Schluss.', 'Setze im zweiten Teil eine andere Person ein.'], danach: `Personalformen: ${pfListe(a)}` },
    [[`Nein, auch «${pfVon(x1)}» ändert sich mit der Person.`, ''], ['Ja, jeder Satz hat genau eine Personalform.', 'Ein Satz kann mehrere Teilsätze haben. Lies ihn bis zum Schluss.'], [`Nein, auch «${nomen}» ist eine Personalform.`, `«${nomen}» ist kein Verb. Suche ein Wort, das sich mit der Person ändert.`], ['Ja, denn die Personalform steht immer im ersten Teil.', 'Schau auch im zweiten Teil nach einem Verb.']])
  const z = n === 2 ? 2 : 1, schreiben: SatzAufgabe = { art: 'wort', bild: nurVerben(b), rede: 'Jetzt ein anderer Satz.', text: `Schreibe die Personalform aus dem ${ORD[z]} Teilsatz auf.`, vor: 'Personalform:', nach: '', richtig: [pfVon(b.teile[z])], fallen: formTipps(b, z), tipp: `Suche das Verb im ${ORD[z]} Teilsatz.`, hinweise: ['Die Kommas zeigen dir hier, wo ein neuer Teilsatz beginnt.', 'Welches Wort ändert sich dort, wenn du die Person wechselst?'], danach: `Personalformen: ${pfListe(b)}` }
  const grund = wahlAufgabe(r, { bild: nurVerben(c), rede: 'Jetzt begründest du.', text: `Warum ist «${teil}» in diesem Satz keine Personalform?`, hinweise: ['Sprich den Teilsatz mit «ich» und mit «wir».', 'Denke an die Probe mit der anderen Person.'], danach: `«${teil}» bleibt immer gleich. Die Personalform ist «${pfVon(c.teile[k])}».` },
    [['Es bleibt gleich, wenn die Person wechselt.', ''], ['Es hat nichts mit dem Verb zu tun.', `«${pfVon(c.teile[k])}» und «${teil}» gehören zusammen. Welcher Teil ändert sich?`], ['Es steht nicht am Anfang des Satzes.', 'Eine Personalform steht oft nicht am Anfang. Mache die Probe mit einer anderen Person.'], ['Es ist kürzer als die anderen Wörter.', 'Die Länge sagt nichts aus. Mache die Probe mit einer anderen Person.']])
  const [thema, muster] = r.wahl(THEMEN), selber = eigener(`Schreibe einen Satz mit zwei Personalformen zum Thema «${thema}».`, muster, 'Jetzt schreibst du selbst.', ['Verbinde zwei Aussagen zu einem Satz, zum Beispiel mit «weil» oder «aber».', 'Prüfe am Schluss: Ändern sich zwei Wörter, wenn du die Personen wechselst?'])
  return { rede: 'Hier prüfst du, was andere sagen.', bildText: 'Ein Satz und eine Behauptung dazu', lob: 'Merke dir: Jeder Teilsatz hat seine eigene Personalform.', aufgaben: niveau === 'leicht' ? [urteil, schreiben] : niveau === 'mittel' ? [urteil, schreiben, grund] : [urteil, schreiben, grund, selber] }
}

/* ═══════ Schritt 2: Einfach oder zusammengesetzt? ═══════ */
function teilsaetzeTrennen(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], [g, b] = zieh(r, NEBENSAETZE[n ? 1 : 0], 2), c = n === 2 ? r.wahl(NEBENSAETZE[2]) : b, e = r.wahl(EINFACHE[n]), d = r.wahl(HAUPTSAETZE[n])
  return { g, einfach: r.wahl(EINFACHE[1]), rede: 'Zu jeder Personalform gehört ein Teilsatz.', bildText: 'Ein Satz ohne Komma, den du in Teilsätze trennst', lob: 'Merke dir: So viele Personalformen, so viele Teilsätze.', aufgaben: niveau === 'leicht' ? [trennen(g), trennen(c), zaehlen(d, 'Jetzt zählst du die Teilsätze.')] : [trennen(g), trennen(c), trennen(d), bauWahl(r, e, 'Jetzt entscheidest du.')] }
}
function saetzeSortieren(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], eins = zieh(r, EINFACHE[n], 3), mehr = [...zieh(r, NEBENSAETZE[n], 2), r.wahl(HAUPTSAETZE[n])], w = r.wahl(r.wahl([EINFACHE, NEBENSAETZE])[n].filter((x) => !eins.includes(x) && !mehr.includes(x)))
  const karten = r.mischen([...eins.slice(0, 2), ...mehr.slice(n === 0 ? 1 : 0)].map((g) => ({ text: g.text, korb: g.teile.length > 1 ? 1 : 0, tipp: `Zähle die Personalformen in «${g.text.split(' ').slice(0, 4).join(' ')} …». Es kommt nicht auf die Länge an.` })))
  return { rede: 'Ein einfacher Satz hat eine Personalform, ein zusammengesetzter mehrere.', bildText: 'Zwei Körbe für einfache und zusammengesetzte Sätze', lob: 'Merke dir: Nicht die Länge zählt, sondern die Personalformen.',
    aufgaben: [{ art: 'koerbe', text: 'Lege jeden Satz in den richtigen Korb.', koerbe: ['einfacher Satz', 'zusammengesetzter Satz'], karten, hinweise: ['Suche in jedem Satz die Personalformen.', 'Findest du nur eine Personalform, gehört der Satz zu den einfachen.'], danach: 'Einfache Sätze haben eine Personalform, zusammengesetzte mehrere.' }, bauWahl(r, w, 'Jetzt begründest du deine Wahl.')] }
}
function teilsaetzeZaehlen(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], e = r.wahl(EINFACHE[n]), a = r.wahl(NEBENSAETZE[n]), b = r.wahl(HAUPTSAETZE[n]), l = r.mischen([e, a, b])
  return { rede: 'Lange Sätze sind nicht immer zusammengesetzt.', bildText: 'Ein Satz, dessen Teilsätze du zählst', lob: 'Du lässt dich von langen Sätzen nicht täuschen.', aufgaben: l.map((g) => zaehlen(g)) }
}
function saetzeUmbauen(r: Zufall, niveau: Niveau): SatzStation {
  const [u, w] = zieh(r, UMBAU, 2), e = r.wahl(EINFACHE[niveau === 'schwer' ? 2 : 1])
  const umbau = (x: (typeof UMBAU)[number], rede?: string): SatzAufgabe => wahlAufgabe(r, { rede, saetze: [x.aus], text: 'Welcher Satz sagt dasselbe und ist ein einfacher Satz?', hinweise: ['Suche zuerst die Sätze mit nur einer Personalform.', 'Vergleiche dann den Sinn: Passiert wirklich dasselbe?'], danach: x.gut },
    [[x.gut, ''], [x.nochLang, 'Der Sinn passt. Aber wie viele Personalformen hat dieser Satz?'], [x.sinn, 'Dieser Satz ist einfach. Aber sagt er auch dasselbe?'], [x.beides, 'Zähle die Personalformen und vergleiche den Sinn.']])
  const lang = eigener('Schreibe einen einfachen Satz mit mindestens zehn Wörtern.', e.text, 'Jetzt schreibst du selbst.', ['Beginne mit einem kurzen Satz wie «Mia spielt».', 'Ergänze, wann, wo und mit wem etwas passiert. Es bleibt bei einer Personalform.'])
  return { rede: 'Oft kannst du dasselbe mit einem einfachen Satz sagen.', bildText: 'Ein zusammengesetzter Satz zum Umbauen', lob: 'Merke dir: Aus einem Teilsatz kann ein Satzglied werden.', aufgaben: [umbau(u), umbau(w), niveau === 'schwer' ? lang : formenTippen(e, 'Prüfe noch diesen langen einfachen Satz.')] }
}

/* ═══════ Schritt 3: Hauptsatz und Nebensatz ═══════ */
const vorn = (g: Gefuege) => !g.teile[0].neben
function namenGeben(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau] ? 1 : 0, g = r.wahl(NEBENSAETZE[n].filter(vorn)), b = r.wahl(NEBENSAETZE[n].filter((x) => !vorn(x))), k = 0
  const wort: SatzAufgabe = { art: 'wort', rede: 'Ein Nebensatz beginnt mit einem Einleitewort.', bild: ruhig(b), text: 'Mit welchem Wort beginnt hier der Nebensatz?', vor: 'Einleitewort:', nach: '', richtig: [b.teile[k].w[0]], fallen: einleiteTipps(b, k), tipp: 'Suche den Teilsatz mit der Personalform am Schluss. Wie heisst sein erstes Wort?', hinweise: ['Der Nebensatz kann auch am Anfang stehen.', 'Suche die Personalform, die am Schluss ihres Teilsatzes steht. Gehe von dort zurück zum Anfang.'], danach: `Der Nebensatz heisst «${b.teile[k].text}».` }
  const woran = wahlAufgabe(r, { rede: 'Fasse es zusammen.', bild: ruhig(b), text: 'Woran erkennst du einen Nebensatz?', hinweise: ['Vergleiche die Stellen der beiden Personalformen.', 'Der Nebensatz kann vorne oder hinten stehen. Was bleibt immer gleich?'], danach: 'Im Nebensatz steht die Personalform am Schluss.' },
    [['Seine Personalform steht am Schluss.', ''], ['Er ist immer der zweite Teilsatz.', 'Schau in diesen Satz: Welcher Teilsatz kommt zuerst?'], ['Er ist immer kürzer als der Hauptsatz.', 'Die Länge sagt nichts aus. Achte auf die Personalform.'], ['Er hat keine Personalform.', 'Jeder Teilsatz hat eine Personalform. Wo steht sie?']])
  return { g, rede: 'Schau, wo die Personalform in jedem Teilsatz steht.', bildText: 'Ein Satz aus Hauptsatz und Nebensatz', lob: 'Merke dir: Personalform am Schluss, also Nebensatz.', aufgaben: niveau === 'leicht' ? [schilder(g), schilder(b, 'Jetzt steht der Nebensatz an einer anderen Stelle.'), wort] : [schilder(g), wort, woran] }
}
function teilsaetzeSortieren(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], l = zieh(r, NEBENSAETZE[n ? 1 : 0].filter(vorn), 7), text = (x: Gefuege['teile'][number]) => ({ text: x.text, korb: x.neben ? 1 : 0, tipp: `Lies «${x.text}» allein vor. Klingt es fertig?` }), je = n ? 3 : 2
  const karten = r.mischen([...l.slice(0, je).map((g) => text(g.teile[1])), ...l.slice(je, 2 * je - (n === 1 ? 1 : 0)).map((g) => text(g.teile[0]))]), rest = l[6], falsch = l.slice(0, 3)
  return { rede: 'Ein Hauptsatz kann allein stehen, ein Nebensatz nicht.', bildText: 'Zwei Körbe für Hauptsätze und Nebensätze', lob: 'Du erkennst Hauptsätze und Nebensätze auch einzeln.',
    aufgaben: [{ art: 'koerbe', text: 'Lege jeden Teilsatz in den richtigen Korb.', koerbe: ['Hauptsatz', 'Nebensatz'], farbig: true, karten, hinweise: ['Lies jeden Teilsatz einzeln vor.', 'Steht die Personalform ganz am Schluss?'], danach: 'Im Hauptsatz steht die Personalform an zweiter Stelle, im Nebensatz am Schluss.' },
      wahlAufgabe(r, { rede: 'Jetzt suchst du einen einzigen.', alsSatz: true, text: 'Welcher Teilsatz kann allein als Satz stehen?', hinweise: ['Lies jeden Teilsatz laut und mache danach eine Pause.', 'Bei welchem steht die Personalform nicht am Schluss?'], danach: `${gross(rest.teile[0].text)}.` }, [[rest.teile[0].text, ''], ...falsch.map((g): [string, string] => [g.teile[1].text, `Hier steht «${pfVon(g.teile[1])}» am Schluss. Klingt das fertig?`])])] }
}
function nebensatzBauen(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], l = zieh(r, GRUND[n], 3)
  return { rede: 'Im Nebensatz wandert die Personalform an den Schluss.', bildText: 'Karten, aus denen du einen Nebensatz baust', lob: 'Merke dir: Nach «weil» steht die Personalform am Schluss.',
    aufgaben: l.map((g): SatzAufgabe => ({ art: 'bauen', saetze: [`${gross(g.haupt)}. ${gross(g.denn)}.`], text: 'Verbinde die zwei Sätze mit «weil». Lege die Karten in die richtige Reihenfolge.', vor: `${gross(g.haupt)},`, karten: r.mischen(['weil', g.wer, g.rest, g.v]), richtig: ['weil', g.wer, g.rest, g.v], tipps: ['Mit welchem Wort beginnt der Nebensatz?', 'Von wem oder wovon handelt der Nebensatz? Das kommt zuerst.', `Was gehört zwischen «${g.wer}» und das letzte Wort?`, 'Welche Karte gehört im Nebensatz an den Schluss?'], hinweise: ['Beginne mit dem Einleitewort.', 'Suche die Personalform. Welche Stelle hat sie im Nebensatz?'], danach: `${gross(g.haupt)}, weil ${g.weil}.` })) }
}
function teilsatzFinden(r: Zufall, niveau: Niveau): SatzStation {
  const n = STUFE[niveau], [a] = zieh(r, NEBENSAETZE[n].filter((x) => !vorn(x)), 1), b = r.wahl(NEBENSAETZE[n].filter((x) => x !== a)), m = r.wahl(MITTE), selber = r.wahl(NEBENSAETZE[1].filter((x) => !vorn(x)))
  const mitten = teilTippen(m, true, 'Ein Nebensatz kann auch mitten im Hauptsatz stehen.')
  return { rede: 'Ein Nebensatz kann vorne, hinten oder in der Mitte stehen.', bildText: 'Ein Satz, in dem du einen ganzen Teilsatz antippst', lob: 'Du findest Hauptsatz und Nebensatz an jeder Stelle.', aufgaben: niveau === 'leicht' ? [teilTippen(a, true), teilTippen(b, false)] : niveau === 'mittel' ? [teilTippen(a, true), teilTippen(b, false), mitten]
    : [mitten, teilTippen(b, false, 'Jetzt suchst du den Hauptsatz.'), eigener('Schreibe einen Satz, der mit einem Nebensatz beginnt.', selber.text, 'Jetzt schreibst du selbst.', ['Beginne mit «Wenn», «Weil», «Obwohl» oder «Als».', 'Nach dem Nebensatz kommt sofort die Personalform des Hauptsatzes.'])] }
}

/* ═══════ Schritt 4: Wie ist der Satz gebaut? (mittel und schwer) ═══════ */
function dennOderWeil(r: Zufall, niveau: Niveau): SatzStation {
  const x = r.wahl(GRUND[STUFE[niveau]]), denn = grundSatz(x, 'denn'), weil = grundSatz(x, 'weil')
  return { paar: { denn, weil }, rede: 'Zwei Sätze sagen dasselbe und sind doch verschieden gebaut.', bildText: 'Derselbe Grund mit «denn» und mit «weil»', lob: 'Merke dir: Nach «denn» kommt ein Hauptsatz, nach «weil» ein Nebensatz.', aufgaben: [schilder(denn), schilder(weil, 'Jetzt derselbe Grund mit «weil».'),
    wahlAufgabe(r, { rede: 'Vergleiche die beiden Sätze.', saetze: [denn.text, weil.text], text: 'Was ist nach «denn» anders als nach «weil»?', hinweise: ['Suche in beiden Sätzen die zweite Personalform.', 'Welcher Teilsatz kann ohne den ersten allein stehen?'], danach: `«denn ${x.denn}» ist ein Hauptsatz, «weil ${x.weil}» ein Nebensatz.` },
      [['Die Personalform steht an zweiter Stelle statt am Schluss.', ''], ['Die Personalform steht am Schluss statt an zweiter Stelle.', 'Lies nochmals, was nach «denn» kommt. Welche Stelle hat dort die Personalform?'], ['Es gibt keine Personalform mehr.', 'Jeder Teilsatz hat eine Personalform. Suche sie nach «denn».'], ['Der Satz sagt etwas ganz anderes.', 'Vergleiche den Sinn: Beide nennen denselben Grund. Achte auf die Stelle der Personalform.']])] }
}
function bauplaeneSortieren(r: Zufall, niveau: Niveau): SatzStation {
  const n = niveau === 'schwer' ? 1 : 0, hh = zieh(r, HAUPTSAETZE[n], 3), hn = zieh(r, NEBENSAETZE[n], 3), rest = r.wahl([hh[2], hn[2]]), k = planKurz(rest) as keyof typeof ZWEI
  return { rede: 'Prüfe in jedem Teilsatz die Stelle der Personalform.', bildText: 'Zwei Körbe für zwei Baupläne', lob: 'Du erkennst den Bauplan eines Satzes.', aufgaben: [
    { art: 'koerbe', text: 'Lege jeden Satz zum passenden Bauplan.', koerbe: ['zwei Hauptsätze', 'Hauptsatz und Nebensatz'], karten: r.mischen([...hh.slice(0, 2), ...hn.slice(0, 2)].map((g) => ({ text: g.text, korb: planKurz(g) === 'HH' ? 0 : 1, tipp: `Prüfe «${g.teile.find((x) => x.neben)?.text ?? g.teile[1].text}». Steht die Personalform dort am Schluss?` }))), hinweise: ['Lies jeden Teilsatz einzeln.', 'Findest du in einem Satz eine Personalform am Schluss ihres Teilsatzes?'], danach: 'Steht eine Personalform am Schluss, ist ein Nebensatz dabei.' },
    { art: 'wahl', rede: 'Jetzt ein Satz ohne Körbe.', bild: ruhig(rest), text: 'Wie ist dieser Satz gebaut?', hinweise: ['Wie viele Personalformen hat der Satz?', 'Prüfe bei jeder Personalform, ob sie am Schluss steht.'], danach: zweiSatz(k), ...auswahl(r, [{ text: ZWEI[k], feedback: '' }, ...(Object.keys(ZWEI) as (keyof typeof ZWEI)[]).filter((y) => y !== k).map((y) => ({ text: ZWEI[y], feedback: y === 'H' ? 'Zähle die Personalformen.' : 'Prüfe jeden Teilsatz einzeln: Wo steht die Personalform?' }))]) }] }
}
function umschreiben(r: Zufall, niveau: Niveau): SatzStation {
  const l = zieh(r, GRUND[STUFE[niveau]], 3)
  const um = (x: (typeof l)[number], neu: 'denn' | 'weil', rede?: string): SatzAufgabe => { const alt = neu === 'weil' ? 'denn' : 'weil', g = grundSatz(x, alt); return { art: 'wort', breit: true, rede, bild: satzBild(g, {}, geloest(g)), bildDanach: satzBild(grundSatz(x, neu), {}, geloest(grundSatz(x, neu))), text: `Schreibe den Satz mit «${neu}» statt «${alt}» fertig.`, vor: `${gross(x.haupt)}, ${neu}`, nach: '.', richtig: [x[neu]], fallen: { [x[alt]]: `Das ist noch die Reihenfolge nach «${alt}». Ein Wort muss den Platz wechseln.` }, tipp: neu === 'weil' ? `Schreibe alle Wörter ab, aber stelle «${x.v}» an die richtige Stelle für einen Nebensatz.` : `Schreibe alle Wörter ab, aber stelle «${x.v}» an die richtige Stelle für einen Hauptsatz.`, hinweise: ['Nur die Personalform wechselt den Platz.', neu === 'weil' ? 'Im Nebensatz steht die Personalform ganz am Schluss.' : `Beginne mit «${x.wer}». Danach kommt im Hauptsatz sofort die Personalform.`], danach: `${gross(x.haupt)}, ${neu} ${x[neu]}.` } }
  return { rede: 'Aus einem Hauptsatz wird ein Nebensatz und umgekehrt.', bildText: 'Ein Satz zum Umschreiben', lob: 'Du kannst Hauptsätze und Nebensätze ineinander umwandeln.', aufgaben: [um(l[0], 'weil'), um(l[1], 'denn', 'Jetzt in die andere Richtung.'), um(l[2], r.wahl(['denn', 'weil']))] }
}
function langeBauplaene(r: Zufall, niveau: Niveau): SatzStation {
  const a = r.wahl(HAUPTSAETZE[2]), b = r.wahl(NEBENSAETZE[2]), x = r.wahl(GRUND[1])
  const planA: SatzAufgabe = { art: 'wahl', rede: 'Jetzt schreibst du den Satz als Bauplan.', bild: ruhig(b), text: 'Welcher Bauplan passt zu diesem Satz?', hinweise: ['Teile den Satz zuerst bei den Kommas.', 'Gib jedem Teilsatz einzeln einen Namen.'], danach: planText(planKurz(b)), ...auswahl(r, planWahl(b)) }
  return { rede: 'Ein Satz kann auch drei Teilsätze haben.', bildText: 'Ein Satz mit drei Teilsätzen', lob: 'Merke dir: Prüfe jeden Teilsatz einzeln, dann kennst du den ganzen Bauplan.', aufgaben: niveau === 'mittel' ? [schilder(a), planA] : [schilder(a), planA, eigener('Nenne einen Grund, warum du etwas gern machst. Schreibe ihn einmal mit «denn» und einmal mit «weil».', `${gross(x.haupt)}, denn ${x.denn}. ${gross(x.haupt)}, weil ${x.weil}.`, 'Jetzt schreibst du selbst.', ['Schreibe zuerst den Satz mit «denn».', 'Beim zweiten Satz wandert die Personalform an den Schluss.'])] }
}

/* ---------- Niveau ---------- */
interface Plan { id: string; titel: string; bau: (r: Zufall, niveau: Niveau) => SatzStation }
const SCHRITTE: { ziel: string; titel: string; plan: Plan[]; zusammenfassung: [string, string] }[] = [
  { ziel: 'sa1-personalform', titel: 'Personalformen finden', plan: [{ id: 'sa1', titel: 'Die Person wechseln', bau: personWechseln }, { id: 'sa2', titel: 'Personalform oder nicht?', bau: formOderNicht }, { id: 'sa3', titel: 'Personalformen suchen', bau: formenSuchen }, { id: 'sa4', titel: 'Stimmt das?', bau: formenPruefen }], zusammenfassung: ['Die Personalform ändert sich, wenn du die Person wechselst.', 'Partizip und Infinitiv bleiben immer gleich.'] },
  { ziel: 'sa1-einfach', titel: 'Ein Teilsatz oder mehrere?', plan: [{ id: 'sb1', titel: 'Teilsätze trennen', bau: teilsaetzeTrennen }, { id: 'sb2', titel: 'Einfach oder zusammengesetzt?', bau: saetzeSortieren }, { id: 'sb3', titel: 'Teilsätze zählen', bau: teilsaetzeZaehlen }, { id: 'sb4', titel: 'Sätze umbauen', bau: saetzeUmbauen }], zusammenfassung: ['Ein einfacher Satz hat eine Personalform, ein zusammengesetzter hat mehrere.', 'Die Länge des Satzes spielt keine Rolle.'] },
  { ziel: 'sa1-hauptneben', titel: 'Hauptsatz und Nebensatz', plan: [{ id: 'sc1', titel: 'Haupt- oder Nebensatz?', bau: namenGeben }, { id: 'sc2', titel: 'Teilsätze sortieren', bau: teilsaetzeSortieren }, { id: 'sc3', titel: 'Einen Nebensatz bauen', bau: nebensatzBauen }, { id: 'sc4', titel: 'Den ganzen Teilsatz finden', bau: teilsatzFinden }], zusammenfassung: ['Im Hauptsatz steht die Personalform an zweiter Stelle, im Nebensatz am Schluss.', 'Ein Nebensatz beginnt mit einem Einleitewort und kann nicht allein stehen.'] },
  { ziel: 'sa1-bauplan', titel: 'Wie ist der Satz gebaut?', plan: [{ id: 'sd1', titel: '«denn» oder «weil»?', bau: dennOderWeil }, { id: 'sd2', titel: 'Baupläne sortieren', bau: bauplaeneSortieren }, { id: 'sd3', titel: 'Sätze umschreiben', bau: umschreiben }, { id: 'sd4', titel: 'Drei Teilsätze', bau: langeBauplaene }], zusammenfassung: ['Prüfe jeden Teilsatz einzeln: Steht die Personalform am Schluss?', 'Nach «denn» kommt ein Hauptsatz, nach «weil» ein Nebensatz.'] },
]
export function saetzeNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return SCHRITTE.slice(0, niveau === 'leicht' ? 3 : 4).map((s, i) => ({ id: `schritt-${i + 1}`, lernziel: s.ziel, titel: s.titel, zusammenfassung: s.zusammenfassung, stationen: s.plan.map((p): Station => ({ id: p.id, titel: p.titel, lernziel: s.ziel, satz: p.bau(zufall(hash(`${kind}|d15l1-${p.id}-${niveau}|${seeds[p.id] ?? 1}`)), niveau) })) }))
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzSaetze(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const anfang = hash(`platzD15L1|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse), gesehen: Record<string, Set<string>> = {}
    const ids = saetzeNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = anfang + i + 1
      for (const s of saetzeNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
