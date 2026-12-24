import { describe, expect, it } from 'vitest'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { verbenAufgaben, VERBEN_VORLAGEN } from './verben'
import { wortartenWeg } from './wortarten'

type Art<A> = Extract<SpracheSpiel, { art: A }>
const STUFE4 = VERBEN_VORLAGEN.filter((v) => v.startsWith('verben4')), [SORTIEREN, PERFEKT, STAMM, MUSTER] = STUFE4
const von = <A extends SpracheSpiel['art']>(v: string, s: number) => verbenAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<A> }))

/* Von Hand, unabhängig vom Code: Infinitiv, Präteritum, Partizip und die drei Vokale */
const LISTE = `trinken trank getrunken iau|singen sang gesungen iau|finden fand gefunden iau|springen sprang gesprungen iau|sinken sank gesunken iau|binden band gebunden iau|verschwinden verschwand verschwunden iau
helfen half geholfen eao|sprechen sprach gesprochen eao|nehmen nahm genommen eao|werfen warf geworfen eao|treffen traf getroffen eao|brechen brach gebrochen eao|stehlen stahl gestohlen eao|stechen stach gestochen eao|sterben starb gestorben eao|erschrecken erschrak erschrocken eao
sehen sah gesehen eae|essen ass gegessen eae|lesen las gelesen eae|geben gab gegeben eae|messen mass gemessen eae|treten trat getreten eae|fressen frass gefressen eae
fahren fuhr gefahren aua|tragen trug getragen aua|waschen wusch gewaschen aua|wachsen wuchs gewachsen aua|graben grub gegraben aua|laden lud geladen aua|schlagen schlug geschlagen aua
schreiben schrieb geschrieben ei-ie-ie|bleiben blieb geblieben ei-ie-ie|steigen stieg gestiegen ei-ie-ie|scheinen schien geschienen ei-ie-ie|schweigen schwieg geschwiegen ei-ie-ie|entscheiden entschied entschieden ei-ie-ie
beissen biss gebissen ei-i-i|schneiden schnitt geschnitten ei-i-i|greifen griff gegriffen ei-i-i|pfeifen pfiff gepfiffen ei-i-i|reissen riss gerissen ei-i-i|streiten stritt gestritten ei-i-i|schleichen schlich geschlichen ei-i-i|reiten ritt geritten ei-i-i
fliegen flog geflogen ie-o-o|ziehen zog gezogen ie-o-o|schliessen schloss geschlossen ie-o-o|verlieren verlor verloren ie-o-o|frieren fror gefroren ie-o-o|bieten bot geboten ie-o-o|giessen goss gegossen ie-o-o|kriechen kroch gekrochen ie-o-o|schieben schob geschoben ie-o-o|schiessen schoss geschossen ie-o-o|biegen bog gebogen ie-o-o|riechen roch gerochen ie-o-o
schlafen schlief geschlafen a-ie-a|halten hielt gehalten a-ie-a|fallen fiel gefallen a-ie-a|lassen liess gelassen a-ie-a|raten riet geraten a-ie-a|blasen blies geblasen a-ie-a
beginnen begann begonnen iao|gewinnen gewann gewonnen iao|schwimmen schwamm geschwommen iao
gehen ging gegangen eia|kommen kam gekommen oao|laufen lief gelaufen au-ie-au|rufen rief gerufen u-ie-u|fangen fing gefangen aia|bitten bat gebeten iae|sitzen sass gesessen iae|liegen lag gelegen ie-a-e|heissen hiess geheissen ei-ie-ei|heben hob gehoben eoo|bringen brachte gebracht iaa|denken dachte gedacht eaa|kennen kannte gekannt eaa`
const STARK = Object.fromEntries(LISTE.split(/[|\n]/).map((x) => { const [v, h, t, m] = x.split(' '); return [v, { formen: [v, h, t], muster: m }] }))
/** Regelmässige Verben behalten ihren Vokal */
const muster = (v: string) => STARK[v]?.muster ?? 'gleich'
const HILFE = /^(habe|hast|hat|haben|bin|bist|ist|sind)$/, GESTERN = /^(hatten?|waren?|war|[a-zäöüß]+ten?)$/

describe('Verben und Zeitformen, Level 4', () => {
  it('hat vier Vorlagen mit je 24 verschiedenen Aufgaben pro Schwierigkeit', () => {
    expect(STUFE4).toHaveLength(4)
    for (const v of STUFE4) for (const s of [1, 2, 3]) {
      const l = verbenAufgaben(v).filter((a) => a.schwierigkeit === s)
      expect(l, v).toHaveLength(24)
      expect(new Set(l.map((a) => JSON.stringify([a.frage, (a.spiel as Art<'sKoerbe'>)?.karten ?? (a.spiel as Art<'sFall'>)?.satz ?? (a.spiel as Art<'sSatz'>)?.woerter]))).size, `${v} ${s}`).toBe(24)
    }
  })
  it('sortiert jeden Satz richtig: zwei Teile sind Perfekt, sonst heute oder gestern', () => {
    const stark = new Set(Object.values(STARK).flatMap(({ formen: [, h] }) => [h, `${h}en`]))
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sKoerbe'>(SORTIEREN, s)) x.karten.forEach((t, i) => {
      const w = t.replace('.', '').split(' '), verb = w[w[0] === 'Die' ? 2 : 1], schluss = w.at(-1)!
      const perfekt = HILFE.test(verb) && /^ge\w|^gewesen$|^begonnen$/.test(schluss) && w.length > 3
      const soll = perfekt ? 2 : stark.has(verb) || (s !== 2 && GESTERN.test(verb) && !/^(warten|arbeiten)$/.test(verb)) ? 1 : 0
      expect(x.richtig[i], `${a.id} ${t}`).toBe(soll)
    })
  })
  it('hat beim Sortieren in jeder Aufgabe verschiedene Sätze, und bei schwer alle drei Zeitformen', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sKoerbe'>(SORTIEREN, s)) {
      expect(new Set(x.karten).size, a.id).toBe(s + 2)
      if (s === 3) expect(new Set(x.richtig).size, a.id).toBe(3)
    }
  })
  it('malt «haben» und «sein» nur als Perfekt an, wenn ein Partizip im gleichen Teilsatz steht', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(PERFEKT, s)) {
      let anfang = 0
      const teile: number[][] = []
      x.woerter.forEach((w, i) => { if (/[.,]$/.test(w) || x.woerter[i + 1] === 'und' && !/,$/.test(w)) { teile.push(Array.from({ length: i + 1 - anfang }, (_, k) => anfang + k)); anfang = i + 1 } })
      for (const t of teile) for (const i of t) if (HILFE.test(x.woerter[i].replace(/[.,]/, ''))) {
        const partizip = t.some((k) => k !== i && /^([a-zäöü]+ge|ge|ver)[a-zäöü]{2,}(t|en)$|^galoppiert$/.test(x.woerter[k].replace(/[.,]/, '')) && !/^(gestern|genug|gerade)$/.test(x.woerter[k]))
        expect(x.richtig[i], `${a.id} ${x.woerter.join(' ')} (${x.woerter[i]})`).toBe(partizip ? '14' : '12')
      }
    }
  })
  it('kennt die Stammformen', () => {
    for (const { a, s } of [...von<'sFall'>(STAMM, 2), ...von<'sFall'>(STAMM, 3)]) {
      let i = 0
      const voll = s.satz.replace(/□/g, () => s.richtig[i++]).split(', ')
      expect(voll, a.id).toEqual(STARK[voll[0]]?.formen)
      expect(s.verb!.every((l, k) => !(s.richtig[k] in l)), a.id).toBe(true)
    }
    for (const { a } of von<'sFall'>(STAMM, 1)) {
      const richtig = a.antworten![a.richtig as number].text, voll = /heissen: (.*)\. Welches/.exec(a.frage)![1].replace('□', richtig).split(', ')
      expect(voll, a.id).toEqual(STARK[voll[0]]?.formen)
      for (const x of a.antworten!) if (x.text !== richtig) expect(STARK[voll[0]].formen.slice(1), `${a.id} ${x.text}`).not.toContain(x.text)
    }
  })
  it('hat genau ein Verb mit dem gleichen Muster', () => {
    for (const s of [1, 2]) for (const { a } of von(MUSTER, s)) {
      const m = muster(a.frage.split(',')[0]), gleich = a.antworten!.flatMap((x, i) => (muster(x.text) === m ? [i] : []))
      expect(gleich, a.frage).toEqual([a.richtig])
    }
    for (const { a, s } of von<'sKoerbe'>(MUSTER, 3)) {
      expect(new Set(s.richtig).size, a.id).toBe(3)
      s.karten.forEach((k, i) => expect(muster(k.toLowerCase()), `${a.id} ${k}`).toBe(muster(s.koerbe[s.richtig[i]].slice(4))))
    }
  })
  it('nimmt die eigene Lösung an und lehnt andere Formen mit einem Tipp ab', () => {
    for (const v of STUFE4) for (const a of verbenAufgaben(v)) if (a.spiel) {
      const s = a.spiel as SpracheSpiel, l = spielLoesungS(s)
      expect(pruefeSpielS(s, l).richtig, a.id).toBe(true)
      if (s.art !== 'sFall') continue
      const falsch = pruefeSpielS(s, l.map(() => 'xyz'))
      expect(falsch.richtig, a.id).toBe(false)
      /* Ein Tipp darf das Wort nennen, das das Kind selbst geschrieben hat, aber keine andere Lösung */
      for (const [k, t] of [...s.verb!.flatMap((x) => Object.entries(x)), ...s.eigen!.map((x) => ['', x])]) for (const r of s.richtig) if (r !== k) expect(t, `${a.id} ${r}`).not.toContain(`«${r}»`)
    }
  })
  it('hat für jede Aufgabe eine Erklärung mit lösbaren Karten', () => {
    for (const v of STUFE4) for (const a of verbenAufgaben(v)) for (const k of wortartenWeg(a) ?? []) if (k.art === 'wahl') {
      expect(k.wahl!.length, `${a.id} ${k.titel}`).toBeGreaterThan(1)
      expect(new Set(k.wahl).size, `${a.id} ${k.titel}`).toBe(k.wahl!.length)
      expect(k.wahl, `${a.id} ${k.titel}`).toContain(k.richtig)
    }
  })
})
