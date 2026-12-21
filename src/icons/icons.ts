/*
  Lokale Icons. Die Formen stammen aus Lucide (https://lucide.dev), Lizenz ISC.
  Jedes Icon ist eine Liste von SVG-Elementen (Raster 24 × 24, nur Linien).
  Neues Icon: Pfade aus der Lucide-SVG-Datei hierher übertragen.
*/

export interface IconTeil {
  tag: 'path' | 'circle' | 'rect'
  attrs: Record<string, string>
}

const p = (d: string): IconTeil => ({ tag: 'path', attrs: { d } })

export const icons = {
  merken: [p('M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z')],
  zufall: [
    { tag: 'rect', attrs: { x:'3', y:'3', width:'18', height:'18', rx:'4' } },
    p('M8 8h.01 M16 8h.01 M12 12h.01 M8 16h.01 M16 16h.01'),
  ],
  mischen: [p('M3 6h2c7 0 7 12 14 12h2m-3-3 3 3-3 3M3 18h2q2 0 4-3M15 8q2-2 4-2h2m-3-3 3 3-3 3')],
  bild: [
    { tag: 'rect', attrs: { x: '3', y: '3', width: '18', height: '18', rx: '2' } },
    { tag: 'circle', attrs: { cx: '9', cy: '9', r: '2' } },
    p('m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'),
  ],
  /* Aufgabenarten */
  'art-auswahl': [{ tag: 'circle', attrs: { cx: '12', cy: '12', r: '10' } }, { tag: 'circle', attrs: { cx: '12', cy: '12', r: '3' } }],
  'art-stimmt': [p('m2 12 3 3 5-6'), p('m15 9 6 6'), p('m21 9-6 6')],
  'art-zahl': [p('M4 9h16'), p('M4 15h16'), p('M10 3 8 21'), p('M16 3l-2 18')],
  'art-wort': [p('M4 7V4h16v3'), p('M9 20h6'), p('M12 4v16')],
  'art-mehrfach': [p('m3 17 2 2 4-4'), p('m3 7 2 2 4-4'), p('M13 6h8'), p('M13 12h8'), p('M13 18h8')],
  'art-luecken': [p('M3 8h7'), { tag: 'rect', attrs: { x: '13', y: '5', width: '8', height: '6', rx: '1' } }, p('M3 16h18')],
  'art-verbinden': [{ tag: 'circle', attrs: { cx: '5', cy: '6', r: '2' } }, { tag: 'circle', attrs: { cx: '5', cy: '18', r: '2' } }, { tag: 'circle', attrs: { cx: '19', cy: '6', r: '2' } }, { tag: 'circle', attrs: { cx: '19', cy: '18', r: '2' } }, p('M7 6.5 17 17.5'), p('M7 17.5 17 6.5')],
  'art-reihenfolge': [p('M10 6h11'), p('M10 12h11'), p('M10 18h11'), p('M4 6h1v4'), p('M4 10h2'), p('M6 18H4c0-1 2-2 2-3s-1-1.5-2-1')],
  'art-gruppen': [{ tag: 'rect', attrs: { x: '3', y: '3', width: '7', height: '7', rx: '1' } }, { tag: 'rect', attrs: { x: '14', y: '3', width: '7', height: '7', rx: '1' } }, { tag: 'rect', attrs: { x: '3', y: '14', width: '7', height: '7', rx: '1' } }, { tag: 'rect', attrs: { x: '14', y: '14', width: '7', height: '7', rx: '1' } }],
  'art-bildstelle': [{ tag: 'rect', attrs: { x: '3', y: '3', width: '18', height: '18', rx: '2' } }, p('M12 18s-4-3.5-4-7a4 4 0 0 1 8 0c0 3.5-4 7-4 7z'), { tag: 'circle', attrs: { cx: '12', cy: '11', r: '1.5' } }],
  'art-zahlenstrahl': [p('M2 12h20'), p('M6 9v6'), p('M12 9v6'), p('M18 9v6')],
  gluehbirne: [p('M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5'), p('M9 18h6'), p('M10 22h4')],
  mehr: [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '1' } },
    { tag: 'circle', attrs: { cx: '19', cy: '12', r: '1' } },
    { tag: 'circle', attrs: { cx: '5', cy: '12', r: '1' } },
  ],
  link: [p('M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'), p('M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71')],
  abspielen: [p('M6 4.5v15a.5.5 0 0 0 .77.42l11.5-7.5a.5.5 0 0 0 0-.84L6.77 4.08A.5.5 0 0 0 6 4.5z')],
  ziehen: [
    { tag: 'circle', attrs: { cx: '9', cy: '5', r: '1' } },
    { tag: 'circle', attrs: { cx: '9', cy: '12', r: '1' } },
    { tag: 'circle', attrs: { cx: '9', cy: '19', r: '1' } },
    { tag: 'circle', attrs: { cx: '15', cy: '5', r: '1' } },
    { tag: 'circle', attrs: { cx: '15', cy: '12', r: '1' } },
    { tag: 'circle', attrs: { cx: '15', cy: '19', r: '1' } },
  ],
  herunterladen: [p('M12 15V3'), p('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'), p('m7 10 5 5 5-5')],
  hochladen: [p('M12 3v12'), p('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'), p('m17 8-5-5-5 5')],
  suche: [p('m21 21-4.34-4.34'), { tag: 'circle', attrs: { cx: '11', cy: '11', r: '8' } }],
  uhr: [p('M12 7v5l3 2'), { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } }],
  schluessel: [
    p('M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z'),
    { tag: 'circle', attrs: { cx: '16.5', cy: '7.5', r: '.5' } },
  ],
  gruppe: [
    p('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'),
    { tag: 'circle', attrs: { cx: '9', cy: '7', r: '4' } },
    p('M22 21v-2a4 4 0 0 0-3-3.87'),
    p('M16 3.13a4 4 0 0 1 0 7.75'),
  ],
  stift: [
    p('M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z'),
    p('m15 5 4 4'),
  ],
  schliessen: [p('M18 6 6 18'), p('m6 6 12 12')],
  'pfeil-links': [p('m12 19-7-7 7-7'), p('M19 12H5')],
  'pfeil-rechts': [p('M5 12h14'), p('m12 5 7 7-7 7')],
  'pfeil-unten': [p('m6 9 6 6 6-6')],
  'pfeil-oben': [p('m18 15-6-6-6 6')],
  papierkorb: [p('M3 6h18'), p('M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6'), p('M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2')],
  'winkel-links': [p('m15 18-6-6 6-6')],
  'winkel-rechts': [p('m9 18 6-6-6-6')],
  minus: [p('M5 12h14')],
  auswahl: [p('M4 3 21 10 13 13 10 21Z')],
  punkt: [{ tag: 'circle', attrs: { cx: '12', cy: '12', r: '4', fill: 'currentColor' } }],
  strecke: [p('m6 18 12-12M2 19a3 3 0 1 0 6 0 3 3 0 0 0-6 0M16 5a3 3 0 1 0 6 0 3 3 0 0 0-6 0')],
  gerade: [p('M3 21 21 3M3 15v6h6M15 3h6v6')],
  dreieck: [p('M10 6 5 17m2 2h10m2-2L13 6M9 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M2 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0M17 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0')],
  kreis: [{ tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } }, p('m12 12 6-6M11 12h1')],
  raster: [{ tag: 'rect', attrs: { x: '3', y: '3', width: '18', height: '18', rx: '2' } }, p('M3 9h18M3 15h18M9 3v18M15 3v18')],
  plus: [p('M5 12h14'), p('M12 5v14')],
  drucker: [
    p('M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2'),
    p('M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6'),
    { tag: 'rect', attrs: { x: '6', y: '14', width: '12', height: '8', rx: '1' } },
  ],
  schloss: [
    { tag: 'rect', attrs: { width: '18', height: '11', x: '3', y: '11', rx: '2', ry: '2' } },
    p('M7 11V7a5 5 0 0 1 10 0v4'),
  ],
  hilfe: [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10' } },
    p('M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5'),
    p('M12 17h.01'),
  ],
  abmelden: [p('m16 17 5-5-5-5'), p('M21 12H9'), p('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4')],
  warnung: [
    p('m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'),
    p('M12 9v4'),
    p('M12 17h.01'),
  ],
  haken: [p('M20 6 9 17l-5-5')],
  kopieren: [
    { tag: 'rect', attrs: { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2' } },
    p('M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2'),
  ],
  auge: [
    p('M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0'),
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '3' } },
  ],
  'auge-zu': [
    p('M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49'),
    p('M14.084 14.158a3 3 0 0 1-4.242-4.242'),
    p('M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143'),
    p('m2 2 20 20'),
  ],
  stern: [
    p('M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z'),
  ],
  abzeichen: [
    p('m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526'),
    { tag: 'circle', attrs: { cx: '12', cy: '8', r: '6' } },
  ],
  verlauf: [p('M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8'), p('M3 3v5h5')],
  raute: [
    p('M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z'),
  ],
  personen: [
    p('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'),
    p('M16 3.128a4 4 0 0 1 0 7.744'),
    p('M22 21v-2a4 4 0 0 0-3-3.87'),
    { tag: 'circle', attrs: { cx: '9', cy: '7', r: '4' } },
  ],
  muenze: [{ tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } }, p('M12 7.5 15 12l-3 4.5L9 12Z')],
  tasche: [p('M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z'), p('M3 6h18'), p('M16 10a4 4 0 0 1-8 0')],
  buch: [p('M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z'), p('M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z')],
  hand: [
    p('M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2'),
    p('M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2'),
    p('M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8'),
    p('M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15'),
  ],
  textmarker: [p('m9 11-6 6v3h9l3-3'), p('m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4')],
  lineal: [
    p('M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z'),
    p('m14.5 12.5 2-2'),
    p('m11.5 9.5 2-2'),
    p('m8.5 6.5 2-2'),
    p('m17.5 15.5 2-2'),
  ],
  radierer: [p('m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21'), p('M22 21H7'), p('m5 11 9 9')],
  rueckgaengig: [p('M9 14 4 9l5-5'), p('M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11')],
  wiederholen: [p('m15 14 5-5-5-5'), p('M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13')],
  vollbild: [p('M8 3H5a2 2 0 0 0-2 2v3'), p('M21 8V5a2 2 0 0 0-2-2h-3'), p('M3 16v3a2 2 0 0 0 2 2h3'), p('M16 21h3a2 2 0 0 0 2-2v-3')],
  'vollbild-aus': [p('M8 3v3a2 2 0 0 1-2 2H3'), p('M21 8h-3a2 2 0 0 1-2-2V3'), p('M3 16h3a2 2 0 0 1 2 2v3'), p('M16 21v-3a2 2 0 0 1 2-2h3')],
  glocke: [p('M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9'), p('M10 21a2 2 0 0 0 4 0')],
  puls: [p('M22 12h-4l-3 9L9 3l-3 9H2')],
  tafel: [p('M2 3h20'), p('M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3'), p('m7 21 5-5 5 5')],
} satisfies Record<string, IconTeil[]>

export type IconName = keyof typeof icons
export const iconNamen = Object.keys(icons) as IconName[]
