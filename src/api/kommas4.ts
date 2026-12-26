/* Deutsch, Thema «Kommasetzung» (d7), Level 4: Nebensätze abtrennen, bei «als» und «wie» entscheiden.
   Die Sätze stehen hier mit allen Kommas: [Nebensatz], {Vergleich}. */
import type { Schwierigkeit } from './types'
import type { ErkKarte, ReihenStand } from './erklaerungKarte'
import type { SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { wahlKarte, zeilen } from './faelle2'
import { liesStellen, setze, stellenSpiel, type Rufsatz } from './kommas3'

type Art = 'Nebensatz' | 'Vergleich'
type Satz = Rufsatz<Art>
/** Farbe im Bild: 2 Nebensatz, 0 Vergleich. Das erste Wort leuchtet auf */
const lies = (t: string): Satz => { const s = liesStellen<Art>(t, { '[': 'Nebensatz', '{': 'Vergleich' }); return { ...s, w: s.w.map((x, i) => (x.g < 0 ? x : { ...x, r: s.stellen[x.g].art === 'Nebensatz' ? 2 : 0, binde: i === s.stellen[x.g].von })) } }
const NAMEN = ['Vergleich', '', 'Nebensatz'], LEER: ReihenStand = { reihen: [], binde: [], kommas: [] }

/** Tipp, wenn nach diesem Wort kein Komma hingehört */
function tipp(s: Satz, k: number): string {
  const x = s.w[k], n = s.w[k + 1], st = s.stellen[0]
  if (!n || s.kommas.includes(k)) return ''
  if (st.art === 'Vergleich') return k === st.von - 1 ? `Suche nach «${n.t}» ein Verb. Findest du eines?` : `Nach «${x.t}» braucht es kein Komma. Ist in diesem Satz überhaupt ein Nebensatz?`
  return x.g >= 0 && x.g === n.g ? `Nach «${x.t}» geht der Nebensatz noch weiter. Er endet erst mit seinem Verb.` : `Nach «${x.t}» geht der Hauptsatz noch weiter. Wo beginnt der Nebensatz, und wo hört er auf?`
}
const spiel = (l: Satz[], vorgabe?: number[][]): SpracheSpiel => stellenSpiel(l, tipp, vorgabe)
const mitte = (s: Satz) => s.stellen[0].von > 0 && s.stellen[0].bis < s.w.length - 1
const weg = (s: Satz) => (s.stellen[0].art === 'Vergleich' ? `«${s.stellen[0].t}» ist nur ein Vergleich ohne Verb. Darum braucht es kein Komma.` : `Der Nebensatz «${s.stellen[0].t}» wird mit ${mitte(s) ? 'zwei Kommas' : 'einem Komma'} abgetrennt.`)
/** Drei verschiedene Wörter in der Reihenfolge des Satzes */
export const dreiWoerter = (s: Rufsatz<string>, gut: string, andere: string[]) => { const l = [gut, ...new Set(andere.filter((t) => t !== gut))].slice(0, 3); return s.w.map((x) => x.t).filter((t, i, a) => l.includes(t) && a.indexOf(t) === i) }
const bild = (s: Satz, vor: ReihenStand, nach: ReihenStand): ErkKarte['bild'] => ({ art: 'aufzaehlung', name: NAMEN, ende: s.ende, woerter: s.w, vor, nach })

/** Erstes Wort suchen, letztes Wort suchen, dann das Komma setzen */
function nebenKarten(s: Satz): ErkKarte[] {
  const st = s.stellen[0], w = s.w.map((x) => x.t), wort: ReihenStand = { ...LEER, binde: [2] }, rahmen: ReihenStand = { ...wort, reihen: [2] }, fertig: ReihenStand = { ...rahmen, kommas: s.kommas }
  const haupt = s.w.filter((x) => x.g < 0).map((x) => x.t), innen = w.slice(st.von + 1, st.bis), zwei = mitte(s), vorne = st.von === 0, gut = zwei ? 'davor und danach' : vorne ? `nach «${w[st.bis]}»` : `vor «${w[st.von]}»`
  return [
    wahlKarte('Der Anfang', 'Mit welchem Wort beginnt der Nebensatz?', bild(s, LEER, wort), dreiWoerter(s, w[st.von], [haupt[haupt[0].toLowerCase() === w[st.von] ? 1 : 0], haupt.at(-1)!, innen.at(-1)!]), w[st.von], 'Im Nebensatz steht das Verb am Schluss. Welches Wort leitet ihn ein?', `«${w[st.von]}» leitet den Nebensatz ein.`),
    wahlKarte('Der Schluss', 'Mit welchem Wort hört der Nebensatz auf?', bild(s, wort, rahmen), dreiWoerter(s, w[st.bis], [innen[0], innen.at(-1)!, vorne || zwei ? w[st.bis + 1] : haupt.at(-1)!]), w[st.bis], 'Ein Nebensatz endet mit seinem Verb.', `«${w[st.bis]}» ist das Verb am Schluss des Nebensatzes.`),
    wahlKarte(zwei ? 'Die Kommas' : 'Das Komma', zwei ? 'Wo braucht der Nebensatz ein Komma?' : 'Wo gehört das Komma hin?', bild(s, rahmen, fertig), zwei ? ['nur davor', 'nur danach', 'davor und danach'] : vorne ? [`nach «${w[0]}»`, gut, 'nirgends'] : [gut, `nach «${w[st.von]}»`, 'nirgends'], gut, 'Das Komma trennt den Rahmen vom Rest des Satzes.', zwei ? 'Der Hauptsatz geht danach weiter. Darum braucht es zwei Kommas.' : 'Das Komma trennt den Nebensatz vom Hauptsatz.'),
  ]
}
/** «als» oder «wie»: Steht danach ein Verb? */
function alsKarten(s: Satz): ErkKarte[] {
  const st = s.stellen[0], w = s.w.map((x) => x.t), neben = st.art === 'Nebensatz', als = w[st.von], r = neben ? 2 : 0, verb = w[st.bis], hauptverb = w[/^(Der|Die|Das)$/.test(w[0]) ? 2 : 1], falle = hauptverb === verb ? w[st.von - 1] : hauptverb
  const da: ReihenStand = { ...LEER, binde: [r] }, rahmen: ReihenStand = { ...da, reihen: [r] }, fertig: ReihenStand = { ...rahmen, kommas: s.kommas, ganz: !neben }
  return [
    wahlKarte('Die Verb-Probe', `Welches Verb steht nach «${als}»?`, bild(s, da, rahmen), [falle, verb, 'kein Verb'], neben ? verb : 'kein Verb', `Schau nur auf die Wörter nach «${als}». Sagt eines davon, was jemand tut oder was ist?`, neben ? `«${verb}» ist ein Verb. Darum ist es ein Nebensatz.` : `Nach «${als}» steht kein Verb. Es ist nur ein Vergleich.`),
    wahlKarte('Das Komma', 'Braucht es ein Komma?', bild(s, rahmen, fertig), [`Ja, vor «${als}»`, `Ja, nach «${als}»`, 'Nein'], neben ? `Ja, vor «${als}»` : 'Nein', 'Nebensätze werden abgetrennt, Vergleiche nicht.', neben ? 'Vor dem Nebensatz steht ein Komma.' : 'Ein Vergleich ohne Verb braucht kein Komma.'),
  ]
}

/* ---------- 1. Nebensatz abtrennen ---------- */
const NEBEN = [`
Ich bleibe zu Hause, [weil ich Fieber habe].
Mia nimmt den Bus, [wenn es stark regnet].
Wir hoffen, [dass der Zug pünktlich kommt].
Ben spielt weiter, [obwohl sein Knie schmerzt].
Opa schliesst die Tür, [damit die Wärme bleibt].
Lea wäscht die Hände, [bevor sie den Teig knetet].
Der Wecker klingelt, [bis jemand aufsteht].
Tim fragt seine Mutter, [ob er länger bleiben darf].
Alle klatschten, [als die Sängerin auftrat].
Papa ruft uns, [sobald das Essen fertig ist].
Nina trägt einen Helm, [weil der Weg steil ist].
Die Katze faucht, [wenn der Hund bellt].
Ali glaubt, [dass sein Schlüssel im Auto liegt].
Wir lüften das Zimmer, [nachdem wir gestrichen haben].
Sara flüstert, [damit das Baby nicht aufwacht].
Der Bäcker arbeitet, [während die Stadt schläft].
Noah kauft das Spiel, [falls sein Geld reicht].
Emma friert, [obwohl sie zwei Pullover trägt].
Das Licht ging aus, [als der Blitz einschlug].
Jan wartet, [bis seine Schwester fertig ist].
Die Lehrerin prüft, [ob alle Hefte da sind].
Oma lächelt, [weil wir zu Besuch kommen].
Der Hund bellt, [sobald es läutet].
Ich weiss, [dass Bern an der Aare liegt].`, `
[Weil der See gefroren ist], können wir Schlittschuh laufen.
[Wenn du mir hilfst], sind wir schneller fertig.
[Als wir ankamen], war das Museum geschlossen.
[Obwohl Tim müde ist], liest er noch ein Kapitel.
[Bevor der Film beginnt], holen wir Popcorn.
[Sobald die Ampel grün ist], gehen wir los.
[Damit nichts gestohlen wird], schliesst Mia ihr Velo ab.
[Falls der Akku leer ist], nimmst du mein Ladegerät.
[Nachdem Lea gewonnen hatte], tanzte sie durch die Halle.
[Dass der Berg so hoch ist], wussten wir nicht.
[Weil Ali Nüsse nicht verträgt], bäckt Papa ohne Nüsse.
[Wenn die Sonne untergeht], werden die Vögel still.
[Als Opa jung war], gab es noch keine Handys.
[Obwohl es schneit], trainiert das Team draussen.
[Bis der Bus kommt], spielen wir ein Wortspiel.
[Bevor Nina springt], schaut sie ins Wasser.
[Während die Suppe kocht], deckt Ben den Tisch.
[Sobald Emma nach Hause kommt], füttert sie die Fische.
[Falls ich verschlafe], rufst du mich an.
[Damit die Farbe trocknet], öffnet Oma das Fenster.
[Weil der Lift kaputt ist], tragen wir alles hoch.
[Nachdem der Regen aufgehört hatte], glänzte die Strasse.
[Ob Sara mitkommt], erfahren wir morgen.
[Wenn Jan Klavier spielt], hört der Hund zu.`, `
Das Buch, [das du suchst], liegt auf dem Sofa.
Der Hund, [der dort bellt], gehört unserem Nachbarn.
Die Frau, [die gerade winkt], ist meine Tante.
Wir gehen, [wenn es aufhört], an den See.
Lea ist, [obwohl sie krank war], zur Prüfung gekommen.
Der Kuchen, [den Opa gebacken hat], schmeckt wunderbar.
Tim blieb, [weil der Bus ausfiel], bei seinem Freund.
Die Schuhe, [die im Gang stehen], sind noch nass.
Das Velo, [das Mia gehört], hat einen neuen Sattel.
Ali hat, [als er klein war], in Basel gewohnt.
Der Film, [den wir gesehen haben], dauerte drei Stunden.
Die Kinder rannten, [als es läutete], auf den Pausenplatz.
Papa ruft, [sobald er ankommt], kurz an.
Das Mädchen, [das neben mir sitzt], heisst Nina.
Der Brief, [der gestern kam], ist für dich.
Wir haben, [bevor wir losfuhren], das Auto geputzt.
Die Jacke, [die du trägst], gefällt mir.
Oma kocht, [wenn wir kommen], immer Spaghetti.
Der Schlüssel, [den Ben verloren hat], lag im Schnee.
Das Haus, [das am Hang steht], ist hundert Jahre alt.
Sara hat, [weil sie Durst hatte], zwei Gläser Wasser getrunken.
Die Lampe, [die an der Decke hängt], flackert.
Noah will, [obwohl es regnet], draussen spielen.
Der Lehrer, [der uns begleitet], kennt den Weg.`]
const NEBEN_HINWEISE: Roh['hinweise'] = ['Wo beginnt der Nebensatz, und wo hört er auf?', 'Der Nebensatz beginnt mit einem Einleitewort und endet mit seinem Verb. Kommas trennen ihn vom Hauptsatz.', 'Ein Beispiel: «Der Ball, der hier liegt, ist neu.» Der Nebensatz steht in der Mitte. Darum hat er zwei Kommas. Am Anfang oder am Schluss reicht eines.']
const nebensatz = (s: Schwierigkeit): Roh[] => zeilen(NEBEN[s - 1]).map(lies).map((x): Roh => ({
  art: `n${s}`, frage: s === 3 ? 'Setze die zwei fehlenden Kommas.' : 'Setze das fehlende Komma.', weg: weg(x), spiel: spiel([x]), hinweise: NEBEN_HINWEISE, schritte: () => nebenKarten(x),
}))

/* ---------- 2. Nebensätze mit W-Wort ---------- */
const WWORT = [`
Ich weiss nicht, [wo er wohnt].
Lea fragt, [wann der Zug fährt].
Tim erzählt, [was er erlebt hat].
Niemand versteht, [warum der Hund bellt].
Zeig mir, [wie man jongliert]!
Wir raten, [wer hinter der Tür steht].
Mia hat vergessen, [wohin sie den Schlüssel legte].
Papa erklärt, [wie die Maschine funktioniert].
Ben möchte wissen, [wie viel das Spiel kostet].
Sag mir bitte, [was du brauchst]!
Die Polizei prüft, [wem das Auto gehört].
Oma erinnert sich, [wo die Fotos liegen].
Nina überlegt, [wen sie einladen möchte].
Ich sehe genau, [wer gewonnen hat].
Der Lehrer zeigt, [woher der Fluss kommt].
Ali verrät nicht, [was im Paket ist].
Weisst du, [wann die Ferien beginnen]?
Sara schreibt auf, [welche Bücher ihr gefallen].
Emma ahnt, [warum alle lachen].
Hast du gehört, [wie laut es donnerte]?
Noah sucht im Plan, [wo das Schwimmbad ist].
Opa fragt uns, [wohin wir reisen].
Die Klasse bespricht, [wer das Plakat malt].
Jan merkt sich, [welcher Weg kürzer ist].`, `
[Wer zu spät kommt], verpasst den Bus.
[Was du gestern gesagt hast], habe ich vergessen.
[Wie das Tier heisst], weiss niemand.
[Wer gut zuhört], versteht die Aufgabe.
[Wo der Schatz liegt], steht auf der Karte.
[Warum Mia weint], kann ich dir nicht sagen.
[Wer Hunger hat], darf einen Apfel nehmen.
[Was im Koffer ist], bleibt geheim.
[Wann das Konzert beginnt], steht im Programm.
[Wer das Rätsel löst], bekommt einen Preis.
[Wohin die Katze läuft], sehen wir vom Balkon aus.
[Wie viel der Helm kostet], fragt Ben im Laden.
[Wem die Mütze gehört], wissen wir noch nicht.
[Was Oma kocht], schmeckt immer gut.
[Wer den Ball findet], bringt ihn zurück.
[Woher der Wind kommt], zeigt die Fahne.
[Wie der Trick geht], verrät Ali nicht.
[Wer zuletzt geht], löscht das Licht.
[Was Tim erzählt], klingt spannend.
[Wo wir übernachten], entscheidet Papa.
[Wen die Klasse gewählt hat], erfahren wir morgen.
[Warum der Lift stillsteht], prüft eine Fachfrau.
[Wer viel übt], wird sicherer.
[Welches Team gewinnt], ist noch offen.`]
/** Frage | Anfang des Satzes | die Frage als Nebensatz */
const FRAGEN = `
Wo wohnt Tim?|Ich weiss nicht|wo Tim wohnt
Wann beginnt der Film?|Lea fragt|wann der Film beginnt
Warum lacht Ben?|Niemand weiss|warum Ben lacht
Wer hat das Glas zerbrochen?|Mama fragt|wer das Glas zerbrochen hat
Wie heisst der Hund?|Ich weiss nicht|wie der Hund heisst
Was kostet das Eis?|Ali fragt|was das Eis kostet
Wohin fährt der Bus?|Wir fragen|wohin der Bus fährt
Wem gehört der Schal?|Niemand weiss|wem der Schal gehört
Wo liegt mein Handy?|Weisst du|wo mein Handy liegt
Wann kommt Oma?|Nina möchte wissen|wann Oma kommt
Warum bellt der Hund?|Opa versteht nicht|warum der Hund bellt
Wer spielt im Tor?|Der Trainer sagt|wer im Tor spielt
Wie funktioniert die Uhr?|Papa erklärt uns|wie die Uhr funktioniert
Was hat Mia gesagt?|Ich habe nicht gehört|was Mia gesagt hat
Wohin geht Noah?|Sara sieht nicht|wohin Noah geht
Woher kommt der Rauch?|Niemand weiss|woher der Rauch kommt
Wo steht das Velo?|Emma zeigt uns|wo das Velo steht
Wann öffnet der Laden?|Ich weiss nicht|wann der Laden öffnet
Warum ist das Fenster offen?|Jan fragt|warum das Fenster offen ist
Wer hat gewonnen?|Alle möchten wissen|wer gewonnen hat
Wie alt ist der Baum?|Der Förster weiss|wie alt der Baum ist
Was liegt unter dem Bett?|Tim sieht nach|was unter dem Bett liegt
Wen sucht die Polizei?|Niemand weiss|wen die Polizei sucht
Welcher Weg ist kürzer?|Lea fragt|welcher Weg kürzer ist`
const W_HINWEISE: Roh['hinweise'] = ['Welches W-Wort leitet den Nebensatz ein? Und wo steht sein Verb?', 'Auch ein W-Wort kann einen Nebensatz einleiten. Das Verb steht dann am Schluss, und ein Komma trennt den Nebensatz ab.', 'Ein Beispiel: «Urs zeigt, womit er malt.» Und umgekehrt: «Womit er malt, zeigt Urs.»']
function wwort(s: Schwierigkeit): Roh[] {
  if (s < 3) return zeilen(WWORT[s - 1]).map(lies).map((x): Roh => ({ art: `w${s}`, frage: 'Setze das fehlende Komma.', weg: weg(x), spiel: spiel([x]), hinweise: W_HINWEISE, schritte: () => nebenKarten(x) }))
  return zeilen(FRAGEN).map((t): Roh => {
    const [frage, anfang, neben] = t.split('|'), x = lies(`${anfang}, [${neben}]${anfang === 'Weisst du' ? '?' : '.'}`)
    return { art: 'w3', frage: `Mache aus der Frage einen Nebensatz: «${frage}» Schreibe den ganzen Satz. Er beginnt mit «${anfang}».`, weg: `Richtig ist: «${x.text}» Das Verb steht am Schluss.`, hinweise: W_HINWEISE, schritte: () => nebenKarten(x), spiel: aufschreiben(x) }
  })
}
/** Den ganzen Satz mit Kommas eintippen */
export const aufschreiben = (x: Rufsatz<string>): SpracheSpiel => ({ art: 'sFall', satz: '□', grund: [''], ohneGrund: true, richtig: [x.text], umstellen: { vorn: '', verb: '', abschrift: x.text } })

/* ---------- 3. und 4. «als» und «wie» ---------- */
/** Anfang | nur ein Vergleich | mit Verb */
const PAARE = zeilen(`
Tim ist grösser|als Lea|als ich dachte
Der Berg ist so steil|wie eine Treppe|wie du gesagt hast
Es ist kälter|als gestern|als ich gedacht habe
Die Suppe ist so heiss|wie der Tee|wie ich sie mag
Die Prüfung war leichter|als die letzte|als wir erwartet haben
Das Zimmer ist so gross|wie die Küche|wie ich es mir wünsche
Der Kuchen schmeckt besser|als das Brot|als er aussieht
Nina arbeitet so genau|wie ihr Vater|wie es nötig ist
Lea springt höher|als ihr Bruder|als sie glaubt
Der Turm ist so hoch|wie die Kirche|wie es im Buch steht
Der Film dauert länger|als eine Stunde|als auf dem Plakat steht
Oma kocht so gut|wie ein Koch|wie sie früher gekocht hat
Ben isst mehr|als sein Vater|als er sollte
Ali rennt so schnell|wie der Blitz|wie er kann
Das Paket ist schwerer|als mein Rucksack|als es aussieht
Das Wasser ist so klar|wie Glas|wie wir gehofft haben
Der See ist tiefer|als das Schwimmbad|als viele glauben
Der Koffer ist so leicht|wie eine Feder|wie Mama versprochen hat
Die Musik ist lauter|als der Verkehr|als es erlaubt ist
Sara liest so langsam|wie ihre Schwester|wie die Lehrerin es wünscht
Die Ferien waren kürzer|als letztes Jahr|als wir geplant hatten
Der Weg ist so weit|wie unser Schulweg|wie ich befürchtet habe
Das Velo kostet mehr|als der Roller|als ich gespart habe
Der Hund ist so müde|wie die Katze|wie er aussieht`).map((t) => { const [a, v, n] = t.split('|'); return { anfang: a, v: lies(`${a} {${v}}.`), n: lies(`${a}, [${n}].`), vergleich: v, neben: n, wort: v.split(' ')[0] } })
const ALS_HINWEISE: Roh['hinweise'] = ['Lies nur die Wörter nach «als» oder «wie». Steht dort ein Verb?', 'Mit Verb ist es ein Nebensatz: Er braucht ein Komma. Ohne Verb ist es nur ein Vergleich: kein Komma.', 'Ein Beispiel: «Ida ist älter als Urs.» Das ist ein Vergleich. «Ida ist älter, als Urs meint.» Hier steht das Verb «meint».']
function vergleich(s: Schwierigkeit): Roh[] {
  const l = PAARE, n = l.length
  return l.map((x, i): Roh => {
    /* Je zwei aufeinander folgende Zeilen haben «als» und «wie»: So kommt beides mit und ohne Komma vor */
    const neben = i % 4 === 0 || i % 4 === 3, y = neben ? x.n : x.v, erst = y.w[1].t
    if (s === 1) return {
      art: 'v1', frage: `«${setze(y, [])}» Braucht es hier ein Komma?`, weg: weg(y), hinweise: ALS_HINWEISE, schritte: () => alsKarten(y),
      wahl: [
        { text: neben ? `Ja, vor «${x.wort}»` : 'Nein', feedback: '' },
        { text: neben ? 'Nein' : `Ja, vor «${x.wort}»`, feedback: `Suche nach «${x.wort}» ein Verb. ${neben ? 'Schau bis zum letzten Wort.' : 'Findest du eines?'}` },
        { text: `Ja, nach «${x.wort}»`, feedback: `«${x.wort}» gehört zu den Wörtern danach. Trenne es nicht von ihnen.` },
        { text: `Ja, nach «${erst}»`, feedback: `Bei «${erst}» geht der Hauptsatz noch weiter.` },
      ],
    }
    if (s === 2) {
      /* Die erste Karte gibt es mit und ohne Verb, die anderen drei gehören zu anderen Sätzen */
      const w = [x, x, l[(i + 5) % n], l[(i + 10) % n], l[(i + 17) % n]], korb = [0, 1, 0, 1, i % 2], folge = [[2, 0, 4, 1, 3], [1, 3, 0, 2, 4], [4, 1, 2, 3, 0]][i % 3]
      const text = (k: number) => setze(korb[k] ? w[k].v : w[k].n, []).slice(0, -1)
      return {
        art: 'v2', frage: 'In den Sätzen fehlen die Kommas. Welche brauchen eines? Lege jede Karte in den richtigen Korb.', weg: `In «${x.neben}» steht ein Verb, darum braucht es ein Komma. «${x.vergleich}» ist nur ein Vergleich.`, hinweise: ALS_HINWEISE, schritte: () => [...alsKarten(x.v), ...alsKarten(x.n)],
        spiel: { art: 'sKoerbe', koerbe: ['mit Komma', 'ohne Komma'], karten: folge.map(text), richtig: folge.map((k) => korb[k]), tipp: ALS_HINWEISE[0], tipps: folge.map((k) => `Schau bei «${text(k)}» auf die Wörter nach «${w[k].wort}». Steht dort ein Verb?`) },
      }
    }
    const zwei = i % 2 === 0, drei = [x, l[(i + 7) % n], l[(i + 14) % n]].map((z, k) => ((k === i % 3) === zwei ? z.v : z.n))
    return { art: 'v3', frage: 'Setze nur die nötigen Kommas. Nicht jeder Satz braucht eines.', weg: `So stimmt es: ${drei.map((z) => `«${z.text}»`).join(' ')}`, spiel: spiel(drei), hinweise: ALS_HINWEISE, /* Von jeder Art ein Satz, sonst wird die Erklärung zu lang */ schritte: () => [drei.find((z) => z.kommas.length)!, drei.find((z) => !z.kommas.length)!].flatMap(alsKarten) }
  })
}
function umbau(s: Schwierigkeit): Roh[] {
  const l = PAARE, n = l.length
  return l.map((x, i): Roh => {
    if (s === 1) return {
      art: 'u1', frage: 'In den Sätzen fehlen die Kommas. Nur ein Satz braucht eines. Welcher?', weg: `Nach «${x.wort}» steht das Verb «${x.neben.split(' ').at(-1)}». Richtig ist: «${x.n.text}»`, hinweise: ALS_HINWEISE, schritte: () => alsKarten(x.n),
      wahl: [{ text: setze(x.n, []), feedback: '' }, ...[3, 8, 13].map((d) => l[(i + d) % n]).map((y) => ({ text: y.v.text, feedback: `Schau auf «${y.vergleich}». Steht dort ein Verb?` }))],
    }
    if (s === 2) return {
      art: 'u2', frage: `«${x.v.text}» Ersetze «${x.vergleich}» durch «${x.neben}». Schreibe den neuen Satz mit Komma.`, weg: `Richtig ist: «${x.n.text}» Jetzt steht nach «${x.wort}» ein Verb. Darum braucht es ein Komma.`, hinweise: ['Schreibe zuerst den Anfang ab. Wo beginnt der neue Teil?', ALS_HINWEISE[1], ALS_HINWEISE[2]], schritte: () => alsKarten(x.n), spiel: aufschreiben(x.n),
    }
    /* Mia hat im Vergleich ein Komma gesetzt und im Nebensatz keines */
    const y = l[(i + 9) % n], paar = i % 2 ? [x.v, y.n] : [y.n, x.v]
    return {
      art: 'u3', frage: 'Mia hat ein Komma am falschen Ort gesetzt. Nimm es weg und setze das fehlende Komma.', weg: `Richtig ist: ${paar.map((z) => `«${z.text}»`).join(' ')}`, hinweise: ALS_HINWEISE, schritte: () => paar.flatMap(alsKarten),
      spiel: spiel(paar, paar.map((z) => (z === x.v ? [z.stellen[0].von - 1] : []))),
    }
  })
}

export const ERZEUGER4: Record<string, (s: Schwierigkeit) => Roh[]> = { 'komma4-nebensatz': nebensatz, 'komma4-wwort': wwort, 'komma4-vergleich': vergleich, 'komma4-umbau': umbau }
export const NAMEN4: Record<string, string> = { 'komma4-nebensatz': 'Einen Nebensatz abtrennen', 'komma4-wwort': 'Nebensätze mit W-Wort', 'komma4-vergleich': 'Vergleich oder Nebensatz?', 'komma4-umbau': 'Vergleiche umbauen' }
