/* 2. Sek, Lektion 1 «Folgen darstellen». Schritt 1: Tabelle. Zwei Zahlen reichen, um eine Tabelle zu füllen: Unterschied geteilt durch die Anzahl Sprünge.
   Eine Reihe hat s feste Plättchen und bei jeder Figur k mehr: Figur n hat s + k⋅n Plättchen. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import type { AufgabeTeil } from './types'
import { bis, NAMEN, ohne, reihe, tabWert, und, VON, ZUWACHS, type Bauplan, type Niveau, type TabReihe, type Zufall } from './lernenSek2Basis'
import { kontrolleSprung, STATIONEN_2 } from './lernenSek2L1Sprung'
import { kontrolleGraph, STATIONEN_4 } from './lernenSek2L1Graph'
import { kontrolleWeg, STATIONEN_3 } from './lernenSek2L1Weg'

export { tabWert }

export interface TabPaar { von: number; a: number; bis: number; b: number }

interface Grund extends StandSchritt {
  reihe: TabReihe
  /** So viele Figuren hat die Tabelle */
  spalten: number
  /** Neues Bild: Diese Sätze stehen dann statt der Einleitung darüber */
  rede?: string
  /** Bei diesen Figuren steht die Zahl schon da */
  zeigt: number[]
  /** Diese Figuren sind als Bild in der Tabelle */
  bilder?: number[]
  /** Sprünge von – bis sind eingezeichnet */
  bogen?: [number, number]
  /** Diese Zahl ist falsch in der Tabelle */
  falsch?: { figur: number; wert: number }
}
export type TabAufgabe = Grund & (
  /** Lose Figuren unter die richtige Figurnummer ziehen */
  | { art: 'ziehen'; lose: number[] }
  /** Zahlen in die Tabelle schreiben */
  | { art: 'fuellen'; felder: number[] }
  /** Sprünge zwischen zwei Figuren antippen */
  | { art: 'boegen'; von: number; bis: number }
  | { art: 'zahl'; vor: string; nach: string; richtig: number }
  | { art: 'finden' }
  | { art: 'wahl'; antworten: string[]; richtig: number }
  /** Welche von vier kleinen Tabellen geht nicht auf? */
  | { art: 'paare'; paare: TabPaar[]; richtig: number }
  /** So viele Zahlen zudecken wie möglich */
  | { art: 'zudecken' }
  /** Eigener Satz, ohne Note */
  | { art: 'satz'; muster: string }
)
export interface Tabelle { rede: string; bildText: string; aufgaben: TabAufgabe[]; lob: string }

/* ═══════ Tipps: Was wurde wohl gerechnet? ═══════ */
/** Rückmeldung zur ersten falschen Zahl in der Tabelle (n = Figur) */
export function tabTipp(a: TabAufgabe, n: number, wert: number): string {
  const z = a.zeigt, v = Math.min(...z), b = Math.max(...z)
  if (a.bilder?.includes(n)) return `Zähle die Plättchen bei Figur ${n} noch einmal. Die grauen gehören auch dazu.`
  if (z.length === 2 && b - v > 1 && wert - tabWert(a.reihe, v) === (n - v) * a.reihe.k * (b - v)) return 'Du hast den Unterschied für alle Sprünge zusammen genommen. Wie viele Sprünge sind es?'
  if ((n > 1 && wert === tabWert(a.reihe, n - 1)) || wert === tabWert(a.reihe, n + 1)) return `Die Zahl gehört zur Figur daneben. Zähle die Sprünge bis Figur ${n}.`
  return `Die Zahl bei Figur ${n} passt nicht. Es muss von Figur zu Figur immer gleich viel dazukommen.`
}

/* ═══════ Station 1: Figuren einordnen (gleiche Reihe wie die Theorie) ═══════ */
function einordnen(r: Zufall, niveau: Niveau): Tabelle {
  const k = r.wahl([[2, 3, 4], [3, 4, 5], [3, 4, 5, 6]][VON[niveau]]), R = { k, s: r.wahl(ohne([1, 2, 3, 4], [k])) }
  const spalten = [4, 5, 6][VON[niveau]]
  const figuren = niveau === 'leicht' ? [1, 2, 3] : r.wahl(niveau === 'mittel' ? [[1, 2, 4], [1, 3, 4], [2, 3, 5], [1, 3, 5], [2, 4, 5]] : [[1, 3, 4], [2, 3, 5], [1, 4, 5], [2, 4, 5], [1, 3, 5]])
  const rest = ohne(bis(spalten), figuren)
  let lose = r.mischen(figuren)
  if (lose.every((x, i) => x === figuren[i])) lose = [...lose].reverse()
  const basis = { reihe: R, spalten }
  const aufgaben: TabAufgabe[] = [
    { ...basis, art: 'ziehen', lose, zeigt: [], text: 'Ziehe jede Figur unter ihre Figurnummer.', tipp: 'Eine Figur steht falsch. Zähle bei jeder Figur die türkisen Spalten.', hinweise: ['Was kommt bei jeder neuen Figur dazu?', 'Figur 1 hat eine türkise Spalte, Figur 2 hat zwei.'], danach: `Das sind Figur ${und(figuren)}.` },
    { ...basis, art: 'fuellen', bilder: figuren, felder: figuren, zeigt: [], text: 'Schreibe unter jede Figur, wie viele Plättchen sie hat.', tipp: '', hinweise: ['Musst du jedes Plättchen einzeln zählen?', 'Zähle zuerst die grauen Plättchen. Zähle dann die türkisen Spalten dazu.'], danach: `Die Figuren haben ${und(figuren.map((n) => tabWert(R, n)))} Plättchen.` },
    { ...basis, art: 'fuellen', bilder: figuren, felder: rest, zeigt: figuren, text: rest.length === 1 ? `Figur ${rest[0]} fehlt im Bild. Schreibe ihre Zahl in die Tabelle.` : `Figur ${und(rest)} fehlen im Bild. Schreibe ihre Zahlen in die Tabelle.`, tipp: '', hinweise: ['Wie viel kommt von einer Figur zur nächsten dazu?', 'Suche zwei Figuren, die nebeneinander stehen. Ihr Unterschied ist der Zuwachs.'], danach: `Es kommen immer ${k} dazu. ${rest.map((n) => `Figur ${n} hat ${tabWert(R, n)} Plättchen.`).join(' ')}` },
  ]
  return { aufgaben, bildText: 'Eine Tabelle für Figurnummer und Plättchen, dazu drei Figuren', rede: 'Drei Figuren aus der gleichen Reihe liegen durcheinander. Die Tabelle ordnet sie nach der Figurnummer.', lob: 'Merke dir: Oben steht die Figurnummer, darunter die Anzahl Plättchen.' }
}

/* ═══════ Station 2: Tabelle mit Lücken ═══════ */
/** Zwei bekannte Zahlen: d Sprünge auseinander, d nie gleich dem Zuwachs */
function luecke(r: Zufall, niveau: Niveau, runde: number, k: number) {
  const spalten = [5, 6, 7][VON[niveau]]
  const d = r.wahl(ohne([[2, 3], [2, 3], [3, 4, 5]][VON[niveau]], [k]))
  /* In der zweiten Runde geht es auch rückwärts: Vor der ersten bekannten Zahl ist noch Platz */
  const von = runde === 0 && niveau === 'leicht' ? 1 : r.int(2, Math.max(2, spalten - d - 1))
  return { spalten, von, nach: von + d, d }
}
const FUELL_HINWEISE = ['Wie viele Sprünge liegen zwischen den zwei bekannten Zahlen?', 'Teile den Unterschied durch die Anzahl Sprünge. Das ist der Zuwachs.']
function fuellDanach(R: TabReihe, von: number, nach: number) {
  const u = tabWert(R, nach) - tabWert(R, von)
  return `${tabWert(R, nach)} − ${tabWert(R, von)} = ${u} und ${u} ÷ ${nach - von} = ${R.k}. Es kommen immer ${R.k} dazu.`
}
function luecken(r: Zufall, niveau: Niveau): Tabelle {
  const R = reihe(r, niveau), g = luecke(r, niveau, 0, R.k), a = tabWert(R, g.von), b = tabWert(R, g.nach)
  const R2 = reihe(r, niveau, [R.k]), g2 = luecke(r, niveau, 1, R2.k)
  const basis = { reihe: R, spalten: g.spalten, zeigt: [g.von, g.nach] }, bogen: [number, number] = [g.von, g.nach]
  const aufgaben: TabAufgabe[] = [
    { ...basis, art: 'boegen', von: g.von, bis: g.nach, text: `Zeichne alle Sprünge von Figur ${g.von} bis Figur ${g.nach} ein. Tippe dazu auf die Bögen.`, tipp: `Die Sprünge beginnen bei Figur ${g.von} und enden bei Figur ${g.nach}. Dazwischen darf keiner fehlen.`, hinweise: ['Ein Sprung geht von einer Figur zur nächsten.', `Beginne bei Figur ${g.von} und gehe nach rechts.`], danach: `Von Figur ${g.von} bis Figur ${g.nach} sind es ${g.d} Sprünge.` },
    { ...basis, bogen, art: 'zahl', vor: 'Zusammen kommen ', nach: ' Plättchen dazu.', richtig: b - a, text: `Figur ${g.von} hat ${a}, Figur ${g.nach} hat ${b} Plättchen. Wie viele kommen dazwischen dazu?`, tipp: 'Vergleiche die beiden Zahlen. Wie gross ist der Unterschied?', hinweise: ['Welche Zahl ist grösser?', 'Ziehe die kleinere Zahl von der grösseren ab.'], danach: `${b} − ${a} = ${b - a}. Zusammen kommen ${b - a} Plättchen dazu.` },
    { ...basis, bogen, art: 'zahl', vor: 'Bei jedem Sprung kommen ', nach: ' Plättchen dazu.', richtig: R.k, text: 'Verteile sie auf die Sprünge. Bei jedem Sprung kommt gleich viel dazu.', tipp: `Es sind ${b - a} Plättchen für alle Sprünge zusammen. Wie viele sind es für einen?`, hinweise: ['Wie viele Sprünge hast du eingezeichnet?', 'Teile den Unterschied durch die Anzahl Sprünge.'], danach: `${b - a} ÷ ${g.d} = ${R.k}. Der Zuwachs ist ${R.k}.` },
    { ...basis, bogen, art: 'fuellen', felder: ohne(bis(g.spalten), [g.von, g.nach]), text: 'Fülle jetzt alle Lücken.', tipp: '', hinweise: ['Was kommt bei jedem Sprung dazu?', 'Nach rechts zählst du den Zuwachs dazu, nach links nimmst du ihn weg.'], danach: `Es kommen immer ${R.k} dazu.` },
    { reihe: R2, spalten: g2.spalten, zeigt: [g2.von, g2.nach], art: 'fuellen', felder: ohne(bis(g2.spalten), [g2.von, g2.nach]), rede: 'Das ist eine neue Tabelle. Auch hier kommen bei jeder neuen Figur gleich viele Plättchen dazu.', text: 'Fülle alle Lücken.', tipp: '', hinweise: FUELL_HINWEISE, danach: fuellDanach(R2, g2.von, g2.nach) },
  ]
  return { aufgaben, bildText: 'Eine Tabelle, in der nur zwei Zahlen stehen', rede: 'In dieser Tabelle stehen nur zwei Zahlen. Die anderen Felder sind leer. Bei jeder neuen Figur kommen gleich viele Plättchen dazu.', lob: 'Merke dir: Teile den Unterschied durch die Anzahl Sprünge. Dann kennst du den Zuwachs.' }
}

/* ═══════ Station 3: Der Fehler in der Tabelle ═══════ */
const FEHLER: { text: string; wert: (k: number) => number }[] = [
  { text: 'Der Zuwachs wurde zweimal dazugezählt.', wert: (k) => k },
  { text: 'Der Zuwachs wurde vergessen.', wert: (k) => -k },
  { text: 'Es wurde nur 1 dazugezählt statt der Zuwachs.', wert: (k) => 1 - k },
  { text: 'Beim Zusammenzählen ging 1 verloren.', wert: () => -1 },
]
function fehler(r: Zufall, niveau: Niveau): Tabelle {
  const spalten = [5, 6, 7][VON[niveau]], name = r.wahl(NAMEN), [e1, e2] = r.mischen([0, 1, 2, 3])
  const tab = (meide: number[], e: number) => {
    /* Bei Zuwachs 2 sehen zwei Fehler gleich aus, darum erst ab 3 */
    const R = reihe(r, niveau, [2, ...meide]), figur = r.int(2, spalten - 1)
    return { R, figur, soll: tabWert(R, figur), ist: tabWert(R, figur) + FEHLER[e].wert(R.k) }
  }
  const t1 = tab([], e1), t2 = tab([t1.R.k], e2), gruende = r.mischen(FEHLER.map((x) => x.text))
  const paar = (t: typeof t1, zuerst: string, satz?: string): TabAufgabe[] => {
    const basis = { reihe: t.R, spalten, zeigt: bis(spalten), falsch: { figur: t.figur, wert: t.ist }, rede: satz }
    return [
      { ...basis, art: 'finden', text: zuerst, tipp: 'Diese Zahl stimmt. Rechne von jeder Zahl zur nächsten und suche, wo es nicht gleich viel ist.', hinweise: ['Wie viel kommt bei den meisten Sprüngen dazu?', 'Bei der falschen Zahl stimmt der Sprung davor nicht und auch der Sprung danach nicht.'], danach: `Die ${t.ist} bei Figur ${t.figur} ist falsch.` },
      { ...basis, art: 'zahl', vor: `Figur ${t.figur} hat `, nach: ' Plättchen.', richtig: t.soll, text: 'Verbessere die Zahl.', tipp: 'Schau auf die Zahl links davon. Wie viel kommt dazu?', hinweise: ['Wie gross ist der Zuwachs in dieser Tabelle?', `Nimm die Zahl von Figur ${t.figur - 1} und zähle den Zuwachs dazu.`], danach: `${tabWert(t.R, t.figur - 1)} + ${t.R.k} = ${t.soll}. Figur ${t.figur} hat ${t.soll} Plättchen.` },
    ]
  }
  const neu = `Das ist eine andere Tabelle von ${name}. Auch hier ist eine Zahl falsch.`
  const richtig = gruende.indexOf(FEHLER[e1].text)
  const aufgaben: TabAufgabe[] = [
    ...paar(t1, `Tippe die Zahl an, die ${name} falsch berechnet hat.`),
    { reihe: t1.R, spalten, zeigt: bis(spalten), art: 'wahl', antworten: gruende, richtig, text: `In der Tabelle stand ${t1.ist} statt ${t1.soll}. Wie ist der Fehler passiert?`, tipp: `Vergleiche ${t1.ist} mit der Zahl von Figur ${t1.figur - 1}. Wie viel wurde dazugezählt?`, hinweise: ['Ist die falsche Zahl zu gross oder zu klein?', 'Rechne jede Antwort nach. Nur eine gibt genau die falsche Zahl.'], danach: FEHLER[e1].text },
    ...(niveau === 'leicht' ? [] : paar(t2, 'Tippe die falsche Zahl an.', neu)),
    ...(niveau === 'schwer' ? [{ reihe: t2.R, spalten, zeigt: bis(spalten), rede: neu, art: 'satz' as const, text: 'Wie findest du einen Fehler in einer Tabelle? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Ich rechne von jeder Zahl zur nächsten. Wo nicht gleich viel dazukommt, steht die falsche Zahl.' }] : []),
  ]
  return { aufgaben, bildText: 'Eine ausgefüllte Tabelle mit einer falschen Zahl', rede: `${name} hat diese Tabelle ausgefüllt. Eine Zahl ist falsch.`, lob: 'Merke dir: Prüfe jeden Sprung. Es muss immer gleich viel dazukommen.' }
}

/* ═══════ Station 4: Zudecken ═══════ */
export const paarGehtAuf = (p: TabPaar) => (p.b - p.a) % (p.bis - p.von) === 0
function zudecken(r: Zufall, niveau: Niveau): Tabelle {
  const spalten = [5, 6, 7][VON[niveau]], R = reihe(r, niveau), R2 = reihe(r, niveau, [R.k]), name = r.wahl(NAMEN)
  const g = luecke(r, niveau, 1, R2.k)
  const paare = (): TabPaar[] => {
    const d = niveau === 'schwer' ? [3, 4, 5, 3] : [2, 3, 3, 4]
    const alle = r.mischen(d).map((sp, i): TabPaar => {
      const q = reihe(r, niveau), von = r.int(1, 3)
      const a = tabWert(q, von)
      return { von, a, bis: von + sp, b: a + sp * q.k + (i === 0 ? r.int(1, sp - 1) : 0) }
    })
    return r.mischen(alle)
  }
  let p = paare()
  while (new Set(p.map((x) => `${x.von}-${x.a}-${x.bis}`)).size < 4) p = paare()
  const falsch = p.findIndex((x) => !paarGehtAuf(x)), f = p[falsch]
  const aufgaben: TabAufgabe[] = [
    { reihe: R, spalten, zeigt: bis(spalten), art: 'zudecken', text: 'Decke so viele Zahlen zu, wie du kannst. Man muss die Tabelle aber noch ausfüllen können.', tipp: '', hinweise: ['Was muss man wissen, um den Zuwachs zu berechnen?', 'Decke eine Zahl nach der anderen zu. Überlege jedes Mal, ob du sie wieder ausrechnen kannst.'], danach: `Du konntest ${spalten - 2} Zahlen zudecken. Zwei Zahlen reichen.` },
    { reihe: R2, spalten: g.spalten, zeigt: [g.von, g.nach], art: 'fuellen', felder: ohne(bis(g.spalten), [g.von, g.nach]), rede: `${name} hat bei einer anderen Tabelle alle Zahlen bis auf zwei zugedeckt.`, text: 'Schreibe die zugedeckten Zahlen hin.', tipp: '', hinweise: FUELL_HINWEISE, danach: fuellDanach(R2, g.von, g.nach) },
    ...(niveau === 'leicht' ? [] : [{ reihe: R2, spalten: 0, zeigt: [], rede: 'Hier siehst du vier kleine Tabellen. In jeder stehen nur zwei Zahlen.', art: 'paare' as const, paare: p, richtig: falsch, text: 'Bei welcher Tabelle kann nicht bei jedem Sprung gleich viel dazukommen?', tipp: 'Bei dieser Tabelle geht es auf. Rechne bei den anderen den Unterschied und die Anzahl Sprünge aus.', hinweise: ['Wie berechnest du den Zuwachs aus zwei Zahlen?', 'Teile bei jeder Tabelle den Unterschied durch die Anzahl Sprünge. Einmal geht es nicht auf.'], danach: `${f.b} − ${f.a} = ${f.b - f.a}. Das lässt sich nicht auf ${f.bis - f.von} Sprünge verteilen, ohne dass etwas übrig bleibt.` }]),
    ...(niveau === 'schwer' ? [{ reihe: R, spalten, zeigt: bis(spalten), art: 'satz' as const, text: 'Warum reichen zwei Zahlen, um die ganze Tabelle auszufüllen? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Aus zwei Zahlen berechne ich den Zuwachs. Mit dem Zuwachs finde ich jede andere Zahl.' }] : []),
  ]
  return { aufgaben, bildText: 'Eine ausgefüllte Tabelle, in der man Zahlen zudecken kann', rede: 'Diese Tabelle ist ganz ausgefüllt. Viele Zahlen darin braucht man gar nicht, weil man sie ausrechnen kann.', lob: 'Merke dir: Zwei Zahlen reichen, um die ganze Tabelle auszufüllen.' }
}

const STATIONEN_1: Bauplan[] = [
  { id: 'ta1', titel: 'Figuren einordnen', bau: (r, n) => ({ tabelle: einordnen(r, n) }) },
  { id: 'ta2', titel: 'Tabelle mit Lücken', bau: (r, n) => ({ tabelle: luecken(r, n) }) },
  { id: 'ta3', titel: 'Der Fehler in der Tabelle', bau: (r, n) => ({ tabelle: fehler(r, n) }) },
  { id: 'ta4', titel: 'Zudecken', bau: (r, n) => ({ tabelle: zudecken(r, n) }) },
]
/** Schritte der Lektion, soweit sie schon stehen */
export function folgenNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Bauplan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, ...s.bau(zufall(hash(`${kind}|s2l1-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: 'tv-1-3', titel: 'Folgen als Tabelle', stationen: stationen(STATIONEN_1, 'tv-1-3'),
      zusammenfassung: ['In der Tabelle steht zu jeder Figurnummer die Anzahl Plättchen.', 'Zwei Zahlen reichen: Teile den Unterschied durch die Anzahl Sprünge, dann kennst du den Zuwachs.'] },
    { id: 'schritt-2', lernziel: 'tv-3-1', titel: 'Weit entfernte Figuren', stationen: stationen(STATIONEN_2, 'tv-3-1'),
      zusammenfassung: ['Zähle die Sprünge, nicht die Figuren.', 'Rechne: bekannte Figur + Anzahl Sprünge ⋅ Zuwachs.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-3', lernziel: 'tv-3-3', titel: 'Vorwärts und rückwärts', stationen: stationen(STATIONEN_3, 'tv-3-3'),
      zusammenfassung: ['Vorwärts: Figurnummer ⋅ Zuwachs + Startstück.', 'Rückwärts zuerst das Startstück wegnehmen, dann teilen. Geht es nicht auf, gibt es keine solche Figur.'] }]),
    { id: 'schritt-4', lernziel: 'tv-3-4', titel: 'Reihen als Graph', stationen: stationen(STATIONEN_4, 'tv-3-4'),
      zusammenfassung: ['Jeder Punkt ist eine Figur. Seine Höhe ist die Anzahl Plättchen.', 'Je grösser der Zuwachs, desto steiler steigen die Punkte.'] },
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export function kontrolleFolgen(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  /* Jeder Platz in der Klasse beginnt mit einer eigenen Reihe */
  const alle = ZUWACHS[VON[niveau]].flatMap((k) => bis(12).filter((s) => s !== k).map((s) => ({ s, k })))
  const R = zufall(hash(`${wurzel}|mischenS2L1|${samen}`)).mischen(alle)[(hash(`${wurzel}#kontrolleS2L1#${samen}`) + (platz ?? 0)) % alle.length]
  const r = zufall(hash(`${kind}|${platz}|kontrolleS2L1|${R.s}-${R.k}|${samen}`))
  const zahl = (frage: string, richtig: number, hinweise: string[], etikett: string): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett, hinweise })
  const W = (n: number) => tabWert(R, n)

  const d = r.wahl(ohne([[2, 3], [3, 4], [4, 5, 6]][VON[niveau]], [R.k])), von = r.int(2, 3), nach = von + d
  const fig = niveau === 'schwer' ? von - 1 : von + 1
  const zuwachsT = zahl(`In einer Tabelle stehen nur zwei Zahlen: Figur ${von} hat ${W(von)} Plättchen, Figur ${nach} hat ${W(nach)} Plättchen. Bei jeder neuen Figur kommen gleich viele dazu. Wie viele sind es?`, R.k, [`Wie viele Sprünge sind es von Figur ${von} bis Figur ${nach}?`, 'Teile den Unterschied der zwei Zahlen durch die Anzahl Sprünge.', `Rechne zuerst ${W(nach)} − ${W(von)}.`], 'Zuwachs:')
  const figurT = zahl(`Wie viele Plättchen hat Figur ${fig} in dieser Tabelle?`, W(fig), [`Welche bekannte Figur liegt am nächsten bei Figur ${fig}?`, fig > von ? 'Zähle den Zuwachs einmal dazu.' : 'Nach links nimmst du den Zuwachs weg.', `Beginne bei Figur ${von} mit ${W(von)} Plättchen.`], 'Plättchen:')
  const k1: KontrollAufgabe = { id: 'k1', station: 'ta2', lernziel: 'tv-1-3', titel: 'Tabelle mit Lücken', teile: [zuwachsT, figurT] }
  const weiter = [...kontrolleSprung(niveau, kind, samen, platz, klasse), ...kontrolleWeg(niveau, kind, samen, platz, klasse), ...kontrolleGraph(niveau, kind, samen, platz, klasse)]
  if (niveau === 'leicht') return [k1, ...weiter]

  const F = reihe(r, niveau, [2, R.k]), spalten = niveau === 'schwer' ? 6 : 5, figur = r.int(3, spalten - 1), ist = tabWert(F, figur) + r.wahl([1, -1]), liste = bis(spalten).map((n) => (n === figur ? ist : tabWert(F, n)))
  const einleitung = `In einer Tabelle stehen für Figur 1 bis ${spalten} diese Zahlen: ${liste.join(', ')}. Eine Zahl ist falsch.`
  const findenT = zahl(`${einleitung} Bei welcher Figur steht sie?`, figur, ['Wie viel kommt bei den meisten Sprüngen dazu?', 'Bei der falschen Zahl stimmt der Sprung davor nicht und auch der Sprung danach nicht.', `Der erste Sprung ist ${tabWert(F, 2)} − ${tabWert(F, 1)}.`], 'Figur:')
  const richtigT = zahl('Wie heisst die richtige Zahl an dieser Stelle?', tabWert(F, figur), ['Welche Zahl steht links von der falschen Zahl?', 'Zähle zu dieser Zahl den Zuwachs dazu.', `Von Figur 1 zu Figur 2 kommen ${F.k} dazu.`], 'Richtige Zahl:')
  return [k1, { id: 'k2', station: 'ta3', lernziel: 'tv-1-3', titel: 'Der Fehler in der Tabelle', teile: [findenT, richtigT] }, ...weiter]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzFolgen(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platzS2L1|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = folgenNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of folgenNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
