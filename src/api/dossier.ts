/*
  Übungsseiten im gedruckten Dossier: pro Schritt 6 Aufgaben (2 leicht, 2 mittel, 2 schwer) aus demselben Vorrat wie «Vertiefen».
  Genommen wird nur, was auf Papier geht (rechnen, aufschreiben, ankreuzen, zeichnen). Aufgaben zum Tippen am Bildschirm bekommen hier einen Papier-Auftrag.
  Gleicher Samen = gleiche Aufgaben: Druckt ein Kind nochmals, bleibt alles gleich.
*/
import { aufgabenPool } from './dummyAufgaben'
import { alltagTerm } from './alltagSpiel'
import { fuerKindAusgeblendet } from './dummy'
import { gehoertZu } from './lernziele'
import { zufall } from './plaettchen'
import type { Aufgabe, AufgabeLegen, PlaettchenReihen, Schwierigkeit } from './types'
import { gegenText, KORB_NAME, tabelleFeld } from './rechteckSpiel'
import { schrittText, standTerm, trickStaende, trickWert } from './trick'
import { quadratWeg, umTerm } from './umformSpiel'

export interface DossierAufgabe {
  id: string
  stufe: Schwierigkeit
  frage: string
  folge?: AufgabeLegen
  plaettchen?: PlaettchenReihen
  svg?: string
  /** Kassenzettel: links die Anzahl, rechts der Preis */
  zettel?: { links: string; rechts: string }[]
  /** Rechnung Zeile für Zeile (erste Zeile = Aufgabe) oder eine Rechnung mit Lücke */
  zeilen?: string[]
  /** Die Zeilen ohne «Zeile 1, Zeile 2» davor */
  ohneNummer?: boolean
  /** Zauberquadrat: 9 Felder, null = leer */
  gitter?: (string | null)[]
  /** Zahlenreihe, null = Lücke */
  reihe?: (number | null)[]
  /** Behauptungen zum Ankreuzen: immer, manchmal, nie */
  aussagen?: string[]
  /** Andere Spalten zum Ankreuzen als immer, manchmal, nie */
  spalten?: string[]
  /** Rechteck als Tabelle, erste Zeile die Längen, erste Spalte die Breite, null = leer */
  rechteck?: (string | null)[][]
  optionen?: string[]
  /** Sind die Antworten Bilder: Name der Antwort → Bild */
  optionenBild?: Record<string, string>
  /** Beschriftung vor der Antwortlinie */
  etikett?: string
  zeichnen?: boolean
  loesung: string
  weg?: string
}
const KORB = { i: 'immer', m: 'manchmal', n: 'nie' } as const
export const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
/** Diese Wörter gehören an den Bildschirm */
const NUR_BILDSCHIRM = /\b(Tippe|Lege|Wische|Färbe|Ziehe)\b|gelb/
/** Farben sieht man in Schwarzweiss nicht: Im Dossier sind die Plättchen im Quadrat dunkel und die der Zusatzreihen hell */
const ohneFarbe = (t: string) => t.replace(/blaue?n?(?![\p{L}])/gu, (w) => `dunkel${w.slice(4)}`).replace(/orange(n?)(?![\p{L}])/gu, (_, n) => (n ? 'hellen' : 'hell'))

/** So viele Plättchen liegen im Bild übereinander (mehrere Folgen untereinander zählen zusammen). Zu hohe Bilder haben auf der Übungsseite keinen Platz. */
const bildHoehe = (p: PlaettchenReihen) => p.reihen.reduce((h, r) => h + Math.max(0, ...r.figuren.map((f) => (f.gruppen !== undefined ? f.je ?? 1 : f.seite ?? 0))), 0)

/** Macht aus einer Bildschirm-Aufgabe eine für Papier. null = geht auf Papier nicht. */
export function fuerPapier(a: Aufgabe): DossierAufgabe | null {
  const basis = { id: a.id, stufe: a.schwierigkeit ?? 2, frage: ohneFarbe(a.frage).replace(/(\d) m²/g, '$1\u00a0m²') }
  const s = a.spiel
  /* Tabelle ergänzen oder den Fehler darin finden: als Tabelle zum Ausfüllen */
  const t = a.tabelle ?? a.tabelleFehler
  if (t) {
    const zeilen = (werte: (number | null)[]) => [['Figur', ...t.figuren.map(String)], ['Hölzchen', ...werte.map((w) => (w === null ? null : String(w)))]]
    const bild = a.folge && !a.folge.nurHilfe ? { folge: a.folge } : {}
    if (a.tabelle) { const l = a.tabelle; return { ...basis, ...bild, frage: 'Fülle die Tabelle aus. Es kommen immer gleich viele Hölzchen dazu.', rechteck: zeilen(l.werte.map((w, i) => (l.gegeben[i] ? w : null))), loesung: l.figuren.flatMap((n, i) => (l.gegeben[i] ? [] : [`Figur ${n}: ${l.werte[i]}`])).join(', ') } }
    const l = a.tabelleFehler!
    return { ...basis, ...bild, frage: 'In der Tabelle ist eine Zahl falsch. Kreise sie ein und schreibe die richtige auf.', rechteck: zeilen(l.angezeigt), etikett: 'Richtig:', loesung: `Figur ${l.figuren[l.fehler]}: ${l.werte[l.fehler]} statt ${l.angezeigt[l.fehler]}` }
  }
  if (s) {
    const weg = a.erklaerung.kontrolle ?? undefined
    /* Deutsch: Statt anzutippen wird unterstrichen und aufgeschrieben */
    if (s.art === 'sSatz' && a.vorlage === 'saetze1-formen') return { ...basis, frage: `Unterstreiche alle Personalformen und schreibe sie auf. «${s.woerter.join(' ')}»`, etikett: 'Personalformen:', loesung: a.antworten[0].text }
    if (s.art === 'sSatz' && a.vorlage === 'saetze1-teilsatz') { const was = s.farben[0] === 28 ? 'Nebensatz' : 'Hauptsatz'; return { ...basis, frage: `Schreibe den ganzen ${was} auf. «${s.woerter.join(' ')}»`, etikett: `${was}:`, loesung: a.antworten[0].text } }
    if (s.art === 'sFall' && s.umstellen && a.vorlage === 'saetze1-weil') return { ...basis, etikett: `… ${s.umstellen.vorn.split(' ').at(-1)}`, loesung: s.richtig[0] }
    if (s.art === 'sFall' && a.vorlage?.startsWith('saetze1-')) { const [satz, ...felder] = s.satz.split('\n'), name = felder[0].split(':')[0]; return { ...basis, frage: `«${satz}» ${a.frage}`, etikett: felder.length > 1 ? `${felder.map((_, i) => i + 1).join(', ')}:` : `${name}:`, loesung: s.richtig.join(', ') } }
    if (s.art === 'aSchild') return { ...basis, etikett: 'Term:', loesung: a.antworten[0].text, weg }
    if (s.art === 'aDetektiv') return {
      ...basis,
      frage: s.termWaehlbar ? `Auf diesem Zettel für ${s.viele} ist genau eine Sache falsch: der Term oder eine Zeile. Kreise den Fehler ein und verbessere ihn.` : `Der Term auf dem Zettel für ${s.viele} stimmt, aber eine Zeile ist falsch. Kreise sie ein und verbessere den Preis.`,
      zettel: [{ links: `n ${s.viele}`, rechts: `${alltagTerm(s.gezeigt)} Fr.` }, ...s.zeilen.map((z) => ({ links: `${z.n} ${s.viele}`, rechts: `${z.betrag} Fr.` }))],
      etikett: 'Richtig:', loesung: a.antworten[0].text,
    }
    if (s.art === 'uTarnen') return { ...basis, etikett: 'Term:', loesung: `Zum Beispiel ${a.antworten[0].text}` }
    if (s.art === 'uKleckse') return { ...basis, zeilen: [s.text], etikett: s.loesung.length > 1 ? 'Zahlen:' : 'Zahl:', loesung: a.antworten[0].text }
    if (s.art === 'uHeft') return { ...basis, frage: `${s.wer} hat eine Klammer aufgelöst und dabei einen Fehler gemacht. Kreise die erste falsche Zeile ein und schreibe sie richtig.`, zeilen: s.zeilen, etikett: 'Richtig:', loesung: a.antworten[0].text }
    if (s.art === 'uKoerbe') return { ...basis, frage: 'Stimmt das für jede Zahl n (immer), nur für eine Zahl (manchmal) oder für keine (nie)? Kreuze an.', aussagen: s.aussagen.map((x) => `${x.l} = ${x.r}`), loesung: s.aussagen.map((x) => `${x.l} = ${x.r}: ${KORB[x.korb]}`).join('; ') }
    if (s.art === 'rTerm') return { ...basis, frage: s.form === 'bild' ? `Ein Beet ist ${s.beet.breit} m breit und ${umTerm({ a: s.beet.lang, b: s.beet.kurz })} m lang. Zeichne es und schreibe die Fläche als Term.` : a.frage, etikett: 'Fläche:', loesung: a.antworten[0].text, weg }
    if (s.art === 'rBeet') return { ...basis, frage: `Ein Beet hat die Fläche ${s.term} Quadratmeter. Seine Länge ist ${umTerm({ a: s.lang, b: 0 })} plus eine Zahl. Zeichne das Beet und schreibe Breite und Länge an.`, zeichnen: true, etikett: 'Breite und Länge:', loesung: a.antworten[0].text }
    if (s.art === 'rPaare') return { ...basis, ohneNummer: true, frage: `Welcher Term passt wozu? Ein Term bleibt übrig: ${s.karten.join(',  ')}`, zeilen: s.plaetze.map((p) => `${p.beet ? `Fläche: ${p.beet.breit} m breit und ${umTerm({ a: p.beet.lang, b: p.beet.kurz })} m lang` : p.text.replace(' m²', '\u00a0m²')}\nTerm: ____________`), loesung: s.loesung.map((k) => s.karten[k]).join(', ') }
    if (s.art === 'rSchnitt') {
      const { breit, lang, kurz } = s.beet
      const teil = s.seite === 'rechts' ? String(breit * (kurz - s.stelle)) : umTerm({ a: breit * lang, b: breit * s.stelle })
      return { ...basis, frage: `Ein Beet ist ${breit} m breit und ${umTerm({ a: lang, b: kurz })} m lang. Du teilst es in zwei Teile. Der ${s.seite === 'rechts' ? 'rechte' : 'linke'} Teil soll ${teil} m² gross sein. Wie lang ist er?${s.ganz ? ' Schreibe auch die ganze Fläche ohne Klammer.' : ''}`, etikett: s.ganz ? 'Länge, ganze Fläche:' : 'Länge:', loesung: `${s.seite === 'rechts' ? kurz - s.stelle : umTerm({ a: lang, b: s.stelle })} m${s.ganz ? `, ganze Fläche ${umTerm({ a: breit * lang, b: breit * kurz })}` : ''}` }
    }
    if (s.art === 'rTabelle') {
      const feld = (f: string) => (s.weg.includes(f) ? null : tabelleFeld(s, f))
      return { ...basis, frage: `${a.frage} Fülle die leeren Felder aus.`, rechteck: [['Breite ⋅ Länge', ...s.laengen.map((_, i) => feld(`l${i}`))], [feld('b'), ...s.laengen.map((_, i) => feld(`f${i}`))]], loesung: a.antworten[0].text }
    }
    if (s.art === 'rTrick') return { ...basis, ohneNummer: true, frage: a.frage.replace(/ Lege die Anweisungen.*$/, ` Schreibe die Anweisungen in der richtigen Reihenfolge auf.${s.karten.length > s.plaetze ? ' Eine bleibt übrig.' : ''}`), zeilen: [s.karten.map((k) => schrittText(k).replace(/\.$/, '')).join('  |  '), ...Array.from({ length: s.plaetze }, (_, i) => `${i + 1}.  ______________________`)], loesung: `Zum Beispiel: ${a.antworten[0].text}` }
    if (s.art === 'rKoerbe') return { ...basis, frage: 'Für n setzt du ganze Zahlen ein. Ist das Ergebnis immer gerade, immer ungerade oder mal so, mal so? Kreuze an.', aussagen: s.terme.map((x) => x.t), spalten: Object.values(KORB_NAME), loesung: s.terme.map((x) => `${x.t}: ${KORB_NAME[x.korb]}`).join('; ') }
    if (s.art === 'rFinden') return { ...basis, ohneNummer: true, frage: `${a.frage} Schreibe zu jedem die Breite und die Länge auf.`, zeilen: s.breiten.map((k) => `Breite: ${k ?? '______'}     Länge: _________`), loesung: weg ?? '' }
    if (s.art === 'rKette') return { ...basis, ohneNummer: true, zeilen: ['Denk dir eine Zahl:  n', ...s.schritte.map((x, i) => `${schrittText(x)}  ${s.weg.includes(i) ? '____________' : standTerm(trickStaende(s.schritte)[i + 1])}`)], loesung: a.antworten[0].text }
    if (s.art === 'rLesen') return { ...basis, ohneNummer: true, frage: `${a.frage} Der Trick: Denk dir eine Zahl. ${s.schritte.map(schrittText).join(' ')}`, zeilen: s.personen.map((x) => `${x.name}: Ergebnis ${trickWert(trickStaende(s.schritte)[s.schritte.length], x.zahl)}, gedachte Zahl ______`), loesung: s.personen.map((x) => `${x.name}: ${x.zahl}`).join(', ') }
    if (s.art === 'rGegen') return { ...basis, ohneNummer: true, zeilen: s.saetze.map((x) => `${gegenText(x)} n\u00a0=\u00a0____`), loesung: weg ?? '' }
    if (s.art === 'rBeweis') return { ...basis, zeilen: [s.zahlen.map(umTerm).join(',   ')], etikett: 'Beweis:', loesung: weg ?? '' }
    if (s.art === 'uQuadrat') return { ...basis, frage: `${a.frage} Fülle sie ein.`, gitter: s.felder.map((f, i) => (s.weg.includes(i) ? null : umTerm(f))), loesung: `${quadratWeg(s.weg).length ? [...s.weg].sort((x, y) => x - y).map((i) => umTerm(s.felder[i])).join(', ') : a.antworten[0].text} (von links oben nach rechts unten)` }
    return null
  }
  if (a.legen) return a.legen.n <= 6 && a.legen.zeige.length > 1 && !a.legen.rueckwaerts ? { ...basis, frage: `Zeichne Figur ${a.legen.n}.`, folge: { ...a.legen, ohneGesucht: true }, zeichnen: true, loesung: `Figur ${a.legen.n} hat ${a.antworten[0].text}.` } : null
  if (NUR_BILDSCHIRM.test(a.frage) || a.eingabe || a.eingabe2 || a.faerben || a.strahl || a.ordnen || a.teile || a.eigeneArt || a.freieZahl || a.schachtelBild || a.bild?.name || a.bild?.url) return null
  if (a.plaettchenFolge && bildHoehe(a.plaettchenFolge) > 8) return null
  /* Quadrate mit mehr als 8 Plättchen pro Seite wären gedruckt zu fein zum Zählen */
  if (Number(/mit (\d+) Plättchen pro Seite/.exec(a.bild?.alt ?? '')?.[1] ?? 0) > 8) return null
  const bilder = { ...(a.folge && { folge: a.folge }), ...(a.plaettchenFolge && { plaettchen: a.plaettchenFolge }), ...(a.bild?.svg && { svg: a.bild.svg }) }
  if (a.zahl) {
    if (a.zahl.vergleich || a.zahl.rechnung) return null
    const r = a.zahl.reihe
    return { ...basis, ...bilder, ...(r && { reihe: r.zahlen.map((z, i) => (i === r.luecke ? null : z)) }), etikett: a.zahl.etikett ?? 'Anzahl:', loesung: a.antworten[0].text, ...(a.zahl.weg && { weg: ohneFarbe(a.zahl.weg) }) }
  }
  if (a.antworten.length < 2) return null
  if (a.antworten.every((x) => x.svg)) { const name = (i: number) => `Bild ${i + 1}`; return { ...basis, ...bilder, optionen: a.antworten.map((_, i) => name(i)), optionenBild: Object.fromEntries(a.antworten.map((x, i) => [name(i), x.svg!])), loesung: name(a.richtig) } }
  return { ...basis, ...bilder, optionen: a.antworten.map((x) => ohneFarbe(x.text)), loesung: ohneFarbe(a.antworten[a.richtig].text) }
}

/** Text → Zahl für den Zufall */
const samenAus = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
const muster = (d: DossierAufgabe) => d.frage.replace(/[\d−+()]+/g, '#')
/** Gleiche Zahlen in anderer Verpackung oder zweimal dasselbe Ergebnis beim Rechnen: Das wäre auf einer Seite langweilig */
const zahlen = (d: DossierAufgabe) => (d.frage.match(/\d+/g) ?? []).sort().join()
const gleicheZahlen = (a: DossierAufgabe, b: DossierAufgabe) => (!a.folge && !a.plaettchen && zahlen(a).includes(',') && zahlen(a) === zahlen(b)) || (!!a.weg && !!b.weg && a.loesung === b.loesung)
const formVon = (d: DossierAufgabe) => d.folge?.form ?? /-(quadrate|dreiecke|treppe|zickzack|rechtecke)-\d+$/.exec(d.id)?.[1]

/** Für jeden Schritt 6 Aufgaben, im ganzen Dossier keine doppelt. Ein Lernziel ohne passende Aufgaben ergibt eine leere Liste. */
export function dossierUebungen(lernziele: string[], samen: string, kindId = ''): DossierAufgabe[][] {
  const z = zufall(samenAus(samen))
  const benutzt = new Set<string>()
  return lernziele.map((ziel) => {
    const vorrat = aufgabenPool.filter((a) => gehoertZu(a, ziel) && !fuerKindAusgeblendet(kindId, a.themaId, a.id, 'lernen'))
      .flatMap((a) => { const d = fuerPapier(a); return d ? [{ d, vorlage: a.vorlage ?? '' }] : [] })
    const seite: { d: DossierAufgabe; vorlage: string }[] = []
    for (const stufe of [1, 1, 2, 2, 3, 3] as const) {
      const frei = vorrat.filter((x) => x.d.stufe === stufe && !benutzt.has(x.d.id) && !benutzt.has(JSON.stringify({ ...x.d, id: '' })))
      if (!frei.length) continue
      /* Abwechslung: zuerst Arten und Sätze, die auf dieser Seite noch fehlen */
      const punkte = (x: (typeof frei)[number]) => seite.filter((y) => y.vorlage === x.vorlage).length * 10 + seite.filter((y) => muster(y.d) === muster(x.d)).length * 5 + (seite.some((y) => gleicheZahlen(x.d, y.d)) ? 30 : 0) + (formVon(x.d) && seite.some((y) => formVon(y.d) === formVon(x.d)) ? 2 : 0)
      const min = Math.min(...frei.map(punkte))
      const wahl = frei.filter((x) => punkte(x) === min)
      const x = wahl[z.int(0, wahl.length - 1)]
      benutzt.add(x.d.id).add(JSON.stringify({ ...x.d, id: '' }))
      if (x.d.optionen) {
        const o = [...x.d.optionen]
        for (let i = o.length - 1; i > 0; i--) { const k = z.int(0, i); [o[i], o[k]] = [o[k], o[i]] }
        x.d.optionen = o
        const b = BUCHSTABEN[o.indexOf(x.d.loesung)]
        x.d.loesung = x.d.optionenBild ? b : `${b}: ${x.d.loesung}`
      }
      seite.push(x)
    }
    return seite.map((x) => x.d)
  })
}
