/* Spiel-Aufgaben für die Sprachfächer: Karten in Körbe legen, eine Form eintippen, Wörter im Satz anmalen.
   Auswahl-Fragen gehören nicht hierher: Sie sind gewöhnliche Aufgaben mit Antworten, wie bei Mathe.
   Hier stehen Aufbau, Lösung und Prüfung. Gezeichnet wird in SpracheSpiel.vue. */
import type { SpielMarke, SpielPruefung } from './grundStufe1'

export const WORTARTEN = ['Nomen', 'Verb', 'Adjektiv'] as const
/** Namen zu den Farben auf den Wortkarten: 3 Pronomen, 4 nur gewählt (ohne Buchstabe), 5 Partikel, ab 6 die Fälle, ab 10 die Formen des Verbs, ab 12 die Zeitformen, ab 17 die Bausteine eines Worts, ab 20 die Satzglieder, 26 das Attribut (kein Satzglied) */
export const WORTFARBEN = [...WORTARTEN, 'Pronomen', '', 'Partikel', 'Nominativ', 'Akkusativ', 'Dativ', 'Genitiv', 'Personalform', 'Infinitiv', 'Präsens', 'Präteritum', 'Perfekt', 'Plusquamperfekt', 'Futur', 'Vorsilbe', 'Stamm', 'Nachsilbe', 'Prädikat', 'Subjekt', 'Akkusativobjekt', 'Dativobjekt', 'Adverbiale', 'Präpositionalobjekt', 'Attribut', 'Hauptsatz', 'Nebensatz'] as const
/** Die vier Fälle und ihre Fragen, in der Reihenfolge des Unterrichts */
export const FALLNAMEN = ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'] as const
export const FALLFRAGE = ['Wer oder was', 'Wen oder was', 'Wem', 'Wessen'] as const
/** Kurze Sätze zum Ausprobieren in der Falltabelle */
export const FALLSATZ = ['… ist da', 'Ich sehe …', 'Ich helfe …', 'Das ist der Name …'] as const
/** Der Buchstabe auf der Wortkarte. Pronomen und Partikel beginnen beide mit P, darum haben sie zwei. Zeitformen haben vier (Präs., Prät.) */
export const wortBuchstabe = (f: number) => f > 14 ? ['Plusq.', 'Fut.', 'Vors.', 'Stamm', 'Nachs.', 'Präd.', 'Subj.', 'Akk.', 'Dat.', 'Adv.', 'Präp.', 'Attr.', 'Haupts.', 'Nebens.'][f - 15] : f > 5 ? `${WORTFARBEN[f].slice(0, f > 11 ? 4 : 3)}.` : WORTFARBEN[f].slice(0, f === 3 || f === 5 ? 2 : 1)
export interface Umstellung { vorn: string; verb: string; schluss?: string; /** Nebensatz: vorn endet mit der Konjunktion, und die Personalform (verb) gehört an den Schluss */ neben?: boolean; /** Der ganze Satz mit dem Nebensatz vorne, auch das Komma zählt. So heisst der Nebensatz */ ganz?: string; /** Nach dem letzten Wort von vorn («denn») kommt ein ganzer Hauptsatz */ haupt?: boolean; /** Relativsatz: Dieses Wort aus dem zweiten Satz ersetzt das Relativpronomen, es steht für dieses Nomen */ relativ?: { ersetzt: string; nomen: string }; /** So geht der Satz nach dem Feld weiter */ hinten?: string; /** Die Wörter stehen in der Aufgabe, das Verb in dieser Grundform */ grundform?: string; /** Nach hinten geht der Satz im zweiten Feld weiter: Komma statt Punkt */ weiter?: boolean; /** Aufzählung: Diese Teile in beliebiger Reihenfolge, das letzte mit diesem Bindewort. Auch die Kommas zählen */ aufzaehlung?: { teile: string[]; binde: string }; /** Genau zwei Teile, verbunden mit «aber», «sondern» oder «sowohl … als auch». vor: Wörter vor dem ersten Teil. fest: Die Reihenfolge zählt */ paar?: { teile: [string, string]; binde: string; vor?: string; komma: boolean; fest?: boolean }; /** Den ganzen Satz mit allen Kommas schreiben (vorn bleibt leer) */ abschrift?: string }
export type SpracheSpiel =
  /** farbig: Die Körbe sind die Wortarten und tragen ihre Farbe */
  | { art: 'sKoerbe'; koerbe: string[]; karten: string[]; richtig: number[]; farbig?: boolean; /** Die Körbe tragen die Farben ab dieser Nummer (12: Präsens, Präteritum, Perfekt) */ farbeAb?: number; tipp: string;
      /** Satz über den Körben, die gefragten Wörter sind markiert. hilfe: kurze Erklärung pro Korb. fragen: Tipp, wenn eine Karte falsch in diesem Korb liegt */ satz?: { t: string; an?: boolean; nr?: number }[]; hilfe?: string[]; fragen?: string[]; /** Eigener Tipp pro Karte, wenn sie falsch liegt */ tipps?: string[]; /** Zwei Paare bilden: Welches Paar in welchem Korb liegt, ist egal */ paare?: boolean; /** Farbe der markierten Wörter (sonst Pronomen) */ farbe?: 5 }
  /** reihe: Zeilen mit Formen, «□» ist die Lücke */
  | { art: 'sForm'; reihe: string[]; /** Dieses Wort ist unterstrichen */ unter?: string; /** Der erste Buchstabe steht schon da */ anfang?: string; richtig: string[]; fehler: { wert: string; text: string }[]; schwach?: string; tipp: string; /** Gross- und Kleinschreibung zählt */ genau?: boolean }
  /** Ein Satz auf Wortkarten. richtig: pro Wort '0' Nomen, '1' Verb, '2' Adjektiv oder '' (bleibt weiss). farben: Damit darf man malen (nur eine: ohne Farbwahl).
      mia: So hat Mia gemalt, Fehler richtig umfärben. einzeln: Mias Fehler nur antippen. fest: Diese Wörter sind schon angemalt.
      belege: die Probe pro Wort. fallen: Tipp, wenn ein Wort fälschlich zum Verb gezählt wird. vor: Artikel, der nach der Lösung vor das Wort gleitet. klammer: verbindet die Verbteile */
  | { art: 'sSatz'; woerter: string[]; richtig: string[]; farben: number[]; mia?: string[]; einzeln?: boolean; fest?: string[]; belege?: string[]; fallen?: string[]; vor?: string[]; klammer?: boolean; /** Partikeln und Verben: Tipp, wenn noch Wörter fehlen */ fehlt?: string; /** Mia: Das Kind weiss nicht, wie viele Fehler es sind */ offen?: boolean; /** Die «Wörter» sind ganze Sätze, darüber steht dieser Bauplan */ plan?: number[];
      /** Der Satz ist kleingeschrieben: Beim Antippen wird der erste Buchstabe gross */ gross?: boolean; /** Bogen vom ersten zum zweiten Wort, wächst nach der Lösung */ bogen?: [number, number]; /** Mehrere Sätze mit je einem Wort zum Anmalen: der Text davor und danach */ saetze?: [string, string][];
      /** Nur diese Wörter sind umrandet und lassen sich anmalen, der Rest ist gewöhnlicher Text. umbruch: Hier beginnt eine neue Zeile */ nur?: number[]; umbruch?: number[]; /** Lücken: Dieses Wort steht dort, wenn sie so angemalt sind (3 das, 5 dass) */ worte?: Record<number, string>; /** Tipp pro Wort, wenn es falsch angemalt ist */ fragen?: string[]; /** Satzglieder: Tipp pro gewählte Farbe, wenn sie nicht passt. «■» wird zum Satzteil aus teile */ farbTipps?: Record<number, string>; /** Fälle: der ganze Satzteil, zu dem jedes Wort gehört («den Brief»), leer beim Rest */ teile?: string[]; /** Mia und die Zeitformen: In welchem Satz steht jedes Wort? */ satzNr?: number[]; /** Die «Wörter» sind Bausteine oder Buchstaben eines einzigen Worts. Teile ohne Farbe (Endung) lassen sich nicht anmalen */ bausteine?: 'stuecke' | 'buchstaben'; /** Bausteine von mehreren Wörtern: Hier beginnt jedes Wort, es steht auf einer eigenen Zeile */ reihen?: number[] }
  /** Satz bauen: Karten auf die farbigen Felder legen. arten: Wortart jeder Karte. loesungen: pro Feld die Nummer der Karte, jeder richtige Satz zählt. Gemerkt wird pro Karte ihr Feld */
  | { art: 'sPlan'; plan: number[]; karten: string[]; arten: number[]; loesungen: number[][]; /** Fälle: Die Karten kommen in die Lücken «□» dieses Satzes */ satz?: string; /** Falltabelle: Die Felder sind vier Zeilen, eine pro Fall */ tabelle?: boolean; /** Wortfamilie: Dieses Wort steht schon da */ da?: { art: number; wort: string }; /** Tipp zu einer Karte, die nicht dazugehört */ fallen?: string[]; /** Aus den Karten entsteht ein einziges Wort */ bau?: boolean; /** Nach Stärke ordnen: Die Felder sind eine Treppe, das erste ist unten. Der Text ist die Frage, wenn zwei Karten vertauscht sind */ treppe?: string; /** Tipp pro Lücke oder Feld, wenn dort die falsche Karte liegt. «■» wird zum Text dieser Karte */ feldTipps?: string[] }
  /** Wortfamilie: ein Feld pro Wortart, entweder schon gefüllt (wort) oder zum Eintippen (richtig: alle Wörter, die zählen). Gross und klein zählt */
  | { art: 'sLuecken'; /** Pro Zeile eine Lücke «□» für den Artikel, oder für Artikel und Nomen zusammen («der Holzlöffel»). tipp: Tipp zu dieser Zeile */ zeilen: { text: string; richtig: string[]; tipp: string }[] }
  /** Fälle: Wörter in der richtigen Form in den Satz schreiben, pro «□» eine Lücke. grund: die Grundform zu jeder Lücke. oben und unter: der alte Satz, darin unterstrichen, was ersetzt wird. fall: Danach den Fall wählen (Nummer in FALLNAMEN) */
  | { art: 'sFall'; /** □ ist eine Lücke, ■ wiederholt das Wort aus der ersten Lücke */ satz: string; grund: string[]; richtig: string[]; oben?: string; unter?: string; fall?: number; /** Mehrere Lücken: Diese zwei Fälle kommen in Frage (sonst Nominativ und Akkusativ) */ fragen?: [number, number]; /** Zweite übliche Form pro Lücke («des Kinds»), leer, wenn es keine gibt */ auch?: string[]; /** Falltabelle: Der Satz ist die Liste der vier Formen. Zu welchem Fall gehört jede Lücke? */ tabelle?: number[]; /** Tabelle mit eigenen Zeilen (Stammformen) statt der vier Fälle: Name, Probe und Farbe */ zeilen?: { name: string; probe: string; farbe: number }[]; /** Verb und Satzteil für die Frage im Tipp: «vertraue ich» */ verbfrage?: string; /** Eigener Tipp pro Lücke, wenn der Fall nicht stimmt */ eigen?: string[];
      /** Die Grundform steht nicht über dem Satz */ ohneGrund?: boolean; /** Das steht schon in den Feldern, Falsches verbessert das Kind */ vorgabe?: string[]; /** Nur einzelne Felder sind falsch: Der Tipp geht zuerst auf das ein, was das Kind geändert hat */ einzeln?: boolean; /** Nur Endungen: Die Lücke hängt direkt am Wort («ein□») */ endung?: boolean; /** Verbformen: Tipp zu jeder falschen Form pro Lücke (Schlüssel aus wortSchluessel), sonst gilt eigen */ verb?: Record<string, string>[]; /** Tipp, wenn das Wort bis auf ein oder zwei Buchstaben stimmt */ tippfehler?: string; /** Weitere richtige Wörter pro Lücke */ mehr?: string[][]; /** Gross und klein zählt */ genau?: boolean; /** Gesucht ist eine Zahl */ zahl?: boolean;
      /** Satz umstellen: Die Lücke ist ein grosses Feld für mehrere Wörter. vorn: Damit beginnt der neue Satz (leer: Ja-Nein-Frage). Satzzeichen zählen nicht */ umstellen?: Umstellung; /** Zweiter Satz zum Umstellen, mit einem eigenen Feld */ zweite?: Umstellung }
  /** Striche zwischen die Satzglieder setzen. richtig: Nach diesen Wörtern steht ein Strich. lang: eigener Tipp, wenn dieses lange Satzglied zerschnitten ist */
  | { art: 'sStriche'; woerter: string[]; richtig: number[]; verb: string; lang?: { teil: string; tipp: string }; /** Statt Strichen setzt das Kind Kommas. fallen: Tipp nach jedem Wort, wenn dort keines hingehört */ komma?: { fallen: string[]; /** Hier darf ein Komma stehen, muss aber nicht (vor «und») */ frei?: number[]; /** Mia: Diese Kommas stehen schon da, eines ist zu viel */ vorgabe?: number[] }; /** Mehrere Sätze: Mit diesen Wörtern beginnt ein neuer */ neu?: number[] }
  /** Zuerst die Stelle im Satz antippen, die ein unbekanntes Wort verrät, dann die Bedeutung wählen. wort: Nummer des unbekannten Worts (nicht antippbar), richtig: Nummer der Stelle */
  | { art: 'sStelle'; teile: string[]; wort: number; richtig: number; wahl: string[]; gut: string; tippStelle: string; tippWahl: string }
  | { art: 'sFamilie'; felder: { art: number; wort?: string; richtig?: string[]; tipp?: string }[] }
export type FormSpiel = Extract<SpracheSpiel, { art: 'sForm' }>
export type FallSpiel = Extract<SpracheSpiel, { art: 'sFall' }>
export type FamilieSpiel = Extract<SpracheSpiel, { art: 'sFamilie' }>
export type PlanSpiel = Extract<SpracheSpiel, { art: 'sPlan' }>
export type SatzSpiel = Extract<SpracheSpiel, { art: 'sSatz' }>
/** Das Wort ohne Satzzeichen */
export const nurWort = (t: string) => t.replace(/[.,!?]/g, '')

/** Die Probe zu jeder Wortart als Frage */
export function wortFrage(gewaehlt: number, wirklich: number): string {
  if (gewaehlt === 0 && wirklich === 2) return 'Passt «der», «die» oder «das» davor, ohne dass danach ein Wort fehlt?'
  if (gewaehlt === 3 && wirklich === 5) return 'Kannst du es verändern, so wie «der, den, dem» oder «ich, mich, mir»?'
  return ['Passt «der», «die» oder «das» davor?', 'Ändert es sich mit der Zeit?', 'Kannst du es steigern?', 'Begleitet es ein Nomen, oder steht es für eines?', '', 'Bleibt es immer gleich?'][gewaehlt]
}
/** Welche Karte liegt auf jedem Feld? -1: leer */
const aufFeld = (s: PlanSpiel, ein: string[]) => s.plan.map((_, f) => ein.indexOf(String(f)))

/** Gross/klein, Umlaute als ae/oe/ue und ß spielen beim Vergleichen keine Rolle */
export const wortSchluessel = (t: string) => t.trim().toLowerCase().normalize('NFC').replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/\s+/g, ' ')

const istGross = (t: string) => { const c = t.trim()[0]; return c === c.toUpperCase() }
const luecken = (s: FamilieSpiel) => s.felder.filter((f) => f.richtig)
const mitGross = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}`

/** Die Sätze zum Umstellen: einer oder zwei */
export const umstellungen = (s: FallSpiel): Umstellung[] => [s.umstellen, s.zweite].filter((u) => u !== undefined)
/** Satzzeichen zählen beim Umstellen nicht */
const ohneZeichen = (t: string) => t.replace(/[.,;:!?«»"„“]/g, ' ').replace(/\s+/g, ' ').trim()
/** Die Stücke zwischen den gesetzten Strichen */
const stuecke = (woerter: string[], ein: string[]) => woerter.reduce<string[]>((l, w, i) => { if (i && !ein[i - 1]) l.push(`${l.pop()} ${w}`); else l.push(w); return l }, [])
/** Mia hat ein Komma zu viel gesetzt. Der Tipp verrät nicht, welches */
function pruefeMiaKomma(s: Extract<SpracheSpiel, { art: 'sStriche' }>, ein: string[]): SpielPruefung {
  const da = s.komma!.vorgabe!, neu = ein.findIndex((x, i) => x && !da.includes(i) && !s.richtig.includes(i)), fehlt = s.richtig.some((r) => !ein[r] && da.includes(r))
  const zuViel = ein.findIndex((x, i) => x && da.includes(i) && !s.richtig.includes(i)), offen = s.richtig.some((r) => !ein[r])
  if (neu >= 0) return { richtig: false, rueck: `Hier hast du ein Komma dazugesetzt. ${s.komma!.fallen[neu]}`, marken: ein.map((_, i): SpielMarke => (i === neu ? 'fast' : '')) }
  if (fehlt) return { richtig: false, rueck: 'Ein Komma, das du weggenommen hast, war richtig. Es trennt zwei Teile, zwischen denen kein Bindewort steht.', marken: ein.map((): SpielMarke => '') }
  if (zuViel >= 0) return { richtig: false, rueck: 'Ein Komma von Mia ist noch zu viel. Lies jeden Satz einzeln.', marken: ein.map((): SpielMarke => '') }
  if (offen) return { richtig: false, rueck: 'Mias falsches Komma ist weg. Aber es fehlt noch eines an einem anderen Ort.', marken: ein.map((): SpielMarke => '') }
  return { richtig: true, rueck: '', marken: ein.map((x): SpielMarke => (x ? 'richtig' : '')) }
}
/** Striche: zuerst die falschen, dann die fehlenden */
function pruefeStriche(s: Extract<SpracheSpiel, { art: 'sStriche' }>, ein: string[]): SpielPruefung {
  if (s.komma?.vorgabe) return pruefeMiaKomma(s, ein)
  if (s.komma) {
    const falsch = ein.findIndex((x, i) => x && !s.richtig.includes(i) && !s.komma!.frei?.includes(i)), fehlt = s.richtig.filter((r) => !ein[r]).length
    return { richtig: falsch < 0 && !fehlt, rueck: falsch >= 0 ? s.komma.fallen[falsch] : fehlt ? 'Bis hier stimmt es. Es fehlt noch ein Komma.' : '', marken: ein.map((x, i): SpielMarke => (!x ? '' : s.richtig.includes(i) || s.komma!.frei?.includes(i) ? 'richtig' : 'fast')) }
  }
  const falsch = ein.map((x, i) => !!x && !s.richtig.includes(i)), i = falsch.indexOf(true), marken = ein.map((x, k): SpielMarke => (!x ? '' : falsch[k] ? 'fast' : 'richtig'))
  if (i >= 0) {
    /* Das Satzglied, in dem der falsche Strich steht */
    const von = Math.max(-1, ...s.richtig.filter((r) => r < i)) + 1, bis = s.richtig.find((r) => r > i) ?? s.woerter.length - 1, teil = nurWort(s.woerter.slice(von, bis + 1).join(' ')), stueck = s.woerter.slice(von, i + 1).join(' ')
    if (s.lang && teil.toLowerCase() === s.lang.teil.toLowerCase()) return { richtig: false, rueck: s.lang.tipp, marken }
    return { richtig: false, rueck: `Kannst du «${stueck}» allein nach vorne stellen?`, marken }
  }
  const fehlt = s.richtig.find((r) => !ein[r])
  if (fehlt === undefined) return { richtig: true, rueck: '', marken }
  const l = stuecke(s.woerter, ein).map(nurWort), mitVerb = l.find((t) => t !== s.verb && t.split(' ').includes(s.verb))
  return { richtig: false, rueck: mitVerb ? 'Bis hier stimmt es. Suche das Verb: Steht es schon für sich allein?' : 'Bis hier stimmt es. Ein Stück kannst du noch trennen. Prüfe, was allein vor das Verb passt.', marken }
}

export function spielStartS(s: SpracheSpiel): string[] {
  if (s.art === 'sFall') return [...(s.vorgabe ?? s.richtig.map(() => '')), ...(s.fall === undefined ? [] : [''])]
  if (s.art === 'sLuecken') return s.zeilen.map(() => '')
  if (s.art === 'sStelle') return ['', '']
  if (s.art === 'sStriche') return s.woerter.slice(1).map((_, i) => (s.komma?.vorgabe?.includes(i) ? '1' : ''))
  if (s.art === 'sFamilie') return luecken(s).map(() => '')
  if (s.art === 'sSatz') return s.mia && !s.einzeln ? [...s.mia] : s.woerter.map((_, i) => s.fest?.[i] ?? '')
  return s.art === 'sKoerbe' || s.art === 'sPlan' ? s.karten.map(() => '') : ['']
}
export function spielLoesungS(s: SpracheSpiel): string[] {
  if (s.art === 'sFall') return [...s.richtig, ...(s.fall === undefined ? [] : [String(s.fall)])]
  if (s.art === 'sLuecken') return s.zeilen.map((z) => z.richtig[0])
  if (s.art === 'sStriche') return s.woerter.slice(1).map((_, i) => (s.richtig.includes(i) ? '1' : ''))
  if (s.art === 'sStelle') return [String(s.richtig), String(s.wahl.indexOf(s.gut))]
  if (s.art === 'sFamilie') return luecken(s).map((f) => f.richtig![0])
  if (s.art === 'sSatz') return s.einzeln ? s.richtig.map((r, i) => (r === s.mia![i] ? '' : r)) : [...s.richtig]
  if (s.art === 'sPlan') return s.karten.map((_, k) => { const f = s.loesungen[0].indexOf(k); return f < 0 ? '' : String(f) })
  return s.art === 'sKoerbe' ? s.richtig.map(String) : [s.richtig[0]]
}
export const spielBereitS = (s: SpracheSpiel, ein: string[]) => (s.art === 'sStriche' ? (s.komma?.vorgabe ? ein.join('|') !== spielStartS(s).join('|') : ein.some(Boolean)) : s.art === 'sSatz' ? ein.join('|') !== spielStartS(s).join('|') : (s.art === 'sFall' && s.vorgabe && ein.join('|') === s.vorgabe.join('|')) ? false : s.art === 'sPlan' ? aufFeld(s, ein).every((k) => k >= 0) : ein.every((x) => x.trim() !== ''))
export function spielTextS(s: SpracheSpiel, ein: string[]): string {
  if (s.art === 'sKoerbe') return s.koerbe.map((k, i) => `${k}: ${s.karten.filter((_, j) => ein[j] === String(i)).join(', ') || '–'}`).join(' | ')
  if (s.art === 'sStriche') return s.komma ? s.woerter.map((w, i) => (ein[i] ? `${w},` : w)).join(' ') : stuecke(s.woerter, ein).join(' | ')
  if (s.art === 'sFall' && s.umstellen) return umstellungen(s).map((u, i) => { if (u.ganz || u.abschrift) return mitGross(ein[i].trim() || '–'); if (u.aufzaehlung || u.paar) return `${u.vorn} ${ein[i].trim().replace(/\.$/, '') || '–'}${u.hinten ? ` ${u.hinten}` : ''}.`; const t = ohneZeichen(ein[i]); return u.vorn ? `${u.vorn} ${t || '–'}${u.hinten ? `, ${u.hinten}` : ''}${u.weiter ? ',' : '.'}` : `${t || '–'}?` }).join(' ')
  if (s.art === 'sFall') return `${fuelle(s.satz, ein)}${s.fall === undefined ? '' : ` (${FALLNAMEN[Number(ein.at(-1))] ?? '–'})`}`
  if (s.art === 'sLuecken') return s.zeilen.map((z, i) => (z.richtig[0].includes(' ') ? ein[i].trim() : z.text.replace('□', ein[i].trim() || '–'))).join(', ')
  if (s.art === 'sStelle') return `${s.teile[Number(ein[0] || -1)] ?? '–'} → ${s.wahl[Number(ein[1] || -1)] ?? '–'}`
  if (s.art === 'sFamilie') return luecken(s).map((f, i) => `${WORTFARBEN[f.art]}: ${ein[i]}`).join(' | ')
  if (s.art === 'sPlan' && (s.da || s.tabelle)) return aufFeld(s, ein).map((k, f) => `${WORTFARBEN[s.plan[f]]}: ${s.karten[k] ?? '–'}`).join(' | ')
  if (s.art === 'sPlan' && s.satz) return fuelle(s.satz, aufFeld(s, ein).map((k, f) => (f || !s.satz!.startsWith('□') ? s.karten[k] ?? '' : mitGross(s.karten[k] ?? '–'))))
  if (s.art === 'sPlan' && s.treppe) return aufFeld(s, ein).map((k) => s.karten[k] ?? '–').join(', ')
  if (s.art === 'sPlan') { const t = aufFeld(s, ein).map((k) => s.karten[k] ?? '–').join(s.bau ? '' : ' '); if (s.bau) return t; return `${t[0].toUpperCase()}${t.slice(1)}` }
  if (s.art === 'sSatz') {
    if (s.reihen) return s.reihen.map((a, k) => s.woerter.filter((_, i) => i >= a && i < (s.reihen![k + 1] ?? s.woerter.length) && ein[i]).join('') || '–').join(', ')
    if (s.plan) return s.woerter.filter((_, i) => ein[i]).join(' | ')
    if (s.gross) return s.woerter.filter((_, i) => ein[i] && !s.fest?.[i]).map((x) => mitGross(nurWort(x))).join(', ')
    if (s.worte) return s.woerter.map((w, i) => (ein[i] ? w.replace('□', s.worte![Number(ein[i])]) : w)).join(' ')
    if (s.nur && s.farben.length === 1 && s.farben[0] === 4) return s.nur.filter((i) => ein[i]).map((i) => nurWort(s.woerter[i])).join(' … ')
    if (s.nur) return (s.mia ? s.nur.filter((i) => s.richtig[i] !== s.mia![i] || ein[i] !== s.mia![i]) : s.nur).map((i) => `${nurWort(s.woerter[i])}: ${ein[i] ? WORTFARBEN[Number(ein[i])] : '–'}`).join(' | ')
    if (s.saetze) return s.saetze.map((x, i) => `${x[0]} ${s.woerter[i]} ${x[1]}`.trim().replace(/ (?=[.,?!])/g, '') + ` (${ein[i] ? WORTFARBEN[Number(ein[i])] : '–'})`).join(' | ')
    const mit = (f: number) => s.woerter.filter((_, i) => ein[i] === String(f)).map(nurWort).join(s.bausteine ? '' : f > 5 && f !== 10 ? ' ' : ', ')
    if (nurAntippen(s)) return s.teile!.flatMap((t, i, l) => (l.indexOf(t) === i ? [s.woerter.filter((_, k) => l[k] === t && ein[k]).map(nurWort).join(' ')] : [])).filter(Boolean).join(', ')
    if (s.farben.length === 1 && s.farben[0] > 5) return mit(s.farben[0])
    return s.einzeln || s.farben.length === 1 ? s.woerter.filter((_, i) => ein[i] && !s.fest?.[i]).map(nurWort).join(', ') : s.farben.map((f) => `${WORTFARBEN[f]}: ${mit(f) || '–'}`).join(' | ')
  }
  return ein[0]
}
const ARTIKEL = ['der', 'die', 'das']
/** Lücke für einen Artikel oder für Artikel und Nomen: leer, wenn es stimmt, sonst der Tipp */
function lueckenTipp(z: { text: string; richtig: string[]; tipp: string }, ein: string): string {
  const e = ein.trim().replace(/\s+/g, ' ')
  if (!z.richtig[0].includes(' ')) return z.richtig.some((r) => wortSchluessel(r) === wortSchluessel(e)) ? '' : ARTIKEL.includes(wortSchluessel(e)) ? z.tipp : 'Schreibe in jede Lücke «der», «die» oder «das».'
  const teile = e.split(' '), mitArtikel = ARTIKEL.includes(wortSchluessel(teile[0])), wort = teile.slice(ARTIKEL.includes(wortSchluessel(teile[0])) || /^eine?$/i.test(teile[0]) ? 1 : 0).join(' ')
  const passt = z.richtig.find((r) => wortSchluessel(r.split(' ')[1]) === wortSchluessel(wort))
  if (!passt) return /[\s-]/.test(wort) ? 'Schreibe das Nomen als ein einziges Wort.' : z.tipp
  if (!istGross(wort)) return 'Das Wort stimmt. Schreibt man Nomen gross oder klein?'
  if (!mitArtikel) return 'Das Nomen stimmt. Schreibe noch «der», «die» oder «das» davor.'
  return wortSchluessel(passt.split(' ')[0]) === wortSchluessel(teile[0]) ? '' : 'Das Nomen stimmt. Prüfe den Artikel: Welches Wort steht hinten?'
}

/** ■ wiederholt das Wort aus der ersten Lücke */
const fuelle = (satz: string, ein: string[]) => { let i = 0; return satz.replace(/□/g, () => ein[i++]?.trim() || '–').replace(/■/g, () => ein[0]?.trim() || '–') }
/** «den», «dem» und «der» gehören zusammen, ebenso «ein» und «einen» */
const begleiter = (w: string) => (/^(der|die|das|den|dem|des)$/i.test(w) ? 'der' : w.toLowerCase().replace(/(?<=ein|dies)(e|er|en|em|es)$/, ''))
const zeilenTipp = (f: number) => `Prüfe die Zeile ${FALLNAMEN[f]}. Setze ein: «${FALLSATZ[f]}»`
/** Nur die Endung prüfen. Wer das ganze Wort schreibt, bekommt einen Tipp */
function endungTipp(s: FallSpiel, i: number, ein: string): string {
  const e = wortSchluessel(ein.replace(/^-/, ''))
  if ([s.richtig[i], s.auch?.[i]].some((r) => r && wortSchluessel(r) === e)) return ''
  return e.startsWith(wortSchluessel(s.grund[i])) ? 'Schreibe nur die Endung, nicht das ganze Wort.' : s.eigen![i]
}
/** Eine Form im Satz prüfen: leer, wenn sie stimmt, sonst der Tipp */
/** Fehler verbessern: Der Tipp passt zu dem, was jetzt im Feld steht, nicht nur zum ersten Fehler */
function vorgabeTipp(eigen: string, vorgabe: string, e: string, soll: string[]): string {
  const teile = e.split(' '), stamm = wortSchluessel(vorgabe.split(' ').at(-1)!).slice(0, 3)
  if (e === vorgabe || vorgabe === soll.join(' ')) return eigen
  if (teile.length !== soll.length || !wortSchluessel(teile.at(-1)!).startsWith(stamm)) return `Ändere nur die Endungen von «${vorgabe}».`
  const passt = wortSchluessel(teile[0]) === wortSchluessel(soll[0])
  if (!passt && eigen.includes('Das Begleitwort stimmt')) return 'Das Begleitwort war schon richtig. Prüfe die anderen Wörter.'
  if (passt && soll.length > 1 && !eigen.includes('Das Begleitwort stimmt')) return 'Das Begleitwort stimmt jetzt. Prüfe die anderen Wörter.'
  return eigen.replace(`«${vorgabe}»`, `«${e}»`)
}
/** Den ganzen Satz neu schreiben: zuerst die Wörter, dann ihre Reihenfolge, zuletzt das Komma */
function ganzTipp(s: FallSpiel, nr: number, ein: string): string {
  const { verb, schluss, ganz } = umstellungen(s)[nr], da = wortSchluessel(ohneZeichen(ein)).split(' '), vorne = wortSchluessel(ganz!), soll = [s.richtig[nr], ...(s.mehr?.[nr] ?? [])].map((t) => wortSchluessel(ohneZeichen(t)))
  const fehlt = soll[0].split(' '), fremd = da.filter((w) => { const i = fehlt.indexOf(w); if (i >= 0) fehlt.splice(i, 1); return i < 0 }), n = vorne.split(' ').length
  if (fremd.length) return 'Brauche genau die Wörter aus dem alten Satz. Prüfe jedes Wort.'
  if (fehlt.length) return 'Es fehlt noch etwas. Vergleiche mit dem alten Satz.'
  if (da.slice(0, n).join(' ') !== vorne) return da[0] === vorne.split(' ')[0] ? 'Der Anfang stimmt. Im Nebensatz ändert sich nichts. Vergleiche mit dem alten Satz.' : 'Der neue Satz soll mit dem Nebensatz beginnen. Mit welchem Wort fängt er an?'
  if (da[n] !== wortSchluessel(verb)) return 'Der Nebensatz steht vorne. Welches Wort kommt gleich danach?'
  if (schluss && da.at(-1) !== wortSchluessel(schluss)) return 'Das Verb hat zwei Teile. Wo steht der zweite Teil im alten Satz?'
  if (!soll.includes(da.join(' '))) return 'Lies deinen Satz laut. Steht alles beisammen, was zusammengehört?'
  const stuecke = ein.split(',').map((t) => wortSchluessel(ohneZeichen(t)))
  return stuecke.length === 1 ? 'Die Wörter stehen richtig. Zwischen den Teilsätzen fehlt noch ein Satzzeichen.' : stuecke.length === 2 && stuecke[0] === vorne ? '' : 'Die Wörter stehen richtig. Prüfe das Komma: Wo hört der Nebensatz auf?'
}
const RELATIV = /^(der|die|das|den|dem|denen|welche[rsnm]?)$/
/** Relativsatz schreiben: zuerst das Relativpronomen, dann die übrigen Wörter, zuletzt die Personalform am Schluss */
function relativTipp(s: FallSpiel, nr: number, ein: string): string {
  const { vorn, hinten, verb, relativ } = umstellungen(s)[nr], { ersetzt, nomen } = relativ!, v = wortSchluessel(ohneZeichen(vorn)), h = wortSchluessel(hinten ?? ''), pf = wortSchluessel(verb)
  let k = wortSchluessel(ohneZeichen(ein))
  /* Wer den ganzen Satz schreibt, darf das */
  if (k.startsWith(`${v} `)) k = k.slice(v.length + 1)
  if (h && k.endsWith(` ${h}`)) k = k.slice(0, -h.length - 1)
  const soll = [s.richtig[nr], ...(s.mehr?.[nr] ?? [])].map(wortSchluessel)
  if (soll.includes(k)) return ''
  const [erst, ...rest] = k.split(' '), fehlt = soll[0].split(' ').slice(1), fremd = rest.filter((w) => { const i = fehlt.indexOf(w); if (i >= 0) fehlt.splice(i, 1); return i < 0 })
  if (!RELATIV.test(erst)) return `Beginne mit einem Relativpronomen. Es steht für «${nomen}».`
  if (!soll.some((x) => x.split(' ')[0] === erst)) return `«${erst}» passt noch nicht. Prüfe bei «${nomen}» das Geschlecht und bei «${ersetzt}» den Fall.`
  if (fremd.includes(wortSchluessel(ersetzt))) return `«${ersetzt}» braucht es nicht mehr. Das Relativpronomen steht schon dafür.`
  if (fremd.length) return 'Brauche genau die Wörter aus dem zweiten Satz. Prüfe jedes Wort.'
  if (fehlt.length) return 'Es fehlt noch etwas. Vergleiche mit dem zweiten Satz.'
  return rest.at(-1) !== pf ? `Alle Wörter sind da. Aber wo steht im Relativsatz die Personalform? Prüfe «${verb}».` : 'Lies deinen Satz laut. Steht alles beisammen, was zusammengehört?'
}
/** Eine Aufzählung schreiben: zuerst die Wörter, dann das Bindewort, zuletzt die Kommas */
function aufzaehlungTipp({ vorn, hinten, aufzaehlung }: Umstellung, ein: string): string {
  const { teile, binde } = aufzaehlung!, v = wortSchluessel(vorn), h = wortSchluessel(hinten ?? '')
  let k = wortSchluessel(ein.replace(/[.!]\s*$/, '')).replace(/\s*,\s*/g, ', ').trim()
  /* Wer den ganzen Satz schreibt, darf das */
  if (k.startsWith(`${v} `)) k = k.slice(v.length + 1)
  if (h && k.endsWith(` ${h}`)) k = k.slice(0, -h.length - 1)
  const zahl = teile.map(() => 0)
  teile.map((t, i) => ({ t: wortSchluessel(t), i })).sort((a, b) => b.t.length - a.t.length).forEach(({ t, i }) => { k = k.replace(new RegExp(`(?<![a-z])${t}(?![a-z])`, 'g'), () => { zahl[i] += 1; return `#${i}#` }) })
  const rest = k.replace(/#\d#/g, ' ').replace(/,/g, ' ').split(/\s+/).filter((w) => w && w !== binde)
  if (rest.length) return `«${rest[0]}» passt hier nicht. Prüfe, ob du nur die Wörter aus der Aufgabe und «${binde}» geschrieben hast.`
  if (zahl.includes(0)) return 'Es fehlt noch etwas. Zähle alles auf, was in der Aufgabe steht.'
  if (zahl.some((n) => n > 1)) return 'Ein Wort steht doppelt da. Schreibe jedes nur einmal.'
  const [anfang, ...dann] = k.split(/#\d#/), schluss = dann.pop()!, zwischen = dann, letzt = zwischen.pop()!
  if (anfang.trim()) return 'Beginne gleich mit dem ersten Wort der Aufzählung.'
  if (schluss.includes(',')) return 'Nach dem letzten Wort der Aufzählung steht kein Komma.'
  if (schluss.trim()) return `Nach «${binde}» fehlt noch ein Wort.`
  if (!letzt.includes(binde)) return `Verbinde die letzten zwei Wörter mit «${binde}».`
  if (zwischen.some((x) => x.includes(binde))) return `Schreibe «${binde}» nur einmal, vor dem letzten Wort.`
  if (letzt.includes(',')) return `Bei «${binde}» steht ein Komma zu viel.`
  return zwischen.some((x) => !x.includes(',')) ? 'Zwischen zwei Wörtern steht noch gar nichts. Was trennt sie?' : ''
}
/** Zwei Teile verbinden: zuerst die Wörter, dann ihre Reihenfolge, zuletzt das Komma */
function paarTipp({ vorn, paar }: Umstellung, ein: string): string {
  const { teile, binde, vor, komma, fest } = paar!, v = wortSchluessel(vorn)
  let k = wortSchluessel(ein.replace(/[.!]\s*$/, '')).replace(/\s*,\s*/g, ', ').trim()
  /* Wer den ganzen Satz schreibt, darf das */
  if (k.startsWith(`${v} `)) k = k.slice(v.length + 1)
  const folge = (a: string, b: string, mit: boolean) => `${vor ? `${vor} ` : ''}${wortSchluessel(a)}${mit ? ',' : ''} ${binde} ${wortSchluessel(b)}`, [a, b] = teile
  const alle = (mit: boolean) => [folge(a, b, mit), ...(fest ? [] : [folge(b, a, mit)])]
  if (alle(komma).includes(k)) return ''
  const ohne = k.replace(/,/g, ' ').replace(/\s+/g, ' ').trim()
  if (alle(false).includes(ohne)) return !komma ? `Die Wörter stimmen. Aber braucht es bei «${vor} … ${binde}» ein Komma?` : k.includes(',') ? 'Die Wörter stimmen. Aber das Komma steht noch nicht richtig. Was gehört zusammen?' : 'Die Wörter stimmen. Aber es fehlt noch ein Satzzeichen.'
  const da = ohne.split(' '), rest = [...da], fehlt = alle(false)[0].split(' ').filter((w) => { const i = rest.indexOf(w); if (i >= 0) rest.splice(i, 1); return i < 0 })
  if (rest.length) return `«${rest[0]}» braucht es hier nicht. Prüfe, ob du nur die Wörter aus der Aufgabe geschrieben hast.`
  const [binde1] = binde.split(' ')
  if (fehlt.includes(binde1)) return vor && vor !== 'nicht' ? `Brauche beide Stücke von «${vor} … ${binde}».` : `Verbinde die zwei Teile mit «${binde}».`
  if (fehlt.length) return `Es fehlt noch «${fehlt[0]}».`.replace(/«(.*)»/, (_, w: string) => (teile.some((x) => wortSchluessel(x).split(' ').includes(w)) ? 'ein Wort aus der Aufgabe' : `«${w}»`))
  return 'Alle Wörter sind da. Aber die Reihenfolge stimmt noch nicht. Lies deinen Satz laut.'
}
/** Einen Satz mit Kommas aufschreiben: zuerst die Wörter, dann die Kommas. Das Zeichen am Schluss zählt nicht */
function abschriftTipp(soll: string, ein: string): string {
  const rein = (t: string) => wortSchluessel(t.replace(/[«»"„“]/g, '').replace(/[.!?\s]+$/, '')).replace(/\s*,\s*/g, ', ').replace(/\banstatt\b/g, 'statt').trim(), ohne = (t: string) => t.replace(/,/g, '').split(' ').filter(Boolean)
  const a = rein(soll), e = rein(ein)
  if (a === e) return ''
  const da = ohne(e), alle = ohne(a), fehlt = [...alle], fremd = da.filter((w) => { const i = fehlt.indexOf(w); if (i >= 0) fehlt.splice(i, 1); return i < 0 })
  if (fremd.length) return `Prüfe «${fremd[0]}». Dieses Wort gehört nicht in den Satz.`
  if (fehlt.length) return 'Es fehlt noch ein Wort. Vergleiche mit der Aufgabe.'
  if (da.join(' ') !== alle.join(' ')) return 'Alle Wörter sind da. Aber prüfe ihre Reihenfolge.'
  const kommas = (t: string) => t.split(' ').flatMap((w, i) => (w.endsWith(',') ? [i] : [])), ist = kommas(e), gut = kommas(a), falsch = ist.find((i) => !gut.includes(i))
  return falsch !== undefined ? `Die Wörter stimmen. Aber nach «${ohne(ein)[falsch]}» braucht es kein Komma.` : ist.length ? 'Ein Komma stimmt schon. Es fehlt noch eines.' : 'Die Wörter stimmen. Aber es fehlt noch ein Satzzeichen mitten im Satz.'
}
/** Umgestellter Satz: leer, wenn er stimmt, sonst der Tipp zum ersten Fehler */
function umstellTipp(s: FallSpiel, nr: number, ein: string): string {
  if (umstellungen(s)[nr].ganz) return ganzTipp(s, nr, ein)
  if (umstellungen(s)[nr].aufzaehlung) return aufzaehlungTipp(umstellungen(s)[nr], ein)
  if (umstellungen(s)[nr].abschrift) return abschriftTipp(umstellungen(s)[nr].abschrift!, ein)
  if (umstellungen(s)[nr].paar) return paarTipp(umstellungen(s)[nr], ein)
  if (umstellungen(s)[nr].relativ) return relativTipp(s, nr, ein)
  const { vorn, verb, schluss, neben, haupt, hinten, grundform } = umstellungen(s)[nr], h = wortSchluessel(hinten ?? ''), roh = wortSchluessel(ohneZeichen(ein)), k = h && roh.endsWith(` ${h}`) ? roh.slice(0, -h.length - 1) : roh, v = wortSchluessel(ohneZeichen(vorn)), konj = neben || haupt ? v.split(' ').at(-1)! : v
  /* Wer den ganzen Satz schreibt, darf das */
  const e = v && k.startsWith(`${v} `) ? k.slice(v.length + 1) : (neben || haupt) && k.startsWith(`${konj} `) ? k.slice(konj.length + 1) : k, soll = [s.richtig[nr], ...(s.mehr?.[nr] ?? [])].map(wortSchluessel)
  if (soll.includes(e)) return ''
  const da = e.split(' '), alle = soll[0].split(' '), fehlt = [...alle], fremd = da.filter((w) => { const i = fehlt.indexOf(w); if (i >= 0) fehlt.splice(i, 1); return i < 0 })
  if (grundform && fremd.includes(wortSchluessel(grundform))) return `«${grundform}» ist die Grundform. Passe das Verb an: Wer oder was steht im Nebensatz zuerst?`
  if (grundform && fremd.length) return 'Brauche genau die Wörter aus der Aufgabe. Prüfe auch die Form des Verbs.'
  if (fremd.length) return 'Brauche genau die Wörter aus dem alten Satz. Prüfe jedes Wort.'
  if (neben) return fehlt.length ? `Es fehlt noch etwas. Vergleiche mit ${grundform ? 'den Wörtern in der Aufgabe' : 'dem alten Satz'}.` : da.at(-1) !== wortSchluessel(verb) ? `Alle Wörter sind da. Aber wo steht im Nebensatz die Personalform? Prüfe «${verb}».` : 'Lies deinen Satz laut. Steht alles beisammen, was zusammengehört?'
  if (haupt) {
    const wo = da.indexOf(wortSchluessel(verb)), wort = vorn.split(' ').at(-1)
    return fehlt.length ? 'Es fehlt noch etwas. Vergleiche mit dem alten Satz.' : wo === da.length - 1 ? `Nach «${wort}» kommt ein Hauptsatz. Steht «${verb}» dort am Schluss?` : wo === 0 ? `«${wort}» zählt nicht als Stelle. Was steht im Hauptsatz vor «${verb}»?` : 'Lies deinen Satz laut. Steht alles beisammen, was zusammengehört?'
  }
  if (da[0] !== wortSchluessel(verb)) return vorn ? `«${vorn.replace(/,$/, '')}» steht schon vorne. Welches Wort kommt gleich danach?` : 'Mit welchem Wort beginnt eine Ja-Nein-Frage?'
  if (schluss && fehlt.includes(wortSchluessel(schluss))) return 'Vom Verb fehlt noch ein Teil.'
  if (fehlt.length) return 'Es fehlt noch etwas. Vergleiche mit dem alten Satz.'
  if (schluss && da.at(-1) !== wortSchluessel(schluss)) return 'Das Verb hat zwei Teile. Wo steht der zweite Teil im alten Satz?'
  return 'Lies deinen Satz laut. Steht alles beisammen, was zusammengehört?'
}
/** Wie viele Buchstaben sind falsch, zu viel oder fehlen? */
function buchstabenFehler(a: string, b: string): number {
  let reihe = [...b, ''].map((_, i) => i)
  for (const [i, x] of [...a].entries()) reihe = reihe.reduce<number[]>((neu, alt, j) => [...neu, j ? Math.min(alt + 1, neu[j - 1] + 1, reihe[j - 1] + (x === b[j - 1] ? 0 : 1)) : i + 1], [])
  return reihe.at(-1)!
}
function formTipp(s: FallSpiel, i: number, ein: string): string {
  if (s.umstellen) return umstellTipp(s, i, ein)
  if (s.verb) {
    const k = wortSchluessel(s.endung ? ein.replace(/-\s*$/, '') : ein)
    if (![s.richtig[i], ...(s.mehr?.[i] ?? [])].some((r) => wortSchluessel(r) === k)) return s.verb[i][k] ?? (s.tippfehler && buchstabenFehler(k, wortSchluessel(s.richtig[i])) < 3 ? s.tippfehler : s.eigen![i])
    return s.genau && istGross(ein) !== istGross(s.richtig[i]) ? `Das Wort stimmt. Schreibt man ${istGross(s.richtig[i]) ? 'Nomen' : 'Adjektive'} gross oder klein?` : ''
  }
  const e = ein.trim().replace(/\s+/g, ' '), teile = e.split(' '), auch = s.auch?.[i], ziel = auch && wortSchluessel(auch.split(' ').at(-1)!) === wortSchluessel(teile.at(-1)!) ? auch : s.richtig[i], soll = ziel.split(' '), nomen = soll.at(-1)!, grund = s.grund[i]
  if (s.endung) return endungTipp(s, i, e)
  const stimmt = wortSchluessel(e) === wortSchluessel(ziel), grundNomen = wortSchluessel(grund.split(' ').at(-1)!)
  if (wortSchluessel(teile.at(-1)!) === wortSchluessel(nomen) && !istGross(teile.at(-1)!)) return stimmt ? 'Die Form stimmt. Schreibt man Nomen gross oder klein?' : 'Schreibt man Nomen gross oder klein? Prüfe auch das Begleitwort.'
  if (stimmt) return ''
  if (s.vorgabe) return vorgabeTipp(s.eigen![i], s.vorgabe[i], e, soll)
  if (s.ohneGrund) return s.eigen![i]
  if (teile.length < soll.length) return `Da fehlt noch ein Wort. Schreibe alle Wörter von «${grund}» in der richtigen Form.`
  /* Die Endung am Nomen fehlt oder ist falsch: «den Kinder», «des Haus», «der Frauens» */
  if (teile.length === soll.length && wortSchluessel(teile.at(-1)!) !== wortSchluessel(nomen) && wortSchluessel(teile.at(-1)!).startsWith(grundNomen)) return wortSchluessel(teile.slice(0, -1).join(' ')) === wortSchluessel(soll.slice(0, -1).join(' ')) ? 'Das Begleitwort stimmt. Prüfe die Endung des Nomens.' : 'Prüfe das Begleitwort und die Endung des Nomens.'
  if (teile.length > soll.length || wortSchluessel(teile.at(-1)!) !== wortSchluessel(nomen)) return `Schreibe nur eine Form von «${grund}» in die Lücke.`
  if (begleiter(teile[0]) !== begleiter(grund.split(' ')[0])) return `Nimm eine Form von «${grund.split(' ')[0]}».`
  if (s.tabelle) return zeilenTipp(s.tabelle[i])
  if (s.eigen) return s.eigen[i]
  if (s.richtig.length > 1) return `Prüfe «${e}»: Fragst du dort ${(s.fragen ?? [0, 1]).map((f) => `«${FALLFRAGE[f]}?»`).join(' oder ')}?`
  if (s.verbfrage) return `Frage mit dem Verb: «${FALLFRAGE[1]} ${s.verbfrage}?» oder «${FALLFRAGE[2]} ${s.verbfrage}?» Was passt?`
  return `Lies laut: «${fuelle(s.satz, [s.satz.startsWith('□') ? mitGross(e) : e])}» Klingt das richtig?`
}

/** Zwei Paare: Es zählt nur, was zusammen im gleichen Korb liegt */
function pruefePaare(s: Extract<SpracheSpiel, { art: 'sKoerbe' }>, ein: string[], nein: (rueck: string, marken: SpielMarke[]) => SpielPruefung, gut: SpielPruefung): SpielPruefung {
  const in0 = s.karten.map((_, i) => i).filter((i) => ein[i] === '0'), in1 = s.karten.map((_, i) => i).filter((i) => ein[i] === '1')
  if (in0.length !== 2 || in1.length !== 2) return nein('In jeden Korb gehören genau zwei Karten.', ein.map((): SpielMarke => ''))
  const [a, b] = in0
  if (s.richtig[a] === s.richtig[b]) return gut
  return nein(`«${s.karten[a]}» und «${s.karten[b]}» bedeuten nicht das Gleiche. Welches Wort passt zu «${s.karten[a]}»?`, ein.map((_, i): SpielMarke => (i === a || i === b ? 'fast' : '')))
}
export function pruefeSpielS(s: SpracheSpiel, ein: string[]): SpielPruefung {
  const nein = (rueck: string, marken: SpielMarke[]): SpielPruefung => ({ richtig: false, rueck, marken })
  const gut: SpielPruefung = { richtig: true, rueck: '', marken: ein.map((): SpielMarke => 'richtig') }
  if (s.art === 'sKoerbe' && s.paare) return pruefePaare(s, ein, nein, gut)
  if (s.art === 'sKoerbe') {
    const weg = s.richtig.map((r, i) => ein[i] !== String(r))
    const n = weg.filter(Boolean).length
    return n ? nein(`${n === 1 ? 'Eine Karte liegt' : `${n} Karten liegen`} noch falsch. ${s.tipps ? s.tipps[weg.indexOf(true)] : s.fragen ? `Frage bei «${s.karten[weg.indexOf(true)].replace(/^\d\. /, '')}»: ${s.fragen[Number(ein[weg.indexOf(true)])]}` : s.tipp}`, weg.map((x, i): SpielMarke => (x && ein[i] ? 'fast' : ''))) : gut
  }
  if (s.art === 'sStriche') return pruefeStriche(s, ein)
  if (s.art === 'sSatz') return pruefeSatz(s, ein)
  if (s.art === 'sStelle') {
    const stelle = ein[0] === String(s.richtig), wahl = s.wahl[Number(ein[1])] === s.gut
    return stelle && wahl ? gut : nein(stelle ? s.tippWahl : s.tippStelle, [stelle ? 'richtig' : 'fast', wahl ? 'richtig' : 'fast'])
  }
  if (s.art === 'sFall') {
    const tipps = s.richtig.map((_, i) => formTipp(s, i, ein[i]))
    if (s.vorgabe && s.einzeln && tipps.some(Boolean)) {
      /* Verben verbessern: zuerst, was das Kind geändert hat. Unveränderte Fehler verrät der Tipp nicht */
      const da = s.vorgabe, neu = ein.map((x, i) => wortSchluessel(x) !== wortSchluessel(da[i])), i = tipps.findIndex((t, k) => t && neu[k]), offen = tipps.filter((t, k) => t && !neu[k]).length
      return nein(i >= 0 ? tipps[i] : offen > 1 ? 'Ändere die falschen Wörter.' : 'Bis hier stimmt es. Ein Fehler fehlt noch.', tipps.map((t, k): SpielMarke => (!neu[k] ? '' : t ? 'fast' : 'richtig')))
    }
    if (s.fall !== undefined) tipps.push(ein.at(-1) === String(s.fall) ? '' : 'Die Form stimmt. Prüfe den Fall: Welche Frage passt dazu?')
    return tipps.some(Boolean) ? nein(tipps.find(Boolean)!, tipps.map((t): SpielMarke => (t ? 'fast' : 'richtig'))) : gut
  }
  if (s.art === 'sLuecken') {
    const tipps = s.zeilen.map((z, i) => lueckenTipp(z, ein[i]))
    return tipps.some(Boolean) ? nein(tipps.find(Boolean)!, tipps.map((t): SpielMarke => (t ? 'fast' : 'richtig'))) : gut
  }
  if (s.art === 'sFamilie') {
    const felder = luecken(s), tipps = felder.map((f, i) => {
      const e = ein[i].trim(), k = wortSchluessel(e), name = WORTFARBEN[f.art], gleich = f.richtig!.filter((r) => wortSchluessel(r) === k)
      if (gleich.some((r) => istGross(r) === istGross(e))) return ''
      if (gleich.length) return `Beim ${name} stimmt das Wort. Schreibt man es hier gross oder klein?`
      const andere = s.felder.find((x) => x !== f && [x.wort ?? '', ...(x.richtig ?? [])].some((r) => wortSchluessel(r) === k))
      if (andere) return `«${e}» ist ein ${WORTFARBEN[andere.art]}. In diesem Feld fehlt ein ${name}.`
      if (f.art === 2 && /^ge.*t$|end$/.test(k)) return `«${e}» ist eine Form des Verbs. Gesucht ist ein Adjektiv.`
      return `Beim ${name} passt das Wort noch nicht. ${f.tipp}`
    })
    const i = tipps.findIndex(Boolean)
    return i < 0 ? gut : nein(tipps[i], tipps.map((t): SpielMarke => (t ? 'fast' : 'richtig')))
  }
  if (s.art === 'sPlan') {
    const da = aufFeld(s, ein)
    if (s.loesungen.some((l) => l.every((k, f) => k === da[f]))) return { ...gut, marken: ein.map((x): SpielMarke => (x ? 'richtig' : '')) }
    if (s.tabelle) {
      const formen = s.loesungen[0].map((k) => s.karten[k]), falsch = da.map((k, i) => s.karten[k] !== formen[i])
      return nein(zeilenTipp(falsch.indexOf(true)), ein.map((x): SpielMarke => (falsch[Number(x)] ? 'fast' : 'richtig')))
    }
    if (s.treppe) {
      const rang = da.map((k) => s.loesungen[0].indexOf(k)), i = rang.findIndex((r, k) => r > rang[k + 1])
      if (rang.every((r, k) => r === rang.length - 1 - k)) return nein('Die Reihe stimmt, aber sie beginnt am falschen Ende. Drehe sie um.', ein.map((): SpielMarke => 'fast'))
      return nein(`Vergleiche «${s.karten[da[i]]}» und «${s.karten[da[i + 1]]}». ${s.treppe}`, ein.map((_, k): SpielMarke => (k === da[i] || k === da[i + 1] ? 'fast' : '')))
    }
    const f = da.findIndex((k, i) => s.arten[k] !== s.plan[i])
    if (s.bau && f >= 0) return nein(s.plan[f] === 18 ? `«${s.karten[da[f]]}» ist nicht der Stamm. Welcher Teil sagt, worum es geht?` : `«${s.karten[da[f]]}» ist der Stamm. Lege ihn auf das Feld «Stamm».`, ein.map((_, k): SpielMarke => (k === da[f] ? 'fast' : '')))
    const fremd = s.fallen ? da.find((k) => s.fallen![k]) : undefined
    if (fremd !== undefined) return nein(s.fallen![fremd], ein.map((_, k): SpielMarke => (k === fremd ? 'fast' : '')))
    if (s.feldTipps) { const i = da.findIndex((k, n) => k !== s.loesungen[0][n]); return nein(s.feldTipps[i].replace('■', s.karten[da[i]]), ein.map((_, k): SpielMarke => (k === da[i] ? 'fast' : ''))) }
    if (s.da) return nein('Die Wörter gehören zur Familie. Aber welche Wortart steht auf dem Feld? Tausche sie.', ein.map((x): SpielMarke => (x ? 'fast' : '')))
    if (f < 0) return nein('Alle Wortarten stimmen. Lies den Satz laut: Passt jedes Wort an seinen Platz?', ein.map((): SpielMarke => ''))
    return nein(`Auf Feld ${f + 1} liegt «${s.karten[da[f]]}». ${wortFrage(s.plan[f], s.arten[da[f]])}`, ein.map((x, k): SpielMarke => (x && s.arten[k] !== s.plan[Number(x)] ? 'fast' : '')))
  }
  /* Steht der erste Buchstabe schon da, darf man ihn trotzdem nochmals tippen */
  const roh = wortSchluessel(ein[0]), e = s.anfang && roh.startsWith(s.anfang + s.anfang) ? roh.slice(1) : roh
  if (s.richtig.some((r) => wortSchluessel(r) === e)) return s.genau && istGross(ein[0]) !== istGross(s.richtig[0]) ? nein('Das Wort stimmt. Schreibt man es hier gross oder klein?', ['fast']) : gut
  const f = s.fehler.find((x) => wortSchluessel(x.wert) === e)
  return nein(f?.text ?? (s.schwach && /te$/.test(e) ? `«${ein[0].trim()}» sagt man nicht. ${s.schwach}` : s.tipp), ['fast'])
}

/** Der Stamm in mehreren Wörtern: Tipp zum ersten Wort, das nicht stimmt */
function familienTipp(s: SatzSpiel, ein: string[], soll: string[], i: number): string {
  if (i >= 0 && s.fallen) return s.fallen[i]
  const k = i >= 0 ? i : ein.findIndex((x, j) => x !== soll[j]), von = s.reihen!.filter((a) => a <= k).at(-1)!, bis = s.reihen!.find((a) => a > k) ?? s.woerter.length
  const wort = `«${s.woerter.slice(von, bis).join('')}»`, etwas = ein.some((x, j) => j >= von && j < bis && x && soll[j])
  if (i < 0) return etwas ? `In ${wort} ist der Stamm noch zu kurz.` : `In ${wort} hat der Stamm noch keine Farbe.`
  return etwas ? `In ${wort} ist der Stamm zu lang. Vergleiche mit den anderen Wörtern.` : `In ${wort} stimmt der Stamm noch nicht. Vergleiche mit den anderen Wörtern.`
}
/** Vorsilbe (17), Stamm (18), Nachsilbe (19): Tipp zum ersten Fehler, ohne die Lösung */
function bausteinTipp(s: SatzSpiel, ein: string[], soll: string[]): string {
  const i = ein.findIndex((x, k) => x !== '' && x !== soll[k])
  if (s.reihen) return familienTipp(s, ein, soll, i)
  if (i < 0) return s.bausteine === 'buchstaben' ? 'Bis hier stimmt es. Male jeden Buchstaben an.' : 'Ein Baustein hat noch keine Farbe.'
  const [ist, war] = [Number(ein[i]), Number(soll[i])]
  if (s.bausteine === 'stuecke') return war === 18 ? `Prüfe «${s.woerter[i]}»: Sagt dieser Teil, worum es geht?` : `«${s.woerter[i]}» steht ${war === 17 ? 'vor' : 'hinter'} dem Stamm. ${ist === 18 ? 'Welcher Teil sagt, worum es geht?' : 'Welcher Name passt dazu?'}`
  if (war === 18) return ist === 17 ? 'Die Vorsilbe ist zu lang. Mit welchem Buchstaben beginnt der Stamm?' : 'Die Nachsilbe ist zu lang. Mit welchem Buchstaben hört der Stamm auf?'
  if (ist === 18) return `Der Stamm ist zu lang. Prüfe den ${war === 17 ? 'Anfang' : 'Schluss'} des Worts.`
  return 'Die Vorsilbe steht am Anfang, die Nachsilbe am Schluss. Prüfe deine Farben.'
}
/** Attribute (26), Nebensätze (28) oder ganze Satzglieder (4) antippen: teile sagt, welche Wörter zusammengehören */
const nurAntippen = (s: SatzSpiel) => !!s.teile && s.farben.length === 1 && [4, 26, 28].includes(s.farben[0])
function pruefeSatz(s: SatzSpiel, ein: string[]): SpielPruefung {
  const loesung = spielLoesungS(s), start = spielStartS(s)
  const falsch = ein.map((x, i) => x !== '' && x !== loesung[i] && (!s.mia || s.einzeln || x !== start[i]))
  const nein = (rueck: string, marken = falsch): SpielPruefung => ({ richtig: false, rueck, marken: marken.map((x): SpielMarke => (x ? 'fast' : '')) })
  if (ein.every((x, i) => x === loesung[i])) return { richtig: true, rueck: '', marken: ein.map((x, i): SpielMarke => (x && x !== start[i] ? 'richtig' : '')) }
  if (s.bausteine) return nein(bausteinTipp(s, ein, loesung))
  if (nurAntippen(s)) {
    const i = falsch.indexOf(true), teil = s.teile!, halb = ein.findIndex((x, k) => x && teil.some((t, j) => t === teil[k] && !ein[j]))
    return nein(i >= 0 ? s.fallen![i] : halb >= 0 ? `Zu «${nurWort(s.woerter[halb])}» gehört noch mehr. Tippe alle Wörter an, die zusammengehören.` : s.fehlt!)
  }
  if (s.farbTipps) {
    /* Satzglieder: Der Tipp prüft die gewählte Farbe, ohne die richtige zu nennen */
    const teil = s.teile!, i = falsch.indexOf(true), tipp = i < 0 ? '' : s.farbTipps[Number(ein[i])].replace('■', teil[i])
    if (s.mia) {
      const neu = ein.map((x, k) => x !== s.mia![k]), gut = neu.findIndex((x, k) => x && s.mia![k] === s.richtig[k])
      if (gut >= 0) return nein(`«${teil[gut]}» war schon richtig. ${s.belege![gut]}`, neu.map((x, k) => x && teil[k] === teil[gut]))
      if (i >= 0) return nein(`Hier war ein Fehler. Aber die neue Farbe passt noch nicht. ${tipp}`)
      const halb = neu.findIndex((x, k) => x && teil.some((t, j) => t === teil[k] && !neu[j]))
      return nein(halb >= 0 ? `Male alle Wörter von «${teil[halb]}» an.` : 'Das stimmt. Ein Fehler fehlt noch.')
    }
    if (i >= 0) return nein(tipp)
    const verb = loesung.flatMap((x, k) => (x === '20' ? [k] : [])), zwei = new Set(verb.map((k) => teil[k])).size > 1
    if (zwei && verb.some((k) => ein[k]) && verb.some((k) => !ein[k])) return nein(ein[verb[0]] ? 'Das Prädikat hat hier zwei Teile. Schau ganz am Schluss.' : 'Das Prädikat hat hier zwei Teile. Einer fehlt noch.')
    return nein('Bis hier stimmt es. Male auch die übrigen Wörter an.')
  }
  const fuenf = s.farben.length > 1 && s.farben.includes(5)
  if (s.mia && s.satzNr) {
    /* Zeitformen: Mia hat ganze Verben falsch angemalt, auch solche aus zwei Teilen */
    const nr = s.satzNr, neu = ein.map((x, i) => x !== s.mia![i]), gut = neu.findIndex((x, i) => x && s.mia![i] === s.richtig[i])
    if (gut >= 0) return nein(`«${nurWort(s.woerter[gut])}» hat Mia richtig angemalt. ${s.belege![gut]}`, neu.map((x, i) => x && nr[i] === nr[gut]))
    const i = falsch.indexOf(true)
    if (i >= 0) return nein(`Diesen Fehler hast du gefunden. Aber die neue Farbe passt noch nicht. Prüfe alle Teile von diesem Verb.`)
    const halb = neu.findIndex((x, k) => x && nr.some((n, j) => n === nr[k] && s.richtig[j] && !neu[j]))
    return nein(halb >= 0 ? 'Dieses Verb hat zwei Teile. Male beide an.' : 'Bis hier stimmt es. Ein Fehler von Mia fehlt noch.')
  }
  if (s.mia && s.teile) {
    /* Fälle: Mia hat ganze Satzteile falsch angemalt */
    const teil = s.teile, neu = ein.map((x, i) => x !== s.mia![i]), gut = neu.findIndex((x, i) => x && s.mia![i] === s.richtig[i])
    if (gut >= 0) return nein(`«${teil[gut]}» hat Mia richtig angemalt. Prüfe einen anderen Satzteil.`, teil.map((t, i) => t === teil[gut] && neu[i]))
    const i = falsch.indexOf(true)
    if (i >= 0) return nein(`Diesen Fehler hast du gefunden. Aber passt die Frage «${FALLFRAGE[Number(ein[i]) - 6]}?» zu «${teil[i]}»?`)
    const halb = neu.findIndex((x, k) => x && teil.some((t, j) => t === teil[k] && !neu[j]))
    return nein(halb >= 0 ? `Male den ganzen Satzteil «${teil[halb]}» an.` : 'Bis hier stimmt es. Mia hat noch einen Satzteil falsch angemalt.')
  }
  if (s.mia) {
    /* Ein Wort, das Mia richtig angemalt hat */
    const gut = ein.findIndex((x, i) => (s.einzeln ? x !== '' && !loesung[i] : x !== s.mia![i] && s.mia![i] === s.richtig[i]))
    if (gut >= 0) return nein(`«${nurWort(s.woerter[gut])}» hat Mia richtig angemalt: ${s.belege![gut]}. Prüfe ein anderes Wort.`, ein.map((_, i) => i === gut))
    if (fuenf && falsch.some(Boolean)) { const i = falsch.indexOf(true); return nein(`«${nurWort(s.woerter[i])}» braucht noch eine andere Farbe. ${wortFrage(Number(ein[i]), Number(s.richtig[i]))}`) }
    if (falsch.some(Boolean)) return nein(falsch.filter(Boolean).length > 1 ? 'Du hast die richtigen Wörter gefunden, aber ihre neuen Farben stimmen noch nicht. Mache die Probe.' : `«${nurWort(s.woerter[falsch.indexOf(true)])}» braucht noch eine andere Farbe. Mache die Probe.`)
    return nein(s.offen ? 'Bis hier stimmt es. Mia hat aber noch mehr falsch angemalt.' : 'Ein Wort hat noch die falsche Farbe.')
  }
  const n = falsch.filter(Boolean).length, fehlt = loesung.filter((x, i) => x && !ein[i]).length
  /** Frage zur gewählten Farbe. Sie sagt nicht, welche Farbe stimmt */
  const dort = (f: string, wo: string) => [`Benennt es ${wo} etwas?`, `Sagt es ${wo}, was geschieht?`, `Sagt es ${wo}, wie etwas ist?`, `Begleitet es ${wo} ein Nomen?`, '', `Bleibt es ${wo} immer gleich?`][Number(f)]
  if (s.nur) {
    const i = falsch.indexOf(true), was = s.worte ? ['Eine Lücke ist', 'Lücken sind'] : ['Ein Wort ist', 'Wörter sind']
    if (i < 0) return nein(`${fehlt === 1 ? was[0] : `${fehlt} ${was[1]}`} noch ${s.worte ? 'leer' : 'nicht angemalt'}.`)
    const w = nurWort(s.woerter[i]), doppelt = s.nur.filter((k) => nurWort(s.woerter[k]) === w).length > 1
    return nein(s.fragen?.[i] || `Prüfe «${w}»${doppelt ? ` an der ${s.nur.indexOf(i) ? 'zweiten' : 'ersten'} Stelle` : ''}: ${dort(ein[i], doppelt ? 'dort' : 'hier')}`)
  }
  if (s.farben[0] > 9) {
    /* Formen des Verbs, das Kind sucht die Verben selbst */
    const i = falsch.indexOf(true)
    return nein(i >= 0 ? s.fallen![i] : s.fehlt ? s.fehlt : s.farben.length === 1 ? 'Das Verb hat noch einen Teil. Lies den Satz bis zum Schluss.' : 'Ein Verb fehlt noch. Lies den Satz bis zum Schluss.')
  }
  if (s.farben[0] > 5) {
    /* Satzteile in den Farben der Fälle */
    const i = falsch.indexOf(true)
    if (i >= 0) return nein(s.fallen?.[i] || (loesung[i] ? `Prüfe «${s.teile?.[i] || nurWort(s.woerter[i])}»: Passt die Frage «${FALLFRAGE[Number(ein[i]) - 6]}?» dazu?` : `«${nurWort(s.woerter[i])}» gehört zu keinem der gesuchten Satzteile.`))
    const teil = s.farben.map((f) => loesung.flatMap((x, k) => (x === String(f) ? [k] : []))).map((l) => ({ da: l.filter((k) => ein[k]), weg: l.filter((k) => !ein[k]).length }))
    const halb = teil.find((t) => t.weg && t.da.length)
    if (halb) return nein(`Zu «${halb.da.map((k) => nurWort(s.woerter[k])).join(' ')}» ${halb.weg === 1 ? 'gehört noch ein Wort' : `gehören noch ${halb.weg} Wörter`}.`)
    return nein(`Der ${WORTFARBEN[s.farben[teil.findIndex((t) => t.weg)]]} fehlt noch.`)
  }
  if (s.saetze) {
    const i = falsch.indexOf(true), w = s.woerter[Math.max(i, 0)]
    if (i < 0) return nein(fehlt === 1 ? 'Ein Wort ist noch nicht angemalt.' : `${fehlt} Wörter sind noch nicht angemalt.`)
    return nein(w === '?' ? 'Diese Wortart passt nicht in die Lücke. Lies den Satz laut.' : `Prüfe «${w}»${s.saetze.length > 1 ? ` im ${['ersten', 'zweiten', 'dritten'][i]} Satz` : ''}: ${dort(ein[i], 'dort')}`)
  }
  if (s.farben.length === 1 && s.farben[0] === 1) {
    if (n) { const i = falsch.indexOf(true), w = nurWort(s.woerter[i]); return nein(s.fallen?.[i] || `«${w}» gehört nicht zum Verb. Was geschieht in diesem Satz?`) }
    return nein(s.fehlt ?? `Das Verb hat noch einen Teil. Lies den Satz ${ein[loesung.findIndex(Boolean)] ? 'bis zum Schluss' : 'von Anfang an'}.`)
  }
  if (s.farben.length === 1 && s.farben[0] === 5) {
    if (n) return nein(s.fallen![falsch.indexOf(true)])
    return nein(`${fehlt === 1 ? 'Ein Wort fehlt' : `${fehlt} Wörter fehlen`} noch. ${s.fehlt}`)
  }
  if (s.farben.length === 1 && s.farben[0] > 2) {
    const i = falsch.indexOf(true)
    if (i >= 0) return nein(s.fallen?.[i] || (i && /^[A-ZÄÖÜ]/.test(s.woerter[i]) ? `«${nurWort(s.woerter[i])}» ist selbst ein Nomen. Gesucht sind Wörter, die ein Nomen begleiten oder ersetzen.` : '') || `«${nurWort(s.woerter[i])}» ist kein Pronomen. Es begleitet kein Nomen und steht nicht für eines.`)
    if (s.farben[0] === 4) return nein(s.plan ? 'Dieser Satz passt. Ein Satz fehlt noch.' : `${fehlt === 1 ? 'Ein Wort fehlt' : `${fehlt} Wörter fehlen`} noch.${s.fehlt ? ` ${s.fehlt}` : ''}`)
    return nein(`${fehlt === 1 ? 'Ein Pronomen fehlt' : `${fehlt} Pronomen fehlen`} noch. Prüfe auch die kleinen Wörter.`)
  }
  if (fuenf && n) { const i = falsch.indexOf(true); return nein(`${n === 1 ? 'Ein Wort stimmt' : `${n} Wörter stimmen`} noch nicht. Prüfe «${nurWort(s.woerter[i])}»: ${wortFrage(Number(ein[i]), Number(s.richtig[i]))}`) }
  if (n) return nein(n === 1 ? 'Ein Wort stimmt noch nicht. Mache die Probe.' : `${n} Wörter stimmen noch nicht. Mache bei jedem die Probe.`)
  return nein(fehlt === 1 ? 'Ein Wort fehlt noch.' : `${fehlt} Wörter fehlen noch.`)
}
