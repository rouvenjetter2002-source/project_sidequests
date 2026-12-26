import { flaeche, formSchluessel } from './flaechenFigur'
import type { Aufgabe } from './types'

/* In einer Runde darf nie zweimal die gleiche Aufgabe kommen. Die Kennung genügt dafür nicht:
   Eine nur gedrehte Zeichnung oder anders gemischte Karten sind für ein Kind dieselbe Aufgabe. */

const zahlen = (l: (number | string)[]) => [...l].map(String).sort().join(',')
const ohneNamen = (t: string) => t.replace(/\b[A-Z]{1,3}\b|[α-ω]/g, '?')
const OHNE = new Set(['id', 'hinweise', 'erklaerung', 'feedback', 'schwierigkeit'])
const genauSpeicher = new WeakMap<Aufgabe, string>(), grobSpeicher = new WeakMap<Aufgabe, string>()
const gemerkt = (m: WeakMap<Aufgabe, string>, f: (a: Aufgabe) => string) => (a: Aufgabe) => { let k = m.get(a); if (k === undefined) m.set(a, (k = f(a))); return k }

/** Gleicher Inhalt: Drehung der Zeichnung und Reihenfolge der Karten zählen nicht */
export const genauGleich = gemerkt(genauSpeicher, (a) => {
  if (!a.frage) return a.id
  const s = a.spiel, k = `${a.vorlage}|${a.frage}|`
  switch (s?.art) {
    case 'wDrehen': return k
    case 'wMessen': return `${k}${s.grad}`
    case 'wLegen': return `${k}${s.schon ?? ''}|${zahlen(s.teile)}`
    case 'wStaebe': return `${k}${zahlen(s.laengen)}`
    case 'wZahlen': return `${k}${zahlen(s.felder.map((f) => f.wert))}|${zahlen((s.figur.boegen ?? []).map((b) => b.t ?? ''))}|${zahlen((s.figur.linien ?? []).map((l) => l.t ?? ''))}`
    case 'wTippen': return `${k}${zahlen((s.figur.boegen ?? []).map((b) => Math.round(b.bis - b.von)))}|${JSON.stringify(s.richtig)}`
    case 'wSortieren': case 'wOrdnen': return `${k}${zahlen(s.karten.map((c) => c.text ?? (c.figur?.boegen ?? []).map((b) => Math.round(b.bis - b.von)).join('+')))}|${s.art === 'wSortieren' ? zahlen(s.richtig) : ''}`
    case 'fZahl': return `${k}${s.teppich ? s.wert : formSchluessel(s.figur)}`
    case 'fBauen': case 'fZiehen': return k
    case 'fRechnen': return `${a.vorlage}|${s.felder.map((f) => `${f.name}${f.wert}`).join()}|${a.frage.match(/\d+(\.\d+)?/g)?.join()}`
    case 'fSchnitt': case 'fTippen': return `${k}${formSchluessel({ ganz: s.figur })}`
    case 'fSchieben': return `${k}${s.g}|${s.h}|${s.v}`
    case 'fTrapez': return `${k}${s.a}|${s.c}|${s.h}|${s.v}`
    case 'fGrund': return `${k}${s.wert}|${s.ecken.length}|${[...s.ecken.map((p) => p[0]), 0].sort((x, y) => y - x)[0] * [...s.ecken.map((p) => p[1]), 0].sort((x, y) => y - x)[0]}`
    case 'fInsel': return `${k}${s.ganz.length}|${s.teil.length}|${s.pro ?? ''}`
    case 'fRad': return `${k}${s.d}`
    case 'fSchneiden': return `${k}${s.r}`
    case 'fGehege': return `${k}${s.zaun}`
    case 'fBeispiel': return `${k}${a.frage}`
    case 'fPizza': return `${k}${zahlen([`${s.a.n}x${s.a.d}`, `${s.b.n}x${s.b.d}`])}`
    case 'fLinie': return `${k}${s.ecken.map((p) => p.map((x) => Math.round(x * 2)).join()).join(' ')}`
    case 'fEcke': return `${k}${[Math.abs(s.A[0] - s.B[0]), Math.abs(s.A[1] - s.B[1])].sort().join()}`
    case 'fSchere': return `${k}${formSchluessel({ ganz: s.vorher })}|${formSchluessel({ ganz: s.nachher })}`
    case 'fOrdnen': return `${k}${zahlen(s.karten.map(formSchluessel))}`
    case 'fErgaenzen': return `${k}${formSchluessel(s.a)}|${formSchluessel(s.zu)}`
    case 'gZahl': return `${k}${a.frage}|${s.rechnung ?? ''}`
    case 'gLegen': case 'gSchieben': case 'gSchloss': case 'gProbe': case 'gWeg': case 'gZahlen': return `${k}${a.frage}`
    case 'gDomino': return `${k}${[...s.gleichungen].sort().join()}`
    case 'gKreuz': return `${k}${s.wert}|${[...s.gleichungen].sort().join()}`
    case 'dZahl': return `${k}${a.frage}|${JSON.stringify(s.schoko ?? s.skala ?? '')}`
    case 'pQuadrat': return `${k}${s.seite}|${s.plaettchen ?? ''}`
    case 'pPaare': case 'pOrdnen': return `${k}${zahlen(s.karten.map((x) => x.text))}`
    case 'pZahl': case 'pPotenz': case 'pGross': case 'pRakete': return `${k}${a.frage}`
    case 'pWaage': return `${k}${[s.a.text, s.b.text].sort().join()}`
    case 'dLegen': return `${k}${s.wert}`
    case 'dOrdnen': return `${k}${zahlen(s.zahlen)}`
    case 'dFleck': case 'dKarten': case 'dZwischen': return k
    case 'dWaehle': return `${k}${a.frage}|${[...s.karten].sort().join()}`
    case 'dFeld': case 'dProzent': return `${k}${a.frage}`
    case 'dFolge': return `${k}${s.da.join()}`
    case 'dSchieben': case 'dVerteilen': return `${k}${a.frage}`
    case 'tTippen': return `${k}${s.teiler}|${zahlen(s.zahlen)}`
    case 'tWaehlen': return `${k}${[...s.karten.map((x) => x.text)].sort().join()}`
    case 'tKisten': return `${k}${zahlen(s.zahlen)}`
    case 'tZiffern': return `${k}${zahlen(s.karten)}`
    case 'tTafel': case 'tFinde': return k
    case 'tBegruende': return `${k}${zahlen(s.zahlen)}`
    case 'tZwilling': return `${k}${s.von}|${s.bis}`
    case 'tBaum': return `${k}${s.vor.join()}`
    case 'tBauen': return `${k}${s.zahl}`
    case 'tTreffen': return `${k}${s.sache}|${s.takte.join()}|${s.uhr ?? ''}`
    case 'tKreise': return `${k}${s.a}|${s.b}`
    case 'tTeiler': return `${k}${s.n}`
    case 'tRunde': return `${k}${s.start}|${s.n}`
    case 'tRest': return `${k}${s.teiler.join()}|${s.rest}`
    case 'tSchraenke': return `${k}${s.n}|${s.k}`
    case 'tTuer': case 'tSumme': return `${k}${s.n}`
    case 'tBeispiel': return `${k}${a.frage}`
    case 'tTausch': return `${k}${s.a}|${s.b}`
    case 'tSchere': return `${k}${s.zahl}`
    case 'tRechtecke': case 'tPaare': return `${k}${s.n}`
    case 'tZahlen': return `${k}${a.frage}|${(s.bogen ?? []).join()}`
    case 'nThermometer': case 'nFrosch': return `${k}${s.wert}|${s.art === 'nFrosch' ? s.schrift.join() : ''}`
    case 'nLift': case 'nSprung': return `${k}${s.start}|${s.wert}`
    case 'nLegen': return `${k}${s.anzahl}|${s.wert}`
    case 'nVerbinden': return `${k}${zahlen(s.karten.map((x) => x.text))}`
    case 'nAnzahl': return `${k}${s.anzahl}|${s.positiv}`
    case 'nKarten': return `${k}${zahlen(s.karten)}|${s.produkt}`
    case 'nQuadrat': return `${a.vorlage}|${zahlen(s.zahlen)}|${s.fragtSumme ?? ''}`
    case 'nBeste': return `${k}${zahlen(s.karten)}`
    case 'nKrimi': return `${k}${JSON.stringify([s.farben, s.spuren])}`
    case 'nBuchung': return `${k}${s.vorher}|${s.nachher}`
    case 'nOrdnen': return `${k}${zahlen(s.karten)}`
    case 'nBauen': return `${a.vorlage}|${zahlen(s.ziffern)}|${s.wert}`
    case 'nHaengen': return `${a.vorlage}|${s.schritt}|${zahlen(s.karten)}`
    case 'sKoerbe': return `${k}${zahlen(s.karten)}${s.satz ? s.satz.map((x) => x.t).join(' ') : ''}`
    case 'sPlan': return `${k}${s.satz ?? ''}${zahlen(s.karten)}`
    case 'sForm': return `${k}${s.reihe.join()}`
    case 'sFall': return `${k}${s.oben ?? ''}|${s.satz}|${s.grund.join()}`
    case 'sStelle': return `${k}${s.teile.join(' ')}`
    case 'sStriche': return `${k}${s.woerter.join(' ')}`
    case 'sLuecken': return `${k}${s.zeilen.map((z) => z.text).join()}`
    case 'sFamilie': return `${k}${JSON.stringify(s.felder.map((f) => f.wort ?? f.richtig![0]))}`
    case 'sSatz': return `${a.vorlage}|${s.saetze ? s.saetze.map((x) => x.join()).join('/') : ''}${s.woerter.join(' ')}`
    default: return JSON.stringify(a, (n, w) => (OHNE.has(n) ? undefined : w))
  }
})

/** Für ein Kind sieht es gleich aus: gleiche Frage mit gleicher Antwort, auch wenn das Bild etwas anders ist */
export const wirktGleich = gemerkt(grobSpeicher, (a) => {
  if (!a.frage) return a.id
  /* Kopfrechnen: 4 ⋅ 9, 9 ⋅ 4 und 4 ⋅ ? = 36 sind in einer Runde dieselbe Rechnung */
  const kopf = /^kopf\d-[a-z]+-([^_]+)_/.exec(a.id)
  if (kopf) return `kopf|${kopf[1]}`
  const s = a.spiel
  if (s?.art === 'wDrehen') return `${a.vorlage}|${s.ziel}`
  if (a.vorlage === 'winkel1-teile' || a.vorlage === 'winkel6-reihenfolge') return `${a.vorlage}|${ohneNamen(a.frage)}`
  if (s?.art === 'wTippen') return `${a.vorlage}|${a.frage}`
  /* Gleiche Figur oder gleiche Zahlen: für ein Kind dieselbe Aufgabe */
  if (s?.art === 'dZahl' && s.skala) return `${a.vorlage}|${s.skala.art}|${s.wert}`
  if (s && /^p[A-Z]/.test(s.art)) return genauGleich(a)
  if (s && /^g[A-Z]/.test(s.art)) return genauGleich(a)
  if (s && /^d[A-Z]/.test(s.art)) return genauGleich(a)
  if (s?.art === 'fZahl') return `${a.vorlage}|${a.frage}|${s.wert}`
  if (s && /^t[A-Z]/.test(s.art)) return genauGleich(a)
  /* Gleiche Temperatur oder gleicher Platz des Froschs */
  if (s?.art === 'nThermometer' || s?.art === 'nFrosch') return `${a.vorlage}|${s.wert}`
  if (s?.art === 'nHaengen' || s?.art === 'nOrdnen' || s?.art === 'nBauen' || s?.art === 'nLift' || s?.art === 'nSprung' || s?.art === 'nBuchung' || s?.art === 'nLegen' || s?.art === 'nAnzahl' || s?.art === 'nKarten' || s?.art === 'nVerbinden' || s?.art === 'nQuadrat' || s?.art === 'nBeste' || s?.art === 'nKrimi') return genauGleich(a)
  if (s?.art === 'fOrdnen') return `${a.vorlage}|${zahlen(s.karten.map(flaeche))}|${zahlen(s.karten.map(formSchluessel))}`
  if (s?.art === 'fBauen' || s?.art === 'fZiehen' || s?.art === 'fRechnen' || s?.art === 'fErgaenzen' || s?.art === 'fSchnitt' || s?.art === 'fSchere' || s?.art === 'fTippen' || s?.art === 'fSchieben' || s?.art === 'fLinie' || s?.art === 'fEcke' || s?.art === 'fTrapez' || s?.art === 'fGrund' || s?.art === 'fInsel' || s?.art === 'fRad' || s?.art === 'fSchneiden' || s?.art === 'fPizza' || s?.art === 'fGehege' || s?.art === 'fBeispiel') return genauGleich(a)
  if (s?.art === 'sKoerbe' || s?.art === 'sForm' || s?.art === 'sLuecken' || s?.art === 'sFall' || s?.art === 'sSatz' || s?.art === 'sPlan' || s?.art === 'sFamilie' || s?.art === 'sStelle' || s?.art === 'sStriche') return genauGleich(a)
  if (s?.art === 'wSortieren' || s?.art === 'wOrdnen' || s?.art.startsWith('w')) return genauGleich(a)
  return `${a.vorlage ?? a.themaId}|${a.frage}|${zahlen(a.antworten.map((x) => x.text || (x.svg ?? '')))}|${a.antworten[a.richtig]?.text ?? ''}`
})

/** Alle Aufgaben, die sich von den schon gewählten klar unterscheiden. Gibt es keine, dann wenigstens solche mit anderem Inhalt. */
export function ohneGleiche(liste: Aufgabe[], schon: readonly Aufgabe[]): Aufgabe[] {
  const grob = new Set(schon.map(wirktGleich)), genau = new Set(schon.map(genauGleich))
  const klar = liste.filter((a) => !grob.has(wirktGleich(a)) && !genau.has(genauGleich(a)))
  return klar.length ? klar : liste.filter((a) => !genau.has(genauGleich(a)))
}

/* Die neue Aufgabe am Schluss einer Erklärung («Jetzt du») gehört auch zur Runde: Sie darf vorher und nachher nicht vorkommen. */
let runde: Aufgabe[] = []
const gezeigt: Aufgabe[] = []
/** Die Aufgabenseite meldet hier die Aufgaben der laufenden Runde */
export function rundeMerken(aufgaben: Aufgabe[], neu = false): void { runde = [...aufgaben]; if (neu) gezeigt.length = 0 }
export const rundenAufgaben = (): readonly Aufgabe[] => runde
export const inErklaerungGezeigt = (): readonly Aufgabe[] => gezeigt
export function erklaerungZeigt(a: Aufgabe | undefined): Aufgabe | undefined { if (a && runde.length && !gezeigt.includes(a)) gezeigt.push(a); return a }
