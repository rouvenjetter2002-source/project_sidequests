/* Deutsch, Thema «Kommasetzung» (d7), Level 5: Gruppen mit «zu» abtrennen.
   Die Sätze stehen hier mit allen Kommas: [Gruppe mit «zu»]. Ohne Komma bilden <Verb> und {zu + Verb} zusammen das Prädikat. */
import type { Schwierigkeit } from './types'
import type { ErkKarte, ReihenStand } from './erklaerungKarte'
import type { Roh } from './wortarten'
import { wahlKarte, zeilen } from './faelle2'
import { liesStellen, setze, stellenSpiel, type Rufsatz } from './kommas3'
import { aufschreiben, dreiWoerter } from './kommas4'

type Art = 'Gruppe' | 'Verb' | 'Rest'
type Satz = Rufsatz<Art> & { /** Das Verb mit «zu»: «zu kaufen» oder «einzukaufen» */ zu: string }
function lies(t: string): Satz {
  const s = liesStellen<Art>(t, { '[': 'Gruppe', '<': 'Verb', '{': 'Rest' }), st = s.stellen.at(-1)!, ab = s.w[st.bis - 1].t === 'zu' ? st.bis - 1 : st.bis
  return { ...s, w: s.w.map((x, i) => (x.g < 0 ? x : { ...x, r: s.stellen[x.g].art === 'Gruppe' ? 1 : 0, binde: i >= ab && i <= st.bis })), zu: s.w.slice(ab, st.bis + 1).map((x) => x.t).join(' ') }
}
const NAMEN = ['Prädikat', 'zu-Gruppe'], LEER: ReihenStand = { reihen: [], binde: [], kommas: [] }

/** Tipp, wenn nach diesem Wort kein Komma hingehört */
function tipp(s: Satz, k: number): string {
  const x = s.w[k], n = s.w[k + 1]
  if (!n || s.kommas.includes(k)) return ''
  if (!s.kommas.length) return `Schau auf «${s.stellen[0].t}» und «${s.zu}». Bilden sie zusammen das Prädikat?`
  return x.g >= 0 && x.g === n.g ? `Nach «${x.t}» geht die Gruppe mit «zu» noch weiter. Sie gehört zusammen.` : `Nach «${x.t}» geht der Hauptsatz noch weiter. Wo beginnt die Gruppe mit «zu»?`
}
const mitte = (s: Satz) => s.kommas.length === 2
const weg = (s: Satz) => (s.kommas.length ? `Die Gruppe «${s.stellen[0].t}» wird mit ${mitte(s) ? 'zwei Kommas' : 'einem Komma'} abgetrennt.` : `«${s.stellen[0].t}» und «${s.zu}» bilden zusammen das Prädikat. Darum steht kein Komma.`)

/** Das Verb mit «zu» suchen, die Gruppe einrahmen, dann das Komma setzen */
function zuKarten(s: Satz): ErkKarte[] {
  const st = s.stellen[0], w = s.w.map((x) => x.t), neben = s.kommas.length > 0, r = neben ? 1 : 0, bild = (vor: ReihenStand, nach: ReihenStand): ErkKarte['bild'] => ({ art: 'aufzaehlung', name: NAMEN, ende: s.ende, woerter: s.w, vor, nach })
  const verb: ReihenStand = { ...LEER, binde: [r] }, rahmen: ReihenStand = { ...verb, reihen: [r] }, fertig: ReihenStand = { ...rahmen, kommas: s.kommas, ganz: !neben }
  const andere = w.filter((x) => !s.zu.split(' ').includes(x)), drei = [s.zu, andere[0], andere[1]], ab = w.length % 3, reihe = [...drei.slice(ab), ...drei.slice(0, ab)], erste = wahlKarte('Das «zu» finden', 'Welches Verb steht mit «zu» da?', bild(LEER, verb), reihe, s.zu, '«zu» steht vor einem Verb oder mitten in ihm, wie bei «mitzusingen».', `«${s.zu}» ist das Verb mit «zu».`)
  if (!neben) return [
    erste,
    wahlKarte('Das andere Verb', 'Welches Verb steht an der zweiten Stelle im Satz?', bild(verb, rahmen), dreiWoerter(s, st.t, [w[0], w[st.bis + 1], ...andere]), st.t, 'Es passt zur Person: ich gehe, du gehst, er geht.', `«${st.t}» und «${s.zu}» gehören zusammen. Sie bilden das Prädikat.`),
    wahlKarte('Das Komma', 'Braucht es ein Komma?', bild(rahmen, fertig), [`Ja, nach «${st.t}»`, 'Ja, vor «zu»', 'Nein'], 'Nein', `Beide Verben gehören zusammen. Ist «${s.zu}» hier eine eigene Gruppe?`, 'Es ist keine eigene Gruppe mit «zu». Darum steht kein Komma.'),
  ]
  const vorne = st.von === 0, zwei = mitte(s), innen = w.slice(st.von + 1, st.bis), gut = zwei ? 'davor und danach' : vorne ? `nach «${w[st.bis]}»` : `vor «${w[st.von]}»`, falsch = vorne ? `nach «${w[0]}»` : `vor «${w[st.von + 1]}»`
  return [
    erste,
    wahlKarte('Die Gruppe', 'Mit welchem Wort beginnt die Gruppe mit «zu»?', bild(verb, rahmen), dreiWoerter(s, w[st.von], [st.von > 0 ? w[st.von - 1] : w[st.bis + 1], innen[0] ?? w[0], w[0], ...andere]), w[st.von], /^(um|ohne|statt)$/i.test(w[st.von]) ? 'Suche «um», «ohne» oder «statt».' : `Welche Wörter gehören zu «${s.zu}»? Lies sie zusammen laut.`, `«${st.t}» gehört zusammen.`),
    wahlKarte(zwei ? 'Die Kommas' : 'Das Komma', zwei ? 'Wo braucht die Gruppe ein Komma?' : 'Wo gehört das Komma hin?', bild(rahmen, fertig), zwei ? ['nur davor', 'nur danach', 'davor und danach'] : [gut, falsch, 'nirgends'], gut, 'Das Komma trennt den Rahmen vom Rest des Satzes.', zwei ? 'Der Hauptsatz geht danach weiter. Darum braucht es zwei Kommas.' : 'Das Komma trennt die Gruppe vom Rest.'),
  ]
}
const setzen = (art: string, x: Satz, hinweise: Roh['hinweise']): Roh => ({ art, frage: mitte(x) ? 'Setze die zwei fehlenden Kommas.' : 'Setze das fehlende Komma.', weg: weg(x), spiel: stellenSpiel([x], tipp as (s: Rufsatz<Art>, k: number) => string), hinweise, schritte: () => zuKarten(x) })

/* ---------- 1. Komma bei um, ohne und statt ---------- */
const UM = [`
Lea spart, [um ein Velo zu kaufen].
Ben ging hinaus, [ohne die Tür zu schliessen].
Tim spielt am Handy, [statt sein Zimmer aufzuräumen].
Mia steht früh auf, [um den Zug zu erreichen].
Ali rannte weiter, [ohne sich umzudrehen].
Nina zeichnet, [statt die Aufgabe zu lösen].
Wir öffnen das Fenster, [um frische Luft hereinzulassen].
Papa kocht, [ohne ein Rezept zu lesen].
Emma fährt Velo, [statt den Bus zu nehmen].
Opa setzt die Brille auf, [um die Zeitung zu lesen].
Der Hund frisst, [ohne richtig zu kauen].
Jan schaut aus dem Fenster, [statt gut zuzuhören].
Sara übt täglich, [um besser Geige zu spielen].
Noah verlässt den Laden, [ohne etwas zu kaufen].
Die Katze schläft, [statt Mäuse zu fangen].
Oma ruft an, [um uns einzuladen].
Das Team spielte, [ohne einen Fehler zu machen].
Tim bestellt Pizza, [statt selbst zu kochen].
Lea klettert hinauf, [um den Ball zu holen].
Ein Mann ging vorbei, [ohne uns zu grüssen].
Mia liest weiter, [statt das Licht zu löschen].
Ben braucht einen Schlüssel, [um das Schloss zu öffnen].
Ali sprang ins Wasser, [ohne lange zu überlegen].
Wir bleiben hier, [statt in die Stadt zu fahren].`, `
[Um den Zug zu erreichen], rennt Tim los.
[Ohne ein Wort zu sagen], verliess Mia das Zimmer.
[Statt den Lift zu nehmen], steigt Opa die Treppe hoch.
[Um Strom zu sparen], löscht Lea das Licht.
[Ohne auf die Uhr zu schauen], arbeitet Papa weiter.
[Statt Fussball zu spielen], hilft Ben im Garten.
[Um den Film zu sehen], bleiben alle länger wach.
[Ohne den Plan zu kennen], fanden wir den Weg.
[Statt eine Mail zu schreiben], ruft Nina an.
[Um gesund zu bleiben], isst Ali viel Gemüse.
[Ohne einmal anzuhalten], fuhr der Bus durch das Dorf.
[Statt die Suppe zu essen], rührt Jan darin herum.
[Um die Tiere nicht zu stören], sprechen wir leise.
[Ohne jemanden zu fragen], nahm Noah das letzte Stück.
[Statt lange zu warten], gehen wir zu Fuss.
[Um das Rätsel zu lösen], braucht Sara einen Bleistift.
[Ohne Licht zu machen], schlich Emma in die Küche.
[Statt sich zu ärgern], lachte Oma laut.
[Um den Berg zu besteigen], brauchst du gute Schuhe.
[Ohne den Kopf zu heben], las Tim weiter.
[Statt den Schirm mitzunehmen], wurde Mia lieber nass.
[Um neue Freunde zu finden], geht Lea in einen Verein.
[Ohne die Regeln zu lesen], begannen sie das Spiel.
[Statt das Velo zu flicken], kauft Ben ein neues.`, `
Ben ging, [ohne sich zu verabschieden], nach Hause.
Lea hat, [um ein Velo zu kaufen], lange gespart.
Tim lief, [statt auf uns zu warten], einfach weiter.
Mia rannte, [um den Bus zu erreichen], über den Platz.
Opa hat, [ohne die Brille aufzusetzen], den Brief gelesen.
Nina nahm, [statt den Lift zu benutzen], die Treppe.
Papa steigt, [um das Dach zu reparieren], auf die Leiter.
Die Katze sprang, [ohne ein Glas umzuwerfen], auf den Tisch.
Ali hat, [statt Hausaufgaben zu machen], Musik gehört.
Wir gingen, [um besser zu sehen], nach vorne.
Der Dieb kam, [ohne ein Geräusch zu machen], ins Haus.
Emma blieb, [statt an den See zu fahren], im Garten.
Sara fährt, [um ihre Tante zu besuchen], nach Genf.
Jan ass, [ohne eine Pause zu machen], drei Teller Reis.
Oma pflanzt, [statt Rosen zu kaufen], eigene Blumen.
Noah legte, [um die Hände frei zu haben], den Rucksack ab.
Das Kind lief, [ohne nach links zu schauen], über die Strasse.
Der Vogel hüpfte, [statt davonzufliegen], auf unseren Tisch.
Die Lehrerin schreibt, [um alles zu erklären], an die Tafel.
Tim kletterte, [ohne einmal auszuruhen], auf den Gipfel.
Mia trinkt, [statt Tee zu kochen], ein Glas Wasser.
Die Feuerwehr fuhr, [um das Feuer zu löschen], in den Wald.
Lea stellte, [ohne etwas zu verschütten], die Suppe hin.
Ben malt, [statt ein Foto zu machen], ein Bild.`]
const UM_HINWEISE: Roh['hinweise'] = ['Wo steht «um», «ohne» oder «statt»? Und bis wohin reicht die Gruppe?', 'Eine Gruppe mit «um … zu», «ohne … zu» oder «statt … zu» wird immer mit Komma abgetrennt. Steht sie in der Mitte, braucht es zwei.', 'Ein Beispiel: «Ida kam, um zu helfen.» Und in der Mitte: «Ida kam, um zu helfen, in die Küche.»']
const um = (s: Schwierigkeit): Roh[] => zeilen(UM[s - 1]).map(lies).map((x) => setzen(`u${s}`, x, UM_HINWEISE))

/* ---------- 2. Sätze mit um, ohne und statt bauen ---------- */
/** Anfang | letztes Wort vor dem Komma | Bindewort | Mitte | Verb mit zu | falsch gestellt */
const LEGEN = zeilen(`
Mia|lernt|um|die Prüfung|zu bestehen|bestehen zu
Ben|geht|ohne|die Tür|zu schliessen|schliessen zu
Tim|spielt|statt|das Zimmer|zu putzen|putzen zu
Lea|spart|um|ein Zelt|zu kaufen|kaufen zu
Ali|rennt|ohne|eine Pause|zu machen|machen zu
Nina|redet|statt|den Text|zu lesen|lesen zu
Opa|kommt|um|das Velo|zu flicken|flicken zu
Emma|antwortet|ohne|die Frage|zu verstehen|verstehen zu
Jan|schläft|statt|den Eltern|zu helfen|helfen zu
Sara|übt|um|das Spiel|zu gewinnen|gewinnen zu
Noah|zahlt|ohne|den Preis|zu kennen|kennen zu
Papa|sitzt|statt|den Rasen|zu mähen|mähen zu
Oma|bäckt|um|die Kinder|zu überraschen|überraschen zu
Mia|springt|ohne|die Latte|zu berühren|berühren zu
Ben|wartet|statt|den Arzt|zu rufen|rufen zu
Tim|klettert|um|den Ball|zu holen|holen zu
Lea|lacht|ohne|den Witz|zu kennen|kennen zu
Ali|fährt|statt|den Weg|zu laufen|laufen zu
Nina|telefoniert|um|einen Tisch|zu bestellen|bestellen zu
Opa|liest|ohne|die Brille|zu tragen|tragen zu
Emma|träumt|statt|die Aufgabe|zu lösen|lösen zu
Jan|rennt|um|den Bus|zu erreichen|erreichen zu
Sara|kocht|ohne|die Küche|zu verschmutzen|verschmutzen zu
Noah|zeichnet|statt|ein Bild|zu kaufen|kaufen zu`).map((t) => t.split('|'))
/** Zwei Sätze | der neue Satz */
const VERBINDEN = [`
Mia lernt. Sie will die Prüfung bestehen.|Mia lernt, [um die Prüfung zu bestehen].
Tim rennt. Er will den Bus erreichen.|Tim rennt, [um den Bus zu erreichen].
Lea spart. Sie will ein Velo kaufen.|Lea spart, [um ein Velo zu kaufen].
Opa sucht die Brille. Er will die Zeitung lesen.|Opa sucht die Brille, [um die Zeitung zu lesen].
Ali trainiert oft. Er will das Rennen gewinnen.|Ali trainiert oft, [um das Rennen zu gewinnen].
Nina steht früh auf. Sie will den Zug nehmen.|Nina steht früh auf, [um den Zug zu nehmen].
Ben klettert auf den Baum. Er will die Katze holen.|Ben klettert auf den Baum, [um die Katze zu holen].
Emma geht in die Küche. Sie will einen Tee kochen.|Emma geht in die Küche, [um einen Tee zu kochen].
Jan ruft Oma an. Er will danke sagen.|Jan ruft Oma an, [um danke zu sagen].
Sara schreibt eine Liste. Sie will nichts vergessen.|Sara schreibt eine Liste, [um nichts zu vergessen].
Noah macht Licht. Er will besser sehen.|Noah macht Licht, [um besser zu sehen].
Papa holt die Leiter. Er will die Lampe wechseln.|Papa holt die Leiter, [um die Lampe zu wechseln].
Oma giesst die Blumen. Sie will sie retten.|Oma giesst die Blumen, [um sie zu retten].
Mia fragt den Lehrer. Sie will die Regel verstehen.|Mia fragt den Lehrer, [um die Regel zu verstehen].
Tim zieht Stiefel an. Er will durch den Bach gehen.|Tim zieht Stiefel an, [um durch den Bach zu gehen].
Lea schliesst die Augen. Sie will nichts sehen.|Lea schliesst die Augen, [um nichts zu sehen].
Ali leiht ein Buch aus. Er will mehr über Haie wissen.|Ali leiht ein Buch aus, [um mehr über Haie zu wissen].
Nina geht leise. Sie will das Baby nicht wecken.|Nina geht leise, [um das Baby nicht zu wecken].
Ben nimmt eine Schaufel. Er will ein Loch graben.|Ben nimmt eine Schaufel, [um ein Loch zu graben].
Emma fährt nach Basel. Sie will den Zoo besuchen.|Emma fährt nach Basel, [um den Zoo zu besuchen].
Jan öffnet den Kühlschrank. Er will ein Joghurt essen.|Jan öffnet den Kühlschrank, [um ein Joghurt zu essen].
Sara stellt den Wecker. Sie will pünktlich sein.|Sara stellt den Wecker, [um pünktlich zu sein].
Noah lernt Italienisch. Er will mit Nonna reden.|Noah lernt Italienisch, [um mit Nonna zu reden].
Papa bremst. Er will den Igel schützen.|Papa bremst, [um den Igel zu schützen].`, `
Ben geht weg. Er sagt kein Wort dazu.|Ben geht weg, [ohne ein Wort dazu zu sagen].
Tim spielt. Eigentlich sollte er den Tisch decken.|Tim spielt, [statt den Tisch zu decken].
Lea läuft schneller. Sie will den Bus erreichen.|Lea läuft schneller, [um den Bus zu erreichen].
Mia betritt das Haus. Sie klopft nicht an.|Mia betritt das Haus, [ohne anzuklopfen].
Ali schläft. Eigentlich sollte er die Hausaufgaben machen.|Ali schläft, [statt die Hausaufgaben zu machen].
Nina kauft Mehl. Sie will einen Kuchen backen.|Nina kauft Mehl, [um einen Kuchen zu backen].
Opa überquert die Strasse. Er schaut nicht nach links.|Opa überquert die Strasse, [ohne nach links zu schauen].
Emma plaudert. Eigentlich sollte sie den Text lesen.|Emma plaudert, [statt den Text zu lesen].
Jan holt Wasser. Er will das Feuer löschen.|Jan holt Wasser, [um das Feuer zu löschen].
Sara trägt die Kiste. Sie macht keine Pause.|Sara trägt die Kiste, [ohne eine Pause zu machen].
Noah sitzt da. Eigentlich sollte er Papa helfen.|Noah sitzt da, [statt Papa zu helfen].
Papa fährt langsam. Er will den Weg finden.|Papa fährt langsam, [um den Weg zu finden].
Oma geht durch den Regen. Sie öffnet den Schirm nicht.|Oma geht durch den Regen, [ohne den Schirm zu öffnen].
Der Hund liegt im Bett. Eigentlich sollte er das Haus bewachen.|Der Hund liegt im Bett, [statt das Haus zu bewachen].
Tim hebt die Hand. Er will etwas fragen.|Tim hebt die Hand, [um etwas zu fragen].
Lea nimmt das Buch. Sie fragt mich nicht.|Lea nimmt das Buch, [ohne mich zu fragen].
Mia schaut Filme. Eigentlich sollte sie Klavier üben.|Mia schaut Filme, [statt Klavier zu üben].
Ali steigt auf den Turm. Er will die Stadt sehen.|Ali steigt auf den Turm, [um die Stadt zu sehen].
Nina isst die Suppe. Sie braucht keinen Löffel.|Nina isst die Suppe, [ohne einen Löffel zu brauchen].
Ben streitet. Eigentlich sollte er eine Lösung suchen.|Ben streitet, [statt eine Lösung zu suchen].
Emma lernt Wörter. Sie will Englisch sprechen.|Emma lernt Wörter, [um Englisch zu sprechen].
Jan verlässt den Raum. Er löscht das Licht nicht.|Jan verlässt den Raum, [ohne das Licht zu löschen].
Sara kauft Schuhe. Eigentlich sollte sie Geld sparen.|Sara kauft Schuhe, [statt Geld zu sparen].
Noah zieht die Jacke an. Er will nicht frieren.|Noah zieht die Jacke an, [um nicht zu frieren].`]
function bauen(s: Schwierigkeit): Roh[] {
  const hinweise: Roh['hinweise'] = ['Welches Wort leitet die Gruppe ein, und welches Wort steht direkt vor dem Verb?', '«um» zeigt ein Ziel, «ohne» sagt, was nicht passiert, «statt» sagt, was man eigentlich tun sollte. Das Verb mit «zu» steht am Schluss.', 'Ein Beispiel: «Urs geht. Er will Ida treffen.» wird zu «Urs geht, um Ida zu treffen.»']
  if (s === 1) return LEGEN.map(([wer, tut, wort, was, verb, falsch], i): Roh => {
    const x = lies(`${wer} ${tut}, [${wort} ${was} ${verb}].`), falle = i % 2 ? falsch : tut, sinn = [`${tut},`, wort, was, verb, falle], folge = [[2, 4, 0, 3, 1], [4, 1, 3, 0, 2], [3, 0, 4, 2, 1], [1, 3, 2, 4, 0], [0, 2, 1, 4, 3]][i % 5]
    return {
      art: 'b1', frage: 'Lege die Karten zu einem Satz. Eine Karte bleibt übrig.', weg: `Richtig ist: «${x.text}»`, hinweise, schritte: () => zuKarten(x),
      spiel: {
        art: 'sPlan', plan: [4, 4, 4, 4], karten: folge.map((k) => sinn[k]), arten: [4, 4, 4, 4, 4], loesungen: [[0, 1, 2, 3].map((k) => folge.indexOf(k))], satz: `${wer} □ □ □ □.`,
        fallen: folge.map((k) => (k < 4 ? '' : i % 2 ? `Schau dir die Karte «${falle}» an. Steht «zu» vor oder nach dem Verb?` : `Schau dir die Karte «${falle}» an. Was fehlt vor der Gruppe mit «${wort}»?`)),
        feldTipps: [`Was tut ${wer}? Das kommt zuerst.`, 'Welches Wort leitet die Gruppe ein?', 'Zwischen dem ersten Wort der Gruppe und dem Verb steht noch etwas.', 'Das Verb mit «zu» steht am Schluss.'],
      },
    }
  })
  return zeilen(VERBINDEN[s - 2]).map((t): Roh => {
    const [zwei, neu] = t.split('|'), x = lies(neu)
    return { art: `b${s}`, frage: s === 2 ? `Verbinde die zwei Sätze mit «um … zu»: «${zwei}» Beginne mit «${zwei.split(' ')[0]}».` : `Verbinde die zwei Sätze mit «um … zu», «ohne … zu» oder «statt … zu»: «${zwei}» Beginne mit «${/^Der /.test(zwei) ? zwei.split(' ').slice(0, 2).join(' ') : zwei.split(' ')[0]}».`, weg: `Richtig ist: «${x.text}»`, hinweise, schritte: () => zuKarten(x), spiel: aufschreiben(x) }
  })
}

/* ---------- 3. Andere Gruppen mit «zu» ---------- */
/* Nur klare Fälle: Bei «versuchen», «wagen», «beginnen» und ähnlichen Verben sind sich die Quellen nicht einig, darum kommen sie nicht vor */
const GRUPPE = [`
Es macht Spass, [im See zu baden].
Tim freut sich, [seine Cousine zu treffen].
Es ist verboten, [Feuer im Wald zu machen].
Lea träumt davon, [eine Insel zu entdecken].
Papa erlaubt mir, [länger aufzubleiben].
Es ist schwierig, [einen Fisch zu fangen].
Ben weigert sich, [den Spinat zu essen].
Mia verspricht ihrer Mutter, [das Zimmer aufzuräumen].
Es ist gesund, [viel Wasser zu trinken].
Der Arzt rät Opa, [mehr Sport zu treiben].
Nina überredet Ali, [ein Lied zu singen].
Es lohnt sich, [früh aufzustehen].
Emma denkt daran, [die Blumen zu giessen].
Es ist gefährlich, [auf das Eis zu gehen].
Der Lehrer empfiehlt uns, [ein Wörterbuch zu benutzen].
Jan verzichtet darauf, [das letzte Stück zu nehmen].
Es gefällt Oma, [mit uns Karten zu spielen].
Sara hat vergessen, [die Tür abzuschliessen].
Noah zwingt sich, [ruhig zu bleiben].
Es tut gut, [an der Sonne zu sitzen].
Die Klasse beschliesst, [einen Garten anzulegen].
Mama verbietet uns, [das Messer zu berühren].
Es ist höflich, [andere zu grüssen].
Tim gewöhnt sich daran, [eine Brille zu tragen].`, `
Tim hat die Idee, [ein Baumhaus zu bauen].
Lea hat Lust, [ins Kino zu gehen].
Ben hat Angst, [vom Brett zu springen].
Mia hat den Wunsch, [Pilotin zu werden].
Wir haben die Absicht, [ein Fest zu feiern].
Ali hat das Recht, [Nein zu sagen].
Nina hat die Aufgabe, [den Tisch zu decken].
Opa hat die Gewohnheit, [laut zu schnarchen].
Emma bekommt die Erlaubnis, [das Pferd zu reiten].
Jan hat keine Zeit, [seinen Freund zu besuchen].
Sara hat den Plan, [ein Buch zu schreiben].
Noah macht den Vorschlag, [Pizza zu bestellen].
Papa hat Mühe, [den Koffer zu schliessen].
Das Team hat die Chance, [den Pokal zu gewinnen].
Oma hat das Talent, [jeden zu trösten].
Die Kinder haben Freude daran, [Drachen zu bauen].
Tim gibt sich Mühe, [schön zu schreiben].
Lea findet den Mut, [ihre Meinung zu sagen].
Der Hund hat die Fähigkeit, [Spuren zu riechen].
Ben hat das Gefühl, [alles zu können].
Mia nutzt die Gelegenheit, [den Star zu fragen].
Wir haben das Glück, [am See zu wohnen].
Ali hat das Ziel, [zehn Bücher zu lesen].
Nina macht den Fehler, [das Heft zu vergessen].`, `
[Den Ball zu fangen], ist schwierig.
[Früh aufzustehen], fällt Tim schwer.
[Im Regen zu tanzen], macht Lea glücklich.
[Neue Wörter zu lernen], braucht Geduld.
[Einen Kuchen zu backen], dauert eine Stunde.
[Laut zu lachen], tut allen gut.
Tims Idee, [ein Baumhaus zu bauen], gefällt allen.
Der Wunsch, [einmal zu fliegen], ist sehr alt.
Bens Angst, [die Prüfung zu verpassen], war gross.
Mias Plan, [eine Band zu gründen], klingt toll.
Der Versuch, [das Schiff zu retten], misslang.
Opas Rat, [den Schirm mitzunehmen], war gut.`]
/** Zwei Sätze | Anfang | Gruppe */
const GRUPPE_SCHREIBEN = `
Lea hat eine Idee. Sie will einen Film drehen.|Lea hat die Idee|einen Film zu drehen
Tim hat einen Plan. Er will ein Floss bauen.|Tim hat den Plan|ein Floss zu bauen
Mia hat einen Wunsch. Sie will Ärztin werden.|Mia hat den Wunsch|Ärztin zu werden
Ben hat ein Ziel. Er will das Rennen gewinnen.|Ben hat das Ziel|das Rennen zu gewinnen
Nina hat keine Zeit. Sie kann den Hund nicht füttern.|Nina hat keine Zeit|den Hund zu füttern
Ali hat eine Aufgabe. Er muss den Tisch decken.|Ali hat die Aufgabe|den Tisch zu decken
Opa hat Lust. Er will im See baden.|Opa hat Lust|im See zu baden
Emma hat Angst. Sie muss ein Gedicht vortragen.|Emma hat Angst|ein Gedicht vorzutragen
Jan macht einen Vorschlag. Alle könnten zu Fuss gehen.|Jan macht den Vorschlag|zu Fuss zu gehen
Sara hat Mühe. Sie kann die Schrift kaum lesen.|Sara hat Mühe|die Schrift zu lesen
Noah hat eine Chance. Er kann den Preis gewinnen.|Noah hat die Chance|den Preis zu gewinnen
Oma hat Freude daran. Sie erzählt gern Geschichten.|Oma hat Freude daran|Geschichten zu erzählen`
const GRUPPE_HINWEISE: Roh['hinweise'] = ['Suche das Verb mit «zu». Welche Wörter gehören zu ihm?', 'Die Gruppe mit «zu» wird mit Komma abgetrennt. Oft steht davor ein Nomen wie «Idee» oder das Wort «es».', 'Ein Beispiel: «Ida hat Lust, Musik zu hören.» Die Gruppe ist «Musik zu hören».']
function gruppe(s: Schwierigkeit): Roh[] {
  const l = zeilen(GRUPPE[s - 1]).map(lies).map((x) => setzen(`g${s}`, x, GRUPPE_HINWEISE))
  if (s < 3) return l
  return [...l, ...zeilen(GRUPPE_SCHREIBEN).map((t): Roh => {
    const [zwei, anfang, g] = t.split('|'), x = lies(`${anfang}, [${g}].`)
    return { art: 'g3b', frage: `«${zwei}» Mache daraus einen Satz mit «zu». Er beginnt mit «${anfang}».`, weg: `Richtig ist: «${x.text}»`, hinweise: GRUPPE_HINWEISE, schritte: () => zuKarten(x), spiel: aufschreiben(x) }
  })]
}

/* ---------- 4. Komma oder nicht? ---------- */
const OHNE = zeilen(`
Das Kind <scheint> tief {zu schlafen}.
Du <brauchst> heute nicht {zu kochen}.
Opa <pflegt> nach dem Essen {zu ruhen}.
Wir <haben> noch viel {zu tun}.
Die Aufgabe <ist> leicht {zu lösen}.
Der Hund <scheint> grossen Hunger {zu haben}.
Ihr <braucht> keine Angst {zu haben}.
Oma <pflegt> jeden Morgen {zu schwimmen}.
Tim <hat> heute das Bad {zu putzen}.
Der Turm <ist> von hier {zu sehen}.
Lea <scheint> die Antwort {zu kennen}.
Du <brauchst> nur den Knopf {zu drücken}.
Papa <pflegt> am Sonntag lange {zu frühstücken}.
Alle <haben> am Tor {zu warten}.
Der Schlüssel <ist> nirgends {zu finden}.
Das Wetter <scheint> besser {zu werden}.
Mia <braucht> das Geld nicht {zurückzugeben}.
Die Katze <pflegt> auf dem Sofa {zu liegen}.
Ben <hat> seinem Bruder {zu helfen}.
Die Schrift <ist> kaum {zu lesen}.
Die Uhr <scheint> falsch {zu gehen}.
Nina <braucht> morgen nicht {zu arbeiten}.
Unser Lehrer <pflegt> beim Lesen {zu stehen}.
Das Loch <ist> schnell {zu flicken}.`).map(lies)
const MIT = [...zeilen(GRUPPE[0]), ...zeilen(GRUPPE[1])].map(lies)
const ODER_HINWEISE: Roh['hinweise'] = ['Welches Verb steht vor dem «zu»? Gehört es eng zum Verb mit «zu»?', 'Kein Komma steht nach «scheinen», «brauchen» und «pflegen». Auch nicht, wenn «hat … zu» so viel wie «muss» heisst oder «ist … zu» so viel wie «kann man». Andere Gruppen mit «zu» brauchen eines.', 'Ein Beispiel: «Ida scheint zu frieren.» Kein Komma. «Ida hat Lust, Tee zu trinken.» Hier steht eines.']
function oder(s: Schwierigkeit): Roh[] {
  const n = OHNE.length
  return OHNE.map((x, i): Roh => {
    const m = MIT[(i * 5 + 3) % 48], y = i % 2 ? x : MIT[i * 2], spiel = (l: Satz[]) => stellenSpiel(l, tipp as (s: Rufsatz<Art>, k: number) => string)
    if (s === 1) {
      const st = y.stellen.at(-1)!, mit = y.kommas.length > 0, vorZu = y.w.findIndex((w) => w.binde) - 1
      /* Komma nach dem Verb, vor «zu» oder an einer anderen Stelle: drei verschiedene falsche Orte */
      const orte = [...new Set(mit ? [vorZu, st.von, 0, 1, 2] : [y.stellen[0].bis, vorZu, y.stellen[0].bis - 1, y.stellen[0].bis + 1, 0])].filter((k) => k >= 0 && k < y.w.length - 1 && !y.kommas.includes(k)).slice(0, mit ? 2 : 3)
      return {
        art: 'o1', frage: 'Welcher Satz stimmt?', weg: weg(y), hinweise: ODER_HINWEISE, schritte: () => zuKarten(y),
        wahl: [{ text: y.text, feedback: '' }, ...(mit ? [{ text: setze(y, []), feedback: `Bilden die zwei Verben hier zusammen das Prädikat? Suche die Gruppe mit «${y.zu}».` }] : []), ...orte.map((k) => ({ text: setze(y, [k]), feedback: tipp(y, k) }))],
      }
    }
    if (s === 2) {
      const w = [x, m, OHNE[(i + 7) % n], MIT[(i * 5 + 20) % 48], i % 2 ? OHNE[(i + 14) % n] : MIT[(i * 5 + 37) % 48]], folge = [[2, 0, 4, 1, 3], [1, 3, 0, 2, 4], [4, 1, 2, 3, 0]][i % 3], text = (k: number) => setze(w[k], []).slice(0, -1)
      return {
        art: 'o2', frage: 'In den Sätzen fehlen die Kommas. Welche brauchen eines? Lege jede Karte in den richtigen Korb.', weg: `${weg(x)} «${m.text}» braucht eines.`, hinweise: ODER_HINWEISE, schritte: () => [...zuKarten(x), ...zuKarten(m)],
        spiel: { art: 'sKoerbe', koerbe: ['mit Komma', 'ohne Komma'], karten: folge.map(text), richtig: folge.map((k) => (w[k].kommas.length ? 0 : 1)), tipp: ODER_HINWEISE[0], tipps: folge.map((k) => `Schau bei «${text(k)}» auf das Verb vor «${w[k].zu}». Gehören die zwei Verben eng zusammen?`) },
      }
    }
    const drei = [x, m, i % 2 ? OHNE[(i + 9) % n] : MIT[(i * 5 + 26) % 48]], folge = [[1, 0, 2], [0, 2, 1], [2, 1, 0]][i % 3].map((k) => drei[k])
    return { art: 'o3', frage: 'Setze nur die nötigen Kommas. Nicht jeder Satz braucht eines.', weg: `So stimmt es: ${folge.map((z) => `«${z.text}»`).join(' ')}`, spiel: spiel(folge), hinweise: ODER_HINWEISE, schritte: () => [...zuKarten(m), ...zuKarten(x)] }
  })
}

export const ERZEUGER5: Record<string, (s: Schwierigkeit) => Roh[]> = { 'komma5-um': um, 'komma5-bauen': bauen, 'komma5-gruppe': gruppe, 'komma5-oder': oder }
export const NAMEN5: Record<string, string> = { 'komma5-um': 'Komma bei «um», «ohne» und «statt»', 'komma5-bauen': 'Sätze mit «um … zu» bauen', 'komma5-gruppe': 'Andere Gruppen mit «zu»', 'komma5-oder': 'Komma oder nicht?' }
