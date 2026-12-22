/* Mitmach-Erklärungen zu «Brüche», Level 2 bis 4: vergleichen, Zahlenstrahl, Menge, erweitern, kürzen, gleichnennerig.
   Jeder Weg rechnet mit den Zahlen der gelösten Aufgabe und endet bei ihrer Frage. */
import type { Aufgabe } from './types'
import type { ErkKarte } from './erklaerungKarte'
import { aufgabenSvg, brueche, F, frage, ggt, kgv, teilName, wahl, zahl, zeile, type HeftBild, type HeftStreifen } from './erklaerungHeft'

type B = [number, number]
type Weg = (a: Aufgabe) => ErkKarte[]
const f = (b: B) => F(b[0], b[1])
const antworten = (a: Aufgabe): B[] => a.antworten.map((x) => brueche(x.text)[0]).filter(Boolean)
const richtige = (a: Aufgabe): B => brueche(a.antworten[a.richtig].text)[0]
const streif = (l: B[], x: Partial<HeftStreifen> = {}): HeftStreifen[] => l.map((b) => ({ n: b[1], k: b[0], name: f(b), ...x }))
const T = (x: number) => (x === 1 ? '1 Teil' : `${x} Teile`)
const abschnitte = (x: number) => (x === 1 ? '1 Abschnitt' : `${x} Abschnitte`)
const mal = (a: number, b: number) => `${a} ⋅ ${b} = ${a * b}`
const durch = (a: number, b: number) => `${a} : ${b} = ${a / b}`

/* ---------- Level 2: vergleichen ---------- */
const GLEICH_N = 'Der Nenner: Die Teile sind gleich gross.'
const GLEICH_Z = 'Der Zähler: Es sind gleich viele Teile.'
const wasIstGleich = (l: B[], nenner: boolean): ErkKarte => wahl('Was ist gleich?', `Schau dir ${l.length === 2 ? `${f(l[0])} und ${f(l[1])}` : l.map(f).join(', ')} an. Was ist gleich?`, [GLEICH_N, GLEICH_Z], nenner ? GLEICH_N : GLEICH_Z,
  'Der Zähler steht oben, der Nenner unten.', nenner ? `Unten steht überall ${l[0][1]}. Jedes Teil ist ein ${teilName(l[0][1])}.` : `Oben steht überall ${l[0][0]}. Es sind gleich viele Teile, aber verschieden grosse.`, { streifen: streif(l, { offen: true, k: 0 }) })
function groessteTeile(l: B[], gross: boolean): ErkKarte {
  const n = l.map((b) => b[1])
  const r = gross ? Math.min(...n) : Math.max(...n)
  const wort = l.length === 2 ? (gross ? 'grösser' : 'kleiner') : gross ? 'am grössten' : 'am kleinsten'
  return wahl('Wie gross sind die Teile?', `Welche Teile sind ${wort}?`, n.map(teilName), teilName(r), 'Stell dir eine Pizza vor. Je mehr Kinder teilen, desto kleiner wird jedes Stück.',
    gross ? `${teilName(r)} sind ${wort}: Das Ganze ist in weniger Teile geteilt.` : `${teilName(r)} sind ${wort}: Das Ganze ist in mehr Teile geteilt.`, { streifen: [...l].sort((x, y) => x[1] - y[1]).map((b) => ({ n: b[1], k: 1, name: F(1, b[1]), offen: true })) })
}
const vergleichen: Weg = (a) => {
  const l = [...antworten(a)].sort((x, y) => x[0] - y[0])
  const gross = /gröss/.test(a.frage)
  const r = richtige(a)
  const wort = l.length === 2 ? (gross ? 'grösser' : 'kleiner') : gross ? 'am grössten' : 'am kleinsten'
  return [
    wasIstGleich(l, true),
    zahl('Die Zähler vergleichen', `Alle Teile sind gleich gross. Welcher Zähler ist ${wort}?`, 'Zähler:', r[0], 'Der Zähler steht über dem Strich.', `${r[0]} ist ${wort}.`, { streifen: streif(l, { offen: true }) }),
    frage(a, gross ? 'Mehr gleich grosse Teile sind zusammen mehr.' : 'Weniger gleich grosse Teile sind zusammen weniger.', { streifen: streif(l) }),
  ]
}
const vergleichenZaehler: Weg = (a) => {
  const l = [...(a.id.includes('satz') ? brueche(a.frage).slice(0, 2) : antworten(a))].sort((x, y) => x[1] - y[1])
  const gross = a.id.includes('satz') || /gröss/.test(a.frage)
  return [wasIstGleich(l, false), groessteTeile(l, gross), frage(a, `Es ${l[0][0] === 1 ? 'ist' : 'sind'} überall ${T(l[0][0])}. Achte nur darauf, wie gross ${l[0][0] === 1 ? 'es ist' : 'sie sind'}.`, { streifen: streif(l) })]
}

/* Mit der Hälfte vergleichen: Zähler verdoppeln und mit dem Nenner vergleichen */
const LAGE = ['Weniger als das Ganze', 'Genau das Ganze', 'Mehr als das Ganze']
function verdoppeln([k, n]: B, zeigen: boolean): ErkKarte[] {
  const d = 2 * k
  const lage = d < n ? 0 : d === n ? 1 : 2
  const h: HeftBild = zeigen ? { streifen: [{ n, k, name: F(k, n) }], haelfte: true } : {}
  return [
    zahl('Das Doppelte', `Bei ${F(k, n)} ${k === 1 ? 'ist 1 Teil' : `sind ${k} Teile`} gefärbt. Wie viele Teile sind das Doppelte?`, 'Teile:', d, `Rechne ${k} plus ${k}.`, `2 ⋅ ${k} = ${d}`, h),
    wahl('Mit dem Ganzen vergleichen', `Das Ganze hat ${n} Teile. Was sind ${d} Teile?`, LAGE, LAGE[lage], `Vergleiche ${d} mit ${n}.`, [`${d} ist weniger als ${n}. Also ist ${F(k, n)} weniger als die Hälfte.`, `${d} Teile sind das Ganze. Also ist ${F(k, n)} genau die Hälfte.`, `${d} ist mehr als ${n}. Also ist ${F(k, n)} mehr als die Hälfte.`][lage], h),
  ]
}
const haelfte: Weg = (a) => {
  if (a.id.includes('-bild-') || a.id.includes('-text-')) {
    const b: B = a.id.includes('-text-') ? brueche(a.frage)[0] : (a.id.match(/(\d+)-(\d+)$/)!.slice(1).map(Number) as B)
    return [...verdoppeln(b, true), frage(a, 'Zweimal die Hälfte ist genau das Ganze.', a.bild ? aufgabenSvg(a) : { streifen: streif([b]), haelfte: true })]
  }
  /* Vier Brüche: An einer falschen Antwort wird gezeigt, wie man prüft */
  const l = antworten(a)
  const r = richtige(a)
  const probe = [...l].filter((b) => f(b) !== f(r)).sort((x, y) => x[1] - y[1] || x[0] - y[0])[0]
  return [...verdoppeln(probe, true).map((k, i) => (i ? k : { ...k, titel: 'Einen Bruch prüfen' })), frage(a, 'Verdopple bei jedem Bruch den Zähler und vergleiche mit dem Nenner.', { streifen: streif(l), haelfte: true })]
}

/* ---------- Level 2: Zahlenstrahl ---------- */
const NENNER_STRAHL = 'Zähle die Lücken zwischen den Strichen, nicht die Striche.'
function abschnitteKarte(n: number, punkt?: number): ErkKarte {
  return zahl('Alle Abschnitte', 'In wie viele gleich lange Abschnitte ist die Strecke von 0 bis 1 geteilt?', 'Abschnitte:', n, NENNER_STRAHL, `Es sind ${n} Abschnitte. Der Nenner ist ${n}.`, { strahl: { n, punkt, bogen: [0, n] } })
}
const ablesen: Weg = (a) => {
  const [z0, n0] = a.id.includes('zaehlen') ? [0, Number(/(\d+)$/.exec(a.id)![1])] : (a.id.match(/(\d+)-(\d+)$/)!.slice(1).map(Number) as B)
  if (a.id.includes('zaehlen')) {
    const luecken = 'Die Lücken zwischen den Strichen'
    return [
      wahl('Was zählst du?', 'Ein Abschnitt geht von einem Strich bis zum nächsten. Was musst du also zählen?', [luecken, 'Alle Striche', 'Nur die Zahlen'], luecken, 'Ein Abschnitt ist ein Stück der Linie.', 'Jede Lücke ist ein Abschnitt.', { strahl: { n: n0, bogen: [0, 1] } }),
      frage(a, 'Starte bei der 0 und zähle jeden Sprung bis zur 1.', { strahl: { n: n0, bogen: [0, n0] } }),
    ]
  }
  if (a.id.includes('rest')) {
    const r = n0 - z0
    return [abschnitteKarte(n0, z0), zahl('Bis zur 1', 'Wie viele Abschnitte sind es vom Punkt bis zur 1?', 'Abschnitte:', r, 'Starte beim Punkt und zähle die Sprünge nach rechts.', `Es ${r === 1 ? 'fehlt 1 Abschnitt' : `fehlen ${r} Abschnitte`}.`, { strahl: { n: n0, punkt: z0, bogen: [z0, n0] } }),
      frage(a, 'Unten stehen alle Abschnitte, oben die Abschnitte, die noch fehlen.', { strahl: { n: n0, punkt: z0 } })]
  }
  return [abschnitteKarte(n0, z0), zahl('Bis zum Punkt', 'Wie viele Abschnitte sind es von der 0 bis zum Punkt?', 'Abschnitte:', z0, 'Starte bei der 0. Zähle nur bis zum Punkt.', `Von der 0 bis zum Punkt: ${abschnitte(z0)}. Der Zähler ist ${z0}.`, { strahl: { n: n0, punkt: z0, bogen: [0, z0] } }),
    frage(a, 'Unten stehen alle Abschnitte, oben die Abschnitte bis zum Punkt.', { strahl: { n: n0, punkt: z0 } })]
}
const setzen: Weg = (a) => {
  const [z, n] = brueche(a.frage)[0]
  if (a.id.includes('-nah-')) {
    return [
      zahl('Bis zur 0', 'Wie viele Abschnitte ist der Punkt von der 0 entfernt?', 'Abschnitte:', z, 'Zähle die Sprünge von der 0 bis zum Punkt.', `Bis zur 0: ${abschnitte(z)}.`, { strahl: { n, punkt: z, bogen: [0, z] } }),
      zahl('Bis zur 1', 'Wie viele Abschnitte ist der Punkt von der 1 entfernt?', 'Abschnitte:', n - z, 'Zähle die Sprünge vom Punkt bis zur 1.', `Bis zur 1: ${abschnitte(n - z)}.`, { strahl: { n, punkt: z, bogen: [z, n] } }),
      frage(a, 'Vergleiche deine beiden Zahlen. Weniger Abschnitte heisst näher.', { strahl: { n, punkt: z } }),
    ]
  }
  return [
    zahl('Der Nenner', `Welche Zahl in ${F(z, n)} nennt alle Abschnitte zwischen 0 und 1?`, 'Zahl:', n, 'Alle Abschnitte stehen im Nenner. Er steht unter dem Strich.', `Der Nenner nennt alle ${n} Abschnitte.`, { strahl: { n, bogen: [0, n] } }),
    zahl('Der Zähler', `Wie viele Abschnitte gehst du für ${F(z, n)} von der 0 nach rechts?`, 'Abschnitte:', z, 'Der Zähler steht über dem Strich. Er sagt dir, wie weit du gehst.', `Du gehst ${abschnitte(z)} nach rechts.`),
    frage(a, 'Starte bei der 0. Jeder Sprung bis zum nächsten Strich zählt 1.'),
  ]
}
/* ---------- Level 2: Menge ---------- */
const menge: Weg = (a) => {
  const art = (/bruch-menge-(apfel|kugel|stern)/.exec(a.id)?.[1] ?? 'kugel') as 'apfel' | 'kugel' | 'stern'
  const { gesamt: g, nenner: d, wert } = a.zahl!
  const dinge = { apfel: 'Äpfel', kugel: 'Kugeln', stern: 'Sterne' }[art]
  const m = { art, n: g, gruppen: d }
  return [
    zahl('Wie viele Gruppen?', `Du suchst ${F(1, d)} von ${g} ${art === 'apfel' ? 'Äpfeln' : art === 'stern' ? 'Sternen' : 'Kugeln'}. In wie viele gleiche Gruppen teilst du?`, 'Gruppen:', d, 'Schau auf den Nenner. Er nennt alle Teile.', `Der Nenner ist ${d}: Du machst ${d} Gruppen.`, { menge: m }),
    zahl('Eine Gruppe', `${g} ${dinge} liegen in ${d} gleichen Gruppen. Wie viele ${dinge} sind in jeder Gruppe?`, `${dinge}:`, wert, 'Zähle, was in einem Kasten liegt.', durch(g, d), { menge: { ...m, schon: true } }),
    frage(a, 'Gesucht ist eine einzige Gruppe.', { menge: { ...m, schon: true }, zeilen: [zeile(`${g} : ${d} = ?`, durch(g, d))] }),
  ]
}
/* ---------- Level 2 und 4: ordnen ---------- */
const sortiert = (a: Aufgabe): B[] => a.ordnen!.reihenfolge.map((i) => [a.ordnen!.karten[i].z, a.ordnen!.karten[i].n])
const karten = (a: Aufgabe): B[] => a.ordnen!.karten.map((k) => [k.z, k.n])
const klein = 'Der kleinste Bruch'
function kleinster(a: Aufgabe, tipp: string, weg: string, h: HeftBild): ErkKarte {
  const s = sortiert(a)
  return wahl(klein, 'Welcher Bruch ist der kleinste?', s.map(f), f(s[0]), tipp, weg, { ...h, zeilen: [zeile(s.map(() => '?').join(' < '), [f(s[0]), ...s.slice(1).map(() => '?')].join(' < '))] })
}
const ordnen: Weg = (a) => {
  const l = karten(a), s = sortiert(a)
  const alle = { streifen: streif(l) }
  if (a.id.includes('ordnen-nenner')) return [wasIstGleich(l, true), kleinster(a, 'Die Teile sind gleich gross. Welcher Bruch hat am wenigsten Teile?', `${f(s[0])} hat am wenigsten Teile.`, { streifen: streif(l, { offen: true }) }), frage(a, 'Ordne nach der Zahl der Teile.', alle)]
  if (a.id.includes('ordnen-zaehler')) return [wasIstGleich(l, false), groessteTeile(l, false), frage(a, 'Kleine Teile zuerst, grosse Teile zuletzt.', alle)]
  const unter = s.filter((b) => 2 * b[0] < b[1])
  const h: HeftBild = { streifen: streif(l), haelfte: true }
  const erste = unter.length === 1
    ? wahl('Mit der Hälfte vergleichen', 'Welcher Bruch ist kleiner als die Hälfte?', l.map(f), f(unter[0]), 'Verdopple den Zähler. Ist das weniger als der Nenner, ist der Bruch kleiner als die Hälfte.', `${f(unter[0])} ist kleiner als die Hälfte: ${2 * unter[0][0]} ist weniger als ${unter[0][1]}.`, h)
    : zahl('Mit der Hälfte vergleichen', 'Wie viele dieser Brüche sind kleiner als die Hälfte?', 'Anzahl:', unter.length, 'Die grüne Linie ist die Mitte. Welche Farbe endet vorher?', `Kleiner als die Hälfte: ${unter.map(f).join(' und ')}.`, h)
  const g = s[s.length - 1]
  return [erste, wahl('Der grösste Bruch', 'Welcher Bruch ist der grösste?', s.map(f), f(g), 'Bei welchem Bruch fehlt am wenigsten bis zum Ganzen?', `${f(g)} ist der grösste.`, { streifen: streif(l), haelfte: true, zeilen: [zeile(s.map(() => '?').join(' < '), [...s.slice(1).map(() => '?'), f(g)].join(' < '))] }),
    frage(a, 'Zuerst kommen die Brüche unter der Hälfte. Der grösste steht am Schluss.', h)]
}

/* ---------- Level 3: erweitern ---------- */
const MAX = 24
function form(a: Aufgabe) { return /^(Links )?Ein Kreis|Ein Kreis links/.test(a.bild?.alt ?? '') ? 'kreis' as const : 'streifen' as const }
/** Streifen, die feiner geteilt oder zusammengefasst werden (nur, wenn die Teile gross genug sind) */
const teil = (a: Aufgabe, k: number, n: number, x: Partial<HeftStreifen>, nur = MAX): HeftBild => (n * (x.fein ?? 1) <= nur ? { streifen: [{ n, k, form: form(a), ...x }] } : {})
function untenOben(a: Aufgabe, [z, n]: B, m: number): ErkKarte[] {
  return [
    zahl('Unten rechnen', `Du erweiterst ${F(z, n)} mit ${m}. Aus jedem Teil werden ${m} Teile. Wie viele Teile sind es im Ganzen?`, 'Nenner:', n * m, `Rechne ${n} mal ${m}.`, mal(n, m), { ...teil(a, z, n, { fein: m }), zeilen: [zeile(`${F(z, n)} = ${F('?', '?')}`, `${F(z, n)} = ${F('?', n * m)}`)] }),
    zahl('Oben rechnen', `Auch ${z === 1 ? 'das gefärbte Teil wird' : `die ${z} gefärbten Teile werden`} geteilt. Wie viele gefärbte Teile sind es?`, 'Zähler:', z * m, `Rechne oben gleich wie unten: mal ${m}.`, mal(z, m), { ...teil(a, z * m, n * m, {}), zeilen: [zeile(`${F(z, n)} = ${F('?', n * m)}`, `${F(z, n)} = ${F(z * m, n * m)}`)] }),
  ]
}
const NUR_MAL = 'Beim Erweitern rechnest du oben und unten mal dieselbe Zahl.'
const erweitern: Weg = (a) => {
  const b = brueche(a.frage)[0]
  const m = Number(/-(\d+)$/.exec(a.id)![1])
  if (a.eingabe?.vorgabe) return ergaenzt(a, b, [b[0] * m, b[1] * m], a.eingabe.vorgabe === 'nenner' ? 'z' : 'n')
  return [...untenOben(a, b, m), frage(a, NUR_MAL)]
}
/** Eine Zahl fehlt: zuerst herausfinden, womit erweitert wurde */
function ergaenzt(a: Aufgabe, [z, n]: B, [Z, N]: B, fehlt: 'z' | 'n'): ErkKarte[] {
  const m = N / n
  const [von, zu, wo, dort] = fehlt === 'z' ? [n, N, 'Unten', 'oben'] : [z, Z, 'Oben', 'unten']
  const luecke = `${F(z, n)} = ${fehlt === 'z' ? F('?', N) : F(Z, '?')}`
  const richtig = fehlt === 'z' ? Z : N
  const basis = fehlt === 'z' ? z : n
  return [
    zahl('Mal wie viel?', `${wo} wird aus ${von} die Zahl ${zu}. Mal wie viel ist das?`, 'Mal:', m, `Wie oft passt ${von} in ${zu}?`, mal(von, m), { zeilen: [zeile(luecke)] }),
    zahl(`Jetzt ${dort}`, `Rechne ${dort} dasselbe: ${basis} mal ${m}.`, `${fehlt === 'z' ? 'Zähler' : 'Nenner'}:`, richtig, `Du brauchst die ${m}er-Reihe.`, mal(basis, m), { ...teil(a, z, n, { fein: m }), zeilen: [zeile(luecke, `${F(z, n)} = ${F(Z, N)}`)] }),
    frage(a, `${NUR_MAL} Nimm deine Zahl aus den Schritten.`),
  ]
}
const ergaenzen: Weg = (a) => {
  const [z, n] = brueche(a.frage)[0]
  const r = Number(a.antworten[a.richtig].text)
  const oben = /\{\?\|/.test(a.frage)
  const anders = Number((oben ? /\{\?\|(\d+)\}/ : /\{(\d+)\|\?\}/).exec(a.frage)![1])
  return ergaenzt(a, [z, n], oben ? [r, anders] : [anders, r], oben ? 'z' : 'n')
}
/* ---------- Level 3: kürzen ---------- */
const NUR_DURCH = 'Beim Kürzen teilst du oben und unten durch dieselbe Zahl.'
function kuerzWeg(a: Aufgabe, [z, n]: B, d: number, sammeln: boolean): ErkKarte[] {
  return [
    zahl('Unten rechnen', `${sammeln ? `Je ${d} Teile werden zu einem Teil.` : `Du kürzt ${F(z, n)} mit ${d}.`} Wie viele Teile sind es im Ganzen?`, 'Nenner:', n / d, `Rechne ${n} geteilt durch ${d}.`, durch(n, d), { ...teil(a, z, n, { grob: d }), zeilen: [zeile(`${F(z, n)} = ${F('?', '?')}`, `${F(z, n)} = ${F('?', n / d)}`)] }),
    zahl('Oben rechnen', `Oben rechnest du gleich: ${z} geteilt durch ${d}. Wie viele Teile sind gefärbt?`, 'Zähler:', z / d, `Wie oft passt ${d} in ${z}?`, durch(z, d), { ...teil(a, z / d, n / d, {}), zeilen: [zeile(`${F(z, n)} = ${F('?', n / d)}`, `${F(z, n)} = ${F(z / d, n / d)}`)] }),
  ]
}
const kuerzen: Weg = (a) => {
  const b = brueche(a.frage)[0]
  const d = Number(/-(\d+)$/.exec(a.id)![1])
  return [...kuerzWeg(a, b, d, a.vorlage === 'kuerzen-bild'), frage(a, NUR_DURCH)]
}
export function ggtKarte([z, n]: B): ErkKarte {
  const g = ggt(z, n)
  /* Falsche Antworten: eine Zahl, die nur bei einer aufgeht, und ein kleinerer gemeinsamer Teiler */
  const falsch = [2, 3, 4, 5, 6, 8, 9, 10, 12].filter((x) => x !== g && !(z % x === 0 && n % x === 0 && x > g))
  const nah = [...falsch.filter((x) => (z % x === 0) !== (n % x === 0)), ...falsch.filter((x) => z % x === 0 && n % x === 0), ...falsch].filter((x, i, l) => l.indexOf(x) === i).slice(0, 3)
  return wahl('Womit kürzen?', `Welches ist die grösste Zahl, durch die du ${z} und ${n} teilen kannst?`, [g, ...nah].map(String), String(g), 'Es muss oben und unten aufgehen. Prüfe, ob noch eine grössere Zahl geht.', `${durch(z, g)} und ${durch(n, g)}`, { zeilen: [zeile(F(z, n))] })
}
const maximal: Weg = (a) => {
  const b = brueche(a.frage)[0]
  const g = ggt(...b)
  const v = a.eingabe?.vorgabe
  if (v) {
    /* Eine Zahl steht schon da: Daraus sieht man, womit gekürzt wurde */
    const [von, zu, basis, r, wo, dort] = v === 'zaehler' ? [b[0], b[0] / g, b[1], b[1] / g, 'Oben', 'unten'] : [b[1], b[1] / g, b[0], b[0] / g, 'Unten', 'oben']
    const luecke = `${F(...b)} = ${v === 'zaehler' ? F(b[0] / g, '?') : F('?', b[1] / g)}`
    return [
      zahl('Durch wie viel?', `${wo} wird aus ${von} die Zahl ${zu}. Durch wie viel wurde geteilt?`, 'Durch:', g, zu === 1 ? `Welche Zahl musst du teilen, damit 1 herauskommt? Durch sich selbst.` : `Wie oft passt ${zu} in ${von}?`, durch(von, g), { zeilen: [zeile(luecke)] }),
      zahl(`Jetzt ${dort}`, `Rechne ${dort} dasselbe: ${basis} geteilt durch ${g}.`, `${v === 'zaehler' ? 'Nenner' : 'Zähler'}:`, r, `Wie oft passt ${g} in ${basis}?`, durch(basis, g), { zeilen: [zeile(luecke, `${F(...b)} = ${F(b[0] / g, b[1] / g)}`)] }),
      frage(a, `${NUR_DURCH} Nimm deine Zahl aus den Schritten.`),
    ]
  }
  return [ggtKarte(b), ...kuerzWeg(a, b, g, false), frage(a, 'Nimm deine beiden Zahlen aus den Schritten.')]
}
const gleichwertig: Weg = (a) => {
  const [p, q] = brueche(a.frage).sort((x, y) => x[1] - y[1])
  const m = q[1] / p[1]
  if (!Number.isInteger(m)) {
    /* Hier wurde oben und unten dieselbe Zahl dazugezählt */
    const d = q[1] - p[1]
    return [
      zahl('Was ist passiert?', `Aus ${f(p)} soll ${f(q)} werden. Oben und unten kommt gleich viel dazu. Wie viel?`, 'Dazu:', d, `Rechne ${q[1]} minus ${p[1]}.`, `${q[1]} − ${p[1]} = ${d} und ${q[0]} − ${p[0]} = ${d}`, { zeilen: [zeile(`${f(p)}   →   ${f(q)}`)] }),
      wahl('Darf man das?', 'Wie bleibt ein Bruch gleich gross?', ['Oben und unten mal dieselbe Zahl', 'Oben und unten plus dieselbe Zahl'], 'Oben und unten mal dieselbe Zahl', 'Denke an das Erweitern: Jedes Teil wird in gleich viele kleine geteilt.', 'Mit mal bleibt der Bruch gleich gross. Mit plus ändert er sich.', { streifen: [p, q].map((b) => ({ n: b[1], k: b[0], name: f(b), offen: true })) }),
      frage(a, 'Hier wurde plus gerechnet, nicht mal.', { streifen: [p, q].map((b) => ({ n: b[1], k: b[0], name: f(b) })) }),
    ]
  }
  const passt = p[0] * m === q[0]
  return [
    zahl('Die Nenner', `Unten wird aus ${p[1]} die Zahl ${q[1]}. Mal wie viel ist das?`, 'Mal:', m, `Wie oft passt ${p[1]} in ${q[1]}?`, mal(p[1], m), { zeilen: [zeile(`${f(p)} = ${F('?', q[1])}`)] }),
    zahl('Die Zähler', `Rechne oben dasselbe: ${p[0]} mal ${m}. Welcher Zähler müsste oben stehen?`, 'Zähler:', p[0] * m, `Du brauchst die ${m}er-Reihe.`, mal(p[0], m), { zeilen: [zeile(`${f(p)} = ${F('?', q[1])}`, `${f(p)} = ${F(p[0] * m, q[1])}`)] }),
    frage(a, `Vergleiche deinen Bruch mit ${f(q)}.`, { zeilen: [zeile(`${f(p)} = ${F(p[0] * m, q[1])}`), zeile(`${f(q)}   ?`, passt ? `${f(q)}: Das ist derselbe Bruch.` : `${f(q)}: Das ist ein anderer Bruch.`)] }),
  ]
}

/* ---------- Level 4: gleichnennerig ---------- */
const reiheBis = (n: number, k: number) => Array.from({ length: k / n }, (_, i) => n * (i + 1))
export function kgvKarte(nenner: number[], titel = 'Der gemeinsame Nenner'): ErkKarte {
  const N = kgv(...nenner)
  const namen = [...new Set(nenner)].sort((x, y) => x - y).map((n) => `${n}er-Reihe`)
  const gross = Math.max(...nenner)
  /* Steht der grösste Nenner schon in allen Reihen, wären die Reihen zu kurz: dann bis zum Doppelten zeigen */
  const bis = Math.max(N, 2 * gross)
  const zeilen = [...new Set(nenner)].sort((x, y) => x - y).map((n) => { const r = reiheBis(n, bis - (bis % n)); const ab = r.length > 7 ? Math.max(0, r.indexOf(N) - 3) : 0; return zeile(`${n}er-Reihe: ${ab ? '…, ' : ''}${r.slice(ab, ab + 7).join(', ')} …`) })
  return zahl(titel, `Welche Zahl steht als erste in der ${namen.length > 2 ? `${namen.slice(0, -1).join(', ')} und ${namen[namen.length - 1]}` : namen.join(' und in der ')}?`, 'Nenner:', N, `Gehe die ${gross}er-Reihe durch. Prüfe bei jeder Zahl, ob sie auch in ${namen.length > 2 ? 'den anderen Reihen' : 'der anderen Reihe'} steht.`, `${N} ist der kleinste gemeinsame Nenner.`, { zeilen },
    { tippZu: (e) => (Number(e) > N && Number(e) % N === 0 ? 'Diese Zahl steht auch in allen Reihen. Es gibt aber eine kleinere.' : `Gehe die ${gross}er-Reihe durch. Prüfe bei jeder Zahl, ob sie auch in ${namen.length > 2 ? 'den anderen Reihen' : 'der anderen Reihe'} steht.`) })
}
/** Einen Bruch auf den gemeinsamen Nenner bringen */
export function aufNenner([z, n]: B, N: number, titel: string, davor: string[] = []): ErkKarte {
  const m = N / n
  return zahl(titel, `Erweitere ${F(z, n)} auf den Nenner ${N}. Welcher Zähler steht oben?`, 'Zähler:', z * m, `Unten: ${n} mal ${m} gibt ${N}. Rechne oben dasselbe.`, mal(z, m), { zeilen: [...davor.map((t) => zeile(t)), zeile(`${F(z, n)} = ${F('?', N)}`, `${F(z, n)} = ${F(z * m, N)}`)] })
}
const erw = ([z, n]: B, N: number) => `${F(z, n)} = ${F((z * N) / n, N)}`
/** Nur wenn der Nenner noch nicht stimmt, ist etwas zu tun */
export function aufNennerWeg(l: B[], N: number, titel: string[]): ErkKarte[] {
  const davor: string[] = []
  const aus: ErkKarte[] = []
  l.forEach((b, i) => { if (b[1] !== N) aus.push(aufNenner(b, N, titel[i], [...davor])); davor.push(b[1] === N ? F(...b) : erw(b, N)) })
  return aus
}
const gleicherNenner: Weg = (a) => {
  const [p, q] = brueche(a.frage)
  const N = Number(a.antworten[a.richtig].text)
  const [k, g] = [Math.min(p[1], q[1]), Math.max(p[1], q[1])]
  const r = reiheBis(g, Math.max(N, 2 * g))
  return [
    zahl('Die Reihe weiterführen', `Beide Brüche brauchen einen Nenner aus beiden Reihen. Wie geht die ${g}er-Reihe weiter: ${g}, ?`, 'Zahl:', 2 * g, `Rechne ${g} plus ${g}.`, `${g}, ${2 * g}`),
    wahl('Passt die Zahl?', `Steht ${g} auch in der ${k}er-Reihe?`, ['Ja', 'Nein'], g % k === 0 ? 'Ja' : 'Nein', `Lässt sich ${g} ohne Rest durch ${k} teilen?`, g % k === 0 ? `${durch(g, k)}. Es geht ohne Rest.` : `${g} : ${k} geht nicht ohne Rest. Prüfe die nächste Zahl der ${g}er-Reihe.`),
    frage(a, `Prüfe die Zahlen der ${g}er-Reihe, eine nach der anderen. Die erste, die auch in der ${k}er-Reihe steht, passt.`, { zeilen: [zeile(`${g}er-Reihe: ${r.length > 7 ? [...r.slice(0, 7), '…'].join(', ') : `${r.join(', ')} …`}`), zeile(`Welche steht auch in der ${k}er-Reihe?`, `${N} steht auch in der ${k}er-Reihe.`)] }),
  ]
}
const beideGleichnennerig: Weg = (a) => {
  const { a: p, b: q, nenner: N } = a.eingabe2!
  const l: B[] = [[p.z, p.n], [q.z, q.n]]
  return [kgvKarte([p.n, q.n]), ...aufNennerWeg(l, N, ['Der erste Bruch', 'Der zweite Bruch']), frage(a, 'Nimm deine Brüche aus den Schritten.')]
}
const vergleichenVerschieden: Weg = (a) => {
  const l = brueche(a.frage)
  const N = kgv(l[0][1], l[1][1])
  return [kgvKarte(l.map((b) => b[1])), ...aufNennerWeg(l, N, ['Der erste Bruch', 'Der zweite Bruch']), frage(a, 'Die Nenner sind jetzt gleich. Vergleiche nur noch die Zähler.', { zeilen: l.map((b) => zeile(b[1] === N ? f(b) : erw(b, N))) })]
}
const ordnenVerschieden: Weg = (a) => {
  const l = karten(a)
  const N = kgv(...l.map((b) => b[1]))
  /* Höchstens zwei Brüche rechnet das Kind, die anderen stehen schon da */
  const offen = l.filter((b) => b[1] !== N)
  const selbst = offen.slice(-2)
  const da = l.filter((b) => !selbst.includes(b)).map((b) => (b[1] === N ? f(b) : erw(b, N)))
  const schritte = selbst.map((b, i) => aufNenner(b, N, i ? 'Noch ein Bruch' : 'Gleichnennerig machen', [...da, ...selbst.slice(0, i).map((x) => erw(x, N))]))
  return [kgvKarte(l.map((b) => b[1])), ...schritte, frage(a, 'Alle Nenner sind gleich. Ordne nach den neuen Zählern.', { zeilen: l.map((b) => zeile(b[1] === N ? f(b) : erw(b, N))) })]
}
const strahlAnders: Weg = (a) => {
  const b = brueche(a.frage)[0]
  const { n, z } = a.strahl!
  const m = n / b[1]
  return [
    zahl('Mal wie viel?', `Der Bruch hat den Nenner ${b[1]}, der Zahlenstrahl ${n} Abschnitte. Mal wie viel wird aus ${b[1]} die Zahl ${n}?`, 'Mal:', m, `Wie oft passt ${b[1]} in ${n}?`, mal(b[1], m), { strahl: { n } }),
    zahl('Oben dasselbe', `Rechne oben dasselbe: ${b[0]} mal ${m}. Wie viele Abschnitte gehst du?`, 'Abschnitte:', z, `Du brauchst die ${m}er-Reihe.`, mal(b[0], m), { zeilen: [zeile(`${f(b)} = ${F('?', n)}`, `${f(b)} = ${F(z, n)}`)] }),
    frage(a, 'Starte bei der 0. Gehe so viele Abschnitte, wie dein neuer Zähler sagt.', { zeilen: [zeile(`${f(b)} = ${F(z, n)}`)] }),
  ]
}

export const BRUCH2_WEGE: Record<string, Weg> = {
  'bruch-vergleichen': vergleichen, 'bruch-vergleichen-zaehler': vergleichenZaehler, 'bruch-haelfte': haelfte, 'zahlenstrahl-ablesen': ablesen, 'zahlenstrahl-setzen': setzen, 'bruch-ordnen': ordnen, 'bruch-menge': menge,
  'erweitern-bild': erweitern, 'erweitern-zahlen': erweitern, 'erweitern-eingabe': erweitern, 'erweitern-ergaenzen': ergaenzen, 'kuerzen-bild': kuerzen, 'kuerzen-zahlen': kuerzen, 'kuerzen-maximal': maximal, 'kuerzen-eingabe': maximal, gleichwertig,
  'gleichen-nenner': gleicherNenner, 'gleichnennerig-eingabe': beideGleichnennerig, 'bruch-vergleichen-verschieden': vergleichenVerschieden, 'bruch-ordnen-verschieden': ordnenVerschieden, 'zahlenstrahl-anderer-nenner': strahlAnders,
}
