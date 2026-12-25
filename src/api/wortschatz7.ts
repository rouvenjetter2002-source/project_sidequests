/*
  «Wortschatz und Wortbildung», Level 7: Unbekannte Wörter und Fremdwörter (docs/WORTSCHATZ-STUFE-7.md).
  Jedes Wort und jeder Satz ist von Hand ausgewählt. Falsche Antworten passen nie auch in den Satz.
*/
import type { ErkBild } from './erklaerungKarte'
import { gross, wahlKarte, zeilen } from './faelle2'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { bild, ohneUmlaut, satzMit, tippListe, UMLAUTTIPP } from './wortschatz4'

/** Satz mit Punkten statt der Lücke */
const punkte = (t: string) => t.replace(/□\.?/, '…')
/** Zwei Texte aus anderen Zeilen */
const fremde = (l: string[], i: number, um = [5, 11, 14, 8]) => um.map((n) => l[(i + n) % l.length]).filter((x, k, a) => x !== l[i] && a.indexOf(x) === k).slice(0, 2)
/** Tipps nach einem falschen getippten Wort: «wort:Tipp» oder nur «wort» (dann der Tipp aus sonst) */
const falschTipps = (t: string, sonst: (w: string) => string) => t.split(';').map((x): [string, string] => { const [w, tipp] = x.split(':'); return [w, tipp ?? sonst(w)] })

/* ---------- 1. Aus den Bausteinen erklären ---------- */
/** Bausteine | V Vorsilbe, S Stamm, N Nachsilbe, x ohne Farbe (klein: zwei Wörter, ohne Namen) | Wort im Stamm | zwei ähnliche | Baustein, der es verändert | was er bedeutet | zwei falsche | richtig | Gegenteil | zwei falsche */
const BAU1 = `
un-teil-bar|VSN|teilen|heilen;eilen|un-|nicht|sehr;noch einmal|Man kann es nicht teilen.|Man kann es gut teilen.|Man muss es teilen.|Man hat es schon geteilt.
ess-bar|SN|essen|messen;pressen|-bar|man kann es|man darf es nie;ohne|Man kann es essen.|Man kann es nicht essen.|Man hat es schon gegessen.|Es schmeckt sehr gut.
un-hör-bar|VSN|hören|stören;holen|un-|nicht|sehr;noch einmal|Man kann es nicht hören.|Man kann es gut hören.|Man muss es hören.|Es tut in den Ohren weh.
wasch-bar|SN|waschen|wachsen;wischen|-bar|man kann es|man darf es nie;ohne|Man kann es waschen.|Man darf es nie waschen.|Es ist schon sauber.|Es macht alles nass.
wolken-los|SN|Wolke|Wolle;Woche|-los|ohne|mit viel;fast wie|Es hat keine Wolken.|Es hat viele Wolken.|Die Wolken sind dunkel.|Die Wolken sehen schön aus.
zahn-los|SN|Zahn|Zahl;Zaun|-los|ohne|mit viel;fast wie|Jemand hat keine Zähne.|Jemand hat viele Zähne.|Jemand putzt die Zähne.|Jemand hat Zahnweh.
schlaf-los|SN|Schlaf|Schaf;Schal|-los|ohne|mit viel;fast wie|Jemand schläft nicht.|Jemand schläft tief.|Jemand schläft früh ein.|Jemand träumt schön.
wert-los|SN|Wert|Wort;Wirt|-los|ohne|mit viel;fast wie|Es ist nichts wert.|Es ist sehr viel wert.|Es wird immer teurer.|Es ist verloren gegangen.
kinder-los|SN|Kind|Kino;Rind|-los|ohne|mit viel;fast wie|Jemand hat keine Kinder.|Jemand hat viele Kinder.|Jemand hütet Kinder.|Jemand ist noch ein Kind.
zer-reiss-en|VSx|reissen|reisen;beissen|zer-|in Stücke|noch einmal;nicht|etwas in Stücke reissen|etwas wieder zusammenkleben|etwas weit weg werfen|etwas langsam aufrollen
zer-brech-en|VSx|brechen|sprechen;rechnen|zer-|in Stücke|noch einmal;nicht|in Stücke gehen|ganz bleiben|grösser werden|verloren gehen
un-glück-lich|VSN|Glück|Lücke;Stück|un-|nicht|sehr;noch einmal|Jemand ist nicht froh.|Jemand ist sehr froh.|Jemand hat gewonnen.|Jemand ist sehr mutig.
schmerz-frei|sn|Schmerz|Scherz;Herz|-frei|ohne|mit viel;fast wie|Es tut nichts weh.|Es tut sehr weh.|Es blutet stark.|Der Arm ist gebrochen.
zucker-frei|sn|Zucker|Zauber;Zunge|-frei|ohne|mit viel;fast wie|Es hat keinen Zucker darin.|Es hat viel Zucker darin.|Es kostet nichts.|Es schmeckt salzig.
ur-alt|VS|alt|kalt;halb|ur-|sehr|nicht;fast|Es ist sehr alt.|Es ist ganz neu.|Es ist nicht so alt.|Es ist sehr gross.
fehler-frei|sn|Fehler|Feder;Teller|-frei|ohne|mit viel;fast wie|Es hat keinen Fehler darin.|Es hat viele Fehler darin.|Es ist sehr kurz.|Es ist schwer zu lesen.
trink-bar|SN|trinken|winken;sinken|-bar|man kann es|man darf es nie;ohne|Man kann es trinken.|Man darf es nicht trinken.|Man hat es schon getrunken.|Man hat grossen Durst.
un-freund-lich|VSN|Freund|Feind;Freude|un-|nicht|sehr;noch einmal|Jemand ist nicht nett.|Jemand ist sehr nett.|Jemand hat viele Freunde.|Jemand ist sehr müde.
be-wohn-bar|xSN|wohnen|lohnen;gewinnen|-bar|man kann es|man darf es nie;ohne|Man kann dort wohnen.|Man kann dort nicht wohnen.|Man wohnt dort allein.|Man baut dort ein Haus.
heil-bar|SN|heilen|teilen;holen|-bar|man kann es|man darf es nie;ohne|Man kann es heilen.|Man kann es nicht heilen.|Man hat es schon geheilt.|Es tut sehr weh.
laut-los|SN|Laut|Laub;Leute|-los|ohne|mit viel;fast wie|Man hört nichts.|Man hört viel Lärm.|Man singt ein Lied.|Man hat schlechte Ohren.
mut-los|SN|Mut|Wut;Hut|-los|ohne|mit viel;fast wie|Jemand hat keinen Mut.|Jemand hat viel Mut.|Jemand ist sehr wütend.|Jemand hat alles verloren.
hilf-los|SN|Hilfe|Hälfte;Hülle|-los|ohne|mit viel;fast wie|Jemand kann sich nicht helfen.|Jemand kann sich gut helfen.|Jemand hilft allen.|Jemand will nicht helfen.
vor-koch-en|VSx|kochen|suchen;kriechen|vor-|vorher|nachher;zu viel|etwas schon früher kochen|etwas erst später kochen|etwas zu lange kochen|etwas kalt essen`
/** Bausteine | Farben | Wort im Stamm | zwei ähnliche | Baustein | Bedeutung | zwei falsche | Satz mit Lücke | was zählt | falsche Wörter */
const BAU2 = `
un-brenn-bar|VSN|brennen|rennen;kennen|un-|nicht|sehr;noch einmal|Das kann nicht □.|brennen|brennbar;brennt
un-vergess-lich|VSN|vergessen|essen;verlassen|un-|nicht|sehr;noch einmal|Das kann man nicht □.|vergessen|vergesslich;vergisst
un-beweg-lich|VSN|bewegen|wegen;wiegen|un-|nicht|sehr;noch einmal|Das kann sich nicht □.|bewegen,rühren,regen|beweglich;bewegt
un-zerbrech-lich|VSN|zerbrechen|sprechen;rechnen|un-|nicht|sehr;noch einmal|Das kann nicht □.|zerbrechen,brechen|zerbrechlich;zerbricht
un-erklär-lich|VSN|erklären|klären;ernähren|un-|nicht|sehr;noch einmal|Das kann man nicht □.|erklären,verstehen,begreifen|erklärlich;erklärt
un-besieg-bar|VSN|besiegen|besuchen;biegen|un-|nicht|sehr;noch einmal|Dieses Team kann man nicht □.|besiegen,schlagen,bezwingen|besiegbar;besiegt
arbeits-los|SN|Arbeit|Artikel;Albtraum|-los|ohne|mit viel;fast wie|Jemand hat keine □.|Arbeit,Stelle,Arbeitsstelle|Arbeits;arbeiten
eltern-los|SN|Eltern|Elstern;Älteste|-los|ohne|mit viel;fast wie|Das Kind hat keine □ mehr.|Eltern|Mutter;Vater;Geschwister
blatt-los|SN|Blatt|Platte;Brett|-los|ohne|mit viel;fast wie|Der Baum hat keine □ mehr.|Blätter|Blatt:Der Satz braucht die Mehrzahl.;Äste
baum-los|SN|Baum|Raum;Schaum|-los|ohne|mit viel;fast wie|Dort wachsen keine □.|Bäume|Baum:Der Satz braucht die Mehrzahl.;Blumen;Pflanzen
ergebnis-los|SN|Ergebnis|Erlebnis;Erlaubnis|-los|ohne|mit viel;fast wie|Die Suche hat kein □ gebracht.|Ergebnis,Resultat|Erlebnis;Los
furcht-los|SN|Furcht|Frucht;Furche|-los|ohne|mit viel;fast wie|Jemand hat keine □.|Furcht,Angst|Frucht;fürchten
end-los|SN|Ende|Ente;Erde|-los|ohne|mit viel;fast wie|Es hat kein □.|Ende|End:Fast. Es fehlt ein Buchstabe.;enden
un-bezahl-bar|VSN|bezahlen|erzählen;bemalen|un-|nicht|sehr;noch einmal|Das kann niemand □.|bezahlen,zahlen|bezahlbar;bezahlt
fisch-reich|sn|Fisch|Tisch;Frosch|-reich|viel davon|ohne;wenig davon|In diesem See leben viele □.|Fische|Fisch:Der Satz braucht die Mehrzahl.;Tiere
schnee-reich|sn|Schnee|Schnecke;Schere|-reich|viel davon|ohne;wenig davon|In diesem Winter liegt viel □.|Schnee|Eis;Regen
regen-arm|sn|Regen|Regel;Riegel|-arm|wenig davon|viel davon;genug davon|Dort □ es selten.|regnet|Regen:Der Satz braucht ein Verb.;regen:Fast. Passe das Verb an den Satz an.;schneit
salz-arm|sn|Salz|Satz;Holz|-arm|wenig davon|viel davon;genug davon|Im Essen hat es wenig □.|Salz|salzig;Zucker
wasser-dicht|sn|Wasser|Messer;Wetter|-dicht|es kommt nichts durch|es wird dicker;es geht kaputt|In die Uhr kommt kein □.|Wasser,Tropfen|Luft;Staub
lern-willig|sn|lernen|leeren;lärmen|-willig|man will es gern|man muss es;man kann es nicht|Jemand will gern etwas □.|lernen|lern:Fast. Schreibe das ganze Verb.;lehren
hilfs-bereit|sn|Hilfe|Hälfte;Hülle|-bereit|man tut es gern|man tut es nie;man muss es|Jemand will anderen gern □.|helfen,beistehen|Hilfe:Der Satz braucht ein Verb.;hilft
trag-bar|SN|tragen|fragen;traben|-bar|man kann es|man darf es nie;ohne|Das kann man □.|tragen,mitnehmen|trägt;trag
liefer-bar|SN|liefern|leiern;laufen|-bar|man kann es|man darf es nie;ohne|Das kann der Laden sofort □.|liefern,schicken,bringen|liefert;verkaufen
un-lös-bar|VSN|lösen|lesen;losen|un-|nicht|sehr;noch einmal|Dieses Rätsel kann niemand □.|lösen,herausfinden|lösbar;löst`
/** Wie bei leicht, dazu am Schluss der Satz */
const BAU3 = `
ent-wald-et|VSx|Wald|Wand;Wild|ent-|weg|viel mehr;noch einmal|Man hat dort die Bäume gefällt.|Man hat dort Bäume gepflanzt.|Man hat sich dort verlaufen.|Man hat dort Tiere gejagt.|Das Tal wurde entwaldet.
ent-kalk-en|VSx|Kalk|Kalb;Kelch|ent-|weg|viel mehr;noch einmal|Er muss den Kalk entfernen.|Er muss Kalk hineingeben.|Er muss sie abkühlen.|Er muss sie ersetzen.|Papa muss die Kaffeemaschine entkalken.
ent-mut-igt|VSx|Mut|Wut;Mus|ent-|weg|viel mehr;noch einmal|Sie hat den Mut verloren.|Sie hat neuen Mut bekommen.|Sie ist sehr wütend geworden.|Sie hat es gleich vergessen.|Das Resultat hat Lea entmutigt.
ent-wurzel-t|VSx|Wurzel|Würfel;Wurst|ent-|weg|viel mehr;noch einmal|Er hat sie aus dem Boden gerissen.|Er hat sie tiefer in den Boden gedrückt.|Er hat sie nur nass gemacht.|Er hat sie angezündet.|Der Sturm hat die Tanne entwurzelt.
ent-waffn-et|VSx|Waffe|Waffel;Affe|ent-|weg|viel mehr;noch einmal|Sie hat ihm die Waffe weggenommen.|Sie hat ihm eine Waffe gegeben.|Sie hat ihn laufen lassen.|Sie hat auf ihn geschossen.|Die Polizei hat den Dieb entwaffnet.
ent-eis-t|VSx|Eis|Eisen;Eile|ent-|weg|viel mehr;noch einmal|Er kratzt das Eis weg.|Er lässt sie gefrieren.|Er ersetzt sie.|Er fährt mit dem Auto weg.|Der Mann enteist die Autoscheibe.
be-schrift-en|VSx|Schrift|Schritt;Schiff|be-|mit etwas versehen|weg;zu wenig|Wir schreiben etwas darauf.|Wir wischen die Schrift weg.|Wir tragen sie weg.|Wir packen sie aus.|Wir beschriften die Schachteln.
be-wässer-t|VSx|Wasser|Messer;Wetter|be-|mit etwas versehen|weg;zu wenig|Er gibt den Pflanzen Wasser.|Er lässt das Feld austrocknen.|Er mäht das Gras.|Er sät neue Pflanzen.|Der Bauer bewässert das Feld.
ver-gold-et|VSx|Gold|Geld;Wald|ver-|mit etwas überzogen|weg;zu wenig|Er hat eine Schicht aus Gold.|Das Gold ist abgefallen.|Er ist alt und verstaubt.|Er wurde teuer verkauft.|Der Rahmen ist vergoldet.
ver-glas-t|VSx|Glas|Gras;Glanz|ver-|mit etwas versehen|weg;zu wenig|Er hat Wände aus Glas.|Das Glas wurde entfernt.|Er ist voller Gras.|Er ist zerbrochen.|Der Balkon ist verglast.
ver-salz-en|VSx|Salz|Satz;Schmalz|ver-|falsch gemacht|weg;vorher|Sie hat zu viel Salz.|Sie hat gar kein Salz.|Sie ist schon kalt.|Sie ist zu süss.|Die Suppe ist versalzen.
über-fisch-t|VSx|Fisch|Tisch;Frosch|über-|zu viel|zu wenig;vorher|Man hat zu viele Fische gefangen.|Man hat zu wenige Fische gefangen.|Es hat mehr Fische als Wasser.|Die Fische springen aus dem Wasser.|Das Meer ist überfischt.
unter-schätz-t|VSx|schätzen|schwätzen;schützen|unter-|zu wenig|zu viel;noch einmal|Er dachte, es sei einfacher.|Er dachte, es sei schwieriger.|Er stand unten am Berg.|Er hat den Berg gemalt.|Tim hat den Berg unterschätzt.
über-müd-et|VSx|müde|mutig;Mühle|über-|zu sehr|nicht;fast nicht|Er hatte viel zu wenig geschlafen.|Er war ganz wach.|Er fuhr viel zu schnell.|Er war schon sehr alt.|Der Fahrer war übermüdet.
feuer-fest|sn|Feuer|Feier;Fieber|-fest|geht davon nicht kaputt|geht davon kaputt;besteht daraus|Sie geht in der Hitze nicht kaputt.|Sie fängt schnell Feuer.|Sie kühlt das Essen.|Sie gehört zu einem Fest.|Die Schüssel ist feuerfest.
kugel-sicher|sn|Kugel|Kegel;Vogel|-sicher|geschützt davor|voll davon;gefährlich dadurch|Keine Kugel kommt hindurch.|Eine Kugel zerbricht es leicht.|Es ist rund wie eine Kugel.|Es rollt nicht weg.|Das Glas ist kugelsicher.
Nahrungs-mangel|sn|Nahrung|Wohnung;Ahnung|-mangel|zu wenig davon|zu viel davon;Angst davor|Es gibt zu wenig zu essen.|Es gibt mehr als genug zu essen.|Man kocht dort gern.|Das Essen schmeckt nicht.|In diesem Land herrscht Nahrungsmangel.
Platz-not|sn|Platz|Satz;Pilz|-not|zu wenig davon|zu viel davon;Angst davor|Es hat zu wenig Platz.|Es hat sehr viel Platz.|Alle müssen sitzen bleiben.|Jemand hat sich verletzt.|In der Schule herrscht Platznot.
Höhen-angst|sn|Höhe|Höhle;Hölle|-angst|man fürchtet sich davor|man mag es sehr;zu wenig davon|Sie fürchtet sich weit oben.|Sie steigt gern auf Türme.|Sie fürchtet sich im Dunkeln.|Sie ist sehr gross.|Ida hat Höhenangst.
miss-trau-isch|VSN|trauen|trauern;träumen|miss-|nicht oder schlecht|sehr gut;noch einmal|Er traut den Leuten nicht.|Er geht gern zu allen Leuten.|Er ist sehr traurig.|Er hört nicht gut.|Der Hund ist misstrauisch.
miss-glück-t|VSx|glücken|bücken;drücken|miss-|nicht oder schlecht|sehr gut;noch einmal|Er ist nicht gut geworden.|Er ist sehr gut geworden.|Er bringt allen Glück.|Er ist schon aufgegessen.|Der Kuchen ist missglückt.
vor-eil-ig|VSN|eilen|heilen;teilen|vor-|zu früh|zu spät;noch einmal|Sie kam zu schnell und ohne Nachdenken.|Sie kam erst nach langem Nachdenken.|Sie war sehr klug.|Sie war viel zu lang.|Das war eine voreilige Antwort.
wieder-verwend-en|VSx|verwenden|verschwenden;versenden|wieder-|noch einmal|nie mehr;vorher|Wir brauchen sie noch einmal.|Wir werfen sie weg.|Wir machen sie kaputt.|Wir kaufen neue.|Wir wollen die Flaschen wiederverwenden.
menschen-leer|sn|Mensch|Münze;Muschel|-leer|ohne|voll davon;Angst davor|Niemand ist dort.|Sehr viele Leute sind dort.|Dort liegt viel Abfall.|Dort hat es kein Wasser.|Der Strand ist menschenleer.`
const BAU_HINWEISE: Roh['hinweise'] = ['Welche Teile im Wort kennst du schon?', 'Suche zuerst den Stamm. Überlege dann, was der Teil davor und der Teil danach verändern.', 'Ein Beispiel mit anderen Wörtern: «unlesbar» besteht aus un, les und bar. Man kann es nicht lesen.']
function bausteine(s: Schwierigkeit): Roh[] {
  return zeilen([BAU1, BAU2, BAU3][s - 1]).map((z): Roh => {
    const [bau, codes, stamm, aehnlich, teil, sinn, andere, r, g, x1, x2, satz] = z.split('|'), t = bau.split('-'), wort = t.join('')
    /* Der Stamm, dann der Baustein, der ihn verändert: Nur dieser Teil bekommt seine Farbe */
    const farbe = (k: number) => ({ v: 17, s: 18, n: 19, x: 0 })[codes[k].toLowerCase()]!, kern = t.findIndex((_, k) => farbe(k) === 18), neben = teil.endsWith('-') ? 0 : t.length - 1
    const malen = (an: number[]): ErkBild => ({ art: 'bausteine', teile: t.map((x, k) => (an.includes(k) && farbe(k) ? { t: x, f: farbe(k) } : { t: x })), modus: 'farbe', ...(codes === 'sn' ? { ohneNamen: true } : {}) })
    const lob = s === 2 ? satzMit(r, g.split(',')[0]) : gross(r) + (r.endsWith('.') ? '' : '.')
    const schritte = () => [
      wahlKarte('Der Stamm', `Welches Wort steckt in «${wort}»?`, malen([kern]), [stamm, ...aehnlich.split(';')].sort(), stamm, 'Sprich das lange Wort langsam und in Teilen.', `«${stamm}» steckt darin.`),
      wahlKarte('Der andere Baustein', `Was bedeutet «${teil}» in diesem Wort?`, malen([kern, neben]), [sinn, ...andere.split(';')].sort(), sinn, `Denke an andere Wörter mit «${teil}».`, `«${gross(teil)}» bedeutet hier: ${sinn}.`),
    ]
    if (s === 2) {
      const gut = g.split(',')
      return {
        art: 'a2', frage: `Was bedeutet «${wort}»? Schreibe das Wort, das fehlt.`, weg: `«${gross(wort)}» bedeutet: ${lob}`,
        spiel: { art: 'sFall', satz: r, grund: [gut[0]], ohneGrund: true, richtig: [gut[0]], mehr: [gut.slice(1)], ...(gross(gut[0]) === gut[0] ? { genau: true } : {}), eigen: [`Welches Wort steckt in «${wort}»? Setze es in den Satz ein.`],
          verb: [tippListe(gut, [...falschTipps(x1, (w) => (wort.includes(w.toLowerCase()) || wort.includes(w.slice(0, 4).toLowerCase()) || ohneUmlaut(gut[0]).slice(0, 3).toLowerCase() === ohneUmlaut(w).slice(0, 3).toLowerCase() ? 'Fast. Passe das Wort an den Satz an.' : `«${gross(w)}» steckt nicht in «${wort}».`)), [ohneUmlaut(gut[0]), UMLAUTTIPP]])] },
        hinweise: BAU_HINWEISE, schritte,
      }
    }
    const zusammen = `Setze die Bausteine zusammen: «${stamm}» und «${teil}». Was ergibt das?`
    return {
      art: `a${s}`, frage: s === 3 ? `«${satz}» Was bedeutet das?` : `Was bedeutet «${wort}»?`, weg: lob,
      wahl: [{ text: r, feedback: '' }, { text: g, feedback: `«${stamm}» steckt im Wort. Achte aber auf «${teil}»: Was verändert es?` }, { text: x1, feedback: zusammen }, { text: x2, feedback: zusammen }],
      hinweise: BAU_HINWEISE, schritte,
    }
  })
}

/* ---------- 2. Aus dem Satz erklären ---------- */
/** Satz | Wort | richtig | Gegenteil | zwei falsche | Stelle, die hilft | zwei andere Stellen */
const SATZ = [`
Der Brunnen war versiegt. Niemand konnte mehr Wasser holen.|versiegt|ohne Wasser|voll Wasser|frisch gestrichen|sehr alt|Niemand konnte mehr Wasser holen|Der Brunnen;war
Die Suppe war fade. Es fehlte das Salz.|fade|ohne Geschmack|mit viel Geschmack|viel zu heiss|schon verdorben|Es fehlte das Salz|Die Suppe;war
Der Hund war zutraulich. Er kam zu allen Leuten.|zutraulich|ohne Angst vor Menschen|scheu und ängstlich|krank und müde|alt und langsam|Er kam zu allen Leuten|Der Hund;war
Der Keller war finster. Ohne Lampe sah man nichts.|finster|sehr dunkel|sehr hell|sehr feucht|sehr klein|Ohne Lampe sah man nichts|Der Keller;war
Das Messer war stumpf. Es schnitt nicht einmal Butter.|stumpf|nicht scharf|sehr scharf|ganz neu|viel zu lang|Es schnitt nicht einmal Butter|Das Messer;war
Das Kind war trotzig. Es stampfte und sagte immer Nein.|trotzig|wollte nicht gehorchen|war ganz brav|war noch klein|lag krank im Bett|Es stampfte und sagte immer Nein|Das Kind;war
Die Frau war betagt. Sie wurde schon neunzig.|betagt|sehr alt|sehr jung|sehr reich|sehr gross|Sie wurde schon neunzig|Die Frau;war
Der Pfad war morastig. Unsere Schuhe versanken im Schlamm.|morastig|nass und weich|trocken und hart|lang und gerade|voller Blumen|Unsere Schuhe versanken im Schlamm|Der Pfad;war
Die Strasse war belebt. Überall waren Leute unterwegs.|belebt|mit viel Betrieb|ganz leer|frisch geteert|sehr schmal|Überall waren Leute unterwegs|Die Strasse;war belebt
Das Zimmer war karg. Es gab nur ein Bett.|karg|fast leer|voller Möbel|sehr warm|frisch bemalt|Es gab nur ein Bett|Das Zimmer;war
Der Bub war verlegen. Er wurde ganz rot.|verlegen|unsicher|stolz|hungrig|krank|Er wurde ganz rot|Der Bub;war
Der Vater war erzürnt. Er schlug mit der Faust auf den Tisch.|erzürnt|sehr wütend|sehr froh|sehr müde|sehr hungrig|Er schlug mit der Faust auf den Tisch|Der Vater;war
Die Wiese war verdorrt. Seit Wochen fiel kein Regen.|verdorrt|ganz trocken|saftig und grün|frisch gemäht|voller Tiere|Seit Wochen fiel kein Regen|Die Wiese;war
Auf dem See kenterte das Boot. Alle fielen ins Wasser.|kenterte|kippte um|fuhr ruhig weiter|kam im Hafen an|wurde neu bemalt|Alle fielen ins Wasser|Auf dem See;das Boot
Der Zug hielt abrupt. Alle Leute fielen nach vorne.|abrupt|ganz plötzlich|ganz langsam|im Bahnhof|mit Verspätung|Alle Leute fielen nach vorne|Der Zug;hielt
Die Treppe war marode. Zwei Stufen brachen ein.|marode|alt und kaputt|neu und stabil|hoch und steil|breit und hell|Zwei Stufen brachen ein|Die Treppe;war
Das Kleid war schlicht. Es hatte kein einziges Muster.|schlicht|ganz einfach|reich geschmückt|viel zu gross|sehr teuer|Es hatte kein einziges Muster|Das Kleid;war
Der Sack war prall. Nichts passte mehr hinein.|prall|ganz voll|ganz leer|aus Papier|sehr schmutzig|Nichts passte mehr hinein|Der Sack;war
Der Mann war geizig. Er gab niemandem etwas ab.|geizig|wollte nicht teilen|teilte gern|war arm und krank|war gross und stark|Er gab niemandem etwas ab|Der Mann;war
Die Musik verstummte. Nun war es ganz still.|verstummte|hörte auf|wurde lauter|begann von vorne|klang sehr schön|es ganz still|Die Musik;Nun
Der kleine Bach schwoll an. Bald stand die Wiese unter Wasser.|schwoll an|wurde grösser|trocknete aus|wurde wärmer|fror zu|Bald stand die Wiese unter Wasser|Der kleine;Bach
Der Riese war gutmütig. Er tat niemandem etwas.|gutmütig|lieb und friedlich|böse und wild|dumm und langsam|klein und dünn|Er tat niemandem etwas|Der Riese;war
Das Rätsel war knifflig. Wir brauchten eine Stunde dafür.|knifflig|gar nicht leicht|sehr leicht|sehr lustig|schon alt|Wir brauchten eine Stunde dafür|Das Rätsel;war
Der Stoff war robust. Er riss auch nach Jahren nicht.|robust|stark und haltbar|dünn und schwach|bunt und weich|nass und kalt|Er riss auch nach Jahren nicht|Der Stoff;war`, `
Er war so hager, dass man seine Rippen sah.|hager|sehr dünn|sehr dick|sehr stark|sehr müde|man seine Rippen sah|Er;war so
Das Licht war so grell, dass ich die Augen schliessen musste.|grell|sehr hell|sehr schwach|schön bunt|ganz warm|die Augen schliessen musste|Das Licht;war so
Das Paket war so sperrig, dass es nicht durch die Tür passte.|sperrig|gross und unhandlich|klein und handlich|leicht und weich|alt und schmutzig|nicht durch die Tür passte|Das Paket;war so
Das Reh war so scheu, dass es beim kleinsten Geräusch floh.|scheu|sehr ängstlich|gar nicht ängstlich|sehr hungrig|ganz jung|beim kleinsten Geräusch floh|Das Reh;war so
Der Boden war so glitschig, dass alle ausrutschten.|glitschig|nass und glatt|trocken und rau|hart und kalt|weich und warm|alle ausrutschten|Der Boden;war so
Tom war so zerstreut, dass er seine Schuhe vergass.|zerstreut|in Gedanken woanders|ganz bei der Sache|sehr sportlich|frisch geduscht|er seine Schuhe vergass|Tom;war so
Weil der Herd defekt war, blieb das Essen kalt.|defekt|kaputt|ganz in Ordnung|sehr heiss|frisch geputzt|blieb das Essen kalt|Weil;der Herd
Weil Sara so flink ist, holt niemand sie ein.|flink|sehr schnell|sehr langsam|sehr klug|sehr klein|holt niemand sie ein|Weil;Sara
Das Brett war so morsch, dass es unter meinem Fuss zerbrach.|morsch|alt und brüchig|neu und hart|glatt und sauber|lang und breit|unter meinem Fuss zerbrach|Das Brett;war so
Die Schlange ist harmlos, darum darf man sie streicheln.|harmlos|nicht gefährlich|sehr gefährlich|sehr selten|ganz lang|darf man sie streicheln|Die Schlange;ist
Der Vortrag war so öde, dass viele gähnten.|öde|sehr langweilig|sehr spannend|sehr laut|sehr kurz|viele gähnten|Der Vortrag;war so
Opa ist so rüstig, dass er noch jeden Tag wandert.|rüstig|gesund und kräftig|schwach und krank|streng und laut|klug und reich|er noch jeden Tag wandert|Opa;ist so
Die Aufgabe war so simpel, dass alle sie sofort lösten.|simpel|sehr leicht|sehr schwierig|sehr lang|sehr lustig|alle sie sofort lösten|Die Aufgabe;war so
Das Wasser war so trüb, dass man den Grund nicht sah.|trüb|gar nicht klar|ganz klar|sehr kalt|sehr salzig|man den Grund nicht sah|Das Wasser;war so
Eva war so pingelig, dass sie jedes Staubkorn wegwischte.|pingelig|viel zu genau|sehr unordentlich|sehr mutig|sehr durstig|jedes Staubkorn wegwischte|Eva;war so
Der Wind war so eisig, dass uns die Finger wehtaten.|eisig|sehr kalt|angenehm warm|ganz leise|voller Staub|uns die Finger wehtaten|Der Wind;war so
Das Seil war so straff, dass man darauf gehen konnte.|straff|fest gespannt|ganz locker|sehr kurz|frisch gewaschen|darauf gehen konnte|Das Seil;war so
Weil der Vorrat knapp war, bekam jeder nur ein Stück Brot.|knapp|sehr klein|sehr gross|gut versteckt|schön verpackt|jeder nur ein Stück Brot|Weil;der Vorrat
Die Katze war so träge, dass sie den ganzen Tag liegen blieb.|träge|faul und langsam|wach und schnell|jung und verspielt|klein und dünn|den ganzen Tag liegen blieb|Die Katze;war so
Der Film war so rührend, dass viele weinten.|rührend|ging allen ans Herz|liess alle kalt|war sehr lustig|dauerte sehr lange|viele weinten|Der Film;war so
Die Kiste war so wuchtig, dass vier Männer sie tragen mussten.|wuchtig|gross und schwer|klein und leicht|alt und leer|bunt und schön|vier Männer sie tragen mussten|Die Kiste;war so
Weil er so gesellig ist, lädt er ständig Freunde ein.|gesellig|gern mit anderen zusammen|am liebsten allein|immer sehr müde|sehr gut in Mathe|lädt er ständig Freunde ein|Weil;ist
Das Haus war so baufällig, dass niemand hineindurfte.|baufällig|alt und einsturzgefährdet|neu und sicher|gross und teuer|schön und hell|niemand hineindurfte|Das Haus;war so
Die Luft war so stickig, dass wir alle Fenster öffneten.|stickig|warm und verbraucht|frisch und kühl|voller Vögel|sehr laut|wir alle Fenster öffneten|Die Luft;war so`]
/** Anfang / wer / Hilfe (mit «<»: die Hilfe steht als eigener Satz zuerst) | Wort | richtig | Gegenteil | zwei falsche | Frage nach einer falschen Stelle */
const STELLE = `
<Lea schlief sofort ein/Nach dem langen Marsch/war sie|erschöpft|sehr müde|sehr wach|sehr stolz|sehr hungrig|Was macht Lea danach?
Am Morgen/war Ben/sprach mit niemandem|mürrisch|schlecht gelaunt|gut gelaunt|viel zu früh|frisch geduscht|Wie benimmt sich Ben?
<Der Gast gab viel Trinkgeld/Im Restaurant/war er|spendabel|grosszügig|geizig|sehr hungrig|unfreundlich|Was tut der Gast?
Auf der Bühne/war Nora/ihre Hände zitterten|nervös|aufgeregt|ganz ruhig|gelangweilt|schön angezogen|Was sieht man bei Nora?
<Die Kleider hatten viele Löcher/Nach so vielen Jahren/waren sie|zerschlissen|alt und abgenutzt|neu und schön|sauber gefaltet|viel zu gross|Wie sehen die Kleider aus?
Im Unterricht/ist Sara/meldet sich immer zuerst|eifrig|mit viel Einsatz dabei|ohne Lust dabei|meistens zu spät|oft sehr müde|Was macht Sara?
<Mein Bruder schreit bei jeder Niederlage/Beim Spielen/ist er|jähzornig|sehr schnell wütend|immer ruhig|sehr geschickt|sehr langsam|Was macht der Bruder?
In der Höhle/war es/ich bekam Gänsehaut|schaurig|unheimlich|gemütlich|sehr sauber|sehr eng|Was geschah mit mir?
<Die Lampe kostete nur einen Franken/Auf dem Markt/war sie|spottbillig|sehr günstig|sehr teuer|sehr schwer|ganz neu|Was steht über den Preis?
Nach dem Streit/war Elif/wollte alles wiedergutmachen|reumütig|es tat ihr leid|es war ihr egal|es war ihr zu laut|es war ihr zu kalt|Was wollte Elif?
<Alle fragen die Ärztin um Rat/Im Dorf/ist sie|angesehen|von allen geachtet|bei niemandem beliebt|noch sehr jung|oft krank|Was machen die Leute?
Beim Essen/ist Luca/lässt fast alles stehen|wählerisch|mag nur weniges|mag einfach alles|isst sehr schnell|kocht gern selbst|Was macht Luca?
<Alle blieben hungrig/Im Lager/war der Proviant|aufgebraucht|nichts mehr übrig|noch viel übrig|gut verpackt|frisch gekocht|Wie ging es allen?
In der Küche/war Onkel Max/liess drei Teller fallen|tollpatschig|ungeschickt|sehr geschickt|sehr traurig|ganz leise|Was geschah mit den Tellern?
<Man erkannte kaum noch Farben/Im Museum/war das Gemälde|verblasst|fast ohne Farbe|kräftig und bunt|riesig gross|sehr teuer|Was sah man noch?
Am Telefon/war die Frau/sagte nur zwei Wörter|wortkarg|redete wenig|redete viel|lachte laut|war weit weg|Wie viel sagte die Frau?
<Omar erzählt es niemandem/Bei einem Geheimnis/ist er|verschwiegen|sagt nichts weiter|erzählt alles herum|hat es vergessen|hat Angst davor|Was macht Omar?
Im Garten/waren die Äpfel/schmeckten wie Zitronen|säuerlich|gar nicht süss|sehr süss|ganz weich|voller Würmer|Wie schmeckten die Äpfel?
<Jana schaut immer zweimal/Auf dem Schulweg/ist sie|achtsam|passt gut auf|passt nie auf|ist immer zu spät|geht nicht gern|Was macht Jana?
Im Zelt/waren die Decken/fühlten sich nass an|klamm|feucht und kalt|trocken und warm|neu und sauber|bunt und dünn|Wie fühlten sich die Decken an?
<Opa konnte kaum aufstehen/Im Spital/war er|geschwächt|ohne viel Kraft|voller Kraft|sehr verärgert|gut angezogen|Was konnte Opa kaum?
Im Spiel/war Finn/gab nie auf|hartnäckig|mit starkem Willen|schnell entmutigt|sehr unfair|oft verletzt|Was tat Finn nie?
<Kein Auto kam vorwärts/In der Stadt/war der Verkehr|lahmgelegt|ganz blockiert|schnell und flüssig|leise und sauber|nur für Velos erlaubt|Was geschah mit den Autos?
Auf dem Foto/ist der Mann/trägt einen teuren Anzug|elegant|schön angezogen|schlecht angezogen|schon sehr alt|weit weg|Was sieht man am Mann?`
const SATZ_HINWEISE: Roh['hinweise'] = ['Du musst das Wort nicht kennen. Der Satz hilft dir.', 'Decke das Wort zu. Welches andere Wort würde dort passen?', 'Ein Beispiel mit anderen Wörtern: «Der Weg war so schmal, dass nur eine Person Platz hatte.» Also bedeutet «schmal»: nicht breit.']
function satzSchritte(satz: string, wort: string, hilfe: string, zwei: string[], r: string, falsch: string[], tipp: string): Roh['schritte'] {
  const decke = (an: boolean): ErkBild => ({ art: 'decke', satz, wort, hilfe, neu: an ? r : '' })
  return () => [
    wahlKarte('Die Stelle, die hilft', `«${gross(wort)}» ist zugedeckt. Welche Stelle verrät dir am meisten?`, decke(false), [hilfe, ...zwei].sort(), hilfe, tipp, 'Diese Stelle hilft dir.'),
    wahlKarte('Die Bedeutung', `Was passt zu «${hilfe}»?`, decke(true), [r, ...falsch].sort(), r, 'Setze jede Bedeutung an die Stelle des Wortes. Passt der Satz dann zusammen?', `«${gross(wort)}» bedeutet: ${r}.`),
  ]
}
function ausSatz(s: Schwierigkeit): Roh[] {
  if (s === 3) return zeilen(STELLE).map((z): Roh => {
    const [st, wort, r, g, x1, x2, frag] = z.split('|'), zuerst = st.startsWith('<'), [vorne, wer, hilfe] = zuerst ? [...st.slice(1).split('/').slice(1), st.slice(1).split('/')[0]] : st.split('/')
    const teile = zuerst ? [`${hilfe}.`, vorne, wer, `${wort}.`] : [vorne, wer, wort, `und ${hilfe}.`], satz = teile.join(' ')
    return {
      art: 'b3', frage: `Welche Stelle verrät dir am meisten, was «${wort}» bedeutet? Tippe sie an. Wähle dann die Bedeutung.`, weg: `«${gross(hilfe)}» verrät es. «${gross(wort)}» bedeutet: ${r}.`,
      spiel: { art: 'sStelle', teile, wort: zuerst ? 3 : 2, richtig: zuerst ? 0 : 3, wahl: vierte([r, g, x1, x2], wort), gut: r, tippStelle: `Diese Stelle verrät noch nicht genau, was «${wort}» bedeutet. ${frag}`, tippWahl: `Die Stelle stimmt. Welche Bedeutung passt zu «${hilfe}»?` },
      hinweise: SATZ_HINWEISE, schritte: satzSchritte(satz, wort, hilfe, [vorne, wer], r, [g, x1], frag),
    }
  })
  return zeilen(SATZ[s - 1]).map((z): Roh => {
    const [satz, wort, r, g, x1, x2, hilfe, zwei] = z.split('|'), falsch = `Davon sagt der Satz nichts. Achte auf «${hilfe}».`
    return {
      art: `b${s}`, frage: `«${satz}» Was bedeutet «${wort}»?`, weg: `«${gross(wort)}» bedeutet: ${r}.`,
      wahl: [{ text: r, feedback: '' }, { text: g, feedback: `Das wäre das Gegenteil. Achte auf «${hilfe}».` }, { text: x1, feedback: falsch }, { text: x2, feedback: falsch }],
      hinweise: SATZ_HINWEISE, schritte: satzSchritte(satz, wort, hilfe, zwei.split(';'), r, [g, x1], 'Welche Stelle erzählt, was man sieht oder was geschieht?'),
    }
  })
}
/** Die richtige Bedeutung steht nicht immer am gleichen Platz */
function vierte(l: string[], wort: string): string[] { const n = wort.length % 4; return [...l.slice(1, 1 + n), l[0], ...l.slice(1 + n)] }

/* ---------- 3. Fremdwort und deutsches Wort ---------- */
/** Fremdwort | deutsch | klingt ähnlich | zwei falsche | Satz mit Lücke | worum es geht */
const FREMD1 = `
Distanz|Abstand|Tanz|Eile|Dienst|Halte mit dem Velo mehr □ zum Auto.|wie weit weg etwas ist
Resultat|Ergebnis|Rest|Anfang|Regel|Das □ der Rechnung ist zwölf.|was am Schluss herauskommt
Details|Einzelheiten|Teller|Fehler|Farben|Erzähle mir alle □ der Geschichte.|etwas ganz genau erzählen
Konflikt|Streit|Konfitüre|Vertrag|Sieg|Der □ zwischen den Nachbarn dauert schon lange.|sich nicht einig sein
Chance|Möglichkeit|Schanze|Strafe|Frage|Das ist deine letzte □, das Spiel zu gewinnen.|etwas noch schaffen können
Energie|Kraft|Allergie|Ruhe|Luft|Nach dem Schlafen habe ich wieder viel □.|stark und wach sein
Kontakt|Verbindung|Kontinent|Karte|Koffer|Ich habe noch □ zu meinen Freunden in Rom.|voneinander hören
Dialog|Gespräch|Diamant|Lied|Brief|Im □ stellt Mia ihrem Bruder eine Frage.|miteinander reden
Information|Auskunft|Infektion|Erlaubnis|Einladung|Am Schalter bekommst du jede □ über die Züge.|etwas erfahren
Region|Gegend|Religion|Strasse|Grenze|In dieser □ wächst viel Wein.|wo etwas ist
Signal|Zeichen|Regal|Geschenk|Rennen|Der Schiedsrichter gibt das □ zum Start.|wissen, wann es losgeht
Experiment|Versuch|Experte|Rezept|Unfall|Beim □ im Labor hat es geraucht.|etwas ausprobieren
Talent|Begabung|Tablett|Angst|Zeit|Für Musik hat Lea viel □.|etwas besonders gut können
Präsent|Geschenk|Präsident|Fest|Kuchen|Zum Geburtstag bekommt Opa ein □.|jemandem etwas geben
Passagier|Fahrgast|Papagei|Fahrer|Koffer|Jeder □ braucht ein Billett.|wer mitfährt
Autor|Schriftsteller|Autofahrer|Leser|Lehrer|Der □ hat ein neues Buch geschrieben.|wer Bücher schreibt
Chauffeur|Fahrer|Coiffeur|Kellner|Gärtner|Der □ lenkt den Bus.|wer am Steuer sitzt
Moment|Augenblick|Monat|Morgen|Meter|Warte bitte einen □.|eine ganz kurze Zeit
Respekt|Achtung|Rezept|Mitleid|Hunger|Vor der klugen Lehrerin haben alle □.|jemanden ernst nehmen
Panik|grosse Angst|Picknick|grosse Freude|grosse Müdigkeit|Im dunklen Lift bekam Tom □.|sich sehr fürchten
Instruktion|Anleitung|Instrument|Einladung|Belohnung|Lies zuerst die □ zum Spiel.|wissen, wie etwas geht
Skizze|Zeichnung|Skihütte|Geschichte|Rechnung|Mach zuerst eine einfache □ vom Haus.|etwas aufs Papier bringen
Reserve|Vorrat|Revier|Abfall|Schmuck|Wir haben zehn Flaschen Wasser als □ im Keller.|etwas für später aufbewahren
Duell|Zweikampf|Duett|Festessen|Ausflug|Im □ gewinnt der Ritter mit dem Schwert.|zu zweit gegeneinander antreten`
/** Fremdwort | Satz | Satz mit Lücke | was zählt | falsche Wörter | worum es geht */
const FREMD2 = `
konstant|Die Temperatur bleibt konstant.|Sie bleibt immer □.|gleich,unverändert,gleichbleibend|warm:Es geht nicht darum, wie warm es ist. Ändert sich die Temperatur?;kalt:Es geht nicht darum, wie kalt es ist. Ändert sich die Temperatur?|ob sich etwas ändert
defekt|Der Drucker ist defekt.|Er ist □.|kaputt,beschädigt|neu;leer|ob etwas funktioniert
positiv|Mias Antwort ist positiv.|Mia sagt □.|ja|nein;nichts|was jemand antwortet
negativ|Leos Antwort ist negativ.|Leo sagt □.|nein|ja;nichts|was jemand antwortet
kompliziert|Diese Regel ist kompliziert.|Sie ist nicht einfach, sie ist □.|schwierig,schwer,verzwickt,knifflig|lang;neu;leicht|wie schwer etwas ist
riskant|Der Sprung vom Dach ist riskant.|Er ist □.|gefährlich,gewagt|hoch;lustig;mutig|was dabei passieren kann
modern|Das Haus ist modern.|Es ist nicht alt, es ist □.|neu,neuartig|gross;schön|von wann etwas ist
identisch|Die zwei Bilder sind identisch.|Sie sind genau □.|gleich|ähnlich:Fast. Zwischen den Bildern gibt es aber gar keinen Unterschied.;verschieden|ob es einen Unterschied gibt
minimal|Der Unterschied ist minimal.|Er ist sehr □.|klein,gering,winzig|gross;wichtig|wie gross etwas ist
populär|Die Sängerin ist populär.|Sie ist beim Publikum sehr □.|beliebt,bekannt,berühmt|reich;alt|was die Leute über jemanden denken
spontan|Wir fahren spontan ans Meer.|Wir haben die Reise nicht lange □.|geplant,überlegt,vorbereitet|gemacht;gedauert|ob man etwas vorher plant
separat|Die Sauce kommt separat.|Sie ist nicht auf dem Salat, sie ist □.|getrennt,daneben,extra|warm;fertig|ob etwas zusammen ist
total|Ich bin total müde.|Ich bin □ müde.|ganz,völlig,sehr|nicht;etwas;wenig|wie stark etwas ist
notieren|Ich notiere die Adresse.|Ich □ sie auf.|schreibe|lese;male;schreiben:Fast. Passe das Verb an «ich» an.|was man mit dem Stift macht
diskutieren|Die Klasse diskutiert über die Reise.|Alle □ darüber.|reden,sprechen|lachen;schweigen;denken|was man miteinander macht
akzeptieren|Nora akzeptiert den Vorschlag.|Sie ist damit □.|einverstanden,zufrieden|fertig;unzufrieden|was jemand von einem Vorschlag hält
reduzieren|Der Laden reduziert die Preise.|Die Preise werden □.|kleiner,tiefer,niedriger,günstiger,gesenkt|höher;grösser;teurer|ob etwas steigt oder sinkt
existieren|Dieses Schloss existiert nicht mehr.|Es □ dieses Schloss nicht mehr.|gibt|hat;ist|ob etwas noch da ist
präsentieren|Lea präsentiert ihr Plakat.|Sie □ es der ganzen Klasse.|zeigt,erklärt|schenkt;verkauft;zeigen:Fast. Passe das Verb an «sie» an.|was man vor der Klasse macht
informieren|Die Chefin informiert alle.|Sie □ ihnen, was los ist.|sagt,erklärt,erzählt|fragt;verbietet|ob jemand etwas weitergibt
exakt|Der Zug kommt exakt um acht Uhr.|Er kommt □ um acht Uhr.|genau,pünktlich|etwa;ungefähr;fast|ob es auf die Minute stimmt
permanent|Das Telefon klingelt permanent.|Es klingelt □.|immer,ständig,dauernd,pausenlos|nie;selten;laut|wie oft etwas geschieht
kurios|Die Geschichte ist kurios.|Sie ist □.|seltsam,merkwürdig,komisch,sonderbar,eigenartig,ungewöhnlich|traurig;langweilig;kurz|ob etwas normal ist
rapide|Das Wasser steigt rapide.|Es steigt sehr □.|schnell,rasch|langsam;hoch|wie viel Zeit etwas braucht`
/** Fremdwort | deutsch | Beispiel mit Frage */
const PAARE = zeilen(`
transparent|durchsichtig|Ein transparenter Sack: Was siehst du?
aktuell|von heute|Aktuelle Nachrichten: Von wann sind sie?
anonym|ohne Namen|Ein anonymer Brief: Was fehlt darauf?
flexibel|biegsam|Ein flexibler Stab: Was kannst du damit machen?
stabil|fest|Ein stabiler Stuhl: Wackelt er?
neutral|für niemanden|Ein neutraler Richter: Zu wem hält er?
global|auf der ganzen Welt|Ein globales Problem: Wo gibt es das?
regional|aus der Gegend|Regionales Gemüse: Woher kommt es?
illegal|verboten|Ein illegales Rennen: Was sagt das Gesetz?
parallel|nebeneinander|Parallele Linien: Kreuzen sie sich?
maximal|höchstens|Maximal zehn Franken: Wie viel darfst du ausgeben?
naiv|leichtgläubig|Ein naiver Mensch: Was glaubt er alles?
arrogant|eingebildet|Ein arroganter Mensch: Für wie gut hält er sich?
sensibel|empfindlich|Sensible Haut: Was passiert, wenn die Sonne scheint?
kreativ|voller Ideen|Ein kreatives Kind: Was fällt ihm alles ein?
manuell|von Hand|Manuelle Arbeit: Womit macht man sie?
provisorisch|nur vorläufig|Ein provisorisches Schulhaus: Wie lange bleibt es?
original|echt|Ein originales Gemälde: Ist es eine Kopie?
exotisch|aus fernen Ländern|Exotische Früchte: Wo wachsen sie?
historisch|aus alter Zeit|Ein historisches Haus: Wann hat man es gebaut?
optimal|am besten|Optimales Wetter: Könnte es noch schöner sein?
diskret|unauffällig|Ein diskretes Zeichen: Wer bemerkt es?
loyal|treu|Ein loyaler Freund: Was macht er, wenn es schwierig wird?
mobil|beweglich|Eine mobile Bühne: Bleibt sie immer am gleichen Ort?
vegetarisch|ohne Fleisch|Ein vegetarisches Essen: Was fehlt darin?
optisch|mit den Augen|Ein optisches Signal: Womit bemerkst du es?
akustisch|mit den Ohren|Ein akustisches Signal: Womit bemerkst du es?`).map((z) => { const [fremd, deutsch, frag] = z.split('|'); return { fremd, deutsch, frag } })
const FREMD_HINWEISE: Roh['hinweise'] = ['Wo hast du das Fremdwort schon gehört oder gelesen?', 'Lass dich nicht vom Klang täuschen. Setze das deutsche Wort in einen Satz ein und prüfe, ob er Sinn macht.', 'Ein Beispiel mit anderen Wörtern: «Die Reparatur dauert lange.» Eine Reparatur ist, wenn man etwas flickt.']
function fremdwort(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(FREMD1).map((z, i, alle): Roh => {
    const [w, r, klang, f1, f2, satz, sinn] = z.split('|'), sinne = alle.map((x) => x.split('|')[6]), ganz = satzMit(satz, w)
    return {
      art: 'c1', frage: `Was bedeutet «${w}»?`, weg: `«${w}» bedeutet: ${r}.`,
      wahl: [{ text: r, feedback: '' }, { text: klang, feedback: `Das klingt nur ähnlich. Denke an diesen Satz: «${ganz}»` }, ...[f1, f2].map((x) => ({ text: x, feedback: `Setze es in diesen Satz ein: «${ganz}» Passt es für «${w}»?` }))],
      hinweise: FREMD_HINWEISE,
      schritte: () => [wahlKarte('Ein Satz aus dem Alltag', 'Worum geht es in diesem Satz?', bild('lesen', satz, w), [sinn, ...fremde(sinne, i)].sort(), sinn, 'Lies den ganzen Satz. Was ist dort los?', `Es geht darum: ${sinn}.`),
        wahlKarte('Das deutsche Wort', `Welches Wort passt für «${w}»?`, bild('ersetzen', satz, w, r), [r, klang, f1].sort(), r, 'Setze jedes Wort in den Satz ein.', satzMit(satz, r))],
    }
  })
  if (s === 2) return zeilen(FREMD2).map((z, i, alle): Roh => {
    const [w, davor, satz, gut, falsch, sinn] = z.split('|'), r = gut.split(','), sinne = alle.map((x) => x.split('|')[5]), f = falschTipps(falsch, (x) => `Mit «${x}» stimmt es nicht. Überlege, ${sinn}.`)
    return {
      art: 'c2', frage: `Was bedeutet «${w}»? Schreibe ein deutsches Wort in die Lücke.`, weg: satzMit(satz, r[0]),
      spiel: { art: 'sFall', satz: `${davor}\n${satz}`, grund: [r[0]], ohneGrund: true, richtig: [r[0]], mehr: [r.slice(1)], eigen: [`Überlege, ${sinn}. Ein passendes Wort beginnt mit «${r[0][0]}».`], verb: [tippListe(r, [[w, 'Das ist noch das Fremdwort. Gesucht ist ein deutsches Wort.'], ...f, [ohneUmlaut(r[0]), UMLAUTTIPP]])] },
      hinweise: FREMD_HINWEISE,
      schritte: () => [wahlKarte('Ein Satz aus dem Alltag', 'Was erfährst du in diesem Satz?', { art: 'wende', vorne: davor }, [sinn, ...fremde(sinne, i)].sort(), sinn, `Achte auf das Wort «${w}».`, `Du erfährst, ${sinn}.`),
        wahlKarte('Das deutsche Wort', 'Welches Wort passt in die Lücke?', bild('ersetzen', satz, '?', r[0]), [r[0], f[0][0], f[1][0]].sort(), r[0], f[0][1].startsWith('Mit «') ? 'Setze jedes Wort in den Satz ein.' : f[0][1], satzMit(satz, r[0]))],
    }
  })
  return Array.from({ length: 24 }, (_, i): Roh => {
    const drei = (i ? [i, i + 8, i + 17] : [0, 1, 2]).map((k) => PAARE[k % PAARE.length]), um = [[2, 0, 1], [1, 2, 0], [1, 0, 2], [2, 1, 0]][i % 4]
    return {
      art: 'c3', frage: 'Lege zu jedem Fremdwort die deutsche Bedeutung.', weg: `${drei.map((x) => `«${gross(x.fremd)}» bedeutet: ${x.deutsch}.`).join(' ')}`,
      spiel: { art: 'sKoerbe', koerbe: drei.map((x) => x.fremd), karten: um.map((k) => drei[k].deutsch), richtig: um, tipp: '', fragen: drei.map((x) => x.frag) },
      hinweise: FREMD_HINWEISE,
      schritte: () => drei.map((x, k) => wahlKarte(`Das ${['erste', 'zweite', 'dritte'][k]} Fremdwort`, `Was bedeutet «${x.fremd}»?`, { art: 'wende', vorne: x.frag, hinten: x.deutsch }, drei.map((y) => y.deutsch).sort(), x.deutsch, 'Beantworte die Frage auf der Karte.', `«${gross(x.fremd)}» bedeutet: ${x.deutsch}.`)),
    }
  })
}

/* ---------- 4. Fremdwort einsetzen ---------- */
/** Immer vier Wörter, die ähnlich klingen: Wort | Satz mit Lücke | Umschreibung | Erklärung im Tipp */
const EINSETZEN = [`
Medikament|Gegen das Fieber nehme ich ein □.|etwas, das gesund macht|Ein Medikament nimmt man, wenn man krank ist.
Instrument|Lea spielt ein □, am liebsten Geige.|etwas, womit man Musik macht|Auf einem Instrument spielt man Musik.
Argument|Nenne ein gutes □ für längere Ferien.|ein Grund für eine Meinung|Mit einem Argument begründet man seine Meinung.
Dokument|Der Pass ist ein wichtiges □ für die Reise.|ein wichtiges Papier|Ein Dokument ist ein wichtiges Papier.
Pilot|Der □ landet das Flugzeug.|wer ein Flugzeug fliegt|Ein Pilot arbeitet im Flugzeug.
Pirat|Der □ überfällt auf dem Meer die Schiffe.|wer Schiffe ausraubt|Ein Pirat raubt Schiffe aus.
Patient|Der □ liegt im Spital und wird gesund.|wer krank ist und behandelt wird|Ein Patient ist krank und wird behandelt.
Polizist|Der □ verhaftet den Dieb.|wer für die Polizei arbeitet|Ein Polizist arbeitet bei der Polizei.
Operation|Nach der □ hat Opa eine Narbe am Knie.|wenn ein Arzt im Körper etwas flickt|Eine Operation macht der Arzt im Spital.
Portion|Ich möchte noch eine □ Spaghetti.|so viel, wie man auf einmal isst|Eine Portion ist eine Menge zum Essen.
Station|An der nächsten □ steigen wir aus.|wo Bus oder Bahn anhalten|An einer Station hält der Bus oder die Bahn.
Tradition|An Weihnachten singen wir immer, das ist bei uns eine alte □.|was man seit langer Zeit so macht|Eine Tradition macht man seit langer Zeit immer wieder.
Allergie|Wegen ihrer □ darf Mia keine Nüsse essen.|wenn der Körper etwas nicht verträgt|Bei einer Allergie verträgt der Körper etwas nicht.
Batterie|Die Uhr steht still, sie braucht eine neue □.|was einem kleinen Gerät Strom gibt|Eine Batterie gibt einem kleinen Gerät Strom.
Fantasie|Wer Märchen erfindet, braucht viel □.|sich etwas ausdenken können|Mit Fantasie denkt man sich etwas aus.
Kopie|Das Blatt ist verloren, zum Glück habe ich eine □ davon.|etwas, das genau gleich aussieht|Eine Kopie sieht genau gleich aus wie das Original.
Motor|Unter der Haube vom Auto brummt der □.|was ein Fahrzeug antreibt|Ein Motor treibt ein Fahrzeug an.
Direktor|Der □ des Zirkus begrüsst die Gäste.|wer der Chef ist|Ein Direktor ist der Chef.
Traktor|Der Bauer zieht den Anhänger mit dem □.|ein Fahrzeug für das Feld|Ein Traktor fährt auf dem Feld.
Ventilator|Im heissen Sommer macht uns der □ Wind.|ein Gerät, das die Luft bewegt|Ein Ventilator bewegt die Luft.
Tablett|Der Kellner trägt die Gläser auf dem □.|ein Brett zum Tragen von Geschirr|Auf einem Tablett trägt man Geschirr.
Ballett|Emma tanzt im □ auf den Zehenspitzen.|ein besonderer Tanz auf der Bühne|Ballett ist ein Tanz.
Skelett|Im Biologiezimmer steht ein □ aus Knochen.|alle Knochen zusammen|Ein Skelett besteht aus Knochen.
Billett|Im Zug zeige ich mein □.|was man zum Mitfahren kauft|Ein Billett kauft man, damit man mitfahren darf.`, `
Diagnose|Die Ärztin untersucht mich und stellt eine □.|was für eine Krankheit es ist|Bei einer Diagnose sagt die Ärztin, welche Krankheit man hat.
Diagonale|Zeichne im Quadrat eine □ von Ecke zu Ecke.|eine schräge Linie|Eine Diagonale ist eine schräge Linie in einem Viereck.
Dialog|Die zwei Schauspieler sprechen einen □.|ein Gespräch zu zweit|Ein Dialog ist ein Gespräch zu zweit.
Diagramm|Das □ zeigt mit Balken, wie viel es geregnet hat.|eine Zeichnung zu Zahlen|Ein Diagramm zeigt Zahlen als Zeichnung.
Konferenz|Die Lehrpersonen treffen sich zu einer □.|eine wichtige Sitzung|Eine Konferenz ist eine Sitzung.
Konkurrenz|Zwei Bäckereien im Dorf machen einander □.|wenn beide die besseren sein wollen|Bei Konkurrenz will jeder besser sein als der andere.
Konsequenz|Wer andere plagt, muss mit einer □ rechnen.|was nachher daraus folgt|Eine Konsequenz ist, was nachher daraus folgt.
Kondition|Für den langen Lauf braucht man eine gute □.|lange durchhalten können|Wer Kondition hat, kann lange rennen.
Reportage|Im Radio hören wir eine □ über das Leben auf der Alp.|ein genauer Bericht|Eine Reportage ist ein Bericht.
Reklamation|Die neue Hose hat ein Loch, darum macht Papa im Laden eine □.|wenn man sich beschwert|Bei einer Reklamation beschwert man sich.
Reklame|An der Hauswand hängt eine grosse □ für Schokolade.|Werbung, damit man etwas kauft|Eine Reklame ist Werbung.
Revanche|Wir haben verloren und wollen gegen das gleiche Team eine □.|noch einmal gegeneinander spielen|Bei einer Revanche spielt man noch einmal gegeneinander.
Expedition|Auf der □ zum Südpol erfrieren den Forschern fast die Füsse.|eine lange Reise, um etwas zu erforschen|Auf einer Expedition erforscht man ein fernes Gebiet.
Explosion|Nach der □ lagen überall Scherben.|wenn etwas mit einem Knall zerplatzt|Bei einer Explosion knallt es laut.
Exkursion|Mit der Klasse machen wir eine □ ins Museum.|ein Ausflug, bei dem man etwas lernt|Eine Exkursion ist ein Ausflug mit der Klasse.
Expertin|Eine □ für Vögel beantwortet unsere Fragen.|wer sehr viel über etwas weiss|Eine Expertin weiss sehr viel über etwas.
Architekt|Der □ zeichnet den Plan für das neue Haus.|wer Häuser plant|Ein Architekt plant Häuser.
Archäologe|Der □ gräbt ganz alte Mauern aus.|wer nach alten Dingen gräbt|Ein Archäologe sucht nach Dingen aus alter Zeit.
Astronaut|Der □ fliegt zum Mond.|wer ins Weltall reist|Ein Astronaut fliegt ins Weltall.
Assistent|Der □ reicht der Zahnärztin die Zange.|wer jemandem bei der Arbeit hilft|Ein Assistent hilft jemandem bei der Arbeit.
Protokoll|Ida schreibt in der Sitzung alles Wichtige auf, sie führt das □.|was man in einer Sitzung aufschreibt|Im Protokoll steht, was man in der Sitzung besprochen hat.
Projekt|Unsere Gruppe arbeitet vier Wochen an einem □ über Bienen.|eine grössere Arbeit zu einem Thema|An einem Projekt arbeitet man längere Zeit.
Programm|Im □ steht, um welche Zeit der Film läuft.|was wann stattfindet|Ein Programm sagt, was wann stattfindet.
Produkt|Käse ist ein □ aus Milch.|etwas, das man hergestellt hat|Ein Produkt hat jemand hergestellt.`, `
Thermometer|Das □ zeigt 39 Grad.|ein Gerät, das die Wärme misst|Mit einem Thermometer misst man, wie warm es ist.
Rezept|Der Arzt schreibt ein □.|ein Zettel für die Apotheke|Mit einem Rezept bekommt man in der Apotheke das Medikament.
Kilometer|Bis nach Hause ist es noch ein □.|tausend Meter|Mit Kilometern misst man einen Weg.
Respekt|Vor dem grossen Hund habe ich □.|Achtung und Vorsicht|Respekt hat man vor jemandem.
Klima|In der Wüste ist das □ heiss und trocken.|wie das Wetter meistens ist|Das Klima sagt, wie das Wetter meistens ist.
Krise|Viele Firmen schliessen, das Land steckt in einer □.|eine sehr schwierige Zeit|Eine Krise ist eine sehr schwierige Zeit.
Klinik|Nach dem Unfall liegt Tim in einer □.|ein Spital|In einer Klinik behandelt man Kranke.
Kritik|Nach dem Vortrag bekam ich Lob und auch □.|wenn jemand sagt, was nicht gut war|Bei Kritik sagt jemand, was nicht gut war.
Kompass|Die Nadel im □ zeigt nach Norden.|ein Gerät, das die Himmelsrichtung zeigt|Ein Kompass zeigt die Himmelsrichtung.
Kompost|Die Rüstabfälle kommen auf den □.|wo aus Abfall neue Erde wird|Auf dem Kompost wird aus Abfall neue Erde.
Kompromiss|Beide geben etwas nach, so finden wir einen □.|eine Lösung, bei der alle nachgeben|Bei einem Kompromiss geben beide etwas nach.
Komponist|Der □ hat ein neues Lied geschrieben.|wer Musik erfindet|Ein Komponist erfindet Musik.
Symbol|Das Herz ist ein □ für die Liebe.|ein Zeichen, das für etwas steht|Ein Symbol ist ein Zeichen, das für etwas steht.
System|Die Bücher sind nach einem klaren □ geordnet.|eine feste Ordnung|Ein System ist eine feste Ordnung.
Symptom|Husten ist oft das erste □ einer Grippe.|woran man eine Krankheit merkt|An einem Symptom merkt man, dass man krank ist.
Sinfonie|Das Orchester spielt eine □ von Mozart.|ein langes Musikstück|Eine Sinfonie ist ein langes Musikstück.
Kandidat|Der □ hofft, dass alle ihn wählen.|wer gewählt werden will|Ein Kandidat will gewählt werden.
Kanal|Das Schiff fährt durch den □.|ein Wasserweg, den Menschen gebaut haben|Ein Kanal ist ein gebauter Wasserweg.
Kanton|Zürich ist ein □ der Schweiz.|ein Teil der Schweiz|Die Schweiz besteht aus 26 Kantonen.
Karton|Die neuen Schuhe sind in einem □ verpackt.|eine Schachtel aus dickem Papier|Ein Karton ist eine Schachtel.
Inserat|In der Zeitung steht ein □ für ein altes Sofa.|eine Anzeige, mit der man etwas verkauft|Mit einem Inserat verkauft oder sucht man etwas.
Insekt|Die Biene ist ein □ mit sechs Beinen.|ein kleines Tier mit sechs Beinen|Ein Insekt ist ein kleines Tier.
Internat|Nina geht nur am Wochenende heim, sonst schläft sie im □.|eine Schule, in der man auch wohnt|In einem Internat geht man zur Schule und wohnt auch dort.
Interview|Die Reporterin führt ein □ mit dem Sieger.|ein Gespräch mit vielen Fragen|Bei einem Interview stellt jemand Fragen.`]
const EINSETZ_HINWEISE: Roh['hinweise'] = ['Worum geht es im Satz? Suche ein Wort, das es dir zeigt.', 'Achte nicht auf den Klang. Überlege bei jedem Fremdwort, was es bedeutet.', 'Ein Beispiel mit anderen Wörtern: Im Zirkus zeigt der Artist Kunststücke. Der Artikel steht in der Zeitung.']
function einsetzen(s: Schwierigkeit): Roh[] {
  const alle = zeilen(EINSETZEN[s - 1]).map((z) => { const [w, satz, sinn, erklaert] = z.split('|'); return { w, satz, sinn, erklaert } }), gruppe = (i: number) => alle.slice(i - (i % 4), i - (i % 4) + 4)
  if (s < 3) return alle.map((x, i): Roh => {
    const falsch = gruppe(i).filter((y) => y !== x)
    return {
      art: `d${s}`, frage: `«${punkte(x.satz)}» Welches Fremdwort passt?`, weg: satzMit(x.satz, x.w),
      wahl: [{ text: x.w, feedback: '' }, ...falsch.map((y) => ({ text: y.w, feedback: y.erklaert }))], hinweise: EINSETZ_HINWEISE,
      schritte: () => [wahlKarte('Was ist gemeint?', 'Was fehlt in diesem Satz? Suche es zuerst auf Deutsch.', { art: 'wende', vorne: punkte(x.satz) }, [x.sinn, falsch[0].sinn, falsch[1].sinn].sort(), x.sinn, 'Lies den Satz und denke dir etwas in die Lücke.', `Gemeint ist: ${x.sinn}.`),
        wahlKarte('Das Fremdwort', `Gesucht ist: ${x.sinn}. Welches Fremdwort passt?`, bild('ersetzen', x.satz, '?', x.w), [x.w, falsch[0].w, falsch[1].w].sort(), x.w, 'Was bedeuten die anderen zwei Wörter?', satzMit(x.satz, x.w))],
    }
  })
  /* Schwer: zwei Sätze aus der gleichen Gruppe, alle vier Wörter liegen als Karten da */
  return alle.map((_, i): Roh => {
    const g = gruppe(i), zwei = [[0, 1], [2, 3], [2, 0], [3, 1]][i % 4].map((k) => g[k]), um = [[1, 3, 0, 2], [2, 0, 3, 1], [3, 0, 2, 1], [0, 2, 1, 3]][(i + Math.floor(i / 4)) % 4], karten = um.map((k) => g[k])
    return {
      art: 'd3', frage: 'Setze die Fremdwörter ein. Zwei Karten bleiben übrig.', weg: zwei.map((x) => satzMit(x.satz, x.w)).join(' '),
      spiel: { art: 'sPlan', satz: zwei.map((x) => x.satz).join('\n'), plan: [0, 0], karten: karten.map((x) => x.w), arten: [0, 0, 0, 0], loesungen: [zwei.map((x) => karten.indexOf(x))], fallen: karten.map((x) => (zwei.includes(x) ? '' : `${x.erklaert} Das passt hier nicht.`)), feldTipps: zwei.map((x, k) => `Prüfe den ${k ? 'zweiten' : 'ersten'} Satz. Gemeint ist: ${x.sinn}.`) },
      hinweise: EINSETZ_HINWEISE,
      schritte: () => zwei.map((x, k) => wahlKarte(`Der ${k ? 'zweite' : 'erste'} Satz`, `Gesucht ist: ${x.sinn}. Welches Fremdwort passt?`, bild('ersetzen', x.satz, '?', x.w), karten.map((y) => y.w), x.w, 'Was bedeuten die anderen Wörter?', satzMit(x.satz, x.w))),
    }
  })
}

export const ERZEUGER7: Record<string, (s: Schwierigkeit) => Roh[]> = { 'wortschatz7-bausteine': bausteine, 'wortschatz7-satz': ausSatz, 'wortschatz7-fremdwort': fremdwort, 'wortschatz7-einsetzen': einsetzen }
export const NAMEN7: Record<string, string> = { 'wortschatz7-bausteine': 'Aus den Bausteinen erklären', 'wortschatz7-satz': 'Aus dem Satz erklären', 'wortschatz7-fremdwort': 'Fremdwort und deutsches Wort', 'wortschatz7-einsetzen': 'Fremdwort einsetzen' }
