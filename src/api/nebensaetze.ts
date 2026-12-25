/* Deutsch, Thema «Haupt- und Nebensätze» (d11). Level 1: Teilsätze und Personalformen finden, Hauptsatz und Nebensatz unterscheiden.
   Wie die Sätze geschrieben sind: siehe nebensatzSatz.ts. */
import type { Aufgabe, Schwierigkeit } from './types'
import type { ErkBild, ErkKarte, GliederStand } from './erklaerungKarte'
import { wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import { sprachAufgaben, type Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { alleWoerter, HAUPT, liesGefuege, liesTeilsatz, nameVon, NEBEN, nur, pfKarte, pfKarten, satzBild, welcherKarte, type Gefuege, type Teilsatz } from './nebensatzSatz'

/* ---------- 1. Personalformen antippen ---------- */
const PERSONALFORMEN = [`
ich *bleibe im Bett|weil ich krank *bin
Lea *lacht laut|weil der Witz lustig *ist
Tim *trinkt Wasser|weil er Durst *hat
wir *spielen drinnen|wenn es *regnet
der Hund *bellt|wenn es an der Tür *klingelt
Papa *kocht Suppe|obwohl er müde *ist
ich *weiss|dass du gern *liest
Mia *wartet hier|bis der Bus *kommt
das Baby *weint|weil es Hunger *hat
Oma *freut sich|dass wir bei ihr *sind
Ben *trägt eine Jacke|obwohl die Sonne *scheint
die Katze *schläft|bis der Wecker *klingelt
ich *nehme den Schirm|wenn dunkle Wolken *kommen
Nina *hofft|dass morgen Schnee *fällt
wir *bleiben im Wasser|bis wir kalte Füsse *haben
der Lehrer *lobt uns|weil wir fleissig *üben
Opa *singt|wenn er im Garten *arbeitet
Noah *geht zu Fuss|obwohl der Weg weit *ist
die Kinder *rennen hinaus|wenn die Pause *beginnt
ich *glaube|dass der Zug bald *kommt
Emma *isst keinen Kuchen|weil sie Bauchweh *hat
der Igel *schläft|bis der Frühling *kommt
Lara *übt Klavier|obwohl ihre Freunde draussen *spielen
das Eis *schmilzt|weil es in der Sonne *steht`, `
wenn es am Sonntag *regnet|*spielen wir drinnen
weil der Wecker nicht *klingelt|*verschläft Papa
obwohl Tim Angst *hat|*springt er vom Turm
als der Zug im Bahnhof *hielt|*stiegen viele Leute ~aus
Sara *bleibt wach|weil sie *hofft|dass der Vater noch *kommt
als Mia das Geschenk *sah|*strahlte sie
bis das Essen fertig *ist|*decken wir den Tisch
dass der Hund so schnell *rennt|*überrascht alle
wenn du mir *hilfst|*sind wir schneller fertig
Opa *erzählt|dass er als Kind kein Telefon *hatte|weil es zu teuer *war
weil die Strasse nass *war|*rutschte das Velo ~weg
obwohl der Film traurig *war|*lachte Ben am Schluss
wenn der Wind stark *bläst|*fliegt der Drachen hoch
wenn wir einen Ausflug *machen|*warten wir|bis alle da *sind
als das Licht plötzlich *ausging|*schrie jemand
weil Lara gut *zielt|*gewinnt sie oft
der Bäcker *steht früh ~auf|weil die Leute am Morgen frisches Brot *wollen
wenn die Ampel rot *ist|*halten alle Autos
obwohl Noah leise *spricht|*hören ihn alle
als ich die Tür *öffnete|*sah ich|dass niemand da *war
bis der Regen *aufhört|*sitzen wir unter dem Dach
weil Emma ihr Znüni *vergass|*teilte ich mein Brot mit ihr
als wir in Bern *ankamen|*schien die Sonne
ich *weiss|dass Papa *schimpft|wenn ich zu spät *komme`, `
Mia *hat ~gelacht|als der Clown ~gestolpert *ist
Ben *will heute ~kochen|weil seine Eltern müde *sind
wenn wir das Spiel ~gewonnen *haben|*dürfen wir ~jubeln
ich *habe den Bus ~verpasst|weil ich zu lange ~geschlafen *habe
obwohl Lea kaum ~geübt *hat|*kann sie das Lied ~spielen
Papa *wird ~schimpfen|wenn er die Scherben *sieht
weil es die ganze Nacht ~geschneit *hat|*müssen wir Schnee ~schaufeln
Tim *hat ~gehofft|dass seine Tante ihn ~abholen *kann
als der Film ~begonnen *hat|*sind alle still ~geworden
Oma *möchte im Garten ~sitzen|bis die Sonne ~untergegangen *ist
der Dieb *ist ~geflohen|obwohl die Polizei schon ~gekommen *war
wenn du deine Aufgaben ~gemacht *hast|*darfst du draussen ~spielen
Nina *hat ~gemerkt|dass jemand ihr Velo ~genommen *hat
weil der Hund Angst ~bekommen *hat|*ist er unter das Bett ~gekrochen
wir *müssen ~warten|bis der Regen ~aufgehört *hat
als Noah die Kiste ~öffnen *wollte|*ist der Deckel ~zerbrochen
Sara *hat das Rennen ~beendet|obwohl sie ~gestürzt *ist
ich *werde dich ~anrufen|wenn wir ~angekommen *sind
der Lehrer *hat ~gesagt|dass wir morgen ins Museum ~gehen *werden
obwohl das Wasser kalt ~gewesen *ist|*haben alle ~gebadet
weil Emma ihren Schlüssel ~verloren *hat|*kann sie nicht ins Haus ~gehen
das Kind *hat so lange ~geweint|bis die Mutter ~gekommen *ist
dass wir das Spiel ~verloren *haben|*hat uns nicht ~gestört
Opa *konnte nicht ~schlafen|weil ein Vogel laut ~gesungen *hat`]
const FORM_HINWEISE: Roh['hinweise'] = ['Suche zuerst alle Verben im Satz.', 'Die Personalform passt zur Person: ich gehe, du gehst. Setze eine andere Person ein. Was sich ändert, ist die Personalform.', 'Ein Beispiel: «Papa kocht, weil Oma kommt.» Die Personalformen sind «kocht» und «kommt».']
/** Tipp zu einem Wort, das keine Personalform ist */
const keineForm = (x: Teilsatz, i: number) => (x.starr.includes(i) ? `«${nur(x.w[i])}» gehört zum Verb, aber es bleibt immer gleich. Welches Wort im gleichen Teil ändert sich mit der Person?` : `«${nur(x.w[i])}» ist kein Verb. Welches Wort ändert sich, wenn du «du» statt «ich» einsetzt?`)
/** Das Spiel «Personalformen antippen». gesucht: Nummern der Teilsätze, sonst alle */
function formSpiel(g: Gefuege, gesucht = g.teile.map((_, i) => i), fallePf = ''): SpracheSpiel {
  const l = alleWoerter(g)
  return {
    art: 'sSatz', woerter: l.map((w) => w.t), farben: [10], richtig: l.map(({ nr, i }) => (gesucht.includes(nr) && g.teile[nr].v === i ? '10' : '')), fallen: l.map(({ nr, i }) => (g.teile[nr].v === i ? fallePf : keineForm(g.teile[nr], i))),
    fehlt: g.teile.length > 2 ? 'Bis hier stimmt es. Schau in jedem Teil zwischen den Kommas.' : 'Bis hier stimmt es. Schau auch auf der anderen Seite des Kommas.',
  }
}
const pfListe = (g: Gefuege) => { const l = g.teile.map((x) => `«${x.w[x.v]}»`); return `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` }
const formen = (s: Schwierigkeit): Roh[] => zeilen(PERSONALFORMEN[s - 1]).map(liesGefuege).map((g): Roh => ({
  art: `f${s}`, frage: s === 1 ? 'Tippe die zwei Personalformen an.' : 'Tippe alle Personalformen an.', weg: `Die Personalformen sind ${pfListe(g)}. In jedem Teil des Satzes steht eine.`,
  spiel: formSpiel(g), hinweise: FORM_HINWEISE, schritte: () => pfKarten(g),
}))

/* ---------- 2. Wie viele Teilsätze? ---------- */
const ANZAHL = [`
Tim *lacht|weil der Witz lustig *ist
der Vogel *singt am Morgen
ich *komme|wenn ich fertig *bin
Lea *weiss|dass der Laden zu *ist
am Montag *haben wir Turnen
Papa *schläft|obwohl der Hund *bellt
wir *warten|bis Oma *kommt
die Kinder *spielen im Hof Fussball
wenn es *schneit|*baue ich einen Schneemann
Mia *weint|weil ihr Ballon *platzt
mein Bruder *isst gern Spaghetti
als der Wecker *klingelte|*schlief Ben noch
ich *hoffe|dass du bald gesund *bist
im Sommer *baden wir im See
obwohl es *regnet|*geht Opa ~spazieren
Nina *bleibt|bis das Spiel aus *ist
der Zug *fährt heute nicht
weil ich Hunger *habe|*esse ich einen Apfel
die Katze *faucht|wenn ein Hund *kommt
der alte Baum *trägt viele Äpfel
der Lehrer *sagt|dass die Pause *beginnt
als es dunkel *wurde|*gingen wir heim
Sara *malt ein rotes Haus
Noah *rennt|obwohl er Zeit *hat`, `
nach dem langen Regen *scheint am Abend wieder die Sonne
ich *weiss|dass du *lügst
an einem kalten Morgen im Januar *fährt Papa mit dem Velo zur Arbeit
wenn du *rufst|*komme ich
die Kinder aus der vierten Klasse *singen am Freitag im grossen Saal
es *zischt|weil Wasser *kocht
trotz des starken Windes *fliegt der kleine Vogel über den breiten Fluss
ich *warte|bis du *kommst
wegen der vielen Autos *dauert der Weg in die Stadt heute eine Stunde
als sie *sang|*schwiegen alle
mein Grossvater aus Basel *erzählt uns am Abend eine lange Geschichte
er *friert|obwohl er *rennt
während der langen Fahrt nach Italien *schläft meine kleine Schwester im Auto
sie *hofft|dass es *schneit
vor dem Schlafen *liest Mama meinem Bruder ein Kapitel aus dem dicken Buch ~vor
wenn es *donnert|*bellt Rex
seit dem letzten Sommer *wohnt eine Familie aus Spanien im Haus neben uns
er *lacht|weil es *kitzelt
bis_zum_Ende der Ferien *bleiben meine Cousins bei uns auf dem Bauernhof
obwohl ich *übe|*verliere ich
nach einer langen Suche *findet Lea ihren Schlüssel hinter dem grünen Sofa
ich *spüre|dass jemand *kommt
die schnellste Läuferin der Schule *gewinnt am Samstag einen goldenen Pokal
als es *klopfte|*erschrak ich`, `
als ich *heimkam|*schlief Oma schon|weil sie müde *war
am Samstag *haben wir Äpfel, Birnen und Nüsse ~gesammelt
Lea *hat ~gelesen|bis das Licht ~ausgegangen *ist
ich *glaube|dass Tim *weint|weil er ~verloren *hat
meine Schwester *möchte später einmal in Afrika Löwen, Affen und Elefanten ~fotografieren
Papa *hat Mehl, Zucker und Eier ~gekauft|weil er einen Kuchen ~backen *will
wenn der Hund *bellt|*weiss ich|dass jemand vor der Tür *steht
der müde Wanderer *hat kurz vor dem Gipfel seine letzte Flasche Wasser ~getrunken
obwohl es ~geregnet *hat|*sind wir mit Zelt, Kocher und Schlafsack ~losgezogen
Mia *sagt|dass sie *wartet|bis der Regen *aufhört
in der Nacht *hat ein lauter Donner alle Kinder im Lager ~geweckt
wir *können erst ~essen|wenn alle ihre Hände ~gewaschen *haben
weil der Bus nicht *kam|*rief ich Papa ~an|obwohl er ~arbeiten *musste
heute *müssen Nico, Sara, Ali und Emma nach der Schule das Klassenzimmer ~putzen
dass du mir ~geholfen *hast|*werde ich nie ~vergessen
Opa *freut sich|wenn wir *anrufen|weil er oft allein *ist
wegen des Sturms *wird der Zug nach Chur heute nicht mehr ~fahren
Nina *hat Stifte, Papier und Schere ~mitgebracht|weil wir ~basteln *wollen
als die Lehrerin *fragte|*merkte Noah|dass er das Heft ~vergessen *hatte
das kleine, freche Äffchen *hat dem Wärter den Schlüssel ~gestohlen
wenn du Mut, Kraft und Geduld *hast|*kannst du den Berg ~besteigen
obwohl ich müde *war|*blieb ich wach|bis der Film zu Ende *war
zum Geburtstag *hat Lara ein Buch, einen Ball und zwei Karten fürs Kino ~bekommen
der Bauer *hat ~gewartet|bis alle Kühe im Stall ~gewesen *sind`]
const ZAHLWORT = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn']
const ANZAHL_HINWEISE: Roh['hinweise'] = ['Die Länge des Satzes hilft dir nicht. Achte auf die Verben.', 'Suche jede Personalform. Zu jeder gehört genau ein Teilsatz.', 'Ein Beispiel: «Ben hat geschlafen, bis der Wecker klingelte.» Die Personalformen sind «hat» und «klingelte». Also hat dieser Satz zwei Teilsätze.']
/** Tipp zu jeder falschen Zahl, auch wenn sie als Wort dasteht */
function zahlTipps(g: Gefuege): Record<string, string> {
  const n = g.teile.length, kommas = g.text.split(',').length - 1, l: Record<string, string> = {}
  ZAHLWORT.forEach((wort, z) => {
    if (z === n) return
    const t = z > n && (z === kommas || z === kommas + 1) ? 'Nicht jedes Komma trennt Teilsätze. Zähle die Personalformen.' : z < n ? (z ? 'Es gibt noch eine Personalform. Lies den Satz bis zum Schluss.' : 'Jeder Satz hat mindestens eine Personalform. Suche sie zuerst.') : 'So viele Personalformen hat der Satz nicht. Prüfe jedes Verb: Passt es zu einer Person?'
    l[String(z)] = t; l[wortSchluessel(wort)] = t
  })
  return l
}
/** Personalformen zählen: Jede bekommt eine Nummer, und um ihren Teilsatz wächst ein Rahmen */
function zaehlKarten(g: Gefuege): ErkKarte[] {
  const n = g.teile.length, bis = (k: number) => { const l = g.teile.map((_, i) => i).slice(0, k); return { verben: l, auf: k ? g.teile.map((_, i) => i).slice(1, k + 1) : [], rahmen: n > 1 ? l : [], schild: 'zahl' as const } }
  const karten = g.teile.map((x, k) => pfKarte(k ? 'Die nächste Personalform' : 'Die erste Personalform', k ? 'Es gibt noch eine Personalform. Welches Wort ist es?' : `Suche die ${n > 1 ? 'erste ' : ''}Personalform. Welches Wort ist es?`, x, satzBild(g, bis(k), bis(k + 1)), n > 1 ? `Zu «${x.w[x.v]}» gehört der Teilsatz «${k ? x.text : gross(x.text)}».` : `«${x.w[x.v]}» passt zur Person. Es ist die Personalform.`))
  if (n > 1) return karten
  const starr = g.teile[0].starr.map((i) => `«${nur(g.teile[0].w[i])}»`)[0]
  return [...karten, wahlKarte('Noch eine?', 'Gibt es in diesem Satz noch eine Personalform?', satzBild(g, bis(1), { ...bis(1), rahmen: [0] }), ['Ja', 'Nein'], 'Nein', starr ? `Schau auf ${starr}. Ändert sich das Wort, wenn du die Person wechselst?` : 'Lies den Satz bis zum Schluss. Welches Wort ändert sich noch mit der Person?', starr ? `${starr} bleibt immer gleich. Der Rahmen geht um den ganzen Satz.` : 'Es gibt nur diese eine. Der Rahmen geht um den ganzen Satz.')]
}
const anzahl = (s: Schwierigkeit): Roh[] => zeilen(ANZAHL[s - 1]).map(liesGefuege).map((g): Roh => {
  const n = g.teile.length
  return {
    art: `z${s}`, frage: 'Wie viele Teilsätze hat der Satz? Jeder Teilsatz hat eine eigene Personalform.', weg: n > 1 ? `Die Personalformen sind ${pfListe(g)}. Also hat der Satz ${ZAHLWORT[n]} Teilsätze.` : `Es gibt nur eine Personalform: «${g.teile[0].w[g.teile[0].v]}». Also hat der Satz nur einen Teilsatz.`,
    spiel: { art: 'sFall', satz: `${g.text}\nTeilsätze: □`, grund: [''], ohneGrund: true, zahl: true, richtig: [String(n)], mehr: [n === 1 ? ['eins', 'ein', 'einen'] : [ZAHLWORT[n]]], verb: [zahlTipps(g)], eigen: ['Schreibe eine Zahl in das Feld.'] },
    hinweise: ANZAHL_HINWEISE, schritte: () => zaehlKarten(g),
  }
})

/* ---------- 3. Hauptsatz oder Nebensatz? ---------- */
/** wer | Personalform | Rest | Wort oder Angabe für den umgestellten Hauptsatz | Einleitewort. «?» am Anfang: gefragt ist der Hauptsatz */
const WAS_IST = `
ich|bin|müde|heute|weil
Lea|hat|Durst|jetzt|wenn
?der Hund|bellt|laut|in der Nacht|weil
wir|spielen|Karten|am Abend|wenn
Papa|kocht|Suppe|heute|obwohl
?es|regnet|stark|draussen|obwohl
die Kinder|singen|ein Lied|am Morgen|dass
Tim|liest|ein Buch|jetzt|weil
?die Sonne|scheint|warm|heute|wenn
Oma|trinkt|Tee|am Nachmittag|wenn
das Baby|schläft|im Wagen|jetzt|bis
?mein Bruder|kommt|nach Hause|bald|bis
Mia|gewinnt|das Rennen|oft|dass
ihr|habt|Ferien|bald|wenn
?der Zug|fährt|nach Bern|um acht Uhr|dass
du|hilfst|mir|immer|weil
die Katze|sitzt|auf dem Dach|oft|obwohl
?Nina|spielt|Geige|jeden Tag|dass
wir|gehen|ins Kino|am Samstag|wenn
der Lehrer|erzählt|einen Witz|manchmal|wenn
?Ben|findet|seinen Schuh|jetzt|bis
ich|brauche|eine Brille|beim Lesen|weil
der Schnee|liegt|auf der Strasse|im Winter|obwohl
?die Vögel|fliegen|nach Süden|im Herbst|wenn`
const KOERBE = `
der Hund *bellt laut|wenn es *klingelt|obwohl es *regnet|wir *gehen heim
weil der Kuchen gut *schmeckt|Oma *backt einen Kuchen|am Sonntag *kommt Besuch|bis alle satt *sind
dass der Film lustig *war|gestern *war ich im Kino|wir *lachten oft|als das Licht *ausging
Tim *sucht seinen Ball|im Keller *brennt Licht|weil die Tür offen *steht|Papa *schliesst die Tür
wenn die Sonne *scheint|obwohl es kalt *ist|Lea *geht baden|weil sie gern *schwimmt
heute *schneit es stark|die Kinder *bauen einen Schneemann|bis es dunkel *wird|als der Schnee *schmolz
ich *höre ein Geräusch|dass jemand *ruft|wenn ich allein *bin|unter dem Bett *sitzt die Katze
der Bus *hält hier|weil die Ampel rot *ist|bis alle Leute *einsteigen|obwohl niemand *winkt
im Wald *wohnt ein Fuchs|er *jagt in der Nacht|als er ein Huhn *sah|am Tag *schläft er lange
dass Nina *gewinnt|obwohl sie wenig *übt|alle *klatschen laut|nach dem Spiel *gibt es Eis
das Schiff *fährt nach Italien|wenn der Wind *bläst|am Abend *sehen wir Land|weil das Meer ruhig *ist
bis der Zug *kommt|als wir in Bern *waren|dass du mich *suchst|wir *stehen am Bahnhof
Ben *spielt Trompete|am Montag *übt er lange|die Nachbarn *schliessen das Fenster|weil es laut *ist
wenn du *willst|morgen *zeige ich dir den Trick|obwohl er schwierig *ist|der Trick *braucht Zeit
Mama *telefoniert mit Oma|dass Opa krank *war|jetzt *geht es ihm besser|als er im Spital *lag
weil der Schlüssel *fehlt|bis Papa *heimkommt|wir *sitzen vor der Tür|wenn es länger *dauert
der Affe *klaut eine Banane|dann *lacht das Kind laut|wenn der Wärter nicht *hinschaut|obwohl er satt *ist
um neun Uhr *beginnt die Schule|Noah *packt seinen Rucksack|bis die Glocke *läutet|nach der Pause *haben wir Musik
dass die Erde rund *ist|weil wir auf ihr *leben|der Mond *leuchtet hell|in der Nacht *sieht man Sterne
die Bäckerin *steht früh auf|wenn alle noch *schlafen|am Morgen *riecht es gut|obwohl sie müde *ist
als der Ritter *kam|der Drache *spuckte Feuer|bis die Burg *brannte|am Ende *siegte der Ritter
ich *schreibe einen Brief|weil Lara weit weg *wohnt|dass sie mir *fehlt|wenn der Brief *ankommt
das Pferd *springt über den Zaun|im Stall *liegt frisches Stroh|obwohl das Tor offen *ist|die Bäuerin *pfeift laut
als die Uhr zwölf *schlug|weil niemand im Haus *war|eine Maus *tanzte auf dem Tisch|plötzlich *miaute die Katze laut`
const NEBENSATZ = `
weil der Bus nicht *kam|*gingen wir zu Fuss
wir *essen draussen|wenn das Wetter schön *ist
obwohl Mia Fieber *hatte|*wollte sie in die Schule ~gehen
ich *habe ~gehört|dass du nach Genf *ziehst
als der Vorhang *aufging|*wurde es ganz still
Tim *hält den Hund ~fest|bis das Auto weg *ist
wenn Oma zu uns *kommt|*backen wir Waffeln
der Torwart *ärgert sich|weil der Ball im Netz *liegt
dass Ben so gut *kocht|*wusste niemand
Lea *schwimmt ~weiter|obwohl ihre Arme müde *sind
bis die Pizza fertig *war|*spielten wir Karten
die Katze *versteckte sich|als der Staubsauger *lief
weil Papa seine Brille *sucht|*kommen wir zu spät
ich *freue mich|dass du an mein Fest *kommst
wenn der Mond voll *ist|*heulen die Wölfe
Nina *bleibt im Zelt|bis der Sturm vorbei *ist
obwohl der Berg steil *ist|*tragen wir schwere Rucksäcke
Noah *hat laut ~gerufen|als er den Fuchs ~gesehen *hat
als wir im Zoo *waren|*schlief der Löwe
das Eis *bricht bald|weil es zu dünn *ist
dass der Clown *weinte|*fanden die Kinder seltsam
der Koch *probiert die Suppe|bis sie ihm *schmeckt
wenn ich gross *bin|*werde ich Pilotin
Emma *teilt ihr Brot|obwohl sie selber Hunger *hat`
const SATZ_HINWEISE: Roh['hinweise'] = ['Lies den Teilsatz allein vor. Klingt er fertig?', 'Im Hauptsatz steht die Personalform an zweiter Stelle. Im Nebensatz steht sie am Schluss.', 'Ein Beispiel: «Papa kommt heute» ist ein Hauptsatz. «wenn Papa heute kommt» ist ein Nebensatz.']
const STELLEN = ['an erster Stelle', 'an zweiter Stelle', 'an dritter Stelle', 'am Schluss']
const stelleVon = (x: Teilsatz) => (x.v === 0 ? STELLEN[0] : x.neben ? STELLEN[3] : STELLEN[1])
const STELLE_TIPP = (v: string) => `Zeige auf «${v}». Was steht davor, und was kommt danach?`
/** Personalform, Stelle und Name eines einzelnen Teilsatzes */
function teilKarten(x: Teilsatz): ErkKarte[] {
  const v = x.w[x.v], an = { verben: [0] }, wo = stelleVon(x)
  return [pfKarte('Die Personalform', `«${x.text}» Welches Wort ist die Personalform?`, x, satzBild(x, {}, an), `«${v}» passt zur Person. Es ist die Personalform.`),
    wahlKarte('Die Stelle', `Wo steht «${v}»?`, satzBild(x, an, { ...an, schild: 'stelle' }), [STELLEN[0], STELLEN[1], STELLEN[3]], wo, STELLE_TIPP(v), x.neben ? `Nach «${v}» kommt nichts mehr.` : `Vor «${v}» steht genau ein Satzglied.`),
    nameKarte(x)]
}
const nameKarte = (x: Teilsatz): ErkKarte => wahlKarte('Der Name', `«${x.text}» Ist das ein Hauptsatz oder ein Nebensatz?`, satzBild(x, { verben: [0] }, { verben: [0], namen: { 0: x.neben ? NEBEN : HAUPT } }), ['Hauptsatz', 'Nebensatz'], nameVon(x), 'Im Nebensatz steht die Personalform am Schluss. Wo steht sie hier?',
  x.neben ? `«${x.w[x.v]}» steht am Schluss. Der Teil kann nicht allein stehen: Es ist ein Nebensatz.` : `«${x.w[x.v]}» steht an zweiter Stelle. Der Teil kann allein stehen: Es ist ein Hauptsatz.`)
function hauptNeben(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(WAS_IST).map((t, i): Roh => {
    const haupt = t[0] === '?', [wer, verb, rest, vorne, konj] = t.replace('?', '').split('|'), neben = (k: string) => `${k} ${wer} ${rest} ${verb}`, fuer = i % 2 ? 'darum' : vorne
    const gut = haupt ? `${fuer} ${verb} ${wer} ${rest}` : neben(konj), schluss = `Wo steht «${verb}»? Im Nebensatz steht die Personalform am Schluss.`
    return {
      art: haupt ? 'h1h' : 'h1n', frage: haupt ? 'Was ist ein Hauptsatz?' : 'Was ist ein Nebensatz?',
      weg: haupt ? `«${verb}» steht an zweiter Stelle, und der Teil kann allein stehen. Das ist ein Hauptsatz.` : `«${verb}» steht am Schluss, und der Teil kann nicht allein stehen. Das ist ein Nebensatz.`,
      wahl: [{ text: gut, feedback: '' }, ...(haupt
        ? [konj, ...['weil', 'wenn', 'obwohl'].filter((k) => k !== konj)].slice(0, 3).map((k, n) => ({ text: neben(k), feedback: n === 1 ? `Wo steht «${verb}»? Im Hauptsatz steht die Personalform an zweiter Stelle.` : 'Lies diesen Teil allein vor. Klingt er fertig? Ein Hauptsatz klingt fertig.' }))
        : [{ text: `${wer} ${verb} ${rest}`, feedback: 'Kann dieser Teil allein als Satz stehen? Ein Nebensatz kann das nicht.' }, { text: `${vorne} ${verb} ${wer} ${rest}`, feedback: 'Lies diesen Teil allein vor. Klingt er fertig? Ein Nebensatz klingt nicht fertig.' }, { text: `darum ${verb} ${wer} ${rest}`, feedback: schluss }])],
      hinweise: SATZ_HINWEISE, schritte: () => teilKarten(liesTeilsatz(gut.split(' ').map((w) => (w === verb ? `*${w}` : w)).join(' '))),
    }
  })
  if (s === 2) return zeilen(KOERBE).map((t): Roh => {
    const l = t.split('|').map(liesTeilsatz), n = l.find((x) => x.neben)!, h = l.find((x) => !x.neben)!
    return {
      art: 'h2', frage: 'Lege jeden Teilsatz in den richtigen Korb.', weg: `Im Nebensatz steht die Personalform am Schluss, zum Beispiel «${n.text}». Im Hauptsatz steht sie an zweiter Stelle, zum Beispiel «${h.text}».`,
      spiel: { art: 'sKoerbe', koerbe: ['Hauptsatz', 'Nebensatz'], farbeAb: HAUPT, karten: l.map((x) => x.text), richtig: l.map((x) => Number(x.neben)), tipp: SATZ_HINWEISE[0], fragen: ['Kann dieser Teil allein als Satz stehen?', 'Wo steht die Personalform? Kommt danach noch ein Wort?'] },
      hinweise: SATZ_HINWEISE, schritte: () => [...teilKarten(n), nameKarte(h)],
    }
  })
  return zeilen(NEBENSATZ).map(liesGefuege).map((g): Roh => {
    const l = alleWoerter(g), n = g.teile.find((x) => x.neben)!
    return {
      art: 'h3', frage: 'Tippe den ganzen Nebensatz an.', weg: `Der Nebensatz heisst «${n.text}». «${n.w[n.v]}» steht am Schluss.`,
      spiel: { art: 'sSatz', woerter: l.map((w) => w.t), farben: [NEBEN], richtig: l.map(({ nr }) => (g.teile[nr].neben ? String(NEBEN) : '')), teile: l.map(({ nr }) => g.teile[nr].text), fallen: l.map(({ nr, i }) => `«${nur(g.teile[nr].w[i])}» gehört zum anderen Teilsatz. Das Komma zeigt die Grenze.`), fehlt: '' },
      hinweise: SATZ_HINWEISE, schritte: () => [...pfKarten(g), welcherKarte(g)],
    }
  })
}

/* ---------- 4. Wo steht die Personalform? ---------- */
/** Hauptsätze, Nebensätze und Fragen gemischt. Jeder hat mindestens vier Stellen, sonst stimmten zwei Antworten */
const STELLE = `
weil Lea am_Abend Hunger *hat
nach_dem_Essen *putzt Nina die_Zähne
*fährt der_Bus heute nach_Luzern
dass Papa am_Sonntag lange *schläft
der_kleine_Igel *schläft im_Winter tief
*hast du am_Montag Klavier
obwohl Tim heute_Abend müde *ist
heute *kocht mein_Vater Spaghetti
*wohnt deine_Tante noch in_Bern
wenn die_Kinder im_Garten Fussball *spielen
meine_Schwester *liest jeden_Abend ein_Buch
*spielt Noah nach_der_Schule Tennis
als Mia in_der_Pause ihr_Brot *ass
im_Keller *wohnt seit_gestern eine_Maus
*schläft die_Katze gern auf_dem_Sofa
bis der_Zug_nach_Chur endlich *kommt
die_alte_Dame *füttert am_See Enten
*kauft Papa am_Samstag frisches_Brot
weil mein_Bruder jeden_Tag Gitarre *übt
am_Samstag *spielt Ben mit_Opa Schach
*singen die_Vögel im_Winter auch
dass unsere_Lehrerin aus_Italien *kommt
unser_Hund *trägt im_Winter einen_Mantel
*brauchst du für_das_Bild rote_Farbe`
/** wer | Personalform | wann oder wo | Rest. Daraus entstehen Hauptsatz, umgestellter Hauptsatz, Nebensatz und Frage */
const DREI = `
Oma|kommt|heute|zu uns
Tim|sucht|im Garten|seinen Ball
die Katze|sitzt|am Abend|vor der Tür
der Bus|hält|jeden Morgen|am Dorfplatz
mein Bruder|spielt|am Mittwoch|Fussball
Lea|findet|im Wald|einen Pilz
Papa|backt|am Sonntag|Brot
der Hund|schläft|in der Nacht|unter dem Tisch
Mia|hat|am Freitag|Geburtstag
die Klasse|fährt|im Juni|ins Lager
Ben|trinkt|nach dem Sport|viel Wasser
der Mond|steht|heute|über dem See
Nina|malt|in der Pause|ein Pferd
unser Nachbar|hat|seit gestern|ein Baby
der Koch|braucht|jetzt|drei Eier
Sara|wohnt|seit Mai|in Zürich
die Sonne|scheint|am Nachmittag|auf den Balkon
Noah|liest|im Bett|einen Comic
das Pferd|springt|jeden Tag|über den Bach
Opa|erzählt|am Abend|eine Geschichte
die Hexe|fliegt|um Mitternacht|zum Schloss
Emma|trägt|im Regen|gelbe Stiefel
der Zug|fährt|um sieben Uhr|nach Basel
Ali|gewinnt|heute|das Rennen`
/** Gefragt ist abwechselnd die Personalform im Nebensatz und im Hauptsatz */
const WELCHE = `
ich *glaube nicht|dass Lea gestern im Kino *war
weil das Brot hart *ist|*bekommt es das Pferd
Papa *hat ~gesagt|dass wir bald ~essen *können
obwohl Ben lange ~gesucht *hat|*bleibt der Schlüssel ~verschwunden
Tim *will erst ~schlafen|wenn das Buch zu Ende *ist
als der Regen *kam|*haben wir die Stühle ~hineingetragen
die Zuschauer *klatschen laut|bis die Sängerin wieder auf die Bühne *kommt
wenn du den Knopf ~gedrückt *hast|*musst du kurz ~warten
Mia *hat ~geträumt|dass sie ~fliegen *kann
weil ich mein Heft ~vergessen *habe|*schreibe ich auf ein Blatt
der Hund *darf nicht auf das Sofa|obwohl er sehr lieb *schaut
bis der Arzt Zeit *hatte|*mussten wir lange ~sitzen
Nina *war stolz|als sie den Pokal ~bekommen *hat
dass der Vulkan noch aktiv *ist|*haben Forscher ~herausgefunden
wir *können das Zelt ~aufstellen|wenn der Boden trocken *ist
als Oma klein *war|*gab es noch keine Handys
Noah *hat den Zug ~erreicht|weil er schnell ~gerannt *ist
obwohl niemand *zuhörte|*hat der Clown ~weitergespielt
ich *habe nicht ~gemerkt|dass mein Schuh offen *war
wenn es morgen *schneit|*wollen wir Schlitten ~fahren
Sara *bleibt im Bus|bis sie in Thun ~aussteigen *muss
weil die Batterie leer *war|*ist das Auto nicht ~losgefahren
der Detektiv *weiss bereits|dass der Dieb durch das Fenster ~gestiegen *ist
als wir die Höhle ~betreten *haben|*sind Fledermäuse ~herausgeflogen`
const STELLE_HINWEISE: Roh['hinweise'] = ['Suche zuerst das Verb, das sich mit der Person ändert.', 'Zähle, was vor der Personalform steht. Ein Satzglied kann mehrere Wörter haben.', 'Ein Beispiel: «Am Morgen trinkt Papa Kaffee.» Vor «trinkt» steht ein Satzglied, also steht «trinkt» an zweiter Stelle.']
/** Die Personalform gleitet an ihre Stelle. teile: die Stücke des Hauptsatzes mit der Personalform an zweiter Stelle, davor steht bei Bedarf das Einleitewort */
function gleitKarte(haupt: string[], konj: string): ErkKarte {
  const v = haupt[1], teile = [konj, ...haupt], alle = haupt.map((_, i) => i + 1), folge = konj ? [0, 1, ...alle.slice(2), 2] : [2, 1, ...alle.slice(2)]
  const bild: ErkBild = { art: 'glieder', teile, verb: [2], vor: { folge: alle, verb: true }, nach: { folge, verb: true }, schluss: konj ? '' : '?', klein: true }
  return konj ? wahlKarte('Der Nebensatz', `Jetzt kommt «${konj}» davor. Wohin wandert «${v}»?`, bild, ['an die erste Stelle', 'an die zweite Stelle', 'an den Schluss'], 'an den Schluss', `Sprich laut weiter: «${konj} ${haupt[0]} …»`, `«${v}» gleitet an den Schluss. So wird daraus ein Nebensatz.`)
    : wahlKarte('Die Frage', `Mach daraus eine Frage. Wohin wandert «${v}»?`, bild, ['an die erste Stelle', 'an die zweite Stelle', 'an den Schluss'], 'an die erste Stelle', 'Denke an eine Frage wie «Kommst du mit?». Wo steht dort das Verb?', `«${v}» gleitet nach vorne. Davor steht nichts mehr.`)
}
const stueckBild = (teile: string[], v: number, vor: Omit<GliederStand, 'folge'>, nach: Omit<GliederStand, 'folge'>): ErkBild => { const folge = teile.map((_, i) => i); return { art: 'glieder', teile, verb: [v], vor: { folge, ...vor }, nach: { folge, ...nach }, schluss: '', klein: true } }
/** Was steht vor der Personalform? Das Satzglied bekommt einen Rahmen und die Nummer 1 */
function davorKarte(stuecke: string[], fertig = false): ErkKarte {
  const [erst, v] = stuecke, w = erst.split(' ')
  return wahlKarte('Die Stelle', `Was steht alles vor «${v}»?`, stueckBild(stuecke, 1, { verb: true }, { verb: true, rahmen: [0, 1], zahlen: [0, 1] }), [...new Set([erst, w.length > 1 ? w.at(-1)! : `${erst} ${v}`, stuecke[2]])].sort(), erst, `Lies von Anfang an bis zu «${v}».`, `${w.length > 1 ? `«${gross(erst)}» gehört zusammen und ist ein einziges Satzglied.` : `«${gross(erst)}» steht allein vor «${v}».`} ${fertig ? `Also steht «${v}» an zweiter Stelle.` : `Zähle weiter: Wo steht «${v}»?`}`)
}
const liesForm = (stuecke: string[], v: number): ErkKarte => {
  const t = stuecke.map((x, i) => (i === v ? `*${x}` : x)).join(' ')
  return pfKarte('Die Personalform', `«${stuecke.join(' ')}» Welches Wort ist die Personalform?`, liesTeilsatz(t), stueckBild(stuecke, v, {}, { verb: true }), `«${stuecke[v]}» passt zur Person. Es ist die Personalform.`)
}
function stelle(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(STELLE).map((t): Roh => {
    const x = liesTeilsatz(t), v = x.w[x.v], gut = stelleVon(x), lang = x.stellen.find((g) => g.includes(' '))!, l = x.stellen
    const zu: Record<string, string> = {
      [STELLEN[0]]: `Vor «${v}» steht schon etwas. Lies den Teil von Anfang an.`, [STELLEN[1]]: x.neben ? `Zähle alles, was vor «${v}» steht. Auch «${l[0]}» zählt.` : 'Mit welchem Wort beginnt dieser Teil?',
      [STELLEN[2]]: `Zähle Satzglieder, nicht einzelne Wörter. «${gross(lang)}» ist eines.`, [STELLEN[3]]: `Nach «${v}» kommt noch etwas. Lies bis zum Schluss.`,
    }
    /* Aus dem Nebensatz und der Frage wird für die Erklärung zuerst ein Hauptsatz */
    const haupt = x.neben ? [l[1], v, ...l.slice(2, -1)] : [l[1], v, ...l.slice(2)]
    return {
      art: x.neben ? 's1n' : x.v ? 's1h' : 's1f', frage: `«${x.text}» Wo steht die Personalform «${v}»?`, weg: x.neben ? `Nach «${v}» kommt nichts mehr. Es steht am Schluss, denn das ist ein Nebensatz.` : x.v ? `Vor «${v}» steht nur ein Satzglied: «${l[0]}». Also steht «${v}» an zweiter Stelle.` : `Der Teil beginnt mit «${v}». So beginnen Fragen.`,
      wahl: [gut, ...STELLEN.filter((o) => o !== gut)].map((o) => ({ text: o, feedback: o === gut ? '' : zu[o] })), hinweise: STELLE_HINWEISE,
      schritte: () => (x.neben || !x.v ? [liesForm(haupt, 1), gleitKarte(haupt, x.neben ? l[0] : '')] : [liesForm(l, 1), davorKarte(l)]),
    }
  })
  if (s === 2) return zeilen(DREI).map((t, i): Roh => {
    const [wer, v, wann, rest] = t.split('|'), [k1, k2] = [['dass', 'weil'], ['wenn', 'obwohl'], ['weil', 'dass'], ['obwohl', 'wenn']][i % 4]
    const h1 = [`${wer} ${v} ${wann} ${rest}`, 1], h2 = [`${wann} ${v} ${wer} ${rest}`, 1], n1 = [`${k1} ${wer} ${wann} ${rest} ${v}`, 2], n2 = [`${k2} ${wer} ${wann} ${rest} ${v}`, 2], f = [`${v} ${wer} ${wann} ${rest}`, 0]
    const karten = [[h1, n1, f, h2], [n1, f, h2, n2], [f, h1, h2, n1], [h2, n1, h1, n2], [n2, h1, f, n1]][i % 5] as [string, number][], haupt = [wer, v, wann, rest]
    return {
      art: 's2', frage: `Wo steht die Personalform «${v}»? Lege jeden Teilsatz in den richtigen Korb.`, weg: 'Im Hauptsatz steht die Personalform an zweiter Stelle, im Nebensatz am Schluss. In einer Ja-Nein-Frage steht sie an erster Stelle.',
      spiel: { art: 'sKoerbe', koerbe: [STELLEN[0], STELLEN[1], STELLEN[3]], karten: karten.map((k) => k[0]), richtig: karten.map((k) => k[1]), tipp: STELLE_HINWEISE[1], fragen: [`Steht vor «${v}» noch etwas?`, 'Mit welchem Wort beginnt dieser Teil? Zähle von dort an.', `Kommt nach «${v}» noch etwas?`] },
      hinweise: STELLE_HINWEISE, schritte: () => [davorKarte(haupt, true), gleitKarte(haupt, k1), gleitKarte(haupt, '')],
    }
  })
  return zeilen(WELCHE).map(liesGefuege).map((g, i): Roh => {
    const n = g.teile.findIndex((x) => x.neben), ziel = i % 2 ? 1 - n : n, x = g.teile[ziel], y = g.teile[1 - ziel], wo = i % 2 ? 'Hauptsatz' : 'Nebensatz'
    return {
      art: `s3${wo[0]}`, frage: `Tippe die Personalform im ${wo} an.`, weg: `Der ${wo} heisst «${x.text}». Seine Personalform ist «${x.w[x.v]}».`,
      spiel: formSpiel(g, [ziel], `«${y.w[y.v]}» ist eine Personalform, aber im anderen Teilsatz. Welcher Teil beginnt mit «${g.teile[n].w[0]}»?`),
      hinweise: STELLE_HINWEISE, schritte: () => [...pfKarten(g), welcherKarte(g)],
    }
  })
}

const ERZEUGER: Record<string, (s: Schwierigkeit) => Roh[]> = { 'nebensatz1-formen': formen, 'nebensatz1-anzahl': anzahl, 'nebensatz1-welcher': hauptNeben, 'nebensatz1-stelle': stelle }
export const NEBENSATZ_VORLAGEN = Object.keys(ERZEUGER)
export const NEBENSATZ_NAMEN: Record<string, string> = { 'nebensatz1-formen': 'Personalformen antippen', 'nebensatz1-anzahl': 'Wie viele Teilsätze?', 'nebensatz1-welcher': 'Hauptsatz oder Nebensatz?', 'nebensatz1-stelle': 'Wo steht die Personalform?' }
/** Alle Aufgaben einer Vorlage */
export const nebensatzAufgaben = (vorlage: string): Aufgabe[] => sprachAufgaben(vorlage, 'd11', Number(vorlage[9]) as Aufgabe['stufe'], ERZEUGER[vorlage])
