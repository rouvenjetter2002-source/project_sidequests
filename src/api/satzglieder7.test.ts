import { describe, expect, it } from 'vitest'
import { satzgliederAufgaben, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Alle Lösungen von Hand geschrieben, nicht aus dem Code übernommen.
    T Attribut, V Adverbiale, O Präpositionalobjekt, S Subjekt, A Akkusativobjekt, D Dativobjekt */
const WAS = 'TOTTDTTVTTOTTDTTVTTOTDTV'
const ZWEITE = 'VOOVVVOVOVVVOOOVOVVVVOVO'
const HAT = 'VTVTVTVTVTVTVTVTVTVTVTVT'
const FEHLT = 'ADSOADSOADSOADSOADSOAASA'
/** Ein Zeichen pro Wort: x gehört zu einem Attribut */
const ANTIPPEN = [
  '.x... .x... .x.... ...x. .x.... ....x. .x.... ...x. .x.... ....x. ....x. .x... ....x. ....x. .x... ....x. .x.... ...x. .x.... .....x. .....x. .x...... ...x. .....x.',
  '..xx. ..xxx.. ..xx... ..xxx.. ..xx... ..xxx... ..xx.. ..xx.. ..xxx... ..xx.. ..xxx.. ..xx.. ..xxx.. ..xx.. ..xx.. ..xx... ..xx.. ..xx.. ..xx.. ..xx... ..xx.. ..xxx. ..xxx.. ..xx...',
  '.x.xx..x. .x.xx.x. .x.xx..x. .x.xx... .x.xx...x. ..xx.x. .x....xx .x....x. .x.xx..x. ..xx..x. .x....xx .x....xx ..xxx...x. .x....xx .x.xx...x. ..xx..x. .x....xx ..xx...x. .x.xx..x. ..xx..x. .x....xx ..xx.x. .x.xx..x. ..x....xx',
].map((x) => x.split(' '))
const UMGESTELLT = ['Am Morgen packt er seinen Rucksack|Auf dem Gipfel isst er sein Brot', 'Im Keller findet sie eine Karte|Unter einem Baum gräbt sie ein Loch', 'Um Mitternacht schleicht er ins Haus|Plötzlich hört er einen Hund', 'Am Eingang sehen wir zwei Papageien|Am Mittag essen wir Pommes', 'Am Morgen bekomme ich ein Paket|Am Abend blase ich die Kerzen aus', 'Zuerst putzt sie das Pferd|Danach reitet sie über die Wiese', 'Nach drei Tagen sieht er eine Insel|Am Strand vergräbt er sein Gold', 'Zuerst holen wir das Mehl|Nach einer Stunde heizen wir den Ofen']
const EINZELN = ['Um acht Uhr gehe ich zur Schule', 'Am Samstag hilft er dem Bauern', 'Jeden Freitag fahren wir ins Hallenbad', 'Nach der Schule sammelt sie Muscheln', 'Nächste Woche treffe ich meine Cousine', 'Nach dem Essen schläft er sofort ein', 'Im Juni laden wir alle Nachbarn ein', 'Am Nachmittag muss sie alles abschreiben']
const KURZ = ['Mein Bruder reparierte sein Velo', 'Der Hund vergräbt einen Knochen', 'Der Donner weckte das Baby', 'Die Detektivin verfolgt den Dieb', 'Der Bäcker holt das Mehl', 'Tim entdeckt ein Reh', 'Nina braucht ihre Handschuhe', 'Papa begegnet dem Lehrer', 'Die Klasse verpasst den Zug', 'Der Löwe folgt dem Zebra', 'Der Schwimmer überquert den See', 'Die Königin besitzt ein Schloss', 'Der Direktor betritt das Zimmer', 'Der Ritter besiegt den Drachen', 'Das Mädchen versteckt das Geschenk', 'Oma vermisst ihre Tasche', 'Der Wächter bewacht das Tor', 'Mein Vater benutzt den Lift', 'Die Katze fängt eine Maus', 'Die Trainerin begrüsst das Team', 'Die Schule bekommt eine Heizung', 'Sara trifft ihren Onkel', 'Der Kran hebt die Kiste', 'Ben findet seinen Schlüssel']
const NAME: Record<string, string> = { T: 'Attribut', S: 'Subjekt', A: 'Akkusativobjekt', D: 'Dativobjekt', V: 'Adverbiale', O: 'Präpositionalobjekt' }

const LEVEL7 = SATZGLIEDER_VORLAGEN.filter((v) => v.startsWith('satzglieder7-'))
const liste = (art: string, s: number): Aufgabe[] => satzgliederAufgaben(`satzglieder7-${art}`).filter((a) => a.id.startsWith(`satzglieder7-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const ohneTrenn = (t: string) => t.replace(/\u00ad/g, '')
const loesung = (a: Aufgabe) => ohneTrenn(a.antworten[a.richtig].text)
const woerter = (t: string) => t.toLowerCase().replace(/[.,«»]/g, '').split(' ').sort()

describe('Satzglieder Level 7', () => {
  it('vier Typen, pro Schwierigkeit 24 verschiedene Aufgaben, die Lösung gilt, Auswahl mit vier Antworten', () => {
    expect(LEVEL7.length).toBe(4)
    for (const v of LEVEL7) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size, `${v} ${s}`).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Attribut oder Satzglied: Lösungen von Hand', () => {
    liste('attribut', 1).forEach((a, i) => expect(loesung(a), a.id).toBe(NAME[WAS[i]]))
    liste('attribut', 2).forEach((a, i) => {
      const x = spiel(a, 'sKoerbe'), im = x.koerbe.map(ohneTrenn)
      expect(x.richtig.map((k) => im[k]).sort(), a.id).toEqual(['Attribut', NAME[ZWEITE[i]]].sort())
      const p = pruefeSpielS(x, x.richtig.map((k) => String((k + 1) % 3)))
      expect(p.richtig, a.id).toBe(false)
      expect(p.rueck, a.id).not.toMatch(/ist (ein|das) (Attribut|Adverbiale|Präp)/)
    })
    liste('attribut', 3).forEach((a, i) => {
      expect(loesung(a), a.id).toContain(`(${NAME[HAT[i]]})`)
      /* Allein vor dem Verb steht nur das Adverbiale */
      expect(/heisst er: «Mit /.test(a.frage), a.id).toBe(HAT[i] === 'V')
    })
  })

  it('Attribute antippen: jedes Wort von Hand, der Tipp verrät kein Attribut', () => {
    for (const s of [1, 2, 3]) liste('antippen', s).forEach((a, i) => {
      const x = spiel(a, 'sSatz')
      expect(x.richtig.map((r) => (r ? 'x' : '.')).join(''), `${a.id} ${x.woerter.join(' ')}`).toBe(ANTIPPEN[s - 1][i])
      const f = String(x.farben[0])
      x.richtig.forEach((r, k) => {
        const p = pruefeSpielS(x, x.richtig.map((y, j) => (j === k ? (r ? '' : f) : y)))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck.length, a.id).toBeGreaterThan(10)
        x.woerter.forEach((w, j) => x.richtig[j] && j !== k && w.length > 3 && expect(p.rueck.replace(/^Zu «.+?» gehört noch mehr/, ''), a.id).not.toContain(`«${w}»`))
      })
    })
  })

  it('Satzanfänge: Verb an zweiter Stelle, gleiche Wörter wie vorher, Stichproben von Hand', () => {
    for (const a of liste('anfang', 1)) {
      const alt = a.frage.slice(1, a.frage.indexOf('»')).split('. ')[1]
      expect(woerter(loesung(a)), a.id).toEqual(woerter(alt))
      expect(a.antworten.filter((x) => woerter(x.text).join() === woerter(alt).join()).length, a.id).toBe(4)
    }
    liste('anfang', 2).forEach((a, i) => {
      if (EINZELN[i]) expect(loesung(a), a.id).toBe(`${EINZELN[i]}.`)
      const x = spiel(a, 'sFall')
      expect(pruefeSpielS(x, [loesung(a)]).richtig, a.id).toBe(true)
      expect(woerter(loesung(a)), a.id).toEqual(woerter(a.frage.slice(1, a.frage.indexOf('»')).split('. ')[1]))
    })
    liste('anfang', 3).forEach((a, i) => {
      const x = spiel(a, 'sFall'), l = spielLoesungS(x)
      if (UMGESTELLT[i]) expect(loesung(a), a.id).toBe(`${UMGESTELLT[i].replace('|', '. ')}.`)
      /* Nur das zweite Feld falsch: Der Tipp gehört zum zweiten Satz und zeigt ihn nicht */
      const p = pruefeSpielS(x, [l[0], l[1].split(' ').reverse().join(' ')])
      expect(p.richtig, a.id).toBe(false)
      expect(p.rueck, a.id).not.toContain(l[1])
      expect(x.zweite, a.id).toBeTruthy()
    })
  })

  it('Ausbauen und kürzen: Lösungen von Hand', () => {
    for (const a of liste('kuerzen', 1)) {
      const x = spiel(a, 'sPlan')
      expect(x.karten.length, a.id).toBe(4)
      expect(new Set(x.karten).size, a.id).toBe(4)
      const l = x.loesungen[0], p = pruefeSpielS(x, x.karten.map((_, k) => (l[0] === k ? '1' : l[1] === k ? '0' : '')))
      expect(p.richtig, a.id).toBe(false)
      expect(p.rueck, a.id).not.toContain('■')
    }
    liste('kuerzen', 2).forEach((a, i) => {
      const x = spiel(a, 'sSatz')
      expect(woerter(x.woerter.filter((_, k) => !x.richtig[k]).join(' ')), a.id).toEqual(woerter(KURZ[i]))
      expect(a.antworten[0].feedback, a.id).toContain(`«${KURZ[i]}.»`)
    })
    liste('kuerzen', 3).forEach((a, i) => {
      const x = spiel(a, 'sPlan'), l = x.loesungen[0]
      expect(ohneTrenn(x.karten[l[1]]), a.id).toBe(NAME[FEHLT[i]])
      expect(x.karten.length, a.id).toBe(8)
      x.karten.forEach((_, k) => {
        if (l.includes(k)) return
        const wort = k < 4, p = pruefeSpielS(x, x.karten.map((__, j) => (j === k ? (wort ? '0' : '1') : j === l[wort ? 1 : 0] ? (wort ? '1' : '0') : '')))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, a.id).not.toContain('■')
        expect(p.rueck, a.id).not.toContain(`«${x.karten[l[0]]}»`)
        if (!wort) expect(ohneTrenn(p.rueck), a.id).not.toContain(NAME[FEHLT[i]])
      })
    })
  })

  it('Erklärung: die Lösung steht zur Wahl, der Tipp verrät sie nicht, alle Teile gibt es', () => {
    for (const v of LEVEL7) for (const a of satzgliederAufgaben(v)) for (const k of wortartenWeg(a).slice(0, -1)) {
      expect(k.wahl, a.id).toContain(k.richtig)
      expect(new Set(k.wahl).size, `${a.id} ${k.wahl}`).toBe(k.wahl!.length)
      expect(k.wahl!.length, a.id).toBeGreaterThan(1)
      expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
      if (k.bild?.art === 'glieder') for (const st of [k.bild.vor, k.bild.nach]) {
        for (const nr of st.folge) expect(k.bild.teile[nr], a.id).toBeTruthy()
        for (const nr of (st.bogen ?? []).flat()) expect(st.folge, a.id).toContain(nr)
      }
    }
  })
})
