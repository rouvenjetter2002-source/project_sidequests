/*
  Thema «Wortarten», Level 2: Nomen, Verben und Adjektive im Satz, das ganze Verb finden (docs/WORTARTEN-STUFE-2.md).
  Jeder Satz und jedes Wort ist von Hand bestimmt. Kein Satz kommt zweimal vor, auch nicht in zwei Aufgabentypen.
  Nicht im Vorrat: Partizipien als Adjektiv, Verben als Nomen, Namen zum Anmalen und Wörter mit zwei möglichen Wortarten.
*/
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { nurWort, spielLoesungS, spielTextS, WORTARTEN, type SatzSpiel, type SpracheSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'

export const spielKarte = (titel: string, auftrag: string, spiel: SpracheSpiel, lob: string, tipp = '', bild: ErkBild | null = null): ErkKarte => ({ titel, auftrag, bild, label: '', art: 'spiel', spiel, richtig: spielTextS(spiel, spielLoesungS(spiel)), tipp, loesung: lob, lob })

/* Grundform, zweite und höchste Stufe */
export const STUFEN = new Map(`klein:kleiner:kleinsten, neu:neuer:neusten, jung:jünger:jüngsten, stark:stärker:stärksten, geduldig:geduldiger:geduldigsten, müde:müder:müdesten, krank:kränker:kränksten, gross:grösser:grössten, schnell:schneller:schnellsten,
alt:älter:ältesten, süss:süsser:süssesten, heiss:heisser:heissesten, nett:netter:nettesten, bunt:bunter:buntesten, hoch:höher:höchsten, mutig:mutiger:mutigsten, warm:wärmer:wärmsten, schlau:schlauer:schlausten, fleissig:fleissiger:fleissigsten, tief:tiefer:tiefsten,
lustig:lustiger:lustigsten, schön:schöner:schönsten, frech:frecher:frechsten, frisch:frischer:frischsten, scharf:schärfer:schärfsten, schwierig:schwieriger:schwierigsten, faul:fauler:faulsten, lang:länger:längsten, dick:dicker:dicksten, dunkel:dunkler:dunkelsten,
schwer:schwerer:schwersten, schmutzig:schmutziger:schmutzigsten, hell:heller:hellsten, gefährlich:gefährlicher:gefährlichsten, billig:billiger:billigsten, leicht:leichter:leichtesten, fröhlich:fröhlicher:fröhlichsten, nass:nässer:nässesten, hungrig:hungriger:hungrigsten,
einsam:einsamer:einsamsten, kalt:kälter:kältesten, klug:klüger:klügsten, gut:besser:besten, nervös:nervöser:nervösesten, schlecht:schlechter:schlechtesten, ruhig:ruhiger:ruhigsten, teuer:teurer:teuersten, wichtig:wichtiger:wichtigsten, kühl:kühler:kühlsten,
ehrlich:ehrlicher:ehrlichsten, seltsam:seltsamer:seltsamsten, stolz:stolzer:stolzesten, schwach:schwächer:schwächsten, tapfer:tapferer:tapfersten, steil:steiler:steilsten, breit:breiter:breitesten, langsam:langsamer:langsamsten, dünn:dünner:dünnsten,
streng:strenger:strengsten, kurz:kürzer:kürzesten, wild:wilder:wildesten, hart:härter:härtesten, arm:ärmer:ärmsten, mager:magerer:magersten, böse:böser:bösesten, flink:flinker:flinksten, wertvoll:wertvoller:wertvollsten, ängstlich:ängstlicher:ängstlichsten,
still:stiller:stillsten, freundlich:freundlicher:freundlichsten, heftig:heftiger:heftigsten, bitter:bitterer:bittersten, grell:greller:grellsten, weit:weiter:weitesten, dicht:dichter:dichtesten, reich:reicher:reichsten, schmal:schmaler:schmalsten, traurig:trauriger:traurigsten`.split(/,\s+/).map((x) => { const t = x.split(':'); return [t[0], t] as const }))

/* ---------- Lernziel A: Sätze zum Anmalen ----------
   Hund~der: Nomen mit Artikel. Kindern~die_Kinder: Nomen in einer anderen Form. bellt=bellte: Verb und Vergangenheit. kleine+klein: Adjektiv und Grundform.
   Bei der Fehlerjagd steht !Zahl hinter dem Wort: Diese falsche Farbe hat Mia gewählt (0 Nomen, 1 Verb, 2 Adjektiv). */
const MALEN: Record<Schwierigkeit, string> = {
  1: `Der kleine+klein Hund~der bellt=bellte.
Das neue+neu Auto~das glänzt=glänzte.
Die junge+jung Katze~die schläft=schlief.
Ein starker+stark Wind~der weht=wehte.
Die Kinder~die warten=warteten geduldig+geduldig.
Der müde+müde Bär~der gähnt=gähnte.
Das kranke+krank Kind~das hustet=hustete.
Meine grosse+gross Schwester~die singt=sang.
Mein Bruder~der rennt=rannte schnell+schnell.
Der alte+alt Motor~der brummt=brummte.
Das süsse+süss Baby~das lacht=lachte.
Der Tee~der ist=war heiss+heiss.
Unsere netten+nett Nachbarn~die grillen=grillten.
Die bunte+bunt Fahne~die flattert=flatterte.
Der Frosch~der springt=sprang hoch+hoch.
Ein mutiger+mutig Pirat~der kämpft=kämpfte.
Die Sonne~die scheint=schien warm+warm.
Der schlaue+schlau Fuchs~der flieht=floh.
Die fleissige+fleissig Biene~die summt=summte.
Das Wasser~das ist=war tief+tief.
Der lustige+lustig Clown~der stolpert=stolperte.
Die Schülerin~die schreibt=schrieb schön+schön.
Der freche+frech Affe~der grinst=grinste.
Das hohe+hoch Gras~das wächst=wuchs.`,
  2: `Meine Schwester~die kauft=kaufte heute frisches+frisch Brot~das.
Der Bäcker~der verkauft=verkaufte süsse+süss Brötchen~die.
Im Garten~der blüht=blühte eine schöne+schön Rose~die.
Mein Vater~der kocht=kochte eine scharfe+scharf Suppe~die.
Die Kinder~die bauen=bauten einen hohen+hoch Turm~der.
Auf dem Dach~das sitzt=sass ein kleiner+klein Vogel~der.
Der Lehrer~der erklärt=erklärte die schwierige+schwierig Aufgabe~die.
Unter dem Tisch~der schläft=schlief der faule+faul Kater~der.
Die Klasse~die plant=plante eine lange+lang Wanderung~die.
Im Winter~der trage=trug ich dicke+dick Socken~die.
Der Zug~der fährt=fuhr durch einen dunklen+dunkel Tunnel~der.
Vor der Kurve~die bremst=bremste der Fahrer~der stark+stark.
Die Ärztin~die hilft=half dem kranken+krank Mann~der.
Abends liest=las meine Mutter~die ein dickes+dick Buch~das.
Der Koch~der braucht=brauchte ein scharfes+scharf Messer~das.
Im Keller~der steht=stand eine schwere+schwer Kiste~die.
Unser Nachbar~der wäscht=wusch sein schmutziges+schmutzig Auto~das.
Das Mädchen~das mit dem Hut~der lacht=lachte fröhlich+fröhlich.
Am Himmel~der leuchtet=leuchtete ein heller+hell Stern~der.
Der Hund~der vergräbt=vergrub einen grossen+gross Knochen~der.
Meine Tante~die trinkt=trank starken+stark Kaffee~der.
Im Zoo~der leben=lebten gefährliche+gefährlich Tiere~die.
Die Touristen~die suchen=suchten ein billiges+billig Hotel~das.
Die Suppe~die im Topf~der ist=war heiss+heiss.`,
  3: `Nach dem langen+lang Regen~der glänzt=glänzte die nasse+nass Strasse~die.
Der alte+alt Fischer~der erzählt=erzählte den Kindern~die_Kinder eine lustige+lustig Geschichte~die.
Hinter dem hohen+hoch Berg~der liegt=lag ein kleines+klein Dorf~das.
Die hungrige+hungrig Maus~die stiehlt=stahl ein Stück~das Käse~der.
Im dunklen+dunkel Wald~der ruft=rief eine einsame+einsam Eule~die.
Trotz der grossen+gross Angst~die springt=sprang der Taucher~der ins kalte+kalt Wasser~das.
Die klugen+klug Schüler~die finden=fanden schnell+schnell eine gute+gut Lösung~die.
Mein Grossvater~der schenkt=schenkte mir eine alte+alt Uhr~die aus Silber~das.
Vor der Prüfung~die schläft=schlief der nervöse+nervös Student~der schlecht+schlecht.
Über dem ruhigen+ruhig See~der fliegt=flog ein grosser+gross Schwan~der.
Der Dieb~der versteckt=versteckte den teuren+teuer Schmuck~der im Keller~der.
Eine warme+warm Decke~die schützt=schützte den Hund~der vor der Kälte~die.
Die Mannschaft~die feiert=feierte den wichtigen+wichtig Sieg~der mit fröhlicher+fröhlich Musik~die.
Aus Neugier~die öffnet=öffnete das Kind~das die schwere+schwer Truhe~die.
Im heissen+heiss Sommer~der trinken=tranken die Pferde~die kühles+kühl Wasser~das.
Der ehrliche+ehrlich Finder~der bringt=brachte das Geld~das zur Polizei~die.
In der Stille~die hört=hörte der Wanderer~der einen seltsamen+seltsam Ton~der.
Der starke+stark Sturm~der zerstört=zerstörte das Dach~das der Schule~die.
Aus Freude~die umarmt=umarmte die Siegerin~die ihren stolzen+stolz Trainer~der.
Durch das schmutzige+schmutzig Fenster~das scheint=schien schwaches+schwach Licht~das.
Die Königin~die belohnt=belohnte den tapferen+tapfer Ritter~der mit Gold~das.
Mit grosser+gross Geduld~die löst=löste die Schülerin~die das schwierige+schwierig Rätsel~das.
Auf dem steilen+steil Weg~der verliert=verlor der müde+müde Esel~der seine Kraft~die.
Wegen der Hitze~die fliesst=floss der breite+breit Fluss~der langsam+langsam.`,
}
const FEHLER: Record<Schwierigkeit, string> = {
  1: `Die alte+alt!1 Tür~die knarrt=knarrte.
Der dünne+dünn Faden~der reisst=riss!0.
Die Angst~die!2 ist=war gross+gross.
Ein junger+jung!0 Vogel~der zwitschert=zwitscherte.
Das Eis~das!2 schmilzt=schmolz schnell+schnell.
Der strenge+streng!0 Lehrer~der nickt=nickte.
Das Glück~das!2 ist=war kurz+kurz.
Die Lampe~die leuchtet=leuchtete!2 hell+hell.
Der dicke+dick Kater~der schnurrt=schnurrte!0.
Das kleine+klein!1 Schiff~das schaukelt=schaukelte.
Ein kalter+kalt Regen~der!1 fällt=fiel.
Der Schmerz~der!1 ist=war stark+stark.
Die wilden+wild!1 Affen~die klettern=kletterten.
Das Feuer~das brennt=brannte!2 heiss+heiss.
Der Zug~der!1 fährt=fuhr langsam+langsam.
Die nette+nett Verkäuferin~die hilft=half!2.
Der Traum~der!1 ist=war schön+schön.
Das schwache+schwach!1 Licht~das flackert=flackerte.
Die Musik~die!1 klingt=klang lustig+lustig.
Unser neuer+neu!0 Mitschüler~der schweigt=schwieg.
Die Idee~die!2 ist=war gut+gut.
Der stolze+stolz!0 Hahn~der kräht=krähte.
Der harte+hart Boden~der bebt=bebte!0.
Die Läufer~die schwitzen=schwitzten!0 stark+stark.`,
  2: `Der Gärtner~der pflanzt=pflanzte!0 eine kleine+klein Tanne~die.
Im Schnee~der spielt=spielte!2 ein fröhliches+fröhlich Kind~das.
Die Reise~die!1 durch die Wüste~die ist=war gefährlich+gefährlich.
Mein Cousin~der hat=hatte!2 einen frechen+frech Papagei~der.
Der Hunger~der!2 plagt=plagte den armen+arm Löwen~der_Löwe.
Die Wut~die!2 des Riesen~der_Riese ist=war gross+gross.
Auf der Wiese~die grasen=grasten!0 magere+mager Kühe~die.
Die Polizistin~die stoppt=stoppte den schnellen+schnell!1 Wagen~der.
Im Topf~der kocht=kochte!2 eine dicke+dick Suppe~die.
Der Zauberer~der zeigt=zeigte einen neuen+neu!0 Trick~der.
Das Geräusch~das!1 im Keller~der klingt=klang seltsam+seltsam.
Meine Cousine~die malt=malte!0 ein lustiges+lustig Monster~das.
Vor dem Haus~das liegt=lag ein tiefer+tief!0 Graben~der.
Der Förster~der kennt=kannte den alten+alt!1 Baum~der.
Der Mut~der!2 des Mädchens~das_Mädchen ist=war gross+gross.
Die Familie~die sucht=suchte!0 eine helle+hell Wohnung~die.
Am Strand~der liegt=lag!2 eine schöne+schön Muschel~die.
Das Geschenk~das!1 für die Lehrerin~die ist=war klein+klein.
Der Kellner~der bringt=brachte!0 einen heissen+heiss Tee~der.
In der Höhle~die wohnt=wohnte ein böser+böse!1 Drache~der.
Die Lehrerin~die korrigiert=korrigierte den kurzen+kurz!0 Text~der.
Der Lärm~der!2 der Maschinen~die ist=war stark+stark.
Unsere Katze~die fängt=fing!2 eine flinke+flink Maus~die.
Der Verkäufer~der verpackt=verpackte das wertvolle+wertvoll!1 Bild~das.`,
  3: `Der kluge+klug!0 Detektiv~der findet=fand eine wichtige+wichtig Spur~die!2.
Die Dunkelheit~die!2 erschreckt=erschreckte!0 das ängstliche+ängstlich Kind~das im Bett~das.
Im stillen+still Dorf~das herrscht=herrschte!2 grosse+gross Freude~die!1.
Der schwere+schwer!1 Rucksack~der drückt=drückte!2 auf die Schultern~die des Wanderers~der_Wanderer.
Die schwere+schwer Krankheit~die!2 schwächt=schwächte!0 den alten+alt König~der.
Die freundliche+freundlich!0 Köchin~die serviert=servierte!2 den Gästen~die_Gäste eine Suppe~die.
Ein heftiger+heftig!1 Streit~der!2 trennt=trennte die guten+gut Freunde~die.
Der Geruch~der!1 des Kuchens~der_Kuchen lockt=lockte die hungrigen+hungrig!0 Kinder~die.
Auf dem wilden+wild Fluss~der kentert=kenterte!0 das kleine+klein!1 Boot~das.
Die bittere+bitter Wahrheit~die!2 überrascht=überraschte!0 den jungen+jung Richter~der.
Im tiefen+tief!1 Meer~das leben=lebten seltsame+seltsam Fische~die!2.
Die Hoffnung~die!1 gibt=gab!2 den müden+müde Soldaten~die Kraft~die.
Der Lärm~der!2 der Strasse~die stört=störte!0 den leichten+leicht Schlaf~der.
Ein greller+grell Blitz~der!1 erhellt=erhellte!2 den dunklen+dunkel Himmel~der.
Die Bäuerin~die füttert=fütterte!0 die hungrigen+hungrig Hühner~die mit frischem+frisch!1 Korn~das.
Der Klang~der!2 der alten+alt Glocke~die beruhigt=beruhigte!0 die Kinder~die.
Die weite+weit Reise~die!1 ermüdet=ermüdete!2 die kleinen+klein Kinder~die.
Der neue+neu!0 Trainer~der verlangt=verlangte!2 von der Mannschaft~die Disziplin~die.
Durch den dichten+dicht!1 Nebel~der!2 fährt=fuhr ein langsamer+langsam Bus~der.
Die Geduld~die!2 der Mutter~die hilft=half!0 dem traurigen+traurig Kind~das.
Der Künstler~der verkauft=verkaufte der reichen+reich!0 Frau~die ein schönes+schön!1 Gemälde~das.
Im alten+alt Schloss~das spukt=spukte!2 ein freundliches+freundlich!0 Gespenst~das.
Die Sehnsucht~die!2 nach dem Meer~das quält=quälte!0 den alten+alt Kapitän~der.
Auf der schmalen+schmal!1 Brücke~die begegnet=begegnete!2 der Wolf~der dem Schaf~das.`,
}
interface Teil { t: string; art: '' | '0' | '1' | '2'; form: string; mia: string }
/** Ein Satz aus dem Vorrat: Wörter mit Wortart, Form für die Probe und Mias Farbe */
export function satzLesen(zeile: string, gross: boolean): Teil[] {
  return zeile.split(' ').map((roh) => {
    const punkt = roh.endsWith('.') ? '.' : '', [ohne, mia] = roh.replace(/\.$/, '').split('!')
    const [, w, zeichen = '', form = ''] = /^([^~=+]+)([~=+]?)(.*)$/.exec(ohne)!
    const art = (['0', '1', '2'] as const)['~=+'.indexOf(zeichen)] ?? ''
    const t = (gross ? w.toUpperCase() : w) + punkt
    return { t, art: zeichen ? art : '', form: art === '0' ? (form.includes('_') ? form.replace('_', ' ') : `${form} ${w}`) : form, mia: mia ?? (zeichen ? art : '') }
  })
}
const wortKlein = (t: string) => nurWort(t).toLowerCase()
const beleg = (x: Teil) => (x.art === '0' ? x.form : x.art === '1' ? `heute ${wortKlein(x.t)}, gestern ${x.form}` : x.art === '2' ? `${STUFEN.get(x.form)![0]}, ${STUFEN.get(x.form)![1]}, am ${STUFEN.get(x.form)![2]}` : '')
const mitArt = (s: Teil[], art: string) => s.filter((x) => x.art === art)
const EIN = ['ein Nomen', 'ein Verb', 'ein Adjektiv']
const PROBE = 'Nomen: «der», «die» oder «das» passt davor. Verb: Es ändert sich mit der Zeit. Adjektiv: Du kannst es steigern.'

/** Die Probe zu einem Wort: Vergangenheit, Artikel oder höchste Stufe eintippen */
function probeKarte(s: Teil[], i: number, vorher: string[], nachher: string[], titel?: string): ErkKarte {
  const x = s[i], w = nurWort(x.t), satz = satzSpiel(s, { farben: [0, 1, 2] }), bild: ErkBild = { art: 'satz', spiel: satz, vorher, nachher }
  if (x.art === '1') {
    /* Im Satz darf für die Probe nicht mehr «heute» stehen */
    const zeile = s.map((y, k) => (k === i ? '□' : y.t.replace(/^heute$/, 'gestern'))).join(' ')
    return spielKarte(titel ?? 'Das Verb', 'Erzähle den Satz so, als wäre es gestern passiert. Was fehlt?', { art: 'sForm', reihe: [zeile], richtig: [x.form], fehler: [], tipp: 'Sage es so, als wäre es gestern passiert.' },
      `Heute ${wortKlein(x.t)}, gestern ${x.form}: «${w}» ändert sich mit der Zeit und ist ein Verb.`, `«${w}» sagt, was heute ist. Wie heisst es gestern?`, bild)
  }
  if (x.art === '0') {
    const [artikel, nomen] = x.form.split(' ')
    return spielKarte(titel ?? 'Das Nomen', 'Welcher Artikel passt vor das Wort?', { art: 'sForm', reihe: [`□ ${nomen}`], richtig: [artikel], fehler: [], tipp: 'Gesucht ist «der», «die» oder «das».' }, `${artikel} ${nomen}: Vor «${w}» passt ein Artikel, also ist es ein Nomen.`, 'Gesucht ist «der», «die» oder «das».', bild)
  }
  const [a, b, c] = STUFEN.get(x.form)!
  return spielKarte(titel ?? 'Das Adjektiv', 'Steigere das Wort. Was fehlt?', { art: 'sForm', reihe: [`${a}, ${b}, am □`], richtig: a === 'neu' ? [c, 'neuesten'] : [c], fehler: [], tipp: 'Gesucht ist die höchste Stufe. Sie endet auf -sten.' }, `${a}, ${b}, am ${c}: «${w}» kann man steigern, also ist es ein Adjektiv.`, c === 'grössten' ? 'Gesucht ist die höchste Stufe. Sie endet auf -ten.' : 'Gesucht ist die höchste Stufe. Sie endet auf -sten.', bild)
}
const satzSpiel = (s: Teil[], o: Partial<SatzSpiel> & { farben: number[] }): SatzSpiel => ({ art: 'sSatz', woerter: s.map((x) => x.t), richtig: s.map((x) => x.art), ...o })

export function satzAnmalen(s: Schwierigkeit): Roh[] {
  return MALEN[s].split('\n').map((zeile): Roh => {
    const w = satzLesen(zeile, s === 3), farbe = (...arten: string[]) => w.map((x) => (arten.includes(x.art) ? x.art : ''))
    const art = (a: string, name: string, mehr: string) => { const l = mitArt(w, a); return `${l.length > 1 ? mehr : name}: ${l.map((x) => (a === '0' ? x.form : nurWort(x.t))).join(', ')}` }
    return {
      art: `a${s}`, frage: 'Male alle Nomen, Verben und Adjektive an.', weg: `${art('0', 'Nomen', 'Nomen')}. ${art('1', 'Verb', 'Verben')}. ${art('2', 'Adjektiv', 'Adjektive')}.`,
      spiel: satzSpiel(w, { farben: [0, 1, 2] }),
      hinweise: ['Was geschieht in diesem Satz? Beginne mit diesem Wort.', PROBE, 'Setze den Satz in die Vergangenheit. Welches Wort ändert sich?'],
      schritte: () => {
        const adj = mitArt(w, '2'), nomen = mitArt(w, '0'), k = probeKarte(w, w.indexOf(adj[0]), farbe('0', '1'), farbe('0', '1', '2'))
        return [probeKarte(w, w.findIndex((x) => x.art === '1'), farbe(), farbe('1')),
          spielKarte(nomen.length > 1 ? 'Die Nomen' : 'Das Nomen', nomen.length > 1 ? 'Vor welche Wörter passt «der», «die» oder «das»? Tippe alle an.' : 'Vor welches Wort passt «der», «die» oder «das»? Tippe es an.',
            satzSpiel(w, { farben: [0], richtig: farbe('0', '1'), fest: farbe('1'), vor: w.map((x) => (x.art === '0' ? x.form.split(' ')[0] : '')) }), `${nomen.map((x) => x.form).join(', ')}: ${nomen.length > 1 ? 'Das sind Nomen' : 'Das ist ein Nomen'}.`),
          adj.length > 1 ? { ...k, titel: 'Die Adjektive', lob: `${k.lob} «${nurWort(adj[1].t)}» auch.`, loesung: `${k.lob} «${nurWort(adj[1].t)}» auch.` } : k]
      },
    }
  })
}

const PRUEFE = [['Prüfe zuerst das braune Wort. Passt «der», «die» oder «das» davor?', 'Prüfe zuerst die braunen Wörter. Passt «der», «die» oder «das» davor?'], ['Prüfe zuerst das blaue Wort. Ändert es sich, wenn du «gestern» sagst?', 'Prüfe zuerst die blauen Wörter. Ändern sie sich, wenn du «gestern» sagst?'], ['Prüfe zuerst das gelbe Wort. Kannst du es steigern?', 'Prüfe zuerst die gelben Wörter. Kannst du sie steigern?']]
export function fehlerjagd(s: Schwierigkeit): Roh[] {
  return FEHLER[s].split('\n').map((zeile): Roh => {
    const w = satzLesen(zeile, s === 3), mia = w.map((x) => x.mia), falsch = w.flatMap((x, i) => (x.mia === x.art ? [] : [i])), f0 = Number(mia[falsch[0]])
    const verbessert = (n: number) => mia.map((m, i) => (falsch.slice(0, n).includes(i) ? w[i].art : m))
    return {
      art: `f${s}`, frage: s === 1 ? 'Mia hat den Satz angemalt. Ein Wort hat die falsche Farbe. Tippe es an.' : s === 2 ? 'Mia hat den Satz angemalt. Ein Wort hat die falsche Farbe. Male es richtig an.' : 'Mia hat den Satz angemalt. Zwei Wörter haben die falsche Farbe. Male sie richtig an.',
      weg: falsch.map((i) => `«${nurWort(w[i].t)}» ist ${EIN[Number(w[i].art)]}: ${beleg(w[i])}.`).join(' '),
      spiel: satzSpiel(w, { farben: s === 1 ? [] : [0, 1, 2], mia, belege: w.map(beleg), ...(s === 1 ? { einzeln: true } : {}) }),
      hinweise: ['Lies den Satz und prüfe Farbe um Farbe.', PROBE, PRUEFE[f0][mia.filter((m) => m === String(f0)).length > 1 ? 1 : 0]],
      schritte: () => {
        const titel = (i: number) => `Die Probe mit «${nurWort(w[i].t)}»`
        if (s === 3) return falsch.map((i, n) => probeKarte(w, i, verbessert(n), verbessert(n + 1), titel(i)))
        const i = falsch[0], a = Number(w[i].art), probe = probeKarte(w, i, mia, mia, titel(i)), kurz = `${beleg(w[i])[0].toUpperCase()}${beleg(w[i]).slice(1)}.`
        const lob = `«${nurWort(w[i].t)}» ist ${EIN[a]}. Mia hat es als ${WORTARTEN[Number(mia[i])]} angemalt.`
        return [{ ...probe, lob: kurz, loesung: kurz },
          spielKarte('Die richtige Farbe', `Welche Farbe braucht «${nurWort(w[i].t)}» also? Male es richtig an.`, satzSpiel(w, { farben: [0, 1, 2], mia, belege: w.map(beleg) }), lob)]
      },
    }
  })
}

/* ---------- Lernziel B: Das ganze Verb ----------
   *steht: gehört zum Verb. Nach dem Strich steht die Grundform. auf>auf dem Balkon: Dieses Wort sieht aus wie ein Verbteil, gehört aber hierhin. */
const TEILE: Record<Schwierigkeit, string> = {
  1: `Tim *spielt Gitarre.|spielen
Die Katze *trinkt Milch.|trinken
Am Montag *schwimmen wir im See.|schwimmen
Nora *lacht über den Witz.|lachen
Mein Bruder *isst einen Apfel.|essen
Im Herbst *fallen die Blätter.|fallen
Der Lehrer *erklärt die Aufgabe.|erklären
Jeden Abend *liest Papa eine Geschichte.|lesen
Die Kinder *bauen eine Hütte.|bauen
Oma *backt einen Kuchen.|backen
Nach der Schule *fahre ich mit dem Bus.|fahren
Der Hund *vergräbt seinen Knochen.|vergraben
Wir *suchen den Schlüssel.|suchen
Luca *wohnt in einem Hochhaus.|wohnen
Auf dem Sofa *schläft der Kater.|schlafen
Meine Eltern *kochen das Abendessen.|kochen
Das Mädchen *schreibt einen Brief.|schreiben
Im Winter *friere ich oft.|frieren
Der Zug *hält am Bahnhof.|halten
Anna *wirft den Ball über das Netz.|werfen
Zuerst *wasche ich das Gemüse.|waschen
Die Tante *verkauft ihr Auto.|verkaufen
Im Zelt *flüstern die Kinder.|flüstern
Der Arzt *untersucht das Knie.|untersuchen`,
  2: `Wir *haben lange *gewartet.|warten
Nina *will morgen *schwimmen.|schwimmen
Ich *habe das Gedicht *gelernt.|lernen
Das Kind *ist über den Bach *gesprungen.|springen
Paul *kann drei Sprachen *sprechen.|sprechen
Wir *müssen heute das Zimmer *putzen.|putzen
Die Klasse *hat ein Lied *gesungen.|singen
Mia *darf am Samstag ins Kino *gehen.|gehen
Mein Vater *hat das Velo *geflickt.|flicken
Die Gäste *sind mit dem Zug *gekommen.|kommen
Heute *kann ich nicht *schlafen.|schlafen
Der Hund *hat im Garten *gebellt.|bellen
Am Abend *haben wir Karten *gespielt.|spielen
Leo *soll seiner Oma *helfen.|helfen
Die Schüler *wollen das Rätsel *lösen.|lösen
Meine Tante *ist nach Italien *gereist.|reisen
Der Koch *hat die Suppe *probiert.|probieren
Ich *möchte ein Eis *kaufen.|kaufen
Die Katze *ist auf das Dach *geklettert.|klettern
Sara *will den Satz *schreiben.|schreiben
In der Pause *haben die Kinder *gelesen.|lesen
Der Pilot *kann das Flugzeug sicher *landen.|landen
Unsere Nachbarin *hat den Weg *gefunden.|finden
Morgen *wollen wir einen Kuchen *backen.|backen`,
  3: `Lea *steht jeden Morgen früh *auf.|aufstehen
Lea *steht auf>auf_dem_Balkon dem Balkon.|stehen
Der Zug *kommt um acht Uhr in Bern *an.|ankommen
Die Lampe *hängt an>an_der_Wand der Wand.|hängen
Papa *räumt am Samstag die Garage *auf.|aufräumen
Ich *rufe dich nach dem Training *an.|anrufen
Der Lehrer *schreibt den Satz an>an_die_Tafel die Tafel.|schreiben
Die Kinder *ziehen im Winter warme Jacken *an.|anziehen
Tom *nimmt seinen Hund in die Ferien *mit.|mitnehmen
Nora *geht mit>mit_ihrem_Hund ihrem Hund in den Wald.|gehen
Wir *laden alle Nachbarn zum Fest *ein.|einladen
Nach dem Essen *wäscht Jan das Geschirr *ab.|abwaschen
Meine Schwester *schläft vor>vor_dem_Fernseher dem Fernseher *ein.|einschlafen
Der Vogel *fliegt aus>aus_dem_Nest dem Nest.|fliegen
Mama *schaltet um zehn Uhr das Licht *aus.|ausschalten
Das Flugzeug *fliegt pünktlich *ab.|abfliegen
Der Affe *klettert auf>auf_den_Baum den Baum.|klettern
Ali *macht das Fenster in der Küche *zu.|zumachen
Der Wanderer *geht zu>zu_seiner_Hütte seiner Hütte.|gehen
Im Kino *fängt der Film in fünf Minuten *an.|anfangen
Die Katze *springt vom Tisch auf>auf_das_Sofa das Sofa.|springen
Das Team *gibt im letzten Spiel *auf.|aufgeben
Der Regen *hört nach einer Stunde *auf.|aufhören
Der Koch *bereitet das Essen für die Gäste *vor.|vorbereiten`,
}
const GRUND: Record<Schwierigkeit, string> = {
  1: `Er *läuft schnell.|laufen
Sie *liest einen Krimi.|lesen
Das Kind *schläft tief.|schlafen
Er *isst ein Brötchen.|essen
Sie *fährt mit dem Velo.|fahren
Der Hund *frisst den Knochen.|fressen
Er *spricht mit dem Arzt.|sprechen
Sie *trifft ihre Freundin.|treffen
Der Apfel *fällt vom Baum.|fallen
Er *hilft seiner Mutter.|helfen
Sie *nimmt den Schirm.|nehmen
Er *gibt mir die Hand.|geben
Sie *trägt eine Brille.|tragen
Er *wäscht seine Hände.|waschen
Sie *wirft den Stein ins Wasser.|werfen
Er *sieht einen Hasen.|sehen
Sie *rät die Lösung.|raten
Die Schneiderin *sticht in den Stoff.|stechen
Er *bricht das Brot in zwei Stücke.|brechen
Der Koch *brät ein Ei.|braten
Sie *lädt das Handy.|laden
Er *gräbt ein Loch.|graben
Der Dieb *stiehlt eine Uhr.|stehlen
Sie *misst den Tisch.|messen`,
  2: `Er *las ein Buch.|lesen
Sie *brachte Kuchen *mit.|mitbringen
Er *schrieb eine Karte.|schreiben
Sie *trank ein Glas Wasser.|trinken
Er *fand einen Schatz.|finden
Sie *sang im Chor.|singen
Er *ging nach Hause.|gehen
Sie *nahm den Bus.|nehmen
Er *rief seinen Freund *an.|anrufen
Sie *dachte an die Ferien.|denken
Er *kam am Ziel *an.|ankommen
Sie *schwamm durch den Fluss.|schwimmen
Er *ass zwei Teller Suppe.|essen
Sie *stand um sechs Uhr *auf.|aufstehen
Er *wusste die Antwort.|wissen
Sie *schnitt das Brot.|schneiden
Er *half dem Nachbarn.|helfen
Sie *zog die Stiefel *aus.|ausziehen
Er *lud die ganze Klasse *ein.|einladen
Sie *sprach mit der Lehrerin.|sprechen
Er *gab das Buch *zurück.|zurückgeben
Sie *fuhr mit dem Zug *weg.|wegfahren
Er *trug den Koffer.|tragen
Sie *blieb im Bett.|bleiben`,
  3: `Er *ist sofort *eingeschlafen.|einschlafen
Sie *hat ihr Zimmer *aufgeräumt.|aufräumen
Er *hat den Arzt *angerufen.|anrufen
Sie *ist in Basel *angekommen.|ankommen
Er *ist bei der Schule *ausgestiegen.|aussteigen
Sie *hat die Tür *zugemacht.|zumachen
Er *hat das Licht *ausgeschaltet.|ausschalten
Sie *hat ihre Cousine *eingeladen.|einladen
Er *hat den Hund *mitgenommen.|mitnehmen
Sie *ist um sieben Uhr *aufgestanden.|aufstehen
Er *hat das Paket *aufgemacht.|aufmachen
Sie *hat den Mantel *angezogen.|anziehen
Er *hat im Laden Brot *eingekauft.|einkaufen
Sie *hat mit dem Spiel *aufgehört.|aufhören
Er *ist mit dem Velo *weggefahren.|wegfahren
Sie *hat das Geschirr *abgewaschen.|abwaschen
Er *hat den Satz *abgeschrieben.|abschreiben
Sie *hat das Buch *zurückgebracht.|zurückbringen
Er *hat die Milch *ausgetrunken.|austrinken
Sie *hat den Text *vorgelesen.|vorlesen
Er *hat seine Jacke *aufgehängt.|aufhängen
Sie *ist am Bahnhof *umgestiegen.|umsteigen
Er *hat den Koffer *ausgepackt.|auspacken
Sie *hat bei der Wahl *mitgemacht.|mitmachen`,
}
const HILFT = /^(ist|sind|hat|haben|habe)$/
interface VerbSatz { woerter: string[]; teil: boolean[]; fallen: string[]; inf: string; vorsilbe: string; getrennt: boolean; muss: string }
/** Ein Satz mit seinen Verbteilen. muss: derselbe Satz mit «muss» und einer Lücke für die Grundform */
export function verbSatz(zeile: string): VerbSatz {
  const [satz, inf] = zeile.split('|'), roh = satz.split(' ')
  const teil = roh.map((x) => x.startsWith('*')), fallen = roh.map((x) => { const [w, wohin] = x.split('>'); return wohin ? `«${w}» gehört hier zu «${wohin.replace(/_/g, ' ')}».` : '' })
  const woerter = roh.map((x) => x.replace('*', '').split('>')[0])
  const erster = nurWort(woerter[teil.indexOf(true)]), viele = /(en|ern|eln)$|^sind$/.test(erster)
  const vorsilbe = /^(zurück|auf|an|aus|ein|mit|weg|ab|vor|um|zu)/.exec(inf)?.[0] ?? ''
  const muss = `${woerter.map(nurWort).flatMap((w, i) => (!teil[i] ? [w] : i === teil.indexOf(true) ? [viele ? 'müssen' : 'muss'] : [])).join(' ')} □`
  return { woerter, teil, fallen, inf, vorsilbe, getrennt: !!vorsilbe && nurWort(woerter.at(-1)!) === vorsilbe, muss }
}
const mitLuecke = (v: VerbSatz) => v.teil.map((t) => (t ? '1' : ''))
const grundTipp = 'Setze dein Wort ein: «Er muss …». Klingt das richtig?'
/** Erklärung: Probe mit «muss», dann die Teile im Satz finden */
function verbWeg(v: VerbSatz): ErkKarte[] {
  const alle = v.woerter.filter((_, i) => v.teil[i]).map(nurWort), zwei = alle.length > 1
  const satz: SatzSpiel = { art: 'sSatz', woerter: v.woerter, richtig: mitLuecke(v), farben: [1], fallen: v.fallen, ...(zwei ? { klammer: true } : {}) }
  const lob = v.getrennt ? `Im Satz ist «${v.inf}» getrennt: «${alle[0]}» und «${alle[1]}» gehören zusammen.` : zwei ? `«${alle[0]}» und «${alle[1]}» gehören zusammen.` : `Das Verb hat hier nur einen Teil: «${alle[0]}».`
  return [
    spielKarte('Die Probe mit «muss»', 'Sage den Satz mit «muss». Welches Wort fehlt am Schluss?', { art: 'sForm', reihe: [v.muss], richtig: [v.inf], fehler: [], tipp: grundTipp }, `«${v.muss.replace('□', v.inf)}»: Die Grundform heisst «${v.inf}».`, 'Was geschieht im Satz oben? Das Wort endet auf -en oder -n.', { art: 'satz', spiel: { ...satz, klammer: false }, vorher: v.teil.map(() => ''), nachher: v.teil.map(() => '') }),
    spielKarte(v.getrennt ? 'Das Verb teilt sich' : 'Das Verb im Satz', v.getrennt ? `«${v.inf}» teilt sich im Satz. Tippe beide Teile an.` : zwei ? `Hier geht es um «${v.inf}». Das Verb hat im Satz zwei Teile. Tippe beide an.` : `Wo steckt «${v.inf}» im Satz? Tippe das Wort an.`, satz, lob, '', { art: 'verbteilen', ganz: v.inf, ...(v.getrennt ? { teile: [v.vorsilbe, v.inf.slice(v.vorsilbe.length)] as [string, string] } : {}) })]
}
export function verbteile(s: Schwierigkeit): Roh[] {
  return TEILE[s].split('\n').map((zeile): Roh => {
    const v = verbSatz(zeile), alle = v.woerter.filter((_, i) => v.teil[i]).map(nurWort), falle = v.fallen.find(Boolean)
    return {
      art: `v${s}${alle.length}`, frage: 'Tippe alle Teile des Verbs an.', weg: alle.length > 1 ? `Das Verb hat zwei Teile: ${alle.join(' und ')}. Die Grundform heisst ${v.inf}.` : `Das Verb ist «${alle[0]}», die Grundform heisst ${v.inf}.${falle ? ` ${falle}` : ''}`,
      spiel: { art: 'sSatz', woerter: v.woerter, richtig: mitLuecke(v), farben: [1], fallen: v.fallen },
      hinweise: ['Was geschieht hier? Lies den Satz bis zum Schluss.', 'Ein Verb kann aus zwei Teilen bestehen. Der zweite Teil steht oft am Ende.', 'Sage den Satz mit «muss». Welche Wörter fallen dann weg oder ändern sich?'],
      schritte: () => verbWeg(v),
    }
  })
}
const BEISPIEL = ['Er schlägt → er muss schlagen.', 'Er log → er muss lügen.', 'Er ist aufgewacht → er muss aufwachen.']
export function grundform(s: Schwierigkeit): Roh[] {
  return GRUND[s].split('\n').map((zeile): Roh => {
    const v = verbSatz(zeile), alle = v.woerter.filter((_, i) => v.teil[i]).map(nurWort)
    const teilVerb = v.vorsilbe ? [v.inf.slice(v.vorsilbe.length)] : []
    const fehler = [...teilVerb.map((wert) => ({ wert, text: 'Das ist erst ein Teil. Lies den Satz bis zum Schluss.' })),
      ...alle.filter((x) => HILFT.test(x)).flatMap((x) => [x, x === 'ist' ? 'sein' : 'haben'].map((wert) => ({ wert, text: `«${x}» hilft nur mit. Was ist geschehen?` }))),
      ...alle.filter((x) => !HILFT.test(x)).map((wert) => ({ wert, text: `«${wert}» steht so im Satz. Gesucht ist die Form nach «er muss …».` }))]
    return {
      art: `g${s}${v.getrennt ? 't' : ''}`, frage: 'Wie heisst das Verb in der Grundform?', weg: `«${v.muss.replace('□', v.inf)}»: Die Grundform heisst ${v.inf}.`,
      spiel: { art: 'sForm', reihe: [v.woerter.join(' '), 'Grundform: □'], richtig: [v.inf], fehler, tipp: grundTipp },
      hinweise: ['Was geschieht im Satz? Sage es mit einem einzigen Wort.', 'Die Grundform passt nach «er muss …» und endet auf -en oder -n.', `Ein Beispiel mit einem anderen Verb: ${BEISPIEL[s - 1]}`],
      schritte: () => verbWeg(v),
    }
  })
}
