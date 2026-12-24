/*
  Thema «Verben und Zeitformen» (Deutsch). Level 1: Personalform, Infinitiv und Präsens (docs/VERBEN-STUFE-1.md). Level 2 steht in verben2.ts, Level 3 in verben3.ts, Level 4 in verben4.ts, Level 5 in verben5.ts, Level 6 in verben6.ts, Level 7 in verben7.ts.
  Jeder Satz ist von Hand geschrieben. Nicht dabei: «sie» ohne Zusammenhang (sie singt, sie singen), die Höflichkeitsform
  und Verben mit zwei möglichen Formen im Präsens (er bäckt, er backt).
*/
import type { ErkKarte } from './erklaerungKarte'
import { gross, wahlKarte, zeilen } from './faelle2'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import type { Aufgabe, Schwierigkeit } from './types'
import { finden, formTippen as praeteritumTippen, geschichte, sortieren } from './verben2'
import { habenOderSein, insPerfekt, mitOderOhneGe, partizipTippen } from './verben3'
import { gleichesMuster, praesensOderPerfekt, saetzeSortieren, stammformen } from './verben4'
import { futurBilden, istFutur, plusquamBilden, wasZuerst } from './verben5'
import { verbTabelle, welcheZeitform, zeitJagd, zeitWechseln } from './verben6'
import { verbenVerbessern, wasPasst, welcheZeitGemeint, zeitsprung } from './verben7'
import { sprachAufgaben, type Roh } from './wortarten'

/* ---------- Präsens ---------- */
/** 0 ich, 1 du, 2 er/sie/es, 3 wir, 4 ihr, 5 sie (Mehrzahl) */
export type Person = 0 | 1 | 2 | 3 | 4 | 5
const PRONOMEN = ['ich', 'du', 'er', 'wir', 'ihr', 'sie'] as const
/** Verben, bei denen sich der Vokal bei «du» und «er» ändert: der neue Stamm */
const NEUER_STAMM: Record<string, string> = { lesen: 'lies', sehen: 'sieh', fahren: 'fähr', schlafen: 'schläf', tragen: 'träg', essen: 'iss', geben: 'gib', nehmen: 'nimm', sprechen: 'sprich', treffen: 'triff', werfen: 'wirf', helfen: 'hilf', laufen: 'läuf', fangen: 'fäng', waschen: 'wäsch', vergessen: 'vergiss', fallen: 'fäll', halten: 'hält', brechen: 'brich', stehlen: 'stiehl', stossen: 'stöss', lassen: 'läss', raten: 'rät', braten: 'brät', treten: 'tritt', messen: 'miss', fressen: 'friss', wachsen: 'wächs', graben: 'gräb', schlagen: 'schläg', laden: 'läd', blasen: 'bläs', empfehlen: 'empfiehl', verderben: 'verdirb', stechen: 'stich', erschrecken: 'erschrick' }
/** So hiessen diese Verben gestern (für den Tipp, wenn das Kind die Vergangenheit schreibt) */
const GESTERN: Record<string, string> = { lesen: 'las', sehen: 'sah', fahren: 'fuhr', schlafen: 'schlief', tragen: 'trug', essen: 'ass', geben: 'gab', nehmen: 'nahm', sprechen: 'sprach', treffen: 'traf', werfen: 'warf', helfen: 'half', laufen: 'lief', fangen: 'fing', waschen: 'wusch', vergessen: 'vergass', fallen: 'fiel', halten: 'hielt', brechen: 'brach', stehlen: 'stahl', stossen: 'stiess', lassen: 'liess', raten: 'riet', braten: 'briet', scheinen: 'schien', treten: 'trat', messen: 'mass', fressen: 'frass', wachsen: 'wuchs', graben: 'grub', schlagen: 'schlug', laden: 'lud', blasen: 'blies', empfehlen: 'empfahl', singen: 'sang', trinken: 'trank', schreiben: 'schrieb', kommen: 'kam', gehen: 'ging', stehen: 'stand', ziehen: 'zog', bringen: 'brachte', rufen: 'rief', bleiben: 'blieb', finden: 'fand', schwimmen: 'schwamm', sitzen: 'sass', springen: 'sprang', steigen: 'stieg', beginnen: 'begann', stechen: 'stach' }
export const stammVon = (v: string) => v.replace(/(?<=e[lr])n$|en$/, '')
/** Diese Stämme brauchen ein «e» vor der Endung: arbeitest, rechnest, atmet */
export const MIT_E = /[td]$|tm$|chn$|[^aeiouäöülrhmn]n$/
/** Stamm und Endung im Präsens */
export function teileVon(v: string, p: Person): [string, string] {
  const s = stammVon(v), neu = NEUER_STAMM[v], e = MIT_E.test(s) ? 'e' : ''
  if (p === 3 || p === 5) return [s, v.slice(s.length)]
  if (v === 'wissen' && p < 3) return ['weiss', p === 1 ? 't' : '']
  /* ich sammle, aber ich klettere */
  if (p === 0) return [v.endsWith('eln') ? `${s.slice(0, -2)}l` : s, 'e']
  if (p === 4) return [s, `${e}t`]
  if (neu) return [neu, p === 1 ? (/[sz]$/.test(neu) ? 't' : 'st') : /t$/.test(neu) ? '' : 't']
  return [s, p === 1 ? (/[sz]$/.test(s) ? 't' : `${e}st`) : `${e}t`]
}
export const praesens = (v: string, p: Person) => teileVon(v, p).join('')
const vergangen = (v: string) => GESTERN[v] ?? `${stammVon(v)}${MIT_E.test(stammVon(v)) ? 'e' : ''}te`
/** Welches kurze Wort passt für diesen Satzteil? */
const ALS_PRONOMEN: Record<string, string> = { ich: 'ich', du: 'du', er: 'er', es: 'es', wir: 'wir', ihr: 'ihr' }
export function pronomenFuer(wer: string): string {
  const w = wer[0].toLowerCase() + wer.slice(1)
  if (ALS_PRONOMEN[w]) return ALS_PRONOMEN[w]
  if (/ und ich$/.test(wer)) return 'wir'
  if (/^du und | und du$/i.test(wer)) return 'ihr'
  if (/ und |^(Die Kinder|Meine Eltern|Die Hunde|Die Vögel|Alle|Viele)$/i.test(wer)) return 'sie'
  if (/^(Das|Mein Knie)\b/i.test(wer)) return 'es'
  return /^(Die|Meine|Deine|Seine|Unsere|Eine)\b/i.test(wer) || /^(Lea|Mia|Nina|Anna|Oma|Mama)$/.test(wer) ? 'sie' : 'er'
}
const MEHRZAHL = / und |^(Die Kinder|Meine Eltern|Die Hunde|Die Vögel|Alle|Viele)$/i
export function personVon(wer: string): Person {
  const p = pronomenFuer(wer)
  return p === 'sie' ? (MEHRZAHL.test(wer) ? 5 : 2) : p === 'es' ? 2 : (PRONOMEN.indexOf(p as 'ich') as Person)
}
const klein = (wer: string) => (/^(Tim|Ben|Noah|Tom|Lea|Mia|Nina|Anna|Oma|Opa|Papa|Mama)\b/.test(wer) ? wer : `${wer[0].toLowerCase()}${wer.slice(1)}`)

/* ---------- 1. Personalform oder Infinitiv? ---------- */
const PERSONALFORM = 10, INFINITIV = 11
/** {wer} <Personalform/andere Person> [Infinitiv]. Bei der Mehrzahl steht nach dem «/» die Form mit «ich», sonst die mit «wir» */
const PERSON = `
{Ben} <malt/malen> ein Bild.
{Wir} <rennen/renne> nach Hause.
{Die Katze} <klettert/klettern> auf den Baum.
{Ich} <schreibe/schreiben> einen Brief.
{Die Kinder} <bauen/baue> ein Floss.
{Du} <singst/singen> sehr schön.
{Mein Onkel} <kocht/kochen> Spaghetti.
{Wir} <warten/warte> auf den Bus.
{Lea} <träumt/träumen> von den Ferien.
{Meine Eltern} <kaufen/kaufe> ein Sofa.
{Der Hund} <bellt/bellen> den ganzen Tag.
{Ihr} <lacht/lachen> über den Witz.
{Wir} <lernen/lerne> ein Gedicht.
{Opa} <repariert/reparieren> die Uhr.
{Tim und Lea} <spielen/spiele> Karten.
{Ich} <suche/suchen> meine Schuhe.
{Die Lehrerin} <erklärt/erklären> die Regel.
{Wir} <pflücken/pflücke> Kirschen.
{Du} <zeichnest/zeichnen> einen Löwen.
{Die Kinder} <füttern/füttere> die Enten.
{Noah} <putzt/putzen> sein Velo.
{Meine Eltern} <tanzen/tanze> im Wohnzimmer.
{Das Pferd} <springt/springen> über den Zaun.
{Wir} <feiern/feiere> ein Fest.
{Mia} <öffnet/öffnen> das Fenster.
{Die Kinder} <hüpfen/hüpfe> auf einem Bein.
{Ihr} <holt/holen> frisches Brot.
{Papa} <giesst/giessen> die Blumen.
{Wir} <treffen/treffe> unsere Tante.
{Der Clown} <stolpert/stolpern> über den Eimer.
{Ich} <packe/packen> den Koffer.
{Tim und Lea} <streiten/streite> um den Ball.
{Die Ärztin} <verbindet/verbinden> den Arm.
{Wir} <zählen/zähle> die Sterne.
{Du} <gewinnst/gewinnen> jedes Spiel.
{Meine Eltern} <arbeiten/arbeite> im Garten.`
const NACH_MUSS = `
Ben will ein Lied [komponieren].
Wir müssen heute den Rasen [mähen].
Die Katze kann nicht [schwimmen].
Darf ich das Licht [löschen]?
Ihr sollt eure Zähne [putzen].
Lea möchte einen Kuchen [backen].
Mein Bruder kann schnell [rennen].
Wir wollen am See [grillieren].
Der Vogel kann nicht mehr [fliegen].
Du musst den Satz laut [lesen].
Oma will uns alles [erzählen].
Die Kinder dürfen länger [spielen].
Ich kann den Fehler nicht [finden].
Papa muss früh [aufstehen].
Nina will Gitarre [lernen].
Ihr dürft hier nicht [parkieren].
Der Zug sollte bald [kommen].
Wir können morgen [ausschlafen].
Du sollst nicht immer [schreien].
Tim möchte auch einmal [gewinnen].
Mama muss noch [telefonieren].
Die Hunde wollen draussen [bleiben].
Ich darf im Zelt [schlafen].
Der Esel will nicht [gehorchen].
Wir sollten jetzt [gehen].
Anna kann sehr hoch [springen].
Das Baby will noch nicht [schlafen].
Du darfst dein Geschenk [öffnen].
Der Koch muss die Suppe [salzen].
Alle wollen den Film [sehen].
Ich möchte Pilotin [werden].
Mein Vater kann gut [zeichnen].
Wir müssen die Pferde [striegeln].
Der Dieb will über die Mauer [klettern].
Kannst du mir kurz [helfen]?
Unsere Nachbarn möchten ein Haus [bauen].`
const ZWEI = [`
{Nina} <will/wollen> morgen [reiten].
Heute <muss/müssen> {Papa} den Zaun [streichen].
{Du} <kannst/können> sehr gut [pfeifen].
{Mein Hund} <darf/dürfen> auf dem Sofa [liegen].
Am Abend <möchte/möchten> {Tim} noch [zeichnen].
{Ich} <soll/sollen> den Abfall [hinausbringen].
{Der Affe} <kann/können> die Nuss [knacken].
{Lea} <geht/gehen> am Samstag [tanzen].
Im Winter <muss/müssen> {der Bär} lange [schlafen].
{Ihr} <dürft/dürfen> den Turm [besteigen].
{Die Köchin} <lässt/lassen> das Gemüse [dämpfen].
Dort <will/wollen> {der Frosch} [baden].
{Unser Baby} <lernt/lernen> gerade [laufen].
{Ben} <hört/hören> den Wecker nicht [klingeln].
Jetzt <darfst/dürfen> {du} die Kerzen [ausblasen].
{Oma} <sieht/sehen> die Kinder [spielen].
{Ich} <muss/müssen> meine Jacke [flicken].
Am Montag <soll/sollen> {Noah} den Hamster [füttern].
{Mein Bruder} <hilft/helfen> mir [aufräumen].
{Der Ritter} <will/wollen> den Drachen [besiegen].
Zuerst <musst/müssen> {du} die Eier [kochen].
{Das Mädchen} <kann/können> drei Bälle [jonglieren].
{Opa} <geht/gehen> jeden Morgen [spazieren].
Morgen <möchte/möchten> {ich} dich [einladen].`, `
{Die Kinder} <gehen/gehe> heute im See [baden].
{Wir} <wollen/will> am Freitag die Tante [anrufen].
Im Garten <helfen/helfe> {wir} Mama Bohnen [pflücken].
{Meine Eltern} <lassen/lasse> das Auto [waschen].
{Tim und Lea} <müssen/muss> den Laden [putzen].
Heute Morgen <hören/höre> {wir} die Vögel [singen].
{Die Hunde} <wollen/will> den Knochen [vergraben].
{Wir} <lernen/lerne> im Keller Gitarre [spielen].
Nach dem Essen <dürfen/darf> {die Kinder} noch [fernsehen].
{Alle} <können/kann> im Garten [tanzen].
{Meine Eltern} <gehen/gehe> morgen Pilze [suchen].
Neben dem Brunnen <sehen/sehe> {wir} die Enten [watscheln].
{Wir} <sollen/soll> die Tomaten [schneiden].
In den Ferien <möchten/möchte> {wir} einen Berg [besteigen].
{Die Kinder} <lassen/lasse> die Drachen [steigen].
Im Hafen <müssen/muss> {viele} lange [warten].
{Tim und Lea} <sehen/sehe> den Bus [kommen].
{Wir} <können/kann> den Wagen nicht [bremsen].
Am Bahnhof <wollen/will> {meine Eltern} Zeitungen [kaufen].
{Die Vögel} <lernen/lerne> im Norden [fliegen].
Ohne Lampen <können/kann> {wir} den Weg nicht [erkennen].
{Die Kinder} <dürfen/darf> den Kuchen [verzieren].
{Wir} <gehen/gehe> am Abend [schlafen].
Hinter dem Ofen <sehen/sehe> {die Kinder} den Kater [gähnen].`]
interface Verbsatz { woerter: string[]; rolle: string[]; wer: string; /** Der Satz mit einer anderen Person: davor, danach */ neu: [string, string]; /** Diese andere Person */ ich: string; form: string; andere: string; infinitiv: string }
export function liesVerbsatz(t: string): Verbsatz {
  const p = /<([^/]+)\/([^>]+)>/.exec(t), inf = /\[([^\]]+)\]/.exec(t)?.[1] ?? '', wer = /\{([^}]+)\}/.exec(t)?.[1] ?? '', r: string[] = []
  const woerter = t.replace(/[{}]/g, '').replace(/<([^/]+)\/[^>]+>/, '<$1').split(' ').map((w) => { r.push(w[0] === '<' ? String(PERSONALFORM) : w[0] === '[' ? String(INFINITIV) : ''); return w.replace(/[<[\]]/g, '') })
  const ich = p && /n$/.test(p[1]) && !/n$/.test(p[2]) ? 'ich' : 'wir'
  const neu = t.replace(/\{[^}]+\}/, t[0] === '{' ? gross(ich) : ich).replace(/[[\]]/g, '').split(/<[^>]+>/)
  return { woerter, rolle: r, wer, ich, neu: [neu[0].trim(), (neu[1] ?? '').trim()], form: p?.[1] ?? '', andere: p?.[2] ?? '', infinitiv: inf }
}
const INFINITIV_NAMEN = ['Personalform', 'Infinitiv']
function personKarten(x: Verbsatz, infinitiv: string): ErkKarte[] {
  return [
    x.infinitiv ? wahlKarte('Eine andere Person', `Statt «${klein(x.wer)}» steht jetzt «${x.ich}». Welches Verb ändert sich?`, { art: 'umdrehen', satz: x.neu, vorn: x.form, hinten: x.andere, wortart: 10, vonArt: 4, rahmen: true }, [x.form, x.infinitiv], x.form, 'Lies den Satz laut. Welches Verb klingt jetzt falsch?', `Aus «${x.form}» wird «${x.andere}». Was sich mit der Person ändert, ist die Personalform.`)
      : wahlKarte('Eine andere Person', `Statt «${klein(x.wer)}» steht jetzt «${x.ich}». Welche Form passt?`, { art: 'umdrehen', satz: x.neu, vorn: x.form, hinten: x.andere, wortart: 10, vonArt: 4 }, [x.form, x.andere].sort(), x.andere, 'Lies den Satz mit beiden Formen laut.', `Aus «${x.form}» wird «${x.andere}». Was sich mit der Person ändert, ist die Personalform.`),
    wahlKarte('Die andere Form', `«${infinitiv}» passt nach «ich muss». Wie heisst diese Form?`, { art: 'wortprobe', wort: infinitiv, satz: ['Ich muss …', '.'], form: infinitiv, wortart: INFINITIV, schild: 'Infinitiv' }, INFINITIV_NAMEN, 'Infinitiv', 'Die Personalform ändert sich mit der Person. Diese Form bleibt immer gleich.', `«${infinitiv}» bleibt immer gleich. Das ist der Infinitiv (Grundform).`),
  ]
}
const personTipp = (w: string) => `Prüfe «${w}». Setze eine andere Person ein, zum Beispiel «ich» oder «wir». Ändert sich dieses Wort?`
const T1_HINWEISE: Roh['hinweise'] = ['Lies den Satz laut. Wer macht etwas?', 'Die Personalform ändert sich, wenn jemand anderes etwas tut. Der Infinitiv bleibt immer gleich.', 'Ein Beispiel mit anderen Wörtern: «Wir wollen segeln. Ich will segeln.» Nur ein Verb hat sich geändert.']

function personOderInfinitiv(s: Schwierigkeit): Roh[] {
  const wegVon = (x: Verbsatz) => `«${x.form}» ist die Personalform: Sie passt zu «${klein(x.wer)}».`
  if (s === 1) {
    const z = zufallVon(9901), P = mische(z, zeilen(PERSON)), I = mische(z, zeilen(NACH_MUSS)), MUSTER = ['PIP', 'IPI', 'PPI', 'IIP', 'IPP', 'PII']
    return Array.from({ length: 24 }, (_, i): Roh => {
      const l = MUSTER[i % 6].split('').map((x) => liesVerbsatz((x === 'P' ? P : I).pop()!)), woerter = l.flatMap((x) => x.woerter), rolle = l.flatMap((x) => x.rolle)
      const p = l.find((x) => x.form)!, q = l.find((x) => x.infinitiv)!
      const ab = l.map((_, k) => l.slice(0, k).reduce((n, x) => n + x.woerter.length, 0)).slice(1)
      return {
        art: `p1${i % 6}`, frage: 'Personalform oder Infinitiv (Grundform)? Male die umrandeten Verben an.', weg: l.map((x) => (x.form ? `«${x.form}» ist die Personalform.` : `«${x.infinitiv}» ist der Infinitiv.`)).join(' '),
        spiel: { art: 'sSatz', woerter, richtig: rolle, farben: [PERSONALFORM, INFINITIV], nur: rolle.flatMap((r, k) => (r ? [k] : [])), umbruch: ab, fragen: woerter.map((w) => personTipp(nurWort(w))) },
        hinweise: T1_HINWEISE, schritte: () => personKarten(p, q.infinitiv),
      }
    })
  }
  return zeilen(ZWEI[s - 2]).map((t): Roh => {
    const x = liesVerbsatz(t), nur = x.rolle.flatMap((r, k) => (r ? [k] : []))
    const basis = { art: 'sSatz' as const, woerter: x.woerter, richtig: x.rolle, farben: [PERSONALFORM, INFINITIV] }
    return {
      art: `p${s}`, frage: s === 2 ? 'Personalform oder Infinitiv (Grundform)? Male die umrandeten Verben an.' : 'Suche die zwei Verben. Male die Personalform und den Infinitiv (Grundform) an.', weg: `${wegVon(x)} «${x.infinitiv}» ist der Infinitiv.`,
      spiel: s === 2 ? { ...basis, nur, fragen: x.woerter.map((w) => personTipp(nurWort(w))) } : { ...basis, fallen: x.woerter.map((w, k) => (x.rolle[k] ? personTipp(nurWort(w)) : `«${nurWort(w)}» ist hier kein Verb.`)) },
      hinweise: T1_HINWEISE, schritte: () => personKarten(x, x.infinitiv),
    }
  })
}

/* ---------- 2. Wer passt zum Verb? ---------- */
/** Verb | Rest des Satzes | Wer es tut */
const WER = [`
lachen|laut|1
kochen|eine Suppe|0
singen|im Bad|2
wohnen|am See|3
tanzen|auf der Bühne|0
üben|jeden Tag|1
klettern|auf den Turm|2
hören|laute Musik|3
sammeln|alte Münzen|1
träumen|vom Meer|0
schreiben|eine Karte|2
bauen|ein Baumhaus|3
rechnen|im Kopf|1
kommen|zu spät|4
malen|ein Bild|4
suchen|den Schlüssel|0
gehen|nach Hause|1
warten|vor der Tür|3
spielen|am liebsten Schach|4
trinken|kalten Tee|1
zeichnen|einen Drachen|2
basteln|eine Laterne|4
schwimmen|weit hinaus|0
fragen|die Lehrerin|3`, `
lesen|ein Buch|4
fahren|mit dem Zug|1
schlafen|bis zehn Uhr|4
geben|dem Hund Wasser|2
nehmen|den Bus|4
sprechen|zu leise|1
treffen|alte Freunde|4
werfen|den Ball weit|2
helfen|im Haushalt|4
laufen|sehr schnell|1
essen|gern Spinat|4
tragen|eine Brille|2
fangen|jeden Ball|4
sehen|den Regenbogen|1
waschen|das Auto|4
vergessen|alles sofort|4
halten|das Seil fest|1
stehlen|keine Äpfel|2
raten|die Lösung|4
fallen|ins Wasser|1
messen|die Länge|4
schlagen|den Nagel ein|2
graben|ein tiefes Loch|4
brechen|den Ast ab|1`, `
singen|im Chor|2
rennen|um den See|3
schreiben|eine Geschichte|4
lesen|viele Comics|2
fahren|mit dem Velo|4
lernen|Englisch|2
schlafen|im Zelt|2
sprechen|Italienisch|4
kochen|Risotto|3
helfen|beim Aufräumen|2
warten|auf den Zug|2
tragen|einen Helm|4
spielen|Klavier|2
essen|Pommes|4
wohnen|in Chur|3
nehmen|den Lift|2
lachen|viel|2
treffen|den Trainer|4
laufen|zum Bahnhof|2
suchen|den Ausgang|3
geben|nie auf|2
sehen|den Film|4
tanzen|im Regen|3
werfen|Schneebälle|2`]
/** Karten für «passt» und «passt nicht», nach Person */
const KARTEN: Record<Person, string[]> = { 0: ['ich'], 1: ['du'], 2: ['er', 'mein Bruder', 'Lea', 'jemand', 'niemand', 'meine Tante', 'der Lehrer'], 3: ['wir', 'Mia und ich', 'mein Vater und ich'], 4: ['ihr', 'du und Tom'], 5: ['die Kinder', 'meine Eltern', 'Tim und Lea', 'alle', 'viele'] }
const tanzMuster = (v: string) => (v === 'tanzen' ? 'ich turne, du turnst, er turnt, wir turnen, ihr turnt, sie turnen' : 'ich tanze, du tanzt, er tanzt, wir tanzen, ihr tanzt, sie tanzen')
const endungsKarte = (stamm: string, endung: string): ErkKarte => wahlKarte('Die Endung', `Welcher Teil von «${stamm}${endung}» ist die Endung?`, { art: 'wortteile', zeilen: [[stamm, endung]] }, [`${stamm}-`, `-${endung}`], `-${endung}`, 'Die Endung steht hinten am Wort.', `Die Endung ist «-${endung}». Sie verrät, wer etwas tut.`)

function werPasst(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9910 + s)
  return zeilen(WER[s - 1]).map((t): Roh => {
    const [verb, rest, nr] = t.split('|'), p = Number(nr) as Person, form = praesens(verb, p), [stamm, endung] = teileVon(verb, p), passt = (q: Person) => praesens(verb, q) === form
    const hinweise: Roh['hinweise'] = ['Sprich jede Möglichkeit laut mit dem Verb. Was klingt richtig?', 'Schau auf die Endung des Verbs. Sie verrät, wer etwas tut.', `Ein anderes Verb als Muster: ${tanzMuster(verb)}.`]
    if (s < 3) {
      const andere = mische(z, ([0, 1, 2, 3, 4] as Person[]).filter((q) => !passt(q))).slice(0, 3)
      return {
        art: `v${s}${p}`, frage: `«□ ${form} ${rest}.» Wer passt in die Lücke?`, weg: `${gross(PRONOMEN[p])} ${form} ${rest}. Die Endung «-${endung}» passt zu «${PRONOMEN[p]}».`,
        wahl: [{ text: gross(PRONOMEN[p]), feedback: '' }, ...andere.map((q) => ({ text: gross(PRONOMEN[q]), feedback: `Bei «${PRONOMEN[q]}» heisst es «${PRONOMEN[q]} ${praesens(verb, q)}». Hier steht aber «${form}».` }))],
        hinweise,
        schritte: () => [endungsKarte(stamm, endung), wahlKarte('Wer gehört dazu?', `Wer passt vor «${form}»?`, { art: 'wortprobe', wort: PRONOMEN[p], satz: ['', form], form: gross(PRONOMEN[p]), raten: true, wortart: PERSONALFORM, schild: 'passt' }, [p, ...andere.slice(0, 2)].sort().map((q) => PRONOMEN[q]), PRONOMEN[p], 'Sprich jede Möglichkeit laut mit dem Verb.', `${gross(PRONOMEN[p])} ${form}: Das passt zusammen.`)],
      }
    }
    const alle = ([0, 1, 2, 3, 4, 5] as Person[]).flatMap((q) => mische(z, KARTEN[q]).map((w) => ({ w, q }))), ja = mische(z, alle.filter((x) => passt(x.q))), nein = mische(z, alle.filter((x) => !passt(x.q)))
    /* Es passen mindestens zwei Karten, eine davon ist nicht das kurze Wort */
    const n = Math.min(ja.length, 2 + Math.floor(z() * 3)), lang = ja.find((x) => !PRONOMEN.includes(x.w as 'ich') && !/^(jemand|niemand|alle|viele)$/.test(x.w))!, gut = [lang, ...ja.filter((x) => x !== lang).slice(0, n - 1)], schlecht = nein.slice(0, 6 - gut.length), k = mische(z, [...gut, ...schlecht]), kurz = pronomenFuer(lang.w), falsch = schlecht[0]
    return {
      art: `v3${p}`, frage: `Was passt vor «${form} ${rest}»? Lege jede Karte in den richtigen Korb.`, weg: `«${form}» passt zu: ${k.filter((x) => gut.includes(x)).map((x) => x.w).join(', ')}.`,
      spiel: { art: 'sKoerbe', koerbe: ['passt', 'passt nicht'], karten: k.map((x) => x.w), richtig: k.map((x) => (gut.includes(x) ? 0 : 1)), tipp: 'Sprich jede Karte laut mit dem Verb.', tipps: k.map((x) => `Sprich laut: «${gross(x.w)} ${form} ${rest}.» Klingt das richtig?`) },
      hinweise,
      schritte: () => [endungsKarte(stamm, endung), kurzKarte(lang.w, kurz),
        wahlKarte('Eine Karte prüfen', `Lies laut: «${gross(falsch.w)} ${form} ${rest}.» Klingt das richtig?`, { art: 'wortprobe', wort: falsch.w, satz: ['', `${form} ${rest}.`], form: gross(falsch.w), wortart: null }, ['Ja', 'Nein'], 'Nein', 'Sprich es wie im Alltag. Würdest du das so sagen?', `Richtig ist: ${gross(falsch.w)} ${praesens(verb, falsch.q)} ${rest}.`)],
    }
  })
}
/** «mein Bruder» wird zu «er» */
function kurzKarte(wer: string, kurz: string): ErkKarte {
  const mehr = personVon(wer) === 5, name = mehr ? 'sie (Mehrzahl)' : kurz, wahl = [...new Set([name, 'er', 'wir', 'ihr', 'du'])].slice(0, 4)
  return wahlKarte('Ein kurzes Wort', `Welches kurze Wort passt für «${klein(wer)}»?`, { art: 'umdrehen', vorn: klein(wer), hinten: kurz, wortart: 3, vonArt: 4 }, wahl.sort(), name, 'Von wem sprichst du? Ist es einer, oder sind es mehrere?', `Statt «${klein(wer)}» kannst du «${kurz}» sagen.`)
}

/* ---------- 3. Form eintippen ---------- */
/** Verb | wer | Rest. Bei «schwer» steht vor dem «+» der vordere Teil */
const TIPPEN = [`
spielen|Du|gut Klavier
arbeiten|Meine Tante|im Spital
warten|Ihr|auf den Regen
hüpfen|Das Kaninchen|durch den Garten
reden|Du|im Schlaf
kaufen|Wir|frisches Obst
öffnen|Der Kellner|die Flasche
brauchen|Ich|einen neuen Stift
putzen|Du|die Tafel
klettern|Die Kinder|über den Zaun
regnen|Es|seit gestern
baden|Mein Bruder|im Fluss
glauben|Ihr|diese Geschichte
heizen|Du|den Ofen
atmen|Der Fisch|unter Wasser
zeigen|Ich|dir den Weg
reisen|Du|nach Italien
bellen|Die Hunde|vor dem Haus
lächeln|Das Baby|im Traum
bluten|Mein Knie|ein wenig
kitzeln|Du|deinen Bruder
rechnen|Tim|sehr schnell
mischen|Ihr|die Karten
landen|Das Flugzeug|in Genf`, `
lesen|Er|ein Buch
fahren|Meine Mutter|nach Basel
schlafen|Du|sehr tief
geben|Der Bauer|der Kuh Heu
nehmen|Du|den letzten Keks
sprechen|Der Papagei|drei Wörter
treffen|Noah|seinen Cousin
werfen|Du|den Ball zu hoch
helfen|Die Nachbarin|mir gern
laufen|Der Hund|über die Strasse
essen|Du|zu viel Schokolade
tragen|Mein Opa|einen Hut
fangen|Die Katze|eine Maus
sehen|Du|den Berg dort
waschen|Papa|seine Hände
vergessen|Du|immer deinen Schirm
fallen|Das Blatt|auf den Boden
stehlen|Der Fuchs|ein Huhn
stossen|Der Bock|gegen das Tor
wachsen|Die Blume|jeden Tag
fressen|Das Pferd|einen Apfel
messen|Die Ärztin|das Fieber
graben|Du|ein Loch im Sand
blasen|Der Wind|durch die Gasse`, `
an+halten|Der Bus|vor der Schule
auf+stehen|Lea|jeden Tag früh
ein+schlafen|Du|sofort
mit+nehmen|Mein Bruder|seinen Ball
an+rufen|Du|deine Oma
weg+laufen|Der Hund|oft
vor+lesen|Die Lehrerin|eine Geschichte
auf+räumen|Ihr|die Küche
ab+fahren|Der Zug|um neun Uhr
aus+steigen|Wir|in Bern
um+fallen|Der Baum|beim Sturm
zu+hören|Du|mir nie
auf+essen|Tim|das ganze Brot
an+fangen|Der Film|gleich
ein+kaufen|Meine Eltern|am Samstag
weg+werfen|Du|die alten Hefte
aus+sehen|Das Kleid|sehr schön
ab+waschen|Ich|die Teller
zurück+geben|Anna|das Buch
aus+blasen|Das Kind|die Kerze
ein+laden|Ben|alle Freunde
auf+wachen|Du|mitten in der Nacht
hin+fallen|Das Baby|immer wieder
mit+bringen|Ihr|einen Kuchen`]
/** Vokal im alten und im neuen Stamm */
export const vokal = (t: string) => /ie|äu|au|ei|eu|[aeiouäöü]/.exec(t.replace(/^(ver|emp)/, ''))![0]
/** Tipps zu allem, was ein Kind statt der richtigen Form schreiben kann */
export function formTipps(verb: string, p: Person): Record<string, string> {
  const l: Record<string, string> = {}, da = (t: string, tipp: string) => { l[wortSchluessel(t)] ??= tipp }
  const s = stammVon(verb), neu = NEUER_STAMM[verb]
  if (p !== 3 && p !== 5) da(verb, `«${verb}» ist der Infinitiv (Grundform). Wer tut es hier?`)
  for (const q of [0, 1, 4, 2] as Person[]) da(praesens(verb, q), `«${praesens(verb, q)}» passt zu «${PRONOMEN[q]}». Wer tut es hier?`)
  const h = vergangen(verb)
  for (const t of [h, `${h}st`, `${h}t`, `${h}en`, `${h}n`]) da(t, 'Das war gestern. Schreibe, was heute geschieht.')
  if (neu && (p === 1 || p === 2)) for (const e of ['st', 't', 'est', 'et']) da(s + e, 'Bei diesem Verb ändert sich der Vokal. Sprich es laut.')
  if (neu) for (const e of ['e', 'en', 'st', 't', '', 'et', 'est']) da(neu + e, p === 1 || p === 2 ? 'Der Vokal stimmt. Prüfe die Endung.' : 'Hier bleibt der Vokal gleich wie im Infinitiv.')
  delete l[wortSchluessel(praesens(verb, p))]
  return l
}
const MUSTER_VERB = [['tragen', 'ich trage, du trägst, er trägt'], ['sehen', 'ich sehe, du siehst, er sieht'], ['geben', 'ich gebe, du gibst, er gibt']]
/** Ein Verb mit dem gleichen Wechsel, aber nie das gesuchte */
function musterZu(verb: string): string {
  const neu = NEUER_STAMM[verb], v = neu ? vokal(neu) : ''
  const m = MUSTER_VERB.find(([w]) => w !== verb && vokal(NEUER_STAMM[w]) === v) ?? (v === 'ie' ? ['stehlen', 'ich stehle, du stiehlst, er stiehlt'] : v === 'i' ? ['werfen', 'ich werfe, du wirfst, er wirft'] : neu ? ['schlafen', 'ich schlafe, du schläfst, er schläft'] : null)
  return m ? `${m[0]}: ${m[1]}` : verb === 'tanzen' ? 'turnen: ich turne, du turnst, er turnt, ihr turnt' : 'tanzen: ich tanze, du tanzt, er tanzt, ihr tanzt'
}
/** So könnte sich der Vokal ändern */
const WECHSEL: Record<string, string[]> = { e: ['i', 'ie'], a: ['ä'], au: ['äu'], o: ['ö'], u: ['ü'], i: ['ie'], ei: ['ie'], ie: ['i'], ö: ['o'], ü: ['u'], ä: ['a'], äu: ['au'] }
function vokalKarte(verb: string, wer: string): ErkKarte {
  const p = personVon(wer), ich = p === 0
  const s = stammVon(verb), n = teileVon(verb, p)[0], a = vokal(s), b = vokal(n), bleibt = `${a} bleibt ${a}`, wechsel = (x: string) => `${a} wird zu ${x}`
  const richtig = a === b ? bleibt : wechsel(b)
  return wahlKarte('Der Vokal', `Was geschieht bei «${klein(wer)}» mit dem Vokal in «${verb}»?`, { art: 'umdrehen', vorn: `${s}-`, hinten: `${n}-`, wortart: 10, vonArt: 4 }, [bleibt, ...WECHSEL[a].map(wechsel)], richtig, `Sprich laut: «${ich ? 'ich' : `ich ${praesens(verb, 0)}, ${klein(wer)}`} …». Was hörst du?`, a === b ? `Der Vokal bleibt gleich: ${s}-.` : `Aus «${s}-» wird «${n}-».`)
}
function endKarte(verb: string, wer: string): ErkKarte {
  const p = personVon(wer), [n, e] = teileVon(verb, p), zeig = (x: string) => (x ? `-${x}` : 'keine')
  const wahl = [...new Set([e, 'e', 'st', 't', 'en'])].slice(0, 4).sort((x, y) => x.length - y.length || x.localeCompare(y))
  return wahlKarte('Die Endung', `Welche Endung passt zu «${klein(wer)}»?`, e ? { art: 'zusammen', teile: [n, e] } : { art: 'umdrehen', vorn: `${n}-`, hinten: n, wortart: 10, vonArt: 4 }, wahl.map(zeig), zeig(e), `Sprich laut: «${klein(wer)} ${n}…». Wie geht das Wort weiter?`, e ? `«${klein(wer)} ${n}${e}»: Das passt zusammen.` : `«${klein(wer)} ${n}»: Hier kommt keine Endung dazu.`)
}

/** anhalten: «an» steht am Schluss */
export const vorderenTeilKarte = (vorn: string, verb: string, form: string, anfang: string, ganz: string): ErkKarte => wahlKarte('Der vordere Teil', `«${vorn}${verb}» trennt sich. Welcher Teil steht am Schluss?`, { art: 'zusammen', teile: [`… ${form} … \u00a0`, vorn] }, [verb, vorn], vorn, `Sprich laut: «${anfang}». Was fehlt noch?`, ganz)
function formTippen(s: Schwierigkeit): Roh[] {
  return zeilen(TIPPEN[s - 1]).map((t): Roh => {
    const [v, wer, rest] = t.split('|'), [vorn, verb] = v.includes('+') ? v.split('+') : ['', v], p = personVon(wer), form = praesens(verb, p), kurz = pronomenFuer(wer)
    const tipps = formTipps(verb, p), ganz = `${wer} ${form} ${rest}${vorn && ` ${vorn}`}.`
    if (vorn) for (const x of [form, verb]) tipps[wortSchluessel(vorn + x)] = 'Das Verb hat zwei Teile. Der zweite gehört an den Schluss.'
    const spiel: SpracheSpiel = { art: 'sFall', satz: `${wer} □ ${rest}${vorn && ' □'}.`, grund: vorn ? [vorn + verb, vorn + verb] : [verb], richtig: vorn ? [form, vorn] : [form], verb: vorn ? [tipps, {}] : [tipps],
      eigen: ['Das ist noch nicht die richtige Form. Wer tut es hier?', ...(vorn ? ['Schreibe in die zweite Lücke den vorderen Teil des Verbs.'] : [])] }
    const sieht = klein(wer) === kurz ? '' : ` (${kurz})`
    return {
      art: `t${s}${p}`, frage: `Schreibe das Verb im Präsens (heute).${vorn ? ' Es hat zwei Teile.' : ''}`, spiel, weg: `${ganz} Zu «${klein(wer)}»${sieht} gehört «${form}».${vorn ? ` Der Teil «${vorn}» steht am Schluss.` : ''}`,
      hinweise: ['Sprich den Satz laut und beginne mit «Heute».', NEUER_STAMM[verb] ? 'Die Endung richtet sich danach, wer etwas tut. Bei «du» und «er» ändert sich manchmal auch der Vokal.' : 'Die Endung richtet sich danach, wer etwas tut.', vorn ? `Ein ähnliches Verb als Muster: ${vorn === 'zu' ? 'mitmachen: Nina macht heute mit' : 'zuschauen: Nina schaut heute zu'}.` : `Ein anderes Verb als Muster: ${musterZu(verb)}.`],
      schritte: () => [vokalKarte(verb, wer), endKarte(verb, wer),
        ...(vorn ? [vorderenTeilKarte(vorn, verb, form, `${wer} ${form} …`, ganz)] : [])],
    }
  })
}

/* ---------- 4. Welche Form stimmt? ---------- */
/** Verb | wer | Rest */
const FORM_LEICHT = `
fahren|Du|schnell um die Kurve
schlafen|Mein Vater|auf dem Sofa
tragen|Du|einen schweren Rucksack
laufen|Der Kellner|zur Tür
fangen|Du|den Frisbee
geben|Meine Oma|mir einen Apfel
nehmen|Du|die Treppe
sprechen|Die Pilotin|mit dem Turm
treffen|Du|das Ziel
werfen|Tom|einen Stein
helfen|Du|deinem Freund
sehen|Der Adler|die Maus
fallen|Du|vom Stuhl
graben|Der Dachs|eine Höhle
schlagen|Du|die Trommel
stehlen|Der Rabe|den Ring
waschen|Du|die Tomaten
fahren|Mein Onkel|Taxi
schlafen|Du|im oberen Bett
tragen|Die Königin|eine Krone
geben|Du|mir die Hand
nehmen|Das Kind|den Löffel
sprechen|Du|zu schnell
treffen|Der Pfeil|die Scheibe`
/** Satz | richtig | drei falsche mit Grund: «:ihr» passt zu ihr, «!v» der Vokal, «!e» die Endung, «!s» die Schreibung */
const FORM_MITTEL = `
Mein Freund □ alle ein.|laden|lädt|ladet:ihr|ladt!v|lädet!e
Du □ den Schirm.|halten|hältst|haltet:ihr|haltst!v|hält:er
Der Zauberer □ die Zahl.|raten|rät|ratet:ihr|ratt!v|rate:ich
Du □ auf die Bremse.|treten|trittst|tretet:ihr|tretst!v|tritt:er
Meine Schwester □ einen Krimi.|lesen|liest|lest:ihr|lese:ich|liesst!s
Du □ den Teller leer.|essen|isst|esst:ihr|issst!s|esse:ich
Der Schneider □ den Stoff.|messen|misst|messt:ihr|messe:ich|misset!e
Du □ den Termin.|vergessen|vergisst|vergesst:ihr|vergisset!e|vergesse:ich
Du □ mit der ganzen Klasse.|tanzen|tanzt|tanzst!s|tanze:ich|tanzen:wir
Mein Cousin □ in der Fabrik.|arbeiten|arbeitet|arbeit!e|arbeitest:du|arbeite:ich
Du □ immer den besten Platz.|finden|findest|findst!e|findet:er|finde:ich
Die Verkäuferin □ die Kasse.|öffnen|öffnet|öffnt!e|öffnest:du|öffne:ich
Du □ jeden Sommer nach Spanien.|reisen|reist|reisst!s|reise:ich|reisen:wir
Du □ in der ersten Reihe.|sitzen|sitzt|sitzst!s|sitze:ich|sitzen:wir
Der Junge □ den Kopf an.|stossen|stösst|stosst:ihr|stosse:ich|stösset!e
Das Gras □ schnell.|wachsen|wächst|wachst:ihr|wachse:ich|wächsst!s
Du □ den Hund frei.|lassen|lässt|lasst:ihr|lasse:ich|lässst!s
Du □ den falschen Bus.|nehmen|nimmst|nimst!s|nehmst!v|nimmt:er
Der Hai □ einen Fisch.|fressen|frisst|fresst:ihr|fresse:ich|frisset!e
Du □ den Preis falsch.|rechnen|rechnest|rechnst!e|rechnet:er|rechne:ich
Die Köchin □ die Fische.|braten|brät|bratet:ihr|bratt!v|brate:ich
Du □ zu lange an der Sonne.|baden|badest|badst!e|badet:er|bade:ich
Der Musiker □ in die Trompete.|blasen|bläst|blast:ihr|blase:ich|bläsest!e
Du □ immer das gleiche Restaurant.|empfehlen|empfiehlst|empfehlst!v|empfiehlt:er|empfehle:ich`
/** wer | falsch>richtig | Rest | Verb */
const FORM_SCHWER = `
Mein Bruder|esst>isst|den ganzen Kuchen|essen
Du|nehmst>nimmst|mein Lineal|nehmen
Die Ziege|fresst>frisst|die Rosen|fressen
Der Torwart|fangt>fängt|den Ball|fangen
Meine Tante|fahrt>fährt|Lastwagen|fahren
Du|helfst>hilfst|dem Koch|helfen
Das Kind|vergesst>vergisst|seine Mütze|vergessen
Der Mond|scheinen>scheint|ins Zimmer|scheinen
Tim und ich|geht>gehen|ins Kino|gehen
Der Schüler|lest>liest|den Text vor|lesen
Du|gebst>gibst|den Pflanzen Wasser|geben
Mein Hund|schlaft>schläft|unter dem Bett|schlafen
Die Kinder|baut>bauen|einen Schneemann|bauen
Der Lift|haltet>hält|im dritten Stock|halten
Du|sprechst>sprichst|sehr deutlich|sprechen
Der Schnee|fallt>fällt|leise vom Himmel|fallen
Die Trainerin|werft>wirft|den Speer|werfen
Du|tragst>trägst|meine Tasche|tragen
Mein Grossvater|wascht>wäscht|den Salat|waschen
Der Hase|lauft>läuft|über das Feld|laufen
Du|sehst>siehst|den Fehler nicht|sehen
Die Gärtnerin|grabt>gräbt|den Garten um|graben
Mia und ich|spielt>spielen|Federball|spielen
Der Wirt|empfehlt>empfiehlt|die Suppe|empfehlen`
const STIMMT_HINWEISE = (verb: string, wer: string): Roh['hinweise'] => [klein(wer) === pronomenFuer(wer) ? 'Wer tut es? Sprich den Satz laut und höre genau hin.' : 'Wer tut es? Ersetze den Satzteil durch «er», «sie», «es» oder «wir».', NEUER_STAMM[verb] ? 'Bei «du» und «er» wird aus a oft ä und aus e oft i oder ie.' : 'Die Endung richtet sich danach, wer etwas tut.', `Ein anderes Verb als Muster: ${musterZu(verb)}.`]
/** Zuerst: Wer tut es? Dann die richtige Form einsetzen */
function stimmtKarten(wer: string, verb: string, richtig: string, falsch: string[], vor: string, nach: string, ersetzen: boolean): ErkKarte[] {
  const kurz = pronomenFuer(wer)
  const erst = klein(wer) !== kurz ? kurzKarte(wer, kurz) : NEUER_STAMM[verb] ? vokalKarte(verb, wer) : endKarte(verb, wer)
  const wahl = [richtig, ...falsch].sort((x, y) => x.split('').reverse().join('').localeCompare(y.split('').reverse().join('')))
  return [erst, wahlKarte('Die richtige Form', `Welche Form passt zu «${klein(wer)}»?`, ersetzen ? { art: 'umdrehen', satz: [vor, nach], vorn: falsch[0], hinten: richtig, wortart: 10, vonArt: 4 } : { art: 'wortprobe', wort: richtig, satz: [vor, nach], form: richtig, raten: true, wortart: PERSONALFORM, schild: 'passt' }, wahl, richtig, `Sprich laut: «${kurz} …». Welche Form klingt richtig?`, `«${richtig}» ist richtig.`)]
}

function welcheForm(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(FORM_SCHWER).map((t): Roh => {
    const [wer, paar, rest, verb] = t.split('|'), [falsch, richtig] = paar.split('>'), p = personVon(wer), kurz = pronomenFuer(wer), tipps = formTipps(verb, p), dritte = ([1, 2, 0] as Person[]).map((q) => praesens(verb, q)).find((f) => f !== richtig && f !== falsch)!
    const zuIhr = praesens(verb, 4) === falsch, ersatz = klein(wer) === kurz ? '' : ` Ersetze «${klein(wer)}» durch «${kurz}».`
    tipps[wortSchluessel(falsch)] = zuIhr ? `«${falsch}» passt zu «ihr».${ersatz}` : verb === falsch ? `«${falsch}» ist der Infinitiv (Grundform).${ersatz}` : `«${falsch}» sagt man nicht. Bei diesem Verb ändert sich der Vokal.`
    delete tipps[wortSchluessel(richtig)]
    return {
      art: `f3${p}`, frage: 'Im Feld steckt ein Fehler. Verbessere das Verb.', weg: `${wer} ${richtig} ${rest}. Zu «${klein(wer)}»${ersatz && ` (${kurz})`} gehört «${richtig}».`,
      spiel: { art: 'sFall', satz: `${wer} □ ${rest}.`, grund: [verb], ohneGrund: true, vorgabe: [falsch], richtig: [richtig], verb: [tipps], eigen: ['Das ist noch nicht die richtige Form. Wer tut es hier?'] },
      hinweise: STIMMT_HINWEISE(verb, wer), schritte: () => stimmtKarten(wer, verb, richtig, [falsch, dritte], wer, `${rest}.`, true),
    }
  })
  const baue = (satz: string, wer: string, verb: string, richtig: string, falsch: { w: string; grund: string }[], art: string): Roh => ({
    art, frage: `«${satz}» Welche Form stimmt?`, weg: `${satz.replace('□', richtig)} Zu «${klein(wer)}» gehört «${richtig}».`,
    wahl: [{ text: richtig, feedback: '' }, ...falsch.map((x) => ({ text: x.w, feedback: x.grund }))], hinweise: STIMMT_HINWEISE(verb, wer),
    schritte: () => stimmtKarten(wer, verb, richtig, falsch.slice(0, 2).map((x) => x.w), satz.split(' □ ')[0], satz.split(' □ ')[1], false),
  })
  const hier = (wer: string) => `Hier steht «${klein(wer)}».`
  if (s === 1) return zeilen(FORM_LEICHT).map((t): Roh => {
    const [verb, wer, rest] = t.split('|'), p = personVon(wer), q: Person = p === 1 ? 2 : 1, st = stammVon(verb)
    return baue(`${wer} □ ${rest}.`, wer, verb, praesens(verb, p), [
      { w: `${st}st`, grund: `«${st}st» sagt man nicht. Bei diesem Verb ändert sich der Vokal.` }, { w: praesens(verb, 4), grund: `«${praesens(verb, 4)}» passt zu «ihr». ${hier(wer)}` }, { w: praesens(verb, q), grund: `«${praesens(verb, q)}» passt zu «${PRONOMEN[q]}». ${hier(wer)}` }], `f1${p}`)
  })
  return zeilen(FORM_MITTEL).map((t): Roh => {
    const [satz, verb, richtig, ...f] = t.split('|'), wer = satz.split(' □')[0]
    return baue(satz, wer, verb, richtig, f.map((x) => { const [w, zu] = x.split(/[:!]/); return { w, grund: x.includes(':') ? `«${w}» passt zu «${zu}». ${hier(wer)}` : `«${w}» ist keine Form von «${verb}». ${{ v: 'Bei diesem Verb ändert sich der Vokal.', e: 'Der Anfang stimmt, aber die Endung nicht.', s: 'Prüfe, wie man die Endung schreibt.' }[zu]}` } }), `f2${personVon(wer)}`)
  })
}

const ERZEUGER: Record<string, (s: Schwierigkeit) => Roh[]> = { 'verben1-person': personOderInfinitiv, 'verben1-wer': werPasst, 'verben1-tippen': formTippen, 'verben1-stimmt': welcheForm,
  'verben2-sortieren': sortieren, 'verben2-finden': finden, 'verben2-tippen': praeteritumTippen, 'verben2-geschichte': geschichte,
  'verben3-ge': mitOderOhneGe, 'verben3-tippen': partizipTippen, 'verben3-hilfsverb': habenOderSein, 'verben3-satz': insPerfekt,
  'verben4-sortieren': saetzeSortieren, 'verben4-perfekt': praesensOderPerfekt, 'verben4-stamm': stammformen, 'verben4-muster': gleichesMuster,
  'verben5-futur': istFutur, 'verben5-bilden': futurBilden, 'verben5-zuerst': wasZuerst, 'verben5-plusquam': plusquamBilden,
  'verben6-welche': welcheZeitform, 'verben6-jagd': zeitJagd, 'verben6-wechseln': zeitWechseln, 'verben6-tabelle': verbTabelle,
  'verben7-gemeint': welcheZeitGemeint, 'verben7-passt': wasPasst, 'verben7-sprung': zeitsprung, 'verben7-fehler': verbenVerbessern,
}
export const VERBEN_VORLAGEN = Object.keys(ERZEUGER)
export const VERBEN_NAMEN: Record<string, string> = { 'verben1-person': 'Personalform oder Infinitiv?', 'verben1-wer': 'Wer passt zum Verb?', 'verben1-tippen': 'Form im Präsens eintippen', 'verben1-stimmt': 'Welche Form stimmt?',
  'verben2-sortieren': 'Regelmässig oder unregelmässig?', 'verben2-finden': 'Präteritum finden', 'verben2-tippen': 'Form im Präteritum eintippen', 'verben2-geschichte': 'Geschichte erzählen',
  'verben3-ge': 'Mit oder ohne «ge»?', 'verben3-tippen': 'Partizip eintippen', 'verben3-hilfsverb': 'haben oder sein?', 'verben3-satz': 'Satz ins Perfekt setzen',
  'verben4-sortieren': 'Sätze sortieren', 'verben4-perfekt': 'Präsens oder Perfekt?', 'verben4-stamm': 'Stammformen ergänzen', 'verben4-muster': 'Gleiches Muster',
  'verben5-futur': 'Ist das Futur?', 'verben5-bilden': 'Futur bilden', 'verben5-zuerst': 'Was geschah zuerst?', 'verben5-plusquam': 'Plusquamperfekt bilden',
  'verben6-welche': 'Welche Zeitform?', 'verben6-jagd': 'Fehlerjagd: Zeitformen', 'verben6-wechseln': 'Zeitform wechseln', 'verben6-tabelle': 'Verbtabelle ergänzen',
  'verben7-gemeint': 'Welche Zeit ist gemeint?', 'verben7-passt': 'Was passt?', 'verben7-sprung': 'Zeitsprung finden', 'verben7-fehler': 'Fehler verbessern',
}
/** Alle Aufgaben einer Vorlage */
export const verbenAufgaben = (vorlage: string): Aufgabe[] => sprachAufgaben(vorlage, 'd5', Number(vorlage[6]) as Aufgabe['stufe'], ERZEUGER[vorlage])
