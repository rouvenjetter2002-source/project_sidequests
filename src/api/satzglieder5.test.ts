import { describe, expect, it } from 'vitest'
import { satzgliederAufgaben, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Alle Lösungen von Hand geschrieben, nicht aus dem Code übernommen */
const PRAEP = ['auf von vor über um nach für gegen an über mit um auf an nach für mit vor über von auf gegen an um',
  'an auf von um vor über/auf für über nach auf um/für an mit nach über vor um über auf für an auf gegen von',
  'vor+dem auf+den an+das von+der über+den um+den nach+dem mit+der um/für+den für+den an+die auf+das über+den vor+dem nach+dem um+den über/auf+den von+dem auf+die mit+dem für/gegen+die an+der an+den an+den'].map((x) => x.split(' '))
const FINDEN = ['auf seinen Freund,an die Ferien,nach seinem Knochen,vor dem Gewitter,um den Abwasch,über den Witz,von einem Baumhaus,gegen einen Riesen,mit ihrer Schwester,für Planeten,um ein Eis,auf das Gold,an ihren Urgrossvater,auf gutes Wetter,über den Lärm,nach nassem Laub,von seinem Unfall,mit den Eltern,mit Vulkanen,über das Geschenk,vor dem Wind,vor dem Glatteis,auf den Verkehr,um das Boot',
  'Auf die Ferien,An den Unfall,Von ihrem Opa,Vor dem Löwen,Um die Pflanzen,Über die Verspätung,Nach dem Schlüssel,Für alte Burgen,Auf den Pöstler,Gegen die Müdigkeit,Mit dem Zahnarzt,Von einer eigenen Insel,Auf den Nachtisch,Um eine Pause,Über den lustigen Hut,Nach Vanille,An ein Wunder,Vor dünnem Eis,An seine Tante,Auf die Ampel,Mit alten Uhren,Für ein neues Velo,Über das schlechte Essen,Auf einen Sieg',
  'von ihrer Reise,auf seine Tante,von einem Schatz,auf den Schnee,vor der Dunkelheit,nach seiner Brille,an ihre Heimat,um die Beete,mit der Mannschaft,Nach frischem Brot,Über den Clown,um einen Stift,auf die Autos,auf den Ausflug,nach dem Weg,Für die Fische,vor Zecken,mit seinen Enkeln,gegen seinen Feind,an das Meer,auf ein Tor,über die Suppe,Von einem Abenteuer,um den Ball'].map((x) => x.split(','))
/** P Präpositionalobjekt, V Adverbiale */
const WELCHES = ['PVPVPVPVPVPVPVPVPVPVPVPV', 'VPVPVPVPVPVPVPVPVPVPVPVP']
const ORT_ZEIT_ART = /^(auf der Brücke|auf dem .+|mit (leiser|lauter|ruhiger) Stimme|an der (Werkbank|Haltestelle)|mit grosser (Freude|Begeisterung)|um (zehn|vier|sieben) Uhr|mit vollem Mund|um Mitternacht|an ihrem Pult|auf der (Tribüne|Weide)|im Keller|an diesem Ort|an einem See)$/
const FRAGEN = ['Wovon,Woran,Worüber,Worauf,Wovor,Worum,Wofür,Wonach,Womit,Wogegen,Worauf,Wovon,Worum,Wonach,Woran,Worüber,Wofür,Wovor,Womit,Wogegen,Worauf,Worum,Woran,Worüber',
  'An wen,Auf wen,Worüber,Mit wem,Wovon,Vor wem,Um wen,Worüber,Von wem,Wonach,Worauf,Mit wem,Woran,Nach wem,Für wen,Wofür,Gegen wen,Wogegen,Woran,Über wen,Worauf,An wen,Womit,Vor wem',
  'Worüber,Worauf,Mit wem,Woran,An wen,Worüber,Wovon,Über wen,Wonach,Wovor,Um wen,Wofür,Nach wem,Worauf,Von wem,Wogegen,Mit wem,Worum,Auf wen,Wovor,Womit,Über wen,Wonach,Worauf'].map((x) => x.split(','))

const LEVEL5 = SATZGLIEDER_VORLAGEN.filter((v) => v.startsWith('satzglieder5-'))
const liste = (art: string, s: number): Aufgabe[] => satzgliederAufgaben(`satzglieder5-${art}`).filter((a) => a.id.startsWith(`satzglieder5-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text.replace('\u00ad', '')
/** Steht dieses Wort als ganzes Wort im Text? */
const nennt = (t: string, w: string) => new RegExp(`(^|[^a-zäöü])${w}([^a-zäöü]|$)`, 'i').test(t)

describe('Satzglieder Level 5', () => {
  it('vier Typen, pro Schwierigkeit 24 verschiedene Aufgaben, die Lösung gilt, Auswahl mit vier Antworten', () => {
    expect(LEVEL5.length).toBe(4)
    for (const v of LEVEL5) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? ''))).size, `${v} ${s}`).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Verb und Präposition: von Hand, beide Möglichkeiten gelten, Tipps und Hinweise nennen die Lösung nicht', () => {
    liste('praeposition', 1).forEach((a, i) => expect(loesung(a), a.id).toBe(PRAEP[0][i]))
    for (const s of [2, 3]) liste('praeposition', s).forEach((a, i) => {
      const x = spiel(a, 'sFall'), [p, artikel] = PRAEP[s - 1][i].split('+'), gut = p.split('/')
      for (const g of gut) expect(pruefeSpielS(x, artikel ? [g, artikel] : [g]).richtig, `${a.id} ${g}`).toBe(true)
      for (const w of ['auf', 'an', 'über', 'vor', 'von', 'um', 'mit', 'nach', 'für', 'gegen', 'bei', 'Ding'].filter((w) => !gut.includes(w))) {
        const e = pruefeSpielS(x, artikel ? [w, artikel] : [w])
        expect(e.richtig, `${a.id} ${w}`).toBe(false)
        expect(nennt(e.rueck, gut[0]), `${a.id} ${e.rueck}`).toBe(false)
      }
      if (artikel) {
        const mein = { den: 'meinen', dem: 'einem', der: 'seiner', die: 'eine', das: 'ein' }[artikel]!
        expect(pruefeSpielS(x, [gut[0], mein]).richtig, a.id).toBe(true)
        for (const w of ['den', 'dem', 'der', 'die', 'das', 'eines'].filter((w) => w !== artikel)) expect(pruefeSpielS(x, [gut[0], w]).rueck, a.id).toContain('Die Präposition stimmt.')
      }
      for (const h of a.hinweise!) expect(nennt(h, gut[0]), `${a.id} ${h}`).toBe(false)
    })
  })

  it('Antippen: genau die Wörter von Hand, jedes falsche Wort bekommt einen Tipp', () => {
    for (const s of [1, 2, 3]) liste('finden', s).forEach((a, i) => {
      const x = spiel(a, 'sSatz')
      expect(x.woerter.filter((_, k) => x.richtig[k] === '25').join(' ').replace('.', ''), a.id).toBe(FINDEN[s - 1][i])
      x.woerter.forEach((_, k) => {
        const p = pruefeSpielS(x, x.woerter.map((_, j) => (j === k ? '25' : '')))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, a.id).toContain(x.richtig[k] ? 'Das stimmt, aber' : '«')
      })
    })
  })

  it('Präpositionalobjekt oder Adverbiale: Namen von Hand', () => {
    for (const s of [1, 2]) liste('welches', s).forEach((a, i) => expect(loesung(a), a.id).toBe(WELCHES[s - 1][i] === 'P' ? 'Präpositionalobjekt' : 'Adverbiale'))
    for (const a of liste('welches', 3)) {
      const x = spiel(a, 'sKoerbe')
      expect([...x.richtig].sort(), a.id).toEqual([0, 1])
      x.karten.forEach((k, i) => expect(x.richtig[i], `${a.id} ${k}`).toBe(ORT_ZEIT_ART.test(k) ? 1 : 0))
      expect(pruefeSpielS(x, x.richtig.map((r) => String(1 - r))).rueck, a.id).toContain('2 Karten')
    }
  })

  it('Richtig fragen: Fragen von Hand, die andere Frageart gilt nicht', () => {
    for (const s of [1, 2]) liste('fragen', s).forEach((a, i) => expect(loesung(a), a.id).toBe(`${FRAGEN[s - 1][i]}?`))
    liste('fragen', 3).forEach((a, i) => {
      const x = spiel(a, 'sFall'), gut = FRAGEN[2][i], p = gut.includes(' ') ? gut.split(' ')[0].toLowerCase() : gut.toLowerCase().replace(/^wor?(?=an|auf|um|über)|^wo/, '')
      expect(pruefeSpielS(x, [gut.toLowerCase()]).richtig, a.id).toBe(true)
      for (const w of [`${p} was`, `${p} wen`, `${p} wem`, `wo${p}`, `wor${p}`, `wo ${p}`, 'wen', 'was', 'wo', 'warum', 'Ding'].filter((w) => w.toLowerCase() !== gut.toLowerCase())) {
        const e = pruefeSpielS(x, [w])
        expect(e.richtig, `${a.id} ${w}`).toBe(false)
        expect(e.rueck.toLowerCase(), `${a.id} ${w}`).not.toContain(gut.toLowerCase())
      }
      for (const h of a.hinweise!) expect(h, a.id).not.toContain(gut)
    })
  })

  it('Erklärung: die Lösung steht zur Wahl, der Tipp verrät sie nicht', () => {
    for (const v of LEVEL5) for (const a of satzgliederAufgaben(v)) for (const k of wortartenWeg(a).slice(0, -1)) {
      expect(k.wahl, a.id).toContain(k.richtig)
      expect(new Set(k.wahl).size, `${a.id} ${k.wahl}`).toBe(k.wahl!.length)
      expect(k.wahl!.length, a.id).toBeGreaterThan(1)
      expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
      if (k.bild?.art === 'glieder') for (const st of [k.bild.vor, k.bild.nach]) for (const nr of st.folge) expect(k.bild.teile[nr], a.id).toBeTruthy()
    }
  })
})
