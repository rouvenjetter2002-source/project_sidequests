/* Winkel, Level 2: Messen und schätzen. Geodreieck, Namen mit drei Buchstaben, Winkel nach Gefühl einstellen, Uhr. */
import { mische, von } from './grundStufe1'
import { sammle, eins, inSchritten, winkelBild, wk, zk, type WErzeuger, type WRoh } from './winkelBau'
import { bogen, dorthin, dreieckPunkte, einpassen, namen, schnitt, richtung, seiten, type P, type WFigur, type WLinie } from './winkelFigur'

/* ---------- Geodreieck ---------- */
const messen: WErzeuger = (s) => sammle<WRoh>(3500 + s, (z, i) => {
  const ueber = s === 3 && i % 2 === 0
  const klein = s === 1 ? inSchritten(z, 30, 150, 10) : s === 2 ? inSchritten(z, 25, 155, 5) : von(z, 22, 158)
  if (Math.abs(klein - 90) < 6) return null
  const grad = ueber ? 360 - klein : klein, basis = s === 1 ? 0 : inSchritten(z, 0, 345, 15)
  const start = (basis + eins(z, [25, 40, 140, 155, 200, 320])) % 360
  const m: P = [170, 130], a = ueber ? basis + grad : basis
  const geo: WFigur = { b: 340, h: 250, alt: 'Winkel mit angelegtem Geodreieck', linien: [{ a: m, b: dorthin(m, basis, 124) }, { a: m, b: dorthin(m, basis + grad, 124) }], boegen: [{ x: m[0], y: m[1], von: basis, bis: basis + grad, r: 34 }], punkte: [{ p: m }], geo: { x: m[0], y: m[1], rot: a, r: 112 } }
  const paar = [`${klein}°`, `${180 - klein}°`].sort()
  return {
    spiel: { art: 'wMessen', basis, grad, start }, frage: 'Miss den gefärbten Winkel mit dem Geodreieck.',
    weg: ueber ? `Der kleinere Winkel misst ${klein}°. Der gefärbte ist der Rest: 360° − ${klein}° = ${grad}°.` : `Der eine Schenkel liegt auf 0°, der andere zeigt auf ${klein}°.`,
    hinweise: ['Wie musst du das Geodreieck hinlegen, damit du ablesen kannst?', ueber ? 'Miss den kleineren Winkel. Beide zusammen ergeben eine ganze Drehung von 360°.' : 'Lege die Linie bei 0 auf einen Schenkel. Lies beim anderen Schenkel ab.', ueber ? 'Drehe das Geodreieck auf die andere Seite, wo der kleinere Winkel ist.' : `Ist der Winkel spitz oder stumpf? Daran siehst du, welche der zwei Skalen gilt.`],
    schritte: () => [
      wk('Zuerst schätzen', ueber ? 'Ist der gefärbte Winkel kleiner oder grösser als ein gestreckter Winkel (180°)?' : 'Ist der Winkel kleiner oder grösser als ein rechter Winkel (90°)?', ['kleiner', 'grösser'], ueber || klein > 90 ? 'grösser' : 'kleiner', ueber ? 'Denke dir einen Schenkel als gerade Linie verlängert.' : 'Vergleiche mit der gestrichelten Linie.', ueber ? 'Der gefärbte Winkel ist überstumpf.' : klein > 90 ? 'Der Winkel ist stumpf. Gesucht ist also eine Zahl über 90.' : 'Der Winkel ist spitz. Gesucht ist also eine Zahl unter 90.', winkelBild(ueber ? basis : 0, grad, { recht: !ueber, h: 200 })),
      wk('Ablesen', `Das Geodreieck liegt richtig. Der Schenkel zeigt auf zwei Zahlen. Wie gross ist der ${ueber ? 'kleinere' : 'gefärbte'} Winkel?`, paar, `${klein}°`, klein > 90 ? 'Der Winkel ist grösser als ein rechter Winkel.' : 'Der Winkel ist kleiner als ein rechter Winkel.', `Der Winkel misst ${klein}°.`, geo),
      ...(ueber ? [zk('Der Rest', `Der kleinere Winkel misst ${klein}°. Eine ganze Drehung hat 360°. Wie gross ist der gefärbte Winkel?`, 'Winkel in Grad:', grad, `Ziehe ${klein} von 360 ab.`, `360 − ${klein} = ${grad}`, winkelBild(basis, grad, { t: '?', d: `${grad}°`, h: 200 }))] : []),
    ],
  }
})

/* ---------- Namen mit drei Buchstaben ---------- */
const bezeichnen: WErzeuger = (s) => sammle<WRoh>(3600 + s, (z) => {
  const t = eins(z, s === 1 ? ['ABC', 'PQR', 'KLM', 'RST', 'EFG', 'XYZ'] : ['ABCD', 'PQRS', 'KLMN', 'EFGH', 'RSTU'])
  let l: P[], linien: WLinie[]
  const winkel: { bei: string; a: string; c: string; s: P; p: P; q: P }[] = []
  const M = t.includes('M') ? 'Z' : 'M'
  if (s === 1) {
    l = dreieckPunkte(von(z, 35, 85), von(z, 35, 65), von(z, 0, 11) * 30, 340, 230, 38)
    linien = seiten(l)
    l.forEach((p, i) => { const a = (i + 1) % 3, c = (i + 2) % 3; winkel.push({ bei: t[i], a: t[a], c: t[c], s: p, p: l[a], q: l[c] }) })
  } else {
    l = einpassen([[von(z, 0, 25), von(z, 0, 20)], [von(z, 90, 120), von(z, 0, 20)], [von(z, 90, 120), von(z, 75, 95)], [von(z, 0, 25), von(z, 75, 95)]], 340, 270, 36)
    linien = [...seiten(l), { a: l[0], b: l[2] }]
    const mp = schnitt(l[0], richtung(l[0], l[2]), l[1], richtung(l[1], l[3]))
    for (let i = 0; i < 4; i++) {
      const a = (i + 1) % 4, d = (i + 2) % 4, c = (i + 3) % 4
      if (s === 2 && i % 2) winkel.push({ bei: t[i], a: t[a], c: t[c], s: l[i], p: l[a], q: l[c] })
      else winkel.push({ bei: t[i], a: t[a], c: t[d], s: l[i], p: l[a], q: l[d] }, { bei: t[i], a: t[d], c: t[c], s: l[i], p: l[d], q: l[c] })
      if (s === 3) winkel.push({ bei: M, a: t[i], c: t[a], s: mp, p: l[i], q: l[a] })
    }
    if (s === 3) linien.push({ a: l[1], b: l[3] })
    l = s === 3 ? [...l, mp] : l
  }
  const boegen = winkel.map((w) => bogen(w.s, w.p, w.q, { r: w.bei === M ? 26 : 40 }))
  if (boegen.some((b) => b.bis - b.von < 20)) return null
  const i = von(z, 0, winkel.length - 1), w = winkel[i], [a, c] = mische(z, [w.a, w.c]), name = `${a}${w.bei}${c}`
  const punkte = s === 3 ? [...namen(l.slice(0, 4), t), { p: l[4], t: M, w: richtung(l[0], l[2]) + 90 - (richtung(l[0], l[2]) - richtung(l[1], l[3])) / 2 - 90 }] : namen(l, t)
  const figur: WFigur = { b: 340, h: s === 1 ? 230 : 270, alt: `Figur mit den Punkten ${t}`, linien, boegen, punkte }
  /* Der Name von M steht nicht auf einer Linie, sondern in der Mitte eines Felds */
  if (s === 3) { const g = boegen[winkel.findIndex((x) => x.bei === M)]; figur.punkte![4].w = (g.von + g.bis) / 2 }
  const ohne: WFigur = { ...figur, boegen: [] }
  return {
    spiel: { art: 'wTippen', figur, was: 'winkel', ziele: boegen.map((_, k) => k), richtig: [[i]], zuWenig: 'Tippe genau einen Winkel an.', falsch: `Dieser Winkel heisst anders. Der mittlere Buchstabe von ${name} sagt, wo der Winkel liegt.` },
    frage: `Tippe auf den Winkel ${name}.`, weg: `Der mittlere Buchstabe ist der Scheitel: ${w.bei}. Die Schenkel gehen von dort zu ${a} und zu ${c}.`,
    hinweise: ['Drei Buchstaben beschreiben den Winkel. Welcher davon ist wohl der Scheitel?', 'Der Buchstabe in der Mitte ist der Scheitel. Die beiden anderen liegen auf den Schenkeln.', `Fahre mit dem Finger von ${a} zum mittleren Punkt und weiter zu ${c}.`],
    schritte: () => [
      wk('Der Scheitel', `Welcher Punkt ist der Scheitel des Winkels ${name}?`, [...new Set([a, w.bei, c])].sort(), w.bei, 'Schau auf den Buchstaben in der Mitte.', `Der mittlere Buchstabe ist der Scheitel: ${w.bei}.`, { ...ohne, boegen: [{ ...boegen[i], neu: true }] }),
      wk('Die Schenkel', `Der Scheitel ist ${w.bei}. Welche Schenkel hat der Winkel ${name}?`, [`${w.bei}${a} und ${w.bei}${c}`, `${a}${c} und ${w.bei}${a}`, `${a}${c} und ${w.bei}${c}`], `${w.bei}${a} und ${w.bei}${c}`, `Beide Schenkel beginnen bei ${w.bei}.`, `Die Schenkel gehen von ${w.bei} zu ${a} und zu ${c}.`, { ...ohne, linien: [...linien, { a: w.s, b: a === w.a ? w.p : w.q, s: 'bunt', neu: true }, { a: w.s, b: a === w.a ? w.q : w.p, s: 'bunt', neu: true }] }),
    ],
  }
})

/* ---------- Nach Gefühl einstellen ---------- */
const schaetzen: WErzeuger = (s) => sammle<WRoh>(3700 + s, (z, i) => {
  const ziel = s === 1 ? inSchritten(z, 10, 170, 10) : s === 2 ? inSchritten(z, 15, 165, 5) : i % 2 ? inSchritten(z, 200, 330, 10) : inSchritten(z, 25, 155, 10)
  const tol = [12, 10, 9][s - 1], basis = s === 1 ? 0 : inSchritten(z, 0, 345, 15), start = inSchritten(z, 20, 175, 5)
  if (ziel === 90 || ziel === 180 || Math.abs(start - ziel) < 25) return null
  const ref = ziel < 180 ? 90 : 180, d = Math.abs(ziel - ref), mehr = ziel > ref, name = ref === 90 ? 'rechter Winkel' : 'gestreckter Winkel', dat = ref === 90 ? 'einem rechten Winkel' : 'einem gestreckten Winkel'
  const g = winkelBild(basis, ref, { dreh: true, h: 210, d: `${ref}°` })
  return {
    spiel: { art: 'wDrehen', basis, start, ziel, min: ziel - tol, max: ziel + tol, klein: 'Der gesuchte ist grösser.', gross: 'Der gesuchte ist kleiner.', nennen: true, ...(s === 1 ? { hilfe: true } : {}) },
    frage: `Drehe den blauen Schenkel. Stelle nach Gefühl einen Winkel von ${ziel}° ein.`, weg: `Ein ${name} hat ${ref}°. ${ziel}° sind ${d}° ${mehr ? 'mehr' : 'weniger'}.`,
    hinweise: ['Welche Winkel kennst du auswendig? Nimm einen davon zum Vergleichen.', 'Ein rechter Winkel hat 90°, ein gestreckter 180°.', `Stelle dir zuerst ${ref}° vor. Musst du von dort weiter oder zurück?`],
    schritte: () => [
      wk('Der Vergleich', `Ist ein Winkel von ${ziel}° kleiner oder grösser als ein ${name}?`, ['kleiner', 'grösser'], mehr ? 'grösser' : 'kleiner', `Ein ${name} hat ${ref}°.`, `Ein ${name} hat ${ref}°. Der gesuchte ist ${mehr ? 'grösser' : 'kleiner'}.`, g),
      zk('Der Unterschied', `Wie viele Grad liegen zwischen ${ziel}° und ${dat}?`, 'Unterschied in Grad:', d, `Ein ${name} hat ${ref}°. Ziehe die kleinere Zahl von der grösseren ab.`, `${Math.max(ziel, ref)} − ${Math.min(ziel, ref)} = ${d}`, winkelBild(basis, ziel, { dreh: true, h: 210, d: `${ziel}°` })),
    ],
  }
})

/* ---------- Uhr ---------- */
const U = { b: 240, h: 240 }
const uhr: WErzeuger = (s) => sammle<WRoh>(3800 + s, (z, i) => {
  const art = i % 3, m: P = [120, 120]
  const roh = (figur: WFigur, frage: string, name: string, wert: number, weg: string, h: [string, string, string], schritte: WRoh['schritte'], fehler: { wert: number; text: string }[] = []): WRoh => ({ spiel: { art: 'wZahlen', figur, felder: [{ name, wert, fehler: fehler.filter((f) => f.wert !== wert), tipp: 'Zähle die Schritte von Zahl zu Zahl noch einmal.' }] }, frage, weg, hinweise: h, schritte })
  const schrittKarte = zk('Ein Schritt', 'Rund um die Uhr sind es 360° und 12 gleiche Schritte. Wie viele Grad hat ein Schritt von einer Zahl zur nächsten?', 'Grad:', 30, 'Teile 360 durch 12.', '360 : 12 = 30', { ...U, alt: 'Uhr mit einem Schritt', uhr: { h: 0, m: 0, ohneStunde: true }, boegen: [{ x: 120, y: 120, von: 60, bis: 90, r: 70, d: '30°', neu: true }] })
  if (s === 1 ? art < 2 : s === 2 && art === 0) {
    /* Winkel zwischen den Zeigern zur vollen Stunde, oder der Minutenzeiger wandert von Zahl zu Zahl */
    if (art === 0) {
      const h = von(z, 1, 11), n = Math.min(h, 12 - h)
      const b = h <= 6 ? { von: 90 - 30 * h, bis: 90 } : { von: 90, bis: 90 + 30 * n }
      return roh({ ...U, alt: `Uhr: ${h} Uhr`, uhr: { h, m: 0 }, boegen: [{ x: 120, y: 120, ...b, r: 40 }] }, `Es ist ${h} Uhr. Wie gross ist der gefärbte Winkel zwischen den Zeigern?`, 'Winkel', 30 * n, `Zwischen den Zeigern ${n === 1 ? 'liegt 1 Schritt' : `liegen ${n} Schritte`}: ${n} ⋅ 30° = ${30 * n}°.`,
        ['Wie viele Schritte von Zahl zu Zahl liegen zwischen den Zeigern?', 'Die ganze Uhr hat 360° und 12 Schritte. Ein Schritt hat also 30°.', 'Zähle die Schritte im gefärbten Winkel und rechne mal 30.'],
        () => [schrittKarte, zk('Schritte zählen', `Es ist ${h} Uhr. Wie viele Schritte liegen im gefärbten Winkel?`, 'Schritte:', n, 'Zähle von der 12 zum orangen Zeiger, auf dem kürzeren Weg.', `Es ${n === 1 ? 'ist 1 Schritt' : `sind ${n} Schritte`} zu je 30°.`, { ...U, alt: 'Uhr', uhr: { h, m: 0 }, boegen: [{ x: 120, y: 120, ...b, r: 40 }] })], [{ wert: 6 * n, text: 'Ein Schritt von Zahl zu Zahl hat mehr als 6 Grad.' }, { wert: 5 * n, text: 'Das sind Minuten. Gefragt sind Grad.' }, { wert: 360 - 30 * n, text: 'Das ist der andere Winkel. Gefragt ist der gefärbte.' }])
    }
    const a = von(z, 0, 11), n = von(z, 1, 8), e = (a + n) % 12, [ta, te] = [a || 12, e || 12]
    const f: WFigur = { ...U, alt: 'Uhr mit Minutenzeiger', uhr: { h: 0, m: a * 5, ohneStunde: true } }
    return roh(f, `Der Minutenzeiger wandert von der ${ta} zur ${te}. Um wie viele Grad dreht er sich?`, 'Drehung', 30 * n, `Von der ${ta} zur ${te} ${n === 1 ? 'ist es 1 Schritt' : `sind es ${n} Schritte`}: ${n} ⋅ 30° = ${30 * n}°.`,
      ['Wie viele Zahlen weiter steht der Zeiger am Schluss?', 'Die ganze Uhr hat 360° und 12 Schritte. Ein Schritt hat also 30°.', 'Zähle die Schritte im Uhrzeigersinn und rechne mal 30.'],
      () => [schrittKarte, zk('Schritte zählen', `Wie viele Schritte sind es im Uhrzeigersinn von der ${ta} zur ${te}?`, 'Schritte:', n, `Beginne bei der ${ta}. Der erste Schritt endet bei der ${(a + 1) % 12 || 12}.`, `Es ${n === 1 ? 'ist 1 Schritt' : `sind ${n} Schritte`} zu je 30°.`, { ...f, boegen: [{ x: m[0], y: m[1], von: 90 - 30 * (a + n), bis: 90 - 30 * a, r: 44, neu: true }] })], [{ wert: 5 * n, text: 'Das sind die Minuten. Gefragt sind Grad.' }, { wert: 30 * (n + 1), text: 'Zähle die Schritte, nicht die Zahlen. Die Startzahl zählt nicht mit.' }])
  }
  if (s < 3) {
    const n = von(z, 1, 11) * 5, st = von(z, 0, 11) * 5, w = 6 * n
    const f: WFigur = { ...U, alt: 'Uhr mit Minutenzeiger', uhr: { h: 0, m: st, ohneStunde: true } }
    return roh(f, `Um wie viele Grad dreht sich der Minutenzeiger in ${n} Minuten?`, 'Drehung', w, `${n} Minuten sind ${n / 5} ${n === 5 ? 'Schritt' : 'Schritte'} von Zahl zu Zahl: ${n / 5} ⋅ 30° = ${w}°.`,
      ['Wie viele Zahlen weit kommt der Zeiger in dieser Zeit?', 'In 5 Minuten geht der Zeiger eine Zahl weiter. Das sind 30°.', 'Teile die Minuten durch 5. So viele Schritte sind es.'],
      () => [schrittKarte, zk('Minuten in Schritte', `Ein Schritt von Zahl zu Zahl dauert 5 Minuten. Wie viele Schritte sind ${n} Minuten?`, 'Schritte:', n / 5, `Teile ${n} durch 5.`, `${n} : 5 = ${n / 5}`, { ...f, boegen: [{ x: m[0], y: m[1], von: 90 - 6 * (st + n), bis: 90 - 6 * st, r: 44, neu: true }] })], [{ wert: n, text: 'Das sind die Minuten. Gefragt sind Grad.' }, { wert: 30 * n, text: '30° sind es pro 5 Minuten, nicht pro Minute.' }])
  }
  if (art === 0) {
    const h = von(z, 1, 12), st = (h % 12) * 30 + 15, d = Math.abs(180 - st), w = Math.min(d, 360 - d), b = st < 180 ? { von: 270, bis: 450 - st } : { von: 450 - st, bis: 270 }
    if (w < 15 || !d) return null
    const zahlen = Math.floor(w / 30)
    return roh({ ...U, alt: `Uhr: halb ${(h % 12) + 1}`, uhr: { h, m: 30 }, boegen: [{ x: 120, y: 120, ...b, r: 40 }] }, `Es ist ${h}.30 Uhr. Wie gross ist der gefärbte Winkel zwischen den Zeigern?`, 'Winkel', w, zahlen ? `Es sind ${zahlen === 1 ? '1 ganzer Schritt' : `${zahlen} ganze Schritte`} und ein halber: ${zahlen * 30}° + 15° = ${w}°.` : 'Es ist nur ein halber Schritt: 30° : 2 = 15°.',
      ['Steht der Stundenzeiger genau auf einer Zahl?', 'Von Zahl zu Zahl sind es 30°. Um halb steht der Stundenzeiger genau zwischen zwei Zahlen.', 'Zähle zuerst die ganzen Schritte ab der 6. Dann kommt noch ein halber dazu.'],
      () => [zk('Der halbe Schritt', `Von Zahl zu Zahl sind es 30°. Um ${h}.30 Uhr steht der Stundenzeiger zwischen der ${h} und der ${(h % 12) + 1}. Wie viele Grad hat ein halber Schritt?`, 'Grad:', 15, 'Teile 30 durch 2.', '30 : 2 = 15', { ...U, alt: 'Uhr', uhr: { h, m: 30 } }), zk('Ganze Schritte', 'Wie viele ganze Schritte liegen zwischen den Zeigern?', 'Ganze Schritte:', zahlen, 'Zähle von der 6 aus in Richtung des orangen Zeigers, ohne den halben Schritt.', `Es ${zahlen === 1 ? 'ist 1 ganzer Schritt' : `sind ${zahlen} ganze Schritte`} und ein halber.`, { ...U, alt: 'Uhr', uhr: { h, m: 30 }, boegen: [{ x: 120, y: 120, ...b, r: 40 }] })], [{ wert: w - 15, text: 'Um halb steht der Stundenzeiger nicht auf einer Zahl, sondern dazwischen.' }, { wert: w + 15, text: 'Um halb steht der Stundenzeiger nicht auf einer Zahl, sondern dazwischen.' }])
  }
  const minute = art === 1, n = minute ? von(z, 1, 58) : inSchritten(z, 10, 230, 10), st = minute ? 0 : von(z, 1, 12)
  if (minute && n % 5 === 0) return null
  const w = minute ? 6 * n : n / 2, wer = minute ? 'Minutenzeiger' : 'Stundenzeiger'
  const std = Math.floor(n / 60), rest = n % 60, zeit = minute || n < 60 ? `${n === 1 ? 'einer Minute' : `${n} Minuten`}` : `${std} ${std === 1 ? 'Stunde' : 'Stunden'}${rest ? ` und ${rest} Minuten` : ''}`
  const f: WFigur = { ...U, alt: `Uhr mit ${wer}`, uhr: { h: st, m: 0, ...(minute ? { ohneStunde: true } : { ohneMinute: true }) } }
  return roh(f, `Um wie viele Grad dreht sich der ${wer} in ${zeit}?`, 'Drehung', w, minute ? `In 60 Minuten sind es 360°, in 1 Minute 6°: ${n} ⋅ 6° = ${w}°.` : `In 60 Minuten sind es 30°, in 10 Minuten 5°: ${n / 10} ⋅ 5° = ${w}°.`,
    [`Wie lange braucht der ${wer} für eine ganze Runde?`, minute ? 'Der Minutenzeiger dreht sich in 60 Minuten um 360°.' : 'Der Stundenzeiger geht in einer Stunde eine Zahl weiter. Das sind 30°.', minute ? 'Rechne zuerst aus, wie viele Grad es in 1 Minute sind.' : 'Rechne zuerst aus, wie viele Grad es in 10 Minuten sind.'],
    () => [minute ? zk('Eine Minute', 'Der Minutenzeiger dreht sich in 60 Minuten um 360°. Wie viele Grad sind es in 1 Minute?', 'Grad:', 6, 'Teile 360 durch 60.', '360 : 60 = 6', { ...f, boegen: [{ x: 120, y: 120, von: 84, bis: 90, r: 80, neu: true }] }) : zk('Zehn Minuten', 'Der Stundenzeiger dreht sich in 60 Minuten um 30°. Wie viele Grad sind es in 10 Minuten?', 'Grad:', 5, '10 Minuten sind ein Sechstel von 60 Minuten. Teile 30 durch 6.', '30 : 6 = 5', f),
      ...(minute ? [] : [zk('Wie oft 10 Minuten?', `Wie oft stecken 10 Minuten in ${zeit}?`, 'Anzahl:', n / 10, n >= 60 ? 'Eine Stunde sind 6-mal 10 Minuten.' : `Teile ${n} durch 10.`, `${n} : 10 = ${n / 10}`, { ...f, boegen: [{ x: 120, y: 120, von: 90 - 30 * st - w, bis: 90 - 30 * st, r: 60, neu: true }] })])], [{ wert: n, text: 'Das sind die Minuten. Gefragt sind Grad.' }, ...(minute ? [] : [{ wert: 6 * n, text: 'So weit dreht sich der Minutenzeiger. Der Stundenzeiger ist viel langsamer.' }])])
})

export const WINKEL2 = { 'winkel2-messen': messen, 'winkel2-bezeichnen': bezeichnen, 'winkel2-schaetzen': schaetzen, 'winkel2-uhr': uhr }
