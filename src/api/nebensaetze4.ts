/* Thema «Haupt- und Nebensätze» (d11), Level 4: Hauptsätze verbinden, mit «und, aber, oder, denn, sondern», nur mit einem Komma und mit «deshalb, trotzdem, dann».
   Wie die Sätze geschrieben sind: siehe nebensatzSatz.ts. */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte, GliederStand, TeilsatzStand } from './erklaerungKarte'
import { wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { gleitKarte, HAUPT, liesForm, liesGefuege, liesTeilsatz, NEBEN, nur, pfKarte, satzBild, type Gefuege } from './nebensatzSatz'
import { ohneKomma, subjektVorne, verbZuletzt, waehle } from './nebensaetze3'

/** Stücke eines Hauptsatzes: Subjekt, Personalform, Rest */
const stuecke = (t: string) => liesTeilsatz(t).stellen
/** Als Nebensatz: Die Personalform geht an den Schluss */
const alsNeben = ([wer, v, ...rest]: string[]) => [wer, ...rest, v]
/** So wird aus Stücken wieder ein geschriebener Teilsatz mit markierter Personalform */
const markiert = (l: string[], v: string) => l.map((x) => (x === v ? `*${x}` : x)).join(' ')
const ORTE = ['an zweiter Stelle', 'am Schluss']
/** Wo steht die Personalform nach dem verbindenden Wort? Danach erscheinen die Namen. luecke: Das Wort fehlt noch */
function ortKarte(g: Gefuege, luecke = false): ErkKarte {
  const x = g.teile[1], k = x.w[0], vor: Partial<TeilsatzStand> = { verben: [0, 1], auf: [1], ...(luecke ? { luecke: 1 } : { konj: [1] }) }, nach = { ...vor, namen: { 0: HAUPT, 1: x.neben ? NEBEN : HAUPT } as TeilsatzStand['namen'] }
  return wahlKarte(luecke ? 'Der Teil nach der Lücke' : `Nach «${k}»`, luecke ? 'Wo steht die Personalform nach der Lücke?' : `Wo steht die Personalform nach «${k}»?`, satzBild(g, vor, nach), ORTE, ORTE[Number(x.neben)],
    `Lies den Teil ohne ${luecke ? 'die Lücke' : `«${k}»`}. Kommt nach «${x.w[x.v]}» noch etwas?`, x.neben ? `«${x.w[x.v]}» steht am Schluss. Es ist ein Nebensatz.` : `«${x.w[x.v]}» steht an zweiter Stelle.${luecke ? '' : ` «${k}» zählt nicht mit.`} Es ist ein Hauptsatz.`)
}

/* ---------- 1. Welches Wort passt? ---------- */
/** Hauptsatz | Wort (dahinter andere, die auch passen) | Hauptsatz. «entweder» macht klar, dass nur «oder» passt */
const WORT = [`
es *ist spät|aber|ich *bin noch nicht müde
Lea *trägt eine Mütze|denn|es *ist kalt
entweder *regnet es morgen|oder|es *schneit
Ben *spielt nicht Geige|sondern|er *spielt Trommel
Oma *giesst die Blumen|und|Opa *mäht den Rasen
Tim *hat einen Schirm|aber|er *wird trotzdem nass
der Hund *bellt|denn|jemand *klingelt
entweder *kommst du mit|oder|du *bleibst hier
das Buch *ist nicht neu|sondern|es *ist sehr alt
Mia *singt|und|Ali *spielt Gitarre
das Auto *ist alt|aber|es *fährt noch gut
wir *gehen heim|denn|es *wird dunkel
entweder *nehmen wir den Zug|oder|wir *fahren mit dem Auto
Nina *kommt nicht am Montag|sondern|sie *kommt am Dienstag
die Sonne *scheint|und|die Vögel *singen
Sara *hat viel ~geübt|aber|sie *macht noch Fehler
Papa *lacht|denn|der Witz *ist gut
die Suppe *ist nicht heiss|sondern|sie *ist eiskalt
es *donnert|und|der Wind *heult
der Koffer *ist klein|aber|er *ist sehr schwer
Noah *trinkt viel Wasser|denn|er *hat Durst
Emma *hat Höhenangst|aber|sie *klettert auf den Baum
entweder *liegt der Schlüssel im Auto|oder|ich *habe ihn ~verloren
Lara *malt ein Bild|und|ihr Bruder *liest`, `
Nico *geht nicht zu Fuss|sondern denn|er *nimmt das Velo
ich *suche meinen Schlüssel|aber doch jedoch und|ich *finde ihn nicht
wir *nehmen den Schirm ~mit|denn|es *regnet draussen
entweder *holt Papa uns ~ab|oder|wir *gehen zu Fuss
Mia *deckt den Tisch|und aber|Ben *holt das Brot
der Ring *ist nicht aus Gold|sondern denn|er *ist aus Blech
das Wasser *ist kalt|aber doch jedoch und|Lea *badet trotzdem
der Bauer *freut sich|denn|die Ernte *ist gut
Tim *fährt nicht nach Bern|sondern denn|er *fährt nach Basel
der Turm *ist alt|aber doch jedoch und|er *steht noch fest
entweder *schläft Opa|oder|er *hört das Telefon nicht
Ali *hat Bauchweh|denn|er *hat zu viel ~gegessen
die Katze *liegt nicht im Korb|sondern denn|sie *schläft auf dem Bett
Sara *klopft an die Tür|aber doch jedoch und|niemand *öffnet
wir *müssen leise ~sein|denn|das Baby *schläft
die Kinder *singen|und aber|Nina *spielt dazu Flöte
Emma *wollte mich ~anrufen|aber doch jedoch|ihr Akku *war leer
entweder *ist der Bus zu früh|oder|meine Uhr *geht falsch
Noah *bleibt zu Hause|denn|er *hat Fieber
das *ist kein Wolf|sondern denn|es *ist ein Hund
Lara *isst keine Wurst|denn|sie *mag kein Fleisch
der Zug *ist voll|aber doch jedoch|wir *finden zwei Plätze
Oma *liest ohne Brille|denn|sie *sieht noch sehr gut
entweder *lügt der Zeuge|oder|er *hat sich ~geirrt`]
/** Abwechselnd ein Grund (denn, weil) und etwas Unerwartetes (aber, obwohl). Zuerst steht der Satz mit «denn» oder «aber» */
const ZWEI = `
wir *bleiben hier|es *regnet stark
Tim *ist müde|er *spielt weiter
Lea *trinkt viel|sie *hat Durst
es *regnet stark|wir *spielen draussen
der_Hund *knurrt|er *hat Angst
Mia *hat Fieber|sie *geht zur_Schule
Ben *jubelt|er *hat den_Preis ~gewonnen
das_Wasser *ist kalt|Noah *badet im_Fluss
ich *trage Stiefel|der_Weg *ist nass
Opa *hat Knieschmerzen|er *steigt auf_den_Berg
Nina *weint|ihr_Fisch *ist krank
der_Kuchen *ist verbrannt|alle *essen ein_Stück
wir *flüstern|das_Baby *schläft nebenan
Emma *hat wenig_Zeit|sie *hilft ihrem_Bruder
Papa *schwitzt|der_Koffer *ist schwer
die_Schuhe *sind teuer|Lara *kauft zwei_Paar
Oma *lacht|Rex *trägt einen_Hut
das_Velo *ist alt|es *fährt schnell
Ali *kommt zu_spät|er *hat den_Bus ~verpasst
es *ist spät|die_Kinder *spielen draussen
die_Kinder *frieren|das_Feuer *brennt nicht
der_Löwe *ist satt|er *jagt das_Zebra
Sara *übt viel|sie *will ~gewinnen
Ben *hat Angst|er *klettert auf_den_Baum`
const SINN: Record<string, string> = { und: 'einfach noch etwas dazu', aber: 'etwas, das man nicht erwartet', oder: 'eine andere Möglichkeit', denn: 'einen Grund', sondern: 'das, was stattdessen stimmt' }
const NICHT: Record<string, string> = {
  und: '«und» reiht nur auf. Kommt hier einfach noch etwas dazu?', aber: '«aber» zeigt einen Gegensatz. Ist der zweite Satz hier unerwartet?', oder: '«oder» stellt zwei Dinge zur Wahl. Muss man sich hier entscheiden?',
  denn: '«denn» sagt, warum etwas so ist. Erklärt der zweite Satz den ersten?', sondern: '«sondern» verbessert etwas Verneintes. Steht im ersten Satz ein Wort wie «nicht»?',
}
const NEBENWORT = (w: string) => `«${w}» leitet einen Nebensatz ein. Steht die Personalform nach der Lücke am Schluss?`
const HAUPTWORT = (w: string) => `Nach «${w}» kommt ein Hauptsatz. Steht die Personalform nach der Lücke an zweiter Stelle?`
const VOR_VERB = (w: string) => `Nach «${w}» kommt sofort die Personalform. Ist das hier so?`
const WORT_HINWEISE: Roh['hinweise'] = ['Lies beide Sätze. Wie hängen sie zusammen?', '«und» reiht auf, «aber» zeigt einen Gegensatz, «oder» stellt zur Wahl, «denn» nennt einen Grund, «sondern» verbessert etwas nach «nicht» oder «kein».', 'Setze jedes Wort ein und lies laut. Ein Beispiel: «Ich friere, denn es ist kalt.» Die Kälte ist der Grund.']
const ZWEI_HINWEISE: Roh['hinweise'] = ['Schau nach jeder Lücke: Wo steht die Personalform?', 'Steht die Personalform an zweiter Stelle, folgt ein Hauptsatz. Steht sie am Schluss, folgt ein Nebensatz. Dazu gehören verschiedene Wörter.', 'Überlege den Sinn: Ist es ein Grund oder etwas Unerwartetes? Für beides gibt es ein Wort vor dem Hauptsatz und eines vor dem Nebensatz.']
const tippListe = (l: string[], tipp: (w: string) => string) => l.map((w): [string, string] => [wortSchluessel(w), tipp(w)])
const UNTER = ['weil', 'da', 'obwohl', 'obschon', 'wenn', 'als', 'dass', 'ob', 'damit', 'bis', 'bevor', 'nachdem', 'sobald', 'falls', 'während'], ADVERB = ['deshalb', 'darum', 'deswegen', 'daher', 'trotzdem', 'dann', 'also', 'sonst']
function wort(s: Schwierigkeit): Roh[] {
  if (s === 3) return zwei()
  return zeilen(WORT[s - 1]).map((t): Roh => {
    const [a, gutT, b] = t.split('|'), [k, ...auch] = gutT.split(' '), g = liesGefuege(`${a}|${k} ${b}`), satz = `${gross(g.teile[0].text)}, □ ${liesTeilsatz(b).text}.`
    const schlecht = { und: ['oder', 'denn', 'sondern'], aber: ['denn', 'oder', 'sondern'], oder: ['aber', 'denn', 'sondern'], denn: ['aber', 'oder', 'sondern'], sondern: ['oder', 'und', 'aber'] }[k]!
    const roh = { art: `w${s}`, weg: `«${k}» passt: Der zweite Satz sagt ${SINN[k]}.`, hinweise: WORT_HINWEISE, schritte: () => wortKarten(g, k) }
    if (s === 1) return { ...roh, frage: `«${satz}» Welches Wort passt?`, wahl: [k, ...schlecht].map((w) => ({ text: w, feedback: w === k ? '' : k === 'sondern' && w === 'aber' ? 'Im ersten Satz steht «nicht». Sagt der zweite, was stattdessen stimmt? Dafür gibt es ein eigenes Wort.' : NICHT[w] })) }
    return { ...roh, frage: 'Welches Wort passt? Schreibe es in die Lücke.', spiel: { art: 'sFall', satz, grund: [''], ohneGrund: true, richtig: [k], mehr: [auch], verb: [Object.fromEntries([...tippListe(UNTER, NEBENWORT), ...tippListe(ADVERB, VOR_VERB), ...Object.entries(NICHT)])], eigen: ['Das passt hier nicht. Lies beide Sätze laut: Wie hängen sie zusammen?'] } }
  })
}
function wortKarten(g: Gefuege, k: string): ErkKarte[] {
  const andere = Object.keys(SINN).filter((w) => w !== k && !(k === 'und' && w === 'aber') && !(k === 'aber' && w === 'und') && !(k === 'sondern' && (w === 'denn' || w === 'aber'))).slice(-2), pr = [k, ...andere]
  const leer: Partial<TeilsatzStand> = { verben: [0, 1], auf: [1], luecke: 1 }, mit = { ...leer, namen: { 0: HAUPT, 1: HAUPT } as TeilsatzStand['namen'] }
  return [
    wahlKarte('Was sagt der zweite Satz?', 'Lies beide Hauptsätze. Was sagt der zweite?', satzBild(g, leer, mit), pr.map((w) => SINN[w]).sort(), SINN[k], 'Lies zuerst nur den ersten Satz. Was kommt mit dem zweiten dazu?', `Der zweite Satz sagt ${SINN[k]}.`),
    wahlKarte('Das passende Wort', `Der zweite Satz sagt ${SINN[k]}. Welches Wort passt dazu?`, satzBild(g, mit, { ...mit, luecke: undefined, konj: [1] }), [...pr].sort(), k, 'Setze jedes Wort ein und lies den ganzen Satz laut.', `«${k}» verbindet die zwei Hauptsätze.`),
  ]
}
/** Zwei Sätze mit demselben Sinn: einmal folgt ein Hauptsatz, einmal ein Nebensatz */
function zwei(): Roh[] {
  return zeilen(ZWEI).map((t, i): Roh => {
    const [a, b] = t.split('|').map(stuecke), grund = i % 2 === 0, [h, n] = grund ? ['denn', 'weil'] : ['aber', 'obwohl']
    /* «Tim ist müde, aber er spielt weiter» wird zu «Tim spielt weiter, obwohl er müde ist» */
    const tausch = !grund && /^(er|sie|es)$/.test(b[0]), a2 = grund ? a : [tausch ? a[0] : b[0], ...b.slice(1)], b2 = grund ? b : [tausch ? b[0] : a[0], ...a.slice(1)]
    const mitHaupt = liesGefuege(`${markiert(a, a[1])}|${h} ${markiert(b, b[1])}`), mitNeben = liesGefuege(`${markiert(a2, a2[1])}|${n} ${markiert(alsNeben(b2), b2[1])}`)
    const satz = (g: Gefuege) => `${gross(g.teile[0].text)}, □ ${g.teile[1].w.slice(1).join(' ')}.`, zuerst = i % 4 < 2, l = zuerst ? [mitHaupt, mitNeben] : [mitNeben, mitHaupt], gut = l.map((g) => g.teile[1].w[0])
    const falsch = 'Beide Sätze sollen dasselbe sagen. Lies sie laut: Ist es ein Grund oder etwas Unerwartetes?'
    const tipps = l.map((g) => Object.fromEntries(g.teile[1].neben ? [...tippListe([...Object.keys(NICHT), 'doch', 'jedoch'], HAUPTWORT), ...tippListe(ADVERB, VOR_VERB)] : [...tippListe(UNTER, NEBENWORT), ...tippListe(ADVERB, VOR_VERB)]))
    const mehr = { denn: [], weil: ['da'], aber: ['doch', 'jedoch'], obwohl: ['obschon', 'obgleich'] } as Record<string, string[]>
    return {
      art: `w3${grund ? 'a' : 'b'}`, frage: 'Zwei Sätze, ein Sinn. Schreibe in jede Lücke ein anderes Wort.', weg: `Vor dem Hauptsatz steht «${h}», vor dem Nebensatz steht «${n}». Beide zeigen ${grund ? 'einen Grund' : 'etwas Unerwartetes'}.`, hinweise: ZWEI_HINWEISE,
      spiel: { art: 'sFall', satz: l.map(satz).join('\n'), grund: ['', ''], ohneGrund: true, richtig: gut, mehr: gut.map((w) => mehr[w]), verb: tipps, eigen: [falsch, falsch] },
      schritte: () => l.flatMap((g, k): ErkKarte[] => {
        const w = gut[k], fertig = { verben: [0, 1], auf: [1], namen: { 0: HAUPT, 1: g.teile[1].neben ? NEBEN : HAUPT } as TeilsatzStand['namen'] }, andere = g.teile[1].neben ? [h, grund ? 'obwohl' : 'weil'] : [n, 'sondern']
        return [ortKarte(g, true), wahlKarte('Das passende Wort', `Nach der Lücke kommt ein ${g.teile[1].neben ? 'Nebensatz' : 'Hauptsatz'}. Welches Wort passt?`, satzBild(g, { ...fertig, luecke: 1 }, { ...fertig, konj: [1] }), [w, ...andere].sort(), w, `Setze das Wort ein und lies laut. Der Satz sagt ${grund ? 'einen Grund' : 'etwas Unerwartetes'}.`, `«${w}» passt vor den ${g.teile[1].neben ? 'Nebensatz' : 'Hauptsatz'}.`)]
      }),
    }
  })
}

/* ---------- 2. Hauptsatz oder Nebensatz danach? ---------- */
/** Hauptsatz | Wort | Hauptsatz | zwei Konjunktionen, die daraus einen Nebensatz machen. Nach der Personalform kommt immer noch etwas */
const DANACH = `
ich *esse sofort|denn|ich *habe Hunger|weil wenn
Lea *gähnt laut|denn|sie *ist müde|weil wenn
Tim *spielt weiter|aber|er *ist müde|obwohl bis
Oma *singt laut|und|Opa *tanzt dazu|sobald wenn
der_Hund *bellt|denn|er *hört ein_Geräusch|weil sobald
wir *bleiben zu_Hause|denn|Ben *hat Fieber|weil wenn
Mia *lacht|und|Ali *erzählt einen_Witz|weil wenn
Nina *geht schwimmen|aber|das_Wasser *ist kalt|obwohl bis
Papa *kocht Suppe|und|Mama *deckt den_Tisch|bevor sobald
die_Katze *schläft|aber|das_Radio *ist laut|obwohl bis
ich *trage Handschuhe|denn|es *ist kalt|weil wenn
Noah *rennt los|denn|der_Bus *kommt schon|weil wenn
Sara *liest ein_Buch|und|Lara *hört Musik|wenn bis
wir *essen draussen|aber|es *ist windig|obwohl wenn
der_Zug *hält|denn|das_Signal *ist rot|weil wenn
Emma *weint|denn|ihr_Ballon *ist weg|weil sobald
Ali *isst die_Suppe|aber|sie *ist versalzen|obwohl wenn
Rex *gräbt ein_Loch|und|die_Hühner *gackern laut|weil bis
ich *lese noch|aber|es *ist spät|obwohl bis
das_Baby *schreit|denn|es *hat Durst|weil wenn
Ben *wäscht das_Auto|und|Lea *putzt die_Fenster|bevor sobald
der_Bauer *lacht|denn|die_Ernte *ist gut|weil wenn
Mia *geht zur_Schule|aber|sie *hat Husten|obwohl wenn
die_Kinder *rufen laut|und|der_Clown *winkt ihnen|wenn sobald`
/** Zu jedem Wort ein Satz, der zeigt, was danach kommt */
const BEISPIEL: Record<string, string> = {
  denn: 'Ben *gähnt|denn er *ist müde', aber: 'Lea *ist klein|aber sie *springt hoch', und: 'Mia *singt|und Tim *spielt Klavier', oder: 'wir *lesen|oder wir *spielen Karten', sondern: 'Ali *weint nicht|sondern er *lacht laut',
  weil: 'Ben *gähnt|weil er müde *ist', obwohl: 'Lea *springt hoch|obwohl sie klein *ist', dass: 'ich *weiss|dass du recht *hast', wenn: 'Rex *bellt|wenn es laut *klingelt', ob: 'Nina *fragt|ob das Essen fertig *ist',
  sobald: 'wir *gehen|sobald der Regen *aufhört', falls: 'ich *helfe dir|falls du Hilfe *brauchst', bevor: 'Papa *lüftet|bevor er ins Bett *geht', nachdem: 'Oma *ruht|nachdem sie viel ~gearbeitet *hat',
}
/** Je fünf Karten: zwei oder drei Wörter vor einem Hauptsatz, der Rest vor einem Nebensatz */
const WOERTER = `
denn weil aber obwohl und
wenn oder dass denn ob
sondern sobald und falls weil
aber bevor oder nachdem denn
obwohl und dass sondern wenn
denn ob aber sobald falls
weil oder bevor und nachdem
sondern obwohl denn wenn aber
dass und ob oder weil
sobald aber falls sondern bevor
nachdem denn obwohl oder und
wenn sondern weil aber dass
ob und sobald denn falls
bevor oder obwohl sondern nachdem
aber weil und dass oder
falls denn wenn sondern obwohl
und bevor aber ob sobald
oder nachdem denn weil sondern
dass aber wenn und bevor
sobald oder obwohl denn ob
sondern falls und nachdem aber
weil denn bevor oder wenn
obwohl aber dass sondern sobald
und ob oder falls denn`
/** Hauptsatz | Hauptsatz # Wörter: das alte und das neue. Jeder dritte Satz geht vom Hauptsatz zum Nebensatz */
const UMBAUEN = `
ich *esse|ich *habe Hunger#weil denn
Nina *rennt|sie *ist spät dran#weil denn
Tim *schläft|er *war lange wach#denn weil
Ben *geht baden|das_Wasser *ist eiskalt#obwohl aber
Lea *jubelt|sie *hat den_Pokal ~gewonnen#weil denn
Opa *tanzt|sein_Knie *schmerzt sehr#aber obwohl
wir *frieren|die_Heizung *ist kaputt#weil denn
Ali *lacht|er *hat den_Ball ~verloren#obwohl aber
Mia *weint|ihr_Hamster *ist krank#denn weil
der Hund *wartet|er *will nach_draussen#weil denn
ich *komme ~mit|ich *habe wenig_Zeit#obwohl aber
Papa *flucht|er *hat den_Schlüssel ~verloren#denn weil
Sara *hustet|sie *hat sich ~erkältet#weil denn
Noah *isst weiter|er *ist längst satt#obwohl aber
Emma *friert|sie *trägt zwei_Pullover#aber obwohl
die Kuh *muht|sie *hat grossen_Durst#weil denn
Lara *schweigt|sie *kennt die_Antwort#obwohl aber
wir *gehen zu Fuss|der_Bus *fährt heute nicht#denn weil
Oma *strahlt|ihre_Enkel *haben sie ~besucht#weil denn
das Team *verliert|es *hat gut ~gespielt#obwohl aber
ich *putze das Velo|es *ist voller_Schlamm#denn weil
der Igel *rollt sich ~ein|er *hat den_Fuchs ~gesehen#weil denn
das Kind *friert|es *will keine_Jacke ~tragen#obwohl aber
Tim *liest noch|er *muss morgen früh ~aufstehen#aber obwohl`
const DANACH_HINWEISE: Roh['hinweise'] = ['Suche nach dem verbindenden Wort die Personalform. Wo steht sie?', 'Nach «und», «aber», «oder», «denn» und «sondern» folgt ein Hauptsatz. Das Wort selbst zählt nicht als Stelle. Nach Wörtern wie «dass» oder «falls» folgt ein Nebensatz.', 'Ein Beispiel: «Ich friere, denn es ist kalt.» und «Ich friere, weil es kalt ist.» Nur beim ersten Satz folgt ein Hauptsatz.']
const vorHaupt = (w: string) => w in SINN
function danach(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(DANACH).map((t): Roh => {
    const [at, k, bt, kt] = t.split('|'), a = stuecke(at), b = stuecke(bt), [k1, k2] = kt.split(' '), n = alsNeben(b).join(' '), haupt = gross(a.join(' ')), richtig = liesGefuege(`${markiert(a, a[1])}|${k} ${markiert(b, b[1])}`), falsch = liesGefuege(`${markiert(a, a[1])}|${k1} ${markiert(alsNeben(b), b[1])}`)
    const tipp = (w: string) => `Lies den Teil mit «${w}». Steht «${b[1]}» dort an zweiter Stelle?`
    return { art: 'd1', frage: 'Welcher Satz besteht aus zwei Hauptsätzen?', weg: `Nach «${k}» steht «${b[1]}» an zweiter Stelle. Darum ist auch der zweite Teil ein Hauptsatz.`, hinweise: DANACH_HINWEISE, schritte: () => [ortKarte(richtig), ortKarte(falsch)],
      wahl: [{ text: richtig.text, feedback: '' }, { text: falsch.text, feedback: tipp(k1) }, { text: `${gross(k1)} ${n}, ${[a[1], a[0], ...a.slice(2)].join(' ')}.`, feedback: `Der Satz beginnt mit «${gross(k1)}». Wo steht in diesem Teil die Personalform?` }, { text: `${haupt}, ${k2} ${n}.`, feedback: tipp(k2) }] }
  })
  if (s === 2) return zeilen(WOERTER).map((t): Roh => {
    const l = t.split(' '), h = l.filter(vorHaupt), n = l.filter((w) => !vorHaupt(w)), liste = (x: string[]) => `${x.slice(0, -1).map((w) => `«${w}»`).join(', ')} und «${x.at(-1)}»`
    return { art: 'd2', frage: 'Was kommt nach diesen Wörtern: ein Hauptsatz oder ein Nebensatz? Ordne zu.', weg: `Nach ${liste(h)} folgt ein Hauptsatz, nach ${liste(n)} ein Nebensatz.`, hinweise: DANACH_HINWEISE,
      spiel: { art: 'sKoerbe', koerbe: ['Hauptsatz', 'Nebensatz'], farbeAb: HAUPT, karten: l, richtig: l.map((w) => Number(!vorHaupt(w))), tipp: DANACH_HINWEISE[0], fragen: ['Bilde einen Satz mit diesem Wort. Steht die Personalform danach an zweiter Stelle?', 'Bilde einen Satz mit diesem Wort. Steht die Personalform danach am Schluss?'] },
      schritte: () => [h[0], n[0]].map((w) => ortKarte(liesGefuege(BEISPIEL[w]))) }
  })
  return zeilen(UMBAUEN).map((t): Roh => {
    const [satz, woerter] = t.split('#'), [at, bt] = satz.split('|'), [alt, neu] = woerter.split(' '), a = gross(liesTeilsatz(at).text), b = stuecke(bt), v = b[1], zuHaupt = vorHaupt(neu), altT = (zuHaupt ? alsNeben(b) : b).join(' '), neuT = (zuHaupt ? b : alsNeben(b)).join(' ')
    return { art: zuHaupt ? 'd3a' : 'd3b', frage: `«${a}, ${alt} ${altT}.» Sage dasselbe mit «${neu}».`, weg: zuHaupt ? `Nach «${neu}» folgt ein Hauptsatz. «${v}» steht an zweiter Stelle: «${neu} ${neuT}».` : `Nach «${neu}» folgt ein Nebensatz. «${v}» steht am Schluss: «${neu} ${neuT}».`, hinweise: DANACH_HINWEISE,
      spiel: { art: 'sFall', satz: `${a}, ${neu}\n□`, grund: [''], ohneGrund: true, richtig: [neuT], umstellen: { vorn: `${a}, ${neu}`, verb: v, ...(zuHaupt ? { haupt: true } : { neben: true }) } },
      schritte: () => (zuHaupt ? [liesForm(alsNeben(b), b.length - 1), zurueckKarte(b, neu)] : [liesForm(b, 1), gleitKarte(b, neu)]) }
  })
}
/** Aus dem Nebensatz wird ein Hauptsatz: Die Personalform gleitet vom Schluss an die zweite Stelle */
function zurueckKarte(b: string[], k: string): ErkKarte {
  const v = b[1], alle = b.map((_, i) => i + 1), bild: ErkBild = { art: 'glieder', teile: [k, ...b], verb: [2], vor: { folge: [1, ...alle.slice(2), 2], verb: true }, nach: { folge: [0, ...alle], verb: true }, schluss: '', klein: true }
  return wahlKarte('Der Hauptsatz', `Jetzt kommt «${k}» davor. Wohin wandert «${v}»?`, bild, ['an die erste Stelle', 'an die zweite Stelle', 'Es bleibt am Schluss.'], 'an die zweite Stelle', `Nach «${k}» kommt ein Hauptsatz. «${k}» selbst zählt nicht mit.`, `«${v}» gleitet hinter «${b[0]}». So wird daraus ein Hauptsatz.`)
}

/* ---------- 3. Kommas zwischen Hauptsätzen ---------- */
const KOMMAS = [`
Tim *ruft|aber niemand *hört ihn
wir *bleiben im Zelt|denn es *regnet stark
Lea *trinkt keinen Kaffee|sondern sie *trinkt Tee
der Hund *ist klein|aber er *bellt laut
ich *ziehe Stiefel ~an|denn der Weg *ist nass
Oma *kommt nicht am Montag|sondern sie *kommt am Freitag
Ben *sucht seine Mütze|aber er *findet sie nicht
die Kinder *lachen|denn der Clown *stolpert
das Velo *gehört nicht mir|sondern es *gehört Nina
Papa *kocht gern|aber er *spült nie
Mia *geht früh ins Bett|denn sie *hat morgen einen Test
wir *fahren nicht ans Meer|sondern wir *wandern in den Bergen
die Suppe *riecht gut|aber sie *ist noch heiss
Ali *rennt|denn der Bus *kommt
der Kuchen *ist nicht süss|sondern er *schmeckt salzig
Sara *hat Angst|aber sie *springt trotzdem
Opa *flüstert|denn das Baby *schläft
der Film *dauert nicht lange|sondern er *endet schon um acht
Noah *übt viel|aber das Lied *ist schwierig
die Katze *faucht|denn ein Fuchs *schleicht ums Haus
Emma *spielt nicht Geige|sondern sie *spielt Trompete
der Zug *hält|aber die Türen *bleiben zu
Lara *freut sich|denn ihre Tante *kommt
ich *frage nicht dich|sondern ich *frage Tim`, `
die Sonne *scheint|die Vögel *singen
der Regen *prasselt|das Dach *tropft
Mia *malt ein Bild|Ben *schreibt einen Brief
die Tür *quietscht|der Boden *knarrt
Opa *schnarcht|Oma *liest die Zeitung
das Feuer *knistert|die Kinder *singen Lieder
Lea *mag Katzen|ihr Bruder *liebt Hunde
der Lehrer *erklärt|die Klasse *hört ~zu
die Glocke *läutet|alle *rennen hinaus
Tim *hat Durst|er *trinkt ein Glas Wasser
es *donnert|der Hund *versteckt sich
ich *wasche das Geschirr|du *trocknest es ~ab
die Ampel *wird grün|die Autos *fahren ~los
Nina *wirft den Ball|Ali *fängt ihn
der Wecker *klingelt|Papa *steht ~auf
das Meer *rauscht|die Möwen *schreien
Sara *zählt bis zehn|wir *verstecken uns
der Film *beginnt|es *wird still im Saal
die Katze *miaut|sie *will nach draussen
Noah *klopft dreimal|niemand *öffnet
der Zug *hält|viele Leute *steigen ~aus
Emma *spielt Geige|ihre Schwester *spielt Klavier
der Schnee *schmilzt|die ersten Blumen *blühen
das Licht *geht ~aus|Lara *erschrickt`, `
Lea *kocht|Tim *deckt den Tisch|und Papa *wäscht ~ab
der Wind *heult|die Fenster *klappern|und Nina *kann nicht ~schlafen
Ben *klingelt|niemand *öffnet|denn alle *sind im Garten
wir *gehen ins Kino|wir *fahren an den See|oder wir *bleiben daheim
die Musik *spielt|das Licht *geht ~aus|und der Vorhang *öffnet sich
Mia *sucht den Ball|Ali *hilft ihr|aber sie *finden ihn nicht
es *schneit|die Strassen *sind weiss|und die Kinder *holen ihre Schlitten
du *rufst mich ~an|du *schreibst mir|oder du *kommst ~vorbei
der Hund *bellt|die Katze *flieht|denn ein Fremder *steht vor der Tür
Oma *strickt|Opa *schläft|und der Tee *wird kalt
die Glocke *läutet|die Tür *geht ~auf|und alle *stürmen hinaus
ich *bin müde|meine Füsse *schmerzen|aber ich *gehe weiter
Sara *zeichnet|Noah *klebt|und Emma *schneidet das Papier
der Koch *schreit|die Suppe *brennt ~an|und der Rauch *füllt die Küche
der Zug *hält|niemand *steigt ~aus|denn das *ist der falsche Bahnhof
wir *spielen Karten|wir *hören Musik|oder wir *backen einen Kuchen
die Sonne *sinkt|der Himmel *wird rot|und die Grillen *zirpen
Papa *ruft|Lara *winkt|aber der Bus *fährt weiter
Tim *rudert|Nina *steuert|und Rex *springt ins Wasser
das Eis *ist dünn|die Leute *warnen uns|und wir *bleiben am Ufer
die Affen *kreischen|der Löwe *brüllt|denn der Wärter *bringt das Futter
es *klopft|die Tür *knarrt|und ein Zwerg *tritt ~ein
ihr *kommt zu uns|wir *besuchen euch|oder wir *treffen uns im Park
der Ball *rollt|der Torwart *springt|aber er *erreicht ihn nicht`]
const KOMMAS_HINWEISE: Roh['hinweise'] = ['Suche alle Personalformen. Zu jeder gehört ein eigener Hauptsatz.', 'Zwischen zwei Hauptsätzen steht ein Komma, auch vor «aber», «denn» und «sondern». Nur vor «und» und «oder» muss keines stehen.', 'Ein Beispiel: «Ben singt, Lea tanzt und Tim lacht.» Das Komma steht dort, wo der zweite Hauptsatz beginnt.']
const frei = (g: Gefuege, z: number) => /^(und|oder)$/.test(g.teile[z + 1].w[0])
const verbindet = (w: string) => w in SINN
/** Tipp, wenn nach diesem Wort kein Komma hingehört */
const kommaTipp = (g: Gefuege, nr: number, i: number, w: string) => (verbindet(w) && !i && nr ? `Nach «${w}» geht der Hauptsatz weiter. Trenne dieses Wort nicht ab.`
  : nr === 0 ? 'Hier bist du mitten im ersten Hauptsatz. Wo beginnt der zweite?' : g.teile.length === 2 ? 'Hier bist du schon mitten im zweiten Hauptsatz. Wo hört der erste auf?' : `Hier bist du mitten im ${nr === 1 ? 'zweiten' : 'dritten'} Hauptsatz. Wo beginnt er, und wo hört er auf?`)
function kommas(s: Schwierigkeit): Roh[] {
  return zeilen(KOMMAS[s - 1]).map(liesGefuege).map((g): Roh => {
    const l = ohneKomma(g), grenzen = l.flatMap((w, k) => (w.grenze ? [k] : [])), offen = grenzen.filter((_, z) => frei(g, z)), muss = grenzen.filter((_, z) => !frei(g, z)), wo = muss.map((k) => (verbindet(l[k + 1].t) ? `vor «${l[k + 1].t}»` : `nach «${l[k].t}»`)).join(' und ')
    const spiel: SpracheSpiel = { art: 'sStriche', woerter: l.map((w) => w.t), richtig: muss, verb: '', komma: { fallen: l.map((w) => (w.grenze || w.ende ? '' : kommaTipp(g, w.nr, w.i, w.t))), ...(offen.length ? { frei: offen } : {}) } }
    return { art: s === 3 ? `m3${offen.length ? 'a' : 'b'}` : `m${s}`, frage: s === 3 ? 'Setze alle Kommas, die es braucht.' : 'Setze das Komma.', spiel, hinweise: KOMMAS_HINWEISE, schritte: () => kommaKarten(g),
      weg: `${muss.length > 1 ? 'Die Kommas stehen' : 'Das Komma steht'} ${wo}.${offen.length ? ` Vor «${l[offen[0] + 1].t}» darf ein Komma stehen, es muss aber nicht.` : ` Dort beginnt ${muss.length > 1 ? 'jedes Mal ' : ''}ein neuer Hauptsatz.`}` }
  })
}
function kommaKarten(g: Gefuege): ErkKarte[] {
  const alle = g.teile.map((_, i) => i), grenzen = alle.slice(0, -1), verben: Partial<TeilsatzStand> = { verben: alle, komma: [] }, namen = Object.fromEntries(alle.map((i) => [i, HAUPT])) as TeilsatzStand['namen']
  const pf = g.teile.length === 2 ? g.teile.map((x, k) => pfKarte(k ? 'Die zweite Personalform' : 'Die erste Personalform', `Welches Wort ist die ${k ? 'zweite' : 'erste'} Personalform?`, x, satzBild(g, { verben: alle.slice(0, k), komma: [] }, { verben: alle.slice(0, k + 1), komma: [] }), k ? 'Es gibt zwei Personalformen, also zwei Hauptsätze.' : `«${x.w[x.v]}» passt zur Person. Es ist die Personalform.`))
    : [wahlKarte('Die Personalformen', 'Wie viele Personalformen hat der Satz?', satzBild(g, { komma: [] }, verben), ['zwei', 'drei', 'vier'], 'drei', 'Suche zu jeder Person das Verb. Was tut sie?', 'Drei Personalformen, also drei Hauptsätze.')]
  return [...pf, ...grenzen.map((z): ErkKarte => {
    const gesetzt = (n: number) => grenzen.slice(0, n).filter((k) => !frei(g, k)), vor = { ...verben, komma: gesetzt(z), ...(z ? { auf: alle.slice(1, z + 1) } : {}) }, fertig = z === grenzen.length - 1, nach = { ...verben, komma: gesetzt(z + 1), auf: alle.slice(1, z + 2), ...(fertig ? { namen } : {}) }, x = g.teile[z], y = g.teile[z + 1], w = y.w[0]
    if (frei(g, z)) return wahlKarte(`Vor «${w}»`, `Der dritte Hauptsatz beginnt mit «${w}». Braucht es davor ein Komma?`, satzBild(g, vor, nach), ['Es darf stehen.', 'Es muss stehen.', 'Es ist verboten.'], 'Es darf stehen.', `Vor «${w}» ist die Regel weniger streng als vor «aber».`, `Vor «${w}» darf ein Komma stehen, es muss aber nicht.`)
    const vorWort = verbindet(w), gut = vorWort ? `vor «${w}»` : `nach «${nur(x.w.at(-1)!)}»`
    return wahlKarte(z ? 'Das nächste Komma' : 'Das Komma', z ? 'Wo beginnt der dritte Hauptsatz? Dort steht das nächste Komma.' : 'Wo beginnt der zweite Hauptsatz? Dort steht das Komma.', satzBild(g, vor, nach), waehle(gut, vorWort ? [`nach «${w}»`, `vor «${nur(y.w[y.v])}»`] : [`nach «${nur(y.w[0])}»`, x.w.length > 2 ? `vor «${nur(x.w.at(-1)!)}»` : `vor «${nur(y.w[y.v])}»`]), gut,
      'Welche Wörter gehören zur ersten Personalform, welche zur nächsten? Dazwischen ist die Grenze.', 'Hier beginnt ein neuer Hauptsatz. Das Komma trennt die beiden.')
  })]
}

/* ---------- 4. deshalb, trotzdem, dann ---------- */
/** Hauptsatz | Wort | Personalform, Subjekt, Rest */
const DESHALB = [`
es *schneit|deshalb|*fährt der_Bus langsam
Lea *ist krank|trotzdem|*geht sie zur_Schule
wir *essen zuerst|dann|*spülen wir das_Geschirr
das Velo *ist kaputt|deshalb|*geht Tim zu_Fuss
der Hund *ist satt|trotzdem|*frisst er den_Knochen
Nina *duscht|dann|*putzt sie die_Zähne
es *ist dunkel|deshalb|*braucht Ben eine_Lampe
das Wasser *ist kalt|trotzdem|*badet Mia im_See
Papa *kocht Tee|dann|*liest er die_Zeitung
Ali *hat Durst|deshalb|*trinkt er ein_Glas_Wasser
es *regnet|trotzdem|*spielen wir Fussball
Oma *backt einen Kuchen|dann|*ruft sie die_Kinder
die Suppe *ist heiss|deshalb|*wartet Sara kurz
Opa *ist müde|trotzdem|*tanzt er mit_Oma
Emma *macht Feuer|dann|*brät sie eine_Wurst
morgen *ist ein Test|deshalb|*lernt Noah Wörter
der Film *ist langweilig|trotzdem|*bleibt Lara im_Kino
der Zug *hält|dann|*suchen wir einen_Platz
das Baby *schläft|deshalb|*spielen alle leise
der Weg *ist steil|trotzdem|*nimmt Ben das_Velo
Tim *klingelt|dann|*öffnet Nina die_Tür
die Katze *hat Angst|deshalb|*kriecht sie unter_das_Sofa
die Mauer *ist hoch|trotzdem|*springt Ali hinunter
Mia *schreibt einen Brief|dann|*sucht sie eine_Briefmarke`, `
der Tee *ist heiss|trotzdem|*trinkt Ben ihn sofort
Lea *hat Fieber|deshalb|*bleibt sie im Bett
zuerst *kommt der Blitz|dann|*folgt der Donner
Tim *hat Angst|trotzdem|*springt er ins Wasser
der Lift *ist kaputt|deshalb|*nehmen wir die Treppe
zuerst *rühren wir den Teig|dann|*backen wir die Kekse
Oma *ist achtzig|trotzdem|*fährt sie noch Ski
Nina *mag Tiere sehr|deshalb|*wünscht sie sich einen Hund
zuerst *bindet Ali die Schuhe|dann|*rennt er los
die Sonne *scheint warm|trotzdem|*friert Mia
Papa *hat keinen Schlüssel|deshalb|*wartet er vor der Tür
zuerst *lesen wir die Regeln|dann|*beginnt das Spiel
Ben *hat viel ~geübt|trotzdem|*macht er einen Fehler
der See *ist ~gefroren|deshalb|*schwimmt niemand darin
zuerst *wäscht Sara das Gemüse|dann|*schneidet sie es klein
das Handy *ist neu|trotzdem|*geht es nicht
Noah *ist der Schnellste|deshalb|*gewinnt er jedes Rennen
zuerst *hält der Zug|dann|*gehen die Türen ~auf
Emma *hat keinen Hunger|trotzdem|*isst sie drei Pizzas
die Strasse *ist glatt|deshalb|*fahren alle langsam
zuerst *packt Lara den Koffer|dann|*ruft sie ein Taxi
der Hund *ist alt|trotzdem|*jagt er jede Katze
Opa *hört schlecht|deshalb|*reden wir laut
zuerst *tankt der Pilot|dann|*startet das Flugzeug`]
/** Zwei Hauptsätze mit dem Wort, das sie verbindet. Nach «#» eine weitere richtige Reihenfolge */
const DESHALB_SCHREIBEN = `
es *regnet|deshalb|wir *bleiben zu_Hause
Tim *ist krank|trotzdem|er *will ~mitkommen
wir *essen|dann|wir *gehen ins_Kino
der Akku *ist leer|deshalb|Lea *kann nicht ~anrufen
der Berg *ist hoch|trotzdem|Oma *hat den_Gipfel ~erreicht
Ben *macht die Hausaufgaben|dann|er *darf draussen ~spielen
die Brücke *ist gesperrt|deshalb|wir *müssen einen_Umweg ~fahren
Mia *hat ~verloren|trotzdem|sie *lacht laut
Papa *mischt die Karten|dann|das_Spiel *beginnt
Ali *hat Geburtstag|deshalb|seine_Tante *hat einen_Kuchen ~gebacken
das Zelt *ist nass|trotzdem|die_Kinder *schlafen gut
Nina *wäscht den Hund|dann|sie *muss das_Bad ~putzen
der Film *war gruselig|deshalb|Sara *konnte lange nicht ~schlafen
das Eis *schmilzt|trotzdem|Noah *isst langsam
Emma *liest den Brief|dann|sie *versteckt ihn unter_dem_Bett
das Kleid *ist zu klein|deshalb|Lara *hat es ihrer_Schwester ~geschenkt#hat es Lara ihrer Schwester geschenkt
der Wecker *klingelt|trotzdem|Opa *schläft weiter
der Bus *hält|dann|alle_Leute *steigen ~aus
die Kuh *ist krank|deshalb|der_Bauer *hat die_Tierärztin ~gerufen
der Hund *hat ~gefressen|trotzdem|er *bettelt am_Tisch
Tim *sägt das Brett|dann|er *malt es blau ~an
das Dach *ist kaputt|deshalb|es *tropft ins_Zimmer
Lea *kennt den Weg|trotzdem|sie *hat sich ~verlaufen
die Kinder *bauen ein Floss|dann|sie *fahren über_den_Fluss`
const DESHALB_HINWEISE: Roh['hinweise'] = ['Was steht im zweiten Hauptsatz an erster Stelle? Was kommt dann an zweiter Stelle?', '«deshalb», «trotzdem» und «dann» zählen als erste Stelle. An der zweiten Stelle steht die Personalform.', 'Ein Beispiel: «Es ist kalt. Ben friert.» Verbunden heisst es: «Es ist kalt, deshalb friert Ben.»']
const FOLGE_HINWEISE: Roh['hinweise'] = ['Lies den ersten Satz. Ist der zweite eine Folge, eine Überraschung oder das Nächste, was geschieht?', '«deshalb» nennt eine Folge. «trotzdem» zeigt etwas, das man nicht erwartet. «dann» sagt, was als Nächstes geschieht.', 'Ein Beispiel: «Es ist kalt, deshalb friert Ben.» Das Frieren ist die Folge der Kälte.']
const FOLGE: Record<string, string> = { deshalb: 'eine Folge', trotzdem: 'etwas, das man nicht erwartet', dann: 'was als Nächstes geschieht' }
const FOLGE_NICHT: Record<string, string> = { deshalb: '«deshalb» nennt eine Folge. Kommt das zweite wegen des ersten?', trotzdem: '«trotzdem» zeigt etwas Unerwartetes. Überrascht dich der zweite Satz?', dann: '«dann» sagt, was als Nächstes geschieht. Geht es hier um die Reihenfolge?' }
const deshalbWeg = (k: string, l: string[]) => `«${k}» zählt als erste Stelle. Danach kommt sofort die Personalform: «${k} ${l.join(' ')}».`
/** «deshalb» bekommt die Nummer 1, die Personalform die Nummer 2. alt: Zuerst steht der gewohnte Hauptsatz da */
function stellenKarten(k: string, l: string[], alt = false): ErkKarte[] {
  const [v, wer, ...rest] = l, folge = [k, ...l].map((_, i) => i), eins = { rahmen: [0], zahlen: [0] }, bild = (vor: GliederStand, nach: GliederStand): ErkBild => ({ art: 'glieder', teile: [k, ...l], verb: [1], vor, nach, schluss: '', klein: true })
  const dann: GliederStand = { folge, bis: 1, ...eins }
  return [
    ...(alt ? [liesForm([wer, v, ...rest], 1)] : []),
    wahlKarte('Die erste Stelle', `Der zweite Hauptsatz beginnt mit «${k}». Als welche Stelle zählt «${k}»?`, bild({ folge, bis: 1 }, dann), ['als erste Stelle', 'als zweite Stelle', 'als gar keine Stelle'], 'als erste Stelle', 'Womit beginnt dieser Hauptsatz?', `«${k}» zählt als erste Stelle.`),
    wahlKarte('Die zweite Stelle', 'Was kommt jetzt an die zweite Stelle?', bild(dann, { folge, verb: true, rahmen: [0, 1], zahlen: [0, 1] }), waehle(v, [wer, rest[0] ?? k]), v, 'Im Hauptsatz steht an der zweiten Stelle immer dieselbe Wortform. Welche ist das?', `«${v}» ist die Personalform. Sie kommt gleich nach «${k}».`),
  ]
}
function folgeKarten(g: Gefuege, k: string): ErkKarte[] {
  const leer: Partial<TeilsatzStand> = { verben: [0, 1], auf: [1], luecke: 1 }, mit = { ...leer, namen: { 0: HAUPT, 1: HAUPT } as TeilsatzStand['namen'] }, bild = (vor: Partial<TeilsatzStand>, nach: Partial<TeilsatzStand>) => ({ ...satzBild(g, vor, nach), ohneName: true }) as ErkBild, komma = k === 'dann' ? ',' : ''
  return [
    wahlKarte('Was sagt der zweite Satz?', 'Lies beide Hauptsätze. Was erfährst du im zweiten?', bild(leer, mit), Object.values(FOLGE), FOLGE[k], 'Lies zuerst nur den ersten Satz. Was erwartest du danach?', `Du erfährst${komma} ${FOLGE[k]}.`),
    wahlKarte('Das passende Wort', `Du erfährst${komma} ${FOLGE[k]}. Welches Wort passt dazu?`, bild(mit, { ...mit, luecke: undefined, konj: [1] }), Object.keys(FOLGE), k, 'Setze jedes Wort ein und lies den ganzen Satz laut.', `«${k}» passt. Danach kommt sofort die Personalform.`),
  ]
}
function deshalb(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(DESHALB[0]).map((t): Roh => {
    const [a, k, b] = t.split('|'), l = stuecke(b), [v, wer, ...rest] = l
    return { art: 'h1', frage: `«${gross(liesTeilsatz(a).text)}, ${k} □.» Wie geht der Satz weiter?`, weg: deshalbWeg(k, l), hinweise: DESHALB_HINWEISE, schritte: () => stellenKarten(k, l),
      wahl: [{ text: l.join(' '), feedback: '' }, { text: subjektVorne(l).join(' '), feedback: `Vor «${v}» stehen hier zwei Dinge: «${k}» und «${wer}». Steht «${v}» dann noch an zweiter Stelle?` },
        { text: verbZuletzt(l).join(' '), feedback: `Hier steht «${v}» am Schluss. Das passt zu einem Nebensatz. Nach «${k}» kommt aber ein Hauptsatz.` }, { text: [...rest, v, wer].join(' '), feedback: `Vor «${v}» steht hier nicht nur «${k}», sondern auch «${rest.join(' ')}». Zähle die Stellen.` }] }
  })
  if (s === 2) return zeilen(DESHALB[1]).map((t): Roh => {
    const [a, k, b] = t.split('|'), g = liesGefuege(`${a}|${k} ${b}`), auch = { deshalb: ['darum', 'deswegen', 'daher'], trotzdem: ['dennoch'], dann: ['danach', 'nachher', 'anschliessend'] }[k]!
    const nichtVorVerb = (w: string) => `Nach «${w}» kommt nicht sofort die Personalform. Schau, was nach der Lücke steht.`
    return { art: 'h2', frage: 'Passt «deshalb», «trotzdem» oder «dann»? Schreibe das Wort in die Lücke.', weg: `«${k}» passt: Der zweite Satz sagt${k === 'dann' ? ',' : ''} ${FOLGE[k]}.`, hinweise: FOLGE_HINWEISE, schritte: () => folgeKarten(g, k),
      spiel: { art: 'sFall', satz: `${gross(g.teile[0].text)}, □ ${g.teile[1].w.slice(1).join(' ')}.`, grund: [''], ohneGrund: true, richtig: [k], mehr: [auch], verb: [Object.fromEntries([...Object.entries(FOLGE_NICHT), ...tippListe([...UNTER, ...Object.keys(SINN)], nichtVorVerb)])], eigen: ['Wähle eines der drei Wörter aus der Frage. Wie hängen die Sätze zusammen?'] } }
  })
  return zeilen(DESHALB_SCHREIBEN).map((t): Roh => {
    const [satz, alt] = t.split('#'), [at, k, bt] = satz.split('|'), a = gross(liesTeilsatz(at).text), x = liesTeilsatz(bt), [wer, v, ...rest] = x.stellen, l = [v, wer, ...rest], schluss = x.starr.map((i) => x.w[i])[0]
    return { art: 'h3', frage: `«${a}. ${gross(x.text)}.» Verbinde die zwei Sätze mit «${k}».`, weg: deshalbWeg(k, l), hinweise: DESHALB_HINWEISE, schritte: () => stellenKarten(k, l, true),
      spiel: { art: 'sFall', satz: `${a}, ${k}\n□`, grund: [''], ohneGrund: true, richtig: [l.join(' ')], mehr: [alt ? [alt] : []], umstellen: { vorn: `${a}, ${k}`, verb: v, ...(schluss ? { schluss } : {}) } } }
  })
}

export const ERZEUGER4: Record<string, (s: Schwierigkeit) => Roh[]> = { 'nebensatz4-wort': wort, 'nebensatz4-danach': danach, 'nebensatz4-komma': kommas, 'nebensatz4-deshalb': deshalb }
export const NAMEN4: Record<string, string> = { 'nebensatz4-wort': 'Welches Wort passt?', 'nebensatz4-danach': 'Hauptsatz oder Nebensatz danach?', 'nebensatz4-komma': 'Kommas zwischen Hauptsätzen', 'nebensatz4-deshalb': 'Mit deshalb, trotzdem und dann verbinden' }
