import type { Aufgabe } from './types'

/** Ältere Aufgaben hatten nur ein oder zwei Hinweise. Hier kommen die fehlenden dazu: Jede Aufgabe hat drei.
 *  Hinweis 3 zeigt höchstens den ersten Schritt, nie die Lösung (Prüfung: hinweise.test.ts). */
const TEILE: Record<string, { zahl: number; wort: string }> = { haelfte: { zahl: 2, wort: 'Hälfte' }, drittel: { zahl: 3, wort: 'drei' }, viertel: { zahl: 4, wort: 'vier' } }
const kleinsterTeiler = (a: number, b: number) => { for (let t = 2; t <= Math.min(a, b); t++) if (a % t === 0 && b % t === 0) return t; return 1 }

function weitere(a: Aufgabe): string[] {
  const id = a.id
  const z = (id.match(/\d+/g) ?? []).map(Number)
  const fangtAn = (s: string) => id.startsWith(s)
  if (fangtAn('grund1-ziel')) return ['Nimm eine Karte. Wie viel fehlt von dort bis zum Ziel? Suche eine Karte mit dieser Zahl.']
  if (fangtAn('bruch-sprechen-wort')) return [`Beginne unten: Das Ganze hat ${z[0]} gleich grosse Teile.`]
  if (fangtAn('bruch-sprechen-lesen')) return [`Beginne oben: Dort steht ${z[1]}. Diese Zahl sagst du zuerst.`]
  if (fangtAn('bruch-sprechen-von')) return [`Beginne unten: Es sind insgesamt ${z[0]} Stücke.`]
  if (fangtAn('bruch-sprechen-d-')) {
    const [, , , was, art] = id.split('-')
    const t = TEILE[was]
    if (!t) return []
    if (art === 'bruch') return ['Unten steht, in wie viele gleich grosse Teile geteilt wird. Oben steht, wie viele davon gemeint sind.', `Beginne unten: Das Ganze hat ${t.zahl} gleich grosse Teile.`]
    return ['Oben steht 1: Einer dieser Teile ist gemeint.', was === 'haelfte' ? 'Stell dir vor, zwei Kinder teilen eine Pizza gerecht. Wie nennst du das Stück von einem Kind?' : `Das Wort klingt ähnlich wie die Zahl «${t.wort}».`]
  }
  if (fangtAn('stimmt-das-a')) return ['Vergleiche den Satz Wort für Wort mit diesem Beispiel.']
  if (fangtAn('stimmt-das-b')) return ['Der Zähler steht über dem Bruchstrich, der Nenner darunter. Vergleiche das mit dem Satz.']
  if (fangtAn('stimmt-das-c')) return ['Prüfe zuerst nur die untere Zahl. Passt sie zum Wort?']
  if (fangtAn('stimmt-das-d')) return ['Prüfe zuerst nur die untere Zahl: In wie viele gleich grosse Teile wird geteilt?']
  if (fangtAn('bruch-vergleichen-zaehler-satz')) return [`Stell dir zwei gleich grosse Pizzen vor: eine mit ${z[1]} Stücken, die andere mit ${z[2]} Stücken. Welche Stücke sind grösser?`]
  if (/^bruch-vergleichen-(zaehler-)?drei/.test(id)) return ['Vergleiche zuerst nur zwei der Brüche. Nimm dann den dritten dazu.']
  if (fangtAn('bruch-haelfte')) {
    const b = a.antworten.filter((_, i) => i !== a.richtig).map((x) => x.text.match(/^\{(\d+)\|(\d+)\}$/)).find(Boolean)
    return b ? [`Zum Beispiel {${b[1]}|${b[2]}}: 2 ⋅ ${b[1]} = ${2 * Number(b[1])}. Vergleiche das mit dem Nenner ${b[2]}.`] : []
  }
  if (fangtAn('zahlenstrahl-ablesen-zaehlen')) return ['Beginne bei der 0. Das erste Stück endet beim nächsten Strich.']
  if (fangtAn('zahlenstrahl-ablesen-rest')) return ['Die Anzahl der grünen Abschnitte kommt nach oben.']
  if (fangtAn('zahlenstrahl-setzen-punkt')) return ['Beginne bei der 0 und gehe Abschnitt für Abschnitt nach rechts. Zähle dabei mit.']
  if (fangtAn('zahlenstrahl-setzen-nah')) return [`Der Zahlenstrahl hat ${z[1]} Abschnitte. Rechne ${z[1]} : 2 und vergleiche mit ${z[0]}.`]
  if (fangtAn('bruch-ordnen-haelfte')) return ['Vergleiche jeden anderen Bruch mit {1|2}: Der kleinere kommt davor, der grössere danach.']
  if (fangtAn('bruch-ordnen')) return ['Suche zuerst nur den kleinsten Bruch. Vergleiche dann die übrigen.']
  if (fangtAn('kuerzen-eingabe-ganz')) return [`Du kannst ${z[1]} und ${z[0]} durch ${kleinsterTeiler(z[0], z[1])} teilen. Beginne damit.`]
  return []
}

export const mitDreiHinweisen = (liste: Aufgabe[]): Aufgabe[] => liste.map((a) => (a.hinweise.length >= 3 ? a : { ...a, hinweise: [...a.hinweise, ...weitere(a)].slice(0, 3) }))
