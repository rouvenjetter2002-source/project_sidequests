/*
  Thema «Wortarten», Level 4: Partikeln (docs/WORTARTEN-STUFE-4.md).
  Jeder Satz ist von Hand bestimmt, keiner kommt zweimal vor.
  Nicht im Vorrat: Partikeln, die man steigern kann (oft, gern, bald), abgetrennte Verbteile, verschmolzene Wörter (im, zur),
  «als» und «wie» bei Vergleichen und Wörter mit zwei Wortarten (laut, dank, trotz, morgen).
*/
import type { ErkKarte } from './erklaerungKarte'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, type SatzSpiel, type SpracheSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'
import { satzKarten } from './wortarten3'

const zeilen = (t: string) => t.trim().split('\n')
const liste = (t: string) => t.split(', ')
/** Farbe 5: Partikel */
const PA = '5'
const partikelSpiel = (woerter: string[], richtig: string[], mehr: Partial<SatzSpiel> = {}): SatzSpiel => ({ art: 'sSatz', woerter, richtig, farben: [5], ...mehr })
/** Zieht aus einem Vorrat, bis alle dran waren, dann von vorne */
function ziehung(z: () => number) {
  const rest = new Map<string[], string[]>()
  return (vorrat: string[], n: number) => {
    const r: string[] = []
    while (r.length < n) {
      if (!rest.get(vorrat)?.length) rest.set(vorrat, mische(z, vorrat))
      const w = rest.get(vorrat)!.pop()!
      if (!r.includes(w)) r.push(w)
    }
    return r
  }
}

/* ---------- 1. Bleibt es immer gleich? ---------- */
/* Wort | andere Form. Nomen: Mehrzahl, Verb: gestern, Adjektiv: zweite und höchste Stufe */
const NOMEN = 'Kind|Kinder, Hund|Hunde, Tisch|Tische, Ball|Bälle, Baum|Bäume, Buch|Bücher, Haus|Häuser, Schuh|Schuhe, Apfel|Äpfel, Brief|Briefe'
const VERBEN = 'geht|ging, lacht|lachte, singt|sang, trinkt|trank, schreibt|schrieb, schläft|schlief, rennt|rannte, kommt|kam, malt|malte, hilft|half'
const ADJ = 'schön|schöner|schönsten, neu|neuer|neusten, klein|kleiner|kleinsten, lang|länger|längsten, stark|stärker|stärksten, warm|wärmer|wärmsten, klug|klüger|klügsten, mutig|mutiger|mutigsten, tief|tiefer|tiefsten, müde|müder|müdesten'
/* Partikel und ein Adjektiv, das ähnlich aussieht */
const AEHNLICH = 'heute, heiter|heiterer|heitersten; kaum, kahl|kahler|kahlsten; dort, dürr|dürrer|dürrsten; fast, fest|fester|festesten; jetzt, jung|jünger|jüngsten; noch, nass|nasser|nassesten; durch, durstig|durstiger|durstigsten; bis, bitter|bitterer|bittersten; sonst, sanft|sanfter|sanftesten; dann, dünn|dünner|dünnsten; schon, schön|schöner|schönsten; bereits, breit|breiter|breitesten'
const P_LEICHT = liste('und, auf, mit, oder, ohne, für, nicht, aber, weil, bei, hier, dort')
const P_MITTEL = liste('sehr, nie, immer, leider, vielleicht, gestern, schon, nur, auch, überall, obwohl, wieder')
type Art = 'n' | 'v' | 'a'
const FORM: Record<Art, { reihe: (w: string, f: string[]) => string[]; tipp: (w: string) => string; weg: (w: string, f: string[]) => string; farbe: 0 | 1 | 2; titel: string }> = {
  n: { reihe: (w) => [`ein ${w}`, 'viele □'], tipp: (w) => `${w.toUpperCase()} hat eine Mehrzahl: ein ${w}, viele …`, weg: (w, f) => `ein ${w}, viele ${f[0]}: Dieses Wort kann man verändern.`, farbe: 0, titel: 'Gesucht ist die Mehrzahl.' },
  v: { reihe: (w) => [`heute ${w} sie`, 'gestern □ sie'], tipp: (w) => `${w.toUpperCase()} kann man verändern: heute ${w} sie, gestern … sie.`, weg: (w, f) => `heute ${w} sie, gestern ${f[0]} sie: Dieses Wort kann man verändern.`, farbe: 1, titel: 'Erzähle es so, als wäre es gestern passiert.' },
  a: { reihe: (w, f) => [w, '□', `am ${f[1]}`], tipp: (w) => `${w.toUpperCase()} kann man steigern: ${w}, …`, weg: (w, f) => `${w}, ${f[0]}, am ${f[1]}: Dieses Wort kann man verändern.`, farbe: 2, titel: 'Gesucht ist die Stufe dazwischen.' },
}
export function bleibtGleich(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9700 + s), zieh = ziehung(z)
  const paare = AEHNLICH.split('; ').map((x) => x.split(', ')), pAehnlich = paare.map((x) => x[0]), aAehnlich = paare.map((x) => x[1])
  const n = liste(NOMEN), v = liste(VERBEN), a = liste(ADJ)
  return Array.from({ length: 24 }, (_, i): Roh => {
    /* Die Zahl der Partikeln wechselt, damit man nicht auf sie zählen kann */
    const wieViele = s === 1 ? [2, 1, 3][i % 3] : s === 2 ? [2, 3, 1, 2][i % 4] : [3, 2, 4][i % 3]
    const p = zieh(s === 1 ? P_LEICHT : s === 2 ? P_MITTEL : pAehnlich, wieViele)
    let rest: [string, Art][]
    if (s === 3) rest = zieh(aAehnlich, 6 - wieViele).map((x) => [x, 'a'])
    else {
      const r = (s === 1 ? 4 : 5) - wieViele, plan: Art[] = s === 1 ? (['n', 'v', 'n'] as Art[]).slice(i % 2, (i % 2) + 2).concat('n').slice(0, r) : (['a', 'v', 'a', 'v'] as Art[]).slice(0, r)
      rest = (['n', 'v', 'a'] as Art[]).flatMap((art) => zieh(art === 'n' ? n : art === 'v' ? v : a, plan.filter((x) => x === art).length).map((x): [string, Art] => [x, art]))
    }
    const karten = mische(z, [...p.map((w) => ({ w, f: [] as string[], art: null as Art | null })), ...rest.map(([x, art]) => { const [w, ...f] = x.split('|'); return { w, f, art } })])
    const andere = karten.find((x) => x.art)!, bleibt = p[0]
    /* Erfundene Formen. Gibt es eine davon wirklich (sie schont, sie fastet), fällt sie weg */
    const st = bleibt.replace(/e$/, ''), e = /[td]$/.test(st) ? 'e' : ''
    const formen = [...(/^(für|nie)$/.test(bleibt) ? [] : [`${bleibt}, ${st}er, am ${st}${e}sten`]), `ein ${bleibt}, viele ${st === bleibt ? `${st}e` : `${st}en`}`, ...(/^(weil|schon|fast)$/.test(bleibt) ? [] : [`heute ${st}${e}t sie, gestern ${st}${e}te sie`])], keine = 'Keine. Das Wort bleibt gleich.'
    const lob = `«${bleibt}» hat keine andere Form. Es ist eine Partikel.`
    return {
      art: `g${s}`, frage: 'Welche Wörter kann man nicht verändern? Tippe sie an.', weg: `${p.map((x) => x.toUpperCase()).join(', ')}: ${p.length > 1 ? 'Diese Wörter bleiben' : 'Dieses Wort bleibt'} immer gleich.`,
      spiel: partikelSpiel(karten.map((x) => x.w.toUpperCase()), karten.map((x) => (x.art ? '' : PA)), { fallen: karten.map((x) => (x.art ? FORM[x.art].tipp(x.w) : '')), fehlt: 'Prüfe jedes Wort: Gibt es davon eine andere Form?' }),
      hinweise: ['Versuche, jedes Wort zu verändern.', 'Nomen haben eine Mehrzahl, Verben eine Vergangenheit, und Adjektive kann man steigern. Partikeln bleiben gleich.', 'Suche zuerst die Wörter, die du verändern kannst. Lass diese weg.'],
      schritte: () => [
        spielKarte('Ein Wort verändern', `Welche Form fehlt bei ${andere.w.toUpperCase()}?`, { art: 'sForm', reihe: FORM[andere.art!].reihe(andere.w, andere.f), richtig: [andere.f[0]], fehler: [], tipp: FORM[andere.art!].titel }, FORM[andere.art!].weg(andere.w, andere.f), FORM[andere.art!].titel, { art: 'umdrehen', vorn: andere.w.toUpperCase(), hinten: andere.f[0].toUpperCase(), wortart: FORM[andere.art!].farbe }),
        { titel: 'Geht das auch hier?', auftrag: `Welche Reihe mit ${bleibt.toUpperCase()} klingt richtig?`, bild: { art: 'bruecke', links: '', wort: bleibt.toUpperCase(), rechts: '', gleitet: 'keins' }, label: '', art: 'wahl', wahl: [...formen, keine], richtig: keine, tipp: 'Lies die Reihe laut. Hast du das schon einmal gehört?', loesung: lob, lob },
      ],
    }
  })
}

/* ---------- 2. Alle Partikeln antippen ---------- */
/* p^: Partikel. Alles andere bestimmt wortartVon() */
const ALLE: Record<Schwierigkeit, string> = {
  1: `Die Katze liegt p^unter dem Tisch.
Wir spielen p^mit dem Ball.
Der Vogel fliegt p^über das Haus.
p^Heute scheint die Sonne.
Ich esse Brot p^und Käse.
Mein Vater lacht p^nie.
Das Buch liegt p^auf dem Regal.
Der Bus hält p^hier.
Die Kinder warten p^vor der Schule.
p^Gestern weinte das Baby.
Der Hund bellt p^immer.
Unsere Tante reist p^ohne ihren Mann.
Dieser Zug fährt p^durch einen Tunnel.
Das Team spielt p^gegen unsere Klasse.
Möchtest du Tee p^oder Saft?
Der Fuchs sitzt p^hinter dem Baum.
Die Äpfel hängen p^dort.
Das Geschenk ist p^für dich.
Mein Velo steht p^neben der Garage.
p^Leider verlor die Mannschaft.
Der Affe springt p^aus dem Käfig.
p^Draussen wartet ein Taxi.
Eine Biene landet p^zwischen den Blumen.
Das Kind trinkt p^nur Wasser.`,
  2: `p^Heute ist der Lehrer p^leider krank.
p^Gestern fand Nina p^unter dem Sofa eine Münze.
Der kleine Hund bellt p^immer p^sehr laut.
Opa geht p^nie p^ohne Hut p^durch die Stadt.
p^Vielleicht kommt meine Tante p^mit dem Zug.
Die Suppe ist p^noch p^zu heiss.
p^Hier wohnen p^nur freundliche Leute.
Der Bäcker verkauft Brot p^und Kuchen, p^aber keine Pizza.
p^Draussen steht p^schon der Bus.
Mein Bruder lernt p^immer p^mit lauter Musik.
Das Mädchen liest p^nicht, p^sondern schläft.
p^Nach dem Training sind wir p^immer hungrig.
Der Ring liegt p^vielleicht p^hinter dem Schrank.
p^Jetzt brauchen wir Salz p^und Pfeffer.
Die Gäste essen p^heute p^auf dem Balkon.
p^Manchmal träume ich p^von einem Drachen.
Der Zauberer holt p^sofort ein Kaninchen p^aus dem Hut.
Das Kind hat p^fast p^nie Angst.
p^Dort schwimmt ein Schwan p^neben einem Boot.
Meine Freundin trinkt Tee p^ohne Zucker, p^aber p^mit Honig.
p^Überall hängen Plakate p^für das Konzert.
Der alte Lift ist p^schon p^wieder kaputt.
Unsere Nachbarin singt p^abends p^bei offenem Fenster.
Der Dieb rannte p^über den Platz p^und verschwand.`,
  3: `Wir warten p^drinnen, p^weil der Sturm p^draussen p^noch p^immer tobt.
p^Obwohl das Wasser p^sehr kalt ist, badet Leo p^auch p^heute.
p^Wenn die Glocke läutet, rennen alle p^sofort p^über den Hof.
Der Detektiv sucht p^überall, p^aber die Spur führt p^nur p^durch den Keller.
p^Gestern war das Museum p^leider p^schon leer, p^als wir kamen.
p^Bevor der Film beginnt, kaufen wir p^noch Popcorn p^und Saft.
Die Köchin weiss p^nicht, p^ob der Gast p^auch Fisch isst.
p^Vielleicht hat der Fuchs p^dort p^hinter dem Stall ein Huhn versteckt.
Mein Onkel nimmt p^nie den Bus, p^weil er p^immer p^mit dem Velo fährt.
p^Falls du p^heute p^noch Hunger hast, liegt p^dort ein Apfel.
Das Schiff sank p^so schnell, p^dass p^fast niemand ein Boot fand.
p^Seit der Hund p^hier wohnt, schläft die Katze p^nur p^auf dem Schrank.
p^Zuerst klettert der Affe p^auf den Baum, p^dann frisst er eine Banane.
Der Clown stolpert p^über den Eimer, p^und p^trotzdem lacht niemand.
p^Nachdem die Gäste gegessen hatten, tanzten sie p^bis Mitternacht p^auf der Terrasse.
Ich habe p^weder Zeit p^noch Geld, p^deshalb bleibe ich p^hier.
p^Trotzdem kauft Papa p^immer p^wieder Schokolade p^für uns.
p^Während der Vater kocht, liest die Tochter p^drinnen p^neben dem Ofen.
p^Leider fährt der Bus p^abends p^nicht p^nach Basel.
Die Eule jagt p^nur p^nachts, p^denn p^dann schlafen ihre Feinde.
p^Sobald der Regen aufhört, gehen wir p^mit den Kindern p^nach p^draussen.
Der Pilot landet p^heute p^ohne Licht p^zwischen hohen Bergen.
p^Damals lebten p^hier p^nur Bauern p^und Fischer.
Das Mädchen lachte p^zuerst, p^aber p^danach weinte es p^sehr.`,
}
const ADJEKTIVE = new Set(liste('krank, laut, kleine, freundliche, lauter, hungrig, alte, kaputt, offenem, heiss, kalt, schnell, leer, hohen'))
const PRONOMEN = /^(der|die|das|den|dem|ich|du|er|sie|es|wir|dich|uns|alle|niemand|keine|dieser|eine?[nmr]?|(mein|unser|ihr)e?[nmr]?)$/
export type SatzArt = 'p' | 'n' | 'v' | 'a' | 'o'
/** Wortart im Satz: p Partikel, n Nomen, v Verb, a Adjektiv, o Pronomen */
export function partikelnLesen(zeile: string): { t: string; art: SatzArt }[] {
  return zeile.split(' ').map((x, i) => {
    if (x.startsWith('p^')) return { t: x.slice(2), art: 'p' }
    const w = nurWort(x)
    if (PRONOMEN.test(w.toLowerCase())) return { t: x, art: 'o' }
    if ((i && /^[A-ZÄÖÜ]/.test(w)) || w === 'Opa') return { t: x, art: 'n' }
    return { t: x, art: ADJEKTIVE.has(w) ? 'a' : 'v' }
  })
}
const KEINE: Record<SatzArt, (w: string) => string> = {
  p: () => '', n: (w) => `«${w}» ist ein Nomen.`, v: (w) => `«${w}» gehört zum Verb. Es verändert sich mit der Zeit und der Person.`,
  a: (w) => `«${w}» kann man steigern. Es ist ein Adjektiv.`, o: (w) => `«${w}» ist ein Pronomen. Es begleitet ein Nomen oder steht für eines.`,
}
export function partikelnAntippen(s: Schwierigkeit): Roh[] {
  return zeilen(ALLE[s]).map((zeile): Roh => {
    const w = partikelnLesen(zeile), woerter = w.map((x) => x.t), richtig = w.map((x) => (x.art === 'p' ? PA : '')), p = w.filter((x) => x.art === 'p').map((x) => nurWort(x.t))
    const nv = w.map((x) => (x.art === 'n' ? '0' : x.art === 'v' ? '1' : '')), fehlt = 'Welche Wörter kannst du nicht verändern?'
    return {
      art: `a${s}`, frage: 'Tippe alle Partikeln an.', weg: `${p.map((x) => `«${x}»`).join(', ')}: ${p.length > 1 ? 'Diese Wörter kann' : 'Dieses Wort kann'} man nicht verändern.`,
      spiel: partikelSpiel(woerter, richtig, { fallen: w.map((x) => KEINE[x.art](nurWort(x.t))), fehlt }),
      hinweise: ['Suche die Wörter, die du nicht verändern kannst.', 'Partikeln sagen zum Beispiel, wann oder wo etwas geschieht. Andere gehören zu einem Nomen oder verbinden Sätze.', 'Lass zuerst Nomen, Verben, Adjektive und Pronomen weg. Prüfe die Wörter, die übrig bleiben.'],
      schritte: () => [
        spielKarte('Wörter weglassen', 'Male zuerst die Nomen und die Verben an.', { art: 'sSatz', woerter, richtig: nv, farben: [0, 1] }, 'Nomen und Verben kann man verändern. Sie sind keine Partikeln.'),
        spielKarte('Die Partikeln finden', p.length > 1 ? 'Welche der übrigen Wörter kann man nicht verändern?' : 'Welches der übrigen Wörter kann man nicht verändern?', partikelSpiel(woerter, w.map((x, i) => (x.art === 'p' ? PA : nv[i])), { fest: nv, fallen: w.map((x) => KEINE[x.art](nurWort(x.t))), fehlt }), `${p.map((x) => `«${x}»`).join(', ')}: ${p.length > 1 ? 'Diese Wörter bleiben' : 'Dieses Wort bleibt'} immer gleich.`),
      ],
    }
  })
}

/* ---------- 3. Sätze verbinden ---------- */
type Bezug = 'Grund' | 'Gegensatz' | 'Ziel' | 'Zeit' | 'Folge' | 'Berichtigung' | 'Zusatz' | 'Warnung' | 'Bedingung' | 'Wahl'
/** Was ein Wort sagt, für die Rückmeldung */
const SAGT: Record<Bezug, string> = { Grund: 'nennt einen Grund', Gegensatz: 'zeigt einen Gegensatz', Ziel: 'nennt ein Ziel', Zeit: 'sagt, was zuerst und was später kommt', Folge: 'nennt eine Folge', Berichtigung: 'berichtigt etwas', Zusatz: 'fügt etwas hinzu', Warnung: 'warnt vor einer Folge', Bedingung: 'nennt eine Bedingung', Wahl: 'lässt eine Wahl' }
const BEZUG: Record<string, Bezug> = { weil: 'Grund', denn: 'Grund', da: 'Grund', obwohl: 'Gegensatz', obschon: 'Gegensatz', aber: 'Gegensatz', trotzdem: 'Gegensatz', dennoch: 'Gegensatz', damit: 'Ziel', bevor: 'Zeit', bis: 'Zeit', nachdem: 'Zeit', sobald: 'Zeit', dann: 'Zeit', danach: 'Zeit', während: 'Zeit', als: 'Zeit', sodass: 'Folge', deshalb: 'Folge', darum: 'Folge', sondern: 'Berichtigung', ausserdem: 'Zusatz', sonst: 'Warnung', wenn: 'Bedingung', oder: 'Wahl' }
const EIGEN: Record<string, string> = { bis: 'sagt, wie lange etwas dauert', während: 'sagt, was gleichzeitig geschieht', als: 'nennt eine Zeit' }
const sagtWort = (w: string) => EIGEN[w] ?? SAGT[BEZUG[w]]
/** Was der zweite Teil sagt, zum Auswählen in der Erklärung */
const TEIL: Record<Bezug, string> = { Grund: 'einen Grund', Gegensatz: 'einen Gegensatz', Ziel: 'ein Ziel', Zeit: 'eine Zeit', Folge: 'eine Folge', Berichtigung: 'was stattdessen stimmt', Zusatz: 'etwas Zusätzliches', Warnung: 'was sonst geschieht', Bedingung: 'eine Bedingung', Wahl: 'eine Wahl' }
const ANDERE: Partial<Record<Bezug, Bezug[]>> = { Grund: ['Gegensatz', 'Ziel', 'Zeit'], Gegensatz: ['Grund', 'Ziel', 'Zeit'], Ziel: ['Grund', 'Gegensatz', 'Zeit'], Zeit: ['Grund', 'Gegensatz', 'Ziel'], Folge: ['Grund', 'Gegensatz', 'Ziel'], Berichtigung: ['Grund', 'Ziel', 'Zeit'], Zusatz: ['Grund', 'Gegensatz', 'Ziel'], Warnung: ['Grund', 'Gegensatz', 'Zusatz'] }
/** Ein Beispiel mit anderen Wörtern für Hinweis 3 */
const BEISPIEL: Partial<Record<Bezug, string>> = { Grund: 'Das zweite Stück sagt, warum etwas so ist.', Gegensatz: 'Das zweite Stück passt nicht zu dem, was man erwartet.', Ziel: 'Das zweite Stück sagt, was man erreichen will.', Zeit: 'Überlege, was zuerst geschieht und was später.', Folge: 'Das zweite Stück sagt, was daraus entsteht.', Berichtigung: 'Das erste Stück stimmt nicht, das zweite schon.', Zusatz: 'Das zweite Stück sagt noch etwas in die gleiche Richtung.', Warnung: 'Das zweite Stück sagt, was geschieht, wenn man es nicht tut.' }
/* Satz | richtig | drei falsche */
const VERBINDEN = `Ich bleibe im Bett, □ ich krank bin.|weil|obwohl, damit, sodass
Lea zieht eine Jacke an, □ sie nicht friert.|damit|weil, nachdem, bevor
Das Essen schmeckt Ali, □ es verbrannt ist.|obwohl|weil, damit, sodass
Ich putze die Zähne, □ ich ins Bett gehe.|bevor|nachdem, obwohl, sodass
Das Spiel fällt aus, □ es stark regnet.|weil|obwohl, damit, bis
Es war dunkel, □ wir nichts sehen konnten.|sodass|weil, obwohl, bevor
Ich schreibe es auf, □ ich es nicht vergesse.|damit|weil, nachdem, bis
Paul badet im See, □ er Angst vor Wasser hat.|obwohl|weil, damit, nachdem
Mia lacht laut, □ der Witz lustig ist.|weil|obwohl, damit, bevor
Wir müssen warten, □ die Ampel grün wird.|bis|nachdem, obwohl, sodass
Papa spricht leise, □ das Baby nicht aufwacht.|damit|weil, nachdem, bis
Wir waschen die Hände, □ wir essen.|bevor|nachdem, obwohl, sodass
Sara geht ohne Schirm hinaus, □ es stark regnet.|obwohl|weil, damit, sodass
Wir nehmen den Lift, □ die Koffer schwer sind.|weil|obwohl, damit, bis
Der Koffer ist sehr schwer, □ ich ihn nicht heben kann.|sodass|weil, obwohl, bevor
Wir stellen den Wecker, □ wir nicht verschlafen.|damit|weil, nachdem, bis
Der Läufer gibt nicht auf, □ sein Bein schmerzt.|obwohl|weil, damit, nachdem
Schau nach links und rechts, □ du über die Strasse gehst.|bevor|nachdem, obwohl, sodass
Das Eis schmilzt, □ die Sonne darauf scheint.|weil|obwohl, damit, bis
Der Koch salzt das Wasser, □ die Nudeln besser schmecken.|damit|obwohl, bevor, nachdem
Oma lacht, □ sie traurig ist.|obwohl|weil, damit, nachdem
Mama macht das Licht aus, □ sie das Haus verlässt.|bevor|nachdem, obwohl, sodass
Tim ist müde, □ er schlecht geschlafen hat.|weil|obwohl, damit, bis
Warte hier, □ ich zurückkomme.|bis|nachdem, obwohl, sodass`
/* Zwei Sätze | verbunden | richtig (mehrere mit /) */
const VERBINDEN2 = `Der Reifen war platt. Das Velo blieb stehen.|Das Velo blieb stehen, □ der Reifen platt war.|weil
Er hat Fieber. Er geht zur Schule.|Er geht zur Schule, □ er Fieber hat.|obwohl/obschon/obgleich
Der Kuchen soll nicht anbrennen. Papa stellt eine Uhr.|Papa stellt eine Uhr, □ der Kuchen nicht anbrennt.|damit
Zuerst klopft Jan an. Dann öffnet er die Tür.|Jan klopft an, □ er die Tür öffnet.|bevor
Zuerst assen wir. Dann spülten wir das Geschirr.|Wir spülten das Geschirr, □ wir gegessen hatten.|nachdem
Ich rufe dich. Du hörst mich nicht.|Ich rufe dich, □ du hörst mich nicht.|aber
Der Bus hatte Verspätung. Wir kamen zu spät.|Wir kamen zu spät, □ der Bus Verspätung hatte.|weil
Die Suppe ist versalzen. Opa isst den Teller leer.|Opa isst den Teller leer, □ die Suppe versalzen ist.|obwohl/obschon/obgleich
Das ist kein Hund. Das ist ein Wolf.|Das ist kein Hund, □ ein Wolf.|sondern
Die Katze soll hineinkommen. Ich öffne die Tür.|Ich öffne die Tür, □ die Katze hineinkommt.|damit
Zuerst lesen wir die Regeln. Dann spielen wir.|Wir lesen die Regeln, □ wir spielen.|bevor
Zuerst regnete es. Dann schien die Sonne.|Die Sonne schien, □ es geregnet hatte.|nachdem
Der Strom fiel aus. Das Licht ging aus.|Das Licht ging aus, □ der Strom ausfiel.|weil
Das Kleid ist teuer. Tante Eva kauft es.|Tante Eva kauft das Kleid, □ es teuer ist.|obwohl/obschon/obgleich
Die Glocke läutet. Sofort rennen alle hinaus.|Alle rennen hinaus, □ die Glocke läutet.|sobald
Der Gärtner giesst die Blumen. Sie sollen wachsen.|Der Gärtner giesst die Blumen, □ sie wachsen.|damit
Zuerst zieht Lena die Schuhe aus. Dann geht sie hinein.|Lena zieht die Schuhe aus, □ sie hineingeht.|bevor
Der Ball ist alt. Er ist noch gut.|Der Ball ist alt, □ er ist noch gut.|aber
Das Glas war heiss. Nora liess es fallen.|Nora liess das Glas fallen, □ es heiss war.|weil
Es war schon spät. Die Kinder spielten weiter.|Die Kinder spielten weiter, □ es schon spät war.|obwohl/obschon/obgleich
Wir fahren nicht mit dem Auto. Wir nehmen den Zug.|Wir fahren nicht mit dem Auto, □ nehmen den Zug.|sondern
Die Lehrerin spricht laut. Alle sollen sie hören.|Die Lehrerin spricht laut, □ alle sie hören.|damit
Zuerst trainierte das Team. Dann ging es duschen.|Das Team ging duschen, □ es trainiert hatte.|nachdem
Der Nebel war dicht. Wir sahen nichts.|Der Nebel war dicht, □ wir nichts sahen.|sodass/so dass`
const DESHALB = 'deshalb/darum/daher/deswegen/drum', DANN = 'dann/danach/darauf/daraufhin'
const VERBINDEN3 = `Beeil dich, □ verpassen wir den Zug.|sonst
Es regnet, □ spielen wir draussen.|trotzdem
Ali hat Zahnschmerzen, □ geht er zum Zahnarzt.|${DESHALB}
Zuerst essen wir, □ räumen wir den Tisch ab.|${DANN}
Das Hotel ist schön, □ ist es billig.|ausserdem/auch
Zieh Handschuhe an, □ frierst du an den Fingern.|sonst
Mia ist die Kleinste, □ springt sie am weitesten.|trotzdem
Die Batterie ist leer, □ funktioniert die Lampe nicht.|${DESHALB}
Giess die Pflanze, □ vertrocknet sie.|sonst
Das Buch ist dick, □ liest Ben es an einem Tag.|trotzdem
Das Eis ist zu dünn, □ dürfen wir nicht darauf gehen.|${DESHALB}
Zuerst wärmt sich das Team auf, □ beginnt das Spiel.|${DANN}
Der Rucksack ist leicht, □ hat er viele Fächer.|ausserdem/auch
Sprich lauter, □ versteht dich niemand.|sonst
Ich habe gut gefrühstückt, □ habe ich schon wieder Hunger.|trotzdem
Der Laden ist geschlossen, □ kaufen wir morgen ein.|${DESHALB}
Schliess das Tor, □ rennt der Hund davon.|sonst
Der Weg ist steil, □ macht Opa nie eine Pause.|trotzdem
Nora verträgt keine Milch, □ trinkt sie Wasser.|${DESHALB}
Zuerst mischt Oma den Teig, □ schiebt sie ihn in den Ofen.|${DANN}
Der Film ist langweilig, □ ist er viel zu lang.|ausserdem/auch
Iss langsam, □ bekommst du Bauchweh.|sonst
Nino hat verloren, □ lacht er.|trotzdem
Die Strasse ist laut, □ schliesst Papa das Fenster.|${DESHALB}`
const H_VERB: [string, string] = ['Wie gehören die beiden Teile zusammen?', 'Steht im zweiten Teil ein Grund, ein Gegensatz, ein Ziel, eine Zeit oder eine Folge?']
export function saetzeVerbinden(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9800 + s)
  const bezugKarte = (satz: string, b: Bezug): ErkKarte => {
    const [links, rechts] = satz.replace(/\.$/, '').split(/, □ /), lob = `Der zweite Teil nennt ${TEIL[b]}.`.replace('nennt was', 'sagt, was')
    return { titel: 'Der Zusammenhang', auftrag: 'Was nennt der zweite Teil?', bild: { art: 'bruecke', links, wort: '?', rechts, gleitet: 'keins' }, label: '', art: 'wahl', wahl: mische(z, [b, ...ANDERE[b]!]).map((x) => TEIL[x]), richtig: TEIL[b], tipp: BEISPIEL[b]!, loesung: lob, lob }
  }
  if (s === 1) return zeilen(VERBINDEN).map((zeile): Roh => {
    const [satz, wort, f] = zeile.split('|'), falsch = liste(f), b = BEZUG[wort], [links, rechts] = satz.replace(/\.$/, '').split(', □ ')
    return {
      art: 'v1', frage: `Welches Wort verbindet die beiden Teile? «${satz.replace('□', '___')}»`, weg: `«${wort}» ${sagtWort(wort)}.`,
      wahl: [{ text: wort, feedback: '' }, ...falsch.map((x) => ({ text: x, feedback: BEZUG[x] === b ? `Lies den Satz mit «${x}» laut. Stimmt die Reihenfolge?` : `«${x}» ${sagtWort(x)}. Passt das hier?` }))],
      hinweise: [...H_VERB, BEISPIEL[b]!],
      schritte: () => { const x = falsch[0], lob = BEZUG[x] === b ? `Mit «${x}» stimmt die Reihenfolge nicht.` : `«${x}» ${sagtWort(x)}. Das passt hier nicht.`
        return [bezugKarte(satz, b), { titel: 'Ein Wort prüfen', auftrag: `Lies laut: «${satz.replace('□', x).replace(/\.$/, '')}». Passt «${x}»?`, bild: { art: 'bruecke', links, wort: x, rechts, gleitet: 'wort', falsch: true }, label: '', art: 'wahl', wahl: ['Ja', 'Nein'], richtig: 'Nein', tipp: `«${x}» ${sagtWort(x)}.`, loesung: lob, lob }] },
    }
  })
  return zeilen(s === 2 ? VERBINDEN2 : VERBINDEN3).map((zeile): Roh => {
    const teile = zeile.split('|'), satz = teile.at(-2)!, richtig = teile.at(-1)!.split('/'), wort = richtig[0], b = BEZUG[wort], anfang = wort[0], [links, rechts] = satz.replace(/\.$/, '').split(', □ ')
    const fehler = Object.entries(BEZUG).filter(([w]) => w[0] === anfang && !richtig.includes(w)).map(([w, x]) => ({ wert: w, text: x === b ? `Lies den Satz mit «${w}» laut. Klingt das richtig?` : `«${w}» ${sagtWort(w)}. Passt das hier?` }))
    const andere = Object.keys(BEZUG).filter((w) => BEZUG[w] !== b && !(b === 'Folge' && BEZUG[w] === 'Zeit')), vorrat = s === 2 ? liste('weil, obwohl, damit, bevor, sondern') : liste('sonst, trotzdem, deshalb, danach, ausserdem')
    const wahl = mische(z, [wort, ...mische(z, vorrat.filter((w) => andere.includes(w))).slice(0, 3)]), fertig = satz.replace('□', wort)
    return {
      art: `v${s}`, frage: s === 2 ? `Verbinde die beiden Sätze. Welches Wort mit ${anfang.toUpperCase()} passt?` : `Welches Wort mit ${anfang.toUpperCase()} verbindet die beiden Teile?`, weg: `${fertig} «${wort}» ${sagtWort(wort)}.`,
      spiel: { art: 'sForm', reihe: s === 2 ? [teile[0], satz] : [satz], anfang, richtig, fehler, tipp: 'Lies den ganzen Satz laut. Wie gehören die beiden Teile zusammen?' },
      hinweise: [...H_VERB, BEISPIEL[b]!],
      schritte: () => [bezugKarte(satz, b), { titel: 'Das passende Wort', auftrag: `Welches Wort ${SAGT[b]}?`, bild: { art: 'bruecke', links, wort, rechts, gleitet: 'wort' }, label: '', art: 'wahl', wahl, richtig: wort, tipp: 'Setze jedes Wort ein und lies den Satz laut.', tippZu: (e) => `«${e}» ${sagtWort(e)}. Passt das hier?`, loesung: `«${fertig.replace(/\.$/, '')}»`, lob: `«${fertig.replace(/\.$/, '')}»` }],
    }
  })
}

/* ---------- 4. Partikeln sortieren ---------- */
type Sorte = 'P' | 'K' | 'A'
const SORTEN: Sorte[] = ['P', 'K', 'A']
const SORTE: Record<Sorte, { name: string; hilfe: string; sagt: string; frage: string }> = {
  P: { name: 'Präposition', hilfe: 'gehört zu einem Nomen oder Pronomen', sagt: 'steht vor einem Nomen oder Pronomen und gehört dazu', frage: 'Gehört das Wort zu einem Nomen, so wie «durch» bei «durch den Wald»?' },
  K: { name: 'Konjunktion', hilfe: 'verbindet Wörter oder Sätze', sagt: 'verbindet Wörter oder Sätze', frage: 'Verbindet das Wort zwei Wörter oder zwei Sätze?' },
  A: { name: 'Adverb', hilfe: 'sagt wann, wo oder wie oft', sagt: 'sagt, wann, wo oder wie oft etwas geschieht', frage: 'Sagt das Wort für sich allein, wann, wo oder wie oft etwas geschieht?' },
}
/* Präposition | so geht es weiter */
const PRAEP = liste('unter|dem Tisch, ohne|den Hut, gegen|den Wind, neben|dem Haus, für|den Hund, mit|dem Ball, bei|dem Baum, hinter|dem Schrank, zwischen|den Häusern, aus|dem Wald, über|dem See, auf|dem Dach')
const KONJ = liste('weil, obwohl, wenn, dass, bevor, nachdem, sobald, falls'), KONJ_KURZ = liste('und, oder, sondern')
const ADV = liste('gestern|Wann?, heute|Wann?, jetzt|Wann?, damals|Wann?, hier|Wo?, dort|Wo?, draussen|Wo?, überall|Wo?, drinnen|Wo?, nie|Wie oft?, immer|Wie oft?, manchmal|Wie oft?')
const IM_SATZ = `P^Während der Pause regnete es, K^während wir A^drinnen assen.
P^Seit dem Sommer wohnt Lea P^bei ihrem Vater K^und ist glücklich.
K^Seit wir A^hier wohnen, gehe ich P^mit dem Bus.
Warte A^hier P^bis Mittag, K^bis ich komme.
P^Ohne Brille P^auf der Nase merkt Opa nicht, K^dass es regnet.
A^Gestern sass A^dort eine Eule P^auf dem Dach.
K^Weil es A^draussen stürmte, blieben wir P^bei Oma.
A^Manchmal schläft die Katze P^unter dem Bett K^oder P^auf dem Schrank.
Der Ball flog P^über den Zaun, K^aber A^dort lag er nicht.
K^Wenn die Sonne scheint K^und es warm ist, baden wir A^immer.
A^Heute fährt Papa P^ohne uns, K^obwohl wir warten.
K^Nachdem es A^gestern geschneit hatte, spielten wir P^vor dem Haus.
P^Vor dem Spiel trinkt Nina A^immer Wasser, K^damit sie stark bleibt.
A^Überall lagen Blätter, K^denn der Wind blies P^durch den Wald.
Die Maus sitzt P^hinter dem Sofa, K^bis die Katze A^draussen ist.
K^Sobald es dunkel wird, leuchten A^dort Lampen P^zwischen den Bäumen.
Ali weiss, K^dass der Schlüssel P^neben der Tür K^oder P^auf dem Tisch liegt.
A^Jetzt spielen wir P^gegen die Nachbarn P^vor dem Haus.
K^Falls du A^heute kommst, kochen wir P^für dich.
Das Geschenk ist P^für Mama K^und liegt A^oben.
P^Während der Fahrt schlief Jan, K^obwohl A^hinten Musik lief.
K^Während Papa kocht, sitzt Mia A^draussen P^auf der Bank.
P^Bis Montag bleibt Tante Rosa A^hier, K^bevor sie abreist.
A^Nirgends fand Ben seine Mütze, K^obwohl er P^unter dem Bett suchte.`
export function partikelnSortieren(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9900 + s), zieh = ziehung(z), sorten = s === 1 ? SORTEN.slice(0, 2) : SORTEN
  const korb = { koerbe: sorten.map((x) => SORTE[x].name), hilfe: sorten.map((x) => SORTE[x].hilfe), fragen: sorten.map((x) => SORTE[x].frage), farbe: 5 as const }
  const hinweise: [string, string, string] = [s === 3 ? 'Schau, was nach dem Wort kommt.' : 'Bilde mit jedem Wort einen kurzen Satz.', 'Lies bei jedem Korb die kurze Hilfe und frage damit bei jedem Wort.', s === 3 ? 'Prüfe zuerst: Vor welchem Wort beginnt ein neuer Satzteil, oder welches Wort verbindet zwei Wörter?' : 'Prüfe zuerst bei jedem Wort: Verbindet es zwei Wörter oder Sätze? Lege diese Karten in ihren Korb.']
  if (s === 3) return zeilen(IM_SATZ).map((zeile): Roh => {
    const w = zeile.split(' ').map((x) => { const m = /^([PKA])\^(.+)$/.exec(x); return m ? { t: m[2], z: m[1], nomen: -1 } : { t: x, z: '', nomen: -1 } })
    const { satz, karten } = satzKarten(w), pr = w.filter((x) => x.z)
    return {
      art: 's3', frage: 'Welchen Namen haben die grünen Wörter? Lege sie in den richtigen Korb.', weg: sorten.map((x) => [x, karten.filter((_, i) => pr[i].z === x)] as const).filter(([, l]) => l.length).map(([x, l]) => `${SORTE[x].name}: ${l.join(', ')}`).join(' – ') + '.',
      spiel: { art: 'sKoerbe', ...korb, karten, richtig: pr.map((x) => sorten.indexOf(x.z as Sorte)), satz, tipp: '' }, hinweise,
      schritte: () => pr.map((x, k) => {
        const so = SORTE[x.z as Sorte], fest = w.map((y) => (y === x ? PA : '')), lob = `«${nurWort(x.t)}» ${so.sagt}: ${so.name}.`
        return { titel: `«${karten[k]}» prüfen`, auftrag: `Was macht das grüne Wort «${nurWort(x.t)}»?`, bild: { art: 'satz', spiel: partikelSpiel(w.map((y) => y.t), fest), vorher: fest, nachher: fest }, label: '', art: 'wahl', wahl: sorten.map((y) => `Es ${SORTE[y].sagt}.`), richtig: `Es ${so.sagt}.`, tipp: 'Lies das Wort und die Wörter gleich danach zusammen.', loesung: lob, lob } satisfies ErkKarte
      }),
    }
  })
  return Array.from({ length: 24 }, (_, i): Roh => {
    const [p, k, a] = s === 1 ? [[3, 2, 0], [2, 3, 0], [4, 1, 0], [1, 4, 0]][i % 4] : [[2, 2, 2], [3, 1, 2], [1, 2, 3], [2, 3, 1], [1, 1, 4], [3, 2, 1]][i % 6]
    const kurz = k > 1 && i % 3 !== 0 ? 1 : 0, kl = [...zieh(KONJ, k - kurz), ...zieh(KONJ_KURZ, kurz)], pl = zieh(PRAEP, p), al = zieh(ADV, a)
    const w = mische(z, [...pl.map((x) => ({ t: x.split('|')[0], x: 'P' as Sorte })), ...kl.map((t) => ({ t, x: 'K' as Sorte })), ...al.map((x) => ({ t: x.split('|')[0], x: 'A' as Sorte }))])
    const [praep, nomen] = pl[0].split('|'), l = (x: Sorte) => w.filter((y) => y.x === x).map((y) => y.t.toUpperCase()).join(', ')
    const weiter = (wort: string, richtig: string, lob: string): ErkKarte => ({ titel: `${wort.toUpperCase()} prüfen`, auftrag: `Wie geht es nach «${wort}» weiter?`, bild: { art: 'bruecke', links: '', wort, rechts: richtig, gleitet: 'rechts' }, label: '', art: 'wahl', wahl: mische(z, [nomen, 'die Sonne scheint', 'schnell läuft']), richtig, tipp: 'Lies alles zusammen laut. Was klingt richtig?', loesung: lob, lob })
    return {
      art: `s${s}`, frage: 'Welche Partikel gehört in welchen Korb? Sortiere die Karten.', weg: `${sorten.map((x) => `${SORTE[x].name}: ${l(x)}`).join(' – ')}.`,
      spiel: { art: 'sKoerbe', ...korb, karten: w.map((x) => x.t.toUpperCase()), richtig: w.map((x) => sorten.indexOf(x.x)), tipp: '' } as SpracheSpiel, hinweise,
      schritte: () => [
        weiter(praep, nomen, `«${praep} ${nomen}»: Das Wort gehört zu einem Nomen. Es ist eine Präposition.`),
        weiter(kl[0], 'die Sonne scheint', `«${kl[0]} die Sonne scheint»: Danach kommt ein ganzer Satzteil. Es ist eine Konjunktion.`),
        ...(a ? [((): ErkKarte => { const [t, r] = al[0].split('|'), lob = `«${t}» antwortet allein auf die Frage «${r}». Es ist ein Adverb.`; return { titel: `${t.toUpperCase()} prüfen`, auftrag: `Auf welche Frage antwortet «${t}»?`, bild: { art: 'bruecke', links: r, wort: t, rechts: '', gleitet: 'links' }, label: '', art: 'wahl', wahl: ['Wann?', 'Wo?', 'Wie oft?'], richtig: r, tipp: 'Stelle die Frage und antworte mit dem Wort.', loesung: lob, lob } })()] : []),
      ],
    }
  })
}
