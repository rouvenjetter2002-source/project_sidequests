/* Satzglieder, Level 2: das ganze Prädikat finden, das Subjekt finden und das Verb anpassen. Schreibweise der Sätze: siehe satzglieder.ts, «<» steht vor dem Subjekt. */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { wortSchluessel, type SatzSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { liesSatz, type Satz } from './satzgliederSatz'

type Tipps = Record<string, string>
type Stand = Extract<ErkBild, { art: 'glieder' }>['vor']
const PRAEDIKAT = '20', SUBJEKT = '21'
const alle = (s: Satz) => s.teile.map((_, i) => i)
const bild = (s: Satz, verb: number[], vor: Omit<Stand, 'folge'>, nach: Omit<Stand, 'folge'>): ErkBild => ({ art: 'glieder', teile: s.teile, verb, vor: { folge: alle(s), ...vor }, nach: { folge: alle(s), ...nach }, schluss: '.' })
const letztes = (t: string) => t.split(' ').at(-1)!
/** Zu jedem Wort die Nummer seines Satzteils */
const teilNr = (s: Satz) => s.teile.flatMap((t, i) => t.split(' ').map(() => i))
const malen = (s: Satz, farbe: string, teile: number[], tipp: (teil: number, wort: string, i: number) => string, fehlt: string): SatzSpiel => {
  const woerter = s.text.split(' '), nr = teilNr(s), da = nr.map((k) => teile.includes(k)), zwei = farbe === PRAEDIKAT && teile.length > 1
  return { art: 'sSatz', woerter, farben: [Number(farbe)], richtig: da.map((x) => (x ? farbe : '')), fallen: woerter.map((w, i) => (da[i] ? '' : tipp(nr[i], w.replace('.', ''), i))), fehlt, ...(zwei ? { bogen: [da.indexOf(true), da.lastIndexOf(true)] as [number, number] } : {}) }
}

/* ---------- 1. Das ganze Prädikat finden ---------- */
const PRAED = [`
<die Katze|*schläft|auf dem Sofa
<der Bus|*hält|vor dem Spital
am Abend|*kocht|<Papa|eine Suppe
<die Kinder|*rennen|über die Wiese
<mein Onkel|*spielt|jeden Tag|Gitarre
im Winter|*glitzert|<der Schnee
<Emma|*zeichnet|einen Drachen
<der Regen|*klopft|an das Fenster
heute|*besuchen|<wir|unsere Grosseltern
<die Lehrerin|*erklärt|die Aufgabe
auf der Mauer|*sitzt|<eine Eidechse
<der Wind|*bläst|die Blätter|über den Platz
<ich|*suche|meinen blauen Handschuh
nach dem Training|*duschen|<die Spieler
<das Pferd|*galoppiert|durch den Wald
<der Verkäufer|*wiegt|die Äpfel
jeden Morgen|*kräht|<der Hahn
<Jonas|*verliert|sein Taschentuch
<die Glocken|*läuten|um zwölf Uhr
im Keller|*brummt|<die Heizung
<du|*schreibst|eine lustige Geschichte
<der Gärtner|*giesst|die Tulpen
am Strand|*sammelt|<Lina|Muscheln
<der Affe|*klettert|auf den Baum`, `
<ich|*rufe|dich|morgen|*an
<der Zug|*kommt|um neun Uhr|*an
<Mia|*macht|am Morgen|das Fenster|*auf
heute|*räumt|<Leo|sein Zimmer|*auf
<wir|*laden|unsere Nachbarn|zum Essen|*ein
<der Lehrer|*teilt|die Hefte|*aus
am Sonntag|*schlafen|<wir|lange|*aus
<Papa|*hängt|die Wäsche|im Garten|*auf
<das Flugzeug|*fliegt|in einer Stunde|*ab
<du|*ziehst|deine Jacke|*an
nach dem Spiel|*packt|<der Trainer|die Bälle|*ein
<Nora|*schaut|jeden Abend|einen Film|*an
<die Bäckerei|*macht|um sechs Uhr|*auf
<der Hund|*läuft|seinem Besitzer|*nach
im Herbst|*fallen|<die Blätter|*ab
<meine Schwester|*trinkt|ihren Sirup|*aus
<der Bauer|*treibt|die Kühe|*an
in der Pause|*tauschen|<die Kinder|ihre Karten|*aus
<Tim|*schreibt|die Lösung|von der Tafel|*ab
<die Sonne|*geht|am Abend|hinter dem Berg|*unter
<Oma|*liest|uns|ein Märchen|*vor
<der Koch|*wäscht|das Geschirr|*ab
vor der Tür|*zieht|<Ben|seine Schuhe|*aus
<die Polizei|*hält|das rote Auto|*an`, `
morgen|*will|<Nina|ihr Zimmer|*aufräumen
gestern|*hat|<der Hund|meinen Schuh|*versteckt
<der kleine Vogel|*kann|noch nicht|*fliegen
im Sommer|*sind|<wir|ans Meer|*gefahren
<du|*musst|vor dem Essen|deine Hände|*waschen
heute|*darf|<mein Bruder|den Film|*schauen
<die Ärztin|*hat|dem Kind|einen Verband|*gemacht
am Morgen|*ist|<Paul|aus dem Bett|*gefallen
nächste Woche|*werden|<die Kinder|ein Theater|*spielen
<ich|*möchte|am Samstag|einen Kuchen|*backen
in der Nacht|*hat|<ein Gewitter|den ganzen Ort|*geweckt
<der Kellner|*hat|die falsche Suppe|*gebracht
nach der Schule|*soll|<Lara|ihre Oma|*besuchen
<die alte Brücke|*wird|bald|*verschwinden
am Montag|*hat|<der Zug|zehn Minuten|*gewartet
<unsere Katze|*ist|auf das Dach|*gesprungen
ohne Brille|*kann|<Opa|die Zeitung|nicht|*lesen
<der Zauberer|*hat|eine Taube|aus dem Hut|*geholt
heute Abend|*wollen|<wir|die Sterne|*beobachten
<Ali|*hat|sein Velo|selbst|*repariert
vor dem Rennen|*müssen|<die Pferde|viel|*trinken
<die Diebe|*sind|durch das Fenster|*geflohen
auf dem Markt|*hat|<Mama|frischen Käse|*gekauft
<die Schülerinnen|*haben|im Chor|laut|*gesungen`]
const PRAED_HINWEISE: Roh['hinweise'] = ['Was tut jemand in diesem Satz, oder was passiert?', 'Das Prädikat sind alle Teile des Verbs. Oft steht ein Teil an zweiter Stelle und der andere ganz am Schluss.', 'Ein Beispiel: «Ben macht am Abend das Licht aus.» Das Prädikat ist «macht … aus».']
const NICHTS = 'nichts mehr'
/** Das Verb an der zweiten Stelle */
function zweiteKarte(s: Satz): ErkKarte {
  const v = s.teile[s.verb[0]]
  return wahlKarte('Die zweite Stelle', 'Welches Wort sagt, was jemand tut oder was passiert? Suche an der zweiten Stelle.', bild(s, [s.verb[0]], {}, { verb: true }), [v, letztes(s.teile[s.glieder[0]]), letztes(s.teile[s.glieder.at(-1)!])].sort(), v, 'Das erste Satzglied kannst du verschieben. Welches Wort kommt gleich danach?', `«${v}» steht an der zweiten Stelle.`)
}
const praedikat = (s: Schwierigkeit): Roh[] => zeilen(PRAED[s - 1]).map(liesSatz).map((x): Roh => {
  const v = x.verb.map((i) => x.teile[i]), zwei = v.length > 1, ende = letztes(x.teile[x.glieder.at(-1)!]), was = 'was jemand tut oder was passiert'
  const spiel = malen(x, PRAEDIKAT, x.verb, (k, w, i) => {
    const teil = i < x.teile[0].split(' ').length ? gross(x.teile[k]) : x.teile[k]
    if (k === x.subjekt) return `«${teil}» sagt, um wen oder was es geht. Gesucht ist, ${was}.`
    return i && /^[A-ZÄÖÜ]/.test(w) ? `«${w}» ist ein Nomen. Welches Wort sagt, ${was}?` : `«${teil}» sagt nicht, ${was}. Suche weiter.`
  }, 'Das stimmt, aber ein Teil fehlt noch. Lies den ganzen Satz.')
  return {
    art: `p${s}`, frage: s === 1 ? 'Tippe das Prädikat an.' : 'Tippe das ganze Prädikat an.', weg: zwei ? `Das Prädikat ist «${v[0]} … ${v[1]}». Es hat zwei Teile.` : `Das Prädikat ist «${v[0]}».`, spiel, hinweise: PRAED_HINWEISE,
    schritte: () => [zweiteKarte(x), wahlKarte('Der Schluss', `«${v[0]} …» Was gehört am Schluss noch dazu?`, bild(x, x.verb, { nurErst: true }, { verb: true, klammer: zwei }), (zwei ? [v[1], NICHTS, ende] : [NICHTS, ende]).sort(), zwei ? v[1] : NICHTS,
      zwei ? `Lies nur das: «${v[0]} …» Welches Wort vom Schluss macht das Verb fertig?` : `Sprich «${v[0]}» allein. Fehlt dem Verb noch etwas?`, zwei ? `«${v[0]}» und «${v[1]}» gehören zusammen. Das ist das ganze Prädikat.` : `«${v[0]}» ist schon das ganze Prädikat.`)],
  }
})

/* ---------- 2. Das Prädikat an zwei Orten ---------- */
/** Grundform | Satz | erster Teil | zweiter Teil | leicht: falsche Form | falsches kleines Wort */
const ORTE = [`
aufmachen|Tom □ das Fenster □.|macht|auf|machen|zu
zumachen|Der Nachbar □ die Garage □.|macht|zu|machen|auf
anrufen|Mia □ ihre Tante □.|ruft|an|rufen|aus
aufstehen|Wir □ um sieben Uhr □.|stehen|auf|steht|ab
einkaufen|Papa □ auf dem Markt □.|kauft|ein|kaufen|aus
ausziehen|Ich □ meine Stiefel □.|ziehe|aus|zieht|an
einladen|Die Kinder □ ihre Freunde □.|laden|ein|lädt|ab
abwaschen|Nino □ die Teller □.|wäscht|ab|waschen|an
mitkommen|Du □ in den Zoo □.|kommst|mit|kommt|an
vorlesen|Der Lehrer □ eine Geschichte □.|liest|vor|lesen|ab
aufräumen|Ihr □ das Klassenzimmer □.|räumt|auf|räumen|aus
ankommen|Der Zug □ in Genf □.|kommt|an|kommen|mit
einschalten|Lena □ den Computer □.|schaltet|ein|schalten|aus
ausschalten|Ich □ das Radio □.|schalte|aus|schaltet|ein
wegwerfen|Ben □ die alten Stifte □.|wirft|weg|werfen|um
anziehen|Die Mädchen □ ihre Mäntel □.|ziehen|an|zieht|aus
aufessen|Du □ deine Suppe □.|isst|auf|esst|aus
umdrehen|Der Koch □ das Fleisch □.|dreht|um|drehen|auf
zuhören|Wir □ der Lehrerin □.|hören|zu|hört|auf
weglaufen|Das Reh □ vor uns □.|läuft|weg|laufen|mit
aufhängen|Opa □ das Bild □.|hängt|auf|hängen|ab
ausmachen|Ihr □ das Licht □.|macht|aus|machen|an
mitbringen|Unsere Gäste □ einen Kuchen □.|bringen|mit|bringt|ab
zurückgeben|Sara □ das Buch □.|gibt|zurück|geben|aus`, `
einsteigen|Wir □ in den Zug □.|steigen|ein
aussteigen|Ihr □ in Bern □.|steigt|aus
aufwachen|Das Baby □ um fünf Uhr □.|wacht|auf
abschreiben|Ich □ den Satz □.|schreibe|ab
einpacken|Lea □ das Geschenk □.|packt|ein
auspacken|Du □ deinen Koffer □.|packst|aus
mitnehmen|Mein Bruder □ den Ball □.|nimmt|mit
zurückkommen|Die Vögel □ im Frühling □.|kommen|zurück
ausleihen|Wir □ drei Bücher □.|leihen|aus
anfangen|Der Film □ um acht Uhr □.|fängt|an
aufhören|Die Musik □ plötzlich □.|hört|auf
wegfahren|Unsere Nachbarn □ morgen □.|fahren|weg
umfallen|Die Vase □ im Wind □.|fällt|um
vorbereiten|Der Koch □ das Essen □.|bereitet|vor
nachdenken|Ich □ über die Frage □.|denke|nach
einschlafen|Opa □ im Sessel □.|schläft|ein
ausfüllen|Ihr □ das Blatt □.|füllt|aus
zuschliessen|Der Abwart □ die Tür □.|schliesst|zu
anschauen|Du □ die Bilder □.|schaust|an
abfahren|Das Schiff □ am Mittag □.|fährt|ab
einsammeln|Die Lehrerin □ die Hefte □.|sammelt|ein
hinfallen|Das Kind □ auf dem Eis □.|fällt|hin
losrennen|Die Läufer □ beim Startschuss □.|rennen|los
aufschreiben|Wir □ die Hausaufgaben □.|schreiben|auf`, `
abholen|Papa □ mich gestern □.|hat|abgeholt
ankommen|Der Zug □ in Zürich □.|ist|angekommen
ausmachen|Mia □ das Licht □.|hat|ausgemacht
einkaufen|Wir □ gestern □.|haben|eingekauft
weglaufen|Der Hund □ am Abend □.|ist|weggelaufen
einladen|Ich □ meine Freunde □.|habe|eingeladen
aufessen|Du □ den Kuchen □.|hast|aufgegessen
einschlafen|Das Baby □ im Wagen □.|ist|eingeschlafen
aufräumen|Die Kinder □ den Keller □.|haben|aufgeräumt
mitnehmen|Tim □ seinen Ball □.|hat|mitgenommen
umfallen|Die Leiter □ im Sturm □.|ist|umgefallen
anrufen|Oma □ uns gestern □.|hat|angerufen
abfahren|Die Schiffe □ am Morgen □.|sind|abgefahren
vorlesen|Der Lehrer □ ein Gedicht □.|hat|vorgelesen
wegwerfen|Ihr □ die Flaschen □.|habt|weggeworfen
zurückkommen|Wir □ am Sonntag □.|sind|zurückgekommen
aufwachen|Ich □ um sechs Uhr □.|bin|aufgewacht
anziehen|Nora □ ihre Jacke □.|hat|angezogen
ausleihen|Du □ das Buch □.|hast|ausgeliehen
einsteigen|Die Frau □ in Basel □.|ist|eingestiegen
abschreiben|Ben □ die Lösung □.|hat|abgeschrieben
hinfallen|Das Mädchen □ auf dem Eis □.|ist|hingefallen
aufhängen|Papa □ das Bild □.|hat|aufgehängt
anhalten|Der Bus □ vor der Schule □.|hat|angehalten`]
const ORTE_HINWEISE: Roh['hinweise'] = ['Lies zuerst das Verb. Aus welchen zwei Stücken besteht es?', 'Der Teil, der zur Person passt, steht an zweiter Stelle. Der andere Teil steht am Schluss.', 'Ein Beispiel: Aus «aufstehen» wird «Lea steht um sieben Uhr auf» oder «Lea ist um sieben Uhr aufgestanden».']
const HABEN = ['habe', 'hast', 'hat', 'haben', 'habt'], SEIN = ['bin', 'bist', 'ist', 'sind', 'seid'], PERSON = ['ich', 'du', 'er', 'wir', 'ihr']
/** Das Verb liegt als ganzes Wort da, das Kind sucht die Stelle, wo es sich trennt */
function trennKarte(verb: string, vorne: string): ErkKarte {
  const n = vorne.length, teilen = (k: number) => `${verb.slice(0, k)} | ${verb.slice(k)}`
  return wahlKarte('Das Verb trennt sich', `Wo trennt sich «${verb}»?`, { art: 'wortteile', zeilen: [[vorne, verb.slice(n)]], auf: true, vorne: true }, [teilen(n), teilen(n + 2), teilen(verb.length - 2)].filter((x, i, l) => l.indexOf(x) === i).sort(), teilen(n), 'Vorne steht ein kleines Wort, das es auch allein gibt.', `«${verb}» besteht aus «${vorne}» und «${verb.slice(n)}».`)
}
/** Die Form gleitet in die erste Lücke */
const formKarte = (titel: string, auftrag: string, satz: string, ende: string, wahl: string[], form: string, tipp: string, lob: string): ErkKarte => {
  const [a, b] = satz.split('□')
  return wahlKarte(titel, auftrag, { art: 'wortprobe', wort: form, satz: [a.trim(), `${b.trim()} ${ende}${ende === '…' ? '' : '.'}`], form, wortart: 1, raten: true, schild: 'Prädikat' }, wahl.filter((x, i, l) => l.indexOf(x) === i).sort(), form, tipp, lob)
}
const orte = (s: Schwierigkeit): Roh[] => zeilen(ORTE[s - 1]).map((t, nr): Roh => {
  const [verb, satz, erst, zweit, falschForm, falschWort] = t.split('|'), wer = satz.split(' □')[0], ganz = satz.replace('□', erst).replace('□', zweit), weg = `«${ganz}» Das Prädikat ist «${erst} … ${zweit}».`
  const werKlein = /^(Ich|Du|Wir|Ihr|Der|Die|Das|Mein|Unsere) ?/.test(wer) ? `${wer[0].toLowerCase()}${wer.slice(1)}` : wer
  if (s === 1) {
    const vier = [erst, zweit, falschForm, falschWort], lage = [[2, 1, 0, 3], [3, 0, 1, 2], [1, 2, 3, 0], [0, 3, 2, 1]][nr % 4], tipps = ['', '', `Sprich laut: «${wer} ${falschForm} …» Klingt das richtig?`, `Schau «${verb}» an. Mit welchem kleinen Wort beginnt es?`], rest = verb.slice(zweit.length)
    return {
      art: 'o1', frage: `Setze «${verb}» in den Satz ein. Zwei Karten bleiben übrig.`, weg,
      spiel: { art: 'sPlan', plan: [0, 0], arten: [0, 0, 0, 0], karten: lage.map((k) => vier[k]), loesungen: [[lage.indexOf(0), lage.indexOf(1)]], satz, fallen: lage.map((k) => tipps[k]), feldTipps: ['Beide Karten stimmen. Welcher Teil passt zur Person und steht an zweiter Stelle?', 'Welcher Teil steht am Schluss?'] },
      hinweise: ORTE_HINWEISE, schritte: () => [trennKarte(verb, zweit), formKarte('Die richtige Form', `Welche Form passt zu «${werKlein}»?`, satz.replace(/ □\.$/, ''), zweit, [erst, falschForm, rest], erst, `Sprich beides laut: «${wer} …»`, `«${ganz}»`)],
    }
  }
  if (s === 2) {
    const rest = verb.slice(zweit.length), trennt = 'Dieses Verb trennt sich im Satz. Ein Teil wandert an den Schluss.', person = `Welche Form passt zu «${werKlein}»? Sprich laut.`, eins: Tipps = {}, setze = (k: string, w: string) => { if (wortSchluessel(k) !== wortSchluessel(erst)) eins[wortSchluessel(k)] ??= w }
    setze(verb, trennt); setze(`${zweit}${erst}`, trennt); setze(`${erst} ${zweit}`, 'Schreibe hier nur den Teil, der an zweiter Stelle steht.'); setze(zweit, 'Dieses kleine Wort steht nicht an zweiter Stelle. Welcher Teil passt zur Person?')
    const stamm = rest.replace(/e?n$/, '')
    for (const f of [rest, `${stamm}e`, `${stamm}st`, `${stamm}t`, `${stamm}et`, `${stamm}est`, erst.replace(/t$/, 'st')]) setze(f, person)
    return {
      art: 'o2', frage: `Setze «${verb}» in den Satz ein. Schreibe die zwei Teile im Präsens.`, weg,
      spiel: { art: 'sFall', satz, grund: ['', ''], ohneGrund: true, einzeln: true, richtig: [erst, zweit], verb: [eins, { [wortSchluessel(verb)]: 'Hier steht nur noch der kleine Teil vom Anfang des Verbs.', [wortSchluessel(erst)]: 'Dieser Teil steht an zweiter Stelle. Was bleibt vom Verb übrig?', [wortSchluessel(rest)]: 'Dieser Teil steht an zweiter Stelle. Was bleibt vom Verb übrig?' }], eigen: [`Nimm das Verb «${verb}». Welcher Teil passt zu «${werKlein}»?`, `Schau «${verb}» an. Mit welchem kleinen Wort beginnt es?`] },
      hinweise: ORTE_HINWEISE, schritte: () => [trennKarte(verb, zweit), formKarte('Die richtige Form', `Welche Form passt zu «${werKlein}»?`, satz.replace(/ □\.$/, ''), zweit, [erst, rest, `${stamm}${erst.endsWith('e') ? 'st' : 'e'}`], erst, `Sprich alles laut: «${wer} …»`, `«${ganz}»`)],
    }
  }
  const mitHaben = HABEN.includes(erst), p = (mitHaben ? HABEN : SEIN).indexOf(erst), anders = (mitHaben ? SEIN : HABEN)[p], vorne = zweit.slice(0, zweit.indexOf('ge', 1) > 0 ? zweit.lastIndexOf('ge', zweit.length - 4) : 2)
  const v = ['zurück', 'hin', 'weg', 'mit', 'vor', 'auf', 'aus', 'ein', 'ab', 'an', 'um'].find((w) => verb.startsWith(w)) ?? vorne, rest = verb.slice(v.length), kern = zweit.slice(v.length + 2), eins: Tipps = {}, zwei: Tipps = {}
  for (const w of [...HABEN, ...SEIN]) if (w !== erst) eins[w] = (mitHaben ? HABEN : SEIN).includes(w) ? `Das ist das richtige Hilfsverb. Welche Form passt zu «${werKlein}»?` : `Sprich beides laut: «${wer} ${mitHaben ? anders : erst} …», «${wer} ${mitHaben ? erst : anders} …» Was passt zu «${verb}»?`
  const sitzt = 'Das «ge» steht hier nicht ganz vorne. Sprich das Wort laut.', perfekt = 'Im Perfekt steht am Schluss eine andere Form. Sprich den Satz laut.'
  for (const [k, w] of [[`ge${v}${kern}`, sitzt], [`ge${verb}`, sitzt], [`${v}${kern}`, 'Es fehlt noch das «ge». Es steht mitten im Wort.'], [verb, perfekt], [`${v}ge${rest}`, 'Fast. Prüfe den Schluss des Worts. Sprich es laut.'], [`ge${kern}`, `Es fehlt noch das kleine Wort vom Anfang. Schau «${verb}» an.`], [v, perfekt]]) if (wortSchluessel(k) !== wortSchluessel(zweit)) zwei[wortSchluessel(k)] ??= w
  const partizip = [zweit, `ge${v}${kern}`, verb]
  return {
    art: 'o3', frage: `Setze «${verb}» in den Satz ein. Schreibe die zwei Teile im Perfekt.`, weg,
    spiel: { art: 'sFall', satz, grund: ['', ''], ohneGrund: true, einzeln: true, richtig: [erst, zweit], verb: [eins, zwei], eigen: [`Im Perfekt steht hier eine Form von «haben» oder «sein». Welche passt zu «${werKlein}»?`, `Wie heisst «${verb}» im Perfekt? Sprich den Satz laut.`] },
    hinweise: ORTE_HINWEISE,
    schritte: () => [formKarte('Das Hilfsverb', `«${verb}» im Perfekt: Welches Hilfsverb passt?`, satz.replace(/ □\.$/, ''), '…', [erst, anders], erst, `Sprich beides laut mit «${werKlein}».`, `Zu «${verb}» gehört hier «${erst}».`),
      wahlKarte('Der Schluss', 'Welches Wort steht am Schluss?', { art: 'wortprobe', wort: zweit, satz: [satz.replace('□', erst).replace(/ □\.$/, ''), '.'], form: zweit, wortart: 1, raten: true, schild: 'Prädikat' }, partizip.sort(), zweit, 'Sprich alle Wörter laut. Wo steht das «ge»?', `«${ganz}»`)],
  }
})

/* ---------- 3. Das Subjekt finden ---------- */
const SUBJ = [`
<der Hund|*bellt|laut|im Garten#der Garten
<Mia|*kauft|heute|einen Apfel#der Apfel
am Abend|*singt|<der Vater|im Bad#das Bad
<die Katze|*schleicht|leise|durch den Hof#der Hof
<der Koch|*schneidet|schnell|den Salat#der Salat
in der Nacht|*heult|<der Wolf|am Fluss#der Fluss
<das Baby|*schläft|tief|im Wagen#der Wagen
<Tim|*wirft|heute|einen Stein#der Stein
<die Lehrerin|*liest|am Montag|einen Brief#der Brief
heute|*tanzt|<meine Schwester|auf dem Tisch#der Tisch
<der Vogel|*singt|laut|auf dem Dach#das Dach
<Opa|*repariert|am Samstag|den Stuhl#der Stuhl
<das Pferd|*steht|still|im Stall#der Stall
am Morgen|*bringt|<die Frau|den Käse#der Käse
<der Frosch|*springt|plötzlich|in den Teich#der Teich
<Lara|*malt|am Nachmittag|einen Baum#der Baum
<der Affe|*schaukelt|fröhlich|am Seil#das Seil
im Winter|*fährt|<Onkel Max|mit dem Schlitten#der Schlitten
<der Bäcker|*arbeitet|nachts|im Keller#der Keller
<das Kind|*wartet|allein|am Bahnhof#der Bahnhof
im Zoo|*frisst|<der Bär|einen Fisch#der Fisch
<die Biene|*fliegt|langsam|zum Baum#der Baum
<der Maler|*sitzt|oben|auf der Leiter#die Leiter
<Nino|*sucht|überall|den Schlüssel#der Schlüssel`, `
am Morgen|*fährt|<meine Tante|nach Bern
im Garten|*blüht|<eine Rose
nach dem Regen|*scheint|<die Sonne
auf dem Baum|*sitzt|<ein Eichhörnchen
jeden Tag|*joggt|<unser Nachbar|am Fluss
in der Küche|*brennt|<das Licht
um acht Uhr|*beginnt|<der Unterricht
vor dem Haus|*parkt|<ein Lastwagen
am Nachmittag|*besucht|<mein Cousin|den Zoo
unter dem Bett|*schnarcht|<der Kater
in den Ferien|*liest|<mein Vater|viele Bücher
auf der Strasse|*liegt|<ein Handschuh
heute|*gewinnt|<unsere Mannschaft|das Spiel
hinter der Tür|*wartet|<dein Bruder
am Himmel|*fliegt|<ein Ballon
im Frühling|*baut|<die Amsel|ein Nest
mit dem Velo|*fährt|<der Polizist|durch die Stadt
am Fenster|*steht|<eine Frau
nach dem Essen|*trinkt|<deine Oma|einen Tee
in der Höhle|*wohnt|<ein Drache
am Sonntag|*backt|<mein Grossvater|Brot
auf dem See|*schwimmt|<eine Ente
seit gestern|*fehlt|<mein Schal
im Zirkus|*jongliert|<der Clown|mit fünf Bällen`, `
den Kuchen|*hat|<mein kleiner Bruder|*gegessen
dem alten Mann|*hilft|<ein freundliches Mädchen|über die Strasse
den Brief|*schreibt|<die kleine Schwester von Lea
einen Fisch|*hat|<der hungrige Bär|*gefangen
dem Kind|*gefällt|<das bunte Bild|sehr
den Ball|*wirft|<der neue Schüler|über den Zaun
den Schatz|*findet|<der alte Pirat|auf der Insel
dem Hund|*gibt|<meine beste Freundin|einen Knochen
den Motor|*hat|<der junge Mechaniker|*repariert
den Zug|*verpasst|<unser müder Lehrer|jeden Montag
dem Publikum|*dankt|<die berühmte Sängerin
den Zaun|*streicht|<der Vater von Nico|am Samstag
einen Apfel|*stiehlt|<das freche Eichhörnchen
den Berg|*hat|<die ganze Klasse|*bestiegen
dem Zahnarzt|*zeigt|<der mutige Junge|seinen Zahn
den Regenschirm|*vergisst|<meine grosse Schwester|im Bus
den Turm|*baut|<das kleine Kind|aus Holz
dem Bauern|*läuft|<das schwarze Schaf|*davon
den Koffer|*trägt|<der starke Onkel von Mia|in das Haus
den Film|*schaut|<die ganze Familie|am Abend|*an
einen Kranz|*bindet|<die nette Gärtnerin|am Morgen
dem König|*bringt|<ein schneller Reiter|die Nachricht
den Hasen|*jagt|<der schlaue Fuchs|durch das Feld
den Löffel|*sucht|<der neue Koch|in der Küche`]
const SUBJ_HINWEISE: Roh['hinweise'] = ['Suche zuerst das Prädikat. Wer oder was tut das?', 'Frage «Wer oder was?» und dazu das Prädikat. Die ganze Antwort ist das Subjekt. Es steht nicht immer am Anfang.', 'Ein Beispiel: «Am Abend kocht der Vater.» Wer oder was kocht? Der Vater.']
const subjekt = (s: Schwierigkeit): Roh[] => zeilen(SUBJ[s - 1]).map(liesSatz).map((x): Roh => {
  const wer = x.teile[x.subjekt], v = x.verb.map((i) => x.teile[i]), frage = `Wer oder was ${v.join(' ')}?`, weg = `${frage} ${gross(wer)}. Das ist das Subjekt.`
  const andere = x.glieder.filter((i) => i !== x.subjekt), stelle = (i: number) => (i ? x.teile[i] : gross(x.teile[i]))
  const verbWahl = v.join(' … '), schritte = () => [
    wahlKarte('Die Frage', `«${x.text}» Welches Prädikat gehört in die Frage?`, { art: 'wortprobe', wort: v.join(' '), satz: ['Wer oder was', '?'], form: v.join(' '), wortart: 1, raten: true, schild: 'Prädikat' }, [verbWahl, letztes(x.teile[andere[0]]), letztes(wer)].sort(), verbWahl, 'Was tut jemand in diesem Satz, oder was passiert?', `Die Frage heisst: «${frage}»`),
    wahlKarte('Die Antwort', frage, bild(x, x.verb, { verb: true }, { verb: true, namen: { [x.subjekt]: 21 } }), [wer, ...andere.slice(0, 2).map((i) => x.teile[i])].sort(), wer, 'Setze jede Antwort in die Frage ein. Was ergibt Sinn?', `«${wer}» ist das Subjekt.`)]
  if (s === 1) return {
    art: 's1', frage: `«${x.text}» ${frage}`, weg,
    wahl: [{ text: wer, feedback: '' }, ...andere.map((i) => ({ text: x.teile[i], feedback: `«${x.teile[i]}» passt nicht zur Frage «${frage}» Setze es ein und sprich laut.` })), { text: x.tipp, feedback: `Im Satz steht «${x.teile[andere.at(-1)!]}», nicht «${x.tipp}». Frage nochmals: ${frage}` }],
    hinweise: SUBJ_HINWEISE, schritte,
  }
  const spiel = malen(x, SUBJEKT, [x.subjekt], (k) => (x.verb.includes(k) ? `«${x.teile[k]}» gehört zum Prädikat. Frage damit: ${frage}` : `Passt «${stelle(k)}» zur Frage «${frage}» ${s === 3 && !k ? `Achte auf das Wort «${x.teile[0].split(' ')[0]}».` : 'Sprich die Antwort laut.'}`), 'Das stimmt, aber es fehlt noch etwas. Tippe alle Wörter an, die zusammenbleiben.')
  return { art: `s${s}`, frage: 'Tippe das ganze Subjekt an.', weg, spiel, hinweise: SUBJ_HINWEISE, schritte }
})

/* ---------- 4. Subjekt und Verb passen zusammen ---------- */
/** Kurzes Wort für das Subjekt: 1 er, 2 sie (eine), 3 es, 4 wir, 5 ihr, 6 sie (mehrere) */
const KURZ = ['', 'er', 'sie (eine)', 'es', 'wir', 'ihr', 'sie (mehrere)']
/** Subjekt | kurzes Wort | Satz | Formen zu ich, du, er, wir */
const PASST = [`
die Kinder|6|Die Kinder □ im Hof.|spiele spielst spielt spielen
der Hund|1|Der Hund □ in den Garten.|renne rennst rennt rennen
meine Eltern|6|Meine Eltern □ einen Kuchen.|backe backst backt backen
die Lehrerin|2|Die Lehrerin □ ein Lied.|singe singst singt singen
Lea und ich|4|Lea und ich □ am Fluss.|wohne wohnst wohnt wohnen
du und Ben|5|Du und Ben □ den Ball.|suche suchst sucht suchen
das Pferd|3|Das Pferd □ über den Bach.|springe springst springt springen
die Vögel|6|Die Vögel □ nach Süden.|fliege fliegst fliegt fliegen
mein Onkel|1|Mein Onkel □ die Zeitung.|hole holst holt holen
Tim und Sara|6|Tim und Sara □ den Hund.|rufe rufst ruft rufen
die Katze|2|Die Katze □ Milch.|trinke trinkst trinkt trinken
Mama und ich|4|Mama und ich □ den Zaun.|streiche streichst streicht streichen
du und Nina|5|Du und Nina □ vor der Schule.|stehe stehst steht stehen
das Baby|3|Das Baby □ die ganze Nacht.|weine weinst weint weinen
die Affen|6|Die Affen □ laut.|schreie schreist schreit schreien
der Zug|1|Der Zug □ in fünf Minuten.|komme kommst kommt kommen
meine Schwester|2|Meine Schwester □ auf den Baum.|klettere kletterst klettert klettern
die Enten|6|Die Enten □ im Teich.|schwimme schwimmst schwimmt schwimmen
Papa und ich|4|Papa und ich □ einen Drachen.|baue baust baut bauen
du und dein Bruder|5|Du und dein Bruder □ einen Brief.|schreibe schreibst schreibt schreiben
das Mädchen|3|Das Mädchen □ ein Buch.|kaufe kaufst kauft kaufen
zwei Männer|6|Zwei Männer □ das Sofa.|trage trägst trägt tragen
der Clown|1|Der Clown □ einen Witz.|erzähle erzählst erzählt erzählen
die Sonne|2|Die Sonne □ den ganzen Tag.|scheine scheinst scheint scheinen`,
/* Erster Satz | Subjekt | kurzes Wort | zweiter Satz | Lösung */ `
Der Vogel *singt.|die Vögel|6|Die Vögel □.|singen
Die Kinder *lachen.|das Kind|3|Das Kind □.|lacht
Mein Bruder *schläft noch.|meine Brüder|6|Meine Brüder □ noch.|schlafen
Die Hunde *laufen weg.|der Hund|1|Der Hund □ weg.|läuft
Lea *fährt nach Genf.|Lea und ich|4|Lea und ich □ nach Genf.|fahren
Ich *esse einen Apfel.|mein Vater|1|Mein Vater □ einen Apfel.|isst
Die Frau *trägt einen Hut.|die Frauen|6|Die Frauen □ Hüte.|tragen
Wir *helfen dem Nachbarn.|Tim|1|Tim □ dem Nachbarn.|hilft
Der Schüler *liest ein Buch.|die Schüler|6|Die Schüler □ ein Buch.|lesen
Die Äpfel *fallen vom Baum.|der Apfel|1|Der Apfel □ vom Baum.|fällt
Ich *sehe einen Stern.|Nora|2|Nora □ einen Stern.|sieht
Das Mädchen *wirft den Ball.|die Mädchen|6|Die Mädchen □ den Ball.|werfen
Wir *geben dem Hund Wasser.|Opa|1|Opa □ dem Hund Wasser.|gibt
Der Zug *hält in Bern.|die Züge|6|Die Züge □ in Bern.|halten
Die Tiere *schlafen im Stall.|das Tier|3|Das Tier □ im Stall.|schläft
Papa *wäscht das Auto.|Papa und ich|4|Papa und ich □ das Auto.|waschen
Ich *spreche leise.|die Lehrerin|2|Die Lehrerin □ leise.|spricht
Das Kind *vergisst den Hut.|die Kinder|6|Die Kinder □ den Hut.|vergessen
Die Katzen *fangen eine Maus.|die Katze|2|Die Katze □ eine Maus.|fängt
Mein Freund *nimmt den Bus.|meine Freunde|6|Meine Freunde □ den Bus.|nehmen
Wir *treffen unsere Cousine.|Mia|2|Mia □ unsere Cousine.|trifft
Der Baum *wächst schnell.|die Bäume|6|Die Bäume □ schnell.|wachsen
Ich *lasse die Tür offen.|Ben|1|Ben □ die Tür offen.|lässt
Das Huhn *frisst Körner.|die Hühner|6|Die Hühner □ Körner.|fressen`,
/* Grundform | Subjekt | kurzes Wort | Satz | Lösung | falsche Zahl | Tipp dazu */ `
liegen|ein Buch und zwei Hefte|6|Auf dem Tisch □ ein Buch und zwei Hefte.|liegen|liegt|Was liegt auf dem Tisch? Ist es eines, oder sind es mehrere?
gehen|die ganze Klasse|2|Die ganze Klasse □ in den Zoo.|geht|gehen|Es sind viele Kinder, aber es ist nur eine Klasse.
stehen|der Korb mit den Äpfeln|1|Der Korb mit den Äpfeln □ im Keller.|steht|stehen|Was steht im Keller? Zähle die Körbe, nicht die Äpfel.
wohnen|mein Onkel und seine Familie|6|In diesem Haus □ mein Onkel und seine Familie.|wohnen|wohnt|Wer wohnt hier? Zähle alle, die der Satz nennt.
spielen|unsere Mannschaft|2|Am Samstag □ unsere Mannschaft gegen Luzern.|spielt|spielen|Es sind viele Personen, aber es ist nur eine Mannschaft.
bellen|die Hunde meines Nachbarn|6|Jede Nacht □ die Hunde meines Nachbarn.|bellen|bellt|Wer bellt? Zähle die Hunde, nicht den Nachbarn.
warten|die Familie Meier|2|Vor dem Kino □ die Familie Meier.|wartet|warten|Es sind mehrere Personen, aber es ist nur eine Familie.
kochen|Papa und ich|4|Am Sonntag □ Papa und ich.|kochen|kocht|Wer kocht? Ist es einer, oder sind es zwei?
hängen|die Jacken der Lehrerin|6|Im Gang □ die Jacken der Lehrerin.|hängen|hängt|Was hängt im Gang? Zähle die Jacken, nicht die Lehrerin.
singen|der Chor der dritten Klasse|1|Im Saal □ der Chor der dritten Klasse.|singt|singen|Es sind viele Stimmen, aber es ist nur ein Chor.
schwimmen|drei Enten und ein Schwan|6|Auf dem See □ drei Enten und ein Schwan.|schwimmen|schwimmt|Zähle alle Tiere. Ist es eines, oder sind es mehrere?
kaufen|die Mutter der Zwillinge|2|Die Mutter der Zwillinge □ zwei Mützen.|kauft|kaufen|Wer kauft die Mützen? Zähle die Mutter, nicht die Zwillinge.
kommen|das Paket mit den Büchern|3|Morgen □ das Paket mit den Büchern.|kommt|kommen|Was kommt morgen? Zähle die Pakete, nicht die Bücher.
brauchen|du und Lea|5|Für den Ausflug □ du und Lea eine Jacke.|braucht|brauchen|Ersetze «du und Lea» durch ein kurzes Wort. Sprich dann laut.
fliegen|viele Möwen|6|Über dem Hafen □ viele Möwen.|fliegen|fliegt|Was fliegt dort? Ist es eine, oder sind es mehrere?
feiern|die ganze Schule|2|Im Juni □ die ganze Schule ein Fest.|feiert|feiern|Es sind viele Personen, aber es ist nur eine Schule.
glänzen|die Fenster des Hauses|6|In der Sonne □ die Fenster des Hauses.|glänzen|glänzt|Was glänzt? Zähle die Fenster, nicht das Haus.
bleiben|mein Bruder und ich|4|Heute □ mein Bruder und ich zu Hause.|bleiben|bleibt|Wer bleibt zu Hause? Ist es einer, oder sind es zwei?
suchen|die Polizei|2|Seit gestern □ die Polizei den Dieb.|sucht|suchen|Bei der Polizei arbeiten viele Leute. Aber «die Polizei» steht in der Einzahl.
kosten|die Schuhe im Schaufenster|6|Die Schuhe im Schaufenster □ achtzig Franken.|kosten|kostet|Was kostet so viel? Zähle die Schuhe, nicht das Schaufenster.
tanzen|Tim und seine Schwestern|6|Auf der Bühne □ Tim und seine Schwestern.|tanzen|tanzt|Wer tanzt? Zähle alle, die der Satz nennt.
klingeln|der Wecker meiner Eltern|1|Um sechs Uhr □ der Wecker meiner Eltern.|klingelt|klingeln|Was klingelt? Zähle die Wecker, nicht die Eltern.
rennen|du und dein Hund|5|Im Park □ du und dein Hund um die Wette.|rennt|rennen|Ersetze «du und dein Hund» durch ein kurzes Wort. Sprich dann laut.
schlafen|die Katze und ihre Jungen|6|Unter der Treppe □ die Katze und ihre Jungen.|schlafen|schläft|Wer schläft dort? Zähle alle Tiere, die der Satz nennt.`]
const PASST_HINWEISE: Roh['hinweise'] = ['Suche zuerst das Subjekt. Ist es eines, oder sind es mehrere?', 'Das Verb richtet sich nach dem Subjekt. Ersetze das Subjekt durch ein kurzes Wort wie «er», «sie» oder «wir» und sprich laut.', 'Ein Beispiel: «Im Korb schläft die Katze.» «Im Korb schlafen die Katze und der Hund.»']
/** Zuerst das Subjekt, dann das kurze Wort dafür, dann gleitet die passende Form in die Lücke */
function passtKarten(wer: string, kurz: number, satz: string, falsch: string[], gut: string, daneben: string): ErkKarte[] {
  const vor = satz.toLowerCase().indexOf(wer.toLowerCase()), teile = [satz.slice(0, vor), wer, satz.slice(vor + wer.length).replace('.', '')].flatMap((t) => (t === wer ? [t] : t.split(/(□)/))).map((t) => t.trim()).filter(Boolean).map((t, i) => (i || /^[A-ZÄÖÜ](?!uf |m |n |ber |nter )/.test(wer) && t === wer ? t : `${t[0].toLowerCase()}${t.slice(1)}`))
  const nr = teile.indexOf(wer), folge = teile.map((_, i) => i), kurzWort = KURZ[kurz].split(' ')[0]
  const andere = kurz === 6 ? [1, 4] : kurz === 5 ? [4, 6] : kurz === 4 ? [5, 6] : kurz === 2 ? [1, 6] : [kurz === 1 ? 3 : 1, 6], [a, b] = satz.slice(0, -1).split(new RegExp(wer, 'i'))
  return [wahlKarte('Das Subjekt', 'Wer oder was gehört zum fehlenden Verb?', { art: 'glieder', teile, verb: [], vor: { folge }, nach: { folge, namen: { [nr]: 21 } }, schluss: '.' }, [wer, ...(falsch.length ? falsch : teile.filter((t) => t !== wer && t !== '□'))].sort(), wer, 'Lies den Satz mit der Lücke. Wer tut hier etwas?', `«${wer}» ist das Subjekt.`),
    wahlKarte('Ein kurzes Wort', `Welches kurze Wort steht für «${wer}»?`, { art: 'umdrehen', satz: [a.trim(), b.trim() && `${b.trim()}.`], vorn: a.trim() ? wer : gross(wer), hinten: a.trim() ? kurzWort : gross(kurzWort) }, [KURZ[kurz], ...andere.map((k) => KURZ[k])].sort(), KURZ[kurz], 'Ist es eines, oder sind es mehrere? Bist du selbst dabei?', `Sprich den Satz mit «${kurzWort}».`),
    wahlKarte('Die passende Form', `Welche Form passt zu «${kurzWort}»?`, { art: 'wortprobe', wort: gut, satz: satz.split('□').map((x) => x.trim()) as [string, string], form: gut, wortart: 1, raten: true, schild: 'Prädikat' }, [gut, daneben].sort(), gut, `Sprich beides laut: «${kurzWort} …»`, `«${satz.replace('□', gut)}»`)]
}
const passt = (s: Schwierigkeit): Roh[] => zeilen(PASST[s - 1]).map((t): Roh => {
  const l = t.split('|')
  if (s === 1) {
    const [wer, k, satz, f] = l, kurz = Number(k), formen = f.split(' '), nr = [4, 6].includes(kurz) ? 3 : 2, gut = formen[nr]
    return {
      art: 'v1', frage: `«${satz.replace('□', '…')}» Welche Form passt?`, weg: `Das Subjekt ist «${wer}». Dazu passt: «${satz.replace('□', gut)}»`,
      wahl: [{ text: gut, feedback: '' }, ...formen.flatMap((w, i) => (i === nr ? [] : [{ text: w, feedback: i < 2 ? `«${w}» passt zu «${PERSON[i]}». Wer ist es hier?` : i === 2 ? `«${w}» passt zu einem allein. Wie viele sind es hier?` : kurz === 5 ? `«${w}» passt zu «wir». Wer ist es hier?` : `«${w}» passt zu mehreren. Wie viele sind es hier?` }]))],
      hinweise: PASST_HINWEISE, schritte: () => passtKarten(wer, kurz, satz, [], gut, formen[nr === 2 ? 3 : 2]),
    }
  }
  if (s === 2) {
    const [eins, wer, k, satz, gut] = l, alt = /\*(\S+?)[ .]/.exec(eins)![1], ohne = eins.replace('*', '')
    return {
      art: 'v2', frage: `«${ohne}» Schreibe das gleiche Verb in der passenden Form.`, weg: `Das Subjekt ist jetzt «${wer}»: «${satz.replace('□', gut)}»`,
      spiel: { art: 'sFall', satz, grund: [''], ohneGrund: true, richtig: [gut], verb: [{ [wortSchluessel(alt)]: `«${alt}» passt zum ersten Satz. Wer tut es im zweiten Satz?` }], eigen: ['Nimm das gleiche Verb und die gleiche Zeit wie im ersten Satz. Sprich den zweiten Satz laut.'] },
      hinweise: PASST_HINWEISE, schritte: () => passtKarten(wer, Number(k), satz, [eins.split(' *')[0]].map((w) => (/^(Der|Die|Das|Mein|Ich|Wir)\b/.test(w) ? `${w[0].toLowerCase()}${w.slice(1)}` : w)), gut, alt),
    }
  }
  const [verb, wer, k, satz, gut, falsch, tipp] = l
  return {
    art: 'v3', frage: `Setze «${verb}» in der passenden Form ein. Schreibe im Präsens.`, weg: `Das Subjekt ist «${wer}»: «${satz.replace('□', gut)}»`,
    spiel: { art: 'sFall', satz, grund: [''], ohneGrund: true, richtig: [gut], verb: [{ [wortSchluessel(falsch)]: tipp }], eigen: [`Nimm eine Form von «${verb}» im Präsens. Suche zuerst das Subjekt.`] },
    hinweise: PASST_HINWEISE, schritte: () => passtKarten(wer, Number(k), satz, [], gut, falsch),
  }
})

export const ERZEUGER2: Record<string, (s: Schwierigkeit) => Roh[]> = { 'satzglieder2-praedikat': praedikat, 'satzglieder2-orte': orte, 'satzglieder2-subjekt': subjekt, 'satzglieder2-passt': passt }
export const NAMEN2: Record<string, string> = { 'satzglieder2-praedikat': 'Das ganze Prädikat finden', 'satzglieder2-orte': 'Das Prädikat an zwei Orten', 'satzglieder2-subjekt': 'Das Subjekt finden', 'satzglieder2-passt': 'Subjekt und Verb passen zusammen' }
