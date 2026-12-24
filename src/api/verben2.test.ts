import { describe, expect, it } from 'vitest'
import { nurWort, pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { verbenAufgaben, VERBEN_VORLAGEN } from './verben'
import { wortartenAufgaben, wortartenWeg } from './wortarten'

type Art<A> = Extract<SpracheSpiel, { art: A }>
const STUFE2 = VERBEN_VORLAGEN.filter((v) => v.startsWith('verben2')), [SORTIEREN, FINDEN, TIPPEN, GESCHICHTE] = STUFE2
const von = <A extends SpracheSpiel['art']>(v: string, s: number) => verbenAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<A> }))

/* Von Hand, unabhängig vom Code: unregelmässige Verben mit «er heute» und «er gestern» */
const STARK = `beginnen beginnt begann|beissen beisst biss|biegen biegt bog|bitten bittet bat|blasen bläst blies|bleiben bleibt blieb|brechen bricht brach|brennen brennt brannte|bringen bringt brachte|denken denkt dachte
entkommen entkommt entkam|erschrecken erschrickt erschrak|essen isst ass|fahren fährt fuhr|fallen fällt fiel|fangen fängt fing|finden findet fand|fliegen fliegt flog|fliehen flieht floh|fressen frisst frass|frieren friert fror
geben gibt gab|gehen geht ging|gewinnen gewinnt gewann|giessen giesst goss|graben gräbt grub|greifen greift griff|halten hält hielt|heben hebt hob|helfen hilft half|kennen kennt kannte|kommen kommt kam|kriechen kriecht kroch
laden lädt lud|laufen läuft lief|lesen liest las|liegen liegt lag|nehmen nimmt nahm|nennen nennt nannte|pfeifen pfeift pfiff|reissen reisst riss|reiten reitet ritt|rennen rennt rannte|rufen ruft rief
schiessen schiesst schoss|schlafen schläft schlief|schlagen schlägt schlug|schleichen schleicht schlich|schliessen schliesst schloss|schneiden schneidet schnitt|schreiben schreibt schrieb|schreien schreit schrie
schweigen schweigt schwieg|schwimmen schwimmt schwamm|sehen sieht sah|singen singt sang|sinken sinkt sank|sitzen sitzt sass|sprechen spricht sprach|springen springt sprang|stehen steht stand|stehlen stiehlt stahl|steigen steigt stieg
streiten streitet stritt|treffen trifft traf|trinken trinkt trank|verlieren verliert verlor|verschwinden verschwindet verschwand|verstehen versteht verstand|werfen wirft warf|wissen weiss wusste|zerreissen zerreisst zerriss|ziehen zieht zog`
  .split(/[|\n]/).map((x) => x.split(' '))
const MIT_E = 'arbeiten antworten atmen baden landen leiten leuchten melden öffnen rechnen reden regnen retten warten zeichnen'.split(' ')
const stark = (v: string) => STARK.find((x) => x[0] === v)
const stamm = (v: string) => (/e[lr]n$/.test(v) ? v.slice(0, -1) : v.slice(0, -2))
const gestern = (v: string) => stark(v)?.[2] ?? `${stamm(v)}${MIT_E.includes(v) ? 'e' : ''}te`
const heute = (v: string) => stark(v)?.[1] ?? `${stamm(v)}${MIT_E.includes(v) ? 'e' : ''}t`
/** Steht vor der Lücke ein Wort in der Mehrzahl? */
const mehrzahl = (satz: string) => /\b(wir|alle\b|Kinder|Eltern|Zwerge|Mäuse|Räuber □ im D|Ameisen|Freunde|Wölfe|Brüder)/.test(satz) && !/^(Zum Fest|Der Pilot|Die Läuferin)/.test(satz)
const inPerson = (h: string, satz: string) => (mehrzahl(satz) ? `${h}${h.endsWith('e') ? 'n' : 'en'}` : h)

describe('Verben und Zeitformen, Level 2', () => {
  it('24 Aufgaben pro Schwierigkeit, kein Satz doppelt', () => {
    const l = STUFE2.flatMap((v) => [1, 2, 3].flatMap((s) => { const x = von(v, s); expect(x, `${v} ${s}`).toHaveLength(24); return x.map(({ s: y }) => (y.art === 'sKoerbe' ? [...(y.karten as string[])].sort().join(' ') : spielTextS(y, spielLoesungS(y)))) }))
    const alt = [...VERBEN_VORLAGEN.filter((v) => v.startsWith('verben1')).flatMap(verbenAufgaben), ...['wortarten2-anmalen', 'wortarten2-verbteile', 'wortarten2-fehler'].flatMap(wortartenAufgaben)].map((a) => (a.spiel ? spielTextS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)) : ''))
    expect(l.filter((x, i) => l.indexOf(x) !== i || alt.includes(x))).toEqual([])
    for (const t of STUFE2.flatMap(verbenAufgaben)) expect(JSON.stringify([t.frage, t.antworten.map((x) => x.feedback), t.hinweise, wortartenWeg(t).map((k) => [k.titel, k.auftrag, k.lob])]), t.id).not.toMatch(/[<>{}*□|~@]|undefined| {2}/)
  })
  it('Sortieren: Körbe stimmen, beide Körbe kommen vor', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sKoerbe'>(SORTIEREN, s)) {
      const karten = x.karten as string[]
      expect(karten, a.id).toHaveLength(3 + s)
      expect(new Set(karten).size, a.id).toBe(3 + s)
      expect(new Set(x.richtig).size, a.id).toBe(2)
      karten.forEach((k, i) => expect(!!x.richtig[i], `${a.id} ${k}`).toBe(!!stark(k.toLowerCase())))
    }
  })
  it('Finden: markiert sind genau Präsens (12) und Präteritum (13)', () => {
    const praet = new Set([...STARK.map((x) => x[2]), 'war', 'schien', 'gefiel', 'schmolz']), istPraet = (w: string) => praet.has(w) || praet.has(w.replace(/e?n$/, '')) || /te[n]?$/.test(w)
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(FINDEN, s)) {
      const da = x.richtig.flatMap((r, i) => (r ? [{ r, w: nurWort(x.woerter[i]) }] : []))
      expect(da.map((d) => d.r).sort(), a.id).toEqual(s === 1 ? ['13'] : s === 2 ? ['13', '13'] : ['12', '13'])
      const p = da.find((d) => d.r === '13')!
      expect(istPraet(p.w), `${a.id} ${p.w}`).toBe(true)
      if (s === 3) expect(istPraet(da.find((d) => d.r === '12')!.w), a.id).toBe(false)
      if (s === 2) expect(da[1].w, a.id).toMatch(/^(ab|an|auf|aus|ein|hin|mit|um|vor|weg|zurück)$/)
      expect(pruefeSpielS(x, spielLoesungS(x)).richtig, a.id).toBe(true)
    }
  })
  it('Tippen und Erzählen: Formen neu nachgerechnet', () => {
    for (const v of [TIPPEN, GESCHICHTE]) for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(v, s)) {
      const zwei = v === TIPPEN && s === 3
      if (zwei) {
        const [h, vorn] = x.richtig, verb = x.grund[0].slice(vorn.length)
        expect(x.grund[0].startsWith(vorn), a.id).toBe(true)
        expect(h, a.id).toBe(inPerson(gestern(verb), x.satz))
      } else {
        if (v === GESCHICHTE) expect(x.richtig, a.id).toHaveLength(s)
        x.richtig.forEach((h, i) => expect(h, a.id).toBe(inPerson(gestern(x.grund[i]), x.satz)))
        if (v === TIPPEN) expect(!!stark(x.grund[0]), a.id).toBe(s === 2)
        else if (s > 1) expect(x.grund.some(stark), a.id).toBe(true)
        x.vorgabe?.forEach((h, i) => expect(h, a.id).toBe(/^Ich/.test(x.satz) ? `${stamm(x.grund[i])}e` : mehrzahl(x.satz) ? x.grund[i] : heute(x.grund[i])))
      }
      expect(pruefeSpielS(x, x.richtig).richtig, a.id).toBe(true)
      /* Kein Tipp nennt die Lösung, und keine richtige Form hat einen Tipp */
      x.richtig.filter((h) => h.length > 3).forEach((h) => { for (const t of x.verb!) for (const tipp of Object.values(t)) expect(tipp.split(/[^a-zäöüA-ZÄÖÜ]+/), a.id).not.toContain(h) })
    }
  })
  it('Rückmeldungen passen zum Fehler', () => {
    const suche = (v: string, s: number, t: string) => von<'sFall'>(v, s).find((x) => x.s.satz.startsWith(t))!.s, r = (x: SpracheSpiel, ein: string[]) => pruefeSpielS(x, ein).rueck
    const geht = suche(TIPPEN, 2, 'Gestern □ er früh')
    expect(r(geht, ['geht'])).toBe('Das ist heute. Schreibe, was gestern geschah.')
    expect(r(geht, ['gehte'])).toBe('Dieses Verb ist unregelmässig. Der Vokal ändert sich.')
    expect(r(geht, ['gingte'])).toBe('Der Anfang stimmt. Hier kommt kein «-te» dazu.')
    expect(r(geht, ['gegangen'])).toBe('Diese Form braucht «ist» oder «hat». Gesucht ist ein Verb, das allein steht.')
    const spiel = suche(TIPPEN, 3, 'Das Spiel')
    expect(r(spiel, ['anfing', 'an'])).toBe('Das Verb hat zwei Teile. Der zweite gehört an den Schluss.')
    expect(r(spiel, ['fing', 'fangen'])).toBe('Schreibe in die zweite Lücke den vorderen Teil des Verbs.')
    expect(r(suche(GESCHICHTE, 2, 'Ein Hund'), ['sah', 'rennt'])).toBe('«rennt» ist noch Präsens. Sage: Gestern … er.')
    const male = (s: number, i: number[], f: string) => { const x = von<'sSatz'>(FINDEN, s)[0].s; return r(x, x.woerter.map((_, k) => (i.includes(k) ? f : ''))) }
    expect(male(1, [1], '13')).toBe('«lacht» passt zu «heute». Welches Verb passt zu «gestern»?')
    expect(male(2, [2], '13')).toBe('Das Verb hat noch einen Teil. Lies den Satz bis zum Schluss.')
    expect(male(3, [5], '13')).toBe('«krank» ist hier kein Verb.')
    expect(male(3, [1], '12')).toBe('Ein Verb fehlt noch. Lies den Satz bis zum Schluss.')
    const k = von<'sKoerbe'>(SORTIEREN, 1)[0].s
    expect(r(k, spielLoesungS(k).map((x) => (x === '0' ? '1' : '0')))).toMatch(/Prüfe «[A-ZÄÖÜ]+»\. Sage: Gestern … er\./)
  })
  it('Jede Erklärung hat mindestens zwei Schritte zum Mitmachen', () => {
    for (const v of STUFE2) for (const a of verbenAufgaben(v)) {
      const k = wortartenWeg(a)
      expect(k.length, a.id).toBeGreaterThan(2)
      for (const x of k.slice(0, -1)) if (x.wahl) {
        expect(x.wahl, `${a.id} ${x.titel}`).toContain(x.richtig)
        expect(new Set(x.wahl).size, `${a.id} ${x.titel}`).toBe(x.wahl.length)
        expect(x.tipp, a.id).not.toBe('')
      }
    }
  })
})
