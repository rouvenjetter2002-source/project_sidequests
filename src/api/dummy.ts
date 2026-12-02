/*
  Beispieldaten. Alle Namen und Passwörter sind ERFUNDEN.
  Nur über src/api/index.ts verwenden, nie direkt aus einer Seite.
*/
import type { Api } from './index'
import type { Fach, Fortschritt, Klasse, Schueler, Stufe, Thema } from './types'

const klassen: Klasse[] = [{ id: '1', name: '5b' }]

const schueler: Schueler[] = [
  { id: '1', name: 'Anna M.', benutzername: 'anna.m', passwort: 'krvck422', klasseId: '1', sterne: 42, coins: 130, zuletztAktiv: '2026-12-01T10:15:00' },
  { id: '2', name: 'Ben K.', benutzername: 'ben.k', passwort: 'tpwlm807', klasseId: '1', sterne: 35, coins: 95, zuletztAktiv: '2026-12-01T09:40:00' },
  { id: '3', name: 'Chiara R.', benutzername: 'chiara.r', passwort: 'hsdnq153', klasseId: '1', sterne: 58, coins: 210, zuletztAktiv: '2026-11-30T16:20:00' },
  { id: '4', name: 'Dario S.', benutzername: 'dario.s', passwort: 'mbzfe369', klasseId: '1', sterne: 12, coins: 40, zuletztAktiv: '2026-11-24T08:05:00' },
  { id: '5', name: 'Elif T.', benutzername: 'elif.t', passwort: 'gqrxa741', klasseId: '1', sterne: 47, coins: 160, zuletztAktiv: '2026-12-02T07:55:00' },
  { id: '6', name: 'Finn W.', benutzername: 'finn.w', passwort: 'jvcto258', klasseId: '1', sterne: 29, coins: 80, zuletztAktiv: '2026-11-28T13:30:00' },
  { id: '7', name: 'Gianna L.', benutzername: 'gianna.l', passwort: 'wnyks614', klasseId: '1', sterne: 63, coins: 245, zuletztAktiv: '2026-12-01T15:10:00' },
  { id: '8', name: 'Hugo B.', benutzername: 'hugo.b', passwort: 'pdlrm930', klasseId: '1', sterne: 0, coins: 0, zuletztAktiv: null },
]

const faecher: Fach[] = [
  { id: 'mathe', name: 'Mathe', istEigenerKurs: false },
  { id: 'deutsch', name: 'Deutsch', istEigenerKurs: false },
  { id: 'englisch', name: 'Englisch', istEigenerKurs: false },
  { id: 'franzoesisch', name: 'Französisch', istEigenerKurs: false },
  { id: 'lektuere', name: 'Klassenlektüre', istEigenerKurs: true },
]

const themen: Thema[] = [
  { id: 'm1', fachId: 'mathe', name: 'Zahlenraum bis 1 Million' },
  { id: 'm2', fachId: 'mathe', name: 'Brüche' },
  { id: 'm3', fachId: 'mathe', name: 'Flächen und Umfang' },
  { id: 'd1', fachId: 'deutsch', name: 'Wortarten' },
  { id: 'd2', fachId: 'deutsch', name: 'Gross- und Kleinschreibung' },
  { id: 'e1', fachId: 'englisch', name: 'Simple Present' },
  { id: 'e2', fachId: 'englisch', name: 'Food and Drinks' },
  { id: 'f1', fachId: 'franzoesisch', name: 'Les nombres' },
  { id: 'f2', fachId: 'franzoesisch', name: 'Ma famille' },
  { id: 'l1', fachId: 'lektuere', name: 'Kapitel 1 bis 3' },
]

/** Fester, aber unterschiedlicher Fortschritt pro Schüler und Thema (ohne Zufall). */
function erzeugeFortschritt(s: Schueler, t: Thema): Fortschritt {
  const gesamt = 20
  const basis = (Number(s.id) * 37 + t.id.charCodeAt(0) * 11 + Number(t.id.slice(1)) * 23) % 101
  const prozent = s.zuletztAktiv === null ? 0 : basis
  const stufe = Math.min(7, Math.max(1, Math.ceil(prozent / (100 / 7)))) as Stufe
  return { schuelerId: s.id, themaId: t.id, prozent, stufe, geloest: Math.round((prozent / 100) * gesamt), gesamt }
}

/** Kopien zurückgeben, damit niemand die Beispieldaten aus Versehen verändert. */
function kopie<T>(wert: T): Promise<T> {
  return Promise.resolve(structuredClone(wert))
}

export const dummyApi: Api = {
  getKlassen: () => kopie(klassen),
  getSchueler: (klasseId) => kopie(schueler.filter((s) => s.klasseId === klasseId)),
  getFaecher: () => kopie(faecher),
  getThemen: (fachId) => kopie(themen.filter((t) => t.fachId === fachId)),
  getFortschritt: (klasseId, fachId) => {
    const fachThemen = themen.filter((t) => t.fachId === fachId)
    const liste = schueler
      .filter((s) => s.klasseId === klasseId)
      .flatMap((s) => fachThemen.map((t) => erzeugeFortschritt(s, t)))
    return kopie(liste)
  },
  getSchuelerDetail: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    if (!s) return kopie(null)
    return kopie({ schueler: s, fortschritt: themen.map((t) => erzeugeFortschritt(s, t)) })
  },
}
