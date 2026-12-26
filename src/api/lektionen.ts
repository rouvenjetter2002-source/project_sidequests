/*
  Lektionen (Modus «Lernen»): ein geführter Weg durch die Lernziele eines Themas.
  Eine Lektion ist nur eine Liste von Seiten. Die Lehrperson baut später im Editor genau diese Liste.
  Thema «Terme und Variablen», 1. Sek: vier Lektionen mit den zehn Lernzielen aus lernziele.ts.
  Jede Lektion hat drei Niveaus (leicht, mittel, schwer). Das Kind wählt selbst.
  Nicht alle Niveaus machen alle Lernziele. Welche Seiten ein Kind sieht (Check-In, Grundlagen, Üben, Lernkontrolle),
  die Inhalte der Seiten werden pro Lernziel mit der Lehrperson geplant.
*/
import type { Lektion, LektionLauf, LektionNiveau, Niveau } from './types'

/** Ein Niveau: seine Lernziele. */
const niveau = (lernziele: string[]): LektionNiveau => ({ lernziele })

const lektion = (id: string, name: string, beschreibung: string, ziele: Record<Niveau, string[]>, klasse: Lektion['klasse'] = '1. Sek'): Lektion => ({
  id,
  fachId: 'mathe',
  themaId: 'm6',
  klasse,
  name,
  beschreibung,
  lernziele: [...new Set([...ziele.leicht, ...ziele.mittel, ...ziele.schwer])],
  niveaus: { leicht: niveau(ziele.leicht), mittel: niveau(ziele.mittel), schwer: niveau(ziele.schwer) },
})

const [weiter, term, x, gleichmaessig, quadratisch, quadratTerm, zusatzreihen, strecken, summen, klammern, rechteck, teilbarkeit] = [
  'tv-1-1', 'tv-3-2', 'tv-2-4', 'tv-6-8', 'tv-6-1', 'tv-6-6', 'tv-6-7',
  'tv-4-3', 'tv-4-2', 'tv-5-1', 'tv-5-2', 'tv-7-1',
]

export const LEKTIONEN: Lektion[] = [
  lektion('m6-1-figurenfolgen-terme', 'Muster und Terme', 'Du baust Hölzchenreihen weiter, findest die Regel dahinter und schreibst sie als Term.', {
    leicht: [weiter, term],
    mittel: [weiter, term, x],
    schwer: [weiter, term, x],
  }),
  lektion('m6-2-wachsende-muster', 'Quadratische Muster', 'Du baust Quadrate aus Plättchen weiter, findest den Term dazu und unterscheidest lineares und quadratisches Wachstum.', {
    leicht: [quadratisch, quadratTerm, gleichmaessig],
    mittel: [quadratisch, quadratTerm, gleichmaessig, zusatzreihen],
    schwer: [quadratisch, quadratTerm, gleichmaessig, zusatzreihen],
  }),
  lektion('m6-5-terme-alltag', 'Terme im Alltag', 'Du schreibst Preise und andere Situationen aus dem Alltag als Term und rechnest damit.', {
    leicht: ['tv-3-6', 'tv-3-7', 'tv-3-8'],
    mittel: ['tv-3-6', 'tv-3-7', 'tv-3-8', 'tv-3-9'],
    schwer: ['tv-3-6', 'tv-3-7', 'tv-3-8', 'tv-3-9'],
  }),
  lektion('m6-3-summen-klammern', 'Terme umformen', 'Du beschreibst Längen mit Termen, prüfst, ob zwei Terme gleich sind, fasst zusammen und löst Klammern auf.', {
    leicht: [strecken, 'tv-4-1', summen],
    mittel: [strecken, 'tv-4-1', summen, klammern],
    schwer: [strecken, 'tv-4-1', summen, klammern],
  }),
  lektion('m6-6-rechtecke-zahlentricks', 'Rechtecke und Zahlentricks', 'Du schreibst Flächen als Term und erklärst mit Termen, warum Zahlentricks funktionieren.', {
    leicht: ['tv-5-6', 'tv-5-2', 'tv-7-7'],
    mittel: ['tv-5-6', 'tv-5-2', 'tv-7-7', 'tv-7-1'],
    schwer: ['tv-5-6', 'tv-5-2', 'tv-7-7', 'tv-7-1'],
  }),
  /* ---------- 2. Sek ---------- */
  { ...lektion('m6-7-folgen-darstellen', 'Folgen darstellen', 'Du zeigst eine Folge als Tabelle, Term und Graph und wechselst von einer Darstellung zur anderen.', {
    leicht: ['tv-1-3', 'tv-3-1', 'tv-3-4'],
    mittel: ['tv-1-3', 'tv-3-1', 'tv-3-3', 'tv-3-4'],
    schwer: ['tv-1-3', 'tv-3-1', 'tv-3-3', 'tv-3-4'],
  }, '2. Sek') },
  { ...lektion('m6-8-besondere-folgen', 'Besondere Folgen', 'Du untersuchst Folgen, bei denen nicht immer gleich viel dazukommt, zum Beispiel die Fibonacci-Folge.', {
    leicht: ['tv-6-5-fibonacci', 'tv-6-5-treppen', 'tv-6-5-regeln'],
    mittel: ['tv-6-5-fibonacci', 'tv-6-5-treppen', 'tv-6-5-regeln', 'tv-7-3'],
    schwer: ['tv-6-5-fibonacci', 'tv-6-5-treppen', 'tv-6-5-regeln', 'tv-7-3'],
  }, '2. Sek') },
  { ...lektion('m6-9-mehrere-buchstaben', 'Terme mit mehreren Buchstaben', 'Du rechnest Terme in der richtigen Reihenfolge aus und lernst Terme mit zwei Buchstaben kennen.', {
    leicht: ['tv-5-3', 'tv-7-2-einsetzen', 'tv-7-2-zusammen'],
    mittel: ['tv-5-3', 'tv-7-2-einsetzen', 'tv-7-2-zusammen', 'tv-7-2-klammer'],
    schwer: ['tv-5-3', 'tv-7-2-einsetzen', 'tv-7-2-zusammen', 'tv-7-2-klammer'],
  }, '2. Sek') },
  { ...lektion('m6-10-flaechen-volumen', 'Flächen und Volumen', 'Du beschreibst Figuren und Körper aus mehreren Teilen mit einem Term.', {
    leicht: ['tv-5-4-umfang', 'tv-5-4-flaeche', 'tv-5-4-raum'],
    mittel: ['tv-5-4-umfang', 'tv-5-4-flaeche', 'tv-5-4-raum', 'tv-6-4-schraeg'],
    schwer: ['tv-5-4-umfang', 'tv-5-4-flaeche', 'tv-5-4-raum', 'tv-6-4-schraeg'],
  }, '2. Sek') },
  { ...lektion('m6-11-klammern-formeln', 'Klammern und binomische Formeln', 'Du ziehst Zahlen aus einem Term heraus und lernst Klammern geschickt zu nutzen.', {
    leicht: ['tv-6-3', 'tv-6-2-klammern', 'tv-6-2-quadrat'],
    mittel: ['tv-6-3', 'tv-6-2-klammern', 'tv-6-2-quadrat', 'tv-6-2-formeln'],
    schwer: ['tv-6-3', 'tv-6-2-klammern', 'tv-6-2-quadrat', 'tv-6-2-formeln'],
  }, '2. Sek') },
  /* ---------- 3. Sek ---------- */
  lektion('m6-12-potenzen', 'Potenzen in Termen', 'Du rechnest mit Potenzen, in denen ein Buchstabe steht, und findest die Regeln dafür selbst.', {
    leicht: ['tv-7-5-hochzahl', 'tv-7-5-mal', 'tv-7-5-hoch'],
    mittel: ['tv-7-5-hochzahl', 'tv-7-5-mal', 'tv-7-5-hoch', 'tv-7-5-teilen'],
    schwer: ['tv-7-5-hochzahl', 'tv-7-5-mal', 'tv-7-5-hoch', 'tv-7-5-teilen'],
  }, '3. Sek'),
  lektion('m6-13-brueche', 'Terme mit Brüchen', 'Du rechnest mit Termen, in denen ein Bruchstrich steht, und lernst sie zu kürzen und zusammenzufassen.', {
    leicht: ['tv-7-4-einsetzen', 'tv-7-4-kuerzen', 'tv-7-4-zusammen'],
    mittel: ['tv-7-4-einsetzen', 'tv-7-4-kuerzen', 'tv-7-4-zusammen', 'tv-7-4-nenner'],
    schwer: ['tv-7-4-einsetzen', 'tv-7-4-kuerzen', 'tv-7-4-zusammen', 'tv-7-4-nenner'],
  }, '3. Sek'),
  lektion('m6-14-formeln-umstellen', 'Formeln umstellen', 'Du liest Formeln, setzt Zahlen ein und stellst sie so um, dass der gesuchte Buchstabe allein steht.', {
    leicht: ['tv-5-5', 'tv-7-6-plusminus', 'tv-7-6-maldurch'],
    mittel: ['tv-5-5', 'tv-7-6-plusminus', 'tv-7-6-maldurch', 'tv-7-6-schritte'],
    schwer: ['tv-5-5', 'tv-7-6-plusminus', 'tv-7-6-maldurch', 'tv-7-6-schritte'],
  }, '3. Sek'),
  lektion('m6-15-flaechen-koerper', 'Flächen und Körper', 'Du schreibst Flächen mit n² und mit Kreisen, berechnest Prisma und Zylinder und untersuchst, was beim Vergrössern passiert.', {
    leicht: ['tv-6-4-quadrat', 'tv-6-4-kreis', 'tv-7-5-raum'],
    mittel: ['tv-6-4-quadrat', 'tv-6-4-kreis', 'tv-7-5-raum', 'tv-7-5-doppelt'],
    schwer: ['tv-6-4-quadrat', 'tv-6-4-kreis', 'tv-7-5-raum', 'tv-7-5-doppelt'],
  }, '3. Sek'),
  lektion('m6-16-begruenden', 'Begründen mit Termen', 'Du schreibst Zahlen als Term und zeigst damit, warum etwas bei allen Zahlen stimmt.', {
    leicht: ['tv-7-1-zahlen', 'tv-7-1-gerade', 'tv-7-1-ziffern'],
    mittel: ['tv-7-1-zahlen', 'tv-7-1-gerade', 'tv-7-1-ziffern', 'tv-7-1-quadrat'],
    schwer: ['tv-7-1-zahlen', 'tv-7-1-gerade', 'tv-7-1-ziffern', 'tv-7-1-quadrat'],
  }, '3. Sek'),
  { ...lektion('d15-1-einfach-zusammengesetzt', 'Einfache und zusammengesetzte Sätze', 'Du findest heraus, aus wie vielen Teilen ein Satz besteht, und erkennst Hauptsätze und Nebensätze.', {
    leicht: ['sa1-personalform', 'sa1-einfach', 'sa1-hauptneben'],
    mittel: ['sa1-personalform', 'sa1-einfach', 'sa1-hauptneben', 'sa1-bauplan'],
    schwer: ['sa1-personalform', 'sa1-einfach', 'sa1-hauptneben', 'sa1-bauplan'],
  }, '3. Sek'), fachId: 'deutsch', themaId: 'd15', inArbeit: true },
  /* Alte Lektion mit Check-In: ersetzt durch «Rechtecke und Zahlentricks», darum für alle ausgeblendet. */
  { ...lektion('m6-4-produkte-teilbarkeit', 'Rechtecke und Beweise', 'Du zeichnest Produkte als Rechtecke und zeigst mit Termen, dass eine Aussage immer stimmt.', {
    leicht: [rechteck],
    mittel: [rechteck, teilbarkeit],
    schwer: [rechteck, teilbarkeit],
  }), inArbeit: true, ersetzt: true },
]

/** So viele Schritte haben die gebauten Lektionen: [leicht, mittel, schwer]. Der Test in lernenTheorie.test.ts vergleicht sie mit den echten Schritten. */
const SCHRITTZAHL: Record<string, [number, number, number]> = {
  'm6-1-figurenfolgen-terme': [4, 5, 5],
  'm6-2-wachsende-muster': [3, 4, 4],
  'm6-5-terme-alltag': [3, 4, 4],
  'm6-3-summen-klammern': [3, 4, 4],
  'm6-6-rechtecke-zahlentricks': [3, 4, 4],
  'm6-7-folgen-darstellen': [3, 4, 4],
  'm6-8-besondere-folgen': [3, 4, 4],
  'm6-9-mehrere-buchstaben': [3, 4, 4],
  'm6-10-flaechen-volumen': [3, 4, 4],
  'm6-11-klammern-formeln': [3, 4, 4],
  'm6-12-potenzen': [3, 4, 4],
  'm6-13-brueche': [3, 4, 4],
  'm6-14-formeln-umstellen': [3, 4, 4],
  'm6-15-flaechen-koerper': [3, 4, 4],
  'm6-16-begruenden': [3, 4, 4],
  'd15-1-einfach-zusammengesetzt': [3, 4, 4],
}
/** Wie viele Schritte ein Kind in diesem Niveau sieht. Noch nicht gebaute Lektionen: so viele wie Lernziele. */
export function anzahlSchritte(l: Lektion, niveau: Niveau): number {
  return SCHRITTZAHL[l.id]?.[['leicht', 'mittel', 'schwer'].indexOf(niveau)] ?? l.niveaus[niveau].lernziele.length
}

/** Stand aus der früheren Seite von Lektion 4 (Check-In und Grundlagen). Er passt nicht zu den neuen Schritten:
    Das Kind beginnt die neue Lektion frisch, sonst stünde bei ihm zum Beispiel schon ein Haken. */
export const istAlterStand = (l: LektionLauf): boolean =>
  l.lektionId === 'm6-3-summen-klammern' && (l.checkin !== 'offen' || !!l.ort || !!l.grundlagen || l.gesehen.some((g) => !g.startsWith('st-')))
