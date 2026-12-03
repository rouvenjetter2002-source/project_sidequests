/** Welche Farbe (Token-Name) ein Kurs bekommt. Unbekannte Fächer und eigene Kurse: «eigen». */
export type KursFarbe = 'mathe' | 'deutsch' | 'englisch' | 'franzoesisch' | 'eigen'

const BEKANNT: KursFarbe[] = ['mathe', 'deutsch', 'englisch', 'franzoesisch']

export function kursFarbe(fachId: string, istEigenerKurs: boolean): KursFarbe {
  if (istEigenerKurs) return 'eigen'
  return BEKANNT.find((f) => f === fachId) ?? 'eigen'
}

/** Inline-Variablen für Elemente, die in der Farbe eines Kurses leuchten */
export function kursFarbVariablen(fachId: string, istEigenerKurs: boolean): Record<string, string> {
  const f = kursFarbe(fachId, istEigenerKurs)
  return {
    '--kachel-oben': `var(--kurs-${f}-oben)`,
    '--kachel-unten': `var(--kurs-${f}-unten)`,
    '--kachel-glow': `var(--kurs-${f}-glow)`,
  }
}
