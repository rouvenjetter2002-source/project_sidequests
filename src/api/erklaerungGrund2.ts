/* Der Weg für die Erklärungen zu Grundoperationen, Level 2 (siehe docs/GRUNDOPERATIONEN-ERKLAERUNGEN-2.md).
   Wie bei Level 1: die Zahlen der gelösten Aufgabe, am Schluss das gleiche Spiel mit neuen Zahlen. */
import type { Aufgabe, GrundSpiel2, Rechenkarte } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { auswahl, spielKarte, wahl, zahl } from './erklaerungGrund1'
import { einerRechnung, falschDurchEiner, GRUND2_VORLAGEN, kartenText, kartenWert, runde, sprungWeg, sprungZiel, ueberschlag } from './grundStufe2'
import { tausender as t } from './zahlAnzeige'

/** «danach»: Der Text steht erst nach der richtigen Antwort da, vorher «?» */
export interface StrahlPunkt { x: number; wert: number; danach?: boolean; links?: boolean }
export interface StrahlBogen { von: number; bis: number; text: string; farbe: 'a' | 'b'; /** offen: nur gestrichelt. neu: Der Punkt hüpft nach der Antwort darüber */ stand: 'offen' | 'neu' | 'da'; frage?: string; unten?: boolean }
export type GrundBild2 =
  | { art: 'sprung'; punkte: StrahlPunkt[]; boegen: StrahlBogen[] }
  /** Zwei Balken. Das Stück wandert von «gibt» zum anderen. phase 1: Stück finden, 2: wandern, 3: zusammenzählen */
  | { art: 'balken'; werte: [number, number]; neu: [number, number]; gibt: 0 | 1; stueck: number; phase: 0 | 1 | 2 | 3; zeile: string; danach: string }
  /** Der Abstand zwischen b und a rutscht um d. phase 1: runde Zahl, 2: rutschen, 3: neues Ende, 4: Länge */
  | { art: 'abstand'; a: number; b: number; d: number; phase: 1 | 2 | 3 | 4; gegeben: boolean }
  /** Schriftliche Rechnung. Spalten von rechts gezählt (0 = Einer). merk: kleine Zahlen darüber (Minus) oder darunter (Plus) */
  | { art: 'spalten'; op: '+' | '−'; zeilen: string[][]; spalte: number; ziel: 0 | 1 | null; wert: string; merk: string[]; danach: string[]; wandert: boolean; /** Der Text sagt schon, dass geholt wird: Das Bild zeigt es sofort */ sofort?: boolean }
  | { art: 'runden'; karte: Rechenkarte; auf: number; offen: number[]; strahl?: { von: number; bis: number; zahl: number }; ergebnis?: 'offen' }
  | { art: 'liste'; kopf: string; zeilen: { text: string; rechts: string; danach: string; aus?: boolean }[]; loesung: number }

type Art<A extends GrundSpiel2['art']> = Extract<GrundSpiel2, { art: A }>
const g = (x: GrundBild2): ErkBild => ({ art: 'grund2', g: x })
const rechne = (a: number, op: string, b: number) => (op === '+' ? a + b : a - b)
const EINER_GLEICH = (auf: number) => (auf === 10 ? 'Die Einer bleiben gleich.' : 'Zehner und Einer bleiben gleich.')

/** a + b in zwei Schritten: zuerst die grösste Stelle von b */
function tippRechnen(a: number, op: string, b: number): string {
  const stelle = b >= 100 ? 100 : 10
  const gross = Math.floor(b / stelle) * stelle
  const rest = b - gross
  if (!gross || !rest || [gross, rest].includes(rechne(a, op, b))) return `Rechne ${t(a)} ${op} ${t(b)}.`
  return `Rechne ${t(a)} ${op} ${gross}, dann noch ${op} ${rest}.`
}
/** Zwischen welchen runden Zahlen liegt n? Nennt nur die kleinere oder grössere Nachbarin, die nicht passt */
function tippRund(n: number, auf: number): string {
  const r = runde(n, auf)
  const wort = auf === 10 ? 'Zehnerzahl' : 'Hunderterzahl'
  return r > n ? `${n} liegt zwischen ${r - auf} und der nächsten ${wort}.` : `${n} liegt zwischen einer ${wort} und ${r + auf}. Welche ist näher?`
}

/* ---------- Sprungweg ---------- */
function sprungKarten(s: Art<'spruenge'>): ErkKarte[] {
  const [[op1, w1], [op2, w2]] = sprungWeg(s)
  const mitte = rechne(s.start, op1, w1)
  const ziel = sprungZiel(s)
  const plus = s.op === '+'
  const richtung = plus ? 'vorwärts' : 'zurück'
  const x = (n: number) => (plus ? n : 360 - n)
  const T = (o: string, w: number) => `${o} ${t(w)}`
  if (op2 === op1) {
    const [a, b, c] = [x(40), x(118), x(325)]
    const bild = (phase: 1 | 2 | 3) => g({ art: 'sprung',
      punkte: [{ x: a, wert: s.start }, { x: b, wert: mitte }, { x: c, wert: ziel, danach: true }].map((p, i) => (i === 2 && phase < 3 ? { ...p, wert: NaN } : p)),
      boegen: [
        { von: a, bis: b, text: T(op1, w1), farbe: 'a', stand: phase === 1 ? 'neu' : 'da', frage: phase === 1 ? `${op1} ?` : undefined },
        { von: b, bis: c, text: phase === 1 ? '' : T(op2, w2), farbe: 'b', stand: phase === 3 ? 'neu' : 'offen', frage: phase === 2 ? `${op2} ?` : undefined },
      ] })
    return [
      zahl({ titel: 'Zuerst zu einer runden Zahl', auftrag: `Du startest bei ${t(s.start)} und willst ${t(s.weite)} ${richtung}. Wie weit ist es bis ${t(mitte)}?`, bild: bild(1), tipp: plus ? `Zähle von ${t(s.start)} aus weiter, bis du bei ${t(mitte)} bist.` : `Zähle von ${t(s.start)} aus zurück, bis du bei ${t(mitte)} bist.` }, 'Sprung:', w1, `${t(s.start)} ${op1} ${w1} = ${t(mitte)}`),
      zahl({ titel: 'Wie weit noch?', auftrag: `Von den ${t(s.weite)} hast du ${w1} gemacht. Wie weit musst du noch?`, bild: bild(2), tipp: `Rechne ${t(s.weite)} − ${w1}.` }, 'Noch:', w2, `${t(s.weite)} − ${w1} = ${t(w2)}`),
      zahl({ titel: 'Der zweite Sprung', auftrag: `Springe von ${t(mitte)} noch ${t(w2)} ${richtung}. Wo landest du?`, bild: bild(3), tipp: tippRechnen(mitte, op2, w2) }, 'Landung:', ziel, `${t(mitte)} ${op2} ${t(w2)} = ${t(ziel)}`),
    ]
  }
  const auf = s.weite < 100 ? 10 : 100
  const [a, b, c] = [x(40), x(300), x(235)]
  const bild = (phase: 1 | 2 | 3 | 4) => g({ art: 'sprung',
    punkte: [{ x: a, wert: s.start }, ...(phase > 1 ? [{ x: b, wert: mitte, danach: phase === 2 }] : []), ...(phase === 4 ? [{ x: c, wert: ziel, danach: true }] : [])],
    boegen: [
      { von: a, bis: b, text: T(op1, w1), farbe: 'b', stand: phase === 1 ? 'offen' : phase === 2 ? 'neu' : 'da', frage: phase === 1 ? `${op1} ?` : undefined },
      ...(phase > 2 ? [{ von: b, bis: c, text: T(op2, w2), farbe: 'a' as const, stand: phase === 4 ? 'neu' as const : 'offen' as const, frage: phase === 3 ? '?' : undefined, unten: true }] : []),
    ] })
  const wort = auf === 10 ? 'Welche Zehnerzahl' : 'Welche Hunderterzahl'
  return [
    zahl({ titel: 'Eine runde Zahl suchen', auftrag: `Du musst ${t(s.weite)} ${richtung}. ${wort} liegt nahe bei ${t(s.weite)}?`, bild: bild(1), tipp: tippRund(s.weite, auf) }, 'Runde Zahl:', w1, `${t(w1)} ist nur ${w2} mehr als ${t(s.weite)}. Damit rechnest du leichter.`),
    zahl({ titel: 'Der grosse Sprung', auftrag: `Springe ${t(w1)} ${richtung}. Wo landest du?`, bild: bild(2), tipp: `Rechne ${t(s.start)} ${op1} ${t(w1)}. ${EINER_GLEICH(auf)}` }, 'Landung:', mitte, `${t(s.start)} ${op1} ${t(w1)} = ${t(mitte)}`),
    wahl({ titel: 'Zu weit gesprungen', auftrag: `Du solltest ${t(s.weite)} ${richtung}, bist aber ${t(w1)} gesprungen. Welcher Sprung fehlt noch?`, bild: bild(3), tipp: `Du bist schon zu weit ${plus ? 'rechts' : 'links'}. In welche Richtung musst du?` }, [`+ ${w2}`, `− ${w2}`], `${op2} ${w2}`, `${w2} zu weit ${plus ? 'vorwärts, also wieder zurück' : 'zurück, also wieder vorwärts'}.`),
    zahl({ titel: 'Der kleine Sprung', auftrag: 'Wo landest du am Schluss?', bild: bild(4), tipp: `Rechne ${t(mitte)} ${op2} ${w2}.` }, 'Landung:', ziel, `${t(mitte)} ${op2} ${w2} = ${t(ziel)}`),
  ]
}

/* ---------- Gleich viel, aber einfacher ---------- */
function gleichKarten(s: Art<'gleich'>): ErkKarte[] {
  const nr = (s.gegeben ?? 1) as 0 | 1
  const alt = nr ? s.b : s.a
  const andere = nr ? s.a : s.b
  const [neu, neuAndere] = [s.neu[nr], s.neu[1 - nr]]
  const d = Math.abs(neu - alt)
  const mehr = neu > alt
  const ergebnis = rechne(s.a, s.op, s.b)
  const suchen = (bild: ErkBild) => zahl({ titel: 'Eine runde Zahl suchen', auftrag: `${s.op === '−' ? `Der Balken zeigt ${t(s.a)} − ${t(s.b)}. ` : ''}Welche Zahl mit 00 am Schluss liegt nahe bei ${t(alt)}?`, bild, tipp: tippRund(alt, 100) }, 'Runde Zahl:', neu, `Von ${t(alt)} bis ${t(neu)} ${d === 1 ? 'ist es nur 1' : `sind es nur ${d}`}.`)
  const summe = (tipp: string) => ({ titel: 'Jetzt ist es einfach', auftrag: `${t(s.neu[0])} ${s.op} ${t(s.neu[1])} = ? Das gibt gleich viel wie ${t(s.a)} ${s.op} ${t(s.b)}.`, tipp })
  const lob = `${t(s.neu[0])} ${s.op} ${t(s.neu[1])} = ${t(ergebnis)}, also auch ${t(s.a)} ${s.op} ${t(s.b)} = ${t(ergebnis)}`

  if (s.op === '+') {
    const gleichung = (x: string, y: string) => { const [l, r] = nr ? [y, x] : [x, y]; return `${t(s.a)} + ${t(s.b)} = ${l} + ${r}` }
    const bild = (phase: 0 | 1 | 2 | 3) => g({ art: 'balken', werte: [s.a, s.b], neu: [s.neu[0], s.neu[1]], gibt: mehr ? (1 - nr) as 0 | 1 : nr, stueck: d, phase,
      zeile: phase === 3 ? `${t(s.neu[0])} + ${t(s.neu[1])} = ?` : gleichung(phase === 0 ? '?' : t(neu), '?'),
      danach: phase === 3 ? `${t(s.neu[0])} + ${t(s.neu[1])} = ${t(ergebnis)}` : gleichung(t(neu), phase === 2 ? t(neuAndere) : '?') })
    const erste = mehr
      ? zahl({ titel: 'Bis zur runden Zahl', auftrag: `Aus ${t(alt)} soll ${t(neu)} werden. Wie viel fehlt?`, bild: bild(1), tipp: `Zähle von ${t(alt)} weiter bis ${t(neu)}.` }, 'Es fehlen:', d, `${t(alt)} + ${d} = ${t(neu)}`)
      : zahl({ titel: 'Bis zur runden Zahl', auftrag: `Aus ${t(alt)} soll ${t(neu)} werden. Wie viel ist zu viel?`, bild: bild(1), tipp: `Zähle von ${t(neu)} weiter bis ${t(alt)}.` }, 'Zu viel:', d, `${t(alt)} − ${d} = ${t(neu)}`)
    const zweite = mehr
      ? zahl({ titel: 'Vom einen zum anderen', auftrag: `Die ${d} ${d === 1 ? 'kommt' : 'kommen'} von der ${t(andere)}. Wie viel bleibt dort übrig?`, bild: bild(2), tipp: `Rechne ${t(andere)} − ${d}.` }, 'Es bleiben:', neuAndere, `${t(andere)} − ${d} = ${t(neuAndere)}`)
      : zahl({ titel: 'Vom einen zum anderen', auftrag: `Die ${d} ${d === 1 ? 'wandert' : 'wandern'} zur ${t(andere)}. Wie gross ist diese Zahl jetzt?`, bild: bild(2), tipp: `Rechne ${t(andere)} + ${d}.` }, 'Neue Zahl:', neuAndere, `${t(andere)} + ${d} = ${t(neuAndere)}`)
    /* Die runde Zahl zuerst, dann die andere Stelle für Stelle */
    return [...(s.gegeben === null ? [suchen(bild(0))] : []), erste, zweite, zahl({ ...summe(tippRechnen(neu, '+', neuAndere)), bild: bild(3) }, 'Zusammen:', ergebnis, lob)]
  }
  const bild = (phase: 1 | 2 | 3 | 4) => g({ art: 'abstand', a: s.a, b: s.b, d: neu - alt, phase, gegeben: s.gegeben !== null })
  const wort = mehr ? 'mehr' : 'weniger'
  return [
    s.gegeben === null
      ? suchen(bild(1))
      : zahl({ titel: 'Bis zur runden Zahl', auftrag: `Der Balken zeigt ${t(s.a)} − ${t(s.b)}. Aus ${t(alt)} wird ${t(neu)}. Um wie viel wird die Zahl ${mehr ? 'grösser' : 'kleiner'}?`, bild: bild(1), tipp: `Zähle von ${t(Math.min(alt, neu))} weiter bis ${t(Math.max(alt, neu))}.` }, `${mehr ? 'Grösser' : 'Kleiner'} um:`, d, `${t(alt)} ${mehr ? '+' : '−'} ${d} = ${t(neu)}`),
    wahl({ titel: 'Der Abstand bleibt gleich', auftrag: `Aus ${t(alt)} wird ${t(neu)}, das ${d === 1 ? 'ist' : 'sind'} ${d} ${wort}. Was muss mit der ${t(andere)} passieren?`, bild: bild(2), tipp: 'Schau auf den Balken: Er soll gleich lang bleiben.' }, [`${d} mehr`, `${d} weniger`], `${d} ${wort}`, 'Der Balken rutscht als Ganzes. So bleibt er gleich lang.'),
    zahl({ titel: 'Das neue Ende', auftrag: 'Wo endet der Balken jetzt?', bild: bild(3), tipp: `Rechne ${t(andere)} ${mehr ? '+' : '−'} ${d}.` }, 'Ende:', neuAndere, `${t(andere)} ${mehr ? '+' : '−'} ${d} = ${t(neuAndere)}`),
    zahl({ ...summe(EINER_GLEICH(100)), bild: bild(4) }, 'Ergebnis:', ergebnis, lob),
  ]
}

/* ---------- Tintenklecks ---------- */
const EINE = ['Einer', 'Zehner', 'Hunderter', 'Tausender']
const VIELE = ['Einern', 'Zehnern', 'Hundertern']
const ziffer = (n: number, sp: number) => Math.floor(n / 10 ** sp) % 10

function klecksKarten(s: Art<'klecks'>): ErkKarte[] {
  const [a, b] = s.zahlen
  const offen = new Map(s.offen.map(([z, sp]) => [`${z},${sp}`, true]))
  const letzte = Math.max(...s.offen.map(([, sp]) => sp))
  const merk = ['', '', '']
  const karten: ErkKarte[] = []
  let u = 0
  const bild = (spalte: number, ziel: 0 | 1 | null, wert: string, danach: string[], wandert: boolean) => g({ art: 'spalten', op: s.op, spalte, ziel, wert, merk: [...merk], danach, wandert, sofort: s.op === '−' && ziel === 1,
    zeilen: [...[a, b].map((n, z) => [2, 1, 0].map((sp) => (offen.has(`${z},${sp}`) ? '□' : String(ziffer(n, sp))))), [2, 1, 0].map((sp) => String(ziffer(s.ergebnis, sp)))] })

  for (let sp = 0; sp <= letzte; sp++) {
    const [x, y, r] = [ziffer(a, sp), ziffer(b, sp), ziffer(s.ergebnis, sp)]
    const ziel = offen.has(`0,${sp}`) ? 0 : offen.has(`1,${sp}`) ? 1 : null
    const [hier, naechste] = [EINE[sp], EINE[sp + 1]]
    const vorige = EINE[sp - 1]
    const danach = [...merk]
    const titel = `Die ${hier}`
    if (s.op === '+') {
      const summe = x + y + u
      const weiter = summe > 9
      if (weiter && sp < 2) danach[sp + 1] = '+ 1'
      const rechnung = `${x} + ${y}${u ? ' + 1' : ''} = ${summe}`
      const wandert = weiter && sp < 2
      if (ziel === null) {
        const [ja, nein] = weiter ? [`1 ${naechste} wandert weiter`, `Sie bleiben bei den ${VIELE[sp]}`] : [`Ja, 1 ${naechste} wandert weiter`, 'Nein, nichts wandert weiter']
        karten.push(wahl({ titel, bild: bild(sp, null, '', danach, wandert),
          auftrag: weiter ? `${u ? 'Der Übertrag zählt mit: ' : ''}${rechnung}. Die ${r} steht schon unten. Was passiert mit den 10 anderen ${VIELE[sp]}?` : `${u ? 'Der Übertrag zählt mit: ' : ''}${rechnung}. Gibt es hier einen Übertrag?`,
          tipp: weiter ? `10 ${hier} sind gleich viel wie 1 ${naechste}.` : `Ein Übertrag entsteht erst ab 10 ${VIELE[sp]}.` },
        [ja, nein], weiter ? ja : nein, weiter ? `Aus 10 ${VIELE[sp]} wird 1 ${naechste}. Er zählt in der nächsten Spalte mit.` : `${summe} ist weniger als 10.`))
      } else {
        const da = (ziel === 0 ? y : x) + u
        const wert = ziel === 0 ? x : y
        const frage = `${ziel === 0 ? `? + ${y}` : `${x} + ?`}${u ? ' + 1' : ''}`
        const bekannt = u ? `${ziel === 0 ? y : x} + 1 = ${da}. ` : ''
        karten.push(zahl({ titel, bild: bild(sp, ziel, String(wert), danach, wandert),
          auftrag: `${u ? `Der Übertrag von den ${VIELE[sp - 1]} zählt mit. ` : ''}${frage} muss ${sp === 2 ? '' : 'hinten eine '}${r} geben. Welche Ziffer passt?`,
          tipp: da === summe ? `${bekannt || `Schon da ist ${da}. `}Fehlt überhaupt noch etwas?` : `${bekannt}Wie viel fehlt von ${da} bis ${summe}?` },
        'Ziffer:', wert, `${rechnung}${wandert ? `. 1 ${naechste} wandert weiter.` : ''}`))
      }
      u = weiter ? 1 : 0
    } else {
      const holt = x - u < y
      const oben = x - u + (holt ? 10 : 0)
      /* Oben steht 0, und es wurde schon etwas geholt: Dann bleiben immer 9 */
      const nullFall = x === 0 && u === 1
      if (holt && sp < 2) danach[sp + 1] = '− 1'
      const veraendert = u === 1 || holt
      if (ziel !== 0 && veraendert) danach[sp] = String(oben)
      /* Was die Karte schon sagt, steht auch schon im Bild */
      if (ziel === 1 && veraendert) merk[sp] = String(oben)
      if (ziel === 1 && holt && !nullFall && sp < 2) merk[sp + 1] = '− 1'
      if (ziel === null && u && !nullFall) merk[sp] = String(x - 1)
      const bleibt = nullFall
        ? `Die 0 bekommt 10 ${hier}. ${sp === 1 ? 'Einen davon haben die Einer geholt.' : 'Einer davon ist schon weg.'}`
        : u ? (x === 1 ? `Der ${hier} ist weg. Oben bleibt 0.` : `Von den ${x} ${VIELE[sp]} ist einer weg. Oben ${x === 2 ? 'bleibt' : 'bleiben'} ${x - 1}.`) : ''
      if (ziel === null) {
        if (nullFall) {
          karten.push(zahl({ titel, bild: bild(sp, null, '', danach, holt), auftrag: `${bleibt} Wie viele bleiben?`, tipp: 'Rechne 10 − 1.' }, `${hier}:`, 9, `10 − 1 = 9. Dann ist 9 − ${y} = ${r}.`))
        } else {
          const [ja, nein] = [`Ja, ich rechne ${x - u} − ${y}`, `Nein, ich hole 1 ${naechste}`]
          karten.push(wahl({ titel, bild: bild(sp, null, '', danach, holt), auftrag: u ? `${bleibt} Reicht das, um ${y} wegzunehmen?` : `Oben steht ${x}, darunter ${y}. Reicht das zum Wegnehmen?`, tipp: `Ist ${x - u} grösser oder kleiner als ${y}?` },
            [ja, nein], holt ? nein : ja, holt ? `1 ${naechste} ist gleich viel wie 10 ${hier}. Aus ${x - u} wird ${oben}, und ${oben} − ${y} = ${r}.` : `${oben} − ${y} = ${r}`))
        }
      } else if (ziel === 1) {
        const text = nullFall ? `${bleibt} Es bleiben 9.` : holt ? `${bleibt || `Im Ergebnis steht ${r}, oben nur ${x}.`} Hole 1 ${naechste}: Aus ${x - u} wird ${oben}.` : bleibt
        karten.push(zahl({ titel, bild: bild(sp, 1, String(y), danach, holt), auftrag: `${text ? `${text} ` : ''}Welche Ziffer passt? ${oben} − ? = ${r}`,
          tipp: r === 0 ? `Wie viel musst du von ${oben} wegnehmen, damit nichts bleibt?` : oben === r ? 'Vergleiche die Zahl vorne mit dem Ergebnis.' : `Zähle von ${r} weiter bis ${oben}.` },
        'Ziffer:', y, `${oben} − ${y} = ${r}`))
      } else {
        /* Der Klecks ist oben: rückwärts rechnen. «vorher» ist die Zahl, bevor einer geholt wurde */
        const vorher = r + y + u
        merk[sp] = u ? '− 1' : ''
        danach[sp] = veraendert ? String(oben) : ''
        const steht = holt ? `. Oben steht also ${x}, und 1 ${naechste} wurde geholt.` : ''
        karten.push(u
          ? zahl({ titel, bild: bild(sp, 0, String(x), danach, holt), auftrag: `Die ${vorige} haben 1 ${hier} geholt. Danach gilt: ? − ${y} = ${r}. Wie viele ${hier} waren es vorher?`, tipp: `Rechne zuerst ${r} + ${y}. Der geholte ${hier} kommt noch dazu.` }, `${hier}:`, vorher, `${r} + ${y} + 1 = ${vorher}${steht}`)
          : zahl({ titel, bild: bild(sp, 0, String(x), danach, holt), auftrag: `Rechne rückwärts: Welche Zahl gibt ? − ${y} = ${r}?`, tipp: `Zähle ${r} und ${y} zusammen.` }, 'Zahl:', vorher, `${r} + ${y} = ${vorher}${steht}`))
      }
      u = holt ? 1 : 0
    }
    /* Für die nächste Spalte ist diese gelöst */
    offen.delete(`${ziel},${sp}`)
    danach.forEach((m, i) => { merk[i] = m })
  }
  return karten
}

/* ---------- Überschlag ---------- */
const gerundet = (k: Rechenkarte, auf: number) => k.zahlen.map((n) => runde(n, auf))
const hunderter = (n: number) => `${n / 100} Hunderter`

function verteilKarten(s: Art<'verteilen'>): ErkKarte[] {
  const k = s.karten[0]
  const [a, b] = k.zahlen
  const [ra, rb] = gerundet(k, 100)
  const von = Math.floor(b / 100) * 100
  const wert = ueberschlag(k, 100)
  return [
    zahl({ titel: 'Runden macht es leicht', auftrag: `${kartenText(k)}: ${a} liegt nahe bei ${t(ra)}. Bei welchem Hunderter liegt ${b}?`, bild: g({ art: 'runden', karte: k, auf: 100, offen: [1], strahl: { von, bis: von + 100, zahl: b } }), tipp: `${b} liegt zwischen ${von} und ${t(von + 100)}. Was ist näher?` }, 'Hunderter:', rb, `${b} liegt nahe bei ${t(rb)}.`),
    zahl({ titel: 'Mit runden Zahlen rechnen', auftrag: `${t(ra)} ${k.op} ${t(rb)} = ?`, bild: g({ art: 'runden', karte: k, auf: 100, offen: [], ergebnis: 'offen' }), tipp: `${hunderter(ra)} ${k.op === '+' ? 'und' : 'minus'} ${hunderter(rb)}.` }, 'Ungefähr:', wert, `${t(ra)} ${k.op} ${t(rb)} = ${t(wert)}. Das ist ${wert > s.grenze ? 'grösser' : 'kleiner'} als ${t(s.grenze)}.`),
    spielKarte({ titel: 'Alle vier Karten', auftrag: `Ist das Ergebnis kleiner oder grösser als ${t(s.grenze)}? Verteile alle vier Karten.`, tipp: '' }, s, `Gerundet: ${s.karten.map((x) => t(ueberschlag(x, 100))).join(', ')}.`),
  ]
}

function ordnenKarten(s: Art<'ordnen'>): ErkKarte[] {
  const [k1, k2] = s.karten
  const [a, b] = gerundet(k1, 100)
  const [c, d] = gerundet(k2, 100)
  const text = (x: number, y: number) => `${t(x)} ${k2.op} ${t(y)}`
  /* Falsch: eine der zwei Zahlen auf die falsche Seite gerundet */
  const daneben = (n: number, r: number) => (r > n ? r - 100 : r + 100)
  const antworten = [[c, daneben(k2.zahlen[1], d)], [c, d], [daneben(k2.zahlen[0], c), d]].filter(([x, y]) => x > 0 && y > 0).sort((x, y) => x[0] - y[0] || x[1] - y[1])
  const etwa = s.karten.map((k) => `≈ ${t(ueberschlag(k, 100))}`)
  return [
    zahl({ titel: 'Mit runden Zahlen rechnen', auftrag: `${kartenText(k1)}: Rechne mit den runden Zahlen. ${t(a)} ${k1.op} ${t(b)} = ?`, bild: g({ art: 'runden', karte: k1, auf: 100, offen: [], ergebnis: 'offen' }), tipp: `${hunderter(a)} ${k1.op === '+' ? 'und' : 'minus'} ${hunderter(b)}.` }, 'Ungefähr:', ueberschlag(k1, 100), `${t(a)} ${k1.op} ${t(b)} = ${t(ueberschlag(k1, 100))}`),
    wahl({ titel: 'Die nächste Karte', auftrag: `${kartenText(k2)}: Welche Rechnung mit runden Zahlen passt am besten?`, bild: g({ art: 'runden', karte: k2, auf: 100, offen: [0, 1] }), tipp: `Bei welcher Hunderterzahl liegt ${k2.zahlen[0]}? Und bei welcher ${k2.zahlen[1]}?` }, antworten.map(([x, y]) => text(x, y)), text(c, d), `${text(c, d)} = ${t(ueberschlag(k2, 100))}`),
    { ...spielKarte({ titel: 'Der Reihe nach', auftrag: 'Jetzt steht bei jeder Karte das gerundete Ergebnis. Tippe sie der Reihe nach an, zuerst das kleinste.', tipp: 'Vergleiche die gerundeten Zahlen auf den Karten.' }, s, `Von klein nach gross: ${s.karten.map((k) => ueberschlag(k, 100)).sort((x, y) => x - y).map(t).join(', ')}.`), zusatz: etwa },
  ]
}

function falscheKarten(s: Art<'falsche'>): ErkKarte[] {
  const k = s.karten[0]
  const stimmt = (x: Rechenkarte) => kartenWert(x) === x.ergebnis
  const gross = s.karten.findIndex((x) => !stimmt(x) && !falschDurchEiner(x))
  const klein = s.karten.findIndex((x) => !stimmt(x) && falschDurchEiner(x))
  const ganz = (x: Rechenkarte) => `${kartenText(x)} = ${t(x.ergebnis!)}`
  const etwa = (x: Rechenkarte) => t(ueberschlag(x, 1000))
  const liste = (kopf: string, loesung: number, rechts: (x: Rechenkarte) => string, danach = rechts, aus = -1) =>
    g({ art: 'liste', kopf, loesung, zeilen: s.karten.map((x, i) => ({ text: ganz(x), rechts: rechts(x), danach: danach(x), aus: i === aus })) })
  const nahe = k.zahlen.map((n) => `${t(n)} liegt nahe bei ${t(runde(n, 1000))}`)
  return [
    zahl({ titel: 'Auf Tausender runden', auftrag: `${kartenText(k)} ist ungefähr wie viel? Runde auf Tausender.`, bild: g({ art: 'runden', karte: k, auf: 1000, offen: k.zahlen.map((_, i) => i), ergebnis: 'offen' }), tipp: `${nahe.join(', ')}.` }, 'Ungefähr:', ueberschlag(k, 1000), `${gerundet(k, 1000).map(t).join(` ${k.op} `)} = ${etwa(k)}`),
    auswahl({ titel: 'Passt der Überschlag?', auftrag: 'Rechts steht der Überschlag. Welches Ergebnis passt nicht dazu? Tippe es an.', bild: liste('Überschlag', gross, etwa), tipp: 'Vergleiche in jeder Zeile das Ergebnis mit dem Überschlag.',
      tippZu: (e) => { const x = s.karten[Number(e)]; return `Hier ist der Überschlag ${etwa(x)}. Das passt zu ${t(x.ergebnis!)}.` } }, [gross], `Der Überschlag ist ${etwa(s.karten[gross])}, nicht ${t(s.karten[gross].ergebnis!)}.`),
    auswahl({ titel: 'Jetzt nur die Einer', auftrag: 'Ein Ergebnis ist noch falsch, aber nur wenig. Rechne bei jeder Karte nur die Einer. Welche passt nicht?', bild: liste('Muss enden auf', klein, () => '?', (x) => String(kartenWert(x) % 10), gross), tipp: 'Rechne nur mit der letzten Ziffer jeder Zahl.',
      tippZu: (e) => { const x = s.karten[Number(e)]; return `${einerRechnung(x)}. Hinten muss eine ${kartenWert(x) % 10} stehen, das stimmt.` } }, [klein], `${einerRechnung(s.karten[klein])}. Hinten müsste eine ${kartenWert(s.karten[klein]) % 10} stehen, nicht eine ${s.karten[klein].ergebnis! % 10}.`),
  ]
}

/* ---------- Der Einstieg ---------- */
export const hatGrund2 = (a: Aufgabe) => !!a.spiel && (GRUND2_VORLAGEN as readonly string[]).includes(a.vorlage ?? '')
export function grundWeg2(a: Aufgabe): ErkKarte[] {
  const s = a.spiel as GrundSpiel2
  if (s.art === 'spruenge') return sprungKarten(s)
  if (s.art === 'gleich') return gleichKarten(s)
  if (s.art === 'klecks') return klecksKarten(s)
  if (s.art === 'verteilen') return verteilKarten(s)
  return s.art === 'ordnen' ? ordnenKarten(s) : falscheKarten(s)
}
/** «Jetzt du» braucht den gleichen Weg: gleiches Zeichen, gleiche Richtung */
export const grundBauart2 = (a: Aufgabe) => {
  const s = a.spiel as GrundSpiel2
  const art = s.art === 'spruenge' ? `${s.op}${sprungWeg(s)[1][0]}` : s.art === 'gleich' ? `${s.op}${s.gegeben === 0 ? s.neu[0] > s.a : s.neu[1] > s.b}` : s.art === 'klecks' ? s.op : ''
  return `${a.vorlage}|${a.schwierigkeit}|${art}`
}
