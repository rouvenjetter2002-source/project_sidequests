/* Deutsch, Thema «Kommasetzung» (d7), Level 2: Kommas zwischen Wortgruppen und Adjektiven, und das Komma vor «aber» und «sondern».
   Wie die Sätze geschrieben sind: siehe kommaSatz.ts. */
import type { Schwierigkeit } from './types'
import type { ErkKarte, ReihenStand } from './erklaerungKarte'
import type { Umstellung } from './spracheSpiel'
import type { Roh } from './wortarten'
import { gross, wahlKarte, zeilen } from './faelle2'
import { gegenOrt, kommaSpiel, kommaTipp, liesReihe, mitKommas, reihenBild, reihenKarten, wegText, type Reihensatz, type ReihenWort } from './kommaSatz'

/* ---------- 1. Wortgruppen trennen ---------- */
const GRUPPEN = [`
Ali +duscht +trinkt_einen_Tee und +packt_den_Rucksack
Mia +sucht_ihre_Schuhe +nimmt_den_Ball und +rennt_los
der Hund +bellt_laut +springt_auf und +holt_den_Stock
Papa +schneidet_das_Brot +kocht_Eier und +deckt_den_Tisch
wir spielen +auf_der_Wiese +im_Wald oder +am_Bach
die Maus versteckt sich +unter_dem_Sofa +hinter_dem_Schrank oder +im_Keller
Lea hat +einen_Bruder +zwei_Hamster und +viele_Bücher
auf dem Tisch liegen +ein_Messer +drei_Äpfel und +ein_Tuch
Tim +öffnet_die_Tür +schaut_hinaus und +ruft_den_Hund
Oma +giesst_die_Blumen +füttert_die_Katze und +liest_die_Zeitung
der Bus fährt +über_die_Brücke +durch_den_Tunnel und +ins_Dorf
Sara wünscht sich +ein_neues_Velo +einen_Helm oder +ein_Zelt
das Baby +lacht_laut +wirft_den_Löffel und +klatscht
der Zug hält +in_Bern +in_Thun und +in_Spiez
Ben +holt_das_Mehl +wiegt_den_Zucker und +rührt_den_Teig
im Schrank sind +rote_Socken +alte_Hüte und +ein_Mantel
die Lehrerin +schreibt_ein_Wort +zeigt_ein_Bild und +stellt_eine_Frage
wir treffen uns +am_Montag +am_Mittwoch oder +am_Freitag
der Dieb +klettert_aufs_Dach +bricht_ein_Fenster_auf und +stiehlt_den_Schmuck
Emma +malt_eine_Sonne +klebt_Sterne_auf und +schreibt_ihren_Namen
der Koch braucht +frische_Eier +etwas_Butter und +viel_Käse
Noah +wäscht_die_Hände +trocknet_das_Geschirr und +putzt_den_Herd
die Kinder laufen +zum_See +über_den_Steg und +ins_Wasser
Nina +zieht_die_Jacke_an +setzt_die_Mütze_auf und +geht_hinaus`, `
wir suchen den Schlüssel +unter_dem_Bett +im_Schrank +hinter_dem_Sofa und +auf_dem_Balkon
am Morgen +steht_Ali_auf +duscht +isst_ein_Brot und +fährt_zur_Schule
Lara packt +ein_warmes_Kleid +zwei_dicke_Socken +ein_Buch und +ihre_Taschenlampe ein
der Kater +schleicht_durchs_Gras +duckt_sich +wartet_lange und +fängt_die_Maus
im Zimmer stehen +ein_breites_Bett +ein_alter_Tisch +zwei_Stühle und +ein_Regal
die Klasse reist +mit_dem_Zug +mit_dem_Schiff +mit_dem_Bus und +zu_Fuss
Opa +sägt_ein_Brett +bohrt_vier_Löcher +holt_Schrauben und +baut_ein_Regal
das Seil hängt +über_dem_Bach +zwischen_zwei_Bäumen +neben_der_Hütte oder +am_Felsen
Emma kauft +ein_Kilo_Äpfel +frisches_Brot +eine_Flasche_Milch und +etwas_Käse
der Torwart +springt_hoch +streckt_die_Arme_aus +berührt_den_Ball und +rettet_das_Spiel
der Pirat vergräbt den Schatz +am_Strand +unter_einer_Palme +in_einer_Höhle oder +auf_dem_Berg
Tim hat +ein_blaues_Auge +einen_dicken_Verband +eine_Schramme und +viel_Hunger
nach der Schule +mache_ich_Aufgaben +übe_ich_Klavier +esse_ich_etwas und +treffe_ich_Ben
im Museum gibt es +alte_Schwerter +ein_riesiges_Skelett +goldene_Münzen und +bunte_Masken
Mama +nimmt_den_Hammer +sucht_einen_Nagel +schlägt_ihn_ein und +hängt_das_Bild_auf
der Fluss fliesst +durch_ein_Tal +an_drei_Dörfern_vorbei +unter_einer_Brücke_hindurch und +in_den_See
zum Geburtstag bekommt Sara +ein_grosses_Puzzle +zwei_Bücher +eine_Karte und +einen_Kuchen
die Affen +schwingen_an_Ästen +werfen_mit_Schalen +kreischen_laut und +stehlen_Bananen
wir warten +vor_dem_Kino +an_der_Kasse +beim_Brunnen oder +auf_der_Treppe
der Bauer +melkt_die_Kühe +füttert_die_Schweine +mäht_das_Gras und +repariert_den_Zaun
auf dem Markt sieht Noah +frische_Fische +süsse_Trauben +grosse_Kürbisse und +bunte_Tücher
die Forscherin reist +im_März_nach_Peru +im_Mai_nach_Kenia +im_Juli_nach_Island und +im_Herbst_nach_Japan
Nina +schliesst_die_Augen +zählt_bis_zwanzig +dreht_sich_um und +sucht_die_anderen
der Zauberer verwandelt +einen_Hut +zwei_Tücher +eine_Kugel und +seinen_Stab`, `
+mein_Bruder +meine_Tante und +der_Nachbar suchen den Hund +im_Wald +am_See und +hinter_der_Schule
am Abend +kocht_Papa +liest_Mama und +spielt_Tim +mit_dem_Ball +mit_Karten oder +mit_dem_Hund
Lea legt +zwei_Hefte +ein_Buch und +den_Zirkel +in_die_Mappe +auf_das_Pult oder +ins_Regal
+der_alte_Mann +das_kleine_Kind und +die_Frau füttern +graue_Tauben +zwei_Schwäne und +viele_Enten
wir fahren +im_Frühling +im_Sommer und +im_Herbst +an_den_See +in_die_Berge oder +nach_Italien
der Räuber +mit_der_Maske +mit_dem_Sack und +mit_dem_Seil +klettert_hinauf +öffnet_das_Fenster und +steigt_ein
+die_erste_Klasse +die_zweite_Klasse und +die_Lehrer singen +in_der_Kirche +auf_dem_Platz und +im_Altersheim
Oma schickt +ihrem_Bruder +ihrer_Freundin und +ihren_Enkeln +eine_Karte +ein_Paket oder +einen_Brief
+ein_Fuchs +zwei_Rehe und +ein_Dachs laufen +über_die_Strasse +durch_den_Garten und +in_den_Wald
der Künstler malt +mit_dem_Pinsel +mit_den_Fingern und +mit_Kreide +wilde_Tiere +hohe_Berge und +bunte_Häuser
+Sara +ihr_Vater und +ihr_Onkel bauen +ein_Floss +eine_Hütte und +eine_lange_Leiter
der Bus bringt +müde_Kinder +nasse_Hunde und +schwere_Koffer +ins_Dorf +zum_Bahnhof und +an_den_See
+am_Montag +am_Dienstag und +am_Freitag trainieren wir +in_der_Halle +auf_dem_Platz oder +im_Wald
+der_Wind +der_Regen und +die_Kälte machen +den_Kühen +den_Vögeln und +den_Bienen Mühe
Ben sucht +unter_dem_Tisch +im_Korb und +hinter_dem_Vorhang +seinen_Ball +eine_Socke und +das_Handy
+meine_Schwester +ihr_Freund und +der_Hund schlafen +im_Zelt +unter_dem_Baum oder +im_Auto
die Köchin schneidet +rote_Zwiebeln +frische_Kräuter und +etwas_Speck +für_die_Suppe +für_den_Salat und +für_die_Pizza
+dicke_Wolken +heftige_Böen und +ein_Gewitter stören +das_Fest +den_Umzug und +das_grosse_Feuerwerk
der Detektiv befragt +den_Koch +die_Gärtnerin und +einen_Gast +in_der_Küche +im_Garten und +auf_der_Terrasse
+ein_Clown +zwei_Akrobaten und +eine_Sängerin zeigen +lustige_Tricks +hohe_Sprünge und +neue_Lieder
wir hören +in_der_Nacht +am_Morgen und +am_Mittag +laute_Glocken +einen_Hahn und +viele_Autos
+das_rote_Schiff +das_kleine_Boot und +die_Fähre fahren +nach_Thun +nach_Spiez und +nach_Interlaken
Noah schenkt +seiner_Mutter +seinem_Vater und +seiner_Oma +ein_Bild +einen_Kuchen und +ein_Gedicht
+der_König +seine_Tochter und +ein_Diener reiten +durch_das_Tor +über_die_Wiese und +zum_Schloss`]
const GRUPPEN_HINWEISE: Roh['hinweise'] = ['Aufzählen kann man auch ganze Wortgruppen. Welche Gruppen stehen in diesem Satz hintereinander?', 'Das Komma steht zwischen zwei Gruppen, nie mitten in einer Gruppe. Vor «und» und «oder» braucht es keines.', 'Ein Beispiel: «Der Igel kriecht aus dem Laub, sucht einen Käfer und frisst ihn.» Nach «Laub» ist die erste Gruppe fertig, darum steht dort das Komma.']
const gruppen = (s: Schwierigkeit): Roh[] => zeilen(GRUPPEN[s - 1]).map(liesReihe).map((x): Roh => ({
  art: `g${s}`, frage: s === 1 ? 'Setze das fehlende Komma.' : s === 2 ? 'Setze die zwei fehlenden Kommas.' : 'In diesem Satz wird zweimal etwas aufgezählt. Setze alle fehlenden Kommas.', weg: `${wegText(x)} Dort ist eine Wortgruppe fertig, und die nächste beginnt.`,
  spiel: kommaSpiel([x]), hinweise: GRUPPEN_HINWEISE, schritte: () => reihenKarten(x),
}))

/* ---------- 2. Die Und-Probe ---------- */
/** (Adjektiv Adjektiv Nomen): Die ersten 48 Paare lassen sich mit «und» verbinden */
const PASST = `
das war ein (kalter nasser Tag)
wir gehen auf einem (steilen steinigen Weg)
Ben hat eine (laute freche Schwester)
Lea sucht einen (warmen weichen Schal)
im Nest liegt ein (müder hungriger Vogel)
der Riese hat eine (tiefe raue Stimme)
Oma erzählt eine (lustige spannende Geschichte)
wir übernachten in einem (dunklen feuchten Keller)
Tim ist ein (schneller mutiger Läufer)
das ist eine (schwierige lange Prüfung)
Ali trägt eine (schmutzige zerrissene Hose)
im Dorf weht ein (starker eisiger Wind)
Mia hat einen (treuen klugen Hund)
Papa kocht eine (scharfe salzige Suppe)
das Kind hat (nasse kalte Füsse)
am Ufer liegt ein (glatter runder Stein)
die Hexe wohnt in einem (schiefen unheimlichen Haus)
Sara ist eine (freundliche hilfsbereite Schülerin)
wir sitzen in einem (hellen sauberen Zimmer)
der Bär hat ein (dichtes weiches Fell)
Noah schreibt mit einer (krummen unleserlichen Schrift)
nach dem Lauf trinkt Emma einen (kühlen süssen Saft)
das ist ein (langweiliger trauriger Film)
im Zoo lebt eine (giftige gefährliche Schlange)
der Zug fährt durch einen (langen finsteren Tunnel)
Nina hat eine (ruhige geduldige Lehrerin)
das Baby schläft in einem (weichen warmen Bett)
wir hören ein (lautes schrilles Pfeifen)
Lara isst einen (sauren harten Apfel)
der Dieb ist ein (schlauer gemeiner Kerl)
auf dem Gipfel ist (klare frische Luft)
Ben hat eine (tiefe schmerzhafte Wunde)
vor uns liegt ein (stiller klarer See)
Opa repariert einen (rostigen wackligen Stuhl)
das war ein (fairer spannender Kampf)
im Wald steht eine (morsche schiefe Hütte)
Tim bekommt eine (kurze freundliche Antwort)
die Katze hat (scharfe spitze Krallen)
wir reiten auf einem (ruhigen braven Pferd)
Lea trägt einen (schweren unhandlichen Koffer)
das Zelt steht auf einem (nassen schlammigen Platz)
Ali hat eine (gute einfache Idee)
der Prinz ist ein (eitler fauler Mensch)
Mia findet einen (zerknitterten schmutzigen Zettel)
die Suppe ist ein (heisser dicker Brei)
Noah macht einen (hohen weiten Sprung)
in der Höhle ist es ein (enger niedriger Gang)
Sara hat ein (mutiges ehrliches Herz)`
/** Hier gehört das zweite Adjektiv fest zum Nomen, «und» passt nicht dazwischen */
const PASST_NICHT = `
das ist die (letzte grosse Pause)
Tim kauft eine (neue elektrische Gitarre)
Lea hat (zwei kleine Brüder)
wir essen (frische italienische Nudeln)
am Himmel stehen (viele helle Sterne)
Papa liest einen (dicken englischen Roman)
das war unser (erster langer Ausflug)
Mia fährt mit dem (nächsten freien Lift)
Ben sammelt (alte ausländische Münzen)
Sara wohnt im (dritten grauen Haus)
Oma kennt (viele alte Lieder)
im Stall stehen (drei junge Pferde)
Emma singt ein (bekanntes französisches Lied)
das ist die (einzige richtige Lösung)
Noah hat (fünf neue Bücher)
wir besuchen ein (berühmtes römisches Theater)
Ali nimmt den (letzten freien Platz)
im Garten blühen (viele gelbe Tulpen)
Nina zieht ihre (neuen norwegischen Socken) an
der Koch macht einen (feinen spanischen Eintopf)
Lara löst die (zweite schwierige Aufgabe)
auf dem See fahren (vier weisse Schiffe)
Opa fährt ein (altes deutsches Auto)
das ist mein (erstes eigenes Zimmer)
wir sehen einen (langen amerikanischen Film)
Tim hat (einige gute Ideen)
heute ist der (letzte warme Tag)
Mama kauft (günstige spanische Orangen)
Lea findet (sieben kleine Muscheln)
Ben trägt eine (warme norwegische Jacke)
die Klasse bekommt (mehrere neue Computer)
Mia schreibt einen (kurzen englischen Text)
wir warten auf den (nächsten schnellen Zug)
im Museum hängt ein (wertvolles holländisches Bild)
Sara isst das (dritte süsse Brötchen)
am Strand liegen (viele nasse Tücher)
Papa erzählt von seiner (ersten weiten Reise)
Emma mag (starken indischen Tee)
Noah hat (zwei gelbe Karten)
im Keller steht ein (schwerer eiserner Ofen)
der Hund frisst die (letzte harte Wurst)
Ali lernt ein (schwieriges russisches Wort)
im Teich schwimmen (sechs junge Enten)
Nina hat (wenige gute Fotos)
wir wandern zur (zweiten kleinen Hütte)
Lara hört (moderne afrikanische Musik)
Opa braucht eine (neue digitale Uhr)
Tim schreibt den (ersten kurzen Brief)`
interface Paar { satz: Reihensatz; /** Adjektiv, Adjektiv, Nomen */ a: string; b: string; nomen: string; /** Ort des ersten Adjektivs */ ort: number; /** «ein», wenn es davor steht */ artikel: string; ja: boolean }
const liesPaar = (ja: boolean) => (t: string): Paar => {
  const [, vorn, a, b, nomen, hinten] = /^(.*) \((\S+) (\S+) (\S+)\)(.*)$/.exec(t)!, l = vorn.split(' '), letzt = l.at(-1)!
  const satz = liesReihe(ja ? `${vorn} +${a} +${b} ${nomen}${hinten}` : `${vorn} ${a} ${b} ${nomen}${hinten}`)
  return { satz, a, b, nomen, ort: l.length, artikel: /^(d(ie|er|as|en|em)|(ein|mein|unser|ihr|sein)(e|en|em|er)?|im|zur)$/.test(letzt) ? `${letzt} ` : '', ja }
}
const JA = zeilen(PASST).map(liesPaar(true)), NEIN = zeilen(PASST_NICHT).map(liesPaar(false))
const gruppe = (p: Paar, und = '') => `${p.artikel}${p.a}${und} ${p.b} ${p.nomen}`
const PROBE_HINWEISE: Roh['hinweise'] = ['Lies die zwei Adjektive laut. Beschreiben beide das Nomen auf die gleiche Weise?', 'Mach die Und-Probe: Setze «und» zwischen die Adjektive. Klingt es gut, steht dort ein Komma. Klingt es falsch, steht keines.', 'Ein Beispiel: «ein schmales und kaputtes Brett» klingt gut, also «ein schmales, kaputtes Brett». «Der zweite und blaue Ball» klingt falsch, also «der zweite blaue Ball».']
const probeWeg = (p: Paar) => (p.ja ? `«${gross(gruppe(p, ' und'))}» klingt gut. Darum steht statt «und» ein Komma.` : `«${gross(gruppe(p, ' und'))}» klingt falsch. «${p.b} ${p.nomen}» gehört zusammen, darum steht kein Komma.`)
/** Zuerst «und» einsetzen, dann das Komma setzen oder die Gruppe zusammenlassen */
function probeKarten(p: Paar): ErkKarte[] {
  const leer: ReihenStand = { reihen: [], binde: [], kommas: [] }
  const zusammen: ReihenWort[] = p.satz.w.map((x, i) => (i === p.ort + 1 || i === p.ort + 2 ? { ...x, g: 0, r: 0 } : x))
  return [
    wahlKarte('Die Und-Probe', `Lies laut: «${gruppe(p, ' und')}». Klingt das gut?`, { art: 'wortprobe', wort: 'und', satz: [`${p.artikel}${p.a} `, ` ${p.b} ${p.nomen}`], form: 'und', wortart: p.ja ? 27 : null, schild: 'passt' }, ['Ja', 'Nein'], p.ja ? 'Ja' : 'Nein', 'Sprich es wie im Alltag. Würdest du das so sagen?', p.ja ? `Beide Adjektive beschreiben «${p.nomen}» auf die gleiche Weise.` : `«${p.b} ${p.nomen}» gehört zusammen. «${p.a}» beschreibt beides miteinander.`),
    wahlKarte('Das Komma', `Braucht es zwischen «${p.a}» und «${p.b}» ein Komma?`, p.ja ? { ...reihenBild(p.satz, leer, { reihen: [0], binde: [], kommas: p.satz.kommas }), name: 'gleich wichtig' } as ErkKarte['bild'] : { art: 'aufzaehlung', name: 'gehört zusammen', woerter: zusammen, vor: leer, nach: { ...leer, reihen: [0] } }, ['Ja', 'Nein'], p.ja ? 'Ja' : 'Nein', 'Denk an die Und-Probe: Hat «und» gepasst?', p.ja ? '«und» passt dazwischen. Darum steht dort ein Komma.' : '«und» passt nicht dazwischen. Darum steht dort kein Komma.'),
  ]
}
/** Tipp nach jedem Wort, wenn dort kein Komma hingehört */
const probeTipp = (p: Paar) => p.satz.w.map((x, i) => (p.ja && i === p.ort ? '' : i === p.ort ? `Mach bei «${p.a}» und «${p.b}» die Und-Probe. Klingt es wirklich gut?` : i === p.ort + 1 ? `Zwischen «${p.b}» und «${p.nomen}» steht nie ein Komma. Adjektiv und Nomen gehören zusammen.` : i === p.satz.w.length - 1 ? '' : `Nach «${x.t}» steht kein Komma. Suche die zwei Adjektive.`))
function probe(s: Schwierigkeit): Roh[] {
  const n = Array.from({ length: 24 }, (_, i) => i)
  if (s === 1) return n.map((i): Roh => {
    const p = i % 2 ? NEIN[i >> 1] : JA[i >> 1], g = gruppe(p, ' und')
    const ja = `Ja, denn «${g}» klingt gut.`, nein = `Nein, denn «${g}» klingt falsch.`, probe = `Lies «${g}» laut. Wie klingt es?`
    return {
      art: 'p1', frage: `«${mitKommas(p.satz.w, [])}» Braucht es zwischen «${p.a}» und «${p.b}» ein Komma?`, weg: probeWeg(p), hinweise: PROBE_HINWEISE, schritte: () => probeKarten(p),
      wahl: [{ text: p.ja ? ja : nein, feedback: '' }, { text: p.ja ? nein : ja, feedback: probe }, { text: 'Ja, denn zwischen zwei Adjektiven steht immer ein Komma.', feedback: 'Das gilt nicht immer. Setze «und» dazwischen und lies laut.' }, { text: 'Nein, denn vor einem Adjektiv steht nie ein Komma.', feedback: 'Das gilt nicht immer. Setze «und» dazwischen und lies laut.' }],
    }
  })
  if (s === 2) return n.map((i): Roh => {
    /* 48 Paare, jedes kommt mehrmals vor, aber nie mit denselben anderen */
    const ja = [JA[i], JA[i + 24], JA[(i * 5 + 13) % 48]], nein = [NEIN[i], NEIN[i + 24], NEIN[(i * 7 + 17) % 48]]
    const eins = [...new Set(ja)].slice(0, i % 2 ? 3 : 2), zwei = [...new Set(nein)].slice(0, i % 2 ? 2 : 3), l = [...eins, ...zwei], folge = [[2, 0, 3, 1, 4], [4, 1, 0, 3, 2], [1, 3, 2, 4, 0]][i % 3].filter((k) => k < l.length).map((k) => l[k])
    return {
      art: 'p2', frage: 'Hier fehlen die Kommas. Wo braucht es zwischen den Adjektiven eines? Lege die Karten in den richtigen Korb.', weg: `${probeWeg(eins[0])} ${probeWeg(zwei[0])}`, hinweise: PROBE_HINWEISE, schritte: () => [...probeKarten(eins[0]), ...probeKarten(zwei[0])],
      spiel: { art: 'sKoerbe', koerbe: ['mit Komma', 'ohne Komma'], karten: folge.map((p) => gruppe(p)), richtig: folge.map((p) => (p.ja ? 0 : 1)), tipp: PROBE_HINWEISE[0], tipps: folge.map((p) => `Mach die Und-Probe: Wie klingt «${gruppe(p, ' und')}»?`) },
    }
  })
  return n.map((i): Roh => {
    const a = JA[47 - i], b = NEIN[47 - i], c = i % 2 ? JA[(i >> 1) + 12] : NEIN[(i >> 1) + 12], l = [[a, b, c], [b, a, c], [c, b, a]][i % 3], mit = l.filter((p) => p.ja)
    const spiel = kommaSpiel(l.map((p) => p.satz)) as Extract<ReturnType<typeof kommaSpiel>, { art: 'sStriche' }>
    return {
      art: 'p3', frage: 'Drei Sätze ohne Kommas: Setze ein Komma, wo es zwischen den Adjektiven eines braucht.', weg: `Ein Komma steht zwischen ${mit.map((p) => `«${p.a}» und «${p.b}»`).join(' und zwischen ')}. Nur dort klingt «und» gut.`,
      spiel: { ...spiel, komma: { fallen: l.flatMap(probeTipp) } }, hinweise: PROBE_HINWEISE, schritte: () => [...probeKarten(a), ...probeKarten(b)],
    }
  })
}

/* ---------- 3. Komma vor «aber» und «sondern» ---------- */
const GEGENSATZ = [`
der Hund ist +klein aber +mutig
das Wasser ist nicht +warm sondern +kalt
der Test war +kurz aber +schwierig
wir fahren nicht +heute sondern +morgen
Lea ist +müde aber +glücklich
das Velo gehört nicht +Tim sondern +Ali
die Suppe ist +heiss aber +fein
der Pulli ist nicht +blau sondern +grün
Opa ist +alt aber +fit
Mia trinkt nicht +Tee sondern +Milch
das Zimmer ist +klein aber +hell
die Prüfung ist nicht +am_Montag sondern +am_Freitag
der Weg ist +steil aber +kurz
Ben spielt nicht +Klavier sondern +Gitarre
das Buch ist +dick aber +spannend
die Katze schläft nicht +im_Korb sondern +im_Bett
der Mantel ist +teuer aber +warm
wir reisen nicht +nach_Genf sondern +nach_Chur
das Spiel war +hart aber +fair
Sara malt nicht +mit_Farbe sondern +mit_Kreide
der Löwe ist +stark aber +faul
Noah kommt nicht +zu_Fuss sondern +mit_dem_Bus
das Auto ist +alt aber +schnell
das ist nicht +mein_Heft sondern +dein_Heft`, `
der Film war nicht_nur +lustig sondern_auch +spannend
im Winter ist der alte Bergweg +schmal und +steil aber +sicher
wir treffen uns nicht +vor_dem_Kino sondern +hinter_dem_Bahnhof
Lara spricht nicht_nur +Deutsch sondern_auch +Portugiesisch
nach dem langen Lauf war Tim +müde und +hungrig aber +zufrieden
der Schatz liegt nicht +unter_der_Palme sondern +in_der_dunklen_Höhle
Ben hat nicht_nur +einen_Hund sondern_auch +zwei_Katzen
unser neuer Nachbar ist +laut und +chaotisch aber +nett
das Konzert findet nicht +am_Samstagabend sondern +am_Sonntagmorgen statt
Oma strickt nicht_nur +Socken sondern_auch +Mützen
das Wasser im Bergsee ist +klar und +sauber aber +eiskalt
Ali möchte nicht +an_den_Strand sondern +in_die_Berge fahren
im Lager gab es nicht_nur +Suppe sondern_auch +Kuchen
die Wohnung im dritten Stock ist +klein und +dunkel aber +günstig
der Brief ist nicht +für_meine_Schwester sondern +für_mich
der Igel frisst nicht_nur +Käfer sondern_auch +Schnecken
Emmas erstes Velo war +alt und +rostig aber +schnell
der Unfall geschah nicht +auf_der_Brücke sondern +im_Tunnel
Mia ist nicht_nur +schnell sondern_auch +ausdauernd
das neue Spiel ist +einfach und +kurz aber +lustig
der Zug hält heute nicht +in_Olten sondern +in_Aarau
im Museum sahen wir nicht_nur +alte_Bilder sondern_auch +ein_Skelett
der Affe im Zoo ist +frech und +wild aber +klug
Sara schreibt den Text nicht +mit_dem_Computer sondern +von_Hand`, `
nicht +Tim +Ali oder +Ben sondern +Lea hat gewonnen
der Hund ist +klein +alt aber +mutig
wir brauchen nicht +Mehl +Eier und +Zucker sondern +Salz
das Haus ist +gross +schön aber +teuer
Mia spielt nicht +Tennis +Handball oder +Hockey sondern +Fussball
der Lehrer ist +streng +genau aber +gerecht
das Paket kam nicht +am_Montag +am_Dienstag oder +am_Mittwoch sondern +am_Freitag
die Reise war +lang +anstrengend aber +schön
Papa kocht nicht +Reis +Nudeln oder +Kartoffeln sondern +Suppe
der Drache ist +riesig +gefährlich aber +freundlich
nicht +der_Koch +der_Gärtner oder +der_Fahrer sondern +die_Köchin war die Diebin
unser Zelt ist +alt +klein aber +dicht
die Eule jagt nicht +am_Morgen +am_Mittag oder +am_Abend sondern +in_der_Nacht
das Rennen war +kurz +hart aber +fair
Sara sucht nicht +den_Schlüssel +die_Mappe oder +das_Heft sondern +ihr_Handy
der Winter war +lang +kalt aber +sonnig
wir fahren nicht +mit_dem_Auto +mit_dem_Bus oder +mit_dem_Zug sondern +mit_dem_Schiff
Opas Radio ist +alt +schwer aber +zuverlässig
Emma zeichnet nicht +Pferde +Hunde oder +Katzen sondern +Drachen
die Schuhe sind +hässlich +schmutzig aber +bequem
nicht +Bern +Basel oder +Zürich sondern +Genf liegt an der Rhone
der Kuchen ist +trocken +schief aber +süss
Noah übt nicht +heute +morgen oder +übermorgen sondern +am_Sonntag
die Aufgabe ist +lang +schwierig aber +lösbar`]
const GEGEN_HINWEISE: Roh['hinweise'] = ['Suche im Satz das Wort, das einen Gegensatz zeigt oder etwas richtigstellt.', 'Vor «aber» und «sondern» steht ein Komma. Vor «und» und «oder» in einer Aufzählung nicht.', 'Ein Beispiel: «Der Esel ist langsam, aber stark.» Das Komma steht direkt vor «aber», nicht danach.']
/** «sondern auch» */
const bindeVon = (x: Reihensatz) => { const i = gegenOrt(x); return x.w[i + 1].binde ? `${x.w[i].t} ${x.w[i + 1].t}` : x.w[i].t }
/** Das Bindewort suchen, dann das Komma davor setzen, zuletzt die übrige Aufzählung */
function gegenKarten(x: Reihensatz): ErkKarte[] {
  const i = gegenOrt(x), b = x.w[i].t, ganz = bindeVon(x), vor = x.glieder.find((g) => g.bis === i - 1)!, nach = x.glieder.find((g) => g.von > i)!, nur = ganz === 'sondern auch', rest = x.kommas.filter((k) => k !== i - 1)
  const leer: ReihenStand = { reihen: [], binde: [], kommas: [] }, an: ReihenStand = { reihen: [0], binde: [0], kommas: [] }, bild = (v: ReihenStand, n: ReihenStand) => ({ ...reihenBild(x, v, n), name: '' }) as ErkKarte['bild']
  const karten = [
    wahlKarte('Das Bindewort', nur ? 'Welche Wörter zeigen, dass noch etwas dazukommt?' : b === 'aber' ? 'Welches Wort zeigt den Gegensatz?' : 'Welches Wort leitet ein, was wirklich stimmt?', bild(leer, an), [ganz, vor.t, nach.t].sort((p, q) => p.localeCompare(q, 'de')), ganz, 'Suche das kleine Wort zwischen den zwei Teilen.', `«${ganz}» verbindet «${vor.t}» mit «${nach.t}».`),
    wahlKarte('Das Komma', `Wo steht bei «${b}» das Komma?`, bild(an, { ...an, kommas: [i - 1] }), [`vor «${b}»`, `nach «${b}»`, 'nirgends'], `vor «${b}»`, `Lies laut. «${b}» gehört zu dem, was danach kommt.`, `Vor «${b}» steht ein Komma.`),
  ]
  if (rest.length) {
    const t = (k: number) => `nach «${x.w[k].t}»`, enden = x.glieder.map((g) => g.bis)
    karten.push(wahlKarte('Die Aufzählung', 'Wo fehlt noch ein Komma?', bild({ ...an, kommas: [i - 1] }, { ...an, kommas: x.kommas }), [t(rest[0]), ...enden.filter((k) => k !== rest[0] && k !== i - 1).map(t)].slice(0, 3).sort((p, q) => p.localeCompare(q, 'de')), t(rest[0]), 'Wo stehen zwei Rahmen direkt nebeneinander?', `Zwischen «${x.glieder[0].t}» und «${x.glieder[1].t}» steht kein Bindewort. Darum trennt sie ein Komma.`))
  }
  return karten
}
const gegensatz = (s: Schwierigkeit): Roh[] => zeilen(GEGENSATZ[s - 1]).map(liesReihe).map((x): Roh => {
  const b = x.w[gegenOrt(x)].t
  return { art: `k${s}`, frage: s === 3 ? 'Setze die zwei fehlenden Kommas.' : 'Setze das fehlende Komma.', weg: s === 3 ? `${wegText(x)} Eines trennt die Aufzählung, das andere steht vor «${b}».` : `Das Komma steht vor «${b}».`, spiel: kommaSpiel([x]), hinweise: GEGEN_HINWEISE, schritte: () => gegenKarten(x) }
})

/* ---------- 4. Mit oder ohne Komma? ---------- */
const WELCHER = `
der Tee ist +bitter aber +gesund
Ben ist sowohl +schnell als_auch +stark
die Tür ist nicht +offen sondern +zu
der Turm ist +hoch und +schmal
mein Koffer ist +klein aber +schwer
Lea mag sowohl +Hunde als_auch +Katzen
das Tier ist nicht +tot sondern +müde
der Boden ist +nass und +rutschig
der Rucksack ist +hässlich aber +praktisch
Ali kann sowohl +tauchen als_auch +klettern
das Bild ist nicht +echt sondern +gefälscht
die Nacht war +kalt und +still
die Bank ist +hart aber +schön
Oma backt sowohl +Brot als_auch +Kuchen
der Ring ist nicht +golden sondern +silbern
die Treppe ist +steil und +eng
der Clown ist +lustig aber +laut
Mia lernt sowohl +Flöte als_auch +Geige
der Sack ist nicht +voll sondern +leer
das Pferd ist +ruhig und +brav
die Birne ist +klein aber +süss
Tim hat sowohl +Husten als_auch +Fieber
der Stern ist nicht +nah sondern +fern
das Messer ist +spitz und +scharf`
/** Die Lücke ist «#», danach das gesuchte Wort */
const EINSETZEN = `
das Wasser ist kalt, # sauber|aber
das Wasser ist nicht kalt, # warm|sondern
das Wasser ist kalt # sauber|und
der Affe ist frech, # lieb|aber
der Affe ist nicht traurig, # fröhlich|sondern
der Affe ist frech # laut|und
die Hose ist alt, # schön|aber
die Hose ist nicht schwarz, # braun|sondern
die Hose ist alt # schmutzig|und
der Berg ist hoch, # ungefährlich|aber
der Bus fährt nicht nach_Thun, # nach Spiez|sondern
der Berg ist hoch # felsig|und
Tims Zimmer ist klein, # gemütlich|aber
Tims Zimmer ist nicht unten, # oben|sondern
Tims Zimmer ist klein # dunkel|und
der Käse riecht stark, # angenehm|aber
der Käse kommt nicht aus_Italien, # aus der Schweiz|sondern
der Käse riecht stark # säuerlich|und
Lea rennt langsam, # lange|aber
Lea rennt nicht weg, # auf uns zu|sondern
Lea rennt schnell # lange|und
die Brücke ist schmal, # stabil|aber
die Brücke ist nicht neu, # sehr alt|sondern
die Brücke ist schmal # wacklig|und`
/** Satzanfang | Teil | Teil | Art der Verbindung */
const VERBINDEN = `
der Tee ist|heiss|fein|aber
das Heft ist nicht|rot|blau|sondern
das Lied ist|kurz|schön|nur
Nina ist|klug|fleissig|sowohl
das Sofa ist|alt|bequem|aber
der Zug fährt nicht|nach Bern|nach Basel|sondern
der Film ist|traurig|lang|nur
Ben spielt|Geige|Klavier|sowohl
der Fluss ist|schmal|tief|aber
wir essen nicht|Reis|Nudeln|sondern
Emma mag|Kuchen|Eis|nur
der Wolf ist|schlau|stark|sowohl
die Jacke ist|dünn|warm|aber
das Fest ist nicht|heute|morgen|sondern
der Sturm ist|laut|gefährlich|nur
Opa sammelt|Münzen|Uhren|sowohl
der Ball ist|klein|schwer|aber
die Katze sitzt nicht|im Garten|auf dem Dach|sondern
Ali spricht|Türkisch|Englisch|nur
die Lehrerin ist|streng|lustig|sowohl
das Boot ist|langsam|sicher|aber
das Geschenk ist nicht|für Tim|für Sara|sondern
der Wald ist|dunkel|still|nur
Lara trinkt|Milch|Sirup|sowohl`
const MIT_HINWEISE: Roh['hinweise'] = ['Achte auf das Bindewort. Verbindet es zwei gleiche Teile, oder zeigt es einen Gegensatz?', '«aber» und «sondern» brauchen davor ein Komma, auch bei «nicht nur … sondern auch». «und» und «sowohl … als auch» brauchen keines.', 'Zwei Beispiele: «Der Esel ist langsam, aber stark.» «Der Esel ist sowohl grau als auch störrisch.» Nur vor «aber» steht ein Komma.']
const ART: Record<string, { binde: string; vor?: string; komma: boolean; frage: string }> = {
  aber: { binde: 'aber', komma: true, frage: '«aber»' }, sondern: { binde: 'sondern', vor: 'nicht', komma: true, frage: '«sondern»' },
  nur: { binde: 'sondern auch', vor: 'nicht nur', komma: true, frage: '«nicht nur … sondern auch»' }, sowohl: { binde: 'als auch', vor: 'sowohl', komma: false, frage: '«sowohl … als auch»' },
}
const eins = (t: string) => t.replace(/ /g, '_')
function mitOhne(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(WELCHER).map(liesReihe).map((x): Roh => {
    const g = x.glieder, ort = [g[0].von - 1, g[0].bis, g[1].von - 1], b = x.w.slice(g[0].bis + 1, g[1].von).map((y) => y.t).join(' '), mit = x.kommas.length > 0
    const feld = (kommas: number[], feedback: string) => ({ text: mitKommas(x.w, kommas), feedback }), leer = `Schau auf «${b}». Fehlt dort noch etwas?`
    return {
      art: 'm1', frage: 'Welcher Satz stimmt?', weg: mit ? `Vor «${b}» steht ein Komma.` : `Bei «${x.w[ort[0]].binde ? `${x.w[ort[0]].t} … ` : ''}${b}» steht kein Komma.`, hinweise: MIT_HINWEISE, schritte: () => (mit ? gegenKarten(x) : reihenKarten(x)),
      wahl: [feld(x.kommas, ''), ...(mit ? [feld([], leer)] : []), feld([ort[0]], kommaTipp(x, ort[0])), ...(mit ? [] : [feld([ort[1]], `«${b}» verbindet die zwei Teile schon. Braucht es davor noch ein Komma?`)]), feld([ort[2]], kommaTipp(x, ort[2]))],
    }
  })
  if (s === 2) return zeilen(EINSETZEN).map((t): Roh => {
    const [roh, wort] = t.split('|'), satz = `${gross(roh.replace('_', ' '))}.`, [vorn, hinten] = roh.split('#').map((x) => x.replace(',', '').trim()), nicht = / nicht /.test(roh), komma = roh.includes(',')
    const tipp = (w: string) => (w === 'und' ? 'Vor der Lücke steht ein Komma. Passt «und» dazu?' : !komma ? `Vor der Lücke steht kein Komma. Passt «${w}» dazu?` : w === 'aber' ? 'Schau auf «nicht». Der zweite Teil stellt etwas richtig. Welches Wort passt dazu?' : 'Dieses Wort braucht vorher ein «nicht». Steht hier eines?')
    const l = vorn.split(' '), teil = l.pop()!, x = liesReihe(`${l.join(' ')} +${teil} ${wort} +${eins(hinten)}`)
    return {
      art: 'm2', frage: 'Was passt in die Lücke: «und», «aber» oder «sondern»? Achte auf das Komma.', weg: wort === 'und' ? 'Vor der Lücke steht kein Komma. Darum passt nur «und».' : `Vor der Lücke steht ein Komma${nicht ? ', und vorher steht «nicht»' : ''}. Darum passt «${wort}».`, hinweise: MIT_HINWEISE, schritte: () => (wort === 'und' ? reihenKarten(x) : gegenKarten(x)),
      spiel: { art: 'sFall', satz: satz.replace('#', '□'), grund: [''], ohneGrund: true, richtig: [wort], verb: [Object.fromEntries(['und', 'aber', 'sondern'].filter((w) => w !== wort).map((w) => [w, tipp(w)]))], eigen: ['Wähle eines von diesen drei Wörtern: «und», «aber» oder «sondern».'] },
    }
  })
  return zeilen(VERBINDEN).map((t): Roh => {
    const [vorn, a, b, art] = t.split('|'), { binde, vor, komma, frage } = ART[art], anfang = vorn.replace(/ nicht$/, ''), x = liesReihe(`${anfang} ${vor ? `${eins(vor)} ` : ''}+${eins(a)} ${eins(binde)} +${eins(b)}`)
    const satz1 = gross(`${vorn} ${a}.`), satz2 = gross(`${anfang} ${b}.`), umstellen: Umstellung = { vorn: gross(anfang), verb: '', paar: { teile: [a, b], binde, ...(vor ? { vor } : {}), komma, ...(art === 'sondern' ? { fest: true } : {}) } }
    const leer: ReihenStand = { reihen: [], binde: [], kommas: [] }
    const sammeln = wahlKarte('Ein Satz genügt', 'Was ist in jedem Satz anders?', { ...reihenBild(x, { ...leer, einzeln: true }, leer), name: '' } as ErkKarte['bild'], [`«${a}» und «${b}»`, `«${gross(anfang)}»`, 'gar nichts'], `«${a}» und «${b}»`, 'Vergleiche die Sätze Wort für Wort. Was bleibt gleich?', `«${gross(anfang)}» steht in beiden Sätzen. Einmal genügt.`)
    return {
      art: 'm3', frage: `«${satz1} ${satz2}» Mache daraus einen einzigen Satz mit ${frage}.`, weg: `Richtig ist: «${x.text}» ${komma ? `Vor «${binde}» steht ein Komma.` : `Bei «${vor} … ${binde}» steht kein Komma.`}`, hinweise: MIT_HINWEISE, schritte: () => [sammeln, ...(komma ? gegenKarten(x) : reihenKarten(x))],
      spiel: { art: 'sFall', satz: `${gross(anfang)} □.`, grund: [''], ohneGrund: true, richtig: [`${vor ? `${vor} ` : ''}${a}${komma ? ',' : ''} ${binde} ${b}`], umstellen },
    }
  })
}

export const ERZEUGER2: Record<string, (s: Schwierigkeit) => Roh[]> = { 'komma2-gruppen': gruppen, 'komma2-probe': probe, 'komma2-gegensatz': gegensatz, 'komma2-welche': mitOhne }
export const NAMEN2: Record<string, string> = { 'komma2-gruppen': 'Wortgruppen trennen', 'komma2-probe': 'Die Und-Probe', 'komma2-gegensatz': 'Komma vor «aber» und «sondern»', 'komma2-welche': 'Mit oder ohne Komma?' }
