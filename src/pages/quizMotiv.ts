import type { QuizKarte } from '../api'
import brueche from '../assets/design/quiz/brueche.svg'
import buch from '../assets/design/quiz/buch.svg'
import alpen from '../assets/design/hintergruende/alpen.webp'
import galaxie from '../assets/design/hintergruende/galaxie.webp'
import wald from '../assets/design/hintergruende/wald.webp'
import strand from '../assets/design/hintergruende/strand.webp'

export function motiv(q: QuizKarte) {
  if (/br[uü]ch|viertel|anteile/i.test(q.name)) return brueche
  if (/deutsch|fälle|grammatik|sprache|vokabel|lesen|englisch|französisch|wortart|verben/i.test(q.name)) return buch
  if (/schweiz|berg|alpen/i.test(q.name)) return alpen
  return [galaxie, wald, strand, alpen][q.id.charCodeAt(0)%4]
}
