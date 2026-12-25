import { describe, expect, it } from 'vitest'
import { satzgliederAufgaben, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Alle Lösungen von Hand geschrieben, nicht aus dem Code übernommen. Ein Buchstabe pro Wort:
    P Prädikat, S Subjekt, A Akkusativobjekt, D Dativobjekt, V Adverbiale, O Präpositionalobjekt */
const ANMALEN = ['SSPAA SPDD SSPVV SPOOO AAPS SSPDD SPAA VVPSS SPOOO SSPDD SSPAA VVPSS SPOOO DDPSS SSPAA SPVV SSPOOO SSPAA SSPDD VVVPSS SPAA SSPOOO DDPS SSPVV',
  'VVPSDDA VPSDDAA VPSDDAA VVPSSDDAA VVPSDDAA SSPDDVVAA VVVPSSDDA VPSDDAA VVVPSDDAA VVPSSDDAA SSPDDVVAA VVPSSDDAA VVVPSSDDAA DDPSVVAA VVVPSDDAA VVPSDDAA SSPDDVVAA VVVPSSDDAA VVPSDDAA VVPSSDDAA AAPSVVVDD VVPSSDDAA VVPSSDDAA VVVPSSDDAA',
  'VVVPSSOOOP VVPSOOOP VPSSOOOP VVPSSOOOP OOOPSVVVP VVPSSDDAAP VVPSSDDAAP VVVPSSAAP SSPDDVAAP VVVPSSDDAAP VVVPSSOOOP VVVPSOOOP OOOPSSVVVP VVVPSSDDAAP VVPSSVVVP VVPSSOOP VVPSDDOOOP VVPSSVVVP DDPSVVOOOP VVVPSSDDAAP VVPSOOOP VVPSSAAAP VVPSSOOOP VVVPSSDDAAP'].map((x) => x.split(' '))
const MIA = ['A D V S O V D V O S A V S D O V D A V O S V O A',
  'VPSDD VVPSAA VVPSAA SPVVOOO AAPVVSS DDPSAA VVPSSVV SPVVOOO VVPSSDD VVVPSSV AAPSSVVV VVVPSAA SSPVVOOO VPSDD VVVPSOOO DDPSSAA SPVVVAA VVPSSAA OOOPVVVSS VVPSSDD SSPVVDD VVVPSSV AAPSVVV VVVPSSOOO',
  'VVVPSOOO VVPSSAAP DDPSVAAP VVPSVVOOO AAPSSVVDD VVVPSSOOO VVPSDDOOO SSPVVDDAAP VVPSDDP VVVPSSOOO VVPSSDDAA OOOPSVVV VVPSSOOOP DDPSSVV VVVPSVVVAA SSPVVDD VVVPSSOOOP AAPSSVVDD VVVPSOOO VVPSSVVOOO VVVPSAAOO DDPSSVVP VVVPSSOOO VVPSSOOO'].map((x) => x.split(' '))
const BAUEN = ['SPA SPA SPD VPS SPO APS SPA SPD VPS SPA OPS SPA DPS SPV SPA SPO APS VPS SPD SPA SPO SPA VPS SPA',
  'VPSA VPSA VPSD SPVA VPSA VPSO DPVS VPSA VPSA APSV VPSD VPSO SPVA VPSA VPSD VPSA OPVS VPSA VPSA DPVS VPSO VPSA VPSA VPSA',
  'VPSDA VPSDA VPSDA VPSDA DPSVA VPSDA VPSDA VPSDA SPDVA VPSDA VPSDA VPSDA VPSDA VPSDA VPSDA APSDV VPSDA VPSDA VPSDA VPSDA VPSDA VPSDA VPSDA VPSDA'].map((x) => x.split(' '))
const PASST = ['SPD SPA SPO SPV APS SPD DPS SPV VPS SPO SPA SPD OPS SPA SPV SPD SPO VPS SPD SPA DPS SPO SPV SPA',
  'VPSD VPSO VPSA SPVD VPSO SPVA VPSD VPSA SPVO VPSD VPSA SPVD VPSO VPSA SPVO VPSD VPSA SPVO VPSD VPSA SPVD VPSO VPSA VPSD',
  'O D V S O D A O V D A O V S O V D A O O A V S O'].map((x) => x.split(' '))
const FARBE = (b: string) => String(20 + 'PSADVO'.indexOf(b))
const NAME: Record<string, string> = { P: 'Prädikat', S: 'Subjekt', A: 'Akkusativobjekt', D: 'Dativobjekt', V: 'Adverbiale', O: 'Präpositionalobjekt' }

const LEVEL6 = SATZGLIEDER_VORLAGEN.filter((v) => v.startsWith('satzglieder6-'))
const liste = (art: string, s: number): Aufgabe[] => satzgliederAufgaben(`satzglieder6-${art}`).filter((a) => a.id.startsWith(`satzglieder6-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text.replace('\u00ad', '')

describe('Satzglieder Level 6', () => {
  it('vier Typen, pro Schwierigkeit 24 verschiedene Aufgaben, die Lösung gilt, Auswahl mit vier Antworten', () => {
    expect(LEVEL6.length).toBe(4)
    for (const v of LEVEL6) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size, `${v} ${s}`).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Anmalen: jedes Wort von Hand, der Tipp prüft die gewählte Farbe und nennt die richtige nicht', () => {
    for (const s of [1, 2, 3]) liste('anmalen', s).forEach((a, i) => {
      const x = spiel(a, 'sSatz'), soll = [...ANMALEN[s - 1][i]].map(FARBE)
      expect(x.richtig, a.id).toEqual(soll)
      expect(x.farben.map(String), a.id).toEqual(s === 3 ? ['20', '21', '22', '23', '24', '25'] : [...new Set(soll)].sort())
      x.woerter.forEach((_, k) => x.farben.map(String).filter((f) => f !== soll[k]).forEach((f) => {
        const p = pruefeSpielS(x, soll.map((r, j) => (j === k ? f : r)))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, a.id).toContain(`«${x.teile![k]}»`)
        expect(p.rueck, a.id).not.toContain('■')
        expect(p.rueck, a.id).not.toContain(NAME['PSADVO'[Number(soll[k]) - 20]])
      }))
      expect(pruefeSpielS(x, soll.map((r, j) => (j ? r : ''))).rueck, a.id).toMatch(/Bis hier stimmt es|Das Prädikat hat hier zwei Teile/)
      if (s === 3) expect(pruefeSpielS(x, soll.map((r, j) => (j === soll.length - 1 ? '' : r))).rueck, a.id).toBe('Das Prädikat hat hier zwei Teile. Schau ganz am Schluss.')
    })
  })

  it('Mias Fehler: Lösungen von Hand, Mia hat wirklich so viele Fehler, wie die Frage sagt', () => {
    liste('mia', 1).forEach((a, i) => expect(loesung(a), a.id).toBe(NAME[MIA[0][i]]))
    for (const s of [2, 3]) liste('mia', s).forEach((a, i) => {
      const x = spiel(a, 'sSatz'), soll = [...MIA[s - 1][i]].map(FARBE), start = x.mia!
      expect(x.richtig, a.id).toEqual(soll)
      const fehler = [...new Set(x.teile!.filter((_, k) => start[k] !== soll[k]))]
      expect(fehler.length, a.id).toBe(s - 1)
      if (s === 3) expect(pruefeSpielS(x, start.map((m, k) => (x.teile![k] === fehler[0] ? soll[k] : m))).rueck, a.id).toBe('Das stimmt. Ein Fehler fehlt noch.')
      const gut = x.teile!.findIndex((t) => !fehler.includes(t) && !['20'].includes(soll[x.teile!.indexOf(t)]))
      expect(pruefeSpielS(x, start.map((m, k) => (x.teile![k] === x.teile![gut] ? (m === '23' ? '22' : '23') : m))).rueck, a.id).toContain('war schon richtig')
      for (const f of ['21', '22', '23', '24', '25']) {
        const k = x.teile!.indexOf(fehler[0])
        if (f === soll[k] || f === start[k]) continue
        const r = pruefeSpielS(x, start.map((m, j) => (x.teile![j] === fehler[0] ? f : m))).rueck
        expect(r, a.id).toContain('Hier war ein Fehler.')
        expect(r, a.id).not.toContain(NAME['PSADVO'[Number(soll[k]) - 20]])
      }
    })
  })

  it('Bauen: Bauplan von Hand, genau eine Karte passt auf jedes Feld, eine bleibt übrig', () => {
    for (const s of [1, 2, 3]) liste('bauen', s).forEach((a, i) => {
      const x = spiel(a, 'sPlan'), plan = [...BAUEN[s - 1][i]].map(FARBE).map(Number)
      expect(x.plan, a.id).toEqual(plan)
      expect(x.karten.length, a.id).toBe(plan.length + (s > 1 ? 1 : 0))
      for (const f of plan) expect(x.arten.filter((y) => y === f).length, a.id).toBe(1)
      expect(x.loesungen[0].map((k) => x.arten[k]), a.id).toEqual(plan)
      expect(x.loesungen[0], a.id).not.toEqual(plan.map((_, k) => k))
      expect(a.antworten[0].feedback, a.id).toContain(`${spielTextS(x, spielLoesungS(x)).replace(/\.$/, '')}.`)
      /* Zwei Karten vertauscht: Der Tipp fragt nach dem ersten falschen Feld */
      const l = spielLoesungS(x), tausch = l.map((f) => (f === '0' ? '1' : f === '1' ? '0' : f)), r = pruefeSpielS(x, tausch)
      expect(r.richtig, a.id).toBe(false)
      expect(r.rueck, a.id).toMatch(/^Feld 1: .*«.+»/)
      expect(r.rueck, a.id).not.toContain('■')
    })
  })

  it('Welcher Satz passt: Bauplan und fehlender Name von Hand', () => {
    for (const s of [1, 2]) liste('passt', s).forEach((a, i) => {
      expect(a.bild!.alt, a.id).toBe(`Bauplan: ${[...PASST[s - 1][i]].map((b, k) => `${k + 1}. ${NAME[b]}`).join(', ')}`)
      const erst = (t: string) => t.split(' ').slice(0, 2).join(' ')
      expect(a.antworten.filter((x) => x.feedback?.includes('Reihenfolge')).every((x) => erst(x.text) !== erst(a.antworten[0].text)), a.id).toBe(true)
    })
    liste('passt', 3).forEach((a, i) => {
      const x = spiel(a, 'sFall'), b = PASST[2][i], rueck = (t: string) => pruefeSpielS(x, [t])
      expect(rueck(NAME[b]).richtig, a.id).toBe(true)
      expect(rueck(NAME[b].toLowerCase()).richtig, a.id).toBe(true)
      expect(rueck(NAME[b].slice(0, 2) + NAME[b].slice(3)).rueck, a.id).toContain('wie man den Namen schreibt')
      for (const f of Object.keys(NAME).filter((f) => f !== b)) {
        expect(rueck(NAME[f]).richtig, a.id).toBe(false)
        expect(rueck(NAME[f]).rueck, a.id).toMatch(/Passt «|Sagt «|bei «/)
        expect(rueck(NAME[f]).rueck, a.id).not.toContain(NAME[b])
      }
      expect(rueck('Objekt').rueck).toContain('mehrere Objekte')
      expect(a.bild!.alt, a.id).toContain('gesucht')
      expect(a.bild!.alt, a.id).toContain(`${/Feld (\d)/.exec(x.satz)![1]}. gesucht`)
    })
  })

  it('Erklärung: die Lösung steht zur Wahl, der Tipp verrät sie nicht, alle Teile gibt es', () => {
    for (const v of LEVEL6) for (const a of satzgliederAufgaben(v)) for (const k of wortartenWeg(a).slice(0, -1)) {
      expect(k.wahl, a.id).toContain(k.richtig)
      expect(new Set(k.wahl).size, `${a.id} ${k.wahl}`).toBe(k.wahl!.length)
      expect(k.wahl!.length, a.id).toBeGreaterThan(1)
      expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
      if (k.bild?.art === 'glieder') for (const st of [k.bild.vor, k.bild.nach]) for (const nr of st.folge) expect(k.bild.teile[nr], a.id).toBeTruthy()
    }
  })
})
