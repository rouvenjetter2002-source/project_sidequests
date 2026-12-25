import { describe, expect, it } from 'vitest'
import { satzgliederAufgaben, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Alle Lösungen von Hand geschrieben, nicht aus dem Code übernommen. Z Wann, O Wo, A Wie, G Warum */
const FRAGE = ['ZOAGZOAGZOAGZOAGZOAGZOAG', 'GOZAOZGOZAOZOAGGAZAGAOZG']
const F: Record<string, string> = { Z: 'Wann?', O: 'Wo?', A: 'Wie?', G: 'Warum?' }
/** Woran man die Karten von Hand erkennt */
const ZEIT = /Montag|Winter|Mitternacht|Essen|Ferien$|^gestern$|Morgen|Tag|Nacht|Woche|^bald$|August|Nachmittag|Stunde|Weihnachten|^früher$|^übermorgen$|Pause$|halb neun|Wochenende|Sonnenaufgang|Sommer|Abend/
const GRUND = /^(wegen|aus) |^vor (Freude|Kälte|Hunger|Müdigkeit|Schmerz|Wut|Schreck|Aufregung)$/
const ART = /^(sehr langsam|laut|ganz leise|vorsichtig|mit .+|gerne|barfuss|zu Fuss|blitzschnell|mutig|sorgfältig|heimlich|auf Zehenspitzen|höflich|ohne .+|freundlich|mühsam|hastig|gemeinsam|gründlich|fröhlich)$/
const FINDEN = ['im Garten,Am Dienstag,vorsichtig,Aus Neugier,im Keller,morgen,frech,wegen des Lärms,Nach Bern,Um Mitternacht,mit grosser Mühe,Vor Freude,am Fluss,nach der Arbeit,Ganz leise,aus Angst,Auf dem Dach,Im Herbst,ohne Fehler,wegen des Nebels,auf den Tisch,heute Abend,hastig,Wegen der Kälte',
  'Wegen des Schnees,im Keller,sorgfältig,Gestern,um zehn Uhr,in die Küche,Vor Schreck,langsam,auf den Gipfel,Aus Hunger,Nervös,Am Bahnhof,auf dem Spielplatz,Wegen der Hitze,In der Nacht,im Frühling,Ohne Pause,aus Neugier,zum Bahnhof,fröhlich,vor dem Tunnel,Nach dem Training,mit leiser Stimme,Vor Freude',
  'Am Samstag schnell nach Hause,Wegen des Regens heute im Keller,in der Nacht lautlos über die Mauer,Im Winter unter dem Laub,am Sonntag mit Vergnügen,Aus Angst unter dem Bett,Heute Morgen langsam in den Tunnel,jede Nacht auf dem Kirchturm,Auf dem Markt am Mittwoch,Vorsichtig zum Tierarzt,Vor Kälte am Abend vor der Tür,im Sommer ans Meer,Nach dem Konzert vor Freude,mutig im Wald,Wegen der Hitze am Abend,flink auf den Baum,Um acht Uhr zu Fuss,In der Bibliothek ganz still,am Morgen gemütlich ans Ufer,Aus Neugier heimlich in die Schachtel,Gestern hinter dem Schulhaus,jeden Abend ungeschickt in die Torte,Wegen einer Panne am Dorfplatz,Im Herbst gemeinsam nach Afrika'].map((x) => x.split(','))
const NACH = ['OZAGOZAGOZAGOZAGOZAGOZAG', 'GOAZZOGAOGAOOGZZAGOAOZAG'].map((x) => [...x].map((k) => ({ Z: 'der Zeit', O: 'des Ortes', A: 'der Art', G: 'des Grundes' })[k]))
const EINSETZEN = ['im Sand,aus Angst,am Sonntag,fröhlich,vor Freude,am Bahnhof,tief,am Morgen,vor Kälte,in der Küche,um zehn Uhr,sauber,in der Höhle,schnell,vor Hunger,am Freitag,heiser,unter dem Bett,nach dem Spiel,wegen eines Rehs,nervös,in der Turnhalle,in der Nacht,aus Angst',
  'um acht Uhr+nach Basel,am Sonntag+im Wald,in der Nacht+laut,schnell+zum Bahnhof,wegen des Regens+in der Halle,am Morgen+vor Freude,um Mitternacht+in den Keller,am Nachmittag+im Garten,jeden Montag+ernst,elegant+über den Bach,wegen der Hitze+im Keller,am Morgen+vor Angst,morgen+nach Luzern,in der Nacht+auf dem Baum,am Abend+schallend,langsam+ins Dorf,wegen eines Unfalls+am Dorfplatz,nach der Vorstellung+aus Dankbarkeit,nach der Schule+auf den Baum,im Frühling+auf dem See,am Wochenende+schnell,lautlos+in den Hafen,vor Müdigkeit+unter einer Tanne,in der Nacht+vor Hunger',
  'Regens,Schnees,Sturms/Sturmes,Nebels,Lärms,Staus,Winds/Windes,Unfalls/Unfalles,Gewitters,Fests/Festes,Feuers,Hunds/Hundes,Babys,Eises,Rauchs/Rauches,Fiebers,Konzerts/Konzertes,Frosts/Frostes,Wetters,Tests/Testes,Preises,Geruchs/Geruches,Tigers,Films/Filmes'].map((x) => x.split(','))
const N: Record<string, string> = { S: 'Subjekt', A: 'Akkusativobjekt', D: 'Dativobjekt', V: 'Adverbiale' }
const OBJEKT = ['VDVAVDAVSVDVAVDVAVDVAVSV', 'VAVAVAVAVAVAVAVAVAVAVAVA']
/** Zeitangaben im Akkusativ, alles andere ist ein Objekt */
const ZEITANGABE = /(Tag|Abend|Abend lang|Stunde|Stunden|Minute lang|Minuten|Sonntag|Winter|Morgen|Nachmittag|Samstag|Nacht|Montag|Woche|Freitag|Sommer)\.$/

const LEVEL4 = SATZGLIEDER_VORLAGEN.filter((v) => v.startsWith('satzglieder4-'))
const liste = (art: string, s: number): Aufgabe[] => satzgliederAufgaben(`satzglieder4-${art}`).filter((a) => a.id.startsWith(`satzglieder4-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Satzglieder Level 4', () => {
  it('vier Typen, pro Schwierigkeit 24 verschiedene Aufgaben, die Lösung gilt, Auswahl mit vier Antworten', () => {
    expect(LEVEL4.length).toBe(4)
    for (const v of LEVEL4) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten.map((x) => x.text)))).size).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Welche Frage passt: Fragen von Hand, jede Karte liegt eindeutig', () => {
    for (const s of [1, 2]) liste('frage', s).forEach((a, i) => expect(loesung(a), a.id).toBe(F[FRAGE[s - 1][i]]))
    for (const a of liste('frage', 3)) {
      const x = spiel(a, 'sKoerbe')
      expect([...x.richtig].sort(), a.id).toEqual([0, 1, 2, 3])
      x.karten.forEach((k, i) => expect(x.richtig[i], `${a.id} ${k}`).toBe(GRUND.test(k) ? 3 : ART.test(k) ? 2 : ZEIT.test(k) ? 0 : 1))
    }
  })

  it('Adverbiale antippen: genau die Wörter von Hand, jedes falsche Wort bekommt einen Tipp', () => {
    for (const s of [1, 2, 3]) liste('finden', s).forEach((a, i) => {
      const x = spiel(a, 'sSatz')
      expect(x.woerter.filter((_, k) => x.richtig[k] === '24').join(' ').replace('.', ''), a.id).toBe(FINDEN[s - 1][i])
      expect(a.frage, a.id).toBe(s === 3 ? 'Tippe alle Adverbiale an.' : `Tippe das Adverbiale ${NACH[s - 1][i]} an.`)
      if (x.richtig.filter(Boolean).length > 1) x.woerter.forEach((_, k) => {
        const p = pruefeSpielS(x, x.woerter.map((_, j) => (j === k ? '24' : '')))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, a.id).toContain(x.richtig[k] ? 'Das stimmt, aber' : '«')
      })
    })
  })

  it('Adverbiale einsetzen: Lösungen von Hand, vertauscht gilt nicht, beide Genitivformen gelten', () => {
    liste('einsetzen', 1).forEach((a, i) => expect(loesung(a), a.id).toBe(EINSETZEN[0][i]))
    liste('einsetzen', 2).forEach((a, i) => {
      const x = spiel(a, 'sPlan'), [l] = x.loesungen, leer = () => x.karten.map(() => '')
      expect(l.map((k) => x.karten[k]).join('+'), a.id).toBe(EINSETZEN[1][i])
      const um = leer(); um[l[0]] = '1'; um[l[1]] = '0'
      expect(pruefeSpielS(x, um).rueck, a.id).toContain('Reihenfolge')
      const f = x.karten.findIndex((_, k) => !l.includes(k)), fremd = leer(); fremd[f] = '0'; fremd[l[1]] = '1'
      expect(pruefeSpielS(x, fremd).rueck, a.id).toContain(`«${x.karten[f]}»`)
    })
    liste('einsetzen', 3).forEach((a, i) => {
      const x = spiel(a, 'sFall'), gut = EINSETZEN[2][i].split('/')
      expect([...new Set([x.richtig[0], ...x.mehr![0]])].sort(), a.id).toEqual([...gut].sort())
      for (const w of gut) expect(pruefeSpielS(x, [w.toLowerCase()]).richtig, a.id).toBe(true)
      for (const w of [gut[0].replace(/e?s$/, ''), `des ${gut[0]}`, 'Ding']) {
        const p = pruefeSpielS(x, [w])
        expect(p.richtig, `${a.id} ${w}`).toBe(false)
        expect(p.rueck, a.id).not.toContain(gut[0])
      }
    })
  })

  it('Objekt oder Adverbiale: Namen von Hand, nur ein Satz passt zur Frage', () => {
    for (const s of [1, 2]) liste('objekt', s).forEach((a, i) => expect(loesung(a), a.id).toBe(N[OBJEKT[s - 1][i]]))
    for (const a of liste('objekt', 3)) a.antworten.forEach((x, k) => expect(ZEITANGABE.test(x.text) === a.frage.endsWith('Adverbiale?'), `${a.id} ${x.text}`).toBe(k === a.richtig))
  })

  it('Erklärung: die Lösung steht zur Wahl, der Tipp verrät sie nicht', () => {
    for (const v of LEVEL4) for (const a of satzgliederAufgaben(v)) for (const k of wortartenWeg(a).slice(0, -1)) {
      expect(k.wahl, a.id).toContain(k.richtig)
      expect(new Set(k.wahl).size, a.id).toBe(k.wahl!.length)
      expect(k.wahl!.length, a.id).toBeGreaterThan(1)
      if (!k.tipp.includes('«Wo?», «Wohin?»')) expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
      if (k.bild?.art === 'glieder') for (const st of [k.bild.vor, k.bild.nach]) for (const nr of st.folge) expect(k.bild.teile[nr], a.id).toBeTruthy()
    }
  })
})
