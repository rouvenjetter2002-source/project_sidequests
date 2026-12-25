import { describe, expect, it } from 'vitest'
import { nebensatzAufgaben, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const w = (t: string) => t.split(' ')
const l = (t: string) => t.split('|').map((x) => x.trim())
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: s = das, ss = dass, die Lücken eines Satzes mit Komma getrennt */
const S_ODER_SS: Record<string, string[]> = {
  'das-1': w('s ss s ss s ss s ss s ss s ss s ss s ss s ss s ss s ss s ss'),
  'das-2': w('ss s s ss s s ss s ss s ss s s ss s ss s ss s ss s s s ss'),
  'das-3': w('ss,s s,ss ss,s s,ss ss,s ss,s s,s ss,s ss,s s,ss s,ss ss,s s,s ss,s s,ss ss,s s,ss ss,s s,ss s,ss ss,s,s ss,s s,s ss,s'),
}
/** Welche Ersatzprobe stimmt: w = welches, d = dieses, x = keines */
const PROBE = w('w d x w d x w d x w d x w d x w d x w d x w d x')
/** Begleiter, Relativpronomen, Konjunktion der Reihe nach */
const DREI = w('BKR KBR RKB BRK KBR RKB KBR BKR KBR RKB BRK KBR BKR RKB KBR BRK KBR RKB BRK KBR RKB BKR KBR BKR')
/** Sätze aus Mias Text, die «dass» brauchen (Anfang des Satzes); alle anderen brauchen «das» */
const MIT_SS = l('Der Pilot meldet|Mia fürchtet|Ich bin froh|Der Koch schreit|Tim schwört|Opa erlaubt|Es stört mich|Nina war so müde|Wir wünschen uns|Sara weiss|Ben vermutet|□ Emma so gut kocht')
const SINN: Record<string, string[]> = {
  'sinn-1': w('G Z B O G Z B O G Z B O G Z B O G Z B O G Z B O'),
  'sinn-3': w('G Z B O G Z B O G Z B O G Z B O G Z B O G Z B O'),
}
const NENNT: Record<string, string> = { G: 'einen Grund', Z: 'eine Zeit', B: 'eine Bedingung', O: 'einen Gegensatz' }
const KORB: Record<string, string> = { weil: 'Grund', da: 'Grund', bevor: 'Zeit', als: 'Zeit', bis: 'Zeit', sobald: 'Zeit', seit: 'Zeit', falls: 'Bedingung', sofern: 'Bedingung', obwohl: 'Gegensatz', obschon: 'Gegensatz' }
const GLEICH: Record<string, string[]> = {
  'gleich-1': l('Obwohl es regnet|Weil es kalt ist|Bevor Lea isst|Wenn es regnet|Obwohl Opa müde ist|Weil es laut ist|Bevor der Zug abfährt|Wenn die Sonne scheint|Obwohl es heiss ist|Weil Sara krank ist|Bevor Noah schläft|Wenn Gefahr droht|Obwohl es dunkel ist|Weil es neblig ist|Bevor das Spiel beginnt|Wenn es schneit|Obwohl Lara Angst hat|Weil es stürmt|Bevor das Gewitter kommt|Wenn du Fieber hast|Obwohl es verboten ist|Weil die Strasse glatt ist|Bevor der Winter beginnt|Wenn die Katze Hunger hat'),
  'gleich-2': w('obwohl weil bevor wenn während nachdem bis seit obwohl weil bevor wenn während nachdem bis seit obwohl weil bevor wenn während nachdem bis obwohl'),
  'gleich-3': l('es regnet|Opa alt ist|die Klasse ein Fest feiert|Papa frühstückt|das Wasser kalt ist|Lea Durst hat|Nina erkältet ist|Ali eine Prüfung schreibt|die Klasse Pause macht|die Kinder laut sind|die Schule Ferien hat|der Mond voll ist|Sara abfliegt|Noah einen Film schaut|Emma Hunger hat|es stark schneit|jemand anruft|Oma umzieht|es oft regnet|das Team gewinnt|der Wind stark weht|der Zug fährt|Papa einkauft|der Verkehr stark ist'),
}
const AUCH: Record<string, string[]> = { obwohl: ['obschon', 'obgleich'], weil: ['da'], bevor: ['ehe'], wenn: ['falls'], während: [], nachdem: ['sobald'], bis: [], seit: ['seitdem'] }
const LEVEL6 = NEBENSATZ_VORLAGEN.filter((v) => v.startsWith('nebensatz6-'))
const liste = (name: string): Aufgabe[] => nebensatzAufgaben(`nebensatz6-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`nebensatz6-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const wort = (k: string) => (k === 's' ? 'das' : 'dass')

describe('Haupt- und Nebensätze Level 6', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    expect(LEVEL6).toHaveLength(4)
    for (const v of LEVEL6) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4)
      }
    }
  })

  it('«das» oder «dass» stimmt mit der Lösung von Hand überein, das falsche Wort bekommt einen Tipp', () => {
    liste('das-1').forEach((a, i) => expect(loesung(a), a.id).toBe(wort(S_ODER_SS['das-1'][i])))
    for (const name of ['das-2', 'das-3']) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sFall'), soll = S_ODER_SS[name][i].split(',').map(wort)
      expect(s.richtig.map((x) => x.toLowerCase()), a.id).toEqual(soll)
      soll.forEach((r, k) => {
        for (const x of [r === 'das' ? 'dass' : 'das', 'was', 'welches', 'dieses', 'Banane']) {
          const p = pruefeSpielS(s, s.richtig.map((y, m) => (m === k ? x : y)))
          expect(p.richtig, `${a.id} ${x}`).toBe(false); expect(p.rueck, `${a.id} ${x}`).toBeTruthy(); expect(p.rueck, `${a.id} ${x}`).not.toMatch(x === 'Banane' ? /^$/ : new RegExp(`«${r}»`))
        }
      })
    })
  })

  it('Die Ersatzprobe und die Wortart jeder Lücke stimmen mit der Lösung von Hand überein', () => {
    liste('probe-1').forEach((a, i) => expect(loesung(a), a.id).toMatch({ w: /^«welches» passt.*«das»/, d: /^«dieses» passt.*«das»/, x: /^Keines.*«dass»/ }[PROBE[i]]!))
    liste('probe-2').forEach((a, i) => {
      const s = spiel(a, 'sKoerbe')
      expect(s.richtig.map((k) => s.koerbe[k][0]).join(''), a.id).toBe(DREI[i])
      expect(s.satz!.filter((x) => x.an), a.id).toHaveLength(3)
      expect(s.tipps, a.id).toHaveLength(3)
    })
  })

  it('Mias Fehler: drei verschiedene Sätze, mindestens einer falsch, jeder richtige Satz darf stehen bleiben', () => {
    liste('probe-3').forEach((a) => {
      const s = spiel(a, 'sFall'), saetze = s.satz.split('\n'), soll = saetze.map((x) => (MIT_SS.some((y) => x.startsWith(y)) ? 'dass' : 'das'))
      expect(new Set(saetze).size, a.id).toBe(3)
      expect(s.richtig.map((x) => x.toLowerCase()), `${a.id} ${s.satz}`).toEqual(soll)
      const falsch = soll.map((_, k) => k).filter((k) => s.vorgabe![k] !== s.richtig[k])
      expect(falsch.length, a.id).toBeGreaterThan(0)
      for (const k of soll.map((_, m) => m)) {
        const p = pruefeSpielS(s, s.richtig.map((y, m) => (m === k ? (soll[k] === 'das' ? 'dass' : 'das') : y)))
        expect(p.richtig, a.id).toBe(false); expect(p.rueck, a.id).toMatch(falsch.includes(k) ? /fehlt noch/ : /Passt dort «dieses» oder «welches»/)
      }
    })
  })

  it('Der Sinn des Nebensatzes stimmt mit der Lösung von Hand überein', () => {
    for (const [name, soll] of Object.entries(SINN)) liste(name).forEach((a, i) => expect(loesung(a), a.id).toBe(NENNT[soll[i]]))
    liste('sinn-2').forEach((a) => {
      const s = spiel(a, 'sKoerbe')
      expect(new Set(s.karten).size, a.id).toBe(5); expect(new Set(s.richtig).size, a.id).toBe(4)
      s.karten.forEach((k, i) => expect(s.koerbe[s.richtig[i]], `${a.id} ${k}`).toBe(KORB[k.split(' ')[0]]))
    })
  })

  it('Dasselbe mit einem Nebensatz: Lösung von Hand, gleichbedeutende Wörter zählen, jeder typische Fehler hat einen Tipp', () => {
    liste('gleich-1').forEach((a, i) => expect(loesung(a).startsWith(`${GLEICH['gleich-1'][i]}, `), a.id).toBe(true))
    liste('gleich-2').forEach((a, i) => {
      const s = spiel(a, 'sFall'), r = GLEICH['gleich-2'][i], auch = [r, ...AUCH[r]]
      expect(s.richtig[0].toLowerCase(), a.id).toBe(r)
      for (const x of auch) expect(pruefeSpielS(s, [x]).richtig, `${a.id} ${x}`).toBe(true)
      for (const x of ['trotz', 'wegen', 'denn', 'deshalb', 'damit', 'dass', 'Banane', ...Object.keys(AUCH).filter((y) => y !== r && !(r === 'nachdem' && y === 'wenn'))]) {
        const p = pruefeSpielS(s, [x])
        expect(p.richtig, `${a.id} ${x}`).toBe(false); expect(p.rueck, `${a.id} ${x}`).toBeTruthy(); expect(p.rueck, `${a.id} ${x}`).not.toContain(`«${r}»`)
      }
    })
    liste('gleich-3').forEach((a, i) => {
      const s = spiel(a, 'sFall'), r = GLEICH['gleich-3'][i], teile = r.split(' '), verb = teile.at(-1)!, u = Array.isArray(s.umstellen) ? s.umstellen[0] : s.umstellen!
      expect(s.richtig, a.id).toEqual([r])
      for (const x of [r, `${r}.`, `${u.vorn} ${r}`, `${u.vorn} ${r}, ${u.hinten}`]) expect(pruefeSpielS(s, [x]).richtig, `${a.id} ${x}`).toBe(true)
      const falsch = [[...teile.slice(0, -1), u.grundform!].join(' '), teile.slice(0, -1).join(' '), `${r} Banane`, ...(teile.length > 2 && !/^(der|die|das)$/.test(teile[0]) ? [[teile[0], verb, ...teile.slice(1, -1)].join(' ')] : [])]
      for (const x of falsch) { const p = pruefeSpielS(s, [x]); expect(p.richtig, `${a.id} ${x}`).toBe(false); expect(p.rueck, `${a.id} ${x}`).toBeTruthy(); expect(p.rueck, a.id).not.toContain(r) }
    })
  })

  it('Die Bilder mit einer Lücke zeigen den ganzen Satz der Aufgabe, nichts fehlt und nichts steht doppelt', () => {
    for (const s of [1, 2, 3]) for (const a of liste(`gleich-${s}`)) {
      const b = wortartenWeg(a)![0].bild
      if (b?.art !== 'wortprobe') throw new Error(a.id)
      expect([b.satz[0], b.form, b.satz[1]].filter(Boolean).join(' ').replace(/ ([.,])/g, '$1'), a.id).toBe(a.frage.split('»')[0].slice(1))
    }
    for (const a of nebensatzAufgaben('nebensatz6-das')) for (const k of wortartenWeg(a)!) {
      if (k.bild?.art !== 'wortprobe') continue
      const satz = a.spiel ? spiel(a, 'sFall').satz : a.frage.split('»')[0].slice(1), glatt = (t: string) => t.toLowerCase().replace(/□|…|\b(das|dass|dieses|welches)\b/g, '').replace(/[ ]+/g, '')
      expect(glatt([k.bild.satz[0], k.bild.form, k.bild.satz[1]].join(' ')), a.id).toBe(glatt(satz))
    }
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of LEVEL6) for (const a of nebensatzAufgaben(v)) {
      const karten = wortartenWeg(a)!
      expect(karten.length, a.id).toBeGreaterThan(1)
      karten.forEach((k, i) => {
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor && k.bild && 'nach' in vor && 'vor' in k.bild && 'teile' in vor && 'teile' in k.bild && JSON.stringify(vor.teile) === JSON.stringify(k.bild.teile)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
