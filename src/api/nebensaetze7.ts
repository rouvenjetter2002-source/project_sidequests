/* Thema «Haupt- und Nebensätze» (d11), Level 7: den Satzbau erkennen, alle Kommas setzen, kurze Sätze verbinden, einen Text verbessern.
   Sätze mit «|», «*», «~», «_» und «^»: siehe nebensatzSatz.ts. «^» steht vor einem Relativpronomen und vor «während». */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte, TeilsatzStand } from './erklaerungKarte'
import type { SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { gleitKarte, HAUPT, liesForm, liesGefuege, liesTeilsatz, NEBEN, nur, satzBild, type Gefuege, type Teilsatz } from './nebensatzSatz'
import { ohneKomma, stellenKarten, subjektVorne, verbZuletzt, waehle } from './nebensaetze3'

const alle = (g: Gefuege) => g.teile.map((_, i) => i)
const namen = (g: Gefuege, bis = g.teile.length): TeilsatzStand['namen'] => Object.fromEntries(g.teile.slice(0, bis).map((x, i) => [i, x.neben ? NEBEN : HAUPT]))
const verben = (g: Gefuege) => alle(g).filter((i) => g.teile[i].v >= 0)
const NR = ['erste', 'zweite', 'dritte', 'vierte']
const im = (k: number) => `${NR[k]}n`
const und = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0])

/* ---------- 1. Den Bauplan erkennen ---------- */
type Plan = 'HN' | 'NH' | 'HH' | 'HNH'
const PLAN: Record<Plan, string> = { HN: 'Hauptsatz, Nebensatz', NH: 'Nebensatz, Hauptsatz', HH: 'Hauptsatz, Hauptsatz', HNH: 'Hauptsatz mit einem Nebensatz in der Mitte' }
const PLAENE = Object.keys(PLAN) as Plan[]
/** Zwölf Sätze pro Bauplan */
const SAETZE: Record<Plan, string> = { HN: `
Tim *lacht laut|weil Rex einen Hut *trägt
wir *warten hier|bis der Regen *aufhört
Nina *hofft sehr|dass sie *gewinnt
Oma *schläft tief|obwohl das Radio *läuft
Ben *beeilt sich|damit er den Bus *erreicht
Lea *hat ein Kaninchen|^das Karotten *hasst
der Lehrer *fragt uns|ob wir fertig *sind
Ali *isst Suppe|wenn er krank *ist
Papa *sucht den Schlüssel|^der im Schloss *steckt
Mia *übt viel|bevor das Konzert *beginnt
Sara *rief uns an|als sie in Rom *war
die Katze *miaut|sobald sie Hunger *hat`, NH: `
weil es kalt *ist|*trägt Tim Handschuhe
wenn die Glocke *läutet|*beginnt die Pause
obwohl Nina klein *ist|*spielt sie gut Basketball
als der Hund *bellte|*erschrak die Katze
bevor wir *abreisen|*packt Papa den Koffer
sobald der Mond *scheint|*kommen die Igel
dass du mir *hilfst|*freut mich sehr
nachdem Lea ~gegessen *hat|*spült sie ab
falls es *regnet|*essen wir im Haus
damit niemand *friert|*heizt Oma den Ofen
bis der Film *beginnt|*spielen wir Karten
weil Ali krank *ist|*bleibt er im Bett`, HH: `
Tim *kocht Nudeln|aber er *mag keine Sauce
die Sonne *scheint|trotzdem *ist es kalt
Nina *ist müde|denn sie *hat wenig ~geschlafen
der Bus *kommt nicht|deshalb *gehen wir zu Fuss
Ben *fährt nicht Ski|sondern er *baut einen Schneemann
Oma *strickt|und Opa *löst ein Rätsel
es *klingelt|dann *rennt Rex zur Tür
Lea *ruft laut|aber niemand *hört sie
wir *bleiben hier|denn der Film *beginnt gleich
Ali *hat Fieber|darum *liegt er im Bett
der Clown *stolpert|und alle Kinder *lachen laut
Mia *hat kein Geld|trotzdem *geht sie in den Laden`, HNH: `
der Hund|^der dort *schläft|*gehört Mia
das Boot|^das am Ufer *liegt|*hat ein Loch
die Frau|^die uns *winkt|*ist meine Tante
der Pullover|^den Oma ~gestrickt *hat|*ist zu gross
das Lied|^das Nina *singt|*kenne ich gut
die Uhr|^die an der Wand *hängt|*geht falsch
der Baum|^der im Hof *steht|*ist hundert Jahre alt
das Kind|^das neben mir *sitzt|*heisst Noah
die Äpfel|^die Papa ~gekauft *hat|*sind sauer
der Zug|^der um acht *fährt|*ist immer voll
das Pferd|^das am Zaun *steht|*heisst Blitz
die Geschichte|^die Opa *erzählt|*ist nicht wahr` }
const SAGT: Record<Plan, string> = { HN: 'Dieser Satz beginnt mit einem Hauptsatz. Dann folgt ein Nebensatz.', NH: 'Dieser Satz beginnt mit einem Nebensatz. Dann folgt der Hauptsatz.', HH: 'Suche beide Personalformen. Hier leitet kein Wort einen Nebensatz ein.', HNH: 'Hier steckt ein Nebensatz mitten im Hauptsatz.' }
/** Satzgefüge aus drei Teilen */
const DREI = `
weil es *stürmt|*bleiben wir im Haus|bis der Wind *nachlässt
Ben *ruft laut|aber niemand *hört ihn|weil der Wind *heult
obwohl Lea müde *ist|*liest sie weiter|weil das Buch spannend *ist
Opa *kocht Suppe|^während Oma den Tisch *deckt|und wir *holen die Teller
als der Film *begann|*wurde es dunkel|und alle *waren sofort still
Nina *weiss genau|dass Tim *lügt|obwohl er *lächelt
wenn du fertig *bist|*räumen wir auf|bevor Mama *kommt
der Hund *bellt laut|weil es *klingelt|und die Katze *versteckt sich
nachdem wir ~gegessen *haben|*spülen wir ab|und Papa *trocknet die Teller
Sara *sucht das Buch|^das sie ~verloren *hat|obwohl es spät *ist
falls der Bus nicht *kommt|*gehen wir zu Fuss|weil der Weg kurz *ist
Ali *hat Hunger|denn er *hat nichts ~gegessen|weil er krank *war
sobald es *schneit|*holen wir den Schlitten|^der im Keller *steht
Mia *wartet dort|bis der Zug *kommt|weil sie Oma *abholt
obwohl der Weg steil *ist|*gehen alle mit|und niemand *jammert dabei
Tim *besucht einen Freund|^der in Bern *wohnt|wenn er Zeit *hat
wenn der Mond *scheint|*heult der Wolf|und die Schafe *haben Angst
ich *hoffe sehr|dass du *kommst|weil ich ein Fest *mache
bevor wir *essen|*waschen wir die Hände|damit sie sauber *sind
Emma *spart ihr Geld|weil sie ein Velo *will|^das drei Gänge *hat
weil Rex Angst *hat|*versteckt er sich|sobald es *donnert
der Koch *salzt die Suppe|aber er *probiert sie nicht|obwohl sie komisch *riecht
als Noah die Tür *öffnete|*sprang eine Katze heraus|^die laut *miaute
Lara *singt im Bad|obwohl alle *schlafen|und der Nachbar *klopft an die Wand`
/** Nebensatz, Hauptsatz, Nebensatz. Die falsche Karte ist der Hauptsatz mit dem Subjekt vorne */
const LEGEN_NHN = `
weil es *regnet|*bleiben wir zu_Hause|bis die Sonne *scheint
obwohl Tim krank *ist|*geht er zur_Schule|weil er einen Test *hat
wenn der Hund *bellt|*erschrickt die_Katze sofort|weil sie ihn *fürchtet
als das Licht *ausging|*suchten wir Kerzen|damit es wieder hell *wurde
sobald der Schnee *liegt|*bauen die_Kinder ein_Iglu|obwohl es kalt *ist
bevor Nina *schläft|*liest sie ein_Buch|weil sie Geschichten *liebt
falls der Zug *ausfällt|*fahren wir mit_dem_Auto|obwohl es länger *dauert
nachdem Ali ~gewonnen *hat|*tanzt er im_Garten|bis alle *lachen
obwohl das Wasser kalt *ist|*springt Lea hinein|weil sie mutig *ist
wenn Oma zu Besuch *kommt|*backt Papa einen_Kuchen|damit sie sich *freut
als der Clown *stolperte|*lachten alle_Kinder laut|weil er so lustig *aussah
weil Ben Hunger *hat|*kocht er Nudeln|obwohl es spät *ist`
/** Relativsatz in der Mitte # derselbe mit der Personalform an der falschen Stelle */
const LEGEN_HNH = `
der Hund|^der dort *bellt|*gehört Mia#der bellt dort
das Velo|^das im Hof *steht|*ist kaputt#das steht im Hof
die Frau|^die neben uns *wohnt|*spielt Geige#die wohnt neben uns
der Kuchen|^den Papa ~gebacken *hat|*schmeckt gut#den Papa hat gebacken
das Buch|^das ich gerade *lese|*ist spannend#das ich lese gerade
die Katze|^die auf dem Dach *sitzt|*miaut laut#die sitzt auf dem Dach
der Zug|^der nach Bern *fährt|*hat Verspätung#der fährt nach Bern
das Kind|^das so laut *lacht|*heisst Noah#das lacht so laut
die Suppe|^die Opa ~gekocht *hat|*ist versalzen#die Opa hat gekocht
der Drache|^der im Berg *schläft|*schnarcht leise#der schläft im Berg
das Haus|^das am See *steht|*ist leer#das steht am See
die Schuhe|^die im Flur *liegen|*gehören Ali#die liegen im Flur`
const PLAN_HINWEISE: Roh['hinweise'] = ['Suche in jedem Teil die Personalform. Wo steht sie?', 'Steht die Personalform am Schluss ihres Teils, ist es ein Nebensatz. Sonst ist es ein Hauptsatz.', 'Ein Beispiel: «Weil es schneit, fahren wir langsam.» In «weil es schneit» steht «schneit» am Schluss. Das ist der Nebensatz.']
const LEGE_HINWEISE: Roh['hinweise'] = ['Mit welchem Teil kann der Satz anfangen? Zwei Karten sagen fast dasselbe. Vergleiche sie.', 'Im Nebensatz steht die Personalform am Schluss. Steht ein Nebensatz vorne, beginnt der Hauptsatz mit der Personalform.', 'Ein Beispiel: «Weil es schneit, fahren wir langsam.» Nach dem Komma kommt sofort «fahren».']
const ORTE = ['gleich am Anfang', 'an zweiter Stelle', 'am Schluss']
const ortVon = (x: Teilsatz) => ORTE[x.neben ? 2 : x.v ? 1 : 0]
/** Pro Teil eine Karte: Wo steht die Personalform? Danach bekommt der Teil seinen Namen */
const namenKarten = (g: Gefuege, welche = alle(g)): ErkKarte[] => welche.map((k) => {
  const x = g.teile[k], pf = x.w[x.v], offen: Partial<TeilsatzStand> = { verben: verben(g), auf: alle(g).slice(1) }
  return wahlKarte(`Der ${NR[k]} Teil`, `Wo steht im ${im(k)} Teil die Personalform «${pf}»?`, satzBild(g, { ...offen, namen: namen(g, k) }, { ...offen, namen: namen(g, k + 1) }), ORTE, ortVon(x),
    /^(und|aber|denn|oder|sondern)$/.test(x.w[0]) ? `Lies nur diesen Teil. «${x.w[0]}» zählt nicht als Stelle.` : 'Lies nur diesen Teil. Was steht vor der Personalform, was danach?', `«${pf}» steht ${ortVon(x)}. Das ist ein ${x.neben ? 'Nebensatz' : 'Hauptsatz'}.`)
})
function planKarten(g: Gefuege, p: Plan): ErkKarte[] {
  const n = g.teile.length, offen: Partial<TeilsatzStand> = { verben: verben(g), auf: alle(g).slice(1) }, fertig = { ...offen, namen: namen(g) }, i = g.teile.findIndex((x) => x.neben), gut = i < 0 ? 'keiner' : `der ${NR[i]} Teil`
  return [
    wahlKarte('Die Teile', 'Wie viele Teile trennen die Kommas ab?', satzBild(g, {}, offen), ['zwei', 'drei', 'vier'], ['zwei', 'drei'][n - 2], 'Zähle die Kommas. Ein Komma trennt zwei Teile.', 'Jeder Teil steht jetzt auf einer eigenen Zeile. Die Personalformen leuchten.'),
    wahlKarte('Der Nebensatz', 'Welcher Teil ist ein Nebensatz?', satzBild(g, offen, fertig), ['der erste Teil', 'der zweite Teil', 'keiner'], gut, 'Ein Nebensatz beginnt mit einem Einleitewort und hört mit der Personalform auf.', i < 0 ? 'Kein Teil hat die Personalform am Schluss und ein Einleitewort. Es sind zwei Hauptsätze.' : `«${g.teile[i].text}» ist der Nebensatz. «${g.teile[i].w.at(-1)}» steht dort am Schluss.`),
    wahlKarte('Der Bauplan', 'Welcher Bauplan passt zu diesem Satz?', satzBild(g, fertig, fertig), PLAENE.map((x) => PLAN[x]), PLAN[p], 'Lies die Namen im Bild von oben nach unten.', `Der Bauplan stimmt: ${PLAN[p]}.`),
  ]
}
function bau(s: Schwierigkeit): Roh[] {
  if (s === 1) {
    const l = Object.fromEntries(PLAENE.map((p) => [p, zeilen(SAETZE[p]).map(liesGefuege)])) as Record<Plan, Gefuege[]>
    return Array.from({ length: 24 }, (_, i): Roh => {
      const p = PLAENE[i % 4], satz = (x: Plan) => l[x][(i + Math.floor(i / 12) * PLAENE.indexOf(x) * 2 + PLAENE.indexOf(x) * 3) % 12], g = satz(p), n = g.teile.find((x) => x.neben)
      return { art: 'b1', frage: `Der Bauplan heisst: ${PLAN[p]}. Welcher Satz passt dazu?`, hinweise: PLAN_HINWEISE, schritte: () => planKarten(g, p), weg: n ? `Der Nebensatz ist «${n.text}». Dort steht «${n.w.at(-1)}» am Schluss.` : `Beide Teile sind Hauptsätze: «${gross(g.teile[0].text)}» und «${g.teile[1].text}».`,
        wahl: [p, ...PLAENE.filter((x) => x !== p)].map((x) => ({ text: satz(x).text, feedback: x === p ? '' : SAGT[x] })) }
    })
  }
  if (s === 2) return zeilen(DREI).map(liesGefuege).map((g, i): Roh => {
    const l = [[0, 1, 2], [1, 2, 0], [2, 0, 1]][i % 3].map((k) => g.teile[k]), welche = (n: boolean) => und(g.teile.filter((x) => x.neben === n).map((x) => `«${x.text}»`))
    return { art: 'b2', frage: `«${g.text}» Ordne die drei Teile zu.`, weg: `Hauptsatz: ${welche(false)}. Nebensatz: ${welche(true)}.`, hinweise: PLAN_HINWEISE, schritte: () => namenKarten(g),
      spiel: { art: 'sKoerbe', koerbe: ['Hauptsatz', 'Nebensatz'], karten: l.map((x) => x.text), richtig: l.map((x) => (x.neben ? 1 : 0)), tipp: PLAN_HINWEISE[0], tipps: l.map((x) => `Suche in «${x.text}» die Personalform. Wo steht sie?`) } }
  })
  const lege = (art: string, frage: string, g: Gefuege, trap: string, falle: string, tipp: string, tausch: boolean, dreh: number, schritte: () => ErkKarte[]): Roh => {
    const texte = [...g.teile.map((x) => x.text), trap], lage = [[2, 3, 0, 1], [1, 0, 3, 2], [3, 1, 2, 0], [0, 2, 1, 3]][dreh % 4], wo = [0, 1, 2].map((k) => lage.indexOf(k))
    return { art, frage, weg: `So stimmt der Satz: «${g.text}»`, hinweise: LEGE_HINWEISE, schritte,
      spiel: { art: 'sPlan', plan: [0, 0, 0], arten: [0, 0, 0, 0], karten: lage.map((k) => texte[k]), loesungen: [wo, ...(tausch ? [[wo[2], wo[1], wo[0]]] : [])], satz: '□, □, □.', fallen: lage.map((k) => (k === 3 ? falle : '')), feldTipps: [tipp, tipp, tipp] } }
  }
  const nhn = zeilen(LEGEN_NHN).map((t, i): Roh => {
    const g = liesGefuege(t), h = liesTeilsatz(t.split('|')[1]).stellen, trap = subjektVorne(h).join(' ')
    return lege('b3a', 'Baue einen Satz nach diesem Plan: Nebensatz, Hauptsatz, Nebensatz. Eine Karte bleibt übrig.', g, trap, `«${trap}» passt nicht hinter einen Nebensatz. Welches Wort kommt dort gleich nach dem Komma?`, 'Welche Karte ist ein Hauptsatz? Er gehört in die Mitte.', true, i, () => [...stellenKarten(g.teile[0].text, h), ...namenKarten(g, [2])])
  })
  const hnh = zeilen(LEGEN_HNH).map((t, i): Roh => {
    const [satz, trap] = t.split('#'), g = liesGefuege(satz), [a, n, b] = g.teile
    return lege('b3b', 'Baue einen Satz: Der Nebensatz steht mitten im Hauptsatz. Eine Karte bleibt übrig.', g, trap, `Prüfe «${trap}». Steht die Personalform dort, wo sie im Nebensatz hingehört?`, 'Womit beginnt der Hauptsatz? Welcher Teil beschreibt sein Nomen genauer?', false, i, () => [
      wahlKarte('Der Nebensatz', `Welcher Teil beschreibt «${a.w.at(-1)}» genauer?`, { art: 'wortprobe', wort: n.text, satz: [`${gross(a.text)},`, `${b.text}.`], form: `${n.text},`, raten: true, wortart: NEBEN, schild: 'Nebensatz' }, waehle(n.text, [trap, b.text]), n.text, 'Es ist ein Nebensatz. Wo steht darin die Personalform?', `«${n.w[0]}» steht für «${a.w.at(-1)}». «${n.w.at(-1)}» steht am Schluss.`),
      wahlKarte('Der Rest', `«${gross(a.text)}» ist der Anfang des Hauptsatzes. Wie geht der Hauptsatz weiter?`, satzBild(g, { auf: [1, 2] }, { verben: [1, 2], auf: [1, 2], namen: namen(g) }), waehle(b.text, [n.text]), b.text, `Lass den Nebensatz weg und lies: «${gross(a.text)} …»`, `Ohne den Nebensatz heisst es: «${gross(a.text)} ${b.text}.»`),
    ])
  })
  return nhn.flatMap((x, i) => [x, hnh[i]])
}

/* ---------- 2. Alle Kommas setzen ---------- */
const KOMMA = [`
wenn es *klingelt|*bellt der Hund
Tim *kommt später|weil er zum Arzt *muss
Lea *wollte helfen|aber niemand *fragte sie
ich *suche den Stift|^der rot *schreibt
obwohl Ben leise *war|*wachte das Baby auf
wir *hoffen sehr|dass ihr *gewinnt
Oma *bleibt zu Hause|denn sie *ist müde
das *ist der Zug|^der nach Genf *fährt
als die Sonne *unterging|*wurde es kalt
Mia *fragt den Lehrer|ob sie früher gehen *darf
es *war schon dunkel|trotzdem *spielten sie weiter
Nina *hat eine Katze|^die gerne *schwimmt
bevor du *gehst|*musst du aufräumen
Ali *rennt zum Bus|damit er ihn noch *erreicht
Sara *fährt nicht mit dem Bus|sondern sie *nimmt das Velo
wir *brauchen einen Topf|^der grösser *ist
sobald der Schnee *schmilzt|*blühen die ersten Blumen
Papa *weiss nicht|ob der Laden offen *ist
der Regen *hört auf|deshalb *gehen wir hinaus
Emma *zeigt uns das Bild|^das sie ~gemalt *hat
falls du Hunger *hast|*findest du Brot in der Küche
Noah *lacht so laut|dass alle *mitlachen
das Zimmer *ist klein|aber es *hat ein grosses Fenster
wir *sehen die Berge|^die weit weg *sind`, `
wenn der Wecker *klingelt|*steht Tim auf|obwohl er müde *ist
der Mann|^der dort *winkt|*ist mein Onkel
ich *rufe dich|aber du *hörst mich nicht|weil das Radio *läuft
als wir *ankamen|*war das Hotel zu|obwohl wir ein Zimmer *hatten
das Schiff|^das im Hafen *liegt|*gehört einem Piraten
Lea *pflegt den Hamster|^der krank *ist|bis er wieder *frisst
weil Papa *schläft|*spielen wir leise|damit er nicht *aufwacht
die Tasche|^die du *suchst|*steht im Flur
es *regnet stark|trotzdem *geht Nina hinaus|weil Rex Auslauf *braucht
bevor der Film *beginnt|*holt Ali Popcorn|^das er mit uns *teilt
der Lehrer *glaubt nicht|dass Ben krank *ist|weil er ihn ~gesehen *hat
das Kind|^das hier *wohnt|*hat eine Schlange
wir *warten lange|aber der Bus *kommt nicht|obwohl er um acht fahren *sollte
obwohl Mia *verliert|*lacht sie|weil das Spiel lustig *ist
der Kuchen|^den Oma *backt|*ist immer sofort weg
Tim *übt jeden Tag|damit er das Lied *kann|wenn das Konzert *beginnt
sobald es dunkel *wird|*kommen die Igel|^die im Garten *wohnen
Sara *sagt nichts|sondern sie *zeigt auf den Mann|^der das Geld *hat
die Blumen|^die am Fenster *stehen|*brauchen Wasser
falls du Zeit *hast|*besuchen wir Opa|^der im Spital *liegt
Noah *kauft ein Heft|weil er eine Geschichte schreiben *will|^die niemand *kennt
der Ritter|^der im Turm *sitzt|*hat keinen Schlüssel
ich *weiss genau|dass du das Buch *hast|^das ich *suche
Emma *springt ins Wasser|denn es *ist heiss|obwohl es schon Abend *ist`]
/** Drei Sätze mit zusammen vier Kommas, «/» trennt die Sätze */
const TEXTE = `
als Mia *aufwachte|*war es still/sie *ging in die Küche|aber dort *war niemand|obwohl der Tisch ~gedeckt *war/sie *wartete dort|bis Papa *kam
Tim *hat einen Hund|^der Motz *heisst/wenn es *klingelt|*rennt Motz zur Tür|weil er Besuch *liebt/er *bellt laut|aber er *beisst nie
der Bus|^der uns abholen *sollte|*kam nicht/wir *gingen zu Fuss|obwohl es *regnete/als wir *ankamen|*waren alle nass
Opa *erzählt gern|wenn wir ihn *besuchen/die Geschichten|^die er *kennt|*sind uralt/wir *hören zu|bis es dunkel *wird
Nina *will ein Velo|^das schnell *ist/weil es teuer *ist|*spart sie ihr Geld/sie *hilft im Laden|damit sie es kaufen *kann|bevor der Sommer *beginnt
der Koch *ist wütend|weil die Suppe kalt *ist/er *ruft den Kellner|aber der Kellner *schläft/als er *erwacht|*ist der Gast weg|^der so lange ~gewartet *hat
wir *bauten ein Floss|^das aus Holz *war/obwohl es *wackelte|*fuhren wir los/das Seil|^das uns *hielt|*riss bald
Lara *hat Angst|wenn es *donnert/sie *versteckt sich|bis das Gewitter vorbei *ist/ihr Bruder *lacht|aber er *zittert auch|weil er Blitze *fürchtet
als der Zirkus *kam|*kauften wir Karten/der Clown|^der eine rote Nase *trug|*stolperte/alle *lachten laut|obwohl er sich weh ~getan *hatte
Ben *sucht seine Brille|^die er ~verloren *hat/er *schaut unter das Bett|aber dort *liegt nur Staub/bevor er *aufgibt|*fragt er Oma|^die sofort *lacht
falls es morgen *schneit|*gehen wir schlitteln/der Hügel|^den wir *kennen|*ist steil/wir *tragen Helme|damit nichts *passiert
Sara *liest ein Buch|^das von Drachen *handelt/sie *liest weiter|obwohl sie müde *ist|weil es spannend *ist/als es hell *wird|*schläft sie ein
der Detektiv *weiss längst|dass der Gärtner *lügt/er *folgt dem Mann|bis er ein Haus *betritt/die Tür|^die immer zu *war|*steht offen
wenn Rex *badet|*wird alles nass/er *springt aus der Wanne|bevor Papa ihn *trocknet/Papa *schimpft laut|aber Rex *wedelt nur|weil er ihn *mag
Emma *schreibt einen Brief|^der nach Kanada *geht/sie *hofft sehr|dass er bald *ankommt/die Tante|^die dort *wohnt|*freut sich
weil der Strom *ausfiel|*sassen wir im Dunkeln/Papa *holte Kerzen|damit wir lesen *konnten/niemand *las ein Buch|denn Opa *erzählte Witze|^die alle *kannten
Ali *träumt oft|dass er *fliegt/die Stadt|^die er unter sich *sieht|*ist winzig/wenn der Wecker *klingelt|*landet er im Bett
Noah *steht im Tor|obwohl er klein *ist/der Ball|^der auf ihn *zufliegt|*ist schnell/er *hält ihn fest|aber er *fällt um
Oma *pflanzt Rosen|^die rot *blühen/sobald sie *wachsen|*kommen Schnecken|^die alles *fressen/Oma *sammelt sie ein|denn sie *liebt ihre Rosen
als wir das Zelt *aufbauten|*begann ein Sturm/das Zelt|^das ganz neu *war|*flog davon/wir *schliefen im Auto|bis es hell *wurde
Tim *backt einen Kuchen|weil Mia Geburtstag *hat/er *nimmt das Salz|^das wie Zucker *aussieht/Mia *probiert den Kuchen|aber sie *sagt nichts|obwohl er schrecklich *schmeckt
die Eule|^die im Turm *wohnt|*ist alt/wenn es Nacht *wird|*fliegt sie los/sie *jagt Mäuse|^die im Feld *leben
ich *weiss nicht|ob du mir *glaubst/der Fisch|^den ich ~gefangen *habe|*war riesig/er *zog das Boot|bis das Seil *riss
nachdem die Gäste ~gegangen *waren|*räumten wir auf/unter dem Tisch *lag ein Schuh|^der niemandem *gehörte/wir *warteten eine Woche|aber niemand *holte ihn|obwohl er teuer *war`
const KOMMA_HINWEISE: Roh['hinweise'] = ['Suche alle Personalformen. Zu jeder gehört ein eigener Teilsatz.', 'Ein Komma steht, wo ein Nebensatz beginnt und wo er aufhört. Zwischen zwei Hauptsätzen steht auch eines, zum Beispiel vor «aber».', 'Ein Beispiel: «Der Vogel, der dort sitzt, ist klein, aber er singt laut.» An jeder Grenze steht ein Komma.']
const BINDET = /^(aber|denn|sondern|und|oder)$/
/** «vor «weil»» oder «nach «klingelt»»: So heisst die Grenze nach dem Teilsatz z */
const grenze = (g: Gefuege, z: number) => (g.teile[z + 1].neben || !g.teile[z].neben ? `vor «${g.teile[z + 1].w[0]}»` : `nach «${g.teile[z].w.at(-1)}»`)
const kommaSpiel = (saetze: Gefuege[]): SpracheSpiel => {
  const l = saetze.flatMap(ohneKomma), neu = l.flatMap((w, k) => (w.ende && k < l.length - 1 ? [k + 1] : []))
  const falle = ({ x, i, t, nr }: (typeof l)[number]) => (x.neben ? (i ? 'Hier bist du mitten im Nebensatz. Er hört erst bei seiner Personalform auf.' : `Nach «${t.toLowerCase()}» geht der Nebensatz weiter. Trenne dieses Wort nicht ab.`)
    : nr && !i && BINDET.test(t) ? `Nach «${t}» geht der Hauptsatz weiter. Trenne dieses Wort nicht ab.` : 'Hier bist du mitten im Hauptsatz. Suche die nächste Personalform: Welche Wörter gehören zu ihr?')
  return { art: 'sStriche', woerter: l.map((w) => w.t), richtig: l.flatMap((w, k) => (w.grenze ? [k] : [])), verb: '', komma: { fallen: l.map((w) => (w.grenze || w.ende ? '' : falle(w))) }, ...(neu.length ? { neu } : {}) }
}
const grenzenVon = (g: Gefuege) => alle(g).slice(0, -1)
const GRENZE_TIPP = 'Hier stossen zwei Teilsätze zusammen. Wo hört der eine auf, wo beginnt der nächste?'
function grenzKarten(g: Gefuege, titel?: string): ErkKarte[] {
  const l = grenzenVon(g), da: Partial<TeilsatzStand> = { verben: verben(g), komma: [] }
  return l.map((z) => {
    const vor = z ? { ...da, komma: l.slice(0, z), auf: l.slice(0, z).map((i) => i + 1) } : da, fertig = z === l.length - 1, x = g.teile[z], y = g.teile[z + 1], gut = grenze(g, z)
    return wahlKarte(titel ?? (z ? 'Das nächste Komma' : 'Das Komma'), `Wo steht das ${l.length > 1 ? ['erste ', 'zweite '][z] : ''}Komma?`, satzBild(g, vor, { ...da, komma: l.slice(0, z + 1), auf: l.slice(0, z + 1).map((i) => i + 1), ...(fertig ? { namen: namen(g) } : {}) }),
      waehle(gut, [`nach «${y.w[0]}»`, `vor «${x.w.at(-1)}»`]), gut, GRENZE_TIPP, y.neben ? 'Hier beginnt ein Nebensatz.' : x.neben ? `«${x.w.at(-1)}» ist die Personalform am Schluss. Hier hört der Nebensatz auf.` : 'Hier beginnt ein neuer Hauptsatz.')
  })
}
const ZAHL = ['zwei', 'drei', 'vier']
const pfZahl = (g: Gefuege): ErkKarte => wahlKarte('Die Personalformen', 'Wie viele Personalformen hat der Satz?', satzBild(g, { komma: [] }, { verben: verben(g), komma: [] }), ZAHL, ZAHL[verben(g).length - 2], 'Suche zu jeder Person oder Sache das Verb. Was tut sie?', `Der Satz hat ${ZAHL[verben(g).length - 2]} Personalformen, also ${ZAHL[verben(g).length - 2]} Teilsätze.`)
function komma(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(TEXTE).map((t): Roh => {
    const l = t.split('/').map(liesGefuege)
    return { art: 'k3', frage: 'In diesem kleinen Text fehlen vier Kommas. Setze sie.', spiel: kommaSpiel(l), hinweise: KOMMA_HINWEISE, schritte: () => l.flatMap((g, k) => grenzKarten(g, `Der ${NR[k]} Satz`)),
      weg: l.map((g, k) => `${k ? 'I' : 'Die Kommas stehen so: I'}m ${im(k)} Satz ${und(grenzenVon(g).map((z) => grenze(g, z)))}.`).join(' ') }
  })
  return zeilen(KOMMA[s - 1]).map(liesGefuege).map((g): Roh => {
    const wo = grenzenVon(g).map((z) => grenze(g, z))
    return { art: `k${s}`, frage: s === 1 ? 'Setze das Komma.' : 'Setze die zwei Kommas.', spiel: kommaSpiel([g]), hinweise: KOMMA_HINWEISE, schritte: () => [pfZahl(g), ...grenzKarten(g)], weg: `${s === 1 ? 'Das Komma steht' : 'Die Kommas stehen'} ${und(wo)}: «${g.text}»` }
  })
}

/* ---------- 3. Kurze Sätze verbinden ---------- */
/** Konjunktion | falsche Konjunktion (nur leicht) | Nebensatz als Hauptsatz | Hauptsatz mit der Personalform vorne */
const VERBINDEN = [`
obwohl|weil|Lea *war krank|*ging sie zur_Schule
weil|obwohl|Ben *hat Durst|*trinkt er ein_Glas_Wasser
obwohl|weil|der_Hund *ist klein|*zieht er den_Schlitten
weil|damit|die_Strasse *ist glatt|*fahren die_Autos langsam
als|damit|die_Glocke *läutete laut|*rannten alle ins_Freie
obwohl|weil|Opa *hat Rückenweh|*tanzt er die_ganze_Nacht
weil|obwohl|Nina *mag Tiere|*hilft sie im_Zoo
wenn|damit|die_Sonne *scheint am_Morgen|*essen wir im_Garten
obwohl|weil|das_Wasser *ist kalt|*springt Ali in_den_See
weil|obwohl|Mia *hat Geburtstag|*backt Papa einen_Kuchen
weil|obwohl|Emma *ist müde|*geht sie ins_Bett
obwohl|weil|der_Koffer *ist schwer|*trägt Sara ihn allein
weil|obwohl|der_Bus *hat Verspätung|*kommt Noah zu_spät
obwohl|weil|Lara *übt jeden_Tag|*macht sie viele_Fehler
als|damit|der_Zug *war in_Bern|*stiegen viele_Leute aus
weil|obwohl|Rex *hat Angst|*versteckt er sich unter_dem_Bett
obwohl|weil|das_Velo *ist alt|*fährt es noch_gut
weil|obwohl|Oma *liebt Blumen|*pflanzt sie jedes_Jahr Rosen
obwohl|weil|es *schneit stark|*joggt Papa im_Park
weil|obwohl|das_Baby *schläft nebenan|*flüstern wir nur
obwohl|weil|Tim *hat Geld|*kauft er sich nichts
weil|obwohl|der_Kühlschrank *ist leer|*gehen wir einkaufen
obwohl|weil|der_Clown *ist traurig|*lachen alle über_ihn
weil|obwohl|Ben *hat viel_Geld ~gespart|*kauft er ein_Velo`, `
obwohl||der_Weg *ist steil|*gehen wir bis_zum_Gipfel
weil||Nina *hat ihr_Heft ~verloren|*sucht sie überall
wenn||du *rufst laut|*kommt Rex sofort
obwohl||Ali *hat nie ~geübt|*gewinnt er das_Spiel
weil||die_Tür *quietscht seit_Tagen|*ölt Papa das_Schloss
als||wir *kamen nach_Hause|*war die_Küche leer
obwohl||es *ist schon_spät|*spielen die_Kinder draussen
weil||Emma *will Ärztin ~werden|*lernt sie jeden_Tag
wenn||der_Wecker *klingelt um_sechs|*bleibt Tim noch_liegen
obwohl||der_Kuchen *ist verbrannt|*isst Opa zwei_Stücke
weil||Sara *hat den_Bus ~verpasst|*fährt sie mit_dem_Velo
als||der_Regen *wurde stärker|*rannten wir in_den_Stall
obwohl||Noah *hat Flugangst|*fliegt er nach_Kanada
weil||die_Heizung *ist kaputt|*tragen alle einen_Pullover
wenn||Oma *erzählt von_früher|*hören wir gerne zu
obwohl||Lara *kennt den_Film|*lacht sie jedes_Mal
weil||der_Lehrer *ist krank|*haben wir heute frei
als||Ben *öffnete die_Schachtel|*sprang ein_Frosch heraus
obwohl||der_Zug *hat Verspätung|*bleiben alle ruhig
weil||Mia *kann gut ~singen|*bekommt sie die_Hauptrolle
wenn||die_Ampel *wird rot|*halten die_Autos an
obwohl||das_Zimmer *ist klein|*schlafen wir alle darin
weil||Papa *hat keine_Zeit|*kocht Opa das_Essen
als||die_Katze *sah den_Hund|*kletterte sie auf_den_Baum`]
/** Konjunktion | erster Nebensatz | Hauptsatz | Konjunktion | zweiter Nebensatz */
const DREI_SAETZE = `
obwohl|Lea *war krank|*ging sie zur_Schule|weil|sie *hatte eine_Prüfung
als|Ben *kam nach_Hause|*war niemand da|obwohl|es *war schon_spät
weil|es *regnete stark|*blieben wir im_Zelt|bis|die_Sonne *schien wieder
wenn|Opa *kocht am_Sonntag|*kommen alle gern|weil|er *macht die_besten_Nudeln
obwohl|der_Berg *ist hoch|*steigt Nina hinauf|damit|sie *sieht das_Meer
als|das_Licht *wurde schwächer|*holte Tim Kerzen|damit|alle *konnten ~weiterspielen
weil|Ali *hat ein_neues_Velo|*fährt er zur_Schule|obwohl|es *schneit heute
wenn|Rex *sieht eine_Katze|*bellt er laut|bis|sie *ist weg
obwohl|Sara *hat Angst|*springt sie vom_Sprungbrett|weil|alle *warten unten
als|der_Film *war fertig|*weinten alle|weil|das_Ende *war traurig
weil|Emma *hatte kein_Geld|*verkaufte sie Kuchen|bis|sie *hatte genug
wenn|Papa *schläft auf_dem_Sofa|*sind wir leise|damit|er *hat seine_Ruhe
obwohl|Noah *ist müde|*liest er weiter|weil|das_Buch *ist spannend
als|die_Suppe *war heiss|*wartete Mia|bis|sie *war kühler
weil|der_Bus *hatte eine_Panne|*gingen wir zu_Fuss|obwohl|der_Weg *war weit
wenn|Lara *singt im_Bad|*klopft der_Nachbar an_die_Wand|weil|er *will ~schlafen
obwohl|es *regnet heute|*geht Ben an_den_See|weil|er *will ~angeln
als|Oma *kam zu_Besuch|*räumten wir auf|damit|alles *war ordentlich
weil|Tim *hat Zahnweh|*geht er zum_Zahnarzt|obwohl|er *fürchtet den_Bohrer
wenn|der_Mond *ist voll|*heult der_Wolf|bis|es *wird hell
obwohl|die_Karte *war alt|*fanden die_Piraten den_Schatz|weil|ein_Papagei *zeigte den_Weg
als|das_Zelt *stand endlich|*kam ein_Sturm|obwohl|der_Himmel *war blau
weil|Nina *liebt Pferde|*arbeitet sie im_Stall|damit|sie *darf ~reiten
wenn|du *hilfst mir|*sind wir schnell_fertig|obwohl|es *gibt viel_Arbeit`
const VERBINDEN_HINWEISE: Roh['hinweise'] = ['Der Satz beginnt mit einem Nebensatz. Wo steht dort die Personalform?', 'Im Nebensatz steht die Personalform am Schluss. Nach dem Komma beginnt der Hauptsatz sofort mit seiner Personalform.', 'Ein Beispiel: «Es schneit stark. Wir fahren langsam.» Mit «weil» wird daraus: «Weil es stark schneit, fahren wir langsam.»']
const DREI_HINWEISE: Roh['hinweise'] = ['Suche im ersten und im dritten Satz die Personalform. Sie muss wandern.', 'In beiden Lücken steht ein Nebensatz. Seine Personalform steht ganz am Schluss, alle anderen Wörter behalten ihre Reihenfolge.', 'Ein Beispiel: «Wir fahren langsam. Es schneit stark.» Mit «weil» heisst es: «…, weil es stark schneit.»']
const stuecke = (t: string) => liesTeilsatz(t).stellen
/** Dieselben Stücke mit der Personalform am Schluss */
const amSchluss = ([wer, v, ...rest]: string[]) => verbZuletzt([v, wer, ...rest]).join(' ')
const satz = (l: string[]) => `${gross(l.join(' '))}.`
function verbinden(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(DREI_SAETZE).map((t): Roh => {
    const [k1, a, h, k2, b] = t.split('|'), n1 = stuecke(a), hs = stuecke(h), n2 = stuecke(b), l = [amSchluss(n1), amSchluss(n2)]
    return { art: 'v3', frage: `«${satz(n1)} ${satz(subjektVorne(hs))} ${satz(n2)}» Mach daraus einen einzigen Satz.`, weg: `Der ganze Satz heisst: «${gross(k1)} ${l[0]}, ${hs.join(' ')}, ${k2} ${l[1]}.»`, hinweise: DREI_HINWEISE, schritte: () => [liesForm(n1, 1), gleitKarte(n1, k1), liesForm(n2, 1), gleitKarte(n2, k2)],
      spiel: { art: 'sFall', satz: '□\n□', grund: ['', ''], ohneGrund: true, richtig: l, umstellen: { vorn: gross(k1), verb: n1[1], neben: true, hinten: hs.join(' '), weiter: true }, zweite: { vorn: k2, verb: n2[1], neben: true } } }
  })
  return zeilen(VERBINDEN[s - 1]).map((t, i): Roh => {
    const [k, falsch, a, h] = t.split('|'), n = stuecke(a), hs = stuecke(h), neben = `${gross(k)} ${amSchluss(n)}`, ganz = `${neben}, ${hs.join(' ')}.`, beide = `«${satz(n)} ${satz(subjektVorne(hs))}»`
    const roh = { weg: `Der ganze Satz heisst: «${ganz}»`, hinweise: VERBINDEN_HINWEISE }, vorneKarten = () => stellenKarten(`${k} ${amSchluss(n)}`, hs)
    if (s === 1) return { ...roh, art: 'v1', frage: `${beide} Welcher Satz verbindet die beiden richtig?`, schritte: () => [gleitKarte(n, k), ...vorneKarten()], wahl: [{ text: ganz, feedback: '' },
      { text: `${neben}, ${subjektVorne(hs).join(' ')}.`, feedback: `Schau auf den Hauptsatz: Welches Wort muss gleich nach dem Komma kommen?` },
      { text: `${gross(k)} ${n.join(' ')}, ${hs.join(' ')}.`, feedback: `Schau auf den Nebensatz: Steht «${n[1]}» dort, wo es hingehört?` },
      { text: `${gross(falsch)} ${amSchluss(n)}, ${hs.join(' ')}.`, feedback: { weil: '«weil» nennt einen Grund. Ist das hier der Grund?', obwohl: '«obwohl» zeigt etwas, das man nicht erwartet. Überrascht dich das hier?', damit: '«damit» nennt ein Ziel. Geht es hier um ein Ziel?' }[falsch]! }] }
    const frage = `${beide} Verbinde die Sätze mit «${k}».`
    /* Abwechselnd fehlt der Nebensatz oder der Hauptsatz */
    if (i % 2 === 0) return { ...roh, art: 'v2a', frage, schritte: () => [liesForm(n, 1), gleitKarte(n, k)], spiel: { art: 'sFall', satz: '□', grund: [''], ohneGrund: true, richtig: [amSchluss(n)], umstellen: { vorn: gross(k), verb: n[1], neben: true, hinten: hs.join(' ') } } }
    return { ...roh, art: 'v2b', frage, schritte: vorneKarten, spiel: { art: 'sFall', satz: '□', grund: [''], ohneGrund: true, richtig: [hs.join(' ')], umstellen: { vorn: `${neben},`, verb: hs[0] } } }
  })
}

/* ---------- 4. Einen Text verbessern ---------- */
/** Die Lücken stehen in geschweiften Klammern, nach «#» die Karten, die übrig bleiben */
const VERBESSERN = [`
Tim ist müde, {weil} er schlecht geschlafen hat. Er trinkt Wasser, {dann} geht er wieder ins Bett.#obwohl
{Obwohl} es regnet, spielt Mia draussen. Sie wird nass, {deshalb} zieht sie sich um.#damit
Ben sucht seinen Schlüssel, {weil} die Tür zu ist. Er findet ihn nicht, {deshalb} klingelt er.#damit
Lea hat Angst, {trotzdem} springt sie ins Wasser. Alle klatschen, {als} sie auftaucht.#obwohl
Opa kocht Suppe, {während} Oma den Tisch deckt. Alle haben Hunger, {deshalb} ist der Topf schnell leer.#trotzdem
Nina beeilt sich, {damit} sie den Zug erreicht. Sie rennt schnell, {aber} der Zug ist weg.#trotzdem
Ali übt jeden Tag, {weil} er bald ein Konzert hat. Er ist krank, {trotzdem} spielt er heute.#deshalb
{Wenn} Papa kocht, riecht das ganze Haus gut. Heute kocht er nicht, {denn} er ist krank.#aber
Sara liest, {bis} das Licht ausgeht. Sie ist noch nicht müde, {deshalb} erzählt sie eine Geschichte.#weil
Der Hund bellt, {sobald} es klingelt. Er ist klein, {aber} er bellt sehr laut.#damit
Noah spart Geld, {weil} er ein Velo kaufen will. Er hat schon viel, {aber} es reicht noch nicht.#denn
{Bevor} Emma schläft, liest sie im Bett. Sie macht das Licht aus, {dann} träumt sie von Drachen.#dass
Das Eis schmilzt, {weil} die Sonne scheint. Lara isst es schnell, {trotzdem} tropft es auf ihr Kleid.#damit
Der Bus kommt nicht, {deshalb} gehen wir zu Fuss. Wir singen, {damit} der Weg kürzer wird.#trotzdem
{Als} es dunkel wurde, gingen wir nach Hause. Der Weg war lang, {aber} wir hatten eine Lampe.#denn
Rex versteckt den Knochen, {damit} die Katze ihn nicht findet. Später sucht er ihn, {aber} er hat den Ort vergessen.#trotzdem
Tim hat das Spiel verloren, {trotzdem} ist er fröhlich. Er lacht, {weil} Ben einen Witz erzählt.#damit
{Wenn} du fertig bist, räumst du auf. Zuerst versorgst du die Stifte, {dann} putzt du den Tisch.#dass
Mia öffnet das Fenster, {weil} die Luft schlecht ist. Eine Biene fliegt herein, {deshalb} schreit Ben.#damit
Oma backt Brot, {während} Opa schläft. Das Brot duftet, {deshalb} wacht Opa auf.#dass
Der Zug hat Verspätung, {deshalb} warten wir. Wir spielen Karten, {bis} er endlich kommt.#dass
Lea malt ein Bild, {weil} Papa Geburtstag hat. Es ist noch nass, {trotzdem} packt sie es ein.#deshalb
{Obwohl} Ali klein ist, springt er hoch. Er trifft den Korb, {deshalb} jubelt das ganze Team.#damit
Nina zieht Stiefel an, {weil} es geschneit hat. Sie baut einen Schneemann, {aber} er schmilzt am Mittag.#denn`, `
Ben hat einen Hund, {der} gern schwimmt. Am Montag regnet es, {trotzdem} gehen sie zum See. Ben friert, {weil} das Wasser kalt ist.#obwohl
{Als} Lea aufwachte, war es still. Sie ging in die Küche, {aber} niemand war da. Auf dem Tisch lag ein Zettel, {den} Mama geschrieben hatte.#damit
Tim will einen Kuchen backen, {weil} Oma Geburtstag hat. Er sucht ein Rezept, {das} einfach ist. Es fehlen Eier, {deshalb} geht er in den Laden.#trotzdem
Wir wandern auf den Berg, {obwohl} es neblig ist. Oben steht eine Hütte, {die} sehr alt ist. Wir essen Suppe, {dann} steigen wir wieder ab.#damit
Die Katze schläft auf dem Sofa, {bis} Papa kommt. Sie springt auf, {denn} sie hat Hunger. Papa gibt ihr Fisch, {den} sie sofort frisst.#dass
{Wenn} es schneit, gehen wir schlitteln. Der Hügel ist steil, {aber} wir haben keine Angst. Zu Hause trinken wir Tee, {damit} uns warm wird.#der
Ali hat ein Velo gefunden, {das} im Wald lag. Er bringt es zur Polizei, {weil} er ehrlich ist. Dort bekommt er ein Lob, {deshalb} ist er stolz.#obwohl
Sara übt Klavier, {während} ihr Bruder schläft. Sie spielt leise, {trotzdem} wacht er auf. Er ist wütend, {aber} Sara lacht nur.#dass
{Nachdem} der Film zu Ende war, gingen wir hinaus. Es war spät, {deshalb} fuhr kein Bus mehr. Wir riefen Papa an, {der} uns abholte.#damit
Nina hat ein Buch gelesen, {das} sehr spannend war. Sie las im Bett, {bis} die Augen zufielen. Am Morgen war sie müde, {trotzdem} stand sie früh auf.#dass
Der Koch sucht den Löffel, {der} in der Schublade war. Er findet ihn nicht, {deshalb} nimmt er eine Gabel. Die Suppe spritzt, {weil} er zu schnell rührt.#damit
Noah steigt auf den Baum, {obwohl} es verboten ist. Plötzlich bricht ein Ast, {aber} Noah hält sich fest. Er ruft laut, {damit} ihn jemand hört.#den
Emma bekommt einen Brief, {der} aus Kanada kommt. Sie liest ihn zweimal, {denn} die Schrift ist klein. Sie antwortet sofort, {obwohl} sie keine Zeit hat.#damit
{Bevor} wir abreisen, packt Papa das Auto. Der Koffer ist schwer, {deshalb} hilft ihm Mama. Im Stau singen wir Lieder, {die} alle kennen.#dass
Rex hat einen Ball, {den} er überall mitnimmt. Er verliert ihn im Wald, {deshalb} ist er traurig. Mia sucht den Ball, {bis} sie ihn findet.#dass
{Weil} es heiss ist, gehen wir in die Badi. Das Wasser ist kühl, {aber} Ben springt sofort hinein. Er trägt eine Brille, {die} viel zu gross ist.#damit
Lara hat eine Idee, {die} allen gefällt. Zuerst holt sie Karton, {dann} malt sie ein grosses Tor. Alle helfen, {damit} es schnell fertig wird.#den
Das Baby weint, {weil} es Zähne bekommt. Opa singt ein Lied, {das} es gern hört. Es beruhigt sich, {dann} schläft es ein.#obwohl
{Als} der Zirkus kam, kauften wir Karten. Der Clown hatte ein Huhn, {das} rechnen konnte. Es machte einen Fehler, {trotzdem} klatschten alle.#damit
Tim schreibt eine Geschichte, {die} auf dem Mond spielt. Er ist fast fertig, {aber} der Stift ist leer. Er wartet, {bis} Mia ihm einen neuen bringt.#dass
Wir suchen den Schatz, {den} ein Pirat vergraben hat. Die Karte ist alt, {trotzdem} finden wir den Weg. Wir graben tief, {obwohl} die Sonne brennt.#damit
Oma pflanzt Tomaten, {obwohl} der Garten klein ist. Sie giesst sie jeden Tag, {damit} sie wachsen. Eine Schnecke kommt, {aber} Oma ist schneller.#die
{Wenn} der Mond scheint, heult der Wolf. Die Schafe zittern, {denn} sie hören ihn. Der Hirte hat eine Lampe, {die} hell leuchtet.#damit
Ben verliert eine Wette, {deshalb} muss er singen. Er singt so falsch, {dass} alle lachen. Dann kommt eine Freundin, {die} ihm hilft.#den`, `
{Als} Mia den Dachboden aufräumte, fand sie eine Kiste, {die} voller Staub war. Der Deckel klemmte, {deshalb} holte Mia einen Hammer. Drin lag nur ein Zettel, {aber} er war von Oma.#damit,den
Tim wollte pünktlich sein, {weil} ein Test auf ihn wartete. Er rannte zum Bus, {der} gerade abfuhr. Er winkte, {trotzdem} hielt der Fahrer nicht an. Tim ging zu Fuss, {bis} ihn Papa sah.#damit,den
{Wenn} Opa erzählt, hören alle zu. Er kennt eine Geschichte, {die} niemand glaubt. Ein Fisch war so gross, {dass} er das Boot zog. Opa lacht selber, {denn} die Geschichte ist erfunden.#damit,den
Lea hat einen Freund, {der} in Genf wohnt. Sie schreibt ihm, {obwohl} sie schlecht Französisch spricht. Er versteht nicht alles, {aber} er antwortet immer. Lea übt jetzt mehr, {damit} sie ihn bald besuchen kann.#das,den
Das Konzert hatte begonnen, {dann} ging plötzlich das Licht aus. Die Band spielte weiter, {obwohl} es dunkel war. Alle holten ihre Handys heraus, {die} wie Sterne leuchteten. Der Sänger weinte, {denn} er war gerührt.#damit,das
Ben kocht Spaghetti, {weil} seine Schwester sie liebt. Er salzt das Wasser, {dann} klingelt das Telefon. Er redet so lange, {dass} alles anbrennt. Seine Schwester hat Hunger, {trotzdem} isst sie keinen Bissen.#damit,der
{Obwohl} Nina Höhenangst hat, steigt sie auf den Turm. Sie hält sich am Geländer fest, {das} sehr rostig ist. Oben macht sie ein Foto, {damit} ihr alle glauben. Ihre Knie zittern, {aber} sie ist stolz.#den,der
Rex hat den Braten gestohlen, {den} Papa gekauft hat. Papa ist wütend, {deshalb} muss Rex in den Garten. Dort bleibt er, {bis} es dunkel wird. Rex ist zufrieden, {denn} der Braten war gut.#dass,das
{Bevor} wir ans Meer fahren, muss Mama arbeiten. Wir packen den Koffer, {der} kaum zugeht. Ali legt noch einen Ball hinein, {deshalb} platzt der Koffer. Mama lacht, {weil} überall Socken liegen.#damit,das
Sara hat eine Eule gesehen, {die} im Kirchturm wohnt. Sie will ein Foto machen, {aber} die Eule fliegt weg. Sara wartet, {bis} sie zurückkommt. Es wird kalt, {trotzdem} bleibt Sara dort.#dass,der
{Weil} der Strom ausfiel, sassen wir im Dunkeln. Papa fand eine Kerze, {die} noch nie gebrannt hatte. Er erzählte von früher, {dann} sangen wir Lieder. Es war so gemütlich, {dass} niemand das Licht vermisste.#damit,den
Noah baut ein Floss, {das} aus Flaschen besteht. Es schwimmt gut, {aber} es hat kein Segel. Noah hängt ein Tuch auf, {damit} der Wind hilft. Alle staunen, {als} das Floss losfährt.#trotzdem,der
{Als} Emma klein war, hatte sie einen Hasen, {der} Motz hiess. Er frass alles, {deshalb} war nichts vor ihm sicher. Einmal frass er Mamas Hut, {trotzdem} liebten ihn alle.#damit,den
Der Detektiv folgt einer Spur, {die} in den Keller führt. Er geht leise, {damit} ihn niemand hört. Unten brennt Licht, {obwohl} niemand hier wohnt. Er öffnet die Tür, {dann} springt eine Katze heraus.#das,aber
Lara will gewinnen, {deshalb} übt sie jeden Tag. Ihr Trainer hat einen Plan, {den} sie genau befolgt. Am Renntag regnet es stark, {aber} Lara gibt nicht auf. Sie jubelt, {als} sie im Ziel ist.#damit,das
{Während} Oma die Zeitung liest, backt Opa einen Kuchen. Er nimmt das Salz, {das} neben dem Zucker steht. Der Kuchen sieht gut aus, {aber} er schmeckt schrecklich. Oma isst ihn auf, {weil} sie Opa liebt.#damit,den
Wir haben einen Nachbarn, {der} nachts Trompete spielt. Papa klopft an die Wand, {trotzdem} spielt er weiter. Papa kauft eine Trommel, {damit} der Nachbar auch etwas hört. Jetzt ist es so laut, {dass} niemand schläft.#den,obwohl
{Sobald} es klingelt, rennt der Hund zur Tür. Dort steht eine Frau, {die} ein Paket bringt. Der Hund bellt laut, {denn} er mag keine Pakete. Er knurrt, {bis} die Tür zu ist.#damit,das
Ali findet einen Stein, {der} blau leuchtet. Er zeigt ihn dem Lehrer, {weil} er neugierig ist. Der Lehrer untersucht ihn, {dann} schüttelt er den Kopf. Der Stein ist nur Glas, {trotzdem} behält ihn Ali.#dass,die
{Obwohl} Mia müde war, öffnete sie das Buch. Darin gab es einen Drachen, {den} alle fürchteten. Er hatte Zahnweh, {deshalb} spuckte er Feuer. Mia las, {bis} ihm jemand half.#damit,das
Tim hat eine Brille, {die} unsichtbar macht. Er geht in die Küche, {weil} dort Kekse liegen. Er isst alle auf, {aber} Mama sieht seine Schuhe. Tim erschrickt so sehr, {dass} er die Brille verliert.#damit,der
{Wenn} der Jahrmarkt kommt, spart Ben sein Geld. Er liebt das Riesenrad, {das} über die Dächer ragt. Ihm wird schlecht, {trotzdem} fährt er noch einmal. Danach isst er nichts mehr, {damit} sein Magen sich erholt.#den,die
Eine Maus wohnt im Klavier, {das} im Saal steht. Sie tanzt auf den Tasten, {während} alle schlafen. Der Direktor hört Musik, {aber} er sieht niemanden. Er glaubt an Geister, {deshalb} schläft er nun im Hotel.#dass,den
{Nachdem} wir das Zelt aufgebaut hatten, begann ein Gewitter. Der Wind war so stark, {dass} das Zelt davonflog. Wir rannten zu einem Stall, {der} offen stand. Dort schliefen wir gut, {obwohl} eine Kuh schnarchte.#damit,den`]
const TEXT_HINWEISE: Roh['hinweise'] = ['Lies den Text zuerst ganz. Überlege bei jeder Lücke, wie die zwei Teile zusammenhängen.', 'Schau, was nach der Lücke kommt. Steht die Personalform gleich danach, passen Wörter wie «deshalb». Steht sie am Schluss, folgt ein Nebensatz. Nach einem Nomen passt oft ein Relativpronomen.', 'Ein Beispiel: «Es schneit, … freuen sich alle.» Gleich nach der Lücke kommt «freuen». Hier passt «darum».']
/** Was nach dem Wort folgt: N Nebensatz, V sofort die Personalform, H ein ganzer Hauptsatz, R Relativsatz */
type Sorte = 'N' | 'V' | 'H' | 'R'
const sorte = (w: string): Sorte => (/^(der|die|das|den|dem)$/.test(w) ? 'R' : /^(deshalb|trotzdem|dann)$/.test(w) ? 'V' : BINDET.test(w) ? 'H' : 'N')
const SORTE_TIPP: Record<Sorte, string> = {
  N: 'Hier steht die Personalform am Schluss. Welches Wort leitet einen Nebensatz ein und passt vom Sinn her?', V: 'Gleich nach der Lücke kommt die Personalform. Welches Wort passt davor, auch vom Sinn her?',
  H: 'Nach der Lücke folgt ein ganzer Hauptsatz. Welches Wort verbindet zwei Hauptsätze?', R: 'Dieser Teil beschreibt ein Nomen genauer. Welches Wort steht für das Nomen?',
}
const BEDEUTET: Record<string, string> = { weil: 'nennt einen Grund', denn: 'nennt einen Grund', obwohl: 'zeigt etwas, das man nicht erwartet', trotzdem: 'zeigt etwas, das man nicht erwartet', damit: 'nennt ein Ziel', deshalb: 'nennt eine Folge', aber: 'zeigt einen Gegensatz', dann: 'sagt, was als Nächstes geschieht', dass: 'sagt hier, wie stark etwas ist', bis: 'sagt, wie lange etwas dauert', als: 'sagt, wann etwas geschieht', wenn: 'sagt, wann etwas geschieht', bevor: 'sagt, was erst danach kommt', nachdem: 'sagt, was vorher war', während: 'sagt, was gleichzeitig geschieht', sobald: 'sagt, wann etwas beginnt' }
const FALLE = (w: string) => (sorte(w) === 'R' ? `«${w}» steht für ein Nomen. Passt es zu dem Nomen vor der Lücke?` : w === 'dass' ? '«dass» passt nach Verben wie «sagen» und nach «so». Steht so etwas vor dieser Lücke?' : `«${w}» ${BEDEUTET[w]}. Ist das hier so?`)
interface Text { /** Text zwischen den Lücken */ stuecke: string[]; worte: string[]; extra: string[] }
function liesText(t: string): Text { const [text, extra] = t.split('#'), l = text.split(/\{(.*?)\}/); return { stuecke: l.filter((_, i) => i % 2 === 0), worte: l.filter((_, i) => i % 2).map((x) => x.toLowerCase()), extra: extra.split(',') } }
/** Nur der Satz, in dem die Lücke k steht. Frühere Lücken sind gefüllt, spätere noch offen */
function umLuecke({ stuecke: t, worte }: Text, k: number): [string, string] {
  const vor = t.slice(0, k + 1).map((x, i) => (i < k ? x + (i || t[0] ? worte[i] : gross(worte[i])) : x)).join(''), nach = t.slice(k + 1).join('…')
  return [vor.slice(vor.lastIndexOf('. ') + 1).trim(), `${nach.split('. ')[0].replace(/\.$/, '')}.`.trim()]
}
const LOB: Record<Sorte, (w: string, nomen: string) => string> = { N: (w) => `«${w}» ${BEDEUTET[w]}. Danach folgt ein Nebensatz.`, V: (w) => `«${w}» ${BEDEUTET[w]}. Danach kommt sofort die Personalform.`, H: (w) => `«${w}» ${BEDEUTET[w]}. Danach folgt ein Hauptsatz.`, R: (w, n) => `«${w}» steht für «${n}».` }
function textKarten(x: Text): ErkKarte[] {
  const alleWorte = [...x.worte, ...x.extra]
  return x.worte.map((w, k) => {
    const [vor, nach] = umLuecke(x, k), so = sorte(w), form = vor ? w : gross(w), bild: ErkBild = { art: 'wortprobe', wort: form, satz: [vor, nach], form, raten: true, wortart: so === 'N' || so === 'R' ? NEBEN : HAUPT, schild: so === 'R' ? 'Relativsatz' : so === 'N' ? 'Nebensatz' : 'Hauptsatz' }
    return wahlKarte(`Die ${NR[k]} Lücke`, 'Welches Wort passt hier?', bild, waehle(w, [...alleWorte.slice(k + 1), ...alleWorte.slice(0, k)].filter((y) => y !== w).slice(-2)), w, SORTE_TIPP[so], LOB[so](w, nur(vor.split(' ').slice(1).filter((y) => /^[A-ZÄÖÜ]/.test(y)).at(-1) ?? '')))
  })
}
const text = (s: Schwierigkeit): Roh[] => zeilen(VERBESSERN[s - 1]).map(liesText).map((x, i): Roh => {
  const alleWorte = [...x.worte, ...x.extra], n = alleWorte.length, karten = alleWorte.map((_, k) => alleWorte[(k * (n === 6 ? 5 : n - 1) + i) % n])
  return { art: `t${s}`, frage: 'In diesem Text stand überall «und dann». Lege bessere Wörter in die Lücken.', weg: `Der Text heisst: «${x.stuecke.map((t, k) => t + (k < x.worte.length ? (k || x.stuecke[0] ? x.worte[k] : gross(x.worte[k])) : '')).join('')}»`, hinweise: TEXT_HINWEISE, schritte: () => textKarten(x),
    spiel: { art: 'sPlan', plan: x.worte.map(() => 0), arten: karten.map(() => 0), karten, loesungen: [x.worte.map((w) => karten.indexOf(w))], satz: x.stuecke.join('□'), feldTipps: x.worte.map((w, k) => `«■» passt nicht in die ${NR[k]} Lücke. ${SORTE_TIPP[sorte(w)]}`), fallen: karten.map((w) => (x.extra.includes(w) ? FALLE(w) : '')) } }
})

export const ERZEUGER7: Record<string, (s: Schwierigkeit) => Roh[]> = { 'nebensatz7-bau': bau, 'nebensatz7-komma': komma, 'nebensatz7-verbinden': verbinden, 'nebensatz7-text': text }
export const NAMEN7: Record<string, string> = { 'nebensatz7-bau': 'Den Bauplan erkennen', 'nebensatz7-komma': 'Alle Kommas setzen', 'nebensatz7-verbinden': 'Kurze Sätze verbinden', 'nebensatz7-text': 'Einen Text verbessern' }
