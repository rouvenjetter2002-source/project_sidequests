import { describe, expect, it } from 'vitest'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { verbenAufgaben, VERBEN_VORLAGEN } from './verben'
import { wortartenAufgaben, wortartenWeg } from './wortarten'

type Art<A> = Extract<SpracheSpiel, { art: A }>
const STUFE3 = VERBEN_VORLAGEN.filter((v) => v.startsWith('verben3')), [GE, TIPPEN, HILFSVERB, SATZ] = STUFE3
const von = <A extends SpracheSpiel['art']>(v: string, s: number) => verbenAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<A> }))

/* Von Hand, unabhängig vom Code: unregelmässige Partizipien, danach alle Verben, die in diesem Level mit «sein» stehen */
const STARK: Record<string, string> = Object.fromEntries(`anrufen angerufen|ankommen angekommen|ausgraben ausgegraben|austrinken ausgetrunken|ausziehen ausgezogen|abschliessen abgeschlossen|abfahren abgefahren|aufschreiben aufgeschrieben|beginnen begonnen|beissen gebissen|bekommen bekommen|besprechen besprochen|bleiben geblieben|bringen gebracht
denken gedacht|einladen eingeladen|einschlafen eingeschlafen|einsteigen eingestiegen|entscheiden entschieden|erfinden erfunden|erkennen erkannt|essen gegessen|fahren gefahren|fallen gefallen|finden gefunden|fliegen geflogen|fressen gefressen|geben gegeben|gehen gegangen|helfen geholfen|herunterfallen heruntergefallen|hinfallen hingefallen
kommen gekommen|kriechen gekrochen|laufen gelaufen|lesen gelesen|mitbringen mitgebracht|mitnehmen mitgenommen|nehmen genommen|rennen gerannt|rufen gerufen|schlafen geschlafen|schneiden geschnitten|schreiben geschrieben|sehen gesehen|singen gesungen|sprechen gesprochen|springen gesprungen|treffen getroffen|trinken getrunken
umziehen umgezogen|verbieten verboten|vergessen vergessen|verlieren verloren|verstehen verstanden|vorlesen vorgelesen|wachsen gewachsen|weggehen weggegangen|weglaufen weggelaufen|wegwerfen weggeworfen|werfen geworfen|ziehen gezogen|zurückgeben zurückgegeben`.split(/[|\n]/).map((x) => x.split(' ')))
const REGELMAESSIG_GETRENNT: Record<string, string> = Object.fromEntries('aufräumen aufgeräumt|einkaufen eingekauft|zuhören zugehört|abholen abgeholt|aufwachen aufgewacht|aufmachen aufgemacht|zumachen zugemacht|ausruhen ausgeruht'.split('|').map((x) => x.split(' ')))
const OHNE = 'begleiten bezahlen bestellen beobachten besichtigen bemerken bekommen besprechen beginnen verlieren vergessen verstecken verletzen versuchen verdienen verkaufen verlangen verbieten verstehen erzählen erklären erfinden erlauben erreichen erkennen entdecken entscheiden entfernen entschuldigen telefonieren probieren reparieren fotografieren trainieren gratulieren diskutieren notieren'.split(' ')
const MIT_E = 'arbeiten warten zeichnen öffnen landen regnen reden beten ernten beobachten begleiten'.split(' ')
const partizip = (v: string) => STARK[v] ?? REGELMAESSIG_GETRENNT[v] ?? `${OHNE.includes(v) ? '' : 'ge'}${/e[lr]n$/.test(v) ? v.slice(0, -1) : v.slice(0, -2)}${MIT_E.includes(v) ? 'e' : ''}t`
const MIT_SEIN = new Set('gegangen gefahren geflogen geklettert gerannt gelaufen gesprungen gewandert gekommen geritten gefallen gekrochen gewachsen geschmolzen aufgewacht verschwunden geblieben gewesen gefroren geworden eingeschlafen geplatzt zurückgelaufen hingefallen abgefahren hereingekommen gestiegen weggeflogen heruntergefallen angekommen eingestiegen weggegangen weggelaufen umgezogen gereist gelandet'.split(' '))
const HABEN = ['habe', 'hast', 'hat', 'haben'], SEIN = ['bin', 'bist', 'ist', 'sind']
/** Welche Person ist es? Das Wort vor der Lücke, bei «Dort □ wir» das Wort danach */
const person = (satz: string) => { const [vor, nach] = satz.split(' □'), w = /^(Dort|Dann|Oben)$/.test(vor) ? nach.trim().split(' ')[0] : vor; return /^ich$/i.test(w) ? 0 : /^du$/i.test(w) ? 1 : /^wir$/i.test(w) || /^(Meine (Eltern|Freunde|Cousins|Schwestern)|Unsere Nachbarn|Die (Kinder|Paare|Sterne|Gäste|Vögel|Nudeln|Mädchen|Hühner|Blumen|Nachbarn))$/.test(w) ? 3 : 2 }
const hilfe = (satz: string, part: string) => (MIT_SEIN.has(part) ? SEIN : HABEN)[person(satz)]
const schluss = (t: string) => t.replace('.', '').split(' ').at(-1)!

describe('Verben und Zeitformen, Level 3', () => {
  it('24 Aufgaben pro Schwierigkeit, kein Satz doppelt', () => {
    const text = (a: ReturnType<typeof verbenAufgaben>[number]) => (!a.spiel ? a.frage.split('»')[0].slice(1).replace('□', a.antworten[0].text) : (a.spiel as SpracheSpiel).art === 'sKoerbe' ? [...(a.spiel as Art<'sKoerbe'>).karten].sort().join(' ') : spielTextS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)))
    const l = STUFE3.flatMap((v) => [1, 2, 3].flatMap((s) => { const x = von(v, s); expect(x, `${v} ${s}`).toHaveLength(24); return x.map((y) => text(y.a)) }))
    const alt = [...VERBEN_VORLAGEN.filter((v) => !v.startsWith('verben3')).flatMap(verbenAufgaben), ...['wortarten2-anmalen', 'wortarten2-verbteile', 'wortarten2-fehler'].flatMap(wortartenAufgaben)].map(text)
    expect(l.filter((x, i) => l.indexOf(x) !== i || alt.includes(x))).toEqual([])
    for (const t of STUFE3.flatMap(verbenAufgaben)) expect(JSON.stringify([t.antworten.map((x) => x.feedback), t.hinweise, wortartenWeg(t).map((k) => [k.titel, k.lob])]), t.id).not.toMatch(/[<>{}*□|~@+]|undefined| {2}/)
  })
  it('Mit oder ohne «ge»: Körbe stimmen', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sKoerbe'>(GE, s)) {
      expect(new Set(x.karten).size, a.id).toBe(3 + s)
      expect(new Set(x.richtig).size, a.id).toBe(2)
      x.karten.forEach((k, i) => {
        const v = k.toLowerCase()
        expect(x.richtig[i], `${a.id} ${k}`).toBe(OHNE.includes(v) ? 1 : 0)
        expect(a.antworten[0].feedback, a.id).toContain(`${v} (${partizip(v)})`)
      })
    }
  })
  it('Partizip: neu nachgerechnet, das Hilfsverb davor passt', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(TIPPEN, s)) {
      expect(x.richtig, a.id).toEqual([partizip(x.grund[0])])
      expect(/\b(bin|ist|sind)\b/.test(x.satz), a.id).toBe(MIT_SEIN.has(x.richtig[0]))
      expect(!!STARK[x.grund[0]], a.id).toBe(s === 2 || (s === 3 && !!STARK[x.grund[0]]))
    }
  })
  it('haben oder sein: neu nachgerechnet', () => {
    for (const s of [1, 2]) for (const { a } of von(HILFSVERB, s)) {
      const satz = a.frage.split('»')[0].slice(1), r = hilfe(satz, schluss(satz))
      expect(a.antworten[0].text, a.id).toBe(r)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
    }
    for (const { a, s: x } of von<'sFall'>(HILFSVERB, 3)) expect(x.richtig, a.id).toEqual(x.satz.split(/(?<=\.) /).map((t, i, l) => hilfe(i && t.startsWith('Sie ') ? `${l[0].split(' □')[0]} □` : t, schluss(t))))
    /* Beide Wörter kommen gleich oft vor */
    for (const s of [1, 2]) expect(von(HILFSVERB, s).filter(({ a }) => SEIN.includes(a.antworten[0].text))).toHaveLength(12)
  })
  it('Satz ins Perfekt: neu nachgerechnet', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(SATZ, s)) {
      const p = partizip(x.grund[0])
      expect(x.richtig, a.id).toEqual([hilfe(x.satz, p), p])
      expect(x.oben!.split(' ').includes(x.unter!), a.id).toBe(true)
      expect(x.oben, a.id).toContain(x.satz.split(' □')[0])
    }
  })
  it('Kein Tipp nennt eine Lösung, die Lösung selbst hat keinen Tipp', () => {
    for (const v of [TIPPEN, HILFSVERB, SATZ]) for (const { a, s: x } of [1, 2, 3].flatMap((s) => von<'sFall'>(v, s))) if (x) {
      expect(pruefeSpielS(x, x.richtig).richtig, a.id).toBe(true)
      const da = v === HILFSVERB ? [] : [x.richtig.at(-1)!]
      for (const t of [...x.verb!.flatMap((l) => Object.values(l)), ...x.eigen!, ...a.hinweise]) for (const h of da) expect(t.split(/[^a-zäöüA-ZÄÖÜ]+/), a.id).not.toContain(h)
    }
  })
  it('Rückmeldungen passen zum Fehler', () => {
    const suche = (v: string, t: string) => [1, 2, 3].flatMap((s) => von<'sFall'>(v, s)).find((x) => x.s?.satz.startsWith(t))!.s, r = (x: SpracheSpiel, ...ein: string[]) => pruefeSpielS(x, ein).rueck
    const brief = suche(TIPPEN, 'Sie hat einen Brief'), ein = suche(TIPPEN, 'Er hat mich'), ohne = suche(TIPPEN, 'Opa hat einen Witz'), zug = suche(SATZ, 'Der Zug')
    expect(r(brief, 'schreibt')).toBe('Das ist Präsens. Nach «hat» steht hier das Partizip.')
    expect(r(brief, 'schrieb')).toBe('Das ist Präteritum. Nach «hat» steht hier das Partizip.')
    expect(r(brief, 'geschreibt')).toBe('Dieses Verb ist unregelmässig. Das Partizip endet auf «-en».')
    expect(r(ein, 'geeinladen')).toBe('Das Verb ist trennbar. «ge» steht zwischen den zwei Teilen.')
    expect(r(ohne, 'geerzählt')).toBe('Dieses Verb bekommt kein «ge».')
    expect(r(zug, 'hat', 'angekommen')).toBe('Prüfe «ankommen»: Geht es bei «der Zug» um einen anderen Ort oder eine Veränderung?')
    expect(r(zug, 'sind', 'angekommen')).toBe('Das Hilfsverb stimmt. Prüfe die Form: Wer tut es?')
    expect(r(zug, 'ist', 'ankam')).toBe('Das ist Präteritum. Nach «ist» steht hier das Partizip.')
  })
  it('Jede Erklärung hat mindestens zwei Schritte zum Mitmachen', () => {
    for (const a of STUFE3.flatMap(verbenAufgaben)) {
      const k = wortartenWeg(a)
      expect(k.length, a.id).toBeGreaterThan(2)
      for (const x of k.slice(0, -1)) {
        expect(x.wahl, `${a.id} ${x.titel}`).toContain(x.richtig)
        expect(new Set(x.wahl).size, `${a.id} ${x.titel}`).toBe(x.wahl!.length)
        expect(x.tipp, a.id).not.toBe('')
      }
    }
  })
})
