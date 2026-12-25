/* Thema «Haupt- und Nebensätze» (d11), Level 5: Relativsätze finden, das passende Relativpronomen einsetzen, aus zwei Sätzen einen machen und die Kommas setzen.
   Wie die Sätze geschrieben sind: siehe nebensatzSatz.ts. «^» steht vor dem Relativpronomen. Das Nomen, zu dem der Relativsatz gehört, steht immer direkt davor (ausser bei der Suche nach dem Nomen). */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte, GliederStand, TeilsatzStand } from './erklaerungKarte'
import type { SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { alleWoerter, HAUPT, liesGefuege, liesTeilsatz, NEBEN, nur, satzBild, type Gefuege, type Teilsatz } from './nebensatzSatz'
import { ohneKomma, waehle } from './nebensaetze3'

/* ---------- Gemeinsames ---------- */
/** Nummern der Relativsätze */
const relativ = (g: Gefuege) => g.teile.flatMap((x, i) => (x.neben ? [i] : []))
const alle = (g: Gefuege) => g.teile.map((_, i) => i)
const nomenVor = (g: Gefuege, r: number) => g.teile[r - 1].w.at(-1)!
/** Zeichnet den Satz. Mit dem Relativpronomen leuchtet auch sein Nomen: [Teilsatz, Wort] pro Relativsatz */
const relBild = (g: Gefuege, vor: Partial<TeilsatzStand>, nach: Partial<TeilsatzStand>, nomen = relativ(g).map((r): [number, number] => [r - 1, g.teile[r - 1].w.length - 1])): ErkBild => ({ ...satzBild(g, vor, nach), relativ: nomen }) as ErkBild
const namen = (g: Gefuege) => Object.fromEntries(g.teile.map((x, i) => [i, x.neben ? NEBEN : HAUPT])) as TeilsatzStand['namen']
const WELCHER = (n: number, k: number) => (n > 1 ? ['ersten ', 'zweiten '][k] : ''), DER = (n: number, k: number) => (n > 1 ? ['erste ', 'zweite '][k] : '')
/** Mit welchem Wort beginnt der Relativsatz, und mit welchem hört er auf? */
function randKarten(g: Gefuege, vorher: Partial<TeilsatzStand>, komma: boolean): { karten: ErkKarte[]; stand: Partial<TeilsatzStand> } {
  const l = relativ(g)
  let stand = vorher
  const karten = l.flatMap((r, k): ErkKarte[] => {
    const { w, v } = g.teile[r], n = nomenVor(g, r), an: Partial<TeilsatzStand> = { ...stand, konj: l.slice(0, k + 1), bezug: l.slice(0, k + 1).map((_, i) => i), ...(komma ? {} : { auf: alle(g).slice(1, r + 1) }) }, aus: Partial<TeilsatzStand> = { ...an, verben: l.slice(0, k + 1), ...(komma ? {} : { auf: alle(g).slice(1), namen: namen(g) }) }
    const erst = wahlKarte('Das Relativpronomen', `Mit welchem Wort beginnt der ${DER(l.length, k)}Relativsatz?`, relBild(g, stand, an), waehle(w[0], [n, w[1]]), w[0], 'Gesucht ist ein kurzes Wort. Es steht gleich nach dem Nomen, das der Relativsatz genauer beschreibt.', `«${w[0]}» ist das Relativpronomen. Es steht für «${n}».`)
    stand = aus
    return [erst, wahlKarte('Der Schluss', `Mit welchem Wort hört der ${DER(l.length, k)}Relativsatz auf?`, relBild(g, an, aus), waehle(w[v], [w[v - 1], g.teile[r + 1]?.w[0] ?? n].map(nur)), w[v], `Suche im ${WELCHER(l.length, k)}Relativsatz die Personalform. Er ist ein Nebensatz.`, `«${w[v]}» ist die Personalform. Hier hört der Relativsatz auf.`)]
  })
  return { karten, stand }
}

/* ---------- 1. Den Relativsatz finden ---------- */
const FINDEN = [`
ich *suche das Buch|^das gestern hier *lag
wir *besuchen meine Tante|^die in Genf *wohnt
Tim *streichelt den Hund|^der vor dem Laden *wartet
Lea *trägt den Pullover|^den Oma ~gestrickt *hat
im Garten *steht ein Baum|^der viele Äpfel *trägt
Papa *repariert das Velo|^das schon lange kaputt *ist
wir *essen die Beeren|^die im Wald *wachsen
Nina *kennt ein Lied|^das alle fröhlich *macht
Ben *zeigt mir das Foto|^das er am Meer ~gemacht *hat
auf dem Dach *sitzt eine Katze|^die laut *miaut
Opa *erzählt von dem Schiff|^das im Sturm ~gesunken *ist
Mia *hilft dem Kind|^das seine Mutter *sucht
ich *mag Geschichten|^die gut *enden
der Lehrer *korrigiert den Test|^den wir am Montag ~geschrieben *haben
Ali *winkt der Frau|^die im Zug *sitzt
wir *folgen dem Weg|^der zum See *führt
Sara *isst den Apfel|^den ich ihr ~geschenkt *habe
im Zoo *lebt ein Affe|^der Brillen *stiehlt
Noah *öffnet den Brief|^der heute ~gekommen *ist
Oma *sucht die Brille|^die auf ihrem Kopf *sitzt
Emma *liebt den Film|^den alle langweilig *finden
wir *schlafen in einem Zelt|^das nur wenig *kostet
der Bäcker *verkauft Brote|^die nach Nüssen *schmecken
Lara *malt einen Drachen|^der Feuer *spuckt`, `
das Velo|^das im Keller *steht|*gehört Lea
der Mann|^der dort *winkt|*ist mein Onkel
die Suppe|^die Papa ~gekocht *hat|*schmeckt herrlich
der Schlüssel|^den ich *suche|*hängt an der Tür
die Kinder|^die im Hof *spielen|*lachen laut
das Haus|^das am Waldrand *steht|*ist sehr alt
der Kuchen|^den Oma ~gebacken *hat|*riecht nach Zimt
die Frau|^die neben uns *wohnt|*spielt Harfe
das Pferd|^das über den Zaun *sprang|*heisst Blitz
der Zug|^der nach Chur *fährt|*hat Verspätung
die Schuhe|^die ich gestern ~gekauft *habe|*drücken mich
das Spiel|^das wir oft *spielen|*dauert eine Stunde
der Vogel|^der auf dem Ast *sitzt|*singt jeden Morgen
die Jacke|^die am Haken *hängt|*gehört Ben
das Mädchen|^das neben mir *sitzt|*kommt aus Bern
der Berg|^den wir *besteigen|*ist steil
die Lampe|^die über dem Tisch *hängt|*flackert manchmal
das Eis|^das in der Sonne *liegt|*schmilzt schnell
der Ritter|^der den Drachen ~besiegt *hat|*bekommt eine Krone
die Bilder|^die Mia ~gemalt *hat|*hängen im Schulhaus
das Schiff|^das im Hafen *liegt|*fährt morgen nach Italien
der Clown|^den alle *kennen|*stolpert absichtlich
die Uhr|^die im Flur *tickt|*geht falsch
das Kamel|^das Ali ~geritten *hat|*spuckt gern`]
/** Zwei Nomen vor dem Relativsatz. Nach «#» zuerst das richtige: Nur zu ihm passt das Relativpronomen */
const NOMEN = `
die Tochter des Nachbarn|^die Geige *spielt|*übt jeden Tag#die Tochter/der Nachbar
der Hund meiner Tante|^der laut *bellt|*heisst Rex#der Hund/die Tante
das Kind der Lehrerin|^das ~geweint *hat|*lacht wieder#das Kind/die Lehrerin
die Freundin meines Bruders|^die aus Genf *kommt|*spricht Französisch#die Freundin/der Bruder
das Dach der Hütte|^das undicht *ist|*tropft seit Tagen#das Dach/die Hütte
der Koch der Kantine|^der heute krank *ist|*fehlt uns sehr#der Koch/die Kantine
die Tür des Hauses|^die laut *quietscht|*braucht Öl#die Tür/das Haus
das Auto der Nachbarin|^das vor dem Tor *steht|*ist rot#das Auto/die Nachbarin
der Schlüssel der Kiste|^der auf dem Tisch *liegt|*ist verrostet#der Schlüssel/die Kiste
die Katze des Bauern|^die gern Milch *trinkt|*fängt viele Mäuse#die Katze/der Bauer
der Trainer der Mannschaft|^der immer laut *ruft|*ist heute still#der Trainer/die Mannschaft
das Pferd des Ritters|^das im Stall *steht|*frisst Heu#das Pferd/der Ritter
der Bruder von Leas Freundin|^der gern *kocht|*backt heute Pizza#der Bruder/die Freundin
die Schwester des Piloten|^die im Turm *arbeitet|*winkt dem Flugzeug#die Schwester/der Pilot
das Fell der Ziege|^das ganz weich *ist|*glänzt in der Sonne#das Fell/die Ziege
der Garten der Schule|^der voller Blumen *ist|*gefällt allen#der Garten/die Schule
die Farbe des Hemdes|^die Lara *gefällt|*heisst Türkis#die Farbe/das Hemd
das Boot des Fischers|^das im Hafen *schaukelt|*ist blau#das Boot/der Fischer
der Affe neben der Giraffe|^der eine Banane *schält|*klaut gern Hüte#der Affe/die Giraffe
die Wirtin des Gasthauses|^die uns ~begrüsst *hat|*kocht selber#die Wirtin/das Gasthaus
das Baby der Tänzerin|^das im Wagen *schläft|*hört die Musik nicht#das Baby/die Tänzerin
der Deckel der Pfanne|^der ~heruntergefallen *ist|*hat eine Beule#der Deckel/die Pfanne
die Mutter des Jungen|^die ihn *abholt|*wartet im Auto#die Mutter/der Junge
das Zimmer der Zwillinge|^das unter dem Dach *liegt|*ist gemütlich#das Zimmer/die Zwillinge`
const FINDEN_HINWEISE: Roh['hinweise'] = ['Welcher Teil des Satzes beschreibt ein Nomen genauer?', 'Ein Relativsatz beginnt mit einem Relativpronomen wie «der», «die» oder «das». Er hört mit der Personalform auf.', 'Ein Beispiel: «Der Vogel, der dort singt, ist klein.» Der Relativsatz heisst «der dort singt».']
const NOMEN_HINWEISE: Roh['hinweise'] = ['Vor dem Relativsatz stehen zwei Nomen. Welche sind es?', 'Das Relativpronomen passt zu seinem Nomen: «der» zu einem männlichen, «die» zu einem weiblichen, «das» zu einem sächlichen.', 'Sage jedes der zwei Nomen mit «der», «die» oder «das». Vergleiche mit dem ersten Wort des Relativsatzes.']
function finden(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(NOMEN).map(nomenSuchen)
  return zeilen(FINDEN[s - 1]).map(liesGefuege).map((g): Roh => {
    const l = alleWoerter(g), r = relativ(g)[0], x = g.teile[r], n = nomenVor(g, r)
    return {
      art: `f${s}`, frage: 'Tippe den ganzen Relativsatz an.', weg: `Der Relativsatz heisst «${x.text}». Er beschreibt «${n}» genauer.`, hinweise: FINDEN_HINWEISE, schritte: () => randKarten(g, {}, false).karten,
      spiel: { art: 'sSatz', woerter: l.map((w) => w.t), farben: [NEBEN], richtig: l.map(({ nr }) => (nr === r ? String(NEBEN) : '')), teile: l.map(({ nr }) => (nr === r ? x.text : `${nr}`)), fehlt: '',
        fallen: l.map(({ nr, i, t }) => (nr === r - 1 && i === g.teile[nr].w.length - 1 ? `«${nur(t)}» ist das Nomen. Der Relativsatz beginnt erst danach.` : `«${nur(t)}» gehört zum Hauptsatz. Der Relativsatz steht nach einem Nomen und beginnt mit einem Relativpronomen.`)) },
    }
  })
}
function nomenSuchen(t: string): Roh {
  const [satz, paar] = t.split('#'), g = liesGefuege(satz), [gut, falsch] = paar.split('/'), n = gut.split(' ')[1], l = alleWoerter(g), nr = g.teile[0].w.indexOf(n), p = g.teile[1].w[0], anfang = (w: string) => nur(w).slice(0, 4), wort = falsch.split(' ')[1]
  const an: Partial<TeilsatzStand> = { konj: [1], auf: [1] }
  return {
    art: 'f3', frage: `Zu welchem Nomen gehört der Relativsatz «${g.teile[1].text}»? Tippe es an.`, weg: `Es heisst «${gut}». Nur dazu passt «${p}».`, hinweise: NOMEN_HINWEISE,
    spiel: { art: 'sSatz', woerter: l.map((w) => w.t), farben: [4], richtig: l.map((_, i) => (i === nr ? '4' : '')), teile: l.map((_, i) => String(i)), fehlt: '', bogen: [nr, g.teile[0].w.length],
      fallen: l.map(({ nr: teil, t: w }) => (teil ? 'Das Nomen steht vor dem Relativsatz, also vor dem ersten Komma.' : anfang(w) === anfang(wort) ? `Es heisst «${falsch}». Mit welchem Wort beginnt der Relativsatz? Passt es dazu?` : `«${nur(w)}» ist keines der zwei Nomen. Suche weiter vor dem Komma.`)) },
    schritte: () => [
      wahlKarte('Das Relativpronomen', 'Mit welchem Wort beginnt der Relativsatz?', relBild(g, {}, an, [[0, nr]]), waehle(p, [g.teile[1].w[1], g.teile[0].w.at(-1)!]), p, 'Der Relativsatz beginnt gleich nach dem ersten Komma.', `«${p}» ist das Relativpronomen.`),
      wahlKarte('Das passende Nomen', `Zu welchem Nomen passt «${p}»?`, relBild(g, an, { ...an, bezug: [0], verben: [1], auf: [1, 2], namen: namen(g) }, [[0, nr]]), [gut, falsch].sort(), gut, 'Vergleiche die Begleiter der zwei Nomen mit dem Relativpronomen.', `«${gut}» und «${p}» passen zusammen.`),
    ],
  }
}

/* ---------- 2. Welches Relativpronomen passt? ---------- */
type Genus = 'm' | 'f' | 'n' | 'p'
const GENUS: Record<Genus, string> = { m: 'männlich', f: 'weiblich', n: 'sächlich', p: 'Mehrzahl' }, FALL = ['Nominativ', 'Akkusativ', 'Dativ'], ARTIKEL: Record<Genus, string> = { m: 'der', f: 'die', n: 'das', p: 'die' }
const FORM: Record<Genus, string[]>[] = [{ m: ['der', 'welcher'], f: ['die', 'welche'], n: ['das', 'welches'], p: ['die', 'welche'] }, { m: ['den', 'welchen'], f: ['die', 'welche'], n: ['das', 'welches'], p: ['die', 'welche'] }, { m: ['dem', 'welchem'], f: ['der', 'welcher'], n: ['dem', 'welchem'], p: ['denen', 'welchen'] }]
/** Satz # Geschlecht und Fall (0 Nominativ, 1 Akkusativ, 2 Dativ) # der Relativsatz als eigener Satz, «+» steht vor dem Nomen darin */
const PRONOMEN = [`
der Hund|^der dort *bellt|*heisst Rex#m0
die Blume|^die am Fenster *steht|*braucht Wasser#f0
das Kind|^das laut *singt|*ist fröhlich#n0
die Schüler|^die früh *kommen|*warten draussen#p0
ich *kenne den Läufer|^der so schnell *rennt#m0
wir *hören die Glocke|^die im Turm *hängt#f0
Lea *hat ein Huhn|^das jeden Tag ein Ei *legt#n0
Papa *kauft Bananen|^die noch grün *sind#p0
der Bus|^der um acht Uhr *kommt|*ist meistens voll#m0
die Bäckerin|^die uns freundlich *grüsst|*verschenkt Brötchen#f0
das Zelt|^das im Garten *steht|*ist blau#n0
die Wolken|^die über den Berg *ziehen|*bringen Regen#p0
Oma *hat einen Papagei|^der Witze *erzählt#m0
Tim *trägt eine Mütze|^die viel zu gross *ist#f0
wir *sehen das Licht|^das im Keller *brennt#n0
Mia *füttert die Enten|^die im Teich *schwimmen#p0
der Zauberer|^der auf der Bühne *steht|*sucht seinen Hasen#m0
die Maschine|^die so laut *brummt|*mahlt Kaffee#f0
das Krokodil|^das am Ufer *liegt|*schläft nur scheinbar#n0
die Kekse|^die auf dem Teller *liegen|*sind für alle#p0
der Schneemann|^der vor der Schule *steht|*schmilzt#m0
die Ärztin|^die meinen Fuss *untersucht|*lächelt#f0
das Mädchen|^das neben Ben *sitzt|*zeichnet gut#n0
die Sterne|^die am Himmel *leuchten|*sind weit weg#p0`, `
der Film|^den wir gestern ~gesehen *haben|*war lustig#m1#wir *haben gestern +den_Film ~gesehen
der Lehrer|^der uns Turnen *gibt|*lacht viel#m0#+der_Lehrer *gibt uns Turnen
die Suppe|^die Papa ~gekocht *hat|*ist zu scharf#f1#Papa *hat +die_Suppe ~gekocht
das Lied|^das wir *singen|*ist sehr alt#n1#wir *singen +das_Lied
der Apfel|^den Nina *isst|*schmeckt sauer#m1#Nina *isst +den_Apfel
die Bücher|^die ich ~gelesen *habe|*waren spannend#p1#ich *habe +die_Bücher ~gelesen
der Wind|^der heute *weht|*ist eisig#m0#heute *weht +der_Wind
Lea *sucht den Ring|^den sie ~verloren *hat#m1#sie *hat +den_Ring ~verloren
das Tor|^das Ben ~geschossen *hat|*war wunderschön#n1#Ben *hat +das_Tor ~geschossen
Ali *zeigt mir den Stein|^den er im Bach ~gefunden *hat#m1#er *hat im_Bach +den_Stein ~gefunden
der Mann|^der den Bus *fährt|*pfeift ein Lied#m0#+der_Mann *fährt den_Bus
der Mann|^den der Hund ~gebissen *hat|*schreit laut#m1#der_Hund *hat +den_Mann ~gebissen
die Karte|^die Oma ~geschickt *hat|*hängt am Kühlschrank#f1#Oma *hat +die_Karte ~geschickt
wir *essen den Kuchen|^den Sara ~gebacken *hat#m1#Sara *hat +den_Kuchen ~gebacken
die Vögel|^die wir *beobachten|*bauen ein Nest#p1#wir *beobachten +die_Vögel
der Fuchs|^der die Hühner *stiehlt|*ist schlau#m0#+der_Fuchs *stiehlt die_Hühner
der Fuchs|^den der Bauer *jagt|*versteckt sich#m1#der_Bauer *jagt +den_Fuchs
das Geschenk|^das ich dir *gebe|*ist geheim#n1#ich *gebe dir +das_Geschenk
Tim *trägt den Hut|^den alle lustig *finden#m1#alle *finden +den_Hut lustig
der Schüler|^der dem Lehrer *hilft|*heisst Noah#m0#+der_Schüler *hilft dem_Lehrer
der Schüler|^den der Lehrer *lobt|*wird rot#m1#der_Lehrer *lobt +den_Schüler
die Brille|^die Opa *sucht|*liegt auf dem Sofa#f1#Opa *sucht +die_Brille
Emma *streichelt den Esel|^den niemand *will#m1#niemand *will +den_Esel
der Drache|^den wir im Herbst *basteln|*fliegt weit#m1#wir *basteln im_Herbst +den_Drachen`, `
das Kind|^dem ich ~geholfen *habe|*heisst Mia#n2#ich *habe +dem_Kind ~geholfen
die Frau|^der dieses Velo *gehört|*wohnt nebenan#f2#dieses_Velo *gehört +der_Frau
der Junge|^dem der Schuh *passt|*bekommt ihn#m2#der_Schuh *passt +dem_Jungen
die Gäste|^denen das Essen *schmeckt|*loben den Koch#p2#das_Essen *schmeckt +den_Gästen
der Clown|^den die Kinder *lieben|*ist krank#m1#die_Kinder *lieben +den_Clown
die Lehrerin|^der wir Blumen *schenken|*freut sich#f2#wir *schenken +der_Lehrerin Blumen
der Hund|^dem ich einen Knochen *gebe|*wedelt#m2#ich *gebe +dem_Hund einen_Knochen
die Freunde|^denen ich *schreibe|*wohnen in Spanien#p2#ich *schreibe +den_Freunden
das Mädchen|^dem wir *winken|*winkt zurück#n2#wir *winken +dem_Mädchen
der Zwerg|^dem die Mütze *gehört|*sucht sie überall#m2#die_Mütze *gehört +dem_Zwerg
die Katze|^die wir ~gerettet *haben|*schnurrt#f1#wir *haben +die_Katze ~gerettet
die Tante|^der ich *vertraue|*verrät nichts#f2#ich *vertraue +der_Tante
der Sänger|^dem alle *zuhören|*singt falsch#m2#alle *hören +dem_Sänger zu
die Leute|^denen der Weg zu steil *ist|*nehmen den Lift#p2#der_Weg *ist +den_Leuten zu_steil
der Brief|^den ich dir ~geschrieben *habe|*ist weg#m1#ich *habe dir +den_Brief ~geschrieben
das Pferd|^dem dieser Sattel *gehört|*steht im Stall#n2#dieser_Sattel *gehört +dem_Pferd
die Königin|^der das Schloss *gehört|*zählt ihr Gold#f2#das_Schloss *gehört +der_Königin
der Nachbar|^dem ich gestern ~begegnet *bin|*heisst Meier#m2#ich *bin gestern +dem_Nachbarn ~begegnet
die Kinder|^denen kalt *ist|*holen ihre Jacken#p2#+den_Kindern *ist kalt
der Räuber|^den der Polizist *sucht|*trägt einen Bart#m1#der_Polizist *sucht +den_Räuber
die Schwester|^der ich alles *erzähle|*hört gut zu#f2#ich *erzähle +der_Schwester alles
das Baby|^dem der Brei nicht *schmeckt|*spuckt ihn aus#n2#der_Brei *schmeckt +dem_Baby nicht
der Trainer|^dem wir den Sieg *verdanken|*strahlt#m2#wir *verdanken +dem_Trainer den_Sieg
die Tiere|^denen Noah Futter *bringt|*warten schon#p2#Noah *bringt +den_Tieren Futter`]
const PRONOMEN_HINWEISE: Roh['hinweise'][] = [
  ['Suche das Nomen vor der Lücke. Ist es männlich, weiblich, sächlich oder Mehrzahl?', 'Das Relativpronomen richtet sich nach dem Nomen, für das es steht. Es sieht fast immer gleich aus wie der Artikel.', 'Sage das Nomen in der Grundform mit seinem Artikel. Bei der Mehrzahl gilt der Artikel der Mehrzahl.'],
  ['Suche das Nomen vor der Lücke. Mache dann aus dem Relativsatz einen eigenen Satz mit diesem Nomen.', 'Das Geschlecht kommt vom Nomen, der Fall kommt aus dem Relativsatz. Frage: Wer oder was? Wen oder was? Wem?', 'Ein Beispiel: «Der Ball, den ich werfe, ist rot.» Als eigener Satz heisst es: «Ich werfe den Ball.» Das ist der Akkusativ.'],
]
const istWas = (genus: Genus) => (genus === 'p' ? 'steht in der Mehrzahl' : `ist ${GENUS[genus]}`)
/** Tipp zu jedem falschen Wort in der Lücke */
function pronomenTipps(n: string, genus: Genus, fall: number): Record<string, string> {
  const richtig = FORM[fall][genus], l: Record<string, string> = {}
  for (const f of FORM) for (const [g, formen] of Object.entries(f)) for (const x of formen) if (!richtig.includes(x) && !(x in l && g !== genus)) l[x] = g === genus ? `Das Geschlecht passt zu «${n}». Prüfe den Fall: Frage im Relativsatz «Wer?», «Wen?» oder «Wem?».` : `Passt «${x}» zu «${n}»? Prüfe zuerst das Geschlecht, dann den Fall.`
  return { ...l, dass: '«dass» ist eine Konjunktion. Hier brauchst du ein Wort, das für das Nomen steht.', wo: '«wo» sagt man so im Dialekt. Im Hochdeutschen steht hier ein Relativpronomen.', was: `«was» steht nicht nach einem Nomen wie «${n}». Suche ein anderes Relativpronomen.`, ...Object.fromEntries(['er', 'sie', 'es', 'ihn', 'ihm', 'ihr', 'ihnen'].map((w) => [w, `Mit «${w}» beginnt ein eigener Satz. Hier brauchst du ein Relativpronomen.`])) }
}
/** Auswahl: keine Antwort wird im Tipp genannt */
const WAHL_TIPP = (w: string, n: string, genus: Genus) => (w === 'den' || w === 'dem' ? `«${w}» steht in einem anderen Fall. Im Relativsatz fehlt hier: Wer oder was?` : genus === 'p' ? `«${n}» steht in der Mehrzahl. Welcher Artikel gehört dort dazu?` : `Ist «${n}» ${{ der: 'männlich', die: 'weiblich', das: 'sächlich' }[w]}? Prüfe es mit dem Artikel.`)
const pronomen = (s: Schwierigkeit): Roh[] => zeilen(PRONOMEN[s - 1]).map((t): Roh => {
  const [satzT, code, einzel] = t.split('#'), g = liesGefuege(satzT), r = relativ(g)[0], n = nomenVor(g, r), genus = code[0] as Genus, fall = Number(code[1]), [p, welcher] = FORM[fall][genus], ist = istWas(genus)
  const luecke = `${gross(g.teile.map((x, i) => (i === r ? ['□', ...x.w.slice(1)].join(' ') : x.text)).join(', '))}.`
  const roh = { art: `p${s}`, hinweise: PRONOMEN_HINWEISE[Number(s > 1)], schritte: () => pronomenKarten(g, r, genus, fall, einzel),
    weg: `«${n}» ${ist}${einzel ? `, und im Relativsatz steht der ${FALL[fall]}: «${gross(liesTeilsatz(einzel.replace('+', '')).text)}.»` : `: ${ARTIKEL[genus]} ${n}.`} Also passt «${p}».` }
  if (s === 1) return { ...roh, frage: `«${luecke}» Welches Relativpronomen passt?`, wahl: [p, ...['der', 'die', 'das', 'den', 'dem'].filter((w) => w !== p && !(w === 'den' && genus !== 'm') && !(w === 'dem' && genus === 'm'))].slice(0, 4).map((w) => ({ text: w, feedback: w === p ? '' : WAHL_TIPP(w, n, genus) })) }
  return { ...roh, frage: 'Welches Relativpronomen fehlt? Schreibe es in die Lücke.', spiel: { art: 'sFall', satz: luecke, grund: [''], ohneGrund: true, richtig: [p], mehr: [[welcher]], verb: [pronomenTipps(n, genus, fall)], eigen: [`Hier fehlt ein Relativpronomen. Es steht für «${n}».`] } }
})
/** Der Relativsatz als eigener Satz: Das Nomen bekommt einen Rahmen und den Namen seines Falls */
function fallKarte(einzel: string, fall: number): ErkKarte {
  const stuecke = einzel.split(' '), teile = stuecke.map((x) => x.replace(/^[*~+]/, '').replace(/_/g, ' ')), k = stuecke.findIndex((x) => x[0] === '+'), v = stuecke.findIndex((x) => x[0] === '*'), folge = teile.map((_, i) => i), vor: GliederStand = { folge, verb: true }
  const bild: ErkBild = { art: 'glieder', teile: teile.map((x, i) => (i ? x : gross(x))), verb: [v], vor, nach: { ...vor, namen: { [k]: (21 + fall) as 21 | 22 | 23 }, schilder: { [k]: FALL[fall] } }, schluss: '.', klein: true, platz: { [k]: FALL[fall] } }
  return wahlKarte('Der Fall', `Der Relativsatz als eigener Satz. In welchem Fall steht «${teile[k]}»?`, bild, FALL, FALL[fall], `Stelle mit «${teile[v]}» die Frage: Wer oder was? Wen oder was? Wem?`, `«${teile[k]}» steht im ${FALL[fall]}.`)
}
function pronomenKarten(g: Gefuege, r: number, genus: Genus, fall: number, einzel?: string): ErkKarte[] {
  const n = nomenVor(g, r), [p] = FORM[fall][genus], leer: Partial<TeilsatzStand> = { luecke: r, auf: [r] }, mit = { ...leer, bezug: [0] }, l = [...new Set(FORM.flatMap((f) => Object.values(f).map((x) => x[0])))].filter((w) => w !== p)
  const andere = einzel ? [FORM[(fall + 1) % 3][genus][0], FORM[(fall + 2) % 3][genus][0], FORM[fall].f[0], ...l].filter((w) => w !== p) : l
  return [
    wahlKarte('Das Nomen', `Das fehlende Wort steht für «${n}». Was ist «${n}»?`, relBild(g, leer, mit), Object.values(GENUS), GENUS[genus], 'Sage das Nomen mit seinem Artikel. Prüfe auch: Ist es eines, oder sind es mehrere?', genus === 'p' ? `«${n}» steht in der Mehrzahl.` : `«${ARTIKEL[genus]} ${n}» ist ${GENUS[genus]}.`),
    ...(einzel ? [fallKarte(einzel, fall)] : []),
    wahlKarte('Das Relativpronomen', `«${n}» ${istWas(genus)}${einzel ? `, und der Fall ist ${FALL[fall]}` : ''}. Welches Wort passt in die Lücke?`, relBild(g, mit, { ...mit, luecke: undefined, konj: [r], verben: [r], auf: alle(g).slice(1), namen: namen(g) }), waehle(p, andere), p, einzel ? `Schau dir im eigenen Satz den Artikel vor dem Nomen an.${p === 'denen' ? ' Beim Relativpronomen ist er etwas länger.' : ''}` : 'Das Relativpronomen sieht gleich aus wie der Artikel in der Grundform.', `«${p}» steht für «${n}».`),
  ]
}

/* ---------- 3. Aus zwei Sätzen einen machen ---------- */
/** Hauptsatz | zweiter Satz, «+» steht vor dem Wort, das ersetzt wird # Geschlecht und Fall. Bei schwer steht das Nomen am Anfang des Hauptsatzes («_») */
const VERBINDEN = [`
ich *habe eine Katze|+sie *schläft viel#f0
Tim *hat einen Bruder|+er *spielt Trompete#m0
das *ist ein Spiel|+es *dauert lange#n0
wir *sehen zwei Rehe|+sie *fressen Gras#p0
Lea *trägt einen Ring|+er *glänzt golden#m0
Oma *kocht eine Suppe|+sie *riecht komisch#f0
dort *steht ein Haus|+es *gehört Papa#n0
Ben *kauft Äpfel|+sie *schmecken süss#p0
Nina *hat ein Pferd|+es *springt hoch#n0
hier *wohnt eine Frau|+sie *malt Bilder#f0
Ali *findet einen Stein|+er *funkelt grün#m0
Mia *kennt Kinder|+sie *sprechen Spanisch#p0
wir *haben eine Lampe|+sie *leuchtet blau#f0
Opa *sucht das Huhn|+es *versteckt sich#n0
Noah *zeichnet einen Drachen|+er *spuckt Feuer#m0
Sara *hört Schritte|+sie *kommen näher#p0
Emma *besucht den Onkel|+er *lebt allein#m0
Papa *kauft ein Auto|+es *braucht Strom#n0
Lara *trägt Socken|+sie *haben Löcher#p0
im Zoo *lebt eine Schlange|+sie *frisst Mäuse#f0
Rex *jagt den Ball|+er *rollt schnell#m0
wir *hören eine Glocke|+sie *läutet laut#f0
ich *kenne ein Lied|+es *macht fröhlich#n0
Tim *hat Freunde|+sie *wohnen weit_weg#p0`, `
das *ist der Baum|+er *ist hundert_Jahre alt#m0
ich *suche das Heft|+es *liegt sonst hier#n0
wir *besuchen die Tante|+sie *wohnt in_Bern#f0
Lea *isst den Apfel|ich *habe +ihn ~gepflückt#m1
dort *stehen die Schuhe|+sie *gehören meinem_Bruder#p0
Ben *zeigt uns das Bild|er *hat +es ~gemalt#n1
das *ist die Brücke|+sie *führt über_den_Fluss#f0
Papa *repariert den Stuhl|Tim *hat +ihn ~zerbrochen#m1
Oma *erzählt eine Geschichte|+sie *beginnt im_Wald#f0
wir *füttern den Esel|+er *steht im_Stall#m0
Mia *liest die Briefe|Opa *hat +sie ~geschrieben#p1
Nina *pflegt das Tier|+es *hat Fieber#n0
Ali *trägt den Koffer|wir *haben +ihn gestern ~gekauft#m1
da *kommt der Bus|+er *fährt nach_Genf#m0
Sara *singt das Lied|alle *kennen +es#n1
im Zoo *leben die Affen|wir *haben +sie ~besucht#p1
Noah *sucht den Hut|+er *hat eine_rote_Feder#m0
ich *öffne die Tür|+sie *quietscht immer#f0
Emma *mag das Kleid|Lara *hat +es ~genäht#n1
der Hund *frisst die Wurst|Papa *hat +sie ~gebraten#f1
wir *folgen dem Mann|+er *kennt den_Weg#m0
das *sind die Kinder|+sie *haben das_Fenster ~zerbrochen#p0
Rex *findet den Knochen|er *hat +ihn im_Garten ~vergraben#m1
Tim *kauft die Karten|+sie *kosten am_wenigsten#p0`, `
das_Buch *ist spannend|ich *habe +es gestern ~gekauft#n1
der_Hund *ist jung|+er *wohnt neben_uns#m0
die_Pizza *ist kalt|Ben *hat +sie ~bestellt#f1
der_Mann *ist Arzt|wir *haben +ihn im_Zug ~getroffen#m1
das_Kind *ist verschwunden|+es *hat hier ~gespielt#n0
die_Frau *ist berühmt|+sie *sitzt am_Fenster#f0
der_Film *war lustig|wir *haben +ihn am_Samstag ~gesehen#m1
die_Stiefel *sind nass|+sie *stehen im_Flur#p0
das_Lied *ist traurig|Nina *singt +es oft#n1
der_Zug *ist leer|+er *kommt aus_Basel#m0
die_Bilder *sind schön|Mia *hat +sie ~gemalt#p1
der_Kuchen *schmeckt salzig|Papa *hat +ihn ~gebacken#m1
das_Fenster *klemmt|+es *ist aus_Holz#n0
die_Lehrerin *ist streng|+sie *gibt uns_Mathe#f0
der_Vogel *ist verletzt|Lea *hat +ihn im_Garten ~gefunden#m1
die_Kinder *lachen laut|+sie *baden im_See#p0
das_Auto *war teuer|Oma *fährt +es seit_Mai#n1
der_Turm *ist hoch|+er *steht auf_dem_Berg#m0
die_Jacke *ist warm|ich *trage +sie jeden_Tag#f1
der_Schatz *liegt im Meer|die_Piraten *suchen +ihn seit_Jahren#m1
das_Pferd *ist schnell|+es *hat gestern ~gewonnen#n0
die_Nudeln *sind verkocht|Opa *hat +sie ~vergessen#p1
der_Clown *weint|+er *hat seine_Nase ~verloren#m0
die_Insel *ist klein|wir *haben +sie im_Nebel ~entdeckt#f1`]
const VERBINDEN_HINWEISE: Roh['hinweise'] = ['Welches Wort im zweiten Satz steht für das Nomen aus dem ersten?', 'Dieses Wort wird zum Relativpronomen und rückt nach vorne. Der Relativsatz ist ein Nebensatz: Wo gehört die Personalform hin?', 'Ein Beispiel: «Das ist mein Hut. Er ist neu.» Verbunden heisst es: «Das ist mein Hut, der neu ist.»']
interface Zweiter { /** Stücke des zweiten Satzes */ l: string[]; v: number; /** Nummer des ersetzten Worts */ k: number; /** Der Relativsatz ohne das Relativpronomen */ rest: string[] }
function liesZweiten(t: string): Zweiter {
  const roh = t.split(' '), l = roh.map((x) => x.replace(/^[*~+]/, '').replace(/_/g, ' ')), v = roh.findIndex((x) => x[0] === '*'), k = roh.findIndex((x) => x[0] === '+')
  return { l, v, k, rest: [...l.filter((_, i) => i !== v && i !== k), l[v]] }
}
const FALSCH: Record<Genus, string> = { m: 'das', f: 'das', n: 'die', p: 'der' }
const verbinden = (s: Schwierigkeit): Roh[] => zeilen(VERBINDEN[s - 1]).map((t): Roh => {
  const [satz, code] = t.split('#'), [ht, zt] = satz.split('|'), h = liesTeilsatz(ht), z = liesZweiten(zt), genus = code[0] as Genus, [p, welcher] = FORM[Number(code[1])][genus], verb = z.l[z.v], ersetzt = z.l[z.k], text = `${p} ${z.rest.join(' ')}`
  const haupt = gross(h.text), nomen = s === 3 ? h.stellen[0].split(' ').at(-1)! : h.w.at(-1)!, vorn = s === 3 ? gross(h.stellen[0]) : haupt, hinten = s === 3 ? h.stellen.slice(1).join(' ') : '', ganz = `${vorn}, ${text}${hinten ? `, ${hinten}` : ''}.`
  const roh = { art: `v${s}`, hinweise: VERBINDEN_HINWEISE, weg: `«${p}» ersetzt «${ersetzt}», und «${verb}» steht am Schluss: «${ganz}»`, schritte: () => verbindenKarten(z, nomen, p) }, zweiter = gross(z.l.join(' '))
  if (s === 1) return { ...roh, frage: `«${haupt}. ${zweiter}.» Wie heisst das in einem Satz mit einem Relativsatz?`, wahl: [
    { text: ganz, feedback: '' },
    { text: `${vorn}, ${p} ${verb} ${z.rest.slice(0, -1).join(' ')}.`, feedback: `Schau auf «${verb}». Wo steht die Personalform in einem Nebensatz?` },
    { text: `${vorn}, ${ersetzt} ${z.rest.join(' ')}.`, feedback: `«${ersetzt}» ist kein Relativpronomen. Welches Wort verbindet die zwei Sätze?` },
    { text: `${vorn}, ${FALSCH[genus]} ${z.rest.join(' ')}.`, feedback: `Passt «${FALSCH[genus]}» zu «${nomen}»? Prüfe es mit dem Artikel.` }] }
  return { ...roh, frage: `«${haupt}. ${zweiter}.» Mache daraus einen Satz mit einem Relativsatz.`,
    spiel: { art: 'sFall', satz: `${vorn},\n□${hinten ? `, ${hinten}.` : ''}`, grund: [''], ohneGrund: true, richtig: [text], mehr: [[`${welcher} ${z.rest.join(' ')}`]], umstellen: { vorn: `${vorn},`, verb, relativ: { ersetzt, nomen }, ...(hinten ? { hinten } : {}) } } }
})
/** Das ersetzte Wort finden, das Relativpronomen rückt nach vorne, die Personalform gleitet an den Schluss */
function verbindenKarten({ l, v, k, rest }: Zweiter, nomen: string, p: string): ErkKarte[] {
  const teile = [...l, p], neu = l.length, alt = l.map((_, i) => i), ohne = alt.filter((i) => i !== k), mitte = [neu, ...ohne.filter((i) => i !== v)], bild = (vor: GliederStand, nach: GliederStand): ErkBild => ({ art: 'glieder', teile, verb: [v], vor, nach, schluss: '', klein: true })
  /* Zuerst nur das Wort tauschen, die Personalform bleibt noch an der zweiten Stelle */
  const start: GliederStand = { folge: alt, verb: true }, gefunden: GliederStand = { ...start, rahmen: [k] }, getauscht: GliederStand = { folge: [mitte[0], v, ...mitte.slice(1)], verb: true, rahmen: [neu] }
  const andere = l.filter((_, i) => i !== k && i !== v)
  return [
    wahlKarte('Das Wort für das Nomen', `Welches Wort im zweiten Satz steht für «${nomen}»?`, bild(start, gefunden), waehle(l[k], [...andere, l[v]]), l[k], `Lies den zweiten Satz und setze «${nomen}» an verschiedenen Stellen ein. Wo passt es?`, `«${l[k]}» steht für «${nomen}».`),
    wahlKarte('Das Relativpronomen', `Welches Relativpronomen ersetzt «${l[k]}»?`, bild(gefunden, getauscht), waehle(p, ['der', 'die', 'das', 'den'].filter((w) => w !== p && !(p === 'den' && w === 'das') && !(p === 'das' && w === 'der'))), p, `Prüfe bei «${nomen}» das Geschlecht und bei «${l[k]}» den Fall.`, `«${p}» steht für «${nomen}» und kommt an den Anfang.`),
    wahlKarte('Die Personalform', `Wohin gehört «${l[v]}» im Relativsatz?`, bild(getauscht, { ...getauscht, folge: [...mitte, v] }), ['an die erste Stelle', 'an die zweite Stelle', 'an den Schluss'], 'an den Schluss', 'Der Relativsatz ist ein Nebensatz. Denke an Sätze mit «weil».', `«${l[v]}» steht am Schluss: «${p} ${rest.join(' ')}».`),
  ]
}

/* ---------- 4. Kommas beim Relativsatz ---------- */
const KOMMA = [`
wir *besuchen den Onkel|^der in Bern *wohnt
Lea *hat einen Hamster|^der Karotten *liebt
ich *brauche die Schere|^die in der Schublade *liegt
Tim *kauft das Heft|^das am wenigsten *kostet
Papa *kocht die Suppe|^die alle *mögen
am Zaun *steht ein Pferd|^das mit dem Schweif *wedelt
Nina *trägt die Schuhe|^die sie zum Geburtstag ~bekommen *hat
wir *warten auf den Zug|^der nach Luzern *fährt
Ben *malt ein Haus|^das keine Türen *hat
Oma *sucht den Knopf|^der vom Mantel ~gefallen *ist
Ali *kennt eine Höhle|^die niemand sonst *kennt
im Baum *sitzt ein Vogel|^der wunderschön *singt
Mia *liest die Bücher|^die ihr Bruder langweilig *findet
der Bauer *melkt die Kuh|^die am lautesten *muht
Sara *folgt den Spuren|^die in den Wald *führen
Opa *repariert das Radio|^das seit Jahren *schweigt
Noah *isst das Brot|^das vom Frühstück übrig *ist
wir *fragen den Mann|^der die Karten *verkauft
Emma *zeichnet einen Fisch|^der drei Augen *hat
ich *mag den Pullover|^den du heute *trägst
auf dem Markt *gibt es Käse|^der furchtbar *stinkt
Lara *hilft dem Kind|^das seinen Schuh *sucht
Rex *bewacht den Garten|^den die Katzen *besuchen
der Zauberer *öffnet die Kiste|^die plötzlich leer *ist`, `
die Jacke|^die dort *hängt|*gehört Mia
der Schüler|^der neben mir *sitzt|*kommt aus Italien
das Eis|^das wir gestern ~gegessen *haben|*war köstlich
die Brücke|^die über den Bach *führt|*wackelt
der Mantel|^den Opa *trägt|*ist uralt
die Hunde|^die im Park *rennen|*bellen laut
das Zimmer|^das Tim ~aufgeräumt *hat|*sieht leer aus
der Weg|^der durch den Wald *führt|*ist kürzer
die Äpfel|^die am Boden *liegen|*sind faul
das Paket|^das heute ~angekommen *ist|*gehört Lea
der Junge|^dem das Velo *gehört|*wartet draussen
die Lehrerin|^die Musik *unterrichtet|*singt im Chor
das Schloss|^das auf dem Hügel *steht|*hat hundert Fenster
der Ball|^den Ben ~geworfen *hat|*landet im Teich
die Ameisen|^die über den Tisch *krabbeln|*suchen Zucker
das Boot|^das wir ~gemietet *haben|*hat ein Loch
der Wecker|^der jeden Morgen *klingelt|*nervt Papa
die Torte|^die Oma *bringt|*hat drei Stockwerke
das Kind|^dem ich das Buch *leihe|*liest gern
der Baum|^den der Sturm ~umgeworfen *hat|*war sehr alt
die Leute|^die im Bus *stehen|*halten sich fest
das Schaf|^das zuletzt *kommt|*ist schwarz
der Riese|^der im Berg *schläft|*schnarcht
die Tür|^die in den Keller *führt|*ist zu`, `
der Mann|^der nebenan *wohnt|*hat einen Hund|^der oft *bellt
die Frau|^die den Laden *führt|*verkauft Brot|^das sie selber *backt
das Mädchen|^das dort *steht|*sucht den Ball|^den Rex ~versteckt *hat
der Bus|^der jetzt *kommt|*fährt in das Dorf|^das am See *liegt
die Kinder|^die im Zelt *schlafen|*hören ein Tier|^das leise *knurrt
der Junge|^den ich *kenne|*spielt ein Instrument|^das selten *ist
das Buch|^das Nina *liest|*handelt von einer Hexe|^die Angst vor Mäusen *hat
die Lehrerin|^die wir *mögen|*erzählt Witze|^die niemand *versteht
der Koch|^der heute *arbeitet|*macht eine Suppe|^die grün *leuchtet
das Pferd|^das Mia *reitet|*springt über einen Zaun|^der zwei Meter hoch *ist
die Katze|^die uns *gehört|*jagt die Vögel|^die im Garten *sitzen
der Schatz|^den alle *suchen|*liegt auf einer Insel|^die niemand *findet
das Baby|^das im Wagen *liegt|*wirft den Hut|^den Oma ~gestrickt *hat
die Piratin|^die das Schiff *lenkt|*trägt einen Ring|^der im Dunkeln *glänzt
der Zug|^der nach Genf *fährt|*hat einen Wagen|^der voller Velos *ist
das Haus|^das leer *steht|*hat einen Keller|^den keiner *betritt
die Tante|^die in Rom *lebt|*schickt mir Karten|^die nach Kaffee *riechen
der Affe|^der aus dem Käfig *kam|*klaute die Brille|^die der Wärter *trug
das Kind|^dem kalt *war|*bekam eine Decke|^die ganz weich *war
die Uhr|^die im Turm *hängt|*hat einen Zeiger|^der manchmal stehen *bleibt
der Bauer|^dem der Hof *gehört|*melkt Kühe|^die alle Lisa *heissen
das Fest|^das wir *planen|*braucht einen Clown|^der gut *jongliert
die Nachbarn|^die über uns *wohnen|*haben einen Papagei|^der nachts *singt
der Detektiv|^der den Dieb *sucht|*findet eine Spur|^die im Fluss *endet`]
const KOMMA_HINWEISE: Roh['hinweise'] = ['Suche zuerst das Nomen, das genauer beschrieben wird. Was kommt gleich danach?', 'Ein Komma steht vor dem Relativpronomen. Geht der Hauptsatz danach weiter, steht auch nach der Personalform des Relativsatzes ein Komma.', 'Ein Beispiel: «Der Vogel, der dort singt, ist klein.» Der Relativsatz «der dort singt» steht zwischen zwei Kommas.']
const kommaTipp = (g: Gefuege, x: Teilsatz, nr: number, i: number, w: string) => (x.neben ? (i ? 'Hier bist du mitten im Relativsatz. Er hört erst bei seiner Personalform auf.' : `Nach «${w}» geht der Relativsatz weiter. Trenne das Relativpronomen nicht ab.`) : g.teile.slice(0, nr).some((y) => y.neben) ? 'Hier bist du mitten im Hauptsatz. Wo hört der Relativsatz auf, wo beginnt vielleicht noch einer?' : 'Hier bist du mitten im Hauptsatz. Mit welchem Wort beginnt der Relativsatz?')
const ZAHL = ['eins', 'zwei', 'drei']
const komma = (s: Schwierigkeit): Roh[] => zeilen(KOMMA[s - 1]).map(liesGefuege).map((g): Roh => {
  const l = ohneKomma(g), grenzen = l.flatMap((w, k) => (w.grenze ? [k] : [])), wo = grenzen.map((k) => (l[k].x.neben ? `nach «${l[k].t}»` : `vor «${l[k + 1].t}»`))
  const spiel: SpracheSpiel = { art: 'sStriche', woerter: l.map((w) => w.t), richtig: grenzen, verb: '', komma: { fallen: l.map((w) => (w.grenze || w.ende ? '' : kommaTipp(g, w.x, w.nr, w.i, w.t))) } }
  return { art: `k${s}`, frage: s === 1 ? 'Setze das Komma.' : 'Setze alle Kommas.', spiel, hinweise: KOMMA_HINWEISE, schritte: () => kommaKarten(g), weg: `${wo.length > 1 ? 'Die Kommas stehen' : 'Das Komma steht'} ${wo.length > 1 ? `${wo.slice(0, -1).join(', ')} und ${wo.at(-1)}` : wo[0]}. ${s === 3 ? 'Sie trennen die Relativsätze' : s === 2 ? 'Sie trennen den Relativsatz' : 'Es trennt den Relativsatz'} vom Hauptsatz.` }
})
/** Die Relativsätze abstecken, zuletzt kommen alle Kommas auf einmal */
function kommaKarten(g: Gefuege): ErkKarte[] {
  const { karten, stand } = randKarten(g, { komma: [] }, true), n = g.teile.length - 1
  return [...karten, wahlKarte('Die Kommas', 'Wie viele Kommas braucht der ganze Satz?', relBild(g, stand, { ...stand, komma: alle(g).slice(0, -1), auf: alle(g).slice(1), namen: namen(g) }), ZAHL, ZAHL[n - 1], 'An jeder Grenze zwischen Hauptsatz und Relativsatz steht ein Komma. Am Schluss des Satzes steht ein Punkt.', n > 1 ? 'An jeder Grenze steht jetzt ein Komma.' : 'Der Relativsatz steht am Schluss. Darum braucht es nur ein Komma davor.')]
}

export const ERZEUGER5: Record<string, (s: Schwierigkeit) => Roh[]> = { 'nebensatz5-finden': finden, 'nebensatz5-pronomen': pronomen, 'nebensatz5-verbinden': verbinden, 'nebensatz5-komma': komma }
export const NAMEN5: Record<string, string> = { 'nebensatz5-finden': 'Den Relativsatz finden', 'nebensatz5-pronomen': 'Welches Relativpronomen passt?', 'nebensatz5-verbinden': 'Aus zwei Sätzen einen machen', 'nebensatz5-komma': 'Kommas beim Relativsatz' }
