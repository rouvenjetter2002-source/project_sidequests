/*
  Thema «Wortarten», Level 6: Wörter wechseln die Wortart (docs/WORTARTEN-STUFE-6.md).
  Jedes Wort ist von Hand bestimmt. Nicht im Vorrat: Fälle, in denen Gross- und Kleinschreibung beide erlaubt sind
  (schwimmen lernen, recht haben, seit langem), weggelassene Nomen («der rote Schuh und der blaue») und Tageszeiten wie «heute Morgen».
*/
import type { ErkKarte } from './erklaerungKarte'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, WORTFARBEN, type FamilieSpiel, type FormSpiel, type PlanSpiel, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

const zeilen = (t: string) => t.trim().split('\n')
const ALLE = [0, 1, 2, 3, 5]
const gross = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}`
const einName = (a: number) => `${a === 5 ? 'eine' : 'ein'} ${WORTFARBEN[a]}`
const wahlKarte = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, lob: string, bild: ErkKarte['bild']): ErkKarte => ({ titel, auftrag, bild, label: '', art: 'wahl', wahl, richtig, tipp, loesung: lob, lob })

/* ---------- 1. Gross oder klein? ----------
   *wort: schreibt man gross. >das: Signalwort, das Wort danach ist zum Nomen geworden. _v Verb, _a Adjektiv (für die Rückmeldung) */
const GROSS: Record<Schwierigkeit, string> = {
  1: `Uns macht_v >das *laufen *spass.
>Beim *essen klingelt_v das *telefon.
>Das *singen macht_v meine *tante froh_a.
Mein *bruder hilft_v mir >beim *kochen.
>Zum *schreiben brauche_v ich einen *stift.
Die *maus erschrickt_v >beim *niesen.
>Vom *tanzen tun_v mir die *füsse weh.
Mich stört_v >das *schnarchen im *zelt.
>Beim *lesen trägt_v sie eine *brille.
Wir treffen_v uns >zum *spielen im *park.
>Vom *schreien wird_v das *baby müde_a.
Dem *opa tut_v >das *wandern gut_a.
>Beim *rennen verlor_v er einen *schuh.
>Das *warten auf den *bus war_v langweilig_a.
Unser *hund hasst_v >das *baden.
>Zum *backen fehlt_v uns noch *mehl.
>Beim *zeichnen hört_v sie *musik.
>Das *bellen weckte_v die ganze_a *strasse.
Ihm half_v >das *üben mit der *lehrerin.
>Vom *lachen bekam_v ich *bauchweh.
>Beim *klettern riss_v das *seil.
>Das *fliegen macht_v ihr grosse_a *angst.
Meine *hose riss_v >beim *bücken.
>Zum *schlafen braucht_v er ein *kissen.`,
  2: `Nach >dem *spielen wollen_v wir essen_v.
Er will_v lernen_v, obwohl ihn >das *lernen ermüdet_v.
>Beim *wandern wollen_v alle singen_v.
Ich muss_v lachen_v, denn >sein *lachen steckt_v an.
Vor >dem *schwimmen soll_v man duschen_v.
>Zum *malen will_v er den roten_a *pinsel holen_v.
>Das *tauchen ist_v schwer_a, darum üben_v wir es.
Wir fahren_v, weil >das *gehen ihm *schmerzen macht_v.
Kannst_v du mir >beim *tragen helfen_v?
Man darf_v hier rennen_v, doch >das *schubsen ist_v verboten.
Ich kann_v nicht schlafen_v, weil mich >dein *husten weckt_v.
>Vom *graben müssen_v die *männer ausruhen_v.
Er will_v fischen_v, aber >beim *fischen regnet_v es immer.
Mit >dem *schreiben muss_v sie noch warten_v.
Alle klatschen_v, und >das *klatschen hört_v nicht auf.
Wir putzen_v heute, denn >zum *putzen ist_v morgen keine *zeit.
>Ihr *weinen hörten_v wir, als wir gingen_v.
Die *vögel zwitschern_v, und ich mag_v >ihr *zwitschern.
>Beim *jonglieren kann_v sie sogar tanzen_v.
Er schreit_v, doch >sein *schreien nützt_v nichts.
Wenn du pfeifst_v, erschreckt_v >dein *pfeifen die *katze.
Vor >dem *anfassen muss_v man die *hände waschen_v.
>Zum *aufräumen wollen_v sie nicht kommen_v.
>Das *gewinnen ist_v schön_a, aber wir können_v auch verlieren_v.`,
  3: `Er erzählt_v >etwas *lustiges von seinem frechen_a *hund.
Ich wünsche_v dir >alles *gute für die lange_a *reise.
In der alten_a *zeitung stand_v >nichts *neues.
Meine liebe_a *oma kochte_v >etwas *feines.
Im kleinen_a *laden gibt_v es >viel *schönes.
Der strenge_a *koch mag_v >nichts *süsses.
Wir suchen_v >etwas *billiges, keine teuren_a *sachen.
>Etwas *kaltes hilft_v gegen die heisse_a *sonne.
Das neue_a *jahr brachte_v >wenig *gutes.
>Das *beste an dem kurzen_a *film war_v der *schluss.
Der kranke_a *mann isst_v >nichts *scharfes.
>Alles *böse kommt_v in diesem alten_a *märchen vor.
Die kluge_a *forscherin fand_v >etwas *seltsames.
Auf dem hohen_a *berg geschah_v >etwas *schreckliches.
Sie trägt_v >etwas *warmes unter dem dünnen_a *mantel.
>Nichts *wichtiges stand_v in dem langen_a *brief.
Mit nassen_a *haaren trinke_v ich >etwas *heisses.
Das kleine_a *kind sah_v >viel *fremdes.
>Das *schwierige an dem neuen_a *spiel sind_v die *regeln.
Der reiche_a *könig erlebte_v >wenig *fröhliches.
In dem tiefen_a *wald hörte_v er >etwas *unheimliches.
>Das *schlimmste war_v der laute_a *knall.
Für den grossen_a *hunger gibt_v es >etwas *salziges.
Der nette_a *nachbar sagte_v >nichts *falsches.`,
}
const TUT = ['Es benennt etwas.', 'Es sagt, was geschieht.', 'Es sagt, wie etwas ist.']
export function grossKlein(s: Schwierigkeit): Roh[] {
  return zeilen(GROSS[s]).map((zeile): Roh => {
    const l = zeile.split(' ').map((x) => { const punkt = /[.,?]$/.exec(x)?.[0] ?? '', o = x.replace(/[.,?]$/, ''); return { t: o.replace(/^[*>]/, '').replace(/_[va]$/, '') + punkt, nomen: o[0] === '*', signal: o[0] === '>', art: o.endsWith('_v') ? 1 : o.endsWith('_a') ? 2 : -1 } })
    const woerter = l.map((x) => x.t), wort = (i: number) => nurWort(woerter[i]), sig = l.findIndex((x) => x.signal), neu = sig + 1, nomenIn = l.flatMap((x, i) => (x.nomen ? [i] : [])), danach = (i: number) => nomenIn.find((n) => n > i)
    const fallen = l.map((x, i) => (x.nomen ? '' : `«${wort(i)}» schreibt man hier klein. ${x.art === 1 ? 'Es ist ein Verb und sagt, was geschieht.' : x.art === 2 ? (danach(i) !== undefined ? 'Es sagt, wie etwas ist, und gehört zum Nomen danach.' : 'Es sagt, wie etwas ist.') : 'Es benennt nichts.'}`))
    const spiel: SatzSpiel = { art: 'sSatz', woerter, richtig: l.map((x) => (x.nomen ? '4' : '')), farben: [4], gross: true, fallen, fehlt: 'Welches Wort benennt noch etwas?' }
    const w = wort(neu), sw = wort(sig).toLowerCase(), adj = s === 3
    /* Die Falle: das letzte Verb in der Grundform oder das Adjektiv vor einem Nomen */
    const falle = s === 1 ? l.findIndex((x) => x.art === 1) : l.reduce((m, x, i) => (x.art === (adj ? 2 : 1) && (adj || i !== neu) ? i : m), -1)
    return {
      art: `g${s}`, frage: 'Tippe alle Wörter an, die man grossschreibt.', spiel,
      weg: `${nomenIn.map((i) => `«${gross(wort(i))}»`).join(' und ').replace(/ und (?=.* und )/g, ', ')} ${nomenIn.length > 1 ? 'sind hier Nomen' : 'ist hier ein Nomen'}. «${sw}» kündigt «${gross(w)}» an.`,
      hinweise: ['Suche Wörter, die hier etwas benennen.', adj ? 'Nach «das», «etwas», «nichts», «viel», «wenig» und «alles» wird ein Adjektiv oft zum Nomen. Gehört es zu einem Nomen danach, bleibt es klein.' : 'Steht «das», «dem», «beim», «zum», «vom», «sein», «dein» oder «ihr» direkt davor? Dann ist aus dem Verb ein Nomen geworden.',
        adj ? `Schau das Wort nach «${sw}» an. Kommt danach noch ein Nomen, zu dem es gehört?` : `Schau das Wort nach «${sw}» an. Benennt es etwas, oder sagt es, was jemand gerade tut?`],
      schritte: () => [
        spielKarte('Das Signalwort', `Zu welchem Wort gehört «${wort(sig)}»? Tippe es an.`, { art: 'sSatz', woerter, richtig: l.map((_, i) => (i === sig || i === neu ? '4' : '')), fest: l.map((_, i) => (i === sig ? '4' : '')), farben: [4], gross: true, bogen: [sig, neu], fallen: l.map((_, i) => (i === neu ? '' : `«${wort(i)}» gehört nicht zu «${wort(sig)}».`)) }, `«${sw} ${gross(w)}»: Das Wort ist zum Nomen geworden. Man schreibt es gross.`),
        wahlKarte('Was macht dieses Wort?', `Was macht «${wort(falle)}» in diesem Satz?`, TUT, TUT[adj ? 2 : 1], `Lies den ganzen Satz. Achte auf «${wort(falle)}».`, `«${wort(falle)}» ist ${einName(adj ? 2 : 1)}. Man schreibt es klein.`, { art: 'satz', spiel: { art: 'sSatz', woerter: woerter.map((x, i) => (i === neu ? gross(x) : x)), richtig: l.map(() => ''), farben: ALLE }, vorher: l.map((_, i) => (i === neu ? '0' : '')), nachher: l.map((_, i) => (i === neu ? '0' : i === falle ? (adj ? '2' : '1') : '')) }),
      ],
    }
  })
}

/* ---------- 2. Gleiches Wort, andere Wortart ----------
   [Wort]Zahl: das umrandete Wort und seine Wortart (0 Nomen, 1 Verb, 2 Adjektiv, 3 Pronomen, 5 Partikel) */
const GLEICH: Record<Schwierigkeit, string> = {
  1: `Wir [essen]1 um zwölf. / Das [Essen]0 ist heiss.
Wir [reisen]1 nach Italien. / Lange [Reisen]0 machen müde.
Die Vögel [fliegen]1 nach Süden. / Zwei [Fliegen]0 sitzen am Fenster.
Wir [raten]1 das Ergebnis. / Er bezahlt das Velo in drei [Raten]0.
Fische [leben]1 im Wasser. / Das [Leben]0 im Zoo ist eintönig.
Die Kinder [spielen]1 im Hof. / Bei den [Spielen]0 gewann er zweimal.
Meine Eltern [arbeiten]1 am Samstag. / Die [Arbeiten]0 am Haus dauern lange.
Wir [fragen]1 den Lehrer. / Diese [Fragen]0 sind schwierig.
Sie [antworten]1 sofort. / Beide [Antworten]0 waren falsch.
Wir [pflanzen]1 einen Baum. / Die [Pflanzen]0 brauchen Wasser.
Ich [suche]1 meinen Hut. / Die [Suche]0 dauerte lange.
Ich [liebe]1 Pizza. / Die [Liebe]0 macht blind.
Ich [bitte]1 dich um Geduld. / Sie hat eine [Bitte]0 an uns.
Ich [wette]1 um ein Eis. / Er verlor die [Wette]0.
Er [tritt]1 auf die Bremse. / Der [Tritt]0 tat weh.
Ich [streiche]1 die Wand. / Ihre [Streiche]0 sind lustig.
Die Bälle [rollen]1 ins Tor. / Der Koffer hat vier [Rollen]0.
Wir [wagen]1 den Sprung. / Der [Wagen]0 steht in der Garage.
Wir [duschen]1 kalt. / Die [Duschen]0 sind kaputt.
Wir [feiern]1 Geburtstag. / Die [Feiern]0 waren laut.
Die Arbeiter [sägen]1 Holz. / Im Keller hängen zwei [Sägen]0.
Die Bauern [ernten]1 Kartoffeln. / Gute [Ernten]0 freuen die Bauern.
Wir [angeln]1 am See. / Die [Angeln]0 liegen im Boot.
Die beiden [boxen]1 im Ring. / Aus den [Boxen]0 kommt Musik.`,
  2: `DER [FREMDE]2 MANN GRÜSST. / DER [FREMDE]0 GRÜSST.
DIE [KRANKE]2 KATZE SCHLÄFT. / DIE [KRANKE]0 SCHLÄFT NOCH.
DER [ALTE]2 TURM WACKELT. / DER [ALTE]0 GEHT AM STOCK.
DIE [KLEINE]2 MAUS FRISST KÄSE. / DIE [KLEINE]0 WEINT NACH IHRER MAMA.
DER [BLINDE]2 HUND HÖRT GUT. / DER [BLINDE]0 LIEST MIT DEN FINGERN.
DAS [GUTE]2 BUCH IST ZU ENDE. / DAS [GUTE]0 DARAN IST DER PREIS.
DAS [SCHÖNE]2 BILD HÄNGT SCHIEF. / DAS [SCHÖNE]0 AM WINTER IST DER SCHNEE.
DIE [NEUE]2 LEHRERIN LACHT VIEL. / DIE [NEUE]0 IN UNSERER KLASSE HEISST EVA.
DER [BÖSE]2 WOLF HEULT. / DER [BÖSE]0 VERLIERT IM FILM.
DIE [ARMEN]2 LEUTE FRIEREN. / DIE [ARMEN]0 BEKOMMEN SUPPE.
DIE [REICHEN]2 FAMILIEN WOHNEN AM SEE. / DIE [REICHEN]0 FAHREN TEURE AUTOS.
DIE [JUNGEN]2 VÖGEL PIEPSEN. / DIE [JUNGEN]0 SPIELEN FUSSBALL.
DER [MUTIGE]2 RITTER KÄMPFT. / DER [MUTIGE]0 GEWINNT.
DIE [GROSSEN]2 BÄUME GEBEN SCHATTEN. / DIE [GROSSEN]0 HELFEN DEN KINDERN.
SIE MAG [SÜSSES]2 GEBÄCK. / SIE NASCHT IMMER ETWAS [SÜSSES]0.
ER KAUFT EIN [NEUES]2 VELO. / ES GIBT NICHTS [NEUES]0.
WIR TRINKEN [WARMES]2 WASSER. / SIE ZIEHT ETWAS [WARMES]0 AN.
SIE HAT EIN [GRÜNES]2 KLEID. / AUF DEM TELLER LIEGT ETWAS [GRÜNES]0.
DER [FAULE]2 KATER GÄHNT. / DER [FAULE]0 BLEIBT IM BETT.
DIE [KLUGE]2 EULE WARTET. / DIE [KLUGE]0 GIBT NACH.
DAS [WICHTIGE]2 SPIEL BEGINNT. / DAS [WICHTIGE]0 STEHT OBEN.
DER [DEUTSCHE]2 ZUG KOMMT AN. / DER [DEUTSCHE]0 WOHNT JETZT IN BERN.
DIE [FREIWILLIGE]2 ARBEIT MACHT FREUDE. / DIE [FREIWILLIGE]0 HILFT IM ALTERSHEIM.
DIE [RUNDE]2 UHR GEHT VOR. / DIE [RUNDE]0 DAUERT EINE MINUTE.`,
  3: `ICH [WEISS]1 ES NICHT. / DER SCHNEE IST [WEISS]2. / DAS [WEISS]0 DER WAND BLENDET.
DER [MORGEN]0 IST KÜHL. / [MORGEN]5 FAHREN WIR WEG. / AM [MORGEN]0 REGNET ES.
MEIN [ARM]0 TUT WEH. / DER BAUER IST [ARM]2. / SIE HEBT DEN [ARM]0.
DIE [STILLE]0 TUT GUT. / DER [STILLE]2 SEE GLÄNZT. / IN DER [STILLE]0 TICKT EINE UHR.
DAS [FETT]0 SPRITZT. / DER KATER IST [FETT]2. / WIR BRATEN MIT [FETT]0.
DIE ÄPFEL [REIFEN]1 LANGSAM. / DER [REIFEN]0 IST PLATT. / WIR PFLÜCKEN DIE [REIFEN]2 BIRNEN.
ICH WILL PILOT [SEIN]1. / [SEIN]3 HUND BELLT. / ER SUCHT [SEIN]3 HEFT.
WIR [MEINEN]1 ES ERNST. / ICH SUCHE [MEINEN]3 SCHAL. / SIE [MEINEN]1 DICH.
DAS [BLAU]0 DES HIMMELS GEFÄLLT MIR. / DER HIMMEL IST [BLAU]2. / DIESES [BLAU]0 IST ZU DUNKEL.
DIE AMPEL IST [ROT]2. / BEI [ROT]0 BLEIBEN WIR STEHEN. / SEINE NASE LEUCHTET [ROT]2.
WIR [LACHEN]1 LAUT. / DEIN [LACHEN]0 STECKT AN. / ALLE [LACHEN]1 MIT.
DAS [KOCHEN]0 DAUERT LANGE. / BEIM [KOCHEN]0 SINGT ER. / SIE [KOCHEN]1 NUDELN.
DIE ZÜGE [PFEIFEN]1. / OPA SAMMELT [PFEIFEN]0. / DAS [PFEIFEN]0 STÖRT.
ER SCHAUT [ERNST]2. / DAS IST MEIN [ERNST]0. / SEIN GESICHT IST [ERNST]2.
DER [DICHTER]0 SCHREIBT VERSE. / DER NEBEL WIRD [DICHTER]2. / EIN [DICHTER]2 WALD IST DUNKEL.
SIE [TASTEN]1 SICH VOR. / DIE [TASTEN]0 KLEMMEN. / ICH DRÜCKE ZWEI [TASTEN]0.
DIE [KÜHLE]0 AM ABEND TUT GUT. / DAS [KÜHLE]2 WASSER ERFRISCHT. / ICH [KÜHLE]1 MEIN KNIE.
SEINE [STÄRKE]0 IST RECHNEN. / ICH [STÄRKE]1 MICH MIT BROT. / DIE [STÄRKE]0 DES WINDES NIMMT ZU.
DIE [WACHE]0 STEHT AM TOR. / ICH [WACHE]1 FRÜH AUF. / DIE [WACHE]2 EULE SCHAUT UNS AN.
ICH [TROCKNE]1 DIE TELLER. / DIE [TROCKNE]2 ERDE STAUBT. / DER [TROCKNE]2 KUCHEN KRÜMELT.
ICH [LEERE]1 DEN EIMER. / DIE [LEERE]2 FLASCHE ROLLT WEG. / DIE [LEERE]0 IM RAUM IST SELTSAM.
DIE [WÄRME]0 DES OFENS REICHT. / ICH [WÄRME]1 DIE MILCH. / ICH GENIESSE DIE [WÄRME]0.
[TROTZ]5 DES REGENS SPIELEN WIR. / SEIN [TROTZ]0 ÄRGERT UNS. / ER RENNT [TROTZ]5 FIEBER.
DIE [BREITE]2 STRASSE IST LEER. / WIR MESSEN DIE [BREITE]0. / DER [BREITE]2 FLUSS RAUSCHT.`,
}
const MACHT: Record<number, string> = { 0: TUT[0], 1: TUT[1], 2: TUT[2], 3: 'Es begleitet ein Nomen.', 5: 'Es bleibt immer gleich.' }
const ORT = ['ersten', 'zweiten', 'dritten']
export function gleichesWort(s: Schwierigkeit): Roh[] {
  return zeilen(GLEICH[s]).map((zeile, nr): Roh => {
    const roh = zeile.split(' / '), l = (s < 3 && nr % 2 ? [...roh].reverse() : roh).map((x) => { const m = /^(.*)\[(.+)\](\d)(.*)$/.exec(x)!; return { vor: m[1], w: m[2], art: Number(m[3]), nach: m[4] } })
    const saetze = l.map((x): [string, string] => [x.vor.trim(), x.nach.trim()])
    const spiel: SatzSpiel = { art: 'sSatz', saetze, woerter: l.map((x) => x.w), richtig: l.map((x) => String(x.art)), farben: ALLE }
    const arten = [...new Set([0, 1, 2, ...l.map((x) => x.art)])]
    const schritte = () => l.map((x, i): ErkKarte => {
      const lob = `«${x.w}» ist hier ${einName(x.art)}.`, woerter = `${x.vor}${x.w}${x.nach}`.split(' '), ich = x.vor.split(' ').filter(Boolean).length
      const titel = `Der ${ORT[i].replace(/n$/, '')} Satz`
      if (s === 2) {
        const von = x.art === 2 ? ich : ich - 1, zu = x.art === 2 ? ich + 1 : ich, a = nurWort(woerter[von]), b = nurWort(woerter[zu])
        return spielKarte(titel, `Zu welchem Wort gehört «${a}»? Tippe es an.`, { art: 'sSatz', woerter, richtig: woerter.map((_, k) => (k === von || k === zu ? '4' : '')), fest: woerter.map((_, k) => (k === von ? '4' : '')), farben: [4], bogen: [von, zu], fallen: woerter.map((t, k) => (k === zu ? '' : `«${nurWort(t)}» gehört nicht zu «${a}».`)) }, x.art === 2 ? `«${a}» sagt etwas über «${b}» aus. Es ist ein Adjektiv.` : `Nach «${b}» kommt kein Nomen, zu dem es gehört. Es ist selbst ein Nomen.`)
      }
      const faerbe = woerter.map((_, k) => (k === ich ? String(x.art) : ''))
      return wahlKarte(titel, `Was macht «${x.w}» hier?`, arten.map((a) => MACHT[a]), MACHT[x.art], 'Lies den Satz laut. Achte auf das Wort davor und danach.', lob, { art: 'satz', spiel: { art: 'sSatz', woerter, richtig: faerbe, farben: ALLE }, vorher: woerter.map(() => ''), nachher: faerbe })
    })
    return {
      art: `s${s}`, frage: 'Welche Wortart hat das umrandete Wort? Male es in jedem Satz an.', spiel, schritte,
      weg: l.map((x, i) => `Im ${ORT[i]} Satz ist «${x.w}» ${einName(x.art)}.`).join(' '),
      hinweise: ['Lies jeden Satz einzeln. Was macht das Wort dort?', `Nomen: Es benennt etwas. Verb: Es sagt, was geschieht. Adjektiv: Es sagt, wie etwas ist.${arten.includes(3) ? ' Pronomen: Es begleitet ein Nomen.' : ''}${arten.includes(5) ? ' Partikel: Sie bleibt immer gleich.' : ''}`,
        s === 2 ? `Beginne mit dem ersten Satz. Kommt nach «${l[0].w}» ein Nomen, zu dem es gehört?` : `Beginne mit dem ersten Satz. Steht vor «${l[0].w}» ein Begleiter, der zu diesem Wort gehört?`],
    }
  })
}

/* ---------- 3. Wort verwandeln ----------
   leicht: Nomen|Endung|Satz. mittel: Nomen|Satz|Adjektiv(;auch richtig). schwer: Wort|Satz|Nomen(;auch richtig)|zwei erfundene Formen */
const WANDELN: Record<Schwierigkeit, string> = {
  1: `FREUND|lich|Der Verkäufer ist sehr □.
WIND|ig|Auf dem Berg ist es □.
SALZ|ig|Das Meerwasser schmeckt □.
KIND|isch|Dieser Streit um ein Bonbon ist □.
MUT|ig|Die Feuerwehrfrau ist □.
STEIN|ig|Der Weg zum Gipfel ist □.
DRECK|ig|Nach dem Spiel sind die Schuhe □.
NEID|isch|Er hat kein Velo und ist □ auf meines.
FETT|ig|Die Pommes sind mir zu □.
STAUB|ig|Das alte Regal ist □.
ROST|ig|Das Velo stand im Regen und ist jetzt □.
BLUT|ig|Nach dem Sturz war mein Knie □.
SAFT|ig|Diese Melone ist süss und □.
LUST|ig|Der Clown im Zirkus ist □.
GEDULD|ig|Sie wartet □ auf den Bus.
GIFT|ig|Iss diesen Pilz nicht, er ist □.
FEST|lich|Der Saal ist □ geschmückt.
SPORT|lich|Meine Schwester ist sehr □.
HERZ|lich|Er begrüsst uns □.
EIS|ig|Im Januar ist der Wind □.
HAAR|ig|Die Beine der Spinne sind □.
DURST|ig|Nach dem Rennen sind alle □.
SCHMERZ|haft|Der Stich der Wespe war □.
ZORN|ig|Der Riese stampft □ mit dem Fuss.`,
  2: `KRAFT|Der Ringer ist sehr □.|kräftig;kraftvoll
MACHT|Der König war reich und □.|mächtig;machtvoll
ANGST|Im Dunkeln wird der Hund □.|ängstlich
GEFAHR|Das Klettern ohne Seil ist □.|gefährlich;gefahrvoll
JAHR|Das Dorffest findet □ statt.|jährlich
TAG|Die Zeitung erscheint □.|täglich
STUNDE|Der Bus fährt □, das nächste Mal um neun.|stündlich
NATUR|Dieser Saft ist ganz □.|natürlich
ZUFALL|Wir trafen uns □ im Zug.|zufällig
KUNST|Diese Blumen sind nicht echt, sondern □.|künstlich
VATER|Der Trainer legt ihm □ den Arm um die Schulter.|väterlich
MUTTER|Sie sorgt □ für das kleine Kätzchen.|mütterlich
STURM|Am Meer war es kalt und □.|stürmisch
PUNKT|Der Zug kam heute □ an.|pünktlich
GRUND|Sie putzt das Zimmer sehr □.|gründlich
TOD|Der Biss dieser Schlange ist □.|tödlich
VERSTAND|Ihre Erklärung war klar und □.|verständlich
STADT|Diese Gegend ist nicht ländlich, sondern □.|städtisch
NUTZEN|Ein Taschenmesser ist sehr □.|nützlich;nutzbringend
SCHADEN|Rauchen ist □ für die Lunge.|schädlich
GOTT|Dieses Eis schmeckt einfach □.|göttlich
FLUSS|Die Schokolade ist in der Sonne □ geworden.|flüssig
MANN|Ein Hahn ist □, eine Henne ist weiblich.|männlich
SUCHT|Dieses Spiel macht □.|süchtig`,
  3: `SPRINGEN|Ihr □ über den Bach war weit.|Sprung|Springung;Gespring
HOCH|Wir messen die □ des Turms.|Höhe|Hochheit;Hochung
FLIEGEN|Der □ nach Rom dauert zwei Stunden.|Flug;Hinflug;Rückflug|Fliegung;Geflieg
WERFEN|Mit dem letzten □ traf sie den Korb.|Wurf|Werfung;Gewerf
SCHIESSEN|Der □ ging knapp neben das Tor.|Schuss|Schiessung;Geschiess
SINGEN|Der □ der Vögel weckt mich.|Gesang;Singsang|Singung;Gesing
GEHEN|Sein □ ist heute langsam und schwer.|Gang|Gehung;Gegeh
BEISSEN|Der □ des Hundes tat weh.|Biss|Beissung;Gebeiss
SCHREIBEN|Ihre □ kann ich kaum lesen.|Schrift;Handschrift|Schribe;Geschreib
SPRECHEN|Welche □ versteht er am besten?|Sprache;Fremdsprache|Sprechung;Spreche
TRINKEN|Dieses □ enthält viel Zucker.|Getränk|Trinkung;Trunkel
FINDEN|Der □ der Forscher liegt jetzt im Museum.|Fund|Fand;Gefind
SCHNEIDEN|Der □ in den Finger blutet.|Schnitt|Schneidung;Geschneid
REITEN|Nach dem langen □ ist das Pferd müde.|Ritt;Ausritt|Reitung;Gereit
GREIFEN|Der □ der Pfanne ist heiss.|Griff;Handgriff|Greifung;Gegreif
BRECHEN|Der □ im Arm heilt langsam.|Bruch;Knochenbruch|Bruchel;Gebrech
FAHREN|Die □ mit dem Bus kostet drei Franken.|Fahrt;Hinfahrt;Rückfahrt|Fahrung;Gefahrt
KALT|Bei dieser □ friert der See zu.|Kälte|Kaltheit;Kaltung
LANG|Die Schnur hat eine □ von zwei Metern.|Länge|Langheit;Langung
SCHWACH|Rechnen ist seine grösste □.|Schwäche|Schwachung;Schwachnis
GROSS|Welche □ haben diese Schuhe?|Grösse;Schuhgrösse|Grossheit;Grossung
JUNG|In ihrer □ spielte Oma Fussball.|Jugend;Jugendzeit|Jungheit;Jungung
SCHLIESSEN|Am □ des Films weinten alle.|Schluss|Schliess;Geschliess
VERLIEREN|Der □ ihres Rings macht sie traurig.|Verlust|Verlierung;Verlier`,
}
const ENDUNGEN = ['ig', 'lich', 'isch']
const MUSTER: Record<string, string> = { ig: 'Aus WITZ und -ig wird «witzig».', lich: 'Aus MENSCH und -lich wird «menschlich».', isch: 'Aus DIEB und -isch wird «diebisch».', haft: 'Aus ZWEIFEL und -haft wird «zweifelhaft».' }
const MUSTER2: Record<string, string> = { ig: 'Aus NOT wird «nötig».', lich: 'Aus BRUDER wird «brüderlich».', isch: 'Aus AUSLAND wird «ausländisch».' }
const ohneUmlaut = (t: string) => t.replace(/ä/, 'a').replace(/ö/, 'o').replace(/ü/, 'u')
/** Die Lücke bestimmen: Sie wird in der Farbe der gesuchten Wortart angemalt */
const lueckeKarte = (text: string, art: 0 | 2): ErkKarte => { const [a, b] = text.split('□').map((x) => x.trim()) as [string, string]; return spielKarte('Was fehlt in der Lücke?', 'Welche Wortart fehlt hier? Male die Lücke an.', { art: 'sSatz', saetze: [[a, b]], woerter: ['?'], richtig: [String(art)], farben: ALLE }, art === 2 ? 'Das gesuchte Wort sagt, wie etwas ist oder geschieht. Es ist ein Adjektiv, man schreibt es klein.' : 'Das gesuchte Wort benennt etwas. Es ist ein Nomen, man schreibt es gross.') }
export function verwandeln(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9980 + s)
  return zeilen(WANDELN[s]).map((zeile): Roh => {
    const t = zeile.split('|'), wort = t[0], frage = s === 3 ? 'Mache aus dem Wort ein Nomen, das in den Satz passt.' : s === 2 ? 'Mache aus dem Nomen ein Adjektiv, das in den Satz passt.' : `Mache aus dem Nomen ein Adjektiv mit -${t[1]}.`
    const text = s === 1 ? t[2] : t[1], loes = s === 1 ? [wort.toLowerCase() + t[1]] : t[2].split(';'), r = loes[0]
    const reihe = [s === 1 ? `${wort} + -${t[1]}` : wort, text], voll = text.replace('□', r)
    const basis: Omit<FormSpiel, 'fehler' | 'tipp'> = { art: 'sForm', reihe, richtig: loes, genau: true }
    const gleich = [{ wert: wort, text: s === 3 ? (/EN$/.test(wort) ? 'Das ist noch die Grundform. Gesucht ist ein eigenes, kürzeres Nomen.' : 'Das ist noch das Adjektiv. Gesucht ist ein Nomen.') : 'Das ist noch das Nomen. Mache ein Adjektiv daraus.' }]
    if (s === 3) {
      const [f1, f2] = t[3].split(';'), adj = !/EN$/.test(wort)
      return {
        art: `v3${adj ? 'a' : 'v'}`, frage, weg: `Aus «${wort.toLowerCase()}» wird «${r}»: ${voll}`, spiel: { ...basis, fehler: [...gleich, ...[f1, f2].map((x) => ({ wert: x, text: `«${x}» sagt man nicht. Welches Nomen kennst du schon?` }))], tipp: `Lies den Satz laut. Welches Nomen kommt von «${wort.toLowerCase()}»?` },
        hinweise: ['Lies den Satz. Welche Wortart fehlt in der Lücke?', 'Hier fehlt ein Nomen, man schreibt es gross. Oft ändert sich der Vokal.', adj ? 'Ein Muster: Aus STARK wird «Stärke».' : 'Ein Muster: Aus STEHEN wird «Stand».'],
        schritte: () => [lueckeKarte(text, 0), wahlKarte('Das passende Nomen', 'Welches Nomen gibt es wirklich?', mische(z, [r, f1, f2]), r, 'Setze jedes Wort in den Satz ein. Was hast du schon gehört?', `Aus «${wort.toLowerCase()}» wird «${r}».`, { art: 'umdrehen', satz: text.split('□') as [string, string], vorn: wort, hinten: r, wortart: 0, vonArt: adj ? 2 : 1 })],
      }
    }
    const endung = s === 1 ? t[1] : ENDUNGEN.find((e) => r.endsWith(e))!, stamm = r.slice(0, -endung.length), platt = ohneUmlaut(stamm), andere = ENDUNGEN.filter((e) => e !== endung)
    const vokal = /[äöü]/.exec(stamm)?.[0] ?? ''
    const fehler = [...gleich, ...(s === 2 ? [{ wert: platt + endung, text: `Die Endung stimmt. Aus dem ${ohneUmlaut(vokal)} wird hier aber ein anderer Laut.` }, ...andere.map((e) => ({ wert: platt + e, text: 'Hier passt eine andere Endung, und auch der Vokal ändert sich.' }))] : []), ...andere.map((e) => ({ wert: stamm + e, text: `Der Anfang stimmt. ${s === 1 ? `Gesucht ist aber die Endung -${endung}.` : 'Prüfe die Endung. Was sagt man wirklich?'}` })), ...(s === 1 ? [{ wert: endung, text: 'Das ist nur die Endung. Schreibe das ganze Adjektiv.' }] : [])]
    return {
      art: s === 1 ? 'v1' : `v2${endung}`, frage, weg: `Aus ${wort} wird «${r}»: ${voll}`, spiel: { ...basis, fehler, tipp: s === 1 ? 'Setze das Nomen und die Endung zu einem Wort zusammen.' : 'Lies den Satz laut. Wie ist es, oder wie geschieht es?' },
      hinweise: ['Lies den Satz. Welche Wortart fehlt in der Lücke?', s === 1 ? 'Setze die Endung direkt an das Nomen. Adjektive schreibt man klein.' : 'Viele Adjektive enden auf -ig, -lich oder -isch. Oft wird aus a, o oder u ein Umlaut.', `Ein Muster: ${(s === 1 ? MUSTER : MUSTER2)[endung]}`],
      schritte: () => [lueckeKarte(text, 2), ...(s === 1
        ? [wahlKarte('Zusammensetzen', 'Setze Nomen und Endung zusammen. Wie schreibt man das Adjektiv?', [gross(r), r], r, 'Welche Wortart schreibt man gross?', `«${r}» ist ein Adjektiv. Man schreibt es klein.`, { art: 'zusammen', teile: [stamm, endung] })]
        : [wahlKarte('Der Anfang', `Wie beginnt das Adjektiv zu ${wort}?`, mische(z, [`${stamm}-`, `${platt}-`]), `${stamm}-`, 'Sprich beide Anfänge laut und denke an den Satz.', `Aus ${ohneUmlaut(vokal)} wird ${vokal}.`, { art: 'umdrehen', vorn: wort, hinten: `${stamm}-`, wortart: 2, vonArt: 0 }),
          wahlKarte('Die Endung', `Welche Endung passt zu «${stamm}-»?`, ENDUNGEN.map((e) => `-${e}`), `-${endung}`, 'Sprich das ganze Wort laut. Was klingt richtig?', `Aus ${wort} wird «${r}».`, { art: 'zusammen', teile: [stamm, endung] })])],
    }
  })
}

/* ---------- 4. Wortfamilie ergänzen ----------
   leicht: Nomen|Verb|Adjektiv|gegeben (0, 1, 2)|falsche Karte:gehört zu|falsche Karte:gehört zu */
const FAMILIE1 = `Freude|freuen|freudig|0|befreien:frei|freundlich:Freund
Angst|ängstigen|ängstlich|2|Angel:angeln|angeln:Angel
Rost|rosten|rostig|1|Rest:restlich|rastlos:Rast
Staub|stauben|staubig|0|stauen:Stau|taub:Taubheit
Salz|salzen|salzig|2|Satz:Sätze|sitzen:Sitz
Traum|träumen|traumhaft|0|trauern:Trauer|traurig:Trauer
Hunger|hungern|hungrig|1|Hang:hängen|hündisch:Hund
Farbe|färben|farbig|2|Fahrt:fahren|fahren:Fahrt
Schmutz|beschmutzen|schmutzig|0|schmatzen:Schmatzer|schmackhaft:Geschmack
Schatten|beschatten|schattig|1|Schaden:schädlich|schädlich:Schaden
Sturm|stürmen|stürmisch|0|stürzen:Sturz|stur:Sturheit
Blut|bluten|blutig|2|Blüte:blühen|blühen:Blüte
Schlaf|schlafen|schläfrig|0|schleifen:Schleifer|schlaff:Schlaffheit
Neid|beneiden|neidisch|1|Schneider:schneiden|niedlich:Niedlichkeit
Lärm|lärmen|lärmig|2|Alarm:alarmieren|lahmen:lahm
Witz|witzeln|witzig|1|Hitze:heiss|hitzig:Hitze
Schimmel|schimmeln|schimmlig|0|schimmern:Schimmer|schlimm:verschlimmern
Ekel|ekeln|eklig|2|Enkel:Enkelin|anecken:Ecke
Wunder|wundern|wunderbar|0|wandern:Wanderung|wund:Wunde
Schreck|erschrecken|schrecklich|1|Strecke:strecken|schräg:Schräge
Mut|ermutigen|mutig|0|vermuten:Vermutung|müde:Müdigkeit
Trost|trösten|tröstlich|1|Trotz:trotzen|trotzig:Trotz
Stein|versteinern|steinig|2|Stern:Sterne|starren:Starre
Gefahr|gefährden|gefährlich|1|Gefühl:fühlen|gefrässig:fressen`
/* mittel und schwer: Nomen|Verb|Adjektiv (das erste ist die Musterlösung, nach ; stehen weitere richtige)|gegeben oder Lücken|Satzanfang pro Lücke */
const FAMILIE2 = `Kraft|kräftigen;bekräftigen;entkräften;verkraften|kräftig|1|Turnen kann die Muskeln …
Kälte|erkälten;abkälten;kälten|kalt|1|Ohne Jacke kann man sich …
Wärme|wärmen;aufwärmen;erwärmen;anwärmen;vorwärmen|warm|1|Der Ofen soll uns …
Länge|verlängern;längen|lang|1|Wir möchten die Ferien …
Kürze|kürzen;verkürzen;abkürzen;einkürzen|kurz|1|Den zu langen Text muss man …
Schwäche|schwächen;abschwächen|schwach|1|Eine Krankheit kann uns …
Breite|verbreitern;breiten;ausbreiten;verbreiten|breit|1|Die enge Strasse will man …
Grösse|vergrössern|gross|1|Mit einer Lupe kann man alles …
Schönheit;Verschönerung;Schönes|verschönern|schön|0|Alle staunen über ihre …
Traurigkeit;Trauer|trauern|traurig|0|Nach dem Abschied spürt er grosse …
Krankheit;Erkrankung|erkranken|krank|0|Masern sind eine …
Reinigung;Reinheit;Reiniger;Reinigungsmittel|reinigen|rein|0|Den Mantel bringe ich in die …
Süssigkeit;Süsse;Süssung;Süssstoff;Süsswaren|süssen|süss|0|Ein Bonbon ist eine …
Erfrischung;Frische;Auffrischung|erfrischen|frisch|0|Ein kaltes Getränk ist eine …
Ärger|ärgern|ärgerlich;verärgert|2|Der verpasste Zug ist sehr …
Schaden|schaden|schädlich;schadhaft;schadenfroh;unschädlich|2|Zu viel Zucker ist …
Ende|enden|endlos;endlich;unendlich;endgültig|2|Der Weg hört nicht auf, er ist …
Glaube|glauben|gläubig;glaubhaft;glaubwürdig;unglaublich;unglaubwürdig;ungläubig|2|Wer an Gott glaubt, ist …
Geschmack|schmecken|schmackhaft;geschmackvoll;geschmacklos;geschmacklich|2|Die Suppe ist sehr …
Bewegung|bewegen|beweglich;unbeweglich;bewegungslos;bewegt|2|Die Turnerin ist sehr …
Erfindung|erfinden|erfinderisch;erfindungsreich|2|Wer viele neue Ideen hat, ist …
Ersparnis|sparen|sparsam|2|Wer wenig Geld ausgibt, ist …
Schweigen|schweigen|schweigsam;verschwiegen|2|Wer wenig redet, ist …
Arbeit|arbeiten|arbeitslos;arbeitsam;arbeitsscheu;arbeitswillig;arbeitsunfähig;arbeitsfähig|2|Wer keine Stelle hat, ist …`
const FAMILIE3 = `Stärke;Stärkung;Verstärkung;Verstärker|stärken|stark|1|Rechnen ist ihre grösste …|Der Bär ist sehr …
Tiefe;Vertiefung|vertiefen|tief|1|Der Taucher sinkt in die …|Der Brunnen ist sehr …
Reichtum|bereichern;anreichern;reichen|reich;reichhaltig;reichlich|0|Neue Freunde können das Leben …|Wer viel Geld hat, ist …
Höhe|erhöhen;überhöhen|hoch|0|Man will den Zaun um einen Meter …|Der Berg ist sehr …
Schmerz;Schmerzmittel|schmerzen|schmerzhaft;schmerzlich;schmerzlos;schmerzfrei|1|Im Zahn spürt sie einen …|Der Sturz war sehr …
Dunkelheit;Dunkel;Dunkles;Verdunkelung;Verdunklung;Dunkelkammer|verdunkeln;dunkeln;abdunkeln;eindunkeln;nachdunkeln|dunkel|2|Viele Tiere jagen in der …|Mit Vorhängen kann man ein Zimmer …
Hoffnung|hoffen|hoffnungsvoll;hoffnungslos|1|Sie gibt nicht auf, sie hat noch …|Wer keinen Ausweg mehr sieht, ist …
Hilfe;Helfer;Helferin;Gehilfe;Mithilfe;Beihilfe;Aushilfe;Nachhilfe|helfen|hilfreich;hilfsbereit;hilflos;behilflich;hilfsbedürftig|1|Er ruft laut um …|Dein Tipp war sehr …
Ruhe|beruhigen;ruhen;ausruhen|ruhig;ruhelos;unruhig;geruhsam|0|Das weinende Kind muss man …|In der Bibliothek ist es …
Sicherheit|sichern;versichern;absichern;zusichern;verunsichern|sicher;unsicher|0|Beim Klettern muss man sich mit einem Seil …|Im Schutzraum ist man …
Trockenheit|trocknen;abtrocknen;austrocknen;vertrocknen;eintrocknen|trocken|0|Die nasse Wäsche muss noch …|In der Wüste ist es sehr …
Freundschaft|befreunden;anfreunden|freundlich;freundschaftlich;befreundet;unfreundlich|0|Wir wollen uns mit den Nachbarn …|Die Verkäuferin grüsst sehr …
Leichtigkeit;Erleichterung;Leichtsinn|erleichtern|leicht;leichtsinnig|1|Er löst die Aufgabe mit …|Eine Feder ist sehr …
Härte;Härtung;Abhärtung;Verhärtung|härten;verhärten;abhärten;erhärten|hart|2|Der Boxer schlägt mit grosser …|Kaltes Duschen soll den Körper …
Schärfe;Verschärfung|schärfen;verschärfen;nachschärfen|scharf|2|Dem Messer fehlt die …|Stumpfe Messer muss man …
Gedanke;Denker;Denkerin;Gedächtnis;Denkmal;Andenken;Bedenken;Gedenken|denken|nachdenklich;denkbar;undenkbar;bedenklich;gedankenlos;gedanklich;gedankenverloren|1|Mir kommt ein guter …|Er schaut still aus dem Fenster und ist …
Leser;Leserin;Lesung;Lesebuch;Leserbrief;Lesezeichen|lesen|leserlich;lesbar;unlesbar;unleserlich;belesen;lesenswert|1|Der Autor bekommt Post von einem …|Deine Schrift ist gut …
Essen;Esser;Esswaren|essen|essbar|1|In der Küche steht das …|Dieser Pilz ist nicht giftig, er ist …
Zahl;Zähler;Zählung;Anzahl;Vielzahl;Mehrzahl;Einzahl|zählen|zahlreich;zählbar;unzählig;zahllos;zahlenmässig;unzählbar|1|Sieben ist meine liebste …|Die Sterne am Himmel sind …
Gelächter;Lachen;Lacher;Lächeln;Lachanfall|lachen|lächerlich;lachhaft|1|Aus dem Zimmer hört man lautes …|Dieser Hut sieht dumm aus, er ist …
Feuer|feuern;befeuern;anfeuern;verfeuern;abfeuern|feurig;feuerrot;feuerfest|0|Die Fans wollen ihr Team …|Diese Suppe ist scharf und …
Wasser|bewässern;wässern;verwässern;entwässern;wassern|wässrig;wässerig;wasserdicht;wasserfest;wasserscheu;wasserlöslich|0|Im Sommer muss man die Felder …|Die Suppe ist dünn und …
Fehler|fehlen;verfehlen|fehlerhaft;fehlerfrei;fehlerlos|0|Wer krank ist, darf in der Schule …|Ein Diktat ohne Fehler ist …
Sorge|sorgen;besorgen;umsorgen;versorgen;entsorgen;vorsorgen|sorgfältig;sorglos;besorgt;sorgsam;sorgenvoll;sorgenfrei|0|Gute Eltern müssen für ihre Kinder …|Wer sich keine Sorgen macht, ist …`
interface Familie { w: string[][]; luecken: number[]; tipp: string[] }
const familien = (s: 2 | 3): Familie[] => zeilen(s === 2 ? FAMILIE2 : FAMILIE3).map((x) => { const t = x.split('|'), n = Number(t[3]); return { w: [0, 1, 2].map((i) => t[i].split(';')), luecken: s === 2 ? [n] : [0, 1, 2].filter((i) => i !== n), tipp: t.slice(4) } })
/** Alle Wörter, die auf dieses Feld passen. Aus jedem Verb der Familie darf auch ein Nomen werden («das Helfen»), genau darum geht es in diesem Level */
const passend = (w: string[][], i: number) => (i ? w[i] : [...new Set([...w[0], ...w[1].map(gross)])])
export function wortfamilie(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9990 + s)
  const hinweise = (tipp: string): [string, string, string] => ['Welcher Teil ist in den Wörtern der Familie gleich oder fast gleich?', 'Verben enden in der Grundform auf «en» oder «n». Adjektive sagen, wie etwas ist. Nomen benennen etwas, man schreibt sie gross.', tipp]
  /** Die Schritte: zuerst die Familie zusammensuchen, dann die Wortart bestimmen */
  const schritte = (da: string, drei: string[], fremd: [string, string][]) => (): ErkKarte[] => {
    const woerter = mische(z, [...drei, ...fremd.map((x) => x[0])]), daBei = woerter.map((x) => drei.includes(x))
    return [
      spielKarte('Die Familie finden', `Welche zwei Wörter gehören zur Familie von «${da}»? Tippe sie an.`, { art: 'sSatz', woerter, richtig: daBei.map((x) => (x ? '4' : '')), fest: woerter.map((x) => (x === da ? '4' : '')), farben: [4], fallen: woerter.map((x) => { const f = fremd.find((y) => y[0] === x); return f ? `«${x}» gehört zu «${f[1]}».` : '' }) }, 'Diese drei Wörter klingen ähnlich und haben mit der gleichen Sache zu tun.'),
      spielKarte('Die Wortart bestimmen', 'Welche Wortart hat jedes Wort? Male sie an.', { art: 'sSatz', woerter: drei, richtig: ['0', '1', '2'], farben: [0, 1, 2] }, 'Jetzt weisst du, welches Wort in welches Feld gehört.'),
    ]
  }
  if (s === 1) return zeilen(FAMILIE1).map((zeile): Roh => {
    const t = zeile.split('|'), drei = t.slice(0, 3), g = Number(t[3]), plan = [0, 1, 2].filter((i) => i !== g), fremd = t.slice(4).map((x) => x.split(':') as [string, string])
    const karten = mische(z, [...plan.map((a) => ({ w: drei[a], a, f: '' })), ...fremd.map(([w, zu], i) => ({ w, a: plan[i], f: `«${w}» gehört zu «${zu}». Welches Wort hat mit «${drei[g]}» zu tun?` }))])
    const spiel: PlanSpiel = { art: 'sPlan', plan, karten: karten.map((x) => x.w), arten: karten.map((x) => x.a), loesungen: [plan.map((a) => karten.findIndex((x) => x.w === drei[a]))], da: { art: g, wort: drei[g] }, fallen: karten.map((x) => x.f) }
    return { art: 'f1', frage: 'Ergänze die Wortfamilie. Zwei Karten bleiben übrig.', weg: `Die Familie heisst: ${drei.join(', ')}.`, spiel, hinweise: hinweise(`Suche zuerst das ${WORTFARBEN[plan[0]]}. Welche Karte hat mit «${drei[g]}» zu tun?`), schritte: schritte(drei[g], drei, fremd) }
  })
  const l = familien(s)
  return l.map(({ w, luecken, tipp }, nr): Roh => {
    const drei = w.map((x) => x[0]), da = drei[[0, 1, 2].find((i) => !luecken.includes(i))!], f1 = l[(nr + 5) % l.length].w, f2 = l[(nr + 11) % l.length].w
    const spiel: FamilieSpiel = { art: 'sFamilie', felder: [0, 1, 2].map((i) => (luecken.includes(i) ? { art: i, richtig: passend(w, i), tipp: `Ergänze: «${tipp[luecken.indexOf(i)]}»` } : { art: i, wort: drei[i] })) }
    return { art: `f${s}${luecken.join('')}`, frage: s === 2 ? 'Ergänze die Wortfamilie. Welches Wort fehlt?' : 'Ergänze die Wortfamilie. Welche zwei Wörter fehlen?', weg: `Die Familie heisst: ${drei.join(', ')}.`, spiel, hinweise: hinweise(`Ergänze: «${tipp[0]}»`), schritte: schritte(da, drei, [[f1[1][0], f1[0][0]], [f2[2][0], f2[0][0]]]) }
  })
}
