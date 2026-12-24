/* 2. Sek, Lektion 1 «Folgen darstellen», Schritt 3 (mittel und schwer): Vorwärts und rückwärts.
   Vorwärts wird aus der Figurnummer mit dem Term die Anzahl Plättchen. Rückwärts nimmt man zuerst das Startstück weg und teilt dann. Geht es nicht auf, gibt es keine solche Figur. */
import { hash, zufall } from './plaettchen'
import type { KontrollAufgabe } from './lernenL1'
import type { Springen, SprungAufgabe } from './lernenSek2L1Sprung'
import { bis, NAMEN, ohne, reihe, tabWert, termVon, VON, ZUWACHS, type Bauplan, type Niveau, type RennBild, type TabReihe, type VorratBild, type WegBild, type Zufall } from './lernenSek2Basis'

const fallen = (richtig: number, l: [number, string][]): Record<number, string> => Object.fromEntries(l.filter(([z]) => z !== richtig && Number.isInteger(z)).reverse())
const START_DABEI = 'Das Startstück ist noch dabei. Nimm es zuerst weg.'
const passt = (R: TabReihe, w: number) => w > R.s && (w - R.s) % R.k === 0
const hin = (R: TabReihe): [string, string] => [`⋅ ${R.k}`, `+ ${R.s}`]
const rueck = (R: TabReihe): [string, string] => [`÷ ${R.k}`, `− ${R.s}`]
const weg = (R: TabReihe, werte: WegBild['werte'], mehr: Partial<WegBild> = {}): WegBild => ({ art: 'weg', term: termVon(R), werte, hin: hin(R), ...mehr })
const gehoert = (R: TabReihe) => `Der Term ${termVon(R)} gehört zu einer Reihe aus Plättchen.`
/** So gross sind die Figurnummern */
const figur = (r: Zufall, n: Niveau, meide: number[] = []) => r.wahl(ohne(bis(n === 'schwer' ? 40 : 20).slice(n === 'schwer' ? 17 : 7), meide))
/** Reihe, bei der die Vielfachen des Zuwachses nicht vorkommen: Wer das Startstück vergisst, liegt falsch */
function schraeg(r: Zufall, n: Niveau, meide: number[] = []) { let R = reihe(r, n, [2, ...meide]); while (R.s % R.k === 0) R = reihe(r, n, [2, ...meide]); return R }

const welcheFigur = (R: TabReihe, F: number, bild: WegBild, text: string, rede?: string): SprungAufgabe => {
  const w = tabWert(R, F), mitte = w - R.s
  return { art: 'zahl', bild, geloest: weg(R, [F, mitte, w], { rueck: rueck(R) }), rede, text, vor: 'Das ist Figur ', nach: '.', richtig: F,
    fallen: fallen(F, [[mitte, `Das ist erst der Zwischenschritt. Rechne noch ÷ ${R.k}.`], [w / R.k, START_DABEI], [Math.floor(w / R.k), START_DABEI], [(w + R.s) / R.k, 'Rückwärts nimmst du das Startstück weg, du zählst es nicht dazu.'], [w - R.k, 'Rückwärts wird aus ⋅ ein ÷, nicht ein −.']]),
    tipp: 'Geh den Weg zurück: Nimm zuerst das Startstück weg und teile dann durch den Zuwachs.', hinweise: ['Welcher Rechenschritt kam vorwärts zuletzt? Den machst du zuerst rückgängig.', 'Nimm das Startstück weg. Teile dann durch den Zuwachs.'],
    danach: `${w} − ${R.s} = ${mitte} und ${mitte} ÷ ${R.k} = ${F}. Figur ${F} hat ${w} Plättchen.` }
}

/* ═══════ Station 1: Hin und zurück (gleicher Term wie die Theorie) ═══════ */
function hinUndZurueck(r: Zufall, niveau: Niveau): Springen {
  const R = reihe(r, niveau), { s, k } = R, F = figur(r, niveau), w = tabWert(R, F), G = figur(r, niveau, [F]), g = tabWert(R, G), gm = g - s
  const R2 = reihe(r, niveau, [k]), H = figur(r, niveau, [F, G])
  const aufgaben: SprungAufgabe[] = [
    { art: 'schritte', reihe: R, richtung: 'hin', karten: r.mischen([...hin(R), `⋅ ${s}`, `+ ${k}`]), richtig: hin(R), bild: weg(R, [undefined, undefined, undefined], { hin: [undefined, undefined] }), text: 'Lege die zwei Rechenschritte für den Hinweg.',
      verkehrt: 'Beide Karten sind richtig, aber die Reihenfolge nicht. Rechne ⋅ vor +.', tipp: 'Schau im Term, welche Zahl direkt vor dem n steht.', hinweise: ['Was macht der Term zuerst mit der Figurnummer n?', 'Die Zahl vor dem n gehört zu ⋅. Die Zahl nach dem + ist das Startstück.'], danach: `Vorwärts rechnest du zuerst ⋅ ${k}, dann + ${s}.` },
    { art: 'zahl', bild: weg(R, [F, undefined, '?']), geloest: weg(R, [F, F * k, w]), text: `Schicke Figur ${F} auf den Weg. Wie viele Plättchen hat sie?`, vor: `Figur ${F} hat `, nach: ' Plättchen.', richtig: w, fallen: fallen(w, [[F * k, 'Das ist erst der Zwischenschritt. Das Startstück fehlt noch.'], [(F + s) * k, 'Rechne zuerst ⋅ und erst danach +.'], [F + k + s, `Die ${k} vor dem n heisst ⋅ ${k}, nicht + ${k}.`]]), tipp: `Rechne zuerst ${F} ⋅ ${k}. Zähle dann das Startstück dazu.`, hinweise: ['Welcher Schritt kommt auf dem Hinweg zuerst?', 'Rechne zuerst ⋅, dann +.'], danach: `${F} ⋅ ${k} = ${F * k} und ${F * k} + ${s} = ${w}. Figur ${F} hat ${w} Plättchen.` },
    { art: 'schritte', reihe: R, richtung: 'rueck', karten: r.mischen([...hin(R), ...rueck(R)]), richtig: [`− ${s}`, `÷ ${k}`], bild: weg(R, ['?', undefined, g], { rueck: [undefined, undefined] }), rede: `Jetzt ist die Anzahl bekannt: Eine Figur hat ${g} Plättchen. Gesucht ist ihre Nummer.`, text: 'Lege die zwei Rechenschritte für den Rückweg.',
      verkehrt: START_DABEI, tipp: 'Auf dem Rückweg machst du jeden Schritt rückgängig. Welches Zeichen macht + rückgängig, welches ⋅?', hinweise: ['Welcher Schritt kam vorwärts zuletzt?', 'Den letzten Schritt machst du zuerst rückgängig. Aus + wird −, aus ⋅ wird ÷.'], danach: `Rückwärts rechnest du zuerst − ${s}, dann ÷ ${k}.` },
    ...(niveau === 'mittel' ? [{ art: 'zahl' as const, bild: weg(R, ['?', undefined, g], { rueck: rueck(R) }), geloest: weg(R, ['?', gm, g], { rueck: rueck(R) }), rede: `Eine Figur hat ${g} Plättchen. Gesucht ist ihre Nummer.`, text: `Geh den ersten Schritt zurück. Wie viel bleibt von ${g}?`, vor: 'Es bleiben ', nach: ' Plättchen.', richtig: gm, fallen: fallen(gm, [[g + s, 'Rückwärts nimmst du das Startstück weg, du zählst es nicht dazu.'], [G, 'Das sind schon beide Schritte. Schreibe nur das Ergebnis nach dem ersten.']]), tipp: 'Nimm nur das Startstück weg.', hinweise: ['Welche Zahl im Term ist das Startstück?', 'Das Startstück steht im Term nach dem +. Nimm es weg.'], danach: `${g} − ${s} = ${gm}.` }] : []),
    welcheFigur(R, G, weg(R, ['?', niveau === 'mittel' ? gm : undefined, g], { rueck: rueck(R) }), `Welche Figur hat ${g} Plättchen?`, `Eine Figur hat ${g} Plättchen. Gesucht ist ihre Nummer.`),
    welcheFigur(R2, H, weg(R2, ['?', undefined, tabWert(R2, H)]), `Welche Figur hat ${tabWert(R2, H)} Plättchen?`, `Das ist eine andere Reihe mit dem Term ${termVon(R2)}. Der Rückweg steht nicht mehr da.`),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild: weg(R, [G, gm, g], { rueck: rueck(R) }), rede: `Hier siehst du noch einmal den Term ${termVon(R)} mit beiden Wegen.`, text: `Warum rechnest du rückwärts zuerst − ${s} und erst danach ÷ ${k}? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: `Vorwärts kam + ${s} zuletzt dazu. Darum mache ich es rückwärts zuerst rückgängig.` }] : []),
  ]
  return { aufgaben, bildText: 'Drei Felder: Figur, Zwischenschritt und Plättchen, dazwischen Rechenschritte', rede: `${gehoert(R)} Links steht die Figurnummer, rechts die Anzahl Plättchen. Dazwischen liegen zwei Rechenschritte.`, lob: 'Merke dir: Rückwärts zuerst das Startstück wegnehmen, dann teilen.' }
}

/* ═══════ Station 2: Gibt es diese Figur? ═══════ */
/** Zahlen, die in der Reihe vorkommen (ja) oder nicht (nein). Vielfache des Zuwachses sind dabei: Dort stolpert, wer das Startstück vergisst */
function zahlen(r: Zufall, niveau: Niveau, R: TabReihe, ja: number, nein: number, meide: number[] = []) {
  const [a, b] = niveau === 'schwer' ? [40, 150] : [20, 80], alle = bis(b).filter((x) => x >= a && !meide.includes(x))
  const gibt = r.mischen(alle.filter((x) => passt(R, x))).slice(0, ja), fallen = r.mischen(alle.filter((x) => x % R.k === 0)).slice(0, Math.ceil(nein / 2))
  return { gibt, nicht: [...fallen, ...r.mischen(alle.filter((x) => !passt(R, x) && x % R.k !== 0)).slice(0, nein - fallen.length)] }
}
function gibtEs(r: Zufall, niveau: Niveau): Springen {
  const R = schraeg(r, niveau), { s, k } = R, X = zahlen(r, niveau, R, 1, 1).nicht[0], hilfe = niveau === 'mittel'
  const nur: Partial<WegBild> = hilfe ? { rueck: rueck(R) } : {}, leer = weg(R, [undefined, undefined, undefined], nur), gross = niveau === 'schwer' ? 3 : 2
  const z = zahlen(r, niveau, R, gross, gross, [X]), karten = r.mischen([...z.gibt, ...z.nicht]), F = (z.gibt[0] - s) / k
  const R2 = schraeg(r, niveau, [k]), y = zahlen(r, niveau, R2, 1, 3), wahl2 = r.mischen([...y.gibt, ...y.nicht]), b2 = weg(R2, [undefined, undefined, undefined])
  const start = zahlen(r, niveau, R2, 1, 1, wahl2).nicht[0], naechste = start + bis(R2.k).find((d) => passt(R2, start + d))!
  const antworten = r.mischen([[`Nein, ${X - s} ist nicht durch ${k} teilbar.`, ''], [`Ja, Figur ${X / k}.`, START_DABEI], [`Ja, Figur ${Math.floor((X - s) / k)}.`, 'Mache die Probe: Schicke diese Figur vorwärts durch den Term.'], [`Nein, ${X + s} ist nicht durch ${k} teilbar.`, 'Rückwärts nimmst du das Startstück weg, du zählst es nicht dazu.']])
  const aufgaben: SprungAufgabe[] = [
    { art: 'wahl', bild: weg(R, ['?', undefined, X], nur), geloest: weg(R, [undefined, X - s, X], { rueck: rueck(R) }), text: `Gibt es eine Figur mit ${X} Plättchen?`, antworten: antworten.map((a) => a[0]), richtig: antworten.findIndex((a) => !a[1]), tipps: antworten.map((a) => a[1]), tipp: '', hinweise: ['Wie kommst du von der Anzahl Plättchen zurück zur Figurnummer?', 'Nimm zuerst das Startstück weg. Schau dann, ob es beim Teilen aufgeht.'], danach: `${X} − ${s} = ${X - s}. Das ist nicht durch ${k} teilbar, also gibt es diese Figur nicht.` },
    { art: 'koerbe', reihe: R, bild: leer, zahlen: karten, richtig: karten.map((x) => passt(R, x)), rede: `Zum Term ${termVon(R)} liegen ${karten.length} Zahlen bereit. Nicht zu jeder gibt es eine Figur.`, text: 'Lege jede Zahl in das richtige Feld: Gibt es eine Figur mit so vielen Plättchen?', tipp: 'Nimm bei jeder Zahl zuerst das Startstück weg und teile dann.', hinweise: ['Wann kommt beim Rückweg eine ganze Figurnummer heraus?', 'Nimm bei jeder Zahl das Startstück weg. Geht das Teilen durch den Zuwachs auf, gibt es die Figur.'], danach: `Diese Zahlen gibt es: ${[...z.gibt].sort((a, b) => a - b).join(', ')}.` },
    welcheFigur(R, F, weg(R, ['?', undefined, z.gibt[0]], nur), `Eine Figur mit ${z.gibt[0]} Plättchen gibt es. Welche ist es?`, `Hier siehst du wieder den Term ${termVon(R)}.`),
    { art: 'wahl', bild: b2, geloest: weg(R2, [(y.gibt[0] - R2.s) / R2.k, y.gibt[0] - R2.s, y.gibt[0]], { rueck: rueck(R2) }), rede: `Das ist eine andere Reihe mit dem Term ${termVon(R2)}.`, text: 'Zu welcher Anzahl Plättchen gibt es eine Figur?', antworten: wahl2.map(String), richtig: wahl2.indexOf(y.gibt[0]), tipps: wahl2.map((x) => (passt(R2, x) ? '' : x % R2.k === 0 ? START_DABEI : 'Bei dieser Zahl geht das Teilen nicht auf.')), tipp: '', hinweise: ['Was nimmst du bei jeder Zahl zuerst weg?', 'Nimm das Startstück weg. Suche dann die Zahl, bei der das Teilen durch den Zuwachs aufgeht.'], danach: `${y.gibt[0]} − ${R2.s} = ${y.gibt[0] - R2.s}, und ${y.gibt[0] - R2.s} ÷ ${R2.k} = ${(y.gibt[0] - R2.s) / R2.k}. Das ist Figur ${(y.gibt[0] - R2.s) / R2.k}.` },
    ...(niveau === 'schwer' ? [{ art: 'zahl' as const, bild: b2, rede: `Der Term ist immer noch ${termVon(R2)}.`, text: `Eine Figur mit ${start} Plättchen gibt es nicht. Wie viele Plättchen hat die nächstgrössere Figur, die es gibt?`, vor: 'Sie hat ', nach: ' Plättchen.', richtig: naechste, fallen: fallen(naechste, [[naechste - R2.k, `Diese Figur gibt es, sie hat aber weniger als ${start} Plättchen.`], [(naechste - R2.s) / R2.k, 'Das ist die Figurnummer. Gefragt ist die Anzahl Plättchen.'], [naechste + R2.k, 'Diese Figur gibt es, aber es gibt noch eine kleinere, die passt.'], [start + R2.k, 'Der Zuwachs hilft nur, wenn du bei einer Figur startest, die es gibt.']]), tipp: 'Suche zuerst eine Figur, die es gibt. Zähle dann mit dem Zuwachs weiter.', hinweise: ['Zwischen welchen zwei Figuren liegt diese Anzahl?', 'Nimm das Startstück weg und teile. Nimm dann die nächste ganze Figurnummer.'], danach: `Figur ${(naechste - R2.s) / R2.k} hat ${naechste} Plättchen. Die Figur davor hat nur ${naechste - R2.k}.` }] : []),
  ]
  return { aufgaben, bildText: 'Der Weg von der Figur zu den Plättchen und zurück', rede: `${gehoert(R)} Nicht zu jeder Anzahl Plättchen gibt es eine Figur.`, lob: 'Merke dir: Geht es beim Teilen nicht auf, gibt es keine solche Figur.' }
}

/* ═══════ Station 3: Der Vorrat ═══════ */
function vorratZahl(r: Zufall, niveau: Niveau, meide: number[] = []) {
  for (;;) {
    const R = reihe(r, niveau, [2, ...meide]), V = r.int(...(niveau === 'schwer' ? [70, 100] : [40, 75]) as [number, number]), F = Math.floor((V - R.s) / R.k), rest = V - tabWert(R, F)
    if (rest > 0 && rest * 2 !== R.k && F >= 5 && F <= 25) return { R, V, F, rest, w: tabWert(R, F) }
  }
}
function vorrat(r: Zufall, niveau: Niveau): Springen {
  const x = vorratZahl(r, niveau), y = vorratZahl(r, niveau, [x.R.k])
  const b = (q: typeof x, figur?: number): VorratBild => ({ art: 'vorrat', vorrat: q.V, reihe: q.R, figur })
  const restA = (q: typeof x, bild: VorratBild): SprungAufgabe => ({ art: 'zahl', bild, geloest: b(q, q.F), text: `Du legst Figur ${q.F}. Wie viele Plättchen bleiben übrig?`, vor: 'Es bleiben ', nach: ' Plättchen übrig.', richtig: q.rest, fallen: fallen(q.rest, [[q.w, `So viele Plättchen brauchst du für Figur ${q.F}. Wie viele bleiben von ${q.V}?`], [q.rest + q.R.s, 'Das Startstück gehört auch zur Figur.'], [q.R.k - q.rest, 'So viele fehlen dir für die nächste Figur. Gefragt ist, was übrig bleibt.']]), tipp: `Berechne, wie viele Plättchen Figur ${q.F} braucht. Vergleiche mit ${q.V}.`, hinweise: ['Wie viele Plättchen braucht diese Figur?', 'Setze die Figurnummer in den Term ein. Nimm das Ergebnis vom Vorrat weg.'], danach: `Figur ${q.F} braucht ${q.w} Plättchen. ${q.V} − ${q.w} = ${q.rest}.` })
  const fehlt = x.R.k - x.rest
  const aufgaben: SprungAufgabe[] = [
    { art: 'regler', bis: x.F + 4, ziel: x.F, bild: b(x, 1), geloest: b(x, x.F), text: `Stelle die grösste Figur ein, die du mit ${x.V} Plättchen legen kannst.`, zuKlein: 'Dafür reichen die Plättchen. Es geht aber noch eine grössere Figur.', zuGross: 'Für diese Figur hast du zu wenig Plättchen.', tipp: '', hinweise: ['Wie viele Plättchen bleiben noch übrig, wenn du die Figur grösser machst?', 'Die grösste Figur ist die letzte, für die der Vorrat noch reicht.'], danach: `Figur ${x.F} ist die grösste. Sie braucht ${x.w} Plättchen.` },
    restA(x, b(x, x.F)),
    { art: 'zahl', bild: b(x, x.F), text: `Wie viele Plättchen fehlen dir für Figur ${x.F + 1}?`, vor: 'Es fehlen ', nach: ' Plättchen.', richtig: fehlt, fallen: fallen(fehlt, [[x.R.k, 'So viele kommen dazu. Einige davon hast du aber schon übrig.'], [x.rest, 'So viele hast du übrig. Gefragt ist, was noch fehlt.']]), tipp: 'Vergleiche den Zuwachs mit den Plättchen, die übrig sind.', hinweise: ['Wie viele Plättchen kommen bei der nächsten Figur dazu?', 'Nimm vom Zuwachs weg, was du schon übrig hast.'], danach: `Für Figur ${x.F + 1} brauchst du ${x.R.k} mehr. ${x.R.k} − ${x.rest} = ${fehlt}.` },
    { art: 'zahl', bild: b(y), geloest: b(y, y.F), rede: `Neuer Vorrat, neuer Term: Du hast ${y.V} Plättchen und den Term ${termVon(y.R)}.`, text: 'Welches ist die grösste Figur, die du legen kannst? Rechne sie aus.', vor: 'Das ist Figur ', nach: '.', richtig: y.F, fallen: fallen(y.F, [[y.F + 1, 'Für diese Figur hast du zu wenig Plättchen.'], [Math.floor(y.V / y.R.k), START_DABEI], [y.F - 1, 'Dafür reichen die Plättchen. Es geht aber noch eine grössere Figur.']]), tipp: 'Nimm zuerst das Startstück weg. Wie oft passt der Zuwachs in den Rest?', hinweise: ['Welcher Teil liegt bei jeder Figur schon am Anfang da?', 'Nimm das Startstück vom Vorrat weg. Schau, wie oft der Zuwachs ganz hineinpasst.'], danach: `${y.V} − ${y.R.s} = ${y.V - y.R.s}. Der Zuwachs ${y.R.k} hat darin ${y.F}-mal Platz, also ist es Figur ${y.F}.` },
    restA(y, b(y, niveau === 'mittel' ? y.F : undefined)),
  ]
  return { aufgaben, bildText: `Ein Feld mit ${x.V} Plättchen`, rede: `Du hast einen Vorrat von ${x.V} Plättchen. Damit legst du eine Figur aus der Reihe mit dem Term ${termVon(x.R)}.`, lob: 'Merke dir: Geht es nicht auf, nimmst du die Figur davor. Der Rest bleibt übrig.' }
}

/* ═══════ Station 4: Das Wettrennen ═══════ */
/** A startet mit mehr, B wächst schneller. Bei Figur m sind beide gleich */
function rennen(r: Zufall, niveau: Niveau, meide: number[] = []) {
  const schwer = niveau === 'schwer', d = schwer ? r.int(2, 3) : r.int(1, 2), m = r.wahl(ohne(bis(schwer ? 12 : 8).slice(schwer ? 5 : 3), [d, ...meide])), k = r.int(2, schwer ? 6 : 5), s = r.wahl(ohne(bis(9), [k, k + d]))
  const a = { k, s: s + d * m }, b = { k: k + d, s }
  return { a, b, m, d, vor: d * m }
}
const GRUENDE = ['B hat den grösseren Zuwachs.', 'B hat das grössere Startstück.', 'B hat bei Figur 1 mehr Plättchen.', 'A wächst bei jeder Figur weniger als bei der Figur davor.']
function wettrennen(r: Zufall, niveau: Niveau): Springen {
  const x = rennen(r, niveau), y = rennen(r, niveau, [x.m]), ende = x.m + r.int(3, 4), g = r.mischen(GRUENDE), [n0] = r.mischen(NAMEN)
  const b = (q: typeof x, figur?: number, bisF = q.m + 1): RennBild => ({ art: 'rennen', a: q.a, b: q.b, max: tabWert(q.b, bisF), figur })
  const neu = `Ein neues Wettrennen: Reihe A hat den Term ${termVon(y.a)}, Reihe B den Term ${termVon(y.b)}.`
  const aufgaben: SprungAufgabe[] = [
    { art: 'regler', bis: ende, ziel: x.m, bild: b(x, 1, ende), geloest: b(x, x.m, ende), text: 'Schiebe den Regler. Bei welcher Figur haben beide Reihen gleich viele Plättchen?', zuKlein: 'Hier liegt A noch vorne. Schiebe weiter.', zuGross: 'Hier hat B schon überholt. Schiebe zurück.', tipp: '', hinweise: ['Welche Reihe liegt am Anfang vorne?', 'Schiebe, bis beide Balken gleich lang sind.'], danach: `Bei Figur ${x.m} haben beide ${tabWert(x.a, x.m)} Plättchen.` },
    { art: 'zahl', bild: b(x, x.m, ende), geloest: b(x, x.m + 1, ende), text: 'Ab welcher Figur hat B mehr Plättchen als A?', vor: 'B hat mehr ab Figur ', nach: '.', richtig: x.m + 1, fallen: fallen(x.m + 1, [[x.m, 'Bei dieser Figur sind beide noch gleich.'], [1, 'Bei Figur 1 liegt A vorne.']]), tipp: 'Schau, was gleich nach der Figur passiert, bei der beide gleich sind.', hinweise: ['Welche Reihe wächst schneller?', 'Beide sind bei einer Figur gleich. Was passiert beim nächsten Sprung?'], danach: `Ab Figur ${x.m + 1} hat B mehr: ${tabWert(x.b, x.m + 1)} statt ${tabWert(x.a, x.m + 1)} Plättchen.` },
    { art: 'wahl', bild: b(x, 1, ende), text: 'A liegt am Anfang vorne. Warum holt B trotzdem auf?', antworten: g, richtig: g.indexOf(GRUENDE[0]), tipps: g.map((t) => (t === GRUENDE[0] ? '' : t === GRUENDE[1] ? 'Vergleiche die Zahlen nach dem + in den zwei Termen.' : t === GRUENDE[2] ? 'Lies im Bild ab, wie viele Plättchen beide bei Figur 1 haben.' : 'A wächst gleichmässig: Es kommen immer gleich viele dazu.')), tipp: '', hinweise: ['Welche Zahl im Term sagt, wie schnell eine Reihe wächst?', 'Vergleiche in den zwei Termen die Zahlen vor dem n.'], danach: `Bei B kommen immer ${x.b.k} dazu, bei A nur ${x.a.k}.` },
    ...(niveau === 'mittel' ? [
      { art: 'zahl' as const, bild: b(y), rede: neu, text: 'Wie viel grösser ist das Startstück von A als das von B?', vor: 'Es ist um ', nach: ' grösser.', richtig: y.vor, fallen: fallen(y.vor, [[y.a.s, 'Das ist das ganze Startstück von A. Vergleiche es mit dem von B.'], [y.d, 'Das ist der Unterschied beim Zuwachs. Vergleiche die Zahlen nach dem +.'], [y.a.s + y.b.s, 'Zähle die Startstücke nicht zusammen. Gesucht ist der Unterschied.']]), tipp: 'Vergleiche die Zahlen nach dem + in den zwei Termen.', hinweise: ['Wo steht im Term das Startstück?', 'Nimm das kleinere Startstück vom grösseren weg.'], danach: `${y.a.s} − ${y.b.s} = ${y.vor}. So gross ist der Vorsprung von A am Anfang.` },
      { art: 'zahl' as const, bild: b(y), rede: neu, text: 'Um wie viel wird der Vorsprung von A bei jeder Figur kleiner?', vor: 'Er wird immer um ', nach: ' kleiner.', richtig: y.d, fallen: fallen(y.d, [[y.b.k, `Bei B kommen so viele dazu. Bei A kommen aber auch ${y.a.k} dazu.`], [y.vor, 'Das ist der Vorsprung selbst. Vergleiche jetzt den Zuwachs.']]), tipp: 'Vergleiche, wie viel bei A und wie viel bei B dazukommt.', hinweise: ['Wie viel kommt bei A dazu, wie viel bei B?', 'Der Unterschied der zwei Zuwächse sagt, wie viel B aufholt.'], danach: `${y.b.k} − ${y.a.k} = ${y.d}. B holt bei jeder Figur ${y.d} auf.` },
    ] : []),
    { art: 'zahl', bild: b(y), geloest: b(y, y.m), rede: neu, text: 'Bei welcher Figur haben beide gleich viele Plättchen? Rechne sie aus.', vor: 'Beide sind gleich bei Figur ', nach: '.', richtig: y.m, fallen: fallen(y.m, [[y.vor, 'Das ist der Vorsprung von A. B holt bei jeder Figur mehr als 1 auf.'], [y.m + 1, 'Bei dieser Figur hat B schon mehr.'], [y.m - 1, 'Bei dieser Figur hat A noch mehr.']]), tipp: niveau === 'mittel' ? 'Teile den Vorsprung durch das, was B bei jeder Figur aufholt.' : 'Wie gross ist der Unterschied der Startstücke? Wie viel holt B bei jeder Figur auf?', hinweise: ['Wie viele Male muss B aufholen, bis der Vorsprung weg ist?', 'Teile den Unterschied der Startstücke durch den Unterschied der Zuwächse.'], danach: `${y.vor} ÷ ${y.d} = ${y.m}. Bei Figur ${y.m} haben beide ${tabWert(y.a, y.m)} Plättchen.` },
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild: b(y, y.m), rede: 'Hier siehst du noch einmal das zweite Wettrennen.', text: `${n0} sagt: «A startet mit mehr Plättchen, also bleibt A immer vorne.» Was antwortest du? Schreibe einen Satz.`, tipp: '', hinweise: [], danach: '', muster: 'Das stimmt nicht. B hat den grösseren Zuwachs und holt den Vorsprung von A irgendwann auf.' }] : []),
  ]
  return { aufgaben, bildText: 'Zwei Balken für Reihe A und Reihe B', rede: `Zwei Reihen aus Plättchen machen ein Wettrennen. Reihe A hat den Term ${termVon(x.a)}, Reihe B den Term ${termVon(x.b)}. Die Balken zeigen, wie viele Plättchen jede Reihe bei der gleichen Figur hat.`, lob: 'Merke dir: Der grössere Zuwachs holt jeden Vorsprung auf.' }
}

export const STATIONEN_3: Bauplan[] = [
  { id: 'vr1', titel: 'Hin und zurück', bau: (r, n) => ({ sprung: hinUndZurueck(r, n) }) },
  { id: 'vr2', titel: 'Gibt es diese Figur?', bau: (r, n) => ({ sprung: gibtEs(r, n) }) },
  { id: 'vr3', titel: 'Der Vorrat', bau: (r, n) => ({ sprung: vorrat(r, n) }) },
  { id: 'vr4', titel: 'Das Wettrennen', bau: (r, n) => ({ sprung: wettrennen(r, n) }) },
]

/* ═══════ Lernkontrolle: zwei Aufgaben, nur mittel und schwer ═══════ */
export function kontrolleWeg(niveau: Niveau, kind: string, samen: number, platz?: number, klasse?: string): KontrollAufgabe[] {
  if (niveau === 'leicht') return []
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind, [ab, zu] = niveau === 'schwer' ? [18, 40] : [8, 20]
  const alle = ZUWACHS[VON[niveau]].flatMap((k) => bis(9).filter((s) => s !== k).flatMap((s) => bis(zu).slice(ab - 1).map((F) => ({ s, k, F }))))
  const x = zufall(hash(`${wurzel}|mischenS2L1c|${samen}`)).mischen(alle)[(hash(`${wurzel}#kontrolleS2L1c#${samen}`) + (platz ?? 0)) % alle.length]
  const r = zufall(hash(`${kind}|${platz}|kontrolleS2L1c|${x.s}-${x.k}-${x.F}|${samen}`)), G = figur(r, niveau, [x.F]), v = tabWert(x, G), w = tabWert(x, x.F)
  const k5: KontrollAufgabe = { id: 'k5', station: 'vr1', lernziel: 'tv-3-3', titel: 'Vorwärts und rückwärts', teile: [
    { frage: `${gehoert(x)} Das n steht für die Figurnummer. Wie viele Plättchen hat Figur ${G}?`, art: 'zahl', richtig: String(v), etikett: 'Plättchen:', fehler: [{ antwort: String(G * x.k), text: 'Das Startstück fehlt noch.' }, { antwort: String((G + x.s) * x.k), text: 'Rechne zuerst ⋅ und erst danach +.' }], tipp: 'Setze die Figurnummer für n ein.', hinweise: ['Was bedeutet das n im Term?', 'Setze die Figurnummer für n ein. Rechne zuerst ⋅, dann +.', `Rechne zuerst ${G} ⋅ ${x.k}.`] },
    { frage: `Eine andere Figur dieser Reihe hat ${w} Plättchen. Welche Figur ist es?`, art: 'zahl', richtig: String(x.F), etikett: 'Figur:', fehler: [{ antwort: String(w - x.s), text: 'Das ist erst der Zwischenschritt. Teile noch durch den Zuwachs.' }, ...(Math.floor(w / x.k) !== x.F ? [{ antwort: String(Math.floor(w / x.k)), text: START_DABEI }] : [])], tipp: 'Geh den Weg zurück: Nimm zuerst das Startstück weg und teile dann.', hinweise: ['Welcher Rechenschritt kam vorwärts zuletzt?', 'Nimm zuerst das Startstück weg. Teile dann durch den Zuwachs.', `Rechne zuerst ${w} − ${x.s}.`] },
  ] }
  const q = schraeg(r, niveau, [x.k]), X = zahlen(r, niveau, q, 1, 1).nicht[0], y = vorratZahl(r, niveau, [x.k, q.k])
  const wahl = r.mischen([[`Nein, ${X - q.s} ist nicht durch ${q.k} teilbar.`, ''], [`Ja, Figur ${X / q.k}.`, START_DABEI], [`Ja, Figur ${Math.floor((X - q.s) / q.k)}.`, 'Mache die Probe: Setze diese Figurnummer in den Term ein.'], [`Nein, ${X + q.s} ist nicht durch ${q.k} teilbar.`, 'Rückwärts nimmst du das Startstück weg, du zählst es nicht dazu.']])
  return [k5, { id: 'k6', station: 'vr2', lernziel: 'tv-3-3', titel: 'Gibt es diese Figur?', teile: [
    { frage: `Zu einer anderen Reihe aus Plättchen gehört der Term ${termVon(q)}. Gibt es in dieser Reihe eine Figur mit ${X} Plättchen?`, art: 'wahl', antworten: wahl.map((a) => a[0]), richtig: String(wahl.findIndex((a) => !a[1])), fehler: wahl.flatMap((a, i) => (a[1] ? [{ antwort: String(i), text: a[1] }] : [])), hinweise: ['Wie kommst du von der Anzahl Plättchen zurück zur Figurnummer?', 'Nimm zuerst das Startstück weg. Schau dann, ob das Teilen aufgeht.', `Rechne zuerst ${X} − ${q.s}.`] },
    { frage: `Du hast ${y.V} Plättchen und legst eine Figur aus der Reihe mit dem Term ${termVon(y.R)}. Welches ist die grösste Figur, die du legen kannst?`, art: 'zahl', richtig: String(y.F), etikett: 'Figur:', fehler: [{ antwort: String(y.F + 1), text: 'Für diese Figur hast du zu wenig Plättchen.' }, { antwort: String(y.F - 1), text: 'Es geht noch eine grössere Figur.' }], tipp: 'Nimm zuerst das Startstück weg. Wie oft passt der Zuwachs in den Rest?', hinweise: ['Welcher Teil liegt bei jeder Figur schon am Anfang da?', 'Nimm das Startstück vom Vorrat weg. Schau, wie oft der Zuwachs ganz hineinpasst.', `Rechne zuerst ${y.V} − ${y.R.s}.`] },
  ] }]
}
