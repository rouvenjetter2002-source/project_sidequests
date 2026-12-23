/*
  Thema «Wortarten», Level 5: Alle fünf Wortarten (docs/WORTARTEN-STUFE-5.md).
  Jedes Wort ist von Hand bestimmt, kein Lösungssatz kommt zweimal vor.
  Nicht im Vorrat: alles, was in Level 2 bis 4 ausgeschlossen ist (oft, gern, bald, im, zur, «zu» vor einem Verb, Zahlwörter, Partizipien als Adjektiv).
*/
import type { ErkKarte } from './erklaerungKarte'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, WORTFARBEN, wortFrage, type PlanSpiel, type SatzSpiel } from './spracheSpiel'
import type { AufgabeBild, Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte, STUFEN } from './wortarten2'

const zeilen = (t: string) => t.trim().split('\n')
const ALLE = [0, 1, 2, 3, 5]
/* ---------- Der Satzvorrat ----------
   Hund~der: Nomen mit Artikel. Häusern~die_Häuser: Nomen in einer anderen Form. bellt=bellte: Verb in der Gegenwart und Vergangenheit. kam=-kommt: Das Verb steht schon in der Vergangenheit.
   gefangen&haben_gefangen: zweiter Teil des Verbs. alter+alt: Adjektiv und Grundform. p^immer: Partikel. Pronomen erkennt die Liste unten.
   Bei der Fehlerjagd steht !Zahl hinter dem Wort: Diese falsche Farbe hat Mia gewählt (0 Nomen, 1 Verb, 2 Adjektiv, 3 Pronomen, 5 Partikel). */
const STEHT = /^(ich|du|er|sie|es|wir|ihr|mich|dich|uns|euch|mir|dir|ihm|ihn|alle|jemand|niemand)$/
const BEGLEITET = /^(der|die|das|den|dem|des|(mein|dein|sein|ihr|unser|eine?|keine?)(e?[nmrs])?|(mein|dein|sein|ihr|unser|eur)e|euer|eur?e[nmr]|diese[nmrs]?)$/
export interface Wort5 { t: string; art: number; form: string; mia: number; verb?: [string, string] }
export function wortLesen(zeile: string, gross = false): Wort5[] {
  const l = zeile.split(' ').map((x): Wort5 => {
    const punkt = /[.,?]$/.exec(x)?.[0] ?? '', [ohne, m] = x.replace(/[.,?]$/, '').split('!')
    const [, p, w, zeichen = '', form = ''] = /^(p\^)?([^~=+&]+)([~=+&]?)(.*)$/.exec(ohne)!, k = w.toLowerCase()
    const art = p ? 5 : zeichen ? [0, 1, 2, 1]['~=+&'.indexOf(zeichen)] : BEGLEITET.test(k) || STEHT.test(k) ? 3 : NaN
    const verb: [string, string] | undefined = zeichen === '=' ? (form[0] === '-' ? [form.slice(1), k] : [k, form]) : undefined
    return { t: (gross ? w.toUpperCase() : w) + punkt, art, mia: m === undefined ? art : Number(m), verb,
      form: art === 0 ? (form.includes('_') ? form.replace('_', ' ') : `${form} ${w}`) : verb ? `heute ${verb[0]}, gestern ${verb[1]}` : zeichen === '&' ? `Es gehört zum Verb «${form.replace('_', ' ')}»` : art === 2 ? `${form}, ${STUFEN.get(form)?.[1]}, am ${STUFEN.get(form)?.[2]}` : art === 5 ? 'Es bleibt immer gleich' : '' }
  })
  l.forEach((x, i) => { if (x.art === 3) { const n = STEHT.test(nurWort(x.t).toLowerCase()) ? undefined : l.slice(i).find((y) => y.art === 0); x.form = n ? `Es begleitet «${nurWort(n.t)}»` : 'Es steht für ein Nomen' } })
  return l
}
const MALEN: Record<Schwierigkeit, string> = {
  1: `Unser alter+alt Hund~der bellt=bellte p^immer.
Die kleine+klein Katze~die schläft=schlief p^draussen.
p^Heute scheint=schien die warme+warm Sonne~die.
Mein neuer+neu Lehrer~der lacht=lachte p^nie.
p^Dort steht=stand ein hoher+hoch Turm~der.
Der müde+müde Bär~der brummt=brummte p^wieder.
p^Gestern kam=-kommt eine nette+nett Tante~die.
Seine schnelle+schnell Schwester~die gewinnt=gewann p^immer.
p^Draussen weht=wehte ein kalter+kalt Wind~der.
Dieser freche+frech Affe~der grinst=grinste p^auch.
Das junge+jung Pferd~das springt=sprang p^nicht.
p^Hier wohnt=wohnte ein reicher+reich König~der.
Ihre grosse+gross Schwester~die liest=las p^abends.
Die faulen+faul Schüler~die warten=warteten p^drinnen.
p^Manchmal singt=sang mein kleiner+klein Bruder~der.
Das dicke+dick Buch~das fehlt=fehlte p^noch.
Euer bunter+bunt Drache~der fliegt=flog p^schon.
p^Jetzt beginnt=begann der schwere+schwer Test~der.
Die hungrige+hungrig Maus~die wartet=wartete p^hier.
p^Leider verliert=verlor unsere starke+stark Mannschaft~die.
Eine helle+hell Lampe~die brennt=brannte p^drinnen.
p^Nachts jagt=jagte die schlaue+schlau Eule~die.
Dein süsser+süss Hamster~der schläft=schlief p^tagsüber.
p^Überall liegt=lag dieser nasse+nass Schnee~der.`,
  2: `p^Gestern fand=-findet meine Schwester~die einen seltsamen+seltsam Käfer~der.
Der junge+jung Koch~der schneidet=schnitt p^heute frisches+frisch Brot~das.
Die Katze~die liegt=lag p^unter dem warmen+warm Ofen~der.
Mein Onkel~der wohnt=wohnte p^in einem kleinen+klein Dorf~das.
p^Ohne Brille~die sieht=sah meine Tante~die p^sehr schlecht+schlecht.
p^Vor der Tür~die wartet=wartete ein nasser+nass Hund~der.
Die Taucherin~die springt=sprang p^in das tiefe+tief Meer~das.
Wir essen=assen p^heute eine heisse+heiss Suppe~die.
Sie kauft=kaufte ihm p^leider teure+teuer Schuhe~die.
Der Bus~der p^und der Zug~der sind=waren schnell+schnell.
Das Kind~das trinkt=trank p^nur kühles+kühl Wasser~das.
Dein Freund~der hat=hatte p^heute schlechte+schlecht Laune~die.
p^Durch das Fenster~das scheint=schien helles+hell Licht~das.
Er schreibt=schrieb p^heute einen langen+lang Brief~der.
p^Nach dem Sport~der bin=war ich p^immer müde+müde.
Meine Eltern~die suchen=suchten p^hier eine billige+billig Wohnung~die.
p^Leider ist=war dieser Weg~der p^sehr steil+steil.
Der Dieb~der läuft=lief schnell+schnell p^über die Brücke~die.
p^Zwischen den Häusern~die_Häuser steht=stand ein alter+alt Brunnen~der.
Niemand geht=ging p^nachts p^in den dunklen+dunkel Keller~der.
Wir haben=hatten p^gestern einen grossen+gross Fisch~der gefangen&haben_gefangen.
Ich will=wollte p^jetzt einen süssen+süss Apfel~der essen&will_essen.
p^Mit Geduld~die löst=löste sie schwierige+schwierig Rätsel~das.
p^Abends trinkt=trank das Baby~das p^immer warme+warm Milch~die.`,
  3: `p^Obwohl er müde+müde war=-ist, half=-hilft er seinem Freund~der.
p^Wenn der Hund~der hungrig+hungrig ist=war, bellt=bellte er p^immer.
p^Weil das Wasser~das kalt+kalt ist=war, baden=badeten wir p^nicht.
Die Kinder~die warten=warteten p^drinnen, p^bis der Regen~der schwach+schwach ist=war.
p^Bevor die Gäste~die kommen=kamen, backt=backte sie einen süssen+süss Kuchen~der.
p^Als die Suppe~die heiss+heiss war=-ist, kam=-kommt unser Onkel~der.
Der Zug~der fährt=fuhr langsam+langsam, p^weil die Brücke~die alt+alt ist=war.
Er fragt=fragte uns, p^ob dein kleiner+klein Bruder~der krank+krank ist=war.
Sie trägt=trug einen Mantel~der, p^denn der Wind~der ist=war kalt+kalt.
p^Sobald es dunkel+dunkel ist=war, jagt=jagte die Eule~die p^wieder.
Der Dieb~der floh=-flieht, p^aber die kluge+klug Polizistin~die fand=-findet ihn.
Die Schuhe~die sind=waren nass+nass, p^darum stehen=standen sie p^draussen.
p^Während das Baby~das schläft=schlief, liest=las er ein dickes+dick Buch~das.
Das Pferd~das springt=sprang hoch+hoch, p^obwohl der Reiter~der schwer+schwer ist=war.
p^Falls der Rucksack~der schwer+schwer ist=war, trägt=trug ihn mein Vater~der.
Der einsame+einsam Wolf~der heult=heulte, p^bis ihn jemand hört=hörte.
Sie lacht=lachte p^nicht, p^obwohl der Witz~der lustig+lustig war=-ist.
Meine Tante~die sagt=sagte, p^dass der Film~der traurig+traurig ist=war.
p^Weil die Strasse~die nass+nass war=-ist, fuhr=-fährt er p^sehr langsam+langsam.
Das Kind~das weint=weinte, p^denn sein neuer+neu Drache~der fliegt=flog p^nicht.
p^Wenn die Sonne~die scheint=schien, ist=war der Strand~der schön+schön.
Der Ritter~der war=-ist arm+arm, p^aber sein Pferd~das war=-ist stark+stark.
p^Zuerst war=-ist die Prüfung~die leicht+leicht, p^dann wurde=-wird sie schwierig+schwierig.
Ich schliesse=schloss das Fenster~das, p^weil es p^draussen kalt+kalt ist=war.`,
}
const FEHLER: Record<Schwierigkeit, string> = {
  1: `Die kleine+klein Maus~die frisst=frass p^heute!2 Käse~der.
Mein!5 Onkel~der lacht=lachte p^immer.
Der Ball~der rollt=rollte p^unter!3 das Auto~das.
Ein lustiger+lustig Clown~der winkt=winkte uns!5.
Das Boot~das sinkt=sank langsam+langsam!5.
Die Angst~die!2 p^vor dem Hund~der ist=war gross+gross.
Wir tanzen=tanzten!2 p^heute p^mit unserer Lehrerin~die.
p^Dort!2 wächst=wuchs eine schöne+schön Blume~die.
Sein!5 Vater~der repariert=reparierte das Velo~das.
Die Kuh~die trinkt=trank p^aus!3 dem Bach~der.
Der starke+stark!1 Mann~der hebt=hob die Kiste~die.
p^Nie!3 isst=ass mein Cousin~der Fisch~der.
Das Eis~das schmeckt=schmeckte p^sehr!2 gut+gut.
Unsere Pause~die!1 war=-ist lang+lang.
Er!5 kauft=kaufte frische+frisch Eier~die.
Sie wartet=wartete p^neben!2 dem alten+alt Tor~das.
Der Wind~der!1 weht=wehte stark+stark.
Die Köchin~die probiert=probierte!2 ihre Suppe~die.
Der Fuchs~der ist=war schlau+schlau!1.
Jemand!5 klopft=klopfte p^sehr heftig+heftig.
Das Team~das spielt=spielte p^ohne!3 den Kapitän~der.
p^Gestern!0 regnete=-regnet es heftig+heftig.
Der Hase~der hat=hatte lange+lang!5 Ohren~die.
Ich lese=las diese!2 Geschichte~die p^abends.`,
  2: `Mein!2 Onkel~der wohnt=wohnte p^neben!3 einem dunklen+dunkel Wald~der.
Das!5 Mädchen~das malt=malte p^heute!2 ein buntes+bunt Bild~das.
Der Schmerz~der!2 ist=war p^jetzt!3 schwach+schwach.
Unser Team~das verliert=verlor!0 p^nie!2 ein Spiel~das.
Die Bäckerin~die arbeitet=arbeitete!0 p^nachts!2 p^in einem warmen+warm Keller~der.
Ein flinker+flink!0 Hase~der rennt=rannte p^über!3 die Wiese~die.
Sie!5 trinkt=trank ihren!2 Tee~der p^ohne Zucker~der.
p^Draussen!0 spielt=spielte ein fröhliches+fröhlich!1 Kind~das p^mit dem Hund~der.
Die Freude~die!1 p^über das!5 Geschenk~das war=-ist gross+gross.
Der steile+steil Weg~der führt=führte!2 p^durch!3 den Wald~der.
Niemand!5 kennt=kannte p^hier!3 den alten+alt Mann~der.
Wir!5 brauchen=brauchten p^für!1 das Zelt~das starke+stark Schnüre~die.
p^Abends!0 sitzt=sass mein müder+müde!1 Vater~der p^auf dem Sofa~das.
Die Hitze~die!2 macht=machte uns!5 p^sehr müde+müde.
Dieser!2 Hut~der ist=war p^leider!1 teuer+teuer.
Der Affe~der klettert=kletterte schnell+schnell!5 p^auf!3 den Baum~der.
Eure!5 Lehrerin~die erklärt=erklärte!0 das schwierige+schwierig Spiel~das p^nochmals.
p^Hinter!3 dem Haus~das bellt=bellte!0 ein wilder+wild Hund~der.
Der Traum~der!1 war=-ist p^nicht!2 schön+schön.
Ich finde=fand meinen!5 warmen+warm!0 Pullover~der p^nirgends.
p^Vielleicht!2 hilft=half dir!5 ein guter+gut Freund~der.
Die Stille~die!2 p^in!3 dem Tal~das ist=war tief+tief.
Der Zahnarzt~der bohrt=bohrte!2 p^heute!0 tief+tief.
Mein Nachbar~der singt=sang p^immer!2 p^mit!3 seinem frechen+frech Papagei~der.`,
  3: `Der Regen~der ist=war stark+stark!0, p^aber!3 wir spielen=spielten p^draussen.
p^Weil!2 die Treppe~die steil+steil ist=war, geht=ging er langsam+langsam.
Die!5 Wut~die!2 des Königs~der_König ist=war p^heute!3 gross+gross.
Ein einsamer+einsam!1 Wanderer~der sucht=suchte p^nachts!2 seinen!5 Weg~der.
p^Obwohl!3 der Koffer~der schwer+schwer ist=war, trägt=trug sie ihn.
Unsere!2 Freude~die!1 p^über den Sieg~der ist=war p^nur!3 kurz+kurz.
Der Bauer~der füttert=fütterte!0 p^zuerst!2 seine hungrigen+hungrig Schweine~die.
Das Haus~das ist=war alt+alt, p^doch!3 der Garten~der ist=war schön+schön!0.
p^Wenn!1 es heiss+heiss ist=war, trinken=tranken alle!5 kühlen+kühl Tee~der.
Die Dunkelheit~die macht=machte dem Kind~das p^immer!3 grosse+gross!0 Angst~die!2.
Er!5 sagt=sagte, p^dass!3 die neue+neu Lehrerin~die streng+streng!1 ist=war.
p^Zwischen!2 den Felsen~die leuchtet=leuchtete ein seltsames+seltsam Licht~das.
Dein Geschenk~das!1 war=-ist schön+schön, p^und!3 wir danken=dankten dir.
Der Held~der kämpft=kämpfte tapfer+tapfer!5 p^gegen!3 den bösen+böse Drachen~der_Drache.
p^Sobald!2 der Zug~der hält=hielt, öffnet=öffnete jemand!5 die schwere+schwer Tür~die.
Meine Geduld~die!2 ist=war p^jetzt!0 p^leider p^sehr klein+klein.
Die Fischer~die warten=warteten, p^bis!3 das Meer~das ruhig+ruhig ist=war.
p^Nachts!0 klingt=klang diese!5 alte+alt Uhr~die p^sehr!2 seltsam+seltsam.
p^Ohne!3 ihren!5 Hund~der ist=war die Frau~die p^sehr einsam+einsam.
Der Kampf~der war=-ist hart+hart, p^darum!2 feiern=feierten wir p^heute.
p^Dort!2 hängt=hing ein wertvolles+wertvoll!0 Bild~das p^aus altem+alt Holz~das.
Sein Hunger~der!2 ist=war gross+gross, p^aber!3 er isst=ass langsam+langsam.
Die schmale+schmal!0 Brücke~die schwankt=schwankte, p^weil der Sturm~der!1 heftig+heftig ist=war.
Mein Bruder~der schläft=schlief p^noch, p^obwohl!2 es hell+hell ist=war.`,
}

const name = (a: number) => WORTFARBEN[a]
const einName = (a: number) => `${a === 5 ? 'eine' : 'ein'} ${name(a)}`
const farben = (w: Wort5[]) => w.map((x) => String(x.art))
const satz = (w: Wort5[], mehr: Partial<SatzSpiel> = {}): SatzSpiel => ({ art: 'sSatz', woerter: w.map((x) => x.t), richtig: farben(w), farben: ALLE, ...mehr })
const PROBEN = 'Verb: Es ändert sich mit der Zeit. Nomen: «der», «die» oder «das» passt davor. Adjektiv: Du kannst es steigern. Pronomen: Es begleitet ein Nomen oder steht für eines. Partikel: Sie bleibt immer gleich.'
/** Heute und gestern: die Probe mit dem Verb. Das Kind tippt die Form ein, die nicht im Satz steht */
function verbKarte(w: Wort5[], mitBild = true): ErkKarte {
  const i = w.findIndex((x) => x.verb), x = w[i], [heute, gestern] = x.verb!, steht = nurWort(x.t).toLowerCase(), alt = steht === gestern
  const leer = w.map(() => ''), nach = w.map((_, k) => (k === i ? '1' : '')), lob = `heute ${heute}, gestern ${gestern}: Das Wort ändert sich mit der Zeit. Es ist ein Verb.`
  return spielKarte('Das Verb', `Das Wort «${nurWort(x.t)}» ändert sich mit der Zeit. Welche Form fehlt?`, { art: 'sForm', reihe: alt ? [`gestern ${steht}`, 'heute □'] : [`heute ${steht}`, 'gestern □'], richtig: [alt ? heute : gestern], fehler: [{ wert: steht, text: 'Diese Form steht schon da. Gesucht ist die andere Zeit.' }], tipp: 'Sprich beide Sätze laut. Wie klingt es richtig?' }, lob, 'Sprich beide Sätze laut. Wie klingt es richtig?', mitBild ? { art: 'satz', spiel: satz(w), vorher: leer, nachher: nach } : null)
}

/* ---------- 1. Den ganzen Satz anmalen ---------- */
export function ganzerSatz(s: Schwierigkeit): Roh[] {
  return zeilen(MALEN[s]).map((zeile): Roh => {
    const w = wortLesen(zeile, s === 3), nur = (...a: number[]) => w.map((x) => (a.includes(x.art) ? String(x.art) : '')), worte = (a: number) => w.filter((x) => x.art === a).map((x) => nurWort(x.t)).join(', ')
    const proben = [...w.filter((x) => x.art === 0), ...w.filter((x) => x.art === 2)].map((x) => x.form), verben = w.filter((x) => x.art === 1)
    return {
      art: `m${s}`, frage: 'Male jedes Wort in der richtigen Farbe an.', weg: `${ALLE.map((a) => `${name(a)}: ${worte(a)}`).join('. ')}.`, spiel: satz(w),
      hinweise: ['Beginne mit dem Wort, das sagt, was geschieht.', PROBEN, 'Male zuerst alle Verben und Nomen an. Prüfe dann, welche Wörter immer gleich bleiben.'],
      schritte: () => [
        verbKarte(w),
        spielKarte('Nomen und Adjektive', `${verben.length > 1 ? 'Die Verben sind' : 'Das Verb ist'} schon blau. Male die Nomen und die Adjektive an.`, satz(w, { farben: [0, 2], richtig: nur(0, 1, 2), fest: nur(1), vor: w.map((x) => (x.art === 0 ? x.form.split(' ')[0] : '')) }), `${proben.join('. ')}.`),
        spielKarte('Was bleibt übrig?', 'Welche Wörter begleiten ein Nomen oder stehen für eines? Male sie als Pronomen an. Die anderen sind Partikeln.', satz(w, { farben: [3, 5], fest: nur(0, 1, 2) }), `Pronomen: ${worte(3)}. Partikeln bleiben immer gleich: ${worte(5)}.`),
      ],
    }
  })
}

/* ---------- 2. Fehlerjagd mit fünf Farben ---------- */
const WARUM: Record<number, string> = { 0: 'Es benennt etwas, und «der», «die» oder «das» passt davor.', 1: 'Es ändert sich mit der Zeit.', 2: 'Man kann es steigern.', 3: 'Es begleitet ein Nomen oder steht für eines.', 5: 'Es bleibt immer gleich.' }
const PRUEFE: Record<number, string> = { 0: 'die braunen Wörter: Passt «der», «die» oder «das» davor?', 1: 'die blauen Wörter: Ändert sich jedes mit der Zeit?', 2: 'die gelben Wörter: Kannst du jedes steigern?', 3: 'die orangen Wörter: Begleitet jedes ein Nomen, oder steht es für eines?', 5: 'die grünen Wörter: Bleibt jedes immer gleich?' }
export function fehlerjagdFuenf(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9950 + s)
  return zeilen(FEHLER[s]).map((zeile): Roh => {
    const w = wortLesen(zeile, s === 3), falsch = w.flatMap((x, i) => (x.mia === x.art ? [] : [i])), stand = (n: number) => w.map((x, i) => String(falsch.indexOf(i) >= n ? x.mia : x.art)), mia = stand(0)
    return {
      art: `j${s}`, frage: `Mia hat den Satz angemalt. ${s === 1 ? 'Ein Wort hat die falsche Farbe. Male es richtig an.' : s === 2 ? 'Zwei Wörter haben die falsche Farbe. Male sie richtig an.' : 'Finde alle Fehler und male diese Wörter richtig an.'}`,
      weg: falsch.map((i) => `«${nurWort(w[i].t)}» ist ${einName(w[i].art)}: ${w[i].form}.`).join(' '),
      spiel: satz(w, { mia, belege: w.map((x) => x.form), ...(s === 3 ? { offen: true } : {}) }),
      hinweise: ['Lies den Satz und prüfe Farbe um Farbe.', PROBEN, `Prüfe zuerst ${PRUEFE[w[falsch[0]].mia]}`],
      schritte: () => [...(falsch.length > 1 ? [] : falsch.map((i): ErkKarte => {
        const x = w[i], t = nurWort(x.t), lob = `Nein. «${t}» ist ${x.mia === 5 ? 'keine Partikel' : `kein ${name(x.mia)}`}.`
        return { titel: 'Mias Farbe prüfen', auftrag: `Mia hat «${t}» als ${name(x.mia)} angemalt. ${wortFrage(x.mia, x.art)}`, bild: { art: 'satz', spiel: satz(w), vorher: mia, nachher: mia.map((m, k) => (k === i ? '' : m)) }, label: '', art: 'wahl', wahl: ['Ja', 'Nein'], richtig: 'Nein', tipp: 'Versuche es laut. Klingt es richtig?', loesung: lob, lob }
      })), ...falsch.map((i, n): ErkKarte => {
        const x = w[i], t = nurWort(x.t), dritte = mische(z, ALLE.filter((a) => a !== x.art && a !== x.mia && a !== 5))[0], lob = `${x.form}. «${t}» ist ${einName(x.art)}.`
        return { titel: `«${t}» prüfen`, auftrag: falsch.length > 1 ? `Mia hat «${t}» als ${name(x.mia)} angemalt. Was stimmt wirklich?` : `Was stimmt bei «${t}»?`, bild: { art: 'satz', spiel: satz(w), vorher: stand(n), nachher: stand(n + 1) }, label: '', art: 'wahl', wahl: mische(z, [x.art, x.mia, dritte]).map((a) => WARUM[a]), richtig: WARUM[x.art], tipp: `Mache die Probe mit «${t}».`, loesung: lob, lob }
      })],
    }
  })
}

/* ---------- 3. Satz bauen ---------- */
/* Satz | Karten zu viel | weitere richtige Sätze aus denselben Karten */
const BAUEN: Record<Schwierigkeit, string> = {
  1: `Die Katze~die schläft=schlief.|hungrig+hungrig
Wir lachen=lachten p^heute.|Lampe~die
p^Draussen regnet=regnete es.|kalt+kalt
Kinder~die spielen=spielten fröhlich+fröhlich.|p^immer
Dein Hund~der bellt=bellte.|p^dort
p^Dort kommt=kam er.|schnell+schnell
Vögel~die singen=sangen schön+schön.|sie
Das Eis~das schmilzt=schmolz.|warm+warm
Ich bleibe=blieb p^hier.|Haus~das
p^Jetzt beginnt=begann es.|Spiel~das
Schnecken~die kriechen=krochen langsam+langsam.|p^unter
Unser Lehrer~der nickt=nickte.|streng+streng
Er wartet=wartete p^draussen.|müde+müde
p^Nachts heult=heulte jemand.|dunkel+dunkel
Löwen~die jagen=jagten geduldig+geduldig.|p^nie
Der Ballon~der platzt=platzte.|p^und
Sie kommt=kam p^nie.|Brief~der
p^Gestern schneite=-schneit es.|Winter~der
Katzen~die springen=sprangen hoch+hoch.|eine
Seine Grossmutter~die strickt=strickte.|nett+nett
Du lügst=logst p^nicht.|ehrlich+ehrlich
p^Leider verlieren=verloren wir.|schwach+schwach
Pferde~die galoppieren=galoppierten schnell+schnell.|p^über
Die Sonne~die blendet=blendete.|hell+hell`,
  2: `Unser junger+jung Hund~der rennt=rannte p^draussen.|wir
p^Dort liegt=lag ein dickes+dick Buch~das.|Tasche~die
Die alte+alt Uhr~die tickt=tickte p^wieder.|Schrank~der
p^Heute kocht=kochte mein netter+nett Onkel~der.|Tante~die
Das kleine+klein Baby~das weint=weinte p^nicht.|p^unter
Ein heller+hell Stern~der leuchtet=leuchtete p^dort.|Sonne~die
Meine neuen+neu Schuhe~die drücken=drückten p^sehr.|Hut~der
p^Hier wächst=wuchs kein hohes+hoch Gras~das.|Blumen~die
Der Hund~der jagt=jagte eine Katze~die.|schnell+schnell|Eine Katze jagt der Hund
Er trinkt=trank p^immer heisse+heiss Milch~die.|Tee~der
p^Abends liest=las sie lange+lang Briefe~die.|Buch~das
Wir suchen=suchten p^hier frische+frisch Pilze~die.|Brot~das
Mein Bruder~der isst=ass p^nur Äpfel~die.|süss+süss
Die Maus~die wohnt=wohnte p^neben uns.|Käse~der
Dieser Zug~der fährt=fuhr p^ohne dich.|langsam+langsam
p^Gestern schien=-scheint die warme+warm Sonne~die.|Himmel~der
Eine fleissige+fleissig Biene~die summt=summte p^hier.|Honig~der
p^Nachts bellt=bellte euer wilder+wild Hund~der.|Katzen~die
Ihr teurer+teuer Ring~der glänzt=glänzte p^immer.|Kette~die
Ich finde=fand p^nirgends warme+warm Handschuhe~die.|Schal~der
p^Vielleicht hilft=half dir dein Freund~der.|nett+nett
Das nasse+nass Laub~das liegt=lag p^überall.|Weg~der
Unsere Klasse~die lernt=lernte p^mit ihm.|klug+klug
p^Jetzt gähnt=gähnte der müde+müde Fahrer~der.|Frau~die`,
  3: `p^Heute kauft=kaufte mein Bruder~der eine Lampe~die.|schnell+schnell sie|Heute kauft eine Lampe mein Bruder
Die Katze~die schläft=schlief p^unter dem Tisch~der.|müde+müde Stuhl~der|Die Katze schläft unter dem Stuhl
p^Obwohl es kalt+kalt ist=war, baden=badeten wir.|See~der p^und
Der Vater~der repariert=reparierte p^heute unser Velo~das.|alt+alt p^unter|Unser Velo repariert heute der Vater
p^Gestern fand=-findet die Polizei~die den Dieb~der.|reich+reich p^bei|Gestern fand den Dieb die Polizei
Der Koch~der macht=machte die Suppe~die scharf+scharf.|p^ohne er|Die Suppe macht der Koch scharf
p^Abends trinkt=trank sie p^immer warmen+warm Tee~der.|Milch~die eine|Immer trinkt sie abends warmen Tee
Ich spiele=spielte p^mit meiner Schwester~die p^draussen.|gross+gross Bruder~der
p^Dort steht=stand ein Baum~der p^neben uns.|hoch+hoch ihn
Das Kind~das gibt=gab dem Esel~der Äpfel~die.|p^zwischen süss+süss|Dem Esel gibt das Kind Äpfel
p^Zuerst wäscht=wusch er das schmutzige+schmutzig Auto~das.|Hände~die sie|Zuerst wäscht sie das schmutzige Auto
p^Weil es dunkel+dunkel ist=war, schlafen=schliefen alle.|Nacht~die p^mit
p^Ohne Brille~die sieht=sah mein Onkel~der schlecht+schlecht.|ihn p^und
Diese Strasse~die führt=führte p^durch einen Tunnel~der.|steil+steil p^sehr
p^Nie isst=ass unsere Lehrerin~die p^ohne uns.|hungrig+hungrig Löffel~der
Die Eltern~die warten=warteten p^vor der Schule~die.|geduldig+geduldig p^weil
Mein Cousin~der hat=hatte p^leider keine Zeit~die.|neu+neu sie|Keine Zeit hat leider mein Cousin
p^Hinter der Tür~die wartet=wartete ein Hund~der.|nass+nass ihm
Wir wollen=wollten p^heute den Film~der sehen&wollen_sehen.|lustig+lustig ihm
Sie hat=hatte p^gestern ihren Schlüssel~der verloren&hat_verloren.|klein+klein p^gegen
p^Wenn der Hund~der bellt=bellte, erwachen=erwachten alle.|heftig+heftig Katze~die
Der Vogel~der baut=baute ein Nest~das p^dort.|bunt+bunt p^für|Ein Nest baut der Vogel dort
p^Zwischen den Bergen~die_Berge liegt=lag ein Dorf~das.|ruhig+ruhig es
Eure Mannschaft~die gewinnt=gewann p^auch p^ohne ihn.|stark+stark Trainer~der`,
}
const klein5 = (x: Wort5) => (x.art === 0 ? nurWort(x.t) : nurWort(x.t).toLowerCase())
/** Alle Belegungen, die zum Bauplan passen: pro Feld die Nummer der Karte */
export function belegungen(plan: number[], arten: number[], schon: number[] = []): number[][] {
  return schon.length === plan.length ? [schon] : arten.flatMap((a, k) => (a === plan[schon.length] && !schon.includes(k) ? belegungen(plan, arten, [...schon, k]) : []))
}
export function satzBauen(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9960 + s)
  return zeilen(BAUEN[s]).map((zeile): Roh => {
    const [haupt, mehr, auch = ''] = zeile.split('|'), w = wortLesen(haupt), extra = wortLesen(mehr), plan = w.map((x) => x.art), voll = w.map((x) => x.t).join(' ')
    const karten = mische(z, [...w, ...extra]), texte = karten.map(klein5), arten = karten.map((x) => x.art), text = (b: number[]) => b.map((k) => texte[k]).join(' ')
    const gut = [w.map((x) => klein5(x)).join(' '), ...auch.split(';').filter(Boolean).map((x) => { const t = x.split(' '); return [texte.includes(t[0]) ? t[0] : t[0].toLowerCase(), ...t.slice(1)].join(' ') })]
    const alle = belegungen(plan, arten), loesungen = gut.flatMap((g) => alle.filter((b) => text(b) === g))
    const schlecht = alle.filter((b) => !gut.includes(text(b))).map((b) => { const t = text(b); return `${t[0].toUpperCase()}${t.slice(1)}` }), spiel: PlanSpiel = { art: 'sPlan', plan, karten: texte, arten, loesungen }
    const schoen = voll.replace(/\.$/, '')
    return {
      art: `b${s}`, frage: `Baue einen Satz nach dem Bauplan. ${s === 3 ? 'Zwei Karten bleiben' : 'Eine Karte bleibt'} übrig.`, weg: `${voll} ${extra.map((x) => `«${klein5(x)}»`).join(' und ')} ${extra.length > 1 ? 'bleiben' : 'bleibt'} übrig.`, spiel,
      hinweise: ['Schau zuerst, welche Wortart in jedem Feld verlangt ist.', 'Mache bei jeder Karte die Probe. Lege sie dann auf ein Feld mit dieser Farbe.', 'Suche zuerst die Karte für das Verb. Welches Wort ändert sich mit der Zeit?'],
      schritte: () => [
        verbKarte(w, false),
        spielKarte('Die Karten bestimmen', 'Welche Wortart hat jede Karte? Male sie an.', { art: 'sSatz', woerter: texte, richtig: arten.map(String), farben: ALLE.filter((a) => arten.includes(a)) }, 'Jetzt siehst du, welche Karte auf welches Feld passt.'),
        ...(schlecht.length ? [((): ErkKarte => ({ titel: 'Laut lesen', auftrag: 'Diese Sätze passen alle zum Bauplan. Welcher klingt richtig?', bild: { art: 'bauplan', plan }, label: '', art: 'wahl', wahl: mische(z, [schoen, ...mische(z, schlecht).slice(0, 2)]), richtig: schoen, tipp: 'Lies jeden Satz laut. Passen die kleinen Wörter zu ihren Nomen?', loesung: `«${schoen}» klingt richtig.`, lob: `«${schoen}» klingt richtig.` }))()] : []),
      ],
    }
  })
}

/* ---------- 4. Welcher Satz passt zum Bauplan? ---------- */
/* Zuerst der richtige Satz, dann die falschen. Bei schwer zuerst die zwei richtigen */
const PASST: Record<Schwierigkeit, string> = {
  1: `Das Taxi hält hier. / Das Taxi hält plötzlich. / Hier hält das Taxi. / Das rote Taxi hält.
Meine Katze schläft immer. / Meine Katze schläft ruhig. / Meine müde Katze schläft. / Immer schläft meine Katze.
Heute kommt mein Onkel. / Mein Onkel kommt heute. / Heute kommt er wieder. / Mein netter Onkel kommt.
Draussen spielt ein Kind. / Ein Kind spielt draussen. / Draussen spielen wir heute. / Draussen spielen fröhliche Kinder.
Er trinkt nur Wasser. / Er trinkt kaltes Wasser. / Nur er trinkt Wasser. / Er trinkt sein Wasser.
Sie kauft frische Eier. / Sie kauft heute Eier. / Sie kauft ihre Eier. / Heute kauft sie Eier.
Wir spielen mit Freunden. / Wir singen lustige Lieder. / Wir treffen unsere Freunde. / Unsere Freunde spielen draussen.
Die Suppe ist heiss. / Die Suppe ist hier. / Heiss ist die Suppe. / Die heisse Suppe dampft.
Ein alter Mann wartet. / Ein Mann wartet geduldig. / Ein Mann wartet draussen. / Dort wartet ein Mann.
Dort liegt dein Schal. / Dein Schal liegt dort. / Dein neuer Schal fehlt. / Dort liegen nasse Socken.
Kleine Hunde bellen immer. / Meine Hunde bellen immer. / Kleine Hunde bellen heftig. / Immer bellen kleine Hunde.
Unser Lehrer erzählt Witze. / Unser Lehrer lacht nie. / Unser strenger Lehrer lacht. / Heute erzählt er Witze.
Das Baby weint nachts. / Nachts weint das Baby. / Das Baby weint heftig. / Das kleine Baby weint.
Ich lese dicke Bücher. / Ich lese abends Bücher. / Ich lese meine Bücher. / Abends lese ich Bücher.
Überall hängen bunte Fahnen. / Überall hängen unsere Fahnen. / Bunte Fahnen hängen überall. / Unsere Fahnen hängen überall.
Der Weg ist steil. / Der Weg endet hier. / Steil ist der Weg. / Der steile Weg endet.
Eine Biene sticht mich. / Eine Biene sticht nie. / Eine kleine Biene sticht. / Mich sticht eine Biene.
Du bist immer fröhlich. / Du bist mein Freund. / Immer bist du fröhlich. / Du kommst immer wieder.
Kinder lieben süsse Kuchen. / Kinder lieben ihre Tiere. / Kinder lieben auch Tiere. / Die Kinder lieben Tiere.
Er öffnet den Brief. / Er öffnet heute Briefe. / Er öffnet wichtige Briefe. / Den Brief öffnet er.
Gestern war es kalt. / Gestern war ein Sturm. / Es war gestern kalt. / Gestern regnete es wieder.
Nasse Schuhe stinken sehr. / Nasse Schuhe riechen schlecht. / Deine Schuhe stinken sehr. / Dort stehen nasse Schuhe.
Jetzt schläft der Bär. / Der Bär schläft jetzt. / Jetzt schläft er ruhig. / Der faule Bär schläft.
Wir tanzen ohne Schuhe. / Wir tanzen unseren Tanz. / Wir tragen neue Schuhe. / Ohne Schuhe tanzen wir.`,
  2: `Dort steht ein alter Turm. / Dort steht unser Turm noch. / Ein alter Turm steht dort. / Der Turm dort ist schief.
Mein kleiner Bruder singt immer. / Mein Bruder singt immer fröhlich. / Immer singt mein kleiner Bruder. / Mein Bruder singt lustige Lieder.
Die Katze jagt eine Maus. / Die Katze jagt graue Mäuse. / Die Katze jagt nachts Mäuse. / Nachts jagt die Katze Mäuse.
Wir essen heute frisches Brot. / Wir essen unser frisches Brot. / Heute essen wir frisches Brot. / Wir essen frisches Brot draussen.
Der Fluss ist sehr tief. / Der tiefe Fluss rauscht immer. / Hier ist der Fluss tief. / Der Fluss hat tiefe Stellen.
Sie spielt mit ihrem Hund. / Sie spielt mit jungen Hunden. / Mit ihrem Hund spielt sie. / Sie streichelt ihren müden Hund.
Unsere Lehrerin erzählt uns Geschichten. / Unsere Lehrerin erzählt lange Geschichten. / Unsere Lehrerin erzählt heute Geschichten. / Unsere nette Lehrerin erzählt Geschichten.
Gestern gewann unser Team wieder. / Gestern gewann unser junges Team. / Unser Team gewann gestern wieder. / Gestern war unser Team schwach.
Ein dicker Kater liegt hier. / Hier liegt ein dicker Kater. / Ein Kater liegt hier ruhig. / Ein dicker Kater fängt Mäuse.
Ich trinke immer kalte Milch. / Ich trinke immer meine Milch. / Immer trinke ich kalte Milch. / Ich trinke kalte Milch nie.
Das Fenster ist leider schmutzig. / Leider ist das Fenster schmutzig. / Das schmutzige Fenster klemmt wieder. / Das Fenster ist ein Kunstwerk.
Auf dem Dach sitzt jemand. / Auf dem Dach sitzen Tauben. / Jemand sitzt auf dem Dach. / Auf hohen Dächern sitzt jemand.
Der Koch schneidet scharfe Zwiebeln. / Der Koch schneidet seine Zwiebeln. / Der Koch schneidet zuerst Zwiebeln. / Der nette Koch schneidet Zwiebeln.
Für dich backe ich Kuchen. / Ich backe Kuchen für dich. / Heute backe ich süssen Kuchen. / Für Gäste backe ich Kuchen.
Eure Eltern warten schon draussen. / Eure Eltern warten draussen geduldig. / Schon warten eure Eltern draussen. / Eure netten Eltern warten draussen.
Heisse Suppe esse ich nie. / Nie esse ich heisse Suppe. / Meine Suppe esse ich nie. / Ich esse nie heisse Suppe.
Unter der Brücke rauscht Wasser. / Unter der Brücke rauscht es. / Wasser rauscht unter der Brücke. / Unter alten Brücken rauscht Wasser.
Er und sie lachen fröhlich. / Er und sie lachen immer. / Er und sein Freund lachen. / Fröhlich lachen er und sie.
Das neue Handy ist teuer. / Das Handy ist sehr teuer. / Das neue Handy klingelt wieder. / Das Handy ist ein Geschenk.
Jetzt öffnet sie ihre Augen. / Jetzt hat sie müde Augen. / Sie öffnet jetzt ihre Augen. / Jetzt sind ihre Augen müde.
Ein Dieb stahl den Schmuck. / Ein Dieb stahl wertvollen Schmuck. / Ein Dieb stahl gestern Schmuck. / Ein schlauer Dieb stahl Schmuck.
Kalte Nächte sind hier lang. / Unsere Nächte sind hier lang. / Hier sind kalte Nächte lang. / Kalte Nächte mag er nicht.
Die Vögel fliegen über uns. / Über uns fliegen die Vögel. / Die Vögel fliegen über Berge. / Die Vögel fliegen sehr hoch.
Schlaue Füchse finden immer Hühner. / Diese Füchse finden immer Hühner. / Schlaue Füchse finden unsere Hühner. / Immer finden schlaue Füchse Hühner.`,
  3: `Der Kater schläft unter dem Sofa. / Mein Bruder fährt ohne seinen Helm. / Unter dem Sofa schläft er ruhig. / Der Hund frisst seinen Knochen nie. / Die Kinder singen heute lustige Lieder.
Hier wohnt mein alter Freund. / Gestern kam ein langer Brief. / Mein alter Freund wohnt hier. / Hier wartet mein Freund geduldig. / Gestern kam mein Brief wieder.
Das kleine Pferd galoppiert dort. / Unsere neue Nachbarin grüsst nie. / Dort galoppiert das kleine Pferd. / Unsere Nachbarin grüsst immer freundlich. / Unsere Nachbarin grüsst den Hund.
Ich kaufe nur billige Hefte. / Sie sucht überall ehrliche Leute. / Ich kaufe meine Hefte nie. / Überall sucht sie ehrliche Leute. / Sie sucht überall ihre Hefte.
Vor dem Stall steht eine Kuh. / Nach der Pause essen wir Kuchen. / Eine Kuh steht vor dem Stall. / Nach der Pause liest sie draussen. / Vor alten Ställen steht eine Kuh.
Dieser Berg ist sehr hoch. / Meine Hände sind immer warm. / Meine warmen Hände zittern immer. / Immer sind meine Hände warm. / Dieser Berg ist auch hier.
Heute fehlt unser Torwart leider. / Manchmal bellt der Hund nachts. / Leider fehlt heute unser Torwart. / Manchmal bellt der Hund heftig. / Unser Torwart fehlt heute wieder.
Der Lehrer hilft uns immer. / Die Wespe sticht mich wieder. / Immer hilft uns der Lehrer. / Der nette Lehrer hilft uns. / Die Wespe sticht nur mich.
Du und ich essen Pizza. / Jemand neben mir isst Popcorn. / Ich esse Pizza mit dir. / Neben mir isst jemand Popcorn. / Du und ich essen draussen.
Kluge Köpfe lösen das Rätsel. / Hungrige Wölfe jagen ein Reh. / Das Rätsel lösen kluge Köpfe. / Hungrige Wölfe jagen nachts Rehe. / Die Wölfe jagen ein Reh.
Der Baum trägt süsse Kirschen. / Deine Tante erzählt lange Geschichten. / Der Baum trägt noch Kirschen. / Süsse Kirschen trägt der Baum. / Deine Tante erzählt ihre Geschichte.
Wenn es kalt ist, frieren wir. / Weil er müde war, schlief er. / Wenn wir frieren, ist es kalt. / Wir frieren, weil es kalt ist. / Weil er schlief, war er still.
Wir wandern durch das Tal. / Er wartet auf seinen Bus. / Durch das Tal wandern wir. / Wir wandern durch dunkle Täler. / Er wartet immer draussen geduldig.
Ein schneller Läufer gewinnt Gold. / Die alte Frau füttert Tauben. / Ein Läufer gewinnt immer Gold. / Die Frau füttert ihre Tauben. / Die alte Frau lächelt freundlich.
Dort zeigt er mir Bilder. / Abends liest sie ihre Nachrichten. / Er zeigt mir dort Bilder. / Abends liest sie lange Nachrichten. / Dort zeigt mein Vater Bilder.
Das Licht brennt immer noch. / Meine Freunde kommen heute nicht. / Immer noch brennt das Licht. / Das Licht brennt heute hell. / Meine Freunde kommen ohne dich.
Ich brauche einen neuen Stift. / Sie streicheln das kranke Tier. / Ich brauche heute neue Stifte. / Das kranke Tier streicheln sie. / Ich brauche deinen Stift nicht.
Nachts schreien wilde Tiere draussen. / Heute spielen fröhliche Kinder draussen. / Draussen schreien nachts wilde Tiere. / Heute spielen unsere Kinder draussen. / Fröhliche Kinder spielen heute draussen.
Der Bäcker verkauft Brot und Kuchen. / Meine Schwester sammelt Muscheln und Steine. / Der Bäcker verkauft Brot und lacht. / Meine Schwester sammelt schöne Muscheln dort. / Brot und Kuchen verkauft der Bäcker.
Der Mann neben dem Tor winkt. / Die Frau mit dem Hut lacht. / Der Mann winkt neben dem Tor. / Die Frau trägt heute einen Hut. / Neben dem Tor winkt der Mann.
Ohne Licht ist es dunkel. / Ohne Schlaf bin ich müde. / Es ist dunkel ohne Licht. / Ohne Licht schlafen wir immer. / Ohne dich bin ich müde.
Ein kleiner, aber starker Hund bellt. / Die alte und kranke Frau hustet. / Ein kleiner Hund bellt sehr heftig. / Die alte Frau hustet und friert. / Die Frau ist alt und krank.
Er kauft Blumen für sie. / Wir kochen Nudeln ohne euch. / Für sie kauft er Blumen. / Er kauft Blumen und Kerzen. / Wir kochen Nudeln sehr scharf.
Kommst du mit deinem Velo? / Spielt ihr gegen unsere Klasse? / Du kommst mit deinem Velo. / Spielt ihr gegen starke Gegner? / Kommt dein Freund mit uns?`,
}
const PARTIKELN = new Set('hier immer heute draussen nur mit nachts dort abends überall nie sehr auch wieder gestern jetzt ohne noch leider zuerst für schon unter über und auf nicht vor nach manchmal neben wenn weil durch gegen aber'.split(' '))
const ADJEKTIVE = new Set('alt plötzlich rote ruhig müde netter fröhliche kaltes frische lustige heiss heisse alter geduldig neuer nasse kleine heftig strenger dicke bunte steil steile fröhlich süsse wichtige kalt schlecht faule neue schief kleiner graue frisches tief tiefe jungen müden lange nette junges schwach dicker kalte schmutzig schmutzige hohen scharfe süssen netten alten teuer wertvollen schlauer lang hoch schlaue langer freundlich billige ehrliche warm warmen kluge hungrige still dunkle schneller alte hell neuen kranke wilde schöne dunkel starker krank scharf starke'.split(' '))
/** Die Wortart jedes Worts in einem Satz zum Bauplan */
export function satzArten(t: string): number[] {
  return t.split(' ').map((x, i) => {
    const w = nurWort(x), k = w.toLowerCase()
    if (PARTIKELN.has(k)) return 5
    if (STEHT.test(k) || BEGLEITET.test(k)) return 3
    if (ADJEKTIVE.has(k)) return 2
    return (i && /^[A-ZÄÖÜ]/.test(w)) || /^(Kinder|Wasser|Brot)$/.test(w) ? 0 : 1
  })
}
const FARBE: Record<number, string> = { 0: '#d9995f', 1: '#62adff', 2: '#ffe04d', 3: '#ff8f2e', 5: '#9ad65a' }
/** Der Bauplan als Bild: farbige Felder mit Nummer und Name */
export function planBild(plan: number[]): AufgabeBild {
  const spalten = plan.length > 4 ? 3 : plan.length, b = 150, h = 74, reihen = Math.ceil(plan.length / spalten)
  const felder = plan.map((a, i) => { const x = 6 + (i % spalten) * (b + 10), y = 6 + Math.floor(i / spalten) * (h + 10)
    return `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="10" fill="#16223d" stroke="${FARBE[a]}" stroke-width="4"/><text x="${x + b / 2}" y="${y + 26}" font-family="sans-serif" font-size="18" text-anchor="middle" fill="#ffffff">${i + 1}</text><text x="${x + b / 2}" y="${y + 56}" font-family="sans-serif" font-size="26" font-weight="700" text-anchor="middle" fill="${FARBE[a]}">${name(a)}</text>` }).join('')
  const breite = spalten * (b + 10) + 2, hoehe = reihen * (h + 10) + 2
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}">${felder}</svg>`, alt: `Bauplan: ${plan.map((a, i) => `${i + 1}. ${name(a)}`).join(', ')}`, breit: true }
}
const ORDNUNG = ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte']
export function bauplanWahl(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9970 + s)
  return zeilen(PASST[s]).map((zeile): Roh => {
    const l = zeile.split(' / '), wieViele = s === 3 ? 2 : 1, plan = satzArten(l[0]), falsch = l.slice(wieViele)
    /** Die erste Stelle, an der ein Satz nicht zum Plan passt */
    const stelle = (t: string) => { const a = satzArten(t); return a.findIndex((x, i) => x !== plan[i]) }
    const wort = (t: string, i: number) => nurWort(t.split(' ')[i])
    const rueck = (t: string) => { const i = stelle(t); return `Vergleiche das ${ORDNUNG[i]} Wort: «${wort(t, i)}». Welche Wortart verlangt der Plan dort?` }
    const f = falsch[0], i0 = stelle(f), artF = satzArten(f)[i0], woerter = f.split(' '), arten = satzArten(f)
    const richtigKarten = l[0].split(' ').map((x, i) => ({ t: plan[i] === 0 ? nurWort(x) : nurWort(x).toLowerCase(), a: plan[i] })), gemischt = mische(z, richtigKarten)
    const texte = gemischt.map((x) => x.t), kArten = gemischt.map((x) => x.a), ziel = richtigKarten.map((x) => x.t).join(' ')
    const loesungen = belegungen(plan, kArten).filter((b) => b.map((k) => texte[k]).join(' ') === ziel)
    const lob = `«${wort(f, i0)}» ist ${einName(artF)}. Der Plan verlangt dort ${einName(plan[i0])}.`
    const schritte = () => [
      spielKarte('Der passende Satz', `«${l[0]}» Lege diese Wörter auf den Bauplan.`, { art: 'sPlan', plan, karten: texte, arten: kArten, loesungen }, 'Jedes Wort liegt auf einem Feld mit seiner Wortart. Dieser Satz passt.'),
      spielKarte('Ein anderer Satz', `Welche Wortart hat «${wort(f, i0)}» in diesem Satz? Male es an und vergleiche mit Feld ${i0 + 1} im Bauplan.`, { art: 'sSatz', woerter, richtig: arten.map(String), farben: ALLE, fest: arten.map((x, i) => (i === i0 ? '' : String(x))) }, lob, '', { art: 'bauplan', plan }),
    ]
    const hinweise: [string, string, string] = ['Geh den Plan Feld für Feld durch.', 'Bestimme bei jedem Satz das erste Wort. Passt es nicht zum ersten Feld, fällt der Satz weg.', 'Suche in jedem Satz das Verb. Steht es am richtigen Platz?']
    const weg = `${l.slice(0, wieViele).map((x) => `«${x.replace(/\.$/, '')}»`).join(' und ')}: ${plan.map(name).join(', ')}.`
    if (s < 3) return { art: `w${s}`, frage: 'Welcher Satz passt zum Bauplan?', bild: planBild(plan), plan, weg, wahl: [{ text: l[0], feedback: '' }, ...falsch.map((x) => ({ text: x, feedback: rueck(x) }))], hinweise, schritte }
    const m = mische(z, l)
    return { art: 'w3', frage: 'Zwei Sätze passen zum Bauplan. Tippe beide an.', weg, hinweise, schritte,
      spiel: { art: 'sSatz', woerter: m, richtig: m.map((x) => (l.indexOf(x) < 2 ? '4' : '')), farben: [4], plan, fallen: m.map((x) => (l.indexOf(x) < 2 ? '' : rueck(x))) } }
  })
}
