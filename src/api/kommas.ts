/* Deutsch, Thema «Kommasetzung» (d7). Level 1: Kommas in Aufzählungen setzen, und wissen, wo keines steht (vor «und», «oder», «sowie»).
   Wie die Sätze geschrieben sind: siehe kommaSatz.ts. */
import type { Aufgabe, Schwierigkeit } from './types'
import type { ErkKarte } from './erklaerungKarte'
import { wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import { sprachAufgaben, type Roh } from './wortarten'
import { wahlKarte, zeilen } from './faelle2'
import { falscheOrte, kommaTipp, liesReihe, mitKommas, ohneKommas, reihe, reihenBild, reihenKarten, reihenZahl, type Reihensatz } from './kommaSatz'

/* ---------- 1. Kommas setzen ---------- */
const SETZEN = [`
ich kaufe +Brot +Käse und +Milch
im Zoo leben +Löwen +Affen und +Bären
Mia mag +Äpfel +Birnen und +Kirschen
der Clown ist +klein +dick und +lustig
die Kinder +singen +tanzen und +lachen
zum Frühstück gibt es +Müesli +Joghurt oder +Toast
+Tim +Lea und +Ben spielen Fussball
in der Schachtel liegen +Nägel +Schrauben und +Dübel
der Hund ist +nass +schmutzig und +müde
Oma backt +Kuchen +Brot und +Guetsli
wir reisen mit dem +Bus +Zug oder +Schiff
Lara zeichnet +Sonne +Mond und +Sterne
der Bauer hat +Kühe +Schweine und +Hühner
Ali spricht +Deutsch +Türkisch und +Englisch
das Meer ist +blau +tief und +kalt
im Koffer sind +Socken +Hosen und +Hemden
das Baby +isst +schläft und +schreit
Papa kocht +Reis +Gemüse und +Fisch
im Wald wachsen +Tannen +Buchen und +Eichen
unsere Fahne ist +rot +gelb und +grün
+Nina +Sara und +Emma gehen ins Kino
im Garten blühen +Rosen +Tulpen und +Veilchen
der Pirat sucht +Gold +Silber und +Perlen
Noah übt +heute +morgen und +übermorgen`, `
im Zoo sehen wir +Affen +Löwen +Bären und +Robben
Lea packt +Zelt +Seil +Lampe und +Karte ein
am Fest gibt es +Würste +Salat +Brot +Kuchen und +Eis
der Räuber ist +gross +stark +schlau und +gefährlich
+Ben +Mia +Ali und +Nina bauen ein Floss
Rex +bellt +knurrt +springt und +wedelt
wir haben am +Montag +Dienstag +Mittwoch und +Freitag Training
im Orchester spielen +Geigen +Flöten +Trompeten und +Trommeln
Opa repariert +Velos +Uhren +Radios +Lampen und +Stühle
die Suppe ist +heiss +salzig +scharf und +dick
auf dem Markt verkauft Frau Roth +Eier +Honig +Käse oder +Blumen
der Zauberer braucht +Hut +Stab +Tuch und +Kaninchen
im Teich leben +Frösche +Enten +Molche und +Fische
Sara +liest +malt +bastelt oder +schreibt am Sonntag
das alte Haus ist +dunkel +kalt +leer und +unheimlich
unsere Reise führt durch +Bern +Thun +Spiez +Brig und +Zermatt
der Koch schneidet +Zwiebeln +Karotten +Lauch und +Sellerie
Tim sammelt +Steine +Münzen +Federn und +Muscheln
+Hunde +Katzen +Hasen und +Hamster sind beliebte Haustiere
im Turnen +rennen +klettern +werfen +springen und +schwingen wir
Emma trägt +Mütze +Schal +Jacke und +Handschuhe
die Farben im Bild sind +rot +blau +gelb +grün und +weiss
in Europa liegen +Spanien +Italien +Polen und +Schweden
Papa kauft +Nägel +Farbe +Pinsel oder +Leim`, `
+Mia +Ben und +Ali bringen +Saft +Brot und +Kuchen mit
+Hunde +Katzen und +Pferde brauchen +Futter +Wasser und +Pflege
im Sommer +schwimmen +tauchen und +surfen wir mit +Lea +Noah und +Tim
der +Koch +Kellner und +Lehrling servieren +Suppe +Fisch und +Dessert
am +Montag +Mittwoch und +Freitag trainieren +Sara +Emma und +Lara
Oma strickt +Socken +Mützen und +Schals in +Rot +Blau und +Weiss
im +Herbst +Winter und +Frühling essen wir oft +Kürbis +Lauch und +Kohl
+Nina +Ali und +Jan sind +müde +hungrig und +durstig
+Hitze +Trockenheit und +Sturm schaden +Pflanzen +Tieren und +Menschen
der Zirkus zeigt +Clowns +Artisten und +Tänzer in +Bern +Basel und +Zürich
+Regen +Schnee und +Eis machen die Strassen +glatt +nass und +gefährlich
Papa mischt +Mehl +Zucker und +Butter mit +Milch +Eiern und +Nüssen
+Geigen +Flöten und +Trommeln tönen +laut +hell und +fröhlich
wir suchen +Pilze +Beeren und +Nüsse für +Oma +Opa und +Mama
im Keller stehen +Kisten +Körbe und +Säcke voller +Äpfel +Birnen und +Kartoffeln
der Detektiv findet +Haare +Spuren und +Zettel in +Küche +Bad und +Keller
+Lea +Tim und +Noah können gut +singen +klatschen und +tanzen
mein Bruder spielt +Handball +Tennis und +Hockey mit +Lea +Ali und +Ben
die Gäste aus +Genf +Chur und +Luzern bestellen +Tee +Kaffee oder +Wasser
im Museum sieht man +Schwerter +Helme und +Schilde aus +Eisen +Bronze und +Holz
+Füchse +Dachse und +Marder jagen +Mäuse +Käfer und +Würmer
Emma schreibt +Briefe +Karten und +Gedichte an +Freunde +Tanten und +Cousins
im Lager lernen wir +kochen +klettern und +funken bei +Sonne +Wind und +Regen
der Drache mit +Flügeln +Krallen und +Hörnern ist +grün +alt und +weise`]
const SETZEN_HINWEISE: Roh['hinweise'] = ['Was wird in diesem Satz aufgezählt? Suche die Wörter, die nebeneinander stehen.', 'Zwischen zwei Teilen einer Aufzählung steht ein Komma. Steht dort schon ein «und» oder «oder», braucht es keines.', 'Ein Beispiel: «Im Stall stehen Esel, Ziegen und Schafe.» Zwischen «Esel» und «Ziegen» steht kein Bindewort, darum steht dort das Komma.']
/** Ein oder mehrere Sätze, in die das Kind Kommas setzt */
function kommaSpiel(saetze: Reihensatz[], vorgabe?: number[]): SpracheSpiel {
  let ab = 0
  const start = saetze.map((s) => { const a = ab; ab += s.w.length; return a })
  return {
    art: 'sStriche', verb: '', woerter: saetze.flatMap((s) => s.w.map((x, i) => (i === s.w.length - 1 ? `${x.t}.` : x.t))), richtig: saetze.flatMap((s, k) => s.kommas.map((i) => i + start[k])),
    komma: { fallen: saetze.flatMap((s) => s.w.map((_, i) => kommaTipp(s, i))), ...(vorgabe ? { vorgabe } : {}) }, ...(saetze.length > 1 ? { neu: start.slice(1) } : {}),
  }
}
const und = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0])
const wegText = (s: Reihensatz) => (s.kommas.length === 1 ? `Das Komma steht nach «${s.w[s.kommas[0]].t}».` : `Die Kommas stehen nach ${und(s.kommas.map((k) => `«${s.w[k].t}»`))}.`)
const setzen = (s: Schwierigkeit): Roh[] => zeilen(SETZEN[s - 1]).map(liesReihe).map((x): Roh => ({
  art: `s${s}`, frage: s === 1 ? 'Setze das fehlende Komma.' : 'Setze alle fehlenden Kommas.', weg: `${wegText(x)} Dort ${x.kommas.length > 1 ? 'stehen jeweils' : 'stehen'} zwei Teile direkt nebeneinander.`,
  spiel: kommaSpiel([x]), hinweise: SETZEN_HINWEISE, schritte: () => reihenKarten(x),
}))

/* ---------- 2. Wie viele Kommas fehlen? ---------- */
const ANZAHL = [`
im Etui liegen +Stifte +Kleber und +Schere
+Lea und +Tim spielen im Garten
wir essen +Suppe +Brot +Käse und +Trauben
der Elch ist +gross und +schwer
am Himmel fliegen +Drachen +Vögel und +Ballone
Opa liest +Zeitungen +Bücher +Briefe und +Rezepte
ich trinke +Tee oder +Wasser
Nina hat +Fieber +Husten und +Schnupfen
der Frosch +quakt +hüpft +schwimmt und +taucht
im Stall stehen +Pferde und +Esel
das Velo ist +neu +leicht und +schnell
wir besuchen +Paris +Rom +Wien und +Prag
Ben mag +Schokolade und +Nüsse
auf der Wiese blühen +Klee +Mohn und +Löwenzahn
der Roboter kann +kochen +putzen +sprechen und +tanzen
Emma kauft +Hefte und +Farbstifte
+Mama +Papa und +Oma winken
im Schrank hängen +Mäntel +Röcke +Kleider und +Anzüge
das Wetter ist +kalt und +windig
Ali spielt +Klavier +Gitarre oder +Schlagzeug
in der Tasche sind +Schlüssel +Handy +Geld und +Taschentücher
Rex jagt +Bälle und +Stöcke
zum Basteln brauchen wir +Papier +Leim und +Schnur
der Wald ist +dunkel +still +feucht und +geheimnisvoll`, `
heute Nachmittag spielt Lea mit ihrem kleinen Bruder im Garten
wir spielen +Fussball +Handball +Tennis oder +Hockey
zur Party kommen +Ben +Ali +Sara +Mia und +Noah
in den Ferien fahre ich mit meinen Eltern nach Italien
der Kuchen enthält +Mehl +Eier +Butter +Zucker und +Zimt
Papa sucht seit einer Stunde +Brille und +Schlüssel
im Fluss leben +Forellen +Hechte +Krebse und +Aale
nach dem langen Regen scheint am Abend wieder die Sonne
+Kreide +Schwamm und +Lineal liegen neben der Wandtafel
der Affe +klettert +schaukelt +springt +schreit und +frisst
auf dem alten Dach der Scheune sitzt ein schwarzer Rabe
Sara packt für das Lager +Schlafsack +Seife +Pullover und +Taschenlampe ein
am Morgen trinkt Oma gern +Kaffee oder +Tee
+Zürich +Genf +Basel +Bern und +Lausanne sind grosse Städte
unser Lehrer kommt jeden Tag mit dem Velo zur Schule
Tim ist beim Rennen +schnell +ausdauernd und +mutig
das Museum zeigt +Waffen +Münzen +Schmuck +Karten und +Bilder
mein Onkel arbeitet in einer grossen Bäckerei am Bahnhof
im Orchester sitzen +Geiger +Flötisten +Trompeter und +Pauker
hinter dem Haus stehen +Kirschbäume und +Birnbäume
das Pferd +trabt +galoppiert und +springt über die Wiese
der Pirat versteckt +Gold +Silber +Perlen +Ringe und +Kronen
gegen Mitternacht hörte Nina ein leises Klopfen an der Tür
für die Pizza brauchen wir +Teig +Tomaten +Käse und +Oliven`, `
+Tim und +Lea kaufen +Äpfel +Birnen und +Trauben
+Mia +Ben und +Ali bringen +Salat +Brot +Käse und +Kuchen mit
trotz des starken Regens spielen +Sara und +Noah mit +Ball und +Schläger
am +Montag +Mittwoch und +Freitag üben wir +Lesen +Rechnen und +Schreiben
der +alte und +kranke Hund mag nur +Fleisch +Reis +Karotten und +Käse
während der langen Fahrt nach Italien schlief mein Bruder im Auto
+Emma +Lara +Jan und +Nico zeichnen +Häuser +Bäume +Wolken und +Tiere
+Ali und +Ben wollen im Lager +klettern +baden und +grillieren
Oma verkauft +Honig +Eier +Käse und +Brot an +Nachbarn und +Touristen
nach dem Training sind +Lea +Nina und +Mia immer +müde und +hungrig
in +Bern +Basel +Zürich und +Genf fahren +Trams +Busse und +Taxis
am Rand des kleinen Dorfes steht seit hundert Jahren eine Mühle
der Koch würzt +Fleisch und +Fisch mit +Salz +Pfeffer +Curry und +Knoblauch
+Wölfe +Füchse und +Luchse leben in +Wäldern und +Bergen
+Opa und +Oma tanzen +Walzer und +Tango im Wohnzimmer
im +Frühling +Sommer und +Herbst sammelt Noah +Käfer +Federn +Steine und +Blätter
+Lehrer +Eltern +Kinder und +Gäste dürfen heute +klatschen +singen +lachen und +tanzen
wegen des Sturms fallen heute alle Züge nach Chur aus
Papa streicht +Türen und +Fenster in +Weiss +Blau oder +Grün
+Rex und +Bella fressen +Knochen +Wurst und +Käse vom Teller
in +Küche +Bad und +Keller fand der Detektiv +Haare +Spuren und +Zettel
der Zug nach Lugano hält in +Luzern +Arth und +Bellinzona
+Tiger +Löwen +Leoparden und +Geparde jagen am +Morgen oder +Abend
unsere Klasse sammelt für die Reise +Geld +Ideen +Karten und +Adressen`]
const ANZAHL_HINWEISE: Roh['hinweise'] = ['Prüfe zuerst: Wird in diesem Satz etwas aufgezählt? Es kann auch mehr als eine Aufzählung geben.', 'Schau zwischen je zwei Teile. Steht dort kein Bindewort wie «und» oder «oder», fehlt ein Komma.', 'Ein Beispiel: «Auf dem Tisch stehen Teller, Tassen, Gläser und Krüge.» Dieser Satz hat vier Teile. Zwischen den letzten zwei steht «und», dort braucht es kein Komma.']
const ZAHLWORT = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht']
/** Tipp zu jeder falschen Zahl, auch wenn sie als Wort dasteht. Er verrät nicht, wie viele es sind */
function zahlTipps(s: Reihensatz): Record<string, string> {
  const n = s.kommas.length, teile = s.glieder.length, l: Record<string, string> = {}
  ZAHLWORT.forEach((wort, z) => {
    if (z === n) return
    const t = !teile ? 'Suche die Aufzählung: Welche Wörter stehen gleich nebeneinander? Ein langer Satz ist noch keine Aufzählung.' : z > n ? (n || teile > 2 ? 'So viele braucht es nicht. Wo steht schon ein Bindewort zwischen den Teilen?' : 'Schau genau zwischen die Teile. Steht dort schon ein Bindewort?')
      : z ? 'Es fehlen noch mehr Kommas. Lies den Satz bis zum Schluss.' : 'Hier fehlt etwas. Wo stehen zwei Teile direkt nebeneinander?'
    l[String(z)] = t; l[wortSchluessel(wort)] = t
  })
  return l
}
const anzahlWeg = (x: Reihensatz) => (x.kommas.length ? `Mit Kommas heisst es: «${x.text}»` : x.glieder.length ? 'Zwischen den Teilen steht immer schon ein Bindewort. Darum fehlt kein Komma.' : 'Hier wird nichts aufgezählt. Darum fehlt kein Komma.')
const anzahl = (s: Schwierigkeit): Roh[] => zeilen(ANZAHL[s - 1]).map(liesReihe).map((x): Roh => {
  const n = x.kommas.length
  return {
    art: `z${s}${reihenZahl(x)}`, frage: 'Wie viele Kommas fehlen in diesem Satz? Fehlt keines, schreibe 0.', weg: anzahlWeg(x), hinweise: ANZAHL_HINWEISE, schritte: () => reihenKarten(x),
    spiel: { art: 'sFall', satz: `${ohneKommas(x)}\nFehlende Kommas: □`, grund: [''], ohneGrund: true, zahl: true, richtig: [String(n)], mehr: [n ? [ZAHLWORT[n], ...(n === 1 ? ['ein', 'eines'] : [])] : ['null', 'keine', 'keines']], verb: [zahlTipps(x)], eigen: ['Schreibe eine Zahl in das Feld.'] },
  }
})

/* ---------- 3. Komma vor «und»? ---------- */
const UND = [`
Lea sammelt +Muscheln +Steine und +Federn
im Kühlschrank stehen +Milch +Butter und +Saft
der Löwe ist +stark +schnell und +wild
wir malen mit +Kreide +Farbe oder +Kohle
+Ali +Sara und +Tim warten auf den Bus
Papa putzt +Küche +Bad und +Keller
der Vogel +singt +pfeift und +zwitschert
im Rucksack sind +Brot +Apfel sowie +Wasser
Oma pflanzt +Salat +Bohnen und +Erbsen
das Zimmer ist +hell +sauber und +warm
zum Znüni gibt es +Nüsse +Beeren oder +Karotten
+Nina +Noah und +Jan lachen laut
der Laden verkauft +Schuhe +Taschen sowie +Hüte
am Strand liegen +Tücher +Bälle und +Sandalen
der Esel ist +alt +grau und +stur
Emma spielt +Schach +Karten oder +Domino
das Baby +lacht +kräht und +strampelt
in der Schublade liegen +Gabeln +Messer sowie +Löffel
Ben besucht +Tanten +Onkel und +Cousins
auf dem See fahren +Schiffe +Boote und +Flosse
der Winter ist +kalt +lang und +dunkel
Mia lernt +Französisch +Englisch oder +Italienisch
im Nest liegen +Eier +Federn und +Zweige
der Bäcker +knetet +formt und +backt`, `
im Aquarium schwimmen +Haie +Rochen +Quallen und +Seepferdchen
am Bahnhof warten +Kinder +Eltern und +Lehrer auf den Zug
der Drache ist +alt +müde +hungrig und +launisch
+Ben +Lea +Nina und +Ali räumen die Turnhalle auf
Opa isst zum Zmorge +Brot +Käse +Konfi oder +Müesli
+Affen +Papageien sowie +Schlangen leben im Regenwald
die Katze +schleicht +lauert +springt und +fängt die Maus
in der Werkstatt hängen +Hammer +Zange +Säge und +Bohrer an der Wand
wir wandern über +Wiesen +Felder +Brücken und +Hügel
der Wind ist heute +stark +kalt sowie +unangenehm
+Kürbisse +Karotten +Randen und +Kohl wachsen auf dem Feld
Emma malt +Prinzen +Ritter +Hexen oder +Drachen
die Band braucht +Gitarre +Bass +Klavier und +Schlagzeug für das Konzert
im Winter tragen wir +Mützen +Schals und +Handschuhe
+Tee +Kaffee +Sirup und +Wasser stehen auf dem Tisch
der Dieb stahl +Ringe +Uhren +Ketten sowie +Münzen
die Kinder +rutschen +schaukeln +klettern und +graben auf dem Spielplatz
Noah hat +Tiger +Wal und +Adler gezeichnet
unser Garten ist +klein +schattig +wild und +schön
im Hafen liegen +Segelboote +Fähren +Frachter oder +Yachten
+Rosen +Nelken und +Lilien duften im Laden
Sara kauft +Mehl +Hefe +Salz und +Öl für das Brot
der Zug hält in +Olten +Aarau +Lenzburg und +Baden
Lara mag +Pop +Rock +Jazz und +Volksmusik`]
/** Drei Sätze: eine Aufzählung mit Kommas und zwei Sätze mit anderen Bindewörtern, einer davon mit «weder … noch», «sowohl … als auch» oder «entweder … oder» */
const DREI = `
wir pflücken +Äpfel +Birnen sowie +Pflaumen#Tim isst weder +Fleisch noch +Fisch#der Tee ist +heiss und +süss
Lea spricht sowohl +Deutsch als_auch +Spanisch#im Korb liegen +Brot +Wurst und +Käse#Papa fährt mit +Bus oder +Zug
der Bär ist +gross +braun sowie +pelzig#+Oma und +Opa tanzen#wir gehen entweder +ins_Kino oder +ins_Bad
Ben hat weder +Geschwister noch +Haustiere#+Nina +Sara und +Ali singen im Chor#das Zelt ist +nass und +schmutzig
im Zoo wohnen +Tiger +Zebras sowie +Giraffen#Mia kann sowohl +kochen als_auch +backen#ich nehme +Reis oder +Nudeln
der Raum ist +leer und +kalt#Noah spielt entweder +Fussball oder +Handball#wir brauchen +Leim +Schere und +Karton
Emma mag weder +Spinnen noch +Schlangen#im Teich schwimmen +Enten sowie +Schwäne#die Clowns +stolpern +hüpfen und +lachen
Sara trinkt +Milch +Sirup oder +Wasser#der Film war sowohl +lustig als_auch +spannend#+Hund und +Katze schlafen
Opa sucht +Hut +Stock sowie +Brille#der Koch hat weder +Salz noch +Pfeffer#das Eis ist +kalt und +süss
Tim kommt entweder +am_Samstag oder +am_Sonntag#in der Kiste sind +Bücher +Hefte und +Mappen#der Lehrer +schreibt und +erklärt
+Bern +Thun sowie +Biel liegen im Kanton Bern#Lara hat +Zeit und +Lust#das Velo hat weder +Licht noch +Glocke
Ali ist sowohl +stark als_auch +schnell#wir +rennen oder +gehen#im Wald leben +Rehe +Füchse und +Dachse
der Pirat hat weder +Schiff noch +Karte#auf dem Pult liegen +Stifte +Kreide sowie +Papier#Nina ist +müde und +hungrig
im Garten wachsen +Bohnen sowie +Erbsen#Papa kocht +Suppe +Fisch oder +Pizza#wir fahren sowohl +nach_Rom als_auch +nach_Neapel
Mia zeichnet entweder +Pferde oder +Einhörner#der Fluss ist +breit +tief und +schnell#+Ben und +Jan streiten
Noah liest +Comics +Krimis sowie +Märchen#das Museum ist weder +gross noch +teuer#Oma +strickt und +summt
Lea bringt +Teller und +Gläser#im Stall leben +Ziegen +Schafe sowie +Hühner#das Lied ist sowohl +kurz als_auch +schön
der Hund frisst weder +Salat noch +Gurken#Emma will +schwimmen oder +tauchen#zum Fest kommen +Tanten +Onkel und +Nachbarn
der Test war +kurz +leicht und +fair#Sara nimmt entweder +Tram oder +Velo#im Bach leben +Krebse sowie +Forellen
+Regen und +Wind machen müde#am Kiosk gibt es +Glace +Kaugummi sowie +Zeitungen#Tim kann weder +pfeifen noch +schnippen
Opa hat sowohl +Hammer als_auch +Zange#der Vogel ist +klein und +bunt#wir besuchen +Chur +Davos oder +Arosa
Lara +hustet und +niest#die Hexe braucht +Kröten +Spinnen sowie +Pilze#Ali isst entweder +Apfel oder +Banane
das Haus hat weder +Keller noch +Balkon#der Sturm war +laut +wild und +gefährlich#Papa kauft +Blumen sowie +Kerzen
Nina spielt sowohl +Geige als_auch +Klavier#+Jan +Mia sowie +Noah fehlen heute#ich komme +heute oder +morgen`
const UND_HINWEISE: Roh['hinweise'] = ['Schau bei jeder Aufzählung genau hin: Was steht zwischen den Teilen, ein Bindewort oder gar nichts?', 'Vor «und», «oder» und «sowie» steht in einer Aufzählung kein Komma. Das gilt auch bei «weder … noch», «sowohl … als auch» und «entweder … oder».', 'Ein Beispiel: «Der Igel frisst Käfer, Würmer und Schnecken.» Vor «und» steht kein Komma, denn «und» verbindet schon.']
/** Der Ort für das vierte, falsche Komma: am Anfang, nach dem Bindewort oder nach der Aufzählung */
function zweiterOrt(x: Reihensatz, i: number): number {
  const o = falscheOrte(x), l = [o.nachBinde, o.hinten, o.vorne].filter((k) => k >= 0)
  return l[i % l.length]
}
function vorUnd(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(DREI).map((t): Roh => {
    const l = t.split('#').map(liesReihe), mit = l.find((x) => x.kommas.length)!, paar = l.find((x) => x.w.some((y) => ['weder', 'sowohl', 'entweder'].includes(y.t.toLowerCase())))!
    return {
      art: 'u3', frage: 'Drei Sätze ohne Kommas: Setze nur die Kommas, die es braucht.', weg: `${wegText(mit).replace('.', '')} im ${['ersten', 'zweiten', 'dritten'][l.indexOf(mit)]} Satz. Überall sonst steht schon ein Bindewort.`,
      spiel: kommaSpiel(l), hinweise: UND_HINWEISE, schritte: () => [...reihenKarten(mit), ...reihenKarten(paar)],
    }
  })
  return zeilen(UND[s - 1]).map(liesReihe).map((x, i): Roh => {
    const o = falscheOrte(x), b = x.w[o.nachBinde].t
    if (s === 1) {
      const andere = zweiterOrt(x, i), feld = (kommas: number[], feedback: string) => ({ text: mitKommas(x.w, kommas), feedback })
      return {
        art: 'u1', frage: 'In welchem Satz stimmen die Kommas?', weg: `Vor «${b}» steht in einer Aufzählung kein Komma. Zwischen den anderen Teilen braucht es eines.`, hinweise: UND_HINWEISE, schritte: () => reihenKarten(x),
        wahl: [feld(x.kommas, ''), feld([...x.kommas, o.vorBinde], `Schau vor «${b}»: Braucht es dort ein Komma, wenn «${b}» schon verbindet?`), feld([o.vorBinde], `Zwischen den ersten zwei Teilen steht gar nichts. Prüfe auch die Stelle vor «${b}».`), feld([...x.kommas, andere], kommaTipp(x, andere))],
      }
    }
    const falsch = i % 2 ? zweiterOrt(x, i >> 1) : o.vorBinde, mia = [...x.kommas, falsch].sort((p, q) => p - q)
    return { art: 'u2', frage: 'Mia hat ein Komma zu viel gesetzt. Nimm es weg.', weg: `${kommaGrund(x, falsch)} Richtig ist: «${x.text}»`, spiel: kommaSpiel([x], mia), hinweise: UND_HINWEISE, schritte: () => reihenKarten(x, mia) }
  })
}
/** Warum Mias Komma falsch ist */
function kommaGrund(x: Reihensatz, k: number): string {
  const o = falscheOrte(x), b = x.w[o.nachBinde].t
  return k === o.vorBinde ? `Vor «${b}» steht in einer Aufzählung kein Komma.` : k === o.nachBinde ? `Direkt nach «${b}» steht kein Komma.` : k === o.vorne ? 'Vor dem ersten Teil der Aufzählung steht kein Komma.' : 'Nach dem letzten Teil der Aufzählung steht kein Komma.'
}

/* ---------- 4. Eine Aufzählung schreiben ---------- */
const SCHREIBEN = [`
ich mag +Äpfel +Birnen und +Kirschen
am See sehen wir +Enten +Schwäne und +Möwen
Papa kauft +Mehl +Eier und +Zucker
der Riese ist +gross +stark und +nett
im Zirkus gibt es +Clowns +Pferde und +Zauberer
Lea braucht +Hosen +Pullover und +Socken
wir trinken +Tee +Kaffee oder +Sirup
das Kind +hüpft +singt und +lacht
in der Stadt fahren +Busse +Trams und +Taxis
Opa erzählt von +Rittern +Hexen und +Drachen
Ben zeichnet +Autos +Schiffe und +Flugzeuge
die Suppe ist +heiss +dick und +scharf
im Schnee spielen +Ali +Nina und +Tim
Sara wünscht sich +Bücher +Spiele oder +Farben
auf dem Hof leben +Hühner +Gänse und +Schafe
der Hase putzt sich +Ohren +Pfoten und +Schnauze
Emma mag +Mathe +Turnen und +Zeichnen
im Gebüsch rascheln +Igel +Mäuse und +Amseln
der Kater ist +faul +dick und +frech
zum Dessert essen wir +Glace +Kuchen oder +Früchte
die Kinder bauen +Hütten +Dämme und +Türme
Noah sucht +Stift +Gummi und +Heft
das Wasser ist +klar +kühl und +sauber
Oma +kocht +backt und +brät`, `
Mia mag +Bananen +Melonen und +Trauben
im Meer leben +Wale +Haie +Quallen und +Delfine
Tim braucht +Helm +Handschuhe und +Schuhe
der Tiger ist +schnell +stark +schlau und +leise
wir reisen nach +Rom +Neapel und +Venedig
Oma strickt +Mützen +Schals +Socken und +Pullover
Lara spielt am Abend +Karten +Schach oder +Domino
die Kinder +rennen +klettern +lachen und +rufen
Ali hat +Hunger +Durst und +Heimweh
im Regal stehen +Teller +Tassen +Gläser und +Krüge
Papa repariert +Lampen +Uhren und +Stühle
der Garten ist +gross +grün +wild und +schattig
ich lerne +Französisch +Italienisch oder +Spanisch
der Hund +bellt +knurrt und +wedelt
auf dem Berg wachsen +Enzian +Arnika +Edelweiss und +Klee
Nina kauft +Hefte +Mappen und +Stifte
im Orchester hört man +Geigen +Flöten +Hörner und +Pauken
das Bett ist +weich +warm und +breit
zum Znacht gibt es +Pizza +Salat +Suppe oder +Omeletten
Ben sammelt +Karten +Münzen und +Steine
in der Höhle fanden sie +Gold +Silber +Ketten und +Ringe
Emma trägt +Schal +Mantel und +Stiefel
der Roboter kann +sprechen +rechnen +tanzen und +singen
Sara schreibt an +Jan +Lea und +Noah`, `
ich mag +Pfirsiche +Beeren und +Zwetschgen
der Fuchs +schleicht +schnuppert und +horcht
im Lager gibt es +Spiele +Musik +Tanz und +Theater
die Prüfung war +lang +schwierig und +wichtig
am Fluss treffe ich +Opa +Tim und +Ali
Oma verkauft +Honig +Sirup +Kerzen und +Seife
im Keller stehen +Kisten +Fässer und +Flaschen
der Sänger ist +jung +begabt +fröhlich und +berühmt
die Kinder dürfen +malen +basteln oder +lesen
Nina hat +Papier +Farben +Pinsel und +Leim mitgebracht
wir haben am Waldrand +Rehe +Hasen und +Dachse gesehen
Papa kann +kochen +nähen +malen und +schreinern
der Weg war +steil +nass und +rutschig
ich werde +heute +morgen und +übermorgen üben
zur Hochzeit kommen +Tanten +Onkel +Cousins und +Freunde
Ben hat die +Küche +Treppe und +Stube geputzt
auf der Bühne sehen wir +Mia +Noah +Sara und +Jan
das Kamel ist +genügsam +zäh und +stolz
der Bauer hat +Weizen +Mais +Raps und +Kartoffeln gepflanzt
mein Cousin möchte +Koch +Pilot oder +Lehrer werden
die Affen +turnen +kreischen +spielen und +fressen
Emma hat +Postkarten +Briefe und +Pakete verschickt
durch das Dorf fahren +Traktoren +Velos +Autos und +Busse
der Hut ist +rot +spitz und +riesig`]
const SCHREIBEN_HINWEISE: Roh['hinweise'] = ['Lies laut, was du aufzählst. Wo hörst du ein Bindewort, wo nicht?', 'Zwischen die Teile kommt ein Komma. Nur vor dem letzten Teil steht ein Bindewort, und dort braucht es kein Komma.', 'Ein Beispiel: Aus «Hans», «Ida» und «Urs» wird «Auf der Bank sitzen Hans, Ida und Urs.»']
/** Was vor und nach der Aufzählung steht */
function rand(x: Reihensatz) {
  const g = reihe(x, 0), t = (l: Reihensatz['w']) => l.map((y) => y.t).join(' ')
  return { g: g.map((y) => y.t), vorn: t(x.w.slice(0, g[0].von)), hinten: t(x.w.slice(g.at(-1)!.bis + 1)), b: x.w[g.at(-1)!.von - 1].t }
}
/** Mehrere Sätze gleiten in einen einzigen zusammen */
function sammelKarte(x: Reihensatz): ErkKarte {
  const { g, vorn } = rand(x), leer = { reihen: [], binde: [], kommas: [] }
  return wahlKarte('Ein Satz genügt', 'Was ist in jedem Satz anders?', reihenBild(x, { ...leer, einzeln: true }, leer), [g[0], vorn, 'gar nichts'].sort((p, q) => p.localeCompare(q, 'de')), g[0], 'Vergleiche die Sätze Wort für Wort. Was bleibt immer gleich?', `«${vorn}» steht in jedem Satz. Einmal genügt, der Rest wird aufgezählt.`)
}
function schreiben(s: Schwierigkeit): Roh[] {
  return zeilen(SCHREIBEN[s - 1]).map(liesReihe).map((x, i): Roh => {
    const { g, vorn, hinten, b } = rand(x), weg = `Richtig ist: «${x.text}» Vor «${b}» steht kein Komma.`, roh = { weg, hinweise: SCHREIBEN_HINWEISE }
    if (s === 1) {
      const falle = i % 2 ? `${b},` : `${g[1]},`, sinn = [`${g[0]},`, g[1], b, g[2], falle]
      /* Die Karten liegen gemischt da: folge sagt, welche an welcher Stelle liegt */
      const folge = [[2, 4, 0, 3, 1], [4, 1, 3, 0, 2], [3, 0, 4, 2, 1], [1, 3, 2, 4, 0], [0, 2, 1, 4, 3]][i % 5], wo = (k: number) => folge.indexOf(k)
      return { ...roh, art: 'a1', frage: 'Lege die Karten zu einer Aufzählung. Eine Karte bleibt übrig.', schritte: () => reihenKarten(x),
        spiel: { art: 'sPlan', plan: [4, 4, 4, 4], karten: folge.map((k) => sinn[k]), arten: [4, 4, 4, 4, 4], loesungen: [[0, 1, 2, 3], [0, 3, 2, 1]].map((l) => l.map(wo)), satz: `${vorn} □ □ □ □${hinten ? ` ${hinten}` : ''}.`,
          fallen: folge.map((k) => (k < 4 ? '' : i % 2 ? `Schau dir die Karte «${falle}» an. «${b}» verbindet schon. Braucht es danach ein Komma?` : `Schau dir die Karte «${falle}» an. Passt ihr Komma zu dem, was danach kommt?`)),
          feldTipps: ['Auf die erste Karte folgt gleich der nächste Teil. Was muss dazwischen stehen?', ...[1, 2, 3].map(() => `Lies deinen Satz laut. Zwischen welchen Teilen steht «${b}»?`)] } }
    }
    const spiel: SpracheSpiel = { art: 'sFall', satz: `${vorn} □${hinten ? ` ${hinten}` : ''}.`, grund: [''], ohneGrund: true, richtig: [`${g.slice(0, -1).join(', ')} ${b} ${g.at(-1)}`], umstellen: { vorn, verb: '', ...(hinten ? { hinten } : {}), aufzaehlung: { teile: g, binde: b } } }
    if (s === 2) return { ...roh, art: 'a2', frage: `Zähle auf: ${g.join(' / ')}. Brauche «${b}» und setze die Kommas.`, spiel, schritte: () => reihenKarten(x) }
    return { ...roh, art: 'a3', frage: `«${g.map((y) => `${vorn} ${y}${hinten ? ` ${hinten}` : ''}.`).join(' ')}» Mache daraus einen einzigen Satz mit «${b}».`, spiel, schritte: () => [sammelKarte(x), ...reihenKarten(x)] }
  })
}

const ERZEUGER: Record<string, (s: Schwierigkeit) => Roh[]> = { 'komma1-setzen': setzen, 'komma1-anzahl': anzahl, 'komma1-und': vorUnd, 'komma1-schreiben': schreiben }
export const KOMMA_VORLAGEN = Object.keys(ERZEUGER)
export const KOMMA_NAMEN: Record<string, string> = { 'komma1-setzen': 'Kommas in Aufzählungen setzen', 'komma1-anzahl': 'Wie viele Kommas fehlen?', 'komma1-und': 'Komma vor «und»?', 'komma1-schreiben': 'Eine Aufzählung schreiben' }
/** Alle Aufgaben einer Vorlage */
export const kommaAufgaben = (vorlage: string): Aufgabe[] => sprachAufgaben(vorlage, 'd7', Number(vorlage[5]) as Aufgabe['stufe'], ERZEUGER[vorlage])
