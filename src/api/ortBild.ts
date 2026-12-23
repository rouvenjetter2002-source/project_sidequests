/*
  Bilder zu «Wo?» und «Wohin?» («Nomen und die 4 Fälle», Level 6): eine Figur, ein Ort und ein Pfeil.
  Wohin: Die Figur steht links, der Pfeil führt zum Ort, dort steht sie blass. Wo: Sie ist schon am Ort, der Pfeil geht dort hin und her.
  Figuren und Orte stehen mit den Füssen auf y = 0 und sind um x = 0 gezeichnet.
*/
export type Verhaeltnis = 'auf' | 'unter' | 'hinter' | 'vor' | 'neben' | 'über' | 'in' | 'zwischen'
export interface OrtBild { figur: string; ort: string; wie: Verhaeltnis; wohin: boolean }
type Punkt = [number, number]

const auge = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="2" fill="#1c2748"/>`
const rad = (x: number) => `<circle cx="${x}" cy="-7" r="7" fill="#0b1226" stroke="#cfd8ee" stroke-width="2.5"/>`
/** Vier Beine, Körper, Kopf */
const tier = (f: string, kopf: string, schwanz: string) => `<g fill="${f}" stroke="${f}">${schwanz}<path d="M-16 -10V-2M-8 -9V-2M4 -9V-2M12 -10V-2" fill="none" stroke-width="6" stroke-linecap="round"/><ellipse cx="-2" cy="-16" rx="21" ry="10" stroke="none"/>${kopf}</g>`
const FIGUR: Record<string, string> = {
  Katze: tier('#ff9d3b', '<path d="M12 -34L14 -46L21 -38L29 -46L32 -33z" stroke="none"/><circle cx="22" cy="-29" r="11" stroke="none"/>', '<path d="M-20 -17C-35 -20 -35 -38 -27 -42" fill="none" stroke-width="5" stroke-linecap="round"/>') + auge(20, -31) + auge(28, -31),
  Hund: tier('#d9a066', '<circle cx="22" cy="-29" r="10" stroke="none"/><rect x="24" y="-29" width="15" height="9" rx="4.5" stroke="none"/><path d="M14 -37C8 -34 9 -23 13 -21C18 -24 18 -34 14 -37z" fill="#9a6433" stroke="none"/>', '<path d="M-21 -19L-32 -31" stroke-width="5" stroke-linecap="round"/>') + auge(24, -31) + '<circle cx="38" cy="-27" r="2.5" fill="#1c2748"/>',
  Maus: '<path d="M-16 -8C-28 -6 -28 -18 -38 -14" fill="none" stroke="#f3b6c4" stroke-width="3" stroke-linecap="round"/><path d="M-18 0C-20 -22 6 -26 24 -4Q24 0 18 0z" fill="#b9c3da"/><circle cx="4" cy="-20" r="7" fill="#b9c3da"/><circle cx="4" cy="-20" r="4" fill="#f3b6c4"/>' + auge(14, -10) + '<circle cx="24" cy="-4" r="2.5" fill="#f3b6c4"/>',
  Kind: '<path d="M-5 -18L-8 -2M5 -18L9 -2" stroke="#6f8fe8" stroke-width="7" stroke-linecap="round"/><path d="M-7 -33L-15 -22M7 -33L16 -25" stroke="#ffd9b8" stroke-width="5" stroke-linecap="round"/><rect x="-9" y="-37" width="18" height="22" rx="6" fill="#ff6f91"/><circle cx="0" cy="-46" r="10" fill="#ffd9b8"/><path d="M-11 -46C-11 -61 11 -61 11 -47C5 -53 -4 -53 -11 -46z" fill="#7a4a24"/>' + auge(2, -45) + auge(7, -45),
  Vogel: '<path d="M-14 -14L-30 -20L-28 -8z" fill="#3f8fe0"/><ellipse cx="0" cy="-14" rx="18" ry="11" fill="#5fb0ff"/><path d="M-8 -16C-14 -36 -2 -42 8 -40C6 -30 6 -22 4 -14z" fill="#3f8fe0"/><circle cx="17" cy="-22" r="8" fill="#5fb0ff"/><path d="M24 -24L34 -20L24 -18z" fill="#ffd84d"/>' + auge(19, -24),
  Biene: '<ellipse cx="-4" cy="-28" rx="7" ry="12" fill="#dfe9ff" transform="rotate(-20 -4 -28)"/><ellipse cx="7" cy="-28" rx="7" ry="12" fill="#dfe9ff" transform="rotate(20 7 -28)"/><ellipse cx="0" cy="-14" rx="18" ry="11" fill="#ffd84d"/><path d="M-7 -24V-4M2 -25V-3" stroke="#1c2748" stroke-width="5"/><path d="M-18 -14L-25 -12L-18 -10z" fill="#1c2748"/>' + auge(12, -16),
  Frosch: '<path d="M-20 -2C-28 -16 -10 -22 -6 -8M20 -2C28 -16 10 -22 6 -8" fill="none" stroke="#3fae5a" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="-14" rx="18" ry="13" fill="#5fd07a"/><circle cx="-9" cy="-28" r="7" fill="#5fd07a"/><circle cx="9" cy="-28" r="7" fill="#5fd07a"/><circle cx="-9" cy="-29" r="4" fill="#fff"/><circle cx="9" cy="-29" r="4" fill="#fff"/>' + auge(-9, -29) + auge(9, -29) + '<path d="M-8 -14Q0 -8 8 -14" fill="none" stroke="#1c2748" stroke-width="2"/>',
  Hase: '<circle cx="-20" cy="-13" r="6" fill="#fff"/><ellipse cx="-3" cy="-13" rx="18" ry="13" fill="#d8cfc4"/><ellipse cx="11" cy="-44" rx="4" ry="13" fill="#d8cfc4" transform="rotate(-10 11 -44)"/><ellipse cx="20" cy="-44" rx="4" ry="13" fill="#d8cfc4" transform="rotate(10 20 -44)"/><circle cx="15" cy="-27" r="10" fill="#d8cfc4"/>' + auge(18, -29) + '<circle cx="25" cy="-26" r="2.2" fill="#f08aa4"/><path d="M-12 -2H-2M6 -2H14" stroke="#d8cfc4" stroke-width="5" stroke-linecap="round"/>',
  Ente: '<path d="M-3 -4V-1H4M6 -4V-1H13" fill="none" stroke="#ff9d3b" stroke-width="3" stroke-linecap="round"/><path d="M-25 -24C-20 -2 14 0 18 -14C18 -22 6 -22 0 -20C-10 -17 -18 -18 -25 -24z" fill="#ffe27a"/><circle cx="15" cy="-29" r="10" fill="#ffe27a"/><path d="M24 -31L36 -27L24 -24z" fill="#ff9d3b"/>' + auge(18, -31),
  Ball: '<circle cx="0" cy="-14" r="14" fill="#ff5c6c"/><path d="M-14 -14Q0 -22 14 -14M0 -28Q-8 -14 0 0" fill="none" stroke="#fff" stroke-width="2.5"/>',
  Auto: '<path d="M-31 -8V-20Q-31 -24 -24 -24L-15 -36H9L20 -24Q31 -23 31 -14V-8z" fill="#ff5c6c"/><path d="M-12 -32H-4V-24H-18zM0 -32H7L13 -24H0z" fill="#cfe6ff"/>' + rad(-17) + rad(17),
  Bus: '<rect x="-38" y="-42" width="76" height="35" rx="5" fill="#ffc928"/><path d="M-32 -36H-18V-23H-32zM-14 -36H0V-23H-14zM4 -36H18V-23H4zM22 -36H34V-23H22z" fill="#cfe6ff"/>' + rad(-22) + rad(22),
}

/** hinten: steht hinter der Figur, wenn sie «in» dem Ort ist. vorne: verdeckt sie dann ein Stück. halb: halbe Breite. hoch: Oberkante */
interface Ort { hinten?: string; vorne: string; halb: number; hoch: number; /** Hier steht die Figur «in» dem Ort */ in?: Punkt; /** Hinter niedrigen Orten schaut die Figur oben hervor, sonst auf der Seite */ niedrig?: boolean }
const holz = '#c98a4b', dunkel = '#9a6433'
const baum = (x: number) => `<rect x="${x - 8}" y="-52" width="16" height="52" fill="${dunkel}"/><circle cx="${x}" cy="-82" r="32" fill="#3f9e57"/><circle cx="${x - 18}" cy="-64" r="17" fill="#3f9e57"/><circle cx="${x + 18}" cy="-64" r="17" fill="#3f9e57"/>`
const stein = (x: number, b: number, h: number) => `<path d="M${x - b} 0Q${x - b} ${-h * 0.9} ${x - b * 0.3} ${-h}H${x + b * 0.4}Q${x + b} ${-h * 0.8} ${x + b} 0z" fill="#8d99b8"/><path d="M${x - b * 0.6} ${-h * 0.45}L${x - b * 0.2} ${-h * 0.65}" stroke="#b9c3da" stroke-width="3" stroke-linecap="round"/>`
const haus = (x: number, b: number, h: number, f: string) => `<rect x="${x - b}" y="${-h}" width="${2 * b}" height="${h}" fill="${f}"/><path d="M${x - b - 9} ${-h}L${x} ${-h - 34}L${x + b + 9} ${-h}z" fill="#c2453f"/><rect x="${x - 8}" y="-28" width="16" height="28" fill="${dunkel}"/><rect x="${x - b + 7}" y="${-h + 10}" width="14" height="14" fill="#ffe9a8"/><rect x="${x + b - 21}" y="${-h + 10}" width="14" height="14" fill="#ffe9a8"/>`
const ORT: Record<string, Ort> = {
  Tisch: { vorne: `<path d="M-56 -66V0M56 -66V0" stroke="${dunkel}" stroke-width="9"/><rect x="-68" y="-76" width="136" height="11" rx="3" fill="${holz}"/>`, halb: 68, hoch: 76 },
  Stuhl: { vorne: `<path d="M-36 -54V0M36 -112V0" stroke="${dunkel}" stroke-width="8"/><rect x="-42" y="-62" width="84" height="10" rx="3" fill="${holz}"/><path d="M36 -104V-66" stroke="${holz}" stroke-width="12" stroke-linecap="round"/>`, halb: 42, hoch: 62 },
  Bank: { vorne: `<path d="M-62 -52V0M62 -52V0" stroke="#7f8bab" stroke-width="8"/><rect x="-72" y="-60" width="144" height="10" rx="3" fill="${holz}"/>`, halb: 72, hoch: 60 },
  Bett: { vorne: `<path d="M-72 -78V0M72 -62V0" stroke="${dunkel}" stroke-width="9" stroke-linecap="round"/><rect x="-70" y="-62" width="140" height="13" rx="4" fill="#dfe9ff"/><rect x="-66" y="-71" width="34" height="11" rx="5" fill="#fff"/><rect x="-24" y="-66" width="94" height="17" rx="5" fill="#6f8fe8"/>`, halb: 74, hoch: 66 },
  Sofa: { vorne: '<rect x="-58" y="-70" width="116" height="50" rx="10" fill="#7a5bd0"/><rect x="-62" y="-36" width="124" height="28" rx="7" fill="#9a7bea"/><rect x="-74" y="-50" width="20" height="44" rx="8" fill="#7a5bd0"/><rect x="54" y="-50" width="20" height="44" rx="8" fill="#7a5bd0"/><path d="M-62 -6V0M62 -6V0" stroke="#c98a4b" stroke-width="7"/>', halb: 74, hoch: 36 },
  Schrank: { vorne: `<rect x="-38" y="-94" width="76" height="90" rx="4" fill="${holz}"/><path d="M0 -90V-8" stroke="${dunkel}" stroke-width="3"/><circle cx="-7" cy="-48" r="3" fill="#ffe9a8"/><circle cx="7" cy="-48" r="3" fill="#ffe9a8"/><path d="M-30 -4V0M30 -4V0" stroke="${dunkel}" stroke-width="8"/>`, halb: 38, hoch: 94 },
  Teppich: { vorne: '<path d="M-70 -9H70L80 5H-80z" fill="#d8556f"/><path d="M-60 -2H62" stroke="#ffe27a" stroke-width="4" stroke-dasharray="9 7"/>', halb: 74, hoch: 3 },
  Baum: { vorne: baum(0), halb: 30, hoch: 114 },
  Bäume: { vorne: baum(-72) + baum(72), halb: 104, hoch: 114 },
  Häuser: { vorne: haus(-78, 34, 66, '#e8c48c') + haus(78, 34, 66, '#a9c7ea'), halb: 120, hoch: 100 },
  Steine: { vorne: stein(-68, 28, 36) + stein(68, 28, 36), halb: 96, hoch: 36 },
  Busch: { vorne: '<circle cx="-30" cy="-15" r="17" fill="#3f9e57"/><circle cx="30" cy="-15" r="17" fill="#3f9e57"/><circle cx="0" cy="-17" r="19" fill="#4db268"/><rect x="-42" y="-14" width="84" height="14" rx="6" fill="#3f9e57"/>', halb: 46, hoch: 34, niedrig: true },
  Stein: { vorne: stein(0, 46, 32), halb: 46, hoch: 32, niedrig: true },
  Zaun: { vorne: `<path d="M-72 -24H72M-72 -9H72" stroke="${dunkel}" stroke-width="5"/><path d="${[-60, -36, -12, 12, 36, 60].map((x) => `M${x - 7} 0V-28L${x} -36L${x + 7} -28V0z`).join('')}" fill="#e6c79c"/>`, halb: 72, hoch: 36, niedrig: true },
  Mauer: { vorne: '<rect x="-70" y="-34" width="140" height="34" fill="#b86a52"/><path d="M-70 -23H70M-70 -11H70M-40 -34V-23M0 -34V-23M40 -34V-23M-56 -23V-11M-20 -23V-11M20 -23V-11M56 -23V-11M-40 -11V0M0 -11V0M40 -11V0" stroke="#e8c3b0" stroke-width="2"/>', halb: 70, hoch: 34, niedrig: true },
  Hügel: { vorne: '<path d="M-82 0Q-40 -48 0 -48Q40 -48 82 0z" fill="#4db268"/>', halb: 82, hoch: 47 },
  Turm: { vorne: '<path d="M-24 0V-104H24V0z" fill="#8d99b8"/><path d="M-31 -122H-19V-114H-6V-122H6V-114H19V-122H31V-100H-31z" fill="#a7b2cd"/><rect x="-9" y="-26" width="18" height="26" rx="8" fill="#4b567a"/><rect x="-5" y="-80" width="10" height="17" rx="4" fill="#4b567a"/>', halb: 28, hoch: 122 },
  Haus: { vorne: haus(0, 48, 62, '#e8c48c'), halb: 50, hoch: 96 },
  Auto: { vorne: '<path d="M-60 -13V-34Q-60 -40 -48 -42L-30 -66H22L42 -42Q60 -40 60 -26V-13z" fill="#e14b5c"/><path d="M-25 -59H-6V-42H-38zM0 -59H18L31 -42H0z" fill="#cfe6ff"/><circle cx="-32" cy="-12" r="12" fill="#0b1226" stroke="#cfd8ee" stroke-width="4"/><circle cx="32" cy="-12" r="12" fill="#0b1226" stroke="#cfd8ee" stroke-width="4"/>', halb: 60, hoch: 66 },
  Zelt: { hinten: '<path d="M-64 0L0 -96L64 0z" fill="#a8541c"/>', vorne: '<path d="M-72 0L0 -100L-36 0z" fill="#ff9d3b"/><path d="M72 0L0 -100L36 0z" fill="#ff9d3b"/>', halb: 66, hoch: 98, in: [0, 0] },
  Teich: { hinten: '<ellipse cx="0" cy="2" rx="84" ry="17" fill="#3f8fe0"/>', vorne: '<path d="M-60 2Q-30 -3 0 2T60 2Q54 15 0 16T-60 2z" fill="#5fb0ff" opacity="0.85"/>', halb: 84, hoch: 0, in: [0, 8] },
  Pfütze: { hinten: '<ellipse cx="0" cy="3" rx="66" ry="12" fill="#3f8fe0"/>', vorne: '<path d="M-44 4Q-22 0 0 4T44 4Q38 12 0 13T-44 4z" fill="#5fb0ff" opacity="0.85"/>', halb: 66, hoch: 0, in: [0, 7] },
  Kiste: { hinten: `<rect x="-50" y="-46" width="100" height="46" rx="2" fill="${dunkel}"/>`, vorne: `<rect x="-52" y="-30" width="104" height="30" rx="2" fill="${holz}"/><path d="M-52 -15H52M-30 -30V0M30 -30V0" stroke="${dunkel}" stroke-width="3"/>`, halb: 52, hoch: 46, in: [0, -16], niedrig: true },
  Käfig: { hinten: '<rect x="-60" y="-76" width="120" height="76" rx="8" fill="#101a38"/>', vorne: '<path d="M-60 -70V-3M-36 -76V-3M-12 -76V-3M12 -76V-3M36 -76V-3M60 -70V-3" stroke="#cfd8ee" stroke-width="2.5"/><rect x="-62" y="-79" width="124" height="7" rx="3" fill="#cfd8ee"/><rect x="-62" y="-6" width="124" height="8" rx="3" fill="#cfd8ee"/>', halb: 62, hoch: 79, in: [0, -5] },
  Brücke: { vorne: '<path d="M-92 0V-72H92V0H70V-14Q66 -54 0 -54Q-66 -54 -70 -14V0z" fill="#8d99b8"/><rect x="-98" y="-79" width="196" height="9" rx="3" fill="#a7b2cd"/>', halb: 92, hoch: 79 },
}
export const FIGUREN = Object.keys(FIGUR), ORTE = Object.keys(ORT)

const BODEN = 162, r1 = (n: number) => Math.round(n * 10) / 10
/** Punkt auf der Bahn (quadratischer Bogen) */
const auf = ([a, b, c]: Punkt[], t: number): Punkt => [0, 1].map((k) => r1((1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k])) as Punkt

/** Alles, was gezeichnet wird: Ort, Ziel der Figur, Bahn und Pfeil */
function plan({ figur, ort, wie, wohin }: OrtBild) {
  const o = ORT[ort], fliegt = figur === 'Vogel' || figur === 'Biene', halbe = figur === 'Bus' ? 38 : figur === 'Auto' ? 31 : 26
  const seitlich = wie === 'hinter' && !o.niedrig, neben = wie === 'neben'
  /* Der Ort steht bei «Wohin?» rechts, damit links Platz für den Anfang ist */
  const mitte = wohin ? Math.min(236, 312 - o.halb - (seitlich ? halbe + 4 : 0)) : neben ? 306 - o.halb : 160
  const ziel: Punkt = ({
    auf: [0, -o.hoch], unter: [0, 0], über: [0, -o.hoch - 12], in: o.in ?? [0, 0], zwischen: [0, 0], vor: [0, 15],
    hinter: seitlich ? [o.halb + halbe * 0.25, -4] : [0, -12], neben: [-o.halb - halbe - 12, 0],
  } as Record<Verhaeltnis, Punkt>)[wie]
  const z: Punkt = [mitte + ziel[0], BODEN + ziel[1]], start: Punkt = [neben ? 36 : 38, fliegt && wie !== 'in' ? BODEN - 26 : BODEN]
  const spanne = wie === 'auf' || wie === 'über' ? Math.min(44, o.halb * 0.7) : seitlich ? o.halb + halbe + 12 : wie === 'zwischen' ? 32 : neben ? 40 : Math.max(24, Math.min(50, o.halb - 22))
  return { o, z, start, mitte, spanne, seitlich, bogen: wie === 'auf' || (wie === 'in' && ort !== 'Zelt' && ort !== 'Käfig') || (wie === 'hinter' && o.niedrig) }
}
const strich = (d: string, enden: string) => `<path d="${d}" fill="none" stroke="#ffd84d" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10" ${enden}/>`

/** bewegt: Die Figur läuft im Bild ihren Weg (Erklärung). Mit reduzierter Bewegung steht sie still */
export function ortSvg(b: OrtBild, bewegt = false): string {
  const { o, z, start, mitte, spanne, seitlich, bogen } = plan(b), figur = FIGUR[b.figur], teile = { figur: '', pfeil: '' }
  let wege: Punkt[]
  if (b.wohin) {
    const hoch = Math.min(start[1], z[1]) - (bogen ? 74 : 6), vorn: Punkt = [start[0] + (bogen ? 14 : 34), start[1] - (bogen ? 54 : 20)]
    /* Der Pfeil endet kurz vor der blassen Figur, bei einem Sprung über ihr */
    const spitze: Punkt = seitlich ? [z[0] - 30, z[1] - 20] : bogen ? [z[0] - 10, z[1] - 54] : [z[0] - 40, z[1] - 20]
    const m: Punkt = [(vorn[0] + spitze[0]) / 2, bogen ? Math.max(4, Math.min(vorn[1], spitze[1]) - 34) : (vorn[1] + spitze[1]) / 2]
    teile.pfeil = strich(`M${vorn.join(' ')}Q${m.map(r1).join(' ')} ${spitze.join(' ')}`, 'marker-end="url(#p)"')
    teile.figur = `<g opacity="0.35" transform="translate(${z.join(' ')})">${figur}</g>`
    wege = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => auf([start, [(start[0] + z[0]) / 2, hoch], z], k / 8))
  } else {
    const oben = b.wie === 'auf' || b.wie === 'über' || (b.wie === 'hinter' && !seitlich), y = seitlich ? z[1] - 22 : oben ? z[1] - 58 : BODEN + (b.wie === 'vor' || b.wie === 'in' ? 28 : 16), x = seitlich ? mitte : z[0]
    teile.pfeil = strich(oben ? `M${x - spanne} ${y}Q${x} ${y - 26} ${x + spanne} ${y}` : `M${x - spanne} ${y}H${x + spanne}`, 'marker-start="url(#p)" marker-end="url(#p)"')
    const weit = seitlich ? 2 * (z[0] - mitte) : Math.min(spanne * 0.7, 26)
    wege = seitlich ? [z, [z[0] - weit, z[1]]] : [0, 1, 2, 3, 4].map((k): Punkt => [r1(z[0] - weit + (weit * k) / 2), z[1] - (bogen && k % 2 ? 12 : 0)])
  }
  /* Hohe Orte brauchen oben mehr Platz */
  const oben = Math.floor(Math.min(0, z[1] - (b.wohin ? 66 : 82)))
  const steht = b.wohin ? start : z, versatz = (p: Punkt) => `transform:translate(${r1(p[0] - steht[0])}px,${r1(p[1] - steht[1])}px)`
  const bilder = b.wohin ? [...wege.map((p, k) => `${8 + k * 8}%{${versatz(p)}}`), `100%{${versatz(wege[8])}}`] : wege.map((p, k) => `${(100 * k) / (wege.length - 1)}%{${versatz(p)}}`)
  const stil = bewegt ? `<style>@media (prefers-reduced-motion: no-preference){.w{animation:w ${b.wohin ? '3s ease-in-out infinite' : '1.6s ease-in-out infinite alternate'}}}@keyframes w{${bilder.join('')}}</style>` : ''
  const da = `<g class="w"><g transform="translate(${steht.join(' ')})">${figur}</g></g>`, ort = (t = '') => `<g transform="translate(${mitte} ${BODEN})">${t}</g>`
  const figuren = teile.figur + da
  /* Hinter dem Ort verschwindet auch der Pfeil, sonst liegt er zuoberst */
  const inhalt = b.wie === 'hinter' ? `${seitlich ? teile.pfeil : ''}${figuren}${ort(o.hinten)}${ort(o.vorne)}${seitlich ? '' : teile.pfeil}`
    : b.wie === 'in' ? `${ort(o.hinten)}${figuren}${ort(o.vorne)}${teile.pfeil}` : `${ort(o.hinten)}${ort(o.vorne)}${figuren}${teile.pfeil}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="${2 * (200 - oben)}" viewBox="0 ${oben} 320 ${200 - oben}">${stil}<defs><marker id="p" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffd84d"/></marker></defs><path d="M10 ${BODEN}H310" stroke="#5b6a96" stroke-width="3" stroke-linecap="round"/>${inhalt}</svg>`
}
