/*
  «Wortschatz und Wortbildung», Level 6: Zwei Bedeutungen und Redewendungen (docs/WORTSCHATZ-STUFE-6.md).
  Jedes Wort und jede Redewendung ist von Hand ausgewählt. Falsche Antworten passen nie auch in den Satz.
*/
import type { ErkBild } from './erklaerungKarte'
import { gross, wahlKarte, zeilen } from './faelle2'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { bild, ohneUmlaut, satzMit, tippListe, UMLAUTTIPP } from './wortschatz4'

const und = (l: string[]) => `${l.slice(0, -1).join(', ')} und ${l.at(-1)}`
/** Satz mit Punkten statt der Lücke */
const punkte = (t: string) => t.replace(/□\.?/, '…')

/* ---------- 1. Was ist hier gemeint? ---------- */
/** Wort | zwei Bedeutungen | zwei falsche | je ein Satz; Wort, das hilft; zwei andere Wörter */
const GEMEINT = [`
Bank|etwas zum Sitzen|ein Haus für Geld|ein Tisch|ein Garten|Oma sitzt auf der Bank.;sitzt;Oma der|Papa holt bei der Bank Geld.;Geld;Papa bei
Maus|ein kleines Tier|ein Gerät für den Computer|ein Stück Käse|ein Bildschirm|Die Maus frisst den Käse.;frisst;Die den|Ich klicke mit der Maus.;klicke;Ich mit
Hahn|ein Tier auf dem Bauernhof|etwas am Waschbecken|ein Ei|ein Becher|Der Hahn kräht am Morgen.;kräht;Der am|Aus dem Hahn tropft Wasser.;tropft;Aus dem
Schlange|ein Tier ohne Beine|eine Reihe von Leuten|ein langes Seil|eine Kasse|Die Schlange schluckt einen Frosch.;schluckt;Die einen|Vor dem Kino warten wir in der Schlange.;warten;wir der
Ball|etwas zum Spielen|ein Fest zum Tanzen|ein Tor|ein Kleid|Tim wirft den Ball in den Korb.;wirft;Tim in|Die Prinzessin tanzt auf dem Ball.;tanzt;auf dem
Blatt|ein Teil vom Baum|ein Stück Papier|ein Ast|ein Stift|Im Herbst fällt das Blatt auf den Boden.;Herbst;das den|Ich schreibe auf das Blatt.;schreibe;Ich das
Decke|etwas Warmes zum Schlafen|der oberste Teil vom Zimmer|ein Kissen|ein Fussboden|In der Nacht liegt Mia unter der Decke.;Nacht;Mia der|Papa streicht die Decke mit weisser Farbe.;Farbe;Papa die
Strauss|ein grosser Vogel|Blumen zum Verschenken|eine Feder|ein Topf|Der Strauss rennt schnell durch den Zoo.;rennt;Der den|Oma stellt den Strauss in die Vase.;Vase;Oma den
Fliege|ein kleines Tier mit Flügeln|etwas für den Hals|ein Hut|ein Netz|Die Fliege summt am Fenster.;summt;Die am|Papa bindet zum Anzug eine Fliege um.;Anzug;Papa eine
Note|eine Zahl im Zeugnis|ein Zeichen für einen Ton|ein Heft|ein Klavier|In Mathe bekomme ich eine gute Note.;Mathe;ich eine|Ich singe die erste Note sehr hoch.;singe;Ich die
Nagel|ein Teil vom Finger|ein spitzes Stück Metall|ein Hammer|ein Ring|Mia schneidet den Nagel am Daumen.;Daumen;Mia den|Ben schlägt den Nagel in die Wand.;Wand;Ben den
Drachen|ein Tier aus dem Märchen|ein Spielzeug für den Wind|ein Ritter|ein Vogel|Die Heldin kämpft gegen den Drachen.;kämpft;Die den|Im Herbst lasse ich den Drachen steigen.;steigen;ich den`, `
Schloss|etwas zum Abschliessen|ein Haus für Könige|eine Tür|ein Schlüssel|Das Schloss klemmt schon wieder.;klemmt;Das schon|Im Schloss wohnte früher eine Königin.;Königin;Im früher
Mutter|eine Frau mit Kindern|ein Teil für eine Schraube|eine Zange|ein Grossvater|Die Mutter liest ihrem Sohn vor.;Sohn;Die vor|Die Mutter ist locker, das Rad fällt ab.;Rad;Die ist
Bremse|ein Tier, das sticht|ein Teil zum Anhalten|eine Klingel|ein Pferd|Die Bremse hat mich am Arm gestochen.;gestochen;Die hat|Die Bremse quietscht am Velo.;Velo;Die am
Gericht|etwas zum Essen|ein Ort mit einem Richter|ein Kochbuch|ein Gefängnis|Dieses Gericht schmeckt mir sehr.;schmeckt;Dieses sehr|Der Dieb muss vor Gericht.;Dieb;Der vor
Schimmel|ein weisses Pferd|ein Belag auf altem Essen|ein Stall|ein frisches Brot|Der Schimmel trabt über die Wiese.;trabt;Der die|Am alten Käse ist Schimmel.;Käse;Am ist
Zug|ein Fahrzeug auf Schienen|das Verschieben einer Figur|ein Bahnhof|ein König|Der Zug hat zehn Minuten Verspätung.;Verspätung;Der zehn|Beim Schach überlegt Lea den nächsten Zug.;Schach;Lea den
Stock|ein Stück Holz|ein Teil vom Haus|ein Baum|ein Lift|Opa stützt sich auf den Stock.;stützt;Opa den|Tims Wohnung ist im dritten Stock.;Wohnung;ist im
Strom|Energie für Geräte|ein sehr breiter Fluss|eine Lampe|ein Meer|Ohne Strom läuft der Fernseher nicht.;Fernseher;Ohne nicht|Viele Schiffe fahren auf dem Strom.;Schiffe;Viele dem
Schalter|ein Knopf für Geräte|ein Platz, an dem man bedient wird|ein Kabel|ein Brief|Drücke den Schalter, dann geht das Licht an.;Licht;den dann|Am Schalter kaufen wir ein Billett.;Billett;Am wir
Absatz|ein Teil vom Schuh|ein Teil von einem Text|ein Buchstabe|eine Socke|An ihrem Stiefel ist der Absatz abgebrochen.;Stiefel;ist der|Lies bitte den letzten Absatz vor.;Lies;bitte den
Linse|etwas für die Suppe|ein Glas in einem Gerät|ein Löffel|ein Foto|Auf dem Teller liegt noch eine Linse.;Teller;dem noch|Die Linse der Kamera ist schmutzig.;Kamera;Die ist
Läufer|ein Sportler|ein langer, schmaler Teppich|eine Stoppuhr|eine Treppe|Der Läufer erreicht müde das Ziel.;Ziel;Der das|Der Läufer im Gang ist voller Staub.;Staub;Der ist`, `
zieht|Sie wechselt den Wohnort.|Sie bewegt etwas zu sich.|Sie macht einen Ausflug.|Sie wartet auf den Zug.|Tina zieht im Sommer nach Bern.;Bern;Tina im|Tina zieht fest am Seil.;Seil;Tina am
hält|Er bleibt stehen.|Er hat etwas in der Hand.|Er fährt weiter.|Er schläft ein.|Der Fahrer hält an der roten Ampel.;Ampel;Der an|Der Fahrer hält eine Tasse Tee.;Tasse;Der eine
trifft|Sie begegnet jemandem.|Ihr Wurf geht ins Ziel.|Sie streitet mit jemandem.|Sie verliert den Ball.|Mia trifft im Bus ihre Freundin.;Freundin;Mia im|Mia trifft den Korb mit jedem Ball.;Korb;Mia jedem
schlägt|Er gewinnt gegen jemanden.|Er rührt etwas ganz schnell.|Er verliert das Spiel.|Er kauft etwas ein.|Tom schlägt den Meister im Schach.;Schach;Tom den|Tom schlägt den Rahm steif.;Rahm;Tom den
läuft|Er wird gerade gezeigt.|Er ist zu Fuss unterwegs.|Er ist ausverkauft.|Er fährt mit dem Velo.|Der Film läuft seit acht Uhr.;Film;Der seit|Der Bub läuft über die Wiese.;Wiese;Der die
geht|Sie funktioniert.|Sie ist zu Fuss unterwegs.|Sie ist verloren.|Sie ist neu.|Die Uhr geht endlich wieder.;Uhr;Die endlich|Die Frau geht langsam nach Hause.;Hause;Die langsam
brennt|Sie tut weh.|Sie hat eine Flamme.|Sie ist nass.|Sie ist zerbrochen.|Die Wunde am Knie brennt.;Wunde;Die am|Die Kerze brennt auf dem Tisch.;Kerze;Die auf
scheint|Sie gibt Licht.|Sie sieht so aus.|Sie schläft schon.|Sie geht unter.|Die Sonne scheint heute hell.;Sonne;Die heute|Die Frau scheint heute müde zu sein.;müde;Die heute
fällt|Er wird kleiner.|Er kommt vom Himmel.|Er wird grösser.|Er hört auf.|Der Preis fällt auf fünf Franken.;Preis;Der auf|Der Regen fällt auf das Dach.;Regen;Der das
passt|Er hat die richtige Form.|Er spielt den Ball weiter.|Er ist zu gross.|Er schiesst ein Tor.|Der Schlüssel passt genau ins Schloss.;Schloss;Der genau|Der Stürmer passt schnell zu Tim.;Stürmer;Der zu
schneidet|Sie macht ein lustiges Gesicht.|Sie teilt etwas mit dem Messer.|Sie lacht laut.|Sie backt etwas.|Nora schneidet gern Grimassen.;Grimassen;Nora gern|Nora schneidet das Brot für alle.;Brot;Nora für
führt|Er ist im Spiel vorne.|Er zeigt jemandem den Weg.|Er hat aufgegeben.|Er kommt zu spät.|Luca führt mit zwei Punkten.;Punkten;Luca mit|Luca führt die Gäste durch das Museum.;Gäste;Luca das`]
const GEMEINT_HINWEISE: Roh['hinweise'] = ['Das Wort hat zwei Bedeutungen. Welche kennst du?', 'Lies den ganzen Satz. Setze jede Bedeutung ein und prüfe, ob es Sinn macht.', 'Ein Beispiel mit anderen Wörtern: «Die Birne ist reif» meint die Frucht. «Die Birne leuchtet» meint die Lampe.']
function gemeint(s: Schwierigkeit): Roh[] {
  return zeilen(GEMEINT[s - 1]).flatMap((z) => {
    const [wort, b0, b1, f0, f1, ...saetze] = z.split('|'), beide = [b0, b1]
    return saetze.map((x, nr): Roh => {
      const [satz, hilfe, zwei] = x.split(';'), r = beide[nr], anders = beide[1 - nr], falsch = `So etwas bedeutet «${wort}» nie. Im Satz hilft dir «${hilfe}».`
      const zweige = (an: boolean): ErkBild => ({ art: 'zweige', satz, wort, hilfe, beide, nr, an })
      return {
        art: `a${s}`, frage: `«${satz}» Was ist hier mit «${wort}» gemeint?`, weg: `Hier ist gemeint: ${r}${r.endsWith('.') ? '' : '.'}`,
        wahl: [{ text: r, feedback: '' }, { text: anders, feedback: `Das kann «${wort}» auch bedeuten. Im Satz steht aber «${hilfe}».` }, { text: f0, feedback: falsch }, { text: f1, feedback: falsch }],
        hinweise: GEMEINT_HINWEISE,
        schritte: () => [
          wahlKarte('Ein Wort hilft', `«${gross(wort)}» hat zwei Bedeutungen. Welches Wort im Satz hilft dir am meisten?`, zweige(false), [hilfe, ...zwei.split(' ')].sort(), hilfe, 'Welches Wort zeigt, worum es im Satz geht?', `«${hilfe}» hilft dir.`),
          wahlKarte('Die Bedeutung', `Welche Bedeutung passt zu «${hilfe}»?`, zweige(true), beide, r, `Setze die Bedeutung in den Satz ein. Passt sie zu «${hilfe}»?`, `Hier ist gemeint: ${r}${r.endsWith('.') ? '' : '.'}`),
        ],
      }
    })
  })
}

/* ---------- 2. Ein Wort für zwei Sätze ---------- */
/** Satz 1 | Satz 2 | Wort | passt nur in Satz 1 | passt nur in Satz 2 */
const BEIDE = [`
Der □ kräht auf dem Mist.|Aus dem □ tropft Wasser.|Hahn|Vogel|Eimer,Schlauch
Auf der □ im Park sitzt Oma.|Bei der □ holt Papa Geld.|Bank|Wiese,Mauer|Post
Die □ kriecht durch das Gras.|Vor der Kasse steht eine lange □.|Schlange|Raupe|Reihe,Theke
Der □ rollt ins Tor.|Die Prinzessin tanzt den ganzen Abend auf dem □.|Ball|Puck,Apfel|Fest
Im Herbst fällt das □ vom Baum.|Ich schreibe einen Satz auf das □.|Blatt|Obst|Papier,Plakat
Der □ fährt nach Bern.|Beim Schach mache ich einen klugen □.|Zug|Bus,Lastwagen|Plan
Im Bett liegt eine warme □.|Die Lampe hängt an der □.|Decke|Katze,Bettflasche|Wand
Im Stall frisst das □ Heu.|In der Turnhalle springen wir über das □.|Pferd|Kalb,Schaf|Seil
Für das Bild schlage ich einen □ in die Wand.|Der □ an meinem Finger ist zu lang.|Nagel|Haken|Handschuh,Verband
Im Zoo steht der □ auf langen Beinen.|Zum Geburtstag bekommt Mama einen □ Rosen.|Strauss|Storch,Flamingo|Korb
Der König wohnt im □.|Der Schlüssel steckt im □.|Schloss|Palast,Turm|Auto
In der Schule bekomme ich eine gute □.|Die erste □ im Lied ist hoch.|Note|Idee,Antwort|Stimme
Der Vogel verliert eine □.|Im Kugelschreiber ist eine □ kaputt.|Feder|Kralle|Schraube,Mine
Zum Anzug trägt Papa eine □ am Hals.|Am Fenster summt eine □.|Fliege|Krawatte,Kette|Mücke
Auf der □ suche ich den Weg nach Bern.|Beim Jassen lege ich eine □ auf den Tisch.|Karte|Tafel,Strasse|Hand
Ben schiesst das erste □ für unsere Mannschaft.|Das Auto fährt durch das □ in den Hof.|Tor|Goal|Dorf,Feld
Die Spinne sitzt in ihrem □.|Der Fischer fängt die Fische mit dem □.|Netz|Versteck,Loch|Boot
Die Lehrerin schreibt an die □.|Ben isst eine ganze □ Schokolade.|Tafel|Wand|Schachtel,Packung
Mia trägt eine goldene □ am Hals.|Am Velo ist die □ kaputt.|Kette|Brosche|Bremse,Klingel
Ich lese die letzte □ im Buch.|Ich liege im Bett auf der rechten □.|Seite|Zeile,Geschichte|Schulter
Vom Wandern habe ich am Fuss eine □.|Das Kind macht eine □ aus Seife.|Blase|Wunde,Schramme|Figur
Der Vogel hat sich den □ gebrochen.|Die Musikerin spielt auf dem □.|Flügel|Fuss,Schnabel|Klavier
Mathe ist mein liebstes □.|Im Schrank habe ich ein eigenes □.|Fach|Hobby|Tablar,Regal
Die □ trägt ihr Haus auf dem Rücken.|Beim Bäcker kaufe ich eine süsse □ mit Zimt.|Schnecke|Schildkröte|Torte,Waffel`, `
Die □ frisst Käse.|Am Computer klicke ich mit der □.|Maus|Ratte|Taste
Das Kind ruft nach seiner □.|Auf die Schraube gehört eine □.|Mutter|Oma,Schwester,Tante|Scheibe
In der Suppe schwimmt eine braune □.|Die Kamera hat eine neue □.|Linse|Bohne|Batterie
Ich schneide eine □ Brot ab.|Der Ball hat die □ am Fenster zerbrochen.|Scheibe|Schnitte|Lampe
Die □ vom Baum steckt tief in der Erde.|Der Zahnarzt behandelt die □ von einem Zahn.|Wurzel|Knolle|Krone
Im Wald fällt eine □ von der Tanne.|Ich nähe den Knopf mit □ und Faden an.|Nadel|Flocke|Schere
Eine □ sticht das Pferd.|Die □ am Velo quietscht.|Bremse|Wespe,Mücke,Biene|Kette,Klingel
Im Theater spielt Lea die wichtigste □.|Im Turnen mache ich auf der Matte eine □.|Rolle|Person,Hexe|Übung,Brücke
Am Meer wirft mich eine □ um.|Der Coiffeur macht eine □ in Mias Haar.|Welle|Flut|Locke,Strähne
Spaghetti sind mein liebstes □.|Der Richter arbeitet am □.|Gericht|Essen,Menü|Pult
Opa geht mit einem □ spazieren.|Unsere Wohnung liegt im zweiten □.|Stock|Hund,Schirm|Stockwerk,Haus
Der □ singt im Kirschbaum.|Der □ gibt den Fans ein Autogramm.|Star|Vogel,Fink,Spatz|Sänger,Fussballer
Der Reiter sitzt auf einem weissen □.|Das Brot ist alt und voller □.|Schimmel|Pferd|Krümel
Der Ritter kämpft gegen einen □.|Im Herbst lasse ich einen □ steigen.|Drachen|Riesen,Löwen|Ballon
Mit dem □ mache ich das Licht aus.|Am □ der Post kaufe ich Briefmarken.|Schalter|Knopf|Automaten
Das Elektroauto braucht □.|Der Rhein ist ein breiter □.|Strom|Energie|Fluss
Der schnellste □ gewinnt das Rennen.|Im Gang liegt ein langer □ auf dem Boden.|Läufer|Fahrer,Sportler|Teppich
Am Schuh ist der □ abgebrochen.|Nach dem dritten Satz beginnt im Text ein neuer □.|Absatz|Verschluss|Abschnitt,Teil
Das Klavier macht einen tiefen □.|Aus □ forme ich eine Vase.|Ton|Klang|Lehm
An der Grenze zeige ich meinen □.|Wir fahren über den □ ins Tessin.|Pass|Ausweis|Berg,Gotthard
Mit dem □ ordne ich meine Haare.|Auf dem Kopf hat der Hahn einen roten □.|Kamm|Föhn|Fleck
Ich esse den Apfel mit der □.|Auf dem Tisch steht eine □ mit Früchten.|Schale|Haut,Hand|Schüssel,Platte
Die □ dreht sich um die Sonne.|Im Garten pflanze ich Blumen in die □.|Erde|Venus|Wiese
Der Stier hat nur noch ein □.|Der Musiker bläst ins □.|Horn|Auge,Ohr|Alphorn,Saxofon`, `
Der König trägt eine □.|Der Zahnarzt setzt eine □ ein.|Krone|Kette,Perücke|Füllung,Brücke
Über den Fluss führt eine □.|Im Turnen biege ich den Rücken und mache eine □.|Brücke|Strasse|Übung
Ich stecke den Brief in den □.|Auf das heisse Knie kommt ein kalter □.|Umschlag|Briefkasten|Lappen,Wickel
An der alten Velokette ist überall □.|Die Würste braten auf dem □.|Rost|Öl,Dreck,Schmutz|Grill,Herd
Im Ring kämpft der □.|Unser Hund ist ein □.|Boxer|Kämpfer,Ringer|Dackel,Pudel
Der □ melkt die Kühe.|Beim Schach ist der □ die kleinste Figur.|Bauer|Senn,Knecht|Turm,Springer
Im dritten □ fährt das Auto schneller.|Die Jacken hängen draussen im □.|Gang|Tunnel|Flur,Korridor
Auf dem Hügel steht eine kleine □.|Am Dorffest spielt die □ Musik.|Kapelle|Kirche,Hütte|Band,Gruppe
Der Bleistift hat eine weiche □.|Die Arbeiter holen Gold aus der □.|Mine|Spitze|Grube,Höhle
Ich schiebe den □ an der Tür zu.|In der Pause esse ich einen □ aus Nüssen und Honig.|Riegel|Vorhang|Kuchen
Die Katze bekommt ihr □.|Meine Winterjacke hat ein warmes □.|Futter|Fressen,Essen|Fell,Innenfutter
Müde lege ich mich ins □.|Nach dem Regen tritt der Bach über sein □.|Bett|Gras|Ufer
Der Jäger schiesst mit Pfeil und □.|Die Geigerin streicht mit dem □ über die Saiten.|Bogen|Köcher|Finger
Der Sänger hat eine schöne □.|Bei der Wahl hat jeder eine □.|Stimme|Frisur|Meinung
Ich hänge die Socken mit einer □ auf.|Rechne zuerst aus, was in der □ steht.|Klammer|Schnur|Aufgabe
Auf die Wunde klebe ich ein □.|Die Strasse in der Altstadt hat ein □ aus Steinen.|Pflaster|Klebeband|Mosaik,Muster
Der □ schwimmt im Meer.|Beim Zelten schlage ich einen □ in den Boden.|Hering|Fisch,Hai|Nagel,Pflock
In der Kirsche steckt ein □.|Der innerste Teil der Erde heisst □.|Kern|Wurm,Stein|Mittelpunkt,Zentrum
Im Hallenbad springe ich ins □.|Der Musiker schlägt zwei □ aus Metall zusammen.|Becken|Wasser|Teller
Ich strecke dir die □ heraus.|Unter den Schuhbändeln liegt die □ vom Schuh.|Zunge|Hand|Lasche
Das linke □ tut mir weh.|Mit dem Würfel habe ich nur ein □ gewürfelt.|Auge|Ohr,Knie,Bein|Pünktchen
Ich schreibe die Zahlen auf einen □.|Wir wohnen in einem hohen □ mit zwanzig Wohnungen.|Block|Zettel|Haus,Turm
Der Dieb sitzt im Gefängnis in seiner □.|Unter dem Mikroskop sehe ich eine □ von der Zwiebel.|Zelle|Ecke|Haut,Schicht
Im Ofen bäckt ein □ mit Käse.|Vor dem Stadion gibt es einen □ von Fans.|Auflauf|Kuchen,Toast|Haufen,Stau`]
const BEIDE_HINWEISE: Roh['hinweise'] = ['Beginne mit dem Satz, der dir leichter fällt.', 'Setze dein Wort auch in den anderen Satz ein. Es muss in beide passen.', 'Ein Beispiel mit anderen Wörtern: Die Birne hängt am Baum. Die Birne leuchtet in der Lampe.']
function einWort(s: Schwierigkeit): Roh[] {
  return zeilen(BEIDE[s - 1]).map((z): Roh => {
    const [s1, s2, r, a, b] = z.split('|'), nur1 = a.split(','), nur2 = b.split(',')
    const zwei = (beide: boolean): ErkBild => ({ art: 'zweisatz', saetze: [s1.split('□') as [string, string], s2.split('□') as [string, string]], wort: r, beide })
    const weg = `${satzMit(s1, r)} ${satzMit(s2, r)}`
    const schritte = () => [
      wahlKarte('Der erste Satz', 'Welche Wörter passen in den ersten Satz?', zwei(false), [und([r, nur1[0]].sort()), und([nur1[0], nur2[0]].sort()), und([r, nur2[0]].sort())].sort(), und([r, nur1[0]].sort()), 'Setze jedes Wort in den ersten Satz ein. Beide müssen passen.', 'Diese zwei Wörter passen in den ersten Satz.'),
      wahlKarte('Der zweite Satz', 'Welches davon passt auch in den zweiten Satz?', zwei(true), [r, nur1[0]].sort(), r, `Lies: «${satzMit(s2, nur1[0])}» Macht das Sinn?`, weg),
    ]
    if (s === 1) return {
      art: 'b1', frage: `«${punkte(s1)}» «${punkte(s2)}» Welches Wort passt in beide Sätze?`, weg,
      wahl: [{ text: r, feedback: '' }, ...nur1.map((w) => ({ text: w, feedback: `Das passt in den ersten Satz. Lies auch den zweiten: «${satzMit(s2, w)}»` })), ...nur2.map((w) => ({ text: w, feedback: `Das passt in den zweiten Satz. Lies auch den ersten: «${satzMit(s1, w)}»` }))],
      hinweise: BEIDE_HINWEISE, schritte,
    }
    return {
      art: `b${s}`, frage: 'In beide Sätze gehört das gleiche Wort. Schreibe es in die Lücke.', weg,
      spiel: { art: 'sFall', satz: `${s1}\n${s2.replace('□', '■')}`, grund: [r], ohneGrund: true, richtig: [r], genau: true, eigen: ['Prüfe dein Wort in beiden Sätzen. Es muss in beide passen.'],
        verb: [tippListe([r], [...nur1.map((w): [string, string] => [w, `«${w}» passt nur in den ersten Satz. Lies den zweiten noch einmal.`]), ...nur2.map((w): [string, string] => [w, `«${w}» passt nur in den zweiten Satz. Lies den ersten noch einmal.`]), [ohneUmlaut(r), UMLAUTTIPP]])] },
      hinweise: BEIDE_HINWEISE, schritte,
    }
  })
}

/* ---------- 3. Was bedeutet das? ---------- */
/** Redewendung | Bedeutung | wörtlich genommen | zwei falsche | Geschichte dazu | was dort stimmt | zwei falsche */
const REDE = [`
Mia sagt: «Ich habe die Nase voll.»|Mir reicht es.|Ich bin erkältet.|Ich habe Hunger.|Es riecht gut.|Mia wartet seit einer Stunde auf den Bus.|Mia ist verärgert.|Mia ist stolz.|Mia freut sich.
Paul hat Schwein gehabt.|Er hatte Glück.|Er hat ein Tier gekauft.|Er hat viel gegessen.|Er war schmutzig.|Paul stürzt mit dem Velo und verletzt sich nicht.|Es ging gut aus.|Es ging schlecht aus.|Paul ist im Spital.
Nina hat einen Vogel.|Sie hat verrückte Ideen.|Sie hat ein Haustier.|Sie kann gut singen.|Sie ist sehr leicht.|Nina will im Winter im See baden.|Die Idee ist seltsam.|Die Idee ist langweilig.|Die Idee ist alt.
Lea hat Schmetterlinge im Bauch.|Sie ist verliebt.|Sie hat Insekten gegessen.|Sie hat Hunger.|Sie ist krank.|Lea sitzt neben dem Buben, den sie sehr mag.|Sie ist aufgeregt.|Sie ist wütend.|Sie langweilt sich.
Der Test war ein Kinderspiel.|Er war sehr leicht.|Er war ein Spiel für Kinder.|Er war sehr lang.|Er war lustig.|Niemand in der Klasse hat einen Fehler gemacht.|Alle konnten es.|Niemand konnte es.|Alle waren krank.
Die Lehrerin drückt ein Auge zu.|Sie ist nicht so streng.|Ihr tut das Auge weh.|Sie ist müde.|Sie zielt genau.|Tim kommt zwei Minuten zu spät und bekommt keine Strafe.|Tim hat Glück.|Tim hat Ärger.|Tim ist zu früh.
Papa ist mit dem linken Fuss aufgestanden.|Er hat schlechte Laune.|Er hat sich den Fuss verletzt.|Er ist früh aufgestanden.|Er kann gut tanzen.|Papa schimpft schon beim Frühstück.|Er ist mürrisch.|Er ist fröhlich.|Er ist stolz.
Jan hat einen Bärenhunger.|Er möchte sehr viel essen.|Er möchte einen Bären essen.|Er mag Tiere.|Er hat Angst.|Jan isst vier Teller Spaghetti.|Er isst viel.|Er isst wenig.|Er isst nichts.
Es regnet in Strömen.|Es regnet sehr stark.|Der Fluss ist voll Wasser.|Es regnet nur ein wenig.|Es schneit.|Nach einer Minute sind alle ganz nass.|Das Wetter ist schlecht.|Das Wetter ist schön.|Es ist sehr heiss.
Sara platzt vor Neugier.|Sie will etwas unbedingt wissen.|Sie geht kaputt.|Sie hat zu viel gegessen.|Sie ist sehr wütend.|Sara sieht ein grosses Paket mit ihrem Namen.|Sie ist gespannt.|Sie ist traurig.|Sie ist gelangweilt.
Leo hat zwei linke Hände.|Er ist ungeschickt.|Er hat keine rechte Hand.|Er schreibt mit links.|Er ist sehr stark.|Leo baut ein Regal, und es fällt zusammen.|Es gelingt ihm nicht.|Es gelingt ihm gut.|Er ist schon fertig.
Das Velo kostet ein Vermögen.|Es ist sehr teuer.|Es gehört einem reichen Mann.|Es ist gratis.|Es ist kaputt.|Lea müsste dafür drei Jahre lang sparen.|Leas Geld reicht nicht.|Leas Geld reicht gut.|Lea will kein Velo.
Tom ist ein Angsthase.|Er fürchtet sich schnell.|Er ist ein Tier.|Er kann schnell rennen.|Er isst gern Rüebli.|Tom geht nie allein in den Keller.|Er hat Angst.|Er ist mutig.|Er ist faul.
Emma hat einen grünen Daumen.|Ihre Pflanzen wachsen gut.|Sie hat Farbe an der Hand.|Sie ist krank.|Sie malt gern.|Bei Emma blühen alle Blumen.|Sie sorgt gut für die Blumen.|Sie vergisst das Giessen.|Sie kauft nie Blumen.
Der Bruder ist eine Schlafmütze.|Er ist langsam und verschlafen.|Er trägt etwas auf dem Kopf.|Er friert.|Er kann nicht schlafen.|Um elf Uhr liegt er noch im Bett.|Er ist müde.|Er ist wach.|Er ist fleissig.
Nora hat den Faden verloren.|Sie weiss nicht mehr weiter.|Sie findet ihr Nähzeug nicht.|Sie hat sich verlaufen.|Sie ist eingeschlafen.|Nora hält einen Vortrag und stockt plötzlich.|Sie hat etwas vergessen.|Sie ist fertig.|Sie spricht zu laut.
Max ist ins Fettnäpfchen getreten.|Er hat etwas Peinliches gesagt.|Er hat schmutzige Schuhe.|Er hat gut gekocht.|Er ist ausgerutscht.|Max schimpft über die Suppe, und der Koch steht hinter ihm.|Das ist ihm peinlich.|Das freut ihn.|Das merkt niemand.
Rita hat lange Finger.|Sie stiehlt.|Sie hat grosse Hände.|Sie spielt gut Klavier.|Sie zeigt auf jemanden.|Rita steckt im Laden heimlich eine Schokolade ein.|Das ist verboten.|Das ist erlaubt.|Das ist nett.
Das Wetter ist Kurt wurst.|Es ist ihm egal.|Er isst gern Cervelat.|Es macht ihn wütend.|Es freut ihn.|Kurt geht bei Sonne und bei Regen spazieren.|Beides ist ihm recht.|Er mag nur Sonne.|Er bleibt immer daheim.
Oma hat alle Hände voll zu tun.|Sie hat viel Arbeit.|Sie trägt volle Taschen.|Sie hat frei.|Sie wäscht sich die Hände.|Oma kocht, putzt und hütet fünf Kinder.|Sie hat keine Zeit.|Sie hat viel Zeit.|Sie ist allein.
Pia macht ein langes Gesicht.|Sie ist enttäuscht.|Sie hat einen grossen Kopf.|Sie streckt die Zunge heraus.|Sie lacht laut.|Pia will ins Kino, aber es ist geschlossen.|Sie ist traurig.|Sie ist froh.|Sie ist stolz.
Bens Antwort trifft ins Schwarze.|Sie ist genau richtig.|Sie ist mit schwarzer Farbe geschrieben.|Sie ist unfreundlich.|Sie ist zu kurz.|Nur Ben löst das schwierige Rätsel.|Ben hat recht.|Ben irrt sich.|Ben schweigt.
Elif schwebt auf Wolke sieben.|Sie ist sehr glücklich.|Sie sitzt im Flugzeug.|Sie ist müde.|Sie hat Angst vor der Höhe.|Elif ist frisch verliebt.|Alles fühlt sich schön an.|Alles ist langweilig.|Elif ist einsam.
Luca hat Tomaten auf den Augen.|Er übersieht etwas.|Er hat Gemüse im Gesicht.|Er hat rote Augen.|Er kocht gern.|Luca sucht den Schlüssel, und dieser liegt vor ihm auf dem Tisch.|Er sieht ihn nicht.|Er findet ihn sofort.|Er versteckt ihn.`, `
Tim macht aus einer Mücke einen Elefanten.|Er übertreibt.|Er kann zaubern.|Er mag Tiere.|Er zeichnet gern.|Tim hat einen kleinen Kratzer und ruft: «Ich brauche einen Arzt!»|Es ist nicht schlimm.|Es ist sehr schlimm.|Tim ist ganz gesund.
Paul wirft sein Geld zum Fenster hinaus.|Er gibt zu viel Geld aus.|Er lässt Münzen auf die Strasse fallen.|Er spart viel Geld.|Er schenkt es den Armen.|Paul kauft jede Woche drei neue Spiele.|Er kauft Unnötiges.|Er kauft nie etwas.|Er verkauft etwas.
Lea hat einen Frosch im Hals.|Sie ist heiser.|Sie hat ein Tier verschluckt.|Sie hat Hunger.|Sie lügt.|Lea muss vor dem Singen lange husten.|Ihre Stimme klingt rau.|Ihre Stimme klingt klar.|Sie singt schon.
Nico sitzt auf glühenden Kohlen.|Er wartet ungeduldig.|Er hat sich verbrannt.|Er ruht sich aus.|Er hat Fieber.|Nico schaut jede Minute auf die Uhr.|Er ist unruhig.|Er ist ruhig.|Er ist müde.
Sofia hat ein Brett vor dem Kopf.|Sie versteht es gerade nicht.|Sie hat sich den Kopf gestossen.|Sie baut etwas aus Holz.|Sie ist sehr klug.|Sofia liest die einfache Frage schon zum fünften Mal.|Es fällt ihr nichts ein.|Sie weiss es sofort.|Sie ist fertig.
Die ganze Klasse sitzt im gleichen Boot.|Alle haben das gleiche Problem.|Alle fahren über den See.|Alle streiten sich.|Alle haben frei.|Der Bus fährt nicht, und niemand kommt nach Hause.|Es betrifft alle.|Es betrifft nur ein Kind.|Es betrifft niemanden.
Ada nimmt kein Blatt vor den Mund.|Sie sagt offen, was sie denkt.|Sie isst keinen Salat.|Sie spricht sehr leise.|Sie sagt lieber nichts.|Ada sagt dem Trainer: «Das Training ist langweilig.»|Sie ist ehrlich.|Sie ist schüchtern.|Sie lügt.
Der Vater fällt aus allen Wolken.|Er ist völlig überrascht.|Er stürzt ab.|Er ist sehr müde.|Er ist sehr zufrieden.|Der Vater hört, dass sein Sohn seit Wochen die Schule schwänzt.|Er wusste nichts davon.|Er wusste es schon.|Es ist ihm egal.
Jana steckt den Kopf in den Sand.|Sie will das Problem nicht sehen.|Sie spielt am Strand.|Sie sucht etwas.|Sie löst das Problem.|Jana öffnet den Brief von der Schule nicht.|Sie drückt sich davor.|Sie freut sich darauf.|Sie hat ihn verloren.
Finn schlägt zwei Fliegen mit einer Klappe.|Er erledigt zwei Dinge auf einmal.|Er jagt Insekten.|Er braucht doppelt so lang.|Er macht zwei Fehler.|Finn fährt mit dem Velo zur Post und trainiert dabei.|Er spart Zeit.|Er verliert Zeit.|Er vergisst etwas.
Mila trägt ihr Herz auf der Zunge.|Sie erzählt allen, was sie fühlt.|Sie hat Schmerzen im Mund.|Sie behält alles für sich.|Sie isst etwas Süsses.|Mila erzählt sogar im Bus von ihrem Liebeskummer.|Alle wissen Bescheid.|Niemand weiss es.|Sie schweigt.
David wirft die Flinte ins Korn.|Er gibt auf.|Er versteckt eine Waffe.|Er geht auf die Jagd.|Er versucht es noch einmal.|David macht einen Fehler und will nie mehr Geige spielen.|Er hat keinen Mut mehr.|Er übt weiter.|Er ist sehr stolz.
Vera hat den Nagel auf den Kopf getroffen.|Sie hat es genau richtig gesagt.|Sie hat ein Bild aufgehängt.|Sie hat sich verletzt.|Sie hat sich geirrt.|Nach Veras Satz rufen alle: «Genau so ist es!»|Alle geben ihr recht.|Niemand glaubt ihr.|Alle lachen sie aus.
Rosa bekommt kalte Füsse.|Sie traut sich plötzlich nicht mehr.|Sie hat zu dünne Socken.|Sie ist krank.|Sie wird wütend.|Rosa steht auf dem Sprungbrett und geht wieder hinunter.|Sie hat Angst.|Sie ist gesprungen.|Sie ist mutig.
Karim geht in die Luft.|Er wird plötzlich sehr wütend.|Er fliegt mit einem Ballon.|Er freut sich.|Er geht spazieren.|Karims Schwester lässt sein Handy fallen, und er schreit sie an.|Er ist zornig.|Er ist froh.|Er ist müde.
Die Mannschaft hat die Nase vorn.|Sie führt.|Sie riecht etwas.|Sie verliert.|Sie hat Pause.|Nach zehn Minuten hat die Mannschaft schon drei Tore geschossen.|Sie spielt gut.|Sie spielt schlecht.|Sie spielt nicht.
Yannik hat Hummeln im Hintern.|Er kann nicht still sitzen.|Er wurde gestochen.|Er mag Honig.|Er schläft gleich ein.|Yannik steht im Unterricht alle zwei Minuten auf.|Er ist unruhig.|Er ist ruhig.|Er ist traurig.
Anna hat es faustdick hinter den Ohren.|Sie ist frecher, als man denkt.|Sie hat grosse Ohren.|Sie hört schlecht.|Sie ist sehr brav.|Anna schaut lieb, aber der Streich war von ihr.|Man täuscht sich in ihr.|Sie hat nichts getan.|Sie ist krank.
Moritz fällt mit der Tür ins Haus.|Er sagt sofort, was er will.|Er stolpert beim Eingang.|Er klopft höflich an.|Er redet lange vom Wetter.|Moritz grüsst nicht und fragt gleich: «Gibst du mir Geld?»|Er wartet nicht ab.|Er hat viel Zeit.|Er ist schüchtern.
Eva hat Haare auf den Zähnen.|Sie wehrt sich mit scharfen Worten.|Sie muss zum Zahnarzt.|Sie ist sehr scheu.|Sie isst zu schnell.|Eva gibt auch dem frechsten Buben eine freche Antwort.|Sie lässt sich nichts gefallen.|Sie hat Angst.|Sie sagt nichts.
Felix lebt auf grossem Fuss.|Er gibt viel Geld für sich aus.|Er trägt grosse Schuhe.|Er wohnt in einem kleinen Haus.|Er geht viel zu Fuss.|Felix hat drei Autos und isst jeden Abend im Restaurant.|Er lebt teuer.|Er lebt sparsam.|Er lebt allein im Wald.
Carla hat alles unter Dach und Fach.|Sie hat alles erledigt.|Sie räumt den Estrich auf.|Sie hat alles vergessen.|Sie fängt gerade erst an.|Carlas Reise ist gebucht, und der Koffer ist gepackt.|Alles ist bereit.|Vieles fehlt noch.|Die Reise fällt aus.
Samuel hat den Braten gerochen.|Er hat gemerkt, dass etwas nicht stimmt.|Er hat Hunger.|Er hat gut gekocht.|Er hat nichts bemerkt.|Seine Freunde flüstern, und Samuel ahnt den Streich.|Er passt auf.|Er merkt nichts.|Er schläft.
Lina tappt im Dunkeln.|Sie weiss noch nichts Genaues.|Sie sucht den Lichtschalter.|Sie hat Angst in der Nacht.|Sie kennt die Lösung schon.|Linas Velo ist weg, und niemand hat etwas gesehen.|Sie hat keine Spur.|Sie kennt den Dieb.|Sie hat es gefunden.`, `
Lea hat Ben einen Bären aufgebunden.|Sie hat ihm etwas Falsches erzählt.|Sie hat ihm etwas geschenkt.|Sie hat ihm Angst gemacht.|Sie hat ihm geholfen.|Lea sagt: «Morgen ist schulfrei.» Ben glaubt es, aber es stimmt nicht.|Ben wurde getäuscht.|Ben wurde gelobt.|Ben wurde geweckt.
Marco hat die Katze im Sack gekauft.|Er hat etwas gekauft, ohne es anzuschauen.|Er hat ein Haustier gekauft.|Er hat etwas sehr billig gekauft.|Er hat etwas gestohlen.|Marco bestellt ein Velo ohne Foto, und es ist viel zu klein.|Er hat es nicht geprüft.|Er hat es genau geprüft.|Er hat es verkauft.
Selina macht sich aus dem Staub.|Sie läuft heimlich weg.|Sie putzt das Zimmer.|Sie versteckt sich im Haus.|Sie entschuldigt sich.|Die Vase ist kaputt, und Selina ist plötzlich nicht mehr da.|Sie will keinen Ärger.|Sie will helfen.|Sie sucht etwas.
Die Ärztin hat Opa reinen Wein eingeschenkt.|Sie hat ihm die Wahrheit gesagt.|Sie hat ihm etwas zu trinken gegeben.|Sie hat ihm ein Kompliment gemacht.|Sie hat ihm etwas verschwiegen.|Die Ärztin sagt offen: «Das Knie wird nicht mehr ganz gesund.»|Sie ist ehrlich.|Sie lügt.|Sie macht einen Witz.
Jonas hat Öl ins Feuer gegossen.|Er hat den Streit schlimmer gemacht.|Er hat einen Brand gelegt.|Er hat den Streit beendet.|Er hat sich entschuldigt.|Zwei Kinder streiten, und Jonas ruft: «Lass dir das nicht gefallen!»|Der Streit wird lauter.|Der Streit hört auf.|Niemand streitet.
Klara hat das Kriegsbeil begraben.|Sie hat Frieden geschlossen.|Sie hat im Garten gearbeitet.|Sie hat einen Streit angefangen.|Sie hat etwas versteckt.|Klara gibt Nina nach dem Streit die Hand.|Sie sind wieder Freundinnen.|Sie streiten weiter.|Sie kennen sich nicht.
Simon ist auf dem Holzweg.|Er irrt sich.|Er geht im Wald spazieren.|Er hat recht.|Er kommt zu spät.|Simon meint, der Rhein sei ein Berg.|Das stimmt nicht.|Das stimmt.|Das weiss niemand.
Laura hat Emil im Stich gelassen.|Sie hat ihm nicht geholfen.|Sie hat ihn gestochen.|Sie hat ihn gerettet.|Sie hat ihn besucht.|Laura geht weg, und Emil muss das schwere Zelt allein abbauen.|Emil ist allein.|Emil bekommt Hilfe.|Emil hat frei.
Rafael setzt alles auf eine Karte.|Er riskiert alles auf einmal.|Er gewinnt beim Jassen.|Er schreibt eine Postkarte.|Er bleibt lieber vorsichtig.|Rafael gibt sein ganzes Geld für ein einziges Los aus.|Das ist gefährlich.|Das ist ganz sicher.|Das kostet nichts.
Greta hat den Kürzeren gezogen.|Sie hat verloren.|Sie hat eine kurze Hose angezogen.|Sie hat gewonnen.|Sie hat etwas zurückgegeben.|Greta und ihr Bruder wollen das letzte Glace. Er bekommt es.|Greta geht leer aus.|Greta bekommt mehr.|Beide bekommen gleich viel.
Omar macht gute Miene zum bösen Spiel.|Er zeigt seinen Ärger nicht.|Er spielt in einem Theater mit.|Er ärgert andere.|Er freut sich sehr.|Omar lächelt, obwohl ihn der Witz verletzt.|Niemand merkt es ihm an.|Er weint laut.|Er schimpft laut.
Petra hat Wind von der Party bekommen.|Sie hat davon erfahren.|Sie hat sich dort erkältet.|Sie hat sie selbst geplant.|Sie hat sie vergessen.|Die Party ist geheim, aber Petra weiss davon.|Jemand hat es ihr verraten.|Niemand hat geredet.|Petra weiss von nichts.
Hugo hat die Rechnung ohne den Wirt gemacht.|Er hat etwas Wichtiges nicht bedacht.|Er hat im Restaurant nicht bezahlt.|Er kann gut rechnen.|Er hat an alles gedacht.|Hugo plant ein Fest im Garten, aber die Eltern sagen Nein.|Der Plan geht schief.|Der Plan gelingt.|Das Fest ist schon vorbei.
Nele macht Nägel mit Köpfen.|Sie macht eine Sache richtig.|Sie arbeitet mit dem Hammer.|Sie macht nur die Hälfte.|Sie denkt noch lange nach.|Nele redet nicht nur vom Sport, sie meldet sich heute im Verein an.|Sie handelt.|Sie wartet ab.|Sie gibt auf.
Oskar lebt hinter dem Mond.|Er weiss nicht, was gerade los ist.|Er wohnt sehr weit weg.|Er träumt jede Nacht.|Er kennt alle Neuigkeiten.|Alle reden vom neuen Schulhaus, nur Oskar hat nie davon gehört.|Er ist schlecht informiert.|Er ist gut informiert.|Er hat das Schulhaus gebaut.
Ruth hat den Stier bei den Hörnern gepackt.|Sie ist eine schwierige Sache mutig angegangen.|Sie arbeitet auf dem Bauernhof.|Sie hat jemanden angegriffen.|Sie hat das Problem vergessen.|Ruth hat Angst vor dem Gespräch und geht trotzdem gleich hin.|Sie ist mutig.|Sie ist feige.|Sie ist faul.
Theo hat sich mit fremden Federn geschmückt.|Er hat fremde Arbeit als seine eigene gezeigt.|Er hat sich als Vogel verkleidet.|Er hat etwas Schönes gebastelt.|Er hat andere gelobt.|Theo sagt: «Das Bild ist von mir.» Aber Lia hat es gemalt.|Theo ist nicht ehrlich.|Theo ist ehrlich.|Theo hat das Bild gemalt.
Nadja hat mit Kanonen auf Spatzen geschossen.|Sie hat viel zu heftig reagiert.|Sie hat Vögel gejagt.|Sie hat gar nichts getan.|Sie hat ihr Ziel verfehlt.|Ein Kind lässt ein Papier fallen, und Nadja ruft die Polizei.|Das ist übertrieben.|Das ist normal.|Das ist zu wenig.
Urs hat das Handtuch geworfen.|Er hat aufgegeben.|Er hat im Bad aufgeräumt.|Er hat gewonnen.|Er hat eine Pause gemacht.|Urs hört mitten im Rennen auf und geht nach Hause.|Er macht nicht weiter.|Er rennt schneller.|Er macht gleich weiter.
Alina hat Bruno durch den Kakao gezogen.|Sie hat sich über ihn lustig gemacht.|Sie hat ihm ein Getränk gemacht.|Sie hat ihn verteidigt.|Sie hat ihn getröstet.|Alina macht Brunos Gang nach, und alle lachen.|Bruno wird verspottet.|Bruno wird gelobt.|Bruno wird gesucht.
Zoe hat Fabio einen Korb gegeben.|Sie hat Nein gesagt.|Sie hat ihm etwas geschenkt.|Sie hat Ja gesagt.|Sie ist mit ihm einkaufen gegangen.|Fabio fragt: «Tanzt du mit mir?» Zoe schüttelt den Kopf.|Zoe will nicht.|Zoe will gern.|Zoe tanzt schon mit ihm.
Peter hat den Teufel an die Wand gemalt.|Er hat nur vom Schlimmsten geredet.|Er hat das Haus verschmiert.|Er hat sich auf etwas gefreut.|Er hat eine Geschichte vorgelesen.|Vor der Reise sagt Peter: «Sicher werden wir alle krank.»|Er denkt an Schlechtes.|Er denkt an Gutes.|Er denkt an nichts.
Sonja lässt sich nicht in die Karten schauen.|Sie verrät ihren Plan nicht.|Sie jasst gern.|Sie erzählt alles.|Sie hat keinen Plan.|Alle fragen Sonja nach der Überraschung, und sie lächelt nur.|Sie sagt nichts.|Sie erzählt es.|Sie weiss nichts davon.
Kurt muss den Gürtel enger schnallen.|Er muss sparen.|Seine Hose ist zu weit.|Er muss sich beeilen.|Er darf viel Geld ausgeben.|Kurt verdient weniger und geht nicht mehr ins Restaurant.|Er hat wenig Geld.|Er hat viel Geld.|Er kocht nicht gern.`]
const REDE_HINWEISE: Roh['hinweise'] = ['Nimm den Satz nicht wörtlich. Es ist eine Redewendung.', 'Wann hast du diesen Satz schon gehört? Was war dort los?', 'Ein Beispiel mit anderen Wörtern: «Ich drücke dir die Daumen» heisst «Ich wünsche dir Glück».']
const wende = (vorne: string, hinten?: string): ErkBild => ({ art: 'wende', vorne, ...(hinten ? { hinten } : {}) })
function wasBedeutet(s: Schwierigkeit): Roh[] {
  return zeilen(REDE[s - 1]).map((z): Roh => {
    const [satz, r, woertlich, f1, f2, lage, stimmt, g1, g2] = z.split('|'), zitat = satz.endsWith('»') ? satz : `«${satz}»`, falsch = `Denke an diese Geschichte: ${lage}`
    return {
      art: `c${s}`, frage: `${zitat} Was bedeutet das?`, weg: `${zitat.slice(zitat.indexOf('«'))} bedeutet hier: ${r}`,
      wahl: [{ text: r, feedback: '' }, { text: woertlich, feedback: 'Eine Redewendung meint etwas anderes, als die Wörter sagen. Nimm sie nicht wörtlich.' }, { text: f1, feedback: falsch }, { text: f2, feedback: falsch }],
      hinweise: REDE_HINWEISE,
      schritte: () => [wahlKarte('Eine Geschichte dazu', 'Lies die Geschichte. Was stimmt?', wende(lage), [stimmt, g1, g2].sort(), stimmt, 'Stell dir vor, du bist dabei.', stimmt),
        wahlKarte('Die Bedeutung', 'Was bedeutet die Redewendung?', wende(satz, r), [r, woertlich, f1].sort(), r, falsch, `Gemeint ist: ${r}`)],
    }
  })
}

/* ---------- 4. Redewendung ergänzen ---------- */
/** Was gemeint ist | Redewendung mit Lücke | Wort | drei falsche | Bedeutung */
const LUECKE1 = `
Du machst nur Spass mit mir.|Du nimmst mich auf den □.|Arm|Kopf Rücken Fuss|mit jemandem Spass machen
Lea hofft, dass Ben gewinnt.|Sie drückt ihm die □.|Daumen|Hände Ohren Zehen|jemandem Glück wünschen
Tim ist heute schlecht gelaunt.|Er ist mit dem linken □ aufgestanden.|Fuss|Arm Ohr Knie|schlechte Laune haben
Mia sieht den Schlüssel vor sich nicht.|Sie hat Tomaten auf den □.|Augen|Füssen Händen Haaren|etwas übersehen
Paul hört nicht richtig zu.|Es geht zum einen □ hinein und zum anderen hinaus.|Ohr|Fenster Auge Tor|nicht richtig zuhören
Nora ist beim Basteln ungeschickt.|Sie hat zwei linke □.|Hände|Füsse Augen Daumen|ungeschickt sein
Sara redet ohne Pause.|Sie redet wie ein □.|Wasserfall|Regenbogen Gewitter Vogel|ununterbrochen reden
Jan hat sehr viel Kraft.|Er ist stark wie ein □.|Bär|Hase Wurm Schmetterling|sehr stark sein
Oma arbeitet den ganzen Tag.|Sie ist fleissig wie eine □.|Biene|Katze Schnecke Kuh|sehr viel arbeiten
Leo kommt kaum vorwärts.|Er ist langsam wie eine □.|Schnecke|Maus Biene Katze|sehr langsam sein
Emil wird sehr wütend.|Er geht an die □.|Decke|Wand Tür Treppe|sehr wütend werden
Anna hat grosses Glück gehabt.|Sie hat □ gehabt.|Schwein|Huhn Kalb Schaf|Glück haben
Lukas hat plötzlich grosse Angst.|Ihm rutscht das Herz in die □.|Hose|Jacke Mütze Tasche|plötzlich Angst bekommen
Nina ist verliebt.|Sie hat Schmetterlinge im □.|Bauch|Kopf Haar Garten|verliebt sein
Opas Pflanzen wachsen besonders gut.|Er hat einen grünen □.|Daumen|Fuss Hut Zeh|gut für Pflanzen sorgen
Mila weiss im Vortrag nicht mehr weiter.|Sie hat den □ verloren.|Faden|Knopf Schuh Löffel|nicht mehr weiterwissen
Der Test war ganz leicht.|Er war ein □.|Kinderspiel|Kinderzimmer Kinderwagen Kinderlied|sehr leicht sein
Finn erledigt zwei Dinge auf einmal.|Er schlägt zwei □ mit einer Klappe.|Fliegen|Mäuse Vögel Nägel|zwei Dinge auf einmal erledigen
Luca sagt es genau richtig.|Er trifft den □ auf den Kopf.|Nagel|Ball Hut Hammer|etwas genau richtig sagen
Tom sagt offen, was er denkt.|Er nimmt kein □ vor den Mund.|Blatt|Tuch Brot Glas|offen reden
Die zwei streiten immer.|Sie sind wie Hund und □.|Katze|Maus Vogel Pferd|sich oft streiten
Rosa ist völlig überrascht.|Sie fällt aus allen □.|Wolken|Bäumen Betten Fenstern|völlig überrascht sein
Carlo übertreibt.|Er macht aus einer Mücke einen □.|Elefanten|Löwen Hund Drachen|übertreiben
Elias hat genug davon.|Er hat die □ voll.|Nase|Hand Stirn Zunge|genug von etwas haben`
/** Wie oben, mit weiteren richtigen Wörtern nach dem Komma und zwei falschen */
const LUECKE2 = `
Urs sagt nicht, was er wirklich will.|Er redet um den heissen □ herum.|Brei|Suppe Kuchen|nicht direkt sagen, was man meint
Lea kann nicht still sitzen.|Sie hat Hummeln im □.|Hintern,Po,Füdli,Popo|Bauch Kopf|nicht still sitzen können
Ben ist heiser.|Er hat einen □ im Hals.|Frosch|Vogel Fisch|heiser sein
Mia gibt auf.|Sie wirft die Flinte ins □.|Korn|Feld Wasser|aufgeben
Paul gibt zu viel Geld aus.|Er wirft das Geld zum □ hinaus.|Fenster|Haus Tor|Geld verschwenden
Alle haben das gleiche Problem.|Sie sitzen im gleichen □.|Boot|Schiff Zug|das gleiche Problem haben
Ida wartet ungeduldig.|Sie sitzt auf glühenden □.|Kohlen|Steinen Nadeln|ungeduldig warten
Jan versteht es einfach nicht.|Er hat ein □ vor dem Kopf.|Brett|Blatt Buch|etwas nicht verstehen
Nora will das Problem nicht sehen.|Sie steckt den Kopf in den □.|Sand|Schnee Sack|ein Problem nicht sehen wollen
Eva sagt sofort, was sie will.|Sie fällt mit der □ ins Haus.|Tür,Türe|Treppe Wand|sofort sagen, was man will
Leo traut sich plötzlich nicht mehr.|Er bekommt kalte □.|Füsse|Hände Ohren|plötzlich keinen Mut mehr haben
Sara erzählt allen, was sie fühlt.|Sie trägt ihr Herz auf der □.|Zunge|Hand Lippe|allen von seinen Gefühlen erzählen
Luca hat etwas Peinliches gesagt.|Er ist ins □ getreten.|Fettnäpfchen|Wasser Loch|etwas Peinliches sagen oder tun
Nina ist frecher, als man denkt.|Sie hat es faustdick hinter den □.|Ohren|Augen Händen|frecher sein, als man denkt
Kurt merkt, dass etwas nicht stimmt.|Er hat den □ gerochen.|Braten|Käse Kuchen|merken, dass etwas nicht stimmt
Anna ist sehr glücklich.|Sie schwebt auf Wolke □.|sieben,7|acht neun|sehr glücklich sein
Emil weiss noch nichts Genaues.|Er tappt im □.|Dunkeln|Wald Keller|noch nichts Genaues wissen
Omar hat alles erledigt.|Er hat alles unter □ und Fach.|Dach|Haus Bett|alles erledigt haben
Pia ist enttäuscht.|Sie macht ein langes □.|Gesicht|Bein Ohr|enttäuscht aussehen
Die Lehrerin ist heute nicht so streng.|Sie drückt ein □ zu.|Auge|Ohr Fenster|nicht so streng sein
Max stiehlt.|Er hat lange □.|Finger|Arme Beine|stehlen
Oma hat viel Arbeit.|Sie hat alle □ voll zu tun.|Hände|Arme Taschen|viel Arbeit haben
David wird sehr wütend.|Ihm platzt der □.|Kragen|Kopf Bauch|sehr wütend werden
Lina überlegt sehr lange.|Sie zerbricht sich den □.|Kopf|Arm Bauch|lange über etwas nachdenken`
/** Geschichte | Redewendung | das tut jemand, der … */
const PASSENDE = `
Tim verrät das Geheimnis.|Er lässt die Katze aus dem Sack.|ein Geheimnis verrät
Ida bestellt ein Velo, ohne es vorher zu sehen.|Sie kauft die Katze im Sack.|etwas kauft, ohne es anzuschauen
Paul hat die Scheibe zerbrochen und läuft heimlich weg.|Er macht sich aus dem Staub.|heimlich wegläuft
Nora hat Schulden und öffnet die Briefe nicht mehr.|Sie steckt den Kopf in den Sand.|ein Problem nicht sehen will
Ben macht einen Fehler und will nie mehr Gitarre spielen.|Er wirft die Flinte ins Korn.|zu früh aufgibt
Zwei Kinder streiten, und Lea hetzt sie noch auf.|Sie giesst Öl ins Feuer.|einen Streit schlimmer macht
Jan gibt seinem Gegner die Hand, und der Streit ist vorbei.|Er begräbt das Kriegsbeil.|nach einem Streit Frieden schliesst
Mia sucht das Handy in der Schule, aber es liegt daheim.|Sie ist auf dem Holzweg.|sich irrt
Leo gibt sein ganzes Geld für ein einziges Los aus.|Er setzt alles auf eine Karte.|alles auf einmal riskiert
Sara streitet um das letzte Stück Kuchen und bekommt es nicht.|Sie zieht den Kürzeren.|bei einem Streit verliert
Emil redet nicht nur vom Baumhaus, er baut es heute fertig.|Er macht Nägel mit Köpfen.|eine Sache richtig zu Ende bringt
Eva hat Angst vor dem Gespräch und geht trotzdem sofort hin.|Sie packt den Stier bei den Hörnern.|eine schwierige Sache mutig angeht
Max sagt, das Bild sei von ihm, aber Lia hat es gemalt.|Er schmückt sich mit fremden Federn.|fremde Arbeit als eigene zeigt
Anna sagt vor der Reise: «Sicher geht alles schief.»|Sie malt den Teufel an die Wand.|nur vom Schlimmsten redet
Kurt verdient weniger und kauft nur noch das Nötigste.|Er schnallt den Gürtel enger.|sparen muss
Luca hat die Vase zerbrochen, aber er spricht nur vom Wetter.|Er redet um den heissen Brei herum.|nicht direkt sagt, was los ist
Nina kommt herein und ruft sofort: «Ich brauche Geld!»|Sie fällt mit der Tür ins Haus.|sofort sagt, was er will
Finn geht mit dem Hund hinaus und lernt dabei die Wörter.|Er schlägt zwei Fliegen mit einer Klappe.|zwei Dinge auf einmal erledigt
Rosa hat einen kleinen Kratzer und ruft den Notarzt.|Sie macht aus einer Mücke einen Elefanten.|übertreibt
Omar sagt dem Trainer ehrlich, dass das Training langweilig ist.|Er nimmt kein Blatt vor den Mund.|offen seine Meinung sagt
Olga kauft jede Woche teure Kleider und fährt drei Autos.|Sie lebt auf grossem Fuss.|viel Geld für sich ausgibt
Tim kommt zu spät, aber der Lehrer gibt ihm keine Strafe.|Er drückt ein Auge zu.|nicht so streng ist
David will vom Turm springen und steigt wieder hinunter.|Er bekommt kalte Füsse.|plötzlich keinen Mut mehr hat
Pia wartet auf den Anruf und schaut jede Minute auf das Handy.|Sie sitzt auf glühenden Kohlen.|ungeduldig wartet`
const LUECKE_HINWEISE = (s: Schwierigkeit): Roh['hinweise'] => [
  s === 3 ? 'Lies die Geschichte. Was geschieht dort?' : 'Lies zuerst den Satz davor. Er sagt, was gemeint ist.',
  s === 3 ? 'Überlege bei jeder Redewendung: Wann sagt man das?' : 'Sprich den Satz laut und setze Wörter ein. Was hast du schon einmal gehört?',
  'Ein Beispiel mit anderen Wörtern: Wer sehr gut schläft, schläft wie ein Murmeltier.',
]
/** Zwei Bedeutungen aus anderen Zeilen, die sich deutlich unterscheiden */
const fremde = (l: string[], i: number) => [5, 11, 14, 8].map((n) => l[(i + n) % l.length]).filter((x, k, a) => x !== l[i] && a.indexOf(x) === k).slice(0, 2)
function ergaenzen(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(PASSENDE).map((_, i, l): Roh => {
    const alle = l.map((x) => x.split('|')), [lage, r, wer] = alle[i], sie = r.startsWith('Sie ')
    const falsch = (i === 0 ? [1, 2, 3] : i === 16 ? [20, 22, 6] : [3, 8, 14].map((n) => (i + n) % 24)).map((k) => ({ text: alle[k][1].replace(/^(Er|Sie) /, sie ? 'Sie ' : 'Er '), wer: alle[k][2] }))
    return {
      art: 'd3', frage: `${lage} Welche Redewendung passt?`, weg: `${r} Das sagt man, wenn jemand ${wer}.`,
      wahl: [{ text: r, feedback: '' }, ...falsch.map((x) => ({ text: x.text, feedback: `Das sagt man, wenn jemand ${x.wer}.` }))], hinweise: LUECKE_HINWEISE(3),
      schritte: () => [wahlKarte('Was geschieht?', 'Die Geschichte erzählt von jemandem, der …', wende(lage), [wer, falsch[0].wer, falsch[1].wer].sort(), wer, 'Lies die Geschichte noch einmal. Was ist dort los?', `Die Geschichte erzählt von jemandem, der ${wer}.`),
        wahlKarte('Die Redewendung', `Was sagt man, wenn jemand ${wer}?`, wende(`… wenn jemand ${wer}`, r), [r, falsch[0].text, falsch[1].text].sort(), r, 'Stell dir jede Redewendung als Bild vor. Welches Bild passt?', `Man sagt: «${r}»`)],
    }
  })
  const l = zeilen(s === 1 ? LUECKE1 : LUECKE2).map((z) => { const [davor, satz, r, f, sinn] = z.split('|'); return { davor, satz, r: r.split(','), f: f.split(' '), sinn } }), sinne = l.map((x) => x.sinn)
  return l.map(({ davor, satz, r, f, sinn }, i): Roh => ({
    art: `d${s}`, frage: s === 1 ? `${davor} «${punkte(satz)}» Welches Wort fehlt?` : 'Schreibe das Wort, das in der Redewendung fehlt.', weg: satzMit(satz, r[0]),
    ...(s === 1 ? { wahl: [{ text: r[0], feedback: '' }, ...f.map((w) => ({ text: w, feedback: `«${w}» gehört nicht in diese Redewendung. Gemeint ist: ${sinn}.` }))] }
      : { spiel: { art: 'sFall' as const, satz: `${davor}\n${satz}`, grund: [r[0]], ohneGrund: true, richtig: [r[0]], mehr: [r.slice(1)], ...(gross(r[0]) === r[0] ? { genau: true } : {}), eigen: [`Das Wort beginnt mit «${r[0][0]}». Gemeint ist: ${sinn}.`],
        verb: [tippListe(r, [...f.map((w): [string, string] => [w, `«${w}» gehört nicht in diese Redewendung. Das Wort beginnt mit «${r[0][0]}».`]), [ohneUmlaut(r[0]), UMLAUTTIPP]])] } }),
    hinweise: LUECKE_HINWEISE(s),
    schritte: () => [wahlKarte('Was ist gemeint?', 'Was bedeutet die Redewendung?', wende(`${davor} ${punkte(satz)}`), [sinn, ...fremde(sinne, i)].sort(), sinn, 'Lies den ersten Satz noch einmal.', `Gemeint ist: ${sinn}.`),
      wahlKarte('Das fehlende Wort', 'Welches Wort fehlt?', bild('ersetzen', satz, '?', r[0]), [r[0], f[0], f[1]].sort(), r[0], 'Sprich den Satz laut. Wie hast du ihn schon gehört?', satzMit(satz, r[0]))],
  }))
}

export const ERZEUGER6: Record<string, (s: Schwierigkeit) => Roh[]> = { 'wortschatz6-gemeint': gemeint, 'wortschatz6-beide': einWort, 'wortschatz6-bedeutet': wasBedeutet, 'wortschatz6-ergaenzen': ergaenzen }
export const NAMEN6: Record<string, string> = { 'wortschatz6-gemeint': 'Was ist hier gemeint?', 'wortschatz6-beide': 'Ein Wort für zwei Sätze', 'wortschatz6-bedeutet': 'Was bedeutet das?', 'wortschatz6-ergaenzen': 'Redewendung ergänzen' }
