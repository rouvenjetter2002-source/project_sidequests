/** Pfeilspitze am Ende einer gebogenen Linie: zwei gleich lange Striche, genau in Richtung der Linie.
 *  (ex, ey) = Ende der Linie, (cx, cy) = Kontrollpunkt der Kurve davor. */
export function pfeilSpitze(ex: number, ey: number, cx: number, cy: number, laenge = 13, grad = 32): string {
  const dx = ex - cx
  const dy = ey - cy
  const l = Math.hypot(dx, dy) || 1
  const ux = -dx / l
  const uy = -dy / l
  const w = (grad * Math.PI) / 180
  const dreh = (t: number): [number, number] => [ux * Math.cos(t) - uy * Math.sin(t), ux * Math.sin(t) + uy * Math.cos(t)]
  const [ax, ay] = dreh(w)
  const [bx, by] = dreh(-w)
  const r = (n: number) => Math.round(n * 10) / 10
  return `M${r(ex + ax * laenge)} ${r(ey + ay * laenge)} L${r(ex)} ${r(ey)} L${r(ex + bx * laenge)} ${r(ey + by * laenge)}`
}
