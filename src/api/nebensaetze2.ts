/* Thema «Haupt- und Nebensätze» (d11), Level 2: Konjunktionen finden und wählen, Nebensätze richtig bauen.
   Wie die Sätze geschrieben sind: siehe nebensatzSatz.ts. */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte, TeilsatzStand } from './erklaerungKarte'
import { wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { alleWoerter, gleitKarte, HAUPT, liesForm, liesGefuege, liesTeilsatz, NEBEN, nur, ORD, satzBild, type Gefuege } from './nebensatzSatz'

/* ---------- 1. Konjunktion antippen ---------- */
/** Keine Sätze mit und, oder, aber, denn: Diese Konjunktionen kommen erst in Level 4. Im Hauptsatz steht nach der Personalform immer noch etwas */
const FINDEN = [`
wir *warten hier|bis der Regen *aufhört
Tim *isst ein Brot|weil er Hunger *hat
Lea *fragt den Lehrer|ob sie ~gehen *darf
Oma *flüstert leise|damit das Baby *schläft
ich *nehme den Bus|wenn es *schneit
Ben *spielt Fussball|obwohl sein Fuss *schmerzt
Nina *weiss schon lange|dass du mich *magst
die Katze *erschrak sehr|als der Ballon *platzte
Papa *sucht seine Brille|weil er nichts *sieht
Mia *springt ins Wasser|obwohl es kalt *ist
der Hund *wartet vor der Tür|bis Noah *kommt
wir *sind froh|dass der Test vorbei *ist
Sara *übt jeden Tag|damit sie besser *wird
ich *weiss nicht|ob der Laden offen *ist
Opa *lacht immer|wenn er diesen Film *schaut
es *war dunkel|als ich am Morgen *erwachte
Ali *trägt einen Helm|damit sein Kopf geschützt *ist
der Bäcker *ist müde|weil er früh *aufsteht
Emma *hofft sehr|dass ihr Team *gewinnt
wir *bleiben im Zelt|bis die Sonne *scheint
Lara *prüft genau|ob das Fenster zu *ist
die Vögel *fliegen ~fort|wenn der Winter *kommt
mein Bruder *isst Chips|obwohl er satt *ist
der Dieb *rannte ~weg|als die Polizei *kam`, `
obwohl es kalt *ist|*trägt Ben keine Jacke
weil das Velo kaputt *war|*ging Lea zu Fuss
wenn der Wecker am Morgen *klingelt|*steht Papa sofort ~auf
als wir auf dem Berg *standen|*sahen wir das Meer
damit die Suppe nicht *anbrennt|*rührt Oma ständig
ob der Zug pünktlich *kommt|*weiss niemand
dass Tim so gut singen *kann|*überrascht mich
bis der Kuchen fertig *ist|*räumen wir die Küche ~auf
weil Mia die Lösung *kannte|*hob sie die Hand
obwohl Opa schlecht *hört|*geht er gern ins Konzert
als plötzlich ein Reh auf der Strasse *stand|*bremste Mama stark
wenn du den roten Knopf *drückst|*öffnet sich das Tor
damit alle mich hören *können|*rede ich laut
bis der Arzt Zeit *hat|*lesen wir ein Heft
dass die Ferien schon vorbei *sind|*glaubt Nina nicht
ob im See Krebse *leben|*möchte Noah gern ~wissen
weil in der Nacht viel Schnee ~gefallen *ist|*fährt kein Bus
obwohl Sara den Weg gut *kennt|*nimmt sie eine Karte ~mit
als der Vorhang endlich *aufging|*klatschten alle laut
wenn meine Schwester Geige *übt|*heult unser Hund
damit der Schneemann nicht *friert|*schenkt Emma ihm einen Schal
bis die Farbe trocken *ist|*darf niemand die Bank ~berühren
dass der Schlüssel im Kühlschrank *lag|*war sehr seltsam
ob Ali heute *mitspielt|*entscheidet der Trainer`, `
als es *klingelte|*erschrak Nina sehr|weil sie allein *war
ich *hoffe sehr|dass du *anrufst|wenn du zu Hause *bist
weil Ben nicht *wusste|ob der Laden offen *hat|*rief er dort ~an
Papa *wartet im Auto|bis wir *kommen|obwohl er wenig Zeit *hat
wenn Oma uns *besucht|*backen wir einen Kuchen|damit sie sich *freut
Lea *fragt ihren Bruder|ob er ihr *hilft|weil die Kiste schwer *ist
obwohl der Hund lieb *ist|*hat Tim Angst|dass er ihn *beisst
als der Strom *ausfiel|*sassen wir im Dunkeln|bis Mama eine Kerze *fand
ich *stelle zwei Wecker|damit ich sicher *erwache|wenn der erste nicht *klingelt
dass Noah ~gewonnen *hat|*freut alle sehr|weil er so lange krank *war
Sara *weiss nicht genau|ob sie ~lachen *soll|wenn der Clown *weint
bis das Fest *beginnt|*üben wir das Lied|damit es schön *klingt
der Pilot *landet früher|weil ein Sturm *kommt|obwohl er noch Treibstoff *hat
wenn Mia *merkt|dass sie sich ~verrechnet *hat|*beginnt sie neu
Opa *erzählt uns gern|dass er barfuss *lief|als er ein Kind *war
damit niemand *sieht|dass Ali *weint|*dreht er sich ~um
die Forscherin *bleibt im Wald|bis sie *weiss|ob der Bär noch *lebt
obwohl es *regnete|*spielten wir weiter|bis der Ball ~verschwunden *war
als Emma die Tür *öffnete|*sah sie sofort|dass jemand hier ~gewesen *war
der Koch *probiert die Sauce|damit er *merkt|ob noch Salz *fehlt
weil Lara gern *zeichnet|*bekommt sie Farben|wenn sie Geburtstag *hat
ob das Eis *hält|*prüft der Vater lange|obwohl alle schon *warten
ich *war traurig|als du *wegzogst|weil wir gute Freunde *sind
dass der Zug zu spät *ist|*stört Nina nicht|wenn sie ein Buch *hat`]
const FINDEN_HINWEISE: Roh['hinweise'] = ['Suche zuerst den Nebensatz. Dort steht die Personalform am Schluss.', 'Die Konjunktion ist das Wort, mit dem der Nebensatz beginnt. Sie verbindet ihn mit dem Hauptsatz.', 'Ein Beispiel: «Papa singt, während er duscht.» Der Nebensatz heisst «während er duscht». Die Konjunktion ist «während».']
const nebenNr = (g: Gefuege) => g.teile.flatMap((x, i) => (x.neben ? [i] : []))
const namenVon = (g: Gefuege): TeilsatzStand['namen'] => Object.fromEntries(g.teile.map((x, i) => [i, x.neben ? NEBEN : HAUPT]))
/** Zuerst die Nebensätze erkennen, dann ihr erstes Wort: Es leuchtet als Konjunktion */
function findenKarten(g: Gefuege): ErkKarte[] {
  const alle = g.teile.map((_, i) => i), n = nebenNr(g), offen: Partial<TeilsatzStand> = { verben: alle, auf: alle.slice(1), konj: [] }, mit = { ...offen, namen: namenVon(g) }, zwei = g.teile.length === 2
  const erste = zwei
    ? wahlKarte('Der Nebensatz', 'In welchem Teil steht die Personalform am Schluss?', satzBild(g, offen, mit), ['im ersten Teil', 'im zweiten Teil'], `im ${ORD[n[0]]} Teil`, 'Schau nach jeder Personalform: Kommt im gleichen Teil noch ein Wort?', `«${gross(g.teile[n[0]].text)}» ist der Nebensatz.`)
    : wahlKarte('Die Nebensätze', 'In wie vielen Teilen steht die Personalform am Schluss?', satzBild(g, offen, mit), ['in einem Teil', 'in zwei Teilen', 'in allen Teilen'], 'in zwei Teilen', 'Schau nach jeder Personalform: Kommt im gleichen Teil noch ein Wort?', 'Es gibt also zwei Nebensätze.')
  return [erste, ...n.map((t, k) => {
    const w = g.teile[t].w, wahl = [w[0], w.at(-1)!, ...w.slice(1, -1).sort((a, b) => b.length - a.length)]
    return wahlKarte(k ? 'Die nächste Konjunktion' : 'Die Konjunktion', `Mit welchem Wort beginnt der ${zwei ? '' : ['erste ', 'zweite '][k]}Nebensatz?`, satzBild(g, { ...mit, konj: n.slice(0, k) }, { ...mit, konj: n.slice(0, k + 1) }), [...new Set(wahl)].slice(0, 3).sort(), w[0], zwei ? 'Lies nur den Nebensatz. Welches Wort steht ganz vorne?' : `Suche den ${ORD[k]} Teil mit dem Namen «Nebensatz». Welches Wort steht dort ganz vorne?`, `«${w[0]}» leitet den Nebensatz ein. Es ist die Konjunktion.`)
  })]
}
const finden = (s: Schwierigkeit): Roh[] => zeilen(FINDEN[s - 1]).map(liesGefuege).map((g): Roh => {
  const l = alleWoerter(g), konj = nebenNr(g).map((i) => `«${g.teile[i].w[0]}»`)
  return {
    art: `k${s}`, frage: s === 3 ? 'Tippe alle Konjunktionen an.' : 'Tippe die Konjunktion an.', weg: s === 3 ? `Die Konjunktionen sind ${konj.join(' und ')}. Mit ihnen beginnen die Nebensätze.` : `Die Konjunktion ist ${konj[0]}. Mit ihr beginnt der Nebensatz.`,
    spiel: { art: 'sSatz', woerter: l.map((w) => w.t), farben: [4], richtig: l.map(({ nr, i }) => (g.teile[nr].neben && !i ? '4' : '')), fehlt: 'Prüfe auch die anderen Teile des Satzes.',
      fallen: l.map(({ nr, i }) => { const x = g.teile[nr], w = nur(x.w[i]); return x.neben && !i ? '' : i === x.v || x.starr.includes(i) ? `«${w}» gehört zum Verb. Suche das Wort, mit dem der Nebensatz beginnt.` : x.neben ? `«${w}» steht mitten im Nebensatz. Suche das Wort, mit dem er beginnt.` : `«${w}» gehört zum Hauptsatz. Suche zuerst den Nebensatz.` }) },
    hinweise: FINDEN_HINWEISE, schritte: () => findenKarten(g),
  }
})

/* ---------- 2. Welche Konjunktion passt? ---------- */
/** Was die Konjunktion sagt: Das Kind erfährt im Nebensatz … */
const SINN: Record<string, string> = { weil: 'den Grund', obwohl: 'was eigentlich nicht dazu passt', damit: 'das Ziel', ob: 'etwas, das noch offen ist', dass: 'was jemand weiss, sagt oder fühlt', wenn: 'wann oder in welchem Fall es geschieht', als: 'einen Moment von früher', bis: 'wie lange es dauert' }
/** Tipp zu einer Konjunktion, die nicht passt */
const PASST_NICHT: Record<string, string> = {
  weil: '«weil» nennt einen Grund. Ist der Nebensatz hier wirklich der Grund?', obwohl: '«obwohl» verbindet zwei Dinge, die man so nicht erwartet. Überrascht dich das hier?', damit: '«damit» nennt ein Ziel. Will hier jemand dieses Ziel erreichen?', ob: '«ob» zeigt: Eine Frage ist noch offen. Ist das hier so?',
  dass: '«dass» steht nach Verben wie «wissen», «sagen» oder «sich freuen». Wird hier etwas gewusst, gesagt oder gefühlt?', wenn: '«wenn» nennt einen Fall, der eintreten kann, auch mehrmals. Passt das hier?', als: '«als» erzählt von einem einzigen Moment, der vorbei ist. Passt das hier?', bis: '«bis» sagt, wie lange etwas dauert. Passt das hier?',
}
/** Diese Wörter leiten keinen Nebensatz ein, oder es sind Fragewörter */
const ANDERE: Record<string, string> = Object.fromEntries([
  ...['denn', 'aber', 'und', 'oder', 'sondern', 'doch', 'darum', 'deshalb', 'trotzdem', 'dann', 'also'].map((w) => [w, `Nach «${w}» steht die Personalform nicht am Schluss. Hier steht sie aber am Schluss.`]),
  ...['warum', 'wann', 'wo', 'wie', 'wer', 'was', 'wieso', 'weshalb'].map((w) => [w, `«${w}» ist ein Fragewort. Gesucht ist eine Konjunktion.`]), ['das', 'Hier passt kein Artikel und kein Pronomen. Gesucht ist eine Konjunktion.'],
])
/** Hauptsatz | Nebensatz ohne Konjunktion | richtige Konjunktionen, die übliche zuerst | falsche. Schwer steht ein Satz davor, der zeigt, was gemeint ist */
const PASST = [`
wir *bleiben drinnen|es *stürmt|weil|obwohl damit ob
Tim *friert sehr|er eine dicke Jacke *trägt|obwohl|damit ob dass
Lea *übt jeden Tag|sie das Rennen *gewinnt|damit|ob als dass
Papa *fragt mich|ich Hunger *habe|ob|obwohl damit bis
ich *weiss schon lange|du gern Ski *fährst|dass|damit bis obwohl
wir *warten vor der Tür|Oma den Schlüssel *bringt|bis|ob dass als
Ben *schlief schon|der Vater nach Hause *kam|als|ob damit dass
ich *nehme den Schirm|es stark *regnet|wenn|ob obwohl damit
Nina *weint laut|sie ihren Ball ~verloren *hat|weil|damit ob bis
Opa *geht zu Fuss|er ein Auto *hat|obwohl|damit ob dass
Mama *schliesst leise die Tür|das Baby nicht *erwacht|damit|ob als bis
Sara *weiss nicht|der Laden heute offen *ist|ob|damit bis als
ich *hoffe sehr|du bald gesund *bist|dass|ob obwohl als
die Kinder *spielen draussen|es dunkel *wird|bis|ob dass damit
es *war noch Nacht|der Wecker *klingelte|als|ob dass damit
der Hund *bellt laut|jemand an der Tür *klingelt|wenn|ob dass damit
Noah *trinkt viel Wasser|es heute heiss *ist|weil|ob damit als
Emma *trägt keinen Helm|die Strasse gefährlich *ist|obwohl|damit ob als
ich *schreibe alles ~auf|ich nichts *vergesse|damit|ob als bis
Ali *möchte ~wissen|alle Fenster zu *sind|ob|obwohl als bis
Oma *freut sich|wir heute zu ihr *kommen|dass|ob bis damit
ich *rühre den Teig|er keine Klumpen mehr *hat|bis|ob dass als
ich *erschrak sehr|plötzlich das Licht *ausging|als|ob damit bis
wir *baden im See|die Sonne *scheint|wenn|ob damit dass`, `
Tim *geht ~schwimmen|das Wasser eiskalt *ist|obwohl wenn|damit ob
Lea *bleibt im Bett|sie hohes Fieber *hat|weil wenn da solange|damit ob
Papa *wartet so lange|der letzte Zug *kommt|bis|ob damit
ich *frage mich|es auf dem Mond Wasser *gibt|ob|obwohl damit
Oma *spricht lauter|Opa sie besser *versteht|damit bis|obwohl ob
Nina *war fünf Jahre alt|ihr Bruder zur Welt *kam|als|damit ob
der Arzt *sagt mir|ich viel Wasser ~trinken *soll|dass|damit ob
Mama *holt uns|das Essen fertig *ist|wenn weil sobald da falls|ob dass
das Kind *lacht schon wieder|sein Knie noch *blutet|obwohl während|damit ob
die Katze *miaut vor dem Kühlschrank|sie Hunger *hat|weil wenn da sobald|ob obwohl
wir *sparen Geld|wir im Sommer ans Meer ~fahren *können|damit bis sodass|ob obwohl
ich *weiss nicht|mein Schlüssel im Auto *liegt|ob|damit bis
wir *rannten ins Haus|der erste Blitz *kam|als weil bis bevor nachdem da sobald|ob damit
Emma *glaubt fest|ihre Mannschaft *gewinnt|dass|ob damit
du *darfst ~mitkommen|du dich *beeilst|wenn falls sobald weil sofern|ob obwohl
Ben *steigt auf die Leiter|er den Ast *erreicht|damit bis|ob obwohl
der Bauer *arbeitet noch|es schon dunkel *ist|obwohl wenn während|damit ob
Sara *sucht so lange|sie den Ring *findet|bis|ob damit
der Bus *hält hier nur|jemand den Knopf *drückt|wenn weil falls sofern sobald|ob dass
niemand *hörte etwas|der Dieb ins Haus *schlich|als obwohl weil während da bevor nachdem|damit ob
Ali *bekommt eine Brille|er schlecht *sieht|weil wenn falls da|ob obwohl
die Lehrerin *hofft sehr|alle das Lied ~singen *können|dass|ob damit
Noah *will ~wissen|der Brief schon da *ist|ob|obwohl damit
Lara *schreibt sich den Termin ~auf|sie ihn nicht *vergisst|damit|ob obwohl`, `
Kommt Tim?|ich *weiss nicht|Tim *kommt|ob|dass weil
Tim kommt ganz sicher.|ich *weiss|Tim *kommt|dass|ob damit
Im Winter liegt oft Schnee.|wir *fahren jedes Mal Ski|Schnee *liegt|wenn sobald weil falls da solange|als ob
Gestern kam ein Sturm.|wir *sassen gerade im Auto|der Sturm *kam|als|wenn ob
Lea will Pilotin werden.|sie *lernt viel|sie Pilotin ~werden *kann|damit bis|obwohl ob
Das Licht ist aus. Ist jemand zu Hause?|Mia *fragt sich|jemand zu Hause *ist|ob|dass obwohl
Einmal war ich in Paris.|ich *war acht Jahre alt|ich in Paris *war|als|wenn ob
Ben hatte keine Zeit zum Üben.|er *gewann das Spiel|er nie ~geübt *hatte|obwohl|weil damit
Der Regen kam zum Fenster herein.|der Boden *war nass|das Fenster offen *stand|weil da als|obwohl damit
Ist das Eis dick genug?|der Vater *fragt den Förster|das Eis dick genug *ist|ob|dass obwohl
Der Förster hat das Eis geprüft.|er *ist sicher|das Eis *hält|dass|ob damit
Oma liest mir jeden Abend vor.|ich *werde jedes Mal müde|Oma *vorliest|wenn weil sobald während da|als ob
Einmal fiel der Strom aus.|wir *waren gerade im Lift|der Strom *ausfiel|als|wenn ob
Das Baby soll schlafen.|Papa *spricht leise|das Baby schlafen *kann|damit|ob obwohl
Opa kennt jedes Handy.|er *hat selber keines|er jedes Handy *kennt|obwohl|damit weil
Gewinnen wir morgen?|niemand *weiss|wir morgen *gewinnen|ob|dass weil
Wir haben gewonnen!|alle *freuen sich|wir ~gewonnen *haben|dass weil da|ob damit
Der Hund soll nicht weglaufen.|Nina *bindet ihn ~fest|er nicht *wegläuft|damit sodass|ob obwohl
Der Film ist um neun Uhr fertig.|ich *bleibe so lange wach|der Film fertig *ist|bis|ob damit
Vor zwei Jahren zog Ali nach Bern.|er *kannte dort niemanden|er nach Bern *zog|als bevor|wenn ob
Emma hat Angst im Dunkeln.|sie *geht allein in den Keller|sie Angst *hat|obwohl|damit ob
Vielleicht regnet es am Samstag.|wir *spielen dann drinnen|es am Samstag *regnet|wenn falls sofern|als ob
Die Suppe ist noch zu heiss.|wir *essen erst dann|sie kälter *ist|wenn sobald|als ob
Hat Sara den Brief bekommen?|ich *frage sie|sie den Brief ~bekommen *hat|ob|dass als`]
const PASST_HINWEISE: Roh['hinweise'] = ['Lies beide Teile. Wie hängen sie zusammen?', 'Ein Grund, ein Ziel, etwas Unerwartetes, eine offene Frage oder eine Zeit: Überlege zuerst, was der Nebensatz sagt. Dann suchst du die Konjunktion dazu.', 'Ein Beispiel: «Ich trage Stiefel, □ der Weg nass ist.» Der nasse Weg ist der Grund. Also passt «weil».']
function passt(s: Schwierigkeit): Roh[] {
  return zeilen(PASST[s - 1]).map((t): Roh => {
    const f = t.split('|'), davor = s === 3 ? f.shift()! : '', [h, n, gutT, schlechtT] = f, gut = gutT.split(' '), schlecht = schlechtT.split(' '), k = gut[0]
    const g = liesGefuege(`${h}|${k} ${n}`), haupt = gross(liesTeilsatz(h).text), neben = liesTeilsatz(n).text, mit = (w: string) => `${haupt}, ${w} ${neben}.`, sagt = `«${k}» passt: Der Nebensatz sagt, `
    const weg = { weil: 'warum es so ist.', obwohl: 'was eigentlich nicht dazu passt.', damit: 'was das Ziel ist.', ob: 'was noch offen ist.', dass: 'was jemand weiss, sagt oder fühlt.', wenn: 'wann oder in welchem Fall es geschieht.', als: 'in welchem Moment es geschah.', bis: 'wie lange es dauert.' }[k]!
    const roh = { art: `p${s}`, weg: sagt + weg, hinweise: PASST_HINWEISE, schritte: () => passtKarten(g, k, schlecht, davor) }
    const frage = s === 1 ? `«${mit('□')}» Welche Konjunktion passt?` : 'Welche Konjunktion passt? Schreibe sie in die Lücke.'
    if (s === 1) return { ...roh, frage, wahl: [k, ...schlecht].map((w) => ({ text: w, feedback: PASST_NICHT[w] })) }
    const tipps = Object.fromEntries(Object.entries({ ...ANDERE, ...PASST_NICHT }).map(([w, x]) => [wortSchluessel(w), x]))
    return { ...roh, frage, spiel: { art: 'sFall', satz: `${davor ? `${davor}\n` : ''}${mit('□')}`, grund: [''], ohneGrund: true, richtig: [k], mehr: [gut.slice(1)], verb: [tipps], eigen: ['Das passt hier nicht. Lies beide Teile laut: Wie hängen sie zusammen?'] } }
  })
}
/** Zuerst der Sinn, dann das Wort: Es erscheint in der leeren Karte */
function passtKarten(g: Gefuege, k: string, schlecht: string[], davor: string): ErkKarte[] {
  /* «wenn» und «als» sagen beide, wann etwas geschieht */
  const andere = [...new Set([...schlecht.filter((w) => !(k === 'als' && w === 'wenn') && !(k === 'wenn' && w === 'als')), 'damit', 'ob'])].filter((w) => w !== k).slice(0, 2)
  const komma = /^w/.test(SINN[k]) ? ',' : ''
  const leer: Partial<TeilsatzStand> = { verben: [0, 1], auf: [1], luecke: 1 }, mit = { ...leer, namen: { 0: HAUPT, 1: NEBEN } as const }, pr = [k, ...andere]
  return [
    wahlKarte('Was sagt der Nebensatz?', `${davor ? `«${davor}» ` : ''}Lies beide Teile. Was erfährst du im zweiten Teil?`, satzBild(g, leer, mit), pr.map((w) => SINN[w]).sort(), SINN[k], 'Lies den Hauptsatz. Was möchtest du danach wissen? Darauf antwortet der Nebensatz.', `Du erfährst${komma} ${SINN[k]}.`),
    wahlKarte('Die Konjunktion', `Du erfährst${komma} ${SINN[k]}. Welche Konjunktion passt dazu?`, satzBild(g, mit, { ...mit, luecke: undefined, konj: [1] }), [...pr].sort(), k, 'Setze jedes Wort ein und lies den ganzen Satz laut.', `«${k}» passt in die Lücke.`),
  ]
}

/* ---------- 3. Zwei Sätze verbinden ---------- */
/** Hauptsatz | Konjunktion | zweiter Satz | weitere richtige Reihenfolgen. «_» hält Satzglieder zusammen */
const VERBINDEN = [`
ich *lache laut|weil|der_Witz *ist lustig
wir *bleiben zu_Hause|wenn|es *regnet stark
Tim *trägt keine_Mütze|obwohl|es *ist kalt
ich *finde es schön|dass|du *hilfst mir
die_Katze *sitzt am_Fenster|bis|Mia *kommt nach_Hause
Papa *kauft ein_Brot|weil|wir *haben Hunger
der_Hund *bellt laut|wenn|er *hört ein_Geräusch
Nina *fährt heute Velo|obwohl|sie *ist müde
Opa *liest ohne_Brille|obwohl|die_Schrift *ist klein
wir *sind froh|dass|du *bist gesund
Ben *geht zum_Arzt|weil|sein_Ohr *ist rot
das_Baby *schreit laut|bis|es *bekommt Milch
Oma *öffnet das_Fenster|damit|die_Luft *wird frisch
Emma *spart Geld|damit|sie *bekommt ein_Velo
die_Kinder *gehen ins_Haus|weil|der_Wind *ist kalt
Noah *macht Licht|wenn|das_Zimmer *ist dunkel
der_Fuchs *wartet im_Wald|bis|die_Nacht *ist da
Sara *trägt Handschuhe|weil|ihre_Hände *sind kalt
Ali *isst den_Apfel|obwohl|er *schmeckt sauer
Lara *braucht ein_Pflaster|weil|ihr_Knie *blutet stark
der_Bus *wartet kurz|damit|alle *finden Platz
Mama *ist stolz|dass|ich *spiele Flöte
die_Blumen *wachsen schnell|wenn|sie *haben Wasser
ich *stelle den_Wecker|damit|ich *bin pünktlich`, `
ich *warte hier|weil|der_Zug *hat Verspätung
Lea *trägt Stiefel|weil|der_Weg *ist nass
Tim *schläft nicht|obwohl|er *ist sehr_müde
wir *gehen baden|wenn|das_Wetter *ist schön
Papa *kocht viel|damit|das_Essen *reicht für_alle
Nina *jubelt laut|weil|sie *bekommt einen_Hund
die_Eule *bleibt wach|bis|der_Morgen *kommt endlich|endlich der Morgen kommt
ich *finde es toll|dass|du *spielst so_gut_Klavier
Ben *hat Angst|wenn|der_Hund *knurrt böse
Oma *lacht|obwohl|ihr_Zahn *schmerzt seit_gestern|seit gestern ihr Zahn schmerzt
wir *reden leise|damit|niemand *hört uns|uns niemand hört
der_Käse *stinkt|weil|er *ist sehr_alt
Sara *bleibt im_Wasser|bis|ihre_Lippen *werden blau
Opa *ist traurig|dass|sein_Freund *wohnt so_weit_weg
der_Vogel *singt|wenn|die_Sonne *scheint warm
Ali *rennt|obwohl|er *hat viel_Zeit
Mia *schüttelt den_Kopf|weil|sie *mag keinen_Fisch
ich *halte die_Leiter|damit|du *fällst nicht
Emma *hofft sehr|dass|der_Brief *kommt bald|bald der Brief kommt
das_Baby *weint|bis|Mama *singt ein_Lied
Noah *nimmt den_Lift|obwohl|das_Zimmer *liegt im_ersten_Stock
die_Klasse *klatscht|wenn|jemand *hat Geburtstag
der_Koch *weint|weil|er *schneidet viele_Zwiebeln
wir *bauen ein_Dach|damit|der_Igel *hat es trocken|es der Igel trocken hat`, `
Mia *freut sich|weil|sie *darf ~mitkommen
Tim *ist stolz|dass|er *hat den_ersten_Preis ~gewonnen
wir *gehen heim|wenn|wir *haben alles ~aufgeräumt
Lea *schwitzt|weil|sie *ist schnell ~gerannt
Papa *schleicht|damit|er *kann uns ~überraschen
ich *bleibe hier|bis|ich *habe das_Rätsel ~gelöst
Ben *lacht|obwohl|er *hat das_Spiel ~verloren
Oma *ist froh|dass|der_Arzt *konnte ihr ~helfen|ihr der Arzt helfen konnte
Nina *zittert|weil|sie *muss ein_Gedicht ~vortragen
der_Hund *jault|wenn|wir *wollen ohne_ihn ~gehen
Ali *spart Geld|damit|er *kann seiner_Schwester etwas ~schenken|er etwas seiner Schwester schenken kann
die_Kinder *warten|bis|die_Lehrerin *hat die_Tür ~geöffnet
Sara *ist müde|obwohl|sie *hat lange ~geschlafen
ich *weiss|dass|du *hast den_letzten_Keks ~gegessen
Opa *schimpft|weil|er *hat den_Bus ~verpasst
wir *üben jeden_Tag|damit|wir *können am_Fest ~auftreten
Emma *hilft mir|wenn|ich *kann eine_Aufgabe nicht ~lösen
Noah *friert|obwohl|er *hat zwei_Pullover ~angezogen
das_Publikum *klatscht|bis|die_Band *ist auf_die_Bühne ~gekommen
Mama *ist sicher|dass|sie *hat den_Herd ~ausgeschaltet
der_Dieb *flieht|weil|jemand *hat die_Polizei ~gerufen
Lara *darf ins_Kino|wenn|sie *hat ihr_Zimmer ~geputzt
ich *schreibe gross|damit|alle *können den_Text ~lesen
das_Velo *quietscht|obwohl|ich *habe es gestern ~geölt`]
const BAU_HINWEISE: Roh['hinweise'] = ['Suche im zweiten Satz die Personalform. Sie muss wandern.', 'Im Nebensatz steht die Personalform ganz am Schluss. Alle anderen Wörter behalten ihre Reihenfolge.', 'Ein Beispiel: «Der Hund hat Durst.» Mit «weil» heisst es: «… weil der Hund Durst hat.»']
/** Ein Satz in Stücken, die Personalform an zweiter Stelle */
interface Stuecke { l: string[]; v: string }
const stuecke = (t: string): Stuecke => { const x = liesTeilsatz(t); return { l: x.stellen, v: x.w[x.v] } }
const alsHaupt = ({ l }: Stuecke) => l.join(' ')
/** Dieselben Stücke mit der Personalform am Schluss */
const amSchluss = ({ l, v }: Stuecke) => [l[0], ...l.slice(2), v].join(' ')
function verbinden(s: Schwierigkeit): Roh[] {
  return zeilen(VERBINDEN[s - 1]).map((t): Roh => {
    const [ht, konj, nt, ...mehr] = t.split('|'), h = stuecke(ht), n = stuecke(nt), haupt = gross(alsHaupt(h)), neben = amSchluss(n)
    const roh = { art: `v${s}`, frage: `«${haupt}. ${gross(alsHaupt(n))}.» Verbinde die zwei Sätze mit «${konj}».`, weg: `«${n.v}» wandert an den Schluss: «${konj} ${neben}».`, hinweise: BAU_HINWEISE, schritte: () => [liesForm(n.l, 1), gleitKarte(n.l, konj)] }
    if (s > 1) return { ...roh, spiel: { art: 'sFall', satz: `${haupt}, ${konj}\n□`, grund: [''], ohneGrund: true, richtig: [neben], mehr: [mehr], umstellen: { vorn: `${haupt}, ${konj}`, verb: n.v, neben: true } } }
    return { ...roh, wahl: [{ text: `${haupt}, ${konj} ${neben}.`, feedback: '' },
      { text: `${haupt}, ${konj} ${alsHaupt(n)}.`, feedback: `Schau auf «${n.v}». Steht es dort, wo es im Nebensatz hingehört?` },
      { text: `${haupt}, ${konj} ${[n.v, n.l[0], ...n.l.slice(2)].join(' ')}.`, feedback: `Hier steht «${n.v}» gleich nach «${konj}». Kommt die Personalform im Nebensatz so früh?` },
      konj === 'weil' ? { text: `${gross(alsHaupt(n))}, ${konj} ${amSchluss(h)}.`, feedback: 'Dieser Satz sagt etwas anderes. Was ist hier der Grund, und was ist die Folge?' } : { text: `${gross(amSchluss(h))}, ${konj} ${neben}.`, feedback: `Prüfe auch den Hauptsatz: Steht «${h.v}» dort an zweiter Stelle?` }] }
  })
}

/* ---------- 4. Mias Nebensätze prüfen ---------- */
/** Mia lässt die Personalform dieser Nebensätze an der zweiten Stelle stehen */
const MIA_FALSCH = `
Tim *trinkt Tee|weil|er *hat Husten
wir *lachen oft|wenn|Opa *singt laut
Lea *geht hinaus|obwohl|es *ist neblig
ich *hoffe sehr|dass|du *kommst morgen
Papa *wartet dort|bis|der_Regen *ist vorbei
Oma *kocht Suppe|weil|Ben *ist krank
der_Hund *schläft tief|obwohl|die_Musik *spielt laut
ich *zünde eine_Kerze ~an|damit|es *wird hell
Nina *freut sich|dass|sie *hat Ferien
wir *essen draussen|wenn|die_Sonne *scheint warm
das_Kind *spielt weiter|bis|es *ist dunkel
Noah *zieht Socken ~an|weil|seine_Füsse *sind kalt
Sara *flüstert leise|damit|niemand *hört sie
der_Bär *brummt böse|wenn|er *sieht den_Jäger
Ali *kauft das_Spiel|obwohl|es *kostet viel
Mama *sagt oft|dass|Gemüse *ist gesund
Emma *hüpft herum|bis|ihr *wird schwindlig
ich *mag den_Winter|weil|es *schneit oft
der_Lehrer *spricht langsam|damit|alle *verstehen ihn
Lara *isst das_Eis|obwohl|ihr_Zahn *ist krank
die_Ziege *meckert laut|wenn|sie *will Futter
Opa *sucht so_lange|bis|er *findet die_Schere
ich *sehe sofort|dass|der_Tank *ist leer
die_Kuh *bleibt stehen|weil|das_Tor *ist zu`
/** Diese Sätze schreibt Mia richtig */
const MIA_RICHTIG = `
Ben *bleibt im_Bett|weil|sein_Bein *schmerzt stark
wir *spielen Karten|bis|der_Bus *ist da
ich *nehme eine_Lampe|damit|ich *sehe etwas
Lea *singt gern|obwohl|sie *trifft keinen_Ton
Papa *kommt sofort|wenn|du *brauchst ihn
Mia *merkt schnell|dass|etwas *ist falsch
der_Vogel *sitzt still|bis|die_Katze *ist weg
Tim *hilft Oma|weil|die_Tasche *ist schwer
die_Kinder *sind leise|damit|der_Igel *hat Ruhe
Nina *geht zur_Schule|obwohl|sie *hat Schnupfen
ich *werde nervös|wenn|der_Arzt *sagt nichts
Opa *findet es gut|dass|wir *lesen viel
Sara *rennt los|weil|der_Zug *wartet schon
das_Wasser *kocht lange|bis|die_Eier *sind hart
Noah *trägt einen_Helm|damit|sein_Kopf *ist geschützt
Emma *kauft Blumen|weil|ihre_Mutter *hat Geburtstag
der_Clown *lacht laut|obwohl|er *ist traurig
wir *grillieren im_Garten|wenn|das_Wetter *ist gut
Ali *glaubt fest|dass|sein_Team *ist besser
die_Bäuerin *ruft so_lange|bis|die_Hühner *sind da
ich *lerne Englisch|damit|ich *verstehe das_Lied
Lara *springt hinein|obwohl|der_See *ist tief
die_Lampe *blinkt rot|wenn|die_Batterie *ist leer
Oma *weiss genau|dass|ich *mag Schokolade`
/** Beginnt der erste Teil mit «*», steht der Nebensatz vorne */
const MIA_WOHIN = `
ich *trinke Wasser|weil|ich *habe Durst
*geht Papa zu_Fuss|wenn|das_Auto *ist kaputt
Lea *lacht|obwohl|der_Film *ist traurig
*klatschten alle laut|als|der_Zauberer *kam auf_die_Bühne
wir *schreien laut|damit|Opa *hört uns
*bleiben wir im_Wald|bis|die_Sonne *steht ganz_tief
Tim *merkt nicht|dass|sein_Schuh *ist offen
*ziehe ich Stiefel ~an|weil|der_Boden *ist voller_Schlamm
Nina *isst die_Suppe|obwohl|sie *hat keinen_Hunger
*schaut Ben Filme|wenn|er *hat am_Abend Zeit
der_Affe *kletterte weg|als|der_Wärter *öffnete das_Gitter
*spricht Mama leise|damit|das_Baby *schläft in_Ruhe
Sara *wartet im_Laden|bis|die_Verkäuferin *hat Zeit
*wundert alle|dass|der_Hund *kann ~tanzen
Noah *bekommt ein_Pflaster|weil|er *hat sich ~geschnitten
*badet Oma im_See|obwohl|das_Wasser *ist erst zwölf_Grad_warm
ich *rufe dich ~an|wenn|ich *bin am_Bahnhof
*brannte noch Licht|als|wir *kamen nach_Hause
Emma *übt den_Tanz|damit|jeder_Schritt *sitzt am_Fest
*spielen die_Kinder Verstecken|bis|die_Pause *ist zu_Ende
der_Bauer *hofft sehr|dass|es *regnet in_der_Nacht
*kommt Ali zu_spät|weil|sein_Velo *hat einen_Platten
Lara *kauft den_Hut|obwohl|er *kostet hundert_Franken
*hält der_Zug|wenn|jemand *zieht die_Notbremse`
/** Zweiteilige Verben. Abwechselnd steht die Personalform an der zweiten Stelle oder gleich vor dem anderen Verbteil */
const MIA_VERBESSERN = `
ich *komme später|weil|ich *muss noch ~aufräumen
Tim *ist froh|dass|er *hat den_Schlüssel ~gefunden
wir *warten|bis|der_Kuchen *ist im_Ofen ~aufgegangen
Lea *singt weiter|obwohl|alle *haben schon ~gegähnt|schon alle gegähnt haben
Papa *macht Platz|damit|die_Ambulanz *kann schnell ~durchfahren
der_Hund *winselt|wenn|er *muss allein ~bleiben
Nina *ist nass|weil|sie *ist in_den_Bach ~gefallen
ich *hoffe|dass|wir *dürfen lange ~aufbleiben
Ben *bleibt ruhig|obwohl|eine_Wespe *hat ihn ~gestochen|ihn eine Wespe gestochen hat
Oma *liest vor|bis|die_Kinder *sind im_Bett ~eingeschlafen
Sara *lernt Wörter|damit|sie *kann mit_Pablo ~reden
wir *feiern|wenn|Mama *hat die_Prüfung ~bestanden
Noah *weint|weil|jemand *hat sein_Velo ~gestohlen
ich *sehe|dass|du *hast neue_Schuhe ~gekauft
Ali *geht hinaus|obwohl|er *sollte zuerst ~lernen
der_Koch *rührt|bis|der_Zucker *hat sich ~aufgelöst|sich der Zucker aufgelöst hat
Emma *steht auf_dem_Stuhl|damit|sie *kann den_Umzug ~sehen
Opa *staunt|wenn|ich *kann schwierige_Rätsel ~lösen
Lara *hinkt|weil|sie *hat gestern Fussball ~gespielt
die_Polizei *weiss|dass|der_Dieb *ist durch_den_Keller ~geflohen
der_Bub *friert|obwohl|er *hat heissen_Tee ~getrunken
die_Katze *miaut|bis|wir *haben ihr Futter ~gegeben
wir *stehen früh ~auf|damit|wir *können den_Sonnenaufgang ~sehen
das_Kind *lacht|wenn|der_Vater *will ernst ~schauen`
const MIA_HINWEISE: Roh['hinweise'] = ['Lies nur den Nebensatz, also den Teil ab der Konjunktion.', 'Im Nebensatz steht die Personalform ganz am Schluss, sogar nach allen anderen Teilen des Verbs.', 'Ein Beispiel: Falsch ist «weil der Hund hat Durst». Richtig ist «weil der Hund Durst hat».']
/** Mias Nebensatz, und wohin die Personalform gleitet. platz: Dort steht sie bei Mia in den Stücken */
function miaKarten(konj: string, { l, v }: Stuecke, platz = 1): ErkKarte[] {
  const ohne = [l[0], ...l.slice(2)], mia = [...ohne.slice(0, platz), v, ...ohne.slice(platz)], teile = [konj, ...mia], nr = platz + 1, folge = teile.map((_, i) => i), nach = [...folge.filter((i) => i !== nr), nr]
  const bild = (vor: { folge: number[]; verb?: boolean }, danach: { folge: number[]; verb?: boolean }): ErkBild => ({ art: 'glieder', teile, verb: [nr], vor, nach: danach, schluss: '', klein: true })
  const form = liesForm(mia, platz), text = teile.join(' ')
  return [{ ...form, auftrag: `Mia schreibt: «${text}». Welches Wort ist die Personalform?`, bild: bild({ folge }, { folge, verb: true }) },
    wahlKarte('Der richtige Platz', `Wohin gehört «${v}» in diesem Nebensatz?`, bild({ folge, verb: true }, { folge: nach, verb: true }), [`gleich nach «${konj}»`, `nach «${l[0]}»`, 'an den Schluss'], 'an den Schluss', `Sprich den Nebensatz laut. Lass «${v}» zuerst weg und lies bis zum letzten Wort.`, `«${v}» gleitet an den Schluss. Jetzt stimmt Mias Nebensatz.`)]
}
const teilt = (t: string) => { const [h, konj, n, ...mehr] = t.split('|'); return { h: stuecke(h), konj, n: stuecke(n), mehr } }
function mia(s: Schwierigkeit): Roh[] {
  if (s === 1) {
    const gut = zeilen(MIA_RICHTIG).map(teilt)
    return zeilen(MIA_FALSCH).map(teilt).map(({ h, konj, n }, i): Roh => ({
      art: 'm1', frage: 'In welchem von Mias Sätzen steht die Personalform am falschen Ort?', weg: `Richtig heisst es: «${konj} ${amSchluss(n)}».`,
      wahl: [{ text: `${gross(alsHaupt(h))}, ${konj} ${alsHaupt(n)}.`, feedback: '' }, ...[0, 7, 15].map((d) => gut[(i + d) % 24]).map((x) => ({ text: `${gross(alsHaupt(x.h))}, ${x.konj} ${amSchluss(x.n)}.`, feedback: `Hier stimmt alles: «${x.n.v}» steht am Schluss des Nebensatzes.` }))],
      hinweise: MIA_HINWEISE, schritte: () => miaKarten(konj, n),
    }))
  }
  if (s === 2) return zeilen(MIA_WOHIN).map((t): Roh => {
    const [ht, konj, nt] = t.split('|'), h = liesTeilsatz(ht), n = stuecke(nt), vorne = h.v === 0, hw = h.w, nw = [konj, ...alsHaupt(n).split(' ')], teile = vorne ? [nw, hw] : [hw, nw]
    const alle = teile.flatMap((w, nr) => w.map((x, i) => ({ x, neben: (nr === 0) === vorne, ende: i === w.length - 1, t: `${nr || i ? x : gross(x)}${i === w.length - 1 ? (nr ? '.' : ',') : ''}` })))
    const spiel: SpracheSpiel = { art: 'sSatz', woerter: alle.map((w) => w.t), farben: [4], richtig: alle.map((w) => (w.neben && w.ende ? '4' : '')), fehlt: '',
      fallen: alle.map((w) => (w.neben && w.ende ? '' : !w.neben ? `«${w.x}» gehört zum Hauptsatz. «${n.v}» muss im Nebensatz bleiben.` : w.x === n.v ? `«${n.v}» muss wandern. Hinter welches andere Wort gehört es?` : `Nach «${w.x}» kommt in diesem Teil noch mehr. Wo hört der Nebensatz auf?`)) }
    return { art: vorne ? 'm2v' : 'm2h', frage: `Mia hat «${n.v}» an den falschen Ort geschrieben. Nach welchem Wort muss «${n.v}» stehen? Tippe es an.`, weg: `Richtig heisst es: «${konj} ${amSchluss(n)}». Die Personalform steht am Schluss des Nebensatzes.`, spiel, hinweise: MIA_HINWEISE, schritte: () => miaKarten(konj, n) }
  })
  return zeilen(MIA_VERBESSERN).map(teilt).map(({ h, konj, n, mehr }, i): Roh => {
    const haupt = gross(alsHaupt(h)), platz = i % 2 ? n.l.length - 2 : 1, ohne = [n.l[0], ...n.l.slice(2)]
    return {
      art: i % 2 ? 'm3b' : 'm3a', frage: `Mia schreibt: «${haupt}, ${konj} ${[...ohne.slice(0, platz), n.v, ...ohne.slice(platz)].join(' ')}.» Verbessere den Nebensatz.`, weg: `«${n.v}» steht im Nebensatz ganz am Schluss: «${konj} ${amSchluss(n)}».`,
      spiel: { art: 'sFall', satz: `${haupt}, ${konj}\n□`, grund: [''], ohneGrund: true, richtig: [amSchluss(n)], mehr: [mehr], umstellen: { vorn: `${haupt}, ${konj}`, verb: n.v, neben: true } },
      hinweise: MIA_HINWEISE, schritte: () => miaKarten(konj, n, platz),
    }
  })
}

export const ERZEUGER2: Record<string, (s: Schwierigkeit) => Roh[]> = { 'nebensatz2-konjunktion': finden, 'nebensatz2-passt': passt, 'nebensatz2-verbinden': verbinden, 'nebensatz2-mia': mia }
export const NAMEN2: Record<string, string> = { 'nebensatz2-konjunktion': 'Konjunktionen antippen', 'nebensatz2-passt': 'Welche Konjunktion passt?', 'nebensatz2-verbinden': 'Zwei Sätze verbinden', 'nebensatz2-mia': 'Mias Nebensätze prüfen' }
