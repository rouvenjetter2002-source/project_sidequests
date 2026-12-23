/*
  Thema «Wortarten», Level 7: Knifflige Fälle (docs/WORTARTEN-STUFE-7.md).
  Jedes Wort ist von Hand bestimmt. Nicht im Vorrat: Wörter, bei denen sich auch Wörterbücher nicht einig sind (lauter, allein, rund, nahe), und Partizipien.
*/
import type { ErkKarte } from './erklaerungKarte'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, WORTFARBEN, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

const zeilen = (t: string) => t.trim().split('\n')
/** Ein Rätsel in Anführungszeichen. Zeichen darin werden einfach */
const sagt = (t: string) => `«${t.replace(/«/g, '‹').replace(/»/g, '›')}»`
const ALLE = [0, 1, 2, 3, 5]
const ORT = ['ersten', 'zweiten', 'dritten', 'vierten']
const einName = (a: number) => `${a === 5 ? 'eine' : 'ein'} ${WORTFARBEN[a]}`
const wahlKarte = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, lob: string, bild: ErkKarte['bild'] = null): ErkKarte => ({ titel, auftrag, bild, label: '', art: 'wahl', wahl, richtig, tipp, loesung: lob, lob })

/* ---------- 1. Doppelgänger ----------
   [Wort]Zahl=ERSATZ: umrandetes Wort, seine Wortart und ein Wort, das man dort einsetzen kann (für die Erklärung) */
const DOPPEL: Record<Schwierigkeit, string> = {
  1: `DER [WEG]0=PFAD IST LANG. / MEIN HUT IST [WEG]5=FORT.
SEIN [DANK]0=GRUSS KOMMT VON HERZEN. / [DANK]5=WEGEN DEINER HILFE SIND WIR FERTIG.
DER BÄR HAT VIEL [KRAFT]0=MUT. / [KRAFT]5=WEGEN SEINES AMTES DARF ER DAS.
DER [MORGEN]0=TAG IST NEBLIG. / [MORGEN]5=BALD BACKEN WIR KUCHEN.
DAS [HEIM]0=HAUS IST FÜR TIERE. / HEUTE WILL ER FRÜH [HEIM]5=HINAUS.
DER VORHANG IST AUS [SAMT]0=LEDER. / DAS SCHIFF SANK [SAMT]5=MIT DER LADUNG.
AUF DIESEN [WEGEN]0=WIESEN WACHSEN BLUMEN. / [WEGEN]5=TROTZ DES REGENS BLEIBEN WIR DA.
DIE LÖSUNG DES [FALLS]0=RÄTSELS IST EINFACH. / [FALLS]5=WENN ES REGNET, KOMME ICH NICHT.
DIE STILLE DES [ABENDS]0=TAGES TUT GUT. / [ABENDS]5=JETZT LESE ICH EIN BUCH.
DIE FREUDE DES [ANFANGS]0=TAGES IST VORBEI. / [ANFANGS]5=ZUERST WAR ICH SCHÜCHTERN.
DIESES [MAL]0=JAHR GEWINNE ICH. / SCHAU [MAL]5=DOCH AUS DEM FENSTER!
DAS KIND GIBT KEINEN [LAUT]0=TON VON SICH. / [LAUT]5=NACH FAHRPLAN KOMMT DER BUS UM ZEHN.
SEIN [TROTZ]0=ÄRGER IST GROSS. / [TROTZ]5=BEI DER KÄLTE GEHEN WIR HINAUS.
NUR DAS [HEUTE]0=ERGEBNIS ZÄHLT. / [HEUTE]5=MANCHMAL SCHNEIT ES.
ES GIBT NOCH EIN [ABER]0=PROBLEM. / ICH RUFE, [ABER]5=DOCH NIEMAND ANTWORTET.
DEIN [NEIN]0=WORT WAR DEUTLICH. / [NEIN]5=ACH, ICH KOMME NICHT.
SEIN [JA]0=ANRUF KAM SCHNELL. / [JA]5=ALSO, WIR KOMMEN GLEICH.
DER BALL ROLLT INS [AUS]0=TOR. / DER ZUG KOMMT [AUS]5=VON BERN.
SIE SORGT FÜR UNSER [WOHL]0=GLÜCK. / ER HAT [WOHL]5=VIELLEICHT DEN BUS VERPASST.
WIR HABEN NOCH [ZEIT]0=GELD. / ER BLIEB [ZEIT]5=WÄHREND SEINES LEBENS ARM.
DIE KÜHLE DES [MORGENS]0=WALDES ERFRISCHT. / [MORGENS]5=DANN TRINKT SIE TEE.
DER STÜRMER STEHT IM [ABSEITS]0=TOR. / DIE HÜTTE LIEGT [ABSEITS]5=NEBEN DER STRASSE.
SIE GLAUBT AN DAS [JENSEITS]0=GLÜCK. / DAS DORF LIEGT [JENSEITS]5=OBERHALB DES FLUSSES.
MEIN [GEGENÜBER]0=NACHBAR LÄCHELT MICH AN. / [GEGENÜBER]5=NEBEN DEM BAHNHOF IST EIN KIOSK.`,
  2: `DIE MUSIK IST [LAUT]2=SCHÖN. / [LAUT]5=GEMÄSS DEM RADIO REGNET ES. / DAS KIND SINGT [LAUT]2=GUT.
DIE LINIE IST [GERADE]2=DICK. / SIE TELEFONIERT [GERADE]5=HEUTE. / DER STAMM IST [GERADE]2=SCHIEF.
DER BODEN IST [EBEN]2=GLATT. / ER WAR [EBEN]5=NOCH HIER. / DAS FELD IST FLACH UND [EBEN]2=TROCKEN.
DIE VÖGEL SIND [WEG]5=FORT. / DER [WEG]0=PFAD FÜHRT ZUM SEE. / MEIN GELD IST [WEG]5=FORT.
IHR [TROTZ]0=ZORN VERFLIEGT SCHNELL. / [TROTZ]5=BEI DER HITZE RENNT ER. / ER SCHLÄFT [TROTZ]5=WÄHREND DES LÄRMS.
JEDER [MORGEN]0=TAG IST ANDERS. / [MORGEN]5=DANN BESUCHEN WIR OPA. / WIR SEHEN UNS [MORGEN]5=BALD.
DIE AUFGABE IST [EINFACH]2=NEU. / DAS IST [EINFACH]5=SEHR TOLL. / DER TRICK GEHT [EINFACH]2=SCHNELL.
WIR KOMMEN [AUS]5=VON ITALIEN. / DER BALL IST IM [AUS]0=TOR. / SIE TRINKT [AUS]5=MIT DEM GLAS.
DIESER [LAUT]0=TON KLINGT DUMPF. / [LAUT]5=GEMÄSS DEM PLAN SIND WIR DA. / DER MOTOR IST [LAUT]2=STARK.
DAS IST [WOHL]5=HEUTE DER BESTE KUCHEN. / WIR TRINKEN AUF DEIN [WOHL]0=GLÜCK. / SIE KOMMT [WOHL]5=HEUTE SPÄTER.
UNSER [DANK]0=GRUSS GILT DIR. / [DANK]5=WEGEN DES WINDES SEGELN WIR SCHNELL. / SIE SCHAFFT ES [DANK]5=MIT IHRER TANTE.
DIE [ZEIT]0=STUNDE VERGEHT. / [ZEIT]5=WÄHREND IHRES LEBENS MALTE SIE. / UNS FEHLT DIE [ZEIT]0=KRAFT.
WIR WOLLEN [HEIM]5=HINAUS. / DAS [HEIM]0=HAUS LIEGT AM WALD. / ER DARF NOCH NICHT [HEIM]5=HINAUS.
DIESER [SAMT]0=STOFF IST WEICH. / ER KAM [SAMT]5=MIT SEINEM HUND. / ICH VERLOR DIE TASCHE [SAMT]5=MIT DEM GELD.
[WEGEN]5=WÄHREND DES STURMS FÄHRT KEIN ZUG. / AUF VIELEN [WEGEN]0=WIESEN LIEGT SCHNEE. / [WEGEN]5=WÄHREND DES FESTES IST DIE STRASSE ZU.
DIESE FLÄCHE IST [EBEN]2=GLATT. / [EBEN]5=HEUTE KAM EIN PAKET. / DAS BRETT IST NICHT [EBEN]2=LANG.
[GERADE]5=HEUTE LÄUFT EIN FILM. / DAS REGAL IST [GERADE]2=SCHIEF. / ER KOCHT [GERADE]5=HEUTE SUPPE.
DER ANFANG DES [ABENDS]0=TAGES WAR LUSTIG. / [ABENDS]5=MANCHMAL BELLT DER HUND. / WIR ESSEN [ABENDS]5=MANCHMAL KALT.
ER STEHT [ABSEITS]5=NEBEN DER GRUPPE. / DAS [ABSEITS]0=TOR WAR KLAR. / [ABSEITS]5=NEBEN DER STRASSE WACHSEN PILZE.
DAS KINO IST [GEGENÜBER]5=NEBEN DER POST. / DEIN [GEGENÜBER]0=NACHBAR GÄHNT. / [GEGENÜBER]5=NEBEN DER SCHULE WOHNT EIN KOCH.
[JENSEITS]5=OBERHALB DER GRENZE WOHNT OMA. / DAS [JENSEITS]0=ENDE BLEIBT EIN RÄTSEL. / [JENSEITS]5=OBERHALB DES TALS SCHNEIT ES.
DAS IST [RECHT]5=SEHR TEUER. / DAS [RECHT]0=GESETZ GILT FÜR ALLE. / SIE IST [RECHT]5=SEHR MÜDE.
DER RING IST [ECHT]2=TEUER. / DAS IST [ECHT]5=SEHR GUT. / DIE PERLE IST [ECHT]2=KLEIN.
[HEUTE]5=DANN GRILLIEREN WIR. / DAS [HEUTE]0=LEBEN IST SPANNEND. / DER ZOO IST [HEUTE]5=IMMER ZU.`,
  3: `[LAUT]5=GEMÄSS DEM LEHRER SIND WIR ZU [LAUT]2=FRECH.
[SEIN]3=MEIN HUND WILL BRAV [SEIN]1=BLEIBEN.
[EBEN]5=HEUTE WAR DER BODEN NOCH [EBEN]2=GLATT.
DIESER [WEG]0=PFAD IST PLÖTZLICH [WEG]5=FORT.
WIR [MEINEN]1=SUCHEN NUR [MEINEN]3=DEINEN BRUDER.
DIE [FLIEGEN]0=MÜCKEN [FLIEGEN]1=TANZEN ZUM LICHT.
WER [ARM]2=KRANK IST, HAT AUCH EINEN [ARM]0=KOPF.
ICH [WEISS]1=SAGE, DASS SCHNEE [WEISS]2=KALT IST.
[DANK]5=MIT DIR BEKAM ICH VIEL [DANK]0=LOB.
[TROTZ]5=WEGEN DER STRAFE WUCHS IHR [TROTZ]0=ZORN.
WIR [ESSEN]1=HOLEN DAS [ESSEN]0=BROT SPÄTER.
[MORGEN]5=BALD BEGINNT DER [MORGEN]0=TAG MIT REGEN.
DIE KINDER [SPIELEN]1=LACHEN BEI DEN [SPIELEN]0=TIEREN MIT.
DAS BILD HÄNGT [GERADE]5=HEUTE NICHT [GERADE]2=SCHIEF.
NACH DEM [AUS]0=SPIEL RENNT ER [AUS]5=ZU DEM STADION.
NEBEN DEN [REIFEN]0=RÄDERN LIEGEN DIE [REIFEN]2=ROTEN ÄPFEL.
DER [DICHTER]0=MALER SAGT, DER NEBEL WERDE [DICHTER]2=KÄLTER.
OHNE [WAGEN]0=HELM [WAGEN]1=MACHEN WIR DIE REISE NICHT.
[ABER]5=DOCH DEIN [ABER]0=VORSCHLAG STÖRT MICH.
WIR [LACHEN]1=STAUNEN ÜBER DEIN [LACHEN]0=KLEID.
[SAMT]5=MIT IHREM KOFFER AUS [SAMT]0=LEDER REIST SIE AB.
UNSERE [FRAGEN]0=RÄTSEL SIND SCHWER, DARUM [FRAGEN]1=REDEN WIR.
[FALLS]5=WENN DAS ENDE DES [FALLS]0=RÄTSELS KOMMT, RUFE ICH.
ICH [LIEBE]1=KENNE MEINE [LIEBE]2=ALTE OMA.`,
}
/** Ein Stück Text mit umrandeten Wörtern lesen */
export function doppelLesen(t: string) {
  return t.split(' ').map((x) => { const m = /^\[(.+)\](\d)=([^.,!?]+)(.*)$/.exec(x); return m ? { t: m[1] + m[4], art: Number(m[2]), ersatz: m[3], zeichen: m[4] } : { t: x, art: -1, ersatz: '', zeichen: '' } })
}
export function doppelgaenger(s: Schwierigkeit): Roh[] {
  return zeilen(DOPPEL[s]).map((zeile, nr): Roh => {
    const roh = zeile.split(' / ').map(doppelLesen), saetze = s === 1 && nr % 2 ? [...roh].reverse() : roh
    const stellen = saetze.flatMap((satz) => satz.flatMap((x, i) => (x.art < 0 ? [] : [{ ...x, w: nurWort(x.t), vor: satz.slice(0, i).map((y) => y.t).join(' '), nach: `${x.zeichen} ${satz.slice(i + 1).map((y) => y.t).join(' ')}`.trim() }])))
    const w = stellen[0].w, wo = (i: number) => (s === 3 ? `an der ${ORT[i]} Stelle` : `im ${ORT[i]} Satz`)
    const spiel: SatzSpiel = s === 3
      ? { art: 'sSatz', woerter: saetze[0].map((x) => x.t), richtig: saetze[0].map((x) => (x.art < 0 ? '' : String(x.art))), farben: ALLE, nur: saetze[0].flatMap((x, i) => (x.art < 0 ? [] : [i])) }
      : { art: 'sSatz', saetze: stellen.map((x): [string, string] => [x.vor, x.nach]), woerter: stellen.map((x) => x.w), richtig: stellen.map((x) => String(x.art)), farben: ALLE }
    const erste = stellen[0]
    return {
      art: `d${s}`, frage: 'Welche Wortart hat das umrandete Wort? Male es jedes Mal an.', spiel,
      weg: stellen.map((x, i) => `${s === 3 ? `An der ${ORT[i]} Stelle` : `Im ${ORT[i]} Satz`} ist «${w}» ${einName(x.art)}.`).join(' '),
      hinweise: [`Lies ${s === 3 ? 'den Satz' : 'jeden Satz'} laut. Was macht das Wort dort?`, 'Nomen: Es benennt etwas. Verb: Es sagt, was geschieht. Adjektiv: Es sagt, wie etwas ist. Pronomen: Es begleitet ein Nomen. Partikel: Sie bleibt immer gleich.', `Setze ${wo(0)} «${erste.ersatz}» ein. Welche Wortart hat dieses Wort?`],
      schritte: () => stellen.map((x, i): ErkKarte => {
        const andere = [...new Set(stellen.filter((y) => y.art !== x.art).map((y) => y.ersatz))].slice(0, 2)
        return wahlKarte(s === 3 ? `Die ${ORT[i].slice(0, -1)} Stelle` : `Der ${ORT[i].slice(0, -1)} Satz`, `Welches Wort kann man hier für «${w}» einsetzen?`, [x.ersatz, ...andere].sort(), x.ersatz, 'Lies den Satz mit jedem Wort laut. Welcher Satz klingt richtig?', `«${x.ersatz}» ist ${einName(x.art)}. Also ist «${w}» hier auch ${einName(x.art)}.`, { art: 'umdrehen', satz: [x.vor, x.nach], vorn: w, hinten: x.ersatz, wortart: x.art as 0, vonArt: 4 })
      }),
    }
  })
}

/* ---------- 2. das oder dass? ----------
   #d: das (dafür passt «dieses»), #r: das (dafür passt «welches»), %: dass */
const DASS: Record<Schwierigkeit, string> = {
  1: `Ich weiss, % du kommst. / Wo liegt #d Buch?
Kennst du #d Spiel? / Ich hoffe, % es schneit.
Er sagt, % er müde ist. / Sie glaubt, % es klappt.
Nimm #d Messer! / Wem gehört #d Velo?
Schade, % du gehst. / Ist #d dein Heft?
Wir füttern #d Pferd. / Es stimmt, % Wale singen.
Ich finde, % er gut kocht. / Mia merkt, % es brennt.
Siehst du #d Boot? / Ist #d wirklich wahr?
Es freut mich, % du lachst. / Hol bitte #d Brot!
Der Hund bewacht #d Haus. / Papa meint, % wir trödeln.
Ich träumte, % ich fliege. / Pass auf, % du nicht fällst!
Wer hat #d gesagt? / Er putzt #d Fenster.
Sie hofft, % er anruft. / Mir gefällt #d Lied.
Ich esse #d nicht. / Es ist klar, % wir helfen.
Denk daran, % wir baden gehen! / Ich spüre, % Regen kommt.
Oma strickt #d für dich. / Wir suchen #d Ei.
Es heisst, % es dort spukt. / Wann beginnt #d Konzert?
Öffne #d Tor! / Ich sehe, % du frierst.
Er vergisst, % er Fieber hat. / Sie schwört, % sie schweigt.
Kannst du #d reparieren? / Im Stall schläft #d Kalb.
Gut, % du da bist. / Ich nehme #d blaue Hemd.
Wie heisst #d Tier? / Wir wissen, % er lügt.
Es kann sein, % sie schläft. / Ich glaube, % er übt.
Zeig mir #d Foto! / Hast du #d gehört?`,
  2: `Das Velo, #r ich will, ist so teuer, % ich sparen muss. / Ist #d dein Velo?
Ich hoffe, % #d Wetter hält. / Er sagt, % er nicht friert.
Das Mädchen, #r dort sitzt, weiss, % wir kommen. / Wer holt #d Eis?
Sie merkt, % #d Licht noch brennt. / Machst du #d bitte aus?
Das Buch, #r du mir gabst, war so lustig, % ich lachte. / Kennst du #d Ende?
Er glaubt, % #d Pferd hinkt. / Es ist wichtig, % es ruht.
Ich finde, % #d unfair ist. / Siehst du #d auch so?
Das Haus, #r dort steht, ist so alt, % es wackelt. / Ich hoffe, % niemand darin wohnt.
Nimm #d Seil, #r am Haken hängt! / Pass auf, % es nicht reisst!
Wo ist #d Geschenk, #r ich versteckt habe? / Ich weiss, % es hier war.
Sie sagt, % er #d Fenster putzt. / Stimmt #d wirklich?
Wir wussten, % #d Schiff sinkt. / Zum Glück kam #d Rettungsboot.
Er rannte so schnell, % er #d Gleichgewicht verlor. / Es war klar, % er stürzt.
Das Kleid, #r sie trägt, ist so lang, % sie stolpert. / Wer hat #d genäht?
Es ist schade, % #d Fest ausfällt. / Ich habe gehört, % der Koch krank ist.
Hier ist #d Rezept, #r Oma erfand. / Sie verrät, % Zimt drin ist.
Ich sehe #d Reh, #r am Bach trinkt. / Hörst du #d Rascheln?
Er behauptet, % er #d kann. / Ich zweifle daran, % es klappt.
Das Kalb, #r krank ist, ist so schwach, % es liegt. / Braucht #d Kalb Milch?
Mir fiel auf, % #d Schloss fehlt. / Hast du #d Velo gesichert?
Sie kauft #d Spiel, #r alle mögen. / Er wünscht sich, % es ihr gefällt.
Der Lärm war so gross, % #d Baby erwachte. / Jetzt schreit #d arme Kind.
Kennst du #d Lied, #r gerade läuft? / Es ist so schön, % ich weine.
Wir finden, % du #d gut machst. / Glaub uns, % wir stolz sind!`,
  3: `Ich glaube, % #d Kind, #r dort wartet, #d nicht weiss.
Er weiss, % #d Velo, #r er fand, einem Kind gehört.
Sie hofft, % #d Paket, #r sie bestellt hat, heute kommt.
Ich wette, % #d Mädchen, #r neben mir sitzt, #d Spiel gewinnt.
Wir merken, % #d Eis, #r du gekauft hast, schmilzt und % es tropft.
Das Tier, #r wir sahen, war so scheu, % es in #d Gebüsch floh.
Papa sagt, % #d, was wir hörten, nur #d Radio war.
Kannst du glauben, % #d Pferd, #r hier grast, #d Rennen gewann?
Niemand sah, % #d Boot, #r am Ufer lag, ein Loch hatte.
Ich finde es gut, % du #d sagst und % du #d Problem löst.
Nimm #d Heft, #r dort liegt, und schreib, % du #d verstanden hast!
Er erzählte, % er #d Haus, #r er geerbt hat, verkaufen will.
Das Buch, #r ich las, zeigt, % #d Leben im Meer bunt ist.
Mir wurde klar, % #d Bild, #r ich malte, auf dem Kopf hing.
Sie weiss, % #d Baby, #r schreit, Hunger hat und % es Milch braucht.
Stimmt es, % #d Schloss, #r auf dem Hügel steht, #d Zuhause von Fledermäusen ist?
Der Wind blies so stark, % #d Zelt, #r wir aufbauten, in #d Wasser fiel.
Ich hole #d Mehl, #r du brauchst, und #d Ei, #r noch fehlt.
Er denkt, % ich #d weiss, und hofft, % ich schweige.
Es freut uns, % #d Kalb, #r krank war, #d Futter wieder frisst.
Ich fürchte, % #d, was er vorhat, #d Dorf gefährdet.
Zeig mir #d Foto, #r beweist, % #d Monster lebt!
Das Team, #r verliert, weiss, % #d keine Katastrophe ist.
Sag ihm, % er #d Fenster, #r klemmt, nicht öffnen soll!`,
}
export function dasDass(s: Schwierigkeit): Roh[] {
  return zeilen(DASS[s]).map((zeile): Roh => {
    const saetze = zeile.split(' / ').map((x) => x.split(' ')), alle = saetze.flat()
    const art = (x: string) => (x[0] === '%' ? '5' : /^#[dr]/.test(x) ? '3' : ''), zeichen = (x: string) => /[.,!?]*$/.exec(x)![0], wort = (x: string) => (art(x) === '5' ? 'dass' : 'das') + zeichen(x)
    const nur = alle.flatMap((x, i) => (art(x) ? [i] : [])), n = nur.length, umbruch = saetze.length > 1 ? [saetze[0].length] : undefined
    const nummer = (i: number) => ORT[nur.indexOf(i)]
    const spiel: SatzSpiel = { art: 'sSatz', woerter: alle.map((x) => (art(x) ? `□${zeichen(x)}` : x)), richtig: alle.map(art), farben: [3, 5], worte: { 3: 'das', 5: 'dass' }, nur, umbruch, fragen: alle.map((x, i) => (art(x) ? `Prüfe die ${nummer(i).slice(0, -1)} Lücke: Passt dort «dieses» oder «welches»?` : '')) }
    const ganz = saetze.map((l) => l.map((x) => (art(x) ? wort(x) : x)).join(' ')).join(' ')
    /* Proben: höchstens drei, wenn möglich beide Wörter */
    const proben = n < 4 ? nur : [...new Set([nur[0], nur[1], nur.find((i) => art(alle[i]) !== art(alle[nur[0]])) ?? nur[2], nur[2]])].slice(0, 3).sort((a, b) => a - b)
    return {
      art: `w${s}${n}`, frage: '«das» oder «dass»? Fülle jede Lücke.', spiel, weg: ganz,
      hinweise: ['Setze in jede Lücke probeweise ein anderes Wort ein.', 'Passt «dieses», «jenes» oder «welches»? Dann schreibt man es mit einem s. Passt keines davon, schreibt man es mit ss.', `Beginne mit der ersten Lücke. Setze «${/^#r/.test(alle[nur[0]]) ? 'welches' : 'dieses'}» ein und lies laut.`],
      schritte: () => proben.map((i): ErkKarte => {
        const satz = umbruch && i >= umbruch[0] ? [umbruch[0], alle.length] : [0, umbruch?.[0] ?? alle.length]
        const text = (von: number, bis: number) => alle.slice(von, bis).map((x, k) => (art(x) ? (von + k < i ? wort(x) : `…${zeichen(x)}`) : x)).join(' ')
        const ersatz = /^#r/.test(alle[i]) ? 'welches' : 'dieses', ja = art(alle[i]) === '3'
        return wahlKarte(`Die ${nummer(i).slice(0, -1)} Lücke`, 'Passt hier «dieses» oder «welches»?', ['Ja', 'Nein'], ja ? 'Ja' : 'Nein', 'Setze zuerst «dieses» ein, dann «welches». Lies jedes Mal laut.', ja ? `«${ersatz}» passt. Darum schreibt man «das». Es ist ein Pronomen.` : 'Keines von beiden passt. Darum schreibt man «dass». Es ist eine Partikel.', { art: 'umdrehen', satz: [text(satz[0], i), `${zeichen(alle[i])} ${text(i + 1, satz[1])}`.trim()], vorn: '?', hinten: ja ? 'das' : 'dass', wortart: ja ? 3 : 5, vonArt: 4 })
      }),
    }
  })
}

/* ---------- 3. Unsinnssätze ----------
   [echtes Wort]Code. m, f, p: Nomen (männlich oder sächlich, weiblich, Mehrzahl). v, w, g: Verb (er …t, sie …en, er …te). a mit Endung: Adjektiv.
   Statt des echten Wortes steht in der Aufgabe ein erfundenes, das echte kommt in der Erklärung */
const UNSINN: Record<Schwierigkeit, string> = {
  1: `Der [Hund]m [schläft]v.
Eine [Katze]f [miaut]v laut.
Heute [lacht]v mein [Bruder]m.
Wir suchen einen [alten]aen [Schlüssel]m.
Das [Baby]m [weint]v wieder.
Unsere [Nachbarin]f [singt]v oft.
Viele [Blumen]p [blühen]w im Garten.
Dort steht ein [hoher]aer [Turm]m.
Gestern [heulte]g der [Wolf]m.
Die [Suppe]f ist sehr [heiss]a.
Mein [Vater]m [kocht]v heute.
Ich mag diese [lustige]ae [Geschichte]f.
Im Wald [wohnen]w zwei [Eulen]p.
Ein [Frosch]m [hüpft]v ins Wasser.
Das ist ein [schönes]aes [Bild]m.
Die [Kinder]p [spielen]w draussen.
Jede [Tasse]f ist [sauber]a.
Manchmal [schnarcht]v unsere [Tante]f.
Er kauft eine [rote]ae [Lampe]f.
Dein [Bruder]m [lernte]g lange.
Nachts [leuchten]w die [Sterne]p.
Der [Weg]m ist ziemlich [steil]a.
Meine [Uhr]f [tickt]v leise.
Sie trägt einen [warmen]aen [Mantel]m.`,
  2: `Die [kleine]ae [Maus]f [singt]v laut.
Ein [grosser]aer [Hund]m [bellt]v.
Heute [kauft]v mein [netter]aer [Onkel]m Brot.
Das [neue]ae [Auto]m [glänzt]v.
Die [alten]aen [Bäume]p [rauschen]w im Wind.
Gestern [tanzte]g eine [junge]ae [Frau]f für uns.
Unser [Lehrer]m [erzählt]v eine [Geschichte]f.
Der [Koch]m [brät]v einen [Fisch]m.
Ein [Vogel]m [sitzt]v auf dem [Dach]m.
Zwei [Frösche]p [hüpfen]w über den [Stein]m.
Im [dunklen]aen [Keller]m [piepst]v es.
Die [Lehrerin]f [lobte]g das [Kind]m.
Meine [Schwester]f ist sehr [müde]a und [gähnt]v.
Der [Kuchen]m ist [süss]a und [klebt]v.
Jeden Abend [erzählt]v Oma eine [lustige]ae [Geschichte]f.
Dort [schwimmen]w zwei [weisse]ae [Schwäne]p.
Mein [blauer]aer [Ballon]m [platzte]g.
Der [Bauer]m [melkt]v seine [Kuh]f.
Unter dem [Tisch]m [schläft]v eine [Katze]f.
Das [kranke]ae [Pferd]m [hustet]v.
Viele [bunte]ae [Fische]p [tauchen]w.
Wir [backen]w einen [runden]aen [Kuchen]m.
Im [Garten]m [wächst]v eine [Rose]f.
Eine [freche]ae [Krähe]f [krächzt]v oben.`,
  3: `GESTERN [ZÄHLTE]g EIN [JUNGER]aer [DIEB]m SEINE [MÜNZEN]p.
DIE [ALTE]ae [FRAU]f [KOCHT]v EINE [SUPPE]f.
HEUTE [PUTZT]v DER [MÜDE]ae [KOCH]m DEN [HERD]m.
EIN [FRECHER]aer [AFFE]m [KLAUT]v MEINE [BANANE]f.
UNTER DEM [GROSSEN]aen [BAUM]m [SCHLÄFT]v EINE [KUH]f.
MEINE [SCHWESTER]f [MALT]v EINEN [GRÜNEN]aen [DRACHEN]m.
DORT [SUCHEN]w ZWEI [KLEINE]ae [KINDER]p IHRE [JACKEN]p.
DER [VATER]m [KAUFTE]g EIN [SCHNELLES]aes [AUTO]m.
IM [DUNKLEN]aen [WALD]m [HEULT]v EIN [WOLF]m.
UNSER [LEHRER]m [ZEIGTE]g UNS EINE [SELTENE]ae [MÜNZE]f.
EINE [DICKE]ae [KATZE]f [JAGT]v DIE [MAUS]f.
JEDEN TAG [FÜTTERT]v MEIN [NACHBAR]m SEINE [BRAUNEN]aen [HASEN]p.
AUF DEM [HOHEN]aen [BERG]m [STEHT]v EINE [HÜTTE]f.
DAS [KLEINE]ae [MÄDCHEN]m [WIRFT]v DEN [BALL]m.
NACHTS [LEUCHTET]v DIE [RUNDE]ae [LAMPE]f IM [FLUR]m.
DIE [BAUERN]p [ERNTEN]w IHRE [ROTEN]aen [ÄPFEL]p.
VOR UNSEREM [HAUS]m [PARKIERT]v EIN [ROTER]aer [BUS]m.
DIE [LEHRERIN]f IST [STRENG]a, DOCH SIE [LOBT]v DEN [SCHÜLER]m.
EIN [RITTER]m [SCHENKTE]g DER [SCHÖNEN]aen [PRINZESSIN]f BLUMEN.
MIT EINEM [SCHARFEN]aen [MESSER]m [SCHNEIDET]v ER DEN [KÄSE]m.
IN DER [KALTEN]aen [HÖHLE]f [WOHNT]v EIN [BÄR]m.
DIE [SUPPE]f IST SO [HEISS]a, DASS DER [LÖFFEL]m [DAMPFT]v.
BALD [BRINGT]v DIE [NETTE]ae [TANTE]f EINEN [KUCHEN]m.
DER [ALTE]ae [KAPITÄN]m [ERZÄHLT]v EINE [GESCHICHTE]f.`,
}
const ERFUNDEN = {
  m: 'Blonk, Grolpf, Krolb, Zwarm, Knilf, Splonk, Murf, Tralk, Gnolb, Pflusk, Schnorb, Brolk, Quarp'.split(', '),
  f: 'Trosel, Gralze, Mulbe, Schnirke, Plirke, Knolfe, Wembel, Brilke, Strolme, Quirbel, Zwolme'.split(', '),
  v: 'trimsel, brumel, glom, frop, flurm, gralp, zwolk, mupfel, tralf, krolm, gnarp, drimpel, sprokel'.split(', '),
  a: 'flimp, mürf, glorp, schwolm, krupig, drelm, brulsig, plomfig, trulmig, spirzig, fralbig, stölmig, quimlig, schnalfig, zwalk'.split(', '),
}
const mehrzahl = (w: string) => (/(el|e)$/.test(w) ? `${w}n` : `${w}en`)
export function unsinn(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9950 + s), rest: Record<string, string[]> = { m: [], f: [], v: [], a: [] }
  const zieh = (k: 'm' | 'f' | 'v' | 'a') => { if (!rest[k].length) rest[k] = mische(z, ERFUNDEN[k]); return rest[k].pop()! }
  return zeilen(UNSINN[s]).map((zeile): Roh => {
    const l = zeile.split(' ').map((x) => {
      const m = /^\[(.+)\]([a-z]+)([.,]?)$/.exec(x)
      if (!m) return { t: x, echt: x, art: -1 }
      const c = m[2], w = 'mfp'.includes(c) ? (c === 'p' ? mehrzahl(zieh('f')) : zieh(c as 'm')) : c[0] === 'a' ? zieh('a') + c.slice(1) : ((st) => (c === 'v' ? `${st}t` : c === 'g' ? `${st}te` : mehrzahl(st).replace(/enn$/, 'en')))(zieh('v'))
      return { t: (s === 3 ? w.toUpperCase() : w) + m[3], echt: m[1] + m[3], art: 'mfp'.includes(c) ? 0 : c[0] === 'a' ? 2 : 1 }
    })
    const nur = l.flatMap((x, i) => (x.art < 0 ? [] : [i])), wort = (i: number) => nurWort(l[i].t), erstes = nur.find((i) => l[i].art === 1)
    const reihenfolge = [...nur].sort((a, b) => Number(l[b].art === 1) - Number(l[a].art === 1) || a - b)
    const gross = (t: string) => (s === 3 ? t.toUpperCase() : t)
    return {
      art: `u${s}`, frage: 'Diese Wörter gibt es nicht. Welche Wortart hätten sie? Male sie an.', spiel: { art: 'sSatz', woerter: l.map((x) => x.t), richtig: l.map((x) => (x.art < 0 ? '' : String(x.art))), farben: [0, 1, 2], nur },
      weg: `${[0, 1, 2].flatMap((a) => { const w = nur.filter((i) => l[i].art === a).map((i) => `«${wort(i)}»`); return w.length ? [`${w.join(' und ')} ${w.length > 1 ? 'sind' : 'ist'} ${w.length > 1 ? WORTFARBEN[a] : einName(a)}.`] : [] }).join(' ')}`,
      hinweise: ['Lies den Satz laut und tu so, als wären die Wörter echt.', 'Nomen: Ein Begleiter gehört dazu. Verb: Es sagt, was geschieht. Adjektiv: Es sagt, wie etwas ist.', erstes !== undefined ? 'Suche zuerst das Wort, das sagt, was geschieht.' : 'Suche zuerst das Wort, zu dem der Begleiter gehört.'],
      schritte: () => reihenfolge.map((i, k): ErkKarte => {
        const schon = reihenfolge.slice(0, k), text = (von: number, bis: number) => l.slice(von, bis).map((x, j) => (schon.includes(von + j) ? x.echt : x.t)).join(' '), echt = nurWort(l[i].echt)
        const andere = [0, 1, 2].filter((a) => a !== l[i].art).map((a) => { const j = nur.find((y) => l[y].art === a); return j === undefined ? gross(['Tisch', 'rennt', 'grün'][a]) : nurWort(l[j].echt) })
        return wahlKarte(`Statt «${wort(i)}»`, `Welches echte Wort passt an die Stelle von «${wort(i)}»?`, mische(z, [echt, ...andere]), echt, 'Lies den Satz mit jedem Wort laut. Welcher Satz klingt richtig?', `«${echt}» ist ${einName(l[i].art)}. Also ist «${wort(i)}» hier auch ${einName(l[i].art)}.`, { art: 'umdrehen', satz: [text(0, i), `${/[.,]$/.exec(l[i].t)?.[0] ?? ''} ${text(i + 1, l.length)}`.trim()], vorn: wort(i), hinten: echt, wortart: l[i].art as 0, vonArt: 4 })
      }),
    }
  })
}

/* ---------- 4. Wer bin ich? ---------- */
/* leicht: Wortart|Beispiel, auf das das Rätsel passt|Rätsel */
const RAETSEL1 = `0|HUND|Man schreibt mich immer gross, auch mitten im Satz.
1|RENNEN|Ich ändere mich mit der Zeit: heute so, gestern anders.
2|KLEIN|Man kann mich steigern, und ich passe zwischen «der» und «Hund».
3|MEIN|Ich begleite ein Nomen oder stehe für eines.
5|WEIL|Ich bleibe immer gleich, man kann mich nicht verändern.
0|TISCH|Vor mich passt «der», «die» oder «das», und oft habe ich eine Mehrzahl.
1|LACHEN|Ich sage, was jemand tut oder was geschieht.
2|LUSTIG|Ich sage, wie etwas ist.
3|DEIN|Ich zeige zum Beispiel, wem etwas gehört.
5|OBWOHL|Ich kann zum Beispiel zwei Sätze verbinden.
0|KATZE|Ich benenne Tiere, Dinge und Gefühle.
1|AUFSTEHEN|Manchmal bestehe ich aus zwei Teilen, so wie in «Er steht früh auf».
2|GUT|Ich habe drei Stufen, zum Beispiel gut, besser, am besten.
3|SIE|Mit mir muss man einen Namen nicht wiederholen.
5|HEUTE|Zu mir gehören Wörter wie «sehr», «leider» und «immer».
0|ANGST|Zu mir gehören Wörter wie «Freude», «Glück» und «Wut».
1|SINGEN|In der Grundform ende ich auf -en oder -n.
2|FREUNDLICH|Oft ende ich auf -ig, -lich oder -isch.
3|DAS|Auch die Artikel gehören zu mir.
5|UNTER|Ich sage zum Beispiel, wo etwas liegt, so wie «auf» oder «neben».
0|LAUFEN|Zu mir wird «laufen», wenn «beim» davorsteht.
1|SPIELEN|Bei «ich» habe ich eine andere Endung als bei «du».
2|HEISS|Im Satz «Der Tee ist kalt» stehe ich ganz am Schluss.
3|ER|Ich stehe für eine Person, so wie «ich», «du» und «wir».`
const BEISPIEL: Record<number, string> = { 0: 'BAUM', 1: 'TRINKEN', 2: 'SCHNELL', 3: 'UNSER', 5: 'WEIL' }
const PASST: Record<number, string> = { 0: 'Nomen benennen etwas.', 1: 'Verben sagen, was geschieht.', 2: 'Adjektive kann man steigern.', 3: 'Pronomen begleiten ein Nomen oder stehen für eines.', 5: 'Partikeln bleiben immer gleich.' }
/* mittel: Art|Satz|gemeint. !: das gesuchte Wort. +: Auf dieses Wort passt nur der erste Teil des Rätsels */
const RAETSEL2 = `K|+Heute lesen wir, !weil es +draussen stürmt.|
P|+Heute schläft die Katze !hinter dem Sofa.|dem Sofa
H|!Gestern sass ein Fuchs +neben der Tür.|
N|Der +Hund spürt deine !Angst.|
V|Nina +hat den Schlüssel !verloren.|
A|Der +alte Mann streichelt den !nassen Hund.|wie der Hund ist
R|Lea sucht +eine Brille, aber !sie findet nur +den Hut.|Lea
B|+Wir holen !unser Boot aus +dem Wasser.|
K|+Dort wartet Ben, !obwohl der Zug +nie pünktlich kommt.|
P|Der Ball rollt +schon !durch den Garten.|den Garten
H|Wir treffen uns !morgen +vor dem Kino.|
N|Meine +Tante hat viele +Blumen und viel !Geduld.|
V|Der Zug +fährt pünktlich !ab.|
A|Ein !steiler Weg führt zur +kleinen Hütte.|wie der Weg ist
R|+Mein Bruder lacht, weil +der Clown !ihm zuwinkt.|meinen Bruder
B|+Er leiht +mir !seine Handschuhe.|
K|Wir essen +jetzt, !denn die Suppe ist +schon heiss.|
P|+Leider liegt mein Handy +noch !unter der Bank.|der Bank
H|Der Arzt ist !jetzt +nicht +hier.|
N|Das +Kind verliert auf der +Leiter den !Mut.|
V|Wir +wollen am See !zelten.|
A|Die +junge Frau trägt !schwere Koffer.|wie die Koffer sind
R|Tim hat +ein Pferd und reitet !es +jeden Tag.|das Pferd
B|+Die Katze klaut !meinen Fisch, und +ich weine.|`
/** Rätselteile: erster Teil, zweiter Teil, Frage zum zweiten Teil, wenn ein Wort nur zum ersten passt */
const TEILE: Record<string, (g: string) => [string, string, (w: string) => string]> = {
  K: () => ['Ich bleibe immer gleich', 'ich verbinde zwei Sätze', () => 'Aber verbindet es zwei Sätze?'],
  P: (g) => ['Ich bleibe immer gleich', `ich gehöre zu «${g}»`, () => `Aber gehört es zu «${g}»?`],
  H: () => ['Ich bleibe immer gleich', 'ich sage, wann etwas geschieht', () => 'Aber sagt es, wann etwas geschieht?'],
  N: () => ['Vor mich passt «der», «die» oder «das»', 'man kann mich nicht anfassen', () => 'Aber das kann man anfassen.'],
  V: () => ['Ich gehöre zum Verb', 'ich stehe ganz am Schluss', () => 'Aber steht es ganz am Schluss?'],
  A: (g) => ['Man kann mich steigern', `ich sage, ${g}`, () => `Aber sagt es, ${g}?`],
  R: (g) => ['Ich bin ein Pronomen', `ich stehe für ${g}`, () => `Aber steht es für ${g}?`],
  B: () => ['Ich bin ein Pronomen', 'ich zeige, wem etwas gehört', () => 'Aber zeigt es, wem etwas gehört?'],
}
const HILFE: Record<string, string> = { K: 'Partikeln kann man nicht verändern.', P: 'Partikeln kann man nicht verändern.', H: 'Partikeln kann man nicht verändern.', N: 'Nomen benennen etwas. Man schreibt sie gross.', V: 'Das Verb kann aus zwei Teilen bestehen.', A: 'Adjektive kann man steigern, zum Beispiel gut, besser, am besten.', R: 'Pronomen begleiten ein Nomen oder stehen für eines. Auch Artikel sind Pronomen.', B: 'Pronomen begleiten ein Nomen oder stehen für eines. Auch Artikel sind Pronomen.' }
/* schwer: erster Satz|zweiter Satz|Lösung(;auch richtig)|passt nicht zum ersten Satz|passt nicht zum zweiten Satz|häufiger Fehler: Tipp */
const RAETSEL3 = `Klein geschrieben habe ich kein Geld.|Gross geschrieben gehöre ich zum Körper.|arm|reich,Bein|krank,müde|reich: Reich ist das Gegenteil. Gesucht ist, wer kein Geld hat.
Ich bin eine Partikel.|Mit einem H davor kann man in mir wohnen.|aus|Laus,alt|ut,in|Haus: So heisst das Wort mit dem H. Lass das H weg.
Gross geschrieben kann man auf mir gehen.|Klein geschrieben bin ich nicht mehr da.|weg|Fluss,Luft|hier,gross|Strasse: Darauf kann man gehen. Aber passt auch der zweite Satz?
Klein geschrieben bin ich das Gegenteil von leise.|Gross geschrieben bin ich ein Ton.|laut|still,hell|Bild,Duft|Lärm: Gesucht ist ein Wort, das auch ein Adjektiv ist.
Als Adjektiv bin ich eine Farbe.|Als Verb stehe ich in «Ich … die Antwort».|weiss|kalt,rund|blau,grün|kenne: Das passt zum zweiten Satz. Aber ist es auch eine Farbe?
Als Partikel meine ich den Tag nach heute.|Als Nomen bin ich der Anfang des Tages.|morgen|gestern,nie|Abend,Nacht|übermorgen: Das ist ein Tag zu spät.
Als Pronomen begleite ich etwas, das ihm gehört.|Als Verb bin ich die Grundform von «ist».|sein|mein,euer|haben,werden|haben: Die Grundform von «hat» ist eine andere.
Als Verb brauche ich Flügel.|Als Nomen bin ich mehrere kleine Tiere.|fliegen|lesen,sitzen|Elefanten,Steine|mücken: Das passt zum zweiten Satz. Aber ist es auch ein Verb?
Ich bin ein Adjektiv.|Ich bin die zweite Stufe von «gut».|besser|Messer,bald|guter,schöner|gut: Das ist die Grundform. Gesucht ist die zweite Stufe.
Ich bin eine Partikel.|Nimmt man mir ein s weg, bin ich ein Pronomen.|dass|Fass,nass|weil,ob|das: Das ist das Pronomen. Gesucht ist die Partikel.
Ich bin ein Verb in der Grundform.|Gestern hiess ich «ging».|gehen|Gang,ging|laufen,rennen|geht: Das ist nicht die Grundform.
Als Nomen zeigen mich Kinder, die nicht gehorchen.|Als Partikel stehe ich in «… des Regens gehen wir hinaus».|trotz|Geduld,Hunger|mit,auf|wegen: Das passt in den zweiten Satz. Aber zeigen das Kinder, die nicht gehorchen?
Als Verb sage ich, was Äpfel am Baum tun.|Als Nomen bin ich aus Gummi.|reifen|singen,laufen|Fenster,Bücher|wachsen: Das tun Äpfel auch. Aber passt der zweite Satz?
Als Nomen habe ich Räder.|Als Verb brauche ich Mut.|wagen|Tisch,Schuh|schlafen,sitzen|auto: Das hat Räder. Aber ist es auch ein Verb?
Als Nomen schreibe ich Gedichte.|Als Adjektiv bin ich die zweite Stufe von «dicht».|dichter|Bäcker,Koch|enger,dick|dicht: Das ist die Grundform. Gesucht ist die zweite Stufe.
Als Verb brauche ich Messer und Gabel.|Als Nomen stehe ich auf dem Tisch.|essen|schwimmen,rufen|Himmel,Keller|suppe: Die steht auf dem Tisch. Aber ist es auch ein Verb?
Als Nomen bekommst du mich, wenn du hilfst.|Als Partikel stehe ich in «… deiner Hilfe klappt es».|dank|Strafe,Fieber|über,ohne|lob: Das bekommst du auch. Aber ist es auch eine Partikel?
Ich bin ein Adjektiv.|Rückwärts gelesen bin ich ein Nomen mit zwei Pfosten.|rot|Boot,Wort|gut,neu|tor: Das ist das Wort rückwärts. Lies es andersherum.
Ich bin das Gegenteil von «immer».|Rückwärts gelesen bin ich ein Artikel.|nie|oft,heute|kaum,mal|ein: Das ist das Wort rückwärts. Lies es andersherum.
Ich bin ein Verb.|Rückwärts gelesen nehme ich dir als Nomen die Sicht.|leben|Leber,eben|reden,malen|nebel: Das ist das Wort rückwärts. Lies es andersherum.
Ich bin eine Partikel und sage, wo etwas ist.|Rückwärts gelesen heisse ich genau gleich.|neben|immer,sehr|unter,hinter|nun: Das heisst rückwärts gleich. Aber sagt es, wo etwas ist?
Ich bin ein Pronomen und zeige, was uns gehört.|Ich habe fünf Buchstaben.|unser;unsre|Uhr,euch|mein,dein|euer: Das zeigt, was euch gehört.
Ich bin eine Partikel und sage, wo etwas ist.|Mit einem T statt dem H bin ich ein Lebewesen.|hier|Bier,vier|dort,nah|tier: Das ist das Wort mit dem T. Setze das H ein.
Ich bin eine Partikel und kann zwei Wörter verbinden.|Mit einem H davor kann ich bellen.|und|rund,Mund|oder,aber|hund: So heisst das Wort mit dem H. Lass das H weg.`
export function werBinIch(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9960 + s)
  if (s === 1) return zeilen(RAETSEL1).map((zeile, nr): Roh => {
    const [n, wort, text] = zeile.split('|'), art = Number(n), falsch = ALLE.filter((a) => a !== art), drei = [0, 1, 2].map((k) => falsch[(k + nr) % 4])
    const lob = `«${wort}» passt zum Rätsel.`
    return {
      art: 'r1', frage: `${sagt(text)} Welche Wortart bin ich?`, weg: `${PASST[art]} Darum ist die Antwort: ${WORTFARBEN[art]}.`,
      wahl: [{ text: WORTFARBEN[art], feedback: '' }, ...drei.map((a) => ({ text: WORTFARBEN[a], feedback: `${a === 3 ? 'Das sind Wörter wie «ich», «mein» und «der».' : PASST[a]} Passt das zum Rätsel?` }))],
      hinweise: ['Suche ein Wort, das zum Rätsel passt.', 'Mache mit deinem Wort die Probe: Kannst du es steigern, in die Vergangenheit setzen, oder bleibt es immer gleich?', `${WORTFARBEN[drei[0]]} ist es nicht. Was bleibt übrig?`],
      schritte: () => [wahlKarte('Ein Beispiel suchen', `${sagt(text)} Auf welches Wort passt das?`, mische(z, [wort, ...drei.map((a) => BEISPIEL[a])]), wort, 'Prüfe jedes Wort einzeln.', lob),
        spielKarte('Die Wortart bestimmen', `Welche Wortart hat «${wort}»? Male es an.`, { art: 'sSatz', woerter: [wort], richtig: [String(art)], farben: ALLE }, `«${wort}» ist ${art === 0 && wort === 'LAUFEN' ? 'nach «beim» ' : ''}${einName(art)}. ${PASST[art]}`)],
    }
  })
  if (s === 2) return zeilen(RAETSEL2).map((zeile): Roh => {
    const [typ, satz, g] = zeile.split('|'), l = satz.split(' ').map((x) => ({ t: x.replace(/^[+!]/, ''), k: '+!'.includes(x[0]) ? x[0] : '' })), wort = (i: number) => nurWort(l[i].t)
    const [eins, zwei, aber] = TEILE[typ](g), ziel = l.findIndex((x) => x.k === '!'), passend = l.flatMap((x, i) => (x.k ? [i] : []))
    const nurEins = (i: number) => `Auf «${wort(i)}» passt der erste Teil des Rätsels. ${aber(wort(i))}`
    const erster = passend.find((i) => i !== ziel)!
    return {
      art: `r2${typ}`, frage: `${sagt(`${eins}, und ${zwei}.`)} Welches Wort bin ich? Tippe es an.`, weg: `Gesucht ist «${wort(ziel)}». Nur auf dieses Wort passen beide Teile des Rätsels.`,
      spiel: { art: 'sSatz', woerter: l.map((x) => x.t), richtig: l.map((x) => (x.k === '!' ? '4' : '')), farben: [4], fallen: l.map((x, i) => (x.k === '+' ? nurEins(i) : x.k ? '' : `Auf «${wort(i)}» passt schon der erste Teil des Rätsels nicht.`)) },
      hinweise: ['Prüfe jeden Teil des Rätsels einzeln.', HILFE[typ], `«${wort(erster)}» ist es nicht. Darauf passt nur der erste Teil des Rätsels.`],
      schritte: () => [spielKarte('Der erste Teil', `${sagt(`${eins}.`)} Tippe alle Wörter an, auf die das passt.`, { art: 'sSatz', woerter: l.map((x) => x.t), richtig: l.map((x) => (x.k ? '4' : '')), farben: [4], fallen: l.map((x, i) => (x.k ? '' : `Auf «${wort(i)}» passt das nicht. ${HILFE[typ]}`)), fehlt: HILFE[typ] }, `Der erste Teil passt auf ${passend.length} Wörter. Der zweite Teil entscheidet.`),
        spielKarte('Der zweite Teil', `${sagt(`${zwei[0].toUpperCase()}${zwei.slice(1)}.`)} Welches Wort bleibt übrig?`, { art: 'sSatz', woerter: passend.map(wort), richtig: passend.map((i) => (i === ziel ? '4' : '')), farben: [4], fallen: passend.map((i) => (i === ziel ? '' : `Prüfe «${wort(i)}» im Satz: ${aber(wort(i)).replace(/^Aber (.)/, (_, c: string) => c.toUpperCase())}`)) }, `Auf «${wort(ziel)}» passen beide Teile.`)],
    }
  })
  return zeilen(RAETSEL3).map((zeile): Roh => {
    const [a, b, loes, fa, fb, f] = zeile.split('|'), richtig = loes.split(';'), r = richtig[0], [wert, text] = f.split(': ')
    const karte = (titel: string, satz: string, falsch: string) => wahlKarte(titel, `${sagt(satz)} Auf welches Wort passt das?`, mische(z, [r, ...falsch.split(',')]), r, 'Prüfe jedes Wort einzeln.', `Das passt auf «${r}».`)
    return {
      art: 'r3', frage: `${sagt(`${a} ${b}`)} Welches Wort bin ich?`, weg: `Gesucht ist «${r}». Auf dieses Wort passen beide Sätze.`,
      spiel: { art: 'sForm', reihe: ['Ich bin: □'], richtig, fehler: [{ wert, text }], tipp: 'Dein Wort muss zu beiden Sätzen passen. Prüfe sie einzeln.' },
      hinweise: ['Prüfe jeden Satz des Rätsels einzeln.', 'Suche zuerst mehrere Wörter, die zum ersten Satz passen. Prüfe sie dann mit dem zweiten.', `Das Wort hat ${r.length} Buchstaben. Der erste ist ein ${r[0].toUpperCase()}.`],
      schritte: () => [karte('Der erste Satz', a, fa), karte('Der zweite Satz', b, fb)],
    }
  })
}
