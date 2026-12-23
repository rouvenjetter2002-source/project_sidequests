/*
  «Nomen und die 4 Fälle», Level 5: Fälle im ganzen Satz (docs/FAELLE-STUFE-5.md).
  Jeder Satz ist von Hand bestimmt und kommt nur einmal vor, auch nicht in Level 2 bis 4. Nicht dabei: Verben, die mit zwei Fällen
  vorkommen (rufen, anrufen), mit doppeltem Akkusativ (kosten, lehren), Satzteile mit Präposition und männliche Nomen mit
  besonderer Endung (des Nachbarn). Beim Sortieren fehlen auch Verben, zu denen man leicht einen Dativ dazusetzt (kaufen, kochen, retten)
  oder die je nach Bedeutung einen anderen Fall verlangen (schmecken, reichen, verraten).
*/
import type { ErkKarte } from './erklaerungKarte'
import { fragKarte, frage, gross, lies, malen, verbKarte, zeilen, type Fall, type Satz } from './faelle2'
import { denDem, forme, fragZurLuecke, ohnePlus, personUndSache } from './faelle3'
import { frageUndProbe, wessen } from './faelle4'
import { mische, zufallVon } from './grundStufe1'
import { FALLFRAGE, FALLNAMEN, nurWort, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

const ALLE = [6, 7, 8, 9]
const VIER_FRAGEN = 'Die vier Fragen: Wer oder was? Wen oder was? Wem? Wessen?'
/** Zu jedem Wort der ganze Satzteil, so wie er im Satz steht */
const satzteile = (x: Satz) => x.rolle.map((r) => (Number(r) > 5 ? x.woerter.filter((_, i) => x.rolle[i] === r).map(nurWort).join(' ') : ''))
const bemalen = (x: Satz): SatzSpiel => ({ ...malen(x, ALLE), teile: satzteile(x) })
/** Die Fälle, die im Satz vorkommen, in der Reihenfolge des Fragens: Der Genitiv kommt zuletzt */
const faelleVon = (x: Satz) => ([0, 2, 1, 3] as Fall[]).filter((f) => x.teil[f])

/* ---------- Satz anmalen: <Nominativ>, {Akkusativ}, [Dativ], (Genitiv), *Verb* ---------- */
const ANMALEN = [`
<Der Vater> *kocht* {eine Suppe}.
<Der Enkel> *hilft* [der Grossmutter].
<Die Köchin> *wäscht* {den Salat}.
<Das Pferd> *gehört* [meiner Cousine].
<Das Kind> *isst* {einen Apfel}.
<Die Kinder> *danken* [dem Koch].
<Mein Onkel> *repariert* {das Velo}.
<Der Kuchen> *schmeckt* [der Direktorin].
<Die Katze> *jagt* {den Vogel}.
<Ein Junge> *folgt* [seinem Vater].
<Der Briefträger> *bringt* {ein Paket}.
<Die Band> *gefällt* [den Zuschauern].
<Unsere Lehrerin> *liest* {einen Brief}.
<Mein Bruder> *antwortet* [der Ärztin].
<Der Gärtner> *pflanzt* {eine Tanne}.
<Das Mädchen> *winkt* [den Nachbarinnen].
<Meine Cousine> *malt* {einen Baum}.
<Der Hut> *passt* [dem Zauberer].
<Der Kellner> *poliert* {das Glas}.
<Die Schülerin> *vertraut* [ihrer Lehrerin].
<Ein Hund> *vergräbt* {den Knochen}.
<Das Team> *gratuliert* [dem Torwart].
<Die Klasse> *singt* {einen Kanon}.
<Die Brille> *gehört* [der Professorin].`, `
<Meine Schwester> *leiht* [ihrem Freund] {das Velo}.
<Der Opa> *schenkt* [den Zwillingen] {eine Eisenbahn}.
Heute *zeigt* <die Direktorin> [dem Besuch] {das Schulhaus}.
{Den Schlüssel} *gibt* <der Hauswart> [meiner Mutter].
[Dem Baby] *singt* <die Tante> {ein Schlaflied}.
<Das Mädchen> *bringt* [seiner Grossmutter] {die Zeitung}.
<Der Zauberer> *verrät* [dem Publikum] {seinen Trick}.
{Eine Postkarte} *schickt* <mein Cousin> [der Klasse].
[Der Königin] *reicht* <ein Diener> {den Mantel}.
Nachher *erklärt* <der Förster> [den Kindern] {die Waldregeln}.
<Die Verkäuferin> *empfiehlt* [dem Paar] {einen Film}.
<Unser Trainer> *verspricht* [dem Team] {ein Eis}.
{Das Geheimnis} *erzählt* <der Bruder> [seiner Schwester].
[Den Hühnern] *gibt* <die Bäuerin> {frische Körner}.
<Die Ärztin> *verschreibt* [dem Kind] {einen Hustensaft}.
Gestern *kaufte* <meine Patin> [ihrem Hund] {ein Halsband}.
<Der Kellner> *serviert* [der Familie] {die Pizza}.
{Den Pokal} *überreicht* <die Präsidentin> [dem Sieger].
[Dem Nachbarskind] *leiht* <mein Vater> {die Säge}.
<Die Schüler> *schreiben* [ihrer Lehrerin] {einen Brief}.
Sofort *bringt* <der Hund> [dem Mädchen] {den Ball}.
{Die Rechnung} *zeigt* <der Handwerker> [der Kundin].
[Meinem Onkel] *schickt* <die Firma> {ein Paket}.
<Der Clown> *schenkt* [jedem Kind] {eine rote Nase}.`, `
[Dem Sohn] (der Nachbarin) *schenkt* <mein Onkel> {einen alten Ball}.
<Der Vater> (meiner Freundin) *erklärt* [der Klasse] {das Experiment}.
{Den Hund} (des Försters) *zeigt* <ein Junge> [seiner Mutter].
[Der Tochter] (des Bäckers) *bringt* <die Polizistin> {das Portemonnaie}.
<Die Trainerin> (der Mannschaft) *gibt* [dem Torwart] {neue Handschuhe}.
{Das Rezept} (der Köchin) *verrät* <der Kellner> [den Gästen].
[Den Kindern] (des Direktors) *erzählt* <die Tante> {eine Gruselgeschichte}.
<Der Besitzer> (des Ladens) *schenkt* [jedem Kind] {einen Ballon}.
{Die Schuhe} (des Clowns) *bringt* <ein Helfer> [der Artistin].
[Der Schwester] (meines Vaters) *schickt* <die Klasse> {einen Brief}.
<Die Mutter> (des Mädchens) *leiht* [dem Fahrer] {den Regenschirm}.
{Den Schlüssel} (der Garage) *gibt* <mein Bruder> [der Mechanikerin].
[Dem Hund] (der Bäuerin) *wirft* <der Metzger> {einen Knochen} *zu*.
<Das Team> (der Schule) *überreicht* [dem Direktor] {den Pokal}.
{Das Ende} (des Films) *verrät* <mein Cousin> [seinen Freunden].
[Den Eltern] (der Schüler) *zeigt* <die Lehrerin> {den Stundenplan}.
<Die Enkelin> (des Königs) *schreibt* [der Fee] {einen Zettel}.
{Den Teddy} (des Babys) *gibt* <die Cousine> [seinem Bruder].
[Dem Freund] (meiner Schwester) *erklärt* <der Grossvater> {die Spielregeln}.
<Der Chef> (der Firma) *verspricht* [den Lehrlingen] {einen freien Tag}.
{Den Grundriss} (des Hauses) *zeigt* <die Malerin> [der Kundin].
[Der Frau] (des Zauberers) *bringt* <ein Kaninchen> {den Zauberstab}.
<Das Kind> (der Wirtin) *serviert* [den Gästen] {den Nachtisch}.
{Das Foto} (der Band) *schickt* <der Sänger> [einer Zeitung].`].map((t) => zeilen(t).map((x) => lies(x, 0)))

export function satzAnmalen(s: Schwierigkeit): Roh[] {
  return ANMALEN[s - 1].map((x): Roh => ({
    art: `a${s}${s === 1 ? faelleVon(x)[1] : ''}`, frage: 'Welche Fälle stehen in diesem Satz? Male jeden Satzteil in seiner Farbe an.', spiel: bemalen(x),
    weg: `${([0, 1, 2, 3] as Fall[]).filter((f) => x.teil[f]).map((f) => `${FALLNAMEN[f]}: ${x.teil[f]}`).join('. ')}.`,
    hinweise: ['Suche zuerst das Verb. Es hilft dir beim Fragen.', VIER_FRAGEN, `Beginne mit dieser Frage: «${frage(x, 0)}»`],
    schritte: () => [verbKarte(x, 0), ...faelleVon(x).map((f, i, l): ErkKarte => {
      const da = ['1', ...l.slice(0, i).map((k) => String(6 + k))]
      return f < 3 ? fragKarte(x, f, da, f > 0)
        : spielKarte('Wessen?', `${wessen(x)}? Tippe die Antwort an.`, malen(x, [9], da, x.woerter.map((w) => `«${nurWort(w)}» ist nicht die Antwort. Lies die Frage nochmals laut.`)), `${gross(x.teil[3])}: Das ist der Genitiv.`)
    })],
  }))
}

/* ---------- Fehlerjagd: Satz | Mias Fehler | Ersatzwort:Genitiv pro Fehler. «DN»: Der Dativ ist als Nominativ angemalt ---------- */
const FEHLER = [`
<Die Klasse> *gratuliert* [der Siegerin].|DN
{Den Baum} *fällt* <die Försterin>.|AN|Stamm:Stammes
<Der Arzt> *untersucht* {das Mädchen}.|AD
<Meine Tante> *dankt* [dem Chauffeur].|DA
{Das Fenster} *öffnet* <der Lehrer>.|NA
[Dem Tiger] *schmeckt* <das Fleisch>.|DA|Hund:Hundes
<Ein Schüler> *fragt* {die Lehrerin}.|AD
[Meiner Mutter] *gefällt* <der Garten>.|DN
<Die Grosseltern> *begrüssen* {den Besuch}.|AD
<Das Velo> *gehört* [der Trainerin].|DG
{Die Suppe} *rührt* <der Koch>.|AN|Brei:Breis
<Der Hund> *gehorcht* [seiner Besitzerin].|DA
{Einen Kaktus} *giesst* <die Nachbarin>.|NA
<Der Bus> *überholt* {das Postauto}.|AN|Traktor:Traktors
[Den Kindern] *hilft* <die Feuerwehr>.|DA
<Die Pilotin> *vertraut* [dem Mechaniker].|DA
{Das Baby} *trägt* <der Vater>.|AN
<Der Schal> *gehört* [meinem Cousin].|DA
<Unsere Klasse> *gewinnt* {den Wettkampf}.|AD|Pokal:Pokals
[Der Schülerin] *antwortet* <der Direktor>.|DN
<Das Eichhörnchen> *versteckt* {eine Nuss}.|AD|Zapfen:Zapfens
<Die Musik> *gefällt* [den Gästen].|DA
{Meinen Bruder} *weckt* <die Katze>.|NA|Hund:Hundes
<Ein Detektiv> *verfolgt* {die Diebin}.|AD`, `
{Den Brief} *gibt* <der Pöstler> [meiner Mutter].|AD|Zettel:Zettels
<Die Lehrerin> *erklärt* [den Schülerinnen] {das Thermometer}.|DA
[Der Tänzerin] *schenkt* <ein Zuschauer> {eine Rose}.|DN
<Mein Grossvater> *zeigt* [dem Enkel] {die Werkstatt}.|AN|Garten:Gartens
{Das Paket} *bringt* <der Kurier> [der Firma].|AN|Koffer:Koffers
<Die Wirtin> *empfiehlt* [den Wanderern] {die Suppe}.|AD|Kuchen:Kuchens
[Meinem Hund] *kauft* <die Tierärztin> {einen Korb}.|DA|Kater:Katers
<Das Mädchen> *erzählt* [der Freundin] {einen Witz}.|DG
{Die Medaille} *überreicht* <der Bürgermeister> [dem Läufer].|NA
<Ein Matrose> *schreibt* [seiner Familie] {eine Flaschenpost}.|AN|Brief:Briefes
[Dem Schaf] *gibt* <die Hirtin> {frisches Gras}.|DA|Hund:Hundes
<Die Tante> *strickt* [dem Baby] {eine Mütze}.|AD|Schal:Schals
{Den Ausweis} *zeigt* <die Touristin> [dem Zöllner].|NA
<Der Verkäufer> *reicht* [der Kundin] {die Tüte}.|DN
[Den Fischen] *gibt* <mein Bruder> {das Futter}.|DA|Hund:Hundes
<Unsere Nachbarin> *leiht* [meinem Vater] {den Rasenmäher}.|DA
{Den Song} *widmet* <die Sängerin> [ihrem Publikum].|AN|Tanz:Tanzes
<Der Maler> *verkauft* [dem Museum] {ein Gemälde}.|AD|Teppich:Teppichs
[Der Katze] *bringt* <das Kind> {einen Fisch}.|NA
<Die Zahnärztin> *schenkt* [den Kindern] {eine Zahnbürste}.|DA
{Einen Tee} *kocht* <der Onkel> [seiner Frau].|AD|Kaffee:Kaffees
<Das Paar> *zeigt* [den Freunden] {die Ferienfotos}.|DA
[Einer Dame] *hält* <der Portier> {die Tür} *auf*.|DN
<Die Klasse> *verspricht* [der Lehrerin] {einen Blumenstrauss}.|DG`, `
[Der Tochter] (des Kochs) *zeigt* <die Kellnerin> {den Garten}.|DN NA
<Der Hund> (der Gärtnerin) *bringt* [dem Kind] {einen Stock}.|GD DA
{Das Auto} (des Direktors) *leiht* <sein Bruder> [der Schauspielerin].|AN NA|Wagen:Wagens
[Dem Kater] (meiner Tante) *gibt* <der Tierarzt> {eine Spritze}.|DA GD|Hund:Hundes
<Die Schwester> (des Kapitäns) *schreibt* [der Reporterin] {einen Brief}.|DG AD|Mann:Mannes Text:Textes
{Den Preis} (der Uhr) *verrät* <die Verkäuferin> [dem Kind].|AD DA|Wert:Wertes
[Den Fans] (der Band) *schenkt* <der Sänger> {ein Konzert}.|GD AN|Mann:Mannes Tanz:Tanzes
<Das Baby> (der Lehrerin) *zeigt* [den Kindern] {seinen Schnuller}.|GN DA
{Die Tasche} (der Ärztin) *bringt* <ein Pfleger> [der Patientin].|AN DG|Koffer:Koffers
[Dem Vater] (des Mädchens) *erklärt* <die Trainerin> {die Übung}.|NA AN|Mann:Mannes Sprung:Sprunges
<Der Freund> (meines Bruders) *kauft* [seiner Mutter] {eine Kette}.|DA AD|Mann:Mannes Ring:Ringes
{Den Koffer} (des Sängers) *gibt* <der Fahrer> [der Managerin].|AN DN|Schirm:Schirmes
[Der Besitzerin] (des Hotels) *überreicht* <der Gast> {den Schlüssel}.|DN NA
<Die Kinder> (der Nachbarin) *backen* [meinem Vater] {einen Kuchen}.|GD DA
{Das Bild} (der Malerin) *schickt* <der Händler> [einem Sammler].|AN NA|Rahmen:Rahmens
[Dem Pferd] (der Reiterin) *gibt* <ein Mädchen> {einen Apfel}.|DA NA|Hund:Hundes
<Der Sohn> (des Bauarbeiters) *zeigt* [seiner Klasse] {den Bagger}.|DG AD|Mann:Mannes Kran:Kranes
{Den Brief} (der Königin) *liest* <ein Diener> [dem Volk] *vor*.|GD DA
[Den Gästen] (des Restaurants) *serviert* <die Chefin> {die Nachspeise}.|DA AN|Mann:Mannes Kuchen:Kuchens
<Die Katze> (meiner Cousine) *bringt* [dem Grossvater] {eine Maus}.|GN DA
{Den Blumenstrauss} (der Klasse) *gibt* <eine Schülerin> [der Lehrerin].|AN DG|Korb:Korbes
[Der Oma] (des Torwarts) *schickt* <der Klub> {ein Trikot}.|DN AD|Mann:Mannes Schal:Schals
<Der Kapitän> (des Schiffes) *erzählt* [den Matrosen] {eine Sage}.|DA AN|Mann:Mannes Witz:Witzes
{Den Hut} (des Detektivs) *reicht* <die Zeugin> [der Kommissarin].|AD NA|Mantel:Mantels`].map((t) => zeilen(t).map((z) => {
  const [satz, fehler, worte = ''] = z.split('|'), w = worte.split(' ')
  return { x: lies(satz, 0), fehler: fehler.split(' ').map((f, i) => { const [ist, mia] = [...f].map((b) => 'NADG'.indexOf(b) as Fall), [wort, gen] = (w[i] || 'Mann:Mannes').split(':'); return { ist, mia, ersatz: [`der ${wort}`, `den ${wort}`, `dem ${wort}`, `des ${gen}`] } }) }
}))

export function fallFehler(s: Schwierigkeit): Roh[] {
  return FEHLER[s - 1].map(({ x, fehler }): Roh => {
    const spiel = bemalen(x)
    /** So sieht der Satz aus, wenn die ersten n Fehler verbessert sind */
    const stand = (n: number) => spiel.richtig.map((r) => { const f = fehler.slice(n).find((y) => r === String(6 + y.ist)); return f ? String(6 + f.mia) : r })
    return {
      art: `j${s}`, frage: `Mia hat ${s === 3 ? 'zwei Satzteile' : 'einen Satzteil'} falsch angemalt. Finde ${s === 3 ? 'beide' : 'ihn'} und male richtig an.`, spiel: { ...spiel, mia: stand(0) },
      weg: fehler.map(({ ist }) => `«${x.teil[ist]}»: ${ist === 3 ? `${wessen(x)}?` : `${FALLFRAGE[ist]}?`} Das ist der ${FALLNAMEN[ist]}.`).join(' '),
      hinweise: ['Prüfe jeden Satzteil mit seiner Frage.', VIER_FRAGEN, 'Schau auch genau auf das erste Wort im Satz. Am Anfang steht nicht immer der Nominativ.'],
      schritte: () => fehler.flatMap(({ ist, ersatz }, i) => {
        const [a, b] = frageUndProbe(x, ist, ersatz, { vorher: stand(i), nachher: stand(i + 1) })
        return i ? [{ ...a, titel: 'Der zweite Fehler' }, b] : [a, b]
      }),
    }
  })
}

/* ---------- Verben sortieren: Verb | Satz mit Lücke | Ersatzwort. Verben mit beiden Fällen: Satz | Sache ---------- */
interface Verb { v: string; /** 0 Akkusativ, 1 Dativ, 2 beide */ korb: 0 | 1 | 2; satz: string; wort: string }
const verben = (t: string, korb: 0 | 1 | 2) => zeilen(t).map((z): Verb => { const [v, satz, wort = 'Mann'] = z.split('|'); return { v, satz, korb, wort } })
const AKK = verben(`
sehen|Ich sehe □.
suchen|Ich suche □.
hören|Ich höre □.
fragen|Ich frage □.
kennen|Ich kenne □.
treffen|Ich treffe □.
lieben|Ich liebe □.
umarmen|Ich umarme □.
begrüssen|Ich begrüsse □.
wecken|Ich wecke □.
loben|Ich lobe □.
stören|Ich störe □.
verlieren|Ich verliere □.|Schlüssel
vergessen|Ich vergesse □.|Schirm
verfolgen|Ich verfolge □.
bemerken|Ich bemerke □.
besiegen|Ich besiege □.
trinken|Ich trinke □.|Tee
essen|Ich esse □.|Apfel
streicheln|Ich streichle □.|Hund`, 0)
const DAT = verben(`
helfen|Ich helfe □.
danken|Ich danke □.
folgen|Ich folge □.
antworten|Ich antworte □.
gratulieren|Ich gratuliere □.
winken|Ich winke □.
vertrauen|Ich vertraue □.
gehorchen|Ich gehorche □.
begegnen|Ich begegne □.
zuhören|Ich höre □ zu.
zuschauen|Ich schaue □ zu.
misstrauen|Ich misstraue □.
gehören|Das Velo gehört □.
gefallen|Das Lied gefällt □.
passen|Der Hut passt □.
fehlen|Das Geld fehlt □.`, 1)
const BEIDE = verben(`
geben|Ich gebe □.|Ball
zeigen|Ich zeige □.|Weg
schenken|Ich schenke □.|Kuchen
bringen|Ich bringe □.|Brief
erzählen|Ich erzähle □.|Witz
erklären|Ich erkläre □.|Plan
leihen|Ich leihe □.|Schirm
schicken|Ich schicke □.|Koffer
empfehlen|Ich empfehle □.|Film
erlauben|Ich erlaube □.|Ausflug
versprechen|Ich verspreche □.|Lohn
überreichen|Ich überreiche □.|Pokal`, 2)
/** «Ich folge …», «Ich höre … zu» */
const anfangVon = (x: Verb) => x.satz.replace('□', '…').replace(/(?<=…)\.$/, '').replace(/\.$/, '')
const mitForm = (x: Verb, form: string) => x.satz.replace('□', form)

export function verbenSortieren(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9880 + s), schon = new Set<string>()
  /* Leicht: nur Verben, die man mit «ich» sagen kann */
  const quelle = [AKK, s === 1 ? DAT.filter((x) => x.satz.startsWith('Ich')) : DAT, BEIDE], oft = new Map<string, number>()
  const VERTEILT = s === 1 ? [[2, 2, 0], [1, 3, 0], [2, 2, 0], [3, 1, 0]] : s === 2 ? [[3, 2, 0], [2, 3, 0]] : [[2, 2, 2], [1, 2, 3], [2, 1, 3], [2, 2, 2]]
  return Array.from({ length: 24 }, (_, i): Roh => {
    let l: Verb[]
    /* Selten gebrauchte Verben kommen zuerst dran. Keine Mischung kommt zweimal vor */
    do l = VERTEILT[i % VERTEILT.length].flatMap((n, k) => mische(z, quelle[k]).sort((a, b) => (oft.get(a.v) ?? 0) - (oft.get(b.v) ?? 0)).slice(0, n)); while (schon.has(l.map((x) => x.v).sort().join()))
    schon.add(l.map((x) => x.v).sort().join())
    for (const x of l) oft.set(x.v, (oft.get(x.v) ?? 0) + 1)
    const w = mische(z, l), koerbe = ['Akkusativ', 'Dativ', 'Dativ und Akkusativ'].slice(0, s === 3 ? 3 : 2), name = (x: Verb) => (s === 1 ? anfangVon(x).replace(/^I/, 'i') : x.v)
    const zeigen = w.find((x) => x.korb === (s === 3 ? 2 : 1))!
    return {
      art: `v${s}`, frage: s === 3 ? 'Welchen Fall verlangt das Verb neben dem Nominativ? Manche verlangen zwei. Lege jede Karte in den richtigen Korb.' : 'Welchen Fall verlangt das Verb neben dem Nominativ? Lege jede Karte in den richtigen Korb.',
      weg: `${koerbe.map((k, n) => `${k}: ${w.filter((x) => x.korb === n).map((x) => x.v).join(', ')}`).join('. ')}.`,
      spiel: { art: 'sKoerbe', koerbe, karten: w.map(name), richtig: w.map((x) => x.korb), tipp: 'Mache mit jedem Verb einen kurzen Satz.',
        tipps: w.map((x) => (s === 3 ? `Prüfe «${x.v}» mit zwei Fragen: «Wem?» und «Wen oder was?» Passt nur eine, oder passen beide?` : `Prüfe «${name(x)}». Sage laut: «${mitForm(x, `den ${x.wort}`)}» «${mitForm(x, `dem ${x.wort}`)}» Was klingt richtig?`)) },
      hinweise: ['Mache mit jedem Verb einen kurzen Satz.', 'Frage mit dem Verb: «Wen oder was …?» oder «Wem …?»', s === 3 ? 'Manche Verben brauchen beides, zum Beispiel: «Ich schreibe dem Mann den Brief.»' : 'Setze «den Mann» und «dem Mann» ein. «den» gehört zum Akkusativ, «dem» zum Dativ.'],
      schritte: () => (s === 3 ? beideWeg(zeigen) : dativWeg(zeigen)),
    }
  })
}
function dativWeg(x: Verb): ErkKarte[] {
  const [vor, nach] = x.satz.split('□')
  return [fragZurLuecke(vor.trim(), nach.trim(), 2), denDem('Die Form im Satz', '', vor.trim(), nach.trim(), x.wort, 2, (p) => `«${p}» passt. «${x.v}» gehört in den Korb Dativ.`)]
}
/** Zuerst fehlt die Person, dann die Sache: Das Verb braucht beides */
function beideWeg(x: Verb): ErkKarte[] {
  const vor = x.satz.split('□')[0].trim(), person = fragZurLuecke(vor, `den ${x.wort}.`, 2), sache = fragZurLuecke(`${vor} dem Mann`, '.', 1), lob = `Auch «Wen oder was?» passt. «${x.v}» gehört in den Korb «Dativ und Akkusativ».`
  return [{ ...person, titel: 'Die erste Frage' }, { ...sache, titel: 'Die zweite Frage', lob, loesung: lob }]
}

/* ---------- Satz fertig bauen ---------- */
/** Wort:Genitiv | Satz | Fall | Frage ohne Fragewort | Muster */
const WAEHLEN = `
Mann:Mannes|Der Arzt hilft □.|D|hilft der Arzt|Ich helfe dem Hund.
Dieb:Diebes|Die Polizei jagt □.|A|jagt die Polizei|Ich jage den Vogel.
Lehrer:Lehrers|Die Klasse dankt □.|D|dankt die Klasse|Ich danke dem Arzt.
Kuchen:Kuchens|Die Kinder essen □.|A|essen die Kinder|Ich esse den Apfel.
Sieger:Siegers|Das Publikum gratuliert □.|D|gratuliert das Publikum|Ich gratuliere dem Sänger.
Zug:Zuges|Mein Onkel verpasst □.|A|verpasst mein Onkel|Ich verpasse den Film.
Esel:Esels|Das Heu schmeckt □.|D|schmeckt das Heu|Der Fisch schmeckt dem Kater.
Ball:Balles|Der Torwart hält □.|A|hält der Torwart|Ich halte den Becher.
Hund:Hundes|Die Leine gehört □.|D|gehört die Leine|Der Stift gehört dem Lehrer.
Freund:Freundes|Mia umarmt □.|A|umarmt Mia|Ich umarme den Teddy.
Grossvater:Grossvaters|Der Enkel folgt □.|D|folgt der Enkel|Ich folge dem Weg.
Berg:Berges|Wir besteigen □.|A|besteigen wir|Ich besteige den Turm.
Kapitän:Kapitäns|Die Matrosen gehorchen □.|D|gehorchen die Matrosen|Der Hund gehorcht dem Mann.
Strauch:Strauches|Die Gärtnerin schneidet □.|A|schneidet die Gärtnerin|Ich schneide den Käse.
Clown:Clowns|Die roten Schuhe passen □.|D|passen die roten Schuhe|Der Hut passt dem Zauberer.
Schatz:Schatzes|Die Piraten suchen □.|A|suchen die Piraten|Ich suche den Schlüssel.
Bruder:Bruders|Lea vertraut □.|D|vertraut Lea|Ich vertraue dem Arzt.
Fussballer:Fussballers|Die Fans lieben □.|A|lieben die Fans|Ich liebe den Winter.
Fahrer:Fahrers|Das Kind winkt □.|D|winkt das Kind|Ich winke dem Gärtner.
Räuber:Räubers|Der Zeuge erkennt □.|A|erkennt der Zeuge|Ich erkenne den Sänger.
Onkel:Onkels|Die neue Wohnung gefällt □.|D|gefällt die neue Wohnung|Das Lied gefällt dem Vater.
Tisch:Tisches|Die Kellnerin putzt □.|A|putzt die Kellnerin|Ich putze den Ofen.
Direktor:Direktors|Die Schülerin antwortet □.|D|antwortet die Schülerin|Ich antworte dem Trainer.
Käfer:Käfers|Das Mädchen beobachtet □.|A|beobachtet das Mädchen|Ich beobachte den Frosch.`
/** Grundform | Satz | Fall | Frage ohne Fragewort | Muster | Ersatzwort */
const TIPPEN = `
mein Freund|Ich vertraue □.|D|vertraue ich|Ich vertraue dem Arzt.
die Sängerin|Das Publikum bewundert □.|A|bewundert das Publikum|Ich bewundere den Clown.
meine Grossmutter|Das Sofa gehört □.|D|gehört das Sofa|Der Stift gehört dem Lehrer.
ein Brief|Meine Tante schreibt □.|A|schreibt meine Tante|Ich schreibe den Text.|Satz
das Nachbarskind|Wir begegnen □.|D|begegnen wir|Ich begegne dem Förster.
dein Vater|Ich kenne □.|A|kenne ich|Ich kenne den Weg.
diese Frau|Der Dieb droht □.|D|droht der Dieb|Ich drohe dem Räuber.
ein Fehler|Die Schülerin bemerkt □.|A|bemerkt die Schülerin|Ich bemerke den Geruch.|Fleck
meine Eltern+|Das Haus gehört □.|D|gehört das Haus|Das Boot gehört dem Fischer.
der Wolf|Die Schafe fürchten □.|A|fürchten die Schafe|Ich fürchte den Sturm.|Hund
die Trainerin|Alle Spieler gehorchen □.|D|gehorchen alle Spieler|Ich gehorche dem Vater.
mein Regenschirm|Ich vergesse □.|A|vergesse ich|Ich vergesse den Termin.|Hut
ein Mädchen|Die Krone passt □.|D|passt die Krone|Der Hut passt dem Zauberer.
diese Aufgabe|Niemand versteht □.|A|versteht niemand|Ich verstehe den Satz.|Text
dein Bruder|Der Pullover steht □ gut.|D|steht der Pullover gut|Der Hut steht dem Opa gut.
der Regenbogen|Die Kinder bestaunen □.|A|bestaunen die Kinder|Ich bestaune den Turm.|Berg
die Gäste+|Der Nachtisch schmeckt □.|D|schmeckt der Nachtisch|Der Fisch schmeckt dem Kater.
mein Zahn|Der Zahnarzt zieht □.|A|zieht der Zahnarzt|Ich ziehe den Schlitten.|Nagel
eine Freundin|Lea verzeiht □.|D|verzeiht Lea|Ich verzeihe dem Vater.
ein Igel|Wir beobachten □.|A|beobachten wir|Ich beobachte den Frosch.|Vogel
das Opfer|Die Sanitäterin hilft □.|D|hilft die Sanitäterin|Ich helfe dem Gärtner.
meine Schuhe+|Ich suche □.|A|suche ich|Ich suche den Schlüssel.|Hut
dieser Hund|Die Katze misstraut □.|D|misstraut die Katze|Ich misstraue dem Räuber.
ein Pokal|Unser Team gewinnt □.|A|gewinnt unser Team|Ich gewinne den Wettkampf.|Preis`
/** Grundformen der Reihe nach | Satz | Muster. «AD»: zuerst die Sache */
const ZWEI = `
das Kind, der Apfel|Der Vater gibt □ □.|Ich gebe dem Hund den Knochen.
die Nachbarin, ein Korb|Wir bringen □ □.|Ich bringe dem Opa den Tee.
meine Eltern+, der Brief|Die Schule schickt □ □.|Ich schicke dem Onkel den Schlüssel.
der Gast, die Stadt|Der Taxifahrer zeigt □ □.|Ich zeige dem Arzt den Zahn.
mein Bruder, ein Film|Der Verkäufer empfiehlt □ □.|Ich empfehle dem Onkel den Käse.
der Ring, seine Frau|□ schenkt der Mann □.|Ich schenke dem Vater den Kalender.|AD
die Kinder+, eine Geschichte|Der Grossvater erzählt □ □.|Ich erzähle dem Freund den Traum.
das Baby, der Schoppen|Die Mutter gibt □ □.|Ich gebe dem Hund den Knochen.
ein Freund, mein Schlitten|Ich leihe □ □.|Ich leihe dem Onkel den Hammer.
der Unfall, die Polizistin|□ beschreibt die Zeugin □.|Ich beschreibe dem Arzt den Schmerz.|AD
die Lehrerin, ein Kaktus|Das Mädchen schenkt □ □.|Ich schenke dem Vater den Kalender.
die Fische+, das Futter|Meine Schwester gibt □ □.|Ich gebe dem Hund den Knochen.
der Grossvater, ein Stuhl|Ich bringe □ □.|Ich bringe dem Lehrer den Stift.
der Geheimcode, mein Cousin|□ verrate ich □.|Ich verrate dem Freund den Trick.|AD
die Kundin, der Schuh|Der Verkäufer reicht □ □.|Ich reiche dem Vater den Teller.
ein Kind, der Weg|Die Polizei erklärt □ □.|Ich erkläre dem Opa den Computer.
dein Hund, ein Trick|Du zeigst □ □.|Ich zeige dem Arzt den Zahn.
der Kuchen, die Gäste+|□ serviert die Wirtin □.|Ich serviere dem Direktor den Kaffee.|AD
meine Tante, ein Blumenstrauss|Wir überreichen □ □.|Ich überreiche dem Sieger den Pokal.
die Wanderer+, der Gipfel|Der Hirte zeigt □ □.|Ich zeige dem Arzt den Zahn.
der Hammer, die Schreinerin|□ gibt der Lehrling □.|Ich gebe dem Hund den Knochen.|AD
das Team, ein Sieg|Der Trainer verspricht □ □.|Ich verspreche dem Bruder den Nachtisch.
die Enkel+, der Dachboden|Die Grosseltern zeigen □ □.|Ich zeige dem Arzt den Zahn.
eine Detektivin, der Schlüssel|Der Hauswart übergibt □ □.|Ich übergebe dem Förster den Brief.`
const bauHinweise = (muster: string): [string, string, string] => ['Schau auf das Verb. Welche Frage passt dazu?', '«Wen oder was?» gehört zum Akkusativ, «Wem?» zum Dativ.', `Ein ähnlicher Satz mit demselben Verb als Muster: «${muster}»`]
/** «Wen oder was hilft der Arzt?» oder «Wem hilft der Arzt?» */
const zweiFragen = (rest: string) => `Frage mit dem Verb: «${FALLFRAGE[1]} ${rest}?» oder «${FALLFRAGE[2]} ${rest}?» Was passt?`

export function satzBauen(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(WAEHLEN).map((t): Roh => {
    const [w, satz, fall, rest, muster] = t.split('|'), [wort, genitiv] = w.split(':'), f: Fall = fall === 'D' ? 2 : 1, [vor, nach] = satz.split('□'), formen = [`der ${wort}`, `den ${wort}`, `dem ${wort}`, `des ${genitiv}`]
    const falsch = ['Das ist der Nominativ. Er sagt, wer oder was etwas tut.', '', '', 'Das ist der Genitiv. Er antwortet auf «Wessen?».']
    return {
      art: `f1${f}`, frage: `«${satz}» Welche Form verlangt das Verb?`, weg: `${vor}${formen[f]}${nach} Das ist der ${FALLNAMEN[f]}.`,
      wahl: [f, ...[0, 1, 2, 3].filter((k) => k !== f)].map((k) => ({ text: formen[k], feedback: k === f ? '' : falsch[k] || zweiFragen(rest) })), hinweise: bauHinweise(muster),
      schritte: () => [fragZurLuecke(vor.trim(), nach.trim(), f), denDem('Die Form im Satz', '', vor.trim(), nach.trim(), wort, f, (p) => `«${p}» passt. Das ist der ${FALLNAMEN[f]}.`)],
    }
  })
  if (s === 2) return zeilen(TIPPEN).map((t): Roh => {
    const [grund, satz, fall, rest, muster, ersatz = 'Mann'] = t.split('|'), f: Fall = fall === 'D' ? 2 : 1, [vor, nach] = satz.split('□'), g = ohnePlus(grund), richtig = forme(grund, f)
    return {
      art: `f2${f}`, frage: `Setze «${g}» in der Form ein, die das Verb verlangt.`, weg: `${vor}${richtig}${nach} Das ist der ${FALLNAMEN[f]}.`,
      spiel: { art: 'sFall', satz, grund: [g], richtig: [richtig], verbfrage: rest }, hinweise: bauHinweise(muster),
      schritte: () => [fragZurLuecke(vor.trim(), nach.trim(), f), denDem('Ersatzprobe', g, vor.trim(), nach.trim(), ersatz, f, (p) => `«${p}» passt, also ${FALLNAMEN[f]}. ${richtig === g ? `Bei «${g}» ändert sich dabei nichts.` : `Darum heisst es «${richtig}».`}`)],
    }
  })
  return zeilen(ZWEI).map((t): Roh => {
    const [worte, satz, muster, folge] = t.split('|'), grund = worte.split(', '), faelle: Fall[] = folge ? [1, 2] : [2, 1], teile = satz.split('□')
    const formen = grund.map((g, i) => forme(g, faelle[i])), richtig = formen.map((r, i) => (!i && !teile[0] ? gross(r) : r))
    return {
      art: `f3${faelle.join('')}`, frage: 'Setze die Wörter der Reihe nach in der richtigen Form ein.', weg: `${teile.map((x, i) => x + (richtig[i] ?? '')).join('')} ${formen.map((r, i) => `«${r}»: ${FALLNAMEN[faelle[i]]}.`).join(' ')}`,
      spiel: { art: 'sFall', satz, grund: grund.map(ohnePlus), richtig, fragen: [2, 1] }, hinweise: bauHinweise(muster), schritte: () => personUndSache(satz, grund, faelle),
    }
  })
}
