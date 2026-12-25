/*
  «Wortschatz und Wortbildung», Level 1: Zusammengesetzte Nomen (docs/WORTSCHATZ-STUFE-1.md). Level 2 steht in wortschatz2.ts, Level 3 in wortschatz3.ts, Level 4 in wortschatz4.ts, Level 5 in wortschatz5.ts, Level 6 in wortschatz6.ts, Level 7 in wortschatz7.ts.
  Jedes Wort ist von Hand ausgewählt. Nicht dabei: Wörter mit zwei möglichen Artikeln (Erdbeerjoghurt), Wörter, die es mit und ohne
  Verbindungsbuchstaben gibt (Bahnhofuhr, Bahnhofsuhr), wenn das Kind sie bilden muss, und Teile, die heute nichts mehr sagen (Himbeere).
*/
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { gross, wahlKarte, zeilen } from './faelle2'
import { wortSchluessel } from './spracheSpiel'
import type { Aufgabe, Schwierigkeit } from './types'
import { sprachAufgaben, type Roh } from './wortarten'
import { spielKarte } from './wortarten2'
import { antippen, ERZEUGER2, NAMEN2 } from './wortschatz2'
import { ERZEUGER3, NAMEN3 } from './wortschatz3'
import { ERZEUGER4, NAMEN4 } from './wortschatz4'
import { ERZEUGER5, NAMEN5 } from './wortschatz5'
import { ERZEUGER6, NAMEN6 } from './wortschatz6'
import { ERZEUGER7, NAMEN7 } from './wortschatz7'

type Tipps = Record<string, string>
const DER = ['der', 'die', 'das']
/** «Sonnenblume» mit dem letzten Wort «Blume»: Sonnen, blume */
const schnitt = (ganz: string, kopf: string): [string, string] => { const i = ganz.toLowerCase().lastIndexOf(kopf.toLowerCase()); return [ganz.slice(0, i), ganz.slice(i)] }
/** Das letzte Wort suchen. Das ganze Wort geht dabei auseinander */
const letztesKarte = (ganz: string, teile: string[], bild: ErkBild = { art: 'wortteile', zeilen: [schnitt(ganz, teile.at(-1)!)], auf: true }): ErkKarte =>
  spielKarte('Das letzte Wort', 'Welches Wort steht am Schluss? Tippe es an.', antippen(teile, teile.map((_, i) => i === teile.length - 1), (w) => `«${w}» steht weiter vorne. Lies das Wort bis zum Schluss.`), `«${teile.at(-1)}» steht am Schluss.`, '', bild)
/** Wo beginnt ein neues Wort? Die falschen Schnitte liegen knapp daneben */
function schnittKarte(titel: string, auftrag: string, vorn: string, hinten: string): ErkKarte {
  const g = vorn + hinten, p = vorn.length, stellen = [p, p + 1, p - 1].map((i) => `${g.slice(0, i)} | ${g.slice(i)}`)
  return { ...wahlKarte(titel, auftrag, { art: 'wortteile', zeilen: [[vorn, hinten]], auf: true }, [...stellen].sort(), stellen[0], 'Sprich beide Teile laut.', `Hier beginnt «${gross(hinten)}».`),
    tippZu: (e) => { const [x, y] = e.split(' | '); return `Dann hiessen die Teile «${gross(x)}» und «${gross(y)}». Gibt es beide Wörter?` } }
}

/* ---------- 1. Was ist es? ---------- */
/** Wort | was es ist | das vordere Wort | zwei andere Wörter | was das vordere Wort genauer sagt */
const WAS = `
Ein Apfelbaum|ein Baum|ein Apfel|ein Garten|ein Blatt|Er trägt Äpfel.
Eine Haustür|eine Tür|ein Haus|ein Schlüssel|ein Fenster|Sie gehört zu einem Haus.
Ein Suppenteller|ein Teller|eine Suppe|ein Löffel|eine Küche|Man isst Suppe daraus.
Eine Handtasche|eine Tasche|eine Hand|ein Koffer|ein Ring|Man trägt sie in der Hand.
Ein Sonnenschirm|ein Schirm|eine Sonne|ein Strand|ein Stuhl|Er schützt vor der Sonne.
Ein Bücherregal|ein Regal|ein Buch|ein Zimmer|ein Bild|Darin stehen Bücher.
Ein Kinderwagen|ein Wagen|ein Kind|eine Strasse|ein Spielplatz|Darin liegt ein Kind.
Eine Zahnbürste|eine Bürste|ein Zahn|ein Becher|ein Spiegel|Man putzt damit die Zähne.
Ein Vogelnest|ein Nest|ein Vogel|ein Ei|ein Ast|Ein Vogel hat es gebaut.
Eine Hundehütte|eine Hütte|ein Hund|ein Knochen|eine Leine|Darin schläft ein Hund.
Ein Briefkasten|ein Kasten|ein Brief|ein Paket|eine Adresse|Darin landen Briefe.
Eine Fensterscheibe|eine Scheibe|ein Fenster|ein Vorhang|eine Wand|Sie gehört zu einem Fenster.
Ein Katzenkorb|ein Korb|eine Katze|eine Maus|ein Kissen|Darin schläft eine Katze.
Eine Türklingel|eine Klingel|eine Tür|ein Haus|eine Treppe|Man läutet damit an der Tür.
Ein Autoreifen|ein Reifen|ein Auto|eine Garage|eine Strasse|Er gehört zu einem Auto.
Eine Eierschale|eine Schale|ein Ei|ein Huhn|ein Nest|Sie gehört zu einem Ei.
Ein Zahnarzt|ein Arzt|ein Zahn|ein Spital|ein Kind|Er kümmert sich um die Zähne.
Eine Tischlampe|eine Lampe|ein Tisch|ein Stuhl|ein Buch|Sie steht auf einem Tisch.
Ein Spinnennetz|ein Netz|eine Spinne|eine Fliege|ein Faden|Eine Spinne hat es gebaut.
Eine Bergbahn|eine Bahn|ein Berg|ein Tal|ein Dorf|Sie fährt auf einen Berg.
Ein Ritterhelm|ein Helm|ein Ritter|ein Schwert|eine Burg|Ein Ritter trägt ihn.
Eine Puppenküche|eine Küche|eine Puppe|ein Topf|ein Löffel|Sie ist für Puppen.
Ein Veloschloss|ein Schloss|ein Velo|ein Schlüssel|ein Dieb|Es sichert ein Velo.
Eine Piratenflagge|eine Flagge|ein Pirat|ein Schiff|ein Schatz|Piraten hissen sie.`
/** Je zwei Wörter aus den gleichen Teilen: Bedeutung; falsche Art (~); ganz falsch. Der Strich trennt die Wörter */
const PAARE = `
ein Schuh-haus=ein Laden für Schuhe;ein Haus aus Schuhen;ein Paar Schuhe|ein Haus-schuh=ein Schuh für zu Hause;ein Schuh aus Stein;ein Haus mit Garten
ein Blumen-topf=ein Topf für eine Blume;ein Topf zum Kochen;eine Blume aus Papier|eine Topf-blume=eine Blume, die in einem Topf wächst;eine Blume, die auf der Wiese wächst;ein Topf mit Deckel
ein Ball-spiel=ein Spiel mit einem Ball;ein Spiel mit Würfeln;ein Loch im Ball|ein Spiel-ball=ein Ball zum Spielen;ein Ball aus Eis;ein Spiel für zwei
ein Karten-spiel=ein Spiel mit Karten;ein Spiel mit Kugeln;eine Karte zum Geburtstag|eine Spiel-karte=eine Karte zum Spielen;eine Karte zum Wandern;ein Spiel im Wald
ein Tür-schloss=ein Schloss an einer Tür;ein Schloss an einem Velo;eine Tür ohne Griff|eine Schloss-tür=eine Tür in einem Schloss;eine Tür aus Papier;ein Schloss am Meer
ein Blumen-garten=ein Garten voller Blumen;ein Garten ohne Pflanzen;eine Blume aus Stoff|eine Garten-blume=eine Blume, die im Garten wächst;eine Blume aus Plastik;ein Garten mit Gemüse
eine Milch-kuh=eine Kuh, die Milch gibt;eine Kuh aus Holz;ein Glas für Milch|Kuh-milch=Milch von einer Kuh;Milch von einer Ziege;eine Kuh mit Flecken
ein Suppen-huhn=ein Huhn, aus dem man Suppe kocht;ein Huhn, das gern Suppe frisst;ein Teller für Suppe|eine Hühner-suppe=eine Suppe mit Huhn;eine Suppe für Hühner;ein Huhn im Stall
ein Haus-boot=ein Boot, auf dem man wohnt;ein Boot aus Papier;ein Haus im Wald|ein Boots-haus=ein Haus für Boote;ein Haus in den Bergen;ein Boot mit Segeln
eine Salat-gurke=eine Gurke für den Salat;eine Gurke aus Plastik;eine Schüssel mit Salat|ein Gurken-salat=ein Salat aus Gurken;ein Salat aus Kartoffeln;eine Gurke mit Salz
ein Renn-auto=ein Auto für Rennen;ein Auto aus Karton;ein Rennen zu Fuss|ein Auto-rennen=ein Rennen mit Autos;ein Rennen mit Pferden;ein Auto ohne Räder
ein Nuss-baum=ein Baum, an dem Nüsse wachsen;ein Baum, an dem Äpfel wachsen;eine Nuss ohne Schale|eine Baum-nuss=eine Nuss, die an einem Baum wächst;eine Nuss aus Schokolade;ein Baum im Winter`
/** Lange Wörter und ihre Teile. Das letzte sagt, was es ist */
const LANG = `
Fussballschuhsohle: Fuss Ball Schuh Sohle
Kinderzimmerlampe: Kind Zimmer Lampe
Schulhausdach: Schule Haus Dach
Taschenlampenlicht: Tasche Lampe Licht
Apfelbaumblatt: Apfel Baum Blatt
Briefkastenschlüssel: Brief Kasten Schlüssel
Regenschirmgriff: Regen Schirm Griff
Eisenbahnbrücke: Eisen Bahn Brücke
Zahnarztstuhl: Zahn Arzt Stuhl
Handschuhfach: Hand Schuh Fach
Tischtennisschläger: Tisch Tennis Schläger
Schneeballschlacht: Schnee Ball Schlacht
Gartenzauntür: Garten Zaun Tür
Autobahntunnel: Auto Bahn Tunnel
Flugzeugflügel: Flug Zeug Flügel
Sonnenbrillenglas: Sonne Brille Glas
Nachttischlampe: Nacht Tisch Lampe
Kopfkissenbezug: Kopf Kissen Bezug
Spielplatzrutsche: Spiel Platz Rutsche
Sandkastenschaufel: Sand Kasten Schaufel
Skischuhschnalle: Ski Schuh Schnalle
Bauernhofkatze: Bauer Hof Katze
Geburtstagsparty: Geburt Tag Party
Winterjackentasche: Winter Jacke Tasche`
const WAS_HINWEISE: Roh['hinweise'] = ['Aus welchen Wörtern besteht das lange Wort?', 'Das letzte Wort sagt, was es ist. Die Wörter davor sagen es genauer.', 'Ein Beispiel mit einem anderen Wort: Eine Schreibmappe ist eine Mappe. Der vordere Teil sagt, welche Mappe.']
const ohneArtikel = (t: string) => t.replace(/^(ein|eine) /i, '')
function wasIstEs(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(WAS).map((t): Roh => {
    const [wort, richtig, vorn, x, y, genauer] = t.split('|'), ganz = ohneArtikel(wort), [v, k] = [vorn, richtig].map(ohneArtikel)
    return {
      art: 'a1', frage: `${wort} ist …`, weg: `${wort} ist ${richtig}. «${k}» steht am Schluss.`,
      wahl: [{ text: richtig, feedback: '' }, { text: vorn, feedback: `«${v}» steckt vorne im Wort. Es sagt nur, welche Art es ist.` }, ...[x, y].map((w) => ({ text: w, feedback: `«${ohneArtikel(w)}» steckt nicht in «${ganz}». Schau das letzte Wort an.` }))],
      hinweise: WAS_HINWEISE,
      schritte: () => [letztesKarte(ganz, [v, k]), wahlKarte('Das vordere Wort', `Was sagt «${v}» genauer?`, { art: 'wortteile', zeilen: [schnitt(ganz, k)], vorne: true }, [genauer, `Es ist ${vorn}.`, 'Es sagt gar nichts.'].sort(), genauer, `«${k}» sagt, was es ist. Welche Art ist es?`, genauer)],
    }
  })
  if (s === 2) return zeilen(PAARE).flatMap((t): Roh[] => {
    const paar = t.split('|').map((x) => { const [wort, rest] = x.split('='), [gut, art, fremd] = rest.split(';'), [vorn, hinten] = ohneArtikel(wort).split('-'); return { wort: wort.replace('-', ''), gut, art, fremd, vorn, hinten, k: gross(hinten) } })
    return paar.map((p, i): Roh => {
      const um = paar[1 - i], ganz = ohneArtikel(p.wort), ein = / /.test(p.wort) ? p.wort.split(' ')[0] : '', einUm = / /.test(um.wort) ? um.wort.split(' ')[0] : '', was = `${ein} ${p.k}`.trim(), anders = `${einUm} ${um.k}`.trim()
      return {
        art: `a2${i}`, frage: `Was ist ${p.wort}?`, weg: `${gross(p.wort)} ist ${p.gut}. Das letzte Wort heisst «${p.k}».`,
        wahl: [{ text: p.gut, feedback: '' }, { text: um.gut, feedback: `Das wäre ${um.wort}. Achte auf die Reihenfolge.` }, { text: p.art, feedback: `Das letzte Wort passt. Was sagt der vordere Teil «${p.vorn}» genauer?` }, { text: p.fremd, feedback: `Das letzte Wort heisst «${p.k}». Passt das dazu?` }],
        hinweise: WAS_HINWEISE,
        schritte: () => [schnittKarte('Zwei Wörter', 'Wo beginnt das zweite Wort?', p.vorn, p.hinten), wahlKarte('Was ist es?', `Das letzte Wort heisst «${p.k}». Was ist ${p.wort} also?`, { art: 'wortteile', zeilen: [[p.vorn, p.hinten]] }, [was, anders, 'beides zusammen'], was, 'Das letzte Wort sagt, was es ist.', `${gross(ganz)}: Das ist ${was}. «${p.vorn}» sagt es genauer.`)],
      }
    })
  })
  return zeilen(LANG).map((t): Roh => {
    const [ganz, rest] = t.split(': '), teile = rest.split(' '), k = teile.at(-1)!, [vorne, hinten] = schnitt(ganz, k), mitte = vorne.toLowerCase().lastIndexOf(teile.at(-2)!.toLowerCase()), vorwort = vorne.slice(0, mitte) + teile.at(-2)!.toLowerCase()
    return {
      art: 'a3', frage: `«${ganz}»: Welches Wort sagt, was es ist?`, weg: `«${k}» steht am Schluss. Es sagt, was es ist.`,
      wahl: [{ text: k, feedback: '' }, ...[...teile.slice(0, -1), ...(teile.length < 4 ? [vorwort] : [])].map((w) => ({ text: w, feedback: `«${w}» steht weiter vorne. Es sagt nur, welche Art es ist.` }))],
      hinweise: WAS_HINWEISE,
      schritte: () => [schnittKarte('Das letzte Wort', 'Wo beginnt das letzte Wort?', vorne, hinten),
        spielKarte('Die anderen Wörter', 'Welche Wörter sagen es nur genauer? Tippe sie an.', antippen(teile, teile.map((_, i) => i < teile.length - 1), () => 'Dieses Wort steht am Schluss. Es sagt, was es ist.', 'Alle Wörter ausser dem letzten gehören dazu.'), 'Diese Wörter sagen, welche Art es ist.')],
    }
  })
}

/* ---------- 2. Wort zerlegen ---------- */
const ZERLEGEN = [`
Handtuch: Hand Tuch
Schneemann: Schnee Mann
Türgriff: Tür Griff
Bettdecke: Bett Decke
Fussmatte: Fuss Matte
Eisbär: Eis Bär
Brotmesser: Brot Messer
Sandburg: Sand Burg
Mondlicht: Mond Licht
Waldweg: Wald Weg
Feuerholz: Feuer Holz
Kellertreppe: Keller Treppe
Papierkorb: Papier Korb
Computerspiel: Computer Spiel
Halsband: Hals Band
Butterbrot: Butter Brot
Wasserhahn: Wasser Hahn
Windmühle: Wind Mühle
Zuckerdose: Zucker Dose
Stadtplan: Stadt Plan
Kuhstall: Kuh Stall
Bergspitze: Berg Spitze
Goldfisch: Gold Fisch
Haarspange: Haar Spange`, `
Sonnenblume: Sonne Blume
Schulweg: Schule Weg
Strassenschild: Strasse Schild
Kirschkuchen: Kirsche Kuchen
Blumenvase: Blume Vase
Katzenauge: Katze Auge
Hosenknopf: Hose Knopf
Bienenhonig: Biene Honig
Königskrone: König Krone
Arbeitsplatz: Arbeit Platz
Birnbaum: Birne Baum
Treppenstufe: Treppe Stufe
Küchentisch: Küche Tisch
Zitronenkern: Zitrone Kern
Seitenzahl: Seite Zahl
Grenzstein: Grenze Stein
Wollmütze: Wolle Mütze
Schlangenhaut: Schlange Haut
Lieblingsfarbe: Liebling Farbe
Zeitungsladen: Zeitung Laden
Wohnungstür: Wohnung Tür
Rosenblatt: Rose Blatt
Flaschenöffner: Flasche Öffner
Löwenkäfig: Löwe Käfig`, `
Geburtstagskuchen: Geburt Tag Kuchen
Sonnenblumenkern: Sonne Blume Kern
Strassenbahnschiene: Strasse Bahn Schiene
Schulhofmauer: Schule Hof Mauer
Fussballtor: Fuss Ball Tor
Taschenlampenbatterie: Tasche Lampe Batterie
Zahnbürstenbecher: Zahn Bürste Becher
Apfelkuchenrezept: Apfel Kuchen Rezept
Wochenendausflug: Woche Ende Ausflug
Eishockeyschläger: Eis Hockey Schläger
Küchenschranktür: Küche Schrank Tür
Armbanduhr: Arm Band Uhr
Handtuchhalter: Hand Tuch Halter
Bergbahnstation: Berg Bahn Station
Skiliftkarte: Ski Lift Karte
Feuerwehrauto: Feuer Wehr Auto
Luftballonschnur: Luft Ballon Schnur
Baumhausleiter: Baum Haus Leiter
Bahnhofsuhr: Bahn Hof Uhr
Löwenzahnblatt: Löwe Zahn Blatt
Kirschbaumast: Kirsche Baum Ast
Goldfischglas: Gold Fisch Glas
Motorradhelm: Motor Rad Helm
Postkartengruss: Post Karte Gruss`]
/** Die Stücke, wie sie im langen Wort stehen: Sonnen, blumen, kern */
function stuecke(ganz: string, teile: string[]): string[] {
  const l: string[] = []; let ab = 0
  teile.forEach((_, i) => { if (i === teile.length - 1) { l.push(ganz.slice(ab)); return } const n = ganz.toLowerCase().indexOf(teile[i + 1].toLowerCase().slice(0, 3), ab + 2); l.push(ganz.slice(ab, n)); ab = n })
  return l
}
/** Wie heisst das Stück allein? Der Buchstabe dazwischen fällt weg, oder das «e» kommt dazu */
const alleinKarte = (stueck: string, wort: string): ErkKarte => {
  const st = gross(stueck), mehr = st.length > wort.length, extra = mehr ? st.slice(wort.length) : ''
  return wahlKarte('Allein', `Wie heisst «${st}», wenn das Wort allein steht?`, mehr ? { art: 'wortbau', teile: [{ t: wort, weg: extra }] } : { art: 'umdrehen', vorn: st, hinten: wort, wortart: 0, vonArt: 4 }, [...new Set([wort, st, mehr ? `${wort}${extra === 's' ? 'e' : 's'}` : `${st}en`])].sort(), wort, 'Stell dir ein einzelnes Ding vor. Wie heisst es?', mehr ? `«${extra}» gehört zu keinem Wort. Es verbindet nur.` : 'Im langen Wort fehlt das «e». Allein kommt es wieder dazu.')
}
function zerlegen(s: Schwierigkeit): Roh[] {
  return zeilen(ZERLEGEN[s - 1]).map((t): Roh => {
    const [ganz, rest] = t.split(': '), teile = rest.split(' '), st = stuecke(ganz, teile), n = teile.length
    const verb = teile.map((w, i): Tipps => {
      const l: Tipps = {}, setze = (k: string, tipp: string) => { if (wortSchluessel(k) !== wortSchluessel(w)) l[wortSchluessel(k)] ??= tipp }
      setze(st[i], st[i].length < w.length ? 'Fast. Am Schluss fehlt noch ein Buchstabe. Wie heisst das Wort, wenn es allein steht?' : st[i].endsWith('s') ? 'Fast. Das «s» gehört zu keinem Wort.' : 'Fast. Wie heisst das Wort in der Einzahl, wenn es allein steht?')
      teile.forEach((x, k) => { if (k !== i) setze(x, `«${gross(x)}» kommt vor, aber an einer anderen Stelle. Prüfe die Reihenfolge.`) })
      if (n === 3) for (const [a, b] of [[0, 1], [1, 2]]) for (const x of [st[a] + st[b], st[a] + teile[b]]) setze(x, `«${gross(x)}» kannst du noch einmal teilen.`)
      setze(ganz, 'Schreibe in jedes Feld nur ein Wort.')
      return l
    })
    const anders = st.map((x, i) => (wortSchluessel(x) === wortSchluessel(teile[i]) ? -1 : i)).filter((i) => i >= 0), bau = anders.length ? (st[anders[0]].length < teile[anders[0]].length ? 'e' : 'n') : '0'
    return {
      art: `b${s}${bau}`, frage: s === 1 ? 'Aus welchen zwei Wörtern besteht das Nomen?' : `Aus welchen ${s === 2 ? 'zwei' : 'drei'} Wörtern besteht das Nomen? Schreibe jedes Wort so, wie es allein heisst.`, weg: `${ganz}: ${teile.slice(0, -1).join(', ')} und ${teile[n - 1]}.`,
      spiel: { art: 'sFall', satz: `${ganz}: ${n === 3 ? '□, □ und □' : '□ und □'}`, grund: teile, ohneGrund: true, richtig: teile, verb, eigen: teile.map((_, i) => `Sprich «${ganz}» langsam. Welches Wort hörst du ${i ? (i === n - 1 ? 'am Schluss' : 'in der Mitte') : 'am Anfang'}?`) },
      hinweise: ['Sprich das Wort langsam. Wo hörst du ein neues Wort?', s === 1 ? 'Beide Teile sind Nomen, die es auch allein gibt.' : 'Zwischen zwei Wörtern steht manchmal ein «s», «n» oder «en». Das gehört zu keinem Wort. Manchmal fällt auch ein «e» weg.', s === 1 ? 'Ein Beispiel mit einem anderen Wort: Türschild besteht aus Tür und Schild.' : 'Ein Beispiel mit einem anderen Wort: Lampenschirm besteht aus Lampe und Schirm.'],
      schritte: () => [
        ...(n === 3 ? [schnittKarte('Das letzte Wort', 'Wo beginnt das letzte Wort?', st[0] + st[1], st[2]), schnittKarte('Noch einmal teilen', 'Der vordere Teil hat auch zwei Wörter. Wo beginnt das zweite?', st[0], teile[1].toLowerCase())] : [schnittKarte('Zwei Wörter', 'Wo beginnt das zweite Wort?', st[0], st[1])]),
        ...(anders.length ? [alleinKarte(st[anders[0]], teile[anders[0]])] : n === 2 ? [wahlKarte('Das zweite Wort', `Wie heisst das zweite Wort von «${ganz}»?`, { art: 'wortteile', zeilen: [[st[0], st[1]]] }, [teile[1], teile[0], ganz].sort(), teile[1], 'Lies nur den hinteren Teil.', `Es heisst «${teile[1]}». Allein schreibt man es gross.`)] : []),
      ],
    }
  })
}

/* ---------- 3. Wörter verbinden ---------- */
const VERBINDEN = [`
Sonne Brille Sonnenbrille
Hund Leine Hundeleine
Arbeit Zimmer Arbeitszimmer
Schule Heft Schulheft
Kind Garten Kindergarten
Tasche Dieb Taschendieb
Haus Nummer Hausnummer
Blume Strauss Blumenstrauss
Geburt Datum Geburtsdatum
Bär Höhle Bärenhöhle
Topf Deckel Topfdeckel
Pferd Stall Pferdestall
Strasse Ecke Strassenecke
Grenze Wächter Grenzwächter
Kleid Bügel Kleiderbügel
Geist Schloss Geisterschloss
Winter Schuh Winterschuh
Held Geschichte Heldengeschichte
Woche Tag Wochentag
Liebe Brief Liebesbrief
Tomate Sosse Tomatensosse
Fenster Brett Fensterbrett
Getränk Karte Getränkekarte
Affe Käfig Affenkäfig`, `
Schiff Reise Schiffsreise
Zitrone Baum Zitronenbaum
Zeitung Papier Zeitungspapier
Rose Garten Rosengarten
Geburtstag Karte Geburtstagskarte
Suppe Löffel Suppenlöffel
Liebling Buch Lieblingsbuch
Banane Schale Bananenschale
Held Mut Heldenmut
Freiheit Statue Freiheitsstatue
Küche Fenster Küchenfenster
Hochzeit Torte Hochzeitstorte
Karotte Saft Karottensaft
Student Zimmer Studentenzimmer
Frühling Fest Frühlingsfest
Pfanne Stiel Pfannenstiel
Mannschaft Bus Mannschaftsbus
Flasche Post Flaschenpost
Elefant Rüssel Elefantenrüssel
Übung Blatt Übungsblatt
Garage Tor Garagentor
Wespe Stich Wespenstich
Rettung Boot Rettungsboot
Bär Fell Bärenfell`, `
kühlen Schrank Kühlschrank
hoch Haus Hochhaus
schreiben Tisch Schreibtisch
schwimmen Bad Schwimmbad
waschen Maschine Waschmaschine
schnell Zug Schnellzug
tanzen Kurs Tanzkurs
kochen Topf Kochtopf
schlafen Sack Schlafsack
klein Kind Kleinkind
turnen Halle Turnhalle
essen Tisch Esstisch
fahren Plan Fahrplan
weiss Brot Weissbrot
springen Seil Springseil
bauen Stelle Baustelle
kaufen Haus Kaufhaus
frisch Käse Frischkäse
rennen Velo Rennvelo
trinken Wasser Trinkwasser
malen Kasten Malkasten
reiten Stiefel Reitstiefel
tief Garage Tiefgarage
braten Pfanne Bratpfanne`]
/** Was zwischen den Wörtern steht. «-e»: Das «e» fällt weg */
const fugeVon = (a: string, b: string, ganz: string) => { const vorn = ganz.slice(0, ganz.length - b.length); return vorn.length < a.length ? '-e' : vorn.slice(a.length) }
/** Alle Formen des vorderen Worts, die ein Kind probieren könnte */
const vordere = (a: string) => (a.endsWith('e') ? [a, `${a}n`, `${a}s`, `${a}r`, a.slice(0, -1)] : [a, `${a}s`, `${a}e`, `${a}en`, `${a}n`, `${a}er`, `${a}es`])
/** Tipps zu einem falsch gebauten Nomen. vor: Begleiter davor */
function bauTipps(a: string, b: string, ganz: string, vor = ''): Tipps {
  const l: Tipps = {}, soll = wortSchluessel(ganz), setze = (k: string, t: string) => { if (wortSchluessel(k) !== soll) l[wortSchluessel(vor + k)] ??= t }, f = fugeVon(a, b, ganz), hinten = b.toLowerCase()
  for (const x of vordere(a)) {
    setze(x + hinten, f === '-e' ? (x === a ? 'Sprich das Wort laut. Ein Buchstabe ist zu viel.' : `Sprich das Wort laut. Prüfe das Ende von «${x}».`) : x === a && f ? 'Sprich das Wort laut. Zwischen den Wörtern fehlt noch etwas.' : 'Die zwei Wörter stimmen. Prüfe, was dazwischen steht.')
    for (const y of [`${x} ${b}`, `${x}-${b}`]) setze(y, 'Schreibe es als ein einziges Wort.')
  }
  for (const y of [b, ...vordere(b)]) setze(y + a.toLowerCase(), `Prüfe die Reihenfolge: «${b}» soll am Schluss stehen.`)
  setze(a, `Es fehlt noch «${b}».`); setze(b, `Es fehlt noch der vordere Teil: «${a}».`)
  return l
}
/** Was kommt dazwischen, oder was fällt weg? Danach gleiten die Wörter zusammen */
function fugeKarte(a: string, b: string, ganz: string): ErkKarte {
  const f = fugeVon(a, b, ganz), sag = (x: string) => (x ? `«${x}»` : 'nichts')
  if (f === '-e') return wahlKarte('Das vordere Wort', `Aus «${a}» und «${b}» wird ein Wort. Was passiert mit «${a}»?`, { art: 'wortbau', teile: [{ t: a.slice(0, -1), weg: 'e' }, { t: b }] }, ['Das «e» fällt weg.', 'Ein «n» kommt dazu.', 'Es bleibt gleich.'], 'Das «e» fällt weg.', 'Sprich alle drei Wörter laut. Welches kennst du?', `«${ganz}»: Das «e» fällt weg.`)
  const wahl = [...new Set(['', 's', f === 'e' || f === 'er' ? f : 'n', 'en'])]
  return wahlKarte('Dazwischen', `Was kommt zwischen «${a}» und «${b}»?`, { art: 'wortbau', teile: [{ t: a }, { t: b }], fuge: f }, wahl.map(sag), sag(f), 'Probiere jede Möglichkeit laut aus. Wie sagst du es im Alltag?', f ? `«${f}» verbindet die zwei Wörter.` : 'Hier braucht es nichts dazwischen.')
}
const verbStamm = (v: string) => v.replace(/en$/, '')
function verbinden(s: Schwierigkeit): Roh[] {
  return zeilen(VERBINDEN[s - 1]).map((t): Roh => {
    const [a, b, ganz] = t.split(' '), hinten = b.toLowerCase(), f = fugeVon(a, b, ganz), weg = `${gross(a)} und ${b} ergeben ${ganz}.`
    const fertig = (falsch: string[]) => wahlKarte('Das ganze Wort', 'Wie heisst das neue Nomen?', { art: 'wortbau', teile: [{ t: ganz.slice(0, ganz.length - b.length) }, { t: b }] }, [...new Set([ganz, ...falsch])].slice(0, 3).sort(), ganz, `«${b}» steht am Schluss. Lies den vorderen Teil genau.`, `Das neue Nomen heisst «${ganz}».`)
    if (s === 3) {
      const verb = /en$/.test(a), l: Tipps = {}, setze = (k: string, tipp: string) => { if (wortSchluessel(k) !== wortSchluessel(ganz)) l[wortSchluessel(k)] ??= tipp }, st = verb ? verbStamm(a) : a
      if (verb) { setze(a + hinten, `Vom Verb bleibt nur der Stamm. Welcher Teil von «${a}» fällt weg?`); for (const x of ['e', 's', 't', 'er', 'est']) setze(st + x + hinten, 'Vom Verb bleibt nur der Stamm. Danach kommt gleich das Nomen.') }
      else for (const x of ['e', 'es', 'er', 's', 'en']) for (const v of [a, a === 'hoch' ? 'hoh' : a]) for (const y of ['', ' ']) setze(v + x + y + hinten, `«${a}» bekommt hier keine Endung.`)
      for (const x of [a, st]) for (const y of [' ', '-']) setze(x + y + hinten, 'Schreibe es als ein einziges Wort.')
      for (const x of [a, st]) for (const y of ['', 'n', 's']) setze(hinten + y + x, `Prüfe die Reihenfolge: «${b}» soll am Schluss stehen.`)
      const falsch = [`${gross(a)}${verb ? '' : 'es'}${hinten}`, `${b}${st}`]
      return {
        art: `c3${verb ? 'v' : 'a'}`, frage: 'Mache aus den zwei Wörtern ein Nomen.', weg: verb ? `Von «${a}» bleibt nur «${st}». So entsteht ${ganz}.` : `«${a}» bleibt gleich. So entsteht ${ganz}.`,
        spiel: { art: 'sFall', satz: `${a} + ${b}: □`, grund: [ganz], ohneGrund: true, richtig: [ganz], verb: [l], eigen: [`Am Schluss steht «${b}». Was bleibt vorne von «${a}» übrig?`] },
        hinweise: ['Sprich das neue Wort laut. Klingt es so, wie du es kennst?', verb ? 'Beim Verb fällt die Endung «-en» weg. Danach kommt gleich das Nomen.' : 'Das Adjektiv bleibt, wie es ist. Es bekommt keine Endung.', `Ein Beispiel mit anderen Wörtern: ${verb ? '«heizen» und «Kissen» ergeben Heizkissen' : '«alt» und «Stadt» ergeben Altstadt'}.`],
        schritte: () => [verb ? wahlKarte('Der Stamm', `Welcher Teil von «${a}» fällt weg?`, { art: 'wortbau', teile: [{ t: st, weg: 'en' }, { t: b }] }, ['«-en»', `«-${a.slice(-3)}»`, 'nichts'], '«-en»', `Sprich laut: «${st}…». Was bleibt vom Verb übrig?`, `Übrig bleibt «${st}».`)
          : wahlKarte('Das Adjektiv', `Was passiert mit «${a}»?`, { art: 'wortbau', teile: [{ t: a }, { t: b }] }, ['Es bleibt gleich.', 'Ein «e» kommt dazu.', 'Ein «es» kommt dazu.'], 'Es bleibt gleich.', 'Probiere jede Möglichkeit laut aus.', `«${a}» bleibt gleich.`), fertig(falsch)],
      }
    }
    const varianten = (a.endsWith('e') ? [a, `${a}n`, `${a}s`, f === '-e' ? a.slice(0, -1) : `${a}r`] : [a, `${a}s`, f === 'er' ? `${a}er` : `${a}e`, `${a}en`]).map((x) => x + hinten), tipps = bauTipps(a, b, ganz), falsch = varianten.filter((x) => x !== ganz)
    return {
      art: `c${s}${f}`, frage: s === 1 ? `Aus «${a}» und «${b}» wird ein Wort. Welches ist richtig?` : 'Mache aus den zwei Nomen ein einziges Nomen.', weg: `${weg} ${f === '-e' ? 'Das «e» fällt weg.' : f ? `Dazwischen steht «${f}».` : 'Dazwischen kommt nichts.'}`,
      ...(s === 1 ? { wahl: [{ text: ganz, feedback: '' }, ...falsch.map((x) => ({ text: x, feedback: tipps[wortSchluessel(x)] }))] }
        : { spiel: { art: 'sFall' as const, satz: `${a} + ${b}: □`, grund: [ganz], ohneGrund: true, richtig: [ganz], verb: [tipps], eigen: [`Schreibe zuerst «${a}» und am Schluss «${hinten}». Was hörst du dazwischen?`] } }),
      hinweise: ['Sprich das neue Wort laut. Klingt es so, wie du es kennst?', s === 1 ? 'Zwischen den Wörtern steht oft etwas, zum Beispiel «s», «n», «en» oder «e». Manchmal kommt nichts dazu, oder ein «e» fällt weg.' : 'Zwischen den Wörtern braucht es oft ein «s», «n» oder «en».', 'Ein Beispiel mit anderen Wörtern: Schönheit und Schlaf ergeben Schönheitsschlaf.'],
      schritte: () => [fugeKarte(a, b, ganz), fertig(falsch)],
    }
  })
}

/* ---------- 4. Der, die oder das? ---------- */
const KOERBE = [
  'Apfel-kuchen Regen-bogen Koch-löffel Kleider-schrank Sand-strand Licht-schalter Schnee-sturm Pferde-schwanz Blei-stift Garten-zaun Winter-schlaf Zeitungs-artikel Schul-bus Haar-föhn Tee-beutel Dach-boden Tannen-baum Finger-nagel Spiel-platz Wald-rand Milch-zahn Suppen-topf Hosen-gurt Stroh-hut',
  'Wand-uhr Kaffee-tasse Schul-tasche Zahn-pasta Holz-brücke Woll-decke Strassen-karte Haus-aufgabe Blumen-wiese Ritter-burg Gemüse-suppe Tauben-feder Berg-tour Bade-wanne Nagel-schere Kinder-stimme Auto-bahn Giess-kanne Schnee-flocke Seifen-blase Turn-stunde Gitarren-saite Honig-biene Leder-jacke',
  'Foto-album Vogel-haus Hand-tuch Taschen-buch Klassen-zimmer Kuchen-stück Motor-rad Geburtstags-geschenk Dach-fenster Wein-glas Kopf-kissen Fussball-tor Schneide-brett Segel-schiff Abend-essen Hallen-bad Spielzeug-auto Oster-ei Wochen-ende Schlauch-boot Kinder-lied Himmel-bett Königs-schloss Eichen-blatt',
].map((t) => t.split(' ').map((x) => { const [vorn, hinten] = x.split('-'); return { ganz: vorn + hinten, vorn, hinten, kopf: gross(hinten) } }))
const DREI = `
das Haus|die Tür|der Schlüssel|Haustürschlüssel
die Hand|der Ball|das Spiel|Handballspiel
der Apfel|der Baum|die Blüte|Apfelbaumblüte
die Schule|das Haus|der Platz|Schulhausplatz
die Sonne|die Blume|das Feld|Sonnenblumenfeld
der Brief|der Kasten|die Tür|Briefkastentür
das Auto|die Bahn|das Schild|Autobahnschild
die Tasche|die Lampe|der Griff|Taschenlampengriff
der Garten|das Haus|die Treppe|Gartenhaustreppe
der Zahn|der Arzt|die Praxis|Zahnarztpraxis
die Nacht|der Tisch|die Schublade|Nachttischschublade
die Post|die Karte|der Ständer|Postkartenständer
der Vogel|das Haus|das Dach|Vogelhausdach
das Gold|der Fisch|der Teich|Goldfischteich
der Berg|die Bahn|das Billett|Bergbahnbillett
das Wasser|der Ball|die Mannschaft|Wasserballmannschaft
der Kopf|das Kissen|die Hülle|Kopfkissenhülle
der Regen|der Schirm|das Geschäft|Regenschirmgeschäft
der Winter|die Jacke|der Knopf|Winterjackenknopf
das Feuer|die Wehr|der Schlauch|Feuerwehrschlauch
der Kaffee|die Tasse|der Rand|Kaffeetassenrand
das Spiel|der Platz|die Bank|Spielplatzbank
der Motor|das Rad|das Rennen|Motorradrennen
das Kind|das Buch|der Autor|Kinderbuchautor`
const NEU = `
die Zitrone|der Saft|Zitronensaft
der Löwe|die Mähne|Löwenmähne
das Geschenk|das Papier|Geschenkpapier
die Rakete|der Start|Raketenstart
die Tanne|der Zapfen|Tannenzapfen
die Kartoffel|der Salat|Kartoffelsalat
der Frühling|die Blume|Frühlingsblume
die Ameise|der Haufen|Ameisenhaufen
die Freundschaft|das Band|Freundschaftsband
das Wasser|die Flasche|Wasserflasche
die Seife|der Schaum|Seifenschaum
der Sommer|das Kleid|Sommerkleid
die Kerze|das Licht|Kerzenlicht
der Elefant|das Baby|Elefantenbaby
die Zeitung|der Verkäufer|Zeitungsverkäufer
die Küche|die Uhr|Küchenuhr
das Theater|die Bühne|Theaterbühne
die Wolke|das Bild|Wolkenbild
der Käse|das Brot|Käsebrot
die Lawine|die Gefahr|Lawinengefahr
das Gewitter|die Wolke|Gewitterwolke
die Gitarre|der Lehrer|Gitarrenlehrer
der Frosch|der Teich|Froschteich
der Ritter|das Schwert|Ritterschwert`
const DER_HINWEISE: Roh['hinweise'] = ['Welches Wort steht ganz am Schluss?', 'Das letzte Wort bestimmt den Begleiter.', 'Ein Beispiel mit anderen Wörtern: das Buch, die Seite: die Buchseite.']
/** Welcher Begleiter bleibt? Die vorderen fallen weg, die Wörter gleiten zusammen */
const bleibtKarte = (nomen: string[], ganz: string): ErkKarte => {
  const [art, kopf] = nomen.at(-1)!.split(' ')
  return wahlKarte('Der Begleiter', `Welcher Begleiter bleibt für «${ganz}»?`, { art: 'wortbau', teile: nomen.map((x) => ({ vor: x.split(' ')[0], t: x.split(' ')[1] })), davor: art, ganz }, [...DER], art, `Schau auf «${kopf}». Es steht am Schluss.`, `Es heisst ${art} ${kopf}, also auch ${art} ${ganz}.`)
}
function derDieDas(s: Schwierigkeit): Roh[] {
  if (s === 1) return KOERBE[0].map((_, i): Roh => {
    const drei = KOERBE.map((l) => l[i]), reihe = [[0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1], [2, 1, 0], [1, 0, 2]][i % 6], l = reihe.map((k) => drei[k]), frag = (kopf: string) => `Heisst es «der», «die» oder «das» ${kopf}?`
    return {
      art: 'd1', frage: 'Welcher Begleiter passt? Lege die Karten in die Körbe.', weg: `${drei.map((x, k) => `${DER[k]} ${x.ganz}`).join(', ')}. Das letzte Wort bestimmt den Begleiter.`,
      spiel: { art: 'sKoerbe', koerbe: [...DER], karten: l.map((x) => x.ganz), richtig: reihe, tipp: '', tipps: l.map((x) => `Bei «${x.ganz}» steht «${x.kopf}» am Schluss. ${frag(x.kopf)}`) },
      hinweise: DER_HINWEISE,
      schritte: () => [spielKarte('Nur das letzte Wort', 'Denk dir den vorderen Teil weg. Lege die letzten Wörter in die Körbe.', { art: 'sKoerbe', koerbe: [...DER], karten: l.map((x) => x.kopf), richtig: reihe, tipp: '', tipps: l.map((x) => `Sprich «${x.kopf}» laut mit allen drei Begleitern.`) }, drei.map((x, k) => `${DER[k]} ${x.kopf}`).join(', '), '', { art: 'wortteile', zeilen: l.map((x) => [x.vorn, x.hinten] as [string, string]) }),
        wahlKarte('Das ganze Wort', `Welcher Begleiter passt zu «${l[0].ganz}»?`, { art: 'wortteile', zeilen: [[l[0].vorn, l[0].hinten]] }, [...DER], DER[reihe[0]], `«${l[0].kopf}» steht am Schluss. ${frag(l[0].kopf)}`, `Es heisst ${DER[reihe[0]]} ${l[0].kopf}, also auch ${DER[reihe[0]]} ${l[0].ganz}.`)],
    }
  })
  if (s === 2) return zeilen(DREI).map((t): Roh => {
    const nomen = t.split('|').slice(0, 3), ganz = t.split('|')[3], [art, kopf] = nomen[2].split(' '), l: Tipps = {}
    for (const d of DER) if (d !== art) { const zu = nomen.find((x) => x.startsWith(d)); l[d] = zu ? `«${d}» gehört zu «${zu.split(' ')[1]}». Schau das letzte Wort an.` : `Keines der drei Wörter hat «${d}». Schau das letzte Wort an.` }
    return {
      art: `d2${art}`, frage: 'Welcher Begleiter gehört zum neuen Nomen?', weg: `Es heisst ${art} ${kopf}, also auch ${art} ${ganz}.`,
      spiel: { art: 'sFall', satz: `${nomen.join(', ')}\n□ ${ganz}`, grund: [ganz], ohneGrund: true, richtig: [art], verb: [l], eigen: ['Schreibe «der», «die» oder «das».'] },
      hinweise: DER_HINWEISE,
      schritte: () => [letztesKarte(ganz, nomen.map((x) => x.split(' ')[1])), bleibtKarte(nomen, ganz)],
    }
  })
  return zeilen(NEU).map((t): Roh => {
    const [x, y, ganz] = t.split('|'), [, a] = x.split(' '), [art, b] = y.split(' '), l: Tipps = {}, setze = (k: string, tipp: string) => { l[wortSchluessel(k)] ??= tipp }
    setze(ganz, 'Das Nomen stimmt. Der Begleiter fehlt noch.')
    for (const d of DER) { if (d !== art) setze(`${d} ${ganz}`, 'Das Nomen stimmt. Prüfe den Begleiter.'); Object.assign(l, { ...bauTipps(a, b, ganz, `${d} `), ...l }) }
    Object.assign(l, { ...bauTipps(a, b, ganz), ...l })
    return {
      art: `d3${art}`, frage: 'Mache daraus ein einziges Nomen. Schreibe es mit seinem Begleiter.', weg: `Es heisst ${art} ${b}, also auch ${art} ${ganz}.`,
      spiel: { art: 'sFall', satz: `${x}, ${y}\n□`, grund: [ganz], ohneGrund: true, richtig: [`${art} ${ganz}`], verb: [l], eigen: [`Am Schluss steht «${b}». Schreibe das ganze Nomen und davor «der», «die» oder «das».`] },
      hinweise: [DER_HINWEISE[0], 'Das letzte Wort bestimmt den Begleiter. Zwischen den Wörtern braucht es manchmal ein «s», «n» oder «en».', DER_HINWEISE[2]],
      schritte: () => [fugeKarte(a, b, ganz), bleibtKarte([x, y], ganz)],
    }
  })
}

const ERZEUGER: Record<string, (s: Schwierigkeit) => Roh[]> = { 'wortschatz1-was': wasIstEs, 'wortschatz1-zerlegen': zerlegen, 'wortschatz1-verbinden': verbinden, 'wortschatz1-begleiter': derDieDas, ...ERZEUGER2, ...ERZEUGER3, ...ERZEUGER4, ...ERZEUGER5, ...ERZEUGER6, ...ERZEUGER7 }
export const WORTSCHATZ_VORLAGEN = Object.keys(ERZEUGER)
export const WORTSCHATZ_NAMEN: Record<string, string> = { 'wortschatz1-was': 'Was ist es?', 'wortschatz1-zerlegen': 'Wort zerlegen', 'wortschatz1-verbinden': 'Wörter verbinden', 'wortschatz1-begleiter': 'Der, die oder das?', ...NAMEN2, ...NAMEN3, ...NAMEN4, ...NAMEN5, ...NAMEN6, ...NAMEN7 }
/** Alle Aufgaben einer Vorlage */
export const wortschatzAufgaben = (vorlage: string): Aufgabe[] => sprachAufgaben(vorlage, 'd10', Number(vorlage[10]) as Aufgabe['stufe'], ERZEUGER[vorlage])
