/* Der Weg für die Erklärungen zu Grundoperationen, Level 3 (siehe docs/GRUNDOPERATIONEN-ERKLAERUNGEN-3.md).
   Wie bei Level 1 und 2: die Zahlen der gelösten Aufgabe, am Schluss das gleiche Spiel mit neuen Zahlen. */
import type { Aufgabe, GrundSpiel3 } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { auswahl, wahl, zahl } from './erklaerungGrund1'
import { besteLegungen, etappenWeg, feldStuecke, GRUND3_VORLAGEN, tafelLoesungen, tafelZahlen } from './grundStufe3'
import { tausender as t } from './zahlAnzeige'

/** Ein Text im Bild: vorher und nach der richtigen Antwort. «an»: Darum geht es gerade */
export interface Wechsel { t: string; d?: string; an?: boolean; /** Das Stück im Feld rutscht nach der Antwort weg */ weg?: boolean }
export type GrundBild3 =
  /** Rechteck mit einer oder zwei Zeilen und zwei Spalten. spalt: Abstand zwischen den Stücken vorher und nachher */
  | { art: 'feld'; anteil: [number, number]; oben: Wechsel[]; links: Wechsel[]; stuecke: Wechsel[]; spalt: [boolean, boolean]; zeile?: Wechsel }
  /** Ziffernkarten und Plätze. tippbar: Eine Karte antippen */
  | { art: 'legen'; karten: Wechsel[]; tippbar: boolean; loesung?: number; zeilen: string[]; plaetze: Wechsel[]; zeile?: Wechsel }
  /** «voll» Schachteln sind gefüllt, «lose» liegen da. dazu: So viele werden nach der Antwort noch voll (oder sind es schon: gefuellt) */
  | { art: 'packen'; block: Wechsel; pro: number; lose: number; dazu: number; stand: 'zu' | 'jetzt' | 'da'; schild: string }
  /** Zehn Plätze für Busse oder Kisten. voll: vorher und nachher, rest: Zahl im letzten Bus */
  | { art: 'busse'; pro: number; voll: [number, number]; rest: Wechsel; einsteigen: boolean; schild: string }
  /** Zahlentafel. blau: passt schon, sprung: Der Punkt hüpft nach der Antwort über diese Zahlen, basis: Von hier aus zählt das Kind */
  | { art: 'tafel'; zahlen: number[]; blau: number[]; nurBlau: boolean; tippbar: boolean; basis?: number; ziel: number[]; sprung: number[] }
  /** Sticker und Kinder in n gleichen Gruppen. geteilt: [Sticker, Kinder] vorher und nachher */
  | { art: 'gruppen'; n: number; ganz: [number, number]; je: [number, number]; waechst: boolean; vorher: [boolean, boolean]; nachher: [boolean, boolean]; eine: boolean; kennt: 0 | 1; kind?: string; zeile: Wechsel }
  /** Beide Zahlen gleich verändern */
  | { art: 'beide'; alt: [string, string]; faktor?: Wechsel; neu?: [Wechsel, Wechsel]; ergebnis?: Wechsel; zeile: Wechsel }

type Art<A extends GrundSpiel3['art']> = Extract<GrundSpiel3, { art: A }>
const g = (x: GrundBild3): ErkBild => ({ art: 'grund3', g: x })
const zehner = (n: number) => n - (n % 10)
const ohneDoppelte = <T,>(l: T[]) => [...new Set(l)]

/* ---------- Feld zerschneiden ---------- */
const grenze = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
function feldKarten(s: Art<'feld'>): ErkKarte[] {
  const { a, b } = s
  const [Z, e, Y, f] = [zehner(a), a % 10, zehner(b), b % 10]
  const [ol, or, ul, ur] = feldStuecke(a, b)
  const anteil: [number, number] = [grenze(Z / a, 0.5, 0.7), grenze(Y / b, 0.5, 0.64)]
  const ganz = `${a} · ${b} = `
  if (s.form === 'schnitt') {
    const bild = (phase: 1 | 2 | 3 | 4) => {
      const st = (z: number, nr: number): Wechsel => (phase === 1 ? { t: '', d: `${z} · ${b}` } : phase > nr ? { t: t(z * b), an: phase === 4 } : { t: `${z} · ${b}`, d: phase === nr ? t(z * b) : undefined, an: phase === nr })
      return g({ art: 'feld', anteil, oben: phase === 1 ? [{ t: '', d: String(Z) }, { t: '', d: String(e) }] : [{ t: String(Z) }, { t: String(e) }], links: [{ t: String(b) }], stuecke: [st(Z, 2), st(e, 3)], spalt: [phase > 1, phase < 4],
        zeile: phase === 1 ? { t: `${a} · ${b}` } : { t: `${ganz}?`, d: phase === 4 ? `${ganz}${t(a * b)}` : undefined } })
    }
    return [
      wahl({ titel: 'Wo schneiden?', auftrag: `Das Feld ist ${a} breit und ${b} hoch. Schneide so, dass ein Stück ganz einfach wird.`, bild: bild(1), tipp: `Mit welcher Zahl rechnest du am leichtesten mal ${b}?` }, [Z - 1, Z, Z + 1].map((x) => `nach ${x}`), `nach ${Z}`, `Mit ${Z} rechnest du leicht. Daneben bleibt ein Stück, das ${e} breit ist.`),
      zahl({ titel: 'Das erste Stück', auftrag: `Du hast nach ${Z} geschnitten. Wie gross ist das blaue Stück?`, bild: bild(2), tipp: `Rechne ${Z} · ${b}.` }, 'Stück:', Z * b, `${Z} · ${b} = ${t(Z * b)}`),
      zahl({ titel: 'Das zweite Stück', auftrag: `Jetzt das orange Stück: Es ist ${e} breit und ${b} hoch. Wie gross ist es?`, bild: bild(3), tipp: `Rechne ${e} · ${b}.` }, 'Stück:', e * b, `${e} · ${b} = ${t(e * b)}`),
      zahl({ titel: 'Wieder zusammen', auftrag: 'Schiebe die Stücke zusammen. Wie gross ist das ganze Feld?', bild: bild(4), tipp: `Rechne ${t(Z * b)} + ${t(e * b)}.` }, 'Ganzes Feld:', a * b, `${t(Z * b)} + ${t(e * b)} = ${t(a * b)}`),
    ]
  }
  if (s.form === 'vier') {
    const w = [ol, or, ul, ur]
    const bild = (k: number) => g({ art: 'feld', anteil, oben: [Z, e].map((x, i) => ({ t: String(x), an: k < 4 && k % 2 === i })), links: [Y, f].map((x, i) => ({ t: String(x), an: k < 4 && Math.floor(k / 2) === i })),
      stuecke: w.map((x, i) => (i < k ? { t: t(x), an: k === 4 } : i === k ? { t: '?', d: t(x), an: true } : { t: '' })), spalt: [true, k < 4], zeile: { t: `${ganz}?`, d: k === 4 ? `${ganz}${t(a * b)}` : undefined } })
    return [
      zahl({ titel: 'Das grosse Stück', auftrag: `Das grosse Stück ist ${Z} breit und ${Y} hoch. Wie gross ist es?`, bild: bild(0), tipp: `Rechne ${Z / 10} · ${Y / 10}. Beide Zahlen haben noch eine Null.` }, 'Stück:', ol, `${Z} · ${Y} = ${t(ol)}`),
      zahl({ titel: 'Das Stück daneben', auftrag: `Das Stück daneben ist nur ${e} breit, aber auch ${Y} hoch. Wie gross ist es?`, bild: bild(1), tipp: `Rechne ${e} · ${Y / 10} und hänge eine Null an.` }, 'Stück:', or, `${e} · ${Y} = ${t(or)}`),
      zahl({ titel: 'Jetzt unten', auftrag: `Unten ist das Feld nur ${f} hoch. Wie gross ist das Stück unter der ${Z}?`, bild: bild(2), tipp: `Rechne ${Z / 10} · ${f} und hänge eine Null an.` }, 'Stück:', ul, `${Z} · ${f} = ${t(ul)}`),
      zahl({ titel: 'Das letzte Stück', auftrag: `Ein Stück fehlt noch. Es ist ${e} breit und ${f} hoch. Wie gross ist es?`, bild: bild(3), tipp: `Rechne ${e} · ${f}.` }, 'Stück:', ur, `${e} · ${f} = ${ur}`),
      zahl({ titel: 'Alles zusammen', auftrag: 'Zähle alle vier Stücke zusammen. Wie gross ist das ganze Feld?', bild: bild(4), tipp: `Oben sind es zusammen ${t(ol + or)}, unten ${t(ul + ur)}.` }, 'Ganzes Feld:', a * b, `${t(ol + or)} + ${t(ul + ur)} = ${t(a * b)}`),
    ]
  }
  /* Rückwärts: Welche Einer passen auch zu den Nachbarstücken? E steht oben, F links */
  const paare = Array.from({ length: 9 }, (_, i) => i + 1).filter((F) => ur % F === 0 && ur / F < 10).map((F) => [ur / F, F])
  const rund = (n: number) => n % 10 === 0 && n < 100
  const unten = ([, F]: number[]) => rund(ul / F)
  const rechts = ([E]: number[]) => rund(or / E)
  const nurUnten = paare.filter(unten).length === 1
  const nurRechts = !nurUnten && paare.filter(rechts).length === 1
  const bild = (phase: 1 | 2 | 3 | 4) => g({ art: 'feld', anteil, spalt: [true, phase < 4],
    oben: [phase > 2 ? { t: String(Z), an: phase === 4 } : { t: '?', d: phase === 2 ? String(Z) : undefined, an: phase === 2 }, phase > 1 ? { t: String(e), an: phase > 2 } : { t: '?', d: String(e), an: true }],
    links: [phase === 4 ? { t: String(Y), an: true } : { t: '?', d: phase === 3 ? String(Y) : undefined, an: phase === 3 }, phase > 1 ? { t: String(f), an: phase % 2 === 0 } : { t: '?', d: String(f), an: true }],
    stuecke: [{ t: t(ol), an: phase === 4 }, { t: t(or), an: phase > 2 || (phase === 1 && !nurUnten) }, { t: t(ul), an: phase % 2 === 0 || (phase === 1 && !nurRechts) }, { t: String(ur), an: phase === 1 || phase === 4 }] })
  const falsch = (E: number, F: number) => {
    const u = !unten([E, F]) && !nurRechts
    const [wo, x, stueck, mass, seite] = u ? ['Links', F, ul, 'breit', 'Oben'] : ['Oben', E, or, 'hoch', 'Links']
    return Number.isInteger(stueck / x) ? `${wo} steht dann ${x}. Das Stück ${stueck} wäre ${stueck / x} ${mass}. ${seite} passt aber nur eine Zehnerzahl bis 90.` : `${wo} steht dann ${x}. ${stueck} kannst du aber nicht ohne Rest durch ${x} teilen.`
  }
  const dazu = nurUnten ? `zu ${ul} daneben` : nurRechts ? `zu ${or} darüber` : `zu ${ul} und zu ${or}`
  const loesungen = ohneDoppelte([`${a} · ${b}`, `${e}${Z / 10} · ${f}${Y / 10}`, `${Z + f} · ${Y + e}`, `${Z} · ${Y}`]).slice(0, 3)
  return [
    ...(paare.length > 1 ? [wahl({ titel: 'Das kleine Stück zuerst', auftrag: `Einer mal Einer gibt ${ur}. Welche Rechnung passt auch ${dazu}?`, bild: bild(1), tipp: 'Die erste Zahl steht oben, die zweite links.',
      tippZu: (w) => { const [E, F] = w.split(/\D+/).map(Number); return falsch(E, F) } }, paare.map(([E, F]) => `${E} · ${F}`), `${e} · ${f}`, `Oben steht ${e}, links steht ${f}.`)] : []),
    zahl({ titel: 'Die Zehner oben', auftrag: `${paare.length > 1 ? '' : `Einer mal Einer gibt ${ur}. Das geht nur mit ${e} · ${f}. `}Links steht also ${f}. Wie breit ist das Stück ${ul}?`, bild: bild(2), tipp: `Welche Zahl mal ${f} gibt ${ul}?` }, 'Breite:', Z, `${Z} · ${f} = ${ul}`),
    zahl({ titel: 'Die Zehner links', auftrag: `Das Stück ${or} ist ${e} breit. Wie hoch ist es?`, bild: bild(3), tipp: `${e} mal welche Zahl gibt ${or}?` }, 'Höhe:', Y, `${e} · ${Y} = ${or}`),
    wahl({ titel: 'Die Malrechnung', auftrag: `Oben stehen ${Z} und ${e}, links ${Y} und ${f}. Welche Malrechnung gehört zum ganzen Feld?`, bild: bild(4), tipp: 'Zähle zusammen, was oben steht. Dann, was links steht.' }, [...loesungen].sort(), `${a} · ${b}`, `Oben: ${Z} + ${e} = ${a}. Links: ${Y} + ${f} = ${b}.`),
  ]
}

/* ---------- Ziffern verteilen ---------- */
function ziffernKarten(s: Art<'ziffern'>): ErkKarte[] {
  const beste = besteLegungen(s)[0].map(Number)
  const mal = { t: '·' }
  if (s.ziel === 'gleich') {
    const [z, e] = beste
    const F = s.faktor
    const rest = s.karten.filter((k) => k !== e)
    const [einer, zehn] = [e * F, z * 10 * F]
    const ende = s.wert % 10
    const plaetze = (phase: 1 | 2 | 3): Wechsel[] => [phase === 3 ? { t: String(z) } : { t: '', d: phase === 2 ? String(z) : undefined, an: phase === 2 }, phase === 1 ? { t: '', d: String(e), an: true } : { t: String(e) }, mal, { t: String(F) }]
    const karten = (phase: 1 | 2 | 3) => s.karten.map((k): Wechsel => ({ t: String(k), d: k === e || (phase > 1 && k === z) ? '' : undefined }))
    const raus = (l: Wechsel[], weg: number[]) => l.map((k) => (weg.includes(Number(k.t)) ? { t: '' } : k))
    return [
      auswahl({ titel: 'Zuerst nur die Einer', auftrag: `□□ · ${F} = ${t(s.wert)}. Welche Karte mal ${F} endet auf ${ende}? Tippe sie an.`, bild: g({ art: 'legen', karten: karten(1), tippbar: true, loesung: s.karten.indexOf(e), zeilen: [], plaetze: plaetze(1), zeile: { t: `= ${t(s.wert)}` } }), tipp: `Rechne jede Karte mal ${F}. Schau nur, was hinten steht.`,
        tippZu: (x) => { const k = s.karten[Number(x)]; return `${k} · ${F} = ${k * F}. Das endet auf ${(k * F) % 10}, nicht auf ${ende}.` } }, [s.karten.indexOf(e)], `${e} · ${F} = ${einer}. Das endet auf ${ende}.`),
      wahl({ titel: 'Jetzt die Zehner', auftrag: `${e} · ${F} = ${einer}. Von ${t(s.wert)} bleiben ${t(zehn)} für die Zehner. Welche Karte passt vorne?`, bild: g({ art: 'legen', karten: raus(karten(2), [e]), tippbar: false, zeilen: [], plaetze: plaetze(2), zeile: { t: `= ${t(s.wert)}` } }), tipp: `${rest.map((k) => `${k}0 · ${F}`).join(' oder ')}: Was gibt ${t(zehn)}?` }, rest.map(String), String(z), `${z}0 · ${F} = ${t(zehn)}`),
      zahl({ titel: 'Prüfen', auftrag: `Prüfe deine Rechnung: Wie viel ist ${z}${e} · ${F}?`, bild: g({ art: 'legen', karten: [], tippbar: false, zeilen: [`${z}0 · ${F} = ${t(zehn)}`, `${e} · ${F} = ${einer}`], plaetze: plaetze(3), zeile: { t: '= ?', d: `= ${t(s.wert)}` } }), tipp: `Rechne ${t(zehn)} + ${einer}.` }, 'Ergebnis:', s.wert, `${t(zehn)} + ${einer} = ${t(s.wert)}`),
    ]
  }
  if (s.ziel !== 'nahe') {
    const gross = s.ziel === 'gross'
    const [x, m, h] = gross ? s.karten : [...s.karten].reverse()
    /* h gehört hinter das Malzeichen, x war zuerst dort */
    const [vor, nach, best] = [[h, m, x], [x, m, h], [m, x, h]]
    const text = ([p, q, r]: number[]) => `${p}${q} · ${r}`
    const wert = ([p, q, r]: number[]) => (10 * p + q) * r
    const ganz = (l: number[]) => `${text(l)} = ${wert(l)}`
    const pl = (l: number[], an: boolean[] = []): Wechsel[] => [{ t: String(l[0]), an: an[0] }, { t: String(l[1]), an: an[1] }, mal, { t: String(l[2]), an: an[2] }]
    const wort = gross ? 'grösste' : 'kleinste'
    const grund = `Die ${h} zählt für Zehner und Einer`
    return [
      zahl({ titel: 'Zuerst probieren', auftrag: `Probiere: Vorne steht die ${wort} Zahl. Wie viel gibt ${text(vor)}?`, bild: g({ art: 'legen', karten: [], tippbar: false, zeilen: [], plaetze: pl(vor), zeile: { t: '= ?', d: `= ${wert(vor)}` } }), tipp: `Rechne ${h * 10} · ${x} und ${m} · ${x}.` }, 'Ergebnis:', wert(vor), ganz(vor)),
      wahl({ titel: 'Zwei Karten tauschen', auftrag: `Jetzt steht die ${h} hinten: ${ganz(nach)}. Warum ist das ${gross ? 'mehr' : 'weniger'} als ${wert(vor)}?`, bild: g({ art: 'legen', karten: [], tippbar: false, zeilen: [ganz(vor)], plaetze: pl(nach, [true, false, true]), zeile: { t: `= ${wert(nach)}` } }), tipp: `${x}${m} ist ${gross ? 'kleiner' : 'grösser'} als ${h}${m}. Woran liegt es dann?` }, [grund, `${x}${m} ist ${gross ? 'grösser' : 'kleiner'} als ${h}${m}`], grund, `Die Zahl hinten rechnest du mal die Zehner und mal die Einer. Darum gehört die ${wort} Karte dorthin.`),
      wahl({ titel: 'Wohin mit den anderen?', auftrag: `Die ${h} bleibt hinten. Welche Rechnung gibt am ${gross ? 'meisten' : 'wenigsten'}?`, bild: g({ art: 'legen', karten: [], tippbar: false, zeilen: [ganz(vor), ganz(nach)], plaetze: [{ t: '?', d: String(best[0]), an: true }, { t: '?', d: String(best[1]), an: true }, mal, { t: String(h) }], zeile: { t: '= ?', d: `= ${wert(best)}` } }), tipp: `Welche Zahl ist ${gross ? 'grösser' : 'kleiner'}, ${x}${m} oder ${m}${x}?` }, [text(nach), text(best)], text(best), ganz(best)),
    ]
  }
  const [x, r, y, q] = beste
  const soll = s.wert
  const kurz = (p: number[]) => `${p[0]}0 · ${p[1]}0`
  const weit = (p: number[]) => Math.abs(p[0] * p[1] * 100 - soll)
  const paare = s.karten.flatMap((k, i) => s.karten.slice(i + 1).map((l) => [k, l])).filter((p) => !(p.includes(x) && p.includes(y)) && weit(p) > weit([x, y])).sort((p, w) => weit(w) - weit(p)).slice(0, 2)
  const antworten = [[x, y], ...paare].sort((p, w) => p[0] * p[1] - w[0] * w[1])
  const [a1, b1, a2, b2] = [10 * x + q, 10 * y + r, 10 * x + r, 10 * y + q]
  const [schlecht, gutW] = [a1 * b1, a2 * b2]
  const [klein, gross] = [Math.min(gutW, soll), Math.max(gutW, soll)]
  const zeile = (m: number, n: number) => `${m} · ${n} = ${t(m * n)}`
  const pl = (l: string[], d?: string[]): Wechsel[] => [{ t: l[0] }, { t: l[1], d: d?.[1], an: !!d }, mal, { t: l[2] }, { t: l[3], d: d?.[3], an: !!d }]
  const fest = [x, r, y, q].map(String)
  return [
    wahl({ titel: 'Zuerst die Zehner', auftrag: `Du willst nahe an ${t(soll)}. Welche Zehner passen ungefähr?`, bild: g({ art: 'legen', karten: s.karten.map((k) => ({ t: String(k), d: k === x || k === y ? '' : undefined })), tippbar: false, zeilen: [], plaetze: [{ t: '', d: String(x), an: true }, { t: '' }, mal, { t: '', d: String(y), an: true }, { t: '' }], zeile: { t: `möglichst nahe bei ${t(soll)}` } }), tipp: 'Rechne die drei Aufgaben. Die Einer kommen nachher noch dazu.' }, antworten.map(kurz), kurz([x, y]), `${kurz([x, y])} = ${t(x * y * 100)}. Mit den Einern wird es noch etwas mehr.`),
    wahl({ titel: 'Jetzt die Einer', auftrag: `Übrig sind ${Math.min(r, q)} und ${Math.max(r, q)}. Du kannst sie auf zwei Arten legen. Was ist näher bei ${t(soll)}?`, bild: g({ art: 'legen', karten: [], tippbar: false, zeilen: [zeile(a1, b1), zeile(a2, b2)].sort(), plaetze: pl([fest[0], '?', fest[2], '?'], fest), zeile: { t: `möglichst nahe bei ${t(soll)}` } }), tipp: `Wie weit ist jedes Ergebnis von ${t(soll)} weg?` }, [`${a1} · ${b1}`, `${a2} · ${b2}`].sort(), `${a2} · ${b2}`, `${t(gutW)} ist näher bei ${t(soll)} als ${t(schlecht)}.`),
    zahl({ titel: 'Wie nahe bist du?', auftrag: `${zeile(a2, b2)}. Wie weit ist das von ${t(soll)} weg?`, bild: g({ art: 'legen', karten: [], tippbar: false, zeilen: [], plaetze: pl(fest), zeile: { t: `${t(gross)} − ${t(klein)} = ?`, d: `${t(gross)} − ${t(klein)} = ${gross - klein}` } }), tipp: `Rechne ${t(gross)} − ${t(klein)}.` }, 'Abstand:', gross - klein, `${t(gross)} − ${t(klein)} = ${gross - klein}. Näher geht es mit diesen Karten nicht.`),
  ]
}

/* ---------- Was tun mit dem Rest? ---------- */
type Sagt = (n: number, x: number) => string
const LEICHT: { ding: string; wem: string; start: (n: number) => string; noch: Sagt; tipp: (pro: number) => string; jetzt: string; label: string; block: string }[] = [
  { ding: 'Eier', wem: 'Eiern', start: (n) => `Fülle zuerst ${n} Schachteln. Wie viele Eier sind das?`, noch: (n, x) => `${n} Schachteln sind voll, ${x} Eier liegen noch da. Wie viele Schachteln werden noch voll?`, tipp: (p) => `In eine Schachtel gehören ${p} Eier.`, jetzt: 'Wie viele Schachteln sind jetzt voll?', label: 'Schachteln:', block: 'Schachteln' },
  { ding: 'Perlen', wem: 'Perlen', start: (n) => `Mache zuerst ${n} Ketten. Wie viele Perlen brauchst du dafür?`, noch: (n, x) => `${n} Ketten sind fertig, ${x} Perlen liegen noch da. Wie viele Ketten gibt das noch?`, tipp: (p) => `Für eine Kette braucht es ${p} Perlen.`, jetzt: 'Wie viele Ketten sind jetzt fertig?', label: 'Ketten:', block: 'Ketten' },
  { ding: 'Sticker', wem: 'Stickern', start: (n) => `Fülle zuerst ${n} Packungen. Wie viele Sticker sind das?`, noch: (n, x) => `${n} Packungen sind voll, ${x} Sticker liegen noch da. Wie viele Packungen werden noch voll?`, tipp: (p) => `In eine Packung kommen ${p} Sticker.`, jetzt: 'Wie viele Packungen sind jetzt voll?', label: 'Packungen:', block: 'Packungen' },
  { ding: 'Meter', wem: 'Metern', start: (n) => `Schneide zuerst ${n} Stücke ab. Wie viele Meter sind das?`, noch: (n, x) => `${n} Stücke sind abgeschnitten, ${x} Meter sind noch da. Wie viele ganze Stücke gibt das noch?`, tipp: (p) => `Ein Stück ist ${p} Meter lang.`, jetzt: 'Wie viele ganze Stücke hast du jetzt?', label: 'Stücke:', block: 'Stücke' },
]
const MITTEL: { ding: string; erste: (n: number, x: number, y: number) => string; drin: (n: number, x: number, m: number) => string; ohne: string; alle: string; auch: (r: number) => string; label: string }[] = [
  { ding: 'Kinder', erste: (n, x, y) => `In ${n} Bussen sitzen ${x} Kinder. ${y} warten noch. Wie viele Busse werden noch voll?`, drin: (n, x, m) => `${n} Busse sind voll. Darin sitzen ${x} von ${m} Kindern.`, ohne: 'Wie viele Kinder haben noch keinen Platz?', alle: 'Wie viele Busse braucht es für alle?', auch: (r) => `Auch die ${r} Kinder müssen mitfahren.`, label: 'Busse:' },
  { ding: 'Bücher', erste: (n, x, y) => `In ${n} Kisten sind ${x} Bücher. ${y} liegen noch da. Wie viele Kisten werden noch voll?`, drin: (n, x, m) => `${n} Kisten sind voll. Darin sind ${x} von ${m} Büchern.`, ohne: 'Wie viele Bücher haben noch keinen Platz?', alle: 'Wie viele Kisten braucht es für alle?', auch: (r) => `Auch die ${r} Bücher brauchen eine Kiste.`, label: 'Kisten:' },
  { ding: 'Stühle', erste: (n, x, y) => `In ${n} Reihen stehen ${x} Stühle. ${y} sind noch übrig. Wie viele Reihen werden noch voll?`, drin: (n, x, m) => `${n} Reihen sind voll. Darin stehen ${x} von ${m} Stühlen.`, ohne: 'Wie viele Stühle haben noch keinen Platz?', alle: 'Wie viele Reihen braucht es für alle?', auch: (r) => `Auch die ${r} Stühle brauchen eine Reihe.`, label: 'Reihen:' },
  { ding: 'Fotos', erste: (n, x, y) => `Auf ${n} Seiten sind ${x} Fotos. ${y} liegen noch da. Wie viele Seiten werden noch voll?`, drin: (n, x, m) => `${n} Seiten sind voll. Darauf sind ${x} von ${m} Fotos.`, ohne: 'Wie viele Fotos haben noch keinen Platz?', alle: 'Wie viele Seiten braucht es für alle?', auch: (r) => `Auch die ${r} Fotos brauchen eine Seite.`, label: 'Seiten:' },
]
function restKarten(s: Art<'rest'>): ErkKarte[] {
  const { menge, pro } = s
  const voll = Math.floor(menge / pro)
  const rest = menge % pro
  if (s.geschichte < 4) {
    const w = LEICHT[s.geschichte]
    const n = voll > 10 ? 10 : voll > 5 ? 5 : 2
    const [da, dazu] = [n * pro, voll - n]
    const lose = menge - da
    const bild = (phase: 1 | 2 | 3 | 4) => g({ art: 'packen', pro, dazu, lose: phase === 1 ? 0 : lose, stand: phase === 1 ? 'zu' : phase === 2 ? 'jetzt' : 'da', block: { t: phase === 1 ? `${n} ${w.block}: ?` : `${n} ${w.block}: ${da}`, d: phase === 1 ? `${n} ${w.block}: ${da}` : undefined },
      schild: phase === 1 ? `${menge} ${w.ding}` : phase === 2 ? `noch ${lose} ${w.ding}` : '' })
    return [
      zahl({ titel: 'Viele auf einmal', auftrag: w.start(n), bild: bild(1), tipp: `Rechne ${n} · ${pro}.` }, `${w.ding}:`, da, `${n} · ${pro} = ${da}. Von ${menge} bleiben noch ${lose}.`),
      zahl({ titel: 'Was geht noch?', auftrag: w.noch(n, lose), bild: bild(2), tipp: `${w.tipp(pro)} Wie oft geht das mit ${lose}?` }, 'Noch:', dazu, `${dazu} · ${pro} = ${dazu * pro}. Nochmals ${pro} gibt es nicht mehr.`),
      zahl({ titel: 'Alle vollen zählen', auftrag: w.jetzt, bild: bild(3), tipp: `Zuerst waren es ${n}, dann ${dazu === 1 ? 'kam 1 dazu' : `kamen ${dazu} dazu`}.` }, w.label, voll, `${n} + ${dazu} = ${voll}`),
      zahl({ titel: 'Der Rest', auftrag: `Wie viele ${w.ding} bleiben übrig?`, bild: bild(4), tipp: `Von den ${lose} ${w.wem} sind ${dazu * pro} weg.` }, `${w.ding}:`, rest, `${lose} − ${dazu * pro} = ${rest}`),
    ]
  }
  const w = MITTEL[s.geschichte - 4]
  const n = voll > 5 ? 5 : 2
  const drin = voll * pro
  const bild = (phase: 1 | 2 | 3) => g({ art: 'busse', pro, voll: phase === 1 ? [n, voll] : [voll, voll], rest: phase === 1 ? { t: '' } : phase === 2 ? { t: '?', d: String(rest) } : { t: String(rest) }, einsteigen: phase === 3, schild: phase === 1 ? `noch ${menge - n * pro} ${w.ding}` : `${w.ding} ohne Platz` })
  return [
    zahl({ titel: 'Was wird noch voll?', auftrag: w.erste(n, n * pro, menge - n * pro), bild: bild(1), tipp: `Zähle in Schritten: ${pro}, ${2 * pro} …` }, 'Noch:', voll - n, `${voll - n} · ${pro} = ${(voll - n) * pro}. Für ${pro} mehr reicht es nicht.`),
    zahl({ titel: 'Wer bleibt übrig?', auftrag: `${w.drin(voll, drin, menge)} ${w.ohne}`, bild: bild(2), tipp: `Rechne ${menge} − ${drin}.` }, `${w.ding}:`, rest, `${menge} − ${drin} = ${rest}`),
    zahl({ titel: 'Alle brauchen Platz', auftrag: `${rest} ${w.ding} haben noch keinen Platz. ${w.alle}`, bild: bild(3), tipp: w.auch(rest) }, w.label, voll + 1, `${voll} + 1 = ${voll + 1}`),
  ]
}

/* ---------- Zahlentafel ---------- */
const und = (l: number[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
function tafelKarten(s: Art<'tafel'>): ErkKarte[] {
  const [[m, r], [n, q]] = s.regeln
  const zahlen = tafelZahlen(s)
  const passend = zahlen.filter((x) => x % m === r)
  const loesung = tafelLoesungen(s)[0]
  const basis = zahlen.find((x) => x % m === 0 && zahlen.includes(x + (r || m)))!
  const erste = basis + (r || m)
  const kennt = r ? [erste] : [basis, erste]
  const andere = passend.filter((x) => !kennt.includes(x))
  const tafel = (x: Partial<Extract<GrundBild3, { art: 'tafel' }>>) => g({ art: 'tafel', zahlen, blau: [], nurBlau: false, tippbar: false, ziel: [], sprung: [], ...x })
  return [
    r ? zahl({ titel: `Teilen durch ${m}`, auftrag: `${basis} kannst du ohne Rest durch ${m} teilen. Welche Zahl hat dann den Rest ${r}?`, bild: tafel({ basis, ziel: [erste], sprung: [basis, erste] }), tipp: `Gehe von ${basis} aus ${r} weiter.` }, 'Zahl:', erste, `${basis} + ${r} = ${erste}`)
      : zahl({ titel: `Teilen durch ${m}`, auftrag: `Beim Teilen durch ${m} darf nichts übrig bleiben. ${basis} passt. Welche Zahl passt als nächste?`, bild: tafel({ basis, ziel: [erste], sprung: [basis, erste] }), tipp: `Gehe von ${basis} aus ${m} weiter.` }, 'Zahl:', erste, `${basis} + ${m} = ${erste}`),
    ...(andere.length ? [auswahl({ titel: `Immer ${m} weiter`, auftrag: `${r ? `${erste} hat beim Teilen durch ${m} den Rest ${r}` : `${und(kennt)} passen`}. Tippe alle Zahlen an, die auch passen.`, bild: tafel({ blau: kennt, tippbar: true, ziel: andere, sprung: passend }), tipp: `Von einer passenden Zahl zur nächsten sind es immer ${m}. Schau vorwärts und rückwärts.` }, andere.map((x) => zahlen.indexOf(x)), `Beim Teilen durch ${m} passen ${und(passend)}.`)] : []),
    zahl({ titel: `Jetzt durch ${n}`, auftrag: `Übrig sind ${und(passend)}. ${q ? `Welche Zahl hat beim Teilen durch ${n} den Rest ${q}?` : `Welche Zahl kannst du ohne Rest durch ${n} teilen?`}`, bild: tafel({ blau: passend, nurBlau: true, ziel: [loesung] }), tipp: `Teile jede dieser Zahlen durch ${n}. Was bleibt übrig?` }, 'Zahl:', loesung, `${(loesung - q) / n} · ${n}${q ? ` + ${q}` : ''} = ${loesung}`),
  ]
}

/* ---------- Teilen in Etappen ---------- */
function gruppenKarten(s: Art<'etappen'>): ErkKarte[] {
  const { a, b } = s
  const [x, y] = s.neu!
  const waechst = y > b
  const n = waechst ? y / b : b / y
  const kennt = s.gegeben!
  const q = a / b
  const je: [number, number] = waechst ? [a, b] : [x, y]
  const gl = (l: string, r: string, e = '?') => `${t(a)} : ${b} = ${l} : ${r} = ${e}`
  const halb = kennt ? gl('?', String(y)) : gl(t(x), '?')
  const voll = gl(t(x), String(y))
  const teil: [boolean, boolean] = [kennt === 0, kennt === 1]
  const bild = (phase: 1 | 2 | 3 | 4) => g({ art: 'gruppen', n, ganz: [a, b], je, waechst, kennt, vorher: phase === 1 ? [false, false] : phase === 2 ? teil : [true, true], nachher: phase === 1 ? teil : [true, true], eine: phase > 2, kind: phase === 4 ? String(q) : undefined,
    zeile: { t: phase < 3 ? halb : voll, d: phase === 2 ? voll : phase === 4 ? gl(t(x), String(y), String(q)) : undefined } })
  const sticker = `${t(a)} Sticker sind für ${b} Kinder.`
  const erste = waechst
    ? zahl({ titel: 'Es werden mehr', auftrag: kennt ? `${sticker} Jetzt sind es ${y} Kinder. Wie viel mal so viele sind das?` : `${sticker} Jetzt sind es ${t(x)} Sticker. Wie viel mal so viele sind das?`, bild: bild(1), tipp: kennt ? `Wie oft passt ${b} in ${y}?` : `Wie oft passt ${t(a)} in ${t(x)}?` }, 'Mal so viele:', n, kennt ? `${n} · ${b} = ${y}` : `${n} · ${t(a)} = ${t(x)}`)
    : kennt
      ? zahl({ titel: 'Die Kinder machen Gruppen', auftrag: `${sticker} In einer Gruppe sind ${y} Kinder. Wie viele Gruppen gibt es?`, bild: bild(1), tipp: `Wie oft passt ${y} in ${b}?` }, 'Gruppen:', n, `${n} · ${y} = ${b}`)
      : zahl({ titel: 'Die Sticker aufteilen', auftrag: `${sticker} Ein Teil hat ${t(x)} Sticker. In wie viele Teile wurde geteilt?`, bild: bild(1), tipp: `Wie oft passt ${t(x)} in ${t(a)}?` }, 'Teile:', n, `${n} · ${t(x)} = ${t(a)}`)
  const zweite = waechst
    ? kennt
      ? zahl({ titel: 'Auch die Sticker', auftrag: `Es sind ${n}-mal so viele Kinder. Darum braucht es auch ${n}-mal so viele Sticker. Wie viele sind das?`, bild: bild(2), tipp: `Rechne ${t(a)} · ${n}.` }, 'Sticker:', x, `${t(a)} · ${n} = ${t(x)}`)
      : zahl({ titel: 'Auch die Kinder', auftrag: `Es sind ${n}-mal so viele Sticker. Sie reichen für ${n}-mal so viele Kinder. Wie viele sind das?`, bild: bild(2), tipp: `Rechne ${b} · ${n}.` }, 'Kinder:', y, `${b} · ${n} = ${y}`)
    : kennt
      ? zahl({ titel: 'Auch die Sticker', auftrag: `Teile auch die ${t(a)} Sticker auf die ${n} Gruppen auf. Wie viele bekommt eine Gruppe?`, bild: bild(2), tipp: `Rechne ${t(a)} : ${n}.` }, 'Sticker:', x, `${t(a)} : ${n} = ${t(x)}`)
      : zahl({ titel: 'Auch die Kinder', auftrag: `Teile auch die ${b} Kinder in ${n} Gruppen. Wie viele Kinder sind in einer Gruppe?`, bild: bild(2), tipp: `Rechne ${b} : ${n}.` }, 'Kinder:', y, `${b} : ${n} = ${y}`)
  return [
    erste, zweite,
    wahl({ titel: 'Ist es noch gerecht?', auftrag: `${waechst ? `Jetzt sind ${t(x)} Sticker für ${y} Kinder da.` : `Jede Gruppe hat ${t(x)} Sticker für ${y} Kinder.`} Bekommt jedes Kind noch gleich viele wie vorher?`, bild: bild(3), tipp: waechst ? `Sticker und Kinder wurden beide ${n}-mal so viele.` : `Sticker und Kinder wurden beide in ${n} Teile geteilt.` }, ['Ja', 'Nein'], 'Ja', `Beide Zahlen haben sich gleich verändert. Darum gibt ${t(a)} : ${b} gleich viel wie ${t(x)} : ${y}.`),
    zahl({ titel: 'Für jedes Kind', auftrag: `Wie viele Sticker bekommt jedes Kind?`, bild: bild(4), tipp: `Rechne ${t(x)} : ${y}.` }, 'Sticker:', q, `${t(x)} : ${y} = ${q}, also auch ${t(a)} : ${b} = ${q}`),
  ]
}
/** a : b leicht ausrechnen: zuerst ganze Zehner */
const tippTeilen = (a: number, b: number) => { const z = zehner(a / b); return z ? `${z} · ${b} = ${t(z * b)}. Wie viele ${b}er fehlen noch bis ${t(a)}?` : `Wie oft passt ${b} in ${a}?` }

function etappenKarten(s: Art<'etappen'>): ErkKarte[] {
  if (s.ziel === 'luecke') return gruppenKarten(s)
  const { a, b } = s
  const q = a / b
  const weg = etappenWeg(s)
  const kette = (l: number[][]) => [[a, b], ...l].map(([x, y]) => `${t(x)} : ${t(y)}`).join(' = ')
  if (s.ziel === 'rund') {
    const [x, y] = weg[0]
    const f = y / b
    const bild = (phase: 1 | 2 | 3) => g({ art: 'beide', alt: phase === 3 ? [t(x), t(y)] : [t(a), t(b)], faktor: phase === 3 ? undefined : phase === 1 ? { t: '· ?', d: `· ${f}` } : { t: `· ${f}` },
      neu: phase === 3 ? undefined : [phase === 1 ? { t: '' } : { t: '?', d: t(x), an: true }, { t: t(y) }], ergebnis: phase === 3 ? { t: '?', d: String(q) } : undefined, zeile: { t: phase === 3 ? kette(weg) : `${t(a)} : ${t(b)} = ? : ${t(y)}`, d: phase === 2 ? kette(weg) : undefined } })
    const mal: Record<number, string> = { 2: `Verdopple ${t(a)}.`, 4: `Verdopple ${t(a)} und dann noch einmal.`, 5: `Rechne ${t(a)} · 10 und nimm davon die Hälfte.`, 8: `Verdopple ${t(a)} dreimal nacheinander.` }
    return [
      zahl({ titel: 'Eine runde Zahl machen', auftrag: `Durch ${t(y)} teilst du leicht. Mal welche Zahl musst du ${b} rechnen, damit es ${t(y)} gibt?`, bild: bild(1), tipp: `Wie oft passt ${b} in ${t(y)}?` }, 'Mal:', f, `${b} · ${f} = ${t(y)}`),
      zahl({ titel: 'Auch die andere Zahl', auftrag: `Rechne die andere Zahl auch mal ${f}. Was gibt ${t(a)} · ${f}?`, bild: bild(2), tipp: mal[f] ?? `Rechne ${t(a)} · ${f}.` }, 'Neue Zahl:', x, `${t(a)} · ${f} = ${t(x)}. Beide Zahlen sind gleich verändert, das Ergebnis bleibt.`),
      zahl({ titel: 'Jetzt ist es einfach', auftrag: `Wie viel ist ${t(x)} : ${t(y)}?`, bild: bild(3), tipp: `Wie viele ${y === 100 ? 'Hunderter' : y === 1000 ? 'Tausender' : 'Zehner'} stecken in ${t(x)}?` }, 'Ergebnis:', q, `${t(x)} : ${t(y)} = ${q}, also auch ${t(a)} : ${t(b)} = ${q}`),
    ]
  }
  const alle = [[a, b], ...weg]
  const p = weg.map((_, i) => alle[i][1] / alle[i + 1][1])
  const [x, y] = weg[0]
  const falsche = [2, 5, 10, 3, 7].filter((d) => a % d !== 0 || b % d !== 0).slice(0, 2)
  const stueck = Math.floor(b / (10 * p[0])) * 10 * p[0]
  const [ea, eb] = weg[weg.length - 1]
  const erste = (phase: 1 | 2) => g({ art: 'beide', alt: [t(a), t(b)], faktor: phase === 1 ? { t: ': ?', d: `: ${p[0]}` } : { t: `: ${p[0]}` }, neu: phase === 1 ? [{ t: '' }, { t: '' }] : [{ t: t(x) }, { t: '?', d: t(y), an: true }], zeile: { t: phase === 1 ? `${a} : ${b}` : `${a} : ${b} = ${x} : ?`, d: phase === 2 ? kette(weg.slice(0, 1)) : undefined } })
  return [
    wahl({ titel: 'Beide Zahlen teilen', auftrag: `Durch welche Zahl kannst du ${a} und ${b} beide ohne Rest teilen?`, bild: erste(1), tipp: p[0] === 2 || p[0] === 5 ? `Schau auf die Einer: ${a % 10} und ${b % 10}.` : 'Prüfe jede Antwort zuerst mit der kleineren Zahl.' }, [p[0], ...falsche].sort((m, n) => m - n).map((d) => `durch ${d}`), `durch ${p[0]}`, `${a} : ${p[0]} = ${x}, und auch bei ${b} bleibt kein Rest.`),
    zahl({ titel: 'Die zweite Zahl', auftrag: `${a} : ${p[0]} = ${x}. Mache mit der ${b} dasselbe. Was gibt ${b} : ${p[0]}?`, bild: erste(2), tipp: stueck && stueck < b ? `Teile ${stueck} und ${b - stueck} einzeln durch ${p[0]}.` : `Wie oft passt ${p[0]} in ${b}?` }, 'Zweite Zahl:', y, `${b} : ${p[0]} = ${y}`),
    ...weg.slice(1).map(([x2, y2], i) => {
      const [x1, y1] = weg[i]
      const d = p[i + 1]
      const text = (m: number, n: number) => `${m} : ${n}`
      return wahl({ titel: 'Noch einmal', auftrag: `${y1} ist noch zweistellig. Teile beide Zahlen ${d === p[i] ? 'nochmals ' : ''}durch ${d}. Welche Rechnung entsteht?`, tipp: `Beide Zahlen müssen durch ${d} geteilt werden.`,
        bild: g({ art: 'beide', alt: [t(x1), t(y1)], faktor: { t: `: ${d}` }, neu: [{ t: '?', d: t(x2), an: true }, { t: '?', d: t(y2), an: true }], zeile: { t: kette(weg.slice(0, i + 1)), d: kette(weg.slice(0, i + 2)) } }) }, i % 2 ? [text(x2, y1), text(x2, y2), text(x1, y2)] : [text(x2, y2), text(x2, y1), text(x1, y2)], text(x2, y2), `${text(x1, y1)} = ${text(x2, y2)}`)
    }),
    zahl({ titel: 'Jetzt ist es einfach', auftrag: `${eb} ist einstellig. Wie viel ist ${ea} : ${eb}?`, bild: g({ art: 'beide', alt: [t(ea), t(eb)], ergebnis: { t: '?', d: String(q) }, zeile: { t: kette(weg) } }), tipp: tippTeilen(ea, eb) }, 'Ergebnis:', q, `${ea} : ${eb} = ${q}, also auch ${a} : ${b} = ${q}`),
  ]
}

/* ---------- Der Einstieg ---------- */
export const hatGrund3 = (a: Aufgabe) => !!a.spiel && (GRUND3_VORLAGEN as readonly string[]).includes(a.vorlage ?? '')
export function grundWeg3(a: Aufgabe): ErkKarte[] {
  const s = a.spiel as GrundSpiel3
  if (s.art === 'feld') return feldKarten(s)
  if (s.art === 'ziffern') return ziffernKarten(s)
  if (s.art === 'rest') return restKarten(s)
  return s.art === 'tafel' ? tafelKarten(s) : etappenKarten(s)
}
/** «Jetzt du» braucht den gleichen Weg: gleiches Ziel, gleiche Richtung */
export const grundBauart3 = (a: Aufgabe) => {
  const s = a.spiel as GrundSpiel3
  return `${a.vorlage}|${a.schwierigkeit}|${s.art === 'ziffern' ? s.ziel : s.art === 'etappen' && s.neu ? `${s.neu[1] > s.b}` : ''}`
}
