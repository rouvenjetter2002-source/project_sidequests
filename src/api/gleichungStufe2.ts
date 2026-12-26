/* «Gleichungen», Level 2: Einsetzen und ausprobieren (docs/STUFENPLAN-GLEICHUNGEN.md). Zum ersten Mal mit x. */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type GErzeuger, type Zufall } from './gleichungBau'
import { einsetzen, mitZahl, probeText, stimmt, und, type GFehler } from './gleichungSpiel'

/** Eine Gleichung bleibt im Text auf einer Zeile */
const fest = (t: string) => t.replace(/ /g, '\u00a0')
const verschieden = (l: (number | string)[]) => new Set(l).size === l.length
/** «4x», aber «x» statt «1x» */
const mx = (k: number) => (k === 1 ? 'x' : `${k}x`)
const seiten = (g: string) => g.split(' = ') as [string, string]
/** Zahl vor dem ersten x, zum Beispiel 4 bei «4x − 3» */
const vorX = (t: string) => Number(/(\d+)x/.exec(t)?.[1] ?? 0)

/* ═══════ Karten der Erklärungen ═══════ */
const ZEHNER = ['', 'zehn', 'zwanzig', 'dreissig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']
/** Was bedeutet 4x? Nur, wenn eine Zahl vor dem x steht */
const heisstKarte = (z: Zufall, k: number): ErkKarte[] => (k < 2 ? [] : [wk(`Was heisst ${k}x?`, `Das x steht für eine Zahl. Was bedeutet ${k}x?`, mische(z, [`${k} + x`, `${k} ⋅ x`, `${ZEHNER[k]} und x`]), `${k} ⋅ x`,
  'Zwischen der Zahl und dem x steht ein Rechenzeichen, das man nicht schreibt.', `${k}x heisst ${k} ⋅ x: ${k}-mal die gleiche Zahl.`, { art: 'mal', k })])
/** Zahl in einen Term einsetzen und ausrechnen */
const einsetzKarte = (titel: string, auftrag: string, term: string, x: number): ErkKarte => zk(titel, auftrag, 'Ergebnis:', einsetzen(term, x), /\(/.test(term) ? 'Rechne zuerst die Klammer aus.' : /\dx/.test(term) ? 'Rechne zuerst das Mal.' : `Schreibe ${x} an die Stelle von x.`, `${mitZahl(term, x)} = ${einsetzen(term, x)}.`, { art: 'einsetzen', term, x, gibt: einsetzen(term, x) })
/** Beide Ergebnisse auf der Waage. «x» passt hier nie: Die Karte zeigt, wie man prüft */
function vergleichKarte(g: string, x: number): ErkKarte {
  const [l, r] = seiten(g), a = einsetzen(l, x), b = einsetzen(r, x)
  return wk('Passt die Zahl?', `Mit ${x} steht links ${a} und rechts ${b}. Was stimmt?`, ['gleich viel', 'links mehr', 'rechts mehr'], a > b ? 'links mehr' : a < b ? 'rechts mehr' : 'gleich viel', `Vergleiche ${a} und ${b}.`,
    `${a} ist nicht ${b}. Also ist ${x} nicht die Lösung von ${fest(g)}.`, { art: 'waage', links: [l], rechts: [r], davor: [String(a), String(b)], neigung: [null, a - b] })
}
/** Einsetzen und vergleichen mit einer Zahl, die nicht passt */
function pruefKarten(z: Zufall, g: string, x: number): ErkKarte[] {
  const [l, r] = seiten(g), k = vorX(l) || vorX(r)
  return [...heisstKarte(z, k), einsetzKarte('Einsetzen', `Prüfe ${x} bei ${fest(g)}. Setze ${x} für x ein: Wie viel gibt es links?`, l, x), ...(/x/.test(r) ? [einsetzKarte('Auch rechts einsetzen', `Setze ${x} auch rechts ein. Wie viel gibt es dort?`, r, x)] : []), vergleichKarte(g, x)]
}

/* ═══════ 1. Schlüssel und Schloss ═══════ */
const MERKE = 'Eine Zahl passt, wenn links und rechts gleich viel herauskommt.'
/** Tipp zu einem falschen Schlüssel: das Ergebnis mit dieser Zahl */
function schluesselTipp(g: string, x: number): string {
  const [l, r] = seiten(g), a = einsetzen(l, x), b = einsetzen(r, x)
  if (/x/.test(r)) return `Links gibt es ${a}, rechts ${b}. Beide Seiten müssen gleich viel sein.`
  if (a < 0) return `Setze ein: ${mitZahl(l, x)} ist kleiner als null. Es sollen aber ${b} sein.`
  return `Setze ein: ${mitZahl(l, x)} = ${a}. Das ist ${Math.abs(a - b) > 10 ? 'viel ' : ''}${a > b ? 'mehr' : 'weniger'} als ${b}.`
}
const schloss: GErzeuger = (s) => sammle(22100 + s, (z, i) => {
  let g = '', w = 0, falsch: [number, string][] = []
  if (s === 1) {
    const b = von(z, 3, 20), form = i % 3
    w = von(z, 4, 18)
    if (b === w) return null
    g = form === 0 ? `x + ${b} = ${w + b}` : form === 1 ? `x − ${b} = ${w - b}` : `${b} − x = ${b - w}`
    const denk = form === 0 ? w + 2 * b : form === 1 ? w - 2 * b : 2 * b - w
    if (w - b < 2 && form === 1 || b - w < 2 && form === 2) return null
    falsch = [[denk, '']]
  } else if (s === 2) {
    const a = von(z, 2, 9), b = von(z, 2, 15), plus = i % 2 === 0
    w = von(z, 3, 12)
    const c = plus ? a * w + b : a * w - b
    if (c < 5 || a === w || a === b) return null
    g = `${a}x ${plus ? '+' : '−'} ${b} = ${c}`
    const ziffer = a * w - 10 * a
    falsch = ziffer > 0 && ziffer < 10 ? [[ziffer, `${a}x heisst ${a} ⋅ x. Mit ${ziffer} gibt das ${a} ⋅ ${ziffer} = ${a * ziffer}.`]] : [[a * w - a, `${a}x heisst ${a} ⋅ x, nicht ${a} + x. ${schluesselTipp(g, a * w - a)}`]]
  } else {
    const a = von(z, 1, 5), d = von(z, 1, 3), c = a + d, form = i % 3, b = von(z, 1, 12)
    w = von(z, 3, 12)
    // form 0: ax + b = cx − e, form 1: ax + b = cx + e, form 2: ax − b = cx − e
    const e = form === 0 ? d * w - b : form === 1 ? b - d * w : d * w + b
    if (e < 1 || e > 30 || form === 2 && a * 2 <= b || form === 0 && 2 * c < e) return null
    g = `${mx(a)} ${form === 2 ? '−' : '+'} ${b} = ${c}x ${form === 1 ? '+' : '−'} ${e}`
    falsch = [[d * w, '']]
  }
  const nah = mische(z, [w - 1, w + 1, w - 2, w + 2]), [l, r] = seiten(g)
  const gutW = (x: number) => x > 0 && x < 100 && (s === 1 && x === falsch[0][0] || [l, r].every((t) => einsetzen(t, x) >= 0))
  const alle: GFehler[] = fehler(w, [...falsch, ...nah.map((x): [number, string] => [x, ''])]).filter((f) => gutW(f.wert)).slice(0, 3).map((f) => ({ wert: f.wert, text: f.text || schluesselTipp(g, f.wert) }))
  if (alle.length < 3) return null
  const schluessel = [w, ...alle.map((f) => f.wert)].sort((x, y) => x - y), probe = alle[alle.length - 1].wert, k = vorX(l) || vorX(r)
  const beispiel = /x/.test(r) ? `Mit ${probe} gibt es links ${einsetzen(l, probe)} und rechts ${einsetzen(r, probe)}. Das ist nicht gleich, also passt ${probe} nicht.` : `${mitZahl(l, probe)} = ${einsetzen(l, probe)}. Das ist nicht ${r}, also passt ${probe} nicht.`
  return {
    schluessel: g, sorte: `${i % 3}`, frage: `Welcher Schlüssel öffnet das Schloss? ${fest(g)}`, spiel: { art: 'gSchloss', links: l, rechts: r, schluessel, wert: w, fehler: alle },
    weg: /x/.test(r) ? `Links ${mitZahl(l, w)} = ${einsetzen(l, w)}, rechts ${mitZahl(r, w)} = ${einsetzen(r, w)}. Beide Seiten sind gleich.` : `${mitZahl(l, w)} = ${r}. Also ist x = ${w}.`,
    hinweise: ['Was passiert, wenn du die Zahl vom Schlüssel für x einsetzt?', `${MERKE}${k ? ` ${k}x heisst ${k} ⋅ x.` : ''}`, beispiel],
    schritte: () => pruefKarten(z, g, probe),
  }
})

/* ═══════ 2. Gleichung gesucht ═══════ */
const LOESUNG_HEISST = 'Was heisst es, dass eine Zahl die Lösung einer Gleichung ist?', BEIDE = 'Setze die Lösung für x ein und rechne beide Seiten aus.'
/** Zufällige Gleichung mit der Lösung w («plus» 0) oder knapp daneben */
function gleichung(z: Zufall, form: number, w: number, plus = 0): string | null {
  const a = von(z, 2, 6), b = von(z, 2, 15)
  if (form === 2) return b + 5 - w + plus > 0 ? `${b + 5} − x = ${b + 5 - w + plus}` : null
  const c = [w + b, a * w, 0, a * w + b, a * w - b, w / a][form] + plus
  if (!Number.isInteger(c) || c < 1) return null
  return [`x + ${b} = ${c}`, `${a}x = ${c}`, '', `${a}x + ${b} = ${c}`, `${a}x − ${b} = ${c}`, `x ÷ ${a} = ${c}`][form]
}
const gesucht: GErzeuger = (s) => sammle(22200 + s, (z, i) => {
  const w = von(z, 3, 12)
  if (s === 1) {
    const b = von(z, 2, 9), gross = w + von(z, 2, 9), teiler = [2, 3, 5].find((t) => w % t === 0)
    const gut = gleichung(z, [1, 0, 2][i % 3], w)
    const falsch = [`x + ${b} = ${w + b + 1}`, `${gross} − x = ${w}`, teiler ? `x ÷ ${teiler} = ${w}` : `x + ${von(z, 1, w - 1)} = ${w}`]
    if (!gut || gross === 2 * w || !verschieden([gut, ...falsch]) || falsch.some((g) => stimmt(g, w))) return null
    const tipp = (g: string) => { const [l, r] = seiten(g); return `Setze ${w} für x ein: ${mitZahl(l, w)} = ${einsetzen(l, w)}, nicht ${r}.` }
    const [l, r] = seiten(gut)
    return {
      schluessel: `${w}|${gut}`, sorte: `${i % 3}`, frage: `Welche Gleichung hat die Lösung x = ${w}?`,
      wahl: { richtig: 0, tipp: `Setze überall ${w} für x ein.`, antworten: [{ text: gut, feedback: `${mitZahl(l, w)} = ${r}. Mit ${w} stimmt die Gleichung.` }, ...falsch.map((g) => ({ text: g, feedback: tipp(g) }))] },
      weg: `${mitZahl(l, w)} = ${r}. Mit ${w} stimmt die Gleichung.`,
      hinweise: [LOESUNG_HEISST, BEIDE, `${fest(falsch[0])}: ${w} + ${b} = ${w + b}. Das passt nicht.`],
      schritte: () => pruefKarten(z, falsch[1], w),
    }
  }
  if (s === 2) {
    const anzahl = 2 + (i % 2), formen = mische(z, [0, 1, 2, 3, 4, 5]).slice(0, 4)
    const liste = formen.map((f, k) => gleichung(z, f, w, k < anzahl ? 0 : waehle(z, [-2, -1, 1, 2])))
    if (liste.some((g) => !g) || !formen.some((f) => f === 1 || f === 3 || f === 4)) return null
    const gleichungen = mische(z, liste as string[]), gute = gleichungen.filter((g) => stimmt(g, w)), schlecht = gleichungen.filter((g) => !stimmt(g, w))
    if (gute.length !== anzahl) return null
    const zeig = (g: string) => { const [l, r] = seiten(g); return fest(`${mitZahl(l, w)} = ${r}`) }
    if (!Number.isInteger(einsetzen(seiten(schlecht[0])[0], w))) return null
    return {
      schluessel: `${w}|${[...gleichungen].sort().join()}`, frage: `Welche Gleichungen haben die Lösung x = ${w}? Kreuze alle an.`, spiel: { art: 'gKreuz', gleichungen, wert: w },
      weg: `Mit ${w} stimmen: ${und(gute.map(zeig))}.`,
      hinweise: [LOESUNG_HEISST, BEIDE, `Prüfe jede Gleichung einzeln. Die erste gibt links ${mitZahl(seiten(gleichungen[0])[0], w)}.`],
      schritte: () => pruefKarten(z, schlecht[0], w),
    }
  }
  const a = von(z, 2, 9), n = a * w, g = von(z, 2, 25), minus = i % 2 === 0, c = minus ? n - g : n + g
  if (c < 3 || a === w || [a, w, c, n].includes(g)) return null
  const rechnung = `${a}x ${minus ? '−' : '+'} □ = ${c}`
  return {
    schluessel: rechnung, sorte: minus ? 'minus' : 'plus', frage: `Die Gleichung ${fest(rechnung)} hat die Lösung x = ${w}. Welche Zahl fehlt in der Lücke?`,
    spiel: { art: 'gZahl', name: 'Fehlende Zahl', wert: g, einheit: '', rechnung, tipp: `Setze ${w} für x und deine Zahl in die Lücke ein. Gibt es ${c}?`, fehler: fehler(g, [
      [n, minus ? `So viel ist ${a}x. Wie viel muss weg, damit ${c} bleiben?` : `So viel ist ${a}x. Was fehlt noch bis ${c}?`],
      [n + c, minus ? `Von ${n} kommt etwas weg, und es bleiben ${c}. Kann so viel wegkommen?` : `Zu ${n} kommt etwas dazu, und es gibt ${c}. Kann so viel dazukommen?`],
      ...(w < 10 ? [[Math.abs(10 * a + w - c), `${a}x heisst ${a} ⋅ ${w}, nicht ${a}${w}.`] as [number, string]] : []), [Math.abs(a + w - c), `${a}x heisst ${a} ⋅ ${w}, nicht ${a} + ${w}.`], 
    ]) },
    weg: `${a} ⋅ ${w} = ${n}, und ${n} ${minus ? '−' : '+'} ${g} = ${c}.`,
    hinweise: [LOESUNG_HEISST, BEIDE, `${a} ⋅ ${w} = ${n}.`],
    schritte: () => [
      ...heisstKarte(z, a), einsetzKarte('Einsetzen', `Die Lösung ist x = ${w}. Setze ${w} für x ein: Wie viel ist ${a}x?`, `${a}x`, w),
      wk('Die passende Rechnung', `Jetzt weisst du, wie viel ${a}x ist. Welche Rechnung passt?`, mische(z, [`${n} ${minus ? '−' : '+'} □ = ${c}`, `${n} + ${c} = □`, `${w} ${minus ? '−' : '+'} □ = ${c}`]), `${n} ${minus ? '−' : '+'} □ = ${c}`, `Schreibe die Gleichung ab, aber mit ${n} statt ${a}x.`, minus ? `Von ${n} kommt etwas weg, dann bleiben ${c}.` : `Zu ${n} kommt etwas dazu, dann sind es ${c}.`,
        { art: 'waage', links: [`${n} ${minus ? '−' : '+'} □`], rechts: [String(c)], davor: ['?', String(c)], summen: [String(c), String(c)], neigung: [null, 0] }),
    ],
  }
})

/* ═══════ 3. Zu hoch, zu tief ═══════ */
const probe: GErzeuger = (s) => sammle(22300 + s, (z, i) => {
  let term = '', w = 0, start: number | undefined, falsch: number[] = []
  if (s === 1) {
    const a = von(z, 2, 6), b = von(z, 2, 12)
    w = von(z, 4, 12); start = waehle(z, [5, 10, 2]); term = `${a}x + ${b}`
    if (Math.abs(start - w) < 2) return null
    falsch = [a * w, w + (2 * b) / a, w + b]
  } else if (s === 2) {
    const a = von(z, 3, 9), b = von(z, 2, 20)
    w = von(z, 7, 19); term = i % 3 ? `${a}x − ${b}` : `${a}x + ${b}`
    falsch = i % 3 ? [a * w, w - (2 * b) / a, a * w - a] : [a * w, w + (2 * b) / a, a * w - a]
  } else {
    const k = von(z, 1, 9), minus = i % 3 === 2
    w = von(z, 5, 14); term = minus ? `x(x − ${k})` : `x(x + ${k})`
    if (minus && w - k < 2) return null
    falsch = [minus ? w - k : w + k, Math.round(einsetzen(term, w) / 2)]
  }
  const ziel = einsetzen(term, w), g = `${term} = ${ziel}`
  if (ziel > 250) return null
  const erste = w === 10 ? 12 : 10, p0 = [10, 5, 20, 2, 15].find((p) => p !== start && Math.abs(p - w) >= 3 && Math.abs(p - w) <= 9 && einsetzen(term, p) >= 0)
  if (!p0) return null
  const p1 = Math.round((p0 + w) / 2), r0 = einsetzen(term, p0), r1 = einsetzen(term, p1), hoch = r0 > ziel
  if (p1 === p0 || p1 === w || [ziel, r0, r1].includes(w)) return null
  return {
    schluessel: term + ziel, sorte: s === 3 ? `${i % 3 === 2}` : '', frage: `Finde x durch Ausprobieren: ${fest(g)}${s === 3 ? '. Gesucht ist eine positive Zahl.' : ''}`,
    spiel: { art: 'gProbe', term, ziel, wert: w, ...(start ? { start } : {}), fehler: fehler(w, falsch.filter((x) => einsetzen(term, x) >= 0).map((x): [number, string] => [x, probeText(term, ziel, x)])) },
    weg: `${mitZahl(term, w)} = ${ziel}. Also ist x = ${w}.`,
    hinweise: ['Was sagt dir der Pfeil über deine nächste Zahl?', `Zu tief: Nimm eine grössere Zahl. Zu hoch: Nimm eine kleinere.${s === 3 ? ` ${term} heisst x ⋅ ${term.slice(1)}.` : ''}`, s === 1 ? `Mit ${start} ist es zu ${einsetzen(term, start!) > ziel ? 'hoch. Probiere eine kleinere' : 'tief. Probiere eine grössere'} Zahl.` : `Probiere zuerst mit ${erste}. Dann weisst du, ob x grösser oder kleiner ist.`],
    schritte: () => [
      einsetzKarte('Ein erster Versuch', `Probiere es mit ${p0}: Setze ${p0} für x ein. Wie viel gibt ${fest(term)}?`, term, p0),
      wk('Höher oder tiefer?', `Mit ${p0} gibt es ${r0}. Es sollen ${ziel} sein. Welche Zahl probierst du als Nächstes?`, ['eine kleinere', 'eine grössere', `nochmals ${p0}`], hoch ? 'eine kleinere' : 'eine grössere', `Vergleiche ${r0} mit ${ziel}.`, `${r0} ist zu ${hoch ? 'hoch' : 'tief'}. Also muss x ${hoch ? 'kleiner' : 'grösser'} als ${p0} sein.`, { art: 'strahl', ziel, von: r0, x: p0 }),
      zk('Näher heran', `Probiere jetzt ${p1}. Wie viel gibt ${fest(term)}?`, 'Ergebnis:', r1, /\(/.test(term) ? 'Rechne zuerst die Klammer aus.' : 'Rechne zuerst das Mal.', `${mitZahl(term, p1)} = ${r1}. Das ist schon näher bei ${ziel}, aber noch zu ${hoch ? 'hoch' : 'tief'}.`, { art: 'strahl', ziel, von: r0, nach: r1, x: p0, x2: p1 }),
    ],
  }
})

/* ═══════ 4. Wo treffen sie sich? ═══════ */
const treffen: GErzeuger = (s) => sammle(22400 + s, (z, i) => {
  let l = '', r = '', w = 0
  const zeilen = s === 1 ? [1, 2, 3] : s === 2 ? [1, 2] : []
  if (s === 1) {
    const a = von(z, 1, 6), d = von(z, 1, 3)
    w = von(z, 5, 10)
    if (d * w > 24) return null
    l = `${mx(a)} + ${d * w}`; r = `${a + d}x`
  } else if (s === 2) {
    const a = von(z, 1, 6), d = von(z, 1, 4), b = von(z, 1, 12)
    w = von(z, 4, 12)
    if (b + d * w > 45) return null
    l = `${a + d}x + ${b}`; r = `${mx(a)} + ${b + d * w}`
  } else {
    const a = von(z, 1, 6), c = von(z, 1, 5), b = von(z, 1, 20)
    w = von(z, 3, 12)
    const oben = b + (a + c) * w
    if (oben > 80) return null
    l = `${b} + ${mx(a)}`; r = `${oben} − ${mx(c)}`
  }
  if (i % 2) [l, r] = [r, l]
  const V = einsetzen(l, w), terme: [string, string] = [l, r], x0 = (zeilen.length || 1) + 1, reihe = Array.from({ length: x0 }, (_, k) => k + 1), da = (x: number) => Math.abs(einsetzen(l, x) - einsetzen(r, x)), schritt = da(1) - da(2)
  if (V === w || x0 >= w) return null
  const naechste = zeilen.length + 1
  const daneben = w - 1, wegText = `Bei x = ${w}: ${fest(`${mitZahl(l, w)} = ${V}`)} und ${fest(`${mitZahl(r, w)} = ${V}`)}.`
  return {
    schluessel: [l, r].sort().join('|'), frage: `Bei welchem x sind ${fest(l)} und ${fest(r)} gleich gross?`,
    spiel: { art: 'gZahl', name: 'x', wert: w, einheit: '', tabelle: { terme, zeilen }, tipp: 'Rechne beide Terme mit deiner Zahl aus und vergleiche.', fehler: fehler(w, [
      [V, 'So gross sind die Terme dort. Gesucht ist aber das x.'], [daneben, `Bei x = ${daneben} sind es ${einsetzen(l, daneben)} und ${einsetzen(r, daneben)}. Das ist noch nicht gleich.`],
    ]) },
    weg: wegText,
    hinweise: ['Welcher Term ist zuerst grösser? Bleibt das so?', `Rechne beide Terme für ${zeilen.length ? 'das nächste x' : 'x = 1, dann für x = 2'} aus. Der Unterschied wird jedes Mal gleich viel kleiner.`, `Bei x = ${naechste} sind es ${einsetzen(l, naechste)} und ${einsetzen(r, naechste)}.`],
    schritte: () => [
      zk('Die nächste Zeile', `Setze ${x0} für x ein. Wie viel gibt ${fest(l)}?`, 'Ergebnis:', einsetzen(l, x0), `Schreibe ${x0} an die Stelle von x.`, `${mitZahl(l, x0)} = ${einsetzen(l, x0)}.`, { art: 'tabelle', terme, zeilen: reihe, offen: 0 }),
      zk('Der andere Term', `Setze ${x0} auch hier ein. Wie viel gibt ${fest(r)}?`, 'Ergebnis:', einsetzen(r, x0), `Schreibe ${x0} an die Stelle von x.`, `${mitZahl(r, x0)} = ${einsetzen(r, x0)}. Bei x = ${x0} sind die Terme noch nicht gleich.`, { art: 'tabelle', terme, zeilen: reihe, offen: 1 }),
      zk('Der Unterschied', 'Vergleiche den Unterschied in den letzten zwei Zeilen. Um wie viel wird er kleiner?', 'Kleiner um:', schritt, `Vergleiche ${da(x0 - 1)} und ${da(x0)}.`, `Der Unterschied wird in jeder Zeile um ${schritt} kleiner. Bei x = ${x0} ist er noch ${da(x0)}. Wann ist er 0?`, { art: 'tabelle', terme, zeilen: reihe, unterschied: true }),
    ],
  }
})

export const GLEICHUNG2: Record<string, GErzeuger> = { 'gleichung2-schloss': schloss, 'gleichung2-gesucht': gesucht, 'gleichung2-probe': probe, 'gleichung2-treffen': treffen }
