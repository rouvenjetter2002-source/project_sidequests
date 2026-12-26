/* Deutsch, Thema «Sätze» (d15, nur bei «Lernen», 3. Sek), Lektion 1: der gemeinsame Vorrat an Sätzen für Theorie, Stationen, Lernkontrolle und Übungsaufgaben.
   Schreibweise wie in nebensatzSatz.ts: «|» trennt die Teilsätze, «*» steht vor der Personalform, «~» vor den übrigen Teilen des Verbs. Pro Liste: leicht, mittel, schwer. */
import { zeilen } from './faelle2'
import { liesGefuege, type Gefuege } from './nebensatzSatz'

/** Einfache Sätze: nur eine Personalform. Ab mittel sind sie lang, auf schwer haben sie auch Kommas in Aufzählungen */
const EINFACH = [`
am Montag *beginnt die Schnupperlehre
der Chef *erklärt mir die Maschine
unser Team *trainiert zweimal pro Woche
nach dem Mittag *räumen wir die Küche ~auf
meine Kollegin *schreibt gute Bewerbungen
in der Pause *essen alle draussen
der Zug nach Bern *fährt um sieben Uhr
heute *habe ich mein Zeugnis ~bekommen
Nora *möchte Köchin ~werden
am Abend *lernt Jan für die Prüfung
das Handy *liegt noch im Bus
wir *besuchen morgen einen Betrieb
die Malerin *hat die Wand ~gestrichen
im Sommer *arbeitet Elif im Schwimmbad
mein Cousin *kennt den Weg
am Freitag *geben wir das Projekt ~ab`, `
nach dem langen Training am Dienstagabend *duscht Mia in der Garderobe der alten Turnhalle
wegen einer Baustelle am Bahnhof *hält der Bus seit Montag vor dem Einkaufszentrum
die neue Praktikantin aus dem zweiten Stock *bringt uns jeden Morgen frische Gipfeli
trotz der schlechten Wetterprognose *findet das Konzert auf dem Dorfplatz ~statt
während der ganzen Fahrt durch den Gotthard *hat niemand im Abteil ein Wort ~gesagt
an ihrem ersten Arbeitstag in der Schreinerei *durfte Lea eine kleine Kiste ~bauen
mein älterer Bruder *möchte nach der Lehre für ein Jahr nach Kanada ~reisen
auf der Suche nach einer Lehrstelle *hat Dario über dreissig Bewerbungen ~verschickt
mit viel Geduld und einem guten Plan *schafft Amira die Aufnahmeprüfung
vor dem Gespräch mit der Berufsberaterin *notiert Levin seine wichtigsten Fragen
im Labor der Kantonsschule *untersuchen zwei Gruppen das Wasser aus dem Dorfbach
kurz vor dem Ende der Verlängerung *schoss die jüngste Spielerin das entscheidende Tor
die Bewohner des alten Quartiers *kämpfen seit Jahren gegen den Lärm der Autobahn
zum Schluss der Führung *zeigte uns der Förster eine über dreihundert Jahre alte Eiche`, `
am Ende der Saison *wurden die besten Spielerinnen, Trainer und Helfer auf der grossen Bühne ~geehrt
für ihre Abschlussarbeit *hat Samira Zeitungen, Briefe und alte Fotos aus dem Stadtarchiv ~untersucht
der Betrieb *sucht eine zuverlässige, freundliche und handwerklich begabte Person für den kommenden Sommer
trotz Müdigkeit, Hunger und Blasen an den Füssen *erreichte die ganze Gruppe am späten Abend die Hütte
ausser Brot, Käse und einem Apfel *hatte der Bergsteiger seit dem Morgengrauen nichts ~gegessen
nach monatelangem Streit über Lärm, Abfall und Parkplätze *unterschrieben die Nachbarn endlich einen Vertrag
die erst kürzlich renovierte Halle *soll im Herbst wieder für Konzerte, Messen und Turniere ~offenstehen
im Gegensatz zu den meisten ihrer Freundinnen *will Valeria nach der Schule sofort ~arbeiten
wegen der gestiegenen Preise für Strom, Gas und Öl *müssen viele Familien jetzt genauer ~rechnen
am Rand der Stadt *entstehen anstelle der alten Fabrik Wohnungen, Ateliers und ein kleiner Park
die von allen gefürchtete Mathematikprüfung *dauerte zum Glück nur eine knappe Stunde
statt einer langen Rede *zeigte der Künstler dem Publikum drei kurze, überraschende Filme
bei Regen, Schnee und Hitze *trägt die Pöstlerin jeden Tag mehrere hundert Briefe ~aus
mit neuen Ideen, etwas Mut und der Hilfe ihres Lehrers *gründeten vier Jugendliche eine eigene Firma`]

/** Ein Hauptsatz und ein Nebensatz, auf schwer ein Hauptsatz und zwei Nebensätze */
const MIT_NEBEN = [`
Jan *fehlt heute|weil er krank *ist
wir *warten draussen|bis der Bus *kommt
ich *weiss genau|dass du viel *trainierst
Elif *bleibt ruhig|obwohl alle *reden
der Chef *freut sich|wenn wir pünktlich *sind
Nora *wartet drinnen|bis der Regen *aufhört
wir *sparen Geld|damit wir ~reisen *können
Luca *fragt die Chefin|ob der Laden offen *ist
ich *lerne jetzt|damit ich morgen frei *habe
die Fans *jubelten laut|als das Tor *fiel
Mia *schreibt langsam|weil ihre Hand *schmerzt
Papa *glaubt fest|dass der Zug Verspätung *hat
wir *spielen weiter|obwohl es stark *regnet
ich *helfe dir|wenn du mich *brauchst
das Licht *brennt noch|weil jemand zu Hause *ist
Tim *liest den Plan|bevor er *losfährt
Sara *merkt erst jetzt|dass ihr Handy *fehlt
der Hund *bellt laut|sobald es *klingelt
wenn es *schneit|*fahren wir Ski
weil ich müde *bin|*gehe ich heim
als der Film *begann|*wurde es still
obwohl Ben viel *übt|*macht er Fehler
sobald du fertig *bist|*essen wir
falls der Bus nicht *fährt|*nehme ich das Velo`, `
weil die Werkstatt am Samstag geschlossen *ist|*holt Dario sein Velo erst am Montag ~ab
Amira *hat die Stelle ~bekommen|obwohl sie beim Gespräch sehr nervös *war
bevor du die Bewerbung *abschickst|*solltest du sie nochmals ~durchlesen
die Berufsberaterin *empfiehlt mir|dass ich mir zuerst ein paar Betriebe *anschaue
als der Strom im ganzen Quartier *ausfiel|*zündeten wir Kerzen ~an
Levin *fährt mit dem Velo zur Arbeit|damit er am Abend noch Zeit für das Training *hat
ob das Konzert wirklich *stattfindet|*erfahren wir erst am Freitag
die Gruppe *gibt nicht ~auf|obwohl der Weg zur Hütte immer steiler *wird
sobald der Teig doppelt so gross *ist|*schiebt Lea das Brot in den Ofen
viele Jugendliche *schlafen schlecht|weil sie spät am Abend noch am Handy *sind
wenn wir weniger Abfall *produzieren|*spart die Gemeinde viel Geld
ich *habe erst am Bahnhof ~gemerkt|dass mein Portemonnaie noch zu Hause *liegt
nachdem die Jury alle Bilder ~gesehen *hatte|*zog sie sich zur Beratung ~zurück
der Trainer *wechselt die Torhüterin ~aus|weil sie sich an der Schulter ~verletzt *hat
falls morgen jemand *ausfällt|*übernimmt Nora die Frühschicht
meine Eltern *möchten ~wissen|ob ich nach der Schule eine Lehre ~machen *will
obwohl das Buch über dreihundert Seiten *hat|*las Samira es an einem einzigen Tag
wir *dürfen den Raum nur ~benutzen|wenn wir ihn danach selber *putzen
dass der Verkehr seit Jahren *zunimmt|*stört vor allem die Anwohner
die Köchin *probiert die Sauce nochmals|bevor der Teller in den Saal *geht
bis das Ersatzteil endlich *ankommt|*steht die ganze Maschine ~still
das Publikum *blieb ruhig ~sitzen|als auf der Bühne plötzlich das Licht *ausging
damit alle rechtzeitig am Flughafen *sind|*fährt der Bus schon um vier Uhr
Elif *hat das Angebot ~angenommen|nachdem sie eine Nacht darüber ~geschlafen *hatte`, `
als wir am Bahnhof *ankamen|*merkten wir|dass der letzte Zug schon ~abgefahren *war
Dario *hofft fest|dass er die Stelle *bekommt|obwohl seine Noten nicht überall gut *sind
weil der Arzt ~gesagt *hatte|dass die Verletzung harmlos *ist|*spielte Amira schon am Sonntag wieder
die Lehrerin *fragte uns|ob wir die Arbeit ~abgeben *können|bevor die Ferien *beginnen
wenn du *willst|dass man dir *zuhört|*musst du deutlich ~sprechen
ich *habe den Vertrag nicht ~unterschrieben|weil ich nicht sicher *war|ob er fair *ist
obwohl alle *wussten|dass ein Gewitter *kommt|*stieg die Gruppe zum Gipfel ~auf
der Reporter *berichtet live|dass viele Leute *protestierten|als der Park ~geschlossen *wurde
Samira *notiert jede Idee|damit sie nichts *vergisst|wenn sie am Abend den Text *schreibt
bevor das Stück *beginnt|*erklärt der Regisseur|dass zwei Rollen neu ~besetzt *sind
sobald der Regen *nachlässt|*prüfen die Helfer|ob die Brücke noch sicher *ist
Levin *glaubt nicht|dass er die Prüfung *besteht|weil er wochenlang krank *war
als die Polizei *eintraf|*behauptete der Mann|dass die Tür schon offen ~gewesen *sei
die Firma *kauft nichts|bis klar *ist|ob sich die neue Maschine *lohnt
nachdem das Team ~verloren *hatte|*sagte die Trainerin|dass sie trotzdem stolz *sei
man *merkt schnell|dass ein Text ~abgeschrieben *ist|wenn der Stil plötzlich *wechselt
viele Leute *kaufen billige Kleider|obwohl sie *wissen|dass die Näherinnen schlecht ~bezahlt *werden
weil niemand *wusste|ob das Eis *trägt|*blieben wir am Ufer ~stehen
wenn die Umfrage *zeigt|dass alle ~mitmachen *wollen|*beginnt das Projekt im Mai
Nora *hat ~versprochen|dass sie sofort *schreibt|sobald sie in Lissabon ~gelandet *ist
obwohl Valeria *ahnte|dass der Weg gefährlich *ist|*ging sie allein ~los
die Forscherin *bezweifelt stark|dass das Mittel *wirkt|weil die Versuche zu kurz *dauerten
falls du *merkst|dass dir schlecht *wird|*setzt du dich sofort ~hin
der Museumswärter *schaute ~weg|als er *merkte|dass ihn jemand ~erkannt *hatte`]

/** Lauter Hauptsätze, auf schwer gemischt mit einem Nebensatz */
const NUR_HAUPT = [`
ich *beeile mich|denn ich *bin spät
Jan *trainiert viel|aber er *verliert oft
es *regnet stark|trotzdem *gehen wir ~baden
Elif *hat Durst|deshalb *kauft sie Wasser
der Zug *hält kurz|dann *steigen alle ~ein
Mia *zeichnet ein Pferd|Ben *schaut ~zu
wir *bleiben hier|denn das Wetter *ist schlecht
Luca *sucht sein Heft|doch er *findet es nicht
ich *bin müde|darum *schlafe ich früh
der Chef *ruft laut|aber niemand *hört ihn
Sara *liest gern|ihr Bruder *spielt lieber
wir *essen zuerst|danach *räumen wir ~auf
das Velo *ist alt|trotzdem *fährt es gut
Tim *lernt wenig|denn er *hat keine Lust
die Bahn *streikt heute|also *nehmen wir das Auto
Papa *kocht heute|denn Mama *arbeitet lange`, `
Amira *hat die Stelle ~bekommen|denn sie *war sehr gut ~vorbereitet
der Bus *hatte Verspätung|deshalb *verpasste Dario das Gespräch
Lea *möchte Schreinerin ~werden|aber ihr Vater *rät ihr zu einer Bürolehre
die Jugendlichen *kannten die Gefahr|trotzdem *schwammen sie weit ~hinaus
zuerst *zeigt uns der Chef die Werkstatt|danach *dürfen wir selber etwas ~bauen
Levin *verdient noch wenig|doch er *spart jeden Monat hundert Franken
die Halle *war bis auf den letzten Platz ~gefüllt|deshalb *mussten viele Fans draussen ~bleiben
ich *habe dir gestern ~geschrieben|aber du *hast nicht ~geantwortet
das Team *gab nie ~auf|darum *gewann es am Schluss verdient
Nora *arbeitet am Samstag im Laden|am Sonntag *trainiert sie mit dem Club
wir *nehmen den frühen Zug|denn später *sind alle Plätze ~besetzt
der Film *dauert fast drei Stunden|trotzdem *wird er nie langweilig
die Gemeinde *baut keinen Parkplatz|stattdessen *pflanzt sie dort Bäume
Samira *hat das Rezept genau ~befolgt|doch der Kuchen *ist ~zusammengefallen`, `
der Bus *hatte Verspätung|deshalb *kam Dario zu spät|obwohl er früh ~losgefahren *war
Amira *hat viel ~geübt|denn sie *wusste schon lange|dass die Prüfung schwierig *wird
ich *wollte dich ~anrufen|aber mein Akku *war leer|weil ich das Ladekabel ~vergessen *hatte
das Konzert *war ausverkauft|trotzdem *warteten viele Leute|bis die Kasse *schloss
die Firma *sucht Lernende|denn zwei Angestellte *gehen in Pension|sobald das Jahr zu Ende *ist
Levin *wollte ~aufhören|doch der Trainer *sagte ihm|dass er Talent *habe
wenn der Schnee *schmilzt|*steigt der Fluss|deshalb *kontrolliert die Feuerwehr die Brücken
als die Musik *begann|*tanzten alle|nur Nora *blieb am Rand ~stehen
weil das Geld *fehlte|*blieb der Platz leer|jetzt *wachsen dort Blumen
obwohl es spät *war|*diskutierten alle weiter|denn das Thema *war wichtig
die einen *wollen mehr Parkplätze|die anderen *fordern einen Veloweg|die Gemeinde *sucht einen Kompromiss
zuerst *war es still|dann *klatschte jemand|schliesslich *jubelte der ganze Saal
Samira *hat den Text ~geschrieben|Elif *hat die Fotos ~gemacht|ich *habe alles ~gestaltet
wir *fahren schon am Freitag|denn am Samstag *ist viel Verkehr|am Sonntag *sind wir zurück`]

/** Der Nebensatz steckt mitten im Hauptsatz */
const IN_DER_MITTE = `
das Konzert *wurde|weil ein Gewitter *aufzog|in die Halle ~verlegt
Amira *ist|obwohl sie Fieber *hatte|zur Prüfung ~gegangen
wir *können|wenn du *willst|schon am Freitag ~abreisen
der Zug *blieb|als der Strom *ausfiel|mitten im Tunnel ~stehen
Levin *hat|bevor er die Lehre *begann|ein Jahr im Ausland ~gelebt
die Strasse *bleibt|bis der Schnee ~geräumt *ist|für Autos ~gesperrt
Nora *will|falls sie die Stelle *bekommt|in die Stadt ~ziehen
das Team *hat|nachdem zwei Spielerinnen ~ausgefallen *waren|trotzdem ~gewonnen
Dario *legt|damit am Morgen nichts *fehlt|alle Unterlagen bereit
man *sollte|sobald der Alarm *läutet|das Gebäude ruhig ~verlassen
die Gäste *mussten|weil die Küche *brannte|das Hotel in der Nacht ~verlassen
Samira *hat|als sie den Fehler *bemerkte|sofort die Redaktion ~angerufen`

/** Kurze Sätze mit mehrteiligen Verben (Station «Personalform oder nicht?», leicht) */
const VERBTEILE = `
Jan *hat ~verloren|weil er müde *war
wir *wollen ~reisen|sobald die Ferien *beginnen
Elif *kann gut ~kochen|weil sie viel *übt
ich *habe ~angerufen|aber niemand *war da
der Zug *ist ~abgefahren|bevor wir *kamen
Luca *möchte ~schlafen|obwohl die Sonne *scheint
das Team *hat ~gewonnen|obwohl zwei Leute *fehlten
Sara *muss ~warten|bis der Arzt Zeit *hat
wir *haben ~gelacht|als der Clown *kam
Tim *will ~helfen|wenn du ihn *fragst`

const lies = (t: string) => zeilen(t).map(liesGefuege)
export const EINFACHE = EINFACH.map(lies), NEBENSAETZE = MIT_NEBEN.map(lies), HAUPTSAETZE = NUR_HAUPT.map(lies), MITTE = lies(IN_DER_MITTE), ZWEITEILIG = lies(VERBTEILE)

/** Die Person wechseln: «N» wird ein Vorname. ich und wir: die Personalform des ersten Teilsatzes zu diesen Personen, danach der Rest des Teilsatzes */
export interface PersonSatz { t: string; ich: string; wir: string }
export const PERSONEN: PersonSatz[] = [
  { t: 'N *spielt am Abend Handball|weil das Team Verstärkung *braucht', ich: 'spiele', wir: 'spielen' },
  { t: 'N *schreibt eine Bewerbung|weil der Betrieb Lernende *sucht', ich: 'schreibe', wir: 'schreiben' },
  { t: 'N *fährt mit dem Velo zur Schule|obwohl es stark *regnet', ich: 'fahre', wir: 'fahren' },
  { t: 'N *liest die Anleitung|bevor der Kurs *beginnt', ich: 'lese', wir: 'lesen' },
  { t: 'N *trägt die Kisten ins Lager|weil der Lift nicht *funktioniert', ich: 'trage', wir: 'tragen' },
  { t: 'N *hilft in der Küche|wenn viele Gäste *kommen', ich: 'helfe', wir: 'helfen' },
  { t: 'N *nimmt den frühen Zug|weil die Sitzung um acht Uhr *beginnt', ich: 'nehme', wir: 'nehmen' },
  { t: 'N *läuft eine Runde um den See|sobald der Regen *aufhört', ich: 'laufe', wir: 'laufen' },
  { t: 'N *arbeitet im Garten|bis die Sonne *untergeht', ich: 'arbeite', wir: 'arbeiten' },
  { t: 'N *vergisst den Schlüssel|obwohl er auf dem Tisch *liegt', ich: 'vergesse', wir: 'vergessen' },
  { t: 'N *spricht mit der Berufsberaterin|bevor das neue Schuljahr *beginnt', ich: 'spreche', wir: 'sprechen' },
  { t: 'N *hält einen Vortrag|obwohl die halbe Klasse *fehlt', ich: 'halte', wir: 'halten' },
]
export const VORNAMEN = ['Mia', 'Jan', 'Nora', 'Dario', 'Elif', 'Levin', 'Amira', 'Luca', 'Samira', 'Tim', 'Lea', 'Ben']
export const personSatz = (p: PersonSatz, name: string): Gefuege => liesGefuege(p.t.replace('N ', `${name} `))

/** Ein Grund, einmal mit «denn» (Hauptsatz) und einmal mit «weil» (Nebensatz): erster Hauptsatz | wer | Personalform | Rest */
const GRUENDE = [`
ich beeile mich|ich|bin|spät
wir bleiben hier|das Wetter|ist|schlecht
Tim lernt wenig|er|hat|keine Lust
Papa kocht heute|Mama|arbeitet|lange
Mia lacht laut|der Film|ist|lustig
Jan fehlt heute|er|hat|Fieber
wir rennen zum Bahnhof|der Zug|fährt|gleich
Nora jubelt laut|ihr Team|gewinnt|das Spiel
ich flüstere nur|das Baby|schläft|noch
Elif friert im Büro|die Heizung|ist|kaputt
Luca spart sein Geld|er|braucht|ein Velo
der Hund bellt laut|jemand|steht|vor der Tür`, `
Amira bekam die Stelle|sie|hatte|sich gut vorbereitet
der Platz ist gesperrt|die Arbeiter|haben|den Boden aufgerissen
Dario kam zu spät|sein Bus|hatte|eine Panne
wir nehmen den frühen Zug|die späteren Züge|sind|schon ausgebucht
Lea wechselt den Verein|sie|möchte|öfter spielen
das Spiel findet in der Halle statt|der Rasen|ist|völlig durchnässt
Levin geht früh ins Bett|seine Schicht|beginnt|schon um fünf Uhr
ich schreibe alles auf|ich|vergesse|sonst die Hälfte
Samira ist stolz|ihr Artikel|wurde|in der Zeitung abgedruckt
die Fans sind enttäuscht|ihre Mannschaft|hat|schon wieder verloren
der Laden schliesst für immer|immer mehr Leute|kaufen|ihre Kleider im Internet
Nora lernt Italienisch|sie|will|im Tessin arbeiten
das Museum ist leer|fast niemand|kennt|die neue Ausstellung`, `
die Gemeinde sperrt den Weg|mehrere Bäume|könnten|beim nächsten Sturm umfallen
Samira zweifelt an der Quelle|der Autor|hat|seinen Namen nicht angegeben
einige Lernende wechseln den Beruf|sie|haben|sich die Arbeit anders vorgestellt
der Trainer verzichtet auf Amira|sie|konnte|seit zwei Wochen nicht trainieren
das ganze Dorf feiert auf dem Platz|der Kanton|hat|den neuen Tunnel bewilligt
Levin kündigt die Wohnung|er|will|näher bei seinem Lehrbetrieb wohnen
die Premiere wird verschoben|der Hauptdarsteller|hat|sich am Fuss verletzt
wir drucken nur noch wenig|die Firma|möchte|bis im Herbst Papier sparen
die Forscherin ist begeistert|ihr Team|hat|eine unbekannte Käferart entdeckt
Nora lehnt das Angebot ab|sie|müsste|jedes Wochenende arbeiten
das alte Kino bleibt offen|die Bewohner|haben|genug Geld gesammelt
die Richterin glaubt dem Zeugen nicht|er|hat|sich mehrmals widersprochen`]
export interface Grund { haupt: string; wer: string; v: string; rest: string; /** Wortfolge nach «denn» und nach «weil» */ denn: string; weil: string }
export const GRUND: Grund[][] = GRUENDE.map((t) => zeilen(t).map((x) => { const [haupt, wer, v, rest] = x.split('|'); return { haupt, wer, v, rest, denn: `${wer} ${v} ${rest}`, weil: `${wer} ${rest} ${v}` } }))
/** Der ganze Satz mit «denn» oder «weil». Das Verb des ersten Teils ist hier nicht gefragt, es steht an der angegebenen Stelle */
export function grundSatz(g: Grund, konj: 'denn' | 'weil'): Gefuege {
  const w = g.haupt.split(' '), v = w.findIndex((x) => HAUPTVERBEN.includes(x)), erst = w.map((x, i) => (i === v ? `*${x}` : x)).join(' ')
  return liesGefuege(`${erst}|${konj} ${konj === 'denn' ? `${g.wer} *${g.v} ${g.rest}` : `${g.wer} ${g.rest} *${g.v}`}`)
}
const HAUPTVERBEN = ['beeile', 'bleiben', 'lernt', 'kocht', 'lacht', 'fehlt', 'rennen', 'jubelt', 'flüstere', 'friert', 'spart', 'bellt', 'bekam', 'ist', 'kam', 'nehmen', 'wechselt', 'findet', 'geht', 'schreibe', 'sind', 'schliesst', 'sperrt', 'zweifelt', 'wechseln', 'verzichtet', 'feiert', 'kündigt', 'wird', 'drucken', 'lehnt', 'bleibt', 'glaubt']

/** Zusammengesetzter Satz | derselbe Inhalt als einfacher Satz | verkürzt, aber noch zusammengesetzt | einfach, aber anderer Sinn | anderer Sinn und zusammengesetzt */
const UMBAU_TEXT = `
Weil es regnete, blieben wir drinnen.|Wegen des Regens blieben wir drinnen.|Es regnete, also blieben wir drinnen.|Trotz des Regens blieben wir draussen.|Bis es regnete, blieben wir drinnen.
Obwohl es kalt war, ging Jan baden.|Trotz der Kälte ging Jan baden.|Es war kalt, aber Jan ging baden.|Wegen der Kälte ging Jan nicht baden.|Weil es kalt war, ging Jan baden.
Bevor wir essen, räumen wir auf.|Vor dem Essen räumen wir auf.|Wir räumen auf, dann essen wir.|Nach dem Essen räumen wir auf.|Während wir essen, räumen wir auf.
Nachdem das Spiel zu Ende war, feierten alle.|Nach dem Spiel feierten alle.|Das Spiel war zu Ende, alle feierten.|Vor dem Spiel feierten alle.|Bevor das Spiel zu Ende war, feierten alle.
Während wir fuhren, schlief Nora.|Während der Fahrt schlief Nora.|Wir fuhren, und Nora schlief.|Nach der Fahrt schlief Nora.|Weil wir fuhren, schlief Nora.
Weil Dario krank ist, fehlt er.|Wegen seiner Krankheit fehlt Dario.|Dario ist krank, deshalb fehlt er.|Trotz seiner Krankheit kommt Dario.|Obwohl Dario krank ist, fehlt er nicht.
Als die Sonne aufging, waren wir schon wach.|Bei Sonnenaufgang waren wir schon wach.|Die Sonne ging auf, wir waren schon wach.|Vor Sonnenaufgang schliefen wir noch.|Als die Sonne unterging, waren wir noch wach.
Obwohl Elif Angst hatte, sprang sie.|Trotz ihrer Angst sprang Elif.|Elif hatte Angst, trotzdem sprang sie.|Aus Angst sprang Elif nicht.|Weil Elif Angst hatte, sprang sie.
Wenn es stürmt, bleibt der Lift zu.|Bei Sturm bleibt der Lift zu.|Es stürmt, also bleibt der Lift zu.|Trotz des Sturms fährt der Lift.|Bevor es stürmt, bleibt der Lift zu.
Bis die Ferien beginnen, arbeiten wir weiter.|Bis zu den Ferien arbeiten wir weiter.|Wir arbeiten weiter, dann beginnen die Ferien.|Während der Ferien arbeiten wir weiter.|Sobald die Ferien beginnen, arbeiten wir weiter.
Damit die Umwelt geschützt wird, fahren wir Zug.|Zum Schutz der Umwelt fahren wir Zug.|Wir fahren Zug, das schützt die Umwelt.|Zum Schutz der Umwelt fahren wir nicht Zug.|Obwohl die Umwelt geschützt wird, fahren wir Zug.
Sobald die Sitzung vorbei ist, rufe ich dich an.|Gleich nach der Sitzung rufe ich dich an.|Die Sitzung ist bald vorbei, dann rufe ich dich an.|Während der Sitzung rufe ich dich an.|Bevor die Sitzung vorbei ist, rufe ich dich an.`
export const UMBAU = zeilen(UMBAU_TEXT).map((x) => { const [aus, gut, nochLang, sinn, beides] = x.split('|'); return { aus, gut, nochLang, sinn, beides } })
