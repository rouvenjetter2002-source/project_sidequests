/* Live-Quiz: holt die echte Aufgabe einer Frage einmal und versucht es bei schlechtem Netz bei der nächsten Abfrage wieder */
import { ref, watch, type Ref, type ShallowRef } from 'vue'
import { quizAufgabe, type Aufgabe } from '../api'

interface Stand { nr: number; status: string; frage?: { art: string } | null }

export function useQuizAufgabe(quizId: Ref<string>, stand: Ref<Stand | null> | ShallowRef<Stand | null>) {
  const geladen = ref<{ nr: number; aufgabe: Aufgabe } | null>(null)
  let laeuft = ''
  watch(stand, async (s) => {
    if (!s || s.nr < 0 || s.status === 'ende' || s.frage?.art !== 'aufgabe') return
    const k = `${quizId.value}:${s.nr}`
    if (geladen.value?.nr === s.nr || laeuft === k) return
    laeuft = k
    try {
      const aufgabe = await quizAufgabe(quizId.value, s.nr)
      if (aufgabe && laeuft === k) geladen.value = { nr: s.nr, aufgabe }
    } catch {
      /* die nächste Abfrage versucht es wieder */
    } finally {
      if (laeuft === k) laeuft = ''
    }
  }, { immediate: true })
  watch(quizId, () => { geladen.value = null; laeuft = '' })
  return geladen
}
