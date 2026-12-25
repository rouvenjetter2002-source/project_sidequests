/* Satzglieder, Level 7: Attribute erkennen und Sätze verbessern. Schreibweise der Sätze: siehe satzgliederSatz.ts.
   Zusätzlich steht «/» vor einem Attribut hinter seinem Nomen. Attribute mit einer Präposition stehen immer vor dem Verb,
   sonst wäre nicht klar, ob sie zum Nomen gehören («Sie sucht den Mann im Park»). */
import type { Schwierigkeit } from './types'
import type { ErkBild, ErkKarte, GliederStand } from './erklaerungKarte'
import { WORTFARBEN, type SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { folgen, liesSatz, satzAus, type Satz } from './satzgliederSatz'
import { dasIst, farbe, frage, tippsZu, trennbar, wortZu } from './satzglieder6'

const PRAED = 20, SUBJ = 21, AKK = 22, DAT = 23, ADV = 24, PRO = 25, ATTR = 26
const name = (f: number) => WORTFARBEN[f]
type Namen = NonNullable<GliederStand['namen']>
type Stand = Partial<GliederStand>
/** Bild aus frei gewählten Teilen. platz: Diese Namen erscheinen noch, ihr Platz ist reserviert */
const teileBild = (teile: string[], verb: number[], vor: Stand, nach: Stand, platz?: Namen): ErkBild => {
  const folge = teile.map((_, i) => i)
  return { art: 'glieder', teile, verb, vor: { folge, ...vor }, nach: { folge, ...nach }, schluss: '.', ...(platz ? { platz: Object.fromEntries(folge.map((i) => [i, platz[i] ? name(platz[i]) : ''])) } : {}) }
}
/** «Welcher Hund», «Was für ein Vogel»: die Frage nach dem Attribut */
function welch(np: string): string {
  const [art, ...rest] = np.split(' '), endung = { der: 'er', die: 'e', das: 'es', den: 'en', dem: 'em' }[art]
  return endung ? `Welch${endung} ${rest.join(' ')}` : `Was für ${np}`
}
const nomen = (np: string) => np.split(' ').at(-1)!

/* ---------- 1. Attribut oder Satzglied? ---------- */
/** Nach «#» steht der gefragte Teil, wenn er ein Satzglied ist. Ohne «#» ist das Attribut gefragt */
const ATTRIBUT = [`
<der Hund/mit den langen Ohren|*schläft|@oim Garten
<Tim|*wartet|!sauf den Bus#2
<das Haus/am See|*gehört|~meinem Onkel
<der Schlüssel/des Nachbarn|*liegt|@ounter der Treppe
<Lea|*hilft|~der Nachbarin#2
<die Katze/mit dem weissen Fell|*jagt|+eine Maus
<der Bruder/von Nico|*wartet|@oim Hof
<die Klasse|*spielt|@oauf der Wiese#2
<das Dach/der Schule|*glänzt|@oin der Sonne
<das Mädchen/mit der roten Mütze|*wirft|+einen Schneeball
<Mia|*träumt|!svon einem Pferd#2
<der Weg/zum Bahnhof|*dauert|@lzehn Minuten
<die Lampe/über dem Tisch|*flackert|@zjeden Abend
<der Ball|*gehört|~dem Torwart#2
<der Löwe/des Zirkus|*frisst|+ein Stück Fleisch
<das Buch/über die Wale|*gefällt|~meiner Schwester
<Papa|*schläft|@oin seinem Sessel#2
<die Tasche/der Lehrerin|*steht|@oneben dem Pult
<der Baum/hinter dem Haus|*verliert|+seine Blätter
<der Pirat|*sucht|!snach dem Schatz#2
<das Velo/meines Bruders|*braucht|+neue Reifen
<das Kind|*dankt|~dem Arzt#2
<die Frau/aus dem dritten Stock|*backt|@zam Sonntag|+einen Kuchen
<der Vogel|*singt|@zam Morgen#2`, `
<die Kinder/aus dem Dorf|*spielen|@oauf der Wiese#2
<der Mann/mit dem langen Bart|*wartet|!sauf den Zug#2
<die Schülerin/aus der letzten Reihe|*lacht|!süber den Witz#2
<das Schiff/des Kapitäns|*fährt|@hnach Italien#2
<die Blumen/auf dem Balkon|*brauchen|@zim Sommer|+viel Wasser#2
<der Affe/mit dem langen Schwanz|*klettert|@hauf den Baum#2
<die Freundin/meiner Cousine|*träumt|!svon einer Reise#2
<das Geschäft/an der Ecke|*öffnet|@zum neun Uhr#2
<der Clown/mit der roten Nase|*lacht|!süber seinen Trick#2
<die Tür/des Kellers|*quietscht|@zin der Nacht#2
<der Junge/mit dem Gips|*fährt|@amit dem Bus#2
<das Pferd/der Königin|*galoppiert|@hin den Wald#2
<die Maus/unter dem Schrank|*fürchtet sich|!svor der Katze#2
<der Trainer/der Mannschaft|*ärgert sich|!süber das Tor#2
<das Kind/am Fenster|*denkt|!san die Ferien#2
<der Zug/nach Chur|*hält|@oin Zürich#2
<die Köchin/des Restaurants|*sucht|!snach einem Löffel#2
<der Brief/aus Amerika|*liegt|@oauf dem Tisch#2
<die Wolken/über dem See|*ziehen|@hnach Süden#2
<der Hund/des Försters|*bellt|@gwegen des Fuchses#2
<die Suppe/mit den Karotten|*steht|@oauf dem Herd#2
<der Vater/von Emma|*kümmert sich|!sum den Garten#2
<das Monster/aus dem Märchen|*wohnt|@oin einer Höhle#2
<die Touristen/aus China|*fragen|!snach dem Weg#2`]
/** Zweideutige Sätze: wer | Verb | wen | derselbe als «wer» | womit | was (Akkusativ). Abwechselnd steht nur «womit» vorne oder «wen» und «womit» zusammen */
const ZWEI = `
ich|sehe|den Mann|der Mann|mit dem Fernrohr|das Fernrohr
Tim|erschreckt|den Jungen|der Junge|mit der Maske|die Maske
die Polizistin|verfolgt|den Dieb|der Dieb|mit dem Velo|das Velo
Nora|filmt|den Touristen|der Tourist|mit dem Handy|das Handy
der Clown|bespritzt|den Zauberer|der Zauberer|mit der Wasserpistole|die Wasserpistole
Lea|kitzelt|den Clown|der Clown|mit der Feder|die Feder
der Ritter|bedroht|den König|der König|mit dem Schwert|das Schwert
Ali|beobachtet|den Forscher|der Forscher|mit der Lupe|die Lupe
die Köchin|verjagt|den Dieb|der Dieb|mit dem Löffel|den Löffel
der Pirat|weckt|den Matrosen|der Matrose|mit der Trompete|die Trompete
Sara|begrüsst|die Frau|die Frau|mit der Fahne|die Fahne
der Wärter|lockt|den Affen|der Affe|mit der Banane|die Banane
Ben|malt|den Künstler|der Künstler|mit dem Pinsel|den Pinsel
das Mädchen|sucht|den Bruder|der Bruder|mit der Landkarte|die Landkarte
der Riese|fängt|den Zwerg|der Zwerg|mit dem Netz|das Netz
die Hexe|verjagt|den Geist|der Geist|mit dem Besen|den Besen
der Fischer|rettet|den Taucher|der Taucher|mit dem Boot|das Boot
Mia|überrascht|den Nachbarn|der Nachbar|mit dem Ballon|den Ballon
der Kapitän|sucht|den Matrosen|der Matrose|mit der Lampe|die Lampe
die Königin|besiegt|den Ritter|der Ritter|mit dem Säbel|den Säbel
der Reporter|verfolgt|den Sänger|der Sänger|mit dem Auto|das Auto
Emma|stört|den Lehrer|der Lehrer|mit der Trommel|die Trommel
der Förster|beobachtet|den Wanderer|der Wanderer|mit dem Feldstecher|den Feldstecher
Nico|fotografiert|den Reporter|der Reporter|mit der Kamera|die Kamera`
const ATTRIBUT_HINWEISE: Roh['hinweise'] = ['Mache die Umstellprobe. Was bleibt zusammen?', 'Ein Attribut gehört zu einem Nomen. Du fragst «Welcher?», «Welche?» oder «Welches?». Ein Satzglied kann allein vor dem Verb stehen.', 'Ein Beispiel: «Das Kind mit der Brille lacht heute.» Umgestellt: «Heute lacht das Kind mit der Brille.» Welches Kind? Das mit der Brille. «Mit der Brille» ist ein Attribut.']
const ZWEI_HINWEISE: Roh['hinweise'] = ['Schau den umgestellten Satz an. Was steht dort vor dem Verb?', 'Steht die Wortgruppe allein vor dem Verb, ist sie ein eigenes Satzglied. Steht sie dort bei einem Nomen, gehört sie zu diesem Nomen.', 'Ein Beispiel: «Mit dem Stock weckt Onkel Max den Wächter.» «Mit dem Stock» steht allein vorne. Also hat Onkel Max den Stock.']
/** Ein Satz, dessen erstes Satzglied vielleicht ein Attribut hat. kopf und attr: Nummern im Bild */
interface Zerlegt { x: Satz; teile: string[]; kopf: string; attr: string; /** Die Nummern im Bild zu jedem Satzglied */ stuecke: number[][] }
function zerlege(zeile: string): Zerlegt {
  const x = liesSatz(zeile.replace('/', ' ')), schnitt = zeile.split('|')[0].replace(/^</, '').split('/'), [kopf, attr = ''] = schnitt
  if (!attr) return { x, teile: x.teile, kopf, attr, stuecke: x.teile.map((_, i) => [i]) }
  return { x, teile: [kopf, attr, ...x.teile.slice(1)], kopf, attr, stuecke: x.teile.map((_, i) => (i ? [i + 1] : [0, 1])) }
}
const imBild = (z: Zerlegt, folge: number[]) => folge.flatMap((i) => z.stuecke[i])
/** Die Umstellprobe: Das ganze erste Satzglied wandert hinter das Verb. Ohne Attribut kommt der gefragte Teil nach vorne */
function probe(z: Zerlegt, nr = -1): { karte: ErkKarte; folge: number[] } {
  const { x, attr } = z, v = x.verb[0], verb = [z.stuecke[v][0]]
  const vorne = attr ? x.glieder.at(-1)! : nr, folge = [vorne, v, 0, ...x.glieder.filter((i) => i && i !== vorne)], b = teileBild(z.teile, verb, { verb: true }, { folge: imBild(z, folge), verb: true, rahmen: attr ? [] : z.stuecke[nr] })
  if (attr) {
    const ganz = x.teile[0]
    return { folge, karte: wahlKarte('Die Umstellprobe', `«${gross(x.teile[vorne])}» kommt nach vorne. Welche Wörter wandern zusammen hinter das Verb?`, b, [ganz, attr, `${attr} ${x.teile[v]}`].sort(), ganz, 'Vor dem Verb steht immer genau ein Satzglied. Es wandert als Ganzes.', `«${satzAus(folge.map((i) => x.teile[i]))}.» «${gross(ganz)}» ist ein einziges Satzglied.`) }
  }
  const t = x.teile[nr], kurz = t.split(' ').slice(0, -1).join(' ')
  return { folge, karte: wahlKarte('Die Umstellprobe', 'Welche Wörter passen zusammen vor das Verb?', b, [t, kurz, `${x.teile[v]} ${t}`].sort(), t, 'Stelle die Wörter im Kopf vor das Verb. Klingt der Satz richtig?', `«${satzAus(folge.map((i) => x.teile[i]))}.» «${gross(t)}» kann allein vor dem Verb stehen. Es ist ein Satzglied.`) }
}
const FRAGE_TIPP = 'Setze die Wörter als Antwort ein und sprich laut.'
/** Welche Frage passt zum Attribut? Danach wächst der Bogen zum Nomen */
const attrFrage = (z: Zerlegt, folge: number[], mitName: boolean): ErkKarte => {
  const f = `${welch(z.kopf)}?`, da = imBild(z, folge), vb = z.stuecke[z.x.verb[0]]
  return wahlKarte('Die Frage', `Welche Frage passt zu «${z.attr}»?`, teileBild(z.teile, vb, { folge: da, verb: true }, { folge: da, verb: true, bogen: [[1, 0]], ...(mitName ? { namen: { 1: ATTR } } : {}) }, { 1: ATTR, ...(mitName ? { [z.stuecke[2][0]]: farbe(z.x, 2) } : {}) }), [f, 'Wem?', 'Wann?'].sort(), f, FRAGE_TIPP, `«${f}» «${gross(z.x.teile[0])}.» ${mitName ? `«${gross(z.attr)}» ist ein Attribut.` : `«${gross(z.attr)}» gehört zu «${nomen(z.kopf)}».`}`)
}
/** Drei Fragewörter: das richtige und zwei, die nicht passen */
const dreiFragen = (x: Satz, nr: number) => { const gut = `${wortZu(x, nr)}?`; return [gut, ...['Wem?', 'Wen oder was?', 'Wer oder was?'].filter((w) => w !== gut)].slice(0, 3).sort() }
const gliedFrage = (z: Zerlegt, nr: number, folge: number[], mitName: boolean): ErkKarte => {
  const { x } = z, f = farbe(x, nr), n = z.stuecke[nr][0], da = imBild(z, folge), vb = z.stuecke[x.verb[0]], vor: Stand = z.attr ? { bogen: [[1, 0]], namen: { 1: ATTR } } : {}
  return wahlKarte('Die Frage', `Welche Frage passt zu «${x.teile[nr]}»?`, teileBild(z.teile, vb, { folge: da, verb: true, ...vor }, { folge: da, verb: true, ...vor, ...(mitName ? { namen: { ...vor.namen, [n]: f } } : { rahmen: [n] }) }, { ...vor.namen, [n]: f }), dreiFragen(x, nr), `${wortZu(x, nr)}?`, FRAGE_TIPP, `«${frage(x, nr)}» «${gross(x.teile[nr])}.»${mitName ? ` Das ist ${dasIst(f)}.` : ''}`)
}
const nameWahl = (gut: number) => [gut, ...[ATTR, ADV, PRO, DAT].filter((f) => f !== gut)].slice(0, 3).sort().map(trennbar)
function attribut(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(ZWEI).map((r, i): Roh => {
    const [wer, verb, wen, werZwei, womit, was] = r.split('|'), allein = i % 2 === 0, neu = satzAus(allein ? [womit, verb, wer, wen] : [wen, womit, verb, wer]), gut = allein ? wer : werZwei
    const hat = (w: string, f: number) => `${gross(w)} ${w === 'ich' ? 'habe' : 'hat'} ${was} (${name(f)})`, teile = [wer, verb, wen, womit], folge = allein ? [3, 1, 0, 2] : [2, 3, 1, 0], welchen = `${welch(wen)} ${verb} ${wer}?`, wie = `Womit ${verb} ${wer} ${wen}?`
    const ort = `Schau, was im umgestellten Satz vor dem Verb steht. Steht «${womit}» dort allein oder bei «${wen}»?`, nameTipp = 'Wer es hat, stimmt. Kann die Wortgruppe allein vor dem Verb stehen, oder gehört sie zu einem Nomen?', art = allein ? ADV : ATTR
    return {
      art: 'a3', frage: `«${satzAus(teile)}.» Dieser Satz hat zwei Bedeutungen. Umgestellt heisst er: «${neu}.» Wer hat ${was}, und was ist «${womit}»?`,
      weg: allein ? `«${gross(womit)}» steht allein vor dem Verb. ${hat(wer, ADV)}.` : `«${gross(wen)} ${womit}» steht zusammen vor dem Verb. ${hat(werZwei, ATTR)}.`,
      wahl: [{ text: hat(gut, art), feedback: '' }, { text: hat(gut, allein ? ATTR : ADV), feedback: nameTipp }, { text: hat(allein ? werZwei : wer, allein ? ATTR : ADV), feedback: ort }, { text: hat(allein ? werZwei : wer, art), feedback: ort }],
      hinweise: ZWEI_HINWEISE,
      schritte: () => [
        wahlKarte('Der umgestellte Satz', `«${neu}.» Welche Wörter stehen hier vor dem Verb?`, teileBild(teile, [1], { verb: true }, { folge, verb: true, rahmen: allein ? [3] : [] }), [womit, `${wen} ${womit}`, wer].sort(), allein ? womit : `${wen} ${womit}`, `Suche das Verb «${verb}». Was steht alles davor?`, allein ? `«${gross(womit)}» steht allein da. Es ist ein eigenes Satzglied.` : `«${gross(wen)} ${womit}» steht zusammen da. Das ist ein einziges Satzglied.`),
        wahlKarte('Die Frage', `Welche Frage beantwortet «${womit}» in diesem Satz?`, teileBild(teile, [1], { folge, verb: true }, { folge, verb: true, ...(allein ? { rahmen: [3] } : { bogen: [[3, 2]] as [number, number][] }) }, { 3: art }), [wie, welchen].sort(), allein ? wie : welchen, 'Steht die Wortgruppe allein vor dem Verb oder bei einem Nomen?', allein ? `«${wie}» «${gross(womit)}.» Also: ${gross(wer)} ${wer === 'ich' ? 'habe' : 'hat'} ${was}.` : `«${welchen}» «${gross(wen)} ${womit}.» Also: ${gross(werZwei)} hat ${was}.`),
        wahlKarte('Der Name', `Was ist «${womit}» in diesem Satz?`, teileBild(teile, [1], { folge, verb: true, ...(allein ? { rahmen: [3] } : { bogen: [[3, 2]] as [number, number][] }) }, { folge, verb: true, namen: { 3: art }, ...(allein ? {} : { bogen: [[3, 2]] as [number, number][] }) }, { 3: art }), nameWahl(art), name(art), 'Ein Attribut gehört zu einem Nomen, ein Satzglied steht für sich.', allein ? `«${gross(womit)}» ist hier ein Adverbiale.` : `«${gross(womit)}» ist hier ein Attribut. Es gehört zu «${nomen(wen)}».`),
      ],
    }
  })
  return zeilen(ATTRIBUT[s - 1]).map((r, i): Roh => {
    const z = zerlege(r), { x, attr } = z, nr = x.tipp ? Number(x.tipp) : -1
    if (s === 2) {
      const t = x.teile[nr], f = farbe(x, nr), dreht = i % 2 === 0, karten = dreht ? [t, attr] : [attr, t]
      return {
        art: 'a2', frage: `«${x.text}» Ordne beide Karten zu.`, weg: `${welch(z.kopf)}? ${gross(x.teile[0])}. «${gross(attr)}» ist ein Attribut. ${frage(x, nr)} ${gross(t)}. Das ist ${dasIst(f)}.`,
        spiel: {
          art: 'sKoerbe', koerbe: [name(ADV), name(PRO), name(ATTR)], farbeAb: ADV, karten, richtig: karten.map((k) => (k === attr ? 2 : f - ADV)), tipp: 'Mache die Umstellprobe.',
          fragen: ['Sagt das, wann, wo, wohin, wie oder warum etwas passiert? Kann es allein vor dem Verb stehen?', 'Gehört die Präposition fest zum Verb? Kann es allein vor dem Verb stehen?', 'Gehört das zu einem Nomen, oder kann es allein vor dem Verb stehen?'],
        },
        hinweise: ATTRIBUT_HINWEISE, schritte: () => { const p = probe(z); return [p.karte, attrFrage(z, p.folge, true), gliedFrage(z, nr, p.folge, true)] },
      }
    }
    const t = attr || x.teile[nr], f = attr ? ATTR : farbe(x, nr), v = x.teile[x.verb[0]], tipps = tippsZu(x)
    const zu = (g: number) => (g === ATTR ? `Kann «${t}» allein vor dem Verb stehen? Ein Attribut kann das nicht.` : !attr ? tipps[g].replace('■', t) : g === ADV ? `Stelle den Satz um. Kann «${t}» allein vor dem Verb stehen?` : g === PRO ? `Gehört «${t}» zum Verb «${v}» oder zu einem Nomen? Mache die Umstellprobe.` : `Nach dem Dativobjekt fragst du «Wem ${v} ${x.teile[0]}?». Passt «${t}» als Antwort?`)
    return {
      art: 'a1', frage: `«${x.text}» Was ist «${t}»?`, weg: attr ? `${welch(z.kopf)}? ${gross(x.teile[0])}. «${gross(t)}» gehört zu «${nomen(z.kopf)}» und ist ein Attribut.` : `${frage(x, nr)} ${gross(t)}. Das ist ${dasIst(f as 24)}.`,
      wahl: [f, ...[ATTR, ADV, PRO, DAT].filter((g) => g !== f)].map((g) => ({ text: trennbar(g), feedback: g === f ? '' : zu(g) })),
      hinweise: ATTRIBUT_HINWEISE,
      schritte: () => {
        const p = probe(z, nr), da = imBild(z, p.folge), vb = z.stuecke[x.verb[0]], n = attr ? 1 : nr, vor: Stand = attr ? { bogen: [[1, 0]] } : { rahmen: [n] }
        return [p.karte, attr ? attrFrage(z, p.folge, false) : gliedFrage(z, nr, p.folge, false),
          wahlKarte('Der Name', `Was ist also «${t}»?`, teileBild(z.teile, vb, { folge: da, verb: true, ...vor }, { folge: da, verb: true, ...(attr ? vor : {}), namen: { [n]: f as 26 } }, { [n]: f as 26 }), nameWahl(f), trennbar(f), 'Ein Attribut gehört zu einem Nomen, ein Satzglied kann allein vor dem Verb stehen.', attr ? `«${gross(t)}» ist ein Attribut, kein eigenes Satzglied.` : `«${gross(t)}» ist ${dasIst(f as 24)}.`)]
      },
    }
  })
}

/* ---------- 2. Attribute antippen ---------- */
/** Attribute stehen in eckigen Klammern, «*» steht vor dem Verb. Ein einzelnes Wort steht vor seinem Nomen, mehrere Wörter stehen dahinter */
const ANTIPPEN = [`
das [rote] Velo *gehört Tim
der [kleine] Igel *läuft schnell
die [alte] Brücke *wackelt bei Sturm
Lea *trägt einen [warmen] Mantel
mein [grosser] Bruder *spielt gern Gitarre
der Koch *probiert die [heisse] Suppe
ein [lauter] Knall *weckt das Baby
Papa *repariert das [kaputte] Radio
die [mutige] Ritterin *rettet den König
im Wald *steht ein [hoher] Turm
der Hund *bewacht den [grünen] Koffer
unsere [neue] Lehrerin *lacht oft
am Himmel *leuchtet ein [heller] Stern
Ben *isst langsam eine [saure] Zitrone
das [müde] Kind *schläft sofort
der Zauberer *öffnet die [schwarze] Kiste
ein [frecher] Affe *stiehlt den Hut
Oma *strickt einen [langen] Schal
die [hungrige] Raupe *frisst das Blatt
der Bauer *fährt mit dem [blauen] Traktor
Nina *findet am Strand eine [schöne] Muschel
der [dicke] Kater *liegt faul auf dem Sofa
das Schiff *bringt [süsse] Bananen
hinter der Tür *wartet ein [grosses] Paket`, `
die Tür [des Hauses] *klemmt
die Lampe [über dem Tisch] *leuchtet schwach
der Hut [meines Grossvaters] *hängt im Flur
das Kind [mit der Brille] *lacht laut
der Turm [der Kirche] *schwankt im Wind
die Katze [auf dem Dach] *miaut seit Stunden
der Saft [im Glas] *schmeckt bitter
die Stimme [der Sängerin] *klingt wunderbar
der Weg [durch den Wald] *endet am Fluss
das Rad [des Traktors] *quietscht laut
der Brief [von Tante Rosa] *kommt morgen
die Farbe [der Tapete] *gefällt Papa
das Zimmer [unter dem Dach] *gehört Nico
der Schwanz [des Hundes] *wedelt wild
die Frau [am Schalter] *verkauft Karten
das Geschenk [für Lea] *liegt im Schrank
der Motor [des Boots] *raucht plötzlich
die Angst [vor Spinnen] *verschwindet langsam
das Ende [der Reise] *kommt bald
der Vogel [im Käfig] *singt jeden Morgen
die Antwort [des Schülers] *überrascht alle
der Rucksack [mit den Broten] *fehlt
das Bild [an der Wand] *hängt schief
die Kinder [unserer Nachbarn] *bauen ein Floss`, `
der [alte] Turm [der Kirche] *braucht ein [neues] Dach
die [kleine] Schwester [von Tim] *sammelt [bunte] Steine
ein [junger] Mann [mit Hut] *kauft eine [rote] Rose
das [erste] Tor [des Spiels] *fällt sehr spät
die [lange] Fahrt [nach Italien] *beginnt mit einem [kurzen] Halt
der Besitzer [des Ladens] *verkauft [frische] Brötchen
die [mutige] Kapitänin *steuert das Schiff [der Piraten]
ein [dicker] Frosch *hüpft in den [kalten] Teich
das [grüne] Tor [der Burg] *schützt die [reichen] Bewohner
die Eltern [von Mia] *mieten ein [kleines] Haus
der [starke] Wind *zerreisst die Fahne [des Schlosses]
die [neue] Trainerin *lobt den Torwart [der Mannschaft]
der Junge [aus dem Nachbardorf] *reitet auf einem [weissen] Pferd
ein [grauer] Esel *zieht den Wagen [des Bauern]
die [goldene] Krone [der Königin] *liegt in einer [alten] Truhe
der Duft [der Blumen] *füllt das [ganze] Zimmer
mein [bester] Freund *kennt den Namen [des Hundes]
das Flugzeug [aus Kanada] *landet auf der [nassen] Piste
die [scharfen] Zähne [des Krokodils] *glänzen im [hellen] Licht
ein Zauberer [ohne Zauberstab] *sucht einen [sicheren] Ort
der [kluge] Detektiv *findet den Schlüssel [der Diebin]
die Wände [des Kellers] *haben [feuchte] Flecken
das [laute] Bellen [des Hundes] *weckt die [müden] Nachbarn
in der [dunklen] Höhle *wohnt der Drache [des Königs]`]
const ANTIPPEN_HINWEISE: Roh['hinweise'] = ['Suche zuerst die Nomen. Wird eines genauer beschrieben?', 'Attribute stehen vor dem Nomen («das kleine Boot») oder dahinter («das Boot meines Onkels»).', 'Ein Beispiel: «Der gelbe Ball der Mädchen ist weg.» Welcher Ball? Der gelbe, der Ball der Mädchen. Die Attribute sind «gelbe» und «der Mädchen».']
interface Beschrieben { /** Der Satz in Stücken: Attribute, ihre Nomen, das Verb und der Rest */ teile: string[]; attr: number[]; verb: number; text: string }
/** Zerlegt den Satz so, dass Attribute und ihre Nomen einzeln stehen */
function liesAttribute(t: string): Beschrieben & { nomenZu: Record<number, number> } {
  const roh = t.match(/\[[^\]]+\]|\S+/g)!, istA = (w?: string) => !!w?.startsWith('['), sauber = (w: string) => w.replace(/[[\]*]/g, ''), vorne = (w: string) => !w.includes(' ')
  const attr = roh.flatMap((w, i) => (istA(w) ? [i] : [])), nomenZu = Object.fromEntries(attr.map((i) => [i, vorne(roh[i]) ? i + 1 : i - 1]))
  return { teile: roh.map(sauber), attr, verb: roh.findIndex((w) => w.startsWith('*')), text: `${gross(roh.map(sauber).join(' '))}.`, nomenZu }
}
const istBegleiter = (w: string) => /^(der|die|das|den|dem|(ein|mein|unser)(e|en|em|er)?)$/i.test(w)
const antippen = (s: Schwierigkeit): Roh[] => zeilen(ANTIPPEN[s - 1]).map(liesAttribute).map((x): Roh => {
  const teil = x.teile.flatMap((t, i) => t.split(' ').map(() => i)), woerter = x.text.split(' '), an = (k: number) => x.attr.includes(teil[k])
  const falle = (w: string, k: number) => (teil[k] === x.verb ? `«${w}» ist das Prädikat. Suche zuerst die Nomen.` : istBegleiter(w) ? `«${w}» ist ein Begleiter. Allein ist er kein Attribut.` : /^[A-ZÄÖÜ]/.test(x.teile[teil[k]]) ? `«${w}» ist selbst ein Nomen. Gesucht ist, was ein Nomen genauer beschreibt.` : `«${w}» beschreibt kein Nomen genauer. Suche zuerst die Nomen.`)
  const spiel: SpracheSpiel = { art: 'sSatz', woerter, richtig: woerter.map((_, k) => (an(k) ? '26' : '')), farben: [ATTR], teile: teil.map((i) => x.teile[i]), fallen: woerter.map((w, k) => (an(k) ? '' : falle(w.replace(/\.$/, ''), k))), fehlt: 'Bis hier stimmt es. Es gibt noch ein Attribut. Prüfe jedes Nomen.' }
  const nomenVon = (i: number) => x.teile[x.nomenZu[i]], vorNomen = (i: number) => x.nomenZu[i] > i
  return {
    art: `t${s}`, frage: `Tippe ${s === 3 ? 'alle Attribute mit allen ihren Wörtern' : s === 2 ? 'das ganze Attribut' : 'das Attribut'} an. Ein Begleiter allein (der, ein, mein) ist kein Attribut.`,
    weg: x.attr.map((i) => `«${x.teile[i]}» beschreibt «${nomenVon(i)}».`).join(' '), spiel, hinweise: ANTIPPEN_HINWEISE,
    schritte: () => {
      const platz: Namen = Object.fromEntries(x.attr.map((i) => [i, ATTR])), da: number[] = [], stand = (): Stand => ({ bogen: da.map((i): [number, number] => [i, x.nomenZu[i]]), namen: Object.fromEntries(da.map((i) => [i, ATTR as 26])) })
      const erst = x.attr[0], n = nomenVon(erst), andere = x.teile.filter((t, i) => i !== x.nomenZu[erst] && !x.attr.includes(i) && /^[A-ZÄÖÜ]/.test(t) && t !== n && !x.attr.some((a) => x.nomenZu[a] === i))
      const karten: ErkKarte[] = s === 3 ? [] : [wahlKarte('Das Nomen', 'Welches Nomen wird genauer beschrieben?', teileBild(x.teile, [x.verb], {}, { rahmen: [x.nomenZu[erst]] }, platz), [...new Set([n, ...(andere.length ? andere : x.teile[erst].split(' ').filter((w) => /^[A-ZÄÖÜ]/.test(w))), x.teile[x.verb]])].slice(0, 3).sort(), n, 'Bei welchem Nomen steht noch etwas, das es beschreibt?', `«${n}» wird genauer beschrieben.`)]
      for (const i of x.attr) {
        const v = vorNomen(i), vorher = stand(), nom = nomenVon(i), t = x.teile[i], davor = x.teile[i - 1], fremd = v ? [...(davor && istBegleiter(davor) ? [davor] : []), x.teile[x.verb], x.teile[0]] : [x.teile[x.verb], x.verb > i && x.verb < x.teile.length - 1 ? x.teile.slice(x.verb + 1).join(' ') : nom]
        da.push(i)
        karten.push(wahlKarte('Das Attribut', v ? `Welches Wort vor «${nom}» beschreibt das Nomen genauer?` : `Welche Wörter hinter «${nom}» beschreiben das Nomen genauer?`, teileBild(x.teile, [x.verb], { ...vorher, rahmen: [x.nomenZu[i]] }, { ...stand(), rahmen: [x.nomenZu[i]] }, platz), [t, ...new Set(fremd)].slice(0, 3).sort(), t, 'Was sagt dir mehr über dieses Nomen?', `«${t}» gehört zu «${nom}». Das ist ein Attribut.`))
      }
      return karten
    },
  }
})

/* ---------- 3. Satzanfänge abwechseln ---------- */
/** Vor «/» steht der erste Satz, danach der Satz zum Umstellen. «>» steht vor dem neuen Anfang */
const ANFANG = [`
Ich stehe auf./ich|*esse|>dann|ein Brot
Er kommt nach Hause./er|*macht|>zuerst|seine Aufgaben
Wir packen die Koffer./wir|*fahren|>danach|ans Meer
Sie öffnet die Tür./sie|*sieht|>plötzlich|einen Hund
Ich backe einen Kuchen./ich|*esse|>am Abend|ein Stück
Er sucht seinen Ball./er|*findet|>im Keller|eine alte Kiste
Wir wandern auf den Berg./wir|*machen|>oben|eine Pause
Sie spart ihr Geld./sie|*kauft|>im Sommer|ein Velo
Ich gehe in den Zoo./ich|*suche|>zuerst|die Affen
Er spielt Fussball./er|*trinkt|>nachher|viel Wasser
Wir bauen eine Hütte./wir|*brauchen|>jetzt|ein Dach
Sie hört einen Knall./sie|*schliesst|>sofort|das Fenster
Ich lerne Gitarre./ich|*übe|>jeden Tag|ein Lied
Er fährt in die Stadt./er|*trifft|>dort|seine Tante
Wir haben Hunger./wir|*kochen|>heute|eine Suppe
Sie liest ein Buch./sie|*löscht|>um neun Uhr|das Licht
Ich füttere die Katze./ich|*giesse|>danach|die Blumen
Er hat Geburtstag./er|*bekommt|>heute|ein Velo
Wir rudern über den See./wir|*suchen|>am Ufer|einen Platz
Sie verliert ihren Schlüssel./sie|*ruft|>dann|ihren Vater
Ich baue ein Modell./ich|*male|>zuletzt|die Räder
Er geht durch den Wald./er|*hört|>auf einmal|ein Geräusch
Wir spielen Verstecken./wir|*finden|>bald|unseren Freund
Sie steigt in den Zug./sie|*isst|>unterwegs|einen Apfel`, `
Ich stehe früh auf./ich|*gehe|>um acht Uhr|zur Schule
Er mag Tiere./er|*hilft|>am Samstag|dem Bauern
Wir lernen schwimmen./wir|*fahren|>jeden Freitag|ins Hallenbad
Sie wohnt am Meer./sie|*sammelt|>nach der Schule|Muscheln
Ich habe Ferien./ich|*treffe|>nächste Woche|meine Cousine
Er ist müde./er|*schläft|>nach dem Essen|sofort|*ein
Wir machen ein Fest./wir|*laden|>im Juni|alle Nachbarn|*ein
Sie hat ihr Heft vergessen./sie|*muss|>am Nachmittag|alles|*abschreiben
Ich spiele Theater./ich|*habe|>am Freitag|meinen Auftritt
Er hat sein Zimmer aufgeräumt./er|*darf|>jetzt|nach draussen|*gehen
Wir fahren ans Meer./wir|*bauen|>am Strand|eine Burg
Sie ist krank./sie|*bleibt|>heute|im Bett
Ich koche gern./ich|*probiere|>am Sonntag|ein neues Rezept
Er lernt Trompete./er|*spielt|>am Konzert|ein Solo
Wir warten auf den Bus./wir|*steigen|>nach zehn Minuten|endlich|*ein
Sie schreibt eine Geschichte./sie|*liest|>morgen|den Anfang|*vor
Ich suche meine Brille./ich|*finde|>unter dem Sofa|nur Staub
Er trainiert viel./er|*will|>im Herbst|das Rennen|*gewinnen
Wir putzen das Schulzimmer./wir|*waschen|>am Mittag|alle Fenster
Sie hat einen Hund./sie|*geht|>am Abend|in den Park
Ich lese ein dickes Buch./ich|*habe|>gestern|hundert Seiten|*gelesen
Er reist nach Indien./er|*sieht|>in einem Tempel|wilde Affen
Wir schlafen im Zelt./wir|*hören|>in der Nacht|einen Fuchs
Sie repariert ihr Velo./sie|*braucht|>für das Rad|eine Schraube`, `
Jonas macht einen Ausflug./er|*packt|>am Morgen|seinen Rucksack/Er fährt mit dem Zug in die Berge./er|*isst|>auf dem Gipfel|sein Brot
Mia sucht einen Schatz./sie|*findet|>im Keller|eine Karte/Sie läuft zum Fluss./sie|*gräbt|>unter einem Baum|ein Loch
Der Dieb kommt in der Nacht./er|*schleicht|>um Mitternacht|ins Haus/Er öffnet den Schrank./er|*hört|>plötzlich|einen Hund
Wir besuchen den Zoo./wir|*sehen|>am Eingang|zwei Papageien/Wir gehen zu den Affen./wir|*essen|>am Mittag|Pommes
Ich habe Geburtstag./ich|*bekomme|>am Morgen|ein Paket/Ich lade meine Freunde ein./ich|*blase|>am Abend|die Kerzen|*aus
Lea lernt reiten./sie|*putzt|>zuerst|das Pferd/Sie holt den Sattel./sie|*reitet|>danach|über die Wiese
Der Pirat segelt über das Meer./er|*sieht|>nach drei Tagen|eine Insel/Er geht an Land./er|*vergräbt|>am Strand|sein Gold
Wir backen Brot./wir|*holen|>zuerst|das Mehl/Wir kneten den Teig./wir|*heizen|>nach einer Stunde|den Ofen
Ali spielt im Final./er|*trifft|>in der ersten Minute|den Pfosten/Er läuft viel./er|*schiesst|>kurz vor Schluss|ein Tor
Nina hat die Grippe./sie|*schläft|>am Morgen|lange/Sie trinkt viel Tee./sie|*liest|>am Nachmittag|ein Buch
Ich reise nach Rom./ich|*steige|>am Freitag|in den Zug/Ich esse ein Brot./ich|*sehe|>am Abend|die alte Stadt
Der Igel sucht Futter./er|*läuft|>in der Nacht|durch den Garten/Er frisst drei Schnecken./er|*schläft|>am Morgen|im Laub
Sara fährt Ski./sie|*nimmt|>am Morgen|den ersten Lift/Sie fährt schnell los./sie|*fällt|>in der Kurve|in den Schnee
Wir streichen das Zimmer./wir|*räumen|>zuerst|die Möbel|*aus/Wir öffnen die Fenster./wir|*malen|>am Nachmittag|die Wände|*an
Ben geht einkaufen./er|*schreibt|>zu Hause|eine Liste/Er fährt zum Markt./er|*vergisst|>an der Kasse|sein Geld
Die Hexe braut einen Trank./sie|*sammelt|>im Wald|giftige Pilze/Sie rührt im Topf./sie|*fügt|>am Schluss|eine Kröte|*hinzu
Ich schreibe eine Prüfung./ich|*lerne|>am Sonntag|alle Wörter/Ich schlafe gut./ich|*bekomme|>am Montag|eine Fünf
Der Astronaut fliegt zum Mond./er|*zieht|>vor dem Start|den Anzug|*an/Er winkt seiner Familie./er|*betritt|>nach drei Tagen|den Mond
Emma findet eine Katze./sie|*holt|>sofort|etwas Milch/Sie fragt die Nachbarn./sie|*findet|>am Abend|den Besitzer
Wir zelten am See./wir|*stellen|>am Nachmittag|das Zelt|*auf/Wir baden lange./wir|*machen|>in der Dämmerung|ein Feuer
Nico lernt kochen./er|*schneidet|>zuerst|die Zwiebeln/Er wäscht den Reis./er|*verbrennt|>am Schluss|die Sauce
Die Klasse macht ein Theater./sie|*übt|>im Winter|die Rollen/Sie näht Kostüme./sie|*spielt|>im März|vor den Eltern
Ich baue einen Drachen./ich|*klebe|>am Anfang|das Papier/Ich binde eine Schnur fest./ich|*lasse|>bei gutem Wind|den Drachen|*steigen
Der Detektiv hat einen Fall./er|*findet|>am Tatort|einen Knopf/Er befragt den Koch./er|*löst|>nach zwei Tagen|das Rätsel`]
const ANFANG_HINWEISE: Roh['hinweise'] = ['Welches Satzglied steht jetzt vorne? Was muss danach kommen?', 'Im Aussagesatz steht das Verb an zweiter Stelle. «Ich», «er», «sie» oder «wir» rückt dahinter.', 'Ein Beispiel: «Du badest am Nachmittag im See.» Anders begonnen: «Am Nachmittag badest du im See.»']
const worte = (s: Satz, folge: number[]) => folge.map((i) => s.teile[i])
/** Zuerst das neue erste Satzglied finden, dann das Verb an die zweite Stelle */
function anfangKarten(x: Satz, titel: string, kurz = false): ErkKarte[] {
  const f = folgen(x)[0], [v, verb, wer] = f, t = x.teile[v], vb = x.teile[verb], rest = x.teile[f[3]]
  const zweite = wahlKarte(titel || 'Der zweite Platz', `«${gross(t)}» kommt nach vorne. Was steht gleich danach?`, teileBild(x.teile, x.verb, { rahmen: [v] }, { folge: f, rahmen: [v], verb: true }), [vb, x.teile[wer], rest].sort(), vb, 'Was steht in einem Aussagesatz an zweiter Stelle?', `«${satzAus(worte(x, f))}.» Das Verb steht an zweiter Stelle, «${x.teile[wer]}» rückt dahinter.`)
  if (kurz) return [zweite]
  return [wahlKarte('Ein neuer Anfang', `Der Satz soll nicht mit «${gross(x.teile[wer])}» beginnen. Welche Wörter können zusammen nach vorne?`, teileBild(x.teile, x.verb, {}, { rahmen: [v] }), [t, `${x.teile[wer]} ${vb}`, `${vb} ${t}`].sort(), t, 'Vor dem Verb steht genau ein Satzglied, ohne das Verb.', `«${gross(t)}» ist ein Satzglied. Es kann vorne stehen.`), zweite]
}
const umstellung = (x: Satz) => { const alle = folgen(x), texte = alle.map((g) => worte(x, g.slice(1)).join(' ')); return { texte, u: { vorn: gross(x.teile[x.vorne]), verb: x.teile[x.verb[0]], schluss: x.teile[x.verb[1]] } } }
const anfang = (s: Schwierigkeit): Roh[] => zeilen(ANFANG[s - 1]).map((r): Roh => {
  const [erst, a, mitte, b] = r.split('/'), x = liesSatz(a), ich = gross(x.teile[0]), f = folgen(x)[0], gut = `${satzAus(worte(x, f))}.`
  if (s === 1) {
    const [wer, verb, vorne, rest] = x.teile
    return {
      art: 'f1', frage: `«${erst} ${x.text}» Der zweite Satz soll nicht wieder mit «${ich}» beginnen. Welcher Satz ist richtig?`, weg: `«${gut}» Das Verb steht an zweiter Stelle.`,
      wahl: [{ text: gut, feedback: '' }, { text: `${satzAus([vorne, wer, verb, rest])}.`, feedback: 'Das Verb steht im Aussagesatz an zweiter Stelle. An welcher Stelle steht es hier?' }, { text: `${satzAus([vorne, rest, verb, wer])}.`, feedback: `Vor dem Verb «${verb}» stehen hier zwei Satzglieder. Wie viele dürfen es sein?` }, { text: `${satzAus([wer, verb, rest, vorne])}.`, feedback: `Dieser Satz beginnt wieder mit «${ich}».` }],
      hinweise: ANFANG_HINWEISE, schritte: () => anfangKarten(x, ''),
    }
  }
  const eins = umstellung(x), leer = { art: 'sFall', ohneGrund: true } as const
  if (s === 2) return {
    art: 'f2', frage: `«${erst} ${x.text}» Beginne den zweiten Satz mit «${eins.u.vorn}».`, weg: `«${erst} ${gut}» Jetzt beginnen nicht beide Sätze gleich.`,
    spiel: { ...leer, satz: `${eins.u.vorn}\n□`, grund: [''], richtig: [eins.texte[0]], mehr: [eins.texte.slice(1)], umstellen: eins.u }, hinweise: ANFANG_HINWEISE, schritte: () => anfangKarten(x, ''),
  }
  const y = liesSatz(b), zwei = umstellung(y)
  return {
    art: 'f3', frage: `«${erst} ${x.text} ${mitte} ${y.text}» Zu viele Sätze beginnen mit «${ich}». Stelle zwei davon um.`, weg: `Jetzt klingt es besser: «${erst} ${gut} ${mitte} ${satzAus(worte(y, folgen(y)[0]))}.»`,
    spiel: { ...leer, satz: `${eins.u.vorn} □. ${zwei.u.vorn} □.`, grund: ['', ''], richtig: [eins.texte[0], zwei.texte[0]], mehr: [eins.texte.slice(1), zwei.texte.slice(1)], umstellen: eins.u, zweite: zwei.u },
    hinweise: ANFANG_HINWEISE, schritte: () => [...anfangKarten(x, ''), ...anfangKarten(y, 'Der andere Satz', true)],
  }
})

/* ---------- 4. Ausbauen und kürzen ---------- */
/** Begleiter | Nomen | Verb | Attribut | Adverbiale | passt nicht zum Verb | falsche Endung */
const AUSBAUEN = `
der|Hund|bellt|alte|vor dem Haus|den Knochen|alten
die|Katze|schläft|müde|auf dem Sofa|die Maus|müden
das|Kind|lacht|kleine|in der Pause|den Lehrer|kleines
ein|Vogel|zwitschert|bunter|im Baum|den Wurm|bunte
ein|Pferd|galoppiert|weisses|am Strand|den Reiter|weisse
der|Bär|brummt|hungrige|in der Höhle|den Honig|hungriger
das|Baby|weint|müde|jede Nacht|die Milch|müdes
die|Sängerin|steht|berühmte|auf der Bühne|das Lied|berühmten
ein|Zug|kommt|langer|um sechs Uhr|den Koffer|lange
das|Boot|schwimmt|rote|auf dem See|den Fischer|rotes
der|Clown|stolpert|lustige|im Zirkus|die Nase|lustigen
ein|Frosch|quakt|grüner|am Teich|die Fliege|grüne
die|Kerze|flackert|kleine|am Fenster|das Zimmer|kleinen
das|Gespenst|spukt|weisse|um Mitternacht|den Schlüssel|weisses
der|Wecker|klingelt|neue|um sieben Uhr|das Kind|neuen
ein|Stern|funkelt|heller|am Himmel|den Mond|helle
die|Grossmutter|sitzt|freundliche|im Garten|die Blume|freundlichen
der|Schnee|glitzert|frische|in der Sonne|den Berg|frischen
das|Flugzeug|landet|grosse|in Genf|den Flughafen|grosses
ein|Mädchen|tanzt|fröhliches|auf dem Platz|die Musik|fröhliche
der|Räuber|flieht|schlaue|in den Wald|das Geld|schlauen
die|Schlange|liegt|giftige|unter einem Stein|die Ratte|giftigen
ein|Kind|niest|krankes|im Wartezimmer|den Arzt|kranke
die|Spinne|wohnt|dicke|im Keller|das Netz|dicken`
/** Weglassen kann man hier genau die Adverbiale. Die Verben brauchen ihr Objekt unbedingt */
const KUERZEN = `
@zgestern|*reparierte|<mein Bruder|@llange|+sein Velo
<der Hund|*vergräbt|@oim Garten|@aheimlich|+einen Knochen
@zletzte Nacht|*weckte|<der Donner|@aplötzlich|+das Baby
<die Detektivin|*verfolgt|@oim Park|@aleise|+den Dieb
@zam Morgen|*holt|<der Bäcker|@apünktlich|+das Mehl
@oim Wald|*entdeckt|<Tim|@zam Abend|+ein Reh
<Nina|*braucht|@zjeden Winter|@oim Schnee|+ihre Handschuhe
@zam Sonntag|*begegnet|<Papa|@oim Dorf|~dem Lehrer
@gwegen des Regens|*verpasst|<die Klasse|@zheute|+den Zug
<der Löwe|*folgt|@oin der Steppe|@aleise|~dem Zebra
@zim Sommer|*überquert|<der Schwimmer|@amutig|+den See
<die Königin|*besitzt|@oin den Bergen|@lseit Jahren|+ein Schloss
@zum zehn Uhr|*betritt|<der Direktor|@aleise|+das Zimmer
@zam Schluss|*besiegt|<der Ritter|@amit grosser Mühe|+den Drachen
<das Mädchen|*versteckt|@zvor dem Fest|@ounter dem Bett|+das Geschenk
@oan der Kasse|*vermisst|<Oma|@zplötzlich|+ihre Tasche
<der Wächter|*bewacht|@zin der Nacht|@aaufmerksam|+das Tor
@zjeden Tag|*benutzt|<mein Vater|@oim Büro|+den Lift
<die Katze|*fängt|@oim Keller|@aschnell|+eine Maus
@zvor dem Spiel|*begrüsst|<die Trainerin|@afreundlich|+das Team
@zim Herbst|*bekommt|<die Schule|@gwegen der Kälte|+eine Heizung
@oauf dem Markt|*trifft|<Sara|@azufällig|+ihren Onkel
<der Kran|*hebt|@oam Hafen|@alangsam|+die Kiste
@zendlich|*findet|<Ben|@oim Auto|+seinen Schlüssel`
/** Nach «#» steht die Nummer des Satzglieds, das fehlt. Nach «/» stehen drei Karten, die den Satz nicht fertig machen */
const FEHLT = `
<der Pöstler|*bringt|~der Nachbarin|+ein Paket#3/heute/schnell/mit dem Velo
<das Velo|*gehört|~meinem Bruder#2/seit gestern/im Keller/wirklich
@zam Morgen|*weckt|<der Hahn|+den Bauern#2/früh/auf dem Hof/mit Lärm
<Mia|*kümmert sich|!sum den Garten#2/jeden Tag/gern/mit ihrem Opa
<der Zauberer|*zeigt|~dem Publikum|+einen Trick#3/langsam/am Abend/auf der Bühne
<der Hund|*folgt|~dem Jäger#2/leise/im Wald/jeden Tag
~dem Kind|*gefällt|<der Zirkus#2/sehr/am Samstag/in Basel
<der Teig|*besteht|!saus Mehl und Wasser#2/heute/im Topf/immer
<Papa|*holt|+den Schirm#2/schnell/im Keller/am Morgen
<das Mädchen|*ähnelt|~seiner Mutter#2/sehr/von weitem/schon lange
+den Dieb|*verfolgt|<ein Polizist#2/schnell/in der Nacht/mit dem Auto
<die Klasse|*verlässt sich|!aauf den Trainer#2/im Spiel/immer/am Samstag
<die Ärztin|*verbindet|+das Knie#2/sorgfältig/am Mittag/im Spital
<der Wanderer|*begegnet|~einem Bären#2/am Abend/im Wald/plötzlich
@oim Stall|*steht|<ein Esel#2/still/seit gestern/neben der Tür
<der Forscher|*beschäftigt sich|!smit alten Knochen#2/seit Jahren/im Labor/jede Nacht
<der Elefant|*trägt|+den König#2/langsam/durch die Stadt/am Fest
<Nico|*gibt|~dem Affen|+eine Nuss#2/im Zoo/am Montag/langsam
~meiner Tante|*gehört|<der Laden#2/seit Jahren/im Dorf/ganz allein
<Ali|*gewöhnt sich|!san die neue Schule#2/langsam/im Herbst/bald
<Oma|*besucht|+ihre Schwester#2/oft/in Bern/am Sonntag
<der Detektiv|*findet|+den Schmuck#2/plötzlich/im Keller/nach langer Suche
+das Tor|*bewacht|<ein Riese#2/immer/vor der Burg/mit einem Stock
<Nora|*leiht|~ihrem Nachbarn|+eine Leiter#3/gern/am Mittag/für einen Tag`
const KURZ_HINWEISE: Roh['hinweise'] = ['Lies den Satz laut, einmal mit und einmal ohne die Wörter. Ist er noch vollständig?', 'Beginne mit dem Prädikat. Welche Satzglieder braucht dieses Verb unbedingt?', 'Ein Beispiel: «Am Abend füttert Tante Ida leise die Ziege.» Kurz: «Tante Ida füttert die Ziege.»']
const AUSBAU_HINWEISE: Roh['hinweise'] = ['Lies den Satz laut und setze jede Karte ein.', 'Ein Attribut steht hier zwischen dem Begleiter und dem Nomen. Ein Adverbiale sagt, wann, wo oder wohin.', 'Ein Beispiel: «Der □ Ofen raucht □.» Ausgebaut: «Der heisse Ofen raucht am Morgen.»']
/** Die Karten liegen bei jeder Aufgabe anders */
const lage = (i: number, n: number) => { const l = Array.from({ length: n }, (_, k) => k), r = 1 + (i % (n - 1)), g = [...l.slice(r), ...l.slice(0, r)]; return i % 2 ? [g[1], g[0], ...g.slice(2)] : g }
function kuerzen(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(AUSBAUEN).map((r, i): Roh => {
    const [art, nom, verb, attr, adv, akk, falsch] = r.split('|'), alle = [attr, adv, akk, falsch], g = lage(i, 4), karten = g.map((k) => alle[k]), teile = [art, attr, nom, verb, adv], platz: Namen = { 1: ATTR, 4: ADV }, text = satzAus(teile)
    const fallen: Record<string, string> = { [akk]: `Lies laut: «… ${verb} ${akk}.» Passt das zu diesem Verb?`, [falsch]: `Lies laut: «${art} ${falsch} ${nom}». Passt die Endung?` }
    return {
      art: 'k1', frage: 'Baue den Satz aus. Setze ein Attribut und ein Adverbiale ein. Zwei Karten bleiben übrig.', weg: `«${text}.» «${attr}» ist das Attribut, «${adv}» ist das Adverbiale.`,
      spiel: { art: 'sPlan', plan: [0, 0], arten: [0, 0, 0, 0], karten, loesungen: [[g.indexOf(0), g.indexOf(1)]], satz: `${gross(art)} □ ${nom} ${verb} □.`, fallen: karten.map((k) => fallen[k] ?? ''), feldTipps: [`Hier steht «■» vor «${nom}». Lies laut. Beschreibt es das Nomen?`, `Hier steht «■» hinter «${verb}». Lies laut. Sagt es, wann, wo oder wohin?`] },
      hinweise: AUSBAU_HINWEISE,
      schritte: () => [
        wahlKarte('Das Attribut', `«${gross(art)} … ${nom}»: Welche Form passt?`, teileBild(teile, [3], { folge: [0, 2, 3] }, { folge: [0, 1, 2, 3], namen: { 1: ATTR }, bogen: [[1, 2]] }, platz), [attr, falsch].sort(), attr, 'Sprich beide Formen laut mit dem Nomen zusammen.', `«${gross(art)} ${attr} ${nom}»: Das Attribut beschreibt das Nomen genauer.`),
        wahlKarte('Das Adverbiale', `Was passt hinter «${verb}»?`, teileBild(teile, [3], { folge: [0, 1, 2, 3], namen: { 1: ATTR }, bogen: [[1, 2]] }, { namen: platz, bogen: [[1, 2]] }, platz), [adv, akk].sort(), adv, 'Gesucht ist, wann, wo oder wohin.', `«${text}.» Der Satz ist jetzt genauer.`),
      ],
    }
  })
  if (s === 2) return zeilen(KUERZEN).map(liesSatz).map((x): Roh => {
    const o = x.akk >= 0 ? x.akk : x.dat, v = x.verb[0], weg = x.glieder.filter((i) => x.adv[i]), kern = [x.subjekt, v, o], S = x.teile[x.subjekt], V = x.teile[v], O = x.teile[o], kurz = `${satzAus(worte(x, kern))}.`
    const teil = x.teile.flatMap((t, i) => t.split(' ').map(() => i)), woerter = x.text.split(' ')
    const fallen = teil.map((i) => (i === v ? `«${V}» ist das Prädikat. Kann ein Satz ohne Prädikat stehen?` : i === x.subjekt ? `Ohne «${S}» fragt man sofort: «${frage(x, i, undefined, true)}»` : i === o ? `Ohne «${O}» fragt man sofort: «${frage(x, o, undefined, true)}»` : ''))
    const namen: Namen = { [v]: PRAED, [x.subjekt]: SUBJ, [o]: farbe(x, o) }
    return {
      art: 'k2', frage: 'Kürze den Satz so weit wie möglich. Tippe alle Satzglieder an, die du weglassen kannst.', weg: `Kurz heisst der Satz: «${kurz}» Mehr braucht das Verb nicht.`,
      spiel: { art: 'sSatz', woerter, richtig: teil.map((i) => (weg.includes(i) ? '4' : '')), farben: [4], teile: teil.map((i) => x.teile[i]), fallen, fehlt: 'Bis hier stimmt es. Der Satz geht noch kürzer.' },
      hinweise: KURZ_HINWEISE,
      schritte: () => [
        wahlKarte('Was muss bleiben?', `Was braucht «${V}» ausser dem Subjekt unbedingt?`, teileBild(x.teile, x.verb, { namen: { [v]: PRAED, [x.subjekt]: SUBJ } }, { namen }, namen), [O, ...weg.map((i) => x.teile[i])].sort(), O, 'Lass jedes Satzglied einmal weg und lies laut. Wo fehlt etwas Wichtiges?', `«${frage(x, o, undefined, true)}» «${gross(O)}.» Das muss bleiben.`),
        wahlKarte('Der kurze Satz', 'Welcher Satz ist kurz und trotzdem vollständig?', teileBild(x.teile, x.verb, { namen }, { folge: kern, namen }, namen), [kurz, `${gross(S)} ${V}.`, `${gross(S)} ${V} ${x.teile[weg.at(-1)!]}.`].sort(), kurz, 'Lies jeden Satz laut. Bei welchem fehlt nichts?', `«${kurz}» Subjekt, Prädikat und Objekt genügen.`),
      ],
    }
  })
  return zeilen(FEHLT).map((r, i): Roh => {
    const [roh, ...andere] = r.split('/'), x = liesSatz(roh), nr = Number(x.tipp), t = x.teile[nr], f = farbe(x, nr), wort = `${wortZu(x, nr)}?`, offen = frage(x, nr), NAMEN = [SUBJ, AKK, DAT, PRO], woerter = [t, ...andere], namen = NAMEN.map(name)
    const g = lage(i, 4), karten = [...g.map((k) => woerter[k]), ...namen], ohne = nr === x.teile.length - 1 ? [...x.teile.slice(0, nr), '□'] : x.teile.map((y, k) => (k === nr ? '□' : y)), folge = x.teile.map((_, k) => k).filter((k) => k !== nr), v = x.verb[0], verbFarbe: Namen = { [v]: PRAED }, platz: Namen = { [v]: PRAED, [nr]: f }
    const fragen = [offen, ...['Wann', 'Wo'].map((w) => frage(x, nr, w))]
    return {
      art: 'k3', frage: 'Dem Satz fehlt etwas, das er unbedingt braucht. Lege die passende Karte hinein und dazu den Namen dieses Satzglieds.', weg: `«${offen}» «${gross(t)}.» Das ist ${dasIst(f)}.`,
      spiel: {
        art: 'sPlan', plan: [0, 0], arten: karten.map(() => 0), karten, loesungen: [[g.indexOf(0), 4 + NAMEN.indexOf(f)]], satz: `${satzAus(ohne)}. Satzglied: □`,
        fallen: karten.map((k, n) => (n > 3 ? (k === name(f) ? '' : `Du fragst hier mit «${wort}». Passt diese Frage zum ${k}?`) : k === t ? '' : `Setze «${k}» ein und lies laut. Eine Frage bleibt offen: «${offen}»`)),
        feldTipps: ['In den Satz gehören die fehlenden Wörter, nicht der Name.', 'In die zweite Lücke gehört der Name eines Satzglieds.'],
      },
      hinweise: KURZ_HINWEISE,
      schritte: () => [
        wahlKarte('Was fehlt?', `Welche Frage musst du beantworten, damit der Satz fertig ist?`, teileBild(x.teile, x.verb, { folge }, { folge, namen: verbFarbe }, platz), fragen.sort(), offen, `Was gehört unbedingt zu «${x.teile[v]}»?`, `«${offen}» Ohne Antwort ist der Satz nicht fertig.`),
        wahlKarte('Die Antwort', `«${offen}» Welche Karte ist die Antwort?`, teileBild(x.teile, x.verb, { folge, namen: verbFarbe }, { namen: verbFarbe, rahmen: [nr] }, platz), [t, ...andere.slice(0, 2)].sort(), t, FRAGE_TIPP, `«${x.text}» Jetzt ist der Satz vollständig.`),
        wahlKarte('Der Name', `Du fragst mit «${wort}». Welches Satzglied ist «${t}»?`, teileBild(x.teile, x.verb, { namen: verbFarbe, rahmen: [nr] }, { namen: platz }, platz), [f, ...NAMEN.filter((y) => y !== f)].slice(0, 3).sort().map(trennbar), trennbar(f), 'Zu welchem Satzglied gehört diese Frage?', `«${gross(t)}» ist ${dasIst(f)}.`),
      ],
    }
  })
}

export const ERZEUGER7: Record<string, (s: Schwierigkeit) => Roh[]> = { 'satzglieder7-attribut': attribut, 'satzglieder7-antippen': antippen, 'satzglieder7-anfang': anfang, 'satzglieder7-kuerzen': kuerzen }
export const NAMEN7: Record<string, string> = { 'satzglieder7-attribut': 'Attribut oder Satzglied?', 'satzglieder7-antippen': 'Attribute antippen', 'satzglieder7-anfang': 'Satzanfänge abwechseln', 'satzglieder7-kuerzen': 'Ausbauen und kürzen' }
