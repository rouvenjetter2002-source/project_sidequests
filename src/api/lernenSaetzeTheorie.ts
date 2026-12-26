/* Theorie zu Lektion 1 «Einfache und zusammengesetzte Sätze» (Deutsch, 3. Sek): Alles wird am Satz der ersten Station gezeigt. Jeder Teilsatz steht in seiner eigenen Zeile, sobald er dran ist. */
import type { TeilsatzStand } from './erklaerungKarte'
import type { SatzStation } from './lernenSaetzeL1'
import type { Theorie, TheorieBild, TheorieFrage } from './lernenTheorie'
import { HAUPT, NEBEN, satzBild, type Gefuege } from './nebensatzSatz'
import { GRUND, grundSatz, EINFACHE, NEBENSAETZE, PERSONEN, personSatz } from './saetzeBank'
import { geloest, mitVerb, pfVon } from './saetze1'

const bild = (g: Gefuege, stand: Partial<TeilsatzStand> = {}): TheorieBild => { const b = satzBild(g, stand, stand); return { art: 'erk', bild: b.art === 'teilsaetze' ? { ...b, ohneName: true } : b } }
const wort = (vor: string, richtig: string, tipp: string, danach: string): TheorieFrage => ({ vor: `${vor}\u00a0`, nach: '', art: 'wort', richtig, tipp, danach })
const zahl = (vor: string, richtig: number, tipp: string, danach: string): TheorieFrage => ({ vor: `${vor}\u00a0`, nach: '', art: 'zahl', richtig: String(richtig), tipp, danach })

export function theoriePersonalform({ g }: SatzStation): Theorie {
  const [a, b] = g!.teile, name = a.w[0], eins: Partial<TeilsatzStand> = { verben: [0], schild: 'name' }, zwei: Partial<TeilsatzStand> = { verben: [0, 1], schild: 'name' }, ende = { ...zwei, auf: [1], rahmen: [0, 1] }
  return {
    bildText: 'Ein Satz, in dem die Personalformen aufleuchten',
    schritte: [
      { text: `In diesem Satz geht es zuerst um ${name}. Ein Verb sagt, was ${name} tut.`, bild: bild(g!) },
      { text: `Ersetze «${name}» durch «ich» und sprich den Satz laut. Ein Wort musst du dabei ändern.`, bild: bild(g!), frage: wort('Dieses Wort ändert sich:', pfVon(a), `Sprich nur den Teil vor dem Komma, zuerst mit «${name}», dann mit «ich».`, `«${pfVon(a)}» passt zu ${name}.`), geloest: { bild: bild(g!, eins) } },
      { text: 'Dieses Wort heisst Personalform. Es richtet sich immer nach der Person.', bild: bild(g!, eins) },
      { text: 'Auch nach dem Komma gibt es ein Verb, das sich nach jemandem oder nach etwas richtet.', bild: bild(g!, eins), frage: wort('Die zweite Personalform heisst:', pfVon(b), 'Setze nach dem Komma «ich» oder «wir» ein. Welches Verb ändert sich?', 'Der Satz hat also zwei Personalformen.'), geloest: { bild: bild(g!, zwei) } },
      { text: 'Zu jeder Personalform gehört ein eigener Teil des Satzes.', bild: bild(g!, ende) },
    ],
    merke: 'Die Personalform ist der Teil des Verbs, der sich mit der Person ändert.',
    plakat: { bilder: [{ bild: bild(g!, ende) }], schritte: [{ text: 'Suche alle Verben im Satz.' }, { text: 'Wechsle die Person, zum Beispiel zu «ich» oder zu «wir».' }, { text: 'Was sich ändert, ist eine Personalform.' }],
      spaeter: [{ text: 'Bei zweiteiligen Verben ändert sich nur ein Teil: «hat gelernt», «will reisen».' }],
      fehler: [{ nein: 'In «Sie hat gewonnen» ist «gewonnen» die Personalform.', ja: '«hat» ist die Personalform: ich habe, wir haben.' }, { nein: 'Die Personalform steht immer vorne im Satz.', ja: 'Sie kann auch ganz am Schluss stehen.' }] },
  }
}

export function theorieEinfach({ g, einfach: e }: SatzStation): Theorie {
  const alle = mitVerb(g!), n = alle.length, verb: Partial<TeilsatzStand> = { verben: alle, schild: 'zahl' }, ende = { ...verb, auf: alle.slice(1), rahmen: alle }, eins: Partial<TeilsatzStand> = { verben: [0], schild: 'zahl' }, einsEnde = { ...eins, rahmen: [0] }
  return {
    bildText: 'Ein zusammengesetzter und ein langer einfacher Satz',
    schritte: [
      { text: 'Wie viele Teile hat dieser Satz? Um das herauszufinden, suchst du zuerst die Personalformen.', bild: bild(g!), frage: zahl('Personalformen:', n, 'Welche Verben ändern sich, wenn du die Person wechselst? Suche auch nach dem Komma.', 'Beide leuchten jetzt.'), geloest: { bild: bild(g!, verb) } },
      { text: 'Zu jeder Personalform gehören andere Wörter. Zusammen bilden sie einen Teilsatz.', bild: bild(g!, ende) },
      { text: 'Hat ein Satz mehrere Teilsätze, heisst er zusammengesetzter Satz.', bild: bild(g!, ende) },
      { text: 'Hier steht ein langer Satz. Zähle wieder die Personalformen.', bild: bild(e!), frage: zahl('Personalformen:', 1, 'Prüfe jedes Verb: Ändert es sich, wenn du die Person wechselst?', 'Mehr findest du nicht.'), geloest: { bild: bild(e!, eins) } },
      { text: 'Er hat nur einen Teilsatz. Darum ist er ein einfacher Satz, auch wenn er lang ist.', bild: bild(e!, einsEnde) },
    ],
    merke: 'Eine Personalform: einfacher Satz. Mehrere Personalformen: zusammengesetzter Satz.',
    plakat: { bilder: [{ name: 'Zusammengesetzter Satz', bild: bild(g!, ende) }, { name: 'Einfacher Satz', bild: bild(e!, einsEnde) }], schritte: [{ text: 'Suche alle Personalformen und zähle sie.' }, { text: 'Findest du nur eine, ist der Satz einfach.' }, { text: 'Findest du mehrere, ist der Satz zusammengesetzt.' }],
      fehler: [{ nein: 'Ein langer Satz ist immer zusammengesetzt.', ja: 'Es zählen die Personalformen, nicht die Wörter.' }, { nein: 'Jedes Komma trennt zwei Teilsätze.', ja: 'In «Brot, Käse und Äpfel» trennt es nur Wörter.' }] },
  }
}

export function theorieHauptNeben({ g }: SatzStation): Theorie {
  const [, b] = g!.teile, basis: Partial<TeilsatzStand> = { verben: [0, 1], auf: [1] }, haupt: Partial<TeilsatzStand> = { verben: [0], auf: [1], schild: 'stelle', namen: { 0: HAUPT } }
  return {
    bildText: 'Ein Hauptsatz und ein Nebensatz untereinander',
    schritte: [
      { text: 'Dieser Satz hat zwei Teilsätze. Sie stehen hier untereinander.', bild: bild(g!, { verben: [0], auf: [1] }) },
      { text: 'Im ersten Teilsatz steht die Personalform an zweiter Stelle. Er kann allein stehen und heisst Hauptsatz.', bild: bild(g!, haupt) },
      { text: 'Der zweite Teilsatz klingt allein nicht fertig. Schau, womit er beginnt.', bild: bild(g!, haupt), frage: wort('Sein erstes Wort heisst:', b.w[0], 'Gesucht ist das Wort gleich nach dem Komma.', 'Das ist das Einleitewort.'), geloest: { bild: bild(g!, { ...haupt, konj: [1] }) } },
      { text: 'Suche auch in diesem Teilsatz die Personalform.', bild: bild(g!, { ...haupt, konj: [1] }), frage: wort('Die Personalform heisst:', pfVon(b), 'Setze im zweiten Teilsatz eine andere Person ein. Welches Wort ändert sich?', 'Sie steht ganz am Schluss.'), geloest: { bild: bild(g!, { ...basis, konj: [1], namen: { 0: HAUPT } }) } },
      { text: 'Ein Teilsatz mit der Personalform am Schluss heisst Nebensatz. Er braucht immer einen Hauptsatz.', bild: bild(g!, { ...basis, konj: [1], namen: { 0: HAUPT, 1: NEBEN } }) },
    ],
    merke: 'Hauptsatz: Personalform an zweiter Stelle. Nebensatz: Personalform am Schluss.',
    plakat: { bilder: [{ bild: bild(g!, geloest(g!)) }], schritte: [{ text: 'Suche in jedem Teilsatz die Personalform.' }, { text: 'Steht sie an zweiter Stelle, ist es ein Hauptsatz.' }, { text: 'Steht sie am Schluss, ist es ein Nebensatz.' }],
      spaeter: [{ text: 'Steht der Nebensatz vorne, beginnt der Hauptsatz gleich mit der Personalform.' }],
      fehler: [{ nein: 'Der Nebensatz steht immer hinten.', ja: 'Er kann auch vorne oder in der Mitte stehen.' }, { nein: '«…, weil er hat Fieber.»', ja: '«…, weil er Fieber hat.»' }] },
  }
}

export function theorieBauplan({ paar }: SatzStation): Theorie {
  const { denn, weil } = paar!, v = pfVon(weil.teile[1]), da: Partial<TeilsatzStand> = { verben: [0], auf: [1], namen: { 0: HAUPT } }
  return {
    bildText: 'Derselbe Grund, einmal mit «denn» und einmal mit «weil»',
    schritte: [
      { text: 'Vor dem Komma steht ein Hauptsatz. Nach dem Komma kommt der Grund.', bild: bild(denn, da) },
      { text: 'Suche die Personalform nach «denn».', bild: bild(denn, da), frage: wort('Die Personalform heisst:', v, 'Setze nach «denn» eine andere Person ein. Welches Wort ändert sich?', '«denn» zählt nicht mit. Darum steht sie an zweiter Stelle.'), geloest: { bild: bild(denn, { ...da, verben: [0, 1] }) } },
      { text: 'Der Teil nach «denn» kann allein stehen. Der Satz besteht aus zwei Hauptsätzen.', bild: bild(denn, { ...da, verben: [0, 1], namen: { 0: HAUPT, 1: HAUPT } }) },
      { text: 'Hier steht derselbe Grund mit «weil». Vergleiche die beiden Sätze Wort für Wort.', bild: bild(weil, da), frage: wort('Ganz am Schluss steht jetzt:', v, 'Vergleiche mit dem Satz von vorhin. Welches Wort steht nun zuletzt?', 'Es ist wieder die Personalform.'), geloest: { bild: bild(weil, { ...da, verben: [0, 1] }) } },
      { text: 'Die Personalform steht am Schluss. Nach «weil» kommt also ein Nebensatz.', bild: bild(weil, { ...da, verben: [0, 1], namen: { 0: HAUPT, 1: NEBEN } }) },
    ],
    merke: 'Prüfe jeden Teilsatz einzeln. Nur die Stelle der Personalform verrät den Bauplan.',
    plakat: { bilder: [{ name: 'Zwei Hauptsätze', bild: bild(denn, geloest(denn)) }, { name: 'Hauptsatz und Nebensatz', bild: bild(weil, geloest(weil)) }], schritte: [{ text: 'Teile den Satz in seine Teilsätze.' }, { text: 'Suche in jedem Teilsatz die Personalform.' }, { text: 'Gib jedem Teilsatz seinen Namen: Hauptsatz oder Nebensatz.' }],
      fehler: [{ nein: 'Nach jedem Komma kommt ein Nebensatz.', ja: 'Nach dem Komma kann auch ein Hauptsatz stehen.' }, { nein: '«…, weil ich bin spät.»', ja: '«…, weil ich spät bin.» oder «…, denn ich bin spät.»' }] },
  }
}

/** Für Vertiefen: dasselbe Plakat, immer am gleichen Beispiel */
export function plakatSaetze(lernziel: string): Theorie | undefined {
  const person = personSatz(PERSONEN[0], 'Mia'), basis: SatzStation = { rede: '', bildText: '', lob: '', aufgaben: [], g: NEBENSAETZE[0][0], einfach: EINFACHE[1][0], paar: { denn: grundSatz(GRUND[0][0], 'denn'), weil: grundSatz(GRUND[0][0], 'weil') } }
  const bau: Record<string, [string, () => Theorie]> = { 'sa1-personalform': ['Personalformen finden', () => theoriePersonalform({ ...basis, g: person })], 'sa1-einfach': ['Einfach oder zusammengesetzt?', () => theorieEinfach(basis)], 'sa1-hauptneben': ['Hauptsatz und Nebensatz', () => theorieHauptNeben(basis)], 'sa1-bauplan': ['Wie ist der Satz gebaut?', () => theorieBauplan(basis)] }
  const x = bau[lernziel]
  return x && { ...x[1](), titel: x[0] }
}
