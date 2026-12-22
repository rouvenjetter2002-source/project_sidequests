/* Lädt die Bilder der Emotes einmal, alle zusammen (etwa 300 KB). */
import type { Teile } from './zeichnen'

const adressen = import.meta.glob<string>('../assets/emotes/*.webp', { eager: true, query: '?url', import: 'default' })
let geladen: Promise<Teile> | null = null

export function emoteTeile(): Promise<Teile> {
  geladen ??= Promise.all(
    Object.entries(adressen).map(async ([pfad, url]) => {
      const bild = new Image()
      await new Promise((gut, schlecht) => {
        bild.onload = gut
        bild.onerror = schlecht
        bild.src = url
      })
      return [pfad.slice(pfad.lastIndexOf('/') + 1, -'.webp'.length), bild] as const
    }),
  ).then((liste) => Object.fromEntries(liste))
  /* Hat es nicht geklappt, darf es später nochmals versucht werden */
  geladen.catch(() => { geladen = null })
  return geladen
}
