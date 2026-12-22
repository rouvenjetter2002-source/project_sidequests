/* Mitmach-Erklärungen zu «Brüche», Level 5 bis 7: plus, minus, mal, geteilt, gemischte Zahlen, mehrere Schritte.
   Jeder Weg rechnet mit den Zahlen der gelösten Aufgabe und endet bei ihrer Frage. */
import type { Aufgabe } from './types'
import type { ErkKarte } from './erklaerungKarte'
import { aufgabenSvg, bruch, brueche, F, frage, ggt, kgv, teilName, wahl, zahl, zeile, type HeftBild } from './erklaerungHeft'
import { aufNennerWeg, ggtKarte, kgvKarte } from './erklaerungBruch2'

type B = [number, number]
type Weg = (a: Aufgabe) => ErkKarte[]
const f = (b: B) => F(b[0], b[1])
const kurz = ([z, n]: B): B => { const g = ggt(z, n); return [z / g, n / g] }
const plusB = (a: B, b: B, vz = 1): B => { const N = kgv(a[1], b[1]); return [(a[0] * N) / a[1] + (vz * b[0] * N) / b[1], N] }
const malB = (a: B, b: B): B => [a[0] * b[0], a[1] * b[1]]
const kehr = (b: B): B => [b[1], b[0]]
const mal = (a: number, b: number) => `${a} ⋅ ${b} = ${a * b}`
const durch = (a: number, b: number) => `${a} : ${b} = ${a / b}`
const OBEN_UNTEN = 'Oben: Zähler mal Zähler. Unten: Nenner mal Nenner.'
const NICHT = 'Rechne nur mit den Zählern. Der Nenner sagt, wie gross die Teile sind.'
const auf = (b: B, N: number): B => [(b[0] * N) / b[1], N]

/* ---------- Level 5: plus und minus ---------- */
const gleichnamig: Weg = (a) => {
  const [p, q] = brueche(a.frage)
  const minus = a.frage.includes('−')
  const n = p[1]
  const name = teilName(n)
  const r = minus ? p[0] - q[0] : p[0] + q[0]
  const bleibt = `Sie bleiben ${name}.`
  const bild: HeftBild = minus ? { streifen: [{ n, k: p[0], weg: q[0] }] } : { streifen: [{ n, k: r, k2: q[0] }] }
  return [
    wahl('Wie gross sind die Teile?', minus ? `Du nimmst ${name} von ${name}n weg. Was passiert mit der Grösse der Teile?` : `Du legst ${name} und ${name} zusammen. Was passiert mit der Grösse der Teile?`, [bleibt, 'Sie werden kleiner.', 'Sie werden grösser.'], bleibt, 'Schau dir ein einzelnes Teil im Bild an.', `Der Nenner bleibt ${n}.`, { streifen: [{ n, k: p[0] }] }),
    zahl(minus ? 'Teile wegnehmen' : 'Teile zusammenzählen', `${p[0]} ${name} ${minus ? 'minus' : 'plus'} ${q[0]} ${name}: Wie viele ${name} sind das?`, `${name}:`, r, `Rechne ${p[0]} ${minus ? 'minus' : 'plus'} ${q[0]}.`, `${p[0]} ${minus ? '−' : '+'} ${q[0]} = ${r}`, { ...bild, zeilen: [zeile(`${f(p)} ${minus ? '−' : '+'} ${f(q)} = ${F('?', n)}`, `${f(p)} ${minus ? '−' : '+'} ${f(q)} = ${F(r, n)}`)] }),
    frage(a, NICHT, a.bild ? aufgabenSvg(a) : {}),
  ]
}
const verschieden: Weg = (a) => {
  const [p, q] = brueche(a.frage)
  const z = a.frage.includes('−') ? '−' : '+'
  const N = kgv(p[1], q[1])
  return [kgvKarte([p[1], q[1]]), ...aufNennerWeg([p, q], N, ['Der erste Bruch', 'Der zweite Bruch']), frage(a, NICHT, { zeilen: [zeile(`${f(p)} ${z} ${f(q)}`), zeile(`${f(auf(p, N))} ${z} ${f(auf(q, N))} = ?`)] })]
}
const ergebnisKuerzen: Weg = (a) => {
  const [p, q] = brueche(a.frage)
  const N = kgv(p[1], q[1])
  const s = plusB(p, q)
  const rechnung = `${f(auf(p, N))} + ${f(auf(q, N))}`
  const summe = bruch('Zusammenzählen', N === p[1] && N === q[1] ? `Rechne ${f(p)} + ${f(q)}. Kürze noch nicht.` : 'Zähle die gleichnennerigen Brüche zusammen. Kürze noch nicht.', s[0], s[1], NICHT, `${rechnung} = ${f(s)}`, { zeilen: [...(N === p[1] && N === q[1] ? [] : [zeile(`${f(p)} + ${f(q)}`)]), zeile(`${rechnung} = ?`, `${rechnung} = ${f(s)}`)] })
  const anfang = [...(p[1] === q[1] ? [] : [kgvKarte([p[1], q[1]])]), summe]
  if (a.id.includes('kuerzen-g')) {
    const g = Math.floor(s[0] / s[1])
    const rest = s[0] - g * s[1]
    return [...anfang, zahl('Was ist zu viel?', `${f([N, N])} ist 1 Ganzes. Wie viele ${teilName(N)} hat ${f(s)} mehr als 1 Ganzes?`, `${teilName(N)}:`, rest, `Ziehe ${N} von ${s[0]} ab.`, `${s[0]} − ${N} = ${rest}`, { zeilen: [zeile(`${f(s)} = ${g} und ${F('?', N)}`, `${f(s)} = ${g} und ${F(rest, N)}`)] }),
      frage(a, ggt(rest, N) > 1 ? 'Prüfe, ob du den Bruch noch kürzen kannst.' : 'Zuerst die Ganzen, dann der Bruch.', {})]
  }
  return [...anfang, ggtKarte(s), frage(a, `Teile bei ${f(s)} oben und unten durch deine Zahl.`, {})]
}

/* ---------- Level 6: mal und geteilt ---------- */
const malGanze: Weg = (a) => {
  const b = brueche(a.frage)[0]
  const m = Number(/(\d+)(?:-mal| ·)/.exec(a.frage)![1])
  const name = teilName(b[1])
  const zeichne = m <= 4 && b[1] <= 15
  return [
    zahl('Zusammen', `${m}-mal ${b[0]} ${name}: Wie viele ${name} sind das zusammen?`, `${name}:`, m * b[0], `Rechne ${m} mal ${b[0]}.`, mal(m, b[0]), { ...(zeichne ? { streifen: Array.from({ length: m }, () => ({ n: b[1], k: b[0] })) } : {}), zeilen: [zeile(`${m} ⋅ ${f(b)} = ${F('?', '?')}`, `${m} ⋅ ${f(b)} = ${F(m * b[0], '?')}`)] }),
    zahl('Der Nenner', `Die Teile sind immer noch ${name}. Welche Zahl steht im Nenner?`, 'Nenner:', b[1], 'Die Teile sind gleich gross geblieben.', `Der Nenner bleibt ${b[1]}.`, { zeilen: [zeile(`${m} ⋅ ${f(b)} = ${F(m * b[0], '?')}`, `${m} ⋅ ${f(b)} = ${F(m * b[0], b[1])}`)] }),
    frage(a, 'Nur der Zähler wird mal gerechnet.', a.bild ? aufgabenSvg(a) : {}),
  ]
}
const teilenGanze: Weg = (a) => {
  const [z, n] = brueche(a.frage)[0]
  const m = Number(/durch (\d+)/.exec(a.frage)![1])
  const name = teilName(n)
  if (z % m === 0) return [
    zahl('Die Teile verteilen', `${F(z, n)} sind ${z} ${name}. Verteile sie auf ${m} gleiche Gruppen. Wie viele ${name} sind in einer Gruppe?`, `${name}:`, z / m, `Rechne ${z} geteilt durch ${m}.`, durch(z, m), { streifen: [{ n, k: z, gruppe: z / m }], zeilen: [zeile(`${F(z, n)} : ${m} = ${F('?', '?')}`, `${F(z, n)} : ${m} = ${F(z / m, '?')}`)] }),
    zahl('Der Nenner', `Es sind immer noch ${name}. Welche Zahl steht im Nenner?`, 'Nenner:', n, 'Die Teile sind gleich gross geblieben.', `Der Nenner bleibt ${n}.`, { zeilen: [zeile(`${F(z, n)} : ${m} = ${F(z / m, '?')}`, `${F(z, n)} : ${m} = ${F(z / m, n)}`)] }),
    frage(a, 'Verteilt wurden nur die gefärbten Teile.'),
  ]
  const text = z === 1 ? `1 ${n === 2 ? 'Halbes' : name} lässt sich nicht einfach auf ${m} verteilen.` : `${z} ${name} lassen sich nicht einfach auf ${m} verteilen.`
  return [
    zahl('Feiner teilen', `${text} Darum teilst du jedes Teil in ${m} kleinere. Wie viele Teile hat dann das Ganze?`, 'Teile:', n * m, `Rechne ${n} mal ${m}.`, mal(n, m), n * m <= 24 ? { streifen: [{ n, k: z, fein: m }], zeilen: [zeile(`${F(z, n)} = ${F('?', '?')}`, `${F(z, n)} = ${F(z * m, n * m)}`)] } : { zeilen: [zeile(`${F(z, n)} = ${F('?', '?')}`, `${F(z, n)} = ${F(z * m, n * m)}`)] }),
    zahl('Verteilen', `Jetzt sind ${z * m} kleine Teile gefärbt. Verteile sie auf ${m}. Wie viele bekommt jeder?`, 'Teile:', z, `Rechne ${z * m} geteilt durch ${m}.`, durch(z * m, m), n * m <= 24 ? { streifen: [{ n: n * m, k: z * m, gruppe: z }] } : { zeilen: [zeile(`${F(z * m, n * m)} : ${m} = ${F('?', n * m)}`, `${F(z * m, n * m)} : ${m} = ${F(z, n * m)}`)] }),
    frage(a, 'Unten stehen alle kleinen Teile, oben die Teile, die jeder bekommt.'),
  ]
}
const malBruch: Weg = (a) => {
  const [p, q] = brueche(a.frage)
  const r = malB(p, q)
  const g = ggt(...r)
  const feld = { n1: p[1], z1: p[0], n2: q[1], z2: q[0] }
  const re = `${f(p)} ⋅ ${f(q)} = `
  const braucht = !!a.eingabe && g > 1
  return [
    zahl('Alle Kästchen', `Das Rechteck hat ${p[1]} Spalten und ${q[1]} Zeilen. Wie viele Kästchen sind es?`, 'Kästchen:', r[1], `Rechne ${p[1]} mal ${q[1]}.`, mal(p[1], q[1]), { gitter: feld, zeilen: [zeile(`${re}${F('?', '?')}`, `${re}${F('?', r[1])}`)] }),
    zahl('Doppelt gefärbt', `Wie viele Kästchen sind blau und rosa zugleich, also violett?`, 'Violett:', r[0], `${p[0]} ${p[0] === 1 ? 'Spalte' : 'Spalten'} und ${q[0]} ${q[0] === 1 ? 'Zeile' : 'Zeilen'}: Rechne mal.`, mal(p[0], q[0]), { gitter: { ...feld, doppelt: true }, zeilen: [zeile(`${re}${F('?', r[1])}`, `${re}${f(r)}`)] }),
    ...(braucht ? [ggtKarte(r)] : []),
    frage(a, braucht ? 'Teile oben und unten durch deine Zahl.' : OBEN_UNTEN, a.bild ? aufgabenSvg(a) : {}),
  ]
}
const teilenBruch: Weg = (a) => {
  const [p, q] = brueche(a.frage)
  const N = kgv(p[1], q[1])
  const [x, y] = [(p[0] * N) / p[1], (q[0] * N) / q[1]]
  const name = teilName(N)
  const wert = a.zahl ? a.zahl.wert : Number(a.antworten[a.richtig].text)
  return [
    ...(p[1] === N
      ? [zahl('Gleich grosse Teile', `Beide Brüche sind ${name}. Wie viele ${name} hat ${f(p)}?`, `${name}:`, x, 'Der Zähler zählt die Teile.', `${f(p)}: ${x} ${name}.`, { streifen: [{ n: N, k: x, name: f(p) }] })]
      : [zahl('Gleich grosse Teile', `Mache aus ${f(p)} ${name}. Wie viele sind es?`, `${name}:`, x, `Unten: ${p[1]} mal ${N / p[1]} gibt ${N}. Rechne oben dasselbe.`, mal(p[0], N / p[1]), { streifen: [{ n: p[1], k: p[0], fein: N / p[1] }], zeilen: [zeile(`${f(p)} = ${F('?', N)}`, `${f(p)} = ${F(x, N)}`)] })]),
    zahl('Wie oft passt es?', `Wie oft passen ${y} ${name} in ${x} ${name}?`, 'So oft:', wert, `Rechne ${x} geteilt durch ${y}.`, durch(x, y), { streifen: [{ n: N, k: x, gruppe: y }] }),
    frage(a, 'Nimm deine Zahl aus dem letzten Schritt.', { zeilen: [zeile(`${f(p)} : ${f(q)} = ?`, `${f(p)} : ${f(q)} = ${wert}`)] }),
  ]
}
const kehrbruch: Weg = (a) => {
  const b = brueche(a.frage)[0]
  if (!b) {
    const g = Number(/von (\d+)/.exec(a.frage)![1])
    return [bruch('Die Zahl als Bruch', `Schreibe ${g} als Bruch mit dem Nenner 1.`, g, 1, `${g} Ganze: Unten steht 1, oben die Zahl der Ganzen.`, `${g} = ${F(g, 1)}`, { zeilen: [zeile(`${g} = ${F('?', 1)}`, `${g} = ${F(g, 1)}`)] }, { z: 'ein', n: 1 }),
      frage(a, 'Vertausche jetzt oben und unten.', { zeilen: [zeile(`${g} = ${F(g, 1)}`)] })]
  }
  return [zahl('Nach oben', `Beim Kehrbruch tauschen Zähler und Nenner den Platz. Welche Zahl von ${f(b)} kommt nach oben?`, 'Oben:', b[1], 'Es ist die Zahl, die jetzt unten steht.', `Die ${b[1]} kommt nach oben.`, { zeilen: [zeile(`${f(b)}   →   ${F('?', '?')}`, `${f(b)}   →   ${F(b[1], '?')}`)] }),
    zahl('Nach unten', 'Welche Zahl kommt nach unten?', 'Unten:', b[0], 'Es ist die Zahl, die vorher oben war.', `Die ${b[0]} kommt nach unten.`, { zeilen: [zeile(`${f(b)}   →   ${F(b[1], '?')}`, `${f(b)}   →   ${F(b[1], b[0])}`)] }),
    frage(a, 'Zähler und Nenner tauschen den Platz.', {})]
}
const kehrWahl: Weg = (a) => {
  const t = /\{(\d+)\|(\d+)\} : (?:\{(\d+)\|(\d+)\}|(\d+))/.exec(a.frage)!
  const p: B = [Number(t[1]), Number(t[2])]
  const ganz = t[5] ? Number(t[5]) : 0
  const q: B = ganz ? [ganz, 1] : [Number(t[3]), Number(t[4])]
  const hinten = ganz ? String(ganz) : f(q)
  const zwei = ganz ? 'Die Zahl nach dem «:»' : 'Der Bruch nach dem «:»'
  return [
    wahl('Was wird umgedreht?', `Aus geteilt wird mal. Was drehst du dabei bei ${f(p)} : ${hinten} um?`, ['Der Bruch vor dem «:»', zwei, 'Beides'], zwei, 'Umgedreht wird das, wodurch du teilst.', `${hinten} wird umgedreht, ${f(p)} bleibt.`, { zeilen: [zeile(`${f(p)} : ${hinten}`)] }),
    bruch('Der Kehrbruch', `Schreibe den Kehrbruch von ${hinten}.`, q[1], q[0], ganz ? `${ganz} ist dasselbe wie ${ganz} Eintel. Vertausche oben und unten.` : 'Vertausche oben und unten.', `Der Kehrbruch von ${hinten} ist ${f(kehr(q))}.`, { zeilen: [zeile(`${f(p)} : ${hinten} = ${f(p)} ⋅ ${F('?', '?')}`, `${f(p)} : ${hinten} = ${f(p)} ⋅ ${f(kehr(q))}`)] }, undefined, { tippZu: () => 'Vertausche Zähler und Nenner. Eine ganze Zahl hat den Nenner 1.' }),
    frage(a, 'Der erste Bruch bleibt. Dann mal den Kehrbruch.', {}),
  ]
}

/* ---------- Level 7 ---------- */
const rechenart: Weg = (a) => {
  const text = /«(.*)»/.exec(a.frage)![1]
  const [p, q] = brueche(text)
  const m = a.id.includes('-mal-')
  return [
    wahl('Das wichtige Wort', `«${text}» Welche Wörter verraten die Rechenart?`, m ? ['von', f(p), f(q)] : ['Wie oft passt', f(p), f(q)], m ? 'von' : 'Wie oft passt', 'Die Zahlen sagen nicht, was du rechnen musst.', m ? '«von» verrät die Rechenart.' : '«Wie oft passt» verrät die Rechenart.'),
    wahl('Die Rechenart', m ? `Ein Beispiel: Die Hälfte von 10 ist 5. Mit welchem Zeichen rechnest du ${F(1, 2)} und 10?` : 'Ein Beispiel: Wie oft passt 2 in 10? Mit welchem Zeichen rechnest du 10 und 2?', ['+', '−', '⋅', ':'], m ? '⋅' : ':', m ? 'Das Ergebnis ist 5. Probiere die Zeichen aus: Von den 10 nimmst du nur einen Teil.' : 'Du machst Gruppen zu 2.', m ? `«von» heisst mal: ${F(1, 2)} ⋅ 10 = 5` : '«Wie oft passt» heisst geteilt: 10 : 2 = 5'),
    frage(a, m ? '«von» wird durch das Malzeichen ersetzt. Die Brüche bleiben, wie sie sind.' : 'Vorne steht das, worin etwas Platz haben soll.'),
  ]
}
const gemischtText = (g: number, b: B) => `${g} ${f(b)}`
const gemischtUnecht: Weg = (a) => {
  const g = Number(/Schreibe (\d+) /.exec(a.frage)![1])
  const [z, n] = brueche(a.frage)[0]
  const name = teilName(n)
  const voll = Array.from({ length: g }, () => ({ n, k: n }))
  const bild: HeftBild = g <= 3 ? { streifen: [...voll, { n, k: z }] } : {}
  const re = `${gemischtText(g, [z, n])} = `
  return [
    zahl('Die Ganzen', `1 Ganzes hat ${n} ${name}. Wie viele ${name} haben ${g} Ganze?`, `${name}:`, g * n, `Rechne ${g} mal ${n}.`, mal(g, n), { ...(g <= 3 ? { streifen: voll } : {}), zeilen: [zeile(`${g} = ${F('?', n)}`, `${g} = ${F(g * n, n)}`)] }),
    zahl('Alles zusammen', `Dazu ${z === 1 ? 'kommt' : 'kommen'} noch ${z} ${name}. Wie viele sind es zusammen?`, `${name}:`, g * n + z, `Rechne ${g * n} plus ${z}.`, `${g * n} + ${z} = ${g * n + z}`, { ...bild, zeilen: [zeile(`${re}${F('?', n)}`, `${re}${F(g * n + z, n)}`)] }),
    frage(a, 'Oben stehen alle Teile zusammen. Der Nenner bleibt gleich.', {}),
  ]
}
const unechtGemischt: Weg = (a) => {
  const [z, n] = brueche(a.frage)[0]
  const g = Math.floor(z / n), r = z % n
  const name = teilName(n)
  const bild: HeftBild = g <= 3 ? { streifen: [...Array.from({ length: g }, () => ({ n, k: n })), { n, k: r }] } : {}
  return [
    zahl('Die Ganzen', `${n} ${name} sind 1 Ganzes. Wie viele Ganze stecken in ${z} ${name}n?`, 'Ganze:', g, `Wie oft passt ${n} in ${z}?`, `${g} ⋅ ${n} = ${g * n}. Noch ein Ganzes geht nicht.`, { ...bild, zeilen: [zeile(`${F(z, n)} = ? ${F('?', n)}`, `${F(z, n)} = ${g} ${F('?', n)}`)] }),
    zahl('Der Rest', `${g} ${g === 1 ? 'Ganzes ist' : 'Ganze sind'} ${g * n} ${name}. Wie viele ${name} bleiben von ${z} übrig?`, `${name}:`, r, `Rechne ${z} minus ${g * n}.`, `${z} − ${g * n} = ${r}`, { ...bild, zeilen: [zeile(`${F(z, n)} = ${g} ${F('?', n)}`, `${F(z, n)} = ${g} ${F(r, n)}`)] }),
    frage(a, 'Zuerst die Ganzen, dann der Rest als Bruch. Der Nenner bleibt gleich.', {}),
  ]
}
/** Eine Rechnung mit zwei Brüchen: das ungekürzte Ergebnis */
function roh(p: B, z: string, q: B): B { return z === '+' ? plusB(p, q) : z === '−' ? plusB(p, q, -1) : z === ':' ? malB(p, kehr(q)) : malB(p, q) }
const TIPP: Record<string, string> = { '+': 'Mache zuerst beide Nenner gleich. Dann zähle die Zähler zusammen.', '−': 'Mache zuerst beide Nenner gleich. Dann ziehe die Zähler voneinander ab.', '⋅': OBEN_UNTEN, ':': 'Drehe den zweiten Bruch um. Dann rechne mal.' }
/** Wie es geht: die Zwischenzeile nach dem Lösen */
function zwischen(p: B, z: string, q: B): string { const N = kgv(p[1], q[1]); return z === ':' ? `${f(p)} ⋅ ${f(kehr(q))} = ` : z === '⋅' ? '' : N === p[1] && N === q[1] ? '' : `${f(auf(p, N))} ${z} ${f(auf(q, N))} = ` }
function rechenKarte(titel: string, p: B, z: string, q: B, davor: string[] = [], text = ''): ErkKarte {
  const r = roh(p, z, q), k = kurz(r)
  const ende = `${f(p)} ${z} ${f(q)} = ${zwischen(p, z, q)}${f(r)}${k[1] !== r[1] ? ` = ${f(k)}` : ''}`
  return bruch(titel, text || `Rechne ${f(p)} ${z} ${f(q)}.`, k[0], k[1], TIPP[z], ende, { zeilen: [...davor.map((t) => zeile(t)), zeile(`${f(p)} ${z} ${f(q)} = ?`, `${f(p)} ${z} ${f(q)} = ${f(k)}`)] }, undefined,
    { auch: [`${r[0]}|${r[1]}`], tippZu: (e) => { const [x, y] = e.split('|').map(Number); return x * k[1] === y * k[0] ? 'Der Wert stimmt. Schreibe den Bruch ganz gekürzt.' : TIPP[z] } })
}
const gemischtRechnen: Weg = (a) => {
  const t = /Rechne (\d+) \{(\d+)\|(\d+)\} (.) (\d+) \{(\d+)\|(\d+)\}/.exec(a.frage)!
  const [g, x, n, h, y, m] = [1, 2, 3, 5, 6, 7].map((i) => Number(t[i]))
  const z = t[4] === '·' ? '⋅' : t[4]
  const p: B = [g * n + x, n], q: B = [h * m + y, m]
  const r = roh(p, z, q)
  const unecht = (titel: string, k: number, b: B, u: B) => bruch(titel, `Schreibe ${gemischtText(k, b)} als unechten Bruch.`, u[0], u[1], `Rechne ${k} mal ${b[1]} für die Ganzen. Zähle dann ${b[0]} dazu.`, `${k} ⋅ ${b[1]} + ${b[0]} = ${u[0]}, also ${f(u)}`, { zeilen: [zeile(`${gemischtText(k, b)} = ${F('?', b[1])}`, `${gemischtText(k, b)} = ${f(u)}`)] }, { z: 'ein', n: b[1] })
  const kuerzen = ggt(...r) > 1
  const N = kgv(n, m)
  const gleich = (z === '+' || z === '−') && n !== m
  const re = gleich ? `${f(auf(p, N))} ${z} ${f(auf(q, N))}` : `${f(p)} ${z} ${f(q)}`
  const karten = [unecht('Die erste Zahl', g, [x, n], p), unecht('Die zweite Zahl', h, [y, m], q), ...(gleich ? [kgvKarte([n, m])] : [])]
  if (kuerzen) karten.push(bruch('Rechnen', `Rechne jetzt ${re}. Kürze noch nicht.`, r[0], r[1], z === '⋅' ? OBEN_UNTEN : NICHT, `${re} = ${f(r)}`, { zeilen: [...(gleich ? [zeile(`${f(p)} ${z} ${f(q)}`)] : []), zeile(`${re} = ?`, `${re} = ${f(r)}`)] }))
  return [...karten, frage(a, kuerzen ? `Suche eine Zahl, die bei ${f(r)} oben und unten aufgeht.` : z === '⋅' ? OBEN_UNTEN : NICHT, { zeilen: [zeile(kuerzen ? `${re} = ${f(r)}` : `${re} = ?`)] })]
}
const mehrere: Weg = (a) => {
  const s = a.frage.replace(/·/g, '⋅')
  const l = brueche(s)
  const zeichen = [...s.slice(0, s.indexOf('.')).matchAll(/ ([+−⋅:]) /g)].map((m) => m[1])
  const klammer = s.includes('(')
  const re = /Rechne (.*?)\. /.exec(s)![1]
  const punkt = zeichen.findIndex((z) => z === '⋅' || z === ':')
  const i = klammer ? 0 : punkt
  const erste = `${f(l[i])} ${zeichen[i]} ${f(l[i + 1])}`
  const andere = `${f(l[1 - i])} ${zeichen[1 - i]} ${f(l[2 - i])}`
  const r = kurz(roh(l[i], zeichen[i], l[i + 1]))
  const [p, q] = i === 0 ? [r, l[2]] : [l[0], r]
  const z2 = zeichen[1 - i]
  const ungekuerzt = roh(p, z2, q)
  const rest = `${f(p)} ${z2} ${f(q)}`
  const mitte = z2 === '⋅' || z2 === ':' ? (z2 === ':' ? [bruch('Der Kehrbruch', `Bleibt noch ${rest}. Schreibe den Kehrbruch, mit dem du mal rechnest.`, q[1], q[0], 'Umgedreht wird der Bruch nach dem «:».', `${rest} = ${f(p)} ⋅ ${f(kehr(q))}`, { zeilen: [zeile(`${rest} = ${f(p)} ⋅ ${F('?', '?')}`, `${rest} = ${f(p)} ⋅ ${f(kehr(q))}`)] }, undefined, { tippZu: () => 'Umgedreht wird der Bruch nach dem «:». Vertausche oben und unten.' })] : []) : p[1] !== q[1] ? [kgvKarte([p[1], q[1]])] : []
  const letzte = z2 === ':' ? `${f(p)} ⋅ ${f(kehr(q))}` : z2 === '⋅' ? rest : `${f(auf(p, ungekuerzt[1]))} ${z2} ${f(auf(q, ungekuerzt[1]))}`
  return [
    wahl('Was zuerst?', `Du rechnest ${re}. Was kommt zuerst dran?`, [erste, andere], erste, klammer ? 'Schau auf die Klammer.' : 'Punkt vor Strich: Mal und geteilt kommen vor plus und minus.', klammer ? 'Die Klammer kommt zuerst.' : 'Punkt vor Strich: Das Mal kommt zuerst.', { zeilen: [zeile(re)] }),
    rechenKarte('Der erste Schritt', l[i], zeichen[i], l[i + 1]),
    ...mitte,
    frage(a, z2 === '⋅' || z2 === ':' ? `${OBEN_UNTEN} Kürze am Schluss.` : `${NICHT} Kürze am Schluss.`, { zeilen: [zeile(re), zeile(`${letzte} = ?`)] }),
  ]
}
const textaufgabe: Weg = (a) => {
  const muster = Number(/textaufgabe-(\d)/.exec(a.id)![1])
  const l = brueche(a.frage)
  if (muster === 1) {
    const [p, q, c] = l
    const summe = kurz(plusB(p, q))
    const richtig = `${f(p)} + ${f(q)} − ${f(c)}`
    return [
      wahl('Die Rechnung', 'Zuerst kommt etwas dazu, dann geht etwas weg. Welche Rechnung passt?', [richtig, `${f(p)} − ${f(q)} + ${f(c)}`, `${f(p)} + ${f(q)} + ${f(c)}`], richtig, 'Dazukommen heisst plus, weggehen heisst minus.', richtig),
      rechenKarte('Es kommt dazu', p, '+', q),
      ...(summe[1] !== c[1] ? [kgvKarte([summe[1], c[1]])] : []),
      frage(a, `Vom Ergebnis geht noch ${f(c)} weg. ${summe[1] === c[1] ? 'Rechne nur mit den Zählern.' : 'Mache zuerst die Nenner gleich.'}`, { zeilen: [zeile(`${f(summe)} − ${f(c)} = ?`)] }),
    ]
  }
  if (muster === 2) {
    const [p, q] = l
    const richtig = `${f(q)} ⋅ ${f(p)}`
    const r = malB(q, p)
    return [
      wahl('Die Rechnung', `«${f(q)} davon» heisst: ${f(q)} von ${f(p)}. Welche Rechnung passt?`, [richtig, `${f(p)} − ${f(q)}`, `${f(p)} : ${f(q)}`, `${f(p)} + ${f(q)}`], richtig, 'Denke an «die Hälfte von 10». Das ist ein Teil von etwas.', '«von» heisst mal.'),
      ...(ggt(...r) > 1 ? [bruch('Rechnen', `Rechne ${richtig}. Kürze noch nicht.`, r[0], r[1], OBEN_UNTEN, `${richtig} = ${f(r)}`, { zeilen: [zeile(`${richtig} = ?`, `${richtig} = ${f(r)}`)] })] : [zahl('Der Nenner', `Rechne bei ${richtig} zuerst unten.`, 'Nenner:', r[1], 'Rechne Nenner mal Nenner.', mal(q[1], p[1]), { zeilen: [zeile(`${richtig} = ${F('?', '?')}`, `${richtig} = ${F('?', r[1])}`)] })]),
      frage(a, ggt(...r) > 1 ? 'Teile oben und unten durch dieselbe Zahl.' : OBEN_UNTEN, {}),
    ]
  }
  if (muster === 3) {
    const [p, q] = l
    const rest = kurz([p[1] - p[0], p[1]])
    const mia = kurz(malB(q, rest))
    return [
      bruch('Der Rest', `${f(p)} ${p[0] === 1 ? 'ist' : 'sind'} schon gegessen. Welcher Bruch ist noch da?`, rest[0], rest[1], `Das Ganze ist ${F(p[1], p[1])}. Ziehe ab, was gegessen ist.`, `${F(p[1], p[1])} − ${f(p)} = ${f(rest)}`, { ...(p[1] <= 12 ? { streifen: [{ n: p[1], k: p[1], weg: p[0] }] } : {}) }),
      rechenKarte('Mia isst', q, '⋅', rest, [], `Mia isst ${f(q)} von diesem Rest. Rechne ${f(q)} ⋅ ${f(rest)}.`),
      ...(rest[1] !== mia[1] ? [kgvKarte([rest[1], mia[1]])] : []),
      frage(a, 'Ziehe vom Rest ab, was Mia isst.', { zeilen: [zeile(`${f(rest)} − ${f(mia)} = ?`)] }),
    ]
  }
  const [p, q] = l
  const s = Number(/(\d+) Stücke werden/.exec(a.frage)![1])
  const k = (p[0] * q[1]) / (p[1] * q[0])
  const richtig = `${f(p)} : ${f(q)}`
  const N = kgv(p[1], q[1])
  return [
    wahl('Die Rechnung', `Wie oft passt ${f(q)} m in ${f(p)} m? Welche Rechnung passt?`, [richtig, `${f(p)} ⋅ ${f(q)}`, `${f(p)} − ${f(q)}`, `${f(q)} : ${f(p)}`], richtig, '«Wie oft passt» heisst geteilt. Vorne steht die ganze Länge.', '«Wie oft passt» heisst geteilt.'),
    zahl('Wie viele Stücke?', `Mit gleichen Nennern: ${f(auf(p, N))} : ${f(auf(q, N))}. Wie viele Stücke gibt es?`, 'Stücke:', k, `Wie oft passt ${auf(q, N)[0]} in ${auf(p, N)[0]}?`, durch(auf(p, N)[0], auf(q, N)[0]), N <= 24 ? { streifen: [{ n: N, k: auf(p, N)[0], gruppe: auf(q, N)[0] }] } : { zeilen: [zeile(`${richtig} = ?`, `${richtig} = ${k}`)] }),
    frage(a, `${s} Stücke werden verbraucht. Ziehe sie ab.`, { zeilen: [zeile(`${k} − ${s} = ?`)] }),
  ]
}
const prozent: Weg = (a) => {
  if (a.id.includes('prozent-a')) {
    const [z, n] = brueche(a.frage)[0]
    const m = 100 / n
    return [
      zahl('Auf 100 bringen', `Prozent heisst «von hundert». Mal wie viel wird aus ${n} die Zahl 100?`, 'Mal:', m, `Wie oft passt ${n} in 100?`, mal(n, m), { zeilen: [zeile(`${F(z, n)} = ${F('?', 100)}`)] }),
      zahl('Die Hundertstel', `Rechne oben dasselbe: ${z} mal ${m}.`, 'Zähler:', z * m, `Rechne ${z} mal ${m} schriftlich oder in zwei Schritten.`, mal(z, m), { zeilen: [zeile(`${F(z, n)} = ${F('?', 100)}`, `${F(z, n)} = ${F(z * m, 100)}`)] }),
      frage(a, 'Hundertstel sind Prozent. Als Dezimalzahl stehen sie an den zwei Stellen nach dem Punkt.', { zeilen: [zeile(`${F(z, n)} = ${F(z * m, 100)}`)] }),
    ]
  }
  const text = /Schreibe (.*?) als/.exec(a.frage)![1]
  const h = text.includes('%') ? parseInt(text) : Math.round(Number(text) * 100)
  return [
    bruch('Hundertstel', text.includes('%') ? `Prozent heisst «von hundert». Schreibe ${text} als Bruch mit dem Nenner 100.` : `Nach dem Punkt kommen Zehntel, dann Hundertstel. Schreibe ${text} als Bruch mit dem Nenner 100.`, h, 100, text.includes('%') ? 'Oben steht die Zahl vor dem Prozentzeichen.' : /^0\.\d$/.test(text) ? `Hänge hinten eine Null an: ${text}0. Wie viele Hundertstel sind das?` : 'Lies die beiden Stellen nach dem Punkt als eine Zahl.', `${text} = ${F(h, 100)}`, { zeilen: [zeile(`${text} = ${F('?', 100)}`, `${text} = ${F(h, 100)}`)] }, { z: 'ein', n: 100 }, { tippZu: undefined }),
    ggtKarte([h, 100]),
    frage(a, 'Teile oben und unten durch deine Zahl.', { zeilen: [zeile(`${text} = ${F(h, 100)}`)] }),
  ]
}
const gleichung: Weg = (a) => {
  const g = a.frage.replace('Welcher Bruch fehlt? ', '').replace(/·/g, '⋅')
  const l = brueche(g)
  const x: B = [a.eingabe!.zaehler, a.eingabe!.nenner]
  const art = /gleichung-brueche-(\w+?)-/.exec(a.id)![1]
  /* Eine Rechnung rückwärts, mit Zwischenschritt für den Nenner oder den Kehrbruch */
  const rueck = (p: B, z: string, q: B, warum: string, falsch: string[], tipp: string, frageText: string): ErkKarte[] => {
    const re = `${f(p)} ${z} ${f(q)}`
    const mitte = z === ':' ? [bruch('Der Kehrbruch', `Aus geteilt wird mal. Schreibe den Kehrbruch von ${f(q)}.`, q[1], q[0], 'Vertausche oben und unten.', `${re} = ${f(p)} ⋅ ${f(kehr(q))}`, { zeilen: [zeile(`${re} = ${f(p)} ⋅ ${F('?', '?')}`, `${re} = ${f(p)} ⋅ ${f(kehr(q))}`)] }, undefined, { tippZu: () => 'Vertausche oben und unten.' })] : z !== '⋅' && p[1] !== q[1] ? [kgvKarte([p[1], q[1]])] : []
    const N = kgv(p[1], q[1])
    return [wahl('Rückwärts denken', frageText, [re, ...falsch], re, tipp, warum, { zeilen: [zeile(g)] }), ...mitte,
      frage(a, `${TIPP[z]} Kürze am Schluss.`, { zeilen: [zeile(g), zeile(`? = ${z === ':' ? `${f(p)} ⋅ ${f(kehr(q))}` : z === '⋅' ? re : `${f(auf(p, N))} ${z} ${f(auf(q, N))}`}`, `? = ${f(x)}`)] })]
  }
  const W = 'Mit welcher Rechnung findest du die fehlende Zahl?'
  if (art === 'mal') return rueck(l[1], ':', l[0], 'Aus mal wird geteilt.', [`${f(l[1])} ⋅ ${f(l[0])}`, `${f(l[0])} : ${f(l[1])}`], 'Ein Beispiel: 2 ⋅ ? = 6. Hier rechnest du 6 : 2.', W)
  if (art === 'geteilt') return rueck(l[1], '⋅', l[0], 'Aus geteilt wird mal.', [`${f(l[1])} : ${f(l[0])}`, `${f(l[0])} : ${f(l[1])}`], 'Ein Beispiel: ? : 2 = 3. Hier rechnest du 3 ⋅ 2.', W)
  if (art === 'plus') return rueck(l[1], '−', l[0], 'Aus plus wird minus.', [`${f(l[1])} + ${f(l[0])}`, `${f(l[0])} − ${f(l[1])}`], 'Ein Beispiel: 2 + ? = 6. Hier rechnest du 6 − 2.', W)
  if (art === 'vorne') return rueck(l[1], '+', l[0], 'Aus minus wird plus.', [`${f(l[0])} − ${f(l[1])}`, `${f(l[1])} − ${f(l[0])}`], 'Ein Beispiel: ? − 2 = 4. Hier rechnest du 4 + 2.', W)
  if (art === 'hinten') return rueck(l[0], '−', l[1], 'Vom Ganzen ziehst du ab, was übrig bleibt.', [`${f(l[0])} + ${f(l[1])}`, `${f(l[1])} − ${f(l[0])}`], 'Ein Beispiel: 6 − ? = 2. Hier rechnest du 6 − 2.', W)
  /* 4 ⋅ ? + {1|6} = {5|6} */
  const m = Number(/^(\d+)/.exec(g)![1])
  const u = roh(l[1], '−', l[0]), uk = kurz(u)
  return [
    rechenKarte('Zuerst das Plus', l[1], '−', l[0], [g], `Hinten kommen ${f(l[0])} dazu. Nimm sie wieder weg: Rechne ${f(l[1])} − ${f(l[0])}.`),
    wahl('Dann das Mal', `Jetzt weisst du: ${m} ⋅ ? = ${f(uk)}. Mit welcher Rechnung findest du die fehlende Zahl?`, [`${f(uk)} : ${m}`, `${f(uk)} ⋅ ${m}`, `${f(uk)} − ${m}`], `${f(uk)} : ${m}`, 'Ein Beispiel: 2 ⋅ ? = 6. Hier rechnest du 6 : 2.', 'Aus mal wird geteilt.', { zeilen: [zeile(`${m} ⋅ ? = ${f(uk)}`)] }),
    frage(a, uk[0] % m === 0 ? `Verteile die Teile auf ${m} Gruppen. Der Nenner bleibt gleich.` : `Geteilt durch ${m} ist dasselbe wie mal ${F(1, m)}.`, { zeilen: [zeile(g), zeile(`? = ${f(uk)} : ${m}`, `? = ${f(x)}`)] }),
  ]
}
const fehler: Weg = (a) => {
  const [, wer, gleich] = /^(\w+) rechnet: (.*?)\. Was/.exec(a.frage.replace(/·/g, '⋅'))!
  const art = /fehler-finden-(\w+?)-/.exec(a.id)![1]
  const l = brueche(gleich)
  const sagt = zeile(`${wer}: ${gleich}`)
  const schluss = (tipp: string, h: HeftBild = { zeilen: [sagt] }) => frage(a, tipp, h)
  const da = l[l.length - 1]
  const vergleich = `Vergleiche dein Ergebnis mit dem von ${wer}.`
  if (art === 'plus') {
    const N = kgv(l[0][1], l[1][1])
    const r = plusB(l[0], l[1])
    return [kgvKarte([l[0][1], l[1][1]], 'Selbst rechnen: der Nenner'), bruch('Selbst rechnen: das Ergebnis', `Rechne ${f(auf(l[0], N))} + ${f(auf(l[1], N))}.`, r[0], r[1], NICHT, `${f(auf(l[0], N))} + ${f(auf(l[1], N))} = ${f(r)}`, { zeilen: [sagt, zeile(`${f(l[0])} + ${f(l[1])} = ?`, `${f(l[0])} + ${f(l[1])} = ${f(r)}`)] }), schluss(`Woher kommt die ${da[1]} im Nenner von ${wer}?`)]
  }
  if (art === 'mal') {
    const r = malB(l[0], l[1])
    return [zahl('Selbst rechnen: oben', `Rechne bei ${f(l[0])} ⋅ ${f(l[1])} zuerst oben.`, 'Zähler:', r[0], 'Rechne Zähler mal Zähler.', mal(l[0][0], l[1][0]), { zeilen: [sagt] }), zahl('Selbst rechnen: unten', 'Rechne jetzt unten.', 'Nenner:', r[1], 'Rechne Nenner mal Nenner.', mal(l[0][1], l[1][1]), { zeilen: [sagt, zeile(`${f(l[0])} ⋅ ${f(l[1])} = ${F(r[0], '?')}`, `${f(l[0])} ⋅ ${f(l[1])} = ${f(r)}`)] }), schluss(vergleich)]
  }
  if (art === 'geteilt') {
    return [bruch('Selbst rechnen: der Kehrbruch', `Bei ${f(l[0])} : ${f(l[1])} rechnest du mal den Kehrbruch. Schreibe den Kehrbruch von ${f(l[1])}.`, l[1][1], l[1][0], 'Vertausche oben und unten.', `${f(l[0])} : ${f(l[1])} = ${f(l[0])} ⋅ ${f(kehr(l[1]))}`, { zeilen: [sagt] }, undefined, { tippZu: () => 'Vertausche oben und unten.' }), rechenKarte('Selbst rechnen: das Ergebnis', l[0], '⋅', kehr(l[1]), [`${wer}: ${gleich}`]), schluss(`${wer} hat ${f(l[0])} ⋅ ${f(l[1])} gerechnet. Was fehlt?`)]
  }
  if (art === 'gemischt') {
    const g = Number(/^(\d+)/.exec(gleich)![1])
    const [z, n] = l[0]
    return [zahl('Selbst rechnen: die Ganzen', `Wie viele ${teilName(n)} sind ${g} Ganze?`, `${teilName(n)}:`, g * n, `1 Ganzes hat ${n} ${teilName(n)}.`, mal(g, n), { streifen: Array.from({ length: g }, () => ({ n, k: n })).slice(0, 3) }), zahl('Selbst rechnen: alles', `Dazu ${z === 1 ? 'kommt' : 'kommen'} noch ${z} ${teilName(n)}. Wie viele sind es zusammen?`, `${teilName(n)}:`, g * n + z, `Rechne ${g * n} plus ${z}.`, `${g * n} + ${z} = ${g * n + z}`, { zeilen: [sagt, zeile(`${gemischtText(g, [z, n])} = ${F('?', n)}`, `${gemischtText(g, [z, n])} = ${F(g * n + z, n)}`)] }), schluss(`${wer} hat ${g} + ${z} gerechnet. Was sind aber die ${g} Ganzen?`)]
  }
  const [p] = l
  if (art === 'oben') {
    const d = p[0] / da[0]
    return [zahl('Oben prüfen', `Oben wird aus ${p[0]} die Zahl ${da[0]}. Durch wie viel wurde geteilt?`, 'Durch:', d, `Wie oft passt ${da[0]} in ${p[0]}?`, durch(p[0], d), { zeilen: [sagt] }), zahl('Unten prüfen', `Was gibt ${p[1]} geteilt durch ${d}?`, 'Nenner:', p[1] / d, `Wie oft passt ${d} in ${p[1]}?`, durch(p[1], d), { zeilen: [sagt, zeile(`${f(p)} = ${F(da[0], '?')}`, `${f(p)} = ${F(da[0], p[1] / d)}`)] }), schluss(vergleich)]
  }
  const d = p[0] / da[0]
  return [zahl('Nachrechnen', `Durch welche Zahl hat ${wer} oben und unten geteilt?`, 'Durch:', d, `Wie oft passt ${da[0]} in ${p[0]}?`, `${durch(p[0], d)} und ${durch(p[1], d)}. Bis hier stimmt es.`, { zeilen: [sagt] }), ggtKarte(da), schluss('Du hast noch eine Zahl gefunden, die oben und unten aufgeht.')]
}

export const BRUCH5_WEGE: Record<string, Weg> = {
  'addieren-bild': gleichnamig, 'addieren-eingabe': gleichnamig, 'subtrahieren-bild': gleichnamig, 'subtrahieren-eingabe': gleichnamig, 'verschieden-rechnen': verschieden, 'ergebnis-kuerzen': ergebnisKuerzen,
  'mal-ganze-bild': malGanze, 'mal-ganze-eingabe': malGanze, 'teilen-ganze-bild': teilenGanze, 'mal-bruch-bild': malBruch, 'mal-bruch-eingabe': malBruch, 'teilen-bruch-bild': teilenBruch, 'teilen-bruch-eingabe': teilenBruch, 'kehrbruch-bilden': kehrbruch, 'teilen-kehrbruch-wahl': kehrWahl,
  'rechenart-erkennen': rechenart, 'gemischte-unechte': gemischtUnecht, 'unechte-gemischte': unechtGemischt, 'gemischte-rechnen': gemischtRechnen, 'mehrere-rechnungen': mehrere, textaufgabe, 'bruch-dezimal-prozent': prozent, 'gleichung-brueche': gleichung, 'fehler-finden': fehler,
}
