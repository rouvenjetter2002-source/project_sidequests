/* Satzglieder, Level 6: alle Satzglieder zusammen und Sätze nach einem Bauplan. Schreibweise der Sätze: siehe satzgliederSatz.ts.
   Das Subjekt steht immer in der Einzahl, sonst passt die Frage «Wer oder was …?» nicht zum Verb. */
import type { AufgabeBild, Schwierigkeit } from './types'
import type { ErkKarte, GliederStand } from './erklaerungKarte'
import { WORTFARBEN, wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { liesSatz, type Satz } from './satzgliederSatz'
import { proWort } from './satzglieder5'
import { bild } from './satzglieder3'

/** Farben der Satzglieder (WORTFARBEN) */
type Farbe = 20 | 21 | 22 | 23 | 24 | 25
const PRAED = 20, SUBJ = 21, AKK = 22, DAT = 23, ADV = 24, PRO = 25
const ALLE: Farbe[] = [PRAED, SUBJ, AKK, DAT, ADV, PRO]
const name = (f: number) => WORTFARBEN[f]
/** Auf schmalen Knöpfen trennt das Handy hier, sonst sieht man das Zeichen nicht */
export const trennbar = (f: number) => name(f).replace('Präpositionalobjekt', 'Präpositional\u00adobjekt')
export const dasIst = (f: Farbe) => `${f >= ADV ? 'ein' : 'das'} ${name(f)}`
const ADV_FRAGE = { z: 'Wann', l: 'Wie lange', o: 'Wo', h: 'Wohin', a: 'Wie', g: 'Warum' }

export const farbe = (s: Satz, nr: number): Farbe => (s.verb.includes(nr) ? PRAED : nr === s.subjekt ? SUBJ : nr === s.akk ? AKK : nr === s.dat ? DAT : nr === s.pro ? PRO : ADV)
const farben = (s: Satz) => s.teile.map((_, i) => farbe(s, i))
const nummern = (s: Satz) => s.teile.map((_, i) => i)
export const wortZu = (s: Satz, nr: number) => { const f = farbe(s, nr); return f === ADV ? ADV_FRAGE[s.adv[nr]!] : f === PRO ? proWort(s.teile[nr], s.proArt!) : f === AKK ? 'Wen oder was' : f === DAT ? 'Wem' : 'Wer oder was' }
/** Platz in der Frage: So klingt es natürlich («Wo zeigt der Förster der Klasse einen Hasen?») */
const rang = (s: Satz, i: number) => { const f = farbe(s, i); return f === DAT ? 0 : f === ADV ? (s.adv[i] === 'h' ? 3 : 1) : f === AKK ? 2 : 4 }
/** Reihenfolge der Teile in der Frage: Prädikat, Subjekt, der Rest, zweiter Verbteil */
const frageFolge = (s: Satz, nr: number) => [s.verb[0], ...(nr === s.subjekt ? [] : [s.subjekt]), ...s.glieder.filter((i) => i !== s.subjekt && i !== nr).sort((a, b) => rang(s, a) - rang(s, b)), ...s.verb.slice(1)]
/** kurz: nur mit Prädikat und Subjekt */
export const frage = (s: Satz, nr: number, wort = wortZu(s, nr), kurz = false) => {
  const v = s.teile[s.verb[0]], ohne = v.replace(/ sich$/, ''), rest = frageFolge(s, nr).slice(1).filter((i) => !kurz || i === s.subjekt || s.verb.includes(i)).map((i) => s.teile[i])
  return `${wort} ${[ohne, ...(ohne === v ? [] : ['sich']), ...rest].join(' ')}?`
}
const PRAED_TIPP = 'Das Prädikat sagt, was jemand tut oder was passiert. Sagt «■» das?'
/** Tipp pro Farbe oder Name. ■ ist der Satzteil, den das Kind so genannt hat */
export function tippsZu(s: Satz): Record<number, string> {
  const objekt = (wort: string) => frage(s, -1, wort, true)
  return {
    [PRAED]: PRAED_TIPP, [SUBJ]: `Frage «${frage(s, s.subjekt, 'Wer oder was', true)}» Passt «■» als Antwort?`, [AKK]: `Frage «${objekt('Wen oder was')}» Passt «■» als Antwort?`, [DAT]: `Frage «${objekt('Wem')}» Passt «■» als Antwort?`,
    [ADV]: 'Ein Adverbiale sagt, wann, wie lange, wo, wohin, wie oder warum etwas passiert. Sagt «■» das?', [PRO]: 'Beim Präpositionalobjekt gehört eine Präposition fest zum Verb. Ist das bei «■» so?',
  }
}
/** «Prädikat: hat … verzichtet. Subjekt: der Pilot.» In der Reihenfolge, in der man fragt */
const liste = (s: Satz) => ALLE.flatMap((f) => { const l = nummern(s).filter((i) => farbe(s, i) === f).map((i) => s.teile[i]); return l.length ? [`${name(f)}: ${l.join(f === PRAED ? ' … ' : ' und ')}.`] : [] }).join(' ')

/* ---------- Karten der Erklärung ---------- */
type Namen = NonNullable<GliederStand['namen']>
const verbNamen = (s: Satz): Namen => Object.fromEntries(s.verb.map((i) => [i, PRAED]))
/** Der Satz mit Farben und Namen. Der Platz für die Namen ist von Anfang an da */
const satzBild = (s: Satz, vor: Namen, nach: Namen, plan?: number[]) => ({ ...bild(s, { namen: vor }, { namen: nach }), platz: Object.fromEntries(farben(s).map((f, i) => [i, name(f)])), ...(plan ? { plan } : {}) })
function praedikat(s: Satz, plan?: number[]): ErkKarte {
  const v = s.verb.map((i) => s.teile[i]).join(' … '), andere = s.glieder.map((i) => s.teile[i]).slice(0, 2)
  return wahlKarte('Das Prädikat', 'Welches ist das Prädikat?', satzBild(s, {}, verbNamen(s), plan), [v, ...andere].sort(), v, 'Was tut jemand in diesem Satz, oder was passiert?', `«${v}» ist das Prädikat.${s.verb.length > 1 ? ' Es hat hier zwei Teile.' : ''}`)
}
/** In dieser Reihenfolge fragt man nach den Satzgliedern */
const fragFolge = (s: Satz) => ALLE.slice(1).flatMap((f) => s.glieder.filter((i) => farbe(s, i) === f))
/** Alle Satzglieder der Reihe nach: Die Frage steht da, das Kind wählt die Antwort, der Satz wird Stück für Stück farbig */
function alleKarten(s: Satz): ErkKarte[] {
  let da = verbNamen(s)
  return fragFolge(s).map((nr) => {
    const vor = da, f = farbe(s, nr), t = s.teile[nr], andere = s.glieder.filter((i) => i !== nr).map((i) => s.teile[i]), wahl = [t, ...andere, ...(andere.length < 2 ? [s.teile[s.verb[0]]] : [])]
    da = { ...vor, [nr]: f }
    return wahlKarte(`«${wortZu(s, nr)}?»`, `«${frage(s, nr)}» Was ist die Antwort?`, satzBild(s, vor, da), wahl.sort(), t, 'Setze jeden Teil als Antwort ein und sprich laut.', `«${t}» ist ${dasIst(f)}.`)
  })
}
/** Drei Fragewörter: das richtige, das zur falschen Farbe und ein weiteres. Nie zwei, die beide passen */
function frageWahl(s: Satz, nr: number, falsch?: Farbe): string[] {
  const gut = wortZu(s, nr), zu: Partial<Record<Farbe, string>> = { [SUBJ]: 'Wer oder was', [AKK]: 'Wen oder was', [DAT]: 'Wem', [ADV]: 'Wann' }
  const weg = s.adv[nr] === 'l' ? ['Wann'] : []
  return [...new Set([gut, ...(falsch && zu[falsch] ? [zu[falsch]!] : []), 'Wem', 'Wen oder was', 'Wann'])].filter((w) => w === gut || !weg.includes(w)).slice(0, 3).map((w) => `${w}?`).sort()
}
const frageKarte = (s: Satz, nr: number, falsch?: Farbe): ErkKarte => {
  const wort = wortZu(s, nr), t = s.teile[nr]
  return wahlKarte('Die Frage', `Welche Frage passt zu «${t}»?`, bild(s, { verb: true }, { folge: [...frageFolge(s, nr), nr], verb: true, frage: true, fragewort: wort, antwort: true }), frageWahl(s, nr, falsch), `${wort}?`, 'Stelle jede Frage mit dem Prädikat und sprich laut.', `«${frage(s, nr)}» «${gross(t)}.»`)
}
/** Zur Frage den Namen wählen. Danach bekommt der Teil seine Farbe */
const nameKarte = (s: Satz, nr: number, vor: Namen, nach: Namen, falsch: Farbe[], plan?: number[]): ErkKarte => {
  const f = farbe(s, nr), t = s.teile[nr]
  return wahlKarte('Das Satzglied', `«${frage(s, nr)}» «${gross(t)}.» Wie heisst dieses Satzglied?`, satzBild(s, vor, nach, plan), [...new Set([f, ...falsch])].slice(0, 3).sort().map(trennbar), trennbar(f), `Du fragst hier mit «${wortZu(s, nr)}?». Zu welchem Satzglied gehört diese Frage?`, `«${t}» ist ${dasIst(f)}.`)
}

/* ---------- 1. Den ganzen Satz anmalen ---------- */
const ANMALEN = [`
<der Koch|*schneidet|+das Brot
<Nina|*hilft|~ihrem Bruder
<der Zug|*fährt|@hnach Bern
<Tim|*wartet|!sauf den Bus
+den Kuchen|*backt|<Oma
<der Hund|*folgt|~dem Jäger
<Lea|*malt|+einen Drachen
@oim Garten|*schläft|<die Katze
<Papa|*denkt|!san die Ferien
<das Kind|*dankt|~der Lehrerin
<der Bauer|*melkt|+die Kuh
@zam Morgen|*kräht|<der Hahn
<Mia|*träumt|!svon einem Pferd
~dem Kind|*gefällt|<der Zirkus
<der Pirat|*sucht|+einen Schatz
<Ben|*singt|@asehr laut
<der Clown|*lacht|!süber den Witz
<die Ärztin|*untersucht|+den Fuss
<das Auto|*gehört|~meinem Onkel
@oauf dem Dach|*sitzt|<ein Vogel
<Sara|*liest|+eine Zeitung
<der Ritter|*kämpft|!agegen den Drachen
~der Nachbarin|*antwortet|<Ali
<die Sonne|*scheint|@zam Mittag`, `
@zam Sonntag|*schenkt|<Lea|~ihrer Mutter|+Blumen
@zgestern|*zeigte|<Tim|~dem Lehrer|+seine Zeichnung
@zheute|*kauft|<Papa|~dem Kind|+ein Eis
@oim Wald|*zeigt|<der Förster|~der Klasse|+einen Fuchs
@zam Abend|*liest|<Oma|~dem Enkel|+eine Geschichte
<der Kellner|*bringt|~dem Gast|@zam Mittag|+die Suppe
@oauf dem Markt|*verkauft|<die Bäuerin|~dem Koch|+Kartoffeln
@zmorgen|*schickt|<Nina|~ihrem Freund|+einen Brief
@zin der Pause|*gibt|<Ben|~der Freundin|+einen Apfel
@zjeden Morgen|*bringt|<der Hund|~dem Bauern|+die Zeitung
<die Ärztin|*erklärt|~dem Vater|@ain Ruhe|+das Röntgenbild
@oim Zoo|*gibt|<der Wärter|~dem Affen|+eine Banane
@zvor dem Spiel|*erklärt|<die Trainerin|~dem Team|+den Plan
~dem Nachbarn|*leiht|<Opa|@zam Samstag|+seine Leiter
@oan der Kasse|*zeigt|<Sara|~dem Verkäufer|+ihren Gutschein
@zam Geburtstag|*backt|<Mama|~dem Grossvater|+eine Torte
<der Zauberer|*schenkt|~dem Mädchen|@zam Schluss|+einen Hasen
@zin der Nacht|*stiehlt|<der Dieb|~dem König|+die Krone
@oim Bus|*erzählt|<Ali|~seiner Schwester|+einen Witz
@oam Strand|*baut|<der Vater|~dem Sohn|+eine Burg
+den Schlüssel|*gibt|<Nora|@znach der Schule|~der Nachbarin
@oam Schalter|*verkauft|<die Frau|~dem Touristen|+eine Karte
@zim Winter|*strickt|<die Grossmutter|~dem Baby|+eine Mütze
@zum acht Uhr|*bringt|<der Pöstler|~dem Direktor|+ein Paket`, `
@gwegen des Nebels|*hat|<der Pilot|!sauf die Landung|*verzichtet
@zletzte Nacht|*hat|<Tim|!svon einem Drachen|*geträumt
@zgestern|*hat|<die Klasse|!aauf den Förster|*gewartet
@oim Theater|*hat|<das Publikum|!aüber den Clown|*gelacht
!san die Prüfung|*hat|<Ben|@lden ganzen Tag|*gedacht
@oim Laden|*hat|<der Dieb|~dem Verkäufer|+die Uhr|*gestohlen
@zam Montag|*wird|<der Arzt|~der Frau|+den Verband|*wechseln
@gwegen der Hitze|*hat|<der Bäcker|+die Bäckerei|*geschlossen
<die Lehrerin|*hat|~dem Vater|@zgestern|+die Aufgabe|*erklärt
@ain grosser Eile|*hat|<der Kurier|~dem Chef|+das Paket|*gebracht
@zvor dem Spiel|*hat|<der Trainer|!dmit der Mannschaft|*gesprochen
@lden ganzen Abend|*hat|<Oma|!dmit ihrer Schwester|*telefoniert
!snach dem Schatz|*hat|<der Pirat|@lzehn Jahre lang|*gesucht
@oauf dem Gipfel|*hat|<der Wanderer|~seinem Freund|+ein Lied|*vorgesungen
@gaus Angst|*ist|<die Katze|@hauf den Baum|*geklettert
@zim Herbst|*wird|<der Bauer|!sauf Regen|*hoffen
@zjeden Sonntag|*hat|<Opa|~seinem Enkel|!svon seinen Reisen|*erzählt
@zum Mitternacht|*ist|<ein Fuchs|@hin den Stall|*geschlichen
~der Nachbarin|*hat|<Nico|@zletzte Woche|!sfür die Hilfe|*gedankt
@gwegen des Sturms|*hat|<der Kapitän|~der Mannschaft|+die Abfahrt|*verboten
@oam Bahnhof|*hat|<Mia|!aauf ihre Tante|*gewartet
@zim Frühling|*wird|<die Stadt|+den alten Turm|*abreissen
@oim Keller|*hat|<der Hund|!snach einem Knochen|*gesucht
@aohne ein Wort|*hat|<der Kunde|~dem Kellner|+das Geld|*gegeben`]
const FRAGEN_LISTE = 'Subjekt: «Wer oder was?» Akkusativobjekt: «Wen oder was?» Dativobjekt: «Wem?» Adverbiale: «Wann?», «Wie lange?», «Wo?», «Wohin?», «Wie?» oder «Warum?» Präpositionalobjekt: zum Beispiel «Worauf?» oder «Mit wem?»'
const ANMALEN_HINWEISE: Roh['hinweise'] = ['Beginne mit dem Prädikat. Frage danach «Wer oder was?».', FRAGEN_LISTE, 'Ein Beispiel: «Heute gibt Onkel Max dem Pferd Wasser.» Wer gibt? Onkel Max. Wem? Dem Pferd. Wen oder was? Wasser. Wann? Heute.']
/** Der Satz auf Wortkarten, jedes Wort hat die Farbe seines Satzglieds */
function malSpiel(s: Satz, offen: Farbe[]): Extract<SpracheSpiel, { art: 'sSatz' }> {
  const teil = s.teile.flatMap((t, i) => t.split(' ').map(() => i))
  return { art: 'sSatz', woerter: s.text.split(' '), richtig: teil.map((i) => String(farbe(s, i))), farben: offen, teile: teil.map((i) => s.teile[i]), farbTipps: tippsZu(s) }
}
const anmalen = (s: Schwierigkeit): Roh[] => zeilen(ANMALEN[s - 1]).map(liesSatz).map((x): Roh => ({
  art: `a${s}`, frage: 'Male jedes Satzglied in seiner Farbe an. Male auch das Prädikat an.', weg: liste(x), spiel: malSpiel(x, s === 3 ? ALLE : ALLE.filter((f) => farben(x).includes(f))),
  hinweise: ANMALEN_HINWEISE, schritte: () => [praedikat(x), ...alleKarten(x)],
}))

/* ---------- 2. Mias Fehler finden ---------- */
/** Nach «#» steht, was Mia falsch gemacht hat: Nummer des Teils und ihr Name (S, A, D, V Adverbiale, P Präpositionalobjekt) */
const MIA = [`
+den Vogel|*füttert|<Tom#0S
~dem Kind|*hilft|<der Clown#0S
@zjeden Morgen|*joggt|<Papa#0A
+den Ball|*fängt|<der Torwart#2A
<Lea|*wartet|!sauf das Tram#2A
<der Hund|*schläft|@ounter dem Tisch#2D
~meiner Tante|*gehört|<der Laden#0S
@lden ganzen Tag|*schläft|<die Katze#0S
<Nico|*träumt|!svon einem Schloss#2D
~dem Lehrer|*antwortet|<Mia#2A
+den Tisch|*putzt|<Nora#0S
<der Vogel|*fliegt|@hin den Wald#2A
+einen Frosch|*küsst|<die Prinzessin#2A
~der Oma|*schmeckt|<der Kuchen#0S
<Ali|*denkt|!san den Sommer#2A
@znächsten Montag|*beginnt|<der Kurs#0A
<der Esel|*folgt|~dem Bauern#2A
+den Brief|*schreibt|<Sara#0D
<Opa|*sitzt|@oauf der Bank#2D
<der Koch|*sorgt|!sfür die Suppe#2A
~dem Riesen|*gefällt|<das Lied#2A
@ovor dem Haus|*steht|<ein Polizist#0S
<die Klasse|*lacht|!aüber den Affen#2V
+den Koffer|*trägt|<der Vater#0S`, `
@zheute|*hilft|<Ben|~dem Bauern#3A
@oim Hof|*füttert|<Mia|+den Esel#3D
@zjeden Abend|*singt|<Papa|+ein Lied#0A
<Tim|*wartet|@oim Regen|!sauf das Tram#2P
+den Kuchen|*backt|@zam Sonntag|<der Vater#3A
~der Katze|*gibt|<Nina|+eine Maus#0A
@zim Sommer|*reist|<die Familie|@hans Meer#3P
<Lea|*schreibt|@zam Abend|!aan ihre Freundin#3V
@oim Zoo|*dankt|<der Wärter|~dem Arzt#3A
@gwegen des Lärms|*schläft|<das Baby|@aschlecht#0P
+den Schlüssel|*findet|<der Hund|@ounter dem Sofa#0S
@lden ganzen Morgen|*übt|<Ali|+den Handstand#0A
<der König|*spricht|@oim Schloss|!dmit dem Ritter#3D
@zgestern|*gratulierte|<Sara|~ihrem Cousin#2A
@oan der Haltestelle|*denkt|<Ben|!san die Prüfung#0P
~dem Arzt|*zeigt|<der Junge|+den Finger#2D
<Nora|*kauft|@oin der Stadt|+einen Mantel#3S
@znächsten Freitag|*besucht|<die Klasse|+ein Museum#0A
!svon einem Eisberg|*träumt|@zin der Nacht|<der Kapitän#0V
@zam Mittag|*schmeckt|<die Suppe|~dem Kind#2A
<der Detektiv|*folgt|@oim Nebel|~dem Dieb#2D
@hauf den Baum|*klettert|<der Bär|@alangsam#0P
+das Fenster|*putzt|<Opa|@zvor dem Fest#3P
@ovor der Tür|*bettelt|<der Hund|!sum einen Knochen#3A`, `
@lden ganzen Tag|*wartet|<Oma|!aauf den Handwerker#0A 3V
@zletzte Nacht|*hat|<der Hund|+den Knochen|*vergraben#0A 3S
~dem Nachbarn|*hat|<Tim|@zgestern|+die Leiter|*gebracht#0A 4D
@oam Bahnhof|*wartet|<Lea|@leine Stunde|!aauf ihren Bruder#3A 4V
+den Brief|*schickt|<der Chef|@zjeden Monat|~dem Kunden#0S 3A
@oauf dem See|*hofft|<der Fischer|!sauf einen Fang#0P 3V
@zjeden Winter|*erzählt|<Opa|~dem Enkel|!svon den Bergen#0A 4V
<die Ärztin|*hat|@oim Spital|~dem Kind|+den Arm|*verbunden#2P 3A
@znächste Woche|*wird|<Mia|~ihrer Tante|*schreiben#0S 3A
@gwegen des Schnees|*verzichtet|<der Lehrer|!sauf den Ausflug#0P 3A
@oim Stall|*gibt|<der Bauer|~dem Pferd|+einen Apfel#3A 4D
!san den Unfall|*denkt|<Ben|@lden ganzen Abend#0V 3A
@zam Samstag|*hat|<das Team|!sum den Pokal|*gekämpft#0P 3V
~der Königin|*gefällt|<der Garten|@zim Frühling#0S 2A
@hin den Keller|*trägt|<Nico|@znach der Schule|+den Korb#0P 4D
<die Polizistin|*folgt|@lzwei Stunden|~dem Auto#2A 3S
@oauf der Bühne|*hat|<der Zauberer|!svon seiner Reise|*erzählt#0D 3V
+einen Hasen|*zeigt|<der Förster|@oam Waldrand|~der Klasse#0S 3P
@zin der Pause|*spricht|<Sara|!dmit der Lehrerin#0P 3D
@zjeden Tag|*sucht|<der Hund|@oim Garten|!snach der Katze#0A 4V
@zum neun Uhr|*bittet|<Ali|+den Vater|!sum Hilfe#0P 3D
~meinem Bruder|*hat|<das Velo|@lzwei Jahre|*gehört#0S 2A
@oan der Wand|*sucht|<der Maler|!snach einem Loch#0P 3V
@aohne Pause|*arbeitet|<die Forscherin|!san einem Roboter#0P 3V`]
const MIA_FARBE: Record<string, Farbe> = { S: SUBJ, A: AKK, D: DAT, V: ADV, P: PRO }
const MIA_HINWEISE: Roh['hinweise'] = ['Prüfe jedes Satzglied mit seiner Frage. Beginne mit dem Subjekt.', 'Das erste Satzglied ist nicht immer das Subjekt. Eine Zeitangabe ist kein Objekt.', 'Ein Beispiel: «Den Korb holt Tante Ida.» Wer oder was holt? Tante Ida. Sie ist das Subjekt, auch wenn «den Korb» vorne steht.']
const mia = (s: Schwierigkeit): Roh[] => zeilen(MIA[s - 1]).map(liesSatz).map((x): Roh => {
  const fehler = x.tipp.split(' ').map((f) => ({ nr: Number(f[0]), mia: MIA_FARBE[f[1]] })), sagt = (nr: number) => `${frage(x, nr)} ${gross(x.teile[nr])}. Das ist ${dasIst(farbe(x, nr))}.`
  /** Mias Farben, die ersten n Fehler sind verbessert */
  const stand = (n: number): Namen => Object.fromEntries(nummern(x).map((i) => [i, fehler.slice(n).find((f) => f.nr === i)?.mia ?? farbe(x, i)]))
  const kopf = {
    art: `m${s}`, weg: fehler.map((f) => sagt(f.nr)).join(' '), hinweise: MIA_HINWEISE,
    schritte: () => fehler.flatMap((f, i): ErkKarte[] => { const zusatz = i ? { titel: 'Der zweite Fehler' } : {}; return [{ ...frageKarte(x, f.nr, f.mia), ...zusatz }, nameKarte(x, f.nr, stand(i), stand(i + 1), [f.mia, ...(ALLE.slice(1).filter((y) => y !== f.mia))])] }),
  }
  if (s === 1) {
    const { nr, mia: m } = fehler[0], t = x.teile[nr], gut = farbe(x, nr), tipps = tippsZu(x)
    const nach = (f: Farbe) => (f <= DAT ? `Nach dem ${name(f)} fragst du «${{ [SUBJ]: 'Wer oder was?', [AKK]: 'Wen oder was?', [DAT]: 'Wem?' }[f as 21]}». Passt «${t}» dazu? Sprich laut.` : tipps[f].replace('■', t))
    return { ...kopf, frage: `«${x.text}» Mia sagt: «${stelle(x, nr)}» ist ${dasIst(m)}. Was ist es wirklich?`, wahl: [gut, ...ALLE.slice(1).filter((f) => f !== gut && f !== m)].map((f) => ({ text: trennbar(f), feedback: f === gut ? '' : nach(f) })) }
  }
  const spiel = malSpiel(x, ALLE.slice(1)), teil = x.teile.flatMap((t, i) => t.split(' ').map(() => i)), start = stand(0)
  return {
    ...kopf, frage: s === 2 ? 'Mia hat ein Satzglied falsch angemalt. Finde es und male es richtig an.' : 'Mia hat zwei Satzglieder falsch angemalt. Finde beide und male sie richtig an.',
    spiel: { ...spiel, mia: teil.map((i) => String(start[i])), belege: teil.map((i) => (x.verb.includes(i) ? 'Das ist das Prädikat.' : `Frage «${frage(x, i, undefined, true)}»`)) },
  }
})
/** So steht das Satzglied im Satz: vorne beginnt es gross */
const stelle = (s: Satz, nr: number) => (nr ? s.teile[nr] : gross(s.teile[nr]))

/* ---------- 3. Satz nach Bauplan bauen ---------- */
/** Nach «#» steht die Karte, die übrig bleibt */
const BAUEN = [`
<der Hund|*frisst|+den Knochen
<der Affe|*schält|+die Banane
<Mia|*hilft|~dem Grossvater
@oim Baum|*singt|<ein Vogel
<Tim|*denkt|!san den Zirkus
+den Teppich|*klopft|<Papa
<die Bäckerin|*verziert|+den Kuchen
<der Zwerg|*folgt|~dem Riesen
@zam Abend|*tanzt|<die Hexe
<das Baby|*trinkt|+die Milch
!sauf den Frühling|*wartet|<der Bär
<der Gärtner|*giesst|+den Baum
~dem König|*gehört|<das Schloss
<Nora|*fährt|@hin die Stadt
<der Elefant|*zieht|+den Wagen
<das Kind|*lacht|!süber den Hut
+den Drachen|*besiegt|<die Ritterin
@oauf dem See|*rudert|<Opa
<der Maler|*dankt|~der Nachbarin
<der Schreiner|*baut|+einen Schrank
<Ali|*träumt|!svon einer Rakete
<die Lehrerin|*korrigiert|+den Test
@zim Winter|*schläft|<der Igel
<der Hase|*knabbert|+eine Karotte`, `
@zheute|*kocht|<Papa|+eine Suppe#~dem Kind
@oim Garten|*pflanzt|<Oma|+einen Baum#!sauf die Blumen
@zam Abend|*hilft|<Tim|~seiner Schwester#+den Abwasch
<Nina|*sucht|@oim Keller|+ihre Stiefel#~ihrem Vater
@zmorgen|*besucht|<die Klasse|+ein Schloss#~dem König
@zjeden Morgen|*wartet|<Ben|!sauf das Tram#~dem Fahrer
~dem Esel|*folgt|@oim Wald|<der Wolf#+einen Hasen
@zim Sommer|*repariert|<die Nachbarin|+ihr Boot#~dem Kapitän
@oin der Küche|*backt|<der Koch|+ein Brot#!svon den Gästen
+den Ball|*wirft|<Lea|@hins Tor#!sauf den Sieg
@zgestern|*dankte|<der Bauer|~dem Tierarzt#+den Hund
@oim Bett|*denkt|<Mia|!san ihr Pferd#+den Sattel
<der Pirat|*vergräbt|@oam Strand|+die Kiste#~dem Matrosen
@zim Herbst|*sammelt|<das Eichhörnchen|+viele Nüsse#!sauf den Winter
@zam Montag|*gratuliert|<der Chef|~der Köchin#+einen Kuchen
@oauf dem Markt|*kauft|<Sara|+einen Kürbis#!süber den Preis
!snach dem Weg|*fragt|@oam Bahnhof|<der Tourist#~dem Schaffner
@zin der Nacht|*bewacht|<der Hund|+den Hof#~dem Dieb
@zum sechs Uhr|*weckt|<der Hahn|+den Bauern#~dem Huhn
~dem Vater|*schmeckt|@zam Sonntag|<der Braten#+einen Teller
@oim Museum|*spricht|<die Führerin|!süber die Ritter#+den König
@oim Wald|*findet|<der Junge|+einen Pilz#~dem Förster
@zim Frühling|*streicht|<Opa|+den Zaun#!svom Nachbarn
@lden ganzen Tag|*zeichnet|<Nico|+einen Comic#~seinem Freund`, `
@zgestern|*brachte|<Nina|~dem Nachbarn|+einen Brief#!sauf den Bus
@zam Abend|*erzählt|<Opa|~dem Enkel|+ein Märchen#!svor dem Wolf
@oim Restaurant|*empfiehlt|<der Kellner|~der Frau|+den Fisch#!sauf den Hunger
@zvor der Reise|*gibt|<Lea|~der Nachbarin|+den Schlüssel#!san die Blumen
~dem Publikum|*zeigt|<der Zauberer|@oim Zirkus|+einen Trick#!süber den Hasen
@zjeden Sommer|*schickt|<Tante Rosa|~meinem Vater|+eine Karte#!sauf das Schiff
@oim Spital|*bringt|<die Pflegerin|~dem Patienten|+den Tee#!sum Hilfe
@zletzte Woche|*verkaufte|<der Händler|~dem Bauern|+einen Traktor#!sgegen den Regen
<der Vater|*kauft|~dem Sohn|@zam Samstag|+ein Velo#!sauf den Unfall
@oin der Werkstatt|*erklärt|<die Meisterin|~dem Lehrling|+die Maschine#!san die Pause
@znach dem Konzert|*schenkt|<das Mädchen|~der Sängerin|+eine Rose#!süber das Lied
@zin der Nacht|*klaut|<die Maus|~der Köchin|+den Käse#!svor der Katze
@zim Advent|*backt|<Mama|~der Lehrerin|+einen Lebkuchen#!sauf den Schnee
@oam Kiosk|*kauft|<Ben|~seinem Bruder|+ein Heft#!dmit dem Verkäufer
@zheute|*wäscht|<der Enkel|~dem Grossvater|+das Auto#!sum den Motor
+den Koffer|*trägt|<der Portier|~dem Gast|@hins Zimmer#!snach dem Lift
@oim Stall|*bürstet|<die Reiterin|~dem Pferd|+die Mähne#!san das Rennen
@zam Morgen|*liest|<der Diener|~der Königin|+die Zeitung#!süber den Prinzen
@zim Winter|*baut|<die Klasse|~den Vögeln|+ein Futterhaus#!svor der Kälte
@oan der Grenze|*zeigt|<der Fahrer|~dem Zöllner|+seinen Ausweis#!snach dem Weg
@zum Mitternacht|*öffnet|<das Gespenst|~dem Grafen|+die Tür#!svor dem Licht
@oim Labor|*leiht|<der Forscher|~der Kollegin|+ein Mikroskop#!san die Formel
@zmorgen|*schneidet|<die Coiffeuse|~dem Kunden|+den Bart#!svon der Schere
@oim Tierheim|*gibt|<der Helfer|~dem Kater|+einen Namen#!sum das Futter`]
const BAUEN_HINWEISE: Roh['hinweise'] = ['Suche zuerst die Karte mit dem Prädikat.', 'Stelle zu jedem Feld seine Frage. Welche Karte passt als Antwort?', 'Ein Beispiel: «Morgen verreist Tante Ida.» Der Bauplan dazu heisst: Adverbiale, Prädikat, Subjekt.']
/** Karten in fester, gemischter Reihenfolge. Nie liegt der Satz schon richtig da */
const gemischt = (n: number, anzahl: number) => { const l = Array.from({ length: anzahl }, (_, i) => i), r = 1 + (n % (anzahl - 1)), g = [...l.slice(r), ...l.slice(0, r)]; return n % 2 ? [g[1], g[0], ...g.slice(2)] : g }
/** Pro Feld wählt das Kind die Karte. Sie kommt an ihren Platz und bekommt ihre Farbe */
function bauKarten(s: Satz, extra: string): ErkKarte[] {
  const plan = farben(s), v = s.verb[0], da: number[] = [], namen: Namen = {}
  return [v, ...fragFolge(s)].slice(0, -1).map((nr, i, l): ErkKarte => {
    const f = farbe(s, nr), t = s.teile[nr], frei = nummern(s).filter((k) => !da.includes(k) && k !== nr).map((k) => s.teile[k]), letzte = i === l.length - 1
    const folge = (x: number[]) => [...x].sort((a, b) => a - b), vor = { folge: folge(da), namen: { ...namen } }
    da.push(nr); namen[nr] = f
    /* Die letzte Karte gleitet mit, dann steht der ganze Satz da */
    if (letzte) { const rest = nummern(s).find((k) => !da.includes(k))!; da.push(rest); namen[rest] = farbe(s, rest) }
    const b = { ...bild(s, vor, { folge: folge(da), namen: { ...namen } }), platz: Object.fromEntries(plan.map((x, k) => [k, name(x)])), plan }
    const wahl = [t, ...frei, ...(extra ? [extra] : [])].slice(0, 4).sort(), rest = letzte ? ` Jetzt bleibt nur noch ein Feld. Der Satz heisst: «${s.text}»` : ''
    return nr === v
      ? wahlKarte(`Feld ${nr + 1}: Prädikat`, 'Welche Karte ist das Prädikat?', b, wahl, t, 'Was tut jemand, oder was passiert?', `«${t}» gehört auf Feld ${nr + 1}.${rest}`)
      : wahlKarte(`Feld ${nr + 1}: ${name(f)}`, `${wortZu(s, nr)}? Welche Karte ist ${dasIst(f)}?`, b, wahl, t, `Frage «${wortZu(s, nr)}?». Setze jede Karte als Antwort ein.`, `«${t}» gehört auf Feld ${nr + 1}.${rest}`)
  })
}
const bauen = (s: Schwierigkeit): Roh[] => zeilen(BAUEN[s - 1]).map(liesSatz).map((x, n): Roh => {
  const plan = farben(x), extra = x.tipp ? liesSatz(x.tipp) : null, alle = [...x.teile.map((t, i) => ({ t, f: plan[i] })), ...(extra ? [{ t: extra.teile[0], f: farbe(extra, 0) }] : [])]
  const lage = gemischt(n, alle.length), fremd = extra?.teile[0] ?? ''
  return {
    art: `b${s}`, frage: `Baue einen Satz nach dem Bauplan.${extra ? ' Eine Karte bleibt übrig.' : ''}`, weg: `${x.text}${extra ? ` «${fremd}» bleibt übrig.` : ` ${liste(x)}`}`,
    spiel: {
      art: 'sPlan', plan, karten: lage.map((k) => alle[k].t), arten: lage.map((k) => alle[k].f), loesungen: [x.teile.map((_, i) => lage.indexOf(i))],
      feldTipps: x.teile.map((_, i) => `Feld ${i + 1}: ${plan[i] === PRAED ? PRAED_TIPP : `Frage «${frage(x, i, undefined, true)}» Passt «■» als Antwort?`}`),
    },
    hinweise: BAUEN_HINWEISE, schritte: () => bauKarten(x, fremd),
  }
})

/* ---------- 4. Welcher Satz passt? ---------- */
/** Der passende Satz, danach zweimal ein anderes Verb und ein anderes Satzglied an derselben Stelle */
const PASST = [`
<Tim|*hilft|~dem Kind/*ruft|+das Kind/*wartet|@oim Hof
<Lea|*wäscht|+den Hund/*folgt|~dem Hund/*wartet|!aauf den Hund
<Papa|*wartet|!sauf den Zug/*sitzt|@oim Zug/*verpasst|+den Zug
<Nina|*wohnt|@oin der Stadt/*verlässt|+die Stadt/*träumt|!svon der Stadt
+den Koch|*lobt|<der Gast/*dankt|~dem Koch/*schläft|@oim Hotel
<der Arzt|*dankt|~der Frau/*heilt|+die Frau/*spricht|!dmit der Frau
~dem Vater|*antwortet|<Mia/*umarmt|+den Vater/*denkt|!aan den Vater
<der Bär|*schläft|@oim Wald/*verlässt|+den Wald/*schadet|~dem Wald
@zam Abend|*liest|<Oma/*liest|+den Brief/*lacht|!süber den Brief
<Ben|*denkt|!aan seinen Freund/*besucht|+seinen Freund/*hilft|~seinem Freund
<der Dieb|*stiehlt|+die Kette/*flieht|@zin der Nacht/*droht|~dem Wächter
<Sara|*gratuliert|~ihrer Tante/*besucht|+ihre Tante/*schreibt|!aan ihre Tante
!svon einem Pferd|*träumt|<Nora/*folgt|~einem Pferd/*zeichnet|+ein Pferd
<Ali|*fängt|+den Ball/*sucht|!snach dem Ball/*sucht|@oim Keller
<der Zug|*hält|@oin Olten/*gehört|~der Stadt/*überquert|+die Brücke
<der Junge|*vertraut|~dem Lehrer/*fragt|+den Lehrer/*spricht|!dmit dem Lehrer
<Opa|*erzählt|!svon der Reise/*plant|+die Reise/*erzählt|@zam Abend
@oauf dem Baum|*schläft|<ein Käfer/*frisst|+den Baum/*schadet|~dem Baum
<der Clown|*gefällt|~dem Kind/*begrüsst|+das Kind/*lacht|!aüber das Kind
<Tom|*putzt|+das Velo/*fährt|@hnach Hause/*interessiert sich|!sfür das Velo
~dem Hund|*vertraut|<der Vater/*badet|+den Hund/*spricht|!dmit dem Hund
<die Klasse|*verzichtet|!sauf die Pause/*geniesst|+die Pause/*spielt|@zin der Pause
<der Ritter|*wohnt|@oin der Burg/*kämpft|!sum die Burg/*verteidigt|+die Burg
<Emma|*schreibt|+eine Karte/*schreibt|~dem Onkel/*schreibt|!aan den Onkel`, `
@zam Abend|*hilft|<Tim|~dem Kind/*ruft|+das Kind/*wartet|!aauf das Kind
@oim Park|*wartet|<Lea|!aauf ihren Opa/*trifft|+ihren Opa/*folgt|~ihrem Opa
@zheute|*kauft|<Papa|+ein Buch/*spricht|!süber ein Buch/*fährt|@hin die Stadt
<der Koch|*dankt|@zam Schluss|~dem Gast/*fragt|+den Gast/*spricht|!dmit dem Gast
@zin der Pause|*denkt|<Nina|!san den Test/*schreibt|+den Test/*antwortet|~dem Lehrer
<Ben|*trifft|@oim Zoo|+einen Freund/*gratuliert|~einem Freund/*wartet|!aauf einen Freund
@oim Wald|*folgt|<der Hund|~dem Reh/*jagt|+das Reh/*sucht|!snach dem Reh
@zgestern|*besuchte|<Mia|+ihre Tante/*half|~ihrer Tante/*telefonierte|!dmit ihrer Tante
<Oma|*erzählt|@zam Sonntag|!svon der Schule/*putzt|+die Schule/*schreibt|~der Schule
@ovor dem Haus|*winkt|<das Mädchen|~dem Pöstler/*begrüsst|+den Pöstler/*lacht|!aüber den Pöstler
@zim Herbst|*pflückt|<der Bauer|+die Äpfel/*verzichtet|!sauf die Äpfel/*fährt|@hin die Berge
<die Ärztin|*hilft|@oim Dorf|~dem Mann/*untersucht|+den Mann/*fragt|!dnach dem Mann
@zum Mitternacht|*fürchtet sich|<Tom|!svor dem Gespenst/*sieht|+das Gespenst/*begegnet|~dem Gespenst
@oauf der Wiese|*zeichnet|<Sara|+ein Schaf/*folgt|~einem Schaf/*träumt|!svon einem Schaf
<Ali|*spart|@lein Jahr lang|!sfür eine Reise/*plant|+eine Reise/*schreibt|~seinem Onkel
@zam Morgen|*antwortet|<der Chef|~der Kundin/*sucht|+die Kundin/*rechnet|!dmit der Kundin
@oim Stall|*füttert|<Nora|+die Ziege/*spricht|!dmit der Ziege/*vertraut|~der Ziege
<der Wächter|*achtet|@zin der Nacht|!sauf das Tor/*schliesst|+das Tor/*glaubt|~dem Fremden
@zam Schluss|*applaudiert|<das Kind|~dem Clown/*umarmt|+den Clown/*lacht|!aüber den Clown
@oim Bus|*verliert|<der Junge|+seinen Ausweis/*sucht|!snach seinem Ausweis/*hilft|~seiner Oma
<die Lehrerin|*gratuliert|@zam Freitag|~der Klasse/*lobt|+die Klasse/*spricht|!dmit der Klasse
@oauf dem Berg|*wartet|<der Wanderer|!sauf die Sonne/*geniesst|+die Sonne/*schreibt|~seiner Frau
@zjeden Tag|*giesst|<Opa|+die Rosen/*erzählt|!svon den Rosen/*vertraut|~dem Gärtner
@oin der Küche|*droht|<die Köchin|~dem Dieb/*fängt|+den Dieb/*ruft|!dnach dem Dieb`]
/** Schwer: Nach «#» steht die Nummer des Teils, dessen Name im Bauplan fehlt */
const FEHLT = `
<Papa|*wartet|@oam Bahnhof|!sauf den Bus#3
~dem Kind|*schenkt|<Oma|@zheute|+einen Ball#0
@lden ganzen Tag|*sucht|<Tim|+seine Brille#0
+den Kuchen|*isst|<der Hund|@oin der Küche#2
@zam Morgen|*denkt|<Lea|!san das Rennen#3
@oim Dorf|*vertraut|<der Arzt|~der Bäuerin#3
+einen Igel|*findet|<Mia|@oim Laub#0
!svon der Schatzinsel|*träumt|<der Pirat|@zjede Nacht#0
<Nico|*fährt|@zam Samstag|@hzum Grossvater#3
@zgestern|*dankte|<das Team|~dem Trainer#3
~der Lehrerin|*zeigt|<Ben|@znach der Stunde|+seinen Zahn#4
@oim Zoo|*lacht|<das Kind|!aüber den Affen#3
@zjeden Herbst|*erntet|<die Familie|+Trauben#0
+den Drachen|*besiegt|<die Königin|@oauf dem Feld#2
<Sara|*telefoniert|@lzwei Stunden|!dmit ihrer Cousine#3
@gwegen des Regens|*bleibt|<der Esel|@oim Stall#0
<der Briefträger|*gibt|~dem Mädchen|+ein Paket#2
!sum einen Rat|*bittet|<der Lehrling|+den Meister#3
@oin der Höhle|*fürchtet sich|<Nora|!svor den Spinnen#3
!sfür die Hilfe|*dankt|<Ali|~dem Nachbarn#0
@zam Abend|*kontrolliert|<der Wächter|+das Tor#3
<der Fischer|*hofft|@oauf dem Meer|!sauf gutes Wetter#2
~meinem Bruder|*gehört|<das rote Velo|@zbald#2
<die Reporterin|*fragt|@zvor dem Spiel|!snach dem Ergebnis#3`
const PASST_HINWEISE: Roh['hinweise'] = ['Stelle zu jedem Satzglied eine Frage. Beginne mit dem Subjekt.', `${FRAGEN_LISTE} Vergleiche danach Feld für Feld mit dem Bauplan.`, 'Ein Beispiel: «Tante Ida folgt der Katze.» Wer oder was folgt? Tante Ida. Wem folgt sie? Der Katze. Der Bauplan heisst: Subjekt, Prädikat, Dativobjekt.']
/** Farben für das Bild, gleich wie in tokens.css. Ein Bild kann die Variablen nicht lesen */
const HEX: Record<number, string> = { [PRAED]: '#62adff', [SUBJ]: '#ff8fc3', [AKK]: '#4fd6e6', [DAT]: '#c4a3ff', [ADV]: '#a3e070', [PRO]: '#ffb454' }
/** Der Bauplan als Bild, höchstens drei Felder nebeneinander, vier stehen zwei und zwei. -1: gesucht */
function planBild(plan: number[]): AufgabeBild {
  const spalten = plan.length === 4 ? 2 : 3, b = 152, h = 84, reihen = Math.ceil(plan.length / spalten)
  const felder = plan.map((f, i) => {
    const x = 6 + (i % spalten) * (b + 10), y = 6 + Math.floor(i / spalten) * (h + 10), mitte = x + b / 2, c = HEX[f] ?? '#ffffff', zeilen = f < 0 ? ['?'] : f === PRO ? ['Präpositional-', 'objekt'] : [name(f)]
    const text = zeilen.map((t, k) => `<text x="${mitte}" y="${y + (zeilen.length > 1 ? 48 + k * 23 : 60)}" font-family="sans-serif" font-size="${f < 0 ? 30 : 21}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`).join('')
    return `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="10" fill="#16223d" stroke="${c}" stroke-width="4"${f < 0 ? ' stroke-dasharray="10 7"' : ''}/><text x="${mitte}" y="${y + 24}" font-family="sans-serif" font-size="17" text-anchor="middle" fill="#ffffff">${i + 1}</text>${text}`
  }).join('')
  const breite = spalten * (b + 10) + 2, hoehe = reihen * (h + 10) + 2
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}">${felder}</svg>`, alt: `Bauplan: ${plan.map((f, i) => `${i + 1}. ${f < 0 ? 'gesucht' : name(f)}`).join(', ')}`, breit: true }
}
/** Frage und Name zu jedem Satzglied, der Bauplan steht darüber */
function planKarten(s: Satz, plan: number[], nummernDa = fragFolge(s)): ErkKarte[] {
  let da = verbNamen(s)
  return nummernDa.map((nr) => { const vor = da; da = { ...vor, [nr]: farbe(s, nr) }; return nameKarte(s, nr, vor, da, [...fragFolge(s).map((i) => farbe(s, i)), AKK, DAT, SUBJ], plan) })
}
const ZEICHEN: Partial<Record<Farbe, string>> = { [SUBJ]: '<', [AKK]: '+', [DAT]: '~' }
/** Dieselben Teile in anderer Reihenfolge */
const umgestellt = (s: Satz, folge: number[]) => liesSatz(folge.map((i) => { const f = farbe(s, i); return `${f === PRAED ? '*' : f === ADV ? `@${s.adv[i]}` : f === PRO ? `!${s.proArt}` : ZEICHEN[f]}${s.teile[i]}` }).join('|'))
function passt(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(FEHLT).map(liesSatz).map((x): Roh => {
    const nr = Number(x.tipp), f = farbe(x, nr), t = x.teile[nr], plan = farben(x).map((y, i) => (i === nr ? -1 : y)), tipps = tippsZu(x), andere = ALLE.filter((y) => y !== f)
    return {
      art: 'p3', frage: `«${x.text}» Welches Satzglied fehlt im Bauplan? Schreibe seinen Namen.`, bild: planBild(plan), weg: `${frage(x, nr)} ${gross(t)}. Das ist ${dasIst(f)}.`,
      spiel: {
        art: 'sFall', satz: `Feld ${nr + 1}: □`, grund: [''], ohneGrund: true, richtig: [name(f)], mehr: [f === ADV ? ['Adverbial', 'adverbiale Bestimmung'] : [name(f).replace('objekt', '-Objekt'), name(f).replace('objekt', ' Objekt')]],
        verb: [{ ...Object.fromEntries(andere.map((y) => [wortSchluessel(name(y)), tipps[y].replace('■', t)])), objekt: 'Es gibt mehrere Objekte. Schreibe den ganzen Namen.', verb: PRAED_TIPP.replace('■', t) }],
        tippfehler: 'Du meinst das richtige Satzglied. Prüfe nur noch, wie man den Namen schreibt.', eigen: [`Schreibe den ganzen Namen des Satzglieds. Stelle zuerst eine Frage zu «${t}».`],
      },
      hinweise: PASST_HINWEISE, schritte: () => [frageKarte(x, nr), ...planKarten(x, plan, [nr])],
    }
  })
  return zeilen(PASST[s - 1]).map((z): Roh => {
    const [roh, ...rest] = z.split('/'), x = liesSatz(roh), plan = farben(x), stelleX = plan.findIndex((f, i) => ![PRAED, SUBJ].includes(f) && (s === 1 || i !== (plan[0] === SUBJ ? 2 : 0)))
    const teile = roh.split('|'), falsch = rest.map((r) => { const [v, g] = r.split('|'); return liesSatz(teile.map((t, i) => (i === 1 ? v : i === stelleX ? g : t)).join('|')) })
    const anders = umgestellt(x, s === 1 ? [2, 1, 0] : [2, 1, 0, 3])
    const tipp = (y: Satz) => `Frage «${frage(y, stelleX, undefined, true)}» Welches Satzglied ist «${y.teile[stelleX]}»?`
    return {
      art: `p${s}`, frage: 'Welcher Satz passt zum Bauplan?', bild: planBild(plan), plan, weg: liste(x),
      wahl: [{ text: x.text, feedback: '' }, ...falsch.map((y) => ({ text: y.text, feedback: tipp(y) })), { text: anders.text, feedback: 'Die Satzglieder stimmen, aber die Reihenfolge nicht. Womit beginnt der Bauplan?' }],
      hinweise: PASST_HINWEISE, schritte: () => planKarten(x, plan),
    }
  })
}

export const ERZEUGER6: Record<string, (s: Schwierigkeit) => Roh[]> = { 'satzglieder6-anmalen': anmalen, 'satzglieder6-mia': mia, 'satzglieder6-bauen': bauen, 'satzglieder6-passt': passt }
export const NAMEN6: Record<string, string> = { 'satzglieder6-anmalen': 'Den ganzen Satz anmalen', 'satzglieder6-mia': 'Mias Fehler finden', 'satzglieder6-bauen': 'Satz nach Bauplan bauen', 'satzglieder6-passt': 'Welcher Satz passt?' }
