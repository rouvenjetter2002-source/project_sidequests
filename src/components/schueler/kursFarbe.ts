/** Welche Farbe ein Kurs bekommt. Unbekannte Fächer und eigene Kurse: «eigen». */
export type KursFarbe = 'mathe' | 'deutsch' | 'englisch' | 'franzoesisch' | 'eigen'

const BEKANNT: KursFarbe[] = ['mathe', 'deutsch', 'englisch', 'franzoesisch']

export function kursFarbe(fachId: string, istEigenerKurs: boolean): KursFarbe {
  if (istEigenerKurs) return 'eigen'
  return BEKANNT.find((f) => f === fachId) ?? 'eigen'
}
