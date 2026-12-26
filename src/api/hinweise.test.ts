import { describe, expect, it } from 'vitest'
import { graphWeiterAufgaben, situationTermAufgaben, situationRechnenAufgaben, situationBedeutungAufgaben, angebotVergleichenAufgaben, angabePasstNichtAufgaben, graphWaehlenAufgaben, termRechnenAufgaben, termEntwickelnAufgaben, weitFigurAufgaben, schachtelAufgaben, termLesenAufgaben, satzTermAufgaben, einsetzenAufgaben } from './vorlagen'
import { termeGleichAufgaben, termeGegenbeispielAufgaben, termeBehauptungAufgaben, termeGleicheStelleAufgaben, zusammenWelcheAufgaben, zusammenFassenAufgaben, zusammenEingabeAufgaben, zusammenFehlerAufgaben } from './vorlagenTerme4'
import { streckeGanzeAufgaben, streckeFehltAufgaben, streckeWertAufgaben, streckeFehlerAufgaben } from './vorlagenStrecke4'
import { reihenfolgeZuerstAufgaben, reihenfolgeBerechnenAufgaben, reihenfolgeFehlerAufgaben, reihenfolgeVergleichAufgaben } from './vorlagenReihenfolge5'
import { figurUmfangAufgaben, figurFlaecheAufgaben, figurRaumAufgaben, figurWertAufgaben } from './vorlagenFigur5'
import { formelLesenAufgaben, formelEinsetzenAufgaben, formelAlltagAufgaben, formelFehlerAufgaben } from './vorlagenFormel5'
import { folgenFibonacciAufgaben, folgenTreppeAufgaben, folgenUnterscheidenAufgaben, folgenPruefenAufgaben } from './vorlagenFolgen6'
import { beweisUebersetzenAufgaben, beweisErgebnisAufgaben, beweisTeilbarAufgaben, beweisPruefenAufgaben } from './vorlagenBeweis7'
import { wuerfelFolgeAufgaben, hochzahlEinsetzenAufgaben, hochzahlTermAufgaben, hochzahlVergleichAufgaben } from './vorlagenHochzahl7'
import { potenzAusschreibenAufgaben, potenzMalAufgaben, potenzPotenzAufgaben, potenzPruefenAufgaben } from './vorlagenPotenz7'
import { potenzErgaenzenAufgaben, potenzKuerzenAufgaben, potenzTeilenAufgaben } from './vorlagenPotenzTeilen7'
import { buchstabenZusammenAufgaben, buchstabenKlammerAufgaben, buchstabenEinsetzenAufgaben, buchstabenSituationAufgaben } from './vorlagenBuchstaben7'
import { bruchTermGleichnamigAufgaben, bruchTermKuerzenAufgaben, bruchTermEinsetzenAufgaben, bruchTermAlltagAufgaben } from './vorlagenBruchTerm7'
import { BEGRUENDEN7 } from './vorlagenBegruenden7'
import { RAUM7 } from './vorlagenRaum7'
import { umstellenAlltagAufgaben, umstellenRueckwaertsAufgaben } from './vorlagenUmstellenAlltag7'
import { umstellenProduktAufgaben, umstellenPlusMinusAufgaben, umstellenEinsetzenAufgaben, umstellenPruefenAufgaben } from './vorlagenUmstellen7'
import { flaecheZusammenAufgaben, flaecheLochAufgaben, flaecheFormenAufgaben, flaechePruefenAufgaben } from './vorlagenFlaeche6'
import { klammernAusmultAufgaben, klammernFelderAufgaben, klammernPruefenAufgaben } from './vorlagenKlammer6'
import { binomFlaecheAufgaben, binomAusmultAufgaben, binomPruefenAufgaben, binomRechnenAufgaben } from './vorlagenBinom6'
import { quadratWachstumAufgaben, quadratZuwachsAufgaben, quadratTermAufgaben, quadratFliesenAufgaben, quadratVergleichAufgaben, quadratZusatzAufgaben } from './vorlagenQuadrat6'
import { faktorGemeinsamAufgaben, faktorKlammerAufgaben, faktorPruefenAufgaben, faktorLueckeAufgaben } from './vorlagenFaktor6'
import { klammerMalAufgaben, klammerMinusAufgaben, klammerZusammenAufgaben, klammerFehlerAufgaben } from './vorlagenKlammer5'
import { grundStufe1, GRUND1_VORLAGEN } from './grundStufe1'
import { grundStufe7, GRUND7_VORLAGEN } from './grundStufe7'
import { grundStufe6, GRUND6_VORLAGEN } from './grundStufe6'
import { grundStufe5, GRUND5_VORLAGEN } from './grundStufe5'
import { grundStufe4, GRUND4_VORLAGEN } from './grundStufe4'
import { rechteckSpiele, RECHTECK_VORLAGEN } from './rechteckSpiel'
import { umformSpiele, UMFORM_VORLAGEN } from './umformSpiel'
import { bruchNennerEinsetzenAufgaben, bruchNennerKuerzenAufgaben, bruchNennerVerbotenAufgaben } from './vorlagenBruchNenner7'
import { alltagSpiele, ALLTAG_VORLAGEN } from './alltagSpiel'
import { grundStufe3, GRUND3_VORLAGEN } from './grundStufe3'
import { grundStufe2, GRUND2_VORLAGEN } from './grundStufe2'
import { bruchDazuAufgaben } from './vorlagenBruchDazu'
import { KOPF_VORLAGEN, kopfrechnen } from './kopfrechnen'
import { faelleAufgaben, FAELLE_VORLAGEN } from './faelle'
import { verbenAufgaben, VERBEN_VORLAGEN } from './verben'
import { satzgliederAufgaben, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { kommaAufgaben, KOMMA_VORLAGEN } from './kommas'
import { saetzeAufgaben, SAETZE_VORLAGEN } from './saetze1'
import { nebensatzAufgaben, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { wortschatzAufgaben, WORTSCHATZ_VORLAGEN } from './wortschatz'
import { wortartenAufgaben, WORTARTEN_VORLAGEN } from './wortarten'
import { wurzelAufgaben, WURZEL_VORLAGEN } from './wurzelAufgaben'
import { gleichungAufgaben, GLEICHUNG_VORLAGEN } from './gleichungAufgaben'
import { dezimalAufgaben, DEZIMAL_VORLAGEN } from './dezimalAufgaben'
import { teilerAufgaben, TEILER_VORLAGEN } from './teilerAufgaben'
import { negativAufgaben, NEGATIV_VORLAGEN } from './negativAufgaben'
import { flaechenAufgaben, FLAECHEN_VORLAGEN } from './flaechenAufgaben'
import { winkelAufgaben, WINKEL_VORLAGEN } from './winkelAufgaben'
import type { Aufgabe } from './types'

/** Regel: Hinweis 1 verrät nie die Lösung; kein Hinweis nennt die Lösung selbst. */
const pools: [string, Aufgabe[]][] = [
  ...KOPF_VORLAGEN.map((v): [string, Aufgabe[]] => [v, kopfrechnen(v)]),
  ...FAELLE_VORLAGEN.map((v): [string, Aufgabe[]] => [v, faelleAufgaben(v)]),
  ...VERBEN_VORLAGEN.map((v): [string, Aufgabe[]] => [v, verbenAufgaben(v)]),
  ...WORTSCHATZ_VORLAGEN.map((v): [string, Aufgabe[]] => [v, wortschatzAufgaben(v)]),
  ...SATZGLIEDER_VORLAGEN.map((v): [string, Aufgabe[]] => [v, satzgliederAufgaben(v)]),
  ...KOMMA_VORLAGEN.map((v): [string, Aufgabe[]] => [v, kommaAufgaben(v)]),
  ...SAETZE_VORLAGEN.map((v): [string, Aufgabe[]] => [v, saetzeAufgaben(v)]),
  ...NEBENSATZ_VORLAGEN.map((v): [string, Aufgabe[]] => [v, nebensatzAufgaben(v)]),
  ...WORTARTEN_VORLAGEN.map((v): [string, Aufgabe[]] => [v, wortartenAufgaben(v)]),
  ...WINKEL_VORLAGEN.map((v): [string, Aufgabe[]] => [v, winkelAufgaben(v)]),
  ...WURZEL_VORLAGEN.map((v): [string, Aufgabe[]] => [v, wurzelAufgaben(v)]),
  ...GLEICHUNG_VORLAGEN.map((v): [string, Aufgabe[]] => [v, gleichungAufgaben(v)]),
  ...DEZIMAL_VORLAGEN.map((v): [string, Aufgabe[]] => [v, dezimalAufgaben(v)]),
  ...TEILER_VORLAGEN.map((v): [string, Aufgabe[]] => [v, teilerAufgaben(v)]),
  ...NEGATIV_VORLAGEN.map((v): [string, Aufgabe[]] => [v, negativAufgaben(v)]),
  ...FLAECHEN_VORLAGEN.map((v): [string, Aufgabe[]] => [v, flaechenAufgaben(v)]),
  ...[...new Set(bruchDazuAufgaben().map((a) => a.vorlage!))].map((v): [string, Aufgabe[]] => [`${v} (neu)`, bruchDazuAufgaben().filter((a) => a.vorlage === v)]),
  ...GRUND7_VORLAGEN.map((v): [string, Aufgabe[]] => [v, grundStufe7(v)]),
  ...GRUND6_VORLAGEN.map((v): [string, Aufgabe[]] => [v, grundStufe6(v)]),
  ...GRUND5_VORLAGEN.map((v): [string, Aufgabe[]] => [v, grundStufe5(v)]),
  ...GRUND4_VORLAGEN.map((v): [string, Aufgabe[]] => [v, grundStufe4(v)]),
  ...GRUND3_VORLAGEN.map((v): [string, Aufgabe[]] => [v, grundStufe3(v)]),
  ...GRUND2_VORLAGEN.map((v): [string, Aufgabe[]] => [v, grundStufe2(v)]),
  ...GRUND1_VORLAGEN.map((v): [string, Aufgabe[]] => [v, grundStufe1(v)]),
  ['schachtel', schachtelAufgaben('m6', 2)],
  ['term-lesen', termLesenAufgaben('m6', 2)],
  ['satz-term', satzTermAufgaben('m6', 2)],
  ['einsetzen', einsetzenAufgaben('m6', 2)],
  ['weit-figur', weitFigurAufgaben('m6', 3)],
  ['term-entwickeln', termEntwickelnAufgaben('m6', 3)],
  ['term-rechnen', termRechnenAufgaben('m6', 3)],
  ['graph-waehlen', graphWaehlenAufgaben('m6', 3)],
  ['angabe-passt-nicht', angabePasstNichtAufgaben('m6', 3)],
  ['graph-weiter', graphWeiterAufgaben('m6', 3)],
  ...RECHTECK_VORLAGEN.map((v): [string, Aufgabe[]] => [v, rechteckSpiele(v, 'm6', 5)]),
  ...UMFORM_VORLAGEN.map((v): [string, Aufgabe[]] => [v, umformSpiele(v, 'm6', 4)]),
  ...ALLTAG_VORLAGEN.map((v): [string, Aufgabe[]] => [v, alltagSpiele(v, 'm6', 3)]),
  ['situation-term', situationTermAufgaben('m6', 3)],
  ['situation-rechnen', situationRechnenAufgaben('m6', 3)],
  ['situation-bedeutung', situationBedeutungAufgaben('m6', 3)],
  ['angebot-vergleichen', angebotVergleichenAufgaben('m6', 3)],
  ['terme-gleich', termeGleichAufgaben('m6', 4)],
  ['terme-gegenbeispiel', termeGegenbeispielAufgaben('m6', 4)],
  ['terme-behauptung', termeBehauptungAufgaben('m6', 4)],
  ['terme-gleiche-stelle', termeGleicheStelleAufgaben('m6', 4)],
  ['zusammen-welche', zusammenWelcheAufgaben('m6', 4)],
  ['zusammen-fassen', zusammenFassenAufgaben('m6', 4)],
  ['zusammen-eingabe', zusammenEingabeAufgaben('m6', 4)],
  ['zusammen-fehler', zusammenFehlerAufgaben('m6', 4)],
  ['strecke-ganze', streckeGanzeAufgaben('m6', 4)],
  ['strecke-fehlt', streckeFehltAufgaben('m6', 4)],
  ['strecke-wert', streckeWertAufgaben('m6', 4)],
  ['strecke-fehler', streckeFehlerAufgaben('m6', 4)],
  ['klammer-mal', klammerMalAufgaben('m6', 5)],
  ['klammer-minus', klammerMinusAufgaben('m6', 5)],
  ['klammer-zusammen', klammerZusammenAufgaben('m6', 5)],
  ['klammer-fehler', klammerFehlerAufgaben('m6', 5)],
  ['reihenfolge-zuerst', reihenfolgeZuerstAufgaben('m6', 5)],
  ['reihenfolge-berechnen', reihenfolgeBerechnenAufgaben('m6', 5)],
  ['reihenfolge-fehler', reihenfolgeFehlerAufgaben('m6', 5)],
  ['reihenfolge-vergleich', reihenfolgeVergleichAufgaben('m6', 5)],
  ['figur-umfang', figurUmfangAufgaben('m6', 5)],
  ['figur-flaeche', figurFlaecheAufgaben('m6', 5)],
  ['figur-raum', figurRaumAufgaben('m6', 5)],
  ['figur-wert', figurWertAufgaben('m6', 5)],
  ['formel-lesen', formelLesenAufgaben('m6', 5)],
  ['formel-einsetzen', formelEinsetzenAufgaben('m6', 5)],
  ['formel-alltag', formelAlltagAufgaben('m6', 5)],
  ['formel-fehler', formelFehlerAufgaben('m6', 5)],
  ['faktor-gemeinsam', faktorGemeinsamAufgaben('m6', 6)],
  ['faktor-klammer', faktorKlammerAufgaben('m6', 6)],
  ['faktor-pruefen', faktorPruefenAufgaben('m6', 6)],
  ['faktor-luecke', faktorLueckeAufgaben('m6', 6)],
  ['quadrat-wachstum', quadratWachstumAufgaben('m6', 6)],
  ['quadrat-zuwachs', quadratZuwachsAufgaben('m6', 6)],
  ['quadrat-term', quadratTermAufgaben('m6', 6)],
  ['quadrat-fliesen', quadratFliesenAufgaben('m6', 6)],
  ['quadrat-vergleich', quadratVergleichAufgaben('m6', 6)],
  ['quadrat-zusatz', quadratZusatzAufgaben('m6', 6)],
  ['binom-flaeche', binomFlaecheAufgaben('m6', 6)],
  ['binom-ausmult', binomAusmultAufgaben('m6', 6)],
  ['binom-pruefen', binomPruefenAufgaben('m6', 6)],
  ['binom-rechnen', binomRechnenAufgaben('m6', 6)],
  ['klammern-felder', klammernFelderAufgaben('m6', 6)],
  ['klammern-ausmult', klammernAusmultAufgaben('m6', 6)],
  ['klammern-pruefen', klammernPruefenAufgaben('m6', 6)],
  ['flaeche-zusammen', flaecheZusammenAufgaben('m6', 6)],
  ['flaeche-loch', flaecheLochAufgaben('m6', 6)],
  ['flaeche-formen', flaecheFormenAufgaben('m6', 6)],
  ['flaeche-pruefen', flaechePruefenAufgaben('m6', 6)],
  ['folgen-fibonacci', folgenFibonacciAufgaben('m6', 6)],
  ['folgen-treppe', folgenTreppeAufgaben('m6', 6)],
  ['folgen-unterscheiden', folgenUnterscheidenAufgaben('m6', 6)],
  ['folgen-pruefen', folgenPruefenAufgaben('m6', 6)],
  ['beweis-uebersetzen', beweisUebersetzenAufgaben('m6', 7)],
  ['beweis-ergebnis', beweisErgebnisAufgaben('m6', 7)],
  ['beweis-teilbar', beweisTeilbarAufgaben('m6', 7)],
  ['beweis-pruefen', beweisPruefenAufgaben('m6', 7)],
  ['wuerfel-folge', wuerfelFolgeAufgaben('m6', 7)],
  ['hochzahl-einsetzen', hochzahlEinsetzenAufgaben('m6', 7)],
  ['hochzahl-term', hochzahlTermAufgaben('m6', 7)],
  ['hochzahl-vergleich', hochzahlVergleichAufgaben('m6', 7)],
  ['potenz-ausschreiben', potenzAusschreibenAufgaben('m6', 7)],
  ['potenz-mal', potenzMalAufgaben('m6', 7)],
  ['potenz-potenz', potenzPotenzAufgaben('m6', 7)],
  ['potenz-pruefen', potenzPruefenAufgaben('m6', 7)],
  ['potenz-kuerzen', potenzKuerzenAufgaben('m6', 7)],
  ['potenz-teilen', potenzTeilenAufgaben('m6', 7)],
  ['potenz-ergaenzen', potenzErgaenzenAufgaben('m6', 7)],
  ['mehr-buchstaben-zusammen', buchstabenZusammenAufgaben('m6', 7)],
  ['mehr-buchstaben-klammer', buchstabenKlammerAufgaben('m6', 7)],
  ['mehr-buchstaben-einsetzen', buchstabenEinsetzenAufgaben('m6', 7)],
  ['mehr-buchstaben-situation', buchstabenSituationAufgaben('m6', 7)],
  ['bruch-term-gleichnamig', bruchTermGleichnamigAufgaben('m6', 7)],
  ['bruch-term-kuerzen', bruchTermKuerzenAufgaben('m6', 7)],
  ['bruch-term-einsetzen', bruchTermEinsetzenAufgaben('m6', 7)],
  ['bruch-term-alltag', bruchTermAlltagAufgaben('m6', 7)],
  ['bruch-nenner-einsetzen', bruchNennerEinsetzenAufgaben('m6', 7)],
  ['bruch-nenner-kuerzen', bruchNennerKuerzenAufgaben('m6', 7)],
  ['bruch-nenner-verboten', bruchNennerVerbotenAufgaben('m6', 7)],
  ['umstellen-produkt', umstellenProduktAufgaben('m6', 7)],
  ['umstellen-plusminus', umstellenPlusMinusAufgaben('m6', 7)],
  ['umstellen-einsetzen', umstellenEinsetzenAufgaben('m6', 7)],
  ['umstellen-pruefen', umstellenPruefenAufgaben('m6', 7)],
  ['umstellen-alltag', umstellenAlltagAufgaben('m6', 7)],
  ['umstellen-rueckwaerts', umstellenRueckwaertsAufgaben('m6', 7)],
  ...Object.entries(BEGRUENDEN7).map(([k, bau]): [string, ReturnType<typeof bau>] => [k, bau('m6', 7)]),
  ...Object.entries(RAUM7).map(([k, bau]): [string, ReturnType<typeof bau>] => [k, bau('m6', 7)]),
]

describe('Hinweise verraten die Lösung nicht', () => {
  for (const [name, liste] of pools) {
    it(name, () => {
      const schlecht: string[] = []
      for (const a of liste) {
        const h = (a as { hinweise?: string[] }).hinweise ?? []
        if (h.length === 0) continue
        if (/\d/.test(h[0].replace(/\d+n/g, ''))) schlecht.push(`${a.id}: Hinweis 1 mit Zahl: ${h[0]}`)
        const z = a as { wert?: number; term?: { richtig: string } }
        for (const t of h) {
          if (z.term && normalize(t).includes(normalize(z.term.richtig))) schlecht.push(`${a.id}: Term verraten: ${t}`)
          if (typeof z.wert === 'number' && z.wert > 0 && new RegExp(`(^|[^\\d])=\\s*${z.wert}([^\\d]|$)`).test(t)) schlecht.push(`${a.id}: Ergebnis verraten: ${t}`)
        }
      }
      expect(schlecht.slice(0, 10)).toEqual([])
    })
  }
})
function normalize(s: string) { return s.toLowerCase().replace(/[\s·⋅*]/g, '') }

/** Regel: Die Rückmeldung nach dem ersten Fehler verrät die Lösung nicht (die Lösung kommt erst nach dem zweiten Fehler). */
describe('Rückmeldung nach dem ersten Fehler verrät die Lösung nicht', () => {
  for (const [name, liste] of pools) {
    it(name, () => {
      const schlecht: string[] = []
      for (const a of liste) {
        const z = a.zahl
        if (!z) continue
        const texte = [...(z.fehler ?? []).map((f) => f.text), z.zuWenig, z.zuViel, z.rueck?.sonst, ...((z.term?.fehler ?? []).map((f) => f.text))].filter(Boolean) as string[]
        for (const t of texte) {
          if (z.wert > 0 && new RegExp(`=\\s*${z.wert}(?!\\d)`).test(t)) schlecht.push(`${a.id}: ${t}`)
          if (z.term && normalize(t).includes(normalize(z.term.richtig))) schlecht.push(`${a.id}: Term: ${t}`)
        }
      }
      expect(schlecht.slice(0, 10)).toEqual([])
    })
  }
})

/** Regel: Die Rückmeldung zu einer falschen Auswahl-Antwort nennt die richtige Antwort nicht. */
describe('Falsche Auswahl-Antworten verraten die richtige nicht', () => {
  for (const [name, liste] of pools) {
    it(name, () => {
      const schlecht: string[] = []
      for (const a of liste) {
        if (a.zahl || a.antworten.length < 3) continue
        const r = a.antworten[a.richtig]?.text
        if (!r || r.length < 4) continue
        // Wortfamilien: «Koch» steckt in «Kochtopf». Verraten ist es nur, wenn das ganze Wort allein dasteht.
        const nennt = (f: string) => (/^(wortschatz[34567]-|satzglieder5-praeposition|nebensatz5-pronomen|nebensatz6-das)/.test(name) ? f.toLowerCase().split(/[^a-zäöü]+/).includes(r.toLowerCase()) : normalize(f).includes(normalize(r)))
        a.antworten.forEach((x, i) => {
          if (i !== a.richtig && x.feedback && nennt(x.feedback)) schlecht.push(`${a.id}: ${x.feedback}`)
        })
      }
      expect(schlecht.slice(0, 8)).toEqual([])
    })
  }
})

/** Dieselben Regeln für den ganzen Pool «Terme und Variablen» (Level 1 bis 3) */
import { aufgabenPool } from './dummyAufgaben'
describe('Ganzer Pool Terme (Level 1 bis 3)', () => {
  const alle = aufgabenPool.filter((a) => a.themaId === 'm6' && (a.stufe ?? 0) <= 3)
  it('Rückmeldung nach dem ersten Fehler enthält keine Lösungsrechnung', () => {
    const schlecht: string[] = []
    for (const a of alle) {
      const z = a.zahl
      if (!z || z.wert <= 0) continue
      const texte = [...(z.fehler ?? []).map((f) => f.text), z.zuWenig, z.zuViel, z.rueck?.sonst].filter(Boolean) as string[]
      for (const t of texte) if (new RegExp(`=\\s*${z.wert}(?!\\d)`).test(t) || (z.weg && t === z.weg)) schlecht.push(`${a.id}: ${t}`)
    }
    expect(schlecht.slice(0, 8)).toEqual([])
  })
  it('Falsche Auswahl-Antworten nennen die richtige nicht', () => {
    const schlecht: string[] = []
    for (const a of alle) {
      if (a.zahl || a.antworten.length < 3) continue
      const r = a.antworten[a.richtig]?.text
      if (!r || r.length < 4) continue
      a.antworten.forEach((x, i) => { if (i !== a.richtig && x.feedback && normalize(x.feedback).includes(normalize(r))) schlecht.push(`${a.id}: ${x.feedback}`) })
    }
    expect(schlecht.slice(0, 8)).toEqual([])
  })
})

/** Brüche (m2): gleiche Grundregeln für die geprüften Vorlagen */
describe('Brüche: Hinweise und Rückmeldungen verraten die Lösung nicht', () => {
  const bruecheAlle = aufgabenPool.filter((a) => a.themaId === 'm2')
  it('Addieren und Subtrahieren (Eingabe): Hinweis 2 und 3 nennen den Ergebnisbruch nicht', () => {
    const schlecht: string[] = []
    for (const a of bruecheAlle) {
      const e = a.eingabe
      if (!e || (a.vorlage !== 'addieren-eingabe' && a.vorlage !== 'subtrahieren-eingabe')) continue
      const loesung = normalize(`{${e.zaehler}|${e.nenner}}`)
      ;(a.hinweise ?? []).forEach((h, i) => { if (i >= 1 && normalize(h).includes(loesung)) schlecht.push(`${a.id}: ${h}`) })
    }
    expect(schlecht.slice(0, 8)).toEqual([])
  })
  it('Falsche Auswahl-Antworten nennen die richtige nicht (längere Texte)', () => {
    const schlecht: string[] = []
    for (const a of bruecheAlle) {
      if (a.antworten.length < 3 || a.eingabe || a.zahl || a.strahl || a.ordnen || a.eingabe2 || a.faerben || a.freieZahl) continue
      const r = a.antworten[a.richtig]?.text
      if (!r || r.length < 8) continue
      a.antworten.forEach((x, i) => { if (i !== a.richtig && x.feedback && normalize(x.feedback).includes(normalize(r))) schlecht.push(`${a.id}: ${x.feedback}`) })
    }
    expect(schlecht.slice(0, 8)).toEqual([])
  })
})
