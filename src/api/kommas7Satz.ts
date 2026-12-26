/* Kommasetzung, Level 7: die Sätze. Alle Kommas stehen schon da.
   [X:…] ist der Teil, zu dem die Kommas gehören. X ist die Regel: L Aufzählung, B «aber» oder «sondern», A Anrede, N Nebensatz, Z Gruppe mit «zu», E Einschub.
   «*» steht vor den Wörtern, an denen man die Regel erkennt. «^» steht nach einem Wort, wo Mia ein falsches Komma setzt. */

/** Zwölf Sätze pro Regel, jeder braucht nur diese eine */
export const BANK: Record<string, string> = {
  L: `
Im Korb liegen [L:Äpfel, Birnen *und Nüsse].
Tim kann [L:reiten, tauchen *und jonglieren].
Der Drache ist [L:grün, dick *und faul].
Wir reisen mit [L:Zug, Bus *oder Schiff].
Oma strickt [L:Socken, Mützen *und Schals].
Am Fest gab es [L:Musik, Spiele *und Feuerwerk].
Lea sammelt [L:Marken, Münzen *und Knöpfe].
Im Stall stehen [L:Kühe, Ziegen *und Esel].
Nina malt [L:Häuser, Bäume *und Wolken].
Der Koch [L:schält, schneidet *und würzt].
Ben mag [L:Rot, Blau *oder Gelb].
Das Wetter war [L:nass, kalt *und windig].`,
  B: `
Der Rucksack ist klein, [B:*aber schwer].
Das ist kein Hund, [B:*sondern ein Wolf].
Die Suppe ist heiss, [B:*aber lecker].
Wir gehen nicht heute, [B:*sondern morgen].
Der Weg ist lang, [B:*aber schön].
Ali spielt nicht Geige, [B:*sondern Klavier].
Das Velo ist alt, [B:*aber schnell].
Die Katze ist nicht krank, [B:*sondern müde].
Mein Zimmer ist eng, [B:*aber gemütlich].
Der Film ist nicht traurig, [B:*sondern lustig].
Der Hund ist gross, [B:*aber ängstlich].
Das Heft ist nicht blau, [B:*sondern grün].`,
  A: `
[A:*Mia], dein Schuh ist offen.
Wo warst du gestern, [A:*Ben]?
[A:*Opa], erzähl uns einen Witz!
Das Essen ist bereit, [A:*Papa].
[A:*Nina], hast du mein Buch?
Warte auf mich, [A:*Tim]!
[A:*Lara], dein Bus fährt ab!
Kannst du singen, [A:*Ali]?
[A:*Emma], du hast gewonnen.
Hier liegt deine Brille, [A:*Oma].
[A:*Noah], mach das Licht aus!
Wie geht es dir, [A:*Sara]?`,
  N: `
Tim bleibt im Bett, [N:*weil er Fieber hat].
[N:*Wenn es regnet], bleiben wir drin.
Ich weiss, [N:*dass du recht hast].
Lea liest, [N:*bis das Licht ausgeht].
[N:*Als der Zug kam], stiegen alle ein.
Ben fragt, [N:*ob wir mitspielen].
Oma lacht, [N:*obwohl sie müde ist].
[N:*Weil die Tür klemmt], holt Papa Öl.
Wir warten, [N:*bis der Regen aufhört].
Mia glaubt, [N:*dass ihr Hamster träumt].
[N:*Bevor Ali isst], wäscht er die Hände.
Nina friert, [N:*wenn der Wind bläst].`,
  Z: `
Lea spart, [Z:um ein Zelt *zu *kaufen].
Tim geht, [Z:ohne ein Wort *zu *sagen].
Ben schläft, [Z:statt den Tisch *zu *decken].
Mia hat Lust, [Z:ins Kino *zu *gehen].
Es ist verboten, [Z:hier Feuer *zu *machen].
Papa rennt, [Z:um den Bus *zu *erreichen].
Ali hat Angst, [Z:im Dunkeln *zu *schlafen].
Opa liest, [Z:ohne eine Brille *zu *tragen].
Es macht Spass, [Z:im Schnee *zu *spielen].
Nina zeichnet, [Z:statt den Text *zu *lesen].
Emma hat die Idee, [Z:ein Floss *zu *bauen].
Noah lernt, [Z:um die Prüfung *zu *bestehen].`,
  E: `
*Rex, [E:unser Hund], bellt laut.
Dort steht *Frau *Keller, [E:unsere Lehrerin].
*Tim, [E:mein Bruder], kocht heute.
Wir besuchen *Eva, [E:meine Tante].
*Der *Säntis, [E:ein hoher Berg], ist weiss.
Auf der Bühne singt *Lara, [E:meine Cousine].
*Herr *Frei, [E:der Hauswart], hat den Schlüssel.
Im Tor steht *Ben, [E:der grösste Spieler].
*Mimi, [E:die Katze von Oma], schläft gern.
Das Lied ist von *Nina, [E:einer Freundin].
*Der *Igel, [E:ein stacheliges Tier], frisst Käfer.
Nebenan wohnt *Herr *Meier, [E:ein Pilot].`,
}
/** Zwei verschiedene Regeln in einem Satz */
export const ZWEI = `
[A:*Mia], bring bitte [L:Brot, Käse *und Milch] mit.
*Rex, [E:unser Hund], bellt, [N:*wenn es läutet].
[A:*Tim], ich warte, [N:*bis du fertig bist].
Lea packt [L:Zelt, Seil *und Lampe] ein, [Z:um im Wald *zu *schlafen].
*Frau *Keller, [E:unsere Lehrerin], ist streng, [B:*aber fair].
[A:*Papa], hast du Lust, [Z:mit mir Karten *zu *spielen]?
[N:*Weil es regnet], spielen wir [L:Schach, Domino *und Karten].
Das Brot ist alt, [B:*aber gut], [A:*Oma].
*Ben, [E:mein Cousin], sammelt [L:Steine, Federn *und Muscheln].
Ali rennt nicht, [B:*sondern hüpft], [N:*weil er sich freut].
*Nina, [E:die Sängerin], übt lange, [Z:um den Preis *zu *gewinnen].
[A:*Opa], das ist kein Hut, [B:*sondern eine Lampe]!
[N:*Als Sara ankam], war *Jan, [E:ihr Bruder], schon weg.
[A:*Noah], du gehst, [Z:ohne die Tür *zu *schliessen]!
Der Koffer ist klein, [B:*aber schwer], [N:*weil Bücher darin liegen].
[A:*Emma], das ist *Luca, [E:mein bester Freund].
Der Clown [L:singt, tanzt *und stolpert], [N:*bis alle lachen].
Es ist verboten, [Z:hier *zu *baden], [A:*Kinder].
*Der *Wal, [E:ein riesiges Tier], ist kein Fisch, [B:*sondern ein Säugetier].
[A:*Lara], weisst du, [N:*wo mein Schlüssel ist]?
Oma bäckt [L:Zopf, Kuchen *und Kekse], [Z:statt Brot *zu *kaufen].
[N:*Wenn Tim übt], ist er müde, [B:*aber zufrieden].
Wir haben [L:Mehl, Butter *und Zucker], [B:*aber keine Eier].
*Mimi, [E:unsere Katze], liebt es, [Z:in der Sonne *zu *liegen].
[A:*Ben], im Keller stehen [L:Ski, Schlitten *und Schuhe].
[A:*Sara], das Eis ist dünn, [B:*aber schön].
[N:*Weil Papa kocht], decken *Tim, [E:mein Bruder], und ich den Tisch.
*Ali, [E:der Torhüter], springt, [Z:um den Ball *zu *fangen].
Mia hat keine Angst, [Z:vom Turm *zu *springen], [N:*weil sie mutig ist].
[A:*Jan], wir gehen nicht rechts, [B:*sondern links].
Im Zoo leben [L:Affen, Bären *und Löwen], [B:*aber keine Wale].
[A:*Lea], ich glaube, [N:*dass der Bus wartet].
*Herr *Frei, [E:der Hauswart], repariert [L:Türen, Fenster *und Lampen].
Nina kommt nicht heute, [B:*sondern morgen], [Z:um uns *zu *helfen].
[A:*Mama], das ist *Eva, [E:meine Trainerin].
[N:*Bevor wir gehen], löscht Opa [L:Licht, Ofen *und Kerzen].
Es tut gut, [Z:am See *zu *sitzen], [A:*Tim].
Der Hund ist alt, [B:*aber er rennt], [N:*wenn er Katzen sieht].
Luca kauft [L:Leim, Papier *und Farbe], [Z:um einen Drachen *zu *bauen].
[A:*Noah], darf *Rex, [E:mein Hund], mitkommen?
Emma fragt, [N:*ob wir Lust haben], [Z:Pizza *zu *essen].
*Der *Rhein, [E:ein langer Fluss], ist tief, [B:*aber sauber].
[A:*Opa], wir haben [L:gekocht, gewaschen *und geputzt]!
*Lara, [E:meine Cousine], weint, [N:*weil ihr Fisch krank ist].
Das ist kein Spiel, [B:*sondern Ernst], [A:*Ben].
Ali geht, [Z:ohne uns *zu *fragen], [N:*weil er wütend ist].
Auf dem Tisch liegen [L:Hefte, Stifte *und Bücher], [A:*Mia].
*Frau *Roth, [E:die Köchin], hat vergessen, [Z:die Suppe *zu *salzen].`
/** Zu jedem Satz zwei Stellen, wo Mia ein falsches Komma setzt */
export const FALSCH = [`
Am Morgen^ trinkt Lea^ [L:Tee, Milch *oder Saft].
Der alte Hund^ schläft, [N:*weil^ er müde ist].
Tim spart, [Z:um^ ein Velo^ *zu *kaufen].
[A:*Mia], du hast^ heute^ Geburtstag.
Der Tee ist heiss, [B:*aber^ sehr^ gut].
*Rex, [E:unser^ Hund], liegt^ im Korb.
Im Zoo^ sehen wir [L:Affen, Löwen^ *und Bären].
[N:*Wenn^ die Sonne scheint], gehen^ wir baden.
Ben hat^ Lust, [Z:ein Bild^ *zu *malen].
Heute^ kommst^ du zu spät, [A:*Ali].
Das ist kein Apfel, [B:*sondern^ eine^ Birne].
Wir besuchen^ *Eva, [E:meine^ Tante].
Nach der Schule^ [L:spielt, liest^ *und zeichnet] Nina.
Opa weiss, [N:*dass^ der Bus^ später kommt].
Es ist verboten, [Z:hier^ Lärm^ *zu *machen].
[A:*Papa], im Keller^ brennt^ noch Licht.
Der Film ist lang, [B:*aber^ nie^ langweilig].
Vor dem Haus^ steht *Herr *Frei, [E:der^ Hauswart].
Oma pflanzt^ [L:Rosen, Tulpen^ *und Nelken].
Die kleine Maus^ wartet, [N:*bis^ die Katze schläft].
Emma geht, [Z:ohne^ das Licht^ *zu *löschen].
Am Sonntag^ gehen^ wir wandern, [A:*Sara].
Noah trinkt nicht Tee, [B:*sondern^ kaltes^ Wasser].
*Der *Storch, [E:ein^ grosser Vogel], baut^ sein Nest.`, `
In der Pause^ essen alle [L:Brot, Obst *oder Nüsse].
Die Kinder aus der ersten Klasse^ lachen, [N:*weil der Clown stolpert].
Mia rennt los, [Z:um den Hund^ *zu *fangen].
[A:*Tim], am Montag^ beginnt das Training.
Die Prüfung war schwierig, [B:*aber^ kurz].
*Lara, [E:meine^ Schwester], spielt Trompete.
Ali [L:lacht, winkt^ *und ruft].
[N:*Als^ der Wecker klingelte], schlief Ben noch.
Nina hat vergessen, [Z:den Brief^ *zu *schreiben].
Nach dem Essen^ räumst du auf, [A:*Noah].
Das ist kein See, [B:*sondern^ ein Teich].
Heute Abend^ kocht *Luca, [E:der Freund von Emma].
Im Schrank hängen [L:Hosen, Röcke^ *und Jacken].
Der Mann mit dem Hut^ fragt, [N:*ob der Platz frei ist].
Papa kommt, [Z:ohne^ einen Schirm *zu *haben].
[A:*Oma], dein roter Schal^ liegt im Auto.
Der Turm ist alt, [B:*aber^ stabil].
Mitten im Wald^ wohnt *Bruno, [E:ein alter Bär].
Wir brauchen [L:Seil, Karte^ *und Lampe].
Sara merkt, [N:*dass^ jemand an der Tür steht].
Es ist gefährlich, [Z:auf das Eis^ *zu *gehen].
Mit deinem neuen Velo^ bist du schnell, [A:*Jan].
Die Blume ist nicht echt, [B:*sondern^ aus Papier].
*Das *Alphorn, [E:ein langes Instrument], klingt^ tief.`]
/** Regel | Auftrag | der fertige Satz */
export const SCHREIBEN = `
Zähle alles in einem Satz auf: «Ich kaufe Brot. Ich kaufe Käse. Ich kaufe Milch.» Vor dem letzten steht «und».|Ich kaufe [L:Brot, Käse *und Milch].
Verbinde die Sätze mit «weil»: «Tim friert. Er hat keine Jacke.» Beginne mit «Tim».|Tim friert, [N:*weil er keine Jacke hat].
Füge den Einschub «unser Hund» direkt nach «Rex» ein: «Rex schläft im Korb.»|*Rex, [E:unser Hund], schläft im Korb.
Sage «Komm sofort her!» zu Ben. Die Anrede steht am Anfang.|[A:*Ben], komm sofort her!
Verbinde die Sätze mit «um … zu»: «Lea rennt. Sie will den Bus erreichen.» Beginne mit «Lea».|Lea rennt, [Z:um den Bus *zu *erreichen].
Verbinde die Sätze mit «aber» und schreibe kein Wort doppelt: «Der Koffer ist klein. Der Koffer ist schwer.»|Der Koffer ist klein, [B:*aber schwer].
Zähle alles in einem Satz auf: «Der Hund ist jung. Der Hund ist wild. Der Hund ist frech.» Vor dem letzten steht «und».|Der Hund ist [L:jung, wild *und frech].
Verbinde die Sätze mit «dass»: «Mia hofft etwas. Der Zug kommt.» Beginne mit «Mia hofft».|Mia hofft, [N:*dass der Zug kommt].
Füge den Einschub «meine Tante» direkt nach «Eva» ein: «Eva wohnt in Genf.»|*Eva, [E:meine Tante], wohnt in Genf.
Sage «Wo ist mein Schal?» zu Oma. Die Anrede steht am Schluss.|Wo ist mein Schal, [A:*Oma]?
Verbinde die Sätze mit «ohne … zu»: «Ali geht. Er sagt kein Wort.» Beginne mit «Ali».|Ali geht, [Z:ohne ein Wort *zu *sagen].
Verbinde die Sätze mit «sondern» und schreibe kein Wort doppelt: «Das ist kein Hund. Das ist ein Fuchs.»|Das ist kein Hund, [B:*sondern ein Fuchs].
Zähle alles in einem Satz auf: «Nina singt. Nina tanzt. Nina lacht.» Vor dem letzten steht «und».|Nina [L:singt, tanzt *und lacht].
Verbinde die Sätze mit «wenn»: «Es schneit. Wir bauen ein Iglu.» Beginne mit «Wenn».|[N:*Wenn es schneit], bauen wir ein Iglu.
Füge den Einschub «der Hauswart» direkt nach «Herr Frei» ein: «Herr Frei mäht den Rasen.»|*Herr *Frei, [E:der Hauswart], mäht den Rasen.
Sage «Du hast gewonnen!» zu Sara. Die Anrede steht am Anfang.|[A:*Sara], du hast gewonnen!
Verbinde die Sätze mit «statt … zu»: «Jan spielt. Eigentlich sollte er den Tisch decken.» Beginne mit «Jan».|Jan spielt, [Z:statt den Tisch *zu *decken].
Verbinde die Sätze mit «aber» und schreibe kein Wort doppelt: «Die Schnecke ist langsam. Die Schnecke ist stark.»|Die Schnecke ist langsam, [B:*aber stark].
Zähle alles in einem Satz auf: «Im Teich leben Frösche. Im Teich leben Fische. Im Teich leben Enten.» Vor dem letzten steht «und».|Im Teich leben [L:Frösche, Fische *und Enten].
Verbinde die Sätze mit «obwohl»: «Opa schwimmt. Das Wasser ist kalt.» Beginne mit «Opa».|Opa schwimmt, [N:*obwohl das Wasser kalt ist].
Füge den Einschub «ein hoher Berg» direkt nach «Säntis» ein: «Der Säntis steht in der Ostschweiz.»|*Der *Säntis, [E:ein hoher Berg], steht in der Ostschweiz.
Sage «Der Film beginnt.» zu Luca. Die Anrede steht am Schluss.|Der Film beginnt, [A:*Luca].
Mache einen Satz mit «zu»: «Emma hat Lust. Sie will ein Lied singen.» Beginne mit «Emma hat Lust».|Emma hat Lust, [Z:ein Lied *zu *singen].
Verbinde die Sätze mit «sondern» und schreibe kein Wort doppelt: «Der Ball ist nicht rot. Der Ball ist blau.»|Der Ball ist nicht rot, [B:*sondern blau].`
/** Kleine Texte, die Sätze sind mit # getrennt */
export const TEXTE = [`
[A:*Mia], die Ferien beginnen!#Wir packen [L:Hut, Brille *und Badehose] ein.
Heute ist es kalt, [B:*aber sonnig].#Tim zieht Handschuhe an, [N:*weil er friert].
*Rex, [E:unser Hund], ist weg.#Alle helfen, [Z:um ihn *zu *finden].
Lea hat Geburtstag.#Sie bekommt [L:Bücher, Farben *und ein Velo].#[A:*Lea], wir gratulieren dir!
[N:*Wenn die Glocke läutet], rennen alle hinaus.#Dort spielen sie [L:Fangen, Fussball *oder Verstecken].
Ben kocht nicht Reis, [B:*sondern Nudeln].#*Nina, [E:seine Schwester], hilft ihm.
Oma hat vergessen, [Z:das Fenster *zu *schliessen].#Nun ist der Boden nass, [N:*weil es regnet].
Hast du Hunger, [A:*Ali]?#Die Suppe ist heiss, [B:*aber fein].
*Frau *Keller, [E:unsere Lehrerin], bringt eine Kiste.#Darin sind [L:Steine, Knochen *und Muscheln].
Es ist schwierig, [Z:einen Drachen *zu *bauen].#Papa hilft, [N:*bis alles hält].
Das ist keine Katze, [B:*sondern ein Marder]!#[A:*Opa], hol die Lampe!
Am See gibt es [L:Enten, Schwäne *und Frösche].#Emma bleibt, [Z:um sie *zu *zeichnen].
[N:*Als Noah heimkam], war niemand da.#Auf dem Tisch lag ein Brief, [B:*aber ohne Namen].
[A:*Sara], hörst du die Musik?#Dort spielt *Jan, [E:mein Cousin].
Der Zug fährt nicht heute, [B:*sondern morgen].#Wir warten, [Z:ohne *zu *klagen].
Im Zelt ist es [L:warm, dunkel *und still].#Luca schläft ein, [N:*bevor der Mond aufgeht].
*Mimi, [E:die Katze], sitzt auf dem Dach.#[A:*Papa], wir brauchen eine Leiter!
Lara hat die Idee, [Z:ein Theater *zu *gründen].#Sie sucht [L:Kleider, Hüte *und Masken].
Wir wissen, [N:*dass der Schatz hier liegt].#Die Karte ist alt, [B:*aber genau].
Warte auf mich, [A:*Tim]!#Ich komme, [N:*sobald ich fertig bin].
Der Koch [L:rührt, probiert *und lacht].#*Herr *Vogt, [E:ein Gast], klatscht.
Ali geht schwimmen, [Z:statt Klavier *zu *üben].#Das Wasser ist tief, [B:*aber warm].
[A:*Nina], schau hinauf!#Dort fliegt *ein *Adler, [E:ein seltener Vogel].
[N:*Weil der Strom fehlt], ist es dunkel.#Oma holt [L:Kerzen, Zündhölzer *und Decken].`, `
[A:*Tim], heute gehen wir in den Zoo.#Dort leben [L:Affen, Bären *und Tiger].#Wir bleiben, [N:*bis er schliesst].
Mia hat Lust, [Z:einen Kuchen *zu *backen].#Sie nimmt [L:Mehl, Eier *und Zucker].#Der Teig ist süss, [B:*aber klebrig].
*Ben, [E:mein Bruder], ist krank.#Er bleibt im Bett, [N:*weil er hustet].#Gute Besserung, [A:*Ben]!
[N:*Als es dunkel wurde], hörten wir Schritte.#Es war kein Dieb, [B:*sondern Opa].#Er kam, [Z:um uns *zu *wecken].
Im Wald ist es [L:kühl, feucht *und still].#*Rex, [E:unser Hund], schnuppert.#Er findet keinen Hasen, [B:*sondern einen Schuh].
[A:*Papa], das Auto macht Lärm!#Er steigt aus, [Z:um den Motor *zu *prüfen].#Dann merkt er, [N:*dass ein Rad fehlt].
Lea spielt nicht Flöte, [B:*sondern Trommel].#*Herr *Meier, [E:der Nachbar], klopft an die Wand.#[A:*Lea], spiel leiser!
Das Boot ist alt, [B:*aber stabil].#Wir laden [L:Zelt, Kocher *und Essen] ein.#[N:*Wenn der Wind dreht], fahren wir los.
Ali hat Angst, [Z:vom Brett *zu *springen].#*Nina, [E:seine Trainerin], macht ihm Mut.#Er springt, [N:*obwohl er zittert].
[A:*Oma], wir haben gekocht!#Es gibt [L:Salat, Suppe *und Eis].#Setz dich, [N:*bevor alles kalt wird].
Emma sucht ihren Schlüssel.#Er liegt nicht im Flur, [B:*sondern im Kühlschrank].#[A:*Emma], das ist lustig!#Sie lacht, [N:*bis sie weint].
Am Markt verkauft *Frau *Roth, [E:eine Bäuerin], Käse.#Er riecht stark, [B:*aber gut].#Papa probiert, [Z:ohne *zu *zögern].
[N:*Weil Schnee liegt], fährt kein Bus.#Die Kinder gehen zu Fuss, [Z:statt *zu *warten].#Sie [L:rutschen, rennen *und lachen].
Hörst du das, [A:*Noah]?#*Bruno, [E:der Bär], schnarcht.#Wir schleichen weg, [Z:um ihn nicht *zu *wecken].
Der Zauberer ist jung, [B:*aber berühmt].#Aus dem Hut kommen [L:Tücher, Blumen *und eine Taube].#Niemand weiss, [N:*wie er das macht].
Jan träumt davon, [Z:auf den Mond *zu *fliegen].#[A:*Jan], dort gibt es keine Luft!#Er nickt, [B:*aber er träumt weiter].
*Mimi, [E:unsere Katze], schläft den ganzen Tag.#[N:*Wenn es Nacht wird], geht sie hinaus.#Dann jagt sie [L:Mäuse, Käfer *und Falter].
[A:*Luca], das Spiel beginnt!#Er zieht nicht die Schuhe an, [B:*sondern die Pantoffeln].#Alle warten, [N:*bis er es merkt].
Sara schreibt [L:Karten, Briefe *und Gedichte].#Sie hat das Ziel, [Z:ein Buch *zu *schreiben].#*Eva, [E:ihre Tante], druckt es.
Es ist verboten, [Z:hier *zu *angeln].#*Der *See, [E:ein Schutzgebiet], ist klein.#[A:*Tim], pack die Rute ein!
Oma fragt, [N:*ob wir Hunger haben].#Wir wollen keine Suppe, [B:*sondern Pizza].#Darauf kommen [L:Käse, Pilze *und Oliven].
Der Turm ist hoch, [B:*aber sicher].#Lara steigt hinauf, [Z:um die Stadt *zu *sehen].#Oben winkt sie, [N:*obwohl uns niemand sieht].
Kommst du, [A:*Ali]?#Der Film ist [L:lustig, spannend *und kurz].#*Ben, [E:der Hauptdarsteller], ist mein Freund.
[N:*Bevor die Reise beginnt], prüft Papa das Velo.#Er hat vergessen, [Z:die Reifen *zu *pumpen].#[A:*Papa], beeil dich!`, `
[A:*Mia], weisst du, [N:*wo der Schatz liegt]?#Die Karte zeigt einen Baum neben dem Fluss.#Wir nehmen [L:Schaufel, Seil *und Lampe] mit.
*Rex, [E:unser Hund], bellt, [N:*wenn jemand kommt].#Heute ist er still und liegt im Garten.#Er ist nicht krank, [B:*sondern müde].
Am Abend sitzen alle am Feuer.#Opa erzählt, [N:*wie er einen Bären traf].#[A:*Opa], hattest du Angst, [Z:allein *zu *schlafen]?
[N:*Weil Lea fehlt], spielt *Tim, [E:mein Bruder], im Tor.#Er hält fast jeden Ball.#Das Team ist klein, [B:*aber stark].
Im Museum steht ein altes Schiff aus Holz.#*Frau *Keller, [E:unsere Lehrerin], erklärt [L:Segel, Mast *und Anker].#Es ist verboten, [Z:das Holz *zu *berühren].
Ben rennt, [Z:um den Zug *zu *erreichen], [B:*aber er stolpert].#Der Zug fährt ohne ihn ab.#[A:*Ben], bald kommt ein neuer!
[A:*Papa], das ist kein Salz, [B:*sondern Zucker]!#Die Suppe schmeckt nun wie ein Dessert.#Wir essen sie, [N:*weil wir hungrig sind].
In der Nacht kam ein starker Sturm.#[N:*Als wir aufwachten], lagen [L:Äste, Ziegel *und Blätter] im Hof.#Papa hatte die Aufgabe, [Z:die Strasse *zu *räumen].
*Nina, [E:die Kapitänin], hat die Idee, [Z:nach Norden *zu *segeln].#Der Wind bläst kräftig von hinten.#Alle sind nass, [B:*aber glücklich].
Unsere Klasse besucht einen Bauernhof.#Dort leben [L:Kühe, Hühner *und Ziegen], [B:*aber keine Schweine].#Emma fragt, [N:*ob sie melken darf].
[A:*Noah], du gehst, [Z:ohne dich *zu *verabschieden]!#Er dreht sich um und wird rot.#Dann winkt er, [N:*bis wir lachen].
Auf dem Markt duftet es nach Brot.#*Herr *Frei, [E:der Bäcker], verkauft [L:Zopf, Brötchen *und Kuchen].#Der Kuchen ist klein, [B:*aber teuer].
Ali übt jeden Tag eine Stunde.#Er hat das Ziel, [Z:im Zirkus *zu *arbeiten], [N:*weil er gern jongliert].#[A:*Ali], pass auf die Teller auf!
[N:*Wenn der Mond scheint], heult *Bruno, [E:der alte Wolf].#Die Tiere im Tal hören ihn gut.#Er ist nicht böse, [B:*sondern einsam].
Sara findet im Sand eine Flasche.#Darin steckt kein Schiff, [B:*sondern ein Brief], [A:*Jan].#Sie öffnet ihn, [Z:ohne lange *zu *überlegen].
Wir bauen mit Oma eine Hütte.#[A:*Oma], wir brauchen [L:Bretter, Nägel *und Leim]!#Sie lacht, [N:*obwohl es regnet].
*Mimi, [E:unsere Katze], klettert hoch, [B:*aber nicht hinunter].#Die Feuerwehr kommt mit einer langen Leiter.#Nun ist Mimi froh, [N:*dass sie wieder unten ist].
Luca kauft [L:Leim, Papier *und Schnur], [Z:um einen Drachen *zu *bauen].#Am Nachmittag steht er auf dem Hügel.#[A:*Luca], halt die Schnur fest!
Heute gibt es in der Schule keinen Strom.#[N:*Weil das Licht fehlt], holt *Herr *Vogt, [E:der Direktor], Kerzen.#Es ist dunkel, [B:*aber gemütlich].
[A:*Lara], hast du Zeit, [Z:mir *zu *helfen]?#Mein Hamster sitzt unter dem Schrank.#Er kommt heraus, [N:*sobald es Futter gibt].
Der Zug hält mitten auf der Brücke.#Alle fragen, [N:*was passiert ist], [B:*aber niemand weiss es].#*Eva, [E:die Schaffnerin], beruhigt uns.
Tim [L:hustet, niest *und friert], [N:*weil er im Regen stand].#Nun liegt er mit Tee im Bett.#[A:*Tim], bleib heute zu Hause!
Am Seil hängen bunte Lampen und Fahnen.#Es macht Spass, [Z:ein Fest *zu *planen], [A:*Kinder].#Wir haben Musik, [B:*aber keinen Kuchen].
*Der *Igel, [E:ein scheues Tier], frisst [L:Käfer, Würmer *und Schnecken].#Im Winter schläft er unter Blättern.#Es ist wichtig, [Z:ihn nicht *zu *stören].`]
