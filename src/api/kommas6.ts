/* Deutsch, Thema «Kommasetzung» (d7), Level 6: Einschübe und Zusätze abtrennen.
   Die Sätze stehen hier mit allen Kommas: <Nomen>, [Einschub oder Zusatz zu diesem Nomen]. {…} gehört ohne Komma zum Satz. */
import type { Schwierigkeit } from './types'
import type { ErkKarte, ReihenStand } from './erklaerungKarte'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { liesStellen, setze, stellenSpiel, type Rufsatz } from './kommas3'
import { aufschreiben } from './kommas4'

type Art = 'Einschub' | 'Zusatz' | 'Rest'
/** stellen: nur die Einschübe oder Zusätze. nomen: das Wort davor, das jeder genauer erklärt */
type Satz = Rufsatz<Art> & { art: Art; nomen: { t: string; bis: number }[] }
function lies(t: string, art: Art = 'Einschub'): Satz {
  const s = liesStellen<Art | 'Nomen'>(t, { '<': 'Nomen', '[': art, '{': 'Rest' }), stellen = s.stellen.filter((x): x is Rufsatz<Art>['stellen'][number] => x.art !== 'Nomen')
  const w = s.w.map((x) => { const st = s.stellen[x.g], nr = stellen.findIndex((y) => y === st); return { ...x, g: nr, r: nr, binde: st?.art === 'Nomen' } })
  return { ...s, w, stellen, art: stellen[0].art, nomen: s.stellen.filter((x) => x.art === 'Nomen') }
}
const liesZusatz = (t: string) => lies(t, 'Zusatz')
/** Die Wörter, die einen Zusatz einleiten */
const einleitung = (t: string) => t.match(/^(vor allem|zum Beispiel|und zwar|nämlich|besonders)(?= )/)![0]
const imSatz = (s: Satz, r = 0) => s.stellen[r].bis < s.w.length - 1
const stueck = (s: Satz, von: number, bis: number) => s.w.slice(von, bis).map((x) => x.t).join(' ')
const gemischt = (l: string[], n: number) => { const ab = n % l.length; return [...l.slice(ab), ...l.slice(0, ab)] }

/** Tipp, wenn nach diesem Wort kein Komma hingehört */
function tipp(s: Satz, k: number): string {
  const x = s.w[k], n = s.w[k + 1]
  if (!n || s.kommas.includes(k)) return ''
  if (!s.kommas.length) return `Lies den Satz mit «${x.t}» nochmals. Könnte man hier einen Teil weglassen, und der Satz wäre noch ganz?`
  if (x.g >= 0 && x.g === n.g) return `Nach «${x.t}» geht der ${s.art} noch weiter. Er gehört zusammen.`
  return `Nach «${x.t}» braucht es kein Komma. Welcher Teil erklärt etwas genauer und lässt sich weglassen?`
}
const spiel = (l: Satz[]) => stellenSpiel(l, tipp as (s: Rufsatz<Art>, k: number) => string)
const weg = (s: Satz) => (s.kommas.length ? s.stellen.map((x, r) => `Der ${s.art} «${x.t}» wird mit ${imSatz(s, r) ? 'zwei Kommas' : 'einem Komma'} abgetrennt.`).join(' ') : `«${s.stellen[0].t}» lässt sich nicht weglassen. Darum steht kein Komma.`)
const setzen = (art: string, x: Satz, hinweise: Roh['hinweise']): Roh => ({
  art, frage: ['', 'Setze das fehlende Komma.', 'Setze die zwei fehlenden Kommas.', 'Setze die drei fehlenden Kommas.', 'Setze die vier fehlenden Kommas.'][x.kommas.length], weg: weg(x), spiel: spiel([x]), hinweise, schritte: () => abtrennen(x),
})

/* ---------- Erklärungen ---------- */
const LEER: ReihenStand = { reihen: [], binde: [], kommas: [] }
const bildVon = (s: Satz) => (vor: ReihenStand, nach: ReihenStand): ErkKarte['bild'] => ({ art: 'aufzaehlung', name: s.art === 'Rest' ? '' : s.stellen.map(() => s.art), ende: s.ende, woerter: s.w, vor, nach })
/** Die Wörter aus dem Rest des Satzes, die längsten zuerst */
const lange = (s: Satz) => s.w.filter((x) => x.g < 0 && !x.binde).map((x) => x.t).sort((a, b) => b.length - a.length)
/** Zwei andere Stücke des Satzes, die sicher nicht der Einschub sind */
function andere(s: Satz, r: number): string[] {
  const st = s.stellen[r], vor = s.nomen[r].bis - s.nomen[r].t.split(' ').length + 1, nach = s.stellen[r + 1] ? s.nomen[r + 1].bis - s.nomen[r + 1].t.split(' ').length + 1 : s.w.length
  const rest = lange(s)
  return [...new Set([...(r ? [s.stellen[r - 1].t] : []), stueck(s, st.bis + 1, nach), stueck(s, r ? s.stellen[r - 1].bis + 1 : 0, vor), ...rest, ...s.nomen.filter((_, k) => k !== r).map((x) => x.t)])].filter((x) => x && x !== st.t).slice(0, 2)
}
/** Wo steht das Komma? */
function kommaKarte(s: Satz, r: number, vor: ReihenStand, nach: ReihenStand): ErkKarte {
  const st = s.stellen[r], zwei = imSatz(s, r), da = `vor «${s.w[st.von].t}»`
  return wahlKarte(zwei ? 'Die Kommas' : 'Das Komma', zwei ? `Wo braucht der ${s.art} ein Komma?` : 'Wo gehört das Komma hin?', bildVon(s)(vor, nach), zwei ? ['nur davor', 'nur danach', 'davor und danach'] : gemischt([da, `vor «${s.w[st.von + 1].t}»`, 'nirgends'], s.w.length), zwei ? 'davor und danach' : da, 'Das Komma trennt den Rahmen vom Rest des Satzes.', zwei ? 'Der Satz geht danach weiter. Darum braucht es zwei Kommas.' : `Das Komma trennt den ${s.art} vom Rest.`)
}
/** Jeden Einschub oder Zusatz suchen und einrahmen, dann die Kommas setzen */
function abtrennen(s: Satz): ErkKarte[] {
  if (!s.kommas.length) {
    const wort = einleitung(s.stellen[0].t)
    return [wahlKarte('Ohne Komma', `Braucht es hier bei «${wort}» ein Komma?`, bildVon(s)(LEER, { ...LEER, reihen: [0], ganz: true }), [`Ja, vor «${wort}»`, `Ja, nach «${wort}»`, 'Nein'], 'Nein', `Lies den Satz ohne «${s.stellen[0].t}». Ist er dann noch ganz?`, `Ohne «${s.stellen[0].t}» ist der Satz nicht ganz. Es ist kein Zusatz.`)]
  }
  let stand = LEER
  return s.stellen.flatMap((st, r): ErkKarte[] => {
    const bild = bildVon(s), nomen: ReihenStand = { ...stand, binde: [...stand.binde, r] }, rahmen: ReihenStand = { ...(s.art === 'Zusatz' ? stand : nomen), reihen: [...stand.reihen, r] }, beides: ReihenStand = { ...nomen, reihen: rahmen.reihen }
    const fertig: ReihenStand = { ...beides, kommas: s.kommas.filter((k) => k <= st.bis) }, vor = stand
    stand = fertig
    if (s.art === 'Zusatz') {
      const wort = einleitung(st.t), rest = lange(s), nach = stueck(s, st.von + wort.split(' ').length, st.bis + 1)
      return [
        wahlKarte('Der Zusatz', 'Womit beginnt der Zusatz?', bild(vor, rahmen), gemischt([wort, rest[0], rest[1]], s.w.length), wort, 'Welche Wörter kündigen an, dass gleich etwas genauer erklärt wird?', `«${st.t}» ist der Zusatz.`),
        wahlKarte('Was ist gemeint?', `Was erklärt «${st.t}» genauer?`, bild(rahmen, beides), gemischt([s.nomen[r].t, rest[0], rest.find((x) => x !== rest[0] && x !== s.nomen[r].t)!], s.w.length + 1), s.nomen[r].t, `Wozu gehört «${nach}»? Schau auf die Wörter vor dem Rahmen.`, `Der Zusatz steht direkt nach «${s.nomen[r].t}».`),
        kommaKarte(s, r, beides, fertig),
      ]
    }
    return [
      wahlKarte('Der Einschub', `Welcher Teil erklärt «${s.nomen[r].t}» genauer?`, bild(vor, beides), gemischt([st.t, ...andere(s, r)], s.w.length + r), st.t, `Welche Wörter sagen mehr über «${s.nomen[r].t}»?`, `«${st.t}» ist der Einschub.`),
      kommaKarte(s, r, beides, fertig),
    ]
  })
}
/** Den Einschub suchen und dann weglassen: Der Rest ist ein ganzer Satz */
function weglassen(s: Satz): ErkKarte[] {
  const da: ReihenStand = { ...LEER, kommas: s.kommas }, rahmen: ReihenStand = { ...da, binde: [0], reihen: [0] }, st = s.stellen[0], ohne = ohneEinschub(s), nurNomen = `${s.nomen[0].t}, ${st.t}.`
  return [
    wahlKarte('Der Einschub', `Welcher Teil erklärt «${s.nomen[0].t}» genauer?`, bildVon(s)(da, rahmen), gemischt([st.t, ...andere(s, 0)], s.w.length), st.t, `Welche Wörter sagen mehr über «${s.nomen[0].t}»?`, `«${st.t}» ist der Einschub. Kommas trennen ihn ab.`),
    wahlKarte('Die Probe', 'Wie heisst der Satz ohne den Einschub?', bildVon(s)(rahmen, { ...LEER, binde: [0], ohne: true }), gemischt([ohne, gross(nurNomen), s.text], s.w.length + 1), ohne, 'Lass nur die Wörter im Rahmen weg. Alles andere bleibt.', 'Der Satz ist auch ohne den Einschub ganz.'),
  ]
}
/** Der Satz ohne den Einschub */
const ohneEinschub = (s: Satz) => `${s.w.filter((x) => x.g < 0).map((x) => x.t).join(' ')}${s.ende}`

/* ---------- 1. Den Einschub finden ---------- */
const ANTIPPEN = zeilen(`
<Frau Keller>, [unsere Lehrerin], trägt heute einen Hut.
Im Garten schläft <Rex>, [unser alter Hund].
<Tim>, [mein kleiner Bruder], sammelt Steine.
Wir fahren zu <Eva>, [meiner Tante].
<Der Säntis>, [ein hoher Berg], ist im Winter weiss.
Neben mir sitzt <Ali>, [mein bester Freund].
<Herr Frei>, [der Hauswart], repariert das Tor.
Am Abend kommt <Lea>, [die Schwester von Tim].
<Der Rhein>, [ein langer Fluss], fliesst durch Basel.
Alle mögen <Frau Roth>, [die neue Trainerin].
<Mimi>, [die Katze von Oma], frisst nur Fisch.
Auf der Bühne steht <Nico>, [ein junger Zauberer].
<Die Geige>, [ein altes Instrument], klingt wunderbar.
Gewonnen hat <Sara>, [die jüngste Läuferin].
<Herr Meier>, [unser Nachbar], züchtet Bienen.
Im Tor steht <Noah>, [der grösste Spieler].
<Die Giraffe>, [ein Tier mit langem Hals], frisst Blätter.
Das Rezept ist von <Oma>, [einer guten Köchin].
<Jan>, [ein mutiger Junge], springt ins Wasser.
Dort wohnt <Frau Berger>, [die Ärztin].
<Der Löwenzahn>, [eine gelbe Blume], wächst überall.
Wir warten auf <Ben>, [den Fahrer].
<Emma>, [meine Cousine], lernt Chinesisch.
Zuletzt spricht <Herr Vogt>, [der Direktor].`).map((t) => lies(t))
/** Nach dem Strich steht das Satzende, das man auch weglassen könnte */
const WEGLASSEN = zeilen(`
<Rex>, [unser Hund], bellt| in der Nacht.
<Frau Keller>, [unsere Lehrerin], lacht| über den Witz.
<Tim>, [mein Bruder], schläft| auf dem Sofa.
<Nina>, [eine gute Sängerin], übt| jeden Tag.
<Herr Frei>, [der Hauswart], arbeitet| im Keller.
<Mimi>, [die Katze], frisst| in der Küche.
<Ali>, [mein Freund], wartet| vor dem Kino.
<Opa>, [ein alter Seemann], erzählt| von seinen Reisen.
<Lara>, [die Torhüterin], jubelt| nach dem Spiel.
<Das Matterhorn>, [ein steiler Berg], leuchtet| am Morgen.
<Eva>, [meine Tante], singt| unter der Dusche.
<Herr Meier>, [der Koch], schwitzt| am heissen Herd.
<Emma>, [die schnellste Läuferin], trainiert| im Wald.
<Der Igel>, [ein stacheliges Tier], schläft| im Winter.
<Noah>, [ein neuer Schüler], schweigt| in der Pause.
<Frau Roth>, [die Pilotin], startet| in zehn Minuten.
<Jan>, [der Clown], stolpert| über seine Schuhe.
<Der Delfin>, [ein kluges Tier], springt| aus dem Wasser.
<Sara>, [meine Schwester], liest| im Bett.
<Die Eiche>, [ein grosser Baum], wächst| neben der Schule.
<Ben>, [der Gärtner], pfeift| bei der Arbeit.
<Oma>, [eine lustige Frau], tanzt| am Fest.
<Der Zirkus>, [eine grosse Familie], reist| durch das ganze Land.
<Luca>, [der Kapitän], ruft| laut über den Platz.`)
/** Mit * sind andere Stellen markiert, an denen der Einschub nicht passt */
const EINFUEGEN = zeilen(`
Am Montag* zeigt Lea* ihrer Tante* <den Gorilla>, [einen riesigen Affen].
Am Abend* kocht <Papa>, [ein guter Koch], eine Suppe* für den Hund*.
Im Zoo* füttert Tim* <die Giraffe>, [ein Tier mit langem Hals], mit einem Apfel*.
In den Ferien* liest <Mia>, [eine fleissige Schülerin], ein Buch* über den Mond*.
Auf dem Markt* kauft Opa* <Mangos>, [süsse Früchte], für seine Suppe*.
Nach der Pause* erklärt <Frau Keller>, [unsere Lehrerin], die Regel* an der Tafel*.
Im Sommer* badet Ben* mit Rex* <im Bodensee>, [einem grossen See].
Am Bahnhof* trifft Nina* <Herrn Frei>, [den Hauswart], mit seinem Koffer*.
In der Nacht* hört Ali* vor dem Haus* <eine Eule>, [einen Vogel mit grossen Augen].
Mit dem Fernrohr* betrachtet Sara* vom Dach* aus <den Mars>, [einen roten Planeten].
Im Stall* gibt <Jan>, [ein junger Bauer], den Kühen* frisches Heu*.
Auf der Bühne* spielt Emma* mit einer Freundin* <Geige>, [ein Instrument mit vier Saiten].
Am Sonntag* besteigt Noah* mit seinem Vater* <den Säntis>, [einen hohen Berg].
Im Garten* pflanzt <Oma>, [eine geduldige Gärtnerin], Tomaten* neben das Haus*.
Zum Geburtstag* bekommt Lara* von Papa* <ein Kajak>, [ein schmales Boot].
Vor dem Spiel* gibt <Herr Vogt>, [unser Trainer], den Kindern* einen Ball*.
Im Museum* fotografiert Tim* neben der Tür* <ein Mammut>, [ein Tier aus der Eiszeit].
Nach dem Essen* erzählt <Tante Eva>, [die Schwester von Papa], im Garten* einen Witz*.
Mit einem Netz* fängt Luca* im Bach* <eine Forelle>, [einen Fisch mit Punkten].
Am Dienstag* besucht Lea* mit der Klasse* <Zürich>, [die grösste Stadt der Schweiz].
Im Winter* hilft <Nico>, [ein starker Junge], den Nachbarn* beim Schaufeln*.
Auf dem Teller* findet Mia* unter dem Salat* <eine Olive>, [eine salzige Frucht].
Am Computer* schreibt <Frau Berger>, [die Ärztin], ein Rezept* für den Husten*.
Aus dem Fluss* zieht Opa* mit einem Seil* <ein Velo>, [ein rostiges Fahrzeug].`)
const FINDEN_HINWEISE: Roh['hinweise'] = ['Welche Wörter erklären etwas im Satz genauer?', 'Ein Einschub steht direkt nach dem Wort, das er erklärt. Lässt man ihn weg, bleibt ein ganzer Satz.', 'Ein Beispiel: «Ida, meine Nachbarin, singt.» Ohne den Einschub heisst es: «Ida singt.»']
function finden(s: Schwierigkeit): Roh[] {
  if (s === 1) return ANTIPPEN.map((x): Roh => {
    const st = x.stellen[0], text = x.text.split(' ')
    return {
      art: 'f1', frage: 'Ein Einschub erklärt genauer, wer oder was gemeint ist. Tippe alle Wörter des Einschubs an.', weg: `Der Einschub «${st.t}» erklärt «${x.nomen[0].t}» genauer. Kommas trennen ihn ab.`, hinweise: FINDEN_HINWEISE, schritte: () => weglassen(x),
      spiel: {
        art: 'sSatz', woerter: text, farben: [4], richtig: x.w.map((w) => (w.g === 0 ? '4' : '')), teile: x.w.map((w) => (w.g === 0 ? st.t : w.binde ? x.nomen[0].t : w.t)), fehlt: 'Welche Wörter erklären etwas genauer?',
        fallen: x.w.map((w) => (w.g === 0 ? '' : w.binde ? `«${x.nomen[0].t}» kannst du nicht weglassen. Welche Wörter erklären genauer, wer oder was das ist?` : `«${w.t}» gehört zum Hauptsatz. Welche Wörter erklären etwas genauer?`)),
      },
    }
  })
  if (s === 2) return WEGLASSEN.map((t): Roh => {
    const x = lies(t.replace('|', '')), kurz = lies(`${t.split('|')[0]}.`), ende = t.split('|')[1].slice(1, -1), st = x.stellen[0], nomen = x.nomen[0].t
    return {
      art: 'f2', frage: `«${x.text}» Wie heisst der Satz ohne den Einschub?`, weg: `Der Einschub ist «${st.t}». Ohne ihn bleibt ein ganzer Satz.`, hinweise: FINDEN_HINWEISE, schritte: () => weglassen(x),
      wahl: [
        { text: ohneEinschub(x), feedback: '' },
        { text: `${gross(st.t)} ${stueck(x, st.bis + 1, x.w.length)}.`, feedback: `Hier fehlt «${nomen}». Das ist nicht der Einschub. Welche Wörter erklären «${nomen}» genauer?` },
        { text: kurz.text, feedback: `Hier fehlt «${ende}». Steht der Einschub noch da?` },
        { text: `${nomen}, ${st.t}.`, feedback: 'Hier fehlt das Verb. Das ist kein ganzer Satz mehr.' },
      ],
    }
  })
  return EINFUEGEN.map((t): Roh => {
    const x = lies(t.replace(/\*/g, '')), st = x.stellen[0], woerter = x.w.filter((w) => w.g < 0), marken = t.replace(/, \[.*?\],?/, '').slice(0, -1).split(' ').flatMap((w, i) => (w.includes('*') ? [i] : []))
    const mit = (k: number) => `${woerter.map((w, i) => (i === k ? `${w.t}, ${st.t}${i < woerter.length - 1 ? ',' : ''}` : w.t)).join(' ')}${x.ende}`
    return {
      art: 'f3', frage: `«${ohneEinschub(x)}» Wo passt der Einschub «${st.t}»?`, weg: `«${st.t}» erklärt «${x.nomen[0].t}» genauer. Darum steht der Einschub direkt danach.`, hinweise: FINDEN_HINWEISE, schritte: () => einfuegen(x, marken.map((k) => woerter[k].t)),
      wahl: [{ text: x.text, feedback: '' }, ...marken.map((k) => ({ text: mit(k), feedback: `Hier erklärt der Einschub das Wort «${woerter[k].t}». Passt das zusammen?` }))],
    }
  })
}
/** Zuerst das passende Nomen suchen, dann gleitet der Einschub an seinen Platz */
function einfuegen(s: Satz, falsch: string[]): ErkKarte[] {
  const st = s.stellen[0], n = /^(Frau|Herrn?|Tante) /.test(s.nomen[0].t) ? s.nomen[0].t : s.nomen[0].t.split(' ').at(-1)!, leer: ReihenStand = { ...LEER, ohne: true }, da: ReihenStand = { ...leer, binde: [0] }, gut = `direkt nach «${n}»`
  return [
    wahlKarte('Was ist gemeint?', `Was erklärt «${st.t}» genauer?`, bildVon(s)(leer, da), gemischt([n, falsch[0], falsch[1]], s.w.length), n, 'Setze ein: «… ist …» oder «… sind …». Welches Wort passt zum Einschub?', `«${st.t}» erklärt «${n}».`),
    wahlKarte('Der Platz', 'Wo steht der Einschub?', bildVon(s)(da, { ...LEER, binde: [0], reihen: [0], kommas: s.kommas }), gemischt([gut, `direkt vor «${n}»`, `direkt nach «${falsch[0]}»`], s.w.length + 1), gut, 'Zuerst kommt das Wort, dann die Erklärung dazu.', `Er steht direkt nach dem Wort, das er erklärt. ${imSatz(s) ? 'Zwei Kommas trennen' : 'Ein Komma trennt'} ihn ab.`),
  ]
}

/* ---------- 2. Den Einschub abtrennen ---------- */
const TRENNEN = [`
Heute besucht uns <Eva>, [meine Tante].
Dort drüben steht <Herr Frei>, [der Hauswart].
Wir füttern <Mimi>, [die Katze von Oma].
Das Tor schoss <Lara>, [unsere beste Stürmerin].
Der Preis geht an <Noah>, [den jüngsten Teilnehmer].
Das Bild malte <Frau Roth>, [eine bekannte Künstlerin].
Ich teile das Zimmer mit <Tim>, [meinem Bruder].
Am Fenster sitzt <Opa>, [ein leidenschaftlicher Leser].
Wir wandern auf <den Säntis>, [einen hohen Berg].
Durch Bern fliesst <die Aare>, [ein kalter Fluss].
Den Kuchen backte <Ben>, [der Freund von Lea].
Alle rufen nach <Rex>, [unserem Hund].
Zum Frühstück gibt es <Zopf>, [ein weiches Brot].
Die Klasse schreibt an <Frau Keller>, [ihre Lehrerin].
Auf dem Ast sitzt <ein Specht>, [ein fleissiger Vogel].
Gestern traf ich <Nina>, [die Schwester von Ali].
Das Auto gehört <Herrn Meier>, [unserem Nachbarn].
Im Aquarium lebt <Bruno>, [ein bunter Fisch].
Mein Vorbild ist <Sara>, [eine mutige Kletterin].
Die Geschichte handelt von <Mila>, [einem wilden Mädchen].
Wir danken <Jan>, [dem Fotografen].
Auf dem Dach nistet <der Storch>, [ein grosser Vogel].
Am Telefon war <Emma>, [die Chefin].
Zum Schluss sang <Luca>, [ein Schüler aus der dritten Klasse].`, `
<Frau Keller>, [unsere Lehrerin], fährt Motorrad.
<Rex>, [der Hund von Tim], hat Angst vor Katzen.
<Lea>, [meine beste Freundin], zieht nach Genf.
<Der Rhein>, [ein breiter Fluss], führt viel Wasser.
<Herr Vogt>, [der Direktor], begrüsst die Eltern.
<Opa>, [ein grosser Bastler], baut mir ein Regal.
<Die Biene>, [ein nützliches Tier], sammelt Nektar.
<Nico>, [mein Cousin], arbeitet in einer Bäckerei.
<Frau Berger>, [die Ärztin], untersucht mein Knie.
<Zürich>, [die grösste Stadt der Schweiz], liegt an einem See.
<Ali>, [der Bruder von Nina], spielt Trompete.
<Die Ananas>, [eine süsse Frucht], hat eine harte Schale.
<Emma>, [ein stilles Mädchen], schreibt spannende Geschichten.
<Der Blauwal>, [das grösste Tier der Welt], atmet Luft.
<Sara>, [unsere Klassensprecherin], hat eine Idee.
<Herr Meier>, [ein freundlicher Nachbar], leiht uns die Leiter.
<Mimi>, [eine schwarze Katze], sitzt auf dem Dach.
<Ben>, [der Torhüter], hält den Ball.
<Der Gotthard>, [ein bekannter Pass], ist im Winter gesperrt.
<Tante Eva>, [die Schwester von Mama], bringt Geschenke mit.
<Jan>, [ein guter Schwimmer], rettet den Hund.
<Das Alphorn>, [ein langes Instrument], hört man weit.
<Mia>, [die Jüngste], darf zuerst wählen.
<Der Fuchs>, [ein schlaues Tier], schleicht um das Haus.`, `
<Frau Keller>, [unsere Lehrerin], grüsst <Herrn Frei>, [den Hauswart].
<Tim>, [mein Bruder], spielt mit <Rex>, [unserem Hund].
<Lea>, [meine Cousine], besucht <Opa>, [einen alten Seemann].
<Ali>, [der Torhüter], ärgert sich über <Ben>, [den Schiedsrichter].
<Mimi>, [die Katze], jagt <Pip>, [die kleine Maus].
<Nina>, [die Sängerin], übt mit <Jan>, [einem Pianisten].
<Emma>, [ein mutiges Mädchen], klettert auf <den Säntis>, [einen hohen Berg].
<Herr Vogt>, [der Direktor], dankt <Frau Roth>, [der Köchin].
<Sara>, [die Reporterin], befragt <Noah>, [den Sieger].
<Oma>, [eine gute Köchin], macht <Älplermagronen>, [ein Gericht mit Käse].
<Papa>, [ein grosser Fan], wartet auf <Lara>, [die Fussballerin].
<Nico>, [der Zauberer], verwandelt <Bruno>, [einen bunten Fisch].
<Frau Berger>, [die Ärztin], hilft <Luca>, [einem kranken Jungen].
<Der Fuchs>, [ein schlaues Tier], überlistet <den Raben>, [einen eitlen Vogel].
<Mia>, [unsere Nachbarin], reist nach <Bellinzona>, [einer Stadt mit drei Burgen].
<Jan>, [der Gärtner], pflanzt <Lavendel>, [eine Blume mit starkem Duft].
Heute sieht <Lea>, [die Forscherin], <einen Blauwal>, [das grösste Tier der Welt].
Gestern half <Tim>, [ein netter Junge], <Frau Meier>, [unserer Nachbarin], im Garten.
Morgen bringt <Ali>, [mein Freund], <Rex>, [unseren Hund], zum Tierarzt.
Im Theater spielt <Nina>, [meine Schwester], mit <Ben>, [ihrem Freund], ein Paar.
Am Montag fährt <Herr Frei>, [der Hauswart], mit <Emma>, [seiner Tochter], nach Basel.
<Opa>, [der Erfinder], zeigt <Sara>, [seiner Enkelin], eine Maschine.
<Frau Roth>, [die Trainerin], gibt <Noah>, [dem Kapitän], den Pokal.
<Lara>, [eine Detektivin], findet mit <Bello>, [ihrem Hund], den Dieb.`]
const TRENNEN_HINWEISE: Roh['hinweise'] = ['Welche Wörter erklären genauer, wer oder was gemeint ist?', 'Ein Einschub wird mit Kommas vom Satz abgetrennt. Steht er am Schluss, reicht ein Komma. Geht der Satz danach weiter, braucht es zwei.', 'Ein Beispiel: «Ida, meine Nachbarin, singt.» Aber: «Hier singt Ida, meine Nachbarin.»']
const trennen = (s: Schwierigkeit): Roh[] => zeilen(TRENNEN[s - 1]).map((t) => setzen(`t${s}`, lies(t), TRENNEN_HINWEISE))

/* ---------- 3. Zusätze abtrennen ---------- */
const ZUSATZ = [`
Lea mag alle <Früchte>, [vor allem Kirschen].
Tim sammelt viele <Dinge>, [zum Beispiel Muscheln].
Der Zug fährt <morgen>, [und zwar um acht Uhr].
Oma liebt ihre <Blumen>, [besonders die Rosen].
Mir fehlt nur noch <etwas>, [nämlich der Schlüssel].
Wir baden <oft>, [vor allem im Sommer].
Ali kennt viele <Tiere>, [zum Beispiel Luchse].
Papa arbeitet <am Samstag>, [und zwar den ganzen Tag].
Nina hört gern <Musik>, [besonders laute Lieder].
Ben hat <ein Ziel>, [nämlich den ersten Platz].
Die Suppe braucht <Gewürze>, [vor allem Salz].
Im Wald leben <Vögel>, [zum Beispiel Spechte].
Das Konzert ist <heute>, [und zwar am Nachmittag].
Sara fürchtet <Insekten>, [besonders Wespen].
Es gibt <eine Lösung>, [nämlich diesen Trick].
Opa erzählt <Geschichten>, [vor allem lustige].
Am Kiosk gibt es <Getränke>, [zum Beispiel Eistee].
Emma übt <jeden Tag>, [und zwar am Abend].
Der Hund frisst <alles>, [besonders Käse].
Jan nennt mir <den Grund>, [nämlich seine Angst].
Das Museum gefällt <allen>, [vor allem den Kindern].
Noah spielt <Instrumente>, [zum Beispiel Trommel].
Wir treffen uns <am Sonntag>, [und zwar um zwei Uhr].
Mia mag <Kuchen>, [besonders mit Schokolade].`, `
<Viele Kinder>, [vor allem die kleinen], fürchten den Donner.
<Einige Tiere>, [zum Beispiel Igel], schlafen im Winter.
<Morgen>, [und zwar um acht Uhr], beginnt die Prüfung.
<Süsses>, [besonders Schokolade], mag Tim sehr.
<Ein Kind>, [nämlich Lea], kannte die Antwort.
<Gemüse>, [vor allem Brokkoli], isst Ben nicht.
<Manche Sportarten>, [zum Beispiel Boxen], sind gefährlich.
<Heute>, [und zwar nach der Schule], gehen wir baden.
<Der Garten>, [besonders das Rosenbeet], sieht prächtig aus.
<Eine Person>, [nämlich der Hauswart], hat den Schlüssel.
<Die Eltern>, [vor allem Papa], waren sehr stolz.
<Einige Länder>, [zum Beispiel Island], haben Vulkane.
<Am Freitag>, [und zwar in der Pause], verkaufen wir Kuchen.
<Alte Filme>, [besonders die stummen], findet Nina lustig.
<Ein Fach>, [nämlich Turnen], gefällt Ali am besten.
<Im Winter>, [vor allem im Januar], ist es oft neblig.
<Manche Wörter>, [zum Beispiel Rhythmus], sind schwierig.
<Am Mittwoch>, [und zwar am Nachmittag], stand der Laden unter Wasser.
<Die Zuschauer>, [besonders die Fans], jubelten laut.
<Zwei Kinder>, [nämlich Sara und Jan], fehlen heute.
<Das Essen>, [vor allem der Nachtisch], schmeckte allen.
<Manche Menschen>, [zum Beispiel Piloten], brauchen gute Augen.
<Am Sonntag>, [und zwar am Morgen], schläft Opa lange.
<Der Schluss>, [besonders die letzte Seite], war spannend.`]
/** Hier lässt sich der Teil in der Klammer nicht weglassen: kein Komma */
const KEIN_ZUSATZ = zeilen(`
Tim hat {vor allem Hunger}.
Ein Hund braucht {zum Beispiel Wasser}.
Der Film war {besonders lustig}.
Ben ist {nämlich krank}.
Das Spiel ist {vor allem schwierig}.
Eine Strafe wäre {zum Beispiel Putzen}.
Die Suppe ist {besonders salzig}.
Lea hat {nämlich Geburtstag}.
Wir brauchen {vor allem Geduld}.
Ein guter Preis wäre {zum Beispiel ein Buch}.
Der Weg ist {besonders steil}.
Das Licht ist {nämlich kaputt}.
Papa braucht {vor allem Ruhe}.
Ein Ersatz wäre {zum Beispiel Honig}.
Die Katze ist {besonders scheu}.
Die Tür war {nämlich offen}.
Oma ist {vor allem müde}.
Ein Haustier wäre {zum Beispiel ein Hamster}.
Der Turm ist {besonders hoch}.
Nina hat {nämlich Fieber}.
Das Zelt ist {vor allem schwer}.
Eine Farbe wäre {zum Beispiel Blau}.
Das Eis ist {besonders dünn}.
Der Bus war {nämlich voll}.`).map((t) => lies(t))
const ZUSATZ_HINWEISE: Roh['hinweise'] = ['Suche Wörter wie «vor allem», «besonders», «zum Beispiel», «nämlich» oder «und zwar».', 'Ein Zusatz erklärt etwas genauer, das schon im Satz steht. Er wird mit Komma abgetrennt. Geht der Satz danach weiter, braucht es zwei.', 'Ein Beispiel: «Ida mag Tee, besonders grünen.» Aber: «Der Tee ist besonders heiss.» Hier steht kein Komma.']
function zusatz(s: Schwierigkeit): Roh[] {
  if (s < 3) return zeilen(ZUSATZ[s - 1]).map((t) => setzen(`z${s}`, liesZusatz(t), ZUSATZ_HINWEISE))
  const mit = ZUSATZ.map((l) => zeilen(l).map(liesZusatz))
  return KEIN_ZUSATZ.map((x, i): Roh => {
    const wort = einleitung(x.stellen[0].t), l = mit[Math.floor(i / 4) % 2].filter((y) => einleitung(y.stellen[0].t) === wort && !x.w.some((w) => /^(Tim|Lea|Ben|Papa|Oma|Nina)$/.test(w.t) && y.text.includes(w.t))), y = l[Math.floor(i / 4) % l.length], paar = i % 3 === 1 ? [x, y] : [y, x]
    return { art: 'z3', frage: `Einer der zwei Sätze braucht kein Komma. Setze im anderen Satz ${y.kommas.length > 1 ? 'die zwei fehlenden Kommas' : 'das fehlende Komma'}.`, weg: `So stimmt es: ${paar.map((z) => `«${z.text}»`).join(' ')}`, spiel: spiel(paar), hinweise: ZUSATZ_HINWEISE, schritte: () => [...abtrennen(y), ...abtrennen(x)] }
  })
}

/* ---------- 4. Sätze mit einem Zusatz schreiben ---------- */
const WAEHLEN = zeilen(`
Emma malt gern <Tiere>, [vor allem Pferde].
<Viele Pflanzen>, [zum Beispiel Kakteen], brauchen wenig Wasser.
Die Party beginnt <um sieben>, [und zwar pünktlich].
<Alle Gäste>, [besonders Oma], tanzten lange.
Im Rucksack fehlt <etwas Wichtiges>, [nämlich das Seil].
<Im Herbst>, [vor allem im November], wird es früh dunkel.
Jan kocht <einfache Gerichte>, [zum Beispiel Rösti].
<Nächste Woche>, [und zwar am Dienstag], kommt der Zahnarzt.
Noah lobt <das ganze Team>, [besonders den Torhüter].
<Ein Tier>, [nämlich der Gepard], läuft am schnellsten.
Mama trinkt viel <Tee>, [vor allem Pfefferminztee].
<Einige Vögel>, [zum Beispiel Störche], fliegen nach Afrika.
Der Unfall geschah <gestern>, [und zwar am Abend].
<Die Ferien>, [besonders die Tage am Meer], waren herrlich.
Ich habe nur <einen Wunsch>, [nämlich einen Hund].
<Die Kleinen>, [vor allem Mia], froren sehr.
Lara lernt <Sprachen>, [zum Beispiel Spanisch].
<Im Juli>, [und zwar am letzten Tag], gibt es ein Fest.
Der Affe ärgert <alle Tiere>, [besonders den Löwen].
<Ein Kuchenstück>, [nämlich das grösste], ist verschwunden.
Die Farbe klebt <überall>, [vor allem an den Händen].
<Manche Früchte>, [zum Beispiel Kiwis], enthalten viele Vitamine.
Die Kinder bauen <eine Hütte>, [und zwar eine grosse].
<Das Orchester>, [besonders die Geigen], spielte wunderbar.`).map(liesZusatz)
const ANHAENGEN = zeilen(`
Tim isst gern <Gemüse>, [vor allem Karotten].
Lea kennt viele <Spiele>, [zum Beispiel Schach].
Der Film beginnt <heute>, [und zwar um neun Uhr].
Opa mag <Vögel>, [besonders Amseln].
Ben sucht <etwas>, [nämlich seine Brille].
Im Zoo gibt es <Raubtiere>, [vor allem Löwen].
Sara badet <in Seen>, [zum Beispiel im Walensee].
Wir essen <draussen>, [und zwar im Garten].
Nina liest <Bücher>, [besonders Krimis].
Es fehlt <ein Kind>, [nämlich Jan].
Papa hört <Radio>, [vor allem Nachrichten].
Noah kauft <Werkzeug>, [zum Beispiel einen Hammer].
Emma kommt <morgen>, [und zwar am Mittag].
Ali liebt <den Winter>, [besonders den Schnee].
Mia hat <eine Frage>, [nämlich diese].
Oma strickt <Kleider>, [vor allem Socken].
Der Bäcker verkauft <Brote>, [zum Beispiel Zopf].
Das Paket kam <gestern>, [und zwar am Nachmittag].
Lara mag <den Wald>, [besonders die Tannen].
Wir brauchen <Hilfe>, [nämlich einen Arzt].
Jan trägt gern <Hüte>, [vor allem rote].
Tim zeichnet <Fahrzeuge>, [zum Beispiel Traktoren].
Die Klasse fährt <in die Berge>, [und zwar ins Wallis].
Luca mag <Obst>, [besonders Trauben].`).map(liesZusatz)
/** Zweiter Satz | der ganze neue Satz. Der erste Satz ergibt sich daraus */
const VERBINDEN = zeilen(`
Vor allem die Enten waren hungrig.|<Die Tiere>, [vor allem die Enten], waren hungrig.
Das gilt zum Beispiel für Pizza.|<Einige Gerichte>, [zum Beispiel Pizza], sind schnell gemacht.
Es regnet am Abend.|<Morgen>, [und zwar am Abend], regnet es.
Besonders Tim lachte laut.|<Die Klasse>, [besonders Tim], lachte laut.
Es ist Frau Roth.|<Eine Lehrerin>, [nämlich Frau Roth], fährt Motorrad.
Vor allem die Hände waren kalt.|<Der ganze Körper>, [vor allem die Hände], war kalt.
Das gilt zum Beispiel für Haie.|<Manche Fische>, [zum Beispiel Haie], haben scharfe Zähne.
Wir feiern im Garten.|<Draussen>, [und zwar im Garten], feiern wir.
Besonders der Anfang gefällt mir.|<Das Lied>, [besonders der Anfang], gefällt mir.
Es ist Ali.|<Ein Junge>, [nämlich Ali], wartet draussen.
Vor allem die Tomaten wachsen gut.|<Das Gemüse>, [vor allem die Tomaten], wächst gut.
Das gilt zum Beispiel für Kupfer.|<Viele Metalle>, [zum Beispiel Kupfer], leiten Strom.
Es schliesst um sechs Uhr.|<Heute>, [und zwar um sechs Uhr], schliesst das Bad.
Besonders die Kinder freuen sich.|<Alle Leute>, [besonders die Kinder], freuen sich.
Es ist Bern.|<Eine Stadt>, [nämlich Bern], hat einen Bärenpark.
Vor allem Oma schnarcht laut.|<Meine Familie>, [vor allem Oma], schnarcht laut.
Das gilt zum Beispiel für Eichen.|<Viele Bäume>, [zum Beispiel Eichen], werden sehr alt.
Wir fahren im August.|<Im Sommer>, [und zwar im August], fahren wir ans Meer.
Besonders die Küche ist schmutzig.|<Die Wohnung>, [besonders die Küche], ist schmutzig.
Es ist der Wal.|<Ein Tier>, [nämlich der Wal], wird sehr schwer.
Vor allem die Verteidigung spielte stark.|<Das Team>, [vor allem die Verteidigung], spielte stark.
Das gilt zum Beispiel für Lamas.|<Manche Tiere>, [zum Beispiel Lamas], spucken manchmal.
Sie übt nach dem Essen.|<Jeden Tag>, [und zwar nach dem Essen], übt Lea.
Besonders die Stirn tut weh.|<Mein Kopf>, [besonders die Stirn], tut weh.`)
function schreiben(s: Schwierigkeit): Roh[] {
  const hinweise: Roh['hinweise'] = ['Welche Wörter sind der Zusatz? Und geht der Satz danach noch weiter?', 'Der ganze Zusatz wird abgetrennt, zusammen mit «vor allem», «besonders», «zum Beispiel», «nämlich» oder «und zwar».', 'Ein Beispiel: «Ida mag Tee, besonders grünen.» Und in der Mitte: «Heisser Tee, besonders grüner, schmeckt Ida.»']
  if (s === 1) return WAEHLEN.map((x): Roh => {
    const st = x.stellen[0], wort = einleitung(st.t), a = st.von - 1, innen = a + wort.split(' ').length, feld = (kommas: number[], feedback: string) => ({ text: setze(x, kommas), feedback }), mitten = `«${wort}» gehört zum Zusatz. Trenne es nicht von «${stueck(x, innen + 1, st.bis + 1)}».`
    return {
      art: 's1', frage: 'In welchem Satz stimmen die Kommas?', weg: weg(x), hinweise, schritte: () => abtrennen(x),
      wahl: [feld(x.kommas, ''), ...(imSatz(x)
        ? [feld([a], `Schau auf das Ende des Zusatzes. Geht der Satz nach «${x.w[st.bis].t}» weiter?`), feld([st.bis], `Schau auf den Anfang des Zusatzes. Ist «${wort}» schon abgetrennt?`), feld([innen, st.bis], mitten)]
        : [feld([], `Hier steht kein Komma. Welcher Teil erklärt «${x.nomen[0].t}» genauer?`), feld([innen], mitten), feld([a, innen], mitten)])],
    }
  })
  if (s === 2) return ANHAENGEN.map((x): Roh => ({ art: 's2', frage: `«${ohneEinschub(x)}» Hänge den Zusatz «${x.stellen[0].t}» an. Schreibe den ganzen Satz.`, weg: `Richtig ist: «${x.text}» Der Zusatz steht am Schluss. Davor kommt ein Komma.`, hinweise, schritte: () => abtrennen(x), spiel: aufschreiben(x) }))
  return VERBINDEN.map((t): Roh => {
    const [zweiter, neu] = t.split('|'), x = liesZusatz(neu)
    return { art: 's3', frage: `«${ohneEinschub(x)} ${zweiter}» Mache daraus einen Satz mit «${einleitung(x.stellen[0].t)}». Der Zusatz steht direkt nach «${x.nomen[0].t}».`, weg: `Richtig ist: «${x.text}» Zwei Kommas trennen den Zusatz ab.`, hinweise, schritte: () => abtrennen(x), spiel: aufschreiben(x) }
  })
}

export const ERZEUGER6: Record<string, (s: Schwierigkeit) => Roh[]> = { 'komma6-finden': finden, 'komma6-trennen': trennen, 'komma6-zusatz': zusatz, 'komma6-schreiben': schreiben }
export const NAMEN6: Record<string, string> = { 'komma6-finden': 'Den Einschub finden', 'komma6-trennen': 'Den Einschub abtrennen', 'komma6-zusatz': 'Zusätze mit «vor allem» und «und zwar» abtrennen', 'komma6-schreiben': 'Sätze mit einem Zusatz schreiben' }
