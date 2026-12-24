import { describe, expect, it } from 'vitest'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { verbenAufgaben, VERBEN_VORLAGEN } from './verben'
import { wortartenWeg } from './wortarten'

type Art<A> = Extract<SpracheSpiel, { art: A }>
const STUFE5 = VERBEN_VORLAGEN.filter((v) => v.startsWith('verben5')), [FUTUR, BILDEN, ZUERST, PLUSQUAM] = STUFE5
const von = <A extends SpracheSpiel['art']>(v: string, s: number) => verbenAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<A> }))
/** Der ganze Satz, die Lücken gefüllt */
const text = (a: { spiel?: unknown }) => { const s = a.spiel as { satz?: string; woerter?: string[]; richtig: string[] } | undefined; let i = 0; return s?.satz?.replace(/□/g, () => s.richtig[i++]) ?? s?.woerter?.join(' ') }
const nur = (w: string) => w.replace(/[.,]/g, '')

/* Von Hand, unabhängig vom Code */
const INFINITIVE = new Set(`anrufen gewinnen helfen regnen finden schlafen abholen schreiben abfahren singen reisen bellen lachen backen verkaufen treffen verteilen aufstehen holen fliegen schmelzen kaufen schaffen halten platzen putzen kommen mähen bleiben teilnehmen beobachten anhalten fangen erzählen freuen reparieren
anziehen leuchten feiern kochen decken umkehren essen staunen üben donnern trinken spielen machen überschwemmen erklären einschlafen basteln mitnehmen arbeiten ausrutschen wandern einladen schaukeln brauchen schreien tanzen bauen eröffnen beginnen trocknen`.split(/\s+/))
const WERDEN = { ich: 'werde', du: 'wirst', wir: 'werden', ihr: 'werdet' } as Record<string, string>
/** Infinitiv, Hilfsverb und Partizip: h = haben, s = sein */
const PARTIZIP = Object.fromEntries(`essen h gegessen|spielen h gespielt|kochen h gekocht|lesen h gelesen|kaufen h gekauft|schreiben h geschrieben|putzen h geputzt|finden h gefunden|trinken h getrunken|lernen h gelernt|sehen h gesehen|packen h gepackt|singen h gesungen|fragen h gefragt|bauen h gebaut|schlafen h geschlafen|suchen h gesucht|nehmen h genommen|machen h gemacht|werfen h geworfen|giessen h gegossen|waschen h gewaschen|zählen h gezählt|schneiden h geschnitten
gehen s gegangen|helfen h geholfen|fahren s gefahren|rufen h gerufen|fallen s gefallen|fangen h gefangen|kommen s gekommen|schliessen h geschlossen|wachsen s gewachsen|treffen h getroffen|fliegen s geflogen|arbeiten h gearbeitet|klettern s geklettert|sammeln h gesammelt|bleiben s geblieben|warten h gewartet|springen s gesprungen|reparieren h repariert|laufen s gelaufen|verlieren h verloren|steigen s gestiegen|stehlen h gestohlen|wandern s gewandert|beissen h gebissen
aufhören h aufgehört|ankommen s angekommen|aufräumen h aufgeräumt|einschlafen s eingeschlafen|aussteigen s ausgestiegen|anrufen h angerufen|aufwachen s aufgewacht|einkaufen h eingekauft|abfahren s abgefahren|vorlesen h vorgelesen|hinfallen s hingefallen|zuhören h zugehört|wegfliegen s weggeflogen|austrinken h ausgetrunken|auswandern s ausgewandert|abwaschen h abgewaschen|zurückkommen s zurückgekommen|aufmachen h aufgemacht|einsteigen s eingestiegen|aufessen h aufgegessen|weglaufen s weggelaufen|anziehen h angezogen|ausblasen h ausgeblasen|umkehren s umgekehrt`.split(/[|\n]/).map((x) => { const [v, h, p] = x.split(' '); return [v, [h, p]] }))
const MEHRERE = /^(die (kinder|gäste|biber|enten|frauen|störche|wanderer)|alle)\b/i

describe('Verben und Zeitformen, Level 5', () => {
  it('hat vier Vorlagen mit je 24 verschiedenen Aufgaben pro Schwierigkeit', () => {
    expect(STUFE5).toHaveLength(4)
    for (const v of STUFE5) for (const s of [1, 2, 3]) {
      const l = verbenAufgaben(v).filter((a) => a.schwierigkeit === s)
      expect(l, v).toHaveLength(24)
      expect(new Set(l.map((a) => JSON.stringify([a.frage, text(a)]))).size, `${v} ${s}`).toBe(24)
    }
  })
  it('malt «werden» nur als Futur an, wenn ein Infinitiv im gleichen Teilsatz steht', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(FUTUR, s)) {
      let anfang = 0
      x.woerter.forEach((w, i) => {
        const weiter = x.woerter[i + 1] === 'und' && !/,$/.test(w)
        if (!/[.,]$/.test(w) && !weiter) return
        const teil = Array.from({ length: i + 1 - anfang }, (_, k) => anfang + k); anfang = i + 1
        const inf = teil.filter((k) => INFINITIVE.has(nur(x.woerter[k])))
        for (const k of teil) {
          const wort = nur(x.woerter[k]), werden = /^(werden?|wirst|wird|werdet)$/.test(wort), soll = werden ? (inf.length ? '16' : '12') : s === 3 && inf.includes(k) ? '16' : ''
          expect(x.richtig[k], `${a.id} ${x.woerter.join(' ')} (${wort})`).toBe(soll)
        }
      })
    }
  })
  it('bildet das Futur richtig', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(BILDEN, s)) {
      const wer = x.satz.split(' □')[0], [h, inf] = x.richtig
      const soll = WERDEN[wer.toLowerCase()] ?? (/^Die (Hunde|Gäste|Blumen|Glocken|Leute|Störche)$/.test(wer) ? 'werden' : 'wird')
      expect(h, `${a.id} ${wer}`).toBe(soll)
      expect(inf, a.id).toMatch(/^[a-zäöü]+(en|ern|eln)$/)
      expect(inf, a.id).not.toMatch(/^(ge|auf|an|ein|aus|ab|zu|mit|weg|vor|um|zurück)?ge(?!ben)[a-zäöü]+$/)
    }
  })
  it('nennt zuerst, was im Plusquamperfekt steht', () => {
    for (const s of [1, 2, 3]) for (const { a } of von(ZUERST, s)) {
      expect(a.antworten!, a.id).toHaveLength(4)
      const satz = /«(.*)»/.exec(a.frage)![1], teile = satz.split(/, |\. /).map((t) => t.replace('.', ''))
      const vorher = teile.filter((t) => /\b(hatten?|waren?|war)\b/.test(t) && t.split(' ').some((w) => /^(\p{L}+ge|ge|ver|ent|be|er)\p{L}+(t|en)$/u.test(w) && !/^(gelernten|erst)$/.test(w)))
      expect(vorher, satz).toHaveLength(1)
      /* Von den zwei Ereignissen passt die richtige Antwort besser zum Teilsatz im Plusquamperfekt */
      const treffer = (t: string) => { const l = new Set(vorher[0].toLowerCase().split(' ')); return t.toLowerCase().replace('.', '').split(' ').filter((w) => l.has(w)).length }
      const ereignisse = a.antworten!.filter((x) => !/^(Beides|Das kann)/.test(x.text)), richtig = a.antworten![a.richtig as number]
      expect(ereignisse, a.id).toContain(richtig)
      /* Kommt das andere Subjekt im Satz nur als Fürwort vor, zählt das Verb: es darf nicht wörtlich im Teilsatz stehen */
      const andere = ereignisse.find((x) => x !== richtig)!
      expect(treffer(richtig.text), `${satz} → ${richtig.text}`).toBeGreaterThanOrEqual(Math.min(1, treffer(andere.text)))
      const rest = teile.filter((t) => t !== vorher[0]).join(' ').toLowerCase().split(' '), verb = andere.text.replace('.', '').toLowerCase().split(' ')
      expect(verb.filter((w) => rest.includes(w)).length, `${satz} → nicht ${andere.text}`).toBeGreaterThan(0)
    }
  })
  it('bildet das Plusquamperfekt richtig', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(PLUSQUAM, s)) {
      const [hilfs, part] = s === 3 ? [...x.richtig].reverse() : x.richtig, verb = x.grund![0], [h, p] = PARTIZIP[verb] ?? []
      expect(part, `${a.id} ${verb}`).toBe(p)
      const wer = x.satz.replace(/^Nachdem /, '').split(' ').slice(0, 2).join(' '), erst = wer.split(' ')[0].toLowerCase()
      const mehr = erst === 'wir' || MEHRERE.test(wer), endung = erst === 'du' ? 'st' : erst === 'ihr' ? 't' : mehr ? 'en' : ''
      expect(hilfs, `${a.id} ${x.satz}`).toBe(h === 'h' ? `hatte${mehr ? 'n' : endung}` : `war${endung}`)
    }
  })
  it('nimmt die eigene Lösung an und lehnt andere Formen mit einem Tipp ab', () => {
    for (const v of STUFE5) for (const a of verbenAufgaben(v)) if (a.spiel) {
      const s = a.spiel as SpracheSpiel
      expect(pruefeSpielS(s, spielLoesungS(s)).richtig, a.id).toBe(true)
      if (s.art !== 'sFall') continue
      expect(pruefeSpielS(s, spielLoesungS(s).map(() => 'xyz')).richtig, a.id).toBe(false)
      expect(s.verb!.every((l, k) => !(s.richtig[k] in l)), a.id).toBe(true)
      /* Ein Tipp darf das Wort nennen, das das Kind selbst geschrieben hat, aber keine andere Lösung */
      for (const [k, t] of [...s.verb!.flatMap((x) => Object.entries(x)), ...s.eigen!.map((x) => ['', x])]) for (const r of s.richtig) if (!t.startsWith(`«${r}»`) || r.replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue') !== k && r !== k) expect(t, `${a.id} ${r}`).not.toContain(`«${r}»`)
    }
  })
  it('braucht keinen Satz aus einem früheren Level', () => {
    const alt = new Set(VERBEN_VORLAGEN.filter((v) => !v.startsWith('verben5')).flatMap((v) => verbenAufgaben(v).map(text)).filter(Boolean))
    for (const v of STUFE5) for (const a of verbenAufgaben(v)) expect(alt.has(text(a)), a.id).toBe(false)
  })
  it('hat für jede Aufgabe eine Erklärung mit lösbaren Karten', () => {
    for (const v of STUFE5) for (const a of verbenAufgaben(v)) {
      expect(wortartenWeg(a)?.length ?? 0, a.id).toBeGreaterThan(2)
      for (const k of wortartenWeg(a)!) if (k.art === 'wahl') {
        expect(k.wahl!.length, `${a.id} ${k.titel}`).toBeGreaterThan(1)
        expect(new Set(k.wahl).size, `${a.id} ${k.titel}`).toBe(k.wahl!.length)
        expect(k.wahl, `${a.id} ${k.titel}`).toContain(k.richtig)
      }
    }
  })
})
