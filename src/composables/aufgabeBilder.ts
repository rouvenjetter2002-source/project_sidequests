import { bildPfadAus, hubBildAdressen, type Aufgabe } from '../api'

/** Bilder eigener Aufgaben brauchen eine neue Adresse, wenn die Aufgabe später nochmals gezeigt wird */
export async function aufgabeMitBildern(aufgabe: Aufgabe): Promise<Aufgabe> {
  const a = JSON.parse(JSON.stringify(aufgabe)) as Aufgabe
  const teile = [a.bild, a.eigeneArt?.bild].filter((b): b is NonNullable<typeof b> => !!b)
  const pfade = teile.map((b) => bildPfadAus(b.url)).filter((p): p is string => !!p)
  if (pfade.length) {
    const neu = await hubBildAdressen(pfade).catch(() => new Map<string, string>())
    for (const b of teile) {
      const url = neu.get(bildPfadAus(b.url) ?? '')
      if (url) b.url = url
    }
  }
  return a
}
