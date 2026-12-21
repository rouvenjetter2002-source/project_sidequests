/* Lektion 2 «Muster, die weiterwachsen» (1. Sek). Schritt 1: Die Tabelle (Lernziel tv-1-3).
   Reihen aus Plättchen: Startstück s und Gruppen mit je k Plättchen, Figur n hat s + k ⋅ n Plättchen.
   Jede Station ist eine Aufgabe mit mehreren Teilen (Eingabe, Auswahl, Karten) und einer Tabelle darüber.
   Alle Zahlen hängen vom Kind ab. In der Lektion gibt es keine Coins und keine Sterne, Hinweise sind gratis. */
import type { AufgabeTeil } from './types'
import { hoelzchenErklaerung } from './vorlagen'
import { LEICHTE_FORMEN, type HoelzchenForm } from './hoelzchen'
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type Station } from './lernenL1'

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
/** Typische falsche Zahlen mit Rückmeldung; die richtige Zahl und doppelte fallen weg */
function fehlerListe(richtig: number, l: { antwort: number; text: string }[]): AufgabeTeil['fehler'] {
  return l.filter((x, i) => x.antwort !== richtig && x.antwort > 0 && l.findIndex((y) => y.antwort === x.antwort) === i).map((x) => ({ antwort: String(x.antwort), text: x.text }))
}

/** Station 1: Die Tabelle ausfüllen. Jede Zahl wird aus der vorigen gerechnet; die Tabelle wächst mit. */
function ausfuellen(_r: Zufall, niveau: Niveau, d: Reihe): Station {
  const figuren = niveau === 'leicht' ? [2, 3, 4] : niveau === 'mittel' ? [2, 3, 4, 5] : [2, 3, 4, 5, 6]
  return {
    id: 't1', titel: 'Die Tabelle ausfüllen', lernziel: 'tv-1-3',
    intro: `Figur 1 hat ${d.A(1)} Plättchen. Bei jeder neuen Figur kommen ${d.k} dazu. Trage die Zahlen in die Tabelle ein.`,
    teile: figuren.map((fig): AufgabeTeil => zahl(`Wie viele Plättchen hat Figur ${fig}?`, d.A(fig), `Figur ${fig}:`,
      ['Wie viele Plättchen hat die Figur davor?', 'Von einer Figur zur nächsten kommt immer gleich viel dazu.', `Nimm die Zahl von Figur ${fig - 1} und rechne ${d.k} dazu.`], {
        tabelle: { zahlen: zeile(d, fig, [fig]) },
        fehler: fehlerListe(d.A(fig), [
          { antwort: d.A(fig - 1), text: 'Das sind die Plättchen der Figur davor. Es kommen noch Plättchen dazu.' },
          { antwort: d.k * fig, text: 'Das Startstück fehlt noch.' },
          { antwort: d.A(fig) + d.k, text: 'Das sind zu viele. Es kommen nur einmal Plättchen dazu.' },
        ]),
        ...(niveau !== 'schwer' ? { streifen: { s: d.s, k: d.k, n: fig, neu: true } } : {}),
      })),
  }
}

/** Station 2: Karten in die Tabelle */
function karten(r: Zufall, niveau: Niveau, d: Reihe): Station {
  const werte = [2, 3, 4, 5].map(d.A)
  const kartenW = r.mischen([...werte, d.A(1), d.A(6)].filter((x, i, l) => l.indexOf(x) === i))
  const mehr = niveau === 'leicht' ? 5 : 6
  const liste = kartenW.slice(0, mehr).length >= werte.length && werte.every((w) => kartenW.slice(0, mehr).includes(w)) ? kartenW.slice(0, mehr) : kartenW
  return {
    id: 't2', titel: 'Karten in die Tabelle', lernziel: 'tv-1-3',
    intro: 'Tippe eine Zahlenkarte an und dann die Lücke. Nicht jede Karte passt.',
    teile: [{
      frage: 'Welche Zahl gehört zu welcher Figur?', art: 'karten', text: 'Figur 2: {0} · Figur 3: {1} · Figur 4: {2} · Figur 5: {3}',
      karten: liste.map(String), felder: [{}, {}, {}, {}], richtig: werte.map((w) => liste.indexOf(w)).join(','), fehler: [],
      tabelle: { zahlen: [d.A(1), null, null, null, null] },
      tipp: `Von einer Figur zur nächsten kommen immer ${d.k} dazu.`,
      hinweise: ['Figur 1 steht schon in der Tabelle.', 'Die Zahlen werden von links nach rechts immer um dieselbe Zahl grösser.', `Rechne ${d.A(1)} + ${d.k}.`],
    }],
  }
}

/** Station 3: Fehler in der Tabelle */
function fehlerStation(r: Zufall, niveau: Niveau, d: Reihe): Station {
  const n = BEREICH[niveau].spalten + (niveau === 'leicht' ? 0 : 1)
  const obere = niveau === 'leicht' ? 5 : niveau === 'mittel' ? 6 : 7
  const optionen = Array.from({ length: obere - 1 }, (_, i) => `Figur ${i + 2}`)
  const fe = r.int(2, obere)
  const falsch = d.A(fe) + r.wahl([-2, -1, 1, 2, d.k, -d.k].filter((x) => x !== 0 && d.A(fe) + x > 0))
  const werte: (number | null)[] = zeile(d, n)
  werte[fe - 1] = falsch
  return {
    id: 't3', titel: 'Fehler in der Tabelle', lernziel: 'tv-1-3',
    intro: 'Ein Kind hat die Tabelle ausgefüllt. Eine Zahl stimmt nicht.',
    teile: [
      wahl('Bei welcher Figur ist die Zahl falsch?', optionen, `Figur ${fe}`, ['Rechne von einer Figur zur nächsten. Der Abstand muss immer gleich sein.', 'Suche die Stelle, an der der Abstand anders ist.'],
        { tabelle: { zahlen: werte, dazu: niveau === 'leicht' }, tipp: 'Prüfe den Abstand zwischen den Zahlen. Er muss immer gleich sein.' }),
      zahl(`Wie viele Plättchen hat Figur ${fe} wirklich?`, d.A(fe), 'Richtig:', ['Wie gross ist der Abstand bei den Figuren, die stimmen?', `Rechne von einer Figur, die stimmt: Es kommen immer ${d.k} dazu.`],
        { tabelle: { zahlen: werte, dazu: niveau === 'leicht' }, fehler: fehlerListe(d.A(fe), [{ antwort: falsch, text: 'Das ist die falsche Zahl aus der Tabelle.' }]) }),
    ],
  }
}

/** Station 4: Die Regel aus der Tabelle ablesen */
function regelStation(r: Zufall, niveau: Niveau, d: Reihe): Station {
  const n = niveau === 'leicht' ? 4 : 5
  const richtigSatz = `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen ${d.k} dazu.`
  const saetze = r.mischen([
    richtigSatz,
    `Figur 1 hat ${d.k} Plättchen. Mit jeder Figur kommen ${d.A(1)} dazu.`,
    `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen immer mehr dazu.`,
    `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen ${d.A(1)} dazu.`,
  ])
  return {
    id: 't4', titel: 'Die Regel aus der Tabelle', lernziel: 'tv-1-3',
    intro: 'Lies die Tabelle genau.',
    teile: [
      zahl('Wie viele Plättchen kommen von einer Figur zur nächsten dazu?', d.k, 'Es kommen dazu:', ['Vergleiche zwei Zahlen, die nebeneinander stehen.', 'Rechne die zweite Zahl minus die erste.'],
        { tabelle: { zahlen: zeile(d, n) } }),
      wahl('Welcher Satz passt zur Tabelle?', saetze, richtigSatz, ['Wie viele Plättchen hat Figur 1? Was kommt jedes Mal dazu?', 'Die Zahl dazu ist nicht die Zahl von Figur 1.'],
        { tabelle: { zahlen: zeile(d, n), dazu: true }, tipp: 'Prüfe zwei Dinge: die Zahl bei Figur 1 und die Zahl, die dazukommt.' }),
      zahl('Wie viele Plättchen bleiben in jeder Figur gleich (das Startstück)?', d.s, 'Plättchen:', ['Wie viele Plättchen hat Figur 1? Wie viele davon gehören zu einer Gruppe?', `Figur 1 besteht aus dem Startstück und einer Gruppe mit ${d.k} Plättchen. Ziehe die Gruppe ab.`],
        { tabelle: { zahlen: zeile(d, n), dazu: true }, fehler: fehlerListe(d.s, [{ antwort: d.A(1), text: 'Das ist die ganze Figur 1. Eine Gruppe gehört nicht zum Startstück.' }, { antwort: d.k, text: 'Das ist eine Gruppe. Gesucht sind die Plättchen, die immer gleich bleiben.' }]) }),
    ],
  }
}

/** Station 5: Weiter in der Tabelle */
function weiter(r: Zufall, niveau: Niveau, d: Reihe): Station {
  const n = BEREICH[niveau].spalten + (niveau === 'schwer' ? 1 : 0)
  const bekannt = 3
  const m = r.int(bekannt + 1, n - 1)
  const gross = niveau === 'leicht' ? r.int(8, 9) : niveau === 'mittel' ? r.int(10, 11) : r.int(12, 14)
  const luecken = Array.from({ length: n - bekannt }, (_, i) => bekannt + 1 + i)
  return {
    id: 't5', titel: 'Weiter in der Tabelle', lernziel: 'tv-1-3',
    intro: `Die Tabelle zeigt nur Figur 1 bis ${bekannt}. Rechne weiter.`,
    teile: [
      zahl(`Wie viele Plättchen hat Figur ${n}?`, d.A(n), 'Plättchen:', ['Wie oft kommt etwas dazu, wenn du von Figur 3 bis zur gesuchten Figur gehst?', `Gehe Schritt für Schritt weiter. Bei jedem Schritt kommen ${d.k} dazu.`],
        { tabelle: { zahlen: zeile(d, n, luecken) }, fehler: fehlerListe(d.A(n), [{ antwort: d.A(n - 1), text: 'Das ist die Figur davor. Rechne einen Schritt weiter.' }, { antwort: d.A(n) + d.k, text: 'Das ist ein Schritt zu viel.' }]) }),
      zahl(`Eine Figur hat ${d.A(m)} Plättchen. Welche Figur ist das?`, m, 'Figur:', ['Gehe in der Tabelle weiter, bis du die Zahl triffst.', `Die Zahlen werden immer um ${d.k} grösser.`],
        { tabelle: { zahlen: zeile(d, n, luecken) } }),
      zahl(`Wie viele Plättchen hat Figur ${gross}? Sie steht nicht in der Tabelle.`, d.A(gross), 'Plättchen:', ['Die Figur ist weit weg. Du musst nicht jede Figur ausrechnen.', `Wie viele Schritte sind es von Figur ${n} bis Figur ${gross}? So viele Mal kommen ${d.k} dazu.`],
        { fehler: fehlerListe(d.A(gross), [{ antwort: d.k * gross, text: 'Das Startstück fehlt noch.' }, { antwort: d.A(n) + d.k * (gross - n + 1), text: 'Das sind zu viele Schritte. Zähle genau, wie viele Schritte es von Figur ' + n + ' sind.' }]) }),
    ],
  }
}

const ZUSAMMEN = ['Eine Tabelle ordnet jeder Figurnummer die Zahl der Plättchen zu.', 'Von Zeile zu Zeile kommt immer gleich viel dazu.', 'Passt eine Zahl nicht dazu, prüfe den Abstand zu den Nachbarzahlen.']

/** Station «Erklärung» zum Mitmachen: Tabelle mit einer Hölzchen-Reihe (wie bisher) */
function erklaerung(r: Zufall): Station {
  const form = r.wahl(LEICHTE_FORMEN)
  return { id: 't0', titel: 'Erklärung', lernziel: 'tv-1-3', erklaerung: { ...hoelzchenErklaerung(form), hoelzchenTabelleMitmach: { form, frage: { form: MINI[form] ?? 'treppe' } } } }
}

/** Eine Station von Schritt 1 (0 = Erklärung, 1 bis 5 = Aufgaben) */
export function tabelleStation(nr: 0 | 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Station {
  const r = zufall(hash(`${kind}|l2-tabelle-${nr}-${niveau}|${samen}`))
  if (nr === 0) return erklaerung(r)
  const d = reihe(r, niveau)
  const st = [ausfuellen, karten, fehlerStation, regelStation, weiter][nr - 1](r, niveau, d)
  /* Eine typische falsche Antwort ist nie gleich der richtigen */
  for (const x of st.teile ?? []) x.fehler = x.fehler?.filter((f) => f.antwort !== x.richtig)
  return st
}

/** Schritt 1 der Lektion 2: Die Tabelle */
export function tabelleSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  const nummern = [0, 1, 2, 3, 4, 5] as const
  return { id: 'schritt-1', lernziel: 'tv-1-3', titel: 'Die Tabelle', zusammenfassung: ZUSAMMEN, stationen: nummern.map((n) => tabelleStation(n, kind, seeds[`t${n}`] ?? 1, niveau)) }
}

/** Alle Schritte der Lektion 2 (bisher nur Schritt 1) */
export function lektion2Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return [tabelleSchritt(kind, niveau, seeds)]
}

/* ---------- Lernkontrolle (bisher nur Lernziel tv-1-3) ---------- */
interface Opt { kind: string; samen: number; platz?: number; klasse?: string }
/** Alle Kombinationen aus Startstück, Zuwachs und Fehlerstelle; der Platz springt in Fünferschritten durch die Liste, also bekommt jeder Platz eine eigene */
function kombi(niveau: Niveau, o: Opt): { s: number; k: number; fe: number } {
  const b = BEREICH[niveau]
  const liste: { s: number; k: number; fe: number }[] = []
  for (let s = b.s[0]; s <= b.s[1]; s++) for (let k = b.k[0]; k <= b.k[1]; k++) for (const fe of [2, 3, 4, 5]) liste.push({ s, k, fe })
  const wurzel = o.platz !== undefined && o.klasse ? `klasse-${o.klasse}` : o.kind
  return liste[(hash(`${wurzel}#kontrolle2#${o.samen}`) + (o.platz ?? 0) * 5) % liste.length]
}
/** Pro Lernziel zwei Aufgaben (Tabelle füllen, Fehler finden), in jedem Niveau */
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
  const alle: KontrollAufgabe[] = [
    { id: 'k1', station: 't1', lernziel: 'tv-1-3', titel: 'Die Tabelle ausfüllen', teile: a },
    { id: 'k2', station: 't3', lernziel: 'tv-1-3', titel: 'Fehler in der Tabelle', teile: b },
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
