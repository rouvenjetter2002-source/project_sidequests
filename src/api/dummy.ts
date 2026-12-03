/*
  Beispieldaten. Alle Namen und Passwörter sind ERFUNDEN.
  Nur über src/api/index.ts verwenden, nie direkt aus einer Seite.
*/
import type { Api } from './index'
import { RAENGE } from './types'
import type { Abzeichen, Fach, Fortschritt, Klasse, Rang, Schueler, SchuelerStart, Stufe, Thema } from './types'

const klassen: Klasse[] = [{ id: '1', name: '5b' }]

const schueler: Schueler[] = [
  { id: '1', name: 'Anna M.', benutzername: 'anna.m', passwort: 'krvck422', klasseId: '1', sterne: 42, coins: 130, zuletztAktiv: '2026-12-01T10:15:00', spielername: 'Pixel', serie: 4, figur: 'igel' },
  { id: '2', name: 'Ben K.', benutzername: 'ben.k', passwort: 'tpwlm807', klasseId: '1', sterne: 35, coins: 95, zuletztAktiv: '2026-12-01T09:40:00', spielername: 'Blitz', serie: 2, figur: 'igel' },
  { id: '3', name: 'Chiara R.', benutzername: 'chiara.r', passwort: 'hsdnq153', klasseId: '1', sterne: 58, coins: 210, zuletztAktiv: '2026-11-30T16:20:00', spielername: 'Nova', serie: 6, figur: 'igel' },
  { id: '4', name: 'Dario S.', benutzername: 'dario.s', passwort: 'mbzfe369', klasseId: '1', sterne: 12, coins: 40, zuletztAktiv: '2026-11-24T08:05:00', spielername: 'Zimt', serie: 0, figur: 'igel' },
  { id: '5', name: 'Elif T.', benutzername: 'elif.t', passwort: 'gqrxa741', klasseId: '1', sterne: 47, coins: 160, zuletztAktiv: '2026-12-02T07:55:00', spielername: 'Echo', serie: 5, figur: 'igel' },
  { id: '6', name: 'Finn W.', benutzername: 'finn.w', passwort: 'jvcto258', klasseId: '1', sterne: 29, coins: 80, zuletztAktiv: '2026-11-28T13:30:00', spielername: 'Kobold', serie: 1, figur: 'igel' },
  { id: '7', name: 'Gianna L.', benutzername: 'gianna.l', passwort: 'wnyks614', klasseId: '1', sterne: 63, coins: 245, zuletztAktiv: '2026-12-01T15:10:00', spielername: 'Rakete', serie: 9, figur: 'igel' },
  { id: '8', name: 'Hugo B.', benutzername: 'hugo.b', passwort: 'pdlrm930', klasseId: '1', sterne: 0, coins: 60, zuletztAktiv: null, spielername: 'Glitch', serie: 1, figur: 'igel' },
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

/** Beispiel-Regel für den Rang: ab wie vielen Sternen welcher Rang gilt. Nur zum Ausprobieren. */
const RANG_AB_STERNEN = [1, 15, 30, 50, 75, 100, 150]

function rangFuerSterne(sterne: number): Rang | null {
  let stufe = -1
  RANG_AB_STERNEN.forEach((ab, i) => {
    if (sterne >= ab) stufe = i
  })
  return stufe < 0 ? null : RAENGE[stufe]
}

function kursProzent(s: Schueler, fachId: string): number {
  const fachThemen = themen.filter((t) => t.fachId === fachId)
  if (fachThemen.length === 0) return 0
  const summe = fachThemen.reduce((a, t) => a + erzeugeFortschritt(s, t).prozent, 0)
  return Math.round(summe / fachThemen.length)
}

function abzeichenFuer(s: Schueler): Abzeichen[] {
  const liste: Abzeichen[] = []
  if (s.sterne >= 10) liste.push({ id: 'sterne-sammler', name: 'Sterne-Sammler' })
  if (s.serie >= 3) liste.push({ id: 'dranbleiber', name: 'Dranbleiber' })
  if (s.sterne >= 50) liste.push({ id: 'sterne-meister', name: 'Sterne-Meister' })
  return liste
}

function erzeugeStart(s: Schueler): SchuelerStart {
  const fachName = (id: string) => faecher.find((f) => f.id === id)
  return {
    schueler: { id: s.id, spielername: s.spielername, sterne: s.sterne, coins: s.coins, serie: s.serie, figur: s.figur },
    rang: rangFuerSterne(s.sterne),
    kurse: faecher.map((f) => ({ fachId: f.id, name: f.name, istEigenerKurs: f.istEigenerKurs, prozent: kursProzent(s, f.id) })),
    zuletzt: themen
      .map((t) => ({ t, f: erzeugeFortschritt(s, t) }))
      .filter((x) => x.f.prozent > 0)
      .slice(0, 3)
      .map(({ t, f }) => ({
        themaId: t.id,
        themaName: t.name,
        fachId: t.fachId,
        fachName: fachName(t.fachId)?.name ?? '',
        istEigenerKurs: fachName(t.fachId)?.istEigenerKurs ?? false,
        prozent: f.prozent,
      })),
    abzeichen: abzeichenFuer(s),
  }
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
  getSchuelerStart: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    return kopie(s ? erzeugeStart(s) : null)
  },
}
