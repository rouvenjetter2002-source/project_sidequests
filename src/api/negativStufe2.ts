/* «Negative Zahlen», Level 2: Vergleichen und spiegeln (docs/STUFENPLAN-NEGATIVE-ZAHLEN.md). */
import type { ErkKarte } from './erklaerungKarte'
import { mischen } from './arten'
import { von } from './grundStufe1'
import { fehler, feld, sammle, sk, wk, zk, type NBild, type NErzeuger, type Zufall } from './negativBau'
import { mz, spielLoesungN, spielTextN, type NegativSpiel } from './negativSpiel'

type Huepf = Extract<NBild, { art: 'huepfen' }>
const OHNE_MINUS = 'Ein Abstand hat nie ein Minus.'
const satz = (t: string) => t[0].toUpperCase() + t.slice(1)
/** n verschiedene Zahlen aus lo bis hi, gewürfelt */
function verschieden(z: Zufall, n: number, lo: number, hi: number): number[] {
  const l: number[] = []
  while (l.length < n) { const x = von(z, lo, hi); if (!l.includes(x)) l.push(x) }
  return l
}

/* ---------- Karten der Erklärung zu Lernziel A ---------- */
/** Die zwei Zahlen zur Auswahl: Die kleinere (a) steht mal links, mal rechts */
const paar = (a: number, b: number) => ((a + b) % 2 ? [a, b] : [b, a]).map(mz)
/** Das Thermometer legt sich hin: unten wird links. a ist die kleinere Zahl */
const kippKarte = (a: number, b: number) => wk('Das Thermometer legt sich hin', `Das Thermometer kippt um und wird zum Zahlenstrahl. Welche Zahl liegt dann weiter links: ${paar(a, b).join(' oder ')}?`, paar(a, b), mz(a), 'Unten am Thermometer wird links auf dem Zahlenstrahl.',
  `${mz(a)} liegt weiter unten als ${mz(b)}. Auf dem Zahlenstrahl ist das weiter links.`, { art: 'kippen', von: Math.min(a - 2, -8), bis: Math.max(b + 2, 4), zahlen: [a, b] })
/** Zwei negative Zahlen: zuerst beide Abstände zur Null, dann der Vergleich */
function weitKarten(a: number, b: number): ErkKarte[] {
  const spiel: NegativSpiel = { art: 'nZahlen', strahl: { von: a - 1, bis: 2, schrift: [a, b, 0] }, felder: [b, a].map((x) => feld(`Von ${mz(x)} bis 0`, -x, OHNE_MINUS)), tipp: 'Zähle die Schritte bis zur Null.' }
  return [
    sk('Weiter weg von der Null', `Wie weit sind ${mz(b)} und ${mz(a)} von der Null weg?`, spiel, spielTextN(spiel, spielLoesungN(spiel)), `${mz(a)} ist weiter weg von der Null.`),
    wk('Welche Temperatur ist kälter?', `${paar(a, b).map((x) => `${x} °C`).join(' oder ')}: Was ist kälter?`, paar(a, b).map((x) => `${x} °C`), `${mz(a)} °C`, 'Unter der Null gilt: Je weiter weg von der Null, desto kälter.', `${mz(a)} °C ist weiter unter der Null. Darum ist es kälter.`, { art: 'weit', von: a - 1, bis: 2, zahlen: [b, a] }),
  ]
}

/* ═══════ 1. Kälter oder wärmer? ═══════ */
const ORTE = ['im Dorf', 'auf dem Berg', 'am See', 'im Wald', 'in der Stadt', 'im Tal'] as const
const kaelter: NErzeuger = (s) => sammle(8500 + s, (z, i) => {
  if (s === 1) {
    const kalt = i % 5 < 3, t = verschieden(z, 4, -15, -1), [o1, o2, o3, o4] = mischen([...ORTE], z), orte = [o1, o2, o3, o4]
    if (kalt) t[von(z, 0, 3)] = von(z, 1, 6)
    const minus = t.filter((x) => x < 0).sort((a, b) => a - b), ziel = kalt ? minus[0] : minus[3], a = minus[0], b = minus[minus.length - 1]
    /* Nachbarn auf dem Zahlenstrahl wären in der Erklärung zu nahe beieinander */
    if (b - a < 3 || b > -2 && !kalt && a < -13) return null
    const [c, d] = minus.filter((x) => x !== ziel), wie = kalt ? 'kältesten' : 'wärmsten', r = t.indexOf(ziel)
    const text = (x: number, k: number) => (k === r ? `${mz(ziel)} °C liegt ${kalt ? 'am weitesten unter' : 'am nächsten bei'} der Null. ${satz(orte[r])} ist es am ${wie}.`
      : x > 0 ? `${satz(orte[k])} ist es über null. Gibt es Orte, an denen es unter null ist?`
        : x === (kalt ? b : a) ? `Schau auf das Minus. Welche Temperatur liegt auf dem Thermometer am ${kalt ? 'tiefsten' : 'höchsten'}?` : `Es gibt einen Ort, an dem es noch ${kalt ? 'kälter' : 'wärmer'} ist.`)
    return {
      schluessel: `${kalt}|${[...t].sort((x, y) => x - y).join()}`, sorte: kalt ? 'kalt' : 'warm',
      frage: `${satz(orte[0])} sind es ${mz(t[0])} °C, ${orte[1]} ${mz(t[1])} °C, ${orte[2]} ${mz(t[2])} °C und ${orte[3]} ${mz(t[3])} °C. Wo ist es am ${wie}?`,
      wahl: { antworten: t.map((x, k) => ({ text: orte[k], feedback: text(x, k) })), richtig: r, tipp: 'Schau auf das Minus.' },
      weg: text(ziel, r),
      hinweise: [`Wo auf dem Thermometer ist es ${kalt ? 'kälter' : 'wärmer'}, oben oder unten?`, 'Unter der Null gilt: Je weiter weg von der Null, desto kälter.', `${mz(c)} °C ist kälter als ${mz(d)} °C.`],
      schritte: () => [kippKarte(a, b), ...weitKarten(a, b)],
    }
  }
  if (s === 2) {
    const minus = verschieden(z, 4, -19, -1).sort((a, b) => a - b), plus = von(z, 1, 9), karten = mischen([...minus, plus], z), a = minus[1], b = minus[2]
    if (b - a < 2 || karten.every((x, k) => !k || karten[k - 1] < x)) return null
    return {
      schluessel: [...minus, plus].join(), frage: 'Ordne die Temperaturen. Beginne bei der kältesten.', spiel: { art: 'nOrdnen', karten },
      weg: `Unter der Null ist es kälter, je weiter weg die Zahl von der Null ist: ${minus.map(mz).join(', ')}. Zuletzt kommt ${plus}.`,
      hinweise: ['Welche Temperaturen liegen unter der Null?', 'Unter der Null gilt: Je weiter weg von der Null, desto kälter.', 'Nur eine Temperatur liegt über der Null. Sie kommt zuletzt.'],
      schritte: () => [kippKarte(a, b), ...weitKarten(a, b)],
    }
  }
  const unter = von(z, -14, -2), n = von(z, 3, 6), ueber = unter + n + 1
  if (ueber > 5) return null
  const l = Array.from({ length: n }, (_, k) => unter + 1 + k), schrift = [unter, ueber], bild: Pick<Huepf, 'art' | 'von' | 'bis' | 'strich' | 'schrift'> = { art: 'huepfen', von: unter - 1, bis: ueber + 1, strich: 1, schrift }
  return {
    schluessel: `${unter}|${ueber}`, frage: `Tippe alle ganzen Zahlen an, die passen: ${mz(unter)} < □ < ${mz(ueber)}`,
    spiel: { art: 'nAuswahl', von: unter - 2, bis: ueber + 2, unter, ueber },
    weg: `Zwischen ${mz(unter)} und ${mz(ueber)} liegen ${l.slice(0, -1).map(mz).join(', ')} und ${mz(l[n - 1])}. Die Grenzen gehören nicht dazu.`,
    hinweise: ['Zwischen welchen zwei Zahlen suchst du?', 'Die Zahlen liegen auf dem Zahlenstrahl zwischen den Grenzen. Die Grenzen gehören nicht dazu.', `Rechts neben ${mz(unter)} liegt ${mz(unter + 1)}.`],
    schritte: () => [
      kippKarte(unter, Math.min(ueber, unter + 3)),
      zk('Die erste Zahl', `Die Zahl muss grösser als ${mz(unter)} sein. Welche ganze Zahl kommt rechts neben ${mz(unter)}?`, 'Zahl:', unter + 1, 'Nach rechts werden die Zahlen grösser. Links von der Null kommst du dabei der Null näher.', `Rechts neben ${mz(unter)} liegt ${mz(unter + 1)}. Das ist die erste Zahl, die passt.`, { ...bild, start: unter, ziel: unter + 1 }),
      zk('Die letzte Zahl', `Die Zahl muss kleiner als ${mz(ueber)} sein. Welche ganze Zahl kommt links neben ${mz(ueber)}?`, 'Zahl:', ueber - 1, 'Nach links werden die Zahlen kleiner.', `Links neben ${mz(ueber)} liegt ${mz(ueber - 1)}. Das ist die letzte Zahl, die passt.`, { ...bild, start: ueber, ziel: ueber - 1 }),
    ],
  }
})

/* ═══════ 2. Zahlen bauen ═══════ */
const bauen: NErzeuger = (s) => sammle(8600 + s, (z, i) => {
  const ziffern = verschieden(z, s === 1 ? 2 : 3, 1, 9), alle = ziffern.flatMap((a) => ziffern.filter((b) => b !== a).map((b) => 10 * a + b)).sort((a, b) => a - b)
  const klein = alle[0], gross = alle[alle.length - 1], karten = `Baue mit den Karten −, ${ziffern.slice(0, -1).join(', ')} und ${ziffern[ziffern.length - 1]}`, sortiert = [...ziffern].sort((a, b) => a - b).join()
  const platz = (titel: string, auftrag: string, wahl: string[], neu: 0 | 1 | 2, wert: number, tipp: string, weg: string) => {
    const p = [wert < 0 ? '−' : '', ...String(Math.abs(wert))] as [string, string, string]
    return wk(titel, auftrag, wahl, neu ? p[neu] : p[0] ? 'ja' : 'nein', tipp, weg, { art: 'plaetze', karten: p, neu })
  }
  if (s < 3) {
    /* leicht: die kleinste (oder grösste) Zahl, mittel: die grösste negative Zahl */
    const oben = s === 1 && i % 4 === 3, wert = s === 2 ? -klein : oben ? gross : -gross, w = Math.abs(wert), e = w % 10, zehner = (w - e) / 10, weit = s === 1
    const ziel = s === 2 ? 'grösste negative' : oben ? 'grösste' : 'kleinste', seite = oben ? 'rechts' : 'links'
    const texte = (x: number): string => {
      if (s === 2) return x > 0 ? 'Diese Zahl ist positiv. Gesucht ist eine negative Zahl.' : x === -gross ? 'Das ist die kleinste Zahl. Gesucht ist die grösste negative Zahl.' : 'Es gibt eine negative Zahl, die noch näher bei der Null liegt.'
      if (oben) return x < 0 ? 'Es geht noch grösser. Brauchst du jede Karte?' : 'Es gibt eine Zahl, die noch weiter rechts von der Null liegt.'
      return x > 0 ? 'Es geht noch kleiner. Welche Karte hast du nicht gebraucht?' : 'Es gibt eine Zahl, die noch weiter links von der Null liegt.'
    }
    return {
      schluessel: `${sortiert}|${ziel}`, sorte: ziel, frage: `${karten} die ${ziel} Zahl. Sie hat zwei Ziffern.`,
      spiel: { art: 'nBauen', ziffern, wert, fehler: fehler(wert, alle.flatMap((x): [number, string][] => [[x, texte(x)], [-x, texte(-x)]])), tipp: `Gesucht ist die ${ziel} Zahl.` },
      weg: s === 2 ? `Die grösste negative Zahl liegt am nächsten bei der Null. Das ist ${mz(wert)}.` : oben ? `Ohne Minus und mit der grossen Ziffer bei den Zehnern liegt ${mz(wert)} am weitesten rechts.` : `Mit dem Minus und der grossen Ziffer bei den Zehnern liegt ${mz(wert)} am weitesten links.`,
      hinweise: s === 2
        ? ['Soll die Zahl nahe bei der Null liegen oder weit weg?', 'Die grösste negative Zahl liegt am nächsten bei der Null.', 'Lege zuerst die Minuskarte. Überlege dann, welche Ziffer bei den Zehnern stehen muss.']
        : [`Liegt die ${ziel} Zahl links oder rechts von der Null?`, oben ? 'Rechts von der Null gilt: Je weiter weg von der Null, desto grösser die Zahl.' : 'Links von der Null gilt: Je weiter weg von der Null, desto kleiner die Zahl.', oben ? 'Die Minuskarte brauchst du nicht.' : 'Lege zuerst die Minuskarte.'],
      schritte: () => [
        kippKarte(...((): [number, number] => { const [a, b] = verschieden(z2(w), 2, -12, -2).sort((x, y) => x - y); return b - a < 2 ? [-9, -4] : [a, b] })()),
        platz('Das Vorzeichen', `Gesucht ist die ${ziel} Zahl. Brauchst du die Minuskarte?`, ['ja', 'nein'], 0, wert, 'Links von der Null haben die Zahlen ein Minus. Dort sind sie kleiner als null.', wert < 0 ? 'Ja. Mit dem Minus liegt die Zahl links von der Null.' : 'Nein. Ohne Minus liegt die Zahl rechts von der Null.'),
        platz('Die Zehner', `Die Zahl soll ${weit ? `möglichst weit ${seite}` : 'möglichst nahe bei der Null'} liegen. Welche Ziffer kommt zu den Zehnern?`, ziffern.map(String), 1, wert, `Die Zehner zählen mehr als die Einer. Willst du viele oder wenige Zehner?`, `${zehner} bei den Zehnern: So liegt die Zahl ${weit ? `weit ${seite}` : 'nahe bei der Null'}.`),
        ...(s === 2 ? [platz('Die Einer', 'Die Zahl soll möglichst nahe bei der Null liegen. Welche Ziffer kommt zu den Einern?', ziffern.filter((x) => x !== zehner).map(String), 2, wert, 'Willst du viele oder wenige Einer?', `Mit ${e} bei den Einern liegt die Zahl am nächsten bei der Null.`)] : []),
      ],
    }
  }
  const ziel = (i % 5 === 4 ? 1 : -1) * 10 * von(z, 2, 9), v = Math.sign(ziel), da = alle.map((x) => v * x).sort((a, b) => a - b), links = da.filter((x) => x < ziel), rechts = da.filter((x) => x > ziel)
  if (links.length < 2 || rechts.length < 2) return null
  const l = links[links.length - 1], r = rechts[0], dl = ziel - l, dr = r - ziel
  if (dl === dr) return null
  const wert = dl < dr ? l : r, andere = dl < dr ? r : l, d = Math.min(dl, dr), dx = Math.max(dl, dr)
  const neben = (seite: 'links' | 'rechts', liste: number[], x: number) => wk(seite === 'links' ? 'Knapp daneben, links' : 'Knapp daneben, rechts', `Diese Zahlen liegen ${seite} von ${mz(ziel)}. Welche liegt am nächsten bei ${mz(ziel)}?`, liste.map(mz), mz(x), 'Vergleiche zuerst die Zehner, dann die Einer.', `${mz(x)} liegt ${seite} von ${mz(ziel)} am nächsten.`, { art: 'nahe', ziel, zahlen: liste, richtig: x })
  return {
    schluessel: `${sortiert}|${ziel}`, sorte: v < 0 ? 'minus' : 'plus', frage: `${karten} die Zahl, die am nächsten bei ${mz(ziel)} liegt. Sie hat zwei Ziffern.`,
    spiel: { art: 'nBauen', ziffern, wert, fehler: fehler(wert, da.flatMap((x): [number, string][] => [[x, `Es geht noch näher. Wie weit ist es von ${mz(x)} bis ${mz(ziel)}?`], [-x, `Auf welcher Seite der Null liegt ${mz(ziel)}?`]])), tipp: `Suche nahe bei ${mz(ziel)}.` },
    weg: `Von ${mz(wert)} bis ${mz(ziel)} ${d === 1 ? 'ist es' : 'sind es'} ${d}. ${mz(andere)} ist ${dx} weit weg.`,
    hinweise: ['Auf welcher Seite der Null muss deine Zahl liegen?', `Suche die nächste Zahl links und die nächste Zahl rechts von ${mz(ziel)}. Vergleiche die Abstände.`, `${dl < dr ? 'Rechts' : 'Links'} von ${mz(ziel)} liegt ${mz(andere)} am nächsten.`],
    schritte: () => [
      platz('Das Vorzeichen', `Deine Zahl soll nahe bei ${mz(ziel)} liegen. Brauchst du die Minuskarte?`, ['ja', 'nein'], 0, wert, `Auf welcher Seite der Null liegt ${mz(ziel)}?`, v < 0 ? `Ja. ${mz(ziel)} liegt links von der Null.` : `Nein. ${mz(ziel)} liegt rechts von der Null.`),
      neben('links', links, l), neben('rechts', rechts, r),
      zk('Wie weit weg?', `Links liegt ${mz(l)}, rechts liegt ${mz(r)}. Wie weit ist es von ${mz(ziel)} bis ${mz(wert)}?`, 'Abstand:', d, `Zähle von ${mz(ziel)} aus Schritt für Schritt bis ${mz(wert)}.`, `Von ${mz(ziel)} bis ${mz(wert)} ${d === 1 ? 'ist es' : 'sind es'} ${d}. Die andere Zahl ist ${dx} weit weg.`, { art: 'nahe', ziel, zahlen: [l, r], richtig: wert }),
    ],
  }
})
/** Ein eigener kleiner Zufall für die Beispielzahlen einer Erklärung */
function z2(samen: number): Zufall { let x = samen * 7919 + 13; return () => { x = (x * 48271) % 2147483647; return x / 2147483647 } }

/* ═══════ 3. Spiegel bei null ═══════ */
const MAL = ['', '', 'zweimal', 'dreimal', 'viermal', 'fünfmal']
const falten = (titel: string, auftrag: string, zahl: number, weg: string) => zk(titel, auftrag, 'Zahl:', -zahl, 'Auf beiden Seiten der Null sind es gleich viele Schritte.', weg, { art: 'falten', zahl })
const spiegel: NErzeuger = (s) => sammle(8700 + s, (z, i) => {
  if (s === 1) {
    const w = von(z, 2, 9) * (i % 3 === 2 ? -1 : 1), a = -w, n = Math.abs(w), seite = w > 0 ? 'rechts' : 'links'
    return {
      schluessel: String(w), frage: `Der Frosch sitzt bei ${mz(a)}. Er wird bei der Null gespiegelt. Tippe an, wo er landet.`, spiel: { art: 'nSpiegel', von: -10, bis: 10, sitzt: a, wert: w },
      weg: `${mz(a)} ist ${n} Schritte von der Null weg. Auf der anderen Seite ist das ${mz(w)}. ${mz(a)} und ${mz(w)} sind Gegenzahlen.`,
      hinweise: ['Auf welcher Seite der Null landet der Frosch?', 'Eine Zahl und ihre Gegenzahl sind gleich weit von der Null weg.', 'Zähle die Schritte vom Frosch bis zur Null.'],
      schritte: () => [
        zk('Der Weg bis zum Spiegel', `Der Spiegel steht bei der Null. Wie viele Schritte sind es von ${mz(a)} bis zur Null?`, 'Schritte:', n, 'Zähle die Sprünge von Strich zu Strich.', `Es sind ${n} Schritte bis zur Null. Gleich viele sind es auf der anderen Seite.`, { art: 'huepfen', von: -10, bis: 10, strich: 1, schrift: [0, a], start: a, ziel: 0 }),
        falten('Falten bei null', `Der Zahlenstrahl klappt bei der Null zusammen wie ein Blatt Papier. Auf welcher Zahl landet ${mz(a)}?`, a, `${mz(a)} landet ${n} Schritte ${seite} von der Null, also auf ${mz(w)}.`),
      ],
    }
  }
  if (s === 2) {
    const h = von(z, 2, 40), d = 2 * h, bei = h === 4 ? 3 : 4
    return {
      schluessel: String(h), frage: `Eine Zahl und ihre Gegenzahl liegen ${d} auseinander. Wie heissen die beiden Zahlen?`,
      spiel: {
        art: 'nPaar', werte: [-h, h], tipp: 'Die Null liegt genau in der Mitte zwischen den beiden Zahlen.', einzeln: 'Eine Zahl stimmt. Die andere muss gleich weit von der Null weg sein.',
        fehler: [{ werte: [-d, d], text: `Diese Zahlen liegen ${2 * d} auseinander.` }, { werte: [0, d], text: `Der Abstand stimmt. Ist 0 die Gegenzahl von ${d}?` }, { werte: [0, -d], text: `Der Abstand stimmt. Ist 0 die Gegenzahl von ${mz(-d)}?` }, ...[h, -h].map((x) => ({ werte: [x, x] as [number, number], text: 'Eine Zahl und ihre Gegenzahl liegen auf verschiedenen Seiten der Null.' }))],
      },
      weg: `Die Null liegt in der Mitte: ${d} : 2 = ${h}. Die Zahlen sind ${mz(-h)} und ${h}.`,
      hinweise: ['Wo liegt die Null zwischen den beiden Zahlen?', 'Eine Zahl und ihre Gegenzahl sind gleich weit von der Null weg.', 'Teile den Abstand in zwei gleiche Teile.'],
      schritte: () => [
        falten('Falten bei null', `Der Zahlenstrahl klappt bei der Null zusammen wie ein Blatt Papier. Auf welcher Zahl landet ${mz(-bei)}?`, -bei, `${mz(-bei)} landet auf ${bei}. ${mz(-bei)} und ${bei} sind Gegenzahlen.`),
        zk('Die Null ist in der Mitte', `Die beiden Zahlen liegen ${d} auseinander. Wie weit ist es von der Null bis zu jeder Zahl?`, 'Abstand:', h, 'Die Null teilt den Abstand in zwei gleiche Teile.', `${d} : 2 = ${h}. Es sind ${h} nach links und ${h} nach rechts.`, { art: 'mitte', a: -h, b: h, zeigt: 'abstand', verdeckt: true }),
      ],
    }
  }
  if (i % 3 === 2) {
    const w = von(z, 2, 12) * (von(z, 0, 1) ? 1 : -1), n = von(z, 2, 5), wert = n % 2 ? -w : w, seite = (x: number) => (x > 0 ? 'rechts' : 'links')
    return {
      schluessel: `mehr|${w}|${n}`, sorte: 'mehr', frage: `Der Frosch sitzt bei ${mz(w)}. Er wird ${MAL[n]} nacheinander bei der Null gespiegelt. Wo sitzt er jetzt?`,
      spiel: { art: 'nZahlen', felder: [feld('Zahl', wert, 'Überlege nach jedem Spiegeln, auf welcher Seite der Frosch sitzt.')], tipp: 'Beim Spiegeln bleibt der Abstand zur Null gleich.' },
      weg: `Nach zweimal Spiegeln sitzt der Frosch wieder am Anfang. ${satz(MAL[n])} spiegeln: Er sitzt bei ${mz(wert)}.`,
      hinweise: ['Was passiert, wenn man zweimal spiegelt?', 'Bei jedem Spiegeln wechselt der Frosch die Seite.', `Nach dem ersten Spiegeln sitzt er ${seite(-w)} von der Null.`],
      schritte: () => [
        falten('Einmal spiegeln', `Der Frosch sitzt bei ${mz(w)}. Wo sitzt er nach dem ersten Spiegeln?`, w, `Er wechselt die Seite und sitzt bei ${mz(-w)}.`),
        falten('Noch einmal spiegeln', `Jetzt sitzt er bei ${mz(-w)}. Wo sitzt er nach dem zweiten Spiegeln?`, -w, `Er sitzt wieder bei ${mz(w)}, wie am Anfang. Zweimal spiegeln ändert nichts.`),
      ],
    }
  }
  const wert = von(z, 2, 9) * (i % 3 ? 1 : -1), d = von(z, 2, 9), v = von(z, 0, 1) ? 1 : -1, m = -wert, e = m + v * d, hin = v > 0 ? 'rechts' : 'links', her = v > 0 ? 'links' : 'rechts'
  if (Math.abs(e) > 12 || e === 0 || e === wert || e === -m || d === Math.abs(wert)) return null
  const lo = Math.min(0, m, e) - 1, hi = Math.max(0, m, e) + 1
  return {
    schluessel: `rueck|${m}|${e}`, sorte: 'rueck', frage: `Der Frosch wird bei der Null gespiegelt. Danach hüpft er ${d} nach ${hin}. Jetzt sitzt er bei ${mz(e)}. Wo war er am Anfang?`,
    spiel: {
      art: 'nZahlen', tipp: 'Geh den Weg Schritt für Schritt zurück.',
      felder: [feld('Zahl', wert, 'Dort sass der Frosch nach dem Spiegeln. Wo war er vorher?', [[-(e + v * d), `Der Frosch ist nach ${hin} gehüpft. In welche Richtung geht es zurück?`], [e + v * d, `Der Frosch ist nach ${hin} gehüpft. In welche Richtung geht es zurück?`], [-e, 'Du hast nur gespiegelt. Denk auch an den Sprung.']])],
    },
    weg: `Vor dem Sprung sass er bei ${mz(m)}. Das ist das Spiegelbild von ${mz(wert)}.`,
    hinweise: ['Was ist zuletzt passiert?', 'Geh rückwärts: zuerst den Sprung, dann den Spiegel.', `Vor dem Sprung sass der Frosch ${d} weiter ${her} als ${mz(e)}.`],
    schritte: () => [
      zk('Den Sprung zurück', `Zuletzt ist der Frosch ${d} nach ${hin} gehüpft und sitzt jetzt bei ${mz(e)}. Wo sass er vor dem Sprung?`, 'Zahl:', m, `Geh von ${mz(e)} aus ${d} nach ${her}.`, `Von ${mz(e)} aus ${d} nach ${her}: Er sass bei ${mz(m)}.`, { art: 'huepfen', von: lo, bis: hi, strich: 1, schrift: e === 1 || e === -1 ? [e] : [0, e], start: e, ziel: m }),
      falten('Zurück durch den Spiegel', `Bei ${mz(m)} sass er nach dem Spiegeln. Wo war er vor dem Spiegeln?`, m, `Das Spiegelbild von ${mz(m)} ist ${mz(wert)}. Dort war er am Anfang.`),
    ],
  }
})

/* ═══════ 4. Wie weit ist es? ═══════ */
const abstand: NErzeuger = (s) => sammle(8800 + s, (z, i) => {
  if (s === 3) {
    const m = i % 5 === 4 ? von(z, 2, 8) : -von(z, 2, 9), n = Math.abs(m), d = von(z, 3, 12), a = m - d, b = m + d, ueber = d > n
    if (d === n || Math.abs(a) > 18 || b > 18) return null
    const bild: Pick<Huepf, 'art' | 'von' | 'bis' | 'strich' | 'schrift'> = { art: 'huepfen', von: a - 1, bis: b + 1, strich: 1, schrift: [m] }
    return {
      schluessel: `${m}|${d}`, frage: `Welche zwei Zahlen sind von ${mz(m)} genau ${d} entfernt?`,
      spiel: {
        art: 'nPaar', werte: [a, b], einzeln: `Eine Zahl stimmt. Geh von ${mz(m)} aus auch in die andere Richtung.`, tipp: `Beginne bei ${mz(m)} und zähle ${d} Schritte.`,
        fehler: [{ werte: [-d, d], text: `Diese Zahlen sind ${d} von der Null entfernt. Beginne bei ${mz(m)}.` }, { werte: [-b, -a], text: `Diese Zahlen sind ${d} von ${mz(-m)} entfernt. Beginne bei ${mz(m)}.` }],
      },
      weg: `Von ${mz(m)} aus ${d} nach links ist ${mz(a)}, ${d} nach rechts ist ${mz(b)}.`,
      hinweise: ['In welche Richtungen kannst du gehen?', 'Geh einmal nach links und einmal nach rechts, beide Male gleich weit.', ueber ? `Von ${mz(m)} bis 0 sind es schon ${n}.` : `Von ${mz(m)} bis 0 sind es ${n}. So weit musst du nicht gehen.`],
      schritte: () => [
        zk('Nach links', `Geh von ${mz(m)} aus ${d} Schritte nach links. Bei welcher Zahl kommst du an?`, 'Zahl:', a, 'Nach links werden die Zahlen kleiner.', `${d} Schritte nach links: Du kommst bei ${mz(a)} an.`, { ...bild, start: m, ziel: a }),
        zk('Nach rechts', `Geh von ${mz(m)} aus ${d} Schritte nach rechts. Bei welcher Zahl kommst du an?`, 'Zahl:', b, m < 0 && ueber && b !== n ? `Bis zur Null sind es ${n} Schritte. Geh dann weiter.` : 'Nach rechts werden die Zahlen grösser.', `${d} Schritte nach rechts: Du kommst bei ${mz(b)} an.`, { ...bild, start: m, ziel: b }),
      ],
    }
  }
  const gleich = s === 2 && i % 5 < 3, a = s === 1 ? -von(z, 2, 9) : -von(z, 6, 30), b = s === 1 ? von(z, 2, 9) : gleich ? -von(z, 2, 27) : von(z, 5, 30), na = -a, nb = Math.abs(b), wert = b - a
  const breit = Math.max(b, 0) - a
  /* Genug Platz zwischen den Zahlen im Bild */
  if (wert < 3 || (gleich && b < a) || Math.min(wert, na, nb) < breit * 0.12 || wert === na || wert === nb) return null
  const strecke = (titel: string, frage: string, x: number, n: number) => zk(titel, frage, 'Abstand:', n, `Zähle von ${mz(x)} bis zur Null. ${OHNE_MINUS}`, `Von ${x < 0 ? `${mz(x)} bis 0` : `0 bis ${x}`} sind es ${n}.`, { art: 'strecke', a: Math.min(x, 0), b: Math.max(x, 0), von: a, bis: Math.max(b, 0), schrift: [a, 0, b] })
  const seiten = 'Die Zahlen liegen auf verschiedenen Seiten der Null. Geh über die Null.'
  return {
    schluessel: `${a}|${b}`, sorte: gleich ? 'gleich' : 'ueber', frage: `Wie weit ist es von ${mz(a)} bis ${mz(b)}?`,
    spiel: {
      art: 'nZahlen', ...(s === 1 ? { strahl: { von: a - 1, bis: b + 1, schrift: [a, 0, b] } } : {}), tipp: gleich ? 'Beide Zahlen liegen links von der Null. Zähle von der einen zur anderen.' : 'Geh zuerst bis zur Null und dann weiter.',
      felder: [feld('Abstand', wert, OHNE_MINUS, gleich ? [[na + nb, 'So weit wäre es über die Null. Liegen die Zahlen auf verschiedenen Seiten?']] : [[Math.abs(na - nb), seiten], [nb - na, seiten], ...(s === 1 ? [[wert + 1, 'Zähle die Schritte zwischen den Strichen, nicht die Striche.'] as [number, string]] : [])])],
    },
    weg: gleich ? `Von ${mz(a)} bis 0 sind es ${na}, von ${mz(b)} bis 0 sind es ${nb}. ${na} − ${nb} = ${wert}.` : `Von ${mz(a)} bis 0 sind es ${na}, von 0 bis ${b} sind es ${nb}. ${na} + ${nb} = ${wert}.`,
    hinweise: ['Liegen die beiden Zahlen auf der gleichen Seite der Null?', gleich ? 'Vergleiche, wie weit die beiden Zahlen von der Null weg sind.' : 'Geh zuerst bis zur Null und dann weiter.', `Von ${mz(a)} bis 0 sind es ${na}.`],
    schritte: () => [strecke('Halt bei null', `Wie weit ist es von ${mz(a)} bis zur Null?`, a, na), strecke(gleich ? 'Der kürzere Weg' : 'Von der Null weiter', gleich ? `Und wie weit ist es von ${mz(b)} bis zur Null?` : `Und wie weit ist es von der Null bis ${b}?`, b, nb)],
  }
})

export const NEGATIV2: Record<string, NErzeuger> = { 'negativ2-kaelter': kaelter, 'negativ2-bauen': bauen, 'negativ2-spiegel': spiegel, 'negativ2-abstand': abstand }
