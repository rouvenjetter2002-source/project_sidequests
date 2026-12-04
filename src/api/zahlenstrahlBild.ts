/* Zeichnung eines Zahlenstrahls von 0 bis 1 (als SVG-Text, wird nur als Bild angezeigt). */

interface Optionen {
  /** In wie viele gleich lange Abschnitte der Strahl geteilt ist */
  n: number
  /** Der Punkt liegt nach z Abschnitten (ohne Angabe: kein Punkt) */
  z?: number
  /** In der Mitte steht {1|2} (nur bei geradem n) */
  mitteBeschriftet?: boolean
  /** Der Weg vom Punkt bis zur 1 wird grün gezeichnet */
  rest?: boolean
  /** Mehrere Punkte mit Buchstaben (statt eines Punktes mit Fähnchen) */
  buchstaben?: { z: number; buchstabe: string }[]
}

export function zahlenstrahlSvg({ n, z, mitteBeschriftet, rest, buchstaben }: Optionen): string {
  const x0 = 30
  const breite = 340
  const y = 95
  const x = (i: number) => x0 + (breite * i) / n
  const dunkel = '#26324a'
  const teile: string[] = []
  if (z !== undefined && rest) teile.push(`<line x1="${x(z)}" y1="${y}" x2="${x(n)}" y2="${y}" stroke="#1f9d4a" stroke-width="10" stroke-linecap="round"/>`)
  teile.push(`<line x1="${x0}" y1="${y}" x2="${x0 + breite}" y2="${y}" stroke="${dunkel}" stroke-width="4" stroke-linecap="round"${z !== undefined && rest ? ' stroke-opacity="0.55"' : ''}/>`)
  for (let i = 0; i <= n; i++) {
    const rand = i === 0 || i === n
    teile.push(`<line x1="${x(i)}" y1="${y - (rand ? 16 : 11)}" x2="${x(i)}" y2="${y + (rand ? 16 : 11)}" stroke="${dunkel}" stroke-width="${rand ? 4 : 3}" stroke-linecap="round"/>`)
  }
  const zahl = (text: string, px: number) => `<text x="${px}" y="140" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="${dunkel}">${text}</text>`
  teile.push(zahl('0', x(0)), zahl('1', x(n)))
  if (mitteBeschriftet && n % 2 === 0) {
    const m = x(n / 2)
    teile.push(
      `<text x="${m}" y="128" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="${dunkel}">1</text>`,
      `<line x1="${m - 11}" y1="133" x2="${m + 11}" y2="133" stroke="${dunkel}" stroke-width="3" stroke-linecap="round"/>`,
      `<text x="${m}" y="154" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="${dunkel}">2</text>`,
    )
  }
  if (z !== undefined) {
    const px = x(z)
    teile.push(
      `<line x1="${px}" y1="${y}" x2="${px}" y2="38" stroke="${dunkel}" stroke-width="3" stroke-linecap="round"/>`,
      `<path d="M${px} 38 L${px + 30} 49 L${px} 60 Z" fill="#e5484d" stroke="${dunkel}" stroke-width="2" stroke-linejoin="round"/>`,
      `<circle cx="${px}" cy="${y}" r="10" fill="#e5484d" stroke="#ffffff" stroke-width="3.5"/>`,
    )
  }
  for (const b of buchstaben ?? []) {
    const px = x(b.z)
    teile.push(
      `<line x1="${px}" y1="${y}" x2="${px}" y2="58" stroke="${dunkel}" stroke-width="2.5" stroke-linecap="round"/>`,
      `<text x="${px}" y="50" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="800" fill="#e5484d">${b.buchstabe}</text>`,
      `<circle cx="${px}" cy="${y}" r="9" fill="#e5484d" stroke="#ffffff" stroke-width="3.5"/>`,
    )
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" width="400" height="160" shape-rendering="geometricPrecision">${teile.join('')}</svg>`
}
