/* Lektion 2 «Muster, die weiterwachsen» (1. Sek). Schritt 1: Die Tabelle (Lernziel tv-1-3).
   Reihen aus Plättchen: Startstück s und Gruppen mit je k Plättchen, Figur n hat s + k ⋅ n Plättchen.
   Die Stationen sind Regel-Stationen im Aufbau von Lektion 1 (Einstieg der Lehrperson, Eingabe im Bild, Führung, Übungsvorschlag).
   Alle Zahlen hängen vom Kind ab. In der Lektion gibt es keine Coins und keine Sterne, Hinweise sind gratis. */
import type { AufgabeTeil } from './types'
import { hoelzchenErklaerung, waechstumErklaerung } from './vorlagen'
import { LEICHTE_FORMEN, type HoelzchenForm } from './hoelzchen'
import { hash, zufall } from './plaettchen'
import { fuehre, klassenKind, mitErsatz, PLATZ_MAX, vierZahlen, type KontrollAufgabe, type Regel, type RegelAufgabe, type RegelBild, type RegelEinstieg, type RegelLuecke, type Schritt, type Seeds, type Station } from './lernenL1'

type Niveau = 'leicht' | 'mittel' | 'schwer'
type Zufall = ReturnType<typeof zufall>

/** Startstück s, Zuwachs k und die Zahl der Spalten in der Tabelle pro Niveau */
const BEREICH = {
  leicht: { s: [1, 6], k: [2, 7], spalten: 5 },
  mittel: { s: [1, 6], k: [3, 8], spalten: 6 },
  schwer: { s: [1, 7], k: [3, 9], spalten: 7 },
} as const
const MINI: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack' }

interface Reihe { s: number; k: number; A: (n: number) => number }
function reihe(r: Zufall, niveau: Niveau): Reihe {
  const b = BEREICH[niveau]
  const s = r.int(b.s[0], b.s[1])
  const k = r.int(b.k[0], b.k[1])
  return { s, k, A: (n) => s + k * n }
}
/** Eine Tabellenzeile: Zahlen der Figuren 1 bis n; die Figuren in «gesucht» sind noch unbekannt (null) */
const zeile = (d: Reihe, n: number, gesucht: number[] = []): (number | null)[] => Array.from({ length: n }, (_, i) => (gesucht.includes(i + 1) ? null : d.A(i + 1)))

const zahl = (frage: string, richtig: number, etikett: string, hinweise: string[], extra: Partial<AufgabeTeil> = {}): AufgabeTeil => ({
  frage, art: 'zahl', richtig: String(richtig), etikett, hinweise, ...extra,
})
const wahl = (frage: string, antworten: string[], richtig: string, hinweise: string[], extra: Partial<AufgabeTeil> = {}): AufgabeTeil => ({
  frage, art: 'wahl', antworten, richtig: String(antworten.indexOf(richtig)), hinweise, ...extra,
})
/* ---------- Bausteine im Standard von Lektion 1 (Regel-Stationen) ---------- */
/** Satzteile für eine Aufzählung von c Lücken: «…, …, … und …» */
const aufzaehlung = (c: number, vorn: string, ende = '.') => [vorn, ...Array.from({ length: c - 1 }, (_, i) => (i === c - 2 ? ' und ' : ', ')), ende]
const luecke = (richtig: number): RegelLuecke => ({ art: 'zahl', richtig: String(richtig) })
const bildZahlen = (zahlen: (number | null)[], mehr: { name: string; zahlen: (number | null)[] }[] = []): RegelBild => ({ art: 'zahlen', reihen: [{ name: mehr.length ? 'Reihe A' : '', zahlen }, ...mehr] })
const liste = (z: number[]) => z.join(', ')
const wahlLuecke = (optionen: string[], richtig: string): RegelLuecke => ({ art: 'wahl', optionen, richtig })

/** Einstieg der Lehrperson (nur mittel und schwer): eine andere Reihe als Tabelle, ein Satz pro «Weiter». Der Zuwachs ist nie der der Aufgabe. */
function einstiegL2(r: Zufall, niveau: Niveau, art: 'regel' | 'weiter', belegt: number[], saetze: (x: { reihe: number[]; e: number; dazu: string }) => string[], startstueck = false): RegelEinstieg | undefined {
  if (niveau === 'leicht') return undefined
  const e = r.wahl([3, 4, 5, 6, 7].filter((x) => !belegt.includes(x)))
  const b = startstueck ? r.int(e + 1, e + 6) : r.int(2, 9)
  const reihe = [0, 1, 2, 3].map((i) => b + e * i)
  return { art, reihe, e, saetze: saetze({ reihe, e, dazu: `${reihe[1]} − ${reihe[0]} = ${e}` }) }
}
const fuehren = (a: RegelAufgabe[], niveau: Niveau) => { if (niveau !== 'leicht') fuehre(a, niveau) }
const zuordnen = (reg: Regel, neu: (samen: number) => Regel, samen: number) => mitErsatz(reg, neu, samen)

/** Station 1: Die Tabelle ausfüllen. Die Lücken stehen direkt in der Tabelle. */
function ausfuellen(r: Zufall, niveau: Niveau, d: Reihe): Regel {
  const n = BEREICH[niveau].spalten
  const leer = Array.from({ length: n - 2 }, (_, i) => i + 2)
  const m = niveau === 'mittel' ? r.int(9, 10) : r.int(11, 13)
  const aufgaben: RegelAufgabe[] = [{
    teile: aufzaehlung(leer.length, 'Die fehlenden Zahlen sind '),
    luecken: leer.map((i) => luecke(d.A(i + 1))),
    imBild: leer,
    auftragText: 'Tippe die fehlenden Zahlen direkt in die Tabelle.',
    tipp: `Von Figur 1 zu Figur 2 kommen ${d.k} dazu. Bei jeder weiteren Figur kommt dasselbe dazu.`,
    hinweise: ['Wie gross ist der Abstand zwischen den ersten beiden Zahlen?', 'Zähle den Abstand zur letzten bekannten Zahl dazu.'],
  }, {
    teile: ['Von Figur zu Figur kommen immer ', ' dazu.'],
    luecken: Array.from({ length: n - 1 }, () => luecke(d.k)),
    bogen: true,
    auftragText: 'Schreibe auf jeden Bogen, wie viel von Figur zu Figur dazukommt.',
    tipp: 'Rechne: eine Zahl − die Zahl davor.',
    hinweise: ['Nimm zwei Zahlen, die nebeneinander stehen.'],
  }, {
    teile: ['Du rechnest eine Zahl so aus: ', '.'],
    luecken: [wahlLuecke(r.mischen(['Zahl davor + Zuwachs', 'Zahl davor − Zuwachs', 'Zahl davor ⋅ Zuwachs', 'Zahl davor + Figurnummer']), 'Zahl davor + Zuwachs')],
    tipp: 'Du gehst von Figur zu Figur. Die Zahl wird grösser.',
    hinweise: ['Wie bist du von der ersten zur zweiten Zahl gekommen?'],
  }]
  if (niveau !== 'leicht') {
    aufgaben.push({
      teile: [`Figur ${m} hat `, ' Plättchen.'],
      luecken: [luecke(d.A(m))],
      tipp: `Von Figur ${n} bis Figur ${m} sind es ${m - n} Sprünge. Bei jedem Sprung kommen ${d.k} dazu.`,
      hinweise: [`Wie viele Sprünge sind es von Figur ${n} bis Figur ${m}?`, `Rechne Sprünge ⋅ Zuwachs. Zähle das Ergebnis zur Zahl bei Figur ${n} dazu.`, `Figur ${n} hat ${d.A(n)} Plättchen. Von dort sind es ${m - n} Sprünge.`],
    })
  }
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegL2(r, niveau, 'weiter', [d.k], ({ reihe, e, dazu }) => [
      `Hier siehst du den Anfang einer anderen Reihe als Tabelle: ${liste(reihe.slice(0, 3))}.`,
      `Von Figur zu Figur kommen ${e} dazu: ${dazu}.`,
      `Die nächste Zahl ist ${reihe[2]} + ${e} = ${reihe[3]}.`]),
    bild: bildZahlen(zeile(d, n, leer.map((i) => i + 1))),
    bildText: 'Eine Tabelle mit Figurnummern und Zahlen, drei Zahlen fehlen',
    rede: `Die Tabelle zeigt, wie viele Plättchen jede Figur hat. Figur 1 hat ${d.A(1)} Plättchen.`,
    auftrag: 'Fülle die Tabelle aus.',
    aufgaben,
    lob: 'Merke dir: Von Figur zu Figur kommt immer gleich viel dazu. Damit füllst du die Tabelle aus.',
  }
}

/** Station 2: Karten in die Tabelle */
function karten(r: Zufall, niveau: Niveau, d: Reihe): Regel {
  const werte = [2, 3, 4, 5].map(d.A)
  const extra = [d.A(1), d.A(6), d.A(4) + 1, d.A(3) - 1].filter((x, i, l) => !werte.includes(x) && x > 0 && l.indexOf(x) === i)
  const stapel = r.mischen([...werte, ...extra.slice(0, niveau === 'leicht' ? 2 : 3)]).map(String)
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Figur 2 hat ', ', Figur 3 hat ', ', Figur 4 hat ', ' und Figur 5 hat ', '.'],
    luecken: werte.map((w) => ({ art: 'karte' as const, richtig: String(w) })),
    karten: stapel,
    tipp: `Von einer Figur zur nächsten kommen immer ${d.k} dazu. Beginne bei Figur 2.`,
    hinweise: ['Figur 1 steht schon in der Tabelle.', 'Die Zahlen werden von links nach rechts immer um dieselbe Zahl grösser.', `Rechne ${d.A(1)} + ${d.k}.`],
  }, {
    teile: ['Von Figur zu Figur kommen ', ' Plättchen dazu.'],
    luecken: [luecke(d.k)],
    tipp: 'Rechne: eine Zahl − die Zahl davor.',
    hinweise: ['Nimm zwei Zahlen, die nebeneinander stehen.'],
  }]
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegL2(r, niveau, 'weiter', [d.k], ({ reihe, e, dazu }) => [
      `Hier siehst du eine andere Reihe als Tabelle: ${liste(reihe.slice(0, 3))}.`,
      `Von Figur zu Figur kommen ${e} dazu: ${dazu}.`,
      `Die Karte für die nächste Figur ist ${reihe[2]} + ${e} = ${reihe[3]}. Die anderen Karten passen nicht.`]),
    bild: bildZahlen([d.A(1), null, null, null, null]),
    bildText: 'Eine Tabelle mit Figur 1 und vier leeren Feldern',
    rede: `Figur 1 hat ${d.A(1)} Plättchen. Unten liegen Zahlenkarten. Nicht jede Karte passt.`,
    auftrag: 'Ziehe jede Karte in das richtige Feld.',
    aufgaben,
    lob: 'Merke dir: Jede Zahl ist die Zahl davor plus der Zuwachs.',
  }
}

/** Station 3: Fehler in der Tabelle */
function fehlerStation(r: Zufall, niveau: Niveau, d: Reihe): Regel {
  const n = BEREICH[niveau].spalten
  const fe = r.int(2, n)
  const falsch = d.A(fe) + r.wahl([-2, -1, 1, 2, d.k, -d.k].filter((x) => x !== 0 && d.A(fe) + x > 0))
  const werte: (number | null)[] = zeile(d, n)
  werte[fe - 1] = falsch
  const optionen = Array.from({ length: n - 1 }, (_, i) => `Figur ${i + 2}`)
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Die falsche Zahl steht bei ', '.'],
    luecken: [wahlLuecke(optionen, `Figur ${fe}`)],
    tipp: 'Von Zahl zu Zahl muss immer gleich viel dazukommen. Suche die Stelle, an der es anders ist.',
    hinweise: ['Rechne den Abstand von jeder Zahl zur nächsten.', 'Die Abstände müssen alle gleich sein.'],
  }, {
    teile: [`Figur ${fe} hat in Wahrheit `, ' Plättchen.'],
    luecken: [luecke(d.A(fe))],
    tipp: `Bei den Figuren, die stimmen, kommen immer ${d.k} dazu.`,
    hinweise: ['Wie gross ist der Abstand bei den Figuren, die stimmen?', 'Rechne von der Figur davor weiter.'],
  }, {
    teile: ['Du erkennst die falsche Zahl daran, dass ', '.'],
    luecken: [wahlLuecke(r.mischen(['der Abstand zu den Nachbarzahlen nicht passt', 'die Zahl gerade ist', 'die Zahl am grössten ist', 'die Zahl kleiner als die erste Zahl ist']), 'der Abstand zu den Nachbarzahlen nicht passt')],
    tipp: 'Denke daran, was von Zahl zu Zahl immer gleich ist.',
    hinweise: ['Was ist bei einer richtigen Tabelle immer gleich?'],
  }]
  if (niveau === 'leicht') aufgaben[1].luecken = [{ art: 'wahl', optionen: vierZahlen(r, d.A(fe), [falsch, d.A(fe) + d.k, d.A(fe) - d.k, d.A(fe) + 1]), richtig: String(d.A(fe)) }]
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegL2(r, niveau, 'regel', [d.k], ({ reihe, e, dazu }) => [
      `Hier siehst du eine andere Reihe als Tabelle: ${liste(reihe)}.`,
      `Von Figur zu Figur muss der Abstand immer gleich sein: ${dazu}.`,
      `Passt ein Abstand nicht, ist dort eine Zahl falsch. Hier kommen jedes Mal ${e} dazu, es ist alles richtig.`]),
    bild: bildZahlen(werte),
    bildText: 'Eine Tabelle, in der eine Zahl falsch ist',
    rede: 'Ein Kind hat die Tabelle ausgefüllt. Eine Zahl stimmt nicht.',
    auftrag: 'Finde die falsche Zahl.',
    aufgaben,
    lob: 'Merke dir: Der Abstand von Zahl zu Zahl muss immer gleich sein. Wo er anders ist, steckt der Fehler.',
  }
}

/** Station 4: Die Regel aus der Tabelle ablesen */
function regelAusTabelle(r: Zufall, niveau: Niveau, d: Reihe): Regel {
  const n = niveau === 'leicht' ? 4 : 5
  const richtigSatz = `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen ${d.k} dazu.`
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Von Figur zu Figur kommen immer ', ' dazu.'],
    luecken: Array.from({ length: n - 1 }, () => luecke(d.k)),
    bogen: true,
    auftragText: 'Schreibe auf jeden Bogen, wie viel von Figur zu Figur dazukommt.',
    tipp: 'Rechne: eine Zahl − die Zahl davor.',
    hinweise: ['Nimm zwei Zahlen, die nebeneinander stehen.'],
  }, {
    teile: ['Der passende Satz lautet: ', ''],
    luecken: [wahlLuecke(r.mischen([
      richtigSatz,
      `Figur 1 hat ${d.k} Plättchen. Mit jeder Figur kommen ${d.A(1)} dazu.`,
      `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen immer mehr dazu.`,
      `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen ${d.A(1)} dazu.`]), richtigSatz)],
    tipp: 'Prüfe zwei Dinge: die Zahl bei Figur 1 und die Zahl, die dazukommt.',
    hinweise: ['Wie viele Plättchen hat Figur 1? Was kommt jedes Mal dazu?', 'Die Zahl, die dazukommt, ist nicht die Zahl von Figur 1.'],
  }, {
    teile: ['Das Startstück hat ', ' graue Plättchen.'],
    luecken: [niveau === 'leicht' ? { art: 'wahl', optionen: vierZahlen(r, d.s, [d.k, d.A(1), d.s + 1, d.s - 1]), richtig: String(d.s) } : luecke(d.s)],
    tipp: `Figur 1 besteht aus dem Startstück und einer Gruppe mit ${d.k} Plättchen.`,
    hinweise: ['Wie viele Plättchen von Figur 1 gehören zu einer Gruppe?', 'Ziehe die Gruppe von Figur 1 ab.'],
  }]
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegL2(r, niveau, 'regel', [d.k], ({ reihe, e, dazu }) => [
      `Hier siehst du eine andere Reihe als Tabelle: ${liste(reihe)}.`,
      `Der Zuwachs ist der Abstand von Figur zu Figur: ${dazu}.`,
      `Figur 1 hat ${reihe[0]} Plättchen. Davon sind ${e} eine Gruppe, das Startstück hat ${reihe[0]} − ${e} = ${reihe[0] - e}.`], true),
    bild: bildZahlen(zeile(d, n)),
    bildText: 'Eine Tabelle mit Figurnummern und Zahlen',
    rede: 'In der Tabelle steckt die Regel der Reihe.',
    auftrag: 'Lies die Regel aus der Tabelle.',
    aufgaben,
    lob: 'Merke dir: Der Abstand ist der Zuwachs. Wenn du ihn von Figur 1 abziehst, bleibt das Startstück.',
  }
}

/** Station 5: Weiter in der Tabelle */
function weiter(r: Zufall, niveau: Niveau, d: Reihe): Regel {
  const n = BEREICH[niveau].spalten + (niveau === 'schwer' ? 1 : 0)
  const bekannt = 3
  const leer = Array.from({ length: n - bekannt }, (_, i) => bekannt + i)
  const m = r.int(bekannt + 1, n - 1)
  const gross = niveau === 'leicht' ? r.int(8, 9) : niveau === 'mittel' ? r.int(10, 11) : r.int(12, 14)
  const aufgaben: RegelAufgabe[] = [{
    teile: aufzaehlung(leer.length, 'Die fehlenden Zahlen sind '),
    luecken: leer.map((i) => luecke(d.A(i + 1))),
    imBild: leer,
    auftragText: 'Tippe die fehlenden Zahlen direkt in die Tabelle.',
    tipp: `Von einer Figur zur nächsten kommen immer ${d.k} dazu.`,
    hinweise: ['Wie viel kommt von Figur zu Figur dazu?', 'Zähle den Zuwachs zur letzten bekannten Zahl dazu.'],
  }, {
    teile: [`Eine Figur hat ${d.A(m)} Plättchen. Das ist Figur `, '.'],
    luecken: [luecke(m)],
    tipp: `Die Zahlen werden von Figur zu Figur immer um ${d.k} grösser.`,
    hinweise: ['Suche die Zahl in der Tabelle.', 'Welche Figur steht über dieser Zahl?'],
  }, {
    teile: [`Figur ${gross} hat `, ' Plättchen.'],
    luecken: [luecke(d.A(gross))],
    tipp: `Von Figur ${n} bis Figur ${gross} sind es ${gross - n} Sprünge. Bei jedem Sprung kommen ${d.k} dazu.`,
    hinweise: ['Die Figur ist weit weg. Du musst nicht jede Zahl ausrechnen.', `Wie viele Sprünge sind es von Figur ${n} bis Figur ${gross}?`, `Rechne Sprünge ⋅ Zuwachs und zähle das Ergebnis zur Zahl bei Figur ${n} dazu.`],
  }]
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegL2(r, niveau, 'weiter', [d.k], ({ reihe, e, dazu }) => [
      `Hier siehst du den Anfang einer anderen Reihe als Tabelle: ${liste(reihe.slice(0, 3))}.`,
      `Von Figur zu Figur kommen ${e} dazu: ${dazu}.`,
      `Die nächste Zahl ist ${reihe[2]} + ${e} = ${reihe[3]}.`]),
    bild: bildZahlen(zeile(d, n, leer.map((i) => i + 1))),
    bildText: 'Eine Tabelle, die nur am Anfang ausgefüllt ist',
    rede: 'Die Tabelle zeigt nur die ersten drei Figuren. Rechne weiter.',
    auftrag: 'Fülle die Tabelle weiter aus.',
    aufgaben,
    lob: 'Merke dir: Mit dem Zuwachs kommst du Schritt für Schritt zu jeder Figur.',
  }
}

const ZUSAMMEN = ['Eine Tabelle ordnet jeder Figurnummer die Zahl der Plättchen zu.', 'Von Zeile zu Zeile kommt immer gleich viel dazu.', 'Passt eine Zahl nicht dazu, prüfe den Abstand zu den Nachbarzahlen.']

/** Station «Erklärung» zum Mitmachen: Tabelle mit einer Hölzchen-Reihe (wie bisher) */
function erklaerung(r: Zufall): Station {
  const form = r.wahl(LEICHTE_FORMEN)
  return { id: 't0', titel: 'Erklärung', lernziel: 'tv-1-3', erklaerung: { ...hoelzchenErklaerung(form), hoelzchenTabelleMitmach: { form, frage: { form: MINI[form] ?? 'treppe' } } } }
}

const TITEL_1 = ['Die Tabelle ausfüllen', 'Karten in die Tabelle', 'Fehler in der Tabelle', 'Die Regel aus der Tabelle', 'Weiter in der Tabelle']
function tabelleRegel(nr: 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Regel {
  const r = zufall(hash(`${kind}|l2-tabelle-${nr}-${niveau}|${samen}`))
  const d = reihe(r, niveau)
  const reg = [ausfuellen, karten, fehlerStation, regelAusTabelle, weiter][nr - 1](r, niveau, d)
  return reg
}

/** Eine Station von Schritt 1 (0 = Erklärung, 1 bis 5 = Aufgaben) */
export function tabelleStation(nr: 0 | 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Station {
  if (nr === 0) return erklaerung(zufall(hash(`${kind}|l2-tabelle-0-${niveau}|${samen}`)))
  return { id: `t${nr}`, titel: TITEL_1[nr - 1], lernziel: 'tv-1-3', regel: zuordnen(tabelleRegel(nr, kind, samen, niveau), (sm) => tabelleRegel(nr, kind, sm, niveau), samen) }
}

/** Schritt 1 der Lektion 2: Die Tabelle */
export function tabelleSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  const nummern = [0, 1, 2, 3, 4, 5] as const
  return { id: 'schritt-1', lernziel: 'tv-1-3', titel: 'Die Tabelle', zusammenfassung: ZUSAMMEN, stationen: nummern.map((n) => tabelleStation(n, kind, seeds[`t${n}`] ?? 1, niveau)) }
}

/* ===================== Schritt 2: Gleichmässig oder immer schneller? (tv-1-5) ===================== */
type Art = 'gleich' | 'schneller' | 'weniger'
/** Eine Reihe: Zahlen der Figuren 1, 2, 3 … und was von Figur zu Figur dazukommt (eine Zahl weniger) */
interface Folge { art: Art; zahlen: number[]; dazu: number[] }
const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']

/** Aus Start a, erstem Zuwachs d1 und Änderung e (0 = gleichmässig, + = immer mehr, − = immer weniger) */
function folgeAus(art: Art, a: number, d1: number, e: number, n: number): Folge {
  const dazu = Array.from({ length: n - 1 }, (_, i) => d1 + i * e)
  const zahlen = [a]
  for (const d of dazu) zahlen.push(zahlen[zahlen.length - 1] + d)
  return { art, zahlen, dazu }
}
function neueFolge(r: Zufall, niveau: Niveau, art: Art, n: number): Folge {
  if (art === 'gleich') return folgeAus('gleich', r.int(1, niveau === 'leicht' ? 6 : 9), r.int(2, niveau === 'leicht' ? 6 : 8), 0, n)
  if (art === 'schneller') {
    if (niveau === 'leicht') return folgeAus('schneller', r.int(1, 6), r.int(2, 5), r.int(1, 2), n)
    return folgeAus('schneller', r.int(1, 6), r.int(2, niveau === 'mittel' ? 5 : 6), r.int(1, niveau === 'mittel' ? 2 : 3), n)
  }
  const e = r.int(1, 2)
  return folgeAus('weniger', r.int(2, 8), r.int(e * (n - 2) + 3, e * (n - 2) + 6), -e, n)
}
/** Tabelle zur Reihe: Zeile «dazu» von Hand; 'bekannt' = so viele Figuren von links sind bekannt, die übrigen leuchten als Fragezeichen */
function tabelleZu(f: Folge, opt: { dazu?: 'alle' | 'nein'; unbekannt?: number[]; dazuGesucht?: number[]; dazuBekannt?: number[] } = {}): NonNullable<AufgabeTeil['tabelle']> {
  const zahlen = f.zahlen.map((z, i) => (opt.unbekannt?.includes(i + 1) ? null : z))
  if (opt.dazu === 'alle') return { zahlen, dazuZeile: [null, ...f.dazu.map((d, i) => (opt.unbekannt?.includes(i + 2) ? '?' as const : d))] }
  if (opt.dazuGesucht || opt.dazuBekannt) {
    return { zahlen, dazuZeile: [null, ...f.dazu.map((d, i) => (opt.dazuGesucht?.includes(i + 1) ? '?' as const : opt.dazuBekannt?.includes(i + 1) ? d : null))] }
  }
  return { zahlen }
}
const A_GLEICH = 'Ja, es kommt jedes Mal gleich viel dazu.'
const A_MEHR = 'Nein, es kommt jedes Mal mehr dazu.'
const A_WENIGER = 'Nein, es kommt jedes Mal weniger dazu.'
const A_UNKLAR = 'Das kann man nicht sagen.'
const richtigeArt = (a: Art) => (a === 'gleich' ? A_GLEICH : a === 'schneller' ? A_MEHR : A_WENIGER)
function wachstumFrage(r: Zufall, f: Folge, tab: AufgabeTeil['tabelle'], was: string): AufgabeTeil {
  return wahl(`${was} Wächst die Reihe gleichmässig?`, r.mischen([A_GLEICH, A_MEHR, A_WENIGER, A_UNKLAR]), richtigeArt(f.art),
    ['Rechne aus, wie viel von Figur zu Figur dazukommt.', 'Vergleiche die Zahlen, die dazukommen: Sind sie gleich, oder ändern sie sich?'], { tabelle: tab, tipp: 'Schau, was bei jedem Schritt dazukommt. Ist es jedes Mal dieselbe Zahl?' })
}

/** Einstieg für Schritt 2: eine Beispielreihe, bei der jedes Mal mehr dazukommt (nur mittel und schwer) */
function einstiegSchneller(r: Zufall, niveau: Niveau, art: 'regel' | 'weiter', saetze: (x: { reihe: number[]; dazu: number[]; text: string }) => string[]): RegelEinstieg | undefined {
  if (niveau === 'leicht') return undefined
  const d1 = r.int(2, 4)
  const s = r.int(1, 2)
  const dazu = [d1, d1 + s, d1 + 2 * s]
  const reihe = [r.int(1, 6)]
  for (const x of dazu) reihe.push(reihe[reihe.length - 1] + x)
  return { art, reihe, e: s, dazu, saetze: saetze({ reihe, dazu, text: `${dazu[0]}, dann ${dazu[1]}, dann ${dazu[2]}` }) }
}
const reiheMit = (f: Folge, name: string, leer: number[] = []) => ({ name, zahlen: f.zahlen.map((z, i) => (leer.includes(i) ? null : z)) })

function g1Dazu(r: Zufall, niveau: Niveau): Regel {
  const A = neueFolge(r, niveau, 'gleich', 5)
  const B = neueFolge(r, niveau, 'schneller', 5)
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Bei Reihe A kommen immer ', ' dazu.'],
    luecken: A.dazu.map(luecke),
    bogen: true,
    auftragText: 'Schreibe auf jeden Bogen, wie viel bei Reihe A von Figur zu Figur dazukommt.',
    tipp: 'Rechne: eine Zahl − die Zahl davor.',
    hinweise: ['Nimm zwei Zahlen, die nebeneinander stehen.'],
  }]
  for (const von of niveau === 'leicht' ? [1] : [1, 3]) {
    aufgaben.push({
      teile: [`Bei Reihe B kommen von Figur ${von} zu Figur ${von + 1} `, ' dazu.'],
      luecken: [luecke(B.dazu[von - 1])],
      tipp: `Rechne die Zahl von Figur ${von + 1} minus die Zahl von Figur ${von}.`,
      hinweise: ['Vergleiche die zwei Zahlen in der Tabelle.', 'Rechne die grössere Zahl minus die kleinere.'],
    })
  }
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegL2(r, niveau, 'regel', [A.dazu[0]], ({ reihe, e, dazu }) => [
      `Hier siehst du eine andere Reihe als Tabelle: ${liste(reihe)}.`,
      `Von Figur zu Figur wird der Abstand gerechnet: ${dazu}.`,
      `Das ist der Zuwachs: Es kommen ${e} dazu.`]),
    bild: { art: 'zahlen', reihen: [reiheMit(A, 'Reihe A'), reiheMit(B, 'Reihe B')] },
    bildText: 'Eine Tabelle mit zwei Reihen, Reihe A und Reihe B',
    rede: 'Hier siehst du zwei Reihen. Die Zahlen sind die Plättchen der Figuren 1 bis 5.',
    auftrag: 'Finde heraus, wie viel von Figur zu Figur dazukommt.',
    aufgaben,
    lob: 'Merke dir: Der Abstand von Zahl zu Zahl sagt, wie viel dazukommt.',
  }
}

function g2Waehlen(r: Zufall, niveau: Niveau): Regel {
  const arten: Art[] = niveau === 'schwer' ? r.mischen<Art>(['gleich', 'schneller', 'weniger']) : r.mischen<Art>(['gleich', 'schneller', 'gleich'])
  const folgen = arten.map((a) => neueFolge(r, niveau, a, 5))
  const aufgaben: RegelAufgabe[] = []
  if (niveau === 'leicht') {
    aufgaben.push({
      teile: ['Bei Reihe A kommen von Figur zu Figur ', ' dazu.'],
      luecken: folgen[0].dazu.map(luecke),
      bogen: true,
      auftragText: 'Schreibe auf jeden Bogen, wie viel bei Reihe A dazukommt.',
      tipp: 'Rechne: eine Zahl − die Zahl davor.',
      hinweise: ['Nimm zwei Zahlen, die nebeneinander stehen.'],
    })
  }
  folgen.forEach((f, i) => aufgaben.push({
    teile: [`Reihe ${'ABC'[i]}: `, ''],
    luecken: [wahlLuecke(r.mischen([A_GLEICH, A_MEHR, A_WENIGER, A_UNKLAR]), richtigeArt(f.art))],
    tipp: `Rechne bei Reihe ${'ABC'[i]} aus, wie viel von Figur zu Figur dazukommt. Ist es jedes Mal dieselbe Zahl?`,
    hinweise: ['Rechne aus, wie viel von Figur zu Figur dazukommt.', 'Vergleiche die Zahlen, die dazukommen: Sind sie gleich, oder ändern sie sich?'],
  }))
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegSchneller(r, niveau, 'regel', ({ reihe, text }) => [
      `Hier siehst du eine andere Reihe: ${liste(reihe)}.`,
      `Von Zahl zu Zahl kommen ${text} dazu.`,
      'Es kommt jedes Mal mehr dazu. Die Reihe wächst nicht gleichmässig, sondern immer schneller.']),
    bild: { art: 'zahlen', reihen: folgen.map((f, i) => reiheMit(f, `Reihe ${'ABC'[i]}`)) },
    bildText: 'Eine Tabelle mit drei Reihen',
    rede: 'Hier siehst du drei Reihen. Die Zahlen sind die Plättchen der Figuren 1 bis 5. Gleichmässig heisst: Es kommt jedes Mal gleich viel dazu.',
    auftrag: 'Prüfe, wie jede Reihe wächst.',
    aufgaben,
    lob: 'Merke dir: Bei einer gleichmässigen Reihe kommt jedes Mal gleich viel dazu.',
  }
}

function g3Naechste(r: Zufall, niveau: Niveau): Regel {
  const f = neueFolge(r, niveau, 'schneller', 6)
  const e = f.dazu[1] - f.dazu[0]
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Von Figur 3 zu Figur 4 kommen ', ' dazu.'],
    luecken: [luecke(f.dazu[2])],
    tipp: 'Rechne die Zahl von Figur 4 minus die Zahl von Figur 3.',
    hinweise: ['Vergleiche die Zahlen bei Figur 3 und Figur 4.', 'Rechne die grössere Zahl minus die kleinere.'],
  }, {
    teile: ['Von Figur 4 zu Figur 5 kommen ', ' dazu.'],
    luecken: [luecke(f.dazu[3])],
    tipp: `Von Figur 3 zu Figur 4 sind ${f.dazu[2]} dazugekommen. Der Zuwachs wächst jedes Mal um ${e}.`,
    hinweise: ['Wie viel ist bei den letzten Schritten dazugekommen? Wird es mehr oder weniger?', 'Es kommt jedes Mal gleich viel mehr dazu als beim Schritt davor.'],
  }, {
    teile: ['Figur 5 hat ', ' Plättchen und Figur 6 hat ', ' Plättchen.'],
    luecken: [luecke(f.zahlen[4]), luecke(f.zahlen[5])],
    imBild: [4, 5],
    auftragText: 'Tippe die fehlenden Zahlen direkt in die Tabelle.',
    tipp: `Zähle bei jedem Schritt den neuen Zuwachs dazu. Er wächst jedes Mal um ${e}.`,
    hinweise: ['Rechne zuerst, wie viel von Figur 4 zu Figur 5 dazukommt.', 'Rechne danach, wie viel von Figur 5 zu Figur 6 dazukommt.'],
  }]
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegSchneller(r, niveau, 'weiter', ({ reihe, dazu, text }) => [
      `Hier siehst du den Anfang einer anderen Reihe: ${liste(reihe.slice(0, 3))}.`,
      `Von Zahl zu Zahl kommen ${dazu[0]}, dann ${dazu[1]} dazu. Jedes Mal kommt mehr dazu.`,
      `Als Nächstes kommen ${dazu[2]} dazu: ${reihe[2]} + ${dazu[2]} = ${reihe[3]}. Alle Zuwächse: ${text}.`]),
    bild: { art: 'zahlen', reihen: [reiheMit(f, '', [4, 5])] },
    bildText: 'Eine Tabelle, in der Figur 5 und Figur 6 fehlen',
    rede: 'Bei dieser Reihe kommt jedes Mal mehr dazu. Führe die Reihe weiter.',
    auftrag: 'Finde die nächsten Zahlen.',
    aufgaben,
    lob: 'Merke dir: Bei einer Reihe, die immer schneller wächst, wird auch der Zuwachs jedes Mal grösser.',
  }
}

function g4Recht(r: Zufall, niveau: Niveau): Regel {
  const f = neueFolge(r, niveau, 'schneller', 5)
  const name = r.wahl(NAMEN)
  const richtig = 'Die Zahlen werden bei jeder Reihe grösser. Wichtig ist, wie viel dazukommt.'
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Von Figur 1 zu Figur 2 kommen ', ' dazu.'],
    luecken: [luecke(f.dazu[0])],
    tipp: 'Rechne die Zahl von Figur 2 minus die Zahl von Figur 1.',
    hinweise: ['Vergleiche die Zahlen bei Figur 1 und Figur 2.', 'Rechne die grössere Zahl minus die kleinere.'],
  }, {
    teile: ['Von Figur 4 zu Figur 5 kommen ', ' dazu.'],
    luecken: [luecke(f.dazu[3])],
    tipp: `Am Anfang sind ${f.dazu[0]} dazugekommen. Prüfe, ob es jetzt auch so viel ist.`,
    hinweise: ['Vergleiche die Zahlen bei Figur 4 und Figur 5.', 'Rechne die grössere Zahl minus die kleinere.'],
  }, {
    teile: [`An ${name}s Satz stimmt nicht: `, ''],
    luecken: [wahlLuecke(r.mischen([richtig, 'Die Zahlen werden gar nicht grösser.', 'Gleichmässig heisst, dass die Zahlen gerade sind.', 'Die Zahlen werden immer kleiner.']), richtig)],
    tipp: 'Gleichmässig sagt etwas darüber, wie viel von Figur zu Figur dazukommt.',
    hinweise: ['Werden die Zahlen bei einer Reihe, die immer schneller wächst, auch grösser?', 'Gleichmässig sagt etwas darüber, wie viel dazukommt.'],
  }]
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegSchneller(r, niveau, 'regel', ({ reihe, text }) => [
      `Hier siehst du eine andere Reihe: ${liste(reihe)}.`,
      `Die Zahlen werden grösser. Von Zahl zu Zahl kommen ${text} dazu.`,
      'Es kommt nicht gleich viel dazu. Die Reihe wächst also nicht gleichmässig.']),
    bild: { art: 'zahlen', reihen: [reiheMit(f, '')] },
    bildText: 'Eine Tabelle mit fünf Figuren',
    rede: `${name} sagt: «Die Reihe wächst gleichmässig, weil die Zahlen immer grösser werden.»`,
    auftrag: `Prüfe, ob ${name} recht hat.`,
    aufgaben,
    lob: 'Merke dir: Dass die Zahlen grösser werden, sagt noch nichts. Es kommt darauf an, wie viel dazukommt.',
  }
}

function g5Vergleich(r: Zufall, niveau: Niveau): Regel {
  const A = neueFolge(r, niveau, 'gleich', 6)
  let B = neueFolge(r, niveau, 'schneller', 6)
  for (let i = 0; i < 20 && B.zahlen[5] === A.zahlen[5]; i++) B = neueFolge(r, niveau, 'schneller', 6)
  const mehr = A.zahlen[5] > B.zahlen[5] ? 'Reihe A' : 'Reihe B'
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Reihe A: Figur 5 hat ', ' Plättchen und Figur 6 hat ', ' Plättchen.'],
    luecken: [luecke(A.zahlen[4]), luecke(A.zahlen[5])],
    imBild: [4, 5],
    auftragText: 'Tippe die fehlenden Zahlen von Reihe A direkt in die Tabelle.',
    tipp: 'Bei Reihe A kommt jedes Mal gleich viel dazu.',
    hinweise: ['Wie viel kommt bei Reihe A jedes Mal dazu?', 'Zähle es zur letzten Zahl dazu.'],
  }, {
    teile: ['Reihe B: Figur 5 hat ', ' Plättchen und Figur 6 hat ', ' Plättchen.'],
    luecken: [luecke(B.zahlen[4]), luecke(B.zahlen[5])],
    tipp: 'Bei Reihe B kommt jedes Mal gleich viel mehr dazu als beim Schritt davor.',
    hinweise: ['Wie viel kommt bei Reihe B von Figur zu Figur dazu? Wird es mehr oder weniger?', 'Es kommt jedes Mal gleich viel mehr dazu als beim Schritt davor.'],
  }, {
    teile: ['Bei Figur 6 hat mehr Plättchen: ', '.'],
    luecken: [wahlLuecke(['Reihe A', 'Reihe B', 'Beide gleich viele', 'Das kann man nicht wissen'], mehr)],
    tipp: 'Vergleiche die zwei Zahlen, die du ausgerechnet hast.',
    hinweise: ['Vergleiche die Zahlen bei Figur 6.'],
  }, {
    teile: ['Reihe B wächst immer schneller. Das heisst: ', '.'],
    luecken: [wahlLuecke(r.mischen(['Bei B kommt jedes Mal mehr dazu', 'Bei B wird mit mehr Plättchen angefangen', 'Bei B kommt jedes Mal gleich viel dazu', 'Bei B sind die Zahlen kleiner']), 'Bei B kommt jedes Mal mehr dazu')],
    tipp: 'Denke daran, wie viel von Figur zu Figur dazukommt.',
    hinweise: ['Denke an den Abstand von Zahl zu Zahl.', 'Es geht darum, wie viel von Figur zu Figur dazukommt.'],
  }]
  fuehren(aufgaben, niveau)
  return {
    einstieg: niveau === 'leicht' ? undefined : einstiegVergleich(r),
    bild: { art: 'zahlen', reihen: [reiheMit(A, 'Reihe A', [4, 5]), reiheMit(B, 'Reihe B', [4, 5])] },
    bildText: 'Eine Tabelle mit zwei Reihen, Reihe A und Reihe B',
    rede: 'Reihe A wächst gleichmässig. Reihe B wächst immer schneller. Von beiden fehlen die letzten zwei Zahlen.',
    auftrag: 'Vergleiche die beiden Reihen.',
    aufgaben,
    lob: 'Merke dir: Wer immer schneller wächst, überholt irgendwann die gleichmässige Reihe.',
  }
}
/** Einstieg «Zwei Reihen vergleichen»: eine gleichmässige und eine immer schneller wachsende Beispielreihe */
function einstiegVergleich(r: Zufall): RegelEinstieg {
  const e = r.int(3, 5)
  const bX = r.int(2, 5)
  const rX = [0, 1, 2, 3].map((i) => bX + e * i)
  const d1 = r.int(2, 3)
  const bY = bX + r.int(0, 3)
  const dY = [d1, d1 + 1, d1 + 2]
  const rY = [bY]
  for (const x of dY) rY.push(rY[rY.length - 1] + x)
  return { art: 'regel', reihe: rX, e, saetze: [
    `Hier siehst du zwei andere Reihen. Reihe X: ${liste(rX)}.`,
    `Bei Reihe X kommen immer ${e} dazu. Sie wächst gleichmässig.`,
    `Bei einer Reihe, die immer schneller wächst, kommt jedes Mal mehr dazu, zum Beispiel ${dY[0]}, dann ${dY[1]}, dann ${dY[2]}: ${liste(rY)}.`,
  ] }
}

const ZUSAMMEN_2 = ['Gleichmässig: Es kommt jedes Mal gleich viel dazu.', 'Immer schneller: Es kommt jedes Mal mehr dazu.', 'Der Abstand von Zahl zu Zahl zeigt den Unterschied.']
const TITEL_2 = ['Was kommt dazu?', 'Gleichmässig oder schneller?', 'Die nächste Zahl', 'Wer hat recht?', 'Zwei Reihen vergleichen']
function wachstumRegel(nr: 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Regel {
  const r = zufall(hash(`${kind}|l2-wachstum-${nr}-${niveau}|${samen}`))
  return [g1Dazu, g2Waehlen, g3Naechste, g4Recht, g5Vergleich][nr - 1](r, niveau)
}
/** Eine Station von Schritt 2 (0 = Erklärung, 1 bis 5 = Aufgaben) */
export function wachstumStation(nr: 0 | 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Station {
  if (nr === 0) {
    const r = zufall(hash(`${kind}|l2-wachstum-0-${niveau}|${samen}`))
    const gleiche: HoelzchenForm[] = ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke']
    return { id: 'g0', titel: 'Erklärung', lernziel: 'tv-1-5', erklaerung: waechstumErklaerung(r.wahl(gleiche), r.int(0, 3)) }
  }
  return { id: `g${nr}`, titel: TITEL_2[nr - 1], lernziel: 'tv-1-5', regel: mitErsatz(wachstumRegel(nr, kind, samen, niveau), (sm) => wachstumRegel(nr, kind, sm, niveau), samen) }
}
export function wachstumSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  return { id: 'schritt-2', lernziel: 'tv-1-5', titel: 'Gleichmässig oder immer schneller?', zusammenfassung: ZUSAMMEN_2, stationen: ([0, 1, 2, 3, 4, 5] as const).map((n) => wachstumStation(n, kind, seeds[`g${n}`] ?? 1, niveau)) }
}

/** Alle Schritte der Lektion 2 (Schritt 1: Tabelle, Schritt 2: gleichmässig oder immer schneller) */
export function lektion2Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return [tabelleSchritt(kind, niveau, seeds), wachstumSchritt(kind, niveau, seeds)]
}

/* ---------- Lernkontrolle (Lernziele tv-1-3 und tv-1-5) ---------- */
interface Opt { kind: string; samen: number; platz?: number; klasse?: string }
/** Alle Kombinationen aus Startstück, Zuwachs und Fehlerstelle; der Platz springt in Fünferschritten durch die Liste, also bekommt jeder Platz eine eigene */
function kombi(niveau: Niveau, o: Opt): { s: number; k: number; fe: number } {
  const b = BEREICH[niveau]
  const liste: { s: number; k: number; fe: number }[] = []
  for (let s = b.s[0]; s <= b.s[1]; s++) for (let k = b.k[0]; k <= b.k[1]; k++) for (const fe of [2, 3, 4, 5]) liste.push({ s, k, fe })
  const wurzel = o.platz !== undefined && o.klasse ? `klasse-${o.klasse}` : o.kind
  return liste[(hash(`${wurzel}#kontrolle2#${o.samen}`) + (o.platz ?? 0) * 5) % liste.length]
}
/** Pro Lernziel zwei Aufgaben (Tabelle füllen und Fehler finden; gleichmässig oder schneller und die nächste Zahl), in jedem Niveau */
export function kontrolleL2(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const o: Opt = { kind, samen, platz, klasse }
  const { s, k, fe } = kombi(niveau, o)
  const d: Reihe = { s, k, A: (n) => s + k * n }
  const r = zufall(hash(`${kind}|${platz}|kontrolle2|${s}|${k}|${samen}`))
  const n = BEREICH[niveau].spalten
  const a: AufgabeTeil[] = [
    zahl(`Figur 1 hat ${d.A(1)} Plättchen. Bei jeder neuen Figur kommen ${k} dazu. Wie viele Plättchen hat Figur 4?`, d.A(4), 'Plättchen:', ['Rechne von Figur zu Figur weiter.'], { tabelle: { zahlen: zeile(d, 4, [2, 3, 4]) } }),
    zahl(`Wie viele Plättchen hat Figur ${n}?`, d.A(n), 'Plättchen:', ['Rechne weiter.'], { tabelle: { zahlen: zeile(d, n, Array.from({ length: n - 1 }, (_, i) => i + 2)) } }),
  ]
  const falsch = d.A(fe) + r.wahl([-2, -1, 1, 2, k, -k].filter((x) => x !== 0 && d.A(fe) + x > 0))
  const werte: (number | null)[] = zeile(d, n)
  werte[fe - 1] = falsch
  const b: AufgabeTeil[] = [
    wahl('Bei welcher Figur ist die Zahl falsch?', Array.from({ length: n - 1 }, (_, i) => `Figur ${i + 2}`), `Figur ${fe}`, ['Prüfe den Abstand zwischen den Zahlen.'], { tabelle: { zahlen: werte } }),
    zahl(`Wie viele Plättchen hat Figur ${fe} wirklich?`, d.A(fe), 'Richtig:', ['Rechne von einer Figur, die stimmt.'], { tabelle: { zahlen: werte } }),
  ]
  /* Gleichmässig oder immer schneller (tv-1-5): Startwert, erster Zuwachs und Änderung kommen aus derselben Kombination */
  const d1 = 2 + (k % 4)
  const e = 1 + (fe % 2)
  const F = folgeAus('schneller', s, d1, e, 6)
  const G = folgeAus('gleich', s, k, 0, 5)
  const tauschen = (fe + k) % 2 === 0
  const c: AufgabeTeil[] = (tauschen ? [G, F] : [F, G]).map((f, i) => wachstumFrage(r, f, tabelleZu(f.art === 'schneller' ? { ...f, zahlen: f.zahlen.slice(0, 5), dazu: f.dazu.slice(0, 4) } : f), `Reihe ${'AB'[i]}.`))
  const dd: AufgabeTeil[] = [
    zahl(`Bei dieser Reihe kommt jedes Mal mehr dazu. Welche Zahl gehört zu Figur 5?`, F.zahlen[4], 'Plättchen:', ['Wie viel ist zuletzt dazugekommen? Wird es mehr oder weniger?'], { tabelle: tabelleZu(F, { unbekannt: [5, 6], dazuBekannt: [1, 2, 3], dazuGesucht: [4] }) }),
    zahl('Welche Zahl gehört zu Figur 6?', F.zahlen[5], 'Plättchen:', ['Wie viel kommt von Figur 5 zu Figur 6 dazu?'], { tabelle: { zahlen: F.zahlen.map((z, i) => (i === 5 ? null : z)), dazuZeile: [null, F.dazu[0], F.dazu[1], F.dazu[2], F.dazu[3], '?'] } }),
  ]
  const alle: KontrollAufgabe[] = [
    { id: 'k1', station: 't1', lernziel: 'tv-1-3', titel: 'Die Tabelle ausfüllen', teile: a },
    { id: 'k2', station: 't3', lernziel: 'tv-1-3', titel: 'Fehler in der Tabelle', teile: b },
    { id: 'k3', station: 'g2', lernziel: 'tv-1-5', titel: 'Gleichmässig oder schneller?', teile: c },
    { id: 'k4', station: 'g3', lernziel: 'tv-1-5', titel: 'Die nächste Zahl', teile: dd },
  ]
  return alle
}

/* ---------- Jedes Kind andere Zahlen (wie in Lektion 1): Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe ---------- */
const PLATZ_CACHE = new Map<string, Record<string, number[]>>()
export function platzSamenL2(niveau: Niveau, klasse: string): Record<string, number[]> {
  const ck = `${niveau}|${klasse}`
  const da = PLATZ_CACHE.get(ck)
  if (da) return da
  const start = hash(`platz2|${klasse}|${niveau}`) % 100000
  const kind = klassenKind(klasse)
  const liste: Record<string, number[]> = {}
  const gesehen: Record<string, Set<string>> = {}
  const stationIds = lektion2Niveau(niveau, kind).flatMap((sch) => sch.stationen.map((st) => st.id))
  for (let i = 0; i < 400; i++) {
    const samen = start + i + 1
    const ids: Seeds = Object.fromEntries(stationIds.map((id) => [id, samen]))
    let alleVoll = true
    for (const sch of lektion2Niveau(niveau, kind, ids)) for (const st of sch.stationen) {
      const g = (gesehen[st.id] ??= new Set())
      const li = (liste[st.id] ??= [])
      if (li.length >= PLATZ_MAX) continue
      alleVoll = false
      const schluessel = JSON.stringify({ ...st, erklaerung: undefined })
      if (g.has(schluessel)) continue
      g.add(schluessel)
      li.push(samen)
    }
    if (alleVoll && i > 0) break
  }
  PLATZ_CACHE.set(ck, liste)
  return liste
}
export function seedsFuerPlatzL2(niveau: Niveau, klasse: string, platz: number): Seeds {
  const out: Seeds = {}
  for (const [id, li] of Object.entries(platzSamenL2(niveau, klasse))) out[id] = li[platz % li.length]
  return out
}
