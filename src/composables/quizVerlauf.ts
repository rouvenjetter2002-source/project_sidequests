interface Eintrag {
  titel: string
  anzahl: number
  query: Record<string, string>
  zeit: number
}
const schluessel = (id: string) => 'live-quiz:verlauf:' + id
export function letzteQuiz(klassen: string[]): Eintrag[] {
  return klassen.flatMap(id => {
    try {
      const daten: Eintrag[] = JSON.parse(localStorage.getItem(schluessel(id)) ?? '[]')
      return daten.filter(q => q?.query?.klasse === id && typeof q.titel === 'string')
    } catch { return [] }
  }).sort((a,b) => b.zeit - a.zeit).slice(0, 5)
}
export function quizMerken(eintrag: Eintrag) {
  const id = eintrag.query.klasse
  const alt = letzteQuiz([id]).filter(q => q.titel !== eintrag.titel)
  try { localStorage.setItem(schluessel(id), JSON.stringify([eintrag, ...alt].slice(0, 5))) }
  catch { /* Der Verlauf ist optional. */ }
}
