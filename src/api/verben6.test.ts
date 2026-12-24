import { describe, expect, it } from 'vitest'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { verbenAufgaben, VERBEN_VORLAGEN } from './verben'
import { wortartenWeg } from './wortarten'

type Art<A> = Extract<SpracheSpiel, { art: A }>
const STUFE6 = VERBEN_VORLAGEN.filter((v) => v.startsWith('verben6')), [WELCHE, JAGD, WECHSELN, TABELLE] = STUFE6
const von = <A extends SpracheSpiel['art']>(v: string, s: number) => verbenAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<A> }))
const ZEITEN = ['Präsens', 'Präteritum', 'Perfekt', 'Plusquamperfekt', 'Futur']
/** Der ganze Satz, die Lücken gefüllt */
const text = (a: { frage: string; spiel?: unknown }) => { const s = a.spiel as { satz?: string; woerter?: string[]; richtig: string[] } | undefined; let i = 0; return s?.satz?.replace(/□/g, () => s.richtig[i++]) ?? s?.woerter?.join(' ') ?? /«(.*?)»/.exec(a.frage)?.[1] }

/* Von Hand, unabhängig vom Code: Infinitiv, er heute, er gestern, Partizip, h = haben oder s = sein */
const FORMEN = Object.fromEntries(`lesen liest las gelesen h|spielen spielt spielte gespielt h|fahren fährt fuhr gefahren s|helfen hilft half geholfen h|kaufen kauft kaufte gekauft h|schreiben schreibt schrieb geschrieben h|werfen wirft warf geworfen h|fragen fragt fragte gefragt h
lernen lernt lernte gelernt h|kommen kommt kam gekommen s|essen isst ass gegessen h|bleiben bleibt blieb geblieben s|singen singt sang gesungen h|klettern klettert kletterte geklettert s|finden findet fand gefunden h|putzen putzt putzte geputzt h|sehen sieht sah gesehen h|tragen trägt trug getragen h|schlafen schläft schlief geschlafen h|bauen baut baute gebaut h|nehmen nimmt nahm genommen h|tanzen tanzt tanzte getanzt h|warten wartet wartete gewartet h|geben gibt gab gegeben h
trinken trinkt trank getrunken h|laufen läuft lief gelaufen s|rufen ruft rief gerufen h|gehen geht ging gegangen s|arbeiten arbeitet arbeitete gearbeitet h|verlieren verliert verlor verloren h|fallen fällt fiel gefallen s|sammeln sammelt sammelte gesammelt h|wachsen wächst wuchs gewachsen s|sprechen spricht sprach gesprochen h|springen springt sprang gesprungen s|schneiden schneidet schnitt geschnitten h|fangen fängt fing gefangen h|verstecken versteckt versteckte versteckt h|vergessen vergisst vergass vergessen h|steigen steigt stieg gestiegen s|treffen trifft traf getroffen h|fliegen fliegt flog geflogen s|waschen wäscht wusch gewaschen h|erzählen erzählt erzählte erzählt h
lachen lacht lachte gelacht h|hören hört hörte gehört h|bringen bringt brachte gebracht h|denken denkt dachte gedacht h|halten hält hielt gehalten h|fressen frisst frass gefressen h|messen misst mass gemessen h|ziehen zieht zog gezogen h|gewinnen gewinnt gewann gewonnen h|beginnen beginnt begann begonnen h|kennen kennt kannte gekannt h|kriechen kriecht kroch gekrochen s|schweigen schweigt schwieg geschwiegen h|verschwinden verschwindet verschwand verschwunden s|stehlen stiehlt stahl gestohlen h|graben gräbt grub gegraben h
weg+fahren fährt fuhr weggefahren s|an+rufen ruft rief angerufen h|auf+wachen wacht wachte aufgewacht s|ein+kaufen kauft kaufte eingekauft h|zurück+kommen kommt kam zurückgekommen s|auf+stehen steht stand aufgestanden s|aus+steigen steigt stieg ausgestiegen s|ein+laden lädt lud eingeladen h|ab+holen holt holte abgeholt h|an+ziehen zieht zog angezogen h|mit+nehmen nimmt nahm mitgenommen h|an+kommen kommt kam angekommen s|auf+räumen räumt räumte aufgeräumt h|ein+schlafen schläft schlief eingeschlafen s|zu+hören hört hörte zugehört h|aus+blasen bläst blies ausgeblasen h|weg+laufen läuft lief weggelaufen s|vor+lesen liest las vorgelesen h|ein+steigen steigt stieg eingestiegen s|zu+machen macht machte zugemacht h|ab+fahren fährt fuhr abgefahren s|an+fangen fängt fing angefangen h|weg+fliegen fliegt flog weggeflogen s|auf+machen macht machte aufgemacht h`
  .split(/[|\n]/).map((x) => { const [v, p, t, k, h] = x.split(' '); return [v.replace('+', ''), { p, t, k, h, vorn: v.includes('+') ? v.split('+')[0] : '', kurz: v.split('+').pop()! }] }))
type Person = 'ich' | 'er' | 'wir'
/** Alle Teile des Verbs in dieser Zeitform. «wir» gilt auch für «sie» */
function soll(verb: string, zeit: number, p: Person): string[] {
  const f = FORMEN[verb], i = ['ich', 'er', 'wir'].indexOf(p)
  if (!f) throw new Error(`Formen fehlen: ${verb}`)
  if (zeit === 0) return [p === 'er' ? f.p : p === 'wir' ? f.kurz : f.kurz.replace(/en$/, 'e'), f.vorn].filter(Boolean)
  if (zeit === 1) return [p === 'wir' ? f.t + (f.t.endsWith('e') ? 'n' : 'en') : f.t, f.vorn].filter(Boolean)
  if (zeit === 4) return [['werde', 'wird', 'werden'][i], verb]
  return [(f.h === 'h' ? (zeit === 2 ? ['habe', 'hat', 'haben'] : ['hatte', 'hatte', 'hatten']) : zeit === 2 ? ['bin', 'ist', 'sind'] : ['war', 'war', 'waren'])[i], f.k]
}
const MEHRERE = /^(Wir|sie|wir|Meine Freunde|Die (Eltern|Affen|Kinder|Pferde|Mädchen|Touristen|Zwillinge|Igel|Wanderer|Gänse)) □/
const person = (satz: string): Person => (/^ich /i.test(satz) ? 'ich' : MEHRERE.test(satz) ? 'wir' : 'er')
/** Zeitform eines Satzes, nur aus Hilfsverb und letztem Wort bestimmt */
const PARTIZIP = /^(\p{L}*ge\p{L}+(t|en)|verloren|versteckt|entwischt|geworden)$/u
function zeitVon(satz: string): number {
  const w = satz.replace(/[.«»]/g, '').split(' '), letztes = w[w.length - 1], hat = (r: RegExp) => w.slice(0, -1).some((x) => r.test(x))
  if (PARTIZIP.test(letztes) && !/^gew[ai]nnen$/.test(letztes)) return hat(/^(hatte|hattest|hatten|war|waren)$/) ? 3 : hat(/^(habe|hast|hat|haben|habt|bin|ist|sind)$/) ? 2 : -1
  if (hat(/^(werde|wirst|wird|werden)$/) && /(en|ern|eln|^sein)$/.test(letztes)) return 4
  return /\b(war|waren|hatten?|wurden?|lachten?|tanzten?|ging|fand|schrie|stiegen|schlief|nahm|hörte|lief|staunten?|klatschten?|gähnte|träumte|weinte|regnete|wartete|arbeitete|bellten|blühten|kochte|nieste|pfiff|sang|sangen|las|rief|schrieb|kam|fielen|wuchs|gewannen|froren|verschwand|rannte|bellte|blühte|stolperten?)\b/.test(satz) ? 1 : 0
}

describe('Verben und Zeitformen, Level 6', () => {
  it('hat vier Vorlagen mit je 24 verschiedenen Aufgaben pro Schwierigkeit', () => {
    expect(STUFE6).toHaveLength(4)
    for (const v of STUFE6) for (const s of [1, 2, 3]) {
      const l = verbenAufgaben(v).filter((a) => a.schwierigkeit === s)
      expect(l, v).toHaveLength(24)
      expect(new Set(l.map((a) => JSON.stringify([a.frage, text(a), v === JAGD && a.antworten?.map((x) => x.text).sort()]))).size, `${v} ${s}`).toBe(24)
    }
  })
  it('kennt die Zeitform jedes Satzes', () => {
    for (const a of verbenAufgaben(WELCHE)) {
      expect(a.antworten!.map((x) => x.text).sort(), a.id).toEqual([...ZEITEN].sort())
      expect(a.antworten![a.richtig as number].text, a.frage).toBe(ZEITEN[zeitVon(text(a)!)])
    }
  })
  it('versteckt bei der Fehlerjagd genau einen Fehler, bei schwer genau zwei', () => {
    for (const s of [1, 2]) for (const { a } of von(JAGD, s)) {
      const falsch = a.antworten!.filter((x) => { const [satz, zeit] = x.text.split(': '); return ZEITEN[zeitVon(satz)] !== zeit })
      expect(falsch, a.id).toEqual([a.antworten![a.richtig as number]])
      expect(a.antworten!.length, a.id).toBe(s === 1 ? 4 : 5)
    }
    for (const { a, s } of von<'sSatz'>(JAGD, 3)) {
      const saetze = s.woerter.join(' ').split(/(?<=\.) /), fehler = new Set<number>()
      s.woerter.forEach((_, i) => {
        const nr = s.satzNr![i]
        if (s.richtig[i]) expect(s.richtig[i], `${a.id} ${saetze[nr]}`).toBe(String(12 + zeitVon(saetze[nr])))
        if (s.richtig[i] !== s.mia![i]) fehler.add(nr)
      })
      expect(saetze, a.id).toHaveLength(5)
      expect(fehler.size, a.id).toBe(2)
    }
  })
  it('gibt bei der schweren Fehlerjagd passende Tipps', () => {
    for (const { a, s } of von<'sSatz'>(JAGD, 3)) {
      const falsch = s.richtig.flatMap((r, i) => (r !== s.mia![i] ? [i] : [])), gut = s.nur!.find((i) => !falsch.includes(i))!
      const mit = (l: number[], f: (i: number) => string) => pruefeSpielS(s, s.mia!.map((m, i) => (l.includes(i) ? f(i) : m)))
      expect(pruefeSpielS(s, s.mia!).rueck, a.id).toContain('fehlt noch')
      expect(mit([gut], (i) => (s.richtig[i] === '12' ? '13' : '12')).rueck, a.id).toContain('hat Mia richtig angemalt')
      expect(mit(falsch.slice(0, 1), (i) => ['12', '13', '14'].find((f) => f !== s.richtig[i] && f !== s.mia![i])!).rueck, a.id).toContain('neue Farbe passt noch nicht')
      const paar = falsch.find((i) => falsch.some((j) => j !== i && s.satzNr![i] === s.satzNr![j]))
      if (paar !== undefined) expect(mit([paar], (i) => s.richtig[i]).rueck, a.id).toContain('zwei Teile')
      const eins = falsch.filter((i) => s.satzNr![i] === s.satzNr![falsch[0]])
      expect(mit(eins, (i) => s.richtig[i]).rueck, a.id).toContain('Ein Fehler von Mia')
      expect(mit(falsch, (i) => s.richtig[i]).richtig, a.id).toBe(true)
    }
  })
  it('setzt jeden Satz in die verlangte Zeitform', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(WECHSELN, s)) {
      const zeit = ZEITEN.findIndex((z) => a.frage.endsWith(` ${z}.`)), p = person(x.satz)
      expect(x.richtig, `${a.id} ${x.satz}`).toEqual(soll(x.grund![0], zeit, p))
      /* Der Satz oben steht in einer anderen Zeitform und ist sonst gleich */
      const alte = ZEITEN.findIndex((_, z) => z !== zeit && soll(x.grund![0], z, p).join(' … ') !== '' && (() => { const t = soll(x.grund![0], z, p), wer = x.satz.split(' □')[0], rest = x.satz.split('□')[1].trim().replace(/\.$/, ''); return x.oben === `${[wer, t[0], rest, t[1]].filter(Boolean).join(' ')}.` })())
      expect(alte, `${a.id} ${x.oben}`).toBeGreaterThanOrEqual(0)
      if (s === 1) expect(alte, a.id).toBe(0)
      if (s === 2) expect([1, 2, 3], a.id).toContain(alte)
    }
  })
  it('hat in der Verbtabelle lauter richtige Formen', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(TABELLE, s)) {
      const reihen = text(a)!.split(', ')
      expect(x.richtig, a.id).toHaveLength(s)
      expect(reihen, a.id).toHaveLength(s === 3 ? 4 : 3)
      reihen.forEach((r, i) => { const wer = r.split(' ')[0]; expect(r, a.id).toBe(`${wer} ${soll(x.grund![0], ZEITEN.indexOf(x.zeilen![i].name), wer === 'sie' ? 'wir' : (wer as Person)).join(' ')}`) })
      /* Zusätzliche Abstände stören nicht, das Fürwort bekommt einen Tipp */
      expect(pruefeSpielS(x, x.richtig.map((r) => ` ${r.replace(' ', '  ')} `)).richtig, a.id).toBe(true)
      const wer = reihen[0].split(' ')[0]
      expect(pruefeSpielS(x, x.richtig.map((r) => `${wer} ${r}`)).rueck, a.id).toContain('ohne «')
    }
  })
  it('nimmt die eigene Lösung an und verrät in den Tipps keine Lösung', () => {
    for (const v of STUFE6) for (const a of verbenAufgaben(v)) if (a.spiel) {
      const s = a.spiel as SpracheSpiel
      expect(pruefeSpielS(s, spielLoesungS(s)).richtig, a.id).toBe(true)
      if (s.art !== 'sFall') continue
      expect(pruefeSpielS(s, spielLoesungS(s).map(() => 'xyz')).richtig, a.id).toBe(false)
      expect(s.verb!.every((l, k) => !(s.richtig[k].replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue') in l)), a.id).toBe(true)
      const schluessel = (r: string) => r.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
      /* Ein Tipp darf das Wort nennen, das das Kind selbst geschrieben hat, und den Infinitiv des Verbs */
      for (const [k, t] of [...s.verb!.flatMap((x) => Object.entries(x)), ...s.eigen!.map((x) => ['', x])]) for (const r of s.richtig) if (r !== s.grund![0] && !k.split(' ').includes(schluessel(r))) expect(t.replace("«haben» oder «sein»", ""), `${a.id} ${k} ${r}`).not.toContain(`«${r}»`)
    }
  })
  it('braucht keinen Satz aus einem früheren Level', () => {
    const alt = new Set(VERBEN_VORLAGEN.filter((v) => !v.startsWith('verben6')).flatMap((v) => verbenAufgaben(v).map(text)).filter(Boolean))
    for (const v of [WELCHE, WECHSELN]) for (const a of verbenAufgaben(v)) expect(alt.has(text(a)), `${a.id} ${text(a)}`).toBe(false)
  })
  it('hat für jede Aufgabe eine Erklärung mit lösbaren Karten', () => {
    for (const v of STUFE6) for (const a of verbenAufgaben(v)) {
      expect(wortartenWeg(a)?.length ?? 0, a.id).toBeGreaterThan(2)
      for (const k of wortartenWeg(a)!) if (k.art === 'wahl') {
        expect(k.wahl!.length, `${a.id} ${k.titel}`).toBeGreaterThan(2)
        expect(new Set(k.wahl).size, `${a.id} ${k.titel}`).toBe(k.wahl!.length)
        expect(k.wahl, `${a.id} ${k.titel}`).toContain(k.richtig)
      }
    }
  })
})
