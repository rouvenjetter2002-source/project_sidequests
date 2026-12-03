/*
  Beispieldaten. Alle Namen und Passwörter sind ERFUNDEN.
  Nur über src/api/index.ts verwenden, nie direkt aus einer Seite.
*/
import type { Api } from './index'
import { RAENGE } from './types'
import type { Abzeichen, Fach, Fortschritt, Klasse, Rang, Schueler, SchuelerStart, Stufe, Thema } from './types'

const klassen: Klasse[] = [{ id: '1', name: '5b' }]

const schueler: Schueler[] = [
  { id: '1', name: 'Anna M.', benutzername: 'anna.m', passwort: 'krvck422', klasseId: '1', sterne: 128, coins: 140, zuletztAktiv: '2026-12-01T10:15:00', spielername: 'Pixel', serie: 12, figur: 'fuchs', hintergrund: 'facetten', rahmen: 'silber', namenStil: 'minze' },
  { id: '2', name: 'Ben K.', benutzername: 'ben.k', passwort: 'tpwlm807', klasseId: '1', sterne: 35, coins: 95, zuletztAktiv: '2026-12-01T09:40:00', spielername: 'Blitz', serie: 2, figur: 'katze', hintergrund: null, rahmen: 'schlicht', namenStil: 'schlicht' },
  { id: '3', name: 'Chiara R.', benutzername: 'chiara.r', passwort: 'hsdnq153', klasseId: '1', sterne: 58, coins: 210, zuletztAktiv: '2026-11-30T16:20:00', spielername: 'Nova', serie: 6, figur: 'wolf', hintergrund: 'nebel', rahmen: 'silber', namenStil: 'minze' },
  { id: '4', name: 'Dario S.', benutzername: 'dario.s', passwort: 'mbzfe369', klasseId: '1', sterne: 12, coins: 40, zuletztAktiv: '2026-11-24T08:05:00', spielername: 'Zimt', serie: 0, figur: 'hase', hintergrund: null, rahmen: 'schlicht', namenStil: 'schlicht' },
  { id: '5', name: 'Elif T.', benutzername: 'elif.t', passwort: 'gqrxa741', klasseId: '1', sterne: 47, coins: 160, zuletztAktiv: '2026-12-02T07:55:00', spielername: 'Echo', serie: 5, figur: 'panda', hintergrund: 'wellen', rahmen: 'schlicht', namenStil: 'schlicht' },
  { id: '6', name: 'Finn W.', benutzername: 'finn.w', passwort: 'jvcto258', klasseId: '1', sterne: 29, coins: 80, zuletztAktiv: '2026-11-28T13:30:00', spielername: 'Kobold', serie: 1, figur: 'otter', hintergrund: null, rahmen: 'schlicht', namenStil: 'schlicht' },
  { id: '7', name: 'Gianna L.', benutzername: 'gianna.l', passwort: 'wnyks614', klasseId: '1', sterne: 612, coins: 12480, zuletztAktiv: '2026-12-01T15:10:00', spielername: 'Rakete', serie: 87, figur: 'drache', hintergrund: 'galaxie', rahmen: 'drachenschuppen', namenStil: 'gold' },
  { id: '9', name: 'Ida P.', benutzername: 'ida.p', passwort: 'xkdoe582', klasseId: '1', sterne: 128, coins: 140, zuletztAktiv: '2026-12-02T08:20:00', spielername: 'Superdrache12', serie: 12, figur: 'fuchs', hintergrund: 'wald', rahmen: 'silber', namenStil: 'minze' },
  { id: '8', name: 'Hugo B.', benutzername: 'hugo.b', passwort: 'pdlrm930', klasseId: '1', sterne: 0, coins: 60, zuletztAktiv: null, spielername: 'Glitch', serie: 1, figur: 'igel', hintergrund: null, rahmen: 'schlicht', namenStil: 'schlicht' },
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
  { id: 'm4', fachId: 'mathe', name: 'Bruchrechnen' },
  { id: 'd1', fachId: 'deutsch', name: 'Zeitformen' },
  { id: 'd2', fachId: 'deutsch', name: 'Satzglieder' },
  { id: 'e1', fachId: 'englisch', name: 'Simple Present' },
  { id: 'e2', fachId: 'englisch', name: 'Vokabeln' },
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

/** Beispiel-Regel für den Rang in Mathematik: ab wie vielen Sternen welcher Rang gilt. Nur zum Ausprobieren. */
const RANG_AB_STERNEN = [1, 15, 30, 50, 75, 100, 500]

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

/** Fest vorgegebene Beispiel-Werte, damit die Startseite wie im Design aussieht. */
const VORGABEN: Record<string, { rang: Rang; kurse: number[]; zuletzt: [string, number, number][]; abzeichen: string[] }> = {
  standard: {
    rang: 'Silber',
    kurse: [72, 54, 68, 61],
    zuletzt: [['m2', 90, 1], ['d1', 70, 2], ['e2', 100, 4]],
    abzeichen: ['feuerstarter', 'sternensammler', 'sammler'],
  },
  profi: {
    rang: 'Champion',
    kurse: [98, 91, 83, 70],
    zuletzt: [['m4', 100, 6], ['d2', 95, 5], ['e2', 100, 6]],
    abzeichen: ['perfekte-woche', 'allrounder', 'sterneregen'],
  },
  zwei: {
    rang: 'Silber',
    kurse: [72, 54, 68, 61],
    zuletzt: [['m2', 90, 1], ['d1', 70, 2], ['e2', 100, 4]],
    abzeichen: ['feuerstarter', 'sternensammler'],
  },
}
const VORGABE_VON: Record<string, string> = { '1': 'standard', '9': 'standard', '7': 'profi', '2': 'zwei' }

const ABZEICHEN_NAMEN: Record<string, string> = {
  feuerstarter: 'Feuerstarter',
  sternensammler: 'Sternensammler',
  sammler: 'Sammler',
  'perfekte-woche': 'Perfekte Woche',
  allrounder: 'Allrounder',
  sterneregen: 'Sterneregen',
}

function abzeichenFuer(s: Schueler): Abzeichen[] {
  const vorgabe = VORGABEN[VORGABE_VON[s.id] ?? '']
  const ids = vorgabe ? vorgabe.abzeichen : [s.serie >= 7 ? 'feuerstarter' : '', s.sterne >= 100 ? 'sternensammler' : ''].filter(Boolean)
  return ids.map((id) => ({ id, name: ABZEICHEN_NAMEN[id] ?? id }))
}

function erzeugeStart(s: Schueler): SchuelerStart {
  const fach = (id: string) => faecher.find((f) => f.id === id)
  const vorgabe = VORGABEN[VORGABE_VON[s.id] ?? '']
  const rang = vorgabe ? vorgabe.rang : rangFuerSterne(s.sterne)
  const kurse = faecher.map((f, i) => ({
    fachId: f.id,
    name: f.name,
    istEigenerKurs: f.istEigenerKurs,
    prozent: vorgabe && i < 4 ? vorgabe.kurse[i] : kursProzent(s, f.id),
  }))
  const zuletzt = vorgabe
    ? vorgabe.zuletzt.map(([themaId, prozent, sterne]) => ({ themaId, prozent, sterne }))
    : themen
        .map((t) => ({ t, f: erzeugeFortschritt(s, t) }))
        .filter((x) => x.f.prozent > 0)
        .slice(0, 3)
        .map(({ t, f }) => ({ themaId: t.id, prozent: f.prozent, sterne: Math.floor((f.prozent / 100) * 6) }))
  return {
    schueler: {
      id: s.id,
      spielername: s.spielername,
      sterne: s.sterne,
      coins: s.coins,
      serie: s.serie,
      figur: s.figur,
      hintergrund: s.hintergrund,
      rahmen: s.rahmen,
      namenStil: s.namenStil,
    },
    rang: rang ? { fachName: 'Mathematik', rang } : null,
    kurse,
    zuletzt: zuletzt.map((z) => {
      const t = themen.find((x) => x.id === z.themaId)!
      return {
        themaId: t.id,
        themaName: t.name,
        fachId: t.fachId,
        fachName: fach(t.fachId)?.name ?? '',
        istEigenerKurs: fach(t.fachId)?.istEigenerKurs ?? false,
        prozent: z.prozent,
        sterne: z.sterne,
      }
    }),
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
