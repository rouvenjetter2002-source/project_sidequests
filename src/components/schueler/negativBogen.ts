/** Bogen eines grossen Sprungs auf dem NegativStrahl, von a nach b in Bild-Einheiten: je weiter, desto höher. «hoch(t)»: Höhe des Froschs nach dem Anteil t */
export function bogen(a: number, b: number): { d: string; hoch: (t: number) => number } {
  const h = Math.min(170, 50 + Math.abs(b - a) * 0.45), v = Math.sign(b - a)
  /* Pfeilspitze in der Richtung, in der der Bogen ankommt */
  const w = Math.atan2(h, v * Math.abs(b - a) / 2), spitze = [0.5, -0.5].map((q) => `L${b - 13 * Math.cos(w + q)} ${104 - 13 * Math.sin(w + q)}M${b} 104`).join('')
  return { d: `M${a} 104Q${(a + b) / 2} ${104 - h} ${b} 104${spitze}`, hoch: (t) => 2 * t * (1 - t) * h }
}
