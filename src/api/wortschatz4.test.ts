import { describe, expect, it } from 'vitest'
import { wortartenWeg } from './wortarten'
import { wortschatzAufgaben } from './wortschatz'
import { HEISST4 } from './wortschatz4'
import { pruefeSpielS, type SpracheSpiel } from './spracheSpiel'
import type { Aufgabe } from './types'

/** Die Lösungen, hier noch einmal von Hand aufgeschrieben (nicht aus dem Code übernommen) */
const PAARE: Record<string, string> = {
  gleich1: 'schnell-rasch klug-schlau kaputt-defekt hübsch-schön mutig-tapfer schmutzig-dreckig gemein-fies leise-still billig-günstig seltsam-komisch spannend-aufregend Angst-Furcht Arzt-Doktor Lärm-Krach Streit-Zank Junge-Bub Velo-Fahrrad Trottoir-Gehweg Abfall-Müll Weg-Pfad öffnen-aufmachen weinen-heulen werfen-schmeissen schauen-gucken',
  gleich2: 'erhalten-bekommen verstehen-begreifen antworten-erwidern reparieren-flicken erlauben-gestatten vermuten-annehmen verbergen-verstecken notieren-aufschreiben erblicken-entdecken ängstlich-furchtsam nützlich-hilfreich sorgfältig-gründlich vorsichtig-behutsam ständig-dauernd sofort-gleich plötzlich-unerwartet häufig-oft gewaltig-riesig Fehler-Irrtum Ende-Schluss Stille-Ruhe Kraft-Stärke Wut-Zorn Beruf-Job',
  gegenteil1: 'hell-dunkel gross-klein lang-kurz schnell-langsam voll-leer oben-unten vorne-hinten krank-gesund laut-leise nass-trocken sauber-schmutzig reich-arm früh-spät mutig-ängstlich stark-schwach teuer-billig fleissig-faul Anfang-Ende Tag-Nacht kommen-gehen lachen-weinen kaufen-verkaufen finden-verlieren öffnen-schliessen',
}
const GETIPPT: Record<string, string> = {
  ersetzen2: 'hält startet dreckig froh klug Bub leise gross witzig schaut schreit bekommt versteht flickt lebt Lärm Müll Ende Velo Glace Wut oft nie schön',
  gegenteil2: 'aus zu hinaus hinunter rechts aussen nie wenig nichts ohne hinter unter verliert verkauft sinkt verbietet antwortet friert schlecht schmal dünn abends Feind Winter',
  gegenteil3: 'frisch,jung neu,jung weich,mild stumpf,mild unscharf,stumpf sauer,salzig niedrig,tief flach,hoch alt,schmutzig weich,locker besetzt,gefangen rau,lockig krumm,ungerade nass,saftig fein,sanft trüb,unklar zahm,ruhig weit,breit kurz,eng hügelig,tief scharf,streng fest,streng zäh,rau richtig,echt',
  bauen1: 'unglücklich unfreundlich ungesund unehrlich unruhig unbequem unsicher unhöflich unpünktlich unmöglich unwichtig unsauber ungeduldig unzufrieden unbekannt unbeliebt ungerecht ungemütlich unsichtbar undeutlich ungeschickt unvorsichtig unnötig uninteressant',
  bauen2: 'humorlos geschmacklos gefühllos lieblos lustlos kraftlos rücksichtslos respektlos hoffnungslos fantasielos wertlos wirkungslos verantwortungslos schwunglos ausdruckslos würdelos stillos taktlos geräuschlos mühelos erfolglos fehlerlos schmerzlos farblos',
}
const UN = 'klar zufrieden reif echt treu geduld wahr frei scharf ruhe gleich dankbar gerade ordnung heimlich genau ehrlich recht höflich nötig wichtig glück bekannt gern ruhig möglich sauber schuld gesund bequem sicher gültig beliebt schuldig freundlich schön vorsichtig pünktlich geschickt sichtbar bewusst gerecht deutlich geduldig glücklich interessant sportlich'.split(' ')
const MISS = 'trauen achten verstehen gönnen fallen erfolg deuten ernte billigen klang'.split(' ')

const liste = (art: string, s: number): Aufgabe[] => wortschatzAufgaben(`wortschatz4-${art}`).filter((a) => a.id.startsWith(`wortschatz4-${art}-${s}-`))
const spiel = (a: Aufgabe) => a.spiel as SpracheSpiel
const TYPEN = ['gleich', 'ersetzen', 'gegenteil', 'bauen']

describe('Wortschatz Level 4', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben', () => {
    for (const t of TYPEN) for (const s of [1, 2, 3]) {
      const l = liste(t, s)
      expect(l.length).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? ''))).size).toBe(24)
    }
  })

  it('Auswahl: die Lösung stimmt mit der eigenen Liste überein', () => {
    for (const [k, t] of Object.entries(PAARE)) liste(k.slice(0, -1), Number(k.slice(-1))).forEach((a, i) => {
      const [alt, neu] = t.split(' ')[i].split('-')
      expect(a.frage).toContain(`«${alt}»`)
      expect(a.antworten[a.richtig].text).toBe(neu)
    })
  })

  it('Eintippen: die Lösung zählt als richtig, das alte Wort nie, und der Tipp nennt die Lösung nicht', () => {
    for (const [k, t] of Object.entries(GETIPPT)) liste(k.slice(0, -1), Number(k.slice(-1))).forEach((a, i) => {
      const s = spiel(a), soll = t.split(' ')[i].split(',')
      if (s.art !== 'sFall') throw new Error(a.id)
      expect(pruefeSpielS(s, soll).richtig, a.id).toBe(true)
      soll.forEach((_, n) => s.mehr?.[n]?.forEach((w) => expect(pruefeSpielS(s, soll.map((x, m) => (m === n ? w : x))).richtig, `${a.id} ${w}`).toBe(true)))
      expect(pruefeSpielS(s, soll.map(() => s.grund[0])).richtig, a.id).toBe(false)
      const eingaben = [...Object.keys(s.verb![0] ?? {}), 'xyz']
      for (const e of eingaben) {
        const p = pruefeSpielS(s, soll.map((x, n) => (n ? x : e)))
        expect(p.richtig, `${a.id} ${e}`).toBe(false)
        const woerter = p.rueck.toLowerCase().split(/[^a-zäöü]+/)
        // «ohne Mühe» oder «ohne nicht» sind erlaubt, wenn die Lösung selbst nur ein kleines Wort ist
        if (!['ohne', 'nie', 'zu', 'nichts', 'aus'].includes(soll[0])) expect(woerter, `${a.id} ${e}: ${p.rueck}`).not.toContain(soll[0].toLowerCase())
      }
    })
  })

  it('Paare bilden: Es ist egal, welches Paar in welchem Korb liegt', () => {
    for (const a of liste('gleich', 3)) {
      const s = spiel(a)
      if (s.art !== 'sKoerbe') throw new Error(a.id)
      const r = s.richtig.map(String), um = s.richtig.map((x) => String(1 - x))
      expect(pruefeSpielS(s, r).richtig).toBe(true)
      expect(pruefeSpielS(s, um).richtig).toBe(true)
      expect(pruefeSpielS(s, ['0', '0', '0', '1']).richtig).toBe(false)
      const falsch = s.richtig.map((x, i) => (i === s.richtig.indexOf(0) ? '1' : i === s.richtig.indexOf(1) ? '0' : String(x)))
      expect(pruefeSpielS(s, falsch).richtig).toBe(false)
      expect(pruefeSpielS(s, falsch).rueck).toContain('bedeuten nicht das Gleiche')
    }
  })

  it('«un» und «miss»: jede Karte liegt im richtigen Korb', () => {
    for (const a of liste('bauen', 3)) {
      const s = spiel(a)
      if (s.art !== 'sKoerbe') throw new Error(a.id)
      expect(new Set(s.karten).size).toBe(4)
      s.karten.forEach((k, i) => expect((s.richtig[i] ? MISS : UN), `${a.id} ${k}`).toContain(k.toLowerCase()))
    }
  })

  it('jede falsche Antwort hat eine Erklärung', () => {
    for (const t of TYPEN) for (const a of wortschatzAufgaben(`wortschatz4-${t}`)) expect(JSON.stringify([a.antworten, a.spiel, wortartenWeg(a)]), a.id).not.toMatch(/undefined|□[^"]*heisst/)
    for (const v of Object.values(HEISST4)) expect(v.length).toBeGreaterThan(3)
  })

  it('die Erklärung hat Karten zum Mitmachen mit einer richtigen Antwort', () => {
    for (const t of TYPEN) for (const a of wortschatzAufgaben(`wortschatz4-${t}`)) {
      const karten = wortartenWeg(a)!.filter((k) => k.wahl)
      expect(karten.length, a.id).toBeGreaterThanOrEqual(2)
      for (const k of karten) {
        expect(k.wahl!.filter((w) => w === k.richtig).length, a.id).toBe(1)
        expect(new Set(k.wahl).size, a.id).toBe(k.wahl!.length)
      }
    }
  })
})
