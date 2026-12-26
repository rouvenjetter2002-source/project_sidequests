/* Deutsch, Thema «Sätze» (d15), Lektion 1 «Einfache und zusammengesetzte Sätze»: Übungsaufgaben für «Vertiefen» und das Dossier.
   Das Thema gibt es nur bei «Lernen», darum zählen die Aufgaben zu keinem Level (ohneLevel). Die Sätze stehen in saetzeBank.ts. */
import type { ErkBild, ErkKarte, TeilsatzStand } from './erklaerungKarte'
import { gross, wahlKarte } from './faelle2'
import { formSpiel, keineForm, pfListe, zaehlKarten, ZAHLWORT, zahlTipps } from './nebensaetze'
import { alleWoerter, gleitKarte, HAUPT, liesForm, NEBEN, nur, ORD, pfKarten, satzBild, type Gefuege, type Teilsatz } from './nebensatzSatz'
import { EINFACHE, GRUND, HAUPTSAETZE, MITTE, NEBENSAETZE } from './saetzeBank'
import { wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import type { Aufgabe, Schwierigkeit } from './types'
import { sprachAufgaben, type Roh } from './wortarten'

const jedes = <T,>(l: T[], rest: number) => l.filter((_, i) => i % 2 === rest)
/** Zwei Listen abwechselnd */
export const reissverschluss = <T,>(a: T[], b: T[]) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter((x) => x !== undefined)
export const pfVon = (x: Teilsatz) => nur(x.w[x.v])
/** Steckt der Nebensatz mitten im Hauptsatz, hat der letzte Teil keine eigene Personalform */
export const mitVerb = (g: Gefuege) => g.teile.flatMap((x, i) => (x.v < 0 ? [] : [i]))
export const farben = (g: Gefuege): Record<number, 27 | 28> => Object.fromEntries(g.teile.map((x, i) => [i, x.neben ? NEBEN : HAUPT]))
/** Der fertig gelöste Satz: Personalformen leuchten, jeder Teilsatz steht in seiner Farbe mit Namen */
export const geloest = (g: Gefuege): Partial<TeilsatzStand> => ({ verben: mitVerb(g), auf: g.teile.map((_, i) => i).slice(1), namen: farben(g) })
/** Diese Wörter verbinden zwei Hauptsätze und zählen nicht als Stelle */
const NULLSTELLE = ['denn', 'aber', 'doch']
export function warum(x: Teilsatz): string {
  const v = pfVon(x)
  if (x.neben) return `«${v}» steht ganz am Schluss. Dieser Teilsatz kann nicht allein stehen.`
  if (x.v === 0) return `Der Nebensatz davor zählt als erste Stelle. Darum steht «${v}» an zweiter Stelle.`
  return `${NULLSTELLE.includes(x.w[0]) && x.v > 1 ? `«${x.w[0]}» zählt nicht als Stelle. ` : ''}«${v}» steht an zweiter Stelle. Dieser Teilsatz kann allein stehen.`
}
/** Eine Karte pro Teilsatz: Ist er ein Hauptsatz oder ein Nebensatz? */
function namenKarten(g: Gefuege): ErkKarte[] {
  const alle = mitVerb(g), auf = g.teile.map((_, i) => i).slice(1), f = farben(g)
  /* Beide Hälften eines geteilten Hauptsatzes bekommen ihre Farbe zusammen */
  const bis = (n: number): Partial<TeilsatzStand> => ({ verben: alle, auf, namen: Object.fromEntries(Object.entries(f).filter(([i]) => { const k = Number(i); return g.teile[k].v < 0 ? n > 0 : alle.indexOf(k) < n })) })
  return alle.map((k, n) => { const x = g.teile[k]; return wahlKarte(n ? 'Der nächste Teilsatz' : 'Der erste Teilsatz', `Schau auf «${pfVon(x)}». Was ist dieser Teilsatz?`, satzBild(g, bis(n), bis(n + 1)), ['ein Hauptsatz', 'ein Nebensatz'], x.neben ? 'ein Nebensatz' : 'ein Hauptsatz', `Kommt nach «${pfVon(x)}» im gleichen Teilsatz noch etwas, oder ist dort Schluss?`, warum(x)) })
}
const satzKarten = (g: Gefuege): ErkKarte[] => (g.teile.length === 2 ? [...pfKarten(g), ...namenKarten(g)] : namenKarten(g))

/* ═══════ Lernziel 1: Personalformen ═══════ */
const FORM_HINWEISE: Roh['hinweise'] = ['Setze in jedem Teil eine andere Person ein. Welches Wort ändert sich?', 'Partizip und Infinitiv bleiben immer gleich. Sie sind keine Personalformen.', 'Ein Beispiel: «Papa hat gekocht, weil Oma kommt.» Mit «wir» heisst es «wir haben gekocht». Also ist «hat» eine Personalform.']
const formSaetze = (s: Schwierigkeit, rest: number) => jedes(reissverschluss(NEBENSAETZE[s - 1], HAUPTSAETZE[s - 1]), rest)
const formen = (s: Schwierigkeit): Roh[] => formSaetze(s, 0).map((g): Roh => ({
  art: `pf${s}`, frage: 'Tippe alle Personalformen an.', weg: `Die Personalformen sind ${pfListe(g)}. In jedem Teilsatz steht eine.`, spiel: formSpiel(g), hinweise: FORM_HINWEISE, schritte: () => pfKarten(g),
}))
/** Tipps zu allen Wörtern, die im Teilsatz k falsch sind */
export function formTipps(g: Gefuege, k: number): Record<string, string> {
  const l: Record<string, string> = {}
  g.teile.forEach((x, nr) => x.w.forEach((w, i) => { if (!(nr === k && i === x.v)) l[wortSchluessel(nur(w))] = i === x.v ? `«${nur(w)}» ist eine Personalform, gehört aber zu einem anderen Teilsatz.` : keineForm(x, i) }))
  delete l[wortSchluessel(pfVon(g.teile[k]))]
  return l
}
const welche = (s: Schwierigkeit): Roh[] => formSaetze(s, 1).map((g, n): Roh => {
  const alle = s === 3, k = n % 2 ? 0 : 1, teile = alle ? [0, 1, 2] : [k]
  return {
    art: alle ? 'pw3' : `pw${s}${k}`, frage: alle ? 'Schreibe zu jedem Teilsatz die Personalform auf.' : `Schreibe die Personalform aus dem ${ORD[k]} Teilsatz auf.`,
    weg: alle ? `Die Personalformen sind ${pfListe(g)}.` : `Im ${ORD[k]} Teilsatz passt «${pfVon(g.teile[k])}» zur Person.`, hinweise: FORM_HINWEISE, schritte: () => pfKarten(g),
    spiel: { art: 'sFall', satz: `${g.text}\n${alle ? teile.map((i) => `${i + 1}. Teilsatz: □`).join('\n') : 'Personalform: □'}`, grund: teile.map(() => ''), ohneGrund: true, richtig: teile.map((i) => pfVon(g.teile[i])), verb: teile.map((i) => formTipps(g, i)), eigen: teile.map((i) => `Suche das Verb im ${ORD[i]} Teilsatz und schreibe es genau so ab, wie es dort steht.`) },
  }
})

/* ═══════ Lernziel 2: einfach oder zusammengesetzt ═══════ */
const BAU_HINWEISE: Roh['hinweise'] = ['Die Länge des Satzes hilft dir nicht. Auch ein Komma allein beweist nichts.', 'Zähle die Personalformen. Zu jeder gehört genau ein Teilsatz.', 'Ein Beispiel: «Nach dem Essen putzt Papa die ganze Küche.» Nur «putzt» ist eine Personalform.']
/** Gleich viele einfache und zusammengesetzte Sätze, abwechselnd */
const gemischt = (s: Schwierigkeit, rest: number) => { const e = jedes(EINFACHE[s - 1], rest), z = [...jedes(NEBENSAETZE[s - 1], rest).slice(0, 5), ...jedes(HAUPTSAETZE[s - 1], rest).slice(0, 4)]; return reissverschluss(e, reissverschluss(z.slice(0, 5), z.slice(5))) }
/** Vier Antworten samt Begründung, die richtige zuerst */
export function einfachWahl(g: Gefuege): { text: string; feedback: string }[] {
  const zaehle = 'Darauf kommt es nicht an. Zähle die Personalformen.'
  if (g.teile.length === 1) return [{ text: 'Einfach, denn er hat nur eine Personalform.', feedback: '' }, { text: 'Zusammengesetzt, denn er hat zwei Personalformen.', feedback: 'Zähle nochmals: Welche Verben ändern sich, wenn du die Person wechselst?' }, { text: g.text.includes(',') ? 'Zusammengesetzt, denn er hat ein Komma.' : 'Zusammengesetzt, denn er hat viele Wörter.', feedback: zaehle }, { text: 'Einfach, denn er hat nur einen Punkt am Schluss.', feedback: 'Auch ein zusammengesetzter Satz hat nur einen Punkt. Zähle die Personalformen.' }]
  return [{ text: `Zusammengesetzt, denn er hat ${ZAHLWORT[g.teile.length]} Personalformen.`, feedback: '' }, { text: 'Einfach, denn er hat nur eine Personalform.', feedback: 'Lies den Satz bis zum Schluss. Findest du noch eine Personalform?' }, { text: 'Einfach, denn er hat nur einen Punkt am Schluss.', feedback: 'Auch ein zusammengesetzter Satz hat nur einen Punkt. Zähle die Personalformen.' }, { text: 'Zusammengesetzt, denn er hat viele Wörter.', feedback: zaehle }]
}
export const einfachWeg = (g: Gefuege) => (g.teile.length === 1 ? `Es gibt nur eine Personalform: «${pfVon(g.teile[0])}». Also ist der Satz einfach.` : `Die Personalformen sind ${pfListe(g)}. Also ist der Satz zusammengesetzt.`)
const einfach = (s: Schwierigkeit): Roh[] => gemischt(s, 0).map((g): Roh => ({
  art: `e${s}${g.teile.length === 1 ? 'e' : 'z'}`, frage: `«${g.text}» Ist das ein einfacher oder ein zusammengesetzter Satz?`, weg: einfachWeg(g), hinweise: BAU_HINWEISE, schritte: () => zaehlKarten(g), wahl: einfachWahl(g),
}))
const anzahl = (s: Schwierigkeit): Roh[] => gemischt(s, 1).map((g): Roh => {
  const n = g.teile.length
  return {
    art: `n${s}`, frage: 'Wie viele Teilsätze hat der Satz?', weg: n > 1 ? `Die Personalformen sind ${pfListe(g)}. Also hat der Satz ${ZAHLWORT[n]} Teilsätze.` : `Es gibt nur eine Personalform: «${pfVon(g.teile[0])}». Der Satz ist einfach und hat nur einen Teilsatz.`,
    spiel: { art: 'sFall', satz: `${g.text}\nTeilsätze: □`, grund: [''], ohneGrund: true, zahl: true, richtig: [String(n)], mehr: [n === 1 ? ['eins', 'ein', 'einen'] : [ZAHLWORT[n]]], verb: [zahlTipps(g)], eigen: ['Schreibe eine Zahl in das Feld.'] }, hinweise: BAU_HINWEISE, schritte: () => zaehlKarten(g),
  }
})

/* ═══════ Lernziel 3: Hauptsatz und Nebensatz ═══════ */
const SATZ_HINWEISE: Roh['hinweise'] = ['Lies jeden Teilsatz einzeln vor. Welcher klingt für sich allein fertig?', 'Im Nebensatz steht die Personalform am Schluss. Im Hauptsatz steht sie an zweiter Stelle.', 'Ein Beispiel: «Papa lacht, weil Oma singt.» Nach «weil» steht «singt» am Schluss. Das ist der Nebensatz.']
/** Alle Wörter der gefragten Sorte antippen */
export function teilSpiel(g: Gefuege, neben: boolean): SpracheSpiel {
  const l = alleWoerter(g)
  return { art: 'sSatz', woerter: l.map((w) => w.t), farben: [neben ? NEBEN : HAUPT], richtig: l.map(({ nr }) => (g.teile[nr].neben === neben ? String(neben ? NEBEN : HAUPT) : '')), teile: l.map(({ nr }) => g.teile[nr].text), fallen: l.map(({ nr, i }) => `«${nur(g.teile[nr].w[i])}» gehört zu einem anderen Teilsatz. Wo steht dort die Personalform?`), fehlt: '' }
}
const teilsatz = (s: Schwierigkeit): Roh[] => {
  const ganz = (g: Gefuege, neben: boolean): Roh => {
    const t = g.teile.filter((x) => x.neben === neben).map((x) => x.text).join(' … ')
    return { art: `t${s}${neben ? 'n' : 'h'}`, frage: neben ? 'Tippe den ganzen Nebensatz an.' : 'Tippe den ganzen Hauptsatz an.', weg: `Der ${neben ? 'Nebensatz' : 'Hauptsatz'} heisst «${t}».`, spiel: teilSpiel(g, neben), hinweise: SATZ_HINWEISE, schritte: () => satzKarten(g) }
  }
  if (s === 3) return reissverschluss(MITTE.map((g) => ganz(g, true)), jedes(NEBENSAETZE[2], 0).map((g) => ganz(g, false)))
  return jedes(NEBENSAETZE[s - 1], 0).map((g, i) => ganz(g, i % 3 !== 2))
}
/** Tipps zu allen Wörtern, die kein gesuchtes Einleitewort sind */
export function einleiteTipps(g: Gefuege, k: number): Record<string, string> {
  const l: Record<string, string> = {}
  g.teile.forEach((x) => x.w.forEach((w, i) => { l[wortSchluessel(nur(w))] = i === x.v ? `«${nur(w)}» ist die Personalform. Gesucht ist das erste Wort des Nebensatzes.` : x.neben ? (i ? `«${nur(w)}» steht mitten im Nebensatz. Mit welchem Wort beginnt er?` : `«${nur(w)}» leitet den anderen Nebensatz ein. Achte auf die Reihenfolge.`) : `«${nur(w)}» steht im Hauptsatz. Suche den Teilsatz mit der Personalform am Schluss.` }))
  delete l[wortSchluessel(g.teile[k].w[0])]
  return l
}
const einleitewort = (s: Schwierigkeit): Roh[] => jedes(NEBENSAETZE[s - 1], 1).map((g): Roh => {
  const k = g.teile.flatMap((x, i) => (x.neben ? [i] : [])), w = k.map((i) => g.teile[i].w[0])
  return {
    art: `w${s}`, frage: k.length > 1 ? 'Dieser Satz hat zwei Nebensätze. Schreibe auf, mit welchem Wort jeder beginnt.' : 'Mit welchem Wort beginnt der Nebensatz? Schreibe es auf.',
    weg: k.length > 1 ? `Die Nebensätze beginnen mit «${w[0]}» und «${w[1]}».` : `Der Nebensatz heisst «${g.teile[k[0]].text}». Er beginnt mit «${w[0]}».`, hinweise: SATZ_HINWEISE, schritte: () => satzKarten(g),
    spiel: { art: 'sFall', satz: `${g.text}\n${k.length > 1 ? '1. Nebensatz: □\n2. Nebensatz: □' : 'Einleitewort: □'}`, grund: k.map(() => ''), ohneGrund: true, richtig: w, verb: k.map((i) => einleiteTipps(g, i)), eigen: k.map(() => 'Suche den Teilsatz, der nicht allein stehen kann. Schreibe sein erstes Wort ab.') },
  }
})

/* ═══════ Lernziel 4: Wie ist der Satz gebaut? ═══════ */
const PLAN_HINWEISE: Roh['hinweise'] = ['Nimm jeden Teilsatz einzeln. Kann er allein stehen?', 'Steht die Personalform am Schluss, ist es ein Nebensatz. «denn», «aber» und «doch» zählen nicht als Stelle.', 'Ein Beispiel: «Papa lacht, denn Oma singt laut.» Nach «singt» kommt noch «laut». Also sind es zwei Hauptsätze.']
export const plan = (g: Gefuege) => g.teile.map((x) => (x.neben ? 'Nebensatz' : 'Hauptsatz'))
export const ZWEI = { HH: 'zwei Hauptsätze', HN: 'zuerst ein Hauptsatz, dann ein Nebensatz', NH: 'zuerst ein Nebensatz, dann ein Hauptsatz', H: 'nur ein einziger Hauptsatz' } as const
/** Der Bauplan als ganzer Satz */
export const zweiSatz = (k: keyof typeof ZWEI) => (k === 'HN' ? 'Zuerst kommt ein Hauptsatz, dann ein Nebensatz.' : k === 'NH' ? 'Zuerst kommt ein Nebensatz, dann ein Hauptsatz.' : k === 'HH' ? 'Es sind zwei Hauptsätze.' : 'Es ist ein einziger Hauptsatz.')
export const planKurz = (g: Gefuege) => g.teile.map((x) => (x.neben ? 'N' : 'H')).join('')
export const planText = (k: string) => k.split('').map((x) => (x === 'N' ? 'Nebensatz' : 'Hauptsatz')).join(' + ')
const MUSTER3 = ['HHN', 'HNN', 'NHH', 'NHN', 'NNH', 'HHH', 'HNH']
/** Vier Baupläne mit drei Teilsätzen: der richtige zuerst, danach die ähnlichsten */
export function planWahl(g: Gefuege): { text: string; feedback: string }[] {
  const gut = planKurz(g), anders = (m: string) => m.split('').findIndex((x, i) => x !== gut[i]), viele = (m: string) => m.split('').filter((x, i) => x !== gut[i]).length
  return [{ text: planText(gut), feedback: '' }, ...MUSTER3.filter((m) => m !== gut).sort((a, b) => viele(a) - viele(b)).slice(0, 3).map((m) => ({ text: planText(m), feedback: `Prüfe den ${ORD[anders(m)]} Teilsatz nochmals. Wo steht dort die Personalform?` }))]
}
const bauplan = (s: Schwierigkeit): Roh[] => {
  const l = s === 3 ? reissverschluss(HAUPTSAETZE[2], NEBENSAETZE[2].slice(0, 8)) : reissverschluss(HAUPTSAETZE[s - 1].slice(0, 10), NEBENSAETZE[s - 1].slice(-10))
  return l.map((g): Roh => {
    const k = planKurz(g) as keyof typeof ZWEI, ganz = s === 3 ? planText(k) : ZWEI[k], fertig = satzBild(g, geloest(g), geloest(g))
    /* Der Weg endet bei der Frage der Aufgabe: dem ganzen Bauplan */
    const planKarte = wahlKarte('Der Bauplan', 'Lies die Namen von vorne nach hinten. Welcher Bauplan ist es?', fertig, s === 3 ? planWahl(g).map((x) => x.text).sort() : Object.values(ZWEI), ganz, 'Nimm die Namen in der Reihenfolge, in der sie im Satz stehen.', `So ist der Satz gebaut: ${ganz}.`)
    return {
      art: `b${s}${k}`, frage: `«${g.text}» Wie ist dieser Satz gebaut?`, weg: s === 3 ? `Der Bauplan heisst: ${planText(k)}.` : `${zweiSatz(k)} ${warum(g.teile[1])}`, hinweise: PLAN_HINWEISE, schritte: () => [...namenKarten(g), planKarte],
      wahl: s === 3 ? planWahl(g) : [{ text: ZWEI[k], feedback: '' }, ...(Object.keys(ZWEI) as (keyof typeof ZWEI)[]).filter((x) => x !== k).map((x) => ({ text: ZWEI[x], feedback: x === 'H' ? 'Zähle die Personalformen. Zu jeder gehört ein eigener Teilsatz.' : x === 'HH' ? 'Lies jeden Teilsatz allein vor. Klingen wirklich beide fertig?' : k === 'HH' ? 'Prüfe, ob in einem Teilsatz die Personalform am Schluss steht.' : 'Welcher Teilsatz kann allein stehen, der erste oder der zweite?' }))],
    }
  })
}
/** «denn» wird «weil» oder umgekehrt: Die Personalform wechselt ihren Platz */
const weil = (s: Schwierigkeit): Roh[] => GRUND[s - 1].map((x, i): Roh => {
  const rueck = s > 1 && i % 2 === 1, [alt, neu] = rueck ? ['weil', 'denn'] as const : ['denn', 'weil'] as const, vorn = `${gross(x.haupt)}, ${neu}`, stuecke = [x.wer, x.v, x.rest], bild: ErkBild = { art: 'glieder', teile: ['denn', ...stuecke], verb: [2], vor: { folge: [1, 3, 2], verb: true }, nach: { folge: [0, 1, 2, 3], verb: true }, schluss: '', klein: true }
  return {
    art: rueck ? 'd' : 'g', frage: `«${gross(x.haupt)}, ${alt} ${x[alt]}.» Schreibe den Satz mit «${neu}» statt «${alt}» fertig.`, weg: `«${neu} ${x[neu]}»: ${rueck ? `Nach «denn» kommt ein Hauptsatz, darum steht «${x.v}» an zweiter Stelle.` : `Nach «weil» kommt ein Nebensatz, darum steht «${x.v}» am Schluss.`}`,
    hinweise: ['Nach dem neuen Wort bleibt fast alles gleich. Nur ein Wort wechselt den Platz.', '«denn» leitet einen Hauptsatz ein, «weil» einen Nebensatz. Wo steht dort die Personalform?', rueck ? 'Ein Beispiel: «weil Oma laut singt» wird zu «denn Oma singt laut».' : 'Ein Beispiel: «denn Oma singt laut» wird zu «weil Oma laut singt».'],
    schritte: () => (rueck ? [liesForm([x.wer, x.rest, x.v], 2), wahlKarte('Der Hauptsatz', `Jetzt kommt «denn» davor. Wohin wandert «${x.v}»?`, bild, ['an die erste Stelle', 'an die zweite Stelle', 'an den Schluss'], 'an die zweite Stelle', `Nach «denn» kommt ein Satz, der auch allein stehen kann. Beginne mit «${x.wer}».`, `«${x.v}» gleitet an die zweite Stelle. «denn» zählt nicht mit.`)] : [liesForm(stuecke, 1), gleitKarte(stuecke, 'weil')]),
    spiel: { art: 'sFall', satz: `${vorn}\n□`, grund: [''], ohneGrund: true, richtig: [x[neu]], umstellen: { vorn, verb: x.v, ...(rueck ? { haupt: true } : { neben: true }) } },
  }
})

export const SAETZE1: Record<string, (s: Schwierigkeit) => Roh[]> = { 'saetze1-formen': formen, 'saetze1-welche': welche, 'saetze1-einfach': einfach, 'saetze1-anzahl': anzahl, 'saetze1-teilsatz': teilsatz, 'saetze1-einleitewort': einleitewort, 'saetze1-bauplan': bauplan, 'saetze1-weil': weil }
export const SAETZE_NAMEN: Record<string, string> = {
  'saetze1-formen': 'Personalformen antippen (3. Sek)', 'saetze1-welche': 'Personalform aufschreiben (Eingabe)', 'saetze1-einfach': 'Einfach oder zusammengesetzt? (Auswahl)', 'saetze1-anzahl': 'Teilsätze zählen (Eingabe)',
  'saetze1-teilsatz': 'Hauptsatz oder Nebensatz antippen', 'saetze1-einleitewort': 'Einleitewort aufschreiben (Eingabe)', 'saetze1-bauplan': 'Wie ist der Satz gebaut? (Auswahl)', 'saetze1-weil': '«denn» und «weil» tauschen (Eingabe)',
}
export const SAETZE_VORLAGEN = Object.keys(SAETZE1)
const fertig = new Map<string, Aufgabe[]>()
export function saetzeAufgaben(vorlage: string): Aufgabe[] {
  let l = fertig.get(vorlage)
  if (!l) fertig.set(vorlage, (l = sprachAufgaben(vorlage, 'd15', 1, SAETZE1[vorlage]).map((a) => ({ ...a, ohneLevel: true }))))
  return l
}
