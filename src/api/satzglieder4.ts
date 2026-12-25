/* Satzglieder, Level 4: Adverbiale der Zeit, des Ortes, der Art und des Grundes. Schreibweise der Sätze: siehe satzgliederSatz.ts */
import type { Schwierigkeit } from './types'
import type { ErkKarte } from './erklaerungKarte'
import { wortSchluessel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { liesSatz, type AdvFrage, type Satz } from './satzgliederSatz'
import { bild, offen, praedikatKarte, stelle } from './satzglieder3'

/** Farbe der Adverbiale (WORTFARBEN) */
const ADV = 24
type Sinn = 'Zeit' | 'Ort' | 'Art' | 'Grund'
const SINNE: Sinn[] = ['Zeit', 'Ort', 'Art', 'Grund']
const FRAGE: Record<AdvFrage, string> = { z: 'Wann', l: 'Wie lange', o: 'Wo', h: 'Wohin', a: 'Wie', g: 'Warum' }
const SINN: Record<AdvFrage, Sinn> = { z: 'Zeit', l: 'Zeit', o: 'Ort', h: 'Ort', a: 'Art', g: 'Grund' }
/** ein Adverbiale … */
const DES: Record<Sinn, string> = { Zeit: 'der Zeit', Ort: 'des Ortes', Art: 'der Art', Grund: 'des Grundes' }
const VIER = ['z', 'o', 'a', 'g'] as const
const VIER_FRAGEN = VIER.map((f) => `${FRAGE[f]}?`)
const NAME = { 21: 'Subjekt', 22: 'Akkusativobjekt', 23: 'Dativobjekt', 24: 'Adverbiale' } as const
type Glied = keyof typeof NAME
const gliedVon = (s: Satz, nr: number): Glied => (nr === s.subjekt ? 21 : nr === s.akk ? 22 : nr === s.dat ? 23 : ADV)
/** Das Fragewort zu diesem Satzglied */
const wortZu = (s: Satz, nr: number) => (s.adv[nr] ? FRAGE[s.adv[nr]] : { 21: 'Wer oder was', 22: 'Wen oder was', 23: 'Wem', 24: '' }[gliedVon(s, nr)])
/** Reihenfolge in der Frage: Verb, Subjekt, der Rest, zweiter Verbteil */
const frageFolge = (s: Satz, nr: number) => [s.verb[0], ...(nr === s.subjekt ? [] : [s.subjekt]), ...s.glieder.filter((i) => i !== s.subjekt && i !== nr), ...s.verb.slice(1)]
const frageSatz = (s: Satz, nr: number, wort = wortZu(s, nr)) => `${wort} ${frageFolge(s, nr).map((i) => s.teile[i]).join(' ')}?`
const advNr = (s: Satz) => Object.keys(s.adv).map(Number)
/** Unter jedem Adverbiale steht, was es sagt: Zeit, Ort, Art oder Grund */
const farben = (s: Satz, nrn: number[]) => ({ namen: Object.fromEntries(nrn.map((n) => [n, gliedVon(s, n)])), schilder: Object.fromEntries(nrn.filter((n) => s.adv[n]).map((n) => [n, SINN[s.adv[n]!]])) })

/* ---------- 1. Welche Frage passt? ---------- */
const FRAGEN = [`
<wir|*essen|@zam Mittag
<Opa|*schläft|@oim Garten
<die Schnecke|*kriecht|@alangsam
<das Spiel|*fällt|@gwegen des Regens|*aus
<der Film|*beginnt|@zum acht Uhr
<die Katze|*sitzt|@oauf dem Dach
<der Löwe|*brüllt|@alaut
<die Schule|*schliesst|@gwegen der Hitze
<die Ferien|*beginnen|@zim Juli
<der Schatz|*liegt|@ounter dem Baum
<das Kind|*malt|@asorgfältig
<der Flug|*verspätet sich|@gwegen des Nebels
<Mia|*badet|@zjeden Samstag
<der Clown|*steht|@oneben dem Zelt
<der Dieb|*flüstert|@aleise
<die Strasse|*ist|@gwegen der Baustelle|*gesperrt
<der Mond|*scheint|@zheute Nacht
<die Kühe|*stehen|@oim Stall
<der Koch|*arbeitet|@aschnell
<das Fest|*endet|@gwegen des Gewitters
<wir|*fahren|@zam Sonntag|*weg
<das Boot|*liegt|@oam Ufer
<der Junge|*antwortet|@ahöflich
<der Zug|*steht|@gwegen einer Panne|*still`, `
<Lea|*weint|@gvor Freude
<der Hund|*wartet|@ovor dem Haus
<Tim|*duscht|@zvor dem Essen
<Papa|*geht|@azu Fuss
<Nora|*bleibt|@ozu Hause
+die Eier|*färben|<wir|@zzu Ostern
<der Welpe|*zittert|@gvor Kälte
<Oma|*trifft|+uns|@obeim Bäcker
<die Vögel|*singen|@zbei Sonnenaufgang
<der Einbrecher|*schleicht|@aauf Zehenspitzen
<das Eichhörnchen|*wohnt|@oauf der Tanne
<die Eule|*jagt|@zin der Nacht
<Nico|*lernt|@oin der Bibliothek
<Sara|*verlässt|+das Haus|@ain Eile
<die Katze|*öffnet|+die Schachtel|@gaus Neugier
<der Esel|*schreit|@gvor Hunger
<der Bäcker|*singt|@amit Vergnügen
<der Trainer|*lobt|+das Team|@znach dem Spiel
<Ben|*löst|+das Rätsel|@aohne Hilfe
<der Junge|*versteckt sich|@gaus Angst
<die Lehrerin|*spricht|@amit leiser Stimme
<der Fischer|*sitzt|@oam Fluss
<die Laternen|*leuchten|@zam Abend
<Ali|*gähnt|@gaus Langeweile`]
/** Schwer: Karten ohne Satz. Jede Liste enthält 24 Adverbiale, die nur zu einer Frage passen */
const KARTEN: Record<Sinn, string[]> = {
  Zeit: 'am Montag|im Winter|um Mitternacht|nach dem Essen|vor den Ferien|gestern|heute Morgen|jeden Tag|in der Nacht|nächste Woche|bald|im August|am Nachmittag|vor einer Stunde|an Weihnachten|früher|übermorgen|in zwei Tagen|während der Pause|um halb neun|am Wochenende|bei Sonnenaufgang|im letzten Sommer|morgen Abend'.split('|'),
  Ort: 'im Wald|auf dem Berg|unter dem Bett|neben der Tür|hinter dem Haus|am Fluss|in der Küche|nach Basel|zum Bahnhof|auf der Brücke|beim Zahnarzt|draussen|im Keller|ans Meer|zwischen den Bäumen|über den Wolken|im Stall|nach Hause|in Bern|am See|auf dem Pausenplatz|ins Kino|neben dem Brunnen|vor dem Schloss'.split('|'),
  Art: 'sehr langsam|laut|ganz leise|vorsichtig|mit Vergnügen|gerne|barfuss|zu Fuss|blitzschnell|mit lauter Stimme|mutig|sorgfältig|heimlich|auf Zehenspitzen|höflich|ohne Fehler|freundlich|mühsam|hastig|gemeinsam|mit grosser Mühe|gründlich|fröhlich|ohne Hilfe'.split('|'),
  Grund: 'wegen des Regens|aus Angst|vor Freude|wegen der Hitze|aus Neugier|vor Kälte|wegen des Lärms|vor Hunger|aus Langeweile|wegen der Baustelle|vor Müdigkeit|aus Mitleid|wegen einer Panne|vor Schmerz|aus Liebe|wegen des Staus|vor Wut|aus Eifersucht|wegen des Nebels|vor Schreck|aus Dankbarkeit|wegen der Kälte|vor Aufregung|wegen eines Unfalls'.split('|'),
}
const FRAGEN_HINWEISE: Roh['hinweise'] = ['Stelle die Frage und gib das Adverbiale als Antwort. Klingt es richtig?', '«Wann?» fragt nach der Zeit, «Wo?» und «Wohin?» nach dem Ort, «Wie?» nach der Art, «Warum?» nach dem Grund.', 'Ein Beispiel: «Die Tür knarrt vor Alter.» Warum knarrt sie? Vor Alter. Das ist der Grund.']
/** Tipp zu einer Frage, die nicht passt. Er nennt die richtige nicht */
const frageTipp = (f: AdvFrage, t: string) => ({
  Zeit: `«Wann?» fragt nach der Zeit. Sagt «${t}», wann etwas passiert?`,
  Ort: `«Wo?» fragt nach einem Ort. Ist «${t}» ein Ort?`,
  Art: `«Wie?» fragt nach der Art. Darauf passt zum Beispiel «eifrig». Sagt «${t}» so etwas?`,
  Grund: `«Warum?» fragt nach dem Grund. Ist «${t}» ein Grund?`,
})[SINN[f]]
/** Was sagt das Adverbiale? */
const sinnKarte = (s: Satz, nr: number): ErkKarte => {
  const t = s.teile[nr], f = s.adv[nr]!, sinn = SINN[f]
  return wahlKarte(`«${t}»`, `Was sagt «${t}»?`, bild(s, { verb: true }, { verb: true, ...farben(s, [nr]) }), SINNE, sinn, `Du fragst «${FRAGE[f]}?». Wonach fragst du damit?`, `«${t}» ist ein Adverbiale ${DES[sinn]}.`)
}
const frage = (s: Schwierigkeit): Roh[] => {
  if (s === 3) return Array.from({ length: 24 }, (_, i): Roh => {
    const vier = SINNE.map((n, k) => KARTEN[n][(i * [1, 5, 7, 11][k] + [0, 2, 3, 4][k]) % 24]), lage = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 1, 0], [0, 3, 1, 2]][i % 4], karten = lage.map((k) => vier[k])
    return {
      art: 'q3', frage: 'Was sagen die vier Adverbiale? Ordne sie zu.', weg: SINNE.map((n, k) => `${n}: ${vier[k]}.`).join(' '),
      spiel: { art: 'sKoerbe', koerbe: [...SINNE], karten, richtig: lage, tipp: 'Stelle zu jeder Karte eine Frage.', fragen: VIER_FRAGEN.map((f) => `Passt die Frage «${f}» dazu?`) },
      hinweise: FRAGEN_HINWEISE,
      schritte: () => vier.map((t, k) => wahlKarte(`«${t}»`, `Was sagt «${t}»?`, { art: 'umdrehen', vorn: t, hinten: SINNE[k], wortart: ADV }, SINNE, SINNE[k], 'Frage mit «Wann?», «Wo?», «Wohin?», «Wie?» und «Warum?». Worauf ist das die Antwort?', `«${t}» ist ein Adverbiale ${DES[SINNE[k]]}.`)),
    }
  })
  return zeilen(FRAGEN[s - 1]).map(liesSatz).map((x): Roh => {
    const nr = advNr(x)[0], f = x.adv[nr]!, t = x.teile[nr], ganz = frageSatz(x, nr)
    return {
      art: `q${s}`, frage: `«${x.text}» Welche Frage passt zu «${t}»?`, weg: `${ganz} ${gross(t)}. Das ist ein Adverbiale ${DES[SINN[f]]}.`,
      wahl: [f, ...VIER.filter((g) => g !== f)].map((g) => ({ text: `${FRAGE[g]}?`, feedback: g === f ? '' : frageTipp(g, t) })),
      hinweise: FRAGEN_HINWEISE,
      schritte: () => [wahlKarte('Die Frage', `«${t}» ist die Antwort. Wie heisst die Frage?`, bild(x, {}, { folge: [...frageFolge(x, nr), nr], verb: true, frage: true, fragewort: FRAGE[f], antwort: true }), VIER_FRAGEN, `${FRAGE[f]}?`, 'Stelle jede Frage mit dem Prädikat und sprich laut.', `«${ganz}» «${gross(t)}.»`), sinnKarte(x, nr)],
    }
  })
}

/* ---------- 2. Adverbiale antippen ---------- */
/** Mittel: Nach dem «#» steht der Buchstabe des gesuchten Adverbiales */
const FINDEN = [`
<Opa|*schläft|@oim Garten
@zam Dienstag|*besucht|<Mia|+ihre Tante
<der Koch|*rührt|+den Teig|@avorsichtig
@gaus Neugier|*öffnet|<Tim|+den Koffer
<das Mädchen|*sucht|@oim Keller|+eine Kerze
<die Klasse|*schreibt|@zmorgen|+einen Test
<der Papagei|*wiederholt|@afrech|+jedes Wort
<der Lehrer|*schliesst|@gwegen des Lärms|+das Fenster
@hnach Bern|*fährt|<unser Nachbar
@zum Mitternacht|*schlägt|<die Glocke
<Nora|*trägt|@amit grosser Mühe|+die Kiste
@gvor Freude|*umarmt|<Lea|+den Torwart
<der Bär|*fängt|@oam Fluss|+einen Lachs
<Papa|*kauft|@znach der Arbeit|+frisches Brot
@aganz leise|*schliesst|<Mama|+die Tür
<der Hund|*bellt|@gaus Angst
@oauf dem Dach|*baut|<der Storch|+sein Nest
@zim Herbst|*ernten|<wir|+die Äpfel
<Ben|*beantwortet|@aohne Fehler|+alle Fragen
<der Pilot|*verschiebt|@gwegen des Nebels|+den Start
<die Katze|*springt|@hauf den Tisch
<der Zirkus|*zeigt|@zheute Abend|+seine Tiere
<der Junge|*isst|@ahastig|+eine Banane
@gwegen der Kälte|*trägt|<Sara|+zwei Pullover`, `
@gwegen des Schnees|*schliesst|<die Schule|@zheute#g
@zam Morgen|*sucht|<Papa|@oim Keller|+seine Schuhe#o
<Mia|*malt|@zin der Pause|@asorgfältig|+ein Pferd#a
@zgestern|*schwieg|<Tim|@gaus Angst#z
@oim Zoo|*füttert|<der Wärter|@zum zehn Uhr|+die Affen#z
<der Räuber|*schleicht|@aleise|@hin die Küche#h
@gvor Schreck|*springt|<die Katze|@hauf den Schrank#g
<der Bus|*fährt|@zam Sonntag|@alangsam#a
<wir|*wandern|@znächste Woche|@hauf den Gipfel#h
@gaus Hunger|*frisst|<der Hund|@agierig|+den Knochen#g
@anervös|*wartet|<der Schauspieler|@ohinter dem Vorhang#a
@oam Bahnhof|*trifft|<Lea|@zam Freitag|+ihre Cousine#o
<die Kinder|*lachen|@avergnügt|@oauf dem Spielplatz#o
@gwegen der Hitze|*trinkt|<Nico|@zheute|+viel Wasser#g
@zin der Nacht|*heult|<der Wolf|@alaut#z
<der Gärtner|*pflanzt|@zim Frühling|@ohinter dem Haus|+Tulpen#z
@aohne Pause|*arbeitet|<der Bauer|@oauf dem Feld#a
@hins Dorf|*reitet|<der König|@gaus Neugier#g
<Emma|*läuft|@zmorgen|@hzum Bahnhof#h
@ovor dem Kino|*singt|<ein Mann|@afröhlich#a
@gwegen des Unfalls|*steht|<der Zug|@ovor dem Tunnel#o
@znach dem Training|*isst|<Ali|@ozu Hause|+eine Pizza#z
<Oma|*erzählt|@zam Abend|@amit leiser Stimme|+ein Märchen#a
@gvor Freude|*tanzt|<das Mädchen|@oim Zimmer#g`, `
@zam Samstag|*rannte|<Mia|@aschnell|@hnach Hause
@gwegen des Regens|*spielen|<die Kinder|@zheute|@oim Keller
<der Dieb|*klettert|@zin der Nacht|@alautlos|@hüber die Mauer
@zim Winter|*schläft|<der Igel|@ounter dem Laub
<Papa|*kocht|@zam Sonntag|@amit Vergnügen|+eine Suppe
@gaus Angst|*versteckt|<das Kind|+sein Zeugnis|@ounter dem Bett
@zheute Morgen|*fuhr|<der Zug|@alangsam|@hin den Tunnel
<die Eule|*sitzt|@zjede Nacht|@oauf dem Kirchturm
@oauf dem Markt|*verkauft|<die Bäuerin|@zam Mittwoch|+frische Eier
@avorsichtig|*trägt|<Lea|+den Vogel|@hzum Tierarzt
@gvor Kälte|*zittert|<der Hund|@zam Abend|@ovor der Tür
<wir|*reisen|@zim Sommer|@hans Meer
@znach dem Konzert|*klatschte|<das Publikum|@gvor Freude
<der Ritter|*kämpft|@amutig|@oim Wald
@gwegen der Hitze|*trainiert|<das Team|@zam Abend
<die Affen|*klettern|@aflink|@hauf den Baum
@zum acht Uhr|*bringt|<der Pöstler|@azu Fuss|+die Briefe
@oin der Bibliothek|*liest|<Nora|@aganz still|+ihr Buch
<der Bär|*schwimmt|@zam Morgen|@agemütlich|@hans Ufer
@gaus Neugier|*blickt|<Tim|@aheimlich|@hin die Schachtel
@zgestern|*fand|<Ben|@ohinter dem Schulhaus|+eine Münze
<der Clown|*stolpert|@zjeden Abend|@aungeschickt|@hin die Torte
@gwegen einer Panne|*wartet|<der Bus|@oam Dorfplatz
@zim Herbst|*fliegen|<die Schwalben|@agemeinsam|@hnach Afrika`]
const ALLE = '«Wann?», «Wo?», «Wohin?», «Wie?» oder «Warum?»'
const FINDEN_HINWEISE: Roh['hinweise'] = ['Suche zuerst das Prädikat und das Subjekt. Was bleibt übrig?', 'Frage mit «Wann?», «Wo?», «Wohin?», «Wie?» und «Warum?». Jede Antwort ist ein Adverbiale.', 'Ein Beispiel: «Neulich pfiff Onkel Max schrill im Bad.» Wann? Neulich. Wie? Schrill. Wo? Im Bad.']
/** Das Kind sucht die Antwort im Satz. Schon Gefundenes bleibt farbig */
function antwortKarte(s: Satz, nr: number, schon: number[]): ErkKarte {
  const t = s.teile[nr], f = s.adv[nr]!, andere = s.glieder.filter((i) => i !== nr && !schon.includes(i))
  const da = andere.length < 2 ? s.glieder.filter((i) => i !== nr) : andere
  return wahlKarte(`Das Adverbiale ${DES[SINN[f]]}`, frageSatz(s, nr), bild(s, { verb: true, ...farben(s, schon) }, { verb: true, ...farben(s, [...schon, nr]) }), [t, ...da.slice(0, 2).map((i) => s.teile[i])].sort(), t, 'Setze jede Antwort in die Frage ein. Was ergibt Sinn?', `«${t}» ist ein Adverbiale ${DES[SINN[f]]}.`)
}
const finden = (s: Schwierigkeit): Roh[] => zeilen(FINDEN[s - 1]).map(liesSatz).map((x): Roh => {
  const alle = advNr(x), gesucht = s === 2 ? alle.filter((n) => x.adv[n] === x.tipp) : alle, sinn = SINN[x.adv[gesucht[0]]!], wort = FRAGE[x.adv[gesucht[0]]!]
  const tipp = (k: number) => {
    if (x.verb.includes(k)) return `«${stelle(x, k)}» ist das Prädikat. Stelle damit Fragen: ${s === 3 ? 'Wann …? Wie …?' : `${wort} …?`}`
    if (x.adv[k]) return `«${stelle(x, k)}» passt zur Frage «${FRAGE[x.adv[k]]}?». ${sinn === 'Ort' ? 'Beim Ort' : sinn === 'Grund' ? 'Beim Grund' : `Bei der ${sinn}`} fragst du «${wort}?».`
    return `«${stelle(x, k)}» passt zur Frage «${wortZu(x, k)}?». Adverbiale antworten auf ${ALLE}.`
  }
  const teil = x.teile.flatMap((t, i) => t.split(' ').map(() => i))
  return {
    art: `t${s}`, frage: s === 3 ? 'Tippe alle Adverbiale an.' : `Tippe das Adverbiale ${DES[sinn]} an.`,
    weg: gesucht.map((n) => `${FRAGE[x.adv[n]!]}? ${gross(x.teile[n])}.`).join(' '),
    spiel: { art: 'sSatz', woerter: x.text.split(' '), farben: [ADV], richtig: teil.map((k) => (gesucht.includes(k) ? String(ADV) : '')), fallen: teil.map((k) => (gesucht.includes(k) ? '' : tipp(k))), fehlt: s === 3 ? 'Das stimmt, aber es fehlt noch etwas. Frage mit «Wann?», «Wo?», «Wohin?», «Wie?» und «Warum?».' : 'Das stimmt, aber es fehlt noch etwas. Tippe alle Wörter an, die zusammenbleiben.' },
    hinweise: FINDEN_HINWEISE, schritte: () => [praedikatKarte(x), ...gesucht.map((n, i) => antwortKarte(x, n, gesucht.slice(0, i)))],
  }
})

/* ---------- 3. Adverbiale einsetzen ---------- */
/** Satz | gefragt | Zeit | Ort | Art | Grund. Alle vier passen in die Lücke */
const EINSETZEN = `
Das Kind spielt □.|o|am Abend|im Sand|leise|wegen der Hitze
Der Hund bellt □.|g|in der Nacht|vor der Tür|laut|aus Angst
Die Gruppe wandert □.|z|am Sonntag|im Wald|gemütlich|aus Freude
Der Chor singt □.|a|um acht Uhr|in der Kirche|fröhlich|aus Dankbarkeit
Lea lacht □.|g|jeden Tag|auf dem Pausenplatz|laut|vor Freude
Der Bus wartet □.|o|am Mittag|am Bahnhof|still|wegen des Staus
Tim schläft □.|a|am Nachmittag|im Zelt|tief|vor Müdigkeit
Die Vögel zwitschern □.|z|am Morgen|auf dem Baum|munter|aus Freude
Der Junge zittert □.|g|am Abend|auf dem Eis|heftig|vor Kälte
Oma tanzt □.|o|am Samstag|in der Küche|wild|vor Freude
Der Zug hält □.|z|um zehn Uhr|in Olten|plötzlich|wegen einer Panne
Das Mädchen schreibt □.|a|heute|am Pult|sauber|aus Langeweile
Der Bär brummt □.|o|im Winter|in der Höhle|zufrieden|vor Hunger
Die Kinder rennen □.|a|in der Pause|auf der Wiese|schnell|vor Aufregung
Das Baby weint □.|g|in der Nacht|im Wagen|leise|vor Hunger
Der Maler arbeitet □.|z|am Freitag|im Treppenhaus|gründlich|wegen des Geldes
Nora flüstert □.|a|nach dem Film|im Gang|heiser|aus Rücksicht
Der Kater miaut □.|o|am Morgen|unter dem Bett|kläglich|vor Hunger
Die Mannschaft jubelt □.|z|nach dem Spiel|auf dem Rasen|laut|vor Freude
Der Fahrer bremst □.|g|am Abend|vor der Brücke|stark|wegen eines Rehs
Das Pferd wiehert □.|a|um Mitternacht|im Stall|nervös|aus Angst
Die Klasse übt □.|o|am Montag|in der Turnhalle|fleissig|wegen des Turniers
Der Wind heult □.|z|in der Nacht|um das Haus|laut|wegen des Sturms
Die Katze faucht □.|g|am Abend|im Keller|böse|aus Angst`
/** Satz | die zwei gefragten (in dieser Reihenfolge) | Zeit | Ort | Art | Grund */
const ZWEI = `
Der Zug fährt □ □.|zh|um acht Uhr|nach Basel|pünktlich|wegen des Schnees
Die Familie wandert □ □.|zo|am Sonntag|im Wald|gemütlich|wegen des Wetters
Der Hund bellt □ □.|za|in der Nacht|vor dem Haus|laut|aus Angst
Mia rennt □ □.|ah|heute|zum Bahnhof|schnell|aus Angst
Das Team trainiert □ □.|go|am Dienstag|in der Halle|hart|wegen des Regens
Die Kinder singen □ □.|zg|am Morgen|auf der Bühne|fröhlich|vor Freude
Der Dieb schleicht □ □.|zh|um Mitternacht|in den Keller|leise|aus Hunger
Oma arbeitet □ □.|zo|am Nachmittag|im Garten|fleissig|aus Freude
Der Chor probt □ □.|za|jeden Montag|in der Kirche|ernst|wegen des Konzerts
Das Reh springt □ □.|ah|am Abend|über den Bach|elegant|vor Schreck
Die Klasse isst □ □.|go|am Mittag|im Keller|schweigend|wegen der Hitze
Die Katze zittert □ □.|zg|am Morgen|unter dem Sofa|heftig|vor Angst
Papa fährt □ □.|zh|morgen|nach Luzern|vorsichtig|wegen eines Termins
Die Affen schlafen □ □.|zo|in der Nacht|auf dem Baum|ruhig|wegen der Hitze
Der Clown lacht □ □.|za|am Abend|im Zelt|schallend|vor Freude
Der Ritter reitet □ □.|ah|am Morgen|ins Dorf|langsam|aus Neugier
Der Bus wartet □ □.|go|am Freitag|am Dorfplatz|still|wegen eines Unfalls
Das Publikum klatscht □ □.|zg|nach der Vorstellung|im Saal|laut|aus Dankbarkeit
Nico klettert □ □.|zh|nach der Schule|auf den Baum|geschickt|aus Langeweile
Die Enten schwimmen □ □.|zo|im Frühling|auf dem See|gemütlich|vor Freude
Der Koch arbeitet □ □.|za|am Wochenende|in der Küche|schnell|wegen der Gäste
Das Schiff gleitet □ □.|ah|am Abend|in den Hafen|lautlos|wegen des Nebels
Der Wanderer rastet □ □.|go|am Mittag|unter einer Tanne|schweigend|vor Müdigkeit
Die Wölfe heulen □ □.|zg|in der Nacht|auf dem Hügel|laut|vor Hunger`
/** Der Grund als Satz | mit «wegen» | Lösung | zweite Form | Grundform | Verb, zu dem das Nomen gehört */
const WEGEN = `
Es regnet. Darum bleiben wir zu Hause.|Wegen des □ bleiben wir zu Hause.|Regens||Regen|regnet
Es schneit. Darum fährt der Bus langsam.|Wegen des □ fährt der Bus langsam.|Schnees||Schnee|schneit
Es stürmt. Darum bleibt das Schiff im Hafen.|Wegen des □ bleibt das Schiff im Hafen.|Sturms|Sturmes|Sturm|stürmt
Der Nebel ist dicht. Darum landet das Flugzeug später.|Wegen des □ landet das Flugzeug später.|Nebels||Nebel|
Der Lärm ist gross. Darum schliesst Mia das Fenster.|Wegen des □ schliesst Mia das Fenster.|Lärms||Lärm|
Auf der Strasse ist Stau. Darum kommt Papa spät.|Wegen des □ kommt Papa spät.|Staus||Stau|
Der Wind ist stark. Darum fliegt der Hut weg.|Wegen des □ fliegt der Hut weg.|Winds|Windes|Wind|
Ein Unfall ist passiert. Darum steht der Zug still.|Wegen des □ steht der Zug still.|Unfalls|Unfalles|Unfall|
Das Gewitter kommt näher. Darum endet das Spiel.|Wegen des □ endet das Spiel.|Gewitters||Gewitter|
Heute ist ein Fest. Darum ist die Strasse gesperrt.|Wegen des □ ist die Strasse gesperrt.|Fests|Festes|Fest|
Das Feuer brennt. Darum fliehen die Tiere.|Wegen des □ fliehen die Tiere.|Feuers||Feuer|
Der Hund ist krank. Darum bleibt Lea zu Hause.|Wegen des □ bleibt Lea zu Hause.|Hundes|Hunds|Hund|
Das Baby schläft. Darum flüstern alle.|Wegen des □ flüstern alle.|Babys||Baby|
Auf dem See liegt Eis. Darum bleibt das Boot am Ufer.|Wegen des □ bleibt das Boot am Ufer.|Eises||Eis|
Der Rauch ist dicht. Darum husten die Leute.|Wegen des □ husten die Leute.|Rauchs|Rauches|Rauch|
Tim hat Fieber. Darum liegt er im Bett.|Wegen des □ liegt er im Bett.|Fiebers||Fieber|
Am Abend ist ein Konzert. Darum übt der Chor.|Wegen des □ übt der Chor.|Konzerts|Konzertes|Konzert|
Der Frost ist hart. Darum erfrieren die Blumen.|Wegen des □ erfrieren die Blumen.|Frosts|Frostes|Frost|
Das Wetter ist schön. Darum essen wir draussen.|Wegen des □ essen wir draussen.|Wetters||Wetter|
Der Test ist schwierig. Darum lernt Nora viel.|Wegen des □ lernt Nora viel.|Tests|Testes|Test|
Der Preis ist hoch. Darum kauft Ben nichts.|Wegen des □ kauft Ben nichts.|Preises||Preis|
Der Geruch ist stark. Darum öffnet Opa die Tür.|Wegen des □ öffnet Opa die Tür.|Geruchs|Geruches|Geruch|
Der Tiger ist los. Darum rennen alle weg.|Wegen des □ rennen alle weg.|Tigers||Tiger|
Der Film ist spannend. Darum bleibt Ali wach.|Wegen des □ bleibt Ali wach.|Films|Filmes|Film|`
const EINSETZEN_HINWEISE: Roh['hinweise'] = ['Lies zuerst, wonach gefragt ist. Was soll das Adverbiale sagen?', 'Stelle die Frage aus der Aufgabe und prüfe jede Karte als Antwort.', 'Ein Beispiel: «Die Uhr tickt …» Frage «Wo?»: im Flur. Frage «Wie?»: regelmässig.']
const WEGEN_HINWEISE: Roh['hinweise'] = ['Lies den ersten Satz. Was ist der Grund?', 'Nach «wegen» steht hier der Genitiv. Frage: Wessen?', 'Ein Beispiel: «Der Vulkan raucht. Darum fliehen alle.» «Wegen des Vulkans fliehen alle.»']
/** Die Karte gleitet in die Lücke und bekommt ihren Namen */
const einsatzKarte = (titel: string, vor: string, nach: string, f: AdvFrage, wahl: string[], gut: string): ErkKarte =>
  wahlKarte(titel, `Welches Adverbiale antwortet auf «${FRAGE[f]}?»?`, { art: 'wortprobe', wort: gut, satz: [vor, nach], form: gut, wortart: ADV, raten: true, schild: `Adverbiale ${DES[SINN[f]]}` }, wahl, gut, `Stelle bei jeder Karte die Frage «${FRAGE[f]}?».`, `«${gut}» ist ein Adverbiale ${DES[SINN[f]]}.`)
const sinnFrage = (f: AdvFrage, vor: string, nach: string): ErkKarte =>
  wahlKarte('Die Frage', `Wonach fragst du mit «${FRAGE[f]}?»?`, { art: 'wortprobe', still: true, wort: '', satz: [vor, nach], form: `${FRAGE[f]}?`, wortart: null }, SINNE, SINN[f], `Denke an eine Antwort auf «${FRAGE[f]}?». Was sagt sie dir?`, `«${FRAGE[f]}?» fragt nach ${{ Zeit: 'der Zeit', Ort: 'dem Ort', Art: 'der Art', Grund: 'dem Grund' }[SINN[f]]}.`)
/** Zeit, Ort, Art, Grund. Beim Ort gilt «Wohin?», wenn danach gefragt ist */
const alsFragen = (gefragt: string): AdvFrage[] => ['z', gefragt.includes('h') ? 'h' : 'o', 'a', 'g']
const einsetzen = (s: Schwierigkeit): Roh[] => {
  if (s === 1) return zeilen(EINSETZEN).map((z): Roh => {
    const [satz, f, ...vier] = z.split('|') as [string, AdvFrage, ...string[]], i = VIER.indexOf(f as 'z'), gut = vier[i], vor = satz.replace(' □.', '')
    return {
      art: 'l1', frage: `«${offen(satz)}» Welches Adverbiale antwortet auf «${FRAGE[f]}?»?`, weg: `«${satz.replace('□', gut)}» «${gut}» ist ein Adverbiale ${DES[SINN[f]]}.`,
      wahl: [gut, ...vier.filter((t) => t !== gut)].map((t) => ({ text: t, feedback: t === gut ? '' : `«${t}» passt zur Frage «${FRAGE[VIER[vier.indexOf(t)]]}?». Gefragt ist «${FRAGE[f]}?».` })),
      hinweise: EINSETZEN_HINWEISE, schritte: () => [sinnFrage(f, vor, '.'), einsatzKarte('Das Adverbiale', vor, '.', f, [gut, ...vier.filter((t) => t !== gut).slice(0, 2)].sort(), gut)],
    }
  })
  if (s === 2) return zeilen(ZWEI).map((z, n): Roh => {
    const [satz, gefragt, ...vier] = z.split('|'), fragen = alsFragen(gefragt), zwei = [...gefragt].map((f) => fragen.indexOf(f as AdvFrage)), lage = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 1, 0], [0, 3, 1, 2]][n % 4]
    const vor = satz.replace(' □ □.', ''), [a, b] = zwei, namen = zwei.map((k) => DES[SINN[fragen[k]]]), nicht = (k: number) => vier.filter((_, j) => j !== k)
    return {
      art: 'l2', frage: `Setze zuerst ein Adverbiale ${namen[0]} ein, dann ein Adverbiale ${namen[1]}.`, weg: `«${satz.replace('□', vier[a]).replace('□', vier[b])}»`,
      spiel: {
        art: 'sPlan', plan: [0, 0], arten: [0, 0, 0, 0], satz, karten: lage.map((k) => vier[k]), loesungen: [zwei.map((k) => lage.indexOf(k))],
        fallen: lage.map((k) => (zwei.includes(k) ? '' : `«${vier[k]}» passt zur Frage «${FRAGE[fragen[k]]}?». Gefragt sind «${FRAGE[fragen[a]]}?» und «${FRAGE[fragen[b]]}?».`)),
        feldTipps: zwei.map((k, i) => `Beide Karten stimmen, aber die Reihenfolge noch nicht. In der ${i ? 'zweiten' : 'ersten'} Lücke fragst du «${FRAGE[fragen[k]]}?».`),
      },
      hinweise: EINSETZEN_HINWEISE,
      schritte: () => [einsatzKarte('Die erste Lücke', vor, '…', fragen[a], [vier[a], ...nicht(a).slice(0, 2)].sort(), vier[a]), einsatzKarte('Die zweite Lücke', `${vor} ${vier[a]}`, '.', fragen[b], [vier[b], ...vier.filter((_, j) => j !== a && j !== b)].sort(), vier[b])],
    }
  })
  return zeilen(WEGEN).map((z): Roh => {
    const [alt, neu, gut, auch, grund, verb] = z.split('|'), [vor, nach] = neu.split('□'), ganz = neu.replace('□', gut), schluss = 'Das Nomen stimmt. Achte auf «des». Wie endet das Nomen dann?'
    return {
      art: 'l3', frage: `«${alt}» Schreibe das fehlende Nomen in die Lücke.`, weg: `«${ganz}» «Wegen des ${gut}» ist ein Adverbiale des Grundes.`,
      spiel: {
        art: 'sFall', satz: neu, grund: [''], ohneGrund: true, richtig: [gut], mehr: [auch ? [auch] : []],
        verb: [Object.fromEntries([[grund, schluss], [`${grund}e`, schluss], [`${grund}en`, schluss], ...[gut, auch, grund].filter(Boolean).map((w) => [`des ${w}`, '«des» steht schon da. Schreibe nur das Nomen.'])].map(([w, t]) => [wortSchluessel(w), t]))],
        eigen: [verb ? `Gesucht ist das Nomen zu «es ${verb}». Es passt zu «des».` : 'Das Nomen steht im ersten Satz. Es nennt den Grund.'],
      },
      hinweise: WEGEN_HINWEISE,
      schritte: () => [
        wahlKarte('Die Frage', 'Welche Frage passt zur Lücke?', { art: 'wortprobe', still: true, wort: '', satz: ['', nach.trim()], form: 'Wegen des …', wortart: null }, VIER_FRAGEN, 'Warum?', `Lies zuerst: «${alt}» Was verbindet die zwei Sätze?`, 'Mit «wegen» nennst du den Grund. Du fragst «Warum?».'),
        wahlKarte('Die Form', `Wie heisst das Nomen nach «${vor.trim()}»?`, { art: 'umdrehen', satz: [vor.trim(), nach.trim()], vorn: grund, hinten: gut, wortart: ADV }, [grund, gut], gut, 'Sprich beides laut mit «des» davor. Im Genitiv endet das Nomen hier anders.', `«Wegen des ${gut}» ist ein Adverbiale des Grundes.`)],
    }
  })
}

/* ---------- 4. Objekt oder Adverbiale? ---------- */
/** Nach dem «#» steht die Nummer des Teils, nach dem gefragt wird */
const OBJEKT = [`
<ich|*esse|@zam Abend#2
<der Hund|*folgt|~dem Jäger#2
<Mia|*wartet|@oim Garten#2
<Tim|*isst|+den Apfel#2
<der Bus|*fährt|@hin den Tunnel#2
<wir|*danken|~der Lehrerin#2
<die Ziege|*frisst|+das Gras#2
<Opa|*lacht|@alaut#2
@zam Montag|*beginnt|<die Schule#2
<der Zug|*hält|@gwegen des Unfalls#2
<Papa|*hilft|~dem Nachbarn#2
<die Katze|*schläft|@oauf dem Sofa#2
<Lea|*öffnet|+die Tür#2
@oim Wald|*lebt|<ein Fuchs#0
<das Velo|*gehört|~meinem Bruder#2
<der Clown|*tanzt|@afröhlich#2
<Nora|*findet|+den Ring#2
<das Baby|*weint|@gvor Hunger#2
<der Film|*gefällt|~den Kindern#2
@zim Winter|*friert|<der See#0
<der Koch|*würzt|+die Suppe#2
<die Kinder|*rennen|@hzum See#2
@ounter dem Tisch|*sitzt|<die Maus#2
<der Bär|*schwimmt|@alangsam#2`, `
<er|*liest|@lden ganzen Tag#2
<er|*liest|+den ganzen Text#2
<Mia|*badet|@zjeden Samstag#2
<Mia|*badet|+den Hund#2
<Papa|*kocht|@leine Stunde#2
<Papa|*kocht|+eine Suppe#2
<wir|*wandern|@lden ganzen Morgen#2
<der Koch|*salzt|+den ganzen Braten#2
<Oma|*strickt|@zjeden Winter#2
<Oma|*strickt|+einen Schal#2
<Tim|*übt|@lzehn Minuten#2
<Tim|*übt|+drei Lieder#2
<die Kuh|*frisst|@lden ganzen Nachmittag#2
<die Kuh|*frisst|+das frische Gras#2
<Nora|*malt|@zletzten Sonntag#2
<Nora|*malt|+den alten Turm#2
<der Zug|*fährt|@ldrei Stunden#2
<der Junge|*zählt|+drei Schafe#2
<das Kind|*singt|@zjeden Morgen#2
<das Kind|*singt|+jedes Lied#2
<der Gärtner|*arbeitet|@zdiesen Freitag#2
<der Gärtner|*giesst|+diese Blume#2
<die Klasse|*rechnet|@leine halbe Stunde#2
<die Klasse|*schreibt|+einen langen Brief#2`]
/** Subjekt und Verb | der gesuchte Satz | drei andere. Abwechselnd ist das Akkusativobjekt und das Adverbiale gesucht */
const VERGLEICH = `
er liest|den ganzen Text|den ganzen Tag|jeden Abend|eine Stunde
sie isst|den ganzen Abend|den ganzen Kuchen|jede Birne|eine Suppe
Mia singt|ein Lied|einen Abend lang|jeden Tag|zehn Minuten
Tim zeichnet|jeden Sonntag|jeden Baum|den Mond|ein Schiff
Oma strickt|einen Schal|den ganzen Winter|jeden Abend|drei Stunden
wir üben|eine Stunde|ein Gedicht|den Tanz|drei Lieder
Papa kocht|jede Suppe|jeden Sonntag|den ganzen Morgen|eine halbe Stunde
der Junge schreibt|den ganzen Nachmittag|den ganzen Satz|einen Brief|jedes Wort
die Kuh frisst|das Gras|den ganzen Tag|jeden Morgen|zwei Stunden
Lea malt|letzten Samstag|einen Esel|den alten Turm|jede Blume
der Hund frisst|den Knochen|den ganzen Morgen|jede Nacht|fünf Minuten
Nora liest|jede Nacht|jedes Buch|den ganzen Brief|eine Geschichte
das Kind trinkt|den ganzen Sirup|den ganzen Abend|jeden Morgen|eine Minute lang
Opa backt|den ganzen Morgen|den ganzen Teig|ein Brot|jede Torte
die Klasse rechnet|jede Aufgabe|jeden Montag|den ganzen Morgen|eine Stunde
der Koch putzt|drei Stunden|drei Pfannen|den Herd|jedes Messer
Ben spielt|ein Kartenspiel|eine Stunde|jeden Abend|den ganzen Sonntag
die Frau näht|jeden Winter|jeden Knopf|einen Rock|den langen Mantel
der Chor singt|das ganze Lied|die ganze Nacht|jeden Freitag|zwei Stunden
Ali putzt|den ganzen Samstag|den ganzen Boden|jedes Fenster|sein Velo
der Bauer mäht|die Wiese|die ganze Woche|jeden Sommer|einen Tag
Emma übt|zwanzig Minuten|zwanzig Wörter|den Kopfstand|einen Trick
der Affe isst|zwei Bananen|zwei Stunden|jeden Morgen|den ganzen Tag
Nico zählt|die ganze Nacht|die ganze Herde|jeden Stern|seine Murmeln`
const OBJEKT_HINWEISE: Roh['hinweise'] = ['Achte nicht nur auf den Artikel. Welche Frage passt wirklich?', 'Ein Objekt antwortet auf «Wen oder was?» oder «Wem?». Ein Adverbiale antwortet auf «Wann?», «Wie lange?», «Wo?», «Wohin?», «Wie?» oder «Warum?».', 'Ein Beispiel: «Sie pfeift eine Melodie.» Was pfeift sie? Eine Melodie, also ein Objekt. «Sie pfeift eine Minute.» Wie lange pfeift sie? Eine Minute, also ein Adverbiale.']
const namenTipp = (g: Glied, t: string) => (g === ADV ? `Ein Adverbiale sagt, wann, wie lange, wo, wie oder warum etwas passiert. Sagt «${t}» das?` : `Nach dem ${NAME[g]} fragst du «${{ 21: 'Wer oder was', 22: 'Wen oder was', 23: 'Wem' }[g]}?». Passt «${t}» dazu? Sprich laut.`)
/** Zwei Karten: Welche Frage passt? Welches Satzglied ist es? */
function vergleichKarten(s: Satz, nr: number): ErkKarte[] {
  const t = s.teile[nr], wort = wortZu(s, nr), g = gliedVon(s, nr), fragen = [...new Set([wort, 'Wen oder was', 'Wem', 'Wann'])].slice(0, 3).map((f) => `${f}?`).sort(), name = `${g === ADV ? 'ein' : 'das'} ${NAME[g]}`
  return [wahlKarte('Die Frage', `Welche Frage passt zu «${t}»?`, bild(s, { verb: true }, { folge: [...frageFolge(s, nr), nr], verb: true, frage: true, fragewort: wort, antwort: true }), fragen, `${wort}?`, 'Stelle jede Frage mit dem Prädikat und sprich laut.', `«${frageSatz(s, nr)}» «${gross(t)}.»`),
    wahlKarte('Das Satzglied', `Du fragst «${wort}?». Was ist «${t}»?`, bild(s, { verb: true }, { verb: true, namen: { [nr]: g } }), Object.values(NAME), NAME[g], '«Wer?», «Wen?» und «Wem?» gehören zu Subjekt und Objekten. Gehört deine Frage dazu?', `«${t}» ist ${name}${s.adv[nr] ? ` ${DES[SINN[s.adv[nr]]]}` : ''}.`)]
}
/** Zeitangaben im Akkusativ: Wann oder wie lange? */
const zeitFrage = (t: string): AdvFrage => (/^(jede|letzte)/.test(t) ? 'z' : 'l')
const objekt = (s: Schwierigkeit): Roh[] => {
  if (s < 3) return zeilen(OBJEKT[s - 1]).map(liesSatz).map((x): Roh => {
    const nr = Number(x.tipp), t = x.teile[nr], g = gliedVon(x, nr)
    return {
      art: `o${s}`, frage: `«${x.text}» Was ist «${t}»?`, weg: `${frageSatz(x, nr)} ${gross(t)}. Das ist ${g === ADV ? `ein Adverbiale ${DES[SINN[x.adv[nr]!]]}` : `das ${NAME[g]}`}.`,
      wahl: [g, ...([21, 22, 23, 24] as const).filter((n) => n !== g)].map((n) => ({ text: NAME[n], feedback: n === g ? '' : namenTipp(n, t) })),
      hinweise: OBJEKT_HINWEISE, schritte: () => vergleichKarten(x, nr),
    }
  })
  return zeilen(VERGLEICH).map((z, i): Roh => {
    const [anfang, ...vier] = z.split('|'), leer = anfang.lastIndexOf(' '), wer = anfang.slice(0, leer), verb = anfang.slice(leer + 1), objektGesucht = i % 2 === 0
    const satz = (k: number) => liesSatz(`<${wer}|*${verb}|${(k === 0) === objektGesucht ? '+' : `@${zeitFrage(vier[k])}`}${vier[k]}`), saetze = vier.map((_, k) => satz(k)), gut = saetze[0], was = `Wen oder was ${verb} ${wer}?`
    return {
      art: 'o3', frage: objektGesucht ? 'In welchem Satz steht ein Akkusativobjekt?' : 'In welchem Satz steht ein Adverbiale?', weg: `${frageSatz(gut, 2)} ${gross(vier[0])}. Das ist ein ${objektGesucht ? NAME[22] : `Adverbiale ${DES.Zeit}`}.`,
      wahl: saetze.map((x, k) => ({ text: x.text, feedback: k === 0 ? '' : objektGesucht ? `«${was}» Das steht in diesem Satz nicht. «${gross(vier[k])}» sagt etwas über die Zeit.` : `«${was}» Darauf passt «${vier[k]}». Gesucht ist etwas anderes.` })),
      hinweise: OBJEKT_HINWEISE, schritte: () => [vergleichKarten(saetze[1], 2)[0], ...vergleichKarten(gut, 2)],
    }
  })
}

export const ERZEUGER4: Record<string, (s: Schwierigkeit) => Roh[]> = { 'satzglieder4-frage': frage, 'satzglieder4-finden': finden, 'satzglieder4-einsetzen': einsetzen, 'satzglieder4-objekt': objekt }
export const NAMEN4: Record<string, string> = { 'satzglieder4-frage': 'Welche Frage passt?', 'satzglieder4-finden': 'Adverbiale antippen', 'satzglieder4-einsetzen': 'Adverbiale einsetzen', 'satzglieder4-objekt': 'Objekt oder Adverbiale?' }
