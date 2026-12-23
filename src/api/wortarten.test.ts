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
import { belegungen, satzArten } from './wortarten5'

const alle = aufgabenPool.filter((a) => a.themaId === 'd1')
const spiel = (id: string) => alle.find((a) => a.id === id)!.spiel as SpracheSpiel

describe('Wortarten', () => {
  it('pro Level 4 Aufgabentypen und 2 Lernziele, je 24 wirklich verschiedene Aufgaben', () => {
    for (const n of ['wortarten1', 'wortarten2', 'wortarten3', 'wortarten4', 'wortarten5', 'wortarten6', 'wortarten7']) { const l = WORTARTEN_VORLAGEN.filter((v) => v.startsWith(n)); expect(l).toHaveLength(4); expect(new Set(l.map((v) => lernzielVon(v)?.id)).size).toBe(2) }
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
    for (const a of alle.filter((x) => /kuckuck|probe|5-bauplan-[12]/.test(x.id))) { expect(a.spiel, a.id).toBeUndefined(); expect(a.mischen).toBe(true); expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4) }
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
    const l = alle.filter((a) => a.stufe === 3).flatMap((a) => { const s = a.spiel as SpracheSpiel | undefined; return !s ? [/^«(.*)» Was ist/.exec(a.frage)![1]] : s.art === 'sSatz' ? [s.woerter.join(' ')] : s.art === 'sForm' ? [s.reihe.join(' ')] : s.art === 'sKoerbe' && s.satz ? [s.satz.map((x) => x.t).join(' ')] : [] }).map((x) => x.replace(/\.$/, '').toLowerCase())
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
    const satz = (a: Aufgabe) => { const s = a.spiel as SpracheSpiel | undefined; return !s ? /«(.*)»/.exec(a.frage)![1].replace('___', a.antworten[0].text) : s.art === 'sSatz' ? s.woerter.join(' ') : s.art === 'sForm' ? s.reihe.at(-1)!.replace('□', s.richtig[0]) : s.art === 'sKoerbe' && s.satz ? s.satz.map((x) => x.t).join(' ') : '' }
    const l = alle.filter((a) => a.stufe > 1 && a.stufe < 5 && a.vorlage !== 'wortarten4-gleich' && a.vorlage !== 'wortarten2-grundform').map(satz).filter(Boolean).map((x) => x.replace(/[.,?!]/g, '').toLowerCase())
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
  it('Level 5 bis 7: Kein Satz kommt zweimal vor, auch nicht in Level 2 bis 4', () => {
    const text = (a: Aufgabe): string[] => { const s = a.spiel as SpracheSpiel | undefined
      if (!s) return a.stufe === 7 ? [a.frage] : a.stufe === 5 ? [a.antworten[0].text] : a.stufe > 1 && /«(.*)»/.test(a.frage) ? [/«(.*)»/.exec(a.frage)![1].replace('___', a.antworten[0].text)] : []
      if (s.art === 'sPlan') return [spielText(s, spielLoesung(s))]
      if (s.art === 'sSatz' && s.saetze) return s.saetze.map((x, i) => `${x[0]} ${s.woerter[i]} ${x[1]}`.trim().replace(/ (?=[.,?!])/, ''))
      if (s.art === 'sSatz' && s.worte) return a.antworten[0].feedback.split(/(?<=[.?!]) /)
      if (s.art === 'sSatz') return s.plan ? s.woerter.filter((_, i) => s.richtig[i]) : a.vorlage === 'wortarten4-gleich' ? [] : [s.woerter.join(' ')]
      return s.art === 'sKoerbe' && s.satz ? [s.satz.map((x) => x.t).join(' ')] : [] }
    const l = alle.filter((a) => a.stufe > 1).sort((a, b) => a.stufe! - b.stufe!).flatMap(text).map((x) => x.replace(/[.,?!]/g, '').toLowerCase())
    expect(l.filter((x, i) => l.indexOf(x) !== i)).toEqual([])
  })
  it('Level 5: Jedes Wort ist bestimmt und hat überall dieselbe Wortart, Wortzahl und Mias Fehler wie abgemacht', () => {
    const art = new Map<string, string>()
    const merke = (w: string, r: string, id: string) => { const k = w.replace(/[.,?]/g, '').toLowerCase(); expect(['0', '1', '2', '3', '5'], `${id} ${w}`).toContain(r); if (!/^(ihr|junge)$/.test(k)) { expect(art.get(k) ?? r, `${id} ${w}`).toBe(r); art.set(k, r) } }
    for (const a of alle.filter((x) => x.stufe === 5)) {
      const s = a.spiel as SpracheSpiel | undefined
      if (!s) { a.antworten.forEach((x) => { satzArten(x.text).forEach((r, i) => merke(x.text.split(' ')[i], String(r), a.id)) }); continue }
      if (s.art === 'sPlan') { s.karten.forEach((k, i) => merke(k, String(s.arten[i]), a.id)); continue }
      if (s.art !== 'sSatz') continue
      if (s.plan) { s.woerter.forEach((t) => satzArten(t).forEach((r, i) => merke(t.split(' ')[i], String(r), a.id))); continue }
      s.woerter.forEach((w, i) => { merke(w, s.richtig[i], a.id); if (a.schwierigkeit! < 3 && i) expect(/^[A-ZÄÖÜ]/.test(w), `${a.id} ${w}`).toBe(s.richtig[i] === '0') })
      expect(s.woerter.length, a.id).toBeLessThanOrEqual(9)
      if (a.schwierigkeit === 3) expect(s.woerter.join(''), a.id).toBe(s.woerter.join('').toUpperCase())
      if (!s.mia) expect(new Set(s.richtig).size, a.id).toBe(5)
      else { const n = s.mia.filter((x, i) => x !== s.richtig[i]).length, d = a.schwierigkeit!; expect(d === 3 ? n >= 1 && n <= 3 : n === d, `${a.id} ${n}`).toBe(true) }
      expect(a.antworten[0].feedback + (s.belege ?? []).join()).not.toMatch(/undefined|_/)
    }
    const n = [1, 2, 3].map((k) => alle.filter((a) => { const s = a.spiel as SpracheSpiel | undefined; return a.id.startsWith('wortarten5-fehler-3-') && s?.art === 'sSatz' && s.mia!.filter((x, i) => x !== s.richtig[i]).length === k }).length)
    for (const x of n) expect(x).toBeGreaterThanOrEqual(5)
  })
  it('Level 5: Beim Satz bauen zählt jeder richtige Satz, beim Bauplan passt genau die verlangte Zahl', () => {
    for (const a of alle.filter((x) => x.vorlage === 'wortarten5-bauen')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sPlan' }>, alleB = belegungen(s.plan, s.arten).map((b) => b.join())
      expect(new Set(s.karten).size, a.id).toBe(s.karten.length)
      expect([s.plan.length, s.karten.length], a.id).toEqual([a.schwierigkeit === 1 ? 3 : a.schwierigkeit === 2 ? 5 : 6, a.schwierigkeit === 1 ? 4 : a.schwierigkeit === 2 ? 6 : 8])
      for (const l of s.loesungen) { expect(alleB, a.id).toContain(l.join()); expect(pruefeSpielS(s, s.karten.map((_, k) => (l.includes(k) ? String(l.indexOf(k)) : ''))).richtig).toBe(true) }
    }
    for (const a of alle.filter((x) => x.vorlage === 'wortarten5-bauplan')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }> | undefined, saetze = s ? s.woerter : a.antworten.map((x) => x.text), arten = saetze.map((x) => satzArten(x).join())
      const ziel = s ? s.plan!.join() : arten[0]
      expect(arten.filter((x) => x === ziel), a.id).toHaveLength(s ? 2 : 1)
      if (s) arten.forEach((x, i) => expect(x === ziel, a.id).toBe(s.richtig[i] === '4'))
    }
    const b = spiel('wortarten5-bauen-3-0') as Extract<SpracheSpiel, { art: 'sPlan' }>, leg = (t: string) => { const w = t.split(' '); return b.karten.map((k) => { const i = w.indexOf(k); return i < 0 ? '' : String(i) }) }
    expect(pruefeSpielS(b, leg('heute kauft eine Lampe mein Bruder')).richtig).toBe(true)
    expect(pruefeSpielS(b, leg('heute kauft eine Bruder mein Lampe')).rueck).toBe('Alle Wortarten stimmen. Lies den Satz laut: Passt jedes Wort an seinen Platz?')
    expect(pruefeSpielS(b, leg('schnell kauft mein Bruder eine Lampe')).rueck).toBe('Auf Feld 1 liegt «schnell». Bleibt es immer gleich?')
  })
  it('Level 6: Gross und klein zählt, jede Familie nimmt alle passenden Wörter an', () => {
    const wort = spiel('wortarten6-verwandeln-2-0'), nomen = spiel('wortarten6-verwandeln-3-0')
    expect(pruefeSpielS(wort, ['kräftig']).richtig).toBe(true)
    expect(pruefeSpielS(wort, ['kraftvoll']).richtig).toBe(true)
    expect(pruefeSpielS(wort, ['Kräftig']).rueck).toBe('Das Wort stimmt. Schreibt man es hier gross oder klein?')
    expect(pruefeSpielS(wort, ['kraftig']).rueck).toBe('Die Endung stimmt. Aus dem a wird hier aber ein anderer Laut.')
    expect(pruefeSpielS(nomen, ['sprung']).richtig).toBe(false)
    expect(pruefeSpielS(nomen, ['Springen']).rueck).toContain('noch die Grundform')
    const fam = spiel('wortarten6-familie-3-0')
    expect(pruefeSpielS(fam, ['Stärke', 'stark']).richtig).toBe(true)
    expect(pruefeSpielS(fam, ['Stärken', 'stark']).richtig).toBe(true)
    expect(pruefeSpielS(fam, ['stark', 'stark'])).toEqual({ richtig: false, rueck: '«stark» ist ein Adjektiv. In diesem Feld fehlt ein Nomen.', marken: ['fast', 'richtig'] })
    expect(pruefeSpielS(fam, ['Stärke', 'Stark']).rueck).toContain('gross oder klein')
    for (const a of alle.filter((x) => x.vorlage === 'wortarten6-familie')) { const s = a.spiel as SpracheSpiel; if (s.art === 'sFamilie') for (const f of s.felder) for (const w of [f.wort ?? '', ...(f.richtig ?? [])].filter(Boolean)) expect(/^[A-ZÄÖÜ]/.test(w), `${a.id} ${w}`).toBe(f.art === 0) }
  })
  it('Level 6: Gross oder klein und gleiches Wort sind sauber aufgebaut', () => {
    for (const a of alle.filter((x) => x.vorlage === 'wortarten6-gross')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }>
      s.woerter.forEach((w, i) => { expect(/^[A-ZÄÖÜ]/.test(w), `${a.id} ${w}`).toBe(i === 0); if (!s.richtig[i]) expect(s.fallen![i], a.id).not.toBe('') })
      expect(s.richtig[0], a.id).toBe('')
      expect(s.woerter.length, a.id).toBeLessThanOrEqual(11)
    }
    for (const a of alle.filter((x) => x.vorlage === 'wortarten6-gleich')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }>
      expect(new Set(s.woerter.map((w) => w.toLowerCase())).size, a.id).toBe(1)
      expect(new Set(s.richtig).size, a.id).toBeGreaterThan(1)
      expect(s.woerter).toHaveLength(a.schwierigkeit === 3 ? 3 : 2)
      if (a.schwierigkeit! > 1) expect(s.woerter[0] + s.saetze!.flat().join('')).toBe((s.woerter[0] + s.saetze!.flat().join('')).toUpperCase())
    }
  })
  it('Level 7: Doppelgänger haben je nur eine Schreibweise und mindestens zwei Wortarten, die Tipps verraten nichts', () => {
    for (const a of alle.filter((x) => x.vorlage === 'wortarten7-doppel')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }>, l = s.woerter.flatMap((w, i) => (s.richtig[i] ? [w.replace(/[.,?!]/g, '')] : []))
      expect(new Set(l).size, a.id).toBe(1); expect(l).toHaveLength(a.schwierigkeit === 2 ? 3 : 2)
      expect(new Set(s.richtig.filter(Boolean)).size, a.id).toBeGreaterThan(1)
      if (a.schwierigkeit! < 3) expect(s.richtig, a.id).toContain('5')
    }
    const laut = spiel('wortarten7-doppel-3-0')
    expect(pruefeSpielS(laut, ['5', '', '', '', '', '', '0']).rueck).toBe('Prüfe «LAUT» an der zweiten Stelle: Benennt es dort etwas?')
  })
  it('Level 7: das oder dass hat 2, 3 oder 3 bis 4 Lücken, kein «das» im Satz bleibt ohne Lücke', () => {
    for (const a of alle.filter((x) => x.vorlage === 'wortarten7-dass')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }>, n = s.nur!.length
      expect([[2, 2], [3, 4], [3, 4]][a.schwierigkeit! - 1], `${a.id} ${n}`).toSatisfy(([von, bis]: number[]) => n >= von && n <= bis)
      expect(s.woerter.join(' '), a.id).not.toMatch(/\bdass?\b/)
      expect(spielText(s, spielLoesung(s)), a.id).toBe(a.antworten[0].feedback)
    }
    expect(pruefeSpielS(spiel('wortarten7-dass-1-0'), ['', '', '3', '', '', '', '', '3', '']).rueck).toBe('Prüfe die erste Lücke: Passt dort «dieses» oder «welches»?')
  })
  it('Level 7: Unsinnssätze haben 2, 3 und 4 erfundene Wörter, jedes nur einmal im Satz', () => {
    for (const a of alle.filter((x) => x.vorlage === 'wortarten7-unsinn')) {
      const s = a.spiel as Extract<SpracheSpiel, { art: 'sSatz' }>, l = s.nur!.map((i) => s.woerter[i])
      expect(a.schwierigkeit === 3 ? [4, 5] : [a.schwierigkeit! + 1], `${a.id} ${l.length}`).toContain(l.length)
      expect(new Set(l).size, a.id).toBe(l.length)
      if (a.schwierigkeit! < 3) l.forEach((w, k) => expect(/^[A-ZÄÖÜ]/.test(w), `${a.id} ${w}`).toBe(s.richtig[s.nur![k]] === '0'))
    }
  })
  it('Level 7: Rätsel nehmen die Lösung und die Nebenform an, Verwechslungen bekommen einen Tipp', () => {
    expect(pruefeSpielS(spiel('wortarten7-raetsel-3-0'), ['Arm']).richtig).toBe(true)
    expect(pruefeSpielS(spiel('wortarten7-raetsel-3-17'), ['Tor']).rueck).toContain('andersherum')
    expect(pruefeSpielS(spiel('wortarten7-raetsel-2-0'), ['4', '', '', '', '', '', '']).rueck).toBe('Auf «Heute» passt der erste Teil des Rätsels. Aber verbindet es zwei Sätze?')
  })
})
