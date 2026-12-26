/* Thema «Haupt- und Nebensätze» (d11), Level 3: das Komma zwischen Haupt- und Nebensatz, den Nebensatz nach vorne stellen.
   Wie die Sätze geschrieben sind: siehe nebensatzSatz.ts. */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte, GliederStand, TeilsatzStand } from './erklaerungKarte'
import { wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { HAUPT, liesGefuege, liesTeilsatz, NEBEN, nur, satzBild, type Gefuege, type Teilsatz } from './nebensatzSatz'

/* ---------- 1. Komma setzen ---------- */
const KOMMA = [`
ich *ziehe eine Mütze ~an|weil es *schneit
wir *warten am Tor|bis alle da *sind
Lea *hofft fest|dass sie den Bus noch *erwischt
Tim *putzt sein Velo|obwohl es noch sauber *ist
der Hund *springt hoch|wenn er seine Leine *sieht
Oma *lachte laut|als sie den Hut *sah
ich *frage dich|ob du mir *hilfst
Papa *stellt den Wecker|damit er nicht *verschläft
wir *gehen los|sobald der Regen *aufhört
Nina *trinkt einen Tee|bevor sie ins Bett *geht
Ben *bekommt Hilfe|falls die Aufgabe schwierig *ist
Mia *räumte ihr Zimmer ~auf|nachdem der Besuch ~gegangen *war
die Ziege *meckert|weil der Eimer leer *ist
der Bauer *merkt sofort|dass ein Huhn *fehlt
das Baby *schläft weiter|obwohl das Telefon *klingelt
Ali *rennt jeden Tag|damit er schneller *wird
die Klasse *wird still|wenn die Lehrerin die Hand *hebt
Sara *weiss nicht|ob der Hamster *schläft
Opa *sass im Garten|als der Blitz *einschlug
die Suppe *kocht|bis das Gemüse weich *ist
Emma *schliesst das Fenster|bevor sie aus dem Haus *geht
der Zug *fährt ~ab|sobald alle Türen zu *sind
Noah *nimmt den Schirm ~mit|falls es am Abend *regnet
wir *feierten lange|nachdem unser Team ~gewonnen *hatte`, `
wenn die Glocke *läutet|*rennen alle hinaus
weil der Akku leer *war|*konnte ich nicht ~anrufen
obwohl Lea Angst *hat|*geht sie in den dunklen Keller
als der Zauberer den Hut *hob|*flog eine Taube heraus
bis die Pizza im Ofen fertig *ist|*decken wir den Tisch
sobald der Schnee *schmilzt|*blühen die ersten Blumen
bevor wir *essen|*waschen alle ihre Hände
nachdem Tim das Buch ~gelesen *hatte|*schenkte er es mir
falls du den Schlüssel *findest|*ruf mich bitte ~an
damit die Pflanze *wächst|*giesst Oma sie jeden Tag
dass Nina so schnell *schwimmt|*wusste ich nicht
ob der Laden am Montag offen *hat|*steht an der Tür
weil unser Lehrer krank *ist|*haben wir heute frei
wenn mein Bruder Trompete *spielt|*halten sich alle die Ohren ~zu
als die Kinder am See *ankamen|*war das Wasser eiskalt
obwohl der Koffer schwer *ist|*trägt Mia ihn allein
sobald das Licht *ausgeht|*beginnt der Film
bevor der Zug *abfährt|*kauft Papa noch ein Brot
nachdem die Katze ~gefressen *hat|*legt sie sich in die Sonne
falls der Lift nicht *geht|*nehmen wir die Treppe
bis der Vater nach Hause *kommt|*spielen die Kinder im Hof
damit niemand den Schatz *findet|*vergräbt der Pirat ihn tief
weil Emma gern *backt|*riecht es bei ihr immer gut
wenn Opa seine Brille *sucht|*sitzt sie meistens auf seiner Nase`, `
die Kinder *gehen|sobald es dunkel *wird|nach Hause
Papa *hat|weil er müde *war|den ganzen Tag ~geschlafen
meine Schwester *liest|bevor sie das Licht *löscht|immer ein Kapitel
der Hund *bellt|wenn jemand *klingelt|wie verrückt
wir *haben|obwohl es *regnete|im Garten ~gegrillt
Lea *kann|wenn sie genug *übt|das Rennen ~gewinnen
der Clown *stolperte|als er auf die Bühne *kam|über einen Eimer
ich *rufe dich|sobald ich in Bern *bin|kurz ~an
unser Nachbar *hat|nachdem der Sturm vorbei *war|das Dach ~geflickt
Oma *legt|damit wir keinen Hunger *haben|drei Brote in den Rucksack
Tim *wird|falls er den Bus *verpasst|zu Fuss ~kommen
die Katze *sitzt|bis die Maus *herauskommt|still vor dem Loch
Nina *trug|obwohl die Sonne *schien|einen dicken Mantel
der Koch *probiert|bevor er die Suppe *serviert|einen Löffel davon
wir *mussten|weil die Brücke gesperrt *war|einen Umweg ~machen
Ben *möchte|wenn er gross *ist|in Afrika ~arbeiten
als Mia *erwachte|*hörte sie|dass es *regnete
wenn du *kommst|*hoffe ich|dass du Kuchen *mitbringst
weil Ali den Weg nicht *kannte|*fragte er|ob ich *mitkomme
obwohl es kalt *ist|*wartet Sara|bis der Zug *hält
falls du *willst|*helfe ich dir|damit du *gewinnst
als der Dieb *floh|*merkte er nicht|dass ihn jemand *sah
sobald die Musik *spielt|*tanzt Opa|obwohl sein Knie *schmerzt
bevor Emma *springt|*prüft sie|ob das Wasser tief *ist`]
const KOMMA_HINWEISE: Roh['hinweise'] = ['Suche zuerst die Konjunktion. Mit ihr beginnt der Nebensatz.', 'Der Nebensatz reicht von der Konjunktion bis zur Personalform am Schluss. Ein Komma trennt ihn vom Hauptsatz.', 'Ein Beispiel: «Wenn Ben singt, lacht Lea.» Der Nebensatz «wenn Ben singt» hört nach «singt» auf. Dort steht das Komma.']
/** Alle Wörter ohne Komma. nr: der Teilsatz, i: die Nummer darin. ende: Hier endet ein Satz */
interface Wort { t: string; x: Teilsatz; nr: number; i: number; grenze: boolean; ende: boolean; g: Gefuege }
export const ohneKomma = (g: Gefuege): Wort[] => g.teile.flatMap((x, nr) => x.w.map((w, i) => { const schluss = i === x.w.length - 1, letzter = nr === g.teile.length - 1; return { t: `${nr || i ? w : gross(w)}${schluss && letzter ? '.' : ''}`, x, nr, i, grenze: schluss && !letzter, ende: schluss && letzter, g } }))
/** Tipp, wenn nach diesem Wort kein Komma hingehört */
function kommaFalle({ x, nr, i, t, grenze, ende, g }: Wort): string {
  if (grenze || ende) return ''
  if (g.teile.length === 1) return 'Wie viele Personalformen hat dieser Satz? Zu jeder gehört ein Teilsatz.'
  if (x.neben) return i ? 'Hier bist du mitten im Nebensatz. Er hört erst bei seiner Personalform auf.' : `Nach «${t.toLowerCase()}» geht der Nebensatz weiter. Trenne die Konjunktion nicht ab.`
  return g.teile.slice(0, nr).some((y) => y.neben) ? 'Hier bist du schon mitten im Hauptsatz. Wo hört der Nebensatz auf?' : 'Hier bist du mitten im Hauptsatz. Mit welchem Wort beginnt der Nebensatz?'
}
const kommaSpiel = (saetze: Gefuege[]): SpracheSpiel => {
  const l = saetze.flatMap(ohneKomma), neu = l.flatMap((w, k) => (w.ende && k < l.length - 1 ? [k + 1] : []))
  return { art: 'sStriche', woerter: l.map((w) => w.t), richtig: l.flatMap((w, k) => (w.grenze ? [k] : [])), verb: '', komma: { fallen: l.map(kommaFalle) }, ...(neu.length ? { neu } : {}) }
}
/** Der Satz mit einem Komma nach dem Wort k */
const mitKommaNach = (g: Gefuege, k: number) => ohneKomma(g).map((w, i) => (i === k ? `${w.t},` : w.t)).join(' ')
const namen = (g: Gefuege): TeilsatzStand['namen'] => Object.fromEntries(g.teile.map((x, i) => [i, x.neben ? NEBEN : HAUPT]))
export const waehle = (gut: string, andere: string[]) => [...new Set([gut, ...andere])].slice(0, 3).sort()
/** Den Nebensatz abstecken (Konjunktion, dann Personalform), am Schluss kommt an jede Grenze ein Komma */
function kommaKarten(g: Gefuege, kurz = false): ErkKarte[] {
  const n = g.teile.flatMap((x, i) => (x.neben ? [i] : [])), alle = g.teile.map((_, i) => i), grenzen = alle.slice(0, -1), mehrere = n.length > 1
  const abstecken = n.flatMap((t, k): ErkKarte[] => {
    const { w, v } = g.teile[t], welcher = mehrere ? ['ersten ', 'zweiten '][k] : '', der = mehrere ? ['erste ', 'zweite '][k] : '', vorher: Partial<TeilsatzStand> = { konj: n.slice(0, k), verben: n.slice(0, k), komma: [] }, mitKonj = { ...vorher, konj: n.slice(0, k + 1) }
    const nachbar = alle.filter((i) => i !== t && !n.includes(i)).flatMap((i) => g.teile[i].w).sort((a, b) => b.length - a.length)
    return [
      wahlKarte('Der Nebensatz beginnt', `Mit welchem Wort beginnt der ${der}Nebensatz?`, satzBild(g, vorher, mitKonj), waehle(w[0], [w[1], nachbar[0]]), w[0], 'Suche die Konjunktion. Sie leitet den Nebensatz ein.', `«${w[0]}» ist die Konjunktion. Hier beginnt der Nebensatz.`),
      wahlKarte('Der Nebensatz endet', `Mit welchem Wort hört der ${der}Nebensatz auf?`, satzBild(g, mitKonj, { ...mitKonj, verben: n.slice(0, k + 1) }), waehle(w[v], [w[v - 1], g.teile[t + 1]?.w[0] ?? nachbar[0]].map(nur)), w[v], `Welches Wort ist die Personalform im ${welcher}Nebensatz? Sie steht dort am Schluss.`, `«${w[v]}» ist die Personalform. Hier endet der Nebensatz.`),
    ]
  })
  const vorher: Partial<TeilsatzStand> = { konj: n, verben: n, komma: [] }
  const setzen = grenzen.map((z): ErkKarte => {
    const vor = z ? { ...vorher, komma: grenzen.slice(0, z), auf: grenzen.slice(1, z + 1) } : vorher, fertig = z === grenzen.length - 1
    const neben = g.teile[z + 1].neben, wo = neben ? `vor «${g.teile[z + 1].w[0]}»` : `nach «${g.teile[z].w.at(-1)}»`, nw = neben ? g.teile[z + 1].w : g.teile[z].w, hw = neben ? g.teile[z].w : g.teile[z + 1].w
    return wahlKarte(z ? 'Das zweite Komma' : grenzen.length > 1 ? 'Das erste Komma' : 'Das Komma', z ? 'Wo steht das zweite Komma?' : grenzen.length > 1 ? 'Wo steht das erste Komma?' : 'Wo steht das Komma?',
      satzBild(g, vor, { ...vor, komma: grenzen.slice(0, z + 1), auf: grenzen.slice(0, z + 1).map((i) => i + 1), ...(fertig ? { namen: namen(g) } : {}) }), waehle(wo, [`nach «${nw[0]}»`, neben ? `vor «${nw.at(-1)}»` : `nach «${hw[0] === 'nach' ? hw[1] : hw[0]}»`]), wo,
      'Das Komma steht genau dort, wo Hauptsatz und Nebensatz zusammenstossen.', fertig ? (z ? 'Beide Kommas trennen Hauptsatz und Nebensatz.' : 'Das Komma trennt den Nebensatz vom Hauptsatz.') : 'Ein Komma steht. Es gibt noch eine Grenze.')
  })
  return kurz ? setzen : [...abstecken, ...setzen]
}
const kommaWeg = (g: Gefuege) => { const l = ohneKomma(g), wo = l.flatMap((w, k) => (w.grenze ? [w.x.neben ? `nach «${w.t}»` : `vor «${l[k + 1].t}»`] : [])); return wo.length > 1 ? `Die Kommas stehen ${wo.join(' und ')}.` : `Das Komma steht ${wo[0]}.` }
const komma = (s: Schwierigkeit): Roh[] => zeilen(KOMMA[s - 1]).map(liesGefuege).map((g): Roh => ({
  art: `k${s}`, frage: s === 3 ? 'Setze alle Kommas.' : 'Setze das Komma.', weg: `${kommaWeg(g)} ${s === 3 ? 'Sie trennen' : 'Es trennt'} Hauptsatz und Nebensatz.`,
  spiel: kommaSpiel([g]), hinweise: KOMMA_HINWEISE, schritte: () => (g.teile.filter((x) => x.neben).length > 1 ? [...kommaKarten(g).filter((k) => k.titel === 'Der Nebensatz beginnt'), ...kommaKarten(g, true)].map((k, i, l) => anschluss(k, l[i - 1])) : kommaKarten(g)),
}))
/** Zwei Nebensätze: Die Karten zur Personalform fallen weg, darum beginnt jedes Bild so, wie das letzte aufgehört hat */
function anschluss(k: ErkKarte, davor: ErkKarte | undefined): ErkKarte {
  if (k.bild?.art !== 'teilsaetze') return k
  const ohne = (s: TeilsatzStand): TeilsatzStand => ({ ...s, verben: s.namen ? s.verben : [] }), vor = davor?.bild?.art === 'teilsaetze' ? ohne(davor.bild.nach) : ohne(k.bild.vor)
  return { ...k, bild: { ...k.bild, vor, nach: ohne(k.bild.nach) } }
}

/* ---------- 2. Welches Komma stimmt? ---------- */
const WELCHES = [`
ich *bleibe heute im Bett|weil ich Fieber *habe
wenn die Sonne *scheint|*essen wir auf dem Balkon
Lea *hilft ihrem Bruder|obwohl sie wenig Zeit *hat
als der Vulkan *ausbrach|*flohen alle Tiere
wir *sitzen am Feuer|bis es ganz dunkel *ist
sobald der Bus *hält|*steigen wir schnell ~ein
Papa *freut sich sehr|dass Oma heute *kommt
bevor Tim *losfährt|*pumpt er den Reifen ~auf
der Arzt *fragt mich|ob mein Bauch noch *schmerzt
weil das Eis dünn *ist|*bleiben wir am Ufer
Nina *trägt eine Lampe|damit sie den Weg *sieht
obwohl Ben müde *war|*wollte er nicht ~schlafen
die Vögel *singen früh|wenn der Frühling *beginnt
nachdem es ~geregnet *hatte|*sahen wir einen Regenbogen
Mia *kocht heute allein|weil ihre Eltern *arbeiten
falls der Ball *wegrollt|*holt ihn der Hund
Ali *machte ein Foto|als der Adler *landete
damit das Feuer *brennt|*braucht es trockenes Holz
Opa *liest die Zeitung|bevor er *frühstückt
dass die Erde rund *ist|*wissen heute alle
Sara *lernt die Wörter|bis sie alle *kennt
wenn der Kuchen *duftet|*kommen alle in die Küche
Emma *geht zum Training|obwohl ihr Fuss noch *schmerzt
sobald ich den Brief *habe|*lese ich ihn dir ~vor`, `
Noah *lacht jedes Mal|wenn der Papagei *spricht
weil die Strasse nass *ist|*bremst der Fahrer früh
der Igel *rollt sich ~ein|sobald der Fuchs *kommt
obwohl das Meer kalt *war|*badeten wir jeden Tag
die Bäckerin *weiss genau|dass ich Nussgipfel *mag
als der Wecker *klingelte|*fiel Papa aus dem Bett
wir *schieben das Auto|bis der Motor wieder *läuft
bevor die Ferien *beginnen|*putzen wir das Klassenzimmer
Lara *schreibt langsam|damit alle ihre Schrift ~lesen *können
falls du Durst *hast|*steht Wasser auf dem Tisch
der Pirat *sucht den Schatz|obwohl die Karte falsch *ist
nachdem Lea ~geduscht *hatte|*trocknete sie ihre Haare
ich *möchte ~wissen|ob es auf dem Mars Leben *gibt
wenn es im Winter viel *schneit|*bauen wir eine Burg
Tim *bekam einen Preis|weil sein Bild so bunt *war
sobald der Vorhang *aufgeht|*klatschen die Leute
Oma *schloss die Fenster|als das Gewitter *begann
damit die Milch nicht *überkocht|*bleibt Ben am Herd
der Detektiv *notiert alles|bevor er etwas *vergisst
dass Rex den Kuchen ~gefressen *hat|*sieht man an seiner Nase
Nina *nimmt eine Karte ~mit|falls sie sich *verläuft
bis die Fähre *kommt|*werfen wir Steine ins Wasser
der Bub *grinste|nachdem er den Käfer ~versteckt *hatte
weil der Turm so hoch *ist|*sieht man bis nach Italien`]
/** Drei Sätze ohne Komma: ein Satz mit dem Nebensatz hinten, einer mit dem Nebensatz vorne, einer ohne Nebensatz */
const DREI = `
Tim *gähnt|weil er müde *ist#wenn es *klingelt|*öffnet Lea#nach dem Essen *spielen wir im Garten
Oma *winkt|als der Zug *abfährt#sobald es *schneit|*fahren wir Ski#wegen des Sturms *bleibt der Zoo heute zu
Papa *wartet|bis ich fertig *bin#obwohl es *regnet|*joggt Ben#am Samstag *kommt meine Tante aus Genf
ich *hoffe|dass du *gewinnst#als ich *kam|*schlief Rex#in der alten Hütte *wohnt ein Dachs
wir *flüstern|damit das Kind *schläft#weil Mia *lachte|*lachten alle#trotz der Kälte *baden die Enten im See
Ali *fragt|ob du *mitspielst#bevor wir *gehen|*spülen wir#seit dem Sommer *lernt Nina Schwedisch
der Hahn *kräht|wenn die Sonne *aufgeht#falls du *frierst|*nimm meine Jacke#unter dem Sofa *liegen drei Socken
Sara *schwitzt|obwohl es kalt *ist#nachdem Opa ~gegessen *hat|*schläft er#mit dem neuen Velo *fährt Noah zur Schule
die Kuh *muht|bevor der Bauer *kommt#wenn ich *singe|*heult Rex#vor der Schule *kauft Emma ein Brötchen
Lara *jubelt|weil sie ~gewonnen *hat#sobald Papa *ruft|*essen wir#während der Pause *regnete es stark
ich *rufe|falls ich dich *brauche#als der Hund *bellte|*floh die Katze#hinter dem Haus *steht ein grosser Baum
Ben *übt|bis er es *kann#damit es hell *wird|*mache ich Licht#zum Geburtstag *bekommt Mia einen Hamster
das Kind *lacht|als der Clown *stolpert#weil es spät *ist|*gehen wir#im Winter *trägt der Hase ein weisses Fell
wir *klatschen|sobald sie *singt#obwohl Tim *rannte|*verpasste er den Zug#auf dem Markt *verkauft Oma ihre Äpfel
Nina *merkt|dass etwas *fehlt#wenn der Wind *weht|*klappert das Tor#bis zum Abend *arbeitet Papa in der Stadt
Rex *knurrt|wenn du ihn *störst#bevor es *beginnt|*hole ich Popcorn#um acht Uhr *beginnt morgen der Unterricht
Emma *weint|weil ihr Ball weg *ist#falls es *klappt|*feiern wir#ohne meine Brille *sehe ich fast nichts
der Koch *flucht|nachdem er sich ~verbrannt *hat#als wir *ankamen|*schneite es#gegen Abend *wird es am Fluss kühl
Noah *zögert|obwohl er die Lösung *weiss#sobald der Tee kühl *ist|*trinke ich ihn#für das Fest *backt Lara zwei Kuchen
Opa *sucht|ob noch Milch da *ist#weil Ali *fehlt|*spielt Ben#in den Ferien *besuchen wir unsere Cousins
ich *renne|damit ich den Bus *erwische#wenn Oma *backt|*duftet alles#nach der letzten Stunde *räumt die Klasse ~auf
Mia *bleibt|bis der Film aus *ist#nachdem es ~geblitzt *hatte|*donnerte es#an der Wand *hängt ein altes Bild
das Schiff *hupt|bevor es *ablegt#obwohl ich *suchte|*fand ich nichts#mit seinem langen Rüssel *trinkt der Elefant
Tim *staunt|dass der Trick *klappt#als Lea *zielte|*wurde es still#seit einer Woche *fehlt unser Kater`
const WELCHES_HINWEISE: Roh['hinweise'] = ['Lies den Satz laut. Suche die Konjunktion und die Personalform des Nebensatzes.', 'Das Komma steht genau an der Grenze: vor der Konjunktion oder nach der Personalform am Schluss des Nebensatzes.', 'Ein Beispiel: «Ich singe, wenn Ben kommt.» und «Wenn Ben kommt, singe ich.» Das Komma steht beide Male an der Grenze.']
/** Drei Orte, an denen Kinder das Komma falsch setzen */
function falscheOrte(g: Gefuege): number[] {
  const l = ohneKomma(g), gut = l.findIndex((w) => w.grenze), konj = l.findIndex((w) => w.x.neben), ende = l.length - 1 - [...l].reverse().findIndex((w) => w.x.neben)
  return konj ? [konj, gut - 1, ende - 1] : [gut + 1, gut - 1, konj]
}
function welches(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(DREI).map((t, i): Roh => {
    const [hinten, vorne, keines] = t.split('#').map(liesGefuege), l = [[hinten, vorne, keines], [keines, hinten, vorne], [vorne, keines, hinten]][i % 3], pf = keines.teile[0].w[keines.teile[0].v]
    const an = { verben: [0] }
    return {
      art: 'w3', frage: 'Drei Sätze ohne Kommas: Ein Satz braucht keines. Setze die Kommas in den anderen.', weg: `Im ${['ersten', 'zweiten', 'dritten'][l.indexOf(keines)]} Satz gibt es nur eine Personalform, «${pf}». Darum braucht er kein Komma.`,
      spiel: kommaSpiel(l), hinweise: WELCHES_HINWEISE,
      schritte: () => [wahlKarte('Braucht der Satz ein Komma?', 'Wie viele Personalformen hat dieser Satz?', satzBild(keines, {}, { ...an, namen: { 0: HAUPT } }), ['eine', 'zwei'], 'eine', 'Sprich den Satz mit «ich» und dann mit «du». Welche Wörter ändern sich?', `Nur «${pf}» ist eine Personalform. Es gibt keinen Nebensatz, also auch kein Komma.`), ...kommaKarten(hinten, true), ...kommaKarten(vorne, true)],
    }
  })
  return zeilen(WELCHES[s - 1]).map(liesGefuege).map((g, i): Roh => {
    const l = ohneKomma(g), gut = l.findIndex((w) => w.grenze), falsch = falscheOrte(g), weg = `${kommaWeg(g)} Dort ist die Grenze zwischen Hauptsatz und Nebensatz.`
    if (s === 1) return { art: 'w1', frage: 'In welchem Satz steht das Komma am richtigen Ort?', weg, wahl: [gut, ...falsch].map((k) => ({ text: mitKommaNach(g, k), feedback: k === gut ? '' : kommaFalle(l[k]) })), hinweise: WELCHES_HINWEISE, schritte: () => kommaKarten(g) }
    const mia = falsch[Math.floor(i / 2) % 3], spiel = kommaSpiel([g])
    if (spiel.art === 'sStriche') spiel.komma!.fallen[mia] = `Dort hat es Mia gesetzt, und dort ist es falsch. ${kommaFalle(l[mia])}`
    return { art: 'w2', frage: `Mia schreibt: «${mitKommaNach(g, mia)}» Das Komma steht am falschen Ort. Setze es richtig.`, weg, spiel, hinweise: WELCHES_HINWEISE, schritte: () => kommaKarten(g) }
  })
}

/* ---------- 3. Wie geht es nach dem Komma weiter? ---------- */
/** Der Nebensatz steht vorne, der Hauptsatz beginnt mit der Personalform und dann dem Subjekt. Nach «#» weitere richtige Reihenfolgen */
const WEITER = [`
wenn es *schneit|*bauen wir ein_Iglu
weil ich Hunger *habe|*esse ich einen_Apfel
als der Hund *bellte|*erschrak Lea sehr
obwohl es *regnet|*spielt Tim draussen
sobald Papa *kommt|*kochen wir Nudeln
bevor Nina *schläft|*liest sie ein_Buch
wenn der Bus *hält|*suchen alle ihren_Platz
weil es dunkel *ist|*braucht Ben eine_Lampe
obwohl Oma müde *ist|*tanzt sie weiter
als wir *ankamen|*schien die_Sonne hell
bis der Film *beginnt|*holt Mia Popcorn
damit der Tee süss *wird|*nimmt Ali Honig
wenn ich gross *bin|*werde ich Pilot
falls du Hilfe *brauchst|*findest du mich_im_Garten
sobald es *klingelt|*rennen die_Kinder ins_Freie
weil das Velo kaputt *ist|*geht Sara zu_Fuss
nachdem Opa ~gegessen *hat|*trinkt er Kaffee
als das Licht *ausging|*schrie jemand laut
bevor wir *baden|*duschen wir kurz
obwohl der Berg hoch *ist|*schafft Noah den_Weg
wenn die Katze *miaut|*will sie Futter
damit niemand *friert|*heizt der_Vater die_Hütte
weil Emma *übt|*spielt sie gut_Geige
bis der Regen *aufhört|*bleiben wir im_Zelt`, `
wenn der Film *endet|*gehen wir heim|enden gehen
weil Lea krank *ist|*fehlt sie heute|sein fehlen
sobald die Sonne *scheint|*singen die_Vögel laut|scheinen singen
obwohl ich Angst *habe|*springt mein_Bruder ins_Wasser|haben springen
wenn du leise *sprichst|*höre ich dich_nicht|sprechen hören
bevor der Zug *hält|*packt Papa die_Koffer|halten packen
weil Tim schnell *läuft|*gewinnt er oft|laufen gewinnen
wenn das Baby *weint|*trägt Mama es_herum|weinen tragen
sobald Nina *ruft|*kommt der_Hund sofort|rufen kommen
obwohl der Tee heiss *ist|*trinkt Opa ihn_schnell|sein trinken
falls ihr Hunger *habt|*backen wir eine_Pizza|haben backen
bis das Essen fertig *ist|*deckst du den_Tisch|sein decken
wenn Ali die Tür *öffnet|*läuft die_Katze hinaus|öffnen laufen
weil die Kinder *schlafen|*gehst du leise_durchs_Haus|schlafen gehen
damit alle etwas *sehen|*steht Ben auf_einem_Stuhl|sehen stehen
sobald der Koch *nickt|*bringst du die_Teller|nicken bringen
wenn wir ein Tor *schiessen|*jubelt das_ganze_Dorf|schiessen jubeln
obwohl du die Lösung *weisst|*sagst du nichts|wissen sagen
bevor die Schule *beginnt|*trifft Mia ihre_Freundin|beginnen treffen
weil der Wind stark *bläst|*fliegen die_Blätter weg|blasen fliegen
wenn Oma Kuchen *isst|*nimmt sie viel_Rahm|essen nehmen
falls der Schuh *drückt|*kaufst du ein_neues_Paar|drücken kaufen
sobald ich dich *sehe|*winkst du mir|sehen winken
wenn das Eis *schmilzt|*tropft es auf_die_Hose|schmelzen tropfen`, `
als ich *heimkam|*hatte ich Hunger
weil der Bus nicht *fuhr|*mussten wir zu_Fuss ~gehen
wenn Oma *anruft|*redet Papa immer_lange
obwohl Lea gut *zielte|*hat sie den_Korb nicht ~getroffen
sobald die Pause *beginnt|*stürmen alle_Kinder hinaus
als der Strom *ausfiel|*haben wir Kerzen ~angezündet
bevor Tim *einschläft|*hört er ein_Lied
weil die Suppe zu heiss *war|*hat Ben sich die_Zunge ~verbrannt#hat sich Ben die Zunge verbrannt
nachdem der Clown ~gestolpert *war|*lachte das_ganze_Publikum laut
wenn du mir den Ball *gibst|*kann ich ein_Tor ~schiessen
obwohl der Himmel grau *ist|*will Nina im_See ~baden
damit der Hund nicht *wegläuft|*schliesst Ali das_Tor
falls ihr zu spät *kommt|*müsst ihr hinten ~sitzen
als wir den Gipfel *erreichten|*war der_Nebel weg
bis die Farbe trocken *war|*durfte niemand die_Wand ~berühren
sobald der Schnee *liegt|*holt Mia ihren_Schlitten
weil Sara so gern *malt|*bekommt sie neue_Farben
bevor die Gäste *kommen|*muss Papa noch ~putzen
nachdem es ~gehagelt *hatte|*suchte Opa seinen_Hut
wenn der Wecker *läutet|*springt Noah aus_dem_Bett
obwohl Emma die Antwort *wusste|*blieb sie still
als der Zirkus *kam|*haben die_Kinder die_Elefanten ~gefüttert
weil mein Handy *klingelte|*schimpfte der_Lehrer mit_mir
damit alle das Bild *sehen|*geht Lara zur_Seite`]
const VORNE_HINWEISE: Roh['hinweise'] = ['Was steht im ganzen Satz an erster Stelle? Was kommt dann an zweiter Stelle?', 'Der Nebensatz zählt als erste Stelle. An der zweiten Stelle steht die Personalform des Hauptsatzes, gleich nach dem Komma.', 'Ein Beispiel: «Papa singt, wenn er duscht.» Mit dem Nebensatz vorne heisst es: «Wenn er duscht, singt Papa.»']
/** Stücke des Hauptsatzes: Personalform, Subjekt, Rest */
const stuecke = (t: string) => liesTeilsatz(t).stellen
/** Hauptsatz mit dem Subjekt an erster Stelle */
export const subjektVorne = ([v, wer, ...rest]: string[]) => [wer, v, ...rest]
export const verbZuletzt = ([v, wer, ...rest]: string[]) => [wer, ...rest, v]
/** Der Nebensatz bekommt die Nummer 1, dann kommt die Personalform an die zweite Stelle */
export function stellenKarten(neben: string, h: string[], alt = false): ErkKarte[] {
  const [v, wer, ...rest] = h, bild = (vor: GliederStand, nach: GliederStand): ErkBild => ({ art: 'glieder', teile: [neben, ...h], verb: [1], nebensatz: 0, vor, nach, schluss: '.' }), folge = [neben, ...h].map((_, i) => i), eins = { rahmen: [0], zahlen: [0] }
  /* alt: zuerst der gewohnte Satz mit dem Nebensatz am Schluss */
  const anfang: GliederStand = alt ? { folge: [2, 1, ...folge.slice(3), 0], verb: true } : { folge, bis: 1 }, dann: GliederStand = alt ? { folge: [0, 2, 1, ...folge.slice(3)], bis: 1, ...eins } : { folge, bis: 1, ...eins }
  return [
    alt ? wahlKarte('Der Nebensatz', 'Welcher Teil kommt nach vorne?', bild(anfang, dann), waehle(neben, [`${wer} ${v}`, rest.join(' ') || v]), neben, 'Mit welchem Wort beginnt der Nebensatz? Der ganze Nebensatz kommt nach vorne.', 'Der Nebensatz kommt nach vorne. Er zählt als erste Stelle.')
      : wahlKarte('Die erste Stelle', 'Der Nebensatz steht vorne. Als welche Stelle zählt er im ganzen Satz?', bild(anfang, dann), ['als erste Stelle', 'als zweite Stelle', 'als gar keine Stelle'], 'als erste Stelle', 'Womit beginnt der ganze Satz?', 'Der ganze Nebensatz zählt als eine einzige Stelle: die erste.'),
    wahlKarte('Die zweite Stelle', 'Was kommt jetzt an die zweite Stelle?', bild(dann, { folge, verb: true, rahmen: [0, 1], zahlen: [0, 1] }), waehle(v, [wer, rest[0] ?? neben]), v, 'Im Hauptsatz steht an der zweiten Stelle immer dieselbe Wortform. Welche ist das?', `«${v}» ist die Personalform. Sie kommt gleich nach dem Komma.`),
  ]
}
const vorneWeg = (neben: string, h: string[]) => `Der Nebensatz zählt als erste Stelle. Gleich nach dem Komma kommt die Personalform: «${gross(neben)}, ${h.join(' ')}.»`
function weiter(s: Schwierigkeit): Roh[] {
  return zeilen(WEITER[s - 1]).map((t, i): Roh => {
    const [satz, alt] = t.split('#'), [nt, ht, verben] = satz.split('|'), n = liesTeilsatz(nt), h = stuecke(ht), [v, wer, ...rest] = h, frage = `«${gross(n.text)}, □.»`, roh = { art: `f${s}`, weg: vorneWeg(n.text, h), hinweise: VORNE_HINWEISE, schritte: () => stellenKarten(n.text, h) }
    if (s === 1) return { ...roh, frage: `${frage} Wie geht der Satz weiter?`, wahl: [{ text: h.join(' '), feedback: '' },
      { text: subjektVorne(h).join(' '), feedback: `Vor «${v}» stehen hier zwei Dinge: der Nebensatz und «${wer}». Steht «${v}» dann noch an zweiter Stelle?` },
      { text: verbZuletzt(h).join(' '), feedback: `Hier steht «${v}» am Schluss. Das passt zu einem Nebensatz. Gesucht ist ein Hauptsatz.` },
      { text: [...rest, v, wer].join(' '), feedback: `Vor «${v}» steht hier nicht nur der Nebensatz, sondern auch «${rest.join(' ')}». Zähle die Stellen.` }] }
    if (s === 2) {
      const inf = verben.split(' '), form = [n.w[n.v], v], neu = `${gross(n.w.slice(0, -1).join(' '))} □, □ ${h.slice(1).join(' ')}.`, g = liesGefuege(satz.split('|').slice(0, 2).join('|'))
      const person = (k: number) => k ? wer : personVon(n)
      const tipps = form.map((f, k) => Object.fromEntries([[inf[1 - k], 'Dieses Verb gehört in die andere Lücke.'], [form[1 - k], 'Dieses Verb gehört in die andere Lücke.'], [inf[k], `«${inf[k]}» ist die Grundform. Setze die Form ein, die zu «${person(k)}» passt.`]].filter(([w]) => w !== f).map(([w, x]) => [wortSchluessel(w), x])))
      const wahl = (k: number) => waehle(person(k), [person(1 - k), k ? (rest[0] ?? '') : n.w.at(-2)!].filter((x) => x && !person(k).split(' ').includes(x)).concat('niemand'))
      const vor: Partial<TeilsatzStand> = { verben: [], auf: [1], leer: [0, 1], komma: [0] }, mitte = { ...vor, verben: [0], leer: [1] }
      return { ...roh, weg: `«${form[0]}» passt zu «${person(0)}», «${form[1]}» passt zu «${person(1)}». Vor und nach dem Komma steht je eine Personalform.`, frage: `Setze «${inf[0]}» und «${inf[1]}» in der Gegenwart ein.`,
        spiel: { art: 'sFall', satz: neu, grund: inf, ohneGrund: true, richtig: form, verb: tipps, eigen: inf.map((x, k) => `Gesucht ist «${x}» in der Gegenwart. Es muss zu «${person(k)}» passen.`) },
        schritte: () => [wahlKarte('Das Verb im Nebensatz', `Zu wem passt die Form von «${inf[0]}»?`, satzBild(g, vor, mitte), wahl(0), person(0), `Frage im Nebensatz: Wer oder was? Lies dazu den Teil vor dem Komma.`, `Es heisst also «${form[0]}». Das steht am Schluss des Nebensatzes.`),
          wahlKarte('Das Verb im Hauptsatz', `Zu wem passt die Form von «${inf[1]}»?`, satzBild(g, mitte, { ...mitte, verben: [0, 1], leer: [], namen: { 0: NEBEN, 1: HAUPT } }), wahl(1), person(1), 'Frage im Hauptsatz: Wer oder was? Lies dazu den Teil nach dem Komma.', `Es heisst also «${form[1]}». Das steht gleich nach dem Komma.`)] }
    }
    const mia = (i % 2 ? verbZuletzt(h) : subjektVorne(h)).join(' '), schluss = liesTeilsatz(ht).starr.map((k) => liesTeilsatz(ht).w[k])[0]
    return { ...roh, art: i % 2 ? 'f3b' : 'f3a', frage: `Mia schreibt: «${gross(n.text)}, ${mia}.» Verbessere den Hauptsatz.`, spiel: { art: 'sFall', satz: `${gross(n.text)},\n□`, grund: [''], ohneGrund: true, richtig: [h.join(' ')], mehr: [alt ? [alt] : []], umstellen: { vorn: `${gross(n.text)},`, verb: v, ...(schluss ? { schluss } : {}) } } }
  })
}
/** Wer etwas tut: im Nebensatz gleich nach der Konjunktion, mit Artikel */
const personVon = (n: Teilsatz) => (/^(der|die|das|mein|meine)$/.test(n.w[1]) ? `${n.w[1]} ${n.w[2]}` : n.w[1])

/* ---------- 4. Nebensatz nach vorne stellen ---------- */
/** Hauptsatz | Nebensatz # weitere richtige Reihenfolgen des neuen Hauptsatzes */
const VORNE = [`
ich *gehe ins_Bett|weil ich müde *bin
wir *essen Suppe|wenn Opa *kommt
Lea *trägt Handschuhe|weil es kalt *ist
Tim *öffnet das_Fenster|damit frische Luft *hereinkommt
der_Hund *bellt laut|wenn es *klingelt
Papa *kocht Kaffee|sobald er *aufsteht
Nina *spielt Fussball|obwohl ihr Knie *schmerzt
wir *warten im_Auto|bis der Regen *aufhört
Ben *putzt die_Zähne|bevor er *schläft
Oma *lachte laut|als der Clown *hinfiel
ich *nehme ein_Pflaster|falls der Finger *blutet
Mia *sucht ihren_Schuh|weil der Bus gleich *fährt
die_Katze *trinkt Milch|nachdem sie ~gefressen *hat
Ali *schreibt den_Test|obwohl er krank *ist
die_Kinder *bauen Türme|bis das Essen fertig *ist
der_Bauer *melkt die_Kühe|sobald es hell *wird
Sara *singt leise|damit das Baby *einschläft
Noah *war allein|als der Sturm *kam
wir *löschen das_Feuer|bevor wir *gehen
Emma *hilft dem_Koch|wenn sie Zeit *hat
der_Zug *steht still|weil ein Baum auf dem Gleis *liegt
Lara *isst Kuchen|obwohl sie satt *ist
Opa *macht Feuer|damit niemand *friert
die_Vögel *kommen zurück|sobald der Frühling *beginnt`, `
wir *essen am Tisch|wenn Papa *kommt
Lea *geht zu Fuss|weil ihr Velo kaputt *ist
die Leute *klatschen laut|als der Vorhang *aufgeht
Tim *friert am Hals|obwohl er einen Schal *trägt
ich *lese dir etwas vor|bis du *schläfst
der Lehrer *wartet kurz|damit alle ihr Heft *finden
Nina *springt ins Wasser|sobald die Sonne *scheint
Oma *prüft den Herd|bevor sie das Haus *verlässt
Ben *fährt mit dem Bus|falls es morgen *regnet
wir *spielten im Keller|nachdem es dunkel ~geworden *war
Mia *kauft ein Geschenk|weil ihr Bruder Geburtstag *hat
der Fuchs *wartet hinter dem Zaun|wenn der Bauer *schläft
Ali *lernt jeden Tag Wörter|damit er in Spanien ~reden *kann#lernt Ali Wörter jeden Tag
Papa *suchte seine Brille|als er die Zeitung *holte
Sara *geht zum Training|obwohl sie Bauchweh *hat
die Klasse *singt ein Lied|sobald das Klavier *spielt
Noah *stellt sein Velo in den Keller|bevor es *schneit
Emma *bleibt am Ufer|bis ihr Bruder zurück *ist
der Hund *schläft unter dem Tisch|weil es dort kühl *ist
Opa *erzählt eine Geschichte|wenn wir am Feuer *sitzen
Lara *trinkt viel Wasser|nachdem sie ~gerannt *ist
die Ampel *blinkt gelb|falls etwas nicht *stimmt
mein Vater *schwimmt im See|obwohl das Wasser kalt *ist
ich *zog die Schuhe aus|als ich nach Hause *kam`, `
Tim *hat ~gewunken|als der Zug *abfuhr
Lea *muss heute ~üben|weil morgen das Konzert *ist
wir *können ~baden|sobald das Wasser warm *ist
Papa *hat ~geschlafen|obwohl der Fernseher laut *war
Nina *will ~helfen|wenn sie Zeit *hat
Oma *hat uns ~umarmt|als sie *ankam#hat uns Oma umarmt
Ben *darf ~mitspielen|falls ein Spieler *fehlt
der Hund *hat ~gebellt|bis der Nachbar *kam
Mia *möchte ~sparen|damit sie ein Pferd ~kaufen *kann
die Kinder *haben ~gelacht|als der Affe *tanzte
Ali *ist ~gestolpert|weil sein Schuh offen *war
ich *werde dir ~schreiben|sobald ich in Rom *bin
Sara *konnte nicht ~schlafen|nachdem sie den Film ~gesehen *hatte
Opa *hat ~gesungen|obwohl alle *zuhörten
wir *müssen leise ~sein|wenn die Eule *brütet
Noah *hat den Bus ~verpasst|weil er sein Heft *suchte
Emma *will das Buch ~lesen|bevor der Film ins Kino *kommt
der Koch *hat ~geweint|als er die Zwiebeln *schnitt
Lara *kann ~gewinnen|falls sie gut *zielt
das Team *hat ~trainiert|bis es dunkel *war
mein Bruder *musste ~lachen|obwohl er traurig *war
die Eltern *haben ~geklatscht|nachdem das Lied fertig *war
wir *sind ~gerannt|damit wir den Zug *erwischen
Rex *ist ins Wasser ~gesprungen|sobald er die Ente *sah`]
function vorne(s: Schwierigkeit): Roh[] {
  return zeilen(VORNE[s - 1]).map((t, i): Roh => {
    const [satz, alt] = t.split('#'), [ht, nt] = satz.split('|'), n = liesTeilsatz(nt), h = liesTeilsatz(ht), [wer, v, ...rest] = subjektStuecke(h), neu = [v, wer, ...rest], alter = liesGefuege(satz).text, weg = vorneWeg(n.text, neu), hinweise = VORNE_HINWEISE, schritte = () => stellenKarten(n.text, neu, true)
    const auftrag = `«${alter}» Stelle den Nebensatz nach vorne.`
    if (s === 1) {
      const alle = [`${n.text},`, ...neu], lage = [[2, 0, 3, 1], [3, 2, 0, 1], [1, 3, 2, 0], [2, 3, 1, 0]][i % 4]
      return { art: 'v1', frage: `${auftrag} Lege die Karten.`, weg, hinweise, schritte, spiel: { art: 'sPlan', plan: [0, 0, 0, 0], arten: [0, 0, 0, 0], karten: lage.map((k) => alle[k]), loesungen: [alle.map((_, k) => lage.indexOf(k))], satz: '□ □ □ □.',
        feldTipps: ['Zuerst kommt der ganze Nebensatz. Mit welchem Wort beginnt er?', 'Der Nebensatz zählt als erste Stelle. Gehört «■» an die zweite Stelle?', 'Lies den Satz laut. Wer oder was tut hier etwas?', 'Lies den Satz laut. Was fehlt noch?'] } }
    }
    const schluss = h.starr.map((k) => h.w[k])[0], ganz = `${gross(n.text)}, ${neu.join(' ')}`, zusatz = { verb: v, ...(schluss ? { schluss } : {}) }
    if (s === 2) return { art: 'v2', frage: auftrag, weg, hinweise, schritte, spiel: { art: 'sFall', satz: `${gross(n.text)},\n□`, grund: [''], ohneGrund: true, richtig: [neu.join(' ')], mehr: [alt ? [alt] : []], umstellen: { vorn: `${gross(n.text)},`, ...zusatz } } }
    return { art: 'v3', frage: `${auftrag} Schreibe den ganzen Satz neu.`, weg, hinweise, schritte, spiel: { art: 'sFall', satz: '□', grund: [''], ohneGrund: true, richtig: [`${ganz}.`], mehr: [alt ? [`${gross(n.text)}, ${alt}.`] : []], umstellen: { vorn: '', ...zusatz, ganz: n.text } } }
  })
}
/** Subjekt (alles vor der Personalform), Personalform und der Rest als Stücke */
function subjektStuecke(h: Teilsatz): string[] {
  const rest = h.stellen.slice(h.stellen.indexOf(h.w[h.v]) + 1), verb = h.starr.map((k) => h.w[k]), mitte = rest.filter((x) => !verb.includes(x)).join(' ')
  return [h.w.slice(0, h.v).join(' '), h.w[h.v], ...(mitte ? [mitte] : []), ...verb]
}

export const ERZEUGER3: Record<string, (s: Schwierigkeit) => Roh[]> = { 'nebensatz3-komma': komma, 'nebensatz3-welches': welches, 'nebensatz3-weiter': weiter, 'nebensatz3-vorne': vorne }
export const NAMEN3: Record<string, string> = { 'nebensatz3-komma': 'Komma setzen', 'nebensatz3-welches': 'Welches Komma stimmt?', 'nebensatz3-weiter': 'Wie geht es nach dem Komma weiter?', 'nebensatz3-vorne': 'Nebensatz nach vorne stellen' }
