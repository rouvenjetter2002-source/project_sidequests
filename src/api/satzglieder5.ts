/* Satzglieder, Level 5: das Präpositionalobjekt und der Unterschied zum Adverbiale. Schreibweise der Sätze: siehe satzgliederSatz.ts */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { wortSchluessel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { liesSatz, type AdvFrage, type ProArt, type Satz } from './satzgliederSatz'
import { bild, praedikatKarte, stelle } from './satzglieder3'

/** Farben des Adverbiales und des Präpositionalobjekts (WORTFARBEN) */
const ADV = 24, PRO = 25
const PO = 'Präpositionalobjekt'
/** Auf schmalen Knöpfen trennt das Handy hier, sonst sieht man das Zeichen nicht */
const PO_TRENNBAR = 'Präpositional\u00adobjekt'
const FRAGE: Record<AdvFrage, string> = { z: 'Wann', l: 'Wie lange', o: 'Wo', h: 'Wohin', a: 'Wie', g: 'Warum' }
const SINN: Record<AdvFrage, string> = { z: 'der Zeit', l: 'der Zeit', o: 'des Ortes', h: 'des Ortes', a: 'der Art', g: 'des Grundes' }
/** Verben mit dieser festen Präposition, für Tipps und Beispiele */
const BEISPIEL: Record<string, string[]> = {
  an: ['denken', 'glauben'], auf: ['warten', 'hoffen'], über: ['lachen', 'sich ärgern'], vor: ['sich fürchten', 'warnen'], um: ['bitten', 'sich kümmern'],
  von: ['träumen', 'erzählen'], mit: ['telefonieren', 'sich beschäftigen'], nach: ['suchen', 'duften'], für: ['sich interessieren', 'sorgen'], gegen: ['kämpfen', 'protestieren'],
}
const beispiel = (p: string, inf: string) => BEISPIEL[p].find((v) => v !== inf)!
/** Die Präposition ohne Artikel: aus «am» wird «an» */
const praep = (t: string) => { const w = t.split(' ')[0].toLowerCase(); return ({ am: 'an', im: 'in', zum: 'zu', zur: 'zu', vom: 'von', beim: 'bei' } as Record<string, string>)[w] ?? w }
const womit = (p: string) => `Wo${/^[aeiouäöü]/.test(p) ? 'r' : ''}${p}`
const mitPerson = (p: string, dativ: boolean) => `${gross(p)} ${dativ ? 'wem' : 'wen'}`
const DATIV = /^(von|vor|mit|nach|zu|bei|aus)$/
/** Das Fragewort zum Präpositionalobjekt: Sache «Worauf», Person «Auf wen» oder «Mit wem» */
export const proWort = (t: string, art: ProArt) => (art === 's' ? womit(praep(t)) : mitPerson(praep(t), art === 'd'))
const wortZu = (s: Satz, nr: number) => (s.adv[nr] ? FRAGE[s.adv[nr]] : nr === s.pro ? proWort(s.teile[nr], s.proArt!) : 'Wer oder was')
/** Reihenfolge in der Frage: Prädikat, Subjekt, der Rest */
const frageFolge = (s: Satz, nr: number) => [s.verb[0], ...(nr === s.subjekt ? [] : [s.subjekt]), ...s.glieder.filter((i) => i !== s.subjekt && i !== nr)]
const fragSatz = (s: Satz, nr: number, wort = wortZu(s, nr)) => {
  const v = s.teile[s.verb[0]], ohne = v.replace(/ (sich|uns)$/, ''), sich = v.slice(ohne.length + 1), rest = frageFolge(s, nr).slice(1).map((i) => s.teile[i])
  return `${wort} ${[ohne, ...(sich ? [sich] : []), ...rest].join(' ')}?`
}
/** Nur mit Prädikat und Subjekt */
const kurzeFrage = (s: Satz, wort: string) => `${wort} ${s.teile[s.verb[0]]} ${s.teile[s.subjekt]}?`

/* ---------- 1. Verb und Präposition ---------- */
/** Satz | Präposition | Grundform | drei andere, die hier nicht gehen */
const LEICHT = `
Ich warte □ den Bus.|auf|warten|an,über,vor
Nina träumt □ einem Pferd.|von|träumen|an,um,für
Das Kind fürchtet sich □ der Dunkelheit.|vor|sich fürchten|an,über,um
Wir lachen □ den Witz.|über|lachen|von,um,vor
Papa kümmert sich □ das Essen.|um|sich kümmern|an,auf,vor
Der Detektiv sucht □ einer Spur.|nach|suchen|um,gegen,für
Lea interessiert sich □ Dinosaurier.|für|sich interessieren|an,nach,um
Der Ritter kämpft □ den Drachen.|gegen|kämpfen|an,vor,nach
Mia denkt □ den Ausflug.|an|denken|auf,vor,um
Oma freut sich □ das Geschenk.|über|sich freuen|gegen,vor,um
Der Lehrer spricht □ den Eltern.|mit|sprechen|an,um,gegen
Ben bittet □ ein Glas Wasser.|um|bitten|an,auf,über
Die Wanderer achten □ den Weg.|auf|achten|an,um,vor
Sara erinnert sich □ ihren Geburtstag.|an|sich erinnern|vor,um,nach
Der Kuchen schmeckt □ Zimt.|nach|schmecken|an,um,für
Die Familie spart □ ein Zelt.|für|sparen|vor,um,nach
Der Forscher beschäftigt sich □ Vulkanen.|mit|sich beschäftigen|von,um,für
Der Schirm schützt □ dem Regen.|vor|schützen|an,um,über
Nico ärgert sich □ den Lärm.|über|sich ärgern|an,um,von
Die Klasse erzählt □ dem Museum.|von|erzählen|um,für,gegen
Ali verzichtet □ den Nachtisch.|auf|verzichten|an,von,um
Die Leute protestieren □ den Lärm.|gegen|protestieren|an,um,vor
Das Kind glaubt □ den Osterhasen.|an|glauben|um,vor,über
Die Kinder streiten □ den Ball.|um|streiten|an,vor,nach`
/** Satz | Präposition | Grundform | zweite richtige Präposition */
const MITTEL = `
Tim denkt □ seine Ferien.|an|denken|
Der Hund wartet □ sein Futter.|auf|warten|
Lea träumt □ einer Reise.|von|träumen|
Opa kümmert sich □ die Rosen.|um|sich kümmern|
Die Maus fürchtet sich □ der Falle.|vor|sich fürchten|
Sara freut sich □ die neue Jacke.|über|sich freuen|auf
Nino interessiert sich □ alte Münzen.|für|sich interessieren|
Das Publikum lacht □ den Clown.|über|lachen|
Der Polizist fragt □ dem Ausweis.|nach|fragen|
Mia verzichtet □ den Zucker.|auf|verzichten|
Das Team kämpft □ den Pokal.|um|kämpfen|für
Oma erinnert sich □ ihre Schulzeit.|an|sich erinnern|
Der Bäcker telefoniert □ seinem Bruder.|mit|telefonieren|
Die Suppe riecht □ Knoblauch.|nach|riechen|
Papa ärgert sich □ den Stau.|über|sich ärgern|
Die Ärztin warnt □ dem Gift.|vor|warnen|
Ali bittet □ Hilfe.|um|bitten|
Die Schüler beschweren sich □ das Essen.|über|sich beschweren|
Nora achtet □ den Verkehr.|auf|achten|
Der Kapitän sorgt □ gute Stimmung.|für|sorgen|
Ben zweifelt □ der Geschichte.|an|zweifeln|
Die Bauern hoffen □ Regen.|auf|hoffen|
Der Torwart wehrt sich □ den Vorwurf.|gegen|sich wehren|
Emma erzählt □ ihrem Traum.|von|erzählen|`
/** Satz | Präposition | Geschlecht und Fall | Grundform | zweite richtige Präposition */
const SCHWER = `
Lea fürchtet sich □ □ Hund.|vor|mD|sich fürchten|
Tim wartet □ □ Zug.|auf|mA|warten|
Oma denkt □ □ Fest.|an|nA|denken|
Der Junge träumt □ □ Insel.|von|fD|träumen|
Die Klasse lacht □ □ Film.|über|mA|lachen|
Papa kümmert sich □ □ Garten.|um|mA|sich kümmern|
Der Hund sucht □ □ Knochen.|nach|mD|suchen|
Mia telefoniert □ □ Nachbarin.|mit|fD|telefonieren|
Die Mannschaft kämpft □ □ Sieg.|um|mA|kämpfen|für
Nico interessiert sich □ □ Mond.|für|mA|sich interessieren|
Sara erinnert sich □ □ Reise.|an|fA|sich erinnern|
Der Wächter achtet □ □ Tor.|auf|nA|achten|
Ben ärgert sich □ □ Regen.|über|mA|sich ärgern|
Der Zaun schützt □ □ Wolf.|vor|mD|schützen|
Die Touristin fragt □ □ Weg.|nach|mD|fragen|
Ali bittet □ □ Stift.|um|mA|bitten|
Die Kinder freuen sich □ □ Schnee.|über|mA|sich freuen|auf
Emma schwärmt □ □ Ausflug.|von|mD|schwärmen|
Der König verzichtet □ □ Krone.|auf|fA|verzichten|
Opa beschäftigt sich □ □ Computer.|mit|mD|sich beschäftigen|
Die Stadt entscheidet sich □ □ Brücke.|für|fA|sich entscheiden|gegen
Nora zweifelt □ □ Geschichte.|an|fD|zweifeln|
Der Detektiv glaubt □ □ Zufall.|an|mA|glauben|
Der Bär gewöhnt sich □ □ Käfig.|an|mA|sich gewöhnen|`
/** Der, die, das, ein und eine in diesem Fall, dazu die Endung von «mein», «dein» … */
const ARTIKEL: Record<string, { der: string; ein: string; endung: string }> = {
  mA: { der: 'den', ein: 'einen', endung: 'en' }, mD: { der: 'dem', ein: 'einem', endung: 'em' }, fA: { der: 'die', ein: 'eine', endung: 'e' }, fD: { der: 'der', ein: 'einer', endung: 'er' }, nA: { der: 'das', ein: 'ein', endung: '' },
}
const FORMEN: Record<string, string[]> = { m: ['den', 'dem', 'der'], f: ['die', 'der', 'den'], n: ['das', 'dem', 'den'] }
const begleiter = (f: string) => { const { ein, endung: e } = ARTIKEL[f]; return [ein, ...['mein', 'dein', 'sein', 'ihr', 'unser', 'kein'].map((w) => w + e), `eur${e}`, ...['dies', 'jed'].map((w) => w + (e || 'es'))].map((w) => (w === 'eur' ? 'euer' : w)) }
/** Hinweis 3 zeigt ein anderes Verb mit einer anderen Präposition */
const praepHinweise = (inf: string, p: string, fall: boolean): Roh['hinweise'] => [
  `Sprich laut: «${inf} …». Welches kleine Wort kommt dazu?`,
  `Manche Verben haben eine feste Präposition. Sie gehört immer zu diesem Verb.${fall ? ' Danach fragst du «wen oder was?» oder «wem?» und wählst den Artikel.' : ''}`,
  p === 'um' ? 'Ein Beispiel: «Papa sehnt sich nach den Bergen.» Zu «sich sehnen» gehört «nach».' : 'Ein Beispiel: «Tante Ida bemüht sich um den Preis.» Zu «sich bemühen» gehört «um».']
const praepTipp = (falsch: string, inf: string) => (falsch === 'über' && inf === 'denken' ? '«über» gehört zu «nachdenken». Hier steht nur «denken».' : `«${falsch}» gehört zum Beispiel zu «${beispiel(falsch, inf)}». Welche Präposition gehört zu «${inf}»?`)
/** Die Präposition gleitet neben das Verb */
const verbKarte = (inf: string, p: string, andere: string[]): ErkKarte =>
  wahlKarte('Das Verb', `Welche Präposition gehört zu «${inf}»?`, { art: 'wortprobe', wort: p, satz: [inf, ''], form: p, wortart: PRO, raten: true, schild: 'feste Präposition' }, [p, ...andere].sort(), p, `Sprich «${inf} …» mit jeder Präposition laut. Was klingt richtig?`, `«${inf} ${p}» gehört zusammen.`)
/** Die Wortgruppe kommt in den Satz und bekommt ihren Namen */
const gruppeKarte = (vor: string, gut: string, andere: string[], tipp: string): ErkKarte =>
  wahlKarte('Der Satz', 'Welche Wortgruppe passt in den Satz?', { art: 'wortprobe', wort: gut, satz: [vor, '.'], form: gut, wortart: PRO, raten: true, schild: PO }, [gut, ...andere].sort(), gut, tipp, `«${gut}» ist das ${PO}.`)
const ALLE = Object.keys(BEISPIEL)
/** Diese Präpositionen gehen beim gleichen Verb auch. In den Erklärungen stehen sie nie als falsche Antwort da */
const GEHT_AUCH: [RegExp, string][] = [
  [/kämpf/, 'um für gegen mit vor'], [/streit/, 'um mit über für gegen'], [/spr[ei]ch/, 'mit über von für gegen vor'], [/erzähl/, 'von über'], [/telefon/, 'mit nach'], [/träum/, 'von mit'],
  [/freu/, 'auf über an mit für'], [/lach/, 'über mit vor'], [/wart/, 'auf mit für vor an'], [/denk/, 'an über von für'], [/bitt/, 'um für'], [/sorg/, 'für um'], [/schwärm/, 'von für'], [/entscheid/, 'für gegen mit'],
  [/wehr/, 'gegen mit'], [/ärger|beschwer/, 'über mit für'], [/such/, 'nach mit für'], [/frag/, 'nach um'], [/hoff/, 'auf für mit'], [/riech|duft|schmeck/, 'nach an'], [/protest/, 'gegen für'], [/schütz/, 'vor gegen mit'], [/warn/, 'vor mit'],
  [/spar/, 'für auf an mit'], [/fürcht/, 'vor um'], [/zweif/, 'an'], [/interess|kümmer/, 'für um mit'],
]
const zweiAndere = (n: number, verb: string, ...weg: string[]) => {
  const auch = GEHT_AUCH.filter(([v]) => v.test(verb)).flatMap(([, p]) => p.split(' ')), l = ALLE.filter((p) => !weg.includes(p) && !auch.includes(p))
  return [l[n % l.length], l[(n + 2) % l.length]]
}
const praeposition = (s: Schwierigkeit): Roh[] => {
  if (s === 1) return zeilen(LEICHT).map((z): Roh => {
    const [satz, p, inf, rest] = z.split('|'), andere = rest.split(','), [vor, nach] = satz.replace(/\.$/, '').split('□')
    return {
      art: 'p1', frage: `«${satz.replace('□', '…')}» Welche Präposition passt?`, weg: `«${satz.replace('□', p)}» Zu «${inf}» gehört «${p}».`,
      wahl: [{ text: p, feedback: '' }, ...andere.map((a) => ({ text: a, feedback: praepTipp(a, inf) }))],
      hinweise: praepHinweise(inf, p, false),
      schritte: () => [verbKarte(inf, p, andere.slice(0, 2)), gruppeKarte(vor.trim(), `${p}${nach}`, andere.slice(0, 2).map((a) => `${a}${nach}`), `Zu «${inf}» gehört eine feste Präposition. Du hast sie gerade gefunden.`)],
    }
  })
  if (s === 2) return zeilen(MITTEL).map((z, n): Roh => {
    const [satz, p, inf, auch] = z.split('|'), [vor, nach] = satz.replace(/\.$/, '').split('□'), andere = zweiAndere(n, inf, p, auch)
    return {
      art: 'p2', frage: `Welche Präposition gehört hier zu «${inf}»? Schreibe sie in die Lücke.`, weg: `«${satz.replace('□', p)}» Zu «${inf}» gehört «${p}»${auch ? ` oder «${auch}»` : ''}.`,
      spiel: { art: 'sFall', satz, grund: [''], ohneGrund: true, richtig: [p], mehr: [auch ? [auch] : []], verb: [Object.fromEntries(ALLE.filter((a) => a !== p && a !== auch).map((a) => [wortSchluessel(a), praepTipp(a, inf)]))], eigen: ['Gesucht ist eine Präposition, zum Beispiel ein Wort wie «bei» oder «aus».'] },
      hinweise: praepHinweise(inf, p, false),
      schritte: () => [verbKarte(inf, p, andere), gruppeKarte(vor.trim(), `${p}${nach}`, andere.map((a) => `${a}${nach}`), `Zu «${inf}» gehört eine feste Präposition. Du hast sie gerade gefunden.`)],
    }
  })
  return zeilen(SCHWER).map((z, n): Roh => {
    const [satz, p, f, inf, auch] = z.split('|'), { der } = ARTIKEL[f], nomen = satz.replace(/\.$/, '').split(' ').at(-1)!, vor = satz.split(' □')[0], frage = `${gross(p)} ${f[1] === 'D' ? 'wem' : 'wen oder was'}`
    return {
      art: 'p3', frage: `Schreibe die Präposition, die zu «${inf}» gehört, und den Artikel.`, weg: `«${satz.replace('□', p).replace('□', der)}» Zu «${inf}» gehört «${p}».`,
      spiel: {
        art: 'sFall', satz, grund: ['', ''], ohneGrund: true, richtig: [p, der], mehr: [auch ? [auch] : [], begleiter(f)],
        verb: [Object.fromEntries(ALLE.filter((a) => a !== p && a !== auch).map((a) => [wortSchluessel(a), praepTipp(a, inf)])), {}],
        eigen: ['In die erste Lücke gehört eine Präposition, zum Beispiel ein Wort wie «bei» oder «aus».', `Die Präposition stimmt. Frage «${frage}?» und prüfe den Artikel.`],
      },
      hinweise: praepHinweise(inf, p, true),
      schritte: () => [verbKarte(inf, p, zweiAndere(n, inf, p, auch)), gruppeKarte(vor, `${p} ${der} ${nomen}`, FORMEN[f[0]].filter((a) => a !== der).map((a) => `${p} ${a} ${nomen}`), `Frage «${frage}?». Setze jede Wortgruppe als Antwort ein.`)],
    }
  })
}

/* ---------- 2. Das Präpositionalobjekt antippen ---------- */
const FINDEN = [`
<Ben|*wartet|!aauf seinen Freund
<Mia|*denkt|!san die Ferien
<der Hund|*sucht|!snach seinem Knochen
<das Kind|*fürchtet sich|!svor dem Gewitter
<Papa|*kümmert sich|!sum den Abwasch
<die Klasse|*lacht|!süber den Witz
<Lea|*träumt|!svon einem Baumhaus
<der Ritter|*kämpft|!agegen einen Riesen
<Oma|*telefoniert|!dmit ihrer Schwester
<Tim|*interessiert sich|!sfür Planeten
<die Kinder|*bitten|!sum ein Eis
<der Pirat|*verzichtet|!sauf das Gold
<Nora|*erinnert sich|!aan ihren Urgrossvater
<der Bauer|*hofft|!sauf gutes Wetter
<die Nachbarin|*ärgert sich|!süber den Lärm
<der Fuchs|*riecht|!snach nassem Laub
<Ali|*erzählt|!svon seinem Unfall
<die Lehrerin|*spricht|!dmit den Eltern
<der Forscher|*beschäftigt sich|!smit Vulkanen
<Sara|*freut sich|!süber das Geschenk
<der Zaun|*schützt|!svor dem Wind
<die Polizei|*warnt|!svor dem Glatteis
<Nico|*achtet|!sauf den Verkehr
<die Fischer|*streiten|!sum das Boot`, `
!sauf die Ferien|*freut sich|<die ganze Klasse
!san den Unfall|*erinnert sich|<der Fahrer
!dvon ihrem Opa|*erzählt|<Mia
!dvor dem Löwen|*fürchtet sich|<der Wärter
!sum die Pflanzen|*kümmert sich|<mein Bruder
!süber die Verspätung|*ärgern sich|<viele Leute
!snach dem Schlüssel|*sucht|<der Hausmeister
!sfür alte Burgen|*interessiert sich|<unsere Lehrerin
!aauf den Pöstler|*wartet|<der kleine Hund
!sgegen die Müdigkeit|*kämpft|<der Wächter
!dmit dem Zahnarzt|*spricht|<die Mutter
!svon einer eigenen Insel|*träumt|<der Kapitän
!sauf den Nachtisch|*verzichtet|<Papa
!sum eine Pause|*bitten|<die müden Spieler
!süber den lustigen Hut|*lacht|<das ganze Dorf
!snach Vanille|*duftet|<der Kuchen
!san ein Wunder|*glaubt|<die alte Königin
!svor dünnem Eis|*warnt|<die Feuerwehr
!aan seine Tante|*denkt|<der Junge
!sauf die Ampel|*achtet|<das Kind
!smit alten Uhren|*beschäftigt sich|<mein Grossvater
!sfür ein neues Velo|*spart|<Lea
!süber das schlechte Essen|*beschweren sich|<die Gäste
!sauf einen Sieg|*hofft|<die Mannschaft`, `
@zam Abend|*erzählt|<Oma|!svon ihrer Reise
@oam Bahnhof|*wartet|<Tim|!aauf seine Tante
@zin der Nacht|*träumt|<der Pirat|!svon einem Schatz
<die Kinder|*freuen sich|@zim Dezember|!sauf den Schnee
@oim Zelt|*fürchtet sich|<Lea|!svor der Dunkelheit
@zam Morgen|*sucht|<Papa|!snach seiner Brille
@oauf dem Turm|*denkt|<die Prinzessin|!san ihre Heimat
@zim Frühling|*kümmert sich|<der Gärtner|!sum die Beete
<der Trainer|*spricht|@znach dem Spiel|!dmit der Mannschaft
!snach frischem Brot|*riecht|@zam Morgen|<das ganze Haus
!aüber den Clown|*lachen|@oim Zirkus|<alle Kinder
@zvor der Prüfung|*bittet|<Ben|!sum einen Stift
@oauf der Strasse|*achtet|<Nora|!sauf die Autos
@gwegen des Regens|*verzichten|<wir|!sauf den Ausflug
<die Touristen|*fragen|@oam Flughafen|!snach dem Weg
!sfür die Fische|*interessiert sich|@oam Teich|<die Katze
@oim Wald|*warnt|<ein Schild|!svor Zecken
@zam Sonntag|*telefoniert|<Opa|!dmit seinen Enkeln
<der Ritter|*kämpft|@oauf der Brücke|!agegen seinen Feind
@zim Sommer|*erinnert sich|<Mia|!san das Meer
<das Team|*hofft|@oin der Kabine|!sauf ein Tor
@aohne Grund|*ärgert sich|<der König|!süber die Suppe
!svon einem Abenteuer|*erzählt|@oam Feuer|<der Wanderer
@zin der Pause|*streiten|<die Zwillinge|!sum den Ball`]
const FINDEN_HINWEISE: Roh['hinweise'] = ['Suche zuerst das Verb. Welche Präposition gehört dazu?', `Das ${PO} beginnt mit der Präposition, die das Verb verlangt.`, `Ein Beispiel: «Gestern sprach Onkel Max über das Spiel.» Zu «sprechen» gehört hier «über». «über das Spiel» ist das ${PO}.`]
/** Vorwort des Satzglieds, so wie es im Satz steht */
const erstes = (t: string) => t.split(' ')[0]
/** Welche Präposition gehört zum Verb? Danach leuchtet das ganze Satzglied */
function festKarte(s: Satz, n: number): ErkKarte {
  const t = s.teile[s.pro], p = erstes(t), v = s.teile[s.verb[0]], im = Object.keys(s.adv).map(Number).map((i) => erstes(s.teile[i])).filter((w) => w !== p && w !== 'ohne' && w !== 'wegen'), rest = zweiAndere(n, v, p, ...im)
  return wahlKarte(`Das ${PO}`, `Welche Präposition gehört zu «${v}»?`, bild(s, { verb: true }, { verb: true, namen: { [s.pro]: PRO } }), [p, ...im, ...rest].slice(0, 3).sort(), p, `Sprich «${s.teile[s.subjekt]} ${v} …» mit jeder Präposition laut. Welche braucht das Verb?`, `«${v} ${p}» gehört zusammen. «${t}» ist das ${PO}.`)
}
const finden = (s: Schwierigkeit): Roh[] => zeilen(FINDEN[s - 1]).map(liesSatz).map((x, n): Roh => {
  const teil = x.teile.flatMap((t, i) => t.split(' ').map(() => i))
  const tipp = (k: number) => {
    if (x.verb.includes(k)) return `«${stelle(x, k)}» ist das Prädikat. Welche Präposition gehört dazu?`
    if (x.adv[k]) return `«${stelle(x, k)}» passt zur Frage «${FRAGE[x.adv[k]]}?». Das ist ein Adverbiale.`
    return `«${stelle(x, k)}» passt zur Frage «Wer oder was?». Suche eine Wortgruppe mit Präposition.`
  }
  return {
    art: `t${s}`, frage: `Tippe das ${PO} an.`, weg: `${fragSatz(x, x.pro)} ${gross(x.teile[x.pro])}. Das ist das ${PO}.`,
    spiel: { art: 'sSatz', woerter: x.text.split(' '), farben: [PRO], richtig: teil.map((k) => (k === x.pro ? String(PRO) : '')), fallen: teil.map((k) => (k === x.pro ? '' : tipp(k))), fehlt: 'Das stimmt, aber es fehlt noch etwas. Die Präposition und alle Wörter, die zusammenbleiben, gehören dazu.' },
    hinweise: FINDEN_HINWEISE, schritte: () => [praedikatKarte(x), festKarte(x, n)],
  }
})

/* ---------- 3. Präpositionalobjekt oder Adverbiale? ---------- */
const WELCHES = [`
<sie|*wartet|!sauf den Zug
<die Katze|*schläft|@oauf dem Sofa
<Tim|*denkt|!aan seinen Freund
<die Jacke|*hängt|@oam Haken
<Mia|*lacht|!süber den Witz
<der Ball|*rollt|@hunter den Tisch
<Papa|*kümmert sich|!sum das Frühstück
<wir|*essen|@zum zwölf Uhr
<Lea|*träumt|!svon einem Schloss
<der Vogel|*fliegt|@hin den Wald
<der Ritter|*fürchtet sich|!svor dem Feuer
<das Fest|*beginnt|@zam Samstag
<die Klasse|*spricht|!süber das Klima
<der Hund|*sitzt|@ovor der Tür
<Oma|*fragt|!snach dem Rezept
<die Enten|*schwimmen|@oauf dem See
<Nico|*verzichtet|!sauf den Zucker
<der Junge|*spielt|@znach der Schule
<Sara|*erinnert sich|!san den Zoo
<die Kinder|*rennen|@oim Garten
<der Koch|*sorgt|!sfür gutes Essen
<der Dieb|*flieht|@zin der Nacht
<Ali|*telefoniert|!dmit seiner Tante
<der Maler|*arbeitet|@amit grosser Sorgfalt`, `
<er|*wartet|@oauf dem Dorfplatz
<er|*wartet|!sauf die Post
<der König|*spricht|@amit lauter Stimme
<der König|*spricht|!dmit dem Koch
<Lea|*schreibt|@oan einem kleinen Pult
<Lea|*schreibt|!aan ihre Freundin
<der Künstler|*arbeitet|@oan der frischen Luft
<der Künstler|*arbeitet|!san einer Statue
<die Klasse|*beginnt|@amit grossem Eifer
<die Klasse|*beginnt|!smit dem Test
<die Kinder|*streiten|@zum acht Uhr
<die Kinder|*streiten|!sum den Ball
<die Piraten|*kämpfen|@zum Mitternacht
<die Piraten|*kämpfen|!sum den Schatz
<Mama|*telefoniert|@amit leiser Stimme
<Mama|*telefoniert|!dmit dem Lehrer
<die Familie|*wartet|@oauf dem Parkplatz
<die Familie|*wartet|!sauf das Taxi
<der Bauer|*schimpft|@amit rotem Kopf
<der Bauer|*schimpft|!dmit dem Knecht
<die Zwillinge|*reden|@amit vollem Mund
<die Zwillinge|*reden|!dmit dem Bäcker
<die Schülerin|*rechnet|@amit viel Geduld
<die Schülerin|*rechnet|!smit einem Sieg`, `
<ich|*warte|@oauf der Brücke|!aauf meine Schwester
<Tim|*wartet|@oauf dem Pausenplatz|!aauf seine Freunde
<die Klasse|*spricht|@amit leiser Stimme|!dmit dem Förster
<Lea|*arbeitet|@oan der Werkbank|!san ihrem Modell
<der König|*spricht|@amit grosser Freude|!dmit seinem Volk
<die Kinder|*streiten|@zum zehn Uhr|!sum den Computer
<Mia|*telefoniert|@amit vollem Mund|!dmit ihrem Vater
<die Piraten|*kämpfen|@zum Mitternacht|!sum die Insel
<Oma|*schreibt|@oan ihrem Pult|!aan ihre Cousine
<der Detektiv|*achtet|@oauf dem Markt|!sauf jede Kleinigkeit
<die Fans|*hoffen|@oauf der Tribüne|!sauf ein Tor
<wir|*verzichten|@oauf dem Schiff|!sauf das Baden
<Ben|*bittet|@zum vier Uhr|!sum eine Pause
<die Ziegen|*warten|@oauf der Weide|!sauf ihr Futter
<Nora|*fürchtet sich|@oim Keller|!svor der Dunkelheit
<die Nachbarin|*spricht|@amit grosser Begeisterung|!dmit dem Gärtner
<die Bäuerin|*redet|@amit ruhiger Stimme|!dmit den Kühen
<das Kind|*denkt|@oan der Haltestelle|!san seinen Geburtstag
<der Wanderer|*achtet|@oauf dem Gipfel|!sauf das Wetter
<Ali|*erinnert sich|@oan diesem Ort|!san ein Abenteuer
<der Torwart|*wartet|@oauf dem Rasen|!sauf den Anpfiff
<Sara|*schreibt|@oan einem See|!aan ihre Eltern
<der Bauer|*schimpft|@amit lauter Stimme|!dmit dem Hund
<Nico|*kümmert sich|@zum sieben Uhr|!sum den Abfall`]
const NAMEN = [PO, 'Adverbiale', 'Akkusativobjekt', 'Dativobjekt']
const WELCHES_HINWEISE: Roh['hinweise'] = ['Eine Präposition allein genügt nicht. Welche Frage passt zur Wortgruppe?', `Bei «Worauf?», «Woran?» oder «Auf wen?» ist es ein ${PO}. Bei «Wann?», «Wo?», «Wohin?», «Wie?» oder «Warum?» ist es ein Adverbiale.`, `Ein Beispiel: «Ida denkt an das Fest.» Woran denkt sie? Das ist ein ${PO}. «Das Bild hängt an der Wand.» Wo hängt es? Das ist ein Adverbiale.`]
/** So würde die Frage heissen, wenn diese Wortgruppe ein Präpositionalobjekt wäre */
const alsPro = (t: string) => { const p = praep(t); return p === 'mit' ? mitPerson(p, true) : womit(p) }
const nameTipp = (s: Satz, nr: number, name: string) => {
  const t = s.teile[nr]
  if (name === PO) return `Beim ${PO} gehört die Präposition fest zum Verb. Oder sagt «${t}» hier, wann, wo, wohin oder wie etwas passiert?`
  if (name === 'Adverbiale') return `Frage «${kurzeFrage(s, 'Wo')}» und «${kurzeFrage(s, 'Wann')}». Passt «${t}» als Antwort?`
  return `Ein ${name} steht ohne Präposition. Hier steht «${erstes(t)}» davor.`
}
const nameVon = (s: Satz, nr: number) => (nr === s.pro ? PO : 'Adverbiale')
/** Bei leicht steht «Worauf?» nicht neben «Wo?», denn dort könnte beides passen («Worauf schläft die Katze?») */
const satzFrageKarte = (s: Satz, nr: number, leicht = false): ErkKarte => {
  const t = s.teile[nr], wort = wortZu(s, nr), wahl = [...new Set([wort, nr === s.pro ? 'Wo' : leicht ? 'Warum' : alsPro(t), 'Wann', 'Wo'])].slice(0, 3).map((w) => `${w}?`)
  return wahlKarte('Die Frage', `Welche Frage passt zu «${t}»?`, bild(s, { verb: true }, { folge: [...frageFolge(s, nr), nr], verb: true, frage: true, fragewort: wort, antwort: true }), wahl.sort(), `${wort}?`, 'Stelle jede Frage mit dem Prädikat und sprich laut.', `«${fragSatz(s, nr)}» «${gross(t)}.»`)
}
const nameKarte = (s: Satz, nr: number): ErkKarte => {
  const t = s.teile[nr], name = nameVon(s, nr), wort = wortZu(s, nr)
  return wahlKarte('Das Satzglied', `Du fragst «${wort}?». Was ist «${t}»?`, bild(s, { verb: true }, { verb: true, namen: { [nr]: nr === s.pro ? PRO : ADV } }), [PO, 'Adverbiale'], name, 'Gehört die Präposition fest zum Verb? Oder sagt die Wortgruppe, wann, wo oder wie etwas passiert?', `«${t}» ist ${nr === s.pro ? `ein ${PO}` : `ein Adverbiale ${SINN[s.adv[nr]!]}`}.`)
}
const advNr = (s: Satz) => Object.keys(s.adv).map(Number)
const welches = (s: Schwierigkeit): Roh[] => zeilen(WELCHES[s - 1]).map(liesSatz).map((x, n): Roh => {
  const sagt = (nr: number) => `${fragSatz(x, nr)} ${gross(x.teile[nr])}. Das ist ein ${nameVon(x, nr)}.`
  if (s === 3) {
    const a = advNr(x)[0], folge = n % 2 ? [a, x.pro] : [x.pro, a]
    return {
      art: 'w3', frage: 'Ordne die zwei Wortgruppen zu.', weg: `${sagt(a)} ${sagt(x.pro)}`,
      spiel: {
        art: 'sKoerbe', koerbe: [PO_TRENNBAR, 'Adverbiale'], karten: folge.map((k) => x.teile[k]), richtig: folge.map((k) => (k === x.pro ? 0 : 1)),
        satz: x.teile.map((t, i) => ({ t: `${i ? t : gross(t)}${i === x.teile.length - 1 ? '.' : ''}`, an: folge.includes(i) })),
        tipp: 'Stelle zu jeder Wortgruppe eine Frage.', tipps: folge.map((k) => nameTipp(x, k, k === x.pro ? 'Adverbiale' : PO)),
      },
      hinweise: WELCHES_HINWEISE, schritte: () => [satzFrageKarte(x, a), satzFrageKarte(x, x.pro), nameKarte(x, x.pro)],
    }
  }
  const nr = 2, t = x.teile[nr], gut = nameVon(x, nr)
  return {
    art: `w${s}`, frage: `«${x.text}» Was ist «${t}»?`, weg: sagt(nr), wahl: [gut, ...NAMEN.filter((m) => m !== gut)].map((m) => ({ text: m === PO ? PO_TRENNBAR : m, feedback: m === gut ? '' : nameTipp(x, nr, m) })),
    hinweise: WELCHES_HINWEISE, schritte: () => [satzFrageKarte(x, nr, s === 1), nameKarte(x, nr)],
  }
})

/* ---------- 4. Richtig fragen ---------- */
const FRAGEN = [`
<Tim|*träumt|!svon einer Insel
<Lea|*denkt|!san ihren Geburtstag
<die Kinder|*lachen|!süber den Film
<Papa|*wartet|!sauf den Zug
<der Junge|*fürchtet sich|!svor dem Donner
<Oma|*kümmert sich|!sum den Garten
<Mia|*interessiert sich|!sfür Musik
<der Pilot|*fragt|!snach dem Wetter
<die Klasse|*beginnt|!smit der Probe
<das Dorf|*kämpft|!sgegen das Hochwasser
<Nico|*verzichtet|!sauf sein Handy
<der Förster|*erzählt|!svon der Jagd
<Ben|*bittet|!sum ein Pflaster
<die Suppe|*schmeckt|!snach Pfeffer
<Sara|*erinnert sich|!san das Lied
<die Gäste|*freuen sich|!süber die Torte
<der Wirt|*sorgt|!sfür warme Betten
<der Helm|*schützt|!svor Verletzungen
<Ali|*beschäftigt sich|!smit einem Rätsel
<die Frau|*wehrt sich|!sgegen die Strafe
<der Kapitän|*hofft|!sauf Wind
<die Buben|*streiten|!sum den Fensterplatz
<der Künstler|*arbeitet|!san einem Bild
<die Nachbarn|*reden|!süber die Baustelle`, `
<er|*denkt|!aan seine Tante
<Lea|*wartet|!aauf ihren Bruder
<Tim|*lacht|!süber die Frisur
<die Lehrerin|*spricht|!dmit den Eltern
<Opa|*träumt|!svon früheren Zeiten
<der Prinz|*fürchtet sich|!dvor der Hexe
<Mia|*kümmert sich|!aum ihre Grossmutter
<der Trainer|*ärgert sich|!süber das Gegentor
<Nora|*erzählt|!dvon ihrem Cousin
<der Koch|*fragt|!snach dem Salz
<der Dieb|*achtet|!sauf die Alarmanlage
<die Königin|*telefoniert|!dmit dem Gärtner
<Ben|*erinnert sich|!san das Skilager
<der Detektiv|*sucht|!dnach dem Täter
<Sara|*schwärmt|!afür einen Sänger
<der Zoo|*sorgt|!sfür frisches Futter
<der Boxer|*kämpft|!agegen seinen Bruder
<die Stadt|*kämpft|!sgegen den Lärm
<das Kind|*glaubt|!san Wunder
<Ali|*schimpft|!aüber seinen Nachbarn
<die Wanderer|*hoffen|!sauf Sonnenschein
<Emma|*schreibt|!aan ihre Brieffreundin
<der Bauer|*rechnet|!smit Regen
<der Polizist|*warnt|!dvor einem Betrüger`, `
<sie|*lacht|!süber den Witz
<Tim|*wartet|!sauf das Essen
<Mia|*telefoniert|!dmit ihrer Cousine
<Opa|*erinnert sich|!san seine Jugend
<der Junge|*denkt|!aan seine Schwester
<die Klasse|*spricht|!süber das Lager
<Lea|*träumt|!svon einer Rakete
<der Bäcker|*ärgert sich|!aüber den Lehrling
<Papa|*sucht|!snach dem Autoschlüssel
<das Baby|*fürchtet sich|!svor dem Staubsauger
<Nora|*kümmert sich|!aum den kranken Nachbarn
<Ben|*interessiert sich|!sfür Technik
<die Ärztin|*fragt|!dnach dem Vater
<Sara|*freut sich|!sauf den Winter
<die Tante|*erzählt|!dvon ihrem Chef
<der Gärtner|*kämpft|!sgegen das Unkraut
<der Verkäufer|*streitet|!dmit einem Kunden
<die Leute|*bitten|!sum Ruhe
<Ali|*wartet|!aauf seinen Onkel
<die Creme|*schützt|!svor der Sonne
<Emma|*beschäftigt sich|!smit einem Puzzle
<Nico|*lacht|!aüber seinen Bruder
<das Haus|*riecht|!snach Farbe
<die Reporterin|*achtet|!sauf jedes Wort`]
/** Das Beispiel hat immer eine andere Präposition als die Aufgabe */
const fragHinweise = (p: string): Roh['hinweise'] => ['Geht es um eine Person oder um eine Sache?', 'Bei einer Sache beginnt das Fragewort mit «Wo» und endet mit der Präposition. Bei einer Person steht die Präposition vor «wen» oder «wem».',
  p === 'um' ? 'Ein Beispiel: «Ida lacht über das Buch.» Worüber lacht sie? «Ida lacht über ihren Bruder.» Über wen lacht sie?' : 'Ein Beispiel: «Ida bemüht sich um das Velo.» Worum bemüht sie sich? «Ida bemüht sich um ihren Bruder.» Um wen bemüht sie sich?']
const WER = ['eine Person', 'eine Sache']
const personKarte = (x: Satz): ErkKarte => {
  const t = x.teile[x.pro], sache = x.proArt === 's', b: ErkBild = bild(x, { verb: true, rahmen: [x.pro] }, { verb: true, namen: { [x.pro]: PRO }, schilder: { [x.pro]: sache ? 'Sache' : /^\S+ (den Eltern)$/.test(t) ? 'Personen' : 'Person' } })
  return wahlKarte('Person oder Sache?', `Was nennt «${t}»?`, b, WER, WER[sache ? 1 : 0], 'Ist es ein Mensch? Oder ist es ein Ding, ein Ort oder etwas anderes?', sache ? 'Bei einer Sache beginnt das Fragewort mit «Wo».' : 'Bei einer Person fragst du mit «wen» oder «wem».')
}
const fragen = (s: Schwierigkeit): Roh[] => zeilen(FRAGEN[s - 1]).map(liesSatz).map((x): Roh => {
  const t = x.teile[x.pro], p = praep(t), sache = x.proArt === 's', gut = wortZu(x, x.pro), dativ = DATIV.test(p) || /^\S+ (dem|einem|der|einer) /.test(`${t} `), andere = sache ? mitPerson(p, dativ) : womit(p), ganz = fragSatz(x, x.pro)
  const gegen = sache ? 'So fragst du nach einer Person. Ist hier eine Person gemeint?' : 'So fragst du nach einer Sache. Ist hier eine Sache gemeint?'
  const schritte = () => [personKarte(x), wahlKarte('Die Frage', `Wie fragst du nach «${t}»?`, bild(x, { verb: true }, { folge: [...frageFolge(x, x.pro), x.pro], verb: true, frage: true, fragewort: gut, antwort: true }), [`${gut}?`, `${andere}?`, 'Wo?'].sort(), `${gut}?`, sache ? 'Es geht um eine Sache. Dann ist das Fragewort ein einziges Wort mit der Präposition am Schluss.' : 'Es geht um eine Person. Dann steht die Präposition vorne.', `«${ganz}» «${gross(t)}.»`)]
  const weg = `${ganz} ${gross(t)}. Du fragst nach einer ${sache ? 'Sache' : 'Person'}.`
  if (s < 3) return {
    art: `r${s}`, frage: `«${x.text}» Wie fragst du nach «${t}»?`, weg,
    wahl: [{ text: `${gut}?`, feedback: '' }, { text: `${andere}?`, feedback: gegen }, { text: 'Wo?', feedback: `«Wo?» fragt nach einem Ort. Sagt «${t}», wo etwas passiert?` }, { text: 'Wann?', feedback: `«Wann?» fragt nach der Zeit. Sagt «${t}», wann etwas passiert?` }],
    hinweise: fragHinweise(p), schritte,
  }
  const v = x.teile[x.verb[0]], falsch: Record<string, string> = {}
  const setze = (w: string, tipp: string) => { if (wortSchluessel(w) !== wortSchluessel(gut)) falsch[wortSchluessel(w)] ??= tipp }
  for (const w of sache ? [mitPerson(p, true), mitPerson(p, false)] : [womit(p)]) setze(w, gegen)
  for (const w of [`${p} was`, `was ${p}`]) setze(w, sache ? 'So sagt man es oft beim Sprechen. Beim Schreiben brauchst du ein einziges Wort mit «Wo».' : 'Mit «was» fragst du nach einer Sache. Ist hier eine Sache gemeint?')
  setze(mitPerson(p, !dativ), 'Fast. Prüfe den Fall: «wen» oder «wem»?')
  for (const w of [`wo${p}`, `wor${p}`]) setze(w, sache ? 'Fast. Sprich das Wort laut: Fehlt ein «r», oder ist eines zu viel?' : gegen)
  for (const w of [`wo ${p}`, `wor ${p}`]) setze(w, sache ? 'Fast. Schreibe es als ein einziges Wort.' : gegen)
  for (const w of ['wen', 'wem', 'was', 'wer']) setze(w, `Zu «${v}» gehört eine feste Präposition. Sie fehlt noch.`)
  for (const w of ['wo', 'wann', 'wie', 'warum', 'wohin']) setze(w, `So fragst du nach einem Adverbiale. Gesucht ist die Frage nach «${t}».`)
  return {
    art: 'r3', frage: `«${x.text}» Wie fragst du nach «${t}»? Schreibe, was am Anfang der Frage fehlt.`, weg,
    spiel: { art: 'sFall', satz: `□ ${v} ${x.teile[x.subjekt]}?`, grund: [''], ohneGrund: true, richtig: [gut], mehr: [[]], verb: [falsch], eigen: ['Die Präposition aus dem Satz muss auch in der Frage vorkommen. Ist eine Person oder eine Sache gemeint?'] },
    hinweise: fragHinweise(p), schritte,
  }
})

export const ERZEUGER5: Record<string, (s: Schwierigkeit) => Roh[]> = { 'satzglieder5-praeposition': praeposition, 'satzglieder5-finden': finden, 'satzglieder5-welches': welches, 'satzglieder5-fragen': fragen }
export const NAMEN5: Record<string, string> = { 'satzglieder5-praeposition': 'Verb und Präposition', 'satzglieder5-finden': 'Das Präpositionalobjekt antippen', 'satzglieder5-welches': 'Präpositionalobjekt oder Adverbiale?', 'satzglieder5-fragen': 'Richtig fragen' }
