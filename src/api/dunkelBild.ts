/* Aufgabenbilder auf der dunklen Kinderseite: Die Bilder sind für weissen Grund gezeichnet (Beamer, Druck).
   Hier werden Schrift und freie Linien hell, weisse Kästen mit Text dunkel, und leerer Rand fällt weg. So sehen die Bilder aller Themen gleich aus. */
const HELL = '#ffffff'
const LINIE = '#dfe7f5'
const GRUND = '#1c2946'
const KASTEN = '#2b3a5c'
const DUNKEL = '(?:#26324a|#1f2a44|#5a6680|#2b3550)'

function zugeschnitten(svg: string): string {
  const box = /viewBox="0 0 (200|460) 200"/.exec(svg)
  if (!box || /<(text|line|circle|polygon|image)/.test(svg)) return svg
  /* Nur Bilder aus Rechtecken: Kreise füllen ihr Feld schon aus */
  const r = [...svg.matchAll(/<rect x="[\d.]+" y="([\d.]+)" width="[\d.]+" height="([\d.]+)"/g)]
  if (!r.length || / A\d/.test(svg)) return svg
  const oben = Math.max(0, Math.min(...r.map((x) => Number(x[1]))) - 6)
  const unten = Math.min(200, Math.max(...r.map((x) => Number(x[1]) + Number(x[2]))) + 6)
  const b = Number(box[1])
  const h = unten - oben
  return svg.replace(box[0], `viewBox="0 ${oben} ${b} ${h}"`).replace(/width="\d+" height="\d+"/, `width="${b * 2}" height="${Math.round(h * 2)}"`)
}

export function dunklesBild(svg: string): string {
  const mitText = svg.includes('<text')
  let s = svg
    .replace(/<text [^>]*>/g, (t) => t.replace(new RegExp(`fill="${DUNKEL}"`), `fill="${HELL}" stroke="${GRUND}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"`))
    .replace(/<line [^>]*>/g, (t) => t.replace(new RegExp(`stroke="${DUNKEL}"`), `stroke="${LINIE}"`))
    .replace(/<path [^>]*fill="none"[^>]*>/g, (t) => t.replace(new RegExp(`stroke="${DUNKEL}"`), `stroke="${LINIE}"`))
    .replace(/#d5dbe8|#c9d1e3/g, '#3a4a6b')
    .replace(/#8793b3/g, '#6d7ea3')
    .replace(/#d6f5df/g, '#24523f')
    .replace(/#ffe0e0/g, '#5b3040')
  if (mitText) s = s.replace(/<rect [^>]*>/g, (t) => (/fill="(?:#ffffff|#e8ecf5|#e8edf7|#d7e3f5)"/.test(t) ? t.replace(/fill="#[0-9a-f]{6}"/, `fill="${KASTEN}"`).replace(new RegExp(`stroke="${DUNKEL}"`), `stroke="${LINIE}"`) : t))
  return zugeschnitten(s)
}
