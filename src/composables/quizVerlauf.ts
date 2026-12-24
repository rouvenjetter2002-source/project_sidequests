import type { QuizZuletzt } from '../api'

/** Früher stand «Zuletzt gespielt» nur im Browser. Heute kommt es aus der Datenbank, das Alte wird nur noch gelesen. */
export function quizAusBrowser(klassen: { id: string; name: string }[]): QuizZuletzt[] {
  return klassen.flatMap(({ id, name }) => {
    try {
      const daten = JSON.parse(localStorage.getItem('live-quiz:verlauf:' + id) ?? '[]') as { titel: string; anzahl: number; zeit: number; query: Record<string, string> }[]
      return daten
        .filter((q) => q?.query?.klasse === id && typeof q.titel === 'string')
        .map((q) => ({ titel: q.titel, klasse: name, anzahl: q.anzahl, zeit: new Date(q.zeit).toISOString(), auswahl: q.query }))
    } catch {
      return []
    }
  })
}
