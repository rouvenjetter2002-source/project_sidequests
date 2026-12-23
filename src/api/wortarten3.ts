/*
  Thema «Wortarten», Level 3: Pronomen (docs/WORTARTEN-STUFE-3.md). Artikel zählen zu den Pronomen.
  Jeder Satz ist von Hand bestimmt, keiner kommt zweimal vor.
  Nicht im Vorrat: «es regnet», «sich», «man», verschmolzene Wörter (im, zur), wo alle Pronomen gesucht sind, und Sätze mit zwei möglichen Personen.
*/
import type { ErkKarte } from './erklaerungKarte'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, type SatzSpiel, type SpracheSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

const zeilen = (t: string) => t.trim().split('\n')
const gross = (t: string) => t[0].toUpperCase() + t.slice(1)
/** Farbe 3: Pronomen, Farbe 4: gewählt (ohne Wortart) */
const P = '3', G = '4'
const satzSpiel = (woerter: string[], richtig: string[], farbe: 3 | 4, mehr: Partial<SatzSpiel> = {}): SatzSpiel => ({ art: 'sSatz', woerter, richtig, farben: [farbe], ...mehr })

/* ---------- 1. Wer ist gemeint? ---------- */
/* Satz 1 | gemeintes Nomen | so steht es im zweiten Satz | Satz 2 | Pronomen | m, f, n oder p (Mehrzahl) */
const GEMEINT: Record<1 | 2, string> = {
  1: `Anna liest gern.|Anna|Anna|□ mag Krimis.|sie|f
Der Hund bellt.|Hund|der Hund|□ hat Hunger.|er|m
Das Baby weint.|Baby|das Baby|□ ist müde.|es|n
Die Kinder rennen.|Kinder|die Kinder|□ spielen Fangen.|sie|p
Tim packt seine Tasche.|Tim|Tim|□ fährt ins Lager.|er|m
Die Suppe dampft.|Suppe|die Suppe|Noch ist □ zu heiss.|sie|f
Das Fenster klemmt.|Fenster|das Fenster|Seit gestern geht □ nicht mehr auf.|es|n
Die Nachbarn packen.|Nachbarn|die Nachbarn|Morgen ziehen □ um.|sie|p
Der Zug steht still.|Zug|der Zug|Heute hat □ Verspätung.|er|m
Meine Oma lacht.|Oma|meine Oma|□ erzählt einen Witz.|sie|f
Das Pferd ist schnell.|Pferd|das Pferd|□ gewinnt das Rennen.|es|n
Die Äpfel sind reif.|Äpfel|die Äpfel|Bald fallen □ vom Baum.|sie|p
Mein Bruder kocht.|Bruder|mein Bruder|□ macht Pizza.|er|m
Nina hat gewonnen.|Nina|Nina|Jetzt jubelt □ laut.|sie|f
Das Handy ist weg.|Handy|das Handy|Vielleicht liegt □ im Bus.|es|n
Die Schuhe drücken.|Schuhe|die Schuhe|□ sind zu klein.|sie|p
Der Kuchen riecht gut.|Kuchen|der Kuchen|□ kommt aus dem Ofen.|er|m
Die Lampe flackert.|Lampe|die Lampe|Vielleicht ist □ kaputt.|sie|f
Das Eis schmilzt.|Eis|das Eis|□ tropft auf den Boden.|es|n
Die Vögel zwitschern.|Vögel|die Vögel|□ sitzen auf dem Dach.|sie|p
Der Film war spannend.|Film|der Film|□ dauerte zwei Stunden.|er|m
Meine Katze schläft.|Katze|meine Katze|□ liegt auf dem Sofa.|sie|f
Das Paket ist da.|Paket|das Paket|□ kommt aus Italien.|es|n
Die Lehrer beraten.|Lehrer|die Lehrer|□ planen einen Ausflug.|sie|p`,
  2: `Wo ist Tims Rucksack?|Rucksack|den Rucksack|Ich sehe □ nicht.|ihn|m
Lea hat Geburtstag.|Lea|Lea|Ich schenke □ ein Buch.|ihr|f
Die Gäste haben Durst.|Gäste|den Gästen|Wir geben □ Wasser.|ihnen|p
Das Velo ist schmutzig.|Velo|das Velo|Papa putzt □ am Abend.|es|n
Jan ist krank.|Jan|Jan|Der Arzt hilft □ sofort.|ihm|m
Wo sind meine Schlüssel?|Schlüssel|die Schlüssel|Ich suche □ überall.|sie|p
Die Blume ist schön.|Blume|die Blume|Mia pflückt □ für Oma.|sie|f
Der Kuchen ist fertig.|Kuchen|den Kuchen|Wir essen □ nach der Pause.|ihn|m
Meine Tante wohnt in Genf.|Tante|meine Tante|Im Sommer treffen wir □ dort.|sie|f
Das Kind hat Angst.|Kind|dem Kind|Die Lehrerin hilft □ gern.|ihm|n
Die Kühe sind hungrig.|Kühe|den Kühen|Der Bauer bringt □ Heu.|ihnen|p
Der Ball ist weg.|Ball|den Ball|Niemand findet □ wieder.|ihn|m
Sara hat das Heft vergessen.|Sara|Sara|Ich leihe □ meines.|ihr|f
Das Rätsel ist schwierig.|Rätsel|das Rätsel|Nur Ben löst □ richtig.|es|n
Paul hat gewonnen.|Paul|Paul|Alle gratulieren □ nach dem Rennen.|ihm|m
Die Briefe sind angekommen.|Briefe|die Briefe|Mama liest □ am Tisch.|sie|p
Unser Nachbar ist nett.|Nachbar|unseren Nachbarn|Ich treffe □ oft im Lift.|ihn|m
Die Verkäuferin lächelt.|Verkäuferin|der Verkäuferin|Ich gebe □ das Geld.|ihr|f
Meine Grosseltern sind zu Hause.|Grosseltern|meinen Grosseltern|Ich schreibe □ eine Karte.|ihnen|p
Das Lied ist neu.|Lied|das Lied|Die Klasse singt □ zum ersten Mal.|es|n
Der Pullover ist zu gross.|Pullover|den Pullover|Ich tausche □ morgen um.|ihn|m
Nora sitzt allein.|Nora|Nora|Wir winken □ zu.|ihr|f
Das Pferd steht am Zaun.|Pferd|dem Pferd|Emma gibt □ eine Karotte.|ihm|n
Die Fotos sind toll.|Fotos|die Fotos|Ich zeige □ meiner Klasse.|sie|p`,
}
/* ^ihn: das Pronomen. ~den ~Ball: dafür steht es. Danach: so steht das Nomen an seiner Stelle | m, f, n oder p */
const WOFUER = `Die Kinder suchen ~den ~Ball. Sie finden ^ihn im Garten.|den Ball|m
~Die ~Lehrerin lobt den Schüler. ^Sie lacht dabei.|die Lehrerin|f
Der Gast ruft ~die ~Kellnerin. Er fragt ^sie nach dem Preis.|die Kellnerin|f
Die Katze beobachtet ~die ~Vögel. Sie kann ^ihnen nicht folgen.|den Vögeln|p
~Der ~Hund folgt der Frau. ^Er trägt einen Stock.|der Hund|m
Die Mutter badet ~das ~Baby. Sie singt ^ihm ein Lied.|dem Baby|n
Der Bäcker backt ~die ~Brote. Er verkauft ^sie am Morgen.|die Brote|p
Das Mädchen trägt ~die ~Kiste. Es stellt ^sie auf den Tisch.|die Kiste|f
Die Enkelin hilft ~dem ~Grossvater. Sie bringt ^ihm das Essen.|dem Grossvater|m
Die Schüler danken ~der ~Lehrerin. Sie schenken ^ihr Blumen.|der Lehrerin|f
~Das ~Pferd zieht den Wagen. Am Abend ist ^es müde.|das Pferd|n
Der Vater weckt ~die ~Zwillinge. Er macht ^ihnen Frühstück.|den Zwillingen|p
Die Ärztin untersucht ~den ~Patienten. Sie gibt ^ihm eine Tablette.|dem Patienten|m
Der Dieb öffnet ~das ~Fenster. Er schliesst ^es nicht mehr.|das Fenster|n
~Die ~Spieler begrüssen den Trainer. ^Sie sind nervös.|die Spieler|p
Der Wind zerreisst ~die ~Fahne. Er trägt ^sie davon.|die Fahne|f
Die Tante kauft ~einen ~Teppich. Sie legt ^ihn ins Zimmer.|den Teppich|m
~Die ~Bäuerin melkt das Schaf. ^Sie ist früh aufgestanden.|die Bäuerin|f
Die Klasse baut ~ein ~Floss. Im Sommer testet sie ^es auf dem See.|das Floss|n
Der König belohnt ~die ~Ritter. Er schenkt ^ihnen Gold.|den Rittern|p
Die Frau sieht ~den ~Unfall. Sie meldet ^ihn der Polizei.|den Unfall|m
Der Onkel besucht ~die ~Grossmutter. Er repariert ^ihr das Radio.|der Grossmutter|f
Das Kind streichelt ~den ~Esel. Es füttert ^ihn mit Brot.|den Esel|m
~Die ~Touristen fotografieren den Turm. Danach gehen ^sie ins Hotel.|die Touristen|p`
type Geschlecht = 'm' | 'f' | 'n' | 'p'
const REIHE: Record<Geschlecht, string[]> = { m: ['er', 'ihn', 'ihm'], f: ['sie', 'ihr'], n: ['es', 'ihm'], p: ['sie', 'ihnen'] }
const ALLE_P = ['er', 'sie', 'es', 'ihn', 'ihm', 'ihr', 'ihnen']
const NAME_G: Record<Geschlecht, string> = { m: 'etwas Männliches', f: 'etwas Weibliches', n: 'etwas Sächliches', p: 'mehrere' }
const GENUS: Record<Geschlecht, string> = { m: 'ist männlich', f: 'ist weiblich', n: 'ist sächlich', p: 'sind mehrere' }
const setze = (satz: string, wort: string) => satz.replace('□', satz.startsWith('□') ? gross(wort) : wort)
const H_REGEL = 'Pronomen richten sich nach dem Nomen: männlich, weiblich, sächlich oder Mehrzahl.'

export function gemeint(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9500 + s)
  if (s === 3) return zeilen(WOFUER).map((zeile): Roh => {
    const [satz, phrase, g] = zeile.split('|') as [string, string, Geschlecht], roh = satz.split(' ')
    const woerter = roh.map((x) => x.replace(/^[~^]/, '')), ip = roh.findIndex((x) => x.startsWith('^')), pron = nurWort(woerter[ip])
    const richtig = roh.map((x) => (x[0] === '~' ? G : x[0] === '^' ? P : '')), fest = richtig.map((x) => (x === P ? P : ''))
    const ziel = roh.filter((x) => x[0] === '~').map((x) => nurWort(x.slice(1))).join(' '), [artikel, nomen] = phrase.split(' ')
    /* Der zweite Satz mit einer Lücke vor dem Nomen */
    const ab = woerter.findIndex((x) => x.endsWith('.')) + 1, zwei = woerter.slice(ab).map((x, i) => (i + ab === ip ? '□' : x)).join(' ')
    const wer = mische(z, (['m', 'f', 'n', 'p'] as Geschlecht[]).map((x) => NAME_G[x]))
    const auch = (['m', 'f', 'n', 'p'] as Geschlecht[]).filter((x) => x !== g && REIHE[x].includes(pron.toLowerCase())).map((x) => NAME_G[x])
    const lob1 = `«${pron}» steht hier für ${NAME_G[g]}.`
    return {
      art: 'g3', frage: `Wofür steht «${pron}»? Tippe das Nomen mit seinem Begleiter an.`, weg: `«${pron}» steht für «${ziel}»: ${setze(zwei, phrase)}`,
      spiel: satzSpiel(woerter, richtig, 4, { fest, fallen: woerter.map((x) => `«${nurWort(x)}» ist nicht gemeint. Setze ein Nomen anstelle von «${pron}» ein und lies den Satz laut.`) }),
      hinweise: ['Von wem oder wovon ist die Rede?', H_REGEL, 'Setze die Nomen der Reihe nach anstelle des Pronomens ein. Bei welchem stimmt der Satz?'],
      schritte: () => [
        { titel: 'Das Pronomen anschauen', auftrag: `Wofür steht «${pron}» in diesem Satz?`, bild: { art: 'satz', spiel: satzSpiel(woerter, richtig, 4), vorher: fest, nachher: fest }, label: '', art: 'wahl', wahl: wer.filter((x) => !auch.includes(x)), richtig: NAME_G[g], tipp: 'Lies beide Sätze. Von wem oder wovon ist die Rede?', loesung: lob1, lob: lob1 },
        spielKarte('Das Nomen einsetzen', `Setze «${nomen}» anstelle von «${pron}» ein. Welches Wort fehlt davor?`, { art: 'sForm', reihe: [zwei.replace('□', `□ ${nomen}`)], richtig: [artikel], fehler: [], tipp: 'Lies den Satz laut. Welcher Artikel passt?' }, `«${setze(zwei, phrase)}» So stimmt der Satz.`, 'Lies den Satz laut. Welcher Artikel passt?', { art: 'umdrehen', vorn: pron, hinten: zwei.startsWith('□') ? gross(phrase) : phrase, zurNomen: true }),
      ],
    }
  })
  return zeilen(GEMEINT[s]).map((zeile): Roh => {
    const [eins, nomen, phrase, zwei, p, g] = zeile.split('|') as [string, string, string, string, string, Geschlecht]
    const fehler = [...ALLE_P.filter((x) => x !== p).map((wert) => ({ wert, text: REIHE[g].includes(wert) ? `Lies laut: «${setze(zwei, wert).replace(/\.$/, '')}». Klingt das richtig?` : `«${nomen}» ${GENUS[g]}. Dein Pronomen passt nicht dazu.` })),
      ...['der', 'die', 'das', 'den', 'dem', 'denen', 'dieser', 'diese', 'dieses', 'diesen', 'diesem'].map((wert) => ({ wert, text: 'So sagt man beim Sprechen manchmal. Gesucht ist ein Personalpronomen, zum Beispiel wie «ich» oder «du».' })),
      ...[nomen, phrase].map((wert) => ({ wert, text: 'Das ist das Nomen. Gesucht ist ein Pronomen, das dafür steht.' }))]
    const mitArtikel = phrase.includes(' '), [vorne, hinten] = phrase.split(' '), wort1 = eins.split(' '), wort2 = zwei.replace('□', '____').split(' ')
    const richtig = [...wort1, ...wort2].map((x, i) => (i < wort1.length && nurWort(x) === nomen ? G : ''))
    const falsch = mische(z, ALLE_P.filter((x) => x !== p)).sort((a, b) => Number(REIHE[g].includes(b)) - Number(REIHE[g].includes(a))).slice(0, 3)
    const kl = (x: string) => (zwei.startsWith('□') ? gross(x) : x)
    return {
      art: `g${s}`, frage: 'Ersetze das unterstrichene Nomen. Welches Personalpronomen passt in die Lücke?', weg: `«${nomen}» ${GENUS[g]}: ${setze(zwei, p)}`,
      spiel: { art: 'sForm', reihe: [eins, zwei], unter: nomen, richtig: [p], fehler, tipp: 'Gesucht ist ein Personalpronomen. Dazu gehören zum Beispiel «ich» und «du».' },
      hinweise: ['Von wem oder wovon ist die Rede?', H_REGEL, 'Setze zuerst das Nomen in die Lücke und lies den Satz laut. Ersetze das Nomen dann.'],
      schritte: () => [
        spielKarte('Das Nomen suchen', 'Wer oder was fehlt in der Lücke? Tippe das Nomen im ersten Satz an.', satzSpiel([...wort1, ...wort2], richtig, 4, { fallen: [...wort1, ...wort2].map((x) => (x.startsWith('_') ? 'Das ist die Lücke. Suche das Nomen im ersten Satz.' : `«${nurWort(x)}» passt nicht in die Lücke. Von wem oder wovon ist die Rede?`)) }), `In die Lücke gehört «${nomen}».`),
        spielKarte('Das Nomen einsetzen', mitArtikel ? `Setze «${hinten}» ein. Welches Wort fehlt davor?` : 'Setze das Nomen in die Lücke ein.', { art: 'sForm', reihe: [mitArtikel ? zwei.replace('□', `□ ${hinten}`) : zwei], richtig: [mitArtikel ? vorne : nomen], fehler: [], tipp: '' }, `«${setze(zwei, phrase).replace(/\.$/, '')}»`, 'Lies den Satz laut. Was passt?'),
        { titel: 'Das Nomen ersetzen', auftrag: `Welches Pronomen steht für «${phrase}»?`, bild: { art: 'umdrehen', satz: zwei.split('□') as [string, string], vorn: kl(phrase), hinten: kl(p) }, label: '', art: 'wahl', wahl: mische(z, [p, ...falsch]), richtig: p, tipp: `«${nomen}» ${GENUS[g]}.`, tippZu: (e) => fehler.find((f) => f.wert === e)?.text ?? `«${nomen}» ${GENUS[g]}.`, loesung: `«${setze(zwei, p).replace(/\.$/, '')}»`, lob: `«${setze(zwei, p).replace(/\.$/, '')}»` },
      ],
    }
  })
}

/* ---------- 2. Begleiter oder Stellvertreter? ---------- */
/* ^Mein: das gefragte Wort | dazugehöriges Nomen | anderes Nomen | b Begleiter oder s Stellvertreter */
const ROLLE = `^Mein Velo steht im Keller.|Velo|Keller|b
Der Hund schläft. ^Er träumt von einem Knochen.|Hund|Knochen|s
Im Garten blüht ^diese Rose.|Rose|Garten|b
Die Tasche ist schwer. Papa trägt ^sie zum Auto.|Tasche|Auto|s
^Unsere Lehrerin erklärt die Aufgabe.|Lehrerin|Aufgabe|b
Das Buch ist spannend. Mia liest ^es im Bett.|Buch|Bett|s
Leo sucht ^seinen Schuh unter dem Bett.|Schuh|Bett|b
Dieses Velo ist alt. ^Meines steht in der Garage.|Velo|Garage|s
^Der Vogel sitzt auf dem Dach.|Vogel|Dach|b
Die Kinder frieren. Oma bringt ^ihnen eine Decke.|Kinder|Decke|s
Am Abend liest Papa ^eine Geschichte.|Geschichte|Abend|b
Dein Ball ist rot. ^Meiner hat ein Loch.|Ball|Loch|s
^Jene Berge liegen hinter dem See.|Berge|See|b
Der Film, ^den wir im Kino sahen, war lustig.|Film|Kino|s
Mia trägt ^ihre neue Jacke zur Schule.|Jacke|Schule|b
Der Arzt kommt. Die Mutter ruft ^ihn ins Zimmer.|Arzt|Zimmer|s
Im Regal fehlt ^dein Buch.|Buch|Regal|b
Die Katze, ^die auf dem Sofa liegt, schnurrt.|Katze|Sofa|s
^Das kleine Kind spielt mit dem Ball.|Kind|Ball|b
Unser Haus ist klein. ^Eures hat einen Garten.|Haus|Garten|s
Nach der Pause beginnt ^unser Spiel.|Spiel|Pause|b
Die Köchin ist nett. Der Kellner hilft ^ihr in der Küche.|Köchin|Küche|s
^Dieser Kuchen schmeckt nach Zitrone.|Kuchen|Zitrone|b
Das Auto hält. ^Es hat eine Panne.|Auto|Panne|s`
/* b^ Begleiter, s^ Stellvertreter */
const ROLLEN: Record<2 | 3, string> = {
  2: `b^Dieses Velo gehört Lea, s^jenes gehört Tim.
b^Mein Hund ist alt, s^deiner ist jung.
b^Unsere Klasse singt, s^sie übt ein Lied.
s^Wir warten auf s^euch.
b^Der Koch ist müde. Heute kocht s^er nicht.
b^Das Buch ist neu, ich habe s^es gekauft.
b^Meine Tante füttert b^die Enten.
b^Deine Schuhe sind nass, s^meine sind trocken.
Wo ist b^die Zange? Papa braucht s^sie.
b^Der Pilot begrüsst b^seine Passagiere.
b^Euer Garten ist gross, s^unserer ist klein.
b^Diese Äpfel sind sauer, s^jene schmecken süss.
Hat s^jemand s^ihn gefunden?
b^Ein Vogel singt. Hörst du s^ihn?
Morgen hilft s^er s^mir.
b^Die Kinder lachen, denn s^sie haben gewonnen.
b^Diese Brücke führt über b^den Rhein.
b^Dein Zimmer ist ordentlich, s^meines nicht.
b^Jener Zug fährt nach Chur, s^dieser nach Basel.
s^Ich habe s^dich gestern gesehen.
b^Ihre Mütze ist rot, s^seine ist blau.
b^Ein Gewitter zerstörte b^unser Zelt.
b^Das Auto, s^das dort steht, ist kaputt.
b^Der Mann, s^der dort wartet, ist mein Onkel.`,
  3: `b^Diese Schuhe gefallen s^mir, s^jene passen besser zu b^meinem Mantel.
b^Das Mädchen, s^das dort steht, sucht b^das Buch.
s^Ich kenne b^den Mann, s^der nebenan wohnt.
b^Die Frau, s^die gewonnen hat, umarmt b^ihre Tochter.
s^Er leiht s^ihr b^sein Velo, weil s^ihres kaputt ist.
b^Unser Hund ist lieb, aber s^eurer hat s^uns gebissen.
s^Du nimmst b^diesen Stuhl und s^ich nehme s^jenen.
b^Der Kuchen, s^den Oma backt, schmeckt s^allen.
Hast s^du b^meine Brille gesehen? s^Ich finde s^sie nicht.
b^Dein Bruder ist grösser als s^meiner, aber s^er ist jünger.
s^Jemand hat b^unserem Nachbarn b^das Auto gestohlen.
s^Wir helfen b^den Kindern, s^die b^ihren Weg suchen.
b^Das Haus, in s^dem s^wir wohnen, hat b^einen Garten.
s^Sie zeigt s^ihm b^ihr Zimmer, danach zeigt er s^seines.
b^Mein Vater kennt b^den Arzt, s^der s^dir geholfen hat.
b^Dieses Bild ist von s^mir, s^jenes hat b^meine Schwester gemalt.
s^Niemand wusste, dass b^die Lehrerin s^uns hörte.
b^Eure Idee ist gut, s^unsere ist besser, sagt b^der Trainer.
b^Der Ball gehört s^mir, nicht b^deinem Freund.
s^Wir suchen b^die Katze, s^die s^uns gehört.
s^Ihr habt b^eine Pizza, s^wir teilen b^unsere Suppe.
b^Die Jacke ist schön, aber s^diese gefällt s^mir besser.
s^Das ist b^mein Platz, s^deiner ist dort.
s^Er sieht b^einen Fuchs, s^der b^ein Huhn jagt.`,
}
interface Wort { t: string; z: string; /** Nomen, zu dem ein Begleiter gehört */ nomen: number }
/** Ein Satz mit Zeichen vor den Pronomen (b^, s^ oder der Anfangsbuchstabe des Fachworts) */
export function pronomenLesen(zeile: string): Wort[] {
  const roh = zeile.split(' ').map((x) => { const m = /^([a-zA-Z])\^(.+)$/.exec(x); return m ? { t: m[2], z: m[1] } : { t: x, z: '' } })
  return roh.map((x, i) => ({ ...x, nomen: x.z === 'b' ? roh.findIndex((y, k) => k > i && /^[A-ZÄÖÜ]/.test(y.t)) : -1 }))
}
const marken = (w: Wort[], an = (x: Wort) => x.z !== '') => w.map((x) => (an(x) ? P : ''))
/** Der Satz über den Körben. Gleiche Wörter bekommen eine Nummer */
export function satzKarten(w: Wort[]) {
  const pr = w.filter((x) => x.z), gleich = (x: Wort) => pr.filter((y) => nurWort(y.t).toLowerCase() === nurWort(x.t).toLowerCase())
  const nr = (x: Wort) => (x.z && gleich(x).length > 1 ? gleich(x).indexOf(x) + 1 : 0)
  return { satz: w.map((x) => ({ t: x.t, ...(x.z ? { an: true } : {}), ...(nr(x) ? { nr: nr(x) } : {}) })), karten: pr.map((x) => (nr(x) ? `${nr(x)}. ${nurWort(x.t)}` : nurWort(x.t))) }
}
const H_ROLLE: [string, string, string] = ['Schau, was nach dem Wort kommt.', 'Ein Begleiter steht vor einem Nomen und gehört dazu. Ein Stellvertreter steht allein.', 'Suche zuerst die Nomen. Welches Wort gehört direkt zu einem Nomen?']
const FRAGE_ROLLE = ['Gehört ein Nomen danach direkt dazu?', 'Steht das Wort wirklich allein, ohne Nomen danach?']
/** Das Nomen zum Begleiter antippen */
const zumNomen = (woerter: string[], i: number, n: number): ErkKarte => {
  const w = nurWort(woerter[i]), nomen = nurWort(woerter[n]), fest = woerter.map((_, k) => (k === i ? P : ''))
  return spielKarte(`«${w}» anschauen`, `Welches Nomen gehört zu «${w}»? Tippe es an.`, satzSpiel(woerter, woerter.map((_, k) => (k === i ? P : k === n ? G : '')), 4, { fest, fallen: woerter.map((x) => `«${nurWort(x)}» ist es nicht. Lies weiter: «${w} …» Was kommt danach?`) }), `«${w}» steht vor «${nomen}» und gehört dazu. Es ist ein Begleiter.`)
}
/** Folgt nach dem Stellvertreter ein Nomen, das dazugehört? */
const stehtAllein = (woerter: string[], i: number): ErkKarte => {
  const w = nurWort(woerter[i]), fest = woerter.map((_, k) => (k === i ? P : '')), lob = `«${w}» steht allein, ohne ein Nomen, das dazugehört. Es ist ein Stellvertreter.`
  return { titel: `«${w}» anschauen`, auftrag: `Kommt nach «${w}» ein Nomen, das dazugehört?`, bild: { art: 'satz', spiel: satzSpiel(woerter, fest, 3), vorher: fest, nachher: fest }, label: '', art: 'wahl', wahl: ['Ja', 'Nein'], richtig: 'Nein', tipp: `Lies «${w}» und die Wörter gleich danach zusammen. Gehört ein Nomen dazu?`, loesung: lob, lob }
}
export function begleiter(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(ROLLE).map((zeile): Roh => {
    const [satz, a, b, rolle] = zeile.split('|'), roh = satz.split(' '), i = roh.findIndex((x) => x[0] === '^'), woerter = roh.map((x) => x.replace('^', '')), w = nurWort(woerter[i])
    const ist = rolle === 'b', n = woerter.findIndex((x) => nurWort(x) === a), t = (r: boolean, nomen: string) => (r ? `Begleiter von «${nomen}»` : `Stellvertreter für «${nomen}»`)
    const falschesNomen = ist ? `«${b}» gehört nicht zu «${w}». Schau, welches Nomen gleich danach kommt.` : `Setze «${b}» anstelle von «${w}» ein. Stimmt der Satz dann noch?`
    return {
      art: `r1${rolle}`, frage: `«${satz.replace('^', '')}» Was ist «${w}» hier?`, weg: ist ? `«${w}» steht vor «${a}» und gehört dazu.` : `«${w}» steht allein und ersetzt «${a}».`,
      wahl: [{ text: t(ist, a), feedback: '' }, { text: t(!ist, a), feedback: ist ? `Schau, ob «${w}» allein steht oder ob ein Nomen dazugehört.` : `Schau, ob nach «${w}» ein Nomen kommt, das dazugehört.` }, { text: t(ist, b), feedback: falschesNomen }, { text: t(!ist, b), feedback: ist ? 'Schau, welches Wort gleich danach kommt. Gehört es dazu?' : `Schau, ob nach «${w}» ein Nomen kommt, das dazugehört.` }],
      hinweise: H_ROLLE,
      schritte: () => {
        const fest = woerter.map((_, k) => (k === i ? P : ''))
        if (ist) return [zumNomen(woerter, i, n), { titel: 'Begleiter oder Stellvertreter?', auftrag: `«${w}» gehört zu «${a}». Was ist es also?`, bild: { art: 'satz', spiel: satzSpiel(woerter, fest, 3), vorher: fest, nachher: fest }, label: '', art: 'wahl', wahl: ['Begleiter', 'Stellvertreter'], richtig: 'Begleiter', tipp: 'Das Wort steht nicht allein, das Nomen kommt danach.', loesung: 'Ein Begleiter steht vor seinem Nomen.', lob: 'Ein Begleiter steht vor seinem Nomen.' }]
        return [stehtAllein(woerter, i), spielKarte('Wofür steht es?', `Für welches Nomen steht «${w}»? Tippe es an.`, satzSpiel(woerter, woerter.map((_, k) => (k === i ? P : k === n ? G : '')), 4, { fest, fallen: woerter.map((x) => `«${nurWort(x)}» ist nicht gemeint. Von wem oder wovon ist die Rede?`) }), `«${w}» steht für «${a}».`)]
      },
    }
  })
  return zeilen(ROLLEN[s]).map((zeile): Roh => {
    const w = pronomenLesen(zeile), woerter = w.map((x) => x.t), { satz, karten } = satzKarten(w), pr = w.filter((x) => x.z)
    const teil = (z: string) => karten.filter((_, i) => pr[i].z === z).join(', ') || 'keiner'
    return {
      art: `r${s}`, frage: 'Begleiter oder Stellvertreter? Lege die orangen Wörter in den richtigen Korb.', weg: `Begleiter: ${teil('b')}. Stellvertreter: ${teil('s')}.`,
      spiel: { art: 'sKoerbe', koerbe: ['Begleiter', 'Stellvertreter'], karten, richtig: pr.map((x) => (x.z === 'b' ? 0 : 1)), satz, fragen: FRAGE_ROLLE, tipp: '' },
      hinweise: H_ROLLE,
      schritte: () => { const orte = (z: string) => w.flatMap((x, i) => (x.z === z ? [i] : [])), b = orte('b'), st = orte('s')
        return [...b.slice(0, st.length ? 1 : 2).map((i) => zumNomen(woerter, i, w[i].nomen)), ...st.slice(0, b.length ? 1 : 2).map((i) => stehtAllein(woerter, i))] },
    }
  })
}

/* ---------- 3. Alle Pronomen antippen ---------- */
const ALLE: Record<Schwierigkeit, string> = {
  1: `s^Ich suche b^meine Mütze.
s^Wir füttern b^den Hund.
b^Der Kuchen schmeckt s^mir gut.
s^Er wäscht b^sein Auto.
Heute besucht s^uns b^eine Freundin.
b^Dein Ball trifft s^mich.
s^Sie kauft b^ein Brot.
Tim gibt s^ihr b^das Heft.
b^Die Sonne blendet s^ihn.
Kennst s^du b^diesen Film?
s^Ihr spielt gegen b^unser Team.
b^Meine Oma ruft s^dich.
Morgen repariert s^er b^die Lampe.
b^Dieses Buch gefällt s^ihm.
s^Wir klettern auf b^einen Baum.
Leider verliert s^sie b^ihren Schirm.
b^Das Pferd folgt s^ihr langsam.
s^Ich warte vor b^der Schule.
b^Unser Lehrer hilft s^euch.
Warum weckst s^du b^das Baby?
b^Ein Polizist fragt s^uns.
s^Sie tanzen mit b^ihren Kindern.
Gestern fand s^ich b^deinen Schlüssel.
b^Eure Musik stört s^ihn oft.`,
  2: `Kannst s^du s^mir b^dein Buch geben?
b^Der Lehrer gibt s^uns b^eine Aufgabe.
s^Ich schenke s^dir b^diese Blume.
b^Meine Schwester leiht s^ihm b^ihr Velo.
s^Wir zeigen s^euch b^unsere Stadt.
b^Das Kind streichelt b^die Katze, denn s^sie schnurrt.
Gestern hat s^er s^mich in b^der Pause getroffen.
b^Dieser Rucksack gehört s^ihr, nicht b^deinem Bruder.
b^Die Nachbarin bringt s^uns b^einen Kuchen.
s^Sie hat b^ihren Schlüssel in b^der Tasche.
Nach b^dem Training holt s^mich b^mein Vater ab.
s^Ihr müsst b^eure Schuhe vor b^der Tür ausziehen.
b^Ein Hund rennt über b^die Strasse, s^er bellt laut.
Warum hast s^du s^ihn nicht zu b^deinem Fest eingeladen?
b^Unsere Klasse malt b^ein Bild und verkauft s^es.
s^Ich finde b^jenen Pullover schöner als b^diesen Mantel.
Morgen erzählt s^sie s^ihnen b^die Wahrheit.
b^Der Arzt gibt s^ihm b^eine Spritze.
b^Dein Witz gefällt s^mir und b^meinen Freunden.
s^Wir essen b^das Eis, bevor s^es schmilzt.
Ohne b^seine Brille erkennt s^er s^dich nicht.
b^Die Kinder danken b^dem Trainer und umarmen s^ihn.
Bald besucht s^uns b^euer Onkel mit b^seinem Hund.
b^Mein Grossvater hat s^es s^mir oft erklärt.`,
  3: `s^Jemand, s^der s^uns kennt, hat b^diesen Brief geschrieben.
b^Der Film, s^den s^wir sahen, gefiel s^niemandem.
b^Die Frau, s^die nebenan wohnt, schenkt s^uns b^ihre Möbel.
s^Jemand hat s^mir b^das Heft gestohlen, s^das hier lag.
b^Das Lied, s^das s^ihr singt, kennen s^alle.
s^Ich suche b^einen Freund, s^der b^meine Witze versteht.
b^Der Hund, s^dem s^du folgst, gehört b^unserem Nachbarn.
s^Niemand weiss, wo s^er b^seinen Schatz und b^die Karte versteckt hat.
b^Die Schuhe, s^die s^dir gefallen, kosten s^mich b^ein Vermögen.
s^Etwas hat b^das Kind erschreckt, s^das b^seine Mutter sucht.
b^Dieses Rätsel hat s^jemand gelöst, s^den s^keiner kennt.
s^Alle loben b^die Köchin, s^die s^ihnen b^das Essen bringt.
s^Wir helfen b^dem Mann, s^der b^sein Auto schiebt.
b^Mein Bruder besitzt b^einen Papagei, s^der s^jeden begrüsst.
s^Ich glaube s^dir, aber b^deine Geschichte überzeugt s^keinen.
b^Die Insel, auf s^der s^sie leben, hat b^einen Vulkan.
s^Sie gibt b^jenem Mädchen b^ihre Jacke, weil s^es friert.
b^Unsere Lehrerin kennt s^jeden, s^der b^diese Schule besucht.
b^Das Velo, mit s^dem s^er kam, gehört s^jemandem aus b^eurer Klasse.
Heute trägt s^jeder b^seinen Koffer, nur s^ich trage b^deinen Rucksack.
b^Der Zug, s^der s^uns nach Rom bringt, hat b^einen Speisewagen.
s^Keiner glaubt b^dem Dieb, s^der b^das Geld zurückgibt.
b^Die Hexe verzaubert b^den Prinzen, s^der s^sie auslacht.
s^Einige suchen b^den Ausgang, s^manche folgen b^dem Führer.`,
}
export function pronomenAntippen(s: Schwierigkeit): Roh[] {
  return zeilen(ALLE[s]).map((zeile): Roh => {
    const w = pronomenLesen(zeile), woerter = w.map((x) => x.t), wort = (z: string) => w.filter((x) => x.z === z).map((x) => nurWort(x.t))
    const b = marken(w, (x) => x.z === 'b'), alle = marken(w), nb = wort('b').length, ns = wort('s').length
    const paare = w.filter((x) => x.z === 'b').map((x) => `«${nurWort(x.t)}» zu «${nurWort(woerter[x.nomen])}»`).join(', ')
    return {
      art: `p${s}`, frage: 'Tippe alle Pronomen an.', weg: `Begleiter: ${wort('b').join(', ')}. Stellvertreter: ${wort('s').join(', ')}.`,
      spiel: satzSpiel(woerter, alle, 3),
      hinweise: ['Suche zuerst die Wörter, die für eine Person oder eine Sache stehen.', 'Pronomen begleiten ein Nomen oder stehen für eines. Auch Artikel gehören dazu.', 'Gehe von Nomen zu Nomen. Steht davor ein Begleiter?'],
      schritte: () => [
        spielKarte(nb > 1 ? 'Die Begleiter' : 'Der Begleiter', nb > 1 ? 'Welche Wörter begleiten ein Nomen? Tippe sie an.' : `Welches Wort begleitet das Nomen «${nurWort(woerter[w.find((x) => x.z === 'b')!.nomen])}»? Tippe es an.`, satzSpiel(woerter, b, 3, { fallen: w.map((x) => (x.z === 's' ? `«${nurWort(x.t)}» steht allein. Zuerst suchen wir die Begleiter.` : '')) }), `${paare}: ${nb > 1 ? 'Diese Wörter begleiten ein Nomen' : 'Dieses Wort begleitet ein Nomen'}.`),
        spielKarte(ns > 1 ? 'Die Stellvertreter' : 'Der Stellvertreter', ns > 1 ? 'Welche Wörter stehen allein für eine Person oder Sache? Tippe sie an.' : 'Welches Wort steht allein für eine Person oder Sache? Tippe es an.', satzSpiel(woerter, alle, 3, { fest: b }), `${wort('s').map((x) => `«${x}»`).join(', ')}: ${ns > 1 ? 'Diese Wörter stehen' : 'Dieses Wort steht'} allein.`)],
    }
  })
}

/* ---------- 4. Pronomen sortieren ---------- */
type Sorte = 'A' | 'P' | 'O' | 'D' | 'R' | 'I'
const SORTE: Record<Sorte, { name: string; hilfe: string; sagt: string; frage: string }> = {
  A: { name: 'Artikel', hilfe: 'Form von «der» oder «ein»', sagt: 'ist eine Form von «der» oder «ein»', frage: 'Ist es eine Form von «der» oder «ein»?' },
  P: { name: 'Personalpronomen', hilfe: 'steht für eine Person oder Sache', sagt: 'steht für eine bestimmte Person oder Sache', frage: 'Steht das Wort für eine bestimmte Person oder Sache?' },
  O: { name: 'Possessivpronomen', hilfe: 'Wem gehört es?', sagt: 'zeigt, wem etwas gehört', frage: 'Zeigt das Wort, wem etwas gehört?' },
  D: { name: 'Demonstrativpronomen', hilfe: 'zeigt auf etwas', sagt: 'zeigt genau auf etwas', frage: 'Zeigt das Wort genau auf etwas?' },
  R: { name: 'Relativpronomen', hilfe: 'leitet einen Nebensatz ein', sagt: 'leitet nach dem Komma einen Nebensatz ein', frage: 'Leitet das Wort nach dem Komma einen Nebensatz ein?' },
  I: { name: 'Indefinitpronomen', hilfe: 'bleibt allgemein', sagt: 'bleibt allgemein und nennt niemanden und nichts genau', frage: 'Bleibt das Wort allgemein, ohne jemanden oder etwas genau zu nennen?' },
}
/* Einzelne Wörter: Zweideutige (das, sie, ihr, sein) kommen nur im Satz vor */
const EINZELN: Partial<Record<Sorte, string[]>> = {
  A: 'der, die, den, dem, ein, eine, einen, einem, einer, eines'.split(', '), P: 'ich, du, er, wir, mich, dich, mir, dir, ihn, ihm, uns, euch'.split(', '),
  O: 'mein, dein, unser, euer, meine, deine, seine, unsere, eure, meinen, deinem, seinem'.split(', '), D: 'dieser, diese, dieses, diesen, diesem, jener, jene, jenes, jenen, jenem'.split(', '),
}
const IM_SATZ = `Der Film, R^den I^jemand empfohlen hat, gefällt P^mir.
O^Mein Velo ist neu, D^dieses gehört der Frau, R^die dort steht.
I^Niemand kennt das Lied, R^das P^du singst.
P^Wir suchen den Hund, R^der O^unsere Wurst gestohlen hat.
D^Jene Frau, R^die dort wartet, ist O^meine Tante.
I^Alle bewundern die Torte, R^die P^ich gebacken habe.
Das Haus, in R^dem P^er wohnt, gehört O^seinem Onkel.
P^Ich mag D^diesen Pullover lieber als O^deinen Mantel.
I^Jemand hat O^unseren Zaun bemalt, R^der frisch gestrichen war.
Die Schüler, R^denen P^sie hilft, lernen D^dieses Gedicht.
I^Etwas raschelt in O^deiner Tasche, R^die am Boden liegt.
D^Diese Suppe schmeckt I^allen, nur P^mir nicht.
Der Ball, R^den P^ihr sucht, liegt in O^eurem Garten.
I^Jeder liest O^sein Buch, R^das er mitgebracht hat.
D^Dieser Mann hat P^uns geholfen, aber I^keiner kennt den Namen.
Der Bus, auf R^den P^wir warten, kommt aus D^jener Stadt.
I^Niemand findet O^ihren Ring, R^der aus Gold ist.
P^Er vertraut D^jenem Arzt, R^der in Bern arbeitet.
O^Unsere Katze liebt I^jeden, R^der freundlich ist.
P^Dir hat I^jemand O^deinen Stift zurückgebracht.
D^Jenes Bild, R^das im Flur hängt, hat I^jemand gestohlen.
Das Mädchen, R^dem P^ich schreibe, kennt O^meinen Cousin.
I^Einige finden D^diese Aufgabe leicht, P^ich aber nicht.
O^Eure Nachbarin sucht den Vogel, R^der P^euch geweckt hat.`
export function pronomenSortieren(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9600 + s)
  const korb = (l: Sorte[]) => ({ koerbe: l.map((x) => SORTE[x].name), hilfe: l.map((x) => SORTE[x].hilfe), fragen: l.map((x) => SORTE[x].frage) })
  if (s === 3) return zeilen(IM_SATZ).map((zeile): Roh => {
    const w = pronomenLesen(zeile), { satz, karten } = satzKarten(w), pr = w.filter((x) => x.z), da = new Set(pr.map((x) => x.z as Sorte))
    const extra = (['P', 'O', 'D', 'R', 'I'] as Sorte[]).filter((x) => !da.has(x))[0], sorten = (['P', 'O', 'D', 'R', 'I'] as Sorte[]).filter((x) => da.has(x) || x === extra)
    return {
      art: 't3', frage: 'Welchen Namen haben die orangen Wörter? Lege sie in den richtigen Korb.', weg: pr.map((x) => `«${nurWort(x.t)}» ${SORTE[x.z as Sorte].sagt}: ${SORTE[x.z as Sorte].name}.`).join(' '),
      spiel: { art: 'sKoerbe', ...korb(sorten), karten, richtig: pr.map((x) => sorten.indexOf(x.z as Sorte)), satz, tipp: '' },
      hinweise: ['Beginne mit dem Wort, das für eine bestimmte Person steht oder zeigt, wem etwas gehört.', 'Lies bei jedem Korb die kurze Hilfe und frage damit bei jedem Wort.', 'Prüfe zuerst: Welches Wort leitet nach einem Komma einen Nebensatz ein? Gibt es keines, bleibt dieser Korb leer.'],
      schritte: () => pr.map((x) => {
        const so = SORTE[x.z as Sorte], fest = marken(w, (y) => y === x), lob = `«${nurWort(x.t)}» ${so.sagt}. Es ist ein ${so.name}.`
        return { titel: `«${nurWort(x.t)}» prüfen`, auftrag: `Was stimmt für «${nurWort(x.t)}»?`, bild: { art: 'satz', spiel: satzSpiel(w.map((y) => y.t), fest, 3), vorher: fest, nachher: fest }, label: '', art: 'wahl', wahl: sorten.map((y) => SORTE[y].sagt), richtig: so.sagt, tipp: 'Lies den ganzen Satz. Was sagt das Wort aus?', loesung: lob, lob } satisfies ErkKarte
      }),
    }
  })
  const sorten: Sorte[] = s === 1 ? ['A', 'P', 'O'] : ['A', 'P', 'O', 'D']
  const vorrat = new Map<Sorte, string[]>()
  const zieh = (x: Sorte, n: number) => { const r: string[] = []; while (r.length < n) { if (!vorrat.get(x)?.length) vorrat.set(x, mische(z, EINZELN[x]!)); const w = vorrat.get(x)!.pop()!; if (!r.includes(w)) r.push(w) } return r }
  return Array.from({ length: 24 }, (_, i): Roh => {
    const zahl = s === 1 ? [[2, 2, 1], [2, 1, 2], [1, 2, 2]][i % 3] : [[1, 1, 2, 2], [1, 2, 1, 2], [2, 1, 1, 2], [1, 2, 2, 1]][i % 4]
    const w = mische(z, sorten.flatMap((x, k) => zieh(x, zahl[k]).map((t) => ({ t: t.toUpperCase(), x }))))
    const liste = (l: typeof w) => l.map((x) => x.t).join(', ')
    /** Dieselbe Frage bei allen Wörtern */
    const durch = (x: Sorte, da: typeof w) => { const ja = da.filter((y) => y.x === x), lob = `${liste(ja)}: ${ja.length > 1 ? `Das sind ${SORTE[x].name}` : `Das ist ein ${SORTE[x].name}`}.`
      return spielKarte(SORTE[x].name, `Frage bei jedem Wort: ${SORTE[x].frage}`, { art: 'sKoerbe', koerbe: ['Ja', 'Nein'], karten: da.map((y) => y.t), richtig: da.map((y) => (y.x === x ? 0 : 1)), tipp: x === 'O' ? 'Setze ein Nomen dahinter: «… Velo». Weisst du dann, wem es gehört?' : x === 'P' ? 'Kann das Wort allein stehen, zum Beispiel «… lacht» oder «Sie sieht …»?' : 'Zeige beim Lesen mit dem Finger auf etwas. Passt das Wort dazu?' }, lob, x === 'O' ? 'Setze ein Nomen dahinter. Weisst du dann, wem es gehört?' : x === 'P' ? 'Welche Wörter stehen für eine Person, ohne Nomen danach?' : 'Welche Wörter sagen: genau das hier oder das dort?') }
    return {
      art: `t${s}`, frage: 'Welches Pronomen gehört in welchen Korb? Sortiere die Karten.', weg: `${sorten.map((x) => `${SORTE[x].name}: ${liste(w.filter((y) => y.x === x))}`).join('. ')}.`,
      spiel: { art: 'sKoerbe', ...korb(sorten), karten: w.map((x) => x.t), richtig: w.map((x) => sorten.indexOf(x.x)), tipp: '' } as SpracheSpiel,
      hinweise: ['Beginne mit den Wörtern, die für eine Person stehen.', s === 1 ? 'Personalpronomen stehen für eine Person oder Sache. Possessivpronomen zeigen, wem etwas gehört. Artikel sind Formen von «der» oder «ein».' : 'Possessivpronomen zeigen, wem etwas gehört. Demonstrativpronomen zeigen genau auf etwas. Artikel sind Formen von «der» oder «ein».', 'Prüfe zuerst bei jedem Wort: Zeigt es, wem etwas gehört? Lege diese Karten in ihren Korb.'],
      schritte: () => { const ohneO = w.filter((x) => x.x !== 'O'), ohneD = ohneO.filter((x) => x.x !== 'D'); return s === 1 ? [durch('O', w), durch('P', ohneO)] : [durch('O', w), durch('D', ohneO), durch('P', ohneD)] },
    }
  })
}
