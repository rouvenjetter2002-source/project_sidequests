/*
  «Nomen und die 4 Fälle», Level 4: Genitiv und alle vier Fälle (docs/FAELLE-STUFE-4.md).
  Jeder Satz ist von Hand bestimmt und kommt nur einmal vor, auch nicht in Level 2 und 3. Nicht dabei: Namen («Mias Velo»),
  Präpositionen und Verben mit Genitiv, männliche Nomen mit besonderer Endung (des Löwen) und Sätze, in denen «der Frau»
  Dativ oder Genitiv sein könnte («Er bringt die Tasche der Frau»).
*/
import type { ErkKarte } from './erklaerungKarte'
import { frage, gross, lies, malen, mitte, volleFrage, wahlKarte, zeilen, type Fall, type Satz } from './faelle2'
import { dativ, forme, genus, ohnePlus, type Genus } from './faelle3'
import { mische, zufallVon } from './grundStufe1'
import { FALLFRAGE, FALLNAMEN, FALLSATZ, nurWort, type SpracheSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

/* ---------- Genitiv antippen: <Nominativ>, {Akkusativ}, [Dativ], (Genitiv), *Verb* ---------- */
const ANTIPPEN = [`
<Das Velo> (meines Bruders) *ist* neu.
<Die Tasche> (der Lehrerin) *steht* im Gang.
<Der Hund> (des Nachbarskindes) *bellt* laut.
<Das Fell> (der Katze) *glänzt* schön.
<Die Stimme> (des Sängers) *klingt* tief.
<Der Motor> (des Autos) *brummt* leise.
<Das Büro> (der Chefin) *liegt* oben.
<Die Mütze> (meines Onkels) *hängt* im Schrank.
<Der Garten> (der Tante) *blüht* im Frühling.
<Das Lachen> (des Babys) *klingt* lustig.
<Die Schuhe> (des Trainers) *sind* schmutzig.
<Das Dach> (der Hütte) *ist* undicht.
<Der Stall> (des Pferdes) *liegt* hinter dem Haus.
<Die Puppe> (meiner Schwester) *liegt* im Bett.
<Der Koffer> (des Vaters) *steht* bereit.
<Das Zimmer> (der Zwillinge) *sieht* ordentlich aus.
<Die Brille> (des Grossvaters) *ist* kaputt.
<Die Antwort> (der Schülerin) *stimmt* genau.
<Der Turm> (des Schlosses) *ragt* hoch hinauf.
<Das Handy> (meiner Mutter) *klingelt* ständig.
<Die Blätter> (des Baumes) *werden* gelb.
<Der Rucksack> (des Wanderers) *wiegt* viel.
<Das Ende> (der Geschichte) *bleibt* geheim.
<Die Flügel> (des Vogels) *zittern* vor Kälte.`, `
Am Ende (der Strasse) *steht* <ein Haus>.
Auf dem Dach (des Hauses) *sitzt* <eine Amsel>.
In der Mitte (des Dorfes) *plätschert* <ein Brunnen>.
Im Büro (der Direktorin) *wartet* <ein Schüler>.
Am Rand (der Wiese) *blühen* <Blumen>.
Im Keller (der Schule) *stehen* <alte Pulte>.
Auf der Rückseite (des Heftes) *klebt* <ein Bild>.
Am Anfang (der Stunde) *singt* <die Klasse>.
Im Zimmer (meiner Cousine) *schläft* <der Kater>.
Neben dem Bett (des Kindes) *liegt* <ein Teddy>.
Vor dem Laden (der Bäckerin) *warten* <viele Leute>.
Unter der Rinde (des Baumes) *wohnen* <Käfer>.
In der Tasche (der Ärztin) *steckt* <ein Thermometer>.
Am Hals (der Giraffe) *klettert* <ein Vogel> hoch.
Auf dem Schreibtisch (meines Vaters) *steht* <eine Lampe>.
Am Ufer (des Sees) *grillt* <unsere Familie>.
In der Höhle (der Bärin) *spielen* <zwei Jungtiere>.
Im Schatten (der Mauer) *ruht* <eine Eidechse>.
Hinter dem Stall (des Esels) *wächst* <hohes Gras>.
Am Tag (der Prüfung) *regnet* <es> stark.
Auf dem Gipfel (des Berges) *weht* <eine Fahne>.
In der Küche (des Restaurants) *zischt* <das Öl>.
Bei den Proben (der Band) *wackeln* <die Wände>.
Im Regal (der Bibliothek) *fehlt* <ein Buch>.`, `
<Die Farbe> (des Autos) *gefällt* [der Frau].
<Der Hund> (der Nachbarin) *folgt* [der Katze].
<Die Mutter> (des Mädchens) *dankt* [dem Arzt].
<Der Koch> (des Hotels) *zeigt* [den Gästen] {die Küche}.
<Das Lied> (der Sängerin) *gefällt* [den Zuhörern].
[Der Tante] *gehört* <das Haus> (des Grossvaters).
<Die Trainerin> (der Mannschaft) *gratuliert* [der Siegerin].
[Den Kindern] *schmeckt* <der Kuchen> (der Bäckerin).
<Der Bruder> (meiner Freundin) *hilft* [der Lehrerin].
{Den Schlüssel} (des Kellers) *hat* <der Hauswart> *verloren*.
<Die Besitzerin> (des Ladens) *schenkt* [dem Kind] {einen Ballon}.
<Der Sohn> (der Bäuerin) *füttert* {die Kühe}.
[Der Schülerin] *gefällt* <der Schluss> (des Buches).
<Das Team> (der Schule) *besiegt* {den Gegner}.
{Die Fenster} (des Schulhauses) *putzt* <der Hauswart> morgen.
<Die Farben> (der Blumen) *gefallen* [der Malerin].
<Der Vater> (der Zwillinge) *antwortet* [der Polizistin].
{Das Velo} (der Köchin) *repariert* <mein Onkel> gratis.
<Die Tochter> (des Försters) *zeigt* [der Klasse] {den Wald}.
[Dem Hund] *schmeckt* <das Futter> (der Katze).
<Der Fahrer> (des Busses) *winkt* [der Grossmutter].
{Den Anfang} (der Geschichte) *kennt* <jedes Kind>.
<Die Freunde> (des Läufers) *rufen* {den Arzt}.
[Meiner Schwester] *gehört* <der Schlitten> (der Cousine).`].map((t) => zeilen(t).map((x) => lies(x, 3)))

/** Das Nomen, über das der Genitiv etwas sagt: Es steht direkt davor */
const bezug = (x: Satz) => { const nr = x.rolle.indexOf('9') - 1; return { nr, wort: nurWort(x.woerter[nr]) } }
export const wessen = (x: Satz) => `Wessen ${bezug(x).wort}`
const teilSpiel = (x: Satz, fallen: string[]) => malen(x, [9], [], fallen)

export function genitivAntippen(s: Schwierigkeit): Roh[] {
  return ANTIPPEN[s - 1].map((x): Roh => {
    const b = bezug(x), rest = x.woerter.slice(x.rolle.lastIndexOf('9') + 1).map(nurWort).join(' '), ganz = s === 1 ? `${wessen(x)} ${rest}?` : `${wessen(x)}?`
    const fallen = x.rolle.map((r, i) => {
      const w = `«${nurWort(x.woerter[i])}»`
      if (r === '1') return `${w} ist das Verb. Gefragt ist ${s === 1 ? '«Wessen?»' : 'der Genitiv'}.`
      if (r === '') return `${w} gehört nicht zum Genitiv. Frage: «Wessen?»`
      return `«${x.teil[Number(r) - 6]}» antwortet auf «${FALLFRAGE[Number(r) - 6]}?». Gefragt ist ${s === 1 ? '«Wessen?»' : 'der Genitiv'}.`
    })
    const nomen: SpracheSpiel = { art: 'sSatz', woerter: x.woerter, farben: [4], richtig: x.woerter.map((_, i) => (i === b.nr ? '4' : '')), fallen: x.woerter.map((w, i) => (x.rolle[i] === '9' ? `«${nurWort(w)}» beschreibt ein anderes Nomen. Welches?` : `Über «${nurWort(w)}» erfährst du nicht mehr. Suche zwei Nomen, die zusammengehören.`)) }
    return {
      art: `g${s}`, spiel: teilSpiel(x, fallen), weg: `${ganz} ${gross(x.teil[3])}. Das ist der Genitiv.`,
      frage: s === 1 ? `${ganz} Tippe die Antwort im Satz an.` : 'Welcher Satzteil ist der Genitiv? Tippe alle seine Wörter an.',
      hinweise: ['Suche zwei Nomen, die zusammengehören. Welches sagt etwas Genaueres über das andere?', 'Nach dem Genitiv fragst du «Wessen?».', s === 1 ? 'Antworte laut, nur mit Wörtern aus dem Satz. Gehört noch ein Begleitwort dazu?' : `Stelle diese Frage: «${wessen(x)} …?»`],
      schritte: () => [
        spielKarte('Zwei Nomen gehören zusammen', 'Ein Nomen wird hier genauer beschrieben. Tippe es an.', nomen, `Aus dem Nomen machst du die Frage: «${wessen(x)}?»`, '', { art: 'zusammen', teile: ['Wessen\u00a0', `${b.wort}?`] }),
        spielKarte('Wessen?', `${ganz} Tippe die Antwort an.`, teilSpiel(x, x.woerter.map((w) => `«${nurWort(w)}» ist nicht die Antwort. Lies die Frage nochmals laut.`)), `${gross(x.teil[3])}: Das ist der Genitiv.`)],
    }
  })
}

/* ---------- Den Genitiv bilden. Nach dem Doppelpunkt: das Nomen im Genitiv, mit «/» beide üblichen Formen. «+»: Mehrzahl ---------- */
interface Wort { /** Grundform, bei der Mehrzahl mit «+» */ roh: string; g: Genus; /** Die vier Fälle */ formen: string[]; /** Die zweite übliche Form im Genitiv */ auch: string }
export function wortVon(t: string): Wort {
  const [roh, gen] = t.split(':'), g = genus(roh), w = ohnePlus(roh).split(' '), stark = g === 'm' || g === 'n', e = stark ? 'es' : 'er'
  const anfang = w.slice(0, -1).map((x, i) => (i ? x.replace(/(e|er|es)$/, 'en') : /^d(er|ie|as)$/.test(x) ? `d${e}` : `${x.replace(/(?<=ein|dies)(e|er|es)$/, '')}${e}`))
  const mit = (n: string) => [...anfang, n].join(' '), [n1, n2] = gen ? gen.split('/') : [w.at(-1)!]
  return { roh, g, formen: [ohnePlus(roh), forme(roh, 1), dativ(roh), mit(n1)], auch: n2 ? mit(n2) : '' }
}
/** Wort zum Vergleichen: gleiches Geschlecht, gleich gebaut */
const MUSTER: Record<Genus, [string, string, string]> = { m: ['Esel', 'alter', ':Esels'], f: ['Ente', 'alte', ''], n: ['Schaf', 'altes', ':Schafs'], p: ['Enten', 'alten', '+'] }
function musterZu(x: Wort): Wort {
  const w = ohnePlus(x.roh).split(' '), [n, adj, ende] = MUSTER[x.g], a = /^d/.test(w[0]) && !/^d(ein|ies)/.test(w[0])
  return wortVon(`${w[0]} ${w.length > 2 ? `${a && x.g !== 'p' ? 'alte' : adj} ` : ''}${n}${ende}`)
}

/* ---------- Ohne «von» sagen: Nomen davor | Grundform:Genitiv ---------- */
const VON = [`
die Tasche|die Lehrerin
der Ball|der Trainer:Trainers
das Kleid|die Tänzerin
die Leine|der Hund:Hundes
der Schnabel|die Ente
das Auto|der Arzt:Arztes
die Farbe|das Kleid:Kleides
der Hut|die Grossmutter
die Tür|das Haus:Hauses
der Stab|der Zauberer:Zauberers
das Netz|die Spinne
die Pfoten|der Kater:Katers
der Preis|das Velo:Velos
die Schürze|die Köchin
der Titel|das Buch:Buches
das Werkzeug|der Gärtner:Gärtners
die Krone|die Königin
der Deckel|der Topf:Topfes
das Ei|die Schildkröte
die Mähne|das Pferd:Pferdes
der Name|die Stadt
das Ende|der Film:Films
die Spitze|die Nadel
der Brief|der Onkel:Onkels`, `
das Dach|das Haus:Hauses
die Mütze|mein Bruder:Bruders
der Schatten|der Baum:Baumes/Baums
das Büro|dein Vater:Vaters
die Räder|das Auto:Autos
der Schwanz|ein Fuchs:Fuchses
das Spielzeug|dieses Kind:Kindes/Kinds
die Seiten|das Heft:Heftes/Hefts
der Griff|der Koffer:Koffers
das Nest|ein Vogel:Vogels
die Stimme|dieser Sänger:Sängers
der Sattel|mein Pferd:Pferdes/Pferds
das Tor|das Schloss:Schlosses
die Hupe|der Bus:Busses
der Wecker|mein Onkel:Onkels
das Ohr|ein Schwein:Schweines/Schweins
die Taschen|dein Mantel:Mantels
der Besitzer|dieses Geschäft:Geschäftes/Geschäfts
das Licht|der Mond:Mondes/Monds
die Tasten|das Klavier:Klaviers
der Helm|dieser Taucher:Tauchers
das Heft|mein Freund:Freundes/Freunds
die Wände|dein Zimmer:Zimmers
der Boden|das Zelt:Zeltes/Zelts`, `
die Ideen|meine Freunde+
die Schuhe|die Kinder+
der Lärm|die Autos+
das Haus|meine Grosseltern+
die Spuren|die Tiere+
die Hefte|die Schüler+
der Gesang|die Vögel+
das Zimmer|deine Brüder+
die Namen|diese Berge+
die Dächer|die Häuser+
die Regeln|diese Spiele+
die Hüte|die Zauberer+
das Velo|der alte Mann:Mannes/Manns
die Farbe|das neue Auto:Autos
der Hund|die nette Nachbarin
das Fell|ein junger Fuchs:Fuchses
die Stimme|mein kleiner Bruder:Bruders
der Koffer|eine alte Dame
das Dach|das rote Haus:Hauses
die Blätter|ein hoher Baum:Baumes/Baums
der Anfang|die lange Geschichte
das Geschenk|meine beste Freundin
die Fenster|das grosse Schulhaus:Schulhauses
der Käfig|ein wilder Tiger:Tigers`].map((t) => zeilen(t).map((z) => { const [kopf, w] = z.split('|'); return { kopf, wort: wortVon(w) } }))

export function ohneVon(s: Schwierigkeit): Roh[] {
  return VON[s - 1].map(({ kopf, wort }): Roh => {
    const { g, formen, auch } = wort, richtig = formen[3], mitVon = `von ${formen[2]}`, alt = `${kopf} ${mitVon}`, neu = `${kopf} □`, nomen = kopf.split(' ').at(-1)!
    const w = richtig.split(' '), grund = formen[0].split(' '), stark = g === 'm' || g === 'n', kopfFrage = `Wessen ${nomen}?`
    const m = musterZu(wort), hinten = (t: string) => t.split(' ').at(-1)!
    const falsch = stark
      ? [{ text: `des ${hinten(formen[0])}`, feedback: 'Das Begleitwort stimmt. Prüfe die Endung des Nomens.' }, { text: formen[2], feedback: `«${formen[2]}» antwortet auf «Wem?». Hier heisst die Frage «${kopfFrage}»` }, { text: formen[0], feedback: `«${formen[0]}» ist die Grundform. Sie antwortet auf «Wer oder was?».` }]
      : [{ text: formen[0], feedback: `«${formen[0]}» ist die Grundform. Sie antwortet auf «Wer oder was?».` }, { text: `des ${hinten(formen[0])}`, feedback: '«des» passt nur zu männlichen und sächlichen Nomen.' }, { text: `des ${hinten(formen[0])}s`, feedback: '«des» und die Endung -s passen nur zu männlichen und sächlichen Nomen.' }]
    /* Das falsche Begleitwort: des oder der, eines oder einer */
    const anderes = stark ? w[0].replace(/es$/, 'er') : w[0].replace(/er$/, 'es')
    const falschesNomen = stark ? hinten(formen[0]) : g === 'f' ? `${hinten(formen[0])}s` : /s$/.test(hinten(formen[0])) ? hinten(formen[0]).slice(0, -1) : `${hinten(formen[0])}${/n$/.test(hinten(formen[0])) ? 's' : 'n'}`
    const ende = stark ? 'Männliche und sächliche Nomen bekommen im Genitiv -s oder -es.' : g === 'f' ? 'Weibliche Nomen bekommen im Genitiv keine Endung.' : 'In der Mehrzahl sieht das Nomen im Genitiv aus wie in der Grundform.'
    return {
      art: `v${s}${stark ? 's' : g}`, weg: `${kopfFrage} ${gross(kopf)} ${richtig}. Das ist der Genitiv.`,
      ...(s === 1 ? { frage: `«${alt}» Sage es ohne «von»: «${neu}». Was passt in die Lücke?`, wahl: [{ text: richtig, feedback: '' }, ...falsch] }
        : { frage: 'Sage dasselbe ohne «von». Was kommt in die Lücke?', spiel: { art: 'sFall', oben: alt, unter: mitVon, satz: neu, grund: [formen[0]], richtig: [richtig], ...(auch ? { auch: [auch] } : {}) } as SpracheSpiel }),
      hinweise: [`Stelle die Frage «Wessen?». Hier heisst sie: «${kopfFrage}»`, 'Im Genitiv wird aus «der» und «das» ein «des», und das Nomen bekommt -s oder -es. Aus «die» wird «der», auch in der Mehrzahl.', `Ein ähnliches Beispiel als Muster: das Futter von ${m.formen[2]}: das Futter ${m.formen[3]}.`],
      schritte: () => [
        wahlKarte('Das Begleitwort', `${kopfFrage} Passt «${[w[0], anderes].sort()[0]}» oder «${[w[0], anderes].sort()[1]}»?`, { art: 'wortprobe', wort: w[0], satz: [kopf, '…'], form: w[0], raten: true, wortart: 9, schild: 'Genitiv' }, [w[0], anderes].sort(), w[0], `Die Grundform heisst «${formen[0]}». Ist das Nomen männlich, weiblich, sächlich oder Mehrzahl?`, `Aus «${grund[0]}» wird im Genitiv «${w[0]}».`),
        wahlKarte('Das Nomen', 'Welche Form hat das Nomen jetzt?', { art: 'wortprobe', wort: w.at(-1)!, satz: [`${kopf} ${w.slice(0, -1).join(' ')}`, ''], form: w.at(-1)!, raten: true, wortart: 9, schild: 'Genitiv' }, [w.at(-1)!, falschesNomen].sort(), w.at(-1)!, 'Lies es mit beiden Formen laut.', ende)],
    }
  })
}

/* ---------- Falltabelle: Grundform:Genitiv | Lücken (1 Akkusativ, 2 Dativ, 3 Genitiv) ---------- */
const TABELLE = [`
der Hund:Hundes
die Lehrerin
das Kind:Kindes
der Vater:Vaters
der Arzt:Arztes
die Katze
das Pferd:Pferdes
der Bruder:Bruders
der Koch:Koches
das Mädchen:Mädchens
die Tante
der Freund:Freundes
der Vogel:Vogels
das Baby:Babys
der König:Königs
die Ärztin
der Lehrer:Lehrers
das Huhn:Huhns
der Fisch:Fisches
die Mutter
der Sohn:Sohnes
das Schwein:Schweines
der Tiger:Tigers
die Königin`, `
das Kind:Kindes/Kinds|23
der Hund:Hundes/Hunds|12
die Schwester|23
der Mann:Mannes/Manns|13
mein Bruder:Bruders|12
eine Freundin|23
das Tier:Tieres/Tiers|23
dein Onkel:Onkels|13
ein Dieb:Diebes/Diebs|23
diese Frau|23
der Gast:Gastes/Gasts|12
mein Baby:Babys|23
dieser Clown:Clowns|12
die Maus|23
ein Igel:Igels|13
der Frosch:Frosches/Froschs|12
deine Mutter|23
dieses Pferd:Pferdes/Pferds|23
mein Freund:Freundes/Freunds|13
der Opa:Opas|23
eine Biene|23
dein Hamster:Hamsters|12
das Reh:Rehs/Rehes|23
dieser Koch:Kochs/Koches|13`, `
die Kinder+|123
die Hunde+|123
meine Freunde+|123
die Lehrerinnen+|123
diese Vögel+|123
die Mäuse+|123
deine Brüder+|123
die Schüler+|123
die Babys+|123
meine Tanten+|123
die Pferde+|123
diese Gäste+|123
der alte Mann:Mannes/Manns|123
die nette Ärztin|123
das kleine Kind:Kindes/Kinds|123
mein grosser Bruder:Bruders|123
ein junger Hund:Hundes/Hunds|123
der kranke Vogel:Vogels|123
eine kluge Frau|123
dieser freche Clown:Clowns|123
das müde Pferd:Pferdes/Pferds|123
meine beste Freundin|123
ein starker Mann:Mannes/Manns|123
der neue Trainer:Trainers|123`].map((t) => zeilen(t).map((z) => { const [w, l] = z.split('|'); return { wort: wortVon(w), luecken: [...(l ?? '0123')].map(Number) } }))

/** «Ich helfe» und «.», damit die Form in einen kurzen Satz gleiten kann */
const probesatz = (f: number, g: Genus): [string, string] => (f ? [FALLSATZ[f].replace(' …', ''), '.'] : ['', g === 'p' ? 'sind da.' : 'ist da.'])
export function falltabelle(s: Schwierigkeit): Roh[] {
  const z = zufallVon(4711)
  return TABELLE[s - 1].map(({ wort, luecken }): Roh => {
    const { formen, auch, g } = wort, fragen = formen.map((x, f) => `${FALLNAMEN[f]}: ${x}`).join(', ')
    let spiel: SpracheSpiel
    if (s === 1) {
      const ordnung = mische(z, [0, 1, 2, 3]), karten = ordnung.map((k) => formen[k]), loesungen: number[][] = []
      /* Gleiche Karten (die Tante, die Tante) sind austauschbar */
      const suche = (l: number[]) => { if (l.length === 4) loesungen.push(l); else karten.forEach((k, i) => { if (k === formen[l.length] && !l.includes(i)) suche([...l, i]) }) }
      suche([])
      spiel = { art: 'sPlan', tabelle: true, plan: [6, 7, 8, 9], karten, arten: [0, 0, 0, 0], loesungen }
    } else spiel = { art: 'sFall', tabelle: luecken, satz: formen.map((x, f) => (luecken.includes(f) ? '□' : x)).join(', '), grund: luecken.map(() => formen[0]), richtig: luecken.map((f) => formen[f]), ...(auch ? { auch: luecken.map((f) => (f === 3 ? auch : '')) } : {}) }
    /* Erklärt wird ein Fall, bei dem sich etwas ändert: Dativ oder Genitiv, bei männlichen Nomen auch der Akkusativ */
    const k = s === 1 ? 2 : luecken.find((f) => formen[f] !== formen[0])!, satz = probesatz(k, g), wahl = [...new Set(formen)].sort()
    return {
      art: `t${s}${g}`, spiel, weg: `${fragen}.`,
      frage: s === 1 ? 'Lege jede Karte in die richtige Zeile.' : `Ergänze die Falltabelle zu «${formen[0]}».`,
      hinweise: ['Lies in jeder Zeile zuerst die Frage.', `Setze das Wort in kurze Sätze ein: «… ${probesatz(0, g)[1]}» «Ich sehe …» «Ich helfe …» «Das ist der Name …»`, `Ein ähnliches Nomen als Muster: ${musterZu(wort).formen.join(', ')}.`],
      schritte: () => [
        wahlKarte('Zuerst die Frage', `Gesucht ist der ${FALLNAMEN[k]}. Welche Frage passt zu diesem Satz?`, { art: 'wortprobe', still: true, wort: '', satz, form: '…', wortart: null }, FALLFRAGE.map((t) => `${t}?`), `${FALLFRAGE[k]}?`, 'Lies jede Frage laut mit dem Verb zusammen.', `«${FALLFRAGE[k]}?» gehört zum ${FALLNAMEN[k]}.`),
        wahlKarte('Die Form im Satz', 'Welche Form passt in den Satz?', { art: 'wortprobe', wort: formen[k], satz, form: formen[k], raten: true, wortart: 6 + k, schild: FALLNAMEN[k] }, wahl, formen[k], 'Lies den Satz mit jeder Form laut.', `«${formen[k]}» passt. Diese Form gehört in die Zeile ${FALLNAMEN[k]}.`)],
    }
  })
}

/* ---------- Welcher Fall? Zuerst der gesuchte Fall (N, A, D, G), am Schluss das Wort für die Ersatzprobe (sonst Mann) ---------- */
const FAELLE = [`
A|<Ich> *treffe* {den Trainer}.
N|<Der Clown> *lacht*.
D|<Wir> *helfen* [dem Bauarbeiter].
G|<Das Auto> (des Lehrers) *ist* rot.
A|<Wir> *begleiten* {den Gast}.
N|<Der Zug> *bremst*.|Bus:Busses
D|<Die Jacke> *gehört* [dem Kapitän].
G|<Die Uhr> (des Onkels) *tickt*.
A|<Du> *trägst* {den Koffer}.|Tisch:Tisches
N|<Der Käfig> *wackelt*.|Tisch:Tisches
D|<Ich> *gratuliere* [meinem Freund].
G|<Der Bart> (des Zauberers) *ist* lang.
A|<Lea> *malt* {einen Turm}.|Baum:Baumes
N|<Mein Bruder> *schläft*.
D|<Wir> *winken* [dem Fahrer].
G|<Die Katze> (meines Freundes) *schnurrt*.
A|<Ich> *brauche* {einen Stift}.|Löffel:Löffels
N|<Ein Vogel> *singt*.|Hund:Hundes
D|<Oma> *antwortet* [dem Verkäufer].
G|<Der Rand> (des Tellers) *ist* blau.|Tisch:Tisches
A|<Wir> *rufen* {meinen Hund}.|Vogel:Vogels
N|<Der Ballon> *platzt*.|Reifen:Reifens
D|<Tim> *folgt* [seinem Vater].
G|<Das Dach> (des Stalls) *ist* dicht.|Turm:Turmes`, `
G|<Der Hund> (des Trainers) *bellt* {den Briefträger} *an*.
D|Am Abend *liest* <der Vater> [dem Kind] {eine Geschichte} *vor*.
A|Nach dem Essen *bringt* <der Kellner> [der Dame] {den Mantel}.|Tisch:Tisches
N|Im Zirkus *zeigt* <der Zauberer> [den Kindern] {einen Trick}.
G|In der Garage (meines Onkels) *steht* <ein altes Motorrad>.
D|Zum Geburtstag *schenken* <wir> [dem Lehrer] {einen Kaktus}.
A|Auf dem Markt *kauft* <Oma> [dem Enkel] {einen Apfel}.|Ball:Balles
N|Am Morgen *weckt* <der Hahn> {das ganze Dorf}.
G|<Die Schwester> (des Torwarts) *spielt* auch Fussball.
D|Vor dem Spiel *gibt* <die Trainerin> [ihrem Team] {letzte Tipps}.
A|Im Museum *erklärt* <der Führer> [der Klasse] {den alten Pflug}.|Turm:Turmes
N|In der Pause *leiht* <mein Freund> [der Schülerin] {einen Stift}.
G|Im Schaufenster (des Bäckers) *liegen* <frische Brote>.
D|Mit lauter Stimme *antwortet* <die Schülerin> [dem Direktor].
A|Bei Regen *nimmt* <Mia> {den gelben Schirm} *mit*.|Hut:Hutes
N|Nach dem Sturm *repariert* <der Dachdecker> {das Dach}.
G|<Das Fell> (des Kaninchens) *fühlt* sich weich an.
D|Im Spital *bringt* <Papa> [meinem Bruder] {ein Buch}.
A|Am Bahnhof *zeigt* <Tim> [der Touristin] {den Ausgang}.|Zug:Zuges
N|Im Wald *findet* <ein Pilzsammler> {eine Münze}.
G|<Der Geburtstag> (meines Vaters) *ist* im Mai.
D|Zum Abschied *winkt* <die Familie> [dem Besuch] lange.
A|In der Werkstatt *baut* <Noah> [seiner Katze] {einen Kratzbaum}.|Turm:Turmes
N|Im Winter *füttert* <der Förster> {die Rehe}.`, `
D|[Der Trainerin] *gehört* <der Ball>.
G|<Die Tasche> (der Trainerin) *liegt* auf der Bank.
A|{Die Sängerin} *begrüsst* <der Moderator> zuerst.
N|{Den Kuchen} *isst* <die Lehrerin> allein.
D|[Den Mädchen] *gefällt* <der Tanz>.
G|<Die Schuhe> (der Mädchen) *sind* nass.
A|{Das Schaf} *schert* <der Schäfer> im Frühling.|Hund:Hundes
N|{Den Gegner} *besiegt* <das Mädchen> am Schluss.
D|[Der Grossmutter] *schmeckt* <die Suppe> wunderbar.
G|<Die Küche> (der Grossmutter) *riecht* gut.
A|{Die alte Dame} *führt* <ein Blindenhund> nach Hause.
N|{Den ganzen Käse} *frisst* <die Maus>.|Hund:Hundes
D|[Der kleinen Katze] *folgt* <ein Hund>.
G|<Die Krallen> (der kleinen Katze) *sind* spitz.
A|{Das Baby} *beruhigt* <der Vater> mit einem Lied.
N|{Einen Schneemann} *baut* <die Klasse> im Hof.|Mann:Mannes
D|[Der Künstlerin] *gratuliert* <der Präsident>.
G|<Das Atelier> (der Künstlerin) *ist* hell.
A|{Meine Schwester} *fotografiert* <der Onkel> im Garten.
N|{Den Schatz} *entdeckt* <die Taucherin> im Wrack.
D|[Unserer Klasse] *hilft* <der Hauswart> gern.
G|<Das Zimmer> (unserer Klasse) *ist* gross.|Mann:Mannes
A|{Die Spinne} *trägt* <der Bruder> nach draussen.|Hund:Hundes
N|{Den Frosch} *fängt* <das Kind> im Garten.`].map((t) => zeilen(t).map((z) => { const [f, satz, w = 'Mann:Mannes'] = z.split('|'), fall = 'NADG'.indexOf(f) as Fall, [wort, gen] = w.split(':'); return { x: lies(satz, fall), f: fall, ersatz: [`der ${wort}`, `den ${wort}`, `dem ${wort}`, `des ${gen}`] } }))

/** Zwei Karten: Welche Frage passt zum Satzteil, dann die Ersatzprobe. bild: Farben der Wortkarten vor und nach der Antwort */
export function frageUndProbe(x: Satz, f: Fall, ersatz: string[], bild?: { vorher: string[]; nachher: string[] }): ErkKarte[] {
  const { teil, vor, nach, fragen } = umgebung(x, f), g = (t: string) => (vor ? t : gross(t)), spiel = malen(x, bild ? [6, 7, 8, 9] : [6 + f])
  return [
    wahlKarte('Zuerst die Frage', `Welche Frage passt zu «${teil}»?`, { art: 'satz', spiel, ...(bild ?? { vorher: x.woerter.map(() => ''), nachher: spiel.richtig }) }, fragen, fragen[f], f === 3 ? `«${teil}» gehört zum Nomen «${bezug(x).wort}». Setze dieses Nomen hinter das Fragewort.` : `Lies jede Frage laut und antworte mit «${teil}».`, `«${FALLFRAGE[f]}?» gehört zum ${FALLNAMEN[f]}.`),
    wahlKarte('Ersatzprobe', `Statt «${teil}»: Was passt in den Satz?`, { art: 'wortprobe', wort: g(ersatz[f]), satz: [vor, nach], form: g(ersatz[f]), raten: true, wortart: 6 + f, schild: FALLNAMEN[f] }, ersatz.map(g), g(ersatz[f]), 'Lies den Satz mit jeder Form laut.', `«${ersatz[f]}» passt. Darum ist «${mitte(teil)}» ${FALLNAMEN[f]}.`)]
}
/** Der gefragte Satzteil, was davor und danach steht, und die vier Fragen dazu */
function umgebung(x: Satz, f: Fall) {
  const r = String(6 + f), von = x.rolle.indexOf(r), bis = x.rolle.lastIndexOf(r), punkt = /\.$/.test(x.woerter[bis]) ? '.' : ''
  /* Beim Nominativ stehen die anderen Satzteile in der Frage, sonst nur, wer etwas tut */
  const rest = f ? x.teil[0] : [2, 1].filter((k) => x.teil[k]).map((k) => x.teil[k]).join(' ')
  return { teil: x.woerter.slice(von, bis + 1).map(nurWort).join(' '), vor: x.woerter.slice(0, von).join(' '), nach: `${x.woerter.slice(bis + 1).join(' ')}${punkt}`, rest, fragen: FALLFRAGE.map((t, k) => (f === 3 ? `${t}?` : frage(x, k, rest))) }
}

export function welcherFall(s: Schwierigkeit): Roh[] {
  return FAELLE[s - 1].map(({ x, f, ersatz }): Roh => {
    const { teil, rest } = umgebung(x, f)
    return {
      art: `w${s}${f}`, frage: `«${x.text}» In welchem Fall steht «${teil}»?`, weg: `${f === 3 ? `Wessen ${bezug(x).wort}?` : volleFrage(x, f)} ${gross(teil)}. Das ist der ${FALLNAMEN[f]}.`,
      wahl: [f, ...[0, 1, 2, 3].filter((k) => k !== f)].map((k) => ({ text: FALLNAMEN[k], feedback: k === f ? '' : f === 3 ? `«${teil}» gehört zum Nomen «${bezug(x).wort}». Stelle die Frage mit diesem Nomen.` : `Lies laut: «${frage(x, k, rest)} ${gross(teil)}.» Passt das zusammen?` })),
      hinweise: [`Stelle eine Frage. Die Antwort heisst «${teil}».`, 'Die vier Fragen: Wer oder was? Wen oder was? Wem? Wessen?', `Setze ein männliches Wort ein: ${ersatz[0]}, ${ersatz[1]}, ${ersatz[2]} oder ${ersatz[3]}?`],
      schritte: () => frageUndProbe(x, f, ersatz),
    }
  })
}
