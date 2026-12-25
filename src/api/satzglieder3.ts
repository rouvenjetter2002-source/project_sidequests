/* Satzglieder, Level 3: Akkusativobjekt und Dativobjekt finden und zum Verb passend brauchen. Schreibweise der Sätze: siehe satzgliederSatz.ts */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { wortSchluessel, type SatzSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { liesSatz, type Satz } from './satzgliederSatz'

/** Farben der Satzglieder (WORTFARBEN) */
const SUBJEKT = 21, AKK = 22, DAT = 23
type Objekt = typeof AKK | typeof DAT
type Glied = typeof SUBJEKT | Objekt
type Gliederbild = Extract<ErkBild, { art: 'glieder' }>
type Tipps = Record<string, string>
const NAME = { [SUBJEKT]: 'Subjekt', [AKK]: 'Akkusativobjekt', [DAT]: 'Dativobjekt' } as const
const FRAGE = { [SUBJEKT]: 'Wer oder was', [AKK]: 'Wen oder was', [DAT]: 'Wem' } as const
const FRAGEN = Object.values(FRAGE).map((f) => `${f}?`)
const teil = (s: Satz, g: Glied) => (g === SUBJEKT ? s.subjekt : g === AKK ? s.akk : s.dat)
export const stelle = (s: Satz, i: number) => (i ? s.teile[i] : gross(s.teile[i]))
const letztes = (t: string) => t.split(' ').at(-1)!
/** Der Satz mit «…» in der Lücke, ohne Punkt gleich dahinter */
export const offen = (satz: string) => satz.replace(/□\.?/, '…')
const verschieden = (l: string[]) => l.filter((x, i) => l.indexOf(x) === i)
/** Reihenfolge der Teile in der Frage nach diesem Satzglied: Verb, Subjekt, der Rest, zweiter Verbteil */
const frageFolge = (s: Satz, g: Glied) => [s.verb[0], ...(g === SUBJEKT ? [] : [s.subjekt]), ...s.glieder.filter((i) => i !== s.subjekt && i !== teil(s, g)), ...s.verb.slice(1)]
/** Die ganze Frage. kurz: nur mit Prädikat und Subjekt */
const frageSatz = (s: Satz, g: Glied, kurz = false) => `${FRAGE[g]} ${frageFolge(s, g).filter((i) => !kurz || i === s.subjekt || s.verb.includes(i)).map((i) => s.teile[i]).join(' ')}?`
export const bild = (s: Satz, vor: Partial<Gliederbild['vor']>, nach: Partial<Gliederbild['vor']>): Gliederbild => { const folge = s.teile.map((_, i) => i); return { art: 'glieder', teile: s.teile, verb: s.verb, vor: { folge, ...vor }, nach: { folge, ...nach }, schluss: '.' } }

/* ---------- 1. Das Objekt finden ---------- */
const FINDEN = [`
<Mia|*kauft|heute|+einen Apfel#ein Apfel
<Tim|*hilft|am Samstag|~der Nachbarin#die Nachbarin
<der Hund|*frisst|schnell|+den Knochen#der Knochen
<das Kind|*dankt|am Abend|~dem Grossvater#der Grossvater
<Papa|*sucht|am Morgen|+seinen Schlüssel#sein Schlüssel
<der Hund|*folgt|im Wald|~dem Jäger#der Jäger
<Lea|*zeichnet|im Garten|+einen Baum#ein Baum
<Nora|*gratuliert|heute|~ihrer Tante#ihre Tante
<der Trainer|*lobt|nach dem Spiel|+den Torwart#der Torwart
<die Klasse|*lauscht|still|~der Lehrerin#die Lehrerin
<Nino|*isst|am Abend|+den Salat#der Salat
<der Ritter|*begegnet|im Wald|~einem Drachen#ein Drache
<die Ärztin|*untersucht|am Montag|+meinen Fuss#mein Fuss
<das Velo|*gehört|seit gestern|~meinem Bruder#mein Bruder
<Opa|*füttert|am Morgen|+den Esel#der Esel
<der Film|*gefällt|~dem Publikum|sehr#das Publikum
<die Klasse|*besucht|heute|+den Bauernhof#der Bauernhof
<die Suppe|*schmeckt|heute|~dem Gast#der Gast
<Sara|*trägt|gerne|+einen Hut#ein Hut
<das Reh|*entkommt|im Nebel|~dem Wolf#der Wolf
<der Pirat|*findet|auf der Insel|+einen Schatz#ein Schatz
<der Koch|*vertraut|immer|~seinem Helfer#sein Helfer
<Ben|*trifft|im Bus|+seinen Freund#sein Freund
<der Hut|*passt|~dem Clown|gut#der Clown`, `
am Samstag|*hilft|<Tim|~seiner Oma
im Keller|*sucht|<Papa|+eine Lampe
heute|*besucht|<unsere Klasse|+das Museum
nach dem Konzert|*dankt|<die Sängerin|~dem Publikum
<die Katze|*fängt|im Keller|+eine Maus
<mein Cousin|*gratuliert|am Sonntag|~seiner Lehrerin
am Morgen|*giesst|<der Gärtner|+die roten Tulpen
auf dem Schulweg|*begegnet|<Lea|~einem Igel
<der Wind|*öffnet|plötzlich|+das Fenster
im Herbst|*sammeln|<die Kinder|+bunte Blätter
seit gestern|*fehlt|~dem Kind|<ein Handschuh
<das grüne Velo|*gehört|~meiner Cousine
in der Küche|*schneidet|<Nino|+das Brot
am Abend|*folgt|<der Hund|~seinem Besitzer
<der Bäcker|*verkauft|auf dem Markt|+frische Brötchen
<der Pulli|*passt|~meinem kleinen Bruder|gut
vor der Schule|*trifft|<Mia|+ihren besten Freund
heute|*schmeckt|~den Gästen|<die Suppe
auf dem Berg|*fotografiert|<der Tourist|+eine Ziege
im Stall|*hilft|<Ben|~dem Bauern
<das Baby|*verliert|oft|+seine Mütze
<der Zauberer|*antwortet|leise|~einem Zuschauer
am Fluss|*baut|<der Biber|+einen Damm
nach dem Sturz|*dankt|<der Junge|~einer fremden Frau`, `
<der Lehrer|*zeigt|~den Kindern|+ein Bild#d
<Lea|*schenkt|~ihrer Mutter|+einen Blumenstrauss#a
am Sonntag|*erzählt|<Opa|~den Enkeln|+eine Geschichte#d
<der Kellner|*bringt|~dem Gast|+die Suppe#a
gestern|*hat|<Tim|~seinem Freund|+sein Velo|*geliehen#d
<die Ärztin|*gibt|~dem Mädchen|+eine Salbe#a
<der Pöstler|*überreicht|~der Nachbarin|+ein Paket#d
im Zoo|*wirft|<der Wärter|~den Robben|+einen Fisch|*zu#a
<Papa|*kauft|~meiner Schwester|+neue Schuhe#d
~dem Hund|*gibt|<Nina|+einen Knochen#a
+den Brief|*schreibt|<Ben|~seiner Tante#d
<der Dieb|*stiehlt|~dem König|+die Krone#a
<meine Oma|*strickt|~dem Baby|+eine Mütze#d
vor dem Schlafen|*liest|<der Vater|~den Zwillingen|+ein Märchen|*vor#a
<die Verkäuferin|*empfiehlt|~der Kundin|+den blauen Mantel#d
<der Trainer|*erklärt|~der Mannschaft|+die Regeln#a
+den Schlüssel|*hat|<Mama|~dem Nachbarn|*gegeben#d
am Morgen|*bringt|<der Bauer|~den Kühen|+frisches Heu#a
<der Clown|*schenkt|~jedem Kind|+einen Ballon#d
<Sara|*schickt|~ihrer Freundin|+eine lustige Karte#a
in der Pause|*zeigt|<Nico|~der Lehrerin|+seinen Zahn#d
<der Pirat|*verrät|~seinem Papagei|+das Geheimnis#a
~den Gästen|*serviert|<der Koch|+eine Torte#d
heute|*verkauft|<der Händler|~einem Bauern|+zwei Esel#a`]
const FINDEN_HINWEISE: Roh['hinweise'] = ['Suche zuerst das Prädikat und das Subjekt. Was bleibt übrig?', 'Nach dem Akkusativobjekt fragst du «Wen oder was?». Nach dem Dativobjekt fragst du «Wem?».', 'Ein Beispiel: «Papa schenkt der Tante einen Schal.» Wem schenkt er ihn? Der Tante. Wen oder was schenkt er? Einen Schal.']
const finden = (s: Schwierigkeit): Roh[] => zeilen(FINDEN[s - 1]).map(liesSatz).map((x): Roh => {
  const g: Objekt = s === 3 ? (x.tipp === 'a' ? AKK : DAT) : x.akk < 0 ? DAT : AKK, nr = teil(x, g), loesung = x.teile[nr], frage = frageSatz(x, g, true), ganz = frageSatz(x, g), weg = `${ganz} ${gross(loesung)}. Das ist das ${NAME[g]}.`
  const andere = x.glieder.filter((i) => i !== nr)
  const schritte = () => [
    wahlKarte('Die Frage', `Wie fragst du nach dem ${NAME[g]}?`, bild(x, {}, { folge: frageFolge(x, g), verb: true, frage: true, fragewort: FRAGE[g] }), FRAGEN, `${FRAGE[g]}?`, g === AKK ? 'Setze «der Hund» in den Akkusativ: «Ich sehe den Hund.» Wie fragst du danach?' : 'Setze «der Hund» in den Dativ: «Ich helfe dem Hund.» Wie fragst du danach?', `Die Frage heisst: «${ganz}»`),
    wahlKarte('Die Antwort', ganz, bild(x, { verb: true }, { verb: true, namen: { [nr]: g } }), [loesung, ...andere.slice(0, 2).map((i) => x.teile[i])].sort(), loesung, 'Setze jede Antwort in die Frage ein. Was ergibt Sinn?', `«${loesung}» ist das ${NAME[g]}.`)]
  if (s === 1) return {
    art: 'f1', frage: `«${x.text}» ${frage}`, weg,
    wahl: [{ text: loesung, feedback: '' }, ...andere.map((i) => ({ text: x.teile[i], feedback: i === x.subjekt ? `«${x.teile[i]}» ist die Antwort auf «${frageSatz(x, SUBJEKT, true)}» Hier fragst du «${FRAGE[g]}?».` : `«${x.teile[i]}» passt nicht zur Frage «${frage}» Setze es ein und sprich laut.` })), { text: x.tipp, feedback: `«${x.tipp}» steht so nicht im Satz. Lies den Satz nochmals genau.` }],
    hinweise: FINDEN_HINWEISE, schritte,
  }
  const spiel = malen(x, [g], (k) => {
    if (x.verb.includes(k)) return `«${x.teile[k]}» gehört zum Prädikat. Frage damit: ${FRAGE[g]} …?`
    const f = k === x.subjekt ? SUBJEKT : k === x.akk ? AKK : k === x.dat ? DAT : 0
    return f ? `«${stelle(x, k)}» ist die Antwort auf «${FRAGE[f]}?». Beim ${NAME[g]} fragst du «${FRAGE[g]}?».` : `«${stelle(x, k)}» passt nicht zur Frage «${FRAGE[g]}?». Suche weiter.`
  }, 'Das stimmt, aber es fehlt noch etwas. Tippe alle Wörter an, die zusammenbleiben.')
  return { art: `f${s}`, frage: `Tippe das ${NAME[g]} an.`, weg, spiel, hinweise: FINDEN_HINWEISE, schritte }
})
/** Satzglieder antippen oder in zwei Farben anmalen */
function malen(s: Satz, farben: Glied[], tipp: (teil: number) => string, fehlt: string): SatzSpiel {
  const nr = s.teile.flatMap((t, i) => t.split(' ').map(() => i)), farbe = (k: number) => farben.find((f) => teil(s, f) === k)
  return { art: 'sSatz', woerter: s.text.split(' '), farben: [...farben], richtig: nr.map((k) => String(farbe(k) ?? '')), fallen: nr.map((k) => (farbe(k) && farben.length === 1 ? '' : tipp(k))), fehlt }
}

/* ---------- 2. Subjekt oder Objekt? ---------- */
/** Nach dem «#»: Danach wird gefragt (s Subjekt, a Akkusativobjekt, d Dativobjekt, p Prädikat) */
const WELCHES = [`
<das Mädchen|*sucht|+den Ball#a
<der Fuchs|*jagt|+den Hasen#s
<Tim|*hilft|~dem Nachbarn#d
<die Katze|*trinkt|+die Milch#p
<der Clown|*dankt|~dem Publikum#d
<Mia|*öffnet|+den Koffer#a
<der Hund|*gehorcht|~seinem Besitzer#s
<der Bäcker|*knetet|+den Teig#a
<die Kinder|*folgen|~der Musik#p
<die Kuh|*frisst|+das Gras#s
<Papa|*vertraut|~dem Mechaniker#d
<der Wind|*bewegt|+den Vorhang#a
<der Arzt|*hilft|~dem Kind#d
<die Lehrerin|*korrigiert|+den Text#s
<Nora|*gratuliert|~ihrem Bruder#d
<das Baby|*zerreisst|+den Brief#p
<der Koch|*würzt|+den Braten#a
<die Ziege|*begegnet|~dem Wolf#s
<Leo|*repariert|+den Stuhl#a
<der Detektiv|*folgt|~dem Dieb#d
<die Biene|*besucht|+die Blüte#a
<der Esel|*trägt|+den Sack#s
<das Buch|*gehört|~meiner Cousine#d
<der Sturm|*zerstört|+den Schuppen#p`, `
+den Ball|*sucht|<das Mädchen#s
~dem Nachbarn|*hilft|<Tim#d
+den Hasen|*jagt|<der Fuchs#a
~der Lehrerin|*gratuliert|<die Klasse#s
am Abend|*füttert|<der Bauer|+die Kühe#a
~dem König|*dient|<der Ritter#d
+den Turm|*bewacht|<ein Drache#s
im Wald|*begegnet|<Lea|~einem Reh#d
+den Zaun|*streicht|<mein Onkel#a
~meinem Bruder|*fehlt|<ein Zahn#s
heute|*repariert|<Papa|+den Motor#a
~der alten Frau|*dankt|<der Junge#d
+den Kuchen|*isst|<meine Schwester#a
~dem Zauberer|*gehört|<der Hut#s
nach dem Spiel|*lobt|<der Trainer|+den Torwart#a
~dem Hasen|*schmeckt|<das Rüebli#d
+den Mond|*sieht|<das Kind#s
in der Pause|*hilft|<Nora|~dem kleinen Jungen#d
+einen Brief|*schreibt|<die Grossmutter#a
~dem Dieb|*folgt|<die Polizei#s
am Fluss|*fängt|<der Bär|+einen Fisch#a
~den Kindern|*gefällt|<das Theater#d
+den Rucksack|*vergisst|<Ali#s
~dem Piloten|*vertrauen|<die Passagiere#d`, `
~dem Mann|*gefällt|<das Bild
+den Kuchen|*hat|<der Hund|*gefressen
~meiner Tante|*gehört|<dieses Haus
+den Zug|*verpasst|<die ganze Familie
~den Kindern|*schmecken|<die Spaghetti
+den roten Drachen|*besiegt|<die mutige Prinzessin
heute|*fehlt|~dem Lehrer|<die Brille
+den Fussball|*sucht|<mein Bruder|im Garten
~dem Riesen|*passen|<die Schuhe|nicht
+den kranken Vogel|*pflegt|<eine Tierärztin
~der Katze|*folgt|<ein kleiner Hund
am Morgen|*weckt|<der Lärm|+meinen Vater
~dem Publikum|*gefallen|<die Lieder
+einen Schneemann|*bauen|<die Zwillinge
~dem Bauern|*entwischt|<ein Schwein
+den Weg|*zeigt|<ein Schild
~meinem Freund|*hilft|<die Nachbarin
in der Nacht|*hört|<die Frau|+einen Schrei
~dem Kapitän|*gehorchen|<alle Matrosen
+den Käse|*stiehlt|<eine kleine Maus
~der Sängerin|*fehlt|<die Stimme
+den Berg|*besteigt|<eine Gruppe aus Genf
~dem Gast|*schmeckt|<der Fisch
+den Brief|*hat|<der Pöstler|*verloren`]
const WELCHES_HINWEISE: Roh['hinweise'] = ['Das erste Satzglied ist nicht immer das Subjekt. Welche Frage passt?', '«Wer oder was?» fragt nach dem Subjekt, «Wen oder was?» nach dem Akkusativobjekt, «Wem?» nach dem Dativobjekt.', 'Ein Beispiel: «Den Vogel füttert die Tante.» Wer füttert? Die Tante, also das Subjekt. Wen füttert sie? Den Vogel, also das Akkusativobjekt.']
export function praedikatKarte(s: Satz): ErkKarte {
  const v = s.verb.map((i) => s.teile[i]).join(' … ')
  return wahlKarte('Das Prädikat', 'Welches ist das Prädikat?', bild(s, {}, { verb: true }), [v, letztes(s.teile[s.glieder[0]]), letztes(s.teile[s.glieder[1]])].sort(), v, 'Was tut jemand in diesem Satz, oder was passiert?', `«${v}» ist das Prädikat.`)
}
/** Das Kind wählt die Frage. Das Satzglied gleitet als Antwort hinter die Frage */
function frageKarte(s: Satz, g: Glied): ErkKarte {
  const nr = teil(s, g), t = s.teile[nr]
  return wahlKarte(`«${t}»`, `Zu welcher Frage passt «${t}»?`, bild(s, { verb: true }, { folge: [...frageFolge(s, g), nr], verb: true, frage: true, fragewort: FRAGE[g], antwort: true, namen: { [nr]: g } }), FRAGEN, `${FRAGE[g]}?`, 'Stelle jede Frage mit dem Prädikat und sprich laut.', `«${t}» ist das ${NAME[g]}.`)
}
const welches = (s: Schwierigkeit): Roh[] => zeilen(WELCHES[s - 1]).map(liesSatz).map((x): Roh => {
  const o: Objekt = x.akk < 0 ? DAT : AKK, beides = `Das Subjekt ist «${x.teile[x.subjekt]}», das ${NAME[o]} ist «${x.teile[teil(x, o)]}».`
  if (s === 3) return {
    art: 'w3', frage: `Male das Subjekt und das ${NAME[o]} an.`, weg: beides,
    spiel: malen(x, [SUBJEKT, o], (k) => (x.verb.includes(k) ? `«${x.teile[k]}» gehört zum Prädikat. Frage damit: Wer oder was …? ${FRAGE[o]} …?` : k === x.subjekt || k === teil(x, o) ? `«${stelle(x, k)}» hat noch die falsche Farbe. Welche Frage passt dazu: «Wer oder was?» oder «${FRAGE[o]}?»` : `«${stelle(x, k)}» passt zu keiner der zwei Fragen.`), 'Das stimmt, aber es fehlt noch etwas. Male beide Satzglieder ganz an.'),
    hinweise: WELCHES_HINWEISE, schritte: () => [praedikatKarte(x), frageKarte(x, o), frageKarte(x, SUBJEKT)],
  }
  const g = { s: SUBJEKT, a: AKK, d: DAT }[x.tipp as 's' | 'a' | 'd'] as Glied | undefined, t = x.teile[g ? teil(x, g) : x.verb[0]], gut = g ? NAME[g] : 'Prädikat'
  const falsch = (n: string) => (n === 'Prädikat' ? `Das Prädikat sagt, was jemand tut oder was passiert. Sagt «${t}» das?` : `Nach dem ${n} fragst du «${n === 'Subjekt' ? FRAGE[SUBJEKT] : n === NAME[AKK] ? FRAGE[AKK] : FRAGE[DAT]}?». Passt «${t}» dazu? Sprich laut.`)
  return {
    art: `w${s}`, frage: `«${x.text}» Was ist «${t}»?`, weg: g ? `${frageSatz(x, g)} ${gross(t)}. Das ist das ${gut}.` : `«${t}» sagt, was jemand tut oder was passiert. Das ist das Prädikat.`,
    wahl: [{ text: gut, feedback: '' }, ...['Subjekt', 'Prädikat', NAME[AKK], NAME[DAT]].filter((n) => n !== gut).map((n) => ({ text: n, feedback: falsch(n) }))],
    hinweise: WELCHES_HINWEISE, schritte: () => (g ? [praedikatKarte(x), frageKarte(x, g)] : [praedikatKarte(x)]),
  }
})

/* ---------- 3. Was braucht das Verb? ---------- */
/** Satz | Wer? | Wen? | Wem? | Wessen? | passt */
const FORMEN = `
Ich schenke □ ein Buch.|mein Bruder|meinen Bruder|meinem Bruder|meines Bruders|d
Mia besucht □ im Spital.|mein Cousin|meinen Cousin|meinem Cousin|meines Cousins|a
Mia hilft □.|der Koch|den Koch|dem Koch|des Kochs|d
Die Polizei sucht □.|der Dieb|den Dieb|dem Dieb|des Diebs|a
Wir danken □.|der Trainer|den Trainer|dem Trainer|des Trainers|d
Lea umarmt □.|ihr Vater|ihren Vater|ihrem Vater|ihres Vaters|a
Das Velo gehört □.|mein Onkel|meinen Onkel|meinem Onkel|meines Onkels|d
Der Trainer lobt □.|der Torwart|den Torwart|dem Torwart|des Torwarts|a
Lea gibt □ einen Apfel.|der Esel|den Esel|dem Esel|des Esels|d
Wir treffen □ am Bahnhof.|unser Freund|unseren Freund|unserem Freund|unseres Freundes|a
Der Hund folgt □ nach Hause.|der Junge|den Jungen|dem Jungen|des Jungen|d
Nino füttert □.|der Hund|den Hund|dem Hund|des Hundes|a
Papa erzählt □ einen Witz.|sein Freund|seinen Freund|seinem Freund|seines Freundes|d
Die Ärztin rettet □.|ein Mann|einen Mann|einem Mann|eines Mannes|a
Die Kinder gratulieren □.|ihr Lehrer|ihren Lehrer|ihrem Lehrer|ihres Lehrers|d
Opa weckt □.|mein Bruder|meinen Bruder|meinem Bruder|meines Bruders|a
Der Film gefällt □.|mein Grossvater|meinen Grossvater|meinem Grossvater|meines Grossvaters|d
Ich kenne □.|der Bäcker|den Bäcker|dem Bäcker|des Bäckers|a
Ben zeigt □ sein Zimmer.|der Gast|den Gast|dem Gast|des Gastes|d
Die Klasse begrüsst □.|der neue Schüler|den neuen Schüler|dem neuen Schüler|des neuen Schülers|a
Die Suppe schmeckt □.|der König|den König|dem König|des Königs|d
Tim trägt □ ins Haus.|der Kater|den Kater|dem Kater|des Katers|a
Wir begegnen □ im Wald.|ein Jäger|einen Jäger|einem Jäger|eines Jägers|d
Der Regen stört □.|der Maler|den Maler|dem Maler|des Malers|a`
/** Verb: Satz | Wen? | Wem? Alle passen zu Personen oder Tieren, und nur ein Fall ist möglich */
const VERBEN: Record<string, [satz: string, wen: string, wem: string, objekt: Objekt]> = {}
for (const [o, l] of [[AKK, `
sehen:Ich sehe □.|den Hund|dem Hund
suchen:Ich suche □.|den Kater|dem Kater
besuchen:Mia besucht □.|den Onkel|dem Onkel
fragen:Ich frage □.|den Lehrer|dem Lehrer
treffen:Ich treffe □.|den Freund|dem Freund
lieben:Ich liebe □.|den Vater|dem Vater
finden:Ich finde □.|den Hasen|dem Hasen
hören:Ich höre □.|den Vogel|dem Vogel
wecken:Ich wecke □.|den Bruder|dem Bruder
streicheln:Ich streichle □.|den Esel|dem Esel
kennen:Ich kenne □.|den Bäcker|dem Bäcker
fangen:Ich fange □.|den Frosch|dem Frosch
jagen:Der Fuchs jagt □.|den Hasen|dem Hasen
tragen:Ich trage □.|den Igel|dem Igel
loben:Ich lobe □.|den Koch|dem Koch
retten:Ich rette □.|den Käfer|dem Käfer
begrüssen:Ich begrüsse □.|den Gast|dem Gast
stören:Ich störe □.|den Maler|dem Maler
umarmen:Ich umarme □.|den Grossvater|dem Grossvater
überholen:Ich überhole □.|den Läufer|dem Läufer
verfolgen:Ich verfolge □.|den Dieb|dem Dieb
bewundern:Ich bewundere □.|den Sänger|dem Sänger
füttern:Ich füttere □.|den Fisch|dem Fisch
besiegen:Ich besiege □.|den Riesen|dem Riesen`], [DAT, `
helfen:Ich helfe □.|den Nachbarn|dem Nachbarn
danken:Ich danke □.|den Trainer|dem Trainer
gratulieren:Ich gratuliere □.|den Bruder|dem Bruder
gehören:Das Velo gehört □.|den Onkel|dem Onkel
folgen:Ich folge □.|den Hund|dem Hund
zuhören:Ich höre □ zu.|den Sänger|dem Sänger
gefallen:Das Bild gefällt □.|den Vater|dem Vater
vertrauen:Ich vertraue □.|den Arzt|dem Arzt
begegnen:Ich begegne □.|den Wolf|dem Wolf
gehorchen:Ich gehorche □.|den König|dem König
dienen:Der Ritter dient □.|den König|dem König
widersprechen:Ich widerspreche □.|den Lehrer|dem Lehrer
zusehen:Ich sehe □ zu.|den Maler|dem Maler
nachlaufen:Ich laufe □ nach.|den Ball|dem Ball
entkommen:Ich entkomme □.|den Bären|dem Bären
schaden:Der Lärm schadet □.|den Igel|dem Igel
nützen:Der Plan nützt □.|den Dieb|dem Dieb
fehlen:Der Hut fehlt □.|den Clown|dem Clown
ähneln:Ich ähnle □.|den Cousin|dem Cousin
zuwinken:Ich winke □ zu.|den Fahrer|dem Fahrer
misstrauen:Ich misstraue □.|den Fuchs|dem Fuchs
beistehen:Ich stehe □ bei.|den Freund|dem Freund
zustimmen:Ich stimme □ zu.|den Richter|dem Richter
ausweichen:Ich weiche □ aus.|den Fussgänger|dem Fussgänger`]] as const) for (const z of zeilen(l)) { const [v, rest] = z.split(':'), [satz, wen, wem] = rest.split('|'); VERBEN[v] = [satz, wen, wem, o] }
/** Verben ohne Objekt, mit einem Satz */
const OHNE = zeilen(`
schlafen|Das Baby schläft
niesen|Ich niese
gähnen|Ich gähne
husten|Ich huste
zittern|Der Hund zittert
blühen|Die Rose blüht
stolpern|Ich stolpere
frieren|Ich friere
schnarchen|Der Kater schnarcht
aufwachen|Ich wache auf
verschwinden|Der Mond verschwindet
verwelken|Die Blume verwelkt
sitzen|Ich sitze
faulenzen|Ich faulenze
bellen|Der Hund bellt
hinfallen|Ich falle hin
platzen|Der Ballon platzt
einschlafen|Ich schlafe ein
schwitzen|Ich schwitze
hüpfen|Der Frosch hüpft
verblühen|Die Tulpe verblüht
ankommen|Der Zug kommt an
lachen|Ich lache
umfallen|Der Turm fällt um`).map((z) => z.split('|') as [string, string])
const BRAUCHT_HINWEISE: Roh['hinweise'] = ['Bilde mit dem Verb einen kurzen Satz und sprich ihn laut.', 'Setze «jemanden» oder «jemandem» dazu. «jemanden» zeigt das Akkusativobjekt, «jemandem» das Dativobjekt.', 'Ein Beispiel: «Ich beruhige jemanden.» «Ich verzeihe jemandem.» «Ich blinzle.»']
const JEMAND = { [AKK]: 'jemanden', [DAT]: 'jemandem' } as const, NICHTS = 'nichts'
/** «jemanden», «jemandem» oder nichts gleitet in den Satz */
function jemandKarte(satz: string, o: Objekt | 0, mitNichts: boolean): ErkKarte {
  const [a, b = ''] = satz.split('□'), w = o ? JEMAND[o] : NICHTS
  return wahlKarte('Was gehört dazu?', `${o || mitNichts ? `«${o ? offen(satz) : `${satz} …`}»` : ''} Was passt dazu?`.trim(), { art: 'wortprobe', wort: o ? w : '–', satz: [a.trim(), b.trim() || '.'], form: o ? w : '–', wortart: o || 4, raten: true, schild: o ? NAME[o] : 'kein Objekt' }, [...Object.values(JEMAND), ...(mitNichts ? [NICHTS] : ['jemand'])].sort(), w, 'Setze jedes Wort ein und sprich den Satz laut.', o ? `«${satz.replace('□', w)}» Hier steht ein ${NAME[o]}.` : `«${satz}.» Der Satz ist schon fertig. Er braucht kein Objekt.`)
}
/** Das Objekt ersetzt «jemanden» oder «jemandem» */
function objektKarte(satz: string, wen: string, wem: string, o: Objekt): ErkKarte {
  const [a, b] = satz.split('□'), gut = o === AKK ? wen : wem
  return wahlKarte('Das passende Objekt', `Was passt an die Stelle von «${JEMAND[o]}»?`, { art: 'umdrehen', satz: [a.trim(), b.trim() === '.' ? '' : b.trim()], vorn: JEMAND[o], hinten: gut, wortart: o }, [wen, wem], gut, `Vergleiche den Schluss: «${JEMAND[o]}». Welcher Artikel endet gleich?`, `«${gut}» ist das ${NAME[o]}.`)
}
const braucht = (s: Schwierigkeit): Roh[] => {
  if (s === 1) return zeilen(FORMEN).map((z): Roh => {
    const [satz, wer, wen, wem, wessen, k] = z.split('|'), o: Objekt = k === 'a' ? AKK : DAT, gut = o === AKK ? wen : wem, falsch = o === AKK ? wem : wen
    return {
      art: 'b1', frage: `«${offen(satz)}» Was passt in die Lücke?`, weg: `«${satz.replace('□', gut)}» Hier steht ein ${NAME[o]}.`,
      wahl: [{ text: gut, feedback: '' }, { text: falsch, feedback: `«${falsch}» passt zur Frage «${o === AKK ? 'Wem' : 'Wen'}?». Sprich den ganzen Satz laut. Klingt das richtig?` }, { text: wer, feedback: `«${wer}» passt zur Frage «Wer?». Das Subjekt steht aber schon im Satz.` }, { text: wessen, feedback: `«${wessen}» passt zur Frage «Wessen?». Sprich den ganzen Satz laut. Klingt das richtig?` }],
      hinweise: BRAUCHT_HINWEISE, schritte: () => [jemandKarte(satz, o, false), objektKarte(satz, wen, wem, o)],
    }
  })
  const akk = Object.keys(VERBEN).filter((v) => VERBEN[v][3] === AKK), dat = Object.keys(VERBEN).filter((v) => VERBEN[v][3] === DAT), satzMit = (v: string) => VERBEN[v][0].replace('□', VERBEN[v][VERBEN[v][3] === AKK ? 1 : 2])
  if (s === 2) return Array.from({ length: 24 }, (_, i): Roh => {
    const o: Objekt = i % 2 ? AKK : DAT, [gute, andere] = o === AKK ? [akk, dat] : [dat, akk], v = gute[i], [satz, wen, wem] = VERBEN[v], drei = [0, 7, 15].map((k) => andere[(i + k) % 24])
    return {
      art: 'b2', frage: `Welches Verb braucht ein ${NAME[o]}?`, weg: `«${satzMit(v)}» Das Verb «${v}» braucht ein ${NAME[o]}.`,
      wahl: [{ text: v, feedback: '' }, ...drei.map((w) => ({ text: w, feedback: `Sprich beides laut: «${VERBEN[w][0].replace('□', VERBEN[w][1])}» «${VERBEN[w][0].replace('□', VERBEN[w][2])}» Was klingt richtig?` }))],
      hinweise: BRAUCHT_HINWEISE, schritte: () => [jemandKarte(satz, o, false), objektKarte(satz, wen, wem, o)],
    }
  })
  return OHNE.map(([ohne, satz], i): Roh => {
    const a = akk[(i * 5 + 3) % 24], d = dat[(i * 7 + 2) % 24], l: [string, number][] = [[a, 0], [d, 1], [ohne, 2]], lage = [[2, 0, 1], [1, 2, 0], [0, 2, 1], [1, 0, 2]][i % 4].map((k) => l[k])
    const probe = (v: string) => (v === ohne ? `Bilde einen Satz mit «${v}». Kannst du «jemanden» oder «jemandem» dazusetzen?` : `Prüfe «${v}»: «${VERBEN[v][0].replace('□', 'jemanden')}» «${VERBEN[v][0].replace('□', 'jemandem')}» Was klingt richtig?`)
    return {
      art: 'b3', frage: 'Welches Objekt braucht jedes Verb? Ordne die drei Verben zu.', weg: `«${satzMit(a)}» «${satzMit(d)}» «${satz}.»`,
      spiel: { art: 'sKoerbe', koerbe: [NAME[AKK], NAME[DAT], 'kein Objekt'], karten: lage.map((x) => x[0]), richtig: lage.map((x) => x[1]), tipp: 'Setze «jemanden» oder «jemandem» dazu und sprich laut.', tipps: lage.map((x) => probe(x[0])) },
      hinweise: BRAUCHT_HINWEISE, schritte: () => [jemandKarte(VERBEN[a][0], AKK, true), jemandKarte(VERBEN[d][0], DAT, true), jemandKarte(satz, 0, true)],
    }
  })
}

/* ---------- 4. Das Objekt ersetzen ---------- */
/** Nach dem «#»: m, f, n oder p (mehrere). Schwer: zuerst das Dativobjekt, dann das Akkusativobjekt */
const ERSETZEN = [`
<ich|*sehe|+den Hund#m
<wir|*helfen|~dem Nachbarn#m
<Tim|*sucht|+seine Schwester#f
<Mia|*dankt|~ihrer Oma#f
<Papa|*füttert|+das Pferd#n
<Lea|*folgt|~den Enten#p
<der Koch|*schneidet|+die Zwiebeln#p
<die Frau|*antwortet|~dem Kind#n
<Ben|*trägt|+den Koffer#m
<der Hund|*gehorcht|~der Bäuerin#f
<wir|*essen|+das Brot#n
<das Buch|*gehört|~den Zwillingen#p
<Nora|*öffnet|+die Tür#f
<der Ritter|*dient|~dem König#m
<ich|*male|+den Baum#m
<die Klasse|*gratuliert|~der Lehrerin#f
<Opa|*liest|+die Briefe#p
<der Film|*gefällt|~meinem Onkel#m
<Nino|*wäscht|+das Auto#n
<das Reh|*entkommt|~den Wölfen#p
<die Katze|*fängt|+die Maus#f
<der Pulli|*passt|~dem Mädchen#n
<du|*triffst|+deine Freunde#p
<die Ärztin|*hilft|~der alten Frau#f`, `
<wir|*danken|~der Nachbarin#f
<Mia|*ruft|+ihren Vater|*an#m
<der Lehrer|*lobt|+die Kinder#p
<das Velo|*gehört|~meiner Schwester#f
<Leo|*repariert|+das Radio#n
<der Hund|*läuft|~dem Briefträger|*nach#m
<Nora|*besucht|+ihre Tante|heute#f
<die Suppe|*schmeckt|~den Gästen#p
<Papa|*hängt|+das Bild|*auf#n
<der Junge|*begegnet|~einem Fuchs#m
<die Kinder|*bauen|+einen Schneemann#m
<Sara|*hört|~dem Mädchen|*zu#n
<der Dieb|*versteckt|+die Krone#f
<der Arzt|*hat|~dem Baby|*geholfen#n
<Oma|*backt|+die Brötchen#p
<die Schuhe|*passen|~meinem Bruder#m
<Ali|*hat|+den Schlüssel|*gefunden#m
<die Ritter|*gehorchen|~der Königin#f
<der Wind|*zerreisst|+das Zelt#n
<wir|*sehen|~den Affen|*zu#p
<Lena|*holt|+ihre Freundin|*ab#f
<der Hut|*steht|~dem Clown|gut#m
<der Bauer|*treibt|+die Kühe|auf die Weide#p
<das Geschenk|*hat|~den Kindern|*gefallen#p`, `
<Ben|*gibt|~dem Kind|+den Ball#nm
<Mia|*zeigt|~der Lehrerin|+das Heft#fn
<Papa|*erzählt|~den Kindern|+die Geschichte#pf
<der Kellner|*bringt|~dem Gast|+den Salat#mm
<Lea|*schenkt|~ihrer Oma|+die Blumen#fp
<wir|*leihen|~dem Nachbarn|+die Leiter#mf
<der Clown|*wirft|~den Zuschauern|+den Hut|*zu#pm
<Nora|*schickt|~ihrem Cousin|+das Paket#mn
<die Ärztin|*gibt|~dem Mädchen|+die Tabletten#np
<Tim|*bringt|~seiner Schwester|+den Schirm#fm
<der Bauer|*verkauft|~dem Händler|+das Pferd#mn
<ich|*erkläre|~den Touristen|+den Weg#pm
<der Koch|*serviert|~der Königin|+die Suppe#ff
<Nino|*schreibt|~seinem Freund|+den Brief#mm
<die Mutter|*liest|~dem Baby|+das Buch|*vor#nn
<Opa|*schenkt|~den Enkeln|+das Boot#pn
<Sara|*gibt|~dem Hund|+die Knochen#mp
<der Dieb|*stiehlt|~der Frau|+die Tasche#ff
<wir|*zeigen|~dem Polizisten|+die Spuren#mp
<der Lehrer|*gibt|~den Schülerinnen|+die Hefte|*zurück#pp
<Ali|*verspricht|~dem Kind|+die Reise#nf
<die Verkäuferin|*reicht|~der Kundin|+den Mantel#fm
<der Pirat|*verrät|~seinem Papagei|+das Versteck#mn
<Emma|*bringt|~den Ziegen|+das Heu#pn`]
const ERSETZEN_HINWEISE: Roh['hinweise'] = ['Welches Satzglied fehlt im zweiten Satz? Frage danach.', 'Für das Akkusativobjekt steht «ihn», «sie» oder «es». Für das Dativobjekt steht «ihm», «ihr» oder «ihnen».', 'Ein Beispiel: «Lea streichelt die Ziege.» «Lea streichelt sie.» «Lea läuft der Ziege nach.» «Lea läuft ihr nach.»']
type Art = 'm' | 'f' | 'n' | 'p'
/** Wer? Wen? Wem? */
const KURZ: Record<Art, [string, string, string]> = { m: ['er', 'ihn', 'ihm'], f: ['sie', 'sie', 'ihr'], n: ['es', 'es', 'ihm'], p: ['sie', 'sie', 'ihnen'] }
/** Vier Wörter zur Wahl, das richtige ist dabei */
const AUSWAHL: Record<Art, string[]> = { m: ['ihn', 'ihm', 'er', 'sie'], f: ['sie', 'ihr', 'ihn', 'ihm'], n: ['es', 'ihm', 'ihn', 'sie'], p: ['sie', 'ihnen', 'ihm', 'ihn'] }
const kurz = (o: Objekt, a: Art) => KURZ[a][o === AKK ? 1 : 2]
/** Tipp zu einem falschen kurzen Wort. Er nennt das richtige nicht */
function kurzTipp(w: string, o: Objekt, a: Art, fuer: string, frage: string): string {
  const [wer, wen, wem] = KURZ[a]
  if (w === (o === AKK ? wem : wen) || w === wer) return `«${w}» passt zur Frage «${w === wem ? 'Wem' : w === wen ? 'Wen' : 'Wer'}?». Hier fragst du: ${frage}`
  return `«${w}» steht nicht für «${fuer}». Achte auf den Artikel und darauf, ob es eines ist oder mehrere.`
}
const ersetzen = (s: Schwierigkeit): Roh[] => zeilen(ERSETZEN[s - 1]).map(liesSatz).map((x): Roh => {
  const objekte: { o: Objekt; a: Art }[] = s === 3 ? [{ o: AKK, a: x.tipp[1] as Art }, { o: DAT, a: x.tipp[0] as Art }] : [{ o: x.akk < 0 ? DAT : AKK, a: x.tipp as Art }]
  const erstes = Math.min(...objekte.map(({ o }) => teil(x, o))), neu = `${gross(x.teile.flatMap((t, i) => (i === erstes ? objekte.map(() => '□') : objekte.some(({ o }) => teil(x, o) === i) ? [] : [t])).join(' '))}.`
  const gut = objekte.map(({ o, a }) => kurz(o, a)), ganz = gut.reduce((t, w) => t.replace('□', w), neu), np = objekte.map(({ o }) => x.teile[teil(x, o)])
  const weg = `«${ganz}» ${np.map((n, i) => `Für «${n}» steht «${gut[i]}».`).join(' ')}`
  const drehKarte = (i: number): ErkKarte => {
    const { o, a } = objekte[i], [v, n] = neu.split('□')
    return wahlKarte('Das kurze Wort', `Welches kurze Wort steht für «${np[i]}»?`, { art: 'umdrehen', ...(s === 3 ? {} : { satz: [v.trim(), n.trim() === '.' ? '' : n.trim()] as [string, string] }), vorn: np[i], hinten: gut[i], wortart: o }, verschieden([gut[i], ...AUSWAHL[a]]).slice(0, 3).sort(), gut[i], `Frage: ${frageSatz(x, o)}`, s === 3 ? `Für «${np[i]}» steht «${gut[i]}».` : `«${ganz}»`)
  }
  const objektBild = (i: number): ErkKarte => { const { o } = objekte[i], nr = teil(x, o); return wahlKarte('Die Frage', `Wie fragst du nach «${np[i]}»?`, bild(x, {}, { namen: { [nr]: o } }), FRAGEN, `${FRAGE[o]}?`, 'Stelle jede Frage mit dem Prädikat und sprich laut.', `${frageSatz(x, o)} «${np[i]}» ist das ${NAME[o]}.`) }
  const schritte = () => [...(s === 3 ? [] : [objektBild(0)]), ...(s === 3 ? [objektBild(0), drehKarte(0), drehKarte(1)] : [drehKarte(0)])]
  if (s === 1) { const { o, a } = objekte[0]; return {
    art: 'e1', frage: `«${x.text}» Was passt in die Lücke? «${offen(neu)}»`, weg,
    wahl: [{ text: gut[0], feedback: '' }, ...AUSWAHL[a].filter((w) => w !== gut[0]).map((w) => ({ text: w, feedback: kurzTipp(w, o, a, np[0], frageSatz(x, o)) }))],
    hinweise: ERSETZEN_HINWEISE, schritte,
  } }
  const tipps = objekte.map(({ o, a }, i): Tipps => Object.fromEntries([...['er', 'es', 'sie', 'ihn', 'ihm', 'ihr', 'ihnen'].filter((w) => w !== gut[i]).map((w) => [w, s === 3 && w === gut[1 - i] ? `Hier kommt das Wort für «${np[i]}». ${frageSatz(x, o)}` : kurzTipp(w, o, a, np[i], frageSatz(x, o))]), [wortSchluessel(np[i]), 'Gesucht ist nur ein kurzes Wort wie «er», «ihr» oder «es».']]))
  return {
    art: `e${s}`, frage: s === 2 ? `«${x.text}» Ersetze das Objekt durch ein kurzes Wort.` : `«${x.text}» Ersetze beide Objekte. Zuerst kommt das Wort für «${np[0]}», dann das Wort für «${np[1]}».`, weg,
    spiel: { art: 'sFall', satz: neu, grund: gut.map(() => ''), ohneGrund: true, ...(s === 3 ? { einzeln: true } : {}), richtig: gut, verb: tipps, eigen: objekte.map(({ o }, i) => `Gesucht ist ein kurzes Wort für «${np[i]}». ${frageSatz(x, o)}`) },
    hinweise: ERSETZEN_HINWEISE, schritte,
  }
})

export const ERZEUGER3: Record<string, (s: Schwierigkeit) => Roh[]> = { 'satzglieder3-objekt': finden, 'satzglieder3-welches': welches, 'satzglieder3-braucht': braucht, 'satzglieder3-ersetzen': ersetzen }
export const NAMEN3: Record<string, string> = { 'satzglieder3-objekt': 'Das Objekt finden', 'satzglieder3-welches': 'Subjekt oder Objekt?', 'satzglieder3-braucht': 'Was braucht das Verb?', 'satzglieder3-ersetzen': 'Das Objekt ersetzen' }
