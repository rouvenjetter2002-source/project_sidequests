/*
  Live-Quiz mit den echten Aufgaben der Grundkurse: genau dieselben wie bei Sidequests, in derselben Ansicht.
  Hier steht, welche Aufgaben in ein Quiz kommen und wie viel Zeit jede Art braucht.
*/
import { aufgabenPool } from './dummyAufgaben'
import { ohneGleiche } from './gleicheAufgabe'
import { mischen } from './arten'
import type { Aufgabe, Erklaerung, Id } from './types'

export interface QuizAnsicht {
  aufgabe: Aufgabe
  modus: 'frage' | 'schauen' | 'loesung'
  /** Auswahl: die abgegebene Antwort (bei der Lösung: ohne Angabe die richtige) */
  gewaehlt?: number
  /** Lehrer-Hub: Eingaben und Markierungen eines Schülers statt der richtigen Lösung */
  stand?: Record<string, unknown>
}
/** Auswahl: Nummer der Antwort (die Datenbank prüft sie). Sonst: ob es stimmt (geprüft wie bei Sidequests). */
export interface QuizAbgabe { antwort: number | boolean; text: string }
export interface QuizEchteFrage { aufgabe: Aufgabe; sekunden: number; wahl: boolean }

/* ---------- Zeit ---------- */
export type ZeitFaktor = 1 | 1.5 | 2 | 3
/** 1 = antippen, 1.5 = eine Zahl oder ein Wort eintippen, 2 = ziehen, ordnen, anmalen, 3 = zeichnen, bauen, mehrere Teile */
const SPIEL_ZEIT: Record<1.5 | 2 | 3, string[]> = {
  1.5: ['aSchild', 'dZahl', 'dZwischen', 'dFolge', 'dProzent', 'gZahl', 'gSchloss', 'pZahl', 'pWaage', 'pGross', 'pRakete', 'fGrund', 'fZahl', 'klecks', 'luecke', 'nDazwischen', 'nFrosch', 'nLift', 'nSpiegel', 'nThermometer', 'nTippen', 'nZahlen', 'tZahlen', 'tFinde', 'tZwilling', 'tTreffen', 'tRest', 'nachbar', 'sForm', 'tausch', 'waage', 'wennLuecke', 'zusammen', 'wZahlen'],
  2: ['aAnhaenger', 'dLegen', 'gLegen', 'gSchieben', 'gKreuz', 'gProbe', 'gWeg', 'gDomino', 'gZahlen', 'pQuadrat', 'pPotenz', 'pPaare', 'pOrdnen', 'dSchieben', 'dVerteilen', 'dOrdnen', 'dFleck', 'dWaehle', 'dFeld', 'dKarten', 'tTippen', 'tWaehlen', 'tSchere', 'tBegruende', 'tBauen', 'tKreise', 'tRunde', 'tSchraenke', 'tTuer', 'tSumme', 'tBeispiel', 'tTausch', 'nAuswahl', 'nBauen', 'nBeispiel', 'nBeste', 'nBuchung', 'nHaengen', 'nLegen', 'nAnzahl', 'nKarten', 'nKrimi', 'nOrdnen', 'nPaar', 'nQuadrat', 'nSetzen', 'nSprung', 'nVerbinden', 'nZuerst', 'fSchere', 'fTippen', 'fLinie', 'fEcke', 'aDetektiv', 'aGruppen', 'aKoerbe', 'auswahl', 'detektiv', 'fOrdnen', 'falsche', 'gleich', 'immer', 'ordnen', 'plan', 'rGegen', 'rKoerbe', 'rPaare', 'rTerm', 'regel', 'rest', 'sKoerbe', 'sFall', 'sLuecken', 'sStelle', 'sStriche', 'sSatz', 'spruenge', 'uKleckse', 'uKoerbe',
    'uLuecke', 'uQuadrat', 'uRechteck', 'verteilen', 'wDrehen', 'wLegen', 'wMessen', 'wOrdnen', 'wSortieren', 'wStaebe', 'wTippen', 'wenn', 'zeichen', 'ziel', 'ziffern'],
  3: ['aBudget', 'tRechtecke', 'tKisten', 'tZiffern', 'tTafel', 'tBaum', 'tPaare', 'tTeiler', 'aErfinden', 'aKlecks', 'aStrahl', 'ausflug', 'bauen', 'endziffer', 'etappen', 'fBauen', 'fErgaenzen', 'fRechnen', 'fSchnitt', 'fSchieben', 'fTrapez', 'fInsel', 'fRad', 'fSchneiden', 'fPizza', 'fGehege', 'fBeispiel', 'fZiehen', 'fehler', 'feld', 'gitter', 'kasse', 'klammern', 'maschine', 'mauer', 'rBeet', 'rBeweis', 'rFinden',
    'rKette', 'rLesen', 'rSchnitt', 'rTabelle', 'rTrick', 'rechteck', 'sFamilie', 'sPlan', 'schloss', 'schrumpfen', 'summe', 'symbole', 'tafel', 'uBauen', 'uDomino', 'uHeft', 'uTarnen', 'uWeg', 'wPunkt', 'widerlege', 'zielzahl'],
}
const spielZeit = new Map(([1.5, 2, 3] as const).flatMap((f) => SPIEL_ZEIT[f].map((art) => [art, f] as const)))
/** Gibt es für diese Spielart schon eine Zeit? Der Test prüft, dass keine neue Art vergessen geht. */
export const hatSpielZeit = (art: string) => spielZeit.has(art)

/** Eine gewöhnliche Auswahl-Aufgabe mit farbigen Antwort-Knöpfen */
export const istAuswahl = (a: Aufgabe): boolean =>
  !(a.eigeneArt || a.tabelleFehler || a.tabelle || a.teile || a.spiel || a.eingabe2 || a.eingabe || a.zahl || a.freieZahl || a.ordnen || a.strahl || a.legen || a.faerben)

export function quizZeitFaktor(a: Aufgabe): ZeitFaktor {
  if (istAuswahl(a)) return 1
  /* Einen ganzen Satz mit vier oder fünf Farben anmalen dauert länger als einzelne Wörter antippen */
  if (a.spiel?.art === 'sSatz' && a.spiel.farben.length > 3) return 3
  if (a.spiel) return spielZeit.get(a.spiel.art) ?? 3
  if (a.eingabe || a.zahl || a.freieZahl) return 1.5
  if (a.ordnen || a.strahl || a.faerben || a.eingabe2 || a.tabelleFehler) return 2
  return 3
}
export const quizSekunden = (a: Aufgabe, grundzeit: number): number => Math.min(300, Math.round(grundzeit * quizZeitFaktor(a)))

/* ---------- Auswahl der Aufgaben ---------- */
/** Alle Aufgaben eines Themas, die auch bei Sidequests kommen */
export const quizPool = (themaId: Id, level: readonly number[] = []): Aufgabe[] =>
  aufgabenPool.filter((a) => a.themaId === themaId && !a.ohneLevel && (!level.length || level.includes(a.stufe)))

/** Verschiedene Aufgaben eines Themas: zuerst jede Vorlage einmal, dann wieder von vorn. Nie zweimal die gleiche Aufgabe. */
function ausThema(themaId: Id, level: readonly number[], anzahl: number, zufall: () => number): Aufgabe[] {
  const gruppen = new Map<string, Aufgabe[]>()
  for (const a of mischen(quizPool(themaId, level), zufall)) gruppen.set(a.vorlage ?? '', [...(gruppen.get(a.vorlage ?? '') ?? []), a])
  const gewaehlt: Aufgabe[] = []
  let offen = mischen([...gruppen.values()], zufall)
  while (offen.length && gewaehlt.length < anzahl) {
    offen = offen.filter((liste) => {
      if (gewaehlt.length >= anzahl) return false
      const neu = ohneGleiche(liste, gewaehlt)[0]
      if (neu) gewaehlt.push(neu)
      return !!neu
    })
  }
  return gewaehlt
}

/** Alle sehen dieselbe Reihenfolge. Rückmeldungen, Hinweise und Erklärung gehören nicht aufs Gerät, solange die Frage läuft. */
function fuersQuiz(a: Aufgabe, zufall: () => number): Aufgabe {
  const reihe = a.mischen ? mischen(a.antworten.map((_, i) => i), zufall) : a.antworten.map((_, i) => i)
  return {
    ...a, mischen: false, hinweise: [], erklaerung: { schritte: [], merke: '' } as unknown as Erklaerung,
    antworten: reihe.map((i) => ({ ...a.antworten[i], feedback: '' })), richtig: reihe.indexOf(a.richtig),
  }
}
const brauchbar = (e: Erklaerung | undefined): Erklaerung | null =>
  e && ((e.schritte?.length ?? 0) > 0 || !!e.merke?.trim()) && JSON.stringify(e).length <= 35000 ? e : null

/** Die Fragen für ein Quiz: abwechselnd aus den gewählten Themen, dazu die Erklärungen für die Tafel */
export function quizZusammenstellen(ids: Id[], level: readonly number[], anzahl: number, grundzeit: number, zufall: () => number = Math.random): { fragen: QuizEchteFrage[]; erklaerungen: (Erklaerung | null)[] } {
  const listen = ids.map((id) => ausThema(id, level, anzahl, zufall))
  if (listen.some((l) => !l.length)) throw new Error('Mindestens ein Thema hat keine Aufgaben für diese Level. Wähle weitere Level oder «Alle».')
  const alle: Aufgabe[] = []
  while (alle.length < anzahl && listen.some((l) => l.length)) {
    for (const l of mischen(listen, zufall)) {
      const a = l.shift()
      if (a && alle.length < anzahl) alle.push(a)
    }
  }
  return {
    fragen: alle.map((a) => ({ aufgabe: fuersQuiz(a, zufall), sekunden: quizSekunden(a, grundzeit), wahl: istAuswahl(a) })),
    erklaerungen: alle.map((a) => brauchbar(a.erklaerung)),
  }
}
