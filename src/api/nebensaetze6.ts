/* Thema «Haupt- und Nebensätze» (d11), Level 6: «das» oder «dass» mit der Ersatzprobe, und was ein Nebensatz sagt (Grund, Zeit, Bedingung, Gegensatz).
   Lücken: {w} ist «das» und lässt sich durch «welches» ersetzen, {d} ist «das» und lässt sich durch «dieses» ersetzen, {x} ist «dass».
   Sätze mit «|» und «*»: siehe nebensatzSatz.ts. «^» steht hier vor einer Konjunktion, die auch ein anderes Wort sein könnte (da, seit, während). */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte, TeilsatzStand } from './erklaerungKarte'
import { wortSchluessel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { HAUPT, liesGefuege, NEBEN, nur, satzBild, type Gefuege } from './nebensatzSatz'
import { waehle } from './nebensaetze3'

/* ---------- Gemeinsames zu «das» und «dass» ---------- */
type Art = 'w' | 'd' | 'x'
interface Luecke { art: Art; /** Das richtige Wort, am Satzanfang gross */ wort: string; /** Das Wort für die Probe */ probe: string; /** Begleiter, Pronomen, Relativpronomen oder Konjunktion */ name: string; /** Das Nomen, für das ein Relativpronomen steht oder das der Begleiter begleitet */ nomen: string }
interface Luecken { /** Text zwischen den Lücken */ stuecke: string[]; l: Luecke[]; text: string }
function liesLuecken(t: string): Luecken {
  const roh = t.split(/\{([wdx])\}/), stuecke = roh.filter((_, i) => i % 2 === 0)
  const l = roh.filter((_, i) => i % 2).map((a, i): Luecke => {
    const art = a as Art, erst = !i && !stuecke[0], g = (w: string) => (erst ? gross(w) : w), danach = stuecke[i + 1].trim().split(' ')[0], begleiter = art === 'd' && /^[A-ZÄÖÜ]/.test(danach)
    return { art, wort: g(art === 'x' ? 'dass' : 'das'), probe: g(art === 'd' || erst ? 'dieses' : 'welches'), name: art === 'x' ? 'Konjunktion' : art === 'w' ? 'Relativpronomen' : begleiter ? 'Begleiter' : 'Pronomen', nomen: art === 'w' ? nur(stuecke[i].trim().split(' ').at(-1)!) : begleiter ? nur(danach) : '' }
  })
  return { stuecke, l, text: stuecke.join('□') }
}
/** Der Satz vor und nach einer Lücke. Frühere Lücken sind gefüllt, spätere noch offen */
const umLuecke = (x: Luecken, k: number): [string, string] => [x.stuecke.slice(0, k + 1).map((s, i) => (i < k ? s + x.l[i].wort : s)).join('').trim(), x.stuecke.slice(k + 1).join('…').trim()]
const NR = ['erste', 'zweite', 'dritte']
const titelZu = (x: Luecken, k: number, sonst: string) => (x.l.length > 1 ? `Die ${NR[k]} Lücke` : sonst)
const PROBE_TIPP = 'Lies den ganzen Satz laut mit dem Wort. Ergibt er einen Sinn?'
const PASST = (y: Luecke) => (y.name === 'Relativpronomen' ? `«welches» passt. Das Wort steht für «${y.nomen}».` : y.name === 'Begleiter' ? `«dieses» passt. Das Wort begleitet «${y.nomen}».` : y.art === 'd' ? '«dieses» passt. Das Wort steht für etwas, was man schon kennt.' : 'Keines passt. Das Wort steht für nichts, es leitet nur den Nebensatz ein.')
/** Die Ersatzprobe: Welches der zwei Wörter passt in die Lücke? */
const probeKarte = (x: Luecken, k: number): ErkKarte => {
  const y = x.l[k], gut = y.art === 'x' ? 'keines von beiden' : y.art === 'w' ? 'welches' : 'dieses', form = y.art === 'x' ? y.wort : y.probe
  return wahlKarte(titelZu(x, k, 'Die Ersatzprobe'), `Welches Wort passt in die ${x.l.length > 1 ? `${NR[k]} ` : ''}Lücke?`, { art: 'wortprobe', wort: form, satz: umLuecke(x, k), form, raten: true, wortart: y.art === 'x' ? HAUPT : NEBEN, schild: y.name }, ['dieses', 'welches', 'keines von beiden'], gut, PROBE_TIPP, PASST(y))
}
const schreibKarte = (x: Luecken, k: number): ErkKarte => {
  const y = x.l[k], ja = y.art !== 'x'
  return wahlKarte(titelZu(x, k, 'Das passende Wort'), `${ja ? `«${y.probe.toLowerCase()}» passt` : 'Kein Ersatzwort passt'}. Was schreibst du?`, { art: 'wortprobe', wort: y.wort, satz: umLuecke(x, k), form: y.wort, raten: true, wortart: ja ? NEBEN : HAUPT, schild: y.name }, ['das', 'dass'], y.wort.toLowerCase(), 'Mit einem s schreibt man nur das Wort, das sich ersetzen lässt.', ja ? 'Ein Ersatzwort passt, also «das» mit einem s.' : 'Kein Ersatzwort passt, also «dass» mit zwei s.')
}
const PROBE_WEG = (y: Luecke) => (y.art === 'x' ? 'Weder «welches» noch «dieses» passt, also «dass».' : `«${y.probe.toLowerCase()}» passt, also «das».`)
const wegAlle = (x: Luecken) => (x.l.length === 1 ? PROBE_WEG(x.l[0]) : x.l.map((y, k) => `${k + 1}. Lücke: «${y.wort}» (${y.name}).`).join(' '))

/* ---------- 1. «das» oder «dass»? ---------- */
const DAS = [`
Das Spiel, {w} wir gewonnen haben, war spannend.
Ich hoffe, {x} du bald kommst.
Mia zeigt uns {d} Foto von Oma.
Papa fürchtet, {x} es gleich regnet.
Das Kind, {w} dort weint, heisst Tim.
Nina freut sich, {x} die Ferien beginnen.
Ben holt {d} Brot aus dem Keller.
Wir glauben, {x} der Zug Verspätung hat.
Lea sucht das Heft, {w} sie verloren hat.
Es ist schön, {x} du da bist.
Siehst du {d} Schiff auf dem See?
Ich finde, {x} die Suppe zu salzig ist.
Das Pferd, {w} im Stall steht, frisst Heu.
Opa denkt, {x} heute Montag ist.
Ali trägt {d} Paket ins Haus.
Emma ärgert sich, {x} ihr Schuh kaputt ist.
Das Lied, {w} du singst, gefällt mir.
Der Arzt ist sicher, {x} Noah gesund ist.
Wir malen das Tier, {w} am Ufer sitzt.
Sara ist froh, {x} der Test vorbei ist.
Oma putzt {d} Fenster im Bad.
Die Katze hofft, {x} jemand sie füttert.
Das Huhn, {w} Eier legt, heisst Berta.
Lara behauptet, {x} sie fliegen kann.`, `
Ich weiss, {x} du recht hast.
Das Tor, {w} Ali geschossen hat, zählt nicht.
{d} habe ich nicht gewusst.
Lea erzählt, {x} sie ein Reh gesehen hat.
Wo ist das Buch, {w} ich dir geliehen habe?
Stimmt {d} wirklich?
Es tut mir leid, {x} ich zu spät bin.
Tim repariert das Radio, {w} seit Tagen rauscht.
{x} du mir hilfst, freut mich sehr.
{d} Mädchen am Fenster ist meine Cousine.
Die Lehrerin merkt, {x} Ben heimlich isst.
Das Zimmer, {w} Mia aufräumt, sieht besser aus.
Wer hat dir {d} erzählt?
Opa vergisst oft, {x} der Herd noch läuft.
Nina streichelt das Lamm, {w} am Zaun steht.
{x} Noah gewinnt, glaubt niemand.
Das Geschenk, {w} Oma schickt, ist riesig.
Papa verspricht, {x} wir ins Kino gehen.
{d} gefällt mir nicht.
Sara ärgert sich, {x} ihr Eis schmilzt.
Wir besuchen das Schloss, {w} auf dem Hügel steht.
{d} glaube ich dir nicht.
Das Wetter, {w} wir heute haben, macht müde.
Emma träumt, {x} sie fliegen kann.`, `
Ich weiss, {x} das Heft, {w} dort liegt, dir gehört.
{d} Kind glaubt, {x} der Mond aus Käse ist.
Lea sagt, {x} {d} nicht stimmt.
Das Velo, {w} Tim fährt, ist so alt, {x} es quietscht.
{x} {d} Eis schmilzt, ärgert Ben.
Es ist schade, {x} das Fest, {w} wir geplant haben, ausfällt.
{d} Haus, {w} am Waldrand steht, ist leer.
Mia hofft, {x} {d} Pferd bald gesund wird.
Papa merkt, {x} er {d} Brot vergessen hat.
Das Lied, {w} Nina übt, zeigt, {x} sie traurig ist.
{d} zeigt, {x} du gut zuhörst.
Opa behauptet, {x} er {d} Schiff selber gebaut hat.
Ali findet {d} Spiel, {w} alle loben, langweilig.
{x} du {d} kannst, habe ich gewusst.
Das Tier, {w} wir gesehen haben, war so klein, {x} es in die Hand passte.
Sara erzählt, {x} das Dorf, {w} früher hier stand, versunken ist.
{d} Baby lacht so laut, {x} alle mitlachen.
Wir wissen, {x} {d} Wasser im See kalt ist.
Das Bild, {w} dort hängt, beweist, {x} Oma malen kann.
{d} Problem ist, {x} der Bus nicht fährt.
Noah glaubt nicht, {x} {d} Ungeheuer, {w} im See lebt, echt ist.
Emma freut sich, {x} das Paket, {w} sie bestellt hat, da ist.
{d} Huhn, {w} goldene Eier legt, gehört dem König.
Lara weiss, {x} ich {d} nie sagen würde.`]
const DAS_HINWEISE: Roh['hinweise'] = ['Mach die Ersatzprobe: Setze zuerst «dieses» ein, dann «welches».', 'Passt eines der zwei Wörter, schreibt man nur ein s. Passt keines, schreibt man zwei s.', 'Ein Beispiel: «Das Tier, das bellt, ist ein Hund.» Hier passt «welches»: «Das Tier, welches bellt, ist ein Hund.»']
const PROBE_FRAGE = 'Mach die Probe: Ergibt der Satz mit «welches» oder mit «dieses» einen Sinn?'
const DAS_FALSCH: Record<string, string> = { das: PROBE_FRAGE, dass: `«dass» steht nie für ein Nomen. ${PROBE_FRAGE}`, was: '«was» braucht man beim Fragen oder nach Wörtern wie «alles» und «nichts». Steht hier so ein Wort?', ob: '«ob» passt nach «fragen» und wenn man etwas nicht sicher weiss. Ist hier etwas unsicher?' }
const dasTipps = (k: number, viele: boolean): Record<string, string> => {
  const vor = viele ? `Schau auf die ${NR[k]} Lücke. ` : ''
  return { das: vor + PROBE_FRAGE, dass: vor + PROBE_FRAGE, was: vor + DAS_FALSCH.was, ob: vor + DAS_FALSCH.ob, ...Object.fromEntries(['welches', 'dieses'].map((w) => [w, `«${w}» ist nur das Wort für die Probe. Schreibe jetzt mit einem s oder mit zwei s.`])) }
}
const dasTippsZu = (y: Luecke, k: number, viele: boolean) => { const t = dasTipps(k, viele); delete t[wortSchluessel(y.wort)]; return t }
const das = (s: Schwierigkeit): Roh[] => zeilen(DAS[s - 1]).map(liesLuecken).map((x): Roh => {
  const viele = x.l.length > 1, roh = { art: `d${s}`, weg: wegAlle(x), hinweise: DAS_HINWEISE, schritte: () => x.l.flatMap((_, k) => [probeKarte(x, k), schreibKarte(x, k)]) }
  if (s === 1) { const gut = x.l[0].wort; return { ...roh, frage: `«${x.text}» Welches Wort passt?`, wahl: [gut, ...['das', 'dass', 'was', 'ob'].filter((w) => w !== gut)].map((w) => ({ text: w, feedback: w === gut ? '' : DAS_FALSCH[w] })) } }
  return { ...roh, frage: viele ? '«das» oder «dass»? Schreibe in jede Lücke das richtige Wort.' : '«das» oder «dass»? Schreibe das richtige Wort in die Lücke.',
    spiel: { art: 'sFall', satz: x.text, grund: x.l.map(() => ''), ohneGrund: true, richtig: x.l.map((y) => y.wort), verb: x.l.map((y, k) => dasTippsZu(y, k, viele)), eigen: x.l.map((_, k) => `${viele ? `Schau auf die ${NR[k]} Lücke. ` : ''}Hier passt nur «das» oder «dass».`) } }
})

/* ---------- 2. Die Ersatzprobe ---------- */
const PROBE = `
Das Bild, {w} dort hängt, ist alt.
{d} Wasser ist eiskalt.
Ich hoffe, {x} du kommst.
Ich mag das Kleid, {w} du trägst.
Kennst du {d} Lied?
Alle wissen, {x} Rex nicht beisst.
Das Auto, {w} so laut hupt, gehört Papa.
{d} hat Ben nie gesagt.
Sara meint, {x} es zu spät ist.
Wir essen das Brot, {w} Oma gebacken hat.
Nina baut {d} Zelt allein auf.
{x} es schneit, freut die Kinder.
Das Team, {w} zuerst ankommt, gewinnt.
Warum machst du {d}?
Noah spürt, {x} jemand hinter ihm steht.
Lea pflegt das Reh, {w} sich verletzt hat.
{d} Kamel spuckt gern.
Es stimmt, {x} Emma umzieht.
Das Gespenst, {w} hier spukt, ist nett.
Gehört {d} dir?
Opa träumt, {x} er auf dem Mond steht.
Tim öffnet das Paket, {w} heute kam.
Mia hat {d} schon gegessen.
Ali schreit so laut, {x} alle erschrecken.`
/** In jedem Satz fehlen ein Begleiter, ein Relativpronomen und eine Konjunktion */
const DREI = `
{d} Mädchen weiss, {x} das Velo, {w} dort steht, kaputt ist.
Ich glaube, {x} {d} Buch, {w} du suchst, im Auto liegt.
Das Kind, {w} neben mir sitzt, sagt, {x} {d} Zimmer zu warm ist.
{d} Tier, {w} Ali gezeichnet hat, ist so lustig, {x} alle lachen.
Oma erzählt, {x} {d} Haus, {w} sie verkauft hat, leer steht.
Das Radio, {w} Opa hört, meldet, {x} {d} Wetter schlecht wird.
{x} {d} Schaf, {w} dort steht, schwarz ist, stört niemanden.
{d} Team hofft, {x} das Spiel, {w} morgen beginnt, gut wird.
Mia sieht, {x} {d} Lamm, {w} gestern krank war, wieder springt.
Das Lied, {w} wir üben, ist so schwer, {x} {d} Orchester stöhnt.
{d} Schiff, {w} im Hafen liegt, zeigt, {x} der Kapitän zurück ist.
Ben merkt, {x} er {d} Heft, {w} er braucht, verloren hat.
{d} Baby freut sich, {x} das Licht, {w} so hell war, ausgeht.
Das Paket, {w} heute kam, war so gross, {x} {d} Auto zu klein war.
Lea verspricht, {x} sie {d} Geld, {w} sie gefunden hat, abgibt.
{d} Huhn, {w} hier wohnt, denkt, {x} es ein Adler ist.
Es ist klar, {x} {d} Eis, {w} in der Sonne steht, schmilzt.
Das Kamel, {w} Noah reitet, spürt, {x} {d} Wasser nahe ist.
{d} Plakat, {w} am Tor hängt, sagt, {x} der Zoo geschlossen ist.
Nina hört, {x} {d} Fenster, {w} nie schliesst, im Wind klappert.
Das Gespenst, {w} im Keller lebt, klagt, {x} {d} Schloss so kalt ist.
{d} Feuer brennt so stark, {x} das Holz, {w} wir gesammelt haben, nicht reicht.
Papa sagt, {x} {d} Dorf, {w} wir suchen, hinter dem Berg liegt.
{d} Schild warnt, {x} das Eis, {w} den See bedeckt, dünn ist.`
/** Kurze Sätze für Mias Texte. Jeder Text nimmt drei davon */
const MIA = `
Das Eis, {w} wir kaufen, schmilzt.
Mia fürchtet, {x} der Hund beisst.
{d} kann ich nicht glauben.
Ich bin froh, {x} du da bist.
Lea malt das Haus, {w} Opa gebaut hat.
Tim schwört, {x} er nichts genommen hat.
Wem gehört {d} Velo?
Das Boot, {w} dort schaukelt, gehört Ben.
Es stört mich, {x} die Tür quietscht.
{d} Zebra frisst Gras.
Nina war so müde, {x} sie sofort einschlief.
Ich lese das Buch, {w} du mir empfohlen hast.
Hast du {d} gehört?
Der Pilot meldet, {x} er gleich landet.
Das Kalb, {w} gestern geboren wurde, steht schon.
Lara trägt {d} Gepäck zum Zug.
Ben vermutet, {x} der Schlüssel im Auto liegt.
Wir suchen das Dorf, {w} auf keiner Karte ist.
{d} macht mir Spass.
{x} Emma so gut kocht, überrascht alle.
Das Geräusch, {w} Nina hört, kommt vom Dach.
Noah versteht {d} nicht.
Wir wünschen uns, {x} der Sommer länger dauert.
Ali putzt das Fenster, {w} so schmutzig ist.
{d} Konzert beginnt um acht.
Opa erlaubt, {x} wir im Garten zelten.
Das Feuer, {w} im Ofen brennt, wärmt uns.
Die Katze klaut {d} Fleisch.
Der Koch schreit so laut, {x} die Gläser zittern.
Papa kauft das Sofa, {w} am wenigsten kostet.
{d} Klavier klingt verstimmt.
Sara weiss, {x} Wale keine Fische sind.
Das Rätsel, {w} Tim löst, ist knifflig.
Wie heisst {d} Kind?
Oma giesst das Gemüse, {w} im Beet wächst.
{d} hätte ich nie gedacht.`
const PROBE_HINWEISE: Roh['hinweise'] = ['Lies den Satz einmal mit «welches» und einmal mit «dieses» in der Lücke.', '«welches» passt nach einem Nomen mit Komma. «dieses» passt vor einem Nomen oder ganz allein.', 'Ein Beispiel: «Das ist lustig.» wird zu «Dieses ist lustig.» Das geht. «Ich sehe, dieses du lachst.» geht nicht.']
const DREI_HINWEISE: Roh['hinweise'] = ['Schau bei jeder Lücke auf das Wort davor und auf das Wort danach.', 'Ein Begleiter steht vor seinem Nomen («dieses» passt). Ein Relativpronomen steht nach seinem Nomen («welches» passt). Eine Konjunktion lässt sich nicht ersetzen.', 'Ein Beispiel für ein Relativpronomen: «Das Tier, welches bellt, ist ein Hund.» Mach diese Probe bei jeder Lücke.']
const WAHL_PROBE: Record<Art, string> = { w: '«welches» passt. Also schreibt man «das».', d: '«dieses» passt. Also schreibt man «das».', x: 'Keines der beiden passt. Also schreibt man «dass».' }
const VERDREHT = '«welches» passt. Also schreibt man «dass».'
const KORB = ['Begleiter', 'Relativpronomen', 'Konjunktion'], KORB_TIPP: Record<Art, (n: string) => string> = { d: (n) => `Schau, was gleich nach der ${n} Lücke kommt. Passt «dieses» davor?`, w: (n) => `Schau, was gleich vor der ${n} Lücke steht. Passt «welches» danach?`, x: (n) => `Setze in die ${n.slice(0, -1)} Lücke «dieses» und «welches» ein. Passt eines davon?` }
const MAL = ['ersten', 'zweiten', 'dritten']
function probe(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(PROBE).map(liesLuecken).map((x): Roh => {
    const y = x.l[0], satz = (w: string) => `Lies den Satz mit «${w}» in der Lücke. Klingt er richtig?`
    const falsch: Record<Art, string> = { w: satz('welches'), d: satz('dieses'), x: 'Lies den Satz mit «welches» und dann mit «dieses». Passt wirklich keines?' }
    return { art: 'p1', frage: `«${x.text}» Welche Ersatzprobe stimmt?`, weg: PROBE_WEG(y), hinweise: PROBE_HINWEISE, schritte: () => [probeKarte(x, 0), schreibKarte(x, 0)],
      wahl: [{ text: WAHL_PROBE[y.art], feedback: '' }, ...(['w', 'd', 'x'] as Art[]).filter((a) => a !== y.art).map((a) => ({ text: WAHL_PROBE[a], feedback: falsch[a] })), { text: VERDREHT, feedback: 'Die Regel ist verdreht. Wann schreibt man zwei s?' }] }
  })
  if (s === 2) return zeilen(DREI).map(liesLuecken).map((x): Roh => ({
    art: 'p2', frage: 'In den Lücken fehlt «das» oder «dass». Was für ein Wort ist es jedes Mal? Ordne zu.', weg: wegAlle(x), hinweise: DREI_HINWEISE, schritte: () => x.l.map((_, k) => probeKarte(x, k)),
    spiel: { art: 'sKoerbe', koerbe: KORB, karten: x.l.map((_, k) => `${k + 1}. Lücke`), richtig: x.l.map((y) => KORB.indexOf(y.name)), tipp: DREI_HINWEISE[0], tipps: x.l.map((y, k) => KORB_TIPP[y.art](MAL[k])),
      satz: x.stuecke.flatMap((t, i) => [...(i ? [{ t: '…', an: true, nr: i }] : []), ...t.trim().split(' ').filter(Boolean).map((w) => ({ t: w }))]) },
  }))
  const l = zeilen(MIA), n = l.length
  return Array.from({ length: 24 }, (_, i): Roh => {
    const x = [i, i * 5 + 13, i * 7 + 26].map((k) => liesLuecken(l[k % n])), y = x.map((t) => t.l[0]), fehler = [[0, 1], [1, 2], [0], [0, 2], [0, 1, 2], [1]][i % 6], anders = (w: string) => (/ss$/.test(w) ? w.slice(0, -1) : `${w}s`), da = y.map((t, k) => (fehler.includes(k) ? anders(t.wort) : t.wort))
    const tipp = (k: number) => `Prüfe den ${MAL[k]} Satz: Passt dort «dieses» oder «welches»?`
    return { art: 'p3', frage: 'Mia hat «das» und «dass» verwechselt. Prüfe jeden Satz und verbessere ihre Fehler.', hinweise: ['Mach in jedem Satz die Ersatzprobe mit «dieses» und «welches».', DAS_HINWEISE[1], DAS_HINWEISE[2]],
      weg: `Richtig ist: ${y.map((t, k) => `im ${MAL[k]} Satz «${t.wort}»`).join(', ')}.`, schritte: () => fehler.flatMap((k) => [{ ...probeKarte(x[k], 0), titel: `Der ${NR[k]} Satz` }, { ...schreibKarte(x[k], 0), titel: `Der ${NR[k]} Satz` }]),
      spiel: { art: 'sFall', satz: x.map((t) => t.text).join('\n'), grund: ['', '', ''], ohneGrund: true, einzeln: true, vorgabe: da, richtig: y.map((t) => t.wort), verb: y.map((t, k) => (fehler.includes(k) ? { ...dasTippsZu(t, k, false), [wortSchluessel(da[k])]: tipp(k) } : { [wortSchluessel(anders(t.wort))]: tipp(k) })), eigen: y.map((_, k) => `${tipp(k)} Schreibe «das» oder «dass».`) } }
  })
}

/* ---------- 3. Was sagt der Nebensatz? ---------- */
type Sinn = 'G' | 'Z' | 'B' | 'O'
const SINNE: Sinn[] = ['G', 'Z', 'B', 'O']
const NENNT: Record<Sinn, string> = { G: 'einen Grund', Z: 'eine Zeit', B: 'eine Bedingung', O: 'einen Gegensatz' }
const SAGT: Record<Sinn, string> = { G: 'warum etwas so ist', Z: 'wann etwas geschieht', B: 'was zuerst erfüllt sein muss', O: 'was im Gegensatz dazu steht' }
/** Satz # Sinn */
const SINN = [`
weil es stark *regnet|*bleiben wir im Haus#G
bevor wir *essen|*waschen wir die Hände#Z
falls es morgen *schneit|*bauen wir ein Iglu#B
obwohl es kalt *ist|*badet Ali im See#O
Tim *fehlt heute|weil er Fieber *hat#G
nachdem Ben ~gegessen *hat|*putzt er die Zähne#Z
ich *helfe dir|falls du Hilfe *brauchst#B
Emma *isst weiter|obwohl sie satt *ist#O
weil der Bus nicht *kam|*ging Lea zu Fuss#G
als die Glocke *läutete|*rannten alle hinaus#Z
wenn du mir dein Velo *leihst|*backe ich dir einen Kuchen#B
obwohl der Hund klein *ist|*bellt er laut#O
Oma *lacht|weil Rex einen Hut *trägt#G
Opa *liest Zeitung|bis der Kaffee fertig *ist#Z
wir *rufen den Arzt|falls das Fieber *steigt#B
Noah *rennt|obwohl sein Knie *schmerzt#O
weil die Strasse glatt *ist|*fährt Papa langsam#G
sobald der Film *beginnt|*wird es still#Z
falls der Zug voll *ist|*nehmen wir den nächsten#B
obwohl Lara viel ~geübt *hat|*macht sie Fehler#O
Mia *trinkt viel|weil sie Durst *hat#G
Sara *singt|^während sie *duscht#Z
du *gewinnst einen Preis|wenn du das Rätsel *löst#B
der Clown *weint|obwohl alle *lachen#O`, '', `
^da der Lift kaputt *ist|*nehmen wir die Treppe#G
^seit Ali *trainiert|*rennt er schneller#Z
^sofern das Wetter *hält|*wandern wir#B
^während Lea gern *rechnet|*mag Tim lieber Deutsch#O
Ben *bleibt liegen|^da heute Sonntag *ist#G
wir *streiten weniger|^seit jeder ein Zimmer *hat#Z
wenn du den Code *vergisst|*bleibt die Tür zu#B
^obschon Sara *rennt|*verpasst sie den Bus#O
^da niemand *öffnete|*gingen wir wieder#G
^während Papa *kocht|*deckt Mia den Tisch#Z
wir *gewinnen|^sofern Noah ein Tor *schiesst#B
Opa *friert|^obschon der Ofen *glüht#O
Nina *flüstert|^da ihre Schwester *schläft#G
^ehe der Zug *abfährt|*kauft Lea ein Brot#Z
du *darfst ~mitkommen|wenn deine Eltern es *erlauben#B
die Suppe *ist heiss|^während das Brot eiskalt *ist#O
^da der Akku leer *ist|*ruft Tim nicht ~an#G
Rex *bellt|^solange es *klingelt#Z
falls jemand *fragt|*weiss ich von nichts#B
^obgleich der Koffer klein *ist|*wiegt er viel#O
die Kühe *rennen|^da ein Gewitter *kommt#G
als Emma die Tür *öffnete|*war niemand da#Z
Lara *singt uns etwas vor|^sofern niemand *lacht#B
^während es hier *schneit|*scheint im Tessin die Sonne#O`]
/** Karten zum Zuordnen: Oft steht derselbe Inhalt mit einer anderen Konjunktion da */
const KARTEN: Record<Sinn, string[]> = {
  G: ['weil es regnet', 'da es spät ist', 'weil ich müde bin', 'da niemand da ist', 'weil Papa ruft', 'da das Eis schmilzt', 'weil du fehlst', 'da Mia krank ist'],
  Z: ['bevor es regnet', 'als Opa jung war', 'sobald ich müde bin', 'bis du kommst', 'bevor Papa ruft', 'als das Eis schmolz', 'sobald es hell ist', 'seit Ali hier wohnt'],
  B: ['falls es regnet', 'sofern du Zeit hast', 'falls ich müde bin', 'falls niemand da ist', 'sofern Papa ruft', 'falls das Eis schmilzt', 'sofern du kommst', 'falls Mia krank ist'],
  O: ['obwohl es regnet', 'obschon es spät ist', 'obwohl ich müde bin', 'obschon niemand da ist', 'obwohl Papa ruft', 'obschon das Eis schmilzt', 'obwohl du fehlst', 'obschon Mia krank ist'],
}
const SINN_HINWEISE: Roh['hinweise'] = ['Lies nur den Hauptsatz. Was erfährst du durch den Nebensatz dazu?', 'Ein Grund antwortet auf «Warum?», eine Zeit auf «Wann?». Eine Bedingung muss zuerst erfüllt sein. Bei einem Gegensatz stehen sich zwei Dinge gegenüber, die nicht zusammenpassen.', 'Ein Beispiel für eine Bedingung: «Falls du rufst, komme ich.» Es ist noch nicht sicher, ob es geschieht.']
const SINN_FALSCH: Record<Sinn, string> = { G: 'Frage «Warum?». Gibt der Nebensatz darauf eine Antwort?', Z: 'Setze probeweise «bevor», «nachdem» oder «als» ein. Bleibt der Sinn gleich?', B: 'Setze probeweise «falls» ein. Bleibt der Sinn gleich?', O: 'Stehen sich hier zwei Dinge gegenüber, die nicht zusammenpassen?' }
const nebenNr = (g: Gefuege) => g.teile.findIndex((x) => x.neben)
const NAMEN = (g: Gefuege) => Object.fromEntries(g.teile.map((x, i) => [i, x.neben ? NEBEN : HAUPT])) as TeilsatzStand['namen']
function sinnKarten(g: Gefuege, w: Sinn): ErkKarte[] {
  const n = nebenNr(g), k = g.teile[n].w[0], an: Partial<TeilsatzStand> = { konj: [n], auf: [1] }, haupt = g.teile[1 - n]
  return [
    wahlKarte('Der Nebensatz', 'Mit welchem Wort beginnt der Nebensatz?', satzBild(g, {}, an), waehle(k, [g.teile[n].w[1], haupt.w[n ? 0 : 1] ?? haupt.w[0]].map(nur)), k, 'Suche den Teil mit der Personalform am Schluss. Schau auf sein erstes Wort.', `«${k}» leitet den Nebensatz ein.`),
    wahlKarte('Was sagt er?', `Was erfährst du durch «${g.teile[n].text}»?`, satzBild(g, an, { ...an, verben: [n], namen: NAMEN(g) }), SINNE.map((x) => SAGT[x]), SAGT[w], 'Lies zuerst nur den Hauptsatz. Was kommt mit dem Nebensatz dazu?', `Der Nebensatz nennt ${NENNT[w]}.`),
  ]
}
const KORB_NAMEN = ['Grund', 'Zeit', 'Bedingung', 'Gegensatz']
const FRAGT: Record<Sinn, string> = { G: 'warum', Z: 'wann', B: 'unter welcher Bedingung', O: 'was im Gegensatz zum Hauptsatz steht' }
/** Zu jeder Karte ein Hauptsatz für die Erklärung */
const kartenSatz = (t: string) => { const w = t.split(' '); return liesGefuege(`ich *komme ~vorbei|^${w[0]} ${w.slice(1, -1).join(' ')} *${w.at(-1)}`) }
function sinn(s: Schwierigkeit): Roh[] {
  if (s === 2) return Array.from({ length: 24 }, (_, i): Roh => {
    const m = Math.floor(i / 8), wahl: [Sinn, string][] = SINNE.map((x, k) => [x, KARTEN[x][(i + m * k * 3) % 8]]), fuenf = SINNE[i % 4], alle: [Sinn, string][] = [...wahl, [fuenf, KARTEN[fuenf][(i + m * SINNE.indexOf(fuenf) * 3 + 4) % 8]]]
    const dreh = (i * 2 + 1) % 5, l = alle.map((_, k) => alle[(k * 2 + dreh) % 5])
    return { art: 's2', frage: 'Was nennen diese Nebensätze? Ordne zu.', weg: `${SINNE.map((x) => `${KORB_NAMEN[SINNE.indexOf(x)]}: ${l.filter(([y]) => y === x).map(([, t]) => `«${t}»`).join(' und ')}`).join('. ')}.`, hinweise: SINN_HINWEISE,
      spiel: { art: 'sKoerbe', koerbe: KORB_NAMEN, karten: l.map(([, t]) => t), richtig: l.map(([x]) => SINNE.indexOf(x)), tipp: SINN_HINWEISE[0], tipps: l.map(([, t]) => `Bilde mit «${t}» einen ganzen Satz. Was erfährst du dadurch?`) },
      schritte: () => SINNE.map((x) => { const t = l.find(([y]) => y === x)![1]; return { ...sinnKarten(kartenSatz(t), x)[1], titel: `Der Teil mit «${t.split(' ')[0]}»` } }) }
  })
  return zeilen(SINN[s - 1]).map((t): Roh => {
    const [satz, code] = t.split('#'), g = liesGefuege(satz), w = code as Sinn, k = g.teile[nebenNr(g)].w[0]
    return { art: `s${s}`, frage: `«${g.text}» Was nennt der Nebensatz?`, weg: `Der Nebensatz mit «${k}» sagt, ${FRAGT[w]}${w === 'O' ? '' : ' etwas geschieht'}. Er nennt ${NENNT[w]}.`, hinweise: SINN_HINWEISE, schritte: () => sinnKarten(g, w), wahl: [w, ...SINNE.filter((x) => x !== w)].map((x) => ({ text: NENNT[x], feedback: x === w ? '' : SINN_FALSCH[x] })) }
  })
}

/* ---------- 4. Gleicher Sinn, anderer Satz ---------- */
/** Satz mit Präposition # Satz mit Nebensatz # bei schwer: die Wörter für den Nebensatz, das Verb zuletzt in der Grundform */
const GLEICH = [`
Trotz des Regens spielen wir draussen.#obwohl es *regnet|*spielen wir draussen
Wegen der Kälte trägt Ben eine Mütze.#weil es kalt *ist|*trägt Ben eine Mütze
Vor dem Essen wäscht Lea die Hände.#bevor Lea *isst|*wäscht sie die Hände
Bei Regen fährt Tim mit dem Bus.#wenn es *regnet|*fährt Tim mit dem Bus
Trotz seiner Müdigkeit liest Opa weiter.#obwohl Opa müde *ist|*liest er weiter
Wegen des Lärms schliesst Nina das Fenster.#weil es laut *ist|*schliesst Nina das Fenster
Vor der Abfahrt kauft Mia ein Brot.#bevor der Zug *abfährt|*kauft Mia ein Brot
Bei Sonnenschein essen wir im Garten.#wenn die Sonne *scheint|*essen wir im Garten
Trotz der Hitze trägt Ali einen Pullover.#obwohl es heiss *ist|*trägt Ali einen Pullover
Wegen ihrer Krankheit fehlt Sara in der Schule.#weil Sara krank *ist|*fehlt sie in der Schule
Vor dem Schlafen putzt Noah die Zähne.#bevor Noah *schläft|*putzt er die Zähne
Bei Gefahr drückst du den roten Knopf.#wenn Gefahr *droht|*drückst du den roten Knopf
Trotz der Dunkelheit findet Rex den Ball.#obwohl es dunkel *ist|*findet Rex den Ball
Wegen des Nebels landet das Flugzeug später.#weil es neblig *ist|*landet das Flugzeug später
Vor dem Spiel trinkt Emma Wasser.#bevor das Spiel *beginnt|*trinkt Emma Wasser
Bei Schnee nimmt Papa den Zug.#wenn es *schneit|*nimmt Papa den Zug
Trotz ihrer Angst springt Lara ins Wasser.#obwohl Lara Angst *hat|*springt sie ins Wasser
Wegen des Sturms bleibt der Zoo geschlossen.#weil es *stürmt|*bleibt der Zoo geschlossen
Vor dem Gewitter holt Oma die Wäsche.#bevor das Gewitter *kommt|*holt Oma die Wäsche
Bei Fieber bleibst du im Bett.#wenn du Fieber *hast|*bleibst du im Bett
Trotz des Verbots angelt der Mann im See.#obwohl es verboten *ist|*angelt der Mann im See
Wegen der Glätte fährt der Bus langsam.#weil die Strasse glatt *ist|*fährt der Bus langsam
Vor dem Winter sammelt das Eichhörnchen Nüsse.#bevor der Winter *beginnt|*sammelt das Eichhörnchen Nüsse
Bei Hunger miaut die Katze.#wenn die Katze Hunger *hat|*miaut sie`, `
Trotz des Windes segelt Ben weit hinaus.#obwohl der Wind stark *weht|*segelt Ben weit hinaus
Wir frieren wegen der kaputten Heizung.#wir *frieren|weil die Heizung kaputt *ist
Vor der Reise packt Lea den Koffer.#bevor Lea *reist|*packt sie den Koffer
Bei Nebel fährt Papa langsamer.#wenn es neblig *ist|*fährt Papa langsamer
Während des Essens klingelt das Telefon.#^während wir *essen|*klingelt das Telefon
Nach dem Training duscht Ali.#nachdem Ali ~trainiert *hat|*duscht er
Wir warten bis zum Ende des Films.#wir *warten|bis der Film zu Ende *ist
Seit dem Umzug schläft Mia besser.#^seit Mia ~umgezogen *ist|*schläft sie besser
Trotz der Warnung geht Tim aufs Eis.#obwohl man ihn *warnt|*geht Tim aufs Eis
Nina weint wegen des Abschieds.#Nina *weint|weil sie Abschied *nimmt
Vor dem Regen holen wir die Stühle.#bevor es *regnet|*holen wir die Stühle
Bei Stau nehmen wir einen anderen Weg.#wenn es Stau *gibt|*nehmen wir einen anderen Weg
Während der Ferien arbeitet Opa im Garten.#^während wir Ferien *haben|*arbeitet Opa im Garten
Nach der Landung klatschen alle.#nachdem das Flugzeug ~gelandet *ist|*klatschen alle
Das Baby schläft bis zum Morgen.#das Baby *schläft|bis der Morgen *kommt
Seit dem Unfall trägt Sara einen Helm.#^seit Sara den Unfall *hatte|*trägt sie einen Helm
Emma lacht trotz ihrer Schmerzen.#Emma *lacht|obwohl sie Schmerzen *hat
Wegen des Staus kommt der Bus zu spät.#weil es Stau *gibt|*kommt der Bus zu spät
Wir essen vor dem Konzert eine Suppe.#wir *essen eine Suppe|bevor das Konzert *beginnt
Bei einem Sieg feiert das ganze Dorf.#wenn das Team *siegt|*feiert das ganze Dorf
Lara zeichnet während der Fahrt.#Lara *zeichnet|^während das Auto *fährt
Nach dem Gewitter riecht die Luft frisch.#nachdem es ~gewittert *hat|*riecht die Luft frisch
Rex bellt bis zur Rückkehr von Tim.#Rex *bellt|bis Tim *zurückkehrt
Trotz des Preises kauft Oma den Hut.#obwohl der Hut teuer *ist|*kauft Oma ihn`, `
Bei Regen bleiben wir zu Hause.#wenn es *regnet|*bleiben wir zu Hause#es, regnen
Trotz seines Alters klettert Opa auf Bäume.#obwohl Opa alt *ist|*klettert er auf Bäume#Opa, alt, sein
Wegen des Festes schmückt Mia den Saal.#weil die Klasse ein Fest *feiert|*schmückt Mia den Saal#die Klasse, ein Fest, feiern
Vor dem Frühstück joggt Papa.#bevor Papa *frühstückt|*joggt er#Papa, frühstücken
Trotz der Kälte badet Ben im See.#obwohl das Wasser kalt *ist|*badet Ben im See#das Wasser, kalt, sein
Bei Durst trinkt Lea Wasser.#wenn Lea Durst *hat|*trinkt sie Wasser#Lea, Durst, haben
Wegen ihrer Erkältung hustet Nina.#weil Nina erkältet *ist|*hustet sie#Nina, erkältet, sein
Vor der Prüfung schläft Ali schlecht.#bevor Ali eine Prüfung *schreibt|*schläft er schlecht#Ali, eine Prüfung, schreiben
Während der Pause spielt Tim Fussball.#^während die Klasse Pause *macht|*spielt Tim Fussball#die Klasse, Pause, machen
Trotz des Lärms schläft das Baby.#obwohl die Kinder laut *sind|*schläft das Baby#die Kinder, laut, sein
Wegen der Ferien ist das Schulhaus leer.#weil die Schule Ferien *hat|*ist das Schulhaus leer#die Schule, Ferien, haben
Bei Vollmond heult der Wolf.#wenn der Mond voll *ist|*heult der Wolf#der Mond, voll, sein
Vor dem Abflug kauft Sara eine Zeitung.#bevor Sara *abfliegt|*kauft sie eine Zeitung#Sara, abfliegen
Während des Films isst Noah Popcorn.#^während Noah einen Film *schaut|*isst er Popcorn#Noah, einen Film, schauen
Trotz ihres Hungers wartet Emma auf uns.#obwohl Emma Hunger *hat|*wartet sie auf uns#Emma, Hunger, haben
Wegen des Schnees bleibt der Bus stehen.#weil es stark *schneit|*bleibt der Bus stehen#es, stark, schneien
Bei einem Anruf bellt Rex.#wenn jemand *anruft|*bellt Rex#jemand, anrufen
Vor dem Umzug packt Oma alles ein.#bevor Oma *umzieht|*packt sie alles ein#Oma, umziehen
Trotz des Regens wächst im Garten nichts.#obwohl es oft *regnet|*wächst im Garten nichts#es, oft, regnen
Wegen des Sieges jubelt das Team.#weil das Team *gewinnt|*jubelt es#das Team, gewinnen
Bei Sturm bleibt das Schiff im Hafen.#wenn der Wind stark *weht|*bleibt das Schiff im Hafen#der Wind, stark, wehen
Während der Fahrt schläft Lara.#^während der Zug *fährt|*schläft Lara#der Zug, fahren
Vor dem Einkauf schreibt Papa eine Liste.#bevor Papa *einkauft|*schreibt er eine Liste#Papa, einkaufen
Trotz des Verkehrs kommt Tim pünktlich.#obwohl der Verkehr stark *ist|*kommt Tim pünktlich#der Verkehr, stark, sein`]
const PRAEP: Record<string, Sinn> = { trotz: 'O', wegen: 'G', vor: 'Z', nach: 'Z', während: 'Z', bis: 'Z', seit: 'Z', bei: 'B' }
const VIER = ['weil', 'obwohl', 'wenn', 'bevor']
const VIER_FALSCH: Record<string, string> = { weil: '«weil» nennt einen Grund. Tut das der erste Satz auch?', obwohl: '«obwohl» zeigt etwas Unerwartetes. Ist das im ersten Satz auch so?', wenn: '«wenn» nennt eine Bedingung. Ist im ersten Satz noch offen, ob es geschieht?', bevor: '«bevor» sagt, was zuerst kommt. Geht es im ersten Satz um die Reihenfolge?' }
const AUCH: Record<string, string[]> = { weil: ['da'], obwohl: ['obschon', 'obgleich'], bevor: ['ehe'], wenn: ['falls', 'sofern'], während: ['solange'], nachdem: ['sobald', 'wenn'], seit: ['seitdem'], bis: [] }
const GLEICH_HINWEISE: Roh['hinweise'] = ['Welches kleine Wort steht im ersten Satz vor dem Nomen? Was bedeutet es?', '«trotz» zeigt einen Gegensatz, «wegen» einen Grund, «bei» eine Bedingung. «vor», «nach», «während», «bis» und «seit» sagen etwas zur Zeit.', 'Ein Beispiel: «Wegen der Hitze schwitzt Tim.» Mit einem Nebensatz: «Weil es heiss ist, schwitzt Tim.»']
const SCHREIB_HINWEISE: Roh['hinweise'] = ['Wer oder was steht im Nebensatz zuerst? Womit hört er auf?', 'Das Verb steht in der Grundform da. Passe es an die Person an. Im Nebensatz steht die Personalform am Schluss.', 'Ein Beispiel mit «Tim, Durst, haben»: «Wenn Tim Durst hat, trinkt er Wasser.»']
/** «trotz des Regens»: die Präposition mit ihrem Nomen, wie sie im ersten Satz steht */
function gruppe(satz: string): { wort: string; text: string } {
  const w = satz.split(' '), i = w.findIndex((x) => x.toLowerCase() in PRAEP), ende = w.findIndex((x, k) => k > i && /^[A-ZÄÖÜ]/.test(x)), bis = w[ende] === 'Ende' ? ende + 2 : w[ende] === 'Rückkehr' ? ende + 2 : ende
  return { wort: w[i].toLowerCase(), text: nur([w[i].toLowerCase(), ...w.slice(i + 1, bis + 1)].join(' ')) }
}
function sinnVonGruppe(satz: string): ErkKarte {
  const { wort, text } = gruppe(satz), w = PRAEP[wort], i = satz.toLowerCase().indexOf(text.toLowerCase()), rest = satz.slice(i + text.length).trim(), punkt = rest === '.' ? '.' : ''
  return wahlKarte('Der erste Satz', `Was erfährst du durch «${text}»?`, { art: 'wortprobe', still: true, finde: true, wort: text, satz: [satz.slice(0, i).trim(), punkt ? '' : rest], form: satz.slice(i, i + text.length) + punkt, wortart: NEBEN }, SINNE.map((x) => SAGT[x]), SAGT[w], `Lass «${text}» weg. Welche Auskunft fehlt dann?`, `«${wort}» nennt ${NENNT[w]}.`)
}
function konjKarte(g: Gefuege, w: Sinn): ErkKarte {
  const n = nebenNr(g), k = g.teile[n].w[0], vor: Partial<TeilsatzStand> = { luecke: n, auf: [1] }, andere = { G: ['bevor', 'obwohl'], Z: ['obwohl', 'weil'], B: ['bevor', 'obwohl'], O: ['bevor', 'weil'] }[w]
  return wahlKarte('Der Nebensatz', `Der Nebensatz soll auch ${NENNT[w]} nennen. Welches Wort passt?`, satzBild(g, vor, { auf: [1], konj: [n], verben: [n], namen: NAMEN(g) }), waehle(k, andere), k, 'Setze jedes Wort ein. Welcher Satz sagt dasselbe wie der erste?', `«${k}» nennt ${NENNT[w]}. Beide Sätze sagen dasselbe.`)
}
function formKarten(g: Gefuege, grundform: string): ErkKarte[] {
  const n = nebenNr(g), x = g.teile[n], verb = x.w[x.v], wer = x.w.slice(1, /^(der|die|das)$/.test(x.w[1]) ? 3 : 2).join(' '), an: Partial<TeilsatzStand> = { konj: [n], auf: [1] }
  const ohne: Partial<TeilsatzStand> = { ...an, leer: [n] }, bild: ErkBild = { art: 'wortprobe', wort: verb, satz: [gross(wer), '…'], form: verb, raten: true, wortart: NEBEN, schild: 'Personalform' }
  return [
    wahlKarte('Die Personalform', `Welche Form von «${grundform}» passt zu «${wer}»?`, bild, [verb, grundform].sort(), verb, `Sprich beide Formen laut mit «${wer}».`, `«${verb}» passt zu «${wer}».`),
    wahlKarte('Der Platz', `Wohin gehört «${verb}» im Nebensatz?`, satzBild(g, ohne, { ...an, verben: [n], namen: NAMEN(g) }), ['gleich nach der Konjunktion', 'in die Mitte', 'an den Schluss'], 'an den Schluss', 'Denke an andere Nebensätze, zum Beispiel mit «weil».', `«${verb}» steht am Schluss: «${x.text}».`),
  ]
}
const KONJ = ['weil', 'da', 'obwohl', 'obschon', 'obgleich', 'wenn', 'falls', 'sofern', 'bevor', 'ehe', 'nachdem', 'während', 'solange', 'bis', 'seit', 'seitdem', 'als', 'sobald', 'damit', 'dass', 'ob']
const konjTipps = (gut: string[]): Record<string, string> => Object.fromEntries([
  ...['trotz', 'wegen', 'vor', 'nach', 'bei'].map((w) => [w, `«${w}» steht vor einem Nomen. Vor einem Nebensatz braucht es eine Konjunktion.`]),
  ...['denn', 'aber', 'und', 'oder', 'sondern', 'deshalb', 'trotzdem', 'dann'].map((w) => [w, `Nach «${w}» kommt ein Hauptsatz. Steht die Personalform nach der Lücke am Schluss?`]),
  ...KONJ.filter((w) => !gut.includes(w)).map((w) => [wortSchluessel(w), `Lies den neuen Satz mit «${w}». Sagt er dasselbe wie der erste?`]),
])
const gleich = (s: Schwierigkeit): Roh[] => zeilen(GLEICH[s - 1]).map((t): Roh => {
  const [alt, neuT, woerter] = t.split('#'), g = liesGefuege(neuT), n = nebenNr(g), x = g.teile[n], k = x.w[0], { wort } = gruppe(alt), w = PRAEP[wort], ganz = `${wort === k ? `«${k}» nennt in beiden Sätzen` : `«${wort}» und «${k}» nennen beide`} ${NENNT[w]}: «${g.text}»`
  if (s === 1) return { art: 'g1', frage: `«${alt}» Welcher Satz sagt dasselbe?`, weg: ganz, hinweise: GLEICH_HINWEISE, schritte: () => [sinnVonGruppe(alt), konjKarte(g, w)], wahl: [k, ...VIER.filter((y) => y !== k)].map((y) => ({ text: g.text.replace(gross(k), gross(y)), feedback: y === k ? '' : VIER_FALSCH[y] })) }
  if (s === 2) {
    const teile = g.teile.map((y, i) => (i === n ? ['□', ...y.w.slice(1)].join(' ') : y.text)).join(', ')
    return { art: 'g2', frage: `«${alt}» Sage dasselbe mit einem Nebensatz. Welche Konjunktion fehlt?`, weg: ganz, hinweise: GLEICH_HINWEISE, schritte: () => [sinnVonGruppe(alt), konjKarte(g, w)],
      spiel: { art: 'sFall', satz: `${gross(teile)}.`, grund: [''], ohneGrund: true, richtig: [n ? k : gross(k)], mehr: [AUCH[k]], verb: [konjTipps([k, ...AUCH[k]])], eigen: ['Hier fehlt eine Konjunktion. Welches kleine Wort steht im ersten Satz vor dem Nomen?'] } }
  }
  const rest = x.w.slice(1).join(' '), haupt = g.teile[1].text, l = woerter.split(', '), grundform = l.at(-1)!
  return { art: 'g3', frage: `«${alt}» Sage dasselbe mit einem Nebensatz. Brauche diese Wörter: ${woerter}.`, weg: `${ganz} «${x.w[x.v]}» steht am Schluss.`, hinweise: SCHREIB_HINWEISE, schritte: () => [sinnVonGruppe(alt), ...formKarten(g, grundform)],
    spiel: { art: 'sFall', satz: `${gross(k)}\n□, ${haupt}.`, grund: [''], ohneGrund: true, richtig: [rest], umstellen: { vorn: gross(k), verb: x.w[x.v], neben: true, hinten: haupt, grundform } } }
})

export const ERZEUGER6: Record<string, (s: Schwierigkeit) => Roh[]> = { 'nebensatz6-das': das, 'nebensatz6-probe': probe, 'nebensatz6-sinn': sinn, 'nebensatz6-gleich': gleich }
export const NAMEN6: Record<string, string> = { 'nebensatz6-das': '«das» oder «dass»?', 'nebensatz6-probe': 'Die Ersatzprobe', 'nebensatz6-sinn': 'Was sagt der Nebensatz?', 'nebensatz6-gleich': 'Gleicher Sinn, anderer Satz' }
