/*
  «Wortschatz und Wortbildung», Level 4: Gleiche Bedeutung und Gegenteil (docs/WORTSCHATZ-STUFE-4.md).
  Jedes Wort ist von Hand ausgewählt. Ob zwei Wörter das Gleiche bedeuten, zeigt immer ein Satz, in den beide passen.
*/
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { gross, wahlKarte, zeilen } from './faelle2'
import { wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { antippen } from './wortschatz2'

type Tipps = Record<string, string>
type Bild = Extract<ErkBild, { art: 'bedeutung' }>
const NACH = 19, VOR = 17, STAMM = 18
/** Was die falschen Antworten bedeuten. Damit erklärt die Rückmeldung, warum sie nicht passen */
export const HEISST4: Tipps = Object.fromEntries(zeilen(`
laut=gut zu hören
alt=schon viele Jahre da
klein=nicht gross
müde=ohne Kraft, bereit zum Schlafen
teuer=mit einem hohen Preis
neu=noch nicht lange da
bunt=mit vielen Farben
nass=voll Wasser
kalt=ohne Wärme
stark=mit viel Kraft
schwer=mit viel Gewicht
lang=nicht kurz
traurig=ohne Freude
schnell=mit viel Tempo
Hunger=das Gefühl, wenn man essen muss
Freude=ein schönes Gefühl
Lehrer=jemand, der unterrichtet
Bauer=jemand, der Kühe und Felder hat
Koch=jemand, der Essen macht
Staub=feiner Schmutz
Rauch=was aus einem Feuer steigt
Duft=ein guter Geruch
Spiel=etwas, das man zum Spass macht
Besuch=Leute, die zu dir kommen
Mann=ein erwachsener Mensch
Hund=ein Tier, das bellt
Vater=ein Mann mit einem Kind
Auto=ein Fahrzeug mit Motor
Trottinett=ein Brett mit Rollen und Lenker
Zug=ein Fahrzeug auf Schienen
Wiese=ein Platz mit viel Gras
Treppe=viele Stufen
Strasse=der Platz für die Autos
Korb=etwas, in das man Sachen legt
Ball=ein rundes Ding zum Spielen
Brief=ein Blatt mit einer Nachricht
Wald=ein Platz mit vielen Bäumen
Berg=ein sehr hoher Hügel
Fluss=ein breiter Bach
putzen=sauber machen
malen=mit Farbe ein Bild machen
schlafen=sich in der Nacht ausruhen
singen=mit der Stimme Musik machen
sammeln=viele Dinge zusammentragen
suchen=etwas noch nicht gefunden haben
springen=in die Luft hüpfen
klettern=mit Händen und Füssen hinaufsteigen
rufen=laut nach jemandem schreien
behalten=nicht weggeben
halten=in der Hand haben
bestehen=eine Prüfung schaffen
ergreifen=mit der Hand packen
erwarten=auf etwas warten
erinnern=wieder daran denken
pflücken=Blumen oder Früchte abreissen
schicken=mit der Post senden
erleben=selbst dabei sein
glauben=denken, dass es wahr ist
abnehmen=weniger Gewicht haben
vermieten=gegen Geld wohnen lassen
verbrennen=im Feuer kaputtgehen
verstehen=wissen, was gemeint ist
unterschreiben=den eigenen Namen daruntersetzen
beschreiben=sagen, wie etwas aussieht
verdecken=etwas davorstellen
einstecken=in die Tasche tun
furchtbar=sehr schlimm
fruchtbar=gut für Pflanzen
benutzt=schon gebraucht
hilflos=ohne jede Hilfe
sorglos=ohne Sorgen
vielfältig=mit vielen verschiedenen Dingen
vorsorglich=für später, falls etwas geschieht
sichtbar=so, dass man es sehen kann
selbständig=ohne Hilfe
ausdauernd=ohne schnell müde zu werden
fort=nicht mehr hier
sogar=mehr, als man denkt
pünktlich=genau zur richtigen Zeit
erwünscht=so, wie man es gern hätte
heftig=mit viel Kraft
offen=nicht zu
gewalttätig=mit Schlägen
rissig=mit vielen Rissen
Reichtum=sehr viel Geld
Feder=was ein Vogel am Körper hat
Fell=die Haare eines Tiers
Ente=ein Vogel, der schwimmt
Schloss=das Haus eines Königs
Stelle=ein bestimmter Platz
Reihe=viele Dinge hintereinander
Strecke=der Weg von einem Ort zum anderen
Kraut=eine Pflanze mit grünen Blättern
Dorn=eine Spitze an der Rose
Hut=etwas für den Kopf
Ruf=ein lauter Schrei
Jubel=laute Freude von vielen
träumt=sieht im Schlaf Bilder
singt=macht mit der Stimme Musik
wartet=bleibt da, bis etwas kommt
winkt=bewegt die Hand zum Gruss
rund=wie ein Ball
stolz=froh über die eigene Leistung
schief=nicht gerade
schwarz=so dunkel wie die Nacht
fleissig=mit viel Arbeit
kennt=weiss, wer es ist
sucht=hat es noch nicht gefunden
backen=im Ofen machen
schneiden=mit dem Messer teilen
sitzt=ist auf einem Stuhl
schläft=ruht mit geschlossenen Augen
liest=schaut in ein Buch
Bruder=ein Junge mit den gleichen Eltern
Nachbar=jemand, der nebenan wohnt
Teich=ein kleines Wasser im Garten
Becken=ein Bad aus Stein
Kissen=etwas Weiches für den Kopf
Schüler=ein Kind in der Schule
Karte=ein Plan mit allen Wegen
Reise=ein weiter Weg an einen anderen Ort
Aufgabe=etwas, das man lösen muss
Dieb=jemand, der stiehlt
Bus=ein Fahrzeug für viele Leute
Haare=was auf dem Kopf wächst
Hände=die Teile am Ende der Arme
Bücher=Dinge zum Lesen
Fotos=Bilder aus der Kamera
Sport=Bewegung wie Turnen
sinkt=geht nach unten
fehlt=ist nicht da
steigt=geht nach oben
niest=macht «hatschi»
lacht=zeigt laut ihre Freude
weint=hat Tränen in den Augen
trinkt=nimmt Milch zu sich
breit=nicht schmal
freundlich=nett zu anderen
grün=mit der Farbe von Gras
steil=stark nach oben
oben=in der Höhe
hinten=am Schluss
vorne=am Anfang
links=auf der Seite des Herzens
aussen=nicht drinnen
schmutzig=voll Dreck
schön=gut für das Auge
warm=mit Wärme
klug=mit viel Verstand
streng=mit vielen Regeln
gern=mit Freude
leise=kaum zu hören
braun=mit der Farbe von Schokolade
rot=mit der Farbe von Blut
nett=lieb zu anderen
Montag=ein Tag der Woche
Morgen=die Zeit nach dem Aufstehen
Woche=sieben Tage
Stunde=sechzig Minuten
essen=Nahrung zu sich nehmen
lachen=laut Freude zeigen
bauen=ein Haus machen
holen=etwas herbringen`).map((t) => { const i = t.indexOf('='); return [t.slice(0, i), t.slice(i + 1)] }))

/* ---------- Gemeinsame Karten der Erklärung ---------- */
export const satzMit = (satz: string, wort: string) => satz.replace('□', wort)
const um = (satz: string): [string, string] => { const [a, b] = satz.split('□'); return [a, b] }
export const bild = (modus: Bild['modus'], satz: string, alt: string, neu = ''): Bild => ({ art: 'bedeutung', modus, satz: um(satz), alt, neu })
/** Zuerst fragen, was das Wort in diesem Satz bedeutet */
const sinnKarte = (satz: string, alt: string, sinn: string, andere: string[]): ErkKarte =>
  wahlKarte('Die Bedeutung', `Was bedeutet «${alt}» in diesem Satz?`, bild('lesen', satz, alt), [sinn, ...andere].sort(), sinn, 'Lies den ganzen Satz. Was ist hier gemeint?', `«${gross(alt)}» heisst hier: ${sinn}.`)
/** Das neue Wort gleitet an die Stelle des alten */
const ersatzKarte = (satz: string, alt: string, neu: string, andere: string[]): ErkKarte =>
  wahlKarte('Das neue Wort', `Welches Wort kann an der Stelle von «${alt}» stehen?`, bild('ersetzen', satz, alt, neu), [neu, ...andere].sort(), neu, 'Der Satz muss fast das Gleiche bedeuten wie vorher.', `${satzMit(satz, neu)} Das bedeutet fast das Gleiche.`)
/** Das Gegenteil gleitet ans andere Ende der Linie */
const linienKarte = (satz: string, alt: string, neu: string, andere: string[]): ErkKarte =>
  wahlKarte('Das andere Ende', `Welches Wort steht am anderen Ende der Linie?`, bild('linie', satz, alt, neu), [neu, ...andere].sort(), neu, `Stell dir vor, es ist genau umgekehrt. Was sagst du statt «${alt}»?`, `Das Gegenteil von «${alt}» ist hier «${neu}».`)
/** Zwei falsche Bedeutungen aus anderen Zeilen */
const fremde = (l: { sinn: string }[], i: number) => [l[(i + 5) % l.length].sinn, l[(i + 11) % l.length].sinn]

/* ---------- 1. Gleiche Bedeutung ---------- */
/** Wort | Satz | Bedeutung | Lösung | falsche Wörter, «!» ist fast das Gegenteil, «=» bedeutet fast das Gleiche */
const GLEICH1 = `
schnell|Der Hund ist □.|mit viel Tempo|rasch|laut klein alt
klug|Meine Schwester ist □.|mit gutem Verstand|schlau|müde klein laut
kaputt|Mein Handy ist □.|so, dass es nicht mehr geht|defekt|neu teuer bunt
hübsch|Dein Pullover ist □.|gut anzusehen|schön|alt teuer nass
mutig|Das Mädchen ist □.|ohne Angst|tapfer|!ängstlich stark müde
schmutzig|Deine Schuhe sind □.|voll Erde und Staub|dreckig|!sauber nass kalt
gemein|Der Räuber ist □.|böse zu anderen|fies|!nett laut müde
leise|Seid bitte □!|ohne Lärm|still|!laut schnell stark
billig|Die Äpfel sind □.|für wenig Geld|günstig|!teuer neu schwer
seltsam|Das Geräusch ist □.|nicht wie sonst|komisch|!normal traurig laut
spannend|Das Buch ist □.|so, dass man weiterlesen will|aufregend|!langweilig lang traurig
Angst|Ben hat □ vor Spinnen.|das Gefühl bei einer Gefahr|Furcht|!Mut Hunger Freude
Arzt|Der □ schaut in meinen Hals.|jemand, der Kranke gesund macht|Doktor|Lehrer Bauer Koch
Lärm|Auf der Strasse ist viel □.|laute Geräusche|Krach|Staub Rauch Duft
Streit|Die Brüder haben □.|böse Worte zwischen zwei Leuten|Zank|!Frieden Spiel Besuch
Junge|Der □ spielt Fussball.|ein Kind, das kein Mädchen ist|Bub|Mann Hund Vater
Velo|Mein □ hat ein neues Licht.|zwei Räder mit Pedalen|Fahrrad|Auto Trottinett Zug
Trottoir|Wir gehen auf dem □.|der Platz für die Leute zu Fuss|Gehweg|Wiese Treppe Strasse
Abfall|Der □ stinkt.|was man fortwirft|Müll|Korb Ball Brief
Weg|Der □ führt durch das Gras.|wo man zu Fuss geht|Pfad|Wald Berg Fluss
öffnen|Kannst du das Fenster □?|machen, dass es offen ist|aufmachen|!schliessen putzen malen
weinen|Das Baby fängt an zu □.|Tränen in den Augen haben|heulen|!lachen schlafen singen
werfen|Du sollst keine Steine □.|durch die Luft fliegen lassen|schmeissen|sammeln suchen malen
schauen|Wir □ aus dem Fenster.|die Augen brauchen|gucken|springen klettern rufen`
const GLEICH2 = `
erhalten|Ich werde ein Paket □.|etwas wird einem gegeben|bekommen|behalten !verlieren halten
verstehen|Ich kann die Rechnung □.|wissen, wie es geht|begreifen|bestehen ergreifen !vergessen
antworten|Auf diese Frage kann ich nichts □.|etwas darauf sagen|erwidern|erwarten !fragen erinnern
reparieren|Papa kann mein Velo □.|wieder ganz machen|flicken|pflücken !zerstören schicken
erlauben|Das kann ich dir nicht □.|Ja dazu sagen|gestatten|!verbieten erleben glauben
vermuten|Ich kann es nur □.|etwas denken, aber nicht sicher sein|annehmen|abnehmen !wissen vermieten
verbergen|Wo willst du den Schatz □?|so hinlegen, dass ihn keiner sieht|verstecken|verbrennen !finden verstehen
notieren|Ich will mir die Nummer □.|auf einen Zettel setzen|aufschreiben|unterschreiben !löschen beschreiben
erblicken|Von hier aus kannst du den See □.|mit den Augen finden|entdecken|verdecken !übersehen einstecken
ängstlich|Das Reh ist □.|mit viel Angst|furchtsam|furchtbar !mutig fruchtbar
nützlich|Dein Tipp war □.|gut zu gebrauchen|hilfreich|hilflos !nutzlos benutzt
sorgfältig|Lea arbeitet □.|genau und ohne Eile|gründlich|sorglos !schlampig vielfältig
vorsichtig|Tim trägt das Ei □.|so, dass nichts geschieht|behutsam|vorsorglich !leichtsinnig sichtbar
ständig|Mein Bruder redet □.|ohne Pause|dauernd|selbständig !nie ausdauernd
sofort|Komm bitte □ nach Hause!|ohne zu warten|gleich|fort !später sogar
plötzlich|Es wurde □ dunkel.|ganz schnell und ohne Warnung|unerwartet|pünktlich !langsam erwünscht
häufig|Im Herbst regnet es □.|viele Male|oft|heftig !selten offen
gewaltig|Das Schiff ist □.|sehr gross|riesig|gewalttätig !winzig rissig
Fehler|Das war ein □.|etwas, das nicht stimmt|Irrtum|Reichtum Feder Fell
Ende|Am □ lachten alle.|der letzte Teil|Schluss|Schloss !Anfang Ente
Stille|In der Nacht herrscht □.|die Zeit ohne Geräusche|Ruhe|Stelle !Lärm Reihe
Kraft|Der Löwe hat grosse □.|was man zum Heben braucht|Stärke|Strecke !Schwäche Kraut
Wut|Er wurde rot vor □.|ein sehr böses Gefühl|Zorn|Dorn !Freude Hut
Beruf|Meine Mutter hat einen neuen □.|die Arbeit, mit der man Geld verdient|Job|Ruf Besuch Jubel`
/** Satz | erstes Paar | Bedeutung | zweites Paar. Die Paare sind Gegenteile */
const PAARE = `
Der Film soll jetzt □.|beginnen anfangen|den ersten Teil zeigen|enden aufhören
Die Maus ist □.|winzig klitzeklein|sehr, sehr klein|riesig gewaltig
Das Mädchen ist □.|traurig betrübt|ohne Freude|froh glücklich
Er kommt □ zu spät.|immer stets|jedes Mal|nie niemals
Das kann ich dir □.|erlauben gestatten|Ja dazu sagen|verbieten untersagen
Das Tier ist □.|schnell flink|mit viel Tempo|langsam gemächlich
Du sollst das Velo nicht □.|zerstören kaputtmachen|machen, dass es nicht mehr geht|reparieren flicken
Kannst du die Tür □?|öffnen aufmachen|machen, dass sie offen ist|schliessen zumachen
Der Hase ist □.|ängstlich furchtsam|mit viel Angst|mutig tapfer
Die Aufgabe ist □.|leicht einfach|schnell zu lösen|schwierig knifflig
Das Bild ist □.|schön hübsch|gut anzusehen|hässlich scheusslich
Das Glas ist □.|sauber rein|ohne Flecken|schmutzig dreckig
In der Bibliothek sollst du □.|flüstern tuscheln|sehr leise sprechen|schreien brüllen
Der □ des Films ist lustig.|Anfang Beginn|der erste Teil|Ende Schluss
Hier ist viel □.|Lärm Krach|laute Geräusche|Ruhe Stille
Er ist mein □.|Freund Kamerad|jemand, den man gern hat|Feind Gegner
Das Brot ist □.|billig günstig|für wenig Geld|teuer kostspielig
Der Fuchs ist □.|klug schlau|mit gutem Verstand|dumm blöd
Die Schülerin ist □.|fleissig eifrig|mit viel Arbeit|faul träge
Der Weg führt □.|hinauf empor|nach oben|hinab hinunter
Die Geschichte ist □.|spannend aufregend|so, dass man mehr hören will|langweilig öde
Wir essen □.|sofort gleich|ohne zu warten|später nachher
Ich bin noch □.|wach munter|nicht am Schlafen|müde schläfrig
Unser Team will □.|gewinnen siegen|am Schluss die Besten sein|verlieren unterliegen`
type Wahlzeile = { alt: string; satz: string; sinn: string; neu: string; falsch: string[] }
const wahlZeilen = (t: string): Wahlzeile[] => zeilen(t).map((z) => { const [alt, satz, sinn, neu, f] = z.split('|'); return { alt, satz, sinn, neu, falsch: f.split(' ') } })
const ohneZeichen = (w: string) => w.replace(/^[!=]/, '')
/** Was an einer falschen Antwort nicht stimmt */
const falschTipp = (w: string) => { const x = gross(ohneZeichen(w)); return w[0] === '!' ? `«${x}» ist fast das Gegenteil. Gesucht ist die gleiche Bedeutung.` : w[0] === '=' ? `«${x}» bedeutet fast das Gleiche. Gesucht ist das Gegenteil.` : `«${x}» heisst: ${HEISST4[w]}.` }
const GLEICH_HINWEISE: Roh['hinweise'] = ['Mache einen Satz mit dem Wort. Was bedeutet es dort?', 'Setze die anderen Wörter in deinen Satz ein. Bei welchem bedeutet er noch das Gleiche?', 'Ein Beispiel mit anderen Wörtern: «Ich rede mit Tim» und «Ich spreche mit Tim» bedeuten das Gleiche.']
function gleicheBedeutung(s: Schwierigkeit): Roh[] {
  if (s < 3) { const l = wahlZeilen(s === 1 ? GLEICH1 : GLEICH2); return l.map((z, i): Roh => ({
    art: `a${s}`, frage: `Welches Wort bedeutet fast das Gleiche wie «${z.alt}»?`, weg: `«${gross(z.alt)}» und «${z.neu}» bedeuten fast das Gleiche.`,
    wahl: [{ text: z.neu, feedback: '' }, ...z.falsch.map((w) => ({ text: ohneZeichen(w), feedback: `${falschTipp(w)}${w[0] === '!' ? '' : ` Gesucht ist ein Wort für: ${z.sinn}.`}` }))],
    hinweise: GLEICH_HINWEISE, schritte: () => [sinnKarte(z.satz, z.alt, z.sinn, fremde(l, i)), ersatzKarte(z.satz, z.alt, z.neu, z.falsch.slice(0, 2).map(ohneZeichen))],
  })) }
  const l = zeilen(PAARE).map((z) => { const [satz, a, sinn, b] = z.split('|'); return { satz, a: a.split(' '), sinn, b: b.split(' ') } })
  return l.map(({ satz, a, sinn, b }, i): Roh => {
    const karten = i % 2 ? [a[0], b[0], b[1], a[1]] : [b[1], a[0], a[1], b[0]], richtig = karten.map((k) => (a.includes(k) ? 0 : 1))
    return {
      art: 'a3', frage: 'Welche Wörter bedeuten fast das Gleiche? Bilde zwei Paare.', weg: `«${gross(a[0])}» und «${a[1]}» gehören zusammen, «${b[0]}» und «${b[1]}» auch.`,
      spiel: { art: 'sKoerbe', koerbe: ['1. Paar', '2. Paar'], karten, richtig, paare: true, tipp: '' }, hinweise: GLEICH_HINWEISE,
      schritte: () => [sinnKarte(satz, a[0], sinn, fremde(l, i)), ersatzKarte(satz, a[0], a[1], b)],
    }
  })
}

/* ---------- 2. Wort ersetzen ---------- */
const ERSETZEN1 = `
schwierig|Das Rätsel ist □.|nicht leicht|schwer|lang neu !einfach
erzählt|Opa □ von seiner Reise.|sagt, was er gemacht hat|berichtet|!schweigt träumt singt
rennt|Tim □ zum Bus.|bewegt sich sehr schnell|flitzt|!schleicht wartet winkt
nett|Unser Nachbar ist □.|lieb zu anderen|freundlich|!gemein alt laut
lecker|Der Kuchen ist □.|gut im Geschmack|fein|!eklig rund teuer
müde|Nach dem Turnen ist Ben □.|ohne Kraft, bereit für eine Pause|erschöpft|!munter nass stolz
bunt|Das Bild ist □.|mit vielen Farben|farbig|!farblos schief alt
winzig|Die Ameise ist □.|sehr, sehr klein|klitzeklein|!riesig schwarz fleissig
schubst|Das Kind □ mich.|drückt mit Kraft weg|stösst|!zieht kennt sucht
kaufen|Ich muss noch Brot □.|im Laden holen|besorgen|!verkaufen backen schneiden
hüpft|Das Kind □ auf dem Bett.|macht kleine Sätze in die Luft|springt|sitzt schläft liest
Freund|Paul ist mein bester □.|jemand, den man sehr gern hat|Kumpel|!Feind Bruder Nachbar
Meer|Der Fisch schwimmt im □.|sehr grosses, salziges Wasser|Ozean|Fluss Teich Becken
Baby|Im Bett liegt ein □.|ein ganz kleines Kind|Säugling|Kissen Hund Schüler
Pause|Auf der Wanderung machen wir eine □.|kurze Zeit zum Ausruhen|Rast|Karte Reise Aufgabe
Gast|Heute kommt ein □.|jemand, der dich besucht|Besucher|Dieb Bus Brief
Kleider|Meine □ sind nass.|was man anzieht|Klamotten|Haare Hände Bücher
Ferien|Wir machen □ am Meer.|freie Tage|Urlaub|Fotos Sport Rauch
scheint|Die Sonne □.|gibt viel Licht|strahlt|sinkt fehlt steigt
zittert|Lea □ vor Kälte.|bewegt sich hin und her, ohne es zu wollen|bibbert|niest lacht weint
schläft|Das Baby □.|hat die Augen zu und ruht|schlummert|weint lacht trinkt
laut|Die Strasse ist □.|mit vielen Geräuschen|lärmig|!ruhig lang breit
stark|Der Bauer ist □.|mit viel Kraft|kräftig|!schwach freundlich alt
Glück|Lea hatte beim Spiel □.|etwas Gutes geschieht einfach so|Schwein|!Pech Hunger Besuch`
/** Wort | Satz | Bedeutung | richtige Wörter mit dem gleichen ersten Buchstaben | zwei falsche | Grundform */
const ERSETZEN2 = `
stoppt|Der Zug □ im Dorf.|bleibt stehen|hält|fährt hupt|halten
beginnt|Die Schule □ um acht Uhr.|fängt an|startet|endet dauert|starten
schmutzig|Nach dem Spiel ist meine Hose □.|voll Erde|dreckig|nass neu
glücklich|Mia hat gewonnen. Sie ist □.|voll Freude|froh fröhlich|traurig müde
schlau|Der Fuchs ist □.|mit gutem Verstand|klug|wild jung
Junge|Der □ spielt im Sand.|ein Kind, das kein Mädchen ist|Bub Bube Bengel Bursche|Hund Mann
still|In der Bibliothek muss man □ sein.|ohne ein Geräusch|leise lautlos|pünktlich schnell
riesig|Der Elefant ist □.|gar nicht klein|gross gewaltig gigantisch|grau alt
lustig|Der Clown ist □.|so, dass man lachen muss|witzig|traurig müde
blickt|Oma □ aus dem Fenster.|braucht die Augen|schaut sieht|springt klettert|schauen
brüllt|Das Kind □ ganz laut.|braucht die Stimme mit aller Kraft|schreit|flüstert singt|schreien
kriegt|Ben □ ein Geschenk.|etwas wird ihm gegeben|bekommt|kauft sucht|bekommen
begreift|Jetzt □ sie die Rechnung.|weiss, wie es geht|versteht|vergisst verliert|verstehen
repariert|Papa □ mein Velo.|macht es wieder ganz|flickt|putzt sucht|flicken
wohnt|Meine Tante □ in Bern.|hat dort ihr Zuhause|lebt|arbeitet tanzt|leben
Krach|Auf der Baustelle gibt es viel □.|laute Geräusche|Lärm|Staub Arbeit
Abfall|Wirf den □ in den Eimer.|was man nicht mehr braucht|Müll|Ball Brief
Schluss|Am □ gewinnt das gute Team.|der letzte Teil|Ende|Anfang Montag
Fahrrad|Ich fahre mit dem □ zur Schule.|zwei Räder mit Pedalen|Velo|Bus Auto
Eis|Im Sommer esse ich gern □.|etwas Süsses und sehr Kaltes|Glace|Salat Brot
Zorn|Er ist rot vor □.|ein sehr böses Gefühl|Wut|Kälte Freude
häufig|Bei uns regnet es □.|viele Male|oft oftmals öfter öfters|nie selten
niemals|Ich würde □ lügen.|kein einziges Mal|nie nimmer|immer oft
hübsch|Das Kleid ist □.|gut anzusehen|schön|alt lang`
/** Wort | Satz | Bedeutung | alle passenden Wörter | falsches Wort = Tipp */
const ERSETZEN3 = `
wütend|Der Mann ist □.|sehr verärgert|zornig böse|traurig=Wer traurig ist, weint vielleicht;müde=Wer müde ist, möchte schlafen
riesig|Das Schiff ist □.|sehr gross|gewaltig gigantisch|schnell=Schnell heisst: mit viel Tempo;neu=Neu heisst: noch nicht lange da
eilt|Das Kind □ zur Tür.|bewegt sich sehr schnell|rennt saust|schleicht=Wer schleicht, geht langsam und leise;hüpft=Wer hüpft, macht kleine Sprünge
schön|Das Bild ist □.|gut anzusehen|hübsch wunderschön|teuer=Teuer heisst: mit einem hohen Preis;alt=Alt heisst: schon viele Jahre da
lustig|Der Film ist □.|so, dass man lachen muss|witzig komisch|lang=Lang heisst: nicht kurz;spannend=Spannend heisst: Man will wissen, wie es weitergeht
gemein|Das war □ von dir.|nicht nett|fies böse|mutig=Mutig ist, wer sich etwas getraut;klug=Klug ist, wer gut überlegt
müde|Nach der Reise bin ich □.|ohne Kraft|schläfrig erschöpft|hungrig=Hungrig ist, wer essen möchte;krank=Krank ist, wer zum Beispiel Fieber hat
klug|Das Mädchen ist □.|mit gutem Verstand|schlau gescheit intelligent|fleissig=Fleissig ist, wer viel arbeitet
weint|Das Kind □.|hat Tränen in den Augen|heult schluchzt|lacht=Wer lacht, hat Freude;ruft=Wer ruft, spricht sehr laut
isst|Tim □ einen Apfel.|kaut und schluckt ihn|verspeist verzehrt|schält=Wer etwas schält, nimmt die Schale weg;pflückt=Wer etwas pflückt, holt es vom Baum
schaut|Oma □ aus dem Fenster.|braucht die Augen|guckt blickt|springt=Wer springt, ist kurz in der Luft;ruft=Wer ruft, spricht sehr laut
redet|Die Frau □ mit dem Nachbarn.|sagt etwas und hört zu|spricht plaudert|streitet=Wer streitet, sagt böse Worte;tanzt=Wer tanzt, bewegt sich zur Musik
Lärm|Was ist das für ein □?|laute Geräusche|Krach Radau|Geruch=Einen Geruch merkt man mit der Nase;Hund=Ein Hund ist ein Tier
dreckig|Deine Hände sind □.|voll Erde|schmutzig unsauber|kalt=Kalt heisst: ohne Wärme;nass=Nass heisst: voll Wasser
fröhlich|Die Kinder sind □.|voll Freude|vergnügt heiter|leise=Leise ist, wer keinen Lärm macht;hungrig=Hungrig ist, wer essen möchte
sofort|Komm □ zu mir!|ohne zu warten|gleich augenblicklich|später=Später heisst: noch nicht jetzt;langsam=Langsam heisst: ohne Eile
ängstlich|Der Hase ist □.|mit viel Angst|furchtsam verängstigt|hungrig=Hungrig ist, wer essen möchte;schnell=Schnell heisst: mit viel Tempo
kaputt|Der Drucker ist □.|so, dass er nicht mehr geht|defekt beschädigt|teuer=Teuer heisst: mit einem hohen Preis;leer=Leer heisst: ohne Inhalt
mutig|Die Feuerwehrfrau ist □.|ohne Angst|tapfer furchtlos|stark=Stark ist, wer viel Kraft hat;gross=Gross heisst: nicht klein
leise|Die Katze geht □ durch das Zimmer.|so, dass man nichts hört|lautlos geräuschlos|schnell=Schnell heisst: mit viel Tempo;müde=Müde ist, wer schlafen möchte
wirft|Er □ den Ball weit weg.|lässt ihn durch die Luft fliegen|schmeisst schleudert|trägt=Wer etwas trägt, hat es in der Hand;rollt=Was rollt, bleibt am Boden
langweilig|Der Vortrag war □.|gar nicht spannend|öde eintönig|kurz=Kurz heisst: nicht lang;laut=Laut heisst: gut zu hören
stets|Er ist □ pünktlich.|jedes Mal|immer jederzeit|manchmal=Manchmal heisst: nicht jedes Mal;nie=Nie heisst: kein einziges Mal
berühmt|Die Sängerin ist □.|von vielen Leuten gekannt|bekannt prominent|jung=Jung heisst: noch nicht alt;krank=Krank ist, wer zum Beispiel Fieber hat`
const ERSETZ_HINWEISE: Roh['hinweise'] = ['Lies den Satz. Was bedeutet das Wort hier?', 'Setze das neue Wort ein und lies den Satz laut. Er muss fast das Gleiche bedeuten.', 'Ein Beispiel mit anderen Wörtern: «Der Film ist toll» und «Der Film ist super» bedeuten das Gleiche.']
/** Tipps zu bestimmten Eingaben. Richtige Wörter bekommen nie einen Tipp */
export function tippListe(richtig: string[], paare: [string | undefined, string][]): Tipps {
  const gut = richtig.map(wortSchluessel), t: Tipps = {}
  for (const [w, tipp] of paare) if (w && !gut.includes(wortSchluessel(w))) t[wortSchluessel(w)] ??= tipp
  return t
}
export const ohneUmlaut = (w: string) => w.replace(/[äöüÄÖÜ]/g, (c) => ({ ä: 'a', ö: 'o', ü: 'u', Ä: 'A', Ö: 'O', Ü: 'U' })[c]!)
export const UMLAUTTIPP = 'Fast. Schau dir den Vokal genau an.'
/** Eine Lücke im Satz, darüber steht der alte Satz mit dem unterstrichenen Wort. Nomen schreibt man gross */
const einsetzen = (satz: string, alt: string, richtig: string[], verb: Tipps, eigen: string): SpracheSpiel =>
  ({ art: 'sFall', oben: satzMit(satz, alt), unter: alt, satz, grund: [alt], ohneGrund: true, richtig: [richtig[0]], mehr: [richtig.slice(1)], verb: [verb], eigen: [eigen], ...(gross(richtig[0]) === richtig[0] ? { genau: true } : {}) })
function wortErsetzen(s: Schwierigkeit): Roh[] {
  if (s === 1) { const l = wahlZeilen(ERSETZEN1); return l.map((z, i): Roh => ({
    art: 'b1', frage: `«${satzMit(z.satz, z.alt)}» Welches Wort passt an die Stelle von «${z.alt}»?`, weg: satzMit(z.satz, z.neu),
    wahl: [{ text: z.neu, feedback: '' }, ...z.falsch.map((w) => ({ text: ohneZeichen(w), feedback: `${falschTipp(w)}${w[0] === '!' ? '' : ' Dann bedeutet der Satz etwas anderes.'}` }))],
    hinweise: ERSETZ_HINWEISE, schritte: () => [sinnKarte(z.satz, z.alt, z.sinn, fremde(l, i)), ersatzKarte(z.satz, z.alt, z.neu, z.falsch.slice(0, 2).map(ohneZeichen))],
  })) }
  if (s === 2) { const l = zeilen(ERSETZEN2).map((t) => { const [alt, satz, sinn, r, f, inf] = t.split('|'); return { alt, satz, sinn, r: r.split(' '), f: f.split(' '), inf } }); return l.map(({ alt, satz, sinn, r, f, inf }, i): Roh => {
    const verb = tippListe(r, [[alt, 'Das ist noch das alte Wort. Suche ein anderes.'], [inf, 'Fast. Passe das Verb an den Satz an.'], [ohneUmlaut(r[0]), UMLAUTTIPP], ...f.map((x): [string, string] => [x, `Mit «${x}» bedeutet der Satz etwas anderes.`])])
    return {
      art: `b2${gross(alt) === alt ? 'n' : ''}`, frage: `Ersetze «${alt}». Das neue Wort beginnt mit «${r[0][0]}» und bedeutet fast das Gleiche.`, weg: satzMit(satz, r[0]),
      spiel: einsetzen(satz, alt, r, verb, `Gesucht ist ein Wort mit «${r[0][0]}» am Anfang. Es heisst: ${sinn}.`),
      hinweise: ERSETZ_HINWEISE, schritte: () => [sinnKarte(satz, alt, sinn, fremde(l, i)), ersatzKarte(satz, alt, r[0], f)],
    }
  }) }
  const l = zeilen(ERSETZEN3).map((t) => { const [alt, satz, sinn, r, f] = t.split('|'); return { alt, satz, sinn, r: r.split(' '), f: f.split(';').map((x) => x.split('=')) } })
  return l.map(({ alt, satz, sinn, r, f }, i): Roh => {
    const tipp = Object.fromEntries(f), alle = [...r, ...f.map((x) => x[0])], karten = alle.map((_, k) => alle[(k * 3 + i) % 4])
    return {
      art: 'b3', frage: `«${satzMit(satz, alt)}» Welche Wörter passen an die Stelle von «${alt}»? Tippe alle an.`, weg: `Es passen ${r.map((x) => `«${x}»`).join(', ').replace(/,(?=[^,]*$)/, ' und')}.`,
      spiel: antippen(karten, karten.map((k) => r.includes(k)), (k) => `${tipp[k]}. Bedeutet das fast das Gleiche wie «${alt}»?`),
      hinweise: ERSETZ_HINWEISE, schritte: () => [sinnKarte(satz, alt, sinn, fremde(l, i)), ersatzKarte(satz, alt, r[0], f.length > 1 ? f.map((x) => x[0]) : [f[0][0], 'müde'])],
    }
  })
}

/* ---------- 3. Gegenteil finden ---------- */
const GEGEN1 = `
hell|Das Zimmer ist □.|mit viel Licht|dunkel|bunt laut klein
gross|Der Baum ist □.|hoch und breit|klein|=riesig alt grün
lang|Der Weg ist □.|nicht schnell zu Ende|kurz|breit steil neu
schnell|Das Auto ist □.|mit viel Tempo|langsam|=rasch neu laut
voll|Das Glas ist □.|bis zum Rand gefüllt|leer|schmutzig rund schwer
oben|Die Socken liegen □.|in der Höhe|unten|hinten vorne links
vorne|Ich sitze gern □.|in der ersten Reihe|hinten|oben links aussen
krank|Lea ist heute □.|mit Fieber im Bett|gesund|müde traurig laut
laut|Die Musik ist □.|gut zu hören|leise|=lärmig schön neu
nass|Das Tuch ist □.|voll Wasser|trocken|=feucht kalt schmutzig
sauber|Die Hände sind □.|frisch gewaschen|schmutzig|=rein warm klein
reich|Der König ist □.|mit sehr viel Geld|arm|alt klug streng
früh|Wir stehen □ auf.|am Anfang des Tages|spät|schnell gern leise
mutig|Das Kind ist □.|ohne Furcht|ängstlich|=tapfer stark klug
stark|Der Bär ist □.|mit viel Kraft|schwach|=kräftig braun schwer
teuer|Das Velo ist □.|mit einem hohen Preis|billig|neu schnell rot
fleissig|Die Schülerin ist □.|immer an der Arbeit|faul|=eifrig klug nett
Anfang|Am □ war es spannend.|der erste Teil|Ende|=Beginn Montag Morgen
Tag|Es ist schon □.|die Zeit mit Sonnenlicht|Nacht|Woche Stunde Morgen
kommen|Die Gäste □.|hierher unterwegs sein|gehen|essen lachen singen
lachen|Die Kinder □.|laut Freude zeigen|weinen|=kichern rufen singen
kaufen|Wir □ das Haus.|Geld geben und das Haus erhalten|verkaufen|bauen suchen malen
finden|Ich will den Schlüssel nicht □.|sehen, wo er liegt|verlieren|=entdecken holen putzen
öffnen|Ich will die Tür □.|aufmachen|schliessen|=aufmachen malen putzen`
/** Wort | Satz | Bedeutung | richtige Gegenteile | zwei falsche | Grundform */
const GEGEN2 = `
ein|Schalte das Licht □.|Es soll brennen|aus ab|um weg
auf|Mach bitte das Fenster □.|Es soll offen sein|zu|weg nach
hinein|Geh bitte □!|nach drinnen|hinaus raus heraus|hinauf hinunter
hinauf|Wir gehen die Treppe □.|nach oben|hinunter hinab runter herunter|hinein hinaus
links|Die Schule steht □.|auf der Seite des Herzens|rechts|oben hinten
innen|Die Jacke ist □ rot.|dort, wo man sie nicht sieht|aussen|oben hinten
immer|Er kommt □ zu spät.|jedes Mal|nie niemals|oft heute
viel|Ich habe □ Zeit.|eine grosse Menge|wenig|genug alle
alles|Er hat □ gegessen.|das ganze Essen|nichts|etwas viel
mit|Ich trinke den Tee □ Zucker.|Der Zucker ist im Tee|ohne|bei nach
vor|Das Velo steht □ dem Haus.|dort, wo die Haustür ist|hinter|in auf
über|Die Lampe hängt □ dem Tisch.|höher als der Tisch|unter|neben in
gewinnt|Unser Team □ das Spiel.|ist besser als die anderen|verliert|spielt sieht|verlieren
kauft|Sie □ ein Velo.|gibt Geld und erhält es|verkauft|sucht putzt|verkaufen
steigt|Das Wasser im See □.|geht nach oben|sinkt fällt|friert steht|sinken
erlaubt|Die Lehrerin □ das Spiel.|sagt Ja dazu|verbietet untersagt|erklärt beginnt|verbieten
fragt|Das Kind □.|möchte etwas wissen|antwortet|singt wartet|antworten
schwitzt|Ben □.|hat viel zu heiss|friert|niest rennt|frieren
gut|Das Essen schmeckt □.|so, dass man mehr möchte|schlecht scheusslich schrecklich eklig grässlich mies|warm süss
breit|Der Bach ist □.|zu weit für einen Sprung|schmal eng|tief kalt
dick|Das Buch ist □.|mit sehr vielen Seiten|dünn|alt neu
morgens|Ich dusche immer □.|nach dem Aufstehen|abends|oft schnell
Freund|Er ist mein □.|jemand, den man gern hat|Feind Gegner|Bruder Nachbar
Sommer|Im □ ist Paula in den Bergen.|die heisse Zeit des Jahres|Winter|Herbst Juli`
/** Wort | 1. Satz | Bedeutung | Gegenteile | 2. Satz | Bedeutung | Gegenteile | ein falsches Wort */
const GEGEN3 = `
alt|Das Brot ist nicht alt, es ist □.|vor vielen Tagen gebacken|frisch|Der Mann ist nicht alt, er ist □.|mit vielen Geburtstagen|jung|laut
alt|Die Schuhe sind nicht alt, sie sind □.|schon lange gebraucht|neu|Die Katze ist nicht alt, sie ist □.|mit vielen Geburtstagen|jung|laut
hart|Das Ei ist nicht hart, es ist □.|lange gekocht|weich|Der Winter ist nicht hart, er ist □.|mit viel Schnee und Eis|mild warm|rund
scharf|Das Messer ist nicht scharf, es ist □.|gut zum Schneiden|stumpf|Die Sosse ist nicht scharf, sie ist □.|brennt im Mund|mild|neu
scharf|Das Foto ist nicht scharf, es ist □.|Man sieht alles genau|unscharf verschwommen|Die Schere ist nicht scharf, sie ist □.|gut zum Schneiden|stumpf|bunt
süss|Die Zitrone ist nicht süss, sie ist □.|wie Honig|sauer|Die Pommes sind nicht süss, sie sind □.|mit viel Zucker|salzig|heiss
hoch|Der Zaun ist nicht hoch, er ist □.|höher als ein Mensch|niedrig tief|Seine Stimme ist nicht hoch, sie ist □.|wie das Piepsen einer Maus|tief|breit
tief|Der See ist nicht tief, er ist □.|Man kann darin nicht stehen|flach seicht untief|Der Ton ist nicht tief, er ist □.|wie das Brummen eines Bären|hoch|kalt
frisch|Das Brot ist nicht frisch, es ist □.|gerade erst gebacken|alt hart trocken altbacken|Das Hemd ist nicht frisch, es ist □.|gerade erst gewaschen|schmutzig dreckig gebraucht getragen|teuer
fest|Die Butter ist nicht fest, sie ist □.|kalt und hart|weich flüssig|Der Knoten ist nicht fest, er ist □.|Er geht nicht auf|locker lose|gelb
frei|Der Platz ist nicht frei, er ist □.|Niemand sitzt dort|besetzt belegt|Der Vogel ist nicht frei, er ist □.|Er kann fliegen, wohin er will|gefangen eingesperrt|bunt
glatt|Die Rinde ist nicht glatt, sie ist □.|ohne Rillen|rau uneben|Lenas Haar ist nicht glatt, es ist □.|ganz gerade|lockig kraus gelockt|lang
gerade|Der Strich ist nicht gerade, er ist □.|wie mit dem Lineal|krumm schief|Die Zahl 7 ist nicht gerade, sie ist □.|durch zwei teilbar|ungerade|klein
trocken|Das Tuch ist nicht trocken, es ist □.|ohne Wasser|nass feucht|Der Kuchen ist nicht trocken, er ist □.|Man braucht viel Wasser dazu|saftig feucht|rund
grob|Das Salz ist nicht grob, es ist □.|mit grossen Körnern|fein|Der Junge ist nicht grob, er ist □.|Er tut anderen schnell weh|sanft zart lieb nett freundlich zärtlich|jung
klar|Das Wasser ist nicht klar, es ist □.|Man sieht bis zum Boden|trüb schmutzig dreckig|Der Satz ist nicht klar, er ist □.|gut zu verstehen|unklar unverständlich|kalt
wild|Der Fuchs ist nicht wild, er ist □.|Er lebt im Wald|zahm gezähmt|Das Meer ist nicht wild, es ist □.|mit hohen Wellen|ruhig still|salzig
eng|Die Hose ist nicht eng, sie ist □.|Sie drückt am Bauch|weit locker|Die Strasse ist nicht eng, sie ist □.|Nur ein Auto hat Platz|breit weit|blau
weit|Der Weg ist nicht weit, er ist □.|Man braucht viel Zeit dafür|kurz nah|Die Hose ist nicht weit, sie ist □.|Sie fällt fast hinunter|eng|steil
flach|Das Land ist nicht flach, es ist □.|ohne einen Hügel|hügelig bergig|Der Teller ist nicht flach, er ist □.|Suppe hat darin keinen Platz|tief|weiss
mild|Der Käse ist nicht mild, er ist □.|ohne starken Geschmack|scharf rezent würzig kräftig|Der Winter ist nicht mild, er ist □.|fast ohne Schnee|streng hart kalt eisig|gelb
locker|Die Schraube ist nicht locker, sie ist □.|Sie fällt fast heraus|fest|Der Trainer ist nicht locker, er ist □.|Er erlaubt sehr viel|streng ernst|klein
zart|Das Fleisch ist nicht zart, es ist □.|leicht zu kauen|zäh hart|Seine Haut ist nicht zart, sie ist □.|weich wie bei einem Baby|rau|heiss
falsch|Die Antwort ist nicht falsch, sie ist □.|mit einem Fehler|richtig korrekt|Omas Zähne sind nicht falsch, sie sind □.|vom Zahnarzt gemacht|echt|lang`
const GEGEN_HINWEISE: Roh['hinweise'] = ['Stell dir die Sache vor. Wie ist sie, wenn es genau umgekehrt ist?', 'Das Gegenteil muss in den gleichen Satz passen. Lies den Satz damit laut.', 'Ein Beispiel mit anderen Wörtern: Eine Suppe ist heiss oder kalt. Ein Film ist lustig oder traurig.']
const ALTES = 'Das ist noch das alte Wort. Gesucht ist das Gegenteil.', OHNE_NICHT = 'Suche ein eigenes Wort, ohne «nicht».'
function gegenteilFinden(s: Schwierigkeit): Roh[] {
  if (s === 1) { const l = wahlZeilen(GEGEN1); return l.map((z, i): Roh => ({
    art: 'c1', frage: `Was ist das Gegenteil von «${z.alt}»?`, weg: `Das Gegenteil von «${z.alt}» ist «${z.neu}».`,
    wahl: [{ text: z.neu, feedback: '' }, ...z.falsch.map((w) => ({ text: ohneZeichen(w), feedback: `${falschTipp(w)}${w[0] === '=' ? '' : ` Was ist genau umgekehrt wie «${z.alt}»?`}` }))],
    hinweise: GEGEN_HINWEISE, schritte: () => [sinnKarte(z.satz, z.alt, z.sinn, fremde(l, i)), linienKarte(z.satz, z.alt, z.neu, z.falsch.slice(0, 2).map(ohneZeichen))],
  })) }
  if (s === 2) { const l = zeilen(GEGEN2).map((t) => { const [alt, satz, sinn, r, f, inf] = t.split('|'); return { alt, satz, sinn, r: r.split(' '), f: f.split(' '), inf } }); return l.map(({ alt, satz, sinn, r, f, inf }, i): Roh => ({
    art: `c2${gross(alt) === alt ? 'n' : inf ? 'v' : ''}`, frage: `Schreibe das Gegenteil von «${alt}».`, weg: satzMit(satz, r[0]),
    spiel: einsetzen(satz, alt, r, tippListe(r, [[alt, ALTES], [`nicht ${alt}`, OHNE_NICHT], [`un${alt}`, `«Un${alt.toLowerCase()}» passt hier nicht. Suche ein anderes Wort.`], [inf, 'Fast. Passe das Verb an den Satz an.'], [ohneUmlaut(r[0]), UMLAUTTIPP], ...f.map((x): [string, string] => [x, `«${gross(x)}» passt vielleicht in den Satz. Ist es genau umgekehrt wie «${alt}»?`])]), `Lies den Satz mit deinem Wort laut. Ist es genau umgekehrt wie «${alt}»?`),
    hinweise: GEGEN_HINWEISE, schritte: () => [sinnKarte(satz, alt, sinn, fremde(l, i)), linienKarte(satz, alt, r[0], f)],
  })) }
  return zeilen(GEGEN3).map((t): Roh => {
    const [alt, s1, sinn1, a, s2, sinn2, b, x] = t.split('|'), r = [a, b].map((y) => y.split(' '))
    const tipps = r.map((g, k) => tippListe(g, [[alt, ALTES], [`nicht ${alt}`, OHNE_NICHT], ...r[1 - k].map((w): [string, string] => [w, `«${gross(w)}» passt zum ${k ? 'ersten' : 'zweiten'} Satz. Was sagt man hier?`]), [`un${alt}`, `«Un${alt}» passt hier nicht. Suche ein anderes Wort.`], [ohneUmlaut(g[0]), UMLAUTTIPP]]))
    const kurz = (y: string) => `${y.split(' nicht ')[0]} □.`
    return {
      art: 'c3', frage: `«${gross(alt)}» hat hier zwei verschiedene Gegenteile. Schreibe sie in die Sätze.`, weg: `${satzMit(s1, r[0][0])} ${satzMit(s2, r[1][0])}`,
      spiel: { art: 'sFall', satz: `${s1}\n${s2}`, grund: [alt, alt], ohneGrund: true, richtig: [r[0][0], r[1][0]], mehr: r.map((g) => g.slice(1)), verb: tipps, eigen: [`Prüfe den ersten Satz: Was ist umgekehrt wie «${alt}»?`, `Prüfe den zweiten Satz: Was ist umgekehrt wie «${alt}»?`] },
      hinweise: GEGEN_HINWEISE,
      schritte: () => [
        sinnKarte(kurz(s1), alt, sinn1, [sinn2]), linienKarte(kurz(s1), alt, r[0][0], [r[1][0], x]),
        { ...linienKarte(kurz(s2), alt, r[1][0], [r[0][0], x]), titel: 'Der zweite Satz' },
      ],
    }
  })
}

/* ---------- 4. Gegenteil bauen ---------- */
/** Mit «un» | Bedeutung */
const UN = 'glücklich=voll Freude;freundlich=nett zu anderen;gesund=nicht krank;ehrlich=ohne Lügen;ruhig=still und leise;bequem=weich wie ein Sofa;sicher=ohne Gefahr;höflich=mit «bitte» und «danke»;pünktlich=nicht zu spät;möglich=so, dass es geht;wichtig=von grosser Bedeutung;sauber=ohne Schmutz;geduldig=ohne Mühe beim Warten;zufrieden=mit allem einverstanden;bekannt=nicht fremd;beliebt=von vielen gemocht;gerecht=für alle gleich;gemütlich=schön zum Ausruhen;sichtbar=so, dass man es sieht;deutlich=gut zu verstehen;geschickt=gut mit den Händen;vorsichtig=ohne etwas zu riskieren;nötig=so, dass man es braucht;interessant=nicht langweilig'
const LOS = 'humor-voll geschmack-voll gefühl-voll lieb-voll lust-voll kraft-voll rücksichts-voll respekt-voll hoffnungs-voll fantasie-voll wert-voll wirkungs-voll verantwortungs-voll schwung-voll ausdrucks-voll würde-voll stil-voll takt-voll geräusch-voll mühe-voll erfolg-reich fehler-haft schmerz-haft farb-ig'
const MIT: Tipps = { humor: 'Humor', geschmack: 'gutem Geschmack', gefühl: 'viel Gefühl', lieb: 'viel Liebe', lust: 'viel Lust', kraft: 'viel Kraft', rücksichts: 'Rücksicht', respekt: 'Respekt', hoffnungs: 'viel Hoffnung', fantasie: 'viel Fantasie', wert: 'grossem Wert', wirkungs: 'guter Wirkung', verantwortungs: 'Verantwortung', schwung: 'viel Schwung', ausdrucks: 'viel Ausdruck', würde: 'Würde', stil: 'gutem Stil', takt: 'Takt und Anstand', geräusch: 'viel Geräusch', mühe: 'viel Mühe', erfolg: 'Erfolg', fehler: 'Fehlern', schmerz: 'Schmerzen', farb: 'Farbe' }
/** Pro Aufgabe vier Wörter: vor dem Strich passt «un», dahinter «miss» */
const KOERBE = 'klar zufrieden/trauen achten;reif echt/verstehen gönnen;treu Geduld/fallen Erfolg;wahr frei/deuten Ernte;scharf Ruhe/billigen trauen;gleich dankbar/achten Klang;gerade Ordnung/gönnen verstehen;heimlich genau/Erfolg fallen;ehrlich Recht/Ernte deuten;höflich nötig/trauen billigen;wichtig Glück/verstehen achten;bekannt gern/Klang gönnen;ruhig möglich/fallen Ernte;sauber Schuld/Erfolg trauen;gesund bequem/deuten verstehen;sicher gültig/achten billigen;beliebt ehrlich/gönnen Erfolg;schuldig freundlich/Ernte Klang;schön vorsichtig/trauen fallen;pünktlich geschickt/billigen verstehen;sichtbar bewusst/Klang achten;gerecht deutlich/fallen gönnen;geduldig glücklich/Erfolg deuten;interessant sportlich/verstehen Ernte'
const BAU_HINWEISE = (s: Schwierigkeit): Roh['hinweise'] => [s === 3 ? 'Sprich jedes Wort mit beiden Vorsilben laut. Welches kennst du?' : 'Ändert sich der Anfang oder der Schluss des Worts?', ['«un» am Anfang heisst «nicht».', '«voll», «reich» und «haft» heissen «mit». «los» heisst «ohne».', '«un» steht oft vor Adjektiven, «miss» oft vor Verben. Bei Nomen gibt es beides.'][s - 1], 'Ein Beispiel mit anderen Wörtern: Aus «fair» wird «unfair». Aus «sinnvoll» wird «sinnlos». Aus «glücken» wird «missglücken».']
function gegenteilBauen(s: Schwierigkeit): Roh[] {
  const bauen = (wort: string, neu: string, verb: Tipps, eigen: string): SpracheSpiel => ({ art: 'sFall', satz: `${wort}: □`, grund: [wort], ohneGrund: true, richtig: [neu], mehr: [[]], genau: true, verb: [verb], eigen: [eigen] })
  if (s === 1) { const l = UN.split(';').map((x) => x.split('=')).map(([w, sinn]) => ({ w, sinn })); return l.map(({ w, sinn }, i): Roh => {
    const neu = `un${w}`, eigen = 'Lass das Wort ganz und setze eine Vorsilbe davor.'
    return {
      art: 'd1', frage: `Baue das Gegenteil von «${w}» mit einer Vorsilbe.`, weg: `Das Gegenteil von «${w}» ist «${neu}».`,
      spiel: bauen(w, neu, tippListe([neu], [[w, 'Das ist noch das alte Wort. Setze eine Vorsilbe davor.'], [`nicht ${w}`, 'Baue ein einziges Wort. Welche Vorsilbe heisst «nicht»?'], ['un', 'Schreibe das ganze Wort, nicht nur die Vorsilbe.'], ...['miss', 'ent', 'ver', 'nicht', 'zer', 'be'].map((v): [string, string] => [`${v}${w}`, `«${gross(v)}» passt hier nicht. Welche Vorsilbe heisst «nicht»?`]), [ohneUmlaut(neu), UMLAUTTIPP], [neu.replace('un', 'un '), 'Schreibe alles als ein Wort.']]), eigen),
      hinweise: BAU_HINWEISE(1),
      schritte: () => [
        wahlKarte('Die Bedeutung', `Was bedeutet «${w}»?`, { art: 'bausteine', teile: [{ t: w, f: STAMM }], modus: 'farbe', ohneNamen: true }, [sinn, ...fremde(l, i)].sort(), sinn, `Denke an jemanden oder etwas, das ${w} ist.`, `«${gross(w)}» heisst: ${sinn}.`),
        wahlKarte('Die Vorsilbe', 'Welche Vorsilbe macht das Gegenteil daraus?', { art: 'bausteine', teile: [{ t: 'un', f: VOR }, { t: w }], modus: 'dazu' }, ['be', 'un', 'ver'], 'un', 'Welche Vorsilbe heisst «nicht»?', `«un» heisst: nicht. Das Gegenteil ist «${neu}».`),
      ],
    }
  }) }
  if (s === 2) return LOS.split(' ').map((x, i, l): Roh => {
    const [st, end] = x.split('-'), wort = st === 'lieb' ? 'liebevoll' : `${st}${end}`, neu = `${st}los`, andere = st === l[(i + 5) % l.length].split('-')[0] ? 'Mut' : MIT[l[(i + 5) % l.length].split('-')[0]]
    return {
      art: `d2${end}`, frage: `Baue das Gegenteil von «${wort}» mit einer anderen Nachsilbe.`, weg: `Das Gegenteil von «${wort}» ist «${neu}».`,
      spiel: bauen(wort, neu, tippListe([neu], [[wort, 'Das ist noch das alte Wort. Ändere den Schluss.'], [`un${wort}`, 'Hier ändert sich der Schluss des Worts, nicht der Anfang.'], [`nicht ${wort}`, 'Baue ein einziges Wort. Welche Nachsilbe heisst «ohne»?'], ['los', 'Schreibe das ganze Wort, nicht nur die Nachsilbe.'], [`${wort}los`, `Nimm zuerst «${end}» weg.`], [ohneUmlaut(neu), UMLAUTTIPP], [neu.replace('los', 'loss'), 'Fast. Prüfe, wie man die Nachsilbe schreibt.'], ...(st === 'lieb' ? [['liebelos', 'Fast. Ein Buchstabe ist zu viel.'] as [string, string]] : [])]), 'Der vordere Teil bleibt. Welche Nachsilbe heisst «ohne»?'),
      hinweise: BAU_HINWEISE(2),
      schritte: () => [
        wahlKarte('Die Bedeutung', `Was bedeutet «${wort}»?`, { art: 'bausteine', teile: [{ t: wort.slice(0, wort.length - end.length) }, { t: end, f: NACH }], modus: 'farbe' }, [`mit ${MIT[st]}`, `ohne ${MIT[st].replace(/^(viel|gute[mr]|grossem) /, '').replace('Fehlern', 'Fehler')}`, `mit ${andere}`].sort(), `mit ${MIT[st]}`, `Schau auf den Schluss: Was heisst «${end}»?`, `«${gross(wort)}» heisst: mit ${MIT[st]}.`),
        wahlKarte('Die Nachsilbe', 'Welche Nachsilbe macht das Gegenteil daraus?', { art: 'bausteine', teile: [{ t: st }, { t: 'los', vorher: end, f: NACH }], modus: 'farbe' }, ['bar', 'lich', 'los'], 'los', 'Welche Nachsilbe heisst «ohne»?', `«los» heisst: ohne. Das Gegenteil ist «${neu}».`),
      ],
    }
  })
  return KOERBE.split(';').map((t, i): Roh => {
    const [un, miss] = t.split('/').map((x) => x.split(' ')), alle = i % 2 ? [miss[0], un[0], un[1], miss[1]] : [un[0], miss[0], un[1], miss[1]], mit = (v: string, w: string) => `${gross(w) === w ? gross(v) : v}${w.toLowerCase()}`
    const karte = (w: string, v: string): ErkKarte => wahlKarte(v === 'un' ? 'Das erste Wort' : 'Das zweite Wort', `Welches Wort mit «${w}» gibt es?`, { art: 'bausteine', teile: [{ t: gross(w) === w ? gross(v) : v, f: VOR }, { t: w.toLowerCase() }], modus: 'dazu' }, [mit('miss', w), mit('un', w)], mit(v, w), 'Sprich beide Wörter laut. Welches hast du schon gehört?', `Es heisst «${mit(v, w)}».`)
    return {
      art: 'd3', frage: 'Passt «un» oder «miss» vor das Wort? Lege die Karten in die Körbe.', weg: `${[...un.map((w) => mit('un', w)), ...miss.map((w) => mit('miss', w))].join(', ')}.`,
      spiel: { art: 'sKoerbe', koerbe: ['un-', 'miss-'], karten: alle.map((w) => w.toUpperCase()), richtig: alle.map((w) => (un.includes(w) ? 0 : 1)), tipp: '', tipps: alle.map((w) => `Sprich «${mit('un', w)}» und «${mit('miss', w)}» laut. Welches Wort kennst du?`) },
      hinweise: BAU_HINWEISE(3), schritte: () => [karte(un[0], 'un'), karte(miss[0], 'miss')],
    }
  })
}

export const ERZEUGER4: Record<string, (s: Schwierigkeit) => Roh[]> = { 'wortschatz4-gleich': gleicheBedeutung, 'wortschatz4-ersetzen': wortErsetzen, 'wortschatz4-gegenteil': gegenteilFinden, 'wortschatz4-bauen': gegenteilBauen }
export const NAMEN4: Record<string, string> = { 'wortschatz4-gleich': 'Gleiche Bedeutung', 'wortschatz4-ersetzen': 'Wort ersetzen', 'wortschatz4-gegenteil': 'Gegenteil finden', 'wortschatz4-bauen': 'Gegenteil bauen' }
