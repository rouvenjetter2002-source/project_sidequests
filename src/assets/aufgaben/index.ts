/*
  Bilder für Aufgaben (einfache Grafiken als SVG). Der Dateiname ohne .svg ist der Name,
  der in der Aufgabe bei «bild» steht, z. B. «kreis-3-5» → kreis-3-5.svg.
  Neues Bild: SVG in diesen Ordner legen, fertig. Nur eigene oder frei verwendbare Grafiken.
*/
const module = import.meta.glob<string>('./*.svg', { eager: true, query: '?url', import: 'default' })

export const aufgabenBilder: Record<string, string> = {}
for (const [pfad, url] of Object.entries(module)) {
  const name = pfad.split('/').pop()?.replace('.svg', '')
  if (name) aufgabenBilder[name] = url
}
