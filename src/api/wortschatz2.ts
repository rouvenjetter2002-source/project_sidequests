/*
  «Wortschatz und Wortbildung», Level 2: Vorsilben und Nachsilben (docs/WORTSCHATZ-STUFE-2.md).
  Jedes Wort ist von Hand ausgewählt. Nicht dabei: Wörter, bei denen ohne die Vorsilbe kein Wort bleibt (beginnen, vergessen),
  und Vorsilben, die man abtrennen kann (aufstehen).
*/
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { gross, wahlKarte, zeilen } from './faelle2'
import { wortSchluessel, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

type Tipps = Record<string, string>
type Baustein = Extract<ErkBild, { art: 'bausteine' }>['teile'][number]
/** Farben der Bausteine (WORTFARBEN) */
const VOR = 17, STAMM = 18, NACH = 19
/** Ein Wort antippen: genau die markierten sind richtig */
export const antippen = (woerter: string[], an: boolean[], falle: (w: string, i: number) => string, fehlt = 'Es sind mehrere.'): SatzSpiel => ({ art: 'sSatz', woerter, richtig: an.map((x) => (x ? '4' : '')), farben: [4], fallen: woerter.map((w, i) => (an[i] ? '' : falle(w, i))), fehlt })

/* ---------- 1. Bausteine anmalen ---------- */
const MALEN = [
  'ver-kauf-en be-mal-en ent-lad-en zer-reiss-en miss-trau-en ver-steck-en er-zähl-en be-schreib-en ver-salz-en ent-deck-en zer-brech-en ver-teil-en er-find-en be-sprech-en zer-schneid-en miss-acht-en ver-brenn-en ent-komm-en er-rat-en zer-drück-en ver-schenk-en be-lohn-en er-wart-en ent-spann-en',
  'freund-lich Wohn-ung Krank-heit Freund-schaft Sauber-keit wind-ig ess-bar zahn-los herz-lich Zeichn-ung Dunkel-heit Mann-schaft Heiter-keit eck-ig trink-bar schmerz-los neid-isch stürm-isch Heiz-ung Klug-heit Nachbar-schaft Tapfer-keit mut-ig end-los',
  'un-freund-lich Ver-spät-ung Be-lohn-ung Ent-deck-ung Er-find-ung Ver-kleid-ung un-sport-lich un-teil-bar un-ruh-ig un-end-lich Er-zähl-ung Be-zahl-ung Ver-schmutz-ung un-lös-bar Ent-spann-ung Un-klar-heit Un-sicher-heit Be-schreib-ung Ent-fern-ung Er-fahr-ung Zer-stör-ung Ver-pack-ung un-dank-bar un-heil-bar',
].map((t) => t.split(' ').map((w) => w.split('-')))
const NAMEN = ['Vorsilbe', 'Stamm', 'Nachsilbe']
function anmalen(s: Schwierigkeit): Roh[] {
  return MALEN[s - 1].map((t): Roh => {
    const farben = s === 1 ? [VOR, STAMM, 0] : s === 2 ? [STAMM, NACH] : [VOR, STAMM, NACH], ganz = t.join(''), kern = farben.indexOf(STAMM), malbar = farben.filter(Boolean)
    const teile = t.map((x, i): Baustein => ({ t: x, f: farben[i] || undefined })), wo = (i: number) => (i < kern ? 'vor' : 'hinter')
    const richtig = s === 3 ? t.flatMap((x, i) => [...x].map(() => String(farben[i]))) : farben.map((f) => (f ? String(f) : ''))
    const nameKarte = (i: number) => wahlKarte('Der Name', `«${t[i]}» steht ${wo(i)} dem Stamm. Wie heisst dieser Baustein?`, { art: 'bausteine', teile: teile.map((x, k) => (k === i || k === kern ? x : { t: x.t })), modus: 'farbe' }, NAMEN, NAMEN[farben[i] - VOR], 'Vor oder nach? Schau, wo der Baustein steht.', `«${t[i]}» ist die ${NAMEN[farben[i] - VOR]}.`)
    return {
      art: `a${s}`, frage: s === 1 ? 'Male die Vorsilbe und den Stamm an.' : s === 2 ? 'Male den Stamm und die Nachsilbe an.' : 'Male die Vorsilbe, den Stamm und die Nachsilbe an.',
      weg: `${t.map((x, i) => (farben[i] ? `«${x}» ist ${farben[i] === STAMM ? 'der' : 'die'} ${NAMEN[farben[i] - VOR]}` : '')).filter(Boolean).join(', ')}.${s === 1 ? ' «en» ist nur die Endung.' : ''}`,
      spiel: { art: 'sSatz', woerter: s === 3 ? [...ganz] : t, richtig, farben: malbar, bausteine: s === 3 ? 'buchstaben' : 'stuecke' },
      hinweise: ['Welcher Teil sagt, worum es geht?', `Dieser Teil ist der Stamm. ${s === 2 ? '' : 'Davor steht die Vorsilbe'}${s === 3 ? ', dahinter die Nachsilbe' : s === 2 ? 'Dahinter steht die Nachsilbe' : ''}.`, `Ein Beispiel mit einem anderen Wort: ${['Bei «versüssen» ist «ver» die Vorsilbe und «süss» der Stamm.', 'Bei «Reinheit» ist «rein» der Stamm und «heit» die Nachsilbe.', 'Bei «Unreinheit» ist «un» die Vorsilbe, «rein» der Stamm und «heit» die Nachsilbe.'][s - 1]}`],
      schritte: () => [spielKarte('Der Stamm', `Welcher Teil von «${ganz}» sagt, worum es geht? Tippe ihn an.`, antippen(t, farben.map((f) => f === STAMM), (w, i) => `«${w}» steht ${wo(i)} dem wichtigsten Teil. Allein sagt es fast nichts.`), `«${t[kern]}» ist der Stamm.`, '', { art: 'bausteine', teile: teile.map((x, i) => (i === kern ? x : { t: x.t })), modus: 'farbe' }),
        ...farben.flatMap((f, i) => (f === VOR || f === NACH ? [nameKarte(i)] : []))],
    }
  })
}

/* ---------- 2. Vorsilbe oder nicht? ---------- */
const MIT = {
  be: 'besuchen bestellen beachten begleiten bewachen behandeln behalten berühren betreten besiegen benutzen besitzen bestrafen bedecken bewundern belauschen',
  er: 'erkennen erleben erreichen ersetzen erfahren erblicken erfüllen erwachen',
  un: 'unklar unfair ungern unecht unreif unsicher ungesund unbequem unwichtig unmöglich unschuldig unhöflich Unglück Unwetter Unkraut Unsinn Unfall Unruhe ungenau unpraktisch unpünktlich unvorsichtig unwahr Unrecht',
}
/** Gleicher Anfang, aber keine Vorsilbe: Ohne den Anfang bleibt kein Wort */
const OHNE = {
  be: ['bellen beten beissen betteln bequem', 'Besen Becher Beere Bett Beule Benzin Beil Becken'],
  er: ['ernst erste', 'Erde Erbse Ernte Erdbeere'],
  un: ['unten unter uns und unser unterwegs', 'Uniform Universum Unterricht Unterhemd Untertasse'],
}
const KORB_MIT = 'BEZAHLEN BEKOMMEN VERSTEHEN ENTLASSEN ERTRINKEN VERBIETEN ZERPLATZEN MISSTRAUEN UNGEDULD UNORDNUNG BEWERFEN BEGRÜSSEN VERSPRECHEN ERSCHRECKEN ENTFÜHREN ENTLAUFEN ZERLEGEN VERBESSERN UNHEIMLICH BELADEN ERWÄRMEN VERPASSEN VERFOLGEN BEFRAGEN'.split(' ')
const KORB_OHNE = 'BETEN ERDE UNTEN BELLEN ENTE ERNST BESEN UNIFORM ERBSE BECHER UNTER VERS BEISSEN ERNTE UNS BEULE BETTELN UNIVERSUM BENZIN BECKEN ERDBEERE BEERE BEQUEM BETT'.split(' ')
const vorsilbeVon = (w: string) => /^(be|ent|er|miss|un|ver|zer)/i.exec(w)![0]
/** Der Rest als eigenes Wort: Nomen bleiben gross (Unglück, Glück) */
const freiesWort = (w: string, v: string) => (w[0] === w[0].toLowerCase() ? w.slice(v.length) : gross(w.slice(v.length)))
/** Decke den Anfang zu: Was bleibt? */
function probeKarten(wort: string, echt: boolean): ErkKarte[] {
  const v = vorsilbeVon(wort), rest = wort.slice(v.length), frei = freiesWort(wort, v), kl = v.toLowerCase(), teile: Baustein[] = [{ t: v, f: VOR }, { t: rest }]
  const ja = `Ja. «${kl}» ist hier eine Vorsilbe.`, nein = `Nein. «${kl}» ist hier keine Vorsilbe.`, wahl = [ja, nein, `Ja. «${kl}» ist aber keine Vorsilbe.`]
  return [
    wahlKarte('Zudecken', `Decke «${v}» bei «${wort}» zu. Was bleibt übrig?`, { art: 'bausteine', teile, modus: 'zu' }, [...new Set([rest, wort.slice(v.length + 1) || wort, wort.slice(v.length - 1)])].sort(), rest, `Decke nur «${v}» zu, nicht mehr und nicht weniger.`, `Übrig bleibt «${rest}».`),
    wahlKarte('Gibt es das Wort?', `Gibt es das Wort «${frei}»?`, { art: 'bausteine', teile: echt ? teile : [{ t: v }, { t: rest }], modus: echt ? 'auf' : 'ganz' }, wahl, echt ? ja : nein, 'Sprich nur diesen Rest laut. Kennst du das Wort?', echt ? `«${frei}» gibt es. Also ist «${kl}» eine Vorsilbe.` : `«${frei}» gibt es nicht. «${wort}» gehört ganz zusammen.`),
  ]
}
const PROBE_HINWEISE: Roh['hinweise'] = ['Decke die ersten Buchstaben mit dem Finger zu. Was bleibt übrig?', 'Bleibt ein richtiges Wort übrig, dann ist der Anfang eine Vorsilbe.', 'Ein Beispiel mit anderen Wörtern: Bei «bemalen» bleibt «malen». Bei «Berg» bleibt «rg».']
function vorsilbeOderNicht(s: Schwierigkeit): Roh[] {
  if (s === 3) return KORB_MIT.map((_, i): Roh => {
    /* Meist zwei und zwei, manchmal eine und drei */
    const nMit = [2, 1, 2, 3][i % 4], n = 24, mit = [0, 7, 13].slice(0, nMit).map((d) => KORB_MIT[(i + d) % n]), ohne = [0, 5, 11].slice(0, 4 - nMit).map((d) => KORB_OHNE[(i + d) % n])
    const alle = [...mit.map((w) => ({ w, k: 0 })), ...ohne.map((w) => ({ w, k: 1 }))].sort((a, b) => a.w.slice(-3).localeCompare(b.w.slice(-3)))
    return {
      art: `b3${nMit}`, frage: 'Hat das Wort eine Vorsilbe? Lege die Karten in die Körbe.', weg: `Mit Vorsilbe: ${mit.map((w) => `${vorsilbeVon(w)}-${w.slice(vorsilbeVon(w).length)}`).join(', ')}.`,
      spiel: { art: 'sKoerbe', koerbe: ['mit Vorsilbe', 'ohne Vorsilbe'], karten: alle.map((x) => x.w), richtig: alle.map((x) => x.k), tipp: '', tipps: alle.map(({ w }) => `Decke bei «${w}» den Anfang «${vorsilbeVon(w)}» zu. Dann bleibt «${w.slice(vorsilbeVon(w).length)}». Gibt es dieses Wort?`) },
      hinweise: PROBE_HINWEISE, schritte: () => [...probeKarten(mit[0], true), probeKarten(ohne[0], false)[1]],
    }
  })
  const liste = s === 1 ? [...MIT.be.split(' ').map((w) => ({ w, v: 'be' as const })), ...MIT.er.split(' ').map((w) => ({ w, v: 'er' as const }))] : MIT.un.split(' ').map((w) => ({ w, v: 'un' as const }))
  return liste.map(({ w, v }, i): Roh => {
    const [kl, gr] = OHNE[v].map((x) => x.split(' ')), klein = w[0] === w[0].toLowerCase(), a = klein ? 1 + (i % 2) : 1, falsch = [...Array.from({ length: a }, (_, k) => kl[(i + k) % kl.length]), ...Array.from({ length: 3 - a }, (_, k) => gr[(i + k) % gr.length])]
    return {
      art: `b${s}${v}`, frage: `Welches Wort hat die Vorsilbe «${v}-»?`, weg: `Ohne «${v}» bleibt «${freiesWort(w, v)}». Dieses Wort gibt es.`,
      wahl: [{ text: w, feedback: '' }, ...falsch.map((x) => ({ text: x, feedback: `Decke «${x.slice(0, v.length)}» zu. Dann bleibt «${x.slice(v.length)}». Gibt es dieses Wort?` }))],
      hinweise: PROBE_HINWEISE, schritte: () => [...probeKarten(falsch[0], false), probeKarten(w, true)[1]],
    }
  })
}

/* ---------- 3. Vorsilbe einsetzen ---------- */
/** Was die Verben bedeuten. Damit erklärt die Rückmeldung, warum eine Vorsilbe nicht passt */
const HEISST: Record<string, string> = Object.fromEntries(zeilen(`
verlaufen=den Weg nicht finden
entlaufen=weglaufen
besuchen=zu jemandem gehen
versuchen=etwas probieren
ersuchen=um etwas bitten
zerreissen=in Stücke reissen
entreissen=jemandem etwas wegnehmen
versalzen=zu viel Salz hineingeben
entsalzen=das Salz herausnehmen
verfolgen=jemandem nachlaufen
befolgen=tun, was jemand sagt
erfolgen=geschehen
entdecken=etwas Neues finden
bedecken=etwas darüberlegen
verdecken=etwas davorstellen
erzählen=etwas mündlich berichten
verzählen=falsch zählen
bezahlen=Geld für etwas geben
bekleben=etwas daraufkleben
verkleben=fest zusammenkleben
entspannen=sich ausruhen
verspannen=harte Muskeln bekommen
zerstören=etwas ganz kaputt machen
verstören=jemandem Angst machen
verraten=ein Geheimnis weitersagen
erraten=die Lösung selbst finden
beraten=jemandem Tipps geben
beladen=etwas hineinlegen
entladen=alles herausnehmen
verladen=Waren in ein Fahrzeug bringen
verkaufen=etwas für Geld weggeben
verschlafen=zu lange schlafen
erkennen=wissen, wer es ist
verkennen=jemanden falsch einschätzen
verteilen=allen etwas geben
zerteilen=in Stücke schneiden
erteilen=zum Beispiel einen Auftrag geben
entkommen=fliehen
bekommen=etwas erhalten
verkommen=schlecht werden
zerbrechen=in Stücke gehen
verschreiben=falsch schreiben
berühren=etwas anfassen
verstehen=wissen, was gemeint ist
zerplatzen=mit einem Knall kaputtgehen
verpassen=zu spät kommen
belohnen=jemandem zum Dank etwas geben
erfinden=sich etwas Neues ausdenken
vertippen=eine falsche Taste drücken
misstrauen=jemandem nicht glauben
vertrauen=jemandem glauben
missraten=nicht gelingen
bestellen=sagen, was man haben will
verkleiden=ein Kostüm anziehen
verstecken=dafür sorgen, dass man etwas nicht findet
zerschneiden=mit der Schere kleine Stücke machen
beantworten=eine Antwort geben
ertrinken=im Wasser sterben
entfernen=weit weg sein
verbrennen=an etwas Heissem Schaden nehmen
verwechseln=jemanden für einen anderen halten
zerschlagen=mit einem Schlag kaputt machen
zerbeissen=mit den Zähnen kaputt machen
verbinden=einen Verband anlegen
verzaubern=durch Zauber verwandeln
`).map((t) => t.split('=') as [string, string]))
/** Satz | Vorsilbe | Grundform ohne Vorsilbe | andere Vorsilben */
const SATZ1 = `
Ich finde den Weg nicht. Ich habe mich □laufen.|ver|laufen|ent be zer
Unser Hund ist aus dem Garten □laufen.|ent|laufen|ver be zer
Lea will ihre Oma am Sonntag □suchen.|be|suchen|ver er zer
Tim will heute zum ersten Mal einen Handstand □suchen.|ver|suchen|be er zer
Das Baby will das Papier □reissen.|zer|reissen|ent be ver
Papa hat die Suppe □salzen. Jetzt schmeckt sie nicht mehr.|ver|salzen|ent be zer
Der Polizist □folgt den Dieb durch die ganze Stadt.|ver|folgen|be er zer
Kolumbus hat Amerika □deckt.|ent|decken|be ver zer
Oma soll uns eine Geschichte □zählen.|er|zählen|ver ent zer
An der Kasse muss man □zahlen.|be|zahlen|ver ent zer
Ich will mein Heft mit bunten Bildern □kleben.|be|kleben|ver ent zer
Nach dem langen Tag will Papa sich auf dem Sofa □spannen.|ent|spannen|ver be zer
Der Bagger □stört das alte Haus.|zer|stören|ver be ent
Das ist ein Geheimnis. Du darfst es niemandem □raten.|ver|raten|er be zer
Ich sage dir die Lösung nicht. Du musst sie selbst □raten.|er|raten|ver be zer
Vor den Ferien müssen wir das Auto mit Koffern □laden.|be|laden|ent ver zer
Der volle Lastwagen ist am Ziel. Jetzt müssen wir ihn □laden.|ent|laden|be ver zer
Mia hat ihr altes Velo für 50 Franken □kauft.|ver|kaufen|er be zer
Der Wecker hat nicht geläutet. Ich habe □schlafen.|ver|schlafen|be er zer
Die Lehrerin hat mich auf dem alten Foto sofort □kannt.|er|kennen|ver be ent
Der Koch □teilt die Suppe auf vier Teller.|ver|teilen|er zer be
Papa will das Poulet mit dem Messer in kleine Stücke □teilen.|zer|teilen|ver er be
Der Räuber ist aus dem Gefängnis □kommen.|ent|kommen|be ver zer
Zum Geburtstag habe ich ein Velo □kommen.|be|kommen|ent ver zer`
/** Satz | Vorsilbe und Grundform zu jeder Lücke */
const SATZ2 = `
Das Glas fiel hinunter und ist □brochen.|zer brechen
Der Brief kam nicht an. Ich habe mich bei der Adresse □schrieben.|ver schreiben
Der Ofen ist heiss. Du darfst ihn nicht □rühren.|be rühren
Ben hat die Frage falsch □standen.|ver stehen
Der Ballon flog in die Dornen und ist □platzt.|zer platzen
Wir haben im Wald zufällig eine geheime Höhle □deckt.|ent decken
Der Zug ist schon weg. Ich habe ihn □passt.|ver passen
Der Hund war brav. Mit einem Guetzli will ich ihn □lohnen.|be lohnen
Weisst du, wer das Telefon □funden hat?|er finden
Am Telefon habe ich eine falsche Zahl gedrückt. Ich habe mich □tippt.|ver tippen
Tim lügt oft. Darum □traue ich ihm.|miss trauen
Ich glaube Lea alles, denn ich □traue ihr.|ver trauen
Der Kuchen ist zu lange im Ofen gewesen und ganz □raten.|miss raten
Wir haben Hunger und wollen eine Pizza □stellen.|be stellen
Die Kinder haben sich als Piraten □kleidet.|ver kleiden
Die Katze hat sich unter dem Bett □steckt.|ver stecken
Nimm die Schere und □schneide das Papier in viele kleine Stücke.|zer schneiden
Du hast mich etwas gefragt. Ich will deine Frage gern □antworten.|be antworten
Ohne die Rettung wäre das Kind im See □trunken.|er trinken
Ich höre dich nicht. Du bist zu weit □fernt.|ent fernen
Ich habe mir am heissen Herd die Finger □brannt.|ver brennen
Der Hund hat den Schuh in viele Fetzen □rissen.|zer reissen
Tim und sein Bruder sehen gleich aus. Ich habe die beiden □wechselt.|ver wechseln
Der Stein hat die Fensterscheibe □schlagen.|zer schlagen`
const SATZ3 = `
Der Dieb wollte □kommen, aber Lea hat ihn □kannt.|ent kommen|er kennen
Wir wollten Oma □suchen, aber wir haben den Zug □passt.|be suchen|ver passen
Der Hund hat den Ball □bissen und sich dann im Keller □steckt.|zer beissen|ver stecken
Du musst das Rätsel selbst □raten, denn ich will dir die Lösung nicht □raten.|er raten|ver raten
Mia hat ihr altes Velo □kauft und mit dem Geld ein neues □stellt.|ver kaufen|be stellen
Der Blitz hat das Dach □stört, und das ganze Holz ist □brannt.|zer stören|ver brennen
Nina hat sich im Wald □laufen, aber ein Jäger hat sie zum Glück □deckt.|ver laufen|ent decken
Erst habe ich dem Mann □traut, aber dann hat er mich □logen.|ver trauen|be lügen
Der Gast hat ein Glas □schlagen und musste es □zahlen.|zer schlagen|be zahlen
Der Wecker war kaputt. Ich habe □schlafen und den Bus □passt.|ver schlafen|ver passen
Die Forscherin hat eine neue Insel □deckt und sie genau □schrieben.|ent decken|be schreiben
Lea hat mir einen Witz □zählt, aber ich habe ihn nicht □standen.|er zählen|ver stehen
Der Kuchen ist uns □raten. Darum □stellen wir jetzt eine Torte.|miss raten|be stellen
Der Hund ist □laufen, aber eine Nachbarin hat ihn zum Glück □kannt.|ent laufen|er kennen
Tim hat den Brief □rissen und die Stücke unter dem Teppich □steckt.|zer reissen|ver stecken
Zuerst müssen wir den leeren Wagen □laden. Am Ziel müssen wir ihn wieder □laden.|be laden|ent laden
Die Ärztin hat mein Knie □bunden und mir alles genau □klärt.|ver binden|er klären
Die Hexe hat den Prinzen in einen Frosch □zaubert und den Brief in Stücke □rissen.|ver zaubern|zer reissen
Ben hat sich als Clown □kleidet. Darum habe ich ihn nicht □kannt.|ver kleiden|er kennen
Der Verkäufer hat sich □zählt. Darum habe ich zu viel Geld □kommen.|ver zählen|be kommen
Die Maus konnte der Katze □kommen und hat sich im Loch □steckt.|ent kommen|ver stecken
Das Kind hat die Vase □brochen und wollte die Scherben □stecken.|zer brechen|ver stecken
Ich habe die Aufgabe falsch □standen und mich dann noch □rechnet.|ver stehen|ver rechnen
Die Polizei hat den Räuber □folgt, aber er ist □kommen.|ver folgen|ent kommen`
/** Die Lücke vor einem Wort. Das unsichtbare Zeichen verhindert, dass die Zeile dazwischen umbricht */
const LUECKE = '…\u2060'
const VORSILBEN = ['be', 'ent', 'er', 'miss', 'ver', 'zer']
/** Tipp zu einer falschen Vorsilbe: was dieses Wort heisst, sonst laut lesen */
const falschTipp = (v: string, verb: string) => (HEISST[v + verb] ? `«${gross(v + verb)}» heisst: ${HEISST[v + verb]}. Ist das hier gemeint?` : `Lies den Satz laut mit «${v}». Passt das Wort?`)
/** Was ist gemeint, und welche Vorsilbe gehört dazu? */
function sinnKarten(satz: string, v: string, verb: string, form: string, andere: string[], weiter = false): ErkKarte[] {
  const soll = HEISST[v + verb], nah = andere.map((x) => HEISST[x + verb]).filter(Boolean), fremd = Object.values(HEISST), start = fremd.indexOf(soll)
  const sinn = [...new Set([soll, ...nah, fremd[(start + 17) % fremd.length], fremd[(start + 34) % fremd.length]])].slice(0, 3).sort(), worte = [v, ...andere.slice(0, 2)]
  const wort = { ...wahlKarte('Die Vorsilbe', weiter ? `Nun zu ${satz.split(LUECKE + form).length > 2 ? 'dem zweiten ' : ''}«${LUECKE}${form}». Gemeint ist: ${soll}. Welches Wort passt dazu?` : `${gross(soll)}: Welches Wort passt dazu?`, { art: 'bausteine', teile: [{ t: v, f: VOR }, { t: verb }], modus: 'dazu' }, worte.map((x) => x + verb).sort(), v + verb, 'Setze jedes Wort in den Satz ein.', `«${gross(v)}» passt: ${v}${verb}.`), tippZu: (e: string) => falschTipp(worte.find((x) => x + verb === e) ?? v, verb) }
  return weiter ? [wort] : [wahlKarte('Was ist gemeint?', `«${satz}» Was ist mit ${satz.split(LUECKE + form).length > 2 ? 'dem ersten ' : ''}«${LUECKE}${form}» gemeint?`, null, sinn, soll, 'Stell dir vor, was im Satz geschieht.', `Gemeint ist: ${soll}.`), wort]
}
function vorsilbeEinsetzen(s: Schwierigkeit): Roh[] {
  const regel = '«zer» heisst oft kaputt. «ent» heisst oft weg. «ver» heisst oft falsch oder fort.'
  const beispiel = (r: string[]) => (r.includes('zer') ? 'Ein Beispiel mit einem anderen Wort: Wer beim Reden einen Fehler macht, hat sich versprochen.' : 'Ein Beispiel mit einem anderen Wort: Ein Tisch mit vielen Kratzern ist zerkratzt.')
  if (s === 1) return zeilen(SATZ1).map((t): Roh => {
    const [satz, v, verb, rest] = t.split('|'), andere = rest.split(' '), mitPunkten = satz.replace('□', LUECKE)
    return {
      art: `c1${v}`, frage: `«${mitPunkten}» Welche Vorsilbe passt?`, weg: `${satz.replace('□', v)} «${gross(v + verb)}» heisst: ${HEISST[v + verb]}.`,
      wahl: [{ text: v, feedback: '' }, ...andere.map((x) => ({ text: x, feedback: falschTipp(x, verb) }))],
      hinweise: ['Was passiert in diesem Satz? Sag es mit eigenen Worten.', 'Probiere jede Vorsilbe im Satz laut aus.', beispiel([v])],
      schritte: () => sinnKarten(mitPunkten, v, verb, /□([a-zäöü]+)/.exec(satz)![1], andere),
    }
  })
  return zeilen(s === 2 ? SATZ2 : SATZ3).map((t): Roh => {
    const [satz, ...l] = t.split('|'), paare = l.map((x) => x.split(' ')), formen = [...satz.matchAll(/□([a-zäöü]+)/g)].map((m) => m[1]), soll = paare.map(([v]) => v); let i = 0
    const voll = satz.replace(/□/g, () => soll[i++]), punkte = satz.replace(/□/g, LUECKE)
    const andere = paare.map(([v, verb]) => [...VORSILBEN.filter((x) => x !== v && HEISST[x + verb]), ...['ver', 'ent', 'be', 'zer'].filter((x) => x !== v && !HEISST[x + verb])].slice(0, 2))
    return {
      art: `c${s}${soll.join('')}`, frage: `${s === 2 ? 'Welche Vorsilbe passt' : 'Welche Vorsilben passen'}? Zur Auswahl: ${VORSILBEN.join(', ')}.`, weg: voll,
      spiel: { art: 'sFall', satz, grund: soll, ohneGrund: true, endung: true, richtig: soll, verb: paare.map(([v, verb], k) => ({ ...Object.fromEntries(VORSILBEN.filter((x) => x !== v).map((x) => [x, falschTipp(x, verb)])), ...Object.fromEntries(VORSILBEN.map((x) => [wortSchluessel(x + formen[k]), 'Schreibe nur die Vorsilbe, nicht das ganze Wort.'])) })), eigen: paare.map(() => `Schreibe eine dieser Vorsilben: ${VORSILBEN.join(', ')}.`) },
      hinweise: ['Was passiert in diesem Satz? Sag es mit eigenen Worten.', regel, beispiel(soll)],
      schritte: () => paare.flatMap(([v, verb], k) => sinnKarten(punkte, v, verb, formen[k], andere[k], k > 0)),
    }
  })
}
Object.assign(HEISST, { belügen: 'nicht die Wahrheit sagen', beschreiben: 'sagen, wie etwas aussieht', erklären: 'sagen, wie etwas geht', verrechnen: 'beim Rechnen einen Fehler machen' })

/* ---------- 4. Nachsilbe anhängen ---------- */
/** Grundwort und Nomen: «frei Frei-heit» */
const NOMEN1 = 'frei Frei-heit|mischen Misch-ung|ehrlich Ehrlich-keit|schön Schön-heit|Feind Feind-schaft|prüfen Prüf-ung|höflich Höflich-keit|frech Frech-heit|üben Üb-ung|echt Echt-heit|pünktlich Pünktlich-keit|Meister Meister-schaft|lösen Lös-ung|faul Faul-heit|traurig Traurig-keit|warnen Warn-ung|dumm Dumm-heit|Partner Partner-schaft|fröhlich Fröhlich-keit|öffnen Öffn-ung|klar Klar-heit|übel Übel-keit|blind Blind-heit|verwandt Verwandt-schaft'.split('|')
const NOMEN2 = 'zeichnen Zeichn-ung|krank Krank-heit|wohnen Wohn-ung|dunkel Dunkel-heit|rechnen Rechn-ung|sauber Sauber-keit|impfen Impf-ung|landen Land-ung|tapfer Tapfer-keit|kreuzen Kreuz-ung|retten Rett-ung|dankbar Dankbar-keit|heizen Heiz-ung|überraschen Überrasch-ung|klug Klug-heit|bedeuten Bedeut-ung|entschuldigen Entschuldig-ung|sicher Sicher-heit|einladen Einlad-ung|erkälten Erkält-ung|einsam Einsam-keit|ernähren Ernähr-ung|erinnern Erinner-ung|bewegen Beweg-ung'.split('|')
/** Nomen | Satz | Adjektive, die zählen */
const ADJEKTIV = `
Angst|Das Kind ist □.|ängst-lich angstvoll angsterfüllt
Sonne|Heute ist das Wetter □.|sonn-ig
Farbe|Der Regenbogen ist □.|farb-ig farbenfroh farbenprächtig
Salz|Das Meerwasser ist □.|salz-ig salzhaltig
Glück|Das Kind strahlt. Es ist □.|glück-lich glückselig
Staub|Niemand putzt den alten Schrank. Er ist □.|staub-ig staubbedeckt
Gefahr|Dieser Hund beisst. Er ist □.|gefähr-lich
Durst|Nach dem Turnen sind alle □.|durst-ig
Neid|Tim will auch so ein Velo haben. Er ist □.|neid-isch neiderfüllt
Natur|Dieser Saft ist ganz □.|natür-lich naturrein naturbelassen
Ruhe|Alle schlafen. Im Haus ist es □.|ruh-ig
Fehler|Das ganze Diktat stimmt. Es ist □.|fehler-los fehlerfrei
Kraft|Der Bär ist □.|kräft-ig kraftvoll
Sport|Nina turnt und schwimmt gern. Sie ist □.|sport-lich sportbegeistert
Punkt|Lea kommt nie zu spät. Sie ist □.|pünkt-lich
Rost|Das Velo stand lange im Regen. Es ist □.|rost-ig
Hilfe|Allein kann das Baby fast nichts tun. Es ist □.|hilf-los hilfsbedürftig hilfebedürftig
Stein|Der Weg auf den Berg ist □.|stein-ig
Kunst|Diese Blumen sind nicht echt. Sie sind □.|künst-lich
Fleiss|Ben übt jeden Tag. Er ist □.|fleiss-ig
Jahr|Das Dorffest gibt es einmal im Jahr. Es ist □.|jähr-lich
Gift|Diesen Pilz darfst du nicht essen. Er ist □.|gift-ig
Herbst|Die Blätter fallen. Es wird □.|herbst-lich
Vorsicht|Der Boden ist nass. Sei □!|vorsicht-ig`
const NACHSILBEN = ['heit', 'keit', 'ung', 'schaft']
function nachsilbe(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(ADJEKTIV).map((t): Roh => {
    const [nomen, satz, l] = t.split('|'), [erst, ...mehr] = l.split(' '), [stamm, end] = erst.split('-'), ganz = stamm + end, kl = nomen.toLowerCase(), umlaut = wortSchluessel(stamm) !== wortSchluessel(kl.slice(0, stamm.length)), weg = kl.length > stamm.length
    const verb: Tipps = {}, setze = (k: string, tipp: string) => { if (![ganz, ...mehr].some((x) => wortSchluessel(x) === wortSchluessel(k))) verb[wortSchluessel(k)] ??= tipp }
    setze(nomen, 'Das ist noch das Nomen. Hänge eine Nachsilbe an.')
    if (umlaut) setze(kl + end, 'Fast. Ein Buchstabe im Stamm ändert sich.')
    if (weg) setze(kl + end, `Fast. Ein Buchstabe am Schluss von «${nomen}» fällt weg.`)
    for (const e of ['ig', 'lich', 'isch', 'bar', 'los', 'haft', 'voll', 'sam']) for (const x of [stamm, kl]) setze(x + e, `${x === stamm ? 'Der Anfang stimmt. ' : ''}Probiere eine andere Nachsilbe und lies den Satz laut.`)
    const vokal = umlaut ? [...stamm].find((c) => 'äöü'.includes(c))! : '', alt = { ä: 'a', ö: 'o', ü: 'u' }[vokal] ?? ''
    const was = ['Es bleibt gleich.', umlaut ? `Aus «${alt}» wird «${vokal}».` : /[aou]/.test(kl) ? `Aus «${/[aou]/.exec(kl)![0]}» wird «${{ a: 'ä', o: 'ö', u: 'ü' }[/[aou]/.exec(kl)![0]]}».` : 'Der erste Buchstabe fällt weg.', `Das «${kl.at(-1)}» am Schluss fällt weg.`], richtigWas = umlaut ? was[1] : weg ? was[2] : was[0]
    const worte = [ganz, ...['isch', 'bar', 'lich', 'ig'].filter((e) => e !== end && !(end === 'isch' && e === 'ig')).slice(0, 2).map((e) => stamm + e)].sort()
    return {
      art: `d3${umlaut ? 'u' : weg ? 'e' : '0'}`, frage: 'Mache aus dem Nomen ein Adjektiv, das in den Satz passt.', weg: `${satz.replace('□', ganz)} Der Stamm ist «${stamm}», die Nachsilbe «${end}».`,
      spiel: { art: 'sFall', satz: `${nomen}:\n${satz}`, grund: [ganz], ohneGrund: true, richtig: [ganz], mehr: [mehr], genau: true, verb: [verb], eigen: [`Das Adjektiv beginnt wie «${nomen}». Was hängst du hinten an?`] },
      hinweise: ['Sprich das neue Wort laut. Klingt es so, wie du es kennst?', 'Mit «ig», «lich», «isch», «bar» und «los» entstehen Adjektive.', 'Ein Beispiel mit anderen Wörtern: Aus «Tag» wird «täglich», aus «Wolle» wird «wollig».'],
      schritte: () => [wahlKarte('Der Stamm', `Aus «${nomen}» wird ein Adjektiv. Was passiert mit dem Wort?`, { art: 'bausteine', teile: [{ t: stamm, vorher: nomen, f: STAMM }], modus: 'farbe' }, was, richtigWas, 'Sprich das Adjektiv laut, das du suchst.', `Der Stamm heisst jetzt «${stamm}».`),
        wahlKarte('Die Nachsilbe', `«${satz.replace(/□\.?/, '…')}» Welches Wort gibt es?`, { art: 'bausteine', teile: [{ t: stamm, f: STAMM }, { t: end, f: NACH }], modus: 'dazu' }, worte, ganz, 'Sprich alle drei Wörter laut.', `«${gross(end)}» passt: ${ganz}.`)],
    }
  })
  return (s === 1 ? NOMEN1 : NOMEN2).map((t): Roh => {
    const [grund, n] = t.split(' '), [stamm, end] = n.split('-'), ganz = stamm + end, ks = stamm.toLowerCase(), istVerb = end === 'ung', kg = grund.toLowerCase(), rest = kg.slice(ks.length)
    const verb: Tipps = {}, setze = (k: string, tipp: string) => { if (wortSchluessel(k) !== wortSchluessel(ganz)) verb[wortSchluessel(k)] ??= tipp }
    for (const e of NACHSILBEN) { if (istVerb) setze(kg + e, `Vom Verb bleibt nur der Stamm. Welcher Teil von «${grund}» fällt weg?`); setze(ks + e, 'Der Anfang stimmt. Sprich das Wort laut und probiere eine andere Nachsilbe.') }
    setze(grund, 'Das ist noch das alte Wort. Hänge eine Nachsilbe an.'); setze(`die ${ganz}`, '«Die» steht schon da. Schreibe nur das Nomen.'); setze(ks, 'Hier fehlt noch die Nachsilbe.')
    const falsch = NACHSILBEN.filter((e) => e !== end), stammWahl = [...new Set([ks, istVerb ? kg : `${ks}e`, ks.slice(0, -1)])].sort()
    return {
      art: `d${s}${end}`, frage: s === 1 ? `Aus «${grund}» wird «die ${stamm}…». Welche Nachsilbe passt?` : `Mache aus «${grund}» ein Nomen mit einer Nachsilbe.`, weg: `Aus «${grund}» wird die ${ganz}.${istVerb ? ` Vom Verb bleibt der Stamm «${ks}».` : ''}`,
      ...(s === 1 ? { wahl: [{ text: end, feedback: '' }, ...falsch.map((e) => ({ text: e, feedback: `Sprich laut: «${stamm + e}». Klingt es so, wie du es kennst?` }))] }
        : { spiel: { art: 'sFall' as const, satz: `${grund}: die □`, grund: [ganz], ohneGrund: true, richtig: [ganz], genau: true, verb: [verb], eigen: [`Das Nomen beginnt mit «${stamm}». Was hängst du hinten an?`] } }),
      hinweise: ['Sprich das neue Wort laut. Klingt es so, wie du es kennst?', 'Mit «heit», «keit», «ung» und «schaft» entstehen Nomen. Sie haben immer «die».', `Ein Beispiel mit anderen Wörtern: ${istVerb ? 'Aus «heilen» wird «die Heilung».' : 'Aus «gemein» wird «die Gemeinheit», aus «heiter» wird «die Heiterkeit».'}`],
      schritte: () => [wahlKarte('Der Stamm', `Was bleibt von «${grund}» vor der Nachsilbe?`, rest ? { art: 'wortbau', teile: [{ t: ks, weg: rest }] } : { art: 'bausteine', teile: [{ t: ks, f: STAMM }], modus: 'farbe' }, stammWahl, ks, istVerb ? 'Beim Verb fällt die Endung weg.' : 'Das Wort bleibt, wie es ist.', rest ? `«${rest}» fällt weg. Der Stamm ist «${ks}».` : `Der Stamm ist «${ks}».`),
        wahlKarte('Die Nachsilbe', 'Welches Nomen gibt es?', { art: 'bausteine', teile: [{ t: stamm, f: STAMM }, { t: end, f: NACH }], modus: 'dazu' }, [ganz, ...falsch.slice(0, 2).map((e) => stamm + e)].sort(), ganz, 'Sprich alle drei Wörter laut.', `«${gross(end)}» passt: die ${ganz}.`)],
    }
  })
}

export const ERZEUGER2: Record<string, (s: Schwierigkeit) => Roh[]> = { 'wortschatz2-bausteine': anmalen, 'wortschatz2-probe': vorsilbeOderNicht, 'wortschatz2-vorsilbe': vorsilbeEinsetzen, 'wortschatz2-nachsilbe': nachsilbe }
export const NAMEN2: Record<string, string> = { 'wortschatz2-bausteine': 'Bausteine anmalen', 'wortschatz2-probe': 'Vorsilbe oder nicht?', 'wortschatz2-vorsilbe': 'Vorsilbe einsetzen', 'wortschatz2-nachsilbe': 'Nachsilbe anhängen' }
