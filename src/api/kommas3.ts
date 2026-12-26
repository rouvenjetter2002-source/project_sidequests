/* Deutsch, Thema «Kommasetzung» (d7), Level 3: Anrede, Ausruf und Antwort mit Komma abtrennen.
   Die Sätze stehen hier mit allen Kommas: [Anrede], {Antwort}, <Ausruf>. */
import type { Schwierigkeit } from './types'
import type { ErkKarte, ReihenStand } from './erklaerungKarte'
import type { SpracheSpiel } from './spracheSpiel'
import type { Roh } from './wortarten'
import { wahlKarte, zeilen } from './faelle2'
import type { ReihenWort } from './kommaSatz'

type Art = 'Anrede' | 'Antwort' | 'Ausruf'
interface Stelle<A = Art> { art: A; t: string; von: number; bis: number }
/** Ein Satz mit markierten Stellen, auch für Level 4 */
export interface Rufsatz<A = Art> { w: ReihenWort[]; ende: string; stellen: Stelle<A>[]; /** Nach diesen Wörtern steht ein Komma */ kommas: number[]; text: string }
const KLAMMER: Record<string, Art> = { '[': 'Anrede', '{': 'Antwort', '<': 'Ausruf' }
export const liesRuf = (t: string) => liesStellen(t, KLAMMER)
export function liesStellen<A extends string>(t: string, klammer: Record<string, A>): Rufsatz<A> {
  const text = t.replace(/[[\]{}<>]/g, ''), ende = text.at(-1)!, w: ReihenWort[] = [], stellen: Stelle<A>[] = [], kommas: number[] = []
  let offen: A | '' = ''
  t.slice(0, -1).split(' ').forEach((x, i) => {
    if (klammer[x[0]]) { offen = klammer[x[0]]; stellen.push({ art: offen, t: '', von: i, bis: i }) }
    if (x.includes(',')) kommas.push(i)
    const wort = x.replace(/[[\]{}<>,]/g, ''), s = stellen.at(-1)
    if (offen && s) { s.t = `${s.t} ${wort}`.trim(); s.bis = i }
    w.push({ t: wort, g: offen ? stellen.length - 1 : -1, r: offen ? stellen.length - 1 : -1, binde: false })
    if (/[\]}>]/.test(x)) offen = ''
  })
  return { w, ende, stellen, kommas, text }
}
export const setze = (s: Rufsatz<string>, kommas: number[]) => `${s.w.map((x, i) => `${x.t}${kommas.includes(i) ? ',' : ''}`).join(' ')}${s.ende}`
const FRAGE: Record<Art, string> = { Anrede: 'Wer wird angesprochen?', Antwort: 'Was ist die kurze Antwort?', Ausruf: 'Was wird ausgerufen?' }
/** Tipp, wenn nach diesem Wort kein Komma hingehört */
function rufTipp(s: Rufsatz, k: number): string {
  const x = s.w[k], n = s.w[k + 1]
  if (!n || s.kommas.includes(k)) return ''
  if (x.g >= 0 && x.g === n.g) return `«${s.stellen[x.g].t}» gehört zusammen. Trenne es nicht.`
  if (!s.stellen.length) return `Lies den Satz «${setze(s, [])}» nochmals. Wird darin jemand angesprochen?`
  return `Nach «${x.t}» braucht es kein Komma. Überlege: ${FRAGE[s.stellen[0].art]}`
}
const rufSpiel = (l: Rufsatz[]) => stellenSpiel(l, rufTipp)
/** Alle Sätze untereinander ohne Kommas. vorgabe: Diese Kommas hat Mia schon gesetzt */
export function stellenSpiel<A>(l: Rufsatz<A>[], tipp: (s: Rufsatz<A>, k: number) => string, vorgabe?: number[][]): SpracheSpiel {
  let ab = 0
  const start = l.map((s) => { const a = ab; ab += s.w.length; return a })
  return {
    art: 'sStriche', verb: '', woerter: l.flatMap((s) => s.w.map((x, i) => (i === s.w.length - 1 ? `${x.t}${s.ende}` : x.t))), richtig: l.flatMap((s, k) => s.kommas.map((i) => i + start[k])),
    komma: { fallen: l.flatMap((s) => s.w.map((_, i) => tipp(s, i))), ...(vorgabe ? { vorgabe: vorgabe.flatMap((v, k) => v.map((i) => i + start[k])) } : {}) }, ...(l.length > 1 ? { neu: start.slice(1) } : {}),
  }
}
const ABGETRENNT: Record<Art, string> = { Anrede: 'Die Anrede', Antwort: 'Die Antwort', Ausruf: 'Der Ausruf' }
const wo = (s: Rufsatz, x: Stelle) => (x.von === 0 ? `nach «${s.w[x.bis].t}»` : x.bis === s.w.length - 1 ? `vor «${s.w[x.von].t}»` : `vor und nach «${x.t}»`)
const rufWeg = (s: Rufsatz) => (s.stellen.length > 1 ? `${s.stellen.map((x) => `«${x.t}» ist ${{ Anrede: 'die Anrede', Antwort: 'die Antwort', Ausruf: 'der Ausruf' }[x.art]}`).join(', ')}. Kommas trennen beides vom Rest: «${s.text}»` : s.stellen.map((x) => `${ABGETRENNT[x.art]} «${x.t}» wird mit ${x.von && x.bis < s.w.length - 1 ? 'zwei Kommas' : 'einem Komma'} abgetrennt: ${wo(s, x)}.`).join(' '))
/** Jede Stelle suchen und einrahmen, dann das Komma daneben setzen */
function rufKarten(s: Rufsatz): ErkKarte[] {
  const leer: ReihenStand = { reihen: [], binde: [], kommas: [] }, name = s.stellen.map((x) => x.art), letztes = s.w.length - 1
  const bild = (vor: ReihenStand, nach: ReihenStand): ErkKarte['bild'] => ({ art: 'aufzaehlung', name, ende: s.ende, woerter: s.w, vor, nach })
  let stand = leer
  return s.stellen.flatMap((x, r): ErkKarte[] => {
    const an: ReihenStand = { ...stand, reihen: [...stand.reihen, r] }, neu = [x.von - 1, x.bis].filter((k) => s.kommas.includes(k) && !stand.kommas.includes(k)), dann: ReihenStand = { ...an, kommas: [...stand.kommas, ...neu] }
    const andere = [...s.stellen.filter((y) => y !== x).map((y) => y.t), ...s.w.filter((y) => y.g < 0).map((y) => y.t).sort((a, b) => Number(/^[A-ZÄÖÜ]/.test(b)) - Number(/^[A-ZÄÖÜ]/.test(a)) || b.length - a.length)], wahl = [...new Set([x.t, ...andere])].slice(0, 3).sort((a, b) => a.localeCompare(b, 'de'))
    const vor = `vor «${s.w[x.von].t}»`, nach = `nach «${s.w[x.bis].t}»`, mitte = neu.length === 2, gut = mitte ? 'davor und danach' : neu[0] === x.bis ? nach : vor
    const plaetze = mitte ? ['nur davor', 'nur danach', 'davor und danach'] : neu[0] === x.bis ? [`nach «${s.w[Math.min(x.bis + 1, letztes)].t}»`, nach, 'nirgends'] : [vor, `vor «${s.w[x.von - 1].t}»`, 'nirgends']
    const karten = [
      wahlKarte(ABGETRENNT[x.art], FRAGE[x.art], bild(stand, an), wahl, x.t, x.art === 'Anrede' ? 'Stell dir vor, jemand sagt den Satz. Zu wem spricht er?' : x.art === 'Antwort' ? 'Welches Wort könnte schon allein als Antwort stehen?' : 'Welches Wort könnte man laut rufen, ganz allein?', x.art === 'Anrede' ? `Mit «${x.t}» wird jemand angesprochen. Das ist die Anrede.` : `«${x.t}» könnte auch allein stehen. Das ist ${x.art === 'Antwort' ? 'die Antwort' : 'der Ausruf'}.`),
      wahlKarte(neu.length > 1 ? 'Die Kommas' : 'Das Komma', mitte ? `Wo braucht «${x.t}» ein Komma?` : r ? 'Wo fehlt noch ein Komma?' : 'Wo gehört das Komma hin?', bild(an, dann), plaetze, gut, 'Das Komma trennt den Rahmen vom Rest des Satzes.', mitte ? 'Der Satz geht danach weiter. Darum braucht es zwei Kommas.' : `Das Komma trennt ${x.art === 'Ausruf' ? 'den Ausruf' : x.art === 'Anrede' ? 'die Anrede' : 'die Antwort'} vom Rest.`),
    ]
    stand = dann
    return karten
  })
}

/* ---------- 1. Anrede abtrennen ---------- */
const ANREDE = [`
[Mia], kannst du mir helfen?
[Papa], wo ist mein Rucksack?
[Tim], dein Schuh ist offen.
[Frau Keller], ich habe eine Frage.
[Rex], bring mir den Ball!
[Oma], dein Kuchen schmeckt super.
[Ali], hast du morgen Zeit?
[Liebe Kinder], der Zoo schliesst jetzt.
[Lea], du bist an der Reihe.
[Herr Frei], das Velo ist kaputt.
[Mama], ich gehe zu Ben.
[Noah], leih mir bitte dein Lineal!
[Sara], wann beginnt das Training?
[Opa], erzähl uns eine Geschichte!
[Ben], deine Mutter wartet draussen.
[Liebe Gäste], das Essen ist bereit.
[Emma], gib mir die Schere!
[Nina], warum lachst du so?
[Jan], wir fahren ohne dich.
[Frau Roth], mein Bus hatte Verspätung.
[Lara], hier liegt dein Handy.
[Tante Eva], wie heisst dein Hund?
[Nico], mach das Fenster zu!
[Meine Damen und Herren], der Zug hat Verspätung.`, `
Kannst du mir helfen, [Mia]?
Wo ist mein Rucksack, [Papa]?
Dein Schuh ist offen, [Tim].
Ich habe eine Frage, [Frau Keller].
Bring mir sofort den Ball, [Rex]!
Dein Kuchen schmeckt heute super, [Oma].
Hast du morgen nach der Schule Zeit, [Ali]?
Der Zoo schliesst in fünf Minuten, [liebe Kinder].
Du bist jetzt an der Reihe, [Lea].
Das Velo ist schon wieder kaputt, [Herr Frei].
Ich gehe nach dem Essen zu Ben, [Mama].
Leih mir dein Lineal, [Noah]!
Wann beginnt heute das Training, [Sara]?
Erzähl uns eine alte Geschichte, [Opa]!
Deine Mutter wartet draussen vor der Tür, [Ben].
Das Essen steht auf dem Tisch, [liebe Gäste].
Gib mir die kleine Schere, [Emma]!
Warum lachst du die ganze Zeit, [Nina]?
Wir fahren leider ohne dich, [Jan].
Mein Bus hatte zehn Minuten Verspätung, [Frau Roth].
Hier unter der Bank liegt dein Handy, [Lara].
Wie heisst dein neuer Hund, [Tante Eva]?
Mach doch das Fenster zu, [Nico]!
Der Zug nach Bern hat Verspätung, [meine Damen und Herren].`, `
Kannst du, [Mia], das Fenster schliessen?
Heute, [liebe Kinder], gehen wir in den Zoo.
Dein Velo, [Tim], steht noch im Regen.
Morgen, [Papa], kommst du früher nach Hause?
Für dich, [Oma], haben wir einen Kuchen gebacken.
Wann, [Herr Frei], bekommen wir die Prüfung zurück?
Mit dir, [Lea], macht das Spielen Spass.
Nach der Pause, [liebe Klasse], lesen wir weiter.
Deine Idee, [Ali], gefällt mir sehr.
Hast du, [Sara], meinen blauen Stift gesehen?
Am Samstag, [Opa], besuchen wir dich.
Dieses Mal, [Ben], habe ich gewonnen.`]
/** Satz ohne Anrede | Anrede */
const ANSPRECHEN = `
Kommst du mit ins Kino?|Nina
Das Essen ist fertig.|Papa
Wo sind meine Handschuhe?|Mama
Ich brauche deine Hilfe.|Noah
Warum weint der Kleine?|Frau Roth
Du hast deine Jacke vergessen.|Emma
Wir haben alles aufgeräumt.|Herr Meier
Spielst du mit uns Karten?|Opa
Dein Hund bellt schon wieder.|Lara
Darf ich dein Heft anschauen?|Jan
Hier ist deine Brille.|Oma
Wie spät ist es?|Ali`
const ANREDE_HINWEISE: Roh['hinweise'] = ['Zu wem spricht hier jemand? Suche den Namen oder die Person.', 'Eine Anrede wird mit Komma abgetrennt. Steht sie mitten im Satz, braucht es davor und danach eines.', 'Ein Beispiel: «Urs, komm bitte!» und «Komm bitte, Urs!» Das Komma steht immer zwischen der Anrede und dem Rest.']
function anrede(s: Schwierigkeit): Roh[] {
  const l = zeilen(ANREDE[s - 1]).map(liesRuf).map((x): Roh => ({ art: `r${s}`, frage: s === 3 ? 'Setze die zwei fehlenden Kommas.' : 'Setze das fehlende Komma.', weg: rufWeg(x), spiel: rufSpiel([x]), hinweise: ANREDE_HINWEISE, schritte: () => rufKarten(x) }))
  if (s < 3) return l
  return [...l, ...zeilen(ANSPRECHEN).map((t): Roh => {
    const [satz, wer] = t.split('|'), x = liesRuf(`${satz.slice(0, -1)}, [${wer}]${satz.at(-1)}`)
    return { art: 'r3b', frage: `«${satz}» Sage das zu ${wer === 'Herr Meier' ? 'Herrn Meier' : wer}: Schreibe den Satz mit der Anrede «${wer}» am Schluss.`, weg: `Richtig ist: «${x.text}» Vor der Anrede steht ein Komma.`, hinweise: ANREDE_HINWEISE, schritte: () => rufKarten(x), spiel: { art: 'sFall', satz: '□', grund: [''], ohneGrund: true, richtig: [x.text], umstellen: { vorn: '', verb: '', abschrift: x.text } } }
  })]
}

/* ---------- 2. Das Komma ändert den Sinn ---------- */
/** Mit und ohne Komma richtig, aber mit anderem Sinn: wer | tut | wann | Name */
const SINN = `
Tim|malt|heute|Oma
Lea|zeichnet|gerade|Papa
Ali|filmt|schon wieder|Opa
Mia|fotografiert|jetzt|Frau Keller
Ben|stört|gerade|Lara
Sara|sucht|noch immer|Noah
Nina|ruft|schon lange|Mama
Emma|stört|schon wieder|Jan
Papa|malt|jetzt|Tim
Oma|sucht|schon lange|Rex
Jan|zeichnet|später|Herr Frei
Lara|malt|am liebsten|Nina
Noah|filmt|morgen|Ben
Nico|ruft|zum Glück|Ali
Opa|fotografiert|heute|Emma
Mama|zeichnet|zuerst|Sara
Frau Roth|sucht|seit einer Stunde|Nico
Herr Meier|malt|jeden Tag|Lea
Rex|sucht|überall|Mia
Eva|zeichnet|heute|Tante Rosa
Luca|filmt|später|Mama
Jana|ruft|bestimmt|Papa
Leo|sucht|gerade|Oma
Pia|fotografiert|morgen|Opa`
interface Sinn { wer: string; name: string; mit: Rufsatz; ohne: Rufsatz }
const SINN_LISTE = zeilen(SINN).map((t): Sinn => { const [wer, tut, wann, name] = t.split('|'), akk = name.replace('Herr ', 'Herrn '); return { wer, name, mit: liesRuf(`${wer} ${tut} ${wann}, [${name}].`), ohne: liesRuf(`${wer} ${tut} ${wann} ${akk}.`) } })
const SINN_HINWEISE: Roh['hinweise'] = ['Stell dir vor, jemand sagt den Satz. Spricht er mit einer Person, oder erzählt er nur von ihr?', 'Steht vor dem Namen am Schluss ein Komma, wird diese Person angesprochen. Ohne Komma wird nur von ihr erzählt.', 'Ein Beispiel: «Hans badet, Ida.» Jemand spricht mit Ida. «Hans badet Ida.» Hier wird Ida gebadet.']
const sinnWeg = (x: Sinn, komma: boolean) => (komma ? `Vor «${x.name}» steht ein Komma. Darum wird ${x.name} angesprochen.` : 'Es steht kein Komma. Der Satz erzählt nur von den zwei Personen.')
/** Zuerst fragen, ob jemand angesprochen wird, dann der Vergleich mit dem anderen Satz */
function sinnKarten(x: Sinn): ErkKarte[] {
  const leer: ReihenStand = { reihen: [], binde: [], kommas: [] }, da: ReihenStand = { ...leer, kommas: x.mit.kommas }, bild = (s: Rufsatz, vor: ReihenStand, nach: ReihenStand, name: string): ErkKarte['bild'] => ({ art: 'aufzaehlung', name, ende: s.ende, woerter: s.w, vor, nach }), wahl = [x.name, x.wer, 'niemand']
  return [
    wahlKarte('Mit Komma', 'Wer wird in diesem Satz angesprochen?', bild(x.mit, da, { ...da, reihen: [0] }, 'Anrede'), wahl, x.name, 'Schau auf das Komma. Welchen Namen trennt es ab?', `Das Komma trennt «${x.name}» ab. Das ist die Anrede.`),
    wahlKarte('Ohne Komma', 'Und wer wird in diesem Satz angesprochen?', bild(x.ohne, leer, { ...leer, ganz: true }, ''), wahl, 'niemand', 'Ist hier ein Name mit einem Komma abgetrennt?', 'Hier ist kein Name abgetrennt. Der Satz erzählt nur von den zwei Personen.'),
  ]
}
function sinn(s: Schwierigkeit): Roh[] {
  const l = SINN_LISTE, n = l.length
  return l.map((x, i): Roh => {
    if (s === 1) {
      const komma = i % 2 === 0, satz = komma ? x.mit : x.ohne, ohneTipp = 'Schau vor den letzten Namen. Trennt dort ein Komma etwas ab?'
      return {
        art: 'i1', frage: `«${satz.text}» Wer wird in diesem Satz angesprochen?`, weg: sinnWeg(x, komma), hinweise: SINN_HINWEISE, schritte: () => sinnKarten(x),
        wahl: [{ text: komma ? x.name : 'niemand', feedback: '' }, { text: komma ? 'niemand' : x.name, feedback: ohneTipp }, { text: x.wer, feedback: `«${x.wer}» sagt, wer etwas tut. Ist dieser Name mit einem Komma abgetrennt?` }, { text: `${x.wer} und ${x.name}`, feedback: 'Eine Anrede ist immer mit einem Komma abgetrennt. Wie viele Namen sind es hier?' }],
      }
    }
    if (s === 2) {
      const paar = [x, l[(i + 5) % n], l[(i + 11) % n], l[(i + 16) % n]], karten: [Rufsatz, number][] = [[x.mit, 0], [x.ohne, 1], [paar[1].mit, 0], [paar[2].ohne, 1], i % 2 ? [paar[3].mit, 0] : [paar[3].ohne, 1]], folge = [[3, 0, 4, 1, 2], [1, 2, 0, 4, 3], [4, 3, 1, 2, 0]][i % 3].map((k) => karten[k])
      return {
        art: 'i2', frage: 'Wird im Satz jemand angesprochen? Lege jede Karte in den richtigen Korb.', weg: `In «${x.mit.text}» trennt ein Komma die Anrede ab. In «${x.ohne.text}» wird niemand angesprochen.`, hinweise: SINN_HINWEISE, schritte: () => sinnKarten(x),
        spiel: { art: 'sKoerbe', koerbe: ['jemand', 'niemand'], karten: folge.map(([k]) => k.text), richtig: folge.map(([, r]) => r), tipp: SINN_HINWEISE[0], tipps: folge.map(([k]) => `Schau bei «${k.text}» vor den letzten Namen. Was steht dort?`) },
      }
    }
    /* Drei Sätze mit lauter verschiedenen Namen, nur zwei brauchen ein Komma */
    const drei: Sinn[] = [x]
    for (let k = i + 1; drei.length < 3; k++) { const y = l[(k * 7) % n]; if (!drei.some((z) => [z.wer, z.name].some((t) => [y.wer, y.name].includes(t)))) drei.push(y) }
    const ohne = i % 3, saetze = drei.map((y, k) => (k === ohne ? y.ohne : y.mit)), wer = drei.filter((_, k) => k !== ohne).map((y) => y.name)
    return {
      art: 'i3', frage: `Drei Sätze ohne Kommas. Angesprochen werden nur ${wer.join(' und ')}. Setze die zwei Kommas.`, weg: `Die Kommas stehen vor «${wer[0]}» und vor «${wer[1]}». Im anderen Satz wird niemand angesprochen.`,
      spiel: rufSpiel(saetze), hinweise: SINN_HINWEISE, schritte: () => sinnKarten(drei[ohne ? 0 : 1]),
    }
  })
}

/* ---------- 3. Ausruf und Antwort abtrennen ---------- */
const AUSRUF = [`
{Ja}, ich komme mit.
{Nein}, das ist nicht mein Heft.
{Doch}, ich habe die Zähne geputzt.
{Danke}, das ist lieb von dir.
{Ja}, wir haben heute Turnen.
{Nein}, der Bus ist schon weg.
{Doch}, der Hund war draussen.
{Danke}, ich habe schon gegessen.
{Ja}, du darfst dich setzen.
{Nein}, ich mag keine Oliven.
{Doch}, das stimmt wirklich.
{Danke}, mir geht es gut.
{Ja}, das Licht brennt noch.
{Nein}, Tim ist nicht hier.
{Doch}, Lea kann schwimmen.
{Danke}, der Kuchen war fein.
{Ja}, die Prüfung ist morgen.
{Nein}, wir fahren mit dem Zug.
{Doch}, es hat geregnet.
{Danke}, ich finde den Weg allein.
{Ja}, mein Bruder spielt Geige.
{Nein}, der Laden ist geschlossen.
{Doch}, ich habe dich gehört.
{Danke}, das reicht mir.`, `
<Au>, das tut weh!
<Hurra>, wir haben gewonnen!
<Igitt>, in der Suppe schwimmt eine Fliege!
<Hilfe>, das Boot hat ein Loch!
<Achtung>, da vorne kommt ein Lastwagen!
<Juhui>, morgen beginnen die Ferien!
<Hoppla>, jetzt ist das Glas umgefallen!
<Pfui>, der Müll stinkt aber!
<Mist>, der Bus ist abgefahren!
<Psst>, das Baby schläft im Nebenzimmer!
<Wow>, dein neues Velo ist toll!
<Vorsicht>, der Teller ist heiss!
<Oje>, mein Handy ist ins Wasser gefallen!
<Super>, wir dürfen länger aufbleiben!
<Autsch>, mein Finger war in der Tür!
<Halt>, die Brücke ist gesperrt!
<Bravo>, ihr habt sehr schön gesungen!
<Schade>, das Konzert ist schon ausverkauft!
<Uff>, dieser Rucksack ist schwer!
<Hatschi>, ich habe wohl den Schnupfen!
<Brr>, das Wasser im See ist eiskalt!
<Stopp>, die Farbe ist noch nass!
<Toll>, die Sonne scheint wieder!
<Huch>, da sitzt eine Spinne an der Wand!`, `
{Nein}, [Ben], das ist mein Platz.
<Au>, das tut weh, [Tim]!
{Ja}, [Mama], ich bin gleich da.
<Achtung>, [Kinder], der Zug fährt ein!
{Danke}, das Geschenk gefällt mir, [Oma].
{Doch}, [Papa], ich habe das Zimmer aufgeräumt.
<Hurra>, wir haben gewonnen, [Lea]!
{Ja}, [Frau Keller], wir sind fertig.
<Hilfe>, der Hund hat meine Mappe, [Ali]!
{Nein}, das weiss ich leider nicht, [Herr Frei].
<Psst>, [Nina], das Baby schläft!
{Danke}, [Opa], wir hatten viel Spass.
<Mist>, [Jan], unser Bus ist weg!
{Doch}, dein Schlüssel hängt am Haken, [Mama].
<Bravo>, [Sara], das war ein schönes Tor!
{Ja}, die Karten liegen im Schrank, [Noah].
<Halt>, [Emma], hier ist die Strasse gesperrt!
{Nein}, [Lara], heute ist kein Training.
<Wow>, dein Bild ist wunderschön, [Mia]!
{Danke}, [Herr Meier], ich habe alles verstanden.
<Igitt>, [Rex], du bist ja ganz schmutzig!
{Ja}, wir kommen morgen vorbei, [Tante Eva].
<Vorsicht>, die Leiter wackelt, [Papa]!
{Doch}, [Nico], der Film war spannend.`]
const AUSRUF_HINWEISE: Roh['hinweise'] = ['Welches Wort könnte auch ganz allein stehen, als kurze Antwort oder als Ausruf?', 'Ein Ausruf und eine kurze Antwort werden mit Komma abgetrennt. Bei einer Anrede ist es gleich.', 'Ein Beispiel: «Klar, Ida, das geht.» «Klar» ist die Antwort, «Ida» ist die Anrede. Beide sind abgetrennt.']
const ausruf = (s: Schwierigkeit): Roh[] => zeilen(AUSRUF[s - 1]).map(liesRuf).map((x): Roh => ({
  art: `e${s}`, frage: s === 3 ? 'Setze die zwei fehlenden Kommas.' : 'Setze das fehlende Komma.', weg: rufWeg(x), spiel: rufSpiel([x]), hinweise: AUSRUF_HINWEISE, schritte: () => rufKarten(x),
}))

/* ---------- 4. Nachrichten prüfen ---------- */
const NACHRICHT = [`
{Nein}, [Tim], ich komme später.
{Ja}, [Mama], der Hund ist gefüttert.
<Super>, [Ali], wir sehen uns morgen!
{Danke}, [Lea], das hilft mir sehr.
{Doch}, [Ben], das Training findet statt.
<Mist>, [Nina], ich bin krank!
{Ja}, [Papa], wir warten beim Brunnen.
{Nein}, [Sara], das Heft liegt bei mir.
<Hurra>, [Opa], ich habe bestanden!
{Danke}, [Oma], das Paket ist da.
{Doch}, [Noah], der Laden hat offen.
<Schade>, [Emma], wir haben keine Zeit!
{Ja}, [Frau Roth], ich bringe das Geld mit.
{Nein}, [Jan], der Film beginnt um acht.
<Wow>, [Mia], dein Foto ist toll!
{Danke}, [Papa], ich habe den Schlüssel.
{Doch}, [Lara], du bist eingeladen.
<Oje>, [Nico], mein Velo hat einen Platten!
{Ja}, [Ben], ich habe die Lösung gefunden.
{Nein}, [Mama], wir brauchen kein Brot.
<Juhui>, [Lea], es schneit!
{Danke}, [Ali], der Tipp war gut.
{Doch}, [Tim], die Aufgabe ist einfach.
<Hilfe>, [Noah], ich verstehe Mathe nicht!`, `
{Ja}, [Mama], ich bin gleich da.
{Nein}, [Ali], heute geht es nicht.
<Super>, [Lea], das freut mich!
{Danke}, [Opa], das war lieb.
{Doch}, [Tim], ich will mitspielen.
<Mist>, [Ben], der Akku ist leer!
{Ja}, [Sara], du darfst ihn haben.
{Nein}, [Papa], ich friere nicht.
<Hurra>, [Nina], die Schule fällt aus!
{Danke}, [Noah], ich nehme es gern.
{Doch}, [Emma], das Bad hat offen.
<Schade>, [Jan], das Spiel ist vorbei!
{Ja}, [Mia], wir treffen uns um drei.
{Nein}, [Lara], ich habe keinen Hund.
<Oje>, [Oma], mein Zug steht still!
{Danke}, [Mama], ich habe genug Geld.
{Doch}, [Nico], der Ball gehört mir.
<Wow>, [Papa], das Essen sieht gut aus!
{Ja}, [Tante Eva], wir kommen am Sonntag.
{Nein}, [Tim], das war nicht ich.
<Bravo>, [Lea], du bist die Beste!
{Danke}, [Ben], bis morgen.
{Doch}, [Ali], ich habe geantwortet.
<Uff>, [Nina], die Prüfung war schwer!`, `
[Ben], kommst du heute?#{Nein}, ich bin krank.#<Oje>, [Ben], gute Besserung!
[Mama], hast du Zeit?#{Ja}, was ist los?#{Danke}, [Mama], ich komme zu dir.
Hast du den Ball, [Ali]?#{Ja}, [Tim], er liegt bei mir.#<Super>, ich hole ihn!
[Lea], der Film beginnt!#<Mist>, ich bin noch im Bus!#{Doch}, [Lea], das reicht noch.
<Hurra>, es schneit!#Gehen wir schlitteln, [Nina]?#{Ja}, [Emma], ich hole den Schlitten.
[Papa], ich habe Hunger!#Im Ofen steht Pizza, [Noah].#{Danke}, [Papa], du bist super!
Ist das dein Schal, [Sara]?#{Nein}, meiner ist rot.#{Danke}, [Sara], dann frage ich Jan.
<Achtung>, die Strasse ist glatt!#{Danke}, [Opa], ich passe auf.#Bis bald, [Mia]!
[Jan], hast du mein Buch?#{Ja}, es liegt im Pult.#<Toll>, [Jan], bring es mit!
<Uff>, war das streng!#Bist du müde, [Lara]?#{Ja}, [Papa], ich gehe ins Bett.
Wann kommst du, [Oma]?#Am Freitag, [Tim].#<Juhui>, [Oma], ich freue mich!
[Nico], spielst du mit?#{Nein}, ich lerne.#<Schade>, [Nico], dann bis morgen!
<Hilfe>, mein Hamster ist weg!#Schau unter dem Bett, [Ali].#{Danke}, [Ben], da ist er!
[Emma], die Probe fällt aus!#{Danke}, das ist gut.#{Ja}, [Emma], ich bin auch froh.
Hast du Zeit, [Noah]?#{Ja}, was brauchst du?#{Danke}, [Noah], ich rufe dich an.
<Wow>, das Bild ist schön!#Hast du es gemalt, [Mia]?#{Ja}, [Lea], gestern Abend.
[Sara], das Velo ist kaputt!#<Oje>, was ist passiert?#<Mist>, [Sara], es hat einen Platten!
Darf ich zu Tim, [Mama]?#{Ja}, aber nur kurz.#{Danke}, [Mama], bis später!
<Bravo>, das war toll!#Hast du uns gesehen, [Oma]?#{Ja}, [Nina], ihr wart super.
[Ali], der Zug fährt um acht.#{Danke}, ich bin bereit.#<Super>, [Ali], ich warte dort!
Gehört dir der Hut, [Ben]?#{Nein}, der gehört Opa.#<Hoppla>, [Ben], ich habe ihn an!
<Psst>, ich habe ein Geheimnis!#Erzähl es mir, [Lara]!#{Nein}, [Jan], erst morgen.
[Tim], wir warten auf dich!#<Mist>, ich habe verschlafen!#{Doch}, [Tim], wir haben noch Zeit.
Ist Rex bei dir, [Papa]?#{Ja}, er schläft.#{Danke}, [Papa], ich hole ihn ab.`]
const NACHRICHT_HINWEISE: Roh['hinweise'] = ['Lies die Nachricht laut. Was ist eine kurze Antwort oder ein Ausruf, und wer wird angesprochen?', 'Trenne die Antwort, den Ausruf und die Anrede mit Kommas vom Rest ab.', 'Ein Beispiel: «Klar, Ida, das geht.» Nach «Klar» steht ein Komma, nach «Ida» auch.']
function nachricht(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(NACHRICHT[2]).map((t): Roh => {
    const l = t.split('#').map(liesRuf), zwei = l.find((x) => x.stellen.length > 1)!, eins = l.find((x) => x.stellen.length === 1)!
    return { art: 'n3', frage: 'In diesem Chat fehlen vier Kommas. Setze sie.', weg: `So stimmt der Chat: ${l.map((x) => `«${x.text}»`).join(' ')}`, spiel: rufSpiel(l), hinweise: NACHRICHT_HINWEISE, schritte: () => [...rufKarten(eins), ...rufKarten(zwei)] }
  })
  return zeilen(NACHRICHT[s - 1]).map(liesRuf).map((x, i): Roh => {
    const [a, b] = x.stellen, rest = b.bis + 1
    if (s === 2) {
      const roh = setze(x, []).slice(0, -1).toLowerCase()
      return { art: 'n2', frage: `Jemand schreibt ohne Satzzeichen: «${roh}». Schreibe die Nachricht mit den zwei fehlenden Kommas.`, weg: rufWeg(x), hinweise: NACHRICHT_HINWEISE, schritte: () => rufKarten(x), spiel: { art: 'sFall', satz: '□', grund: [''], ohneGrund: true, richtig: [x.text], umstellen: { vorn: '', verb: '', abschrift: x.text } } }
    }
    const feld = (kommas: number[], feedback: string) => ({ text: setze(x, kommas), feedback }), falsch = i % 2 ? [a.bis, rest] : [b.bis, rest]
    return {
      art: 'n1', frage: 'In welcher Nachricht stimmen die Kommas?', weg: rufWeg(x), hinweise: NACHRICHT_HINWEISE, schritte: () => rufKarten(x),
      wahl: [feld(x.kommas, ''), feld([a.bis], `Wer wird angesprochen? Schau, was nach «${b.t}» steht.`), feld([b.bis], `«${a.t}» könnte auch allein stehen. Schau, was danach kommt.`), feld(falsch, `Schau nach «${x.w[rest].t}». Gehört dieses Wort nicht zum Rest des Satzes?`)],
    }
  })
}

export const ERZEUGER3: Record<string, (s: Schwierigkeit) => Roh[]> = { 'komma3-anrede': anrede, 'komma3-sinn': sinn, 'komma3-ausruf': ausruf, 'komma3-nachricht': nachricht }
export const NAMEN3: Record<string, string> = { 'komma3-anrede': 'Eine Anrede abtrennen', 'komma3-sinn': 'Das Komma ändert den Sinn', 'komma3-ausruf': 'Ausruf und Antwort abtrennen', 'komma3-nachricht': 'Nachrichten prüfen' }
