import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { genauGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { lernzielVon } from './lernziele'
import { pruefeSpielS, wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import type { Aufgabe } from './types'
import { WORTARTEN_VORLAGEN } from './wortarten'
import { satzLesen, verbSatz } from './wortarten2'
import { pronomenLesen } from './wortarten3'
import { partikelnLesen } from './wortarten4'

const alle = aufgabenPool.filter((a) => a.themaId === 'd1')
const spiel = (id: string) => alle.find((a) => a.id === id)!.spiel as SpracheSpiel

describe('Wortarten', () => {
  it('pro Level 4 Aufgabentypen und 2 Lernziele, je 24 wirklich verschiedene Aufgaben', () => {
    for (const n of ['wortarten1', 'wortarten2', 'wortarten3', 'wortarten4']) { const l = WORTARTEN_VORLAGEN.filter((v) => v.startsWith(n)); expect(l).toHaveLength(4); expect(new Set(l.map((v) => lernzielVon(v)?.id)).size).toBe(2) }
    for (const v of WORTARTEN_VORLAGEN) for (const s of [1, 2, 3]) expect(new Set(alle.filter((a) => a.vorlage === v && a.schwierigkeit === s).map(genauGleich)).size, `${v} ${s}`).toBe(24)
  })
  it('jede Lösung stimmt, der Start nie', () => {
    for (const a of alle) {
      expect(a.hinweise).toHaveLength(3)
      if (!a.spiel) continue
      const s = a.spiel, l = spielLoesung(s)
      expect(spielBereit(s, l) && pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielText(s, l) + a.antworten[0].feedback, a.id).not.toMatch(/undefined|NaN/)
    }
  })
  it('ein Wort hat überall dieselbe Wortart und steht in einer Aufgabe nur einmal', () => {
    const art = new Map<string, number>()
    for (const a of alle.filter((x) => x.stufe === 1)) {
      const s = a.spiel as SpracheSpiel | undefined
      if (s?.art !== 'sKoerbe') continue
      expect(new Set(s.karten).size, a.id).toBe(s.karten.length)
      s.karten.forEach((k, i) => { expect(art.get(k) ?? s.richtig[i], k).toBe(s.richtig[i]); art.set(k, s.richtig[i]) })
    }
  })
  it('Rückmeldungen und Hinweise nennen die gesuchte Form nicht', () => {
    for (const a of alle) {
      const s = a.spiel as SpracheSpiel | undefined
      if (s?.art === 'sForm') for (const r of s.richtig) for (const t of [...a.hinweise, s.tipp, ...s.fehler.map((f) => f.text)]) expect(` ${t.toLowerCase().replace(/[«».,]/g, ' ')} `, a.id).not.toContain(` ${r.toLowerCase()} `)
      if (!s) for (const x of a.antworten.slice(1)) { expect(x.feedback, a.id).not.toBe(''); expect(x.feedback, a.id).not.toContain(a.antworten[0].text) }
    }
  })
  it('Eintippen: Gross/klein und Umlaute zählen, typische Fehler bekommen einen Tipp', () => {
    expect(wortSchluessel(' HÄUSER ')).toBe(wortSchluessel('haeuser'))
    const helfen = spiel('wortarten1-form-3-0')
    expect(pruefeSpielS(helfen, ['Half']).richtig).toBe(true)
    expect(pruefeSpielS(helfen, ['helfte']).rueck).toContain('«helfte» sagt man nicht')
    expect(pruefeSpielS(helfen, ['helfe']).rueck).toContain('heute')
  })
  it('jede Aufgabe hat eine lösbare Erklärung mit der Aufgabe und einer neuen am Schluss', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4)
      expect(k.at(-1)!.neu, a.id).toBe(true)
      expect(k.at(-2)!.spiel, a.id).toBe(a.spiel)
      expect(k.at(-2)!.auftrag, a.id).toBe(a.frage)
      expect([k.at(-1)!.auftrag, k.at(-1)!.richtig, JSON.stringify(k.at(-1)!.spiel)]).not.toEqual([a.frage, a.antworten[0].text, JSON.stringify(a.spiel)])
      for (const x of k) {
        if (x.spiel) expect(pruefeSpiel(x.spiel, spielLoesung(x.spiel)).richtig, a.id).toBe(true)
        else { expect(eingabeStimmt(x, x.richtig), a.id).toBe(true); expect(x.wahl, a.id).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl!.length); expect(x.wahl!.length, `${a.id} ${x.wahl}`).toBeGreaterThan(1) }
        expect(x.auftrag + x.lob + x.tipp).not.toMatch(/undefined|NaN/)
      }
    }
  })
  it('Auswahl-Fragen sind gewöhnliche Aufgaben mit vier Antworten, genau wie bei Mathe (kein eigener Nachbau)', () => {
    for (const a of alle.filter((x) => /kuckuck|probe/.test(x.vorlage!))) { expect(a.spiel, a.id).toBeUndefined(); expect(a.mischen).toBe(true); expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4) }
  })
  it('Level 2: Kein Satz kommt zweimal vor, auch nicht in zwei Aufgabentypen', () => {
    const saetze = alle.filter((a) => a.stufe === 2).map((a) => { const s = a.spiel as SpracheSpiel; return (s.art === 'sSatz' ? s.woerter.join(' ') : (s as { reihe: string[] }).reihe[0]).toLowerCase() })
    expect(saetze).toHaveLength(288)
    expect(saetze.filter((x, i) => saetze.indexOf(x) !== i)).toEqual([])
  })
  it('Level 2: Anzahl Wörter, Grossbuchstaben und Mias Fehler wie abgemacht, ein Wort hat überall dieselbe Wortart', () => {
    const art = new Map<string, string>()
    for (const a of alle.filter((x) => /2-(anmalen|fehler)$/.test(x.vorlage!))) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }>, n = s.richtig.filter(Boolean).length
      expect([[3, 3], [4, 5], [5, 6]][a.schwierigkeit! - 1], `${a.id} ${n}`).toSatisfy(([von, bis]: number[]) => n >= von && n <= bis)
      expect(new Set(s.richtig.filter(Boolean)).size, a.id).toBe(3)
      if (a.schwierigkeit === 3) expect(s.woerter.join(''), a.id).toBe(s.woerter.join('').toUpperCase())
      if (s.mia) { expect(s.mia.filter((x, i) => x !== s.richtig[i]), a.id).toHaveLength(a.schwierigkeit === 3 ? 2 : 1); s.mia.forEach((x, i) => { expect(x === '', a.id).toBe(s.richtig[i] === '') }) }
      s.woerter.forEach((w, i) => {
        const k = w.replace('.', '').toLowerCase()
        /* Ein Nomen steht in normaler Schreibung gross, alles andere im Satz klein */
        if (a.schwierigkeit! < 3 && i) expect(/^[A-ZÄÖÜ]/.test(w), `${a.id} ${w}`).toBe(s.richtig[i] === '0')
        expect(art.get(k) ?? s.richtig[i], `${a.id} ${w}`).toBe(s.richtig[i]); art.set(k, s.richtig[i])
      })
      expect(a.antworten[0].feedback + (s.belege ?? []).join()).not.toMatch(/undefined|_/)
    }
  })
  it('Level 2: Rückmeldungen gehen auf die Eingabe ein', () => {
    const fj = spiel('wortarten2-fehler-1-0') as Extract<SpracheSpiel, { art: 'sSatz' }>
    expect(pruefeSpielS(fj, ['', '', '0', '']).rueck).toBe('«Tür» hat Mia richtig angemalt: die Tür. Prüfe ein anderes Wort.')
    const auf = spiel('wortarten2-verbteile-3-0'), falle = spiel('wortarten2-verbteile-3-1')
    expect(pruefeSpielS(auf, ['', '1', '', '', '', '']).rueck).toBe('Das Verb hat noch einen Teil. Lies den Satz bis zum Schluss.')
    expect(pruefeSpielS(falle, ['', '1', '1', '', '']).rueck).toBe('«auf» gehört hier zu «auf dem Balkon».')
    const mit = spiel('wortarten2-grundform-2-1'), ein = spiel('wortarten2-grundform-3-0')
    expect(pruefeSpielS(mit, ['bringen']).rueck).toContain('erst ein Teil')
    expect(pruefeSpielS(ein, ['sein']).rueck).toBe('«ist» hilft nur mit. Was ist geschehen?')
    expect(pruefeSpielS(ein, ['Einschlafen']).richtig).toBe(true)
    const zwei = spiel('wortarten2-fehler-3-0') as Extract<SpracheSpiel, { art: 'sSatz' }>, halb = zwei.mia!.map((x, i) => (i === 1 ? zwei.richtig[i] : x))
    expect(pruefeSpielS(zwei, halb).rueck).toBe('Ein Wort hat noch die falsche Farbe.')
    expect(pruefeSpielS(zwei, zwei.richtig).richtig).toBe(true)
  })
  it('Level 2: Sätze mit «muss» stimmen', () => {
    expect(verbSatz('Lea *steht auf>auf_dem_Balkon dem Balkon.|stehen')).toMatchObject({ muss: 'Lea muss auf dem Balkon □', getrennt: false })
    expect(verbSatz('Wir *haben lange *gewartet.|warten').muss).toBe('Wir müssen lange □')
    expect(satzLesen('Den Kindern~die_Kinder hilft=half!0.', false).map((x) => [x.t, x.art, x.mia])).toEqual([['Den', '', ''], ['Kindern', '0', '0'], ['hilft.', '1', '0']])
  })
  it('Level 3: Kein Satz kommt zweimal vor, auch nicht in zwei Aufgabentypen', () => {
    const l = alle.filter((a) => a.stufe === 3).flatMap((a) => { const s = a.spiel as SpracheSpiel | undefined; return !s ? [/^«(.*)» Was ist/.exec(a.frage)![1]] : s.art === 'sSatz' ? [s.woerter.join(' ')] : s.art === 'sForm' ? [s.reihe.join(' ')] : s.satz ? [s.satz.map((x) => x.t).join(' ')] : [] }).map((x) => x.replace(/\.$/, '').toLowerCase())
    expect(l).toHaveLength(240)
    expect(l.filter((x, i) => l.indexOf(x) !== i)).toEqual([])
  })
  it('Level 3: Antippen hat 2, 3 und 4 bis 5 Pronomen, kein Pronomen ist vergessen, jeder Begleiter hat ein Nomen', () => {
    const klar = /^(ich|du|er|es|wir|mich|dich|mir|dir|ihn|ihm|ihnen|uns|euch|der|die|das|den|dem|eine?[nmrs]?|mein.*|dein.*|seine?[nmrs]?|unser.*|eu(er|re).*|diese.*|jene.*|jemand.*|niemand.*|keine?[nmrs]?|jede.*|alle|etwas|sie|ihre?[nmrs]?)$/
    for (const a of alle.filter((x) => x.vorlage === 'wortarten3-antippen')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }>, n = s.richtig.filter(Boolean).length, [von, bis] = [[2, 2], [3, 3], [4, 5]][a.schwierigkeit! - 1]
      expect(n >= von && n <= bis, `${a.id} ${n}`).toBe(true)
      s.woerter.forEach((w, i) => { if (klar.test(w.replace(/[.,?]/g, '').toLowerCase())) expect(s.richtig[i], `${a.id} ${w}`).toBe('3') })
    }
    expect(pronomenLesen('b^Der alte Mann hilft s^mir.').map((x) => [x.t, x.z, x.nomen])).toEqual([['Der', 'b', 2], ['alte', '', -1], ['Mann', '', -1], ['hilft', '', -1], ['mir.', 's', -1]])
  })
  it('Level 3: Körbe haben gleich viele Hilfen, jede Karte steht im Satz markiert, Rückmeldungen passen zur Eingabe', () => {
    for (const a of alle.filter((x) => x.stufe === 3)) {
      const s = a.spiel as SpracheSpiel | undefined
      if (s?.art !== 'sKoerbe') continue
      expect(new Set(s.karten.map((x) => x.toLowerCase())).size, a.id).toBe(s.karten.length)
      if (s.hilfe) expect(s.hilfe).toHaveLength(s.koerbe.length)
      if (s.satz) expect(s.satz.filter((x) => x.an).map((x) => `${x.nr ? `${x.nr}. ` : ''}${x.t.replace(/[.,?]/g, '')}`), a.id).toEqual(s.karten)
    }
    const r = spiel('wortarten3-gemeint-2-0')
    expect(pruefeSpielS(r, ['er']).rueck).toBe('Lies laut: «Ich sehe er nicht». Klingt das richtig?')
    expect(pruefeSpielS(r, ['sie']).rueck).toBe('«Rucksack» ist männlich. Dein Pronomen passt nicht dazu.')
    expect(pruefeSpielS(r, ['Ihn']).richtig).toBe(true)
    const w = spiel('wortarten3-gemeint-3-0')
    expect(pruefeSpielS(w, spielLoesung(w).map((x, i) => (i === 3 ? '' : x))).rueck).toBe('Ein Wort fehlt noch.')
    expect(pruefeSpielS(spiel('wortarten3-antippen-1-0'), ['3', '', '', '']).rueck).toContain('Ein Pronomen fehlt noch')
    expect(pruefeSpielS(spiel('wortarten3-begleiter-2-0'), ['1', '1']).rueck).toBe('Eine Karte liegt noch falsch. Frage bei «Dieses»: Steht das Wort wirklich allein, ohne Nomen danach?')
  })
  it('Level 3: Bei zwei Karten liegt nicht immer genau eine in jedem Korb (sonst hilft Tauschen statt Denken)', () => {
    const l = alle.filter((a) => a.id.startsWith('wortarten3-begleiter-2-')).map((a) => (a.spiel as Extract<SpracheSpiel, { art: 'sKoerbe' }>).richtig.join(''))
    for (const x of ['00', '11', '01']) expect(l.filter((y) => [...y].sort().join('') === x).length, x).toBeGreaterThanOrEqual(4)
  })
  it('Level 4: Kein Satz kommt zweimal vor, auch nicht in Level 2 und 3', () => {
    const satz = (a: Aufgabe) => { const s = a.spiel as SpracheSpiel | undefined; return !s ? /«(.*)»/.exec(a.frage)![1].replace('___', a.antworten[0].text) : s.art === 'sSatz' ? s.woerter.join(' ') : s.art === 'sForm' ? s.reihe.at(-1)!.replace('□', s.richtig[0]) : s.satz ? s.satz.map((x) => x.t).join(' ') : '' }
    const l = alle.filter((a) => a.stufe > 1 && a.vorlage !== 'wortarten4-gleich' && a.vorlage !== 'wortarten2-grundform').map(satz).filter(Boolean).map((x) => x.replace(/[.,?]/g, '').toLowerCase())
    expect(l.filter((x, i) => l.indexOf(x) !== i)).toEqual([])
  })
  it('Level 4: Anzahl Partikeln, keine vergessen, keine steigerbaren und keine verschmolzenen Wörter', () => {
    const klar = /^(und|oder|aber|weil|obwohl|wenn|dass|ob|falls|mit|ohne|auf|unter|über|neben|hinter|vor|für|gegen|durch|aus|bei|nach|zu|von|nie|immer|heute|gestern|hier|dort|sehr|nicht|nur|auch|noch|schon|wieder|leider|sofort|fast|dann|bis|seit|als)$/
    for (const a of alle.filter((x) => x.vorlage === 'wortarten4-antippen')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }>, n = s.richtig.filter(Boolean).length, [von, bis] = [[1, 1], [2, 3], [3, 5]][a.schwierigkeit! - 1]
      expect(n >= von && n <= bis, `${a.id} ${n}`).toBe(true)
      s.woerter.forEach((w, i) => { const k = w.replace(/[.,?]/g, '').toLowerCase(); if (klar.test(k)) expect(s.richtig[i], `${a.id} ${w}`).toBe('5'); expect(k).not.toMatch(/^(oft|gern|bald|im|am|zur|zum|vom|ins|beim|wie)$/); if (!s.richtig[i]) expect(s.fallen![i], a.id).not.toBe('') })
    }
    expect(partikelnLesen('Der alte Hund bellt p^nie.').map((x) => x.art).join('')).toBe('oanvp')
  })
  it('Level 4: Körbe gehen nicht immer gleichmässig auf, Rückmeldungen passen, der erste Buchstabe darf doppelt sein', () => {
    for (const s of [1, 2, 3]) expect(new Set(alle.filter((a) => a.id.startsWith(`wortarten4-sortieren-${s}-`)).map((a) => [0, 1, 2].map((k) => (a.spiel as Extract<SpracheSpiel, { art: 'sKoerbe' }>).richtig.filter((x) => x === k).length).join())).size).toBeGreaterThan(3)
    const o = spiel('wortarten4-verbinden-2-1')
    for (const w of ['obwohl', 'oobwohl', 'Obschon']) expect(pruefeSpielS(o, [w]).richtig, w).toBe(true)
    expect(pruefeSpielS(o, ['oder']).rueck).toBe('«oder» lässt eine Wahl. Passt das hier?')
    const d = spiel('wortarten4-verbinden-3-2')
    for (const w of ['deshalb', 'darum', 'ddeswegen']) expect(pruefeSpielS(d, [w]).richtig, w).toBe(true)
    expect(pruefeSpielS(spiel('wortarten4-antippen-1-0'), ['', '', '', '', '5', '']).rueck).toBe('«dem» ist ein Pronomen. Es begleitet ein Nomen oder steht für eines.')
    expect(pruefeSpielS(spiel('wortarten4-antippen-2-0'), ['5', '', '', '', '', '']).rueck).toBe('Ein Wort fehlt noch. Welche Wörter kannst du nicht verändern?')
  })
})
