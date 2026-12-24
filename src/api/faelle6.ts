/*
  «Nomen und die 4 Fälle», Level 6: Fälle nach Präpositionen, «Wo?» und «Wohin?» (docs/FAELLE-STUFE-6.md).
  Jeder Satz ist von Hand bestimmt und kommt nur einmal vor, auch nicht in Level 2 bis 5. Nicht dabei: Präpositionen mit Genitiv (wegen, trotz),
  Lücken, vor denen man die Wörter zusammenzieht (zum Arzt, im Wald), männliche Nomen mit besonderer Endung (dem Löwen)
  und Verben, bei denen «Wo?» und «Wohin?» beide passen (verschwinden, sich verstecken).
*/
import type { ErkKarte } from './erklaerungKarte'
import { gross, lies, malen, wahlKarte, zeilen, type Fall } from './faelle2'
import { denDem, forme, ohnePlus } from './faelle3'
import { mische, zufallVon } from './grundStufe1'
import { ortSvg, type OrtBild, type Verhaeltnis } from './ortBild'
import { FALLNAMEN, nurWort, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

/* ---------- Präpositionen mit festem Fall ---------- */
interface Praep { p: string; f: Fall; satz: string; /** Männliches Nomen für die Probe */ wort: string; /** Beispielsatz für den dritten Hinweis */ muster: string }
const praep = (t: string, f: Fall): Praep[] => zeilen(t).map((x) => { const [p, satz, wort, muster] = x.split('|'); return { p, f, satz, wort, muster } })
const DAT = praep(`
aus|Ich trinke aus □.|Becher|Der Hase hüpft aus dem Käfig.
bei|Ich wohne bei □.|Onkel|Der Hund bleibt bei dem Hirten.
mit|Ich spiele mit □.|Hund|Ich spiele mit dem Ball.
nach|Ich dusche nach □.|Sport|Nach dem Kurs lese ich.
seit|Ich warte seit □.|Morgen|Seit dem Abend schneit es.
von|Ich erzähle von □.|Ausflug|Ich träume von dem Drachen.
zu|Ich gehe zu □.|Arzt|Ich renne zu dem Ball.`, 2)
const AKK = praep(`
durch|Ich krieche durch □.|Tunnel|Wir laufen durch den Schnee.
für|Ich singe für □.|Opa|Das Futter ist für den Esel.
gegen|Ich spiele gegen □.|Bruder|Der Ball fliegt gegen den Pfosten.
ohne|Ich gehe ohne □.|Hund|Ohne den Ball spielen wir nicht.
um|Ich renne um □.|Baum|Wir tanzen um den Brunnen.`, 1)
const FEST = new Map([...DAT, ...AKK].map((x) => [x.p, x]))
const mitForm = (x: Praep, f: Fall) => x.satz.replace('□', `${f === 2 ? 'dem' : 'den'} ${x.wort}`)
const kurz = (p: string) => `${p} den Hund, ${p} dem Hund`
const welche = (p: string) => `Schau auf «${p}». Welcher Fall steht danach?`

/** «den» oder «dem» nach der Präposition einsetzen */
const probe = (x: Praep, titel: string, danach = '') => denDem(titel, '', x.satz.split('□')[0].trim(), '.', x.wort, x.f, (p) => `«${p}» passt. Nach «${x.p}» steht der ${FALLNAMEN[x.f]}.${danach}`)
/** Die Präposition gleitet zu ihrer Gruppe */
function gruppe(x: Praep): ErkKarte {
  const l = x.f === 2 ? DAT : AKK, rest = l.filter((y) => y !== x).map((y) => y.p).join(', ')
  return wahlKarte('Eine Gruppe', `Diese Präpositionen gehören zusammen: ${l.map((y) => y.p).join(', ')}. Welcher Fall steht nach ihnen?`, { art: 'zusammen', teile: [`${rest},\u00a0`, x.p] }, [...FALLNAMEN], FALLNAMEN[x.f], `Denk an die Karte vorher: «${mitForm(x, x.f)}»`, `Nach diesen ${l.length} Präpositionen steht immer der ${FALLNAMEN[x.f]}.`)
}

/** Schwer: die Satzteile nach den Präpositionen, {Akkusativ} und [Dativ] */
const MARKIERT = `
Nach [der Schule] fahre ich ohne {meinen Bruder} zu [meiner Tante].
Mit [meinem Hund] renne ich durch {den Wald} und um {den See}.
Für {den Ausflug} holt Mia mit [ihrer Schwester] Brot aus [der Küche].
Seit [einer Woche] wohnt Tim bei [seinem Onkel] und spielt ohne {seine Freunde}.
Das Paket von [meiner Oma] ist für {meinen Vater} und kommt aus [dem Ausland].
Nach [dem Essen] läuft Lea mit [ihrem Vater] um {das Haus}.
Unser Team spielt ohne {den Torwart} gegen {eine Mannschaft} aus [der Stadt].
Der Dieb klettert durch {das Fenster} und flieht mit [dem Geld] aus [dem Haus].
Bei [einem Gewitter] gehe ich nicht ohne {meine Jacke} aus [der Hütte].
Nach [den Ferien] kämpft Ben für {seine Klasse} gegen {den Meister}.
Seit [dem Unfall] fährt Papa nur mit [einem Helm] durch {die Stadt}.
Die Kinder rennen aus [dem Zimmer] durch {den Gang} zu [der Lehrerin].
Ohne {einen Plan} wandern wir mit [der Gruppe] um {den Berg}.
Bei [meiner Grossmutter] gibt es nach [dem Spiel] Kuchen für {alle Kinder}.
Das Velo rollt ohne {den Fahrer} gegen {eine Mauer} bei [der Kirche].
Noah kommt mit [einem Korb] aus [dem Garten] und geht um {die Ecke}.
Gegen {den Durst} trinkt Lea nach [dem Rennen] Wasser aus [einer Flasche].
Um {den Tisch} sitzen wir mit [den Gästen] und singen für {das Geburtstagskind}.
Nach [einer Pause] klettert Ben ohne {ein Seil} durch {die Höhle}.
Für {seinen Trick} holt der Zauberer ohne {ein Wort} eine Taube aus [dem Hut].
Von [der Haltestelle] gehen wir durch {den Park} zu [unserer Wohnung].
Bei [der Prüfung] hilft mir ein Brief von [meinem Bruder] gegen {die Angst}.
Mit [der Fähre] fahren wir um {die Insel} und zu [den Delfinen].
Seit [einem Monat] übt Mia ohne {eine Pause} für {das Konzert}.`

export function praepSortieren(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(MARKIERT).map((t): Roh => {
    const x = lies(t, 0), da = x.rolle.flatMap((r, i) => (r ? [i] : [])), start = da.filter((i) => x.rolle[i - 1] !== x.rolle[i] || /[\]}]/.test(t.split(' ')[i - 1]))
    const anfang = (i: number) => start.filter((k) => k <= i).at(-1)!, ende = (k: number) => da.filter((i) => anfang(i) === k).at(-1)!
    const vor = (i: number) => x.woerter[anfang(i) - 1].toLowerCase(), teil = (k: number) => x.woerter.slice(k, ende(k) + 1).map(nurWort).join(' ')
    const spiel: SatzSpiel = { ...malen(x, [6, 7, 8, 9]), nur: da, teile: x.woerter.map((_, i) => (da.includes(i) ? teil(anfang(i)) : '')),
      fragen: x.woerter.map((_, i) => (da.includes(i) ? `Prüfe «${teil(anfang(i))}» nach «${vor(i)}». Sage laut: ${kurz(vor(i))}. Was klingt richtig?` : '')) }
    const n = start.filter((k) => x.rolle[k] === '8').length, erst = FEST.get(vor(start[0]))!
    return {
      art: 'p3', frage: 'In welchem Fall stehen die umrandeten Satzteile? Male sie in der richtigen Farbe an.', weg: start.map((k) => `«${vor(k)} ${teil(k)}»: ${FALLNAMEN[Number(x.rolle[k]) - 6]}.`).join(' '), spiel,
      hinweise: ['Welche Präposition steht vor jedem Satzteil?', PROBE, `${n === 1 ? 'Ein Satzteil gehört' : 'Zwei Satzteile gehören'} zum Dativ.`],
      schritte: () => [probe(erst, 'Die erste Präposition'), gruppe(erst)],
    }
  })
  const z = zufallVon(9890 + s), schon = new Set<string>(), VERTEILT = s === 1 ? [[2, 2], [1, 3], [2, 2], [3, 1]] : [[3, 2], [2, 3]]
  return Array.from({ length: 24 }, (_, i): Roh => {
    const [a, b] = VERTEILT[i % VERTEILT.length]
    let l: Praep[]
    do l = [...mische(z, AKK).slice(0, a), ...mische(z, DAT).slice(0, b)]; while (schon.has(l.map((x) => x.p).sort().join()))
    schon.add(l.map((x) => x.p).sort().join())
    const w = mische(z, l), koerbe = ['Akkusativ', 'Dativ'], zeigen = w.find((x) => x.f === (i % 2 ? 1 : 2))!
    return {
      art: `p${s}`, frage: 'Welcher Fall steht nach der Präposition? Lege jede Karte in den richtigen Korb.', weg: `${koerbe.map((k, n) => `${k}: ${w.filter((x) => x.f === n + 1).map((x) => x.p).join(', ')}`).join('. ')}.`,
      spiel: { art: 'sKoerbe', koerbe, karten: w.map((x) => (s === 1 ? x.satz.replace(/^I/, 'i').replace('□.', '…') : x.p)), richtig: w.map((x) => x.f - 1), tipp: 'Setze nach jeder Präposition ein Nomen ein.',
        tipps: w.map((x) => `Prüfe «${x.p}». Sage laut: «${mitForm(x, 1)}» «${mitForm(x, 2)}» Was klingt richtig?`) },
      hinweise: ['Setze nach jeder Präposition ein Nomen ein.', PROBE, `${b === 1 ? 'Eine Karte gehört' : `${b === 2 ? 'Zwei' : 'Drei'} Karten gehören`} zum Dativ.`],
      schritte: () => [probe(zeigen, 'Ein Nomen einsetzen'), gruppe(zeigen)],
    }
  })
}
const PROBE = 'Probiere «den Hund» und «dem Hund». «den Hund» ist Akkusativ, «dem Hund» ist Dativ.'

/* ---------- Form nach der Präposition ---------- */
const FORMEN = [`
der Zug|Wir fahren mit □.
die Grossmutter|Die Blumen sind für □.
der Tunnel|Der Bus fährt durch □.
die Schule|Ich komme gerade aus □.
das Haus|Der Hund rennt um □.
das Training|Nach □ bin ich müde.
der Regen|Ohne □ wächst kein Gras.
die Ärztin|Ich gehe zu □.
das Tor|Der Ball prallt gegen □.
die Nachbarin|Der Schlüssel liegt bei □.
der Löffel|Das Baby isst mit □.
der Baum|Das Auto rollt gegen □.
der Sommer|Seit □ habe ich einen Hund.
die Brille|Ohne □ sehe ich schlecht.
das Glas|Ich trinke aus □.
der Sieger|Die Medaille ist für □.
die Tante|Der Brief kommt von □.
der Film|Nach □ gehen wir heim.
die Stadt|Wir spazieren durch □.
der See|Wir wandern um □.
das Messer|Papa schneidet das Brot mit □.
die Pause|Seit □ regnet es.
das Baby|Die Rassel ist für □.
der Koffer|Ich nehme das Buch aus □.`, `
mein Bruder|Das Geschenk ist für □.
deine Schwester|Ich spiele gern mit □.
ein Schirm|Er geht ohne □ hinaus.
meine Freunde+|Ich bastle oft mit □.
dieser Wald|Der Weg führt durch □.
ein Monat|Seit □ lerne ich Klavier.
meine Eltern+|Ohne □ verreise ich nie.
dein Onkel|Wir essen heute bei □.
dieser Platz|Um □ stehen hohe Bäume.
ein Fenster|Der Vogel fliegt gegen □.
mein Zimmer|Ich komme sofort aus □.
die Ferien+|Nach □ beginnt die Schule.
ein Freund|Das Paket ist von □.
diese Mannschaft|Wir spielen morgen gegen □.
ein Hammer|Sie schlägt den Nagel mit □ ein.
meine Klasse|Ich backe einen Kuchen für □.
dein Zahnarzt|Ich begleite dich zu □.
eine Stunde|Seit □ warten wir.
meine Handschuhe+|Ohne □ friere ich.
ein Garten|Der Bach fliesst durch □.
die Zwillinge+|Ich wohne bei □.
ein Unfall|Nach □ ruft man die Polizei.
dein Geburtstag|Der Ballon ist für □.
diese Kiste|Die Katze klettert aus □.`, `
die Ferien+, meine Freunde+|Nach □ spiele ich mit □.
der Regen, ein Schirm|Durch □ gehe ich ohne □.
meine Tante, ein Bus|Zu □ fahre ich mit □.
ein Jahr, mein Vater|Seit □ wohne ich bei □.
die Schule, mein Bruder|Aus □ komme ich heute ohne □.
ein Streit, meine Schwester|Nach □ bastle ich etwas für □.
der Bahnhof, eine Baustelle|Die Strasse um □ führt durch □.
das Spiel, eine Pause|Nach □ üben wir ohne □ weiter.
ein Monat, das Konzert|Seit □ üben wir für □.
meine Grosseltern+, der Garten|Bei □ rennen wir durch □.
ein Schlüssel, die Wohnung|Ohne □ komme ich nicht aus □.
mein Teddy, das Bett|Mit □ steige ich aus □.
eine Freundin, die Reise|Von □ habe ich ein Spiel für □.
ein Löffel, der Topf|Mit □ esse ich direkt aus □.
die Kinder+, der Baum|Mit □ tanzen wir um □.
ein Sturm, das Dach|Nach □ tropft es durch □.
der Sieg, die Eltern+|Nach □ läuft er zu □.
ein Trainer, der Meister|Ohne □ spielen wir gegen □.
die Klasse, ein See|Mit □ wandern wir um □.
die Kälte, eine Decke|Gegen □ schützen wir uns mit □.
ein Fenster, der Keller|Durch □ flieht der Dieb aus □.
das Frühstück, meine Katze|Seit □ spiele ich mit □.
dein Besuch, die Küche|Für □ holen wir Gläser aus □.
eine Reise, die Nachbarin|Nach □ hole ich den Hund bei □.`].map((t) => zeilen(t).map((x) => {
  const [g, satz] = x.split('|'), grund = g.split(', '), teile = satz.split('□')
  const ps = grund.map((_, i) => FEST.get(teile[i].trim().split(' ').at(-1)!.toLowerCase())!), formen = grund.map((y, i) => forme(y, ps[i].f))
  return { grund, satz, ps, formen, ganz: teile.map((y, i) => y + (formen[i] ?? '')).join('') }
}))
const farbeVon = (k: string) => (k ? '5' : '')
/** Die Präposition im Satz antippen. Die Lücken stehen als «…» da */
function praepAntippen(satz: string, ps: Praep[]): ErkKarte {
  const woerter = satz.replace(/□/g, '…').split(' '), an = woerter.map((w, i) => (woerter[i + 1]?.startsWith('…') ? w : ''))
  const zwei = ps.length > 1
  return spielKarte(zwei ? 'Die Präpositionen' : 'Die Präposition', zwei ? 'Welche Wörter stehen direkt vor einer Lücke? Tippe die zwei Präpositionen an.' : 'Welches Wort steht direkt vor der Lücke? Tippe die Präposition an.',
    { art: 'sSatz', woerter, farben: [5], richtig: an.map(farbeVon), fallen: woerter.map((w) => (w.startsWith('…') ? 'Hier ist die Lücke. Gesucht ist das Wort davor.' : `«${nurWort(w)}» steht nicht direkt vor ${zwei ? 'einer' : 'der'} Lücke.`)), fehlt: 'Schau auf das Wort vor jeder Lücke.' }, `${ps.map((x) => `«${x.p}»`).join(' und ')} ${zwei ? 'bestimmen' : 'bestimmt'} den Fall.`)
}

export function formNachPraep(s: Schwierigkeit): Roh[] {
  return FORMEN[s - 1].map(({ grund, satz, ps, formen, ganz }): Roh => ({
    art: `n${s}${ps.map((x) => x.f).join('')}`, frage: s === 3 ? 'Setze die Wörter der Reihe nach in der richtigen Form ein.' : `Setze «${ohnePlus(grund[0])}» in der richtigen Form ein.`,
    weg: `${ganz} ${ps.map((x) => `Nach «${x.p}» steht der ${FALLNAMEN[x.f]}.`).join(' ')}`,
    spiel: { art: 'sFall', satz, grund: grund.map(ohnePlus), richtig: formen, eigen: ps.map((x) => welche(x.p)) },
    hinweise: [s === 3 ? 'Welche Präposition steht vor jeder Lücke?' : 'Welche Präposition steht vor der Lücke?', 'Probiere nach der Präposition «den Hund» und «dem Hund». Was klingt richtig?', `Ein ähnlicher Satz mit «${ps[0].p}» als Muster: «${ps[0].muster}»`],
    schritte: () => [praepAntippen(satz, ps), ...ps.map((x, i) => probe(x, `Nach «${x.p}»`, ` Also: ${x.p} ${formen[i]}.`))],
  }))
}

/* ---------- Wo oder wohin? ---------- */
/** Dativ antwortet auf «Wo?», Akkusativ auf «Wohin?» */
const ORTFRAGE = ['', 'Wohin', 'Wo']
/** Nomen:Genitiv | Satz | Fall | Frage ohne Fragewort */
const WAEHLEN = `
Tisch:Tisches|Das Buch liegt auf □.|D|liegt das Buch
Teppich:Teppichs|Der Hund legt sich auf □.|A|legt sich der Hund
Stuhl:Stuhles|Die Jacke hängt über □.|D|hängt die Jacke
Schrank:Schrankes|Mama stellt den Koffer auf □.|A|stellt Mama den Koffer
Baum:Baumes|Wir sitzen unter □.|D|sitzen wir
Zaun:Zaunes|Ich werfe den Ball über □.|A|werfe ich den Ball
Spiegel:Spiegels|Tim steht vor □.|D|steht Tim
Ofen:Ofens|Opa legt das Holz neben □.|A|legt Opa das Holz
Korb:Korbes|Die Katze schläft neben □.|D|schläft die Katze
Fernseher:Fernsehers|Lea setzt sich vor □.|A|setzt sich Lea
Berg:Berges|Die Wolke schwebt über □.|D|schwebt die Wolke
Busch:Busches|Ich stelle mich hinter □.|A|stelle ich mich
Balkon:Balkons|Die Pflanze steht auf □.|D|steht die Pflanze
Herd:Herdes|Der Koch stellt die Pfanne auf □.|A|stellt der Koch die Pfanne
Sessel:Sessels|Mein Grossvater sitzt auf □.|D|sitzt mein Grossvater
Kühlschrank:Kühlschrankes|Er klebt den Zettel neben □.|A|klebt er den Zettel
Computer:Computers|Der Drucker steht neben □.|D|steht der Drucker
Teller:Tellers|Ich lege das Messer neben □.|A|lege ich das Messer
Turm:Turmes|Die Fahne weht auf □.|D|weht die Fahne
Schreibtisch:Schreibtisches|Ich schiebe den Papierkorb unter □.|A|schiebe ich den Papierkorb
Vorhang:Vorhangs|Das Kind steht hinter □.|D|steht das Kind
Eingang:Eingangs|Ich stelle das Velo vor □.|A|stelle ich das Velo
Regenschirm:Regenschirms|Wir warten unter □.|D|warten wir
Kopf:Kopfes|Sie zieht die Mütze über □.|A|zieht sie die Mütze`
const TIPPEN = `
die Wand|Ich hänge das Bild an □.|A|hänge ich das Bild
das Bett|Die Schuhe liegen unter □.|D|liegen die Schuhe
die Tür|Der Hund wartet vor □.|D|wartet der Hund
das Sofa|Mia legt sich auf □.|A|legt sich Mia
meine Schwester|Ich setze mich neben □.|A|setze ich mich
die Stadt|Das Flugzeug kreist über □.|D|kreist das Flugzeug
das Regal|Papa stellt die Vase auf □.|A|stellt Papa die Vase
die Kinder+|Der Clown steht zwischen □.|D|steht der Clown
ein Baum|Das Zelt steht unter □.|D|steht das Zelt
die Bücher+|Ich lege den Zettel zwischen □.|A|lege ich den Zettel
die Küche|Oma kocht in □.|D|kocht Oma
die Tasche|Ich packe das Heft in □.|A|packe ich das Heft
mein Haus|Das Auto parkt hinter □.|D|parkt das Auto
die Decke|Tim steckt die Füsse unter □.|A|steckt Tim die Füsse
die Schule|Viele Velos stehen vor □.|D|stehen viele Velos
das Fenster|Ich stelle den Kaktus vor □.|A|stelle ich den Kaktus
eine Bank|Der alte Mann sitzt auf □.|D|sitzt der alte Mann
ein Teller|Sie legt das Brot auf □.|A|legt sie das Brot
die Häuser+|Ein Seil hängt zwischen □.|D|hängt ein Seil
ein Haken|Er hängt den Mantel an □.|A|hängt er den Mantel
die Brücke|Wir stehen auf □.|D|stehen wir
meine Eltern+|Ich setze mich zwischen □.|A|setze ich mich
ein Schrank|Der Besen steht neben □.|D|steht der Besen
dein Kissen|Ich lege den Brief unter □.|A|lege ich den Brief`
/** Grundform | zwei Sätze | Fälle | Frage zum ersten Satz | Frage zum zweiten Satz */
const ZWEI = `
das Haus|Ich stelle das Velo hinter □. Jetzt steht es hinter □.|AD|stelle ich das Velo|steht es
der Schrank|Der Koffer steht neben □. Ich habe ihn neben □ gestellt.|DA|steht der Koffer|habe ich ihn gestellt
der Tisch|Tim legt den Stift auf □. Jetzt liegt er auf □.|AD|legt Tim den Stift|liegt er
die Wand|Papa hängt die Uhr an □. Jetzt hängt sie an □.|AD|hängt Papa die Uhr|hängt sie
die Treppe|Der Roller liegt auf □. Ben hat ihn auf □ gelegt.|DA|liegt der Roller|hat Ben ihn gelegt
das Bett|Lea schiebt die Kiste unter □. Nun steht sie unter □.|AD|schiebt Lea die Kiste|steht sie
die Tür|Ich stelle die Stiefel vor □. Morgen stehen sie noch vor □.|AD|stelle ich die Stiefel|stehen sie
das Fenster|Die Blume steht vor □. Oma hat sie vor □ gestellt.|DA|steht die Blume|hat Oma sie gestellt
der Ofen|Die Katze legt sich neben □. Den ganzen Tag liegt sie neben □.|AD|legt sich die Katze|liegt sie
die Bäume+|Wir hängen die Schnur zwischen □. Bald hängt Wäsche zwischen □.|AD|hängen wir die Schnur|hängt Wäsche
der Herd|Der Topf steht auf □. Der Koch hat ihn auf □ gestellt.|DA|steht der Topf|hat der Koch ihn gestellt
die Tasche|Mia steckt den Apfel in □. Am Mittag ist er noch in □.|AD|steckt Mia den Apfel|ist er
das Dach|Der Vogel setzt sich auf □. Er singt lange auf □.|AD|setzt sich der Vogel|singt er
die Garage|Das Auto steht hinter □. Mama hat es hinter □ gestellt.|DA|steht das Auto|hat Mama es gestellt
mein Stuhl|Ich hänge die Jacke über □. Jetzt hängt sie über □.|AD|hänge ich die Jacke|hängt sie
das Kissen|Der Zahn liegt unter □. Das Kind hat ihn unter □ gelegt.|DA|liegt der Zahn|hat das Kind ihn gelegt
die Matratze|Das Kind setzt sich auf □. Es sitzt still auf □.|AD|setzt sich das Kind|sitzt es
der Vorhang|Ben stellt sich hinter □. Er steht leise hinter □.|AD|stellt sich Ben|steht er
die Hefte+|Das Foto liegt zwischen □. Ich habe es zwischen □ gelegt.|DA|liegt das Foto|habe ich es gelegt
meine Freundinnen+|Ich setze mich zwischen □. Nun sitze ich zwischen □.|AD|setze ich mich|sitze ich
ein Haken|Der Helm hängt an □. Noah hat ihn an □ gehängt.|DA|hängt der Helm|hat Noah ihn gehängt
die Schublade|Die Schere liegt in □. Papa hat sie in □ gelegt.|DA|liegt die Schere|hat Papa sie gelegt
die Kirche|Der Fahrer stellt den Bus vor □. Eine Stunde steht der Bus vor □.|AD|stellt der Fahrer den Bus|steht der Bus
der Spiegel|Der Kamm liegt vor □. Lea hat ihn vor □ gelegt.|DA|liegt der Kamm|hat Lea ihn gelegt`
const beideFragen = (rest: string) => [`Wo ${rest}?`, `Wohin ${rest}?`]
const frageTipp = (rest: string) => `Frage mit dem Verb: «${beideFragen(rest).join('» oder «')}» Welche Frage passt?`
const verlangt = (f: Fall) => `«${ORTFRAGE[f]}?» verlangt den ${FALLNAMEN[f]}.`
const WO_HINWEISE = (f: Fall): [string, string, string] => ['Ist etwas schon an diesem Ort, oder kommt es erst dorthin?', '«Wo?» verlangt den Dativ, «Wohin?» den Akkusativ.', `Ein ähnlicher Satz mit derselben Frage als Muster: «${f === 2 ? 'Der Vogel sitzt auf dem Ast.' : 'Der Vogel setzt sich auf den Ast.'}»`]

type Zusatz = { svg?: string; alt?: string }
/** Zuerst die Frage zum Verb, dann gleitet die passende Form in den Satz */
function zweiKarten(satz: string, grund: string, f: Fall, rest: string, titel: [string, string] = ['Wo oder wohin?', 'Die passende Form'], bild: Zusatz = {}, tipp = 'Ist es schon dort, oder kommt es erst dorthin?'): ErkKarte[] {
  const [vor, nach] = satz.split('□').map((t) => t.trim()), formen = [forme(grund, 1), forme(grund, 2)], passt = formen[f - 1]
  return [
    wahlKarte(titel[0], 'Welche Frage passt?', { art: 'wortprobe', still: true, wort: '', satz: [vor, nach], form: '…', wortart: null, ...bild }, beideFragen(rest), `${ORTFRAGE[f]} ${rest}?`, tipp, verlangt(f)),
    wahlKarte(titel[1], `${verlangt(f)} Passt «${formen[0]}» oder «${formen[1]}»?`, { art: 'wortprobe', wort: passt, satz: [vor, nach], form: passt, raten: true, wortart: 6 + f, schild: FALLNAMEN[f], ...bild }, formen, passt, `Setze ein: ${f === 2 ? 'auf dem Ast' : 'auf den Ast'}. Welche Form gehört zum gleichen Fall?`, `${vor} ${passt}${nach === '.' ? '.' : ` ${nach}`} Das ist der ${FALLNAMEN[f]}.`),
  ]
}

export function woOderWohin(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(WAEHLEN).map((t): Roh => {
    const [w, satz, fall, rest] = t.split('|'), [wort, genitiv] = w.split(':'), f: Fall = fall === 'D' ? 2 : 1, formen = [`der ${wort}`, `den ${wort}`, `dem ${wort}`, `des ${genitiv}`]
    const falsch = ['Das ist der Nominativ. Er sagt, wer oder was etwas tut.', '', '', 'Das ist der Genitiv. Er antwortet auf «Wessen?».']
    return {
      art: `o1${f}`, frage: `«${satz}» Welche Form passt in die Lücke?`, weg: `${ORTFRAGE[f]} ${rest}? ${satz.replace('□', formen[f])} Das ist der ${FALLNAMEN[f]}.`,
      wahl: [f, ...[0, 1, 2, 3].filter((k) => k !== f)].map((k) => ({ text: formen[k], feedback: k === f ? '' : falsch[k] || frageTipp(rest) })), hinweise: WO_HINWEISE(f), schritte: () => zweiKarten(satz, `der ${wort}`, f, rest),
    }
  })
  if (s === 2) return zeilen(TIPPEN).map((t): Roh => {
    const [grund, satz, fall, rest] = t.split('|'), f: Fall = fall === 'D' ? 2 : 1, richtig = forme(grund, f)
    return {
      art: `o2${f}`, frage: `Setze «${ohnePlus(grund)}» in der richtigen Form ein.`, weg: `${ORTFRAGE[f]} ${rest}? ${satz.replace('□', richtig)} Das ist der ${FALLNAMEN[f]}.`,
      spiel: { art: 'sFall', satz, grund: [ohnePlus(grund)], richtig: [richtig], eigen: [frageTipp(rest)] }, hinweise: WO_HINWEISE(f), schritte: () => zweiKarten(satz, grund, f, rest),
    }
  })
  return zeilen(ZWEI).map((t): Roh => {
    const [grund, satz, folge, ...rest] = t.split('|'), faelle: Fall[] = folge === 'AD' ? [1, 2] : [2, 1], g = ohnePlus(grund), formen = faelle.map((f) => forme(grund, f)), saetze = satz.split(/(?<=\.) /)
    return {
      art: `o3${folge}`, frage: `Setze «${g}» zweimal in der richtigen Form ein.`, weg: faelle.map((f, i) => `${saetze[i].replace('□', formen[i])} (${ORTFRAGE[f]}? ${FALLNAMEN[f]})`).join(' '),
      spiel: { art: 'sFall', satz, grund: [g, g], richtig: formen, eigen: rest.map((r, i) => `Prüfe die ${i ? 'zweite' : 'erste'} Lücke. ${frageTipp(r)}`) },
      hinweise: ['Lies beide Sätze. Wo kommt etwas erst an den Ort, und wo ist es schon dort?', WO_HINWEISE(1)[1], 'Zwei ähnliche Sätze als Muster: «Der Vogel setzt sich auf den Ast.» «Der Vogel sitzt auf dem Ast.»'],
      schritte: () => faelle.flatMap((f, i) => zweiKarten(saetze[i], grund, f, rest[i], [`Der ${i ? 'zweite' : 'erste'} Satz`, `Die ${i ? 'zweite' : 'erste'} Form`])),
    }
  })
}

/* ---------- Welcher Satz passt zum Bild? ---------- */
const DIE_FIGUR: Record<string, 'der' | 'die' | 'das'> = { Katze: 'die', Hund: 'der', Maus: 'die', Kind: 'das', Vogel: 'der', Biene: 'die', Frosch: 'der', Hase: 'der', Ente: 'die', Ball: 'der', Auto: 'das', Bus: 'der' }
/** Figur Verb | Präposition | Ort in der Grundform | «Wo» oder «Wohin» | leicht: die andere Präposition */
const BILDER = [`
Katze springt|auf|der Tisch|Wohin|unter
Hund rennt|unter|der Tisch|Wo|auf
Frosch hüpft|auf|der Stein|Wo|hinter
Hase hüpft|hinter|der Busch|Wohin|vor
Vogel fliegt|über|der Baum|Wo|hinter
Kind rennt|hinter|der Baum|Wohin|vor
Maus huscht|unter|der Stuhl|Wohin|auf
Katze springt|auf|der Schrank|Wo|vor
Frosch hüpft|in|der Teich|Wohin|neben
Ente schwimmt|in|der Teich|Wo|neben
Hund rennt|hinter|der Zaun|Wo|vor
Auto fährt|hinter|der Turm|Wohin|vor
Ball rollt|unter|der Tisch|Wohin|auf
Kind hüpft|auf|der Teppich|Wo|neben
Maus huscht|in|der Käfig|Wo|auf
Vogel fliegt|in|der Käfig|Wohin|über
Hase hüpft|vor|der Zaun|Wo|hinter
Hund rennt|auf|der Hügel|Wohin|hinter
Biene fliegt|über|der Busch|Wo|neben
Katze springt|auf|der Stuhl|Wo|unter
Frosch hüpft|hinter|der Stein|Wohin|auf
Kind rennt|vor|der Zaun|Wohin|hinter
Ball rollt|hinter|der Schrank|Wohin|vor
Auto fährt|vor|der Baum|Wo|hinter`, `
Vogel fliegt|über|die Brücke|Wo
Katze springt|auf|die Bank|Wohin
Hund rennt|hinter|das Haus|Wohin
Maus huscht|unter|das Bett|Wo
Kind rennt|zwischen|die Bäume+|Wohin
Auto fährt|unter|die Brücke|Wohin
Frosch hüpft|auf|die Mauer|Wo
Hase hüpft|in|die Kiste|Wohin
Ente watschelt|hinter|das Zelt|Wo
Ball rollt|unter|das Bett|Wohin
Kind hüpft|auf|das Bett|Wo
Hund rennt|neben|das Auto|Wo
Vogel fliegt|über|das Haus|Wo
Katze springt|hinter|die Mauer|Wohin
Frosch hüpft|in|die Pfütze|Wo
Hase hüpft|neben|die Kiste|Wo
Maus huscht|zwischen|die Steine+|Wo
Biene fliegt|über|das Zelt|Wohin
Auto fährt|vor|das Haus|Wohin
Ente watschelt|in|die Pfütze|Wohin
Hund rennt|unter|die Bank|Wo
Kind rennt|vor|das Zelt|Wo
Katze springt|auf|das Sofa|Wohin
Ball rollt|zwischen|die Häuser+|Wohin`, `
Bus fährt|hinter|ein altes Haus|Wo
Katze springt|auf|ein hoher Schrank|Wohin
Hund rennt|in|ein grosses Zelt|Wohin
Vogel fliegt|über|ein spitzes Zelt|Wo
Maus huscht|unter|mein neues Bett|Wo
Frosch hüpft|in|ein kleiner Teich|Wo
Kind rennt|hinter|ein dicker Baum|Wohin
Hase hüpft|hinter|ein dichter Busch|Wo
Auto fährt|vor|ein hoher Turm|Wohin
Ball rollt|unter|mein alter Stuhl|Wohin
Ente watschelt|auf|ein grosser Stein|Wo
Biene fliegt|über|eine bunte Kiste|Wo
Katze springt|auf|eine niedrige Mauer|Wo
Bus fährt|unter|eine breite Brücke|Wohin
Hund springt|auf|ein weiches Sofa|Wohin
Kind hüpft|neben|ein rotes Auto|Wo
Maus huscht|in|eine offene Kiste|Wohin
Vogel fliegt|in|ein offener Käfig|Wo
Frosch hüpft|in|eine tiefe Pfütze|Wohin
Hase hüpft|vor|ein kleines Zelt|Wohin
Ente watschelt|hinter|ein hoher Zaun|Wohin
Kind hüpft|auf|ein grüner Hügel|Wo
Biene fliegt|über|ein grüner Busch|Wohin
Hund rennt|auf|mein neuer Teppich|Wo`]
/** «in dem» wird zu «im» */
const zusammen = (t: string) => t.replace(/\bin dem\b/, 'im')

export function satzZumBild(s: Schwierigkeit): Roh[] {
  return zeilen(BILDER[s - 1]).map((t): Roh => {
    const [wer, wie, grund, frage, andere] = t.split('|'), [figur, verb] = wer.split(' '), f: Fall = frage === 'Wo' ? 2 : 1, name = `${DIE_FIGUR[figur]} ${figur}`, rest = `${verb} ${name}`, ort = ohnePlus(grund).split(' ').at(-1)!
    const bild: OrtBild = { figur, ort, wie: wie as Verhaeltnis, wohin: f === 1 }, richtig = forme(grund, f), satz = `${gross(name)} ${verb} ${wie} □.`
    const alt = f === 1 ? `Der Pfeil beginnt bei ${forme(name, 2)}. Er führt zu einem anderen Ort. Dort ist ${name} blass gezeichnet.` : `Der Pfeil geht hin und her. ${gross(name)} bleibt am gleichen Ort.`
    const pfeilTipp = `Schau auf den Pfeil. Kommt ${name} neu an diesen Ort, oder ist ${{ der: 'er', die: 'sie', das: 'es' }[DIE_FIGUR[figur]]} schon dort?`
    const gemeinsam = {
      bild: { svg: ortSvg(bild), alt, breit: true }, weg: `${ORTFRAGE[f]} ${rest}? ${zusammen(satz.replace('□', richtig))} Das ist der ${FALLNAMEN[f]}.`,
      hinweise: ['Schau, wo der Pfeil beginnt und wo er aufhört.', 'Kommt jemand neu an den Ort, fragst du «Wohin?». Bleibt jemand dort, fragst du «Wo?».', '«Wohin?» verlangt den Akkusativ, «Wo?» den Dativ.'] as [string, string, string],
      schritte: () => zweiKarten(satz, grund, f, rest, ['Schau auf den Weg', 'Die passende Form'], { svg: ortSvg(bild, true), alt }, pfeilTipp),
    }
    if (s === 1) {
      const text = (p: string, k: Fall) => zusammen(`${gross(name)} ${verb} ${p} ${forme(grund, k)}.`), k: Fall = f === 1 ? 2 : 1, ortTipp = (p: string) => `Schau, wo ${name} ${f === 1 ? 'am Schluss ' : ''}ist. Passt «${p}»?`
      return { ...gemeinsam, art: `b1${f}`, frage: `Der Pfeil zeigt, wie sich ${name} bewegt. Welcher Satz passt zum Bild?`, wahl: [{ text: text(wie, f), feedback: '' }, { text: text(wie, k), feedback: pfeilTipp }, { text: text(andere, f), feedback: ortTipp(andere) }, { text: text(andere, k), feedback: ortTipp(andere) }] }
    }
    return { ...gemeinsam, art: `b${s}${f}`, frage: `Der Pfeil zeigt, wie sich ${name} bewegt. Setze «${ohnePlus(grund)}» in der richtigen Form ein.${s === 3 ? ' Wähle dann den Fall.' : ''}`, spiel: { art: 'sFall', satz, grund: [ohnePlus(grund)], richtig: [richtig], eigen: [pfeilTipp], ...(s === 3 ? { fall: f } : {}) } }
  })
}
