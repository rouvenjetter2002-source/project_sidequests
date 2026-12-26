/* Lernkontrolle zu Lektion 1 «Einfache und zusammengesetzte Sätze» (Deutsch, 3. Sek): leicht eine Aufgabe pro Schritt, mittel und schwer zwei. Jeder Platz in der Klasse bekommt andere Sätze. */
import { gross } from './faelle2'
import type { KontrollAufgabe } from './lernenL1'
import type { Niveau } from './lernenSek2Basis'
import { wahlTeil, zieher } from './lernenSek3L5'
import { alleWoerter, nur, ORD, type Gefuege } from './nebensatzSatz'
import { einfachWahl, einleiteTipps, pfVon, planKurz, planWahl, ZWEI } from './saetze1'
import { EINFACHE, GRUND, HAUPTSAETZE, NEBENSAETZE, PERSONEN, personSatz, VORNAMEN } from './saetzeBank'
import type { AufgabeTeil } from './types'

const fehlerListe = (l: Record<string, string>) => Object.entries(l).map(([antwort, text]) => ({ antwort, text }))
const worteTeil = (g: Gefuege, frage: string, dabei: (nr: number, i: number) => boolean, tipp: string, hinweise: string[]): AufgabeTeil => {
  const l = alleWoerter(g)
  return { frage, art: 'worte', worte: l.map((w) => w.t), richtig: l.flatMap(({ nr, i }, k) => (dabei(nr, i) ? [k] : [])).join(','), tipp, hinweise }
}
const wortTeil = (frage: string, etikett: string, richtig: string, falsch: Record<string, string>, tipp: string, hinweise: string[]): AufgabeTeil => ({ frage, art: 'wort', etikett, richtig, tipp, hinweise, fehler: fehlerListe(falsch).filter((x) => x.antwort !== richtig) })
const zaehlTeil = (g: Gefuege): AufgabeTeil => ({ frage: `«${g.text}» Wie viele Teilsätze hat dieser Satz?`, art: 'zahl', etikett: 'Teilsätze:', richtig: String(g.teile.length), tipp: 'Zähle die Personalformen, nicht die Kommas.', hinweise: ['Lies den Satz bis zum Schluss.', 'Suche jedes Verb und mache die Probe mit einer anderen Person.', 'Zu jeder Personalform gehört genau ein Teilsatz.'] })
const vorn = (g: Gefuege) => !g.teile[0].neben

export function kontrolleSaetze(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind, n = { leicht: 0, mittel: 1, schwer: 2 }[niveau], m = n ? 1 : 0
  const { r, nimm } = zieher('D15L1', wurzel, samen, platz ?? 0), benutzt = new Set<Gefuege>()
  /** Jeder Satz kommt in einer Kontrolle nur einmal vor */
  const satz = (l: Gefuege[]) => { const g = nimm(l.filter((x) => !benutzt.has(x))); benutzt.add(g); return g }
  const formen = (g: Gefuege) => worteTeil(g, 'Tippe alle Personalformen an.', (nr, i) => g.teile[nr].v === i, 'Prüfe jedes Verb: Ändert es sich mit der Person?', ['Ein Satz kann mehrere Personalformen haben.', 'Setze in jedem Teil des Satzes «ich» oder «wir» ein.', 'Partizip und Infinitiv bleiben gleich. Sie gehören nicht dazu.'])

  /* Schritt 1 */
  const p = nimm(PERSONEN), name = nimm(VORNAMEN), g1 = personSatz(p, name), x1 = g1.teile[0], rest1 = x1.w.slice(x1.v + 1).join(' ')
  const s1a: KontrollAufgabe = { id: 'k1', station: 'sa1', lernziel: 'sa1-personalform', titel: 'Personalformen finden', teile: [formen(g1),
    wortTeil(`Schreibe das Verb so, dass es passt: «Wir … ${rest1}.»`, 'Wir …', p.wir, { [pfVon(x1)]: `So heisst es bei ${name}.`, [p.ich]: 'So heisst es bei «ich».' }, 'Sprich den Satz laut mit «wir».', [`Es ist dasselbe Verb wie bei ${name}.`, 'Achte auf die Endung.', 'Bei «wir» endet das Verb fast immer auf -en.'])] }
  const zwei = satz([...NEBENSAETZE[n], ...HAUPTSAETZE[n]].filter((g) => g.teile.some((x) => x.starr.length))), z = zwei.teile.findIndex((x) => x.starr.length), xz = zwei.teile[z], teil = nur(xz.w[xz.starr[0]])
  const s1b = (): KontrollAufgabe => ({ id: 'k2', station: 'sa2', lernziel: 'sa1-personalform', titel: 'Zweiteilige Verben', teile: [formen(zwei),
    wahlTeil(r, `«${zwei.text}» Warum ist «${teil}» keine Personalform?`, [['Es bleibt gleich, wenn die Person wechselt.', ''], ['Es steht nicht am Anfang des Satzes.', 'Die Stelle im Satz entscheidet das nicht.'], ['Es gehört nicht zum Verb.', 'Es gehört zum Verb. Welcher Teil des Verbs ändert sich?'], ['Es kommt im Satz nur einmal vor.', 'Darauf kommt es nicht an. Mache die Probe.']], ['Sprich den Teilsatz mit «ich» und mit «wir».', 'Achte darauf, welches Wort sich dabei ändert.', 'Eine Personalform richtet sich immer nach der Person.'])] })

  /* Schritt 2 */
  const e = satz(EINFACHE[n]), h = satz(HAUPTSAETZE[n]), b = satz(NEBENSAETZE[n]), [erst, dann] = r.mischen([e, b])
  const bau = (g: Gefuege) => wahlTeil(r, `«${g.text}» Ist das ein einfacher oder ein zusammengesetzter Satz?`, einfachWahl(g).map((x): [string, string] => [x.text, x.feedback]), ['Die Länge des Satzes hilft dir nicht.', 'Suche alle Personalformen.', 'Ein einfacher Satz hat nur eine Personalform.'])
  const s2a: KontrollAufgabe = { id: 'k3', station: 'sb3', lernziel: 'sa1-einfach', titel: 'Teilsätze zählen', teile: [zaehlTeil(erst), bau(dann)] }
  const s2b = (): KontrollAufgabe => ({ id: 'k4', station: 'sb1', lernziel: 'sa1-einfach', titel: 'Teilsätze trennen', teile: [worteTeil(h, 'Tippe alle Wörter des ersten Teilsatzes an.', (nr) => nr === 0, 'Suche die ersten zwei Personalformen. Welche Wörter gehören zur ersten?', ['Suche zuerst alle Personalformen.', 'Welche Wörter gehören zur ersten Personalform?', 'Lies von vorne und halte an, wenn ein neuer Teilsatz beginnt.']), zaehlTeil(satz(EINFACHE[n]))] })

  /* Schritt 3 */
  const c = satz(NEBENSAETZE[m].filter((g) => !vorn(g))), d = satz(NEBENSAETZE[m].filter(vorn)), bg = nimm(GRUND[n])
  const s3a: KontrollAufgabe = { id: 'k5', station: 'sc1', lernziel: 'sa1-hauptneben', titel: 'Hauptsatz und Nebensatz', teile: [
    wortTeil(`«${c.text}» Mit welchem Wort beginnt der Nebensatz?`, 'Einleitewort:', c.teile[0].w[0], einleiteTipps(c, 0), 'Suche den Teilsatz mit der Personalform am Schluss.', ['Welcher Teilsatz kann nicht allein stehen?', 'Schau, wo die Personalform in jedem Teilsatz steht.', 'Im Nebensatz steht sie am Schluss.']),
    worteTeil(d, 'Tippe alle Wörter des Nebensatzes an.', (nr) => d.teile[nr].neben, 'Suche den Teilsatz mit der Personalform am Schluss. Er beginnt mit dem Einleitewort.', ['Suche zuerst die zwei Personalformen.', 'Welcher Teilsatz klingt allein nicht fertig?', 'Zum Nebensatz gehören alle Wörter vom Einleitewort bis zur Personalform.'])] }
  const s3b = (): KontrollAufgabe => ({ id: 'k6', station: 'sc3', lernziel: 'sa1-hauptneben', titel: 'Einen Nebensatz schreiben', teile: [
    wortTeil(`«${gross(bg.haupt)}. ${gross(bg.denn)}.» Verbinde die Sätze: «${gross(bg.haupt)}, weil …»`, 'weil', bg.weil, { [bg.denn]: 'Nach «weil» steht die Personalform nicht an zweiter Stelle.' }, 'Schreibe alle Wörter ab und achte auf die Stelle der Personalform.', ['Nach «weil» kommt ein Nebensatz.', 'Nur ein Wort wechselt den Platz.', 'Im Nebensatz steht die Personalform am Schluss.']),
    wahlTeil(r, 'Welche Aussage stimmt immer?', [['Ein Nebensatz kann nicht allein stehen.', ''], ['Ein Nebensatz steht immer hinten.', 'Er kann auch vorne oder in der Mitte stehen.'], ['Ein Hauptsatz hat keine Personalform.', 'Jeder Teilsatz hat eine Personalform.'], ['Ein Nebensatz ist kürzer als ein Hauptsatz.', 'Die Länge sagt nichts aus.']], ['Denke an die Sätze aus dieser Lektion.', 'Prüfe jede Aussage an einem eigenen Beispiel.', 'Achte auf das Wort «immer».'])] })
  if (niveau === 'leicht') return [s1a, s2a, s3a]

  /* Schritt 4 */
  const t = satz(r.wahl([HAUPTSAETZE, NEBENSAETZE])[1]), k = planKurz(t) as keyof typeof ZWEI, lang = satz(r.wahl([HAUPTSAETZE, NEBENSAETZE])[2]), gu = nimm(GRUND[n].filter((x) => x !== bg)), hh = satz(HAUPTSAETZE[1]), hn = [0, 1, 2].map(() => satz(NEBENSAETZE[1]))
  const planHilfe = ['Teile den Satz zuerst bei den Kommas.', 'Prüfe bei jeder Personalform, wo sie steht.', 'Am Schluss des Teilsatzes: Nebensatz. An zweiter Stelle: Hauptsatz.']
  const s4a: KontrollAufgabe = { id: 'k7', station: 'sd1', lernziel: 'sa1-bauplan', titel: 'Den Bauplan erkennen', teile: [
    wahlTeil(r, `«${t.text}» Wie ist dieser Satz gebaut?`, [[ZWEI[k], ''], ...(Object.keys(ZWEI) as (keyof typeof ZWEI)[]).filter((y) => y !== k).map((y): [string, string] => [ZWEI[y], y === 'H' ? 'Zähle die Personalformen.' : 'Prüfe jeden Teilsatz einzeln.'])], planHilfe),
    wortTeil(`«${gross(gu.haupt)}, denn ${gu.denn}.» Schreibe den Satz mit «weil»: «${gross(gu.haupt)}, weil …»`, 'weil', gu.weil, { [gu.denn]: 'Das ist noch die Reihenfolge nach «denn».' }, 'Ein Wort muss den Platz wechseln.', ['Nach «denn» kommt ein Hauptsatz. Was kommt nach «weil»?', 'Nur die Personalform wechselt den Platz.', 'Suche die Personalform nach «denn» und denke an ihre Stelle im Nebensatz.'])] }
  const s4b: KontrollAufgabe = { id: 'k8', station: 'sd4', lernziel: 'sa1-bauplan', titel: 'Baupläne vergleichen', teile: [
    wahlTeil(r, `«${lang.text}» Welcher Bauplan passt?`, planWahl(lang).map((x): [string, string] => [x.text, x.feedback]), planHilfe),
    wahlTeil(r, 'Welcher Satz besteht aus zwei Hauptsätzen?', [[hh.text, ''], ...hn.map((g): [string, string] => [g.text, `Prüfe den ${ORD[g.teile.findIndex((x) => x.neben)]} Teilsatz. Wo steht die Personalform?`])], ['Lies in jedem Satz beide Teilsätze einzeln vor.', 'Welche Teilsätze klingen allein fertig?', 'Suche den Satz ohne Personalform am Schluss eines Teilsatzes.'])] }
  return [s1a, s1b(), s2a, s2b(), s3a, s3b(), s4a, s4b]
}
