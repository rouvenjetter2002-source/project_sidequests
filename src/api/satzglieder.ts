/* Deutsch, Thema «Satzglieder» (d4). Level 1: Satzglieder durch Verschieben finden, Sätze umstellen.
   Jeder Satz ist in Teile zerlegt: «|» trennt die Satzglieder, «*» steht vor dem Verb (auch vor seinem zweiten Teil), «>» vor dem Satzglied, das nach vorne kommt.
   Der Anfang steht klein, wenn das Wort auch mitten im Satz klein ist. */
import type { Aufgabe, Schwierigkeit } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { wortSchluessel } from './spracheSpiel'
import { sprachAufgaben, type Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'

type Tipps = Record<string, string>
interface Satz { teile: string[]; /** Nummern der Verbteile */ verb: number[]; /** Nummern der Satzglieder */ glieder: number[]; /** Dieses Satzglied kommt nach vorne */ vorne: number; text: string; tipp: string }
const satzAus = (teile: string[]) => gross(teile.join(' '))
export function liesSatz(t: string): Satz {
  const [satz, tipp = ''] = t.split('#'), roh = satz.split('|'), teile = roh.map((x) => x.replace(/^[*>]/, '')), nr = roh.map((_, i) => i)
  return { teile, verb: nr.filter((i) => roh[i][0] === '*'), glieder: nr.filter((i) => roh[i][0] !== '*'), vorne: roh.findIndex((x) => x[0] === '>'), text: `${satzAus(teile)}.`, tipp }
}

/* ---------- Umstellen: jede richtige Reihenfolge ---------- */
const FUERWORT = /^(ich|du|er|sie|es|wir|ihr)$/
const reihen = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((x) => reihen(l.filter((y) => y !== x)).map((r) => [x, ...r])))
/** Verb, dann die übrigen Satzglieder, dann der zweite Teil des Verbs. «ich, du, wir» stehen immer gleich hinter dem Verb. Die erste Reihe ist die gewöhnliche */
export const folgen = (s: Satz, vorne = s.vorne): number[][] => reihen(s.glieder.filter((i) => i !== vorne))
  .filter((r) => { const k = r.findIndex((i) => FUERWORT.test(s.teile[i])); return k <= 0 })
  .map((r) => [...(vorne < 0 ? [] : [vorne]), s.verb[0], ...r, ...s.verb.slice(1)])
const worte = (s: Satz, folge: number[]) => folge.map((i) => s.teile[i])

/* ---------- Gemeinsame Karten der Mitmach-Erklärung ---------- */
type Stand = Extract<ErkBild, { art: 'glieder' }>['vor']
const bild = (s: Satz, vor: Stand, nach: Stand, schluss = '.'): ErkBild => ({ art: 'glieder', teile: s.teile, verb: s.verb, vor, nach, schluss })
const alle = (s: Satz) => s.teile.map((_, i) => i)
const letztes = (t: string) => t.split(' ').at(-1)!
const verbText = (s: Satz) => s.verb.map((i) => s.teile[i]).join(' … ')
/** Zuerst das Verb suchen. Danach leuchtet es auf, auf Wunsch zeigen die Rahmen die Plätze im Satz */
function verbKarte(s: Satz, lob: string, plaetze = false): ErkKarte {
  const zwei = s.verb.length > 1, andere = [s.glieder[0], s.glieder.at(-1)!].map((i) => letztes(s.teile[i])), v = verbText(s)
  const wahl = zwei ? [v, s.teile[s.verb[0]], andere[1]] : [v, ...andere]
  return wahlKarte('Das Verb', zwei ? 'Welche Wörter gehören zum Verb?' : 'Welches Wort ist das Verb?', bild(s, { folge: alle(s) }, { folge: alle(s), verb: true, ...(plaetze ? { rahmen: alle(s), zahlen: alle(s) } : {}) }), wahl.sort(), v,
    zwei ? 'Das Verb hat hier zwei Teile. Schau auch ganz am Schluss.' : 'Welches Wort sagt, was jemand tut oder was passiert?', lob)
}
const ANGABE = /^(am|an|auf|aus|bei|für|gegen|im|in|ins|mit|nach|seit|über|um|unter|vor|zu|zum|heute|gestern|morgen|jede[ns]?) /
/** Das Satzglied und zwei Wortgruppen, die nicht zusammen vor das Verb passen: ein Stück davon und eines zu viel */
function gruppen(s: Satz, g: number): string[] {
  const t = s.teile[g], w = t.split(' '), neben = [g + 1, g - 1].find((i) => s.glieder.includes(i)), v = s.verb[0]
  /* Zwei Angaben wie «am Nachmittag im Hof» dürfen zusammen vorne stehen, darum dort das Verb dazunehmen */
  const beide = neben !== undefined && [t, s.teile[neben]].every((x) => ANGABE.test(x)), zuViel = neben === undefined || beide ? (g < v ? `${t} ${s.teile[v]}` : `${s.teile[v]} ${t}`) : neben > g ? `${t} ${s.teile[neben]}` : `${s.teile[neben]} ${t}`
  return [t, ...(w.length > 1 ? [w.slice(0, -1).join(' ')] : []), zuViel].sort()
}
const VORNE_TIPP = 'Stelle die Wörter im Kopf vor das Verb. Klingt der Satz richtig?'
/** Das längste Satzglied, das noch nicht vorne steht */
const langes = (s: Satz, ohne: number[] = []) => s.glieder.filter((i) => i !== 0 && !ohne.includes(i)).sort((a, b) => s.teile[b].split(' ').length - s.teile[a].split(' ').length || b - a)[0]
/** Ein Satzglied wählen, es gleitet nach vorne und bekommt einen Rahmen */
function vorneKarte(s: Satz, g: number, vorher: number[] = alle(s), da: number[] = [], rest = false): ErkKarte {
  const nach = folgen(s, g)[0]
  return wahlKarte(da.length ? 'Noch ein Satzglied' : 'Ab nach vorne', da.length ? 'Welche Wörter passen auch zusammen vor das Verb?' : 'Welche Wörter passen zusammen vor das Verb?',
    bild(s, { folge: vorher, verb: true, rahmen: da, zahlen: da }, { folge: nach, verb: true, rahmen: rest ? s.glieder : [...da, g], zahlen: [...da, g] }), gruppen(s, g), s.teile[g], VORNE_TIPP,
    rest ? 'Jeder Rahmen ist ein Satzglied. Zähle weiter.' : `«${satzAus(worte(s, nach))}.» «${s.teile[g]}» ist ein Satzglied.`)
}

/* ---------- 1. Was bleibt zusammen? ---------- */
const ZUSAMMEN = [`
der kleine Hund|*bellt|am Abend
meine Tante|*wohnt|in einem Dorf
die alte Katze|*schläft|auf dem Sofa
unser Lehrer|*fährt|mit dem Velo
das rote Auto|*steht|vor dem Haus
ein dicker Frosch|*sitzt|im Gras
die zweite Klasse|*singt|im Schulhaus
mein bester Freund|*kommt|nach der Schule
der junge Bäcker|*arbeitet|in der Nacht
die neue Schülerin|*sitzt|neben dem Fenster
ein starker Wind|*weht|über die Felder
unsere Nachbarin|*pflanzt|gelbe Blumen
das kleine Kind|*weint|im Laden
der grosse Bär|*frisst|süsse Beeren
meine Eltern|*tanzen|in der Küche
die kalte Suppe|*steht|auf dem Herd
ein bunter Vogel|*fliegt|durch den Wald
der nette Arzt|*hilft|dem kranken Kind
die ganze Familie|*wandert|am Sonntag
das schnelle Pferd|*springt|über den Zaun
mein grosser Bruder|*spielt|jeden Tag
zwei kleine Mäuse|*wohnen|im Keller
der letzte Zug|*fährt|um elf Uhr
unsere Klasse|*besucht|einen Bauernhof`, `
meine Schwester|*kauft|im Dorf|ein Brot
am Morgen|*trinkt|mein Vater|Kaffee
der Hund|*vergräbt|im Garten|einen Knochen
nach der Schule|*spielen|die Kinder|Fussball
unsere Lehrerin|*schreibt|ein Wort|an die Tafel
im Winter|*baut|Jonas|einen Schneemann
die Oma|*erzählt|den Kindern|ein Märchen
am Samstag|*putzt|Papa|das Auto
mein Bruder|*sucht|seit gestern|seinen Schlüssel
auf dem Markt|*verkauft|eine Bäuerin|Eier
der Koch|*schneidet|mit dem Messer|die Zwiebeln
in der Nacht|*jagt|die Katze|Mäuse
Sofia|*schenkt|ihrer Mutter|Blumen
im Zoo|*füttert|der Wärter|die Affen
der Postbote|*bringt|meiner Tante|ein Paket
vor dem Essen|*waschen|wir|die Hände
das Mädchen|*malt|in der Pause|ein Pferd
jeden Abend|*liest|mein Opa|die Zeitung
Elias|*legt|das Heft|auf den Tisch
im Herbst|*sammeln|die Eichhörnchen|Nüsse
der Nachbar|*repariert|am Sonntag|sein Velo
unter dem Baum|*findet|Mia|einen Igel
die Klasse|*besucht|im Juni|ein Museum
am Bahnhof|*trifft|Ali|seine Freunde`, `
in der Pause|*spielen|die Kinder aus der dritten Klasse|Fussball#Welche Kinder sind
das Fahrrad meiner Schwester|*steht|seit gestern|im Keller#Welches Fahrrad ist
heute|*verkauft|der Sohn des Bäckers|frische Brötchen#Welcher Sohn ist
der Hund des Nachbarn|*bellt|jede Nacht|im Garten#Welcher Hund ist
am Montag|*kommt|der Bruder meiner Mutter|zu uns#Welcher Bruder ist
das Haus mit dem roten Dach|*gehört|seit einem Jahr|meiner Tante#Welches Haus ist
im Sommer|*besuchen|wir|die Schwester meiner Oma#Welche Schwester ist
die Tür des alten Hauses|*knarrt|bei jedem Wind#Welche Tür ist
gestern|*reparierte|ein Mann aus Italien|unser Dach#Welcher Mann ist
der Vater von Ben|*singt|am Freitag|ein Lied#Welcher Vater ist
nach dem Regen|*glänzen|die Blätter der grossen Bäume|in der Sonne#Welche Blätter sind
das Mädchen aus der Nachbarklasse|*gewinnt|jedes Jahr|das Rennen#Welches Mädchen ist
auf dem Tisch|*liegt|die Brille meines Grossvaters#Welche Brille ist
die Kinder aus unserem Haus|*bauen|im Wald|eine Hütte#Welche Kinder sind
am Abend|*schliesst|die Besitzerin des Ladens|alle Fenster#Welche Besitzerin ist
der Schlüssel der Garage|*hängt|seit Tagen|an der Wand#Welcher Schlüssel ist
im Park|*füttert|die Freundin meiner Cousine|die Enten#Welche Freundin ist
das Buch über die Dinosaurier|*kostet|im Laden|zwanzig Franken#Welches Buch ist
jeden Morgen|*weckt|der Hahn des Bauern|das ganze Dorf#Welcher Hahn ist
der Junge aus dem zweiten Stock|*wartet|seit einer Stunde|auf den Bus#Welcher Junge ist
in den Ferien|*lernt|die Tochter unserer Nachbarn|Spanisch#Welche Tochter ist
die Blumen meiner Grossmutter|*brauchen|jeden Tag|Wasser#Welche Blumen sind
das Ende der Geschichte|*überrascht|jedes Mal|alle Kinder#Welches Ende ist
vor der Schule|*wartet|die Mutter von Lena|im Auto#Welche Mutter ist`]
const ZUSAMMEN_HINWEISE: Roh['hinweise'] = ['Stelle den Satz im Kopf um. Beginne mit anderen Wörtern.', 'Suche zuerst das Verb. Prüfe dann, was zusammen vor das Verb passt. Das ist ein Satzglied.', 'Ein Beispiel: «Mein Onkel wohnt in Bern.» Umgestellt: «In Bern wohnt mein Onkel.» «Mein Onkel» und «in Bern» bleiben zusammen.']
function zusammen(s: Schwierigkeit): Roh[] {
  return zeilen(ZUSAMMEN[s - 1]).map(liesSatz).map((x, i): Roh => {
    if (s === 1) {
      /* Einmal ist das vordere Satzglied gesucht, einmal das hintere. Die Erklärung schiebt immer das hintere */
      const w = satzAus(x.teile).split(' '), v = x.teile[0].split(' ').length, vorn = i % 2 === 0, ziel = vorn ? gross(x.teile[0]) : x.teile[2], teil = (a: number, b: number) => w.slice(a, b).join(' '), verb = x.teile[1]
      const falsch = vorn ? [teil(1, v + 1), teil(v - 1, v + 2), teil(v, w.length)] : [teil(0, v + 1), teil(v - 1, v + 2), teil(v, w.length - 1)]
      return {
        art: 'a1', frage: `«${x.text}» Welche Wörter bleiben beim Umstellen immer zusammen?`, weg: `Umgestellt heisst der Satz: «${satzAus(worte(x, [2, 1, 0]))}.» «${ziel}» bleibt zusammen.`,
        wahl: [{ text: ziel, feedback: '' }, { text: falsch[0], feedback: `«${verb}» ist das Verb. Kann es mitwandern?` }, { text: falsch[1], feedback: `Diese Wörter stehen nur nebeneinander. Kannst du «${falsch[1]}» zusammen nach vorne stellen?` }, { text: falsch[2], feedback: `Hier ist «${verb}» dabei, das Verb. Suche Wörter ohne das Verb.` }],
        hinweise: ZUSAMMEN_HINWEISE, schritte: () => [verbKarte(x, `«${verb}» ist das Verb. Es bleibt an der zweiten Stelle.`), vorneKarte(x, 2)],
      }
    }
    const woerter = x.text.split(' ')
    let n = 0
    return {
      art: `a${s}`, frage: 'Trenne die Satzglieder mit Strichen. Auch das Verb steht für sich allein.', weg: `${gross(x.teile.join(' | '))}.`,
      spiel: { art: 'sStriche', woerter, richtig: x.teile.slice(0, -1).map((t) => (n += t.split(' ').length) - 1), verb: x.teile[x.verb[0]], ...(x.tipp ? { lang: { teil: x.teile.find((t) => t.split(' ').length > 2 && t.includes(x.tipp.split(' ')[1]))!, tipp: `${x.tipp} gemeint? Diese Wörter wandern mit.` } } : {}) },
      hinweise: ZUSAMMEN_HINWEISE, schritte: () => [verbKarte(x, `«${x.teile[x.verb[0]]}» ist das Verb. Es bleibt an der zweiten Stelle.`), vorneKarte(x, langes(x))],
    }
  })
}

/* ---------- 2. Wie viele Satzglieder? ---------- */
const ANZAHL = [`
Lea|*liest|am Abend|ein Buch
Tim|*schläft|im Zelt
Oma|*strickt|im Winter|warme Socken
am Montag|*schwimmt|Nina|im See
die Katze|*trinkt|Milch
der Clown|*schenkt|dem Kind|einen Ballon
morgen|*fährt|Paul|nach Bern
die Sonne|*scheint|heute
ich|*schreibe|meiner Tante|heute|einen Brief
im Garten|*wächst|ein Baum
Emma|*gibt|der Ziege|Heu
am Mittag|*essen|wir|Nudeln
der Zug|*hält|in Zürich
gestern|*kaufte|Mama|auf dem Markt|Äpfel
jeden Morgen|*joggt|Papa|im Wald
Ben|*wirft|den Ball|über das Dach
auf dem Dach|*sitzt|eine Taube
am Sonntag|*backt|Opa|mit uns|Brot
das Baby|*lacht|laut
wir|*zelten|im Sommer|am See
Noah|*zeigt|seinem Freund|nach der Schule|den Hund
der Wind|*weht|am Abend|stark
im Zirkus|*tanzen|die Pferde
die Kinder|*spielen|am Nachmittag|im Hof|Fangen`, `
der freundliche alte Mann|*füttert|jeden Morgen|die hungrigen Enten
in der grossen Pause|*tauschen|die Mädchen|bunte Karten
ein kleiner weisser Hund|*rennt|über die nasse Wiese
nach dem langen Weg|*trinken|wir|in der Hütte|heissen Tee
die Lehrerin meiner Schwester|*spielt|sehr gut|Klavier
am ersten Schultag|*bekommt|jedes Kind|eine grosse Sonnenblume
der Motor des alten Autos|*macht|einen schrecklichen Lärm
in einer kalten Nacht|*findet|der Förster|im Wald|ein junges Reh
mein kleiner Bruder|*schenkt|seiner besten Freundin|eine schöne Kette
hinter dem hohen Berg|*liegt|ein tiefer See
die fleissigen Bienen|*besuchen|an warmen Tagen|viele Blüten
der Besitzer des kleinen Ladens|*verkauft|frisches Brot
vor den Sommerferien|*macht|unsere ganze Klasse|eine lange Reise
mit seinem neuen Velo|*fährt|mein Cousin|jeden Tag|in die Schule
die beiden Freunde|*bauen|am Ufer des Flusses|einen Damm
der müde Wanderer|*schläft|unter einem grossen Baum
die Eltern von Jonas|*kochen|am nächsten Samstag|für alle Kinder
ein lauter Knall|*weckt|in der Nacht|das ganze Haus
auf dem alten Schiff|*arbeiten|zwanzig mutige Matrosen
am letzten Tag|*gibt|der Trainer|jedem Kind|einen goldenen Pokal
der kluge Rabe|*stiehlt|dem schlafenden Fuchs|ein Stück Käse
unsere neue Nachbarin|*giesst|jeden Abend|ihre roten Rosen
die Farben des Regenbogens|*leuchten|über der ganzen Stadt
das kleine Mädchen|*zeigt|dem netten Arzt|den verletzten Finger`, `
gestern|*hat|der Lehrer|den Kindern|eine spannende Geschichte|*erzählt
meine Cousine|*ruft|am Abend|ihre Freundin|*an
wir|*haben|im Sommer|mit dem Zug|eine lange Reise|*gemacht
der Hund des Nachbarn|*ist|in der Nacht|*weggelaufen
am Samstag|*wird|unser Team|gegen die beste Mannschaft|*spielen
Papa|*hat|mir|gestern|im Keller|das alte Fahrrad|*gezeigt
jeden Morgen|*steht|meine kleine Schwester|um sechs Uhr|*auf
du|*musst|nach dem Essen|deine Zähne|*putzen
vor dem Fest|*haben|die Kinder|mit bunten Farben|das Zimmer|*geschmückt
der letzte Zug|*fährt|in fünf Minuten|*ab
die Eltern von Mia|*wollen|in den Ferien|ein neues Haus|*suchen
heute|*darf|Luca|bei seinem besten Freund|*übernachten
am nächsten Tag|*hat|mein Grossvater|uns|im Garten|eine Schaukel|*gebaut
die mutige Frau|*hat|dem kleinen Jungen|das Leben|*gerettet
unsere Klasse|*räumt|am Freitag|das ganze Schulzimmer|*auf
morgen|*werden|wir|am Fluss|nach alten Münzen|*suchen
in der letzten Woche|*sind|viele Vögel|in den Süden|*geflogen
ich|*kann|mit geschlossenen Augen|*schreiben
der Koch des Restaurants|*hat|gestern|eine riesige Torte|*gebacken
der Zauberer|*hat|den Kindern|am Schluss|einen Trick|*verraten
nach dem Unterricht|*nimmt|Sara|ihren kleinen Bruder|*mit
ein alter Baum|*ist|im Sturm|auf das Dach|*gefallen
seit gestern|*will|mein Bruder|jeden Tag|ein Instrument|*üben
im Zoo|*haben|die Affen|einem Besucher|die Mütze|*gestohlen`]
const ZAHLWORT = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf']
const ANZAHL_HINWEISE: Roh['hinweise'] = ['Suche zuerst das Verb und lass es weg. Welche Wörter gehören danach zusammen?', 'Schiebe ein Stück nach dem anderen vor das Verb. Alles, was zusammen vor das Verb passt, ist ein Satzglied.', 'Ein Beispiel: «Heute backt Tante Rosa einen Kuchen.» Die Satzglieder sind: heute, Tante Rosa, einen Kuchen.']
/** Tipp zu jeder falschen Zahl, auch wenn sie als Wort dasteht */
function zahlTipps(x: Satz): Tipps {
  const l: Tipps = {}, n = x.glieder.length, woerter = x.text.split(' ').length, zwei = x.verb.length > 1
  for (let z = 0; z <= 25; z++) {
    if (z === n) continue
    const t = z === woerter && z > n + x.verb.length ? 'Du hast jedes Wort gezählt. Welche Wörter gehören zusammen?' : z < n ? 'Eine Gruppe kannst du noch trennen. Prüfe, was allein vor das Verb passt.'
      : z <= n + x.verb.length ? (zwei ? 'Hast du einen Teil des Verbs mitgezählt? Das Verb hat hier zwei Teile.' : 'Hast du das Verb mitgezählt? Zähle nur die anderen Teile.') : 'Das sind zu viele. Welche Wörter gehören zusammen?'
    l[String(z)] = t
    if (ZAHLWORT[z]) l[wortSchluessel(ZAHLWORT[z])] = t
  }
  return l
}
const anzahl = (s: Schwierigkeit): Roh[] => zeilen(ANZAHL[s - 1]).map(liesSatz).map((x): Roh => {
  const n = x.glieder.length, erst = langes(x), zweit = langes(x, [erst])
  return {
    art: `z${s}`, frage: `Wie viele Satzglieder hat dieser Satz? ${s === 3 ? 'Die beiden Teile des Verbs zählen nicht mit.' : 'Das Verb zählt nicht mit.'}`, weg: `Die Satzglieder sind: ${x.glieder.map((i) => x.teile[i]).join(' | ')}. Das sind ${n}.`,
    spiel: { art: 'sFall', satz: `${x.text}\n□ Satzglieder`, grund: [''], ohneGrund: true, zahl: true, richtig: [String(n)], mehr: [[ZAHLWORT[n]]], verb: [zahlTipps(x)], eigen: ['Schreibe eine Zahl in das Feld.'] },
    hinweise: ANZAHL_HINWEISE,
    schritte: () => [verbKarte(x, x.verb.length > 1 ? `«${verbText(x)}» ist das Verb. Es zählt nicht mit.` : `«${verbText(x)}» ist das Verb. Es zählt nicht mit.`),
      ...(zweit === undefined ? [vorneKarte(x, erst, alle(x), [], true)] : [vorneKarte(x, erst), vorneKarte(x, zweit, folgen(x, erst)[0], [erst], true)])],
  }
})

/* ---------- 3. Satz umstellen ---------- */
const UMSTELLEN = [`
Lea|*liest|>am Abend|ein Buch
Papa|*kocht|>am Sonntag|eine Suppe
die Kinder|*bauen|>im Sand|eine Burg
Tom|*findet|>im Wald|einen Pilz
meine Oma|*trinkt|>am Morgen|Tee
der Hund|*sucht|>im Garten|seinen Ball
Nina|*schreibt|>heute|einen Brief
die Klasse|*singt|>am Montag|ein Lied
der Maler|*streicht|>morgen|die Wand
Ben|*gibt|>dem Hund|einen Knochen
die Lehrerin|*erklärt|>an der Tafel|die Aufgabe
mein Vater|*putzt|>jeden Samstag|das Auto
Ella|*malt|>in der Pause|eine Blume
der Bauer|*melkt|>am Abend|die Kühe
Leo|*zeigt|>seiner Tante|das Foto
die Vögel|*bauen|>im Frühling|ein Nest
Mama|*kauft|>auf dem Markt|Gemüse
der Affe|*stiehlt|>im Zoo|eine Banane
Jana|*spielt|>nach der Schule|Flöte
mein Bruder|*isst|>zum Frühstück|zwei Brote
die Polizistin|*stoppt|>vor der Brücke|den Lastwagen
Karim|*schiesst|>im Spiel|drei Tore
der Gärtner|*pflanzt|>im Herbst|einen Baum
die Katze|*fängt|>in der Nacht|einen Vogel`, `
Tim|*spielt|>im Garten
Mia|*tanzt|>auf der Bühne
wir|*wandern|>am Sonntag
ich|*trinke|>am Morgen|Milch
Paul|*hilft|>nach dem Essen|seiner Mutter
du|*singst|>im Chor
Anna|*füttert|>vor der Schule|ihre Hasen
er|*wartet|>seit einer Stunde
Luis|*fährt|>mit dem Bus|in die Stadt
wir|*essen|>am Mittag|Reis
Opa|*schläft|>auf dem Sofa
ihr|*lacht|>im Kino|laut
Zoe|*packt|>vor der Reise|ihren Koffer
sie|*wohnen|>neben der Kirche
David|*läuft|>durch den Regen|nach Hause
ich|*schreibe|>jeden Tag|ein Gedicht
Lara|*klettert|>auf den Baum
Papa|*repariert|>im Keller|das Velo
du|*findest|>unter dem Bett|deine Socken
Sami|*springt|>ins Wasser
wir|*feiern|>im Juli|ein Fest
Oma|*backt|>am Samstag|Brot
Julia|*schwimmt|>über den See
er|*spart|>seit dem Sommer|sein Geld`, `
wir|*haben|>gestern|im See|*gebadet
ich|*habe|>heute|mein Heft|*vergessen
Nora|*ruft|>am Abend|ihre Oma|*an
der Vogel|*ist|>am Morgen|aus dem Käfig|*geflogen
du|*musst|>jetzt|deine Jacke|*anziehen
wir|*werden|>morgen|ein Floss|*bauen
Levin|*räumt|>nach dem Spiel|sein Zimmer|*auf
die Kinder|*haben|>im Wald|eine Hütte|*gebaut
Papa|*hat|>in der Nacht|laut|*geschnarcht
ich|*stehe|>am Montag|früh|*auf
der Zug|*ist|>gestern|zu spät|*gekommen
ihr|*dürft|>am Freitag|einen Film|*schauen
Mila|*hat|>am Sonntag|einen Kuchen|*gebacken
wir|*nehmen|>heute|den Hund|*mit
der Lehrer|*hat|>vor der Pause|einen Witz|*erzählt
du|*kannst|>im Sommer|bei uns|*schlafen
Jan|*hat|>letzte Woche|seinen Schlüssel|*verloren
ich|*will|>nach dem Essen|ein Eis|*kaufen
die Katze|*ist|>gestern|auf das Dach|*geklettert
wir|*laden|>im Mai|alle Freunde|*ein
Aylin|*hat|>auf dem Markt|Kirschen|*gekauft
er|*wird|>in den Ferien|viel|*lesen
die Läden|*machen|>am Abend|um sechs Uhr|*zu
ich|*habe|>im Keller|eine Spinne|*gesehen`]
const UMSTELLEN_HINWEISE: Roh['hinweise'] = ['Der Anfang steht schon da. Welches Wort kommt gleich danach?', 'In einem Aussagesatz steht das Verb an zweiter Stelle, nach dem ersten Satzglied.', 'Ein Beispiel: «Papa kocht heute.» Umgestellt: «Heute kocht Papa.»']
const ZWEITE = 'Was steht in einem normalen Satz an zweiter Stelle?'
/** Das neue erste Satzglied gleitet nach vorne. Was folgt gleich danach, und was kommt nach dem Verb? */
function umstellKarten(x: Satz): ErkKarte[] {
  const f = folgen(x)[0], [v, verb, naechstes] = f, wer = x.teile[naechstes], fest = x.teile[v], zwei = x.verb.length > 1
  const andere = f.filter((i) => i !== v && i !== verb && i !== naechstes).map((i) => x.teile[i])
  const erste = wahlKarte('Der zweite Platz', `«${gross(fest)}» kommt nach vorne. Was steht gleich danach?`, bild(x, { folge: alle(x), rahmen: [v] }, { folge: f, bis: 2, rahmen: [v], verb: true }), [x.teile[verb], wer, ...andere.slice(0, 1)].sort(), x.teile[verb], ZWEITE, `«${x.teile[verb]}» ist das Verb. Es steht an zweiter Stelle.`)
  const zweite = zwei
    ? wahlKarte('Der Schluss', 'Welches Wort steht ganz am Schluss?', bild(x, { folge: f, bis: 2, rahmen: [v], verb: true }, { folge: f, rahmen: [v], verb: true }), [x.teile[x.verb[1]], letztes(wer), letztes(andere[0])].sort(), x.teile[x.verb[1]], 'Das Verb hat zwei Teile. Einer fehlt noch.', `«${x.teile[x.verb[1]]}» gehört zum Verb und steht am Schluss.`)
    : wahlKarte('Der Rest', `«${gross(fest)} ${x.teile[verb]} …» Wer steht nach dem Verb?`, bild(x, { folge: f, bis: 2, rahmen: [v], verb: true }, { folge: f, rahmen: [v], verb: true }), [wer, fest, x.teile[verb]].sort(), wer, 'Wer macht es? Schau im alten Satz nach.', `«${satzAus(worte(x, f))}.»`)
  return [erste, zweite]
}
function umstellen(s: Schwierigkeit): Roh[] {
  return zeilen(UMSTELLEN[s - 1]).map(liesSatz).map((x, i): Roh => {
    const alleFolgen = folgen(x), f = alleFolgen[0], anfang = gross(x.teile[x.vorne]), rest = f.slice(1)
    const gleich = { art: `u${s}`, frage: `«${x.text}» Stelle den Satz um. Beginne mit «${anfang}».`, weg: `«${satzAus(worte(x, f))}.» Das Verb steht an zweiter Stelle.`, hinweise: UMSTELLEN_HINWEISE, schritte: () => umstellKarten(x) }
    if (s === 1) {
      /* Die Karten liegen immer anders, das Verb nie zuerst */
      const lage = [[1, 0, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0]][i % 4].map((k) => rest[k])
      return { ...gleich, spiel: { art: 'sPlan', plan: rest.map(() => 0), arten: rest.map(() => 0), karten: worte(x, lage), loesungen: alleFolgen.map((g) => g.slice(1).map((k) => lage.indexOf(k))), satz: `${anfang} ${rest.map(() => '□').join(' ')}.`, feldTipps: [ZWEITE, 'Lies den Satz laut.', 'Lies den Satz laut.'] } }
    }
    if (s === 2) {
      const [verb, wer, ...ende] = worte(x, rest), falschZwei = `«${anfang}» steht schon vorne. ${ZWEITE}`
      return { ...gleich, spiel: { art: 'sFall', satz: `${anfang} □ □${ende.length ? ` ${ende.join(' ')}` : ''}.`, grund: ['', ''], ohneGrund: true, einzeln: true, richtig: [verb, wer], verb: [{ [wortSchluessel(wer)]: falschZwei }, { [wortSchluessel(verb)]: 'Das ist das Verb. Wer macht es?' }], eigen: ['Suche das Verb im alten Satz. Schreibe es genau gleich.', 'Wer macht es? Schau im alten Satz nach.'] } }
    }
    const texte = alleFolgen.map((g) => worte(x, g.slice(1)).join(' '))
    return { ...gleich, spiel: { art: 'sFall', satz: `${anfang}\n□`, grund: [''], ohneGrund: true, richtig: [texte[0]], mehr: [texte.slice(1)], umstellen: { vorn: anfang, verb: x.teile[f[1]], schluss: x.teile[x.verb[1]] } } }
  })
}

/* ---------- 4. Richtig umgestellt? ---------- */
const RICHTIG = `
Ben|*isst|>heute|eine Pizza
Lena|*fährt|>am Montag|mit dem Bus
der Hund|*schläft|>heute|im Wohnzimmer
mein Vater|*liest|>am Abend|die Zeitung
wir|*machen|>morgen|einen Ausflug
Nino|*trifft|>im Park|seinen Freund
die Grossmutter|*näht|>im Winter|eine Decke
Alina|*findet|>am Strand|eine Muschel
der Koch|*würzt|>am Schluss|die Suppe
ich|*suche|>seit gestern|meine Brille
Finn|*baut|>in den Ferien|ein Baumhaus
die Kinder|*rennen|>nach der Schule|auf den Spielplatz
Rosa|*schenkt|>ihrem Bruder|ein Buch
der Förster|*zählt|>im Wald|die Rehe
wir|*kaufen|>am Samstag|ein Velo
Omar|*erzählt|>in der Pause|einen Witz
die Ärztin|*untersucht|>am Morgen|das Kind
Tina|*klebt|>heute|ein Bild
der Bus|*hält|>jeden Morgen|vor der Schule
Eva|*öffnet|>am Geburtstag|ihre Geschenke
unser Hund|*versteckt|>im Garten|einen Schuh
Marco|*fotografiert|>im Zoo|einen Löwen
die Bäckerin|*backt|>in der Nacht|das Brot
ich|*giesse|>jeden Tag|die Blumen`
/** Wen oder wem | Zusatz | Verb | wer | derselbe als «wer» | der Zusatz als «wer» */
const WER = `
den Hund|des Nachbarn|beisst|die Katze|der Hund|der Nachbar
den Bruder|von Lea|ruft|das Mädchen|der Bruder|Lea
dem Sohn|des Bäckers|hilft|der Lehrer|der Sohn|der Bäcker
den Kater|meiner Tante|jagt|der Hund|der Kater|meine Tante
den Dieb|des Rings|verfolgt|die Polizistin|der Dieb|der Ring
den Freund|von Tim|besucht|die Cousine|der Freund|Tim
dem Kind|der Nachbarin|winkt|der Postbote|das Kind|die Nachbarin
den König|des Landes|besiegt|der Drache|der König|das Land
den Vater|von Emma|sucht|der Trainer|der Vater|Emma
dem Esel|des Bauern|folgt|die Ziege|der Esel|der Bauer
den Hahn|meiner Oma|weckt|der Fuchs|der Hahn|meine Oma
den Chef|der Bank|grüsst|die Sängerin|der Chef|die Bank
dem Diener|der Königin|dankt|der Ritter|der Diener|die Königin
den Löwen|des Zirkus|füttert|der Clown|der Löwe|der Zirkus
den Onkel|von Noah|fotografiert|die Touristin|der Onkel|Noah
dem Freund|meines Bruders|vertraut|die Lehrerin|der Freund|mein Bruder
den Trainer|der Mannschaft|lobt|der Reporter|der Trainer|die Mannschaft
den Frosch|der Hexe|küsst|die Prinzessin|der Frosch|die Hexe
dem Enkel|des Gärtners|antwortet|die Verkäuferin|der Enkel|der Gärtner
den Wolf|des Märchens|überlistet|das Schaf|der Wolf|das Märchen
den Piloten|des Flugzeugs|fragt|der Passagier|der Pilot|das Flugzeug
dem Hamster|meiner Schwester|begegnet|die Katze|der Hamster|meine Schwester
den Riesen|des Waldes|fängt|der Zwerg|der Riese|der Wald
den Kapitän|des Schiffs|rettet|der Matrose|der Kapitän|das Schiff`
const FRAGEN = `
du|*hast|dein Buch|*vergessen
ihr|*geht|heute|ins Kino
Lara|*spielt|jeden Tag|Klavier
der Bus|*fährt|am Sonntag
du|*kannst|gut|*schwimmen
Papa|*hat|die Tür|*geschlossen
ihr|*habt|den Regenbogen|*gesehen
die Lehrerin|*wohnt|in Luzern
du|*kommst|morgen|zu mir
Nico|*hat|seine Aufgaben|*gemacht
das Museum|*öffnet|am Montag
wir|*dürfen|in den Garten|*gehen
der Hund|*frisst|Karotten
deine Eltern|*kommen|mit dem Auto
du|*rufst|mich|am Abend|*an
Sofia|*hat|den Schlüssel|*gefunden
ihr|*nehmt|euren Hund|*mit
die Kinder|*schlafen|schon
er|*wird|das Rennen|*gewinnen
du|*magst|Schokolade
Oma|*backt|am Samstag|einen Kuchen
wir|*müssen|den Bus|*nehmen
der Zug|*fährt|bald|*ab
ihr|*wollt|ein Spiel|*machen`
const RICHTIG_HINWEISE: Roh['hinweise'] = ['Lies jeden Satz laut. Wo steht das Verb?', 'In einem Aussagesatz steht das Verb an zweiter Stelle. Davor steht genau ein Satzglied.', 'Ein Beispiel: «Sara wirft den Ball.» Umgestellt: «Den Ball wirft Sara.»']
const WER_HINWEISE: Roh['hinweise'] = ['Lies den Satz laut. Suche zuerst das Verb.', 'Wer etwas tut, steht nicht immer am Anfang. Schau genau auf «der», «den» und «dem».', 'Ein Beispiel: «Den Ball wirft Sara.» Sara wirft, der Ball fliegt.']
const FRAGE_HINWEISE: Roh['hinweise'] = ['Lies den Satz laut. Suche zuerst das Verb.', 'In einer Ja-Nein-Frage steht das Verb an erster Stelle. Danach kommt, wer etwas tut.', 'Ein Beispiel: «Sara wirft den Ball.» Die Frage heisst: «Wirft Sara den Ball?»']
/** Aus «der Drache» wird «den Drachen» oder «dem Drachen» (für den falschen Satz in der Erklärung) */
const imFall = (wer: string, fall: string) => {
  const [art, nomen] = wer.split(' '), neu = fall === 'den' ? { der: 'den', die: 'die', das: 'das' }[art] : { der: 'dem', die: 'der', das: 'dem' }[art]
  return `${neu} ${art === 'der' && /^(Drache|Postbote|Matrose)$/.test(nomen) ? `${nomen}n` : nomen}`
}
function umgestellt(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(RICHTIG).map(liesSatz).map((x): Roh => {
    const [wer, verb, vorne, rest] = x.teile, gut = `${satzAus([vorne, verb, wer, rest])}.`, [kopf, ...schwanz] = rest.split(' ')
    return {
      art: 'r1', frage: `«${x.text}» Welcher Satz ist richtig umgestellt?`, weg: `«${gut}» Vor dem Verb «${verb}» steht genau ein Satzglied.`,
      wahl: [{ text: gut, feedback: '' }, { text: `${satzAus([vorne, wer, verb, rest])}.`, feedback: `Vor dem Verb «${verb}» stehen hier zwei Satzglieder. Wie viele dürfen es sein?` },
        { text: `${satzAus([wer, vorne, verb, rest])}.`, feedback: `Das Verb «${verb}» ist nach hinten gerutscht. An welcher Stelle steht es im alten Satz?` }, { text: `${satzAus([kopf, verb, wer, vorne, ...schwanz])}.`, feedback: `Hier ist ein Satzglied zerrissen. Zu welchem Wort gehört «${kopf}»?` }],
      hinweise: RICHTIG_HINWEISE, schritte: () => [verbKarte(x, `«${verb}» ist das Verb. Es steht an zweiter Stelle.`, true), umstellKarten(x)[0]],
    }
  })
  if (s === 2) return zeilen(WER).map((t): Roh => {
    const [wen, zusatz, verb, wer, gleich, dazu] = t.split('|'), x = liesSatz(`${wen} ${zusatz}|*${verb}|${wer}`), [art, nomen] = gleich.split(' '), ihn = wen.startsWith('den') ? 'ihn' : 'ihm', gut = `${gross(wer)} ${verb} ${wen} ${zusatz}.`
    return {
      art: 'r2', frage: `«${x.text}» Wer ${verb}?`, weg: `Anders gesagt: «${gut}»`,
      wahl: [{ text: wer, feedback: '' }, { text: gleich, feedback: `Vorne steht «${wen}», nicht «${gleich}». Also ${verb} ${ihn} jemand.` }, { text: dazu, feedback: `«${zusatz}» sagt nur, ${{ der: 'welcher', die: 'welche', das: 'welches' }[art]} ${nomen} gemeint ist.` },
        { text: `${gleich} und ${wer}`, feedback: `«${verb}» steht in der Einzahl. Also macht das nur jemand allein.` }],
      hinweise: WER_HINWEISE,
      schritte: () => [verbKarte(x, `«${verb}» ist das Verb. Davor steht nur ein Satzglied.`, true),
        wahlKarte('Gleich gemeint', 'Welcher Satz sagt genau das Gleiche?', bild(x, { folge: [0, 1, 2], verb: true, rahmen: [0, 2] }, { folge: [2, 1, 0], verb: true, rahmen: [0, 2] }), [gut, `${gross(gleich)} ${zusatz} ${verb} ${imFall(wer, wen.split(' ')[0])}.`].sort(), gut, `Schau genau: Im Satz steht «${wen}», nicht «${gleich}».`, 'Die Satzglieder tauschen den Platz. Der Satz sagt immer noch das Gleiche.')],
    }
  })
  return zeilen(FRAGEN).map(liesSatz).map((x): Roh => {
    const alleFolgen = folgen(x, -1), texte = alleFolgen.map((g) => satzAus(worte(x, g))), verb = x.teile[x.verb[0]], f = alleFolgen[0]
    return {
      art: 'r3', frage: `«${x.text}» Schreibe daraus eine Ja-Nein-Frage.`, weg: `«${texte[0]}?» In einer Ja-Nein-Frage steht das Verb an erster Stelle.`,
      spiel: { art: 'sFall', satz: '□', grund: [''], ohneGrund: true, richtig: [texte[0]], mehr: [texte.slice(1)], umstellen: { vorn: '', verb, schluss: x.teile[x.verb[1]] } },
      hinweise: FRAGE_HINWEISE,
      schritte: () => [verbKarte(x, `«${verb}» steht im Aussagesatz an zweiter Stelle.`, true),
        wahlKarte('Die Frage', 'Womit beginnt die Ja-Nein-Frage?', bild(x, { folge: alle(x), verb: true }, { folge: f, verb: true, frage: true }), [verb, ...worte(x, x.glieder).slice(0, 2)].sort(), verb, 'Denke an eine Frage wie «Kommst du mit?» Welches Wort steht dort vorne?', 'Das Verb gleitet an die erste Stelle.')],
    }
  })
}

const ERZEUGER: Record<string, (s: Schwierigkeit) => Roh[]> = { 'satzglieder1-zusammen': zusammen, 'satzglieder1-anzahl': anzahl, 'satzglieder1-umstellen': umstellen, 'satzglieder1-richtig': umgestellt }
export const SATZGLIEDER_VORLAGEN = Object.keys(ERZEUGER)
export const SATZGLIEDER_NAMEN: Record<string, string> = { 'satzglieder1-zusammen': 'Was bleibt zusammen?', 'satzglieder1-anzahl': 'Wie viele Satzglieder?', 'satzglieder1-umstellen': 'Satz umstellen', 'satzglieder1-richtig': 'Richtig umgestellt?' }
/** Alle Aufgaben einer Vorlage */
export const satzgliederAufgaben = (vorlage: string): Aufgabe[] => sprachAufgaben(vorlage, 'd4', Number(vorlage[11]) as Aufgabe['stufe'], ERZEUGER[vorlage])
