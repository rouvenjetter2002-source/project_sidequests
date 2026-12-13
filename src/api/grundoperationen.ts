import type { Aufgabe } from './types'

type Art = 'plus' | 'minus' | 'mal' | 'geteilt'
const zeichen = { plus: '+', minus: '−', mal: '·', geteilt: ':' }
const farben = ['#46dcc1', '#ffca55', '#70b9ff']

/** Die Endlage ist auch ohne Animation und bei reduzierter Bewegung sichtbar. */
function bild(art: Art, a: number, b: number, farbe: number) {
  const teile: string[] = []
  const punkt = (x: number, y: number, f: number, bewegung = '') =>
    teile.push(`<circle cx="${x}" cy="${y}" r="10" fill="${farben[f % 3]}" stroke="#172d43" stroke-width="1.5" ${bewegung}/>`)
  const bewegt = (x: number, y: number, ms: number) =>
    `class="flug" style="--x:${x}px;--y:${y}px;animation-delay:${ms}ms"`
  let alt: string
  if (art === 'plus') {
    for (const [seite, n] of [a, b].entries()) {
      for (let i = 0; i < n; i++) {
        const richtung = seite ? 1 : -1
        punkt(180 + richtung * (14 + (i % 5) * 24), 78 + Math.floor(i / 5) * 24,
          farbe + seite, bewegt(richtung * 48, 0, 200))
      }
    }
    alt = `${a} Plättchen einer Farbe und ${b} einer anderen Farbe werden zusammengeschoben.`
  } else if (art === 'minus') {
    for (let i = 0; i < a; i++) {
      const x = 180 + ((i % 6) - 2.5) * 29
      const y = 100 + (Math.floor(i / 6) - (Math.ceil(a / 6) - 1) / 2) * 29
      punkt(x, y, farbe)
      if (i >= a - b) teile.push(`<g class="weg"><circle cx="${x}" cy="${y}" r="10" fill="#8493a7"/><path d="M${x-10} ${y+10}l20 -20" stroke="#ff636e" stroke-width="4"/></g>`)
    }
    alt = `Von ${a} Plättchen sind ${b} durchgestrichen.`
  } else {
    const teilen = art === 'geteilt'
    const spalten = Math.min(a, 3)
    const breite = b <= 6 ? 86 : 110
    if (teilen) teile.push(`<text x="180" y="24" text-anchor="middle" font-family="sans-serif" font-size="21" font-weight="bold" fill="#172d43">${a*b} Plättchen</text>`)
    for (let i = 0; i < a; i++) {
      const x = 180 + (i % spalten - (spalten - 1) / 2) * (breite + 8)
      const y = (a > 3 ? 72 + Math.floor(i / 3) * 80 : 110)
      teile.push(`<rect x="${x-breite/2}" y="${y-32}" width="${breite}" height="64" rx="10" fill="#203951" stroke="#91adcc" stroke-width="2"/>`)
      const proZeile = Math.ceil(b / 2)
      for (let j = 0; j < b; j++) {
        const px = x + (j % proZeile - (proZeile - 1) / 2) * 24
        const py = y + (j < proZeile ? -12 : 12)
        punkt(px, py, farbe, teilen
          ? bewegt(180-px, 34-py, (j*a+i)*38)
          : bewegt(0, -15, i*130))
      }
    }
    alt = teilen ? `${a*b} Plättchen werden gleichmässig auf ${a} Schachteln verteilt.` : `${a} Schachteln mit je ${b} Plättchen.`
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200">
    <style>@media (prefers-reduced-motion:no-preference){
      .flug{animation:flug .55s ease-out backwards}.weg{animation:weg .6s .4s backwards}
      @keyframes flug{from{transform:translate(var(--x),var(--y));opacity:0}}
      @keyframes weg{from{opacity:0}}
    }</style>${teile.join('')}</svg>`
  return { svg, alt }
}

const texte = {
  plus: {
    frage: 'Welche Rechnung zeigt, wie viele Plättchen es zusammen sind?',
    tipps: ['Was passiert mit den beiden Farben?', 'Beide Mengen kommen zusammen.', 'Zähle jede Farbe für sich. Verbinde die beiden Zahlen mit Plus.'],
    regel: 'Zwei Mengen kommen zusammen. Du addierst sie.',
    satz: 'Zu 5 Plättchen kommen 3 dazu.', beispiel: '5 + 3 = 8',
  },
  minus: {
    frage: 'Welche Rechnung zeigt, wie viele Plättchen übrig bleiben?',
    tipps: ['Was bedeutet der rote Strich?', 'Zähle zuerst alle Plättchen, auch die durchgestrichenen.', 'Ziehe die durchgestrichenen Plättchen von der Anfangsmenge ab.'],
    regel: 'Du nimmst etwas weg. Du subtrahierst.',
    satz: 'Von 9 Plättchen fallen 4 weg.', beispiel: '9 − 4 = 5',
  },
  mal: {
    frage: 'Welche Rechnung zeigt, wie viele Plättchen in allen Schachteln zusammen sind?',
    tipps: ['Was fällt dir an den Schachteln auf?', 'Jede Schachtel enthält gleich viele Plättchen.', 'Multipliziere die Anzahl Schachteln mit der Anzahl Plättchen pro Schachtel.'],
    regel: 'Gleich grosse Gruppen zählst du mit einer Malrechnung zusammen.',
    satz: '4 Schachteln mit je 3 Plättchen. Wie viele insgesamt?', beispiel: '4 · 3 = 12',
  },
  geteilt: {
    frage: 'Welche Rechnung zeigt, wie viele Plättchen jede Schachtel erhält?',
    tipps: ['Was soll in jeder Schachtel gleich sein?', 'Verteile alle Plättchen gleichmässig auf die Schachteln.', 'Teile die Gesamtzahl durch die Anzahl Schachteln.'],
    regel: 'Du verteilst gleichmässig. Teile die Gesamtzahl durch die Anzahl Schachteln.',
    satz: '15 Plättchen für 3 Schachteln. Wie viele pro Schachtel?', beispiel: '15 : 3 = 5',
  },
}

function aufgabe(art: Art, a: number, b: number, farbe: number): Aufgabe {
  const t = texte[art]
  const x = art === 'geteilt' ? a*b : a
  const y = art === 'geteilt' ? a : b
  const rechnung = `${x} ${zeichen[art]} ${y}`
  const ergebnis = { plus: a+b, minus: a-b, mal: a*b, geteilt: b }[art]
  const antworten = [{ text: rechnung, feedback: `${t.regel} ${rechnung} = ${ergebnis}.` }]
  const falsch = (text: string, feedback: string) => antworten.push({ text, feedback })
  if (art === 'mal') {
    falsch(`${a} + ${b}`, 'Du zählst Schachteln und Plättchen zusammen. Wie oft kommt dieselbe Menge vor?')
    falsch(`${a*b} : ${a}`, 'Das gibt die Menge pro Schachtel. Gesucht sind alle Plättchen.')
    falsch(`${a} · ${b+1}`, 'Zähle die Plättchen in einer Schachtel nochmals.')
  } else if (art === 'geteilt') {
    falsch(`${x} − ${y}`, 'Du ziehst die Anzahl Schachteln ab. Verteile stattdessen alle Plättchen gleichmässig.')
    falsch(`${x} + ${y}`, 'Die Schachteln sind keine zusätzlichen Plättchen.')
    falsch(`${x} · ${y}`, 'Die Zahl über dem Bild gilt bereits für alle Schachteln zusammen.')
  } else {
    falsch(`${x} ${art === 'plus' ? '−' : '+'} ${y}`, art === 'plus' ? 'Wird hier etwas weggenommen?' : 'Die durchgestrichenen Plättchen kommen nicht dazu.')
    falsch(`${x} · ${y}`, 'Diese Rechnung zählt gleich grosse Gruppen. Was geschieht im Bild?')
    falsch(`${x} ${zeichen[art]} ${y+1}`, art === 'plus' ? 'Zähle die rechte Farbe nochmals.' : 'Zähle die durchgestrichenen Plättchen nochmals.')
  }
  // Bei 2 und 2 ergeben Plus und Mal dasselbe, bei 4 und 2 Minus und Geteilt.
  if (a === 2 && b === 2) {
    const i = art === 'plus' ? 2 : 1
    antworten[i] = { text: `${x} + 1`, feedback: 'Prüfe, ob wirklich nur ein Plättchen dazukommt.' }
  }
  if (art === 'plus' && a === 3 && b === 2) {
    antworten[3] = { text: '3 + 1', feedback: 'Zähle die rechte Farbe nochmals.' }
  }
  const auswahl = [antworten[1].text, antworten[2].text]
  const position = (a + b + farbe) % 3
  auswahl.splice(position, 0, rechnung)
  const grafik = bild(art, a, b, farbe)
  const optionen = Object.values(zeichen)
  return {
    id: `grund-bild-${art}-${a}-${b}-${farbe}`, vorlage: 'grund-bild', rechenart: art, themaId: 'm1', stufe: 1,
    frage: t.frage, bild: grafik, antworten, richtig: 0, mischen: true,
    hinweise: t.tipps,
    erklaerung: {
      schritte: [{ titel: 'Was passiert im Bild?', text: t.regel, bild: null }],
      merke: t.regel, merkeBild: null, kontrolle: null,
      wahlMitmach: { karten: [
        { titel: 'Welches Zeichen passt?', satz: t.satz, optionen, richtig: optionen.indexOf(zeichen[art]), tipp: t.tipps[1], erklaerung: `${t.regel} ${t.beispiel}.` },
        { titel: t.frage, satz: grafik.alt,
          optionen: auswahl, richtig: position, tipp: t.tipps[0], erklaerung: antworten[0].feedback },
      ] },
    },
  }
}

export function grundBildAufgaben(): Aufgabe[] {
  const liste: Aufgabe[] = []
  for (let a = 2; a <= 15; a++) {
    for (let b = 2; b <= a; b++) {
      liste.push(aufgabe('plus', a, b, (a+b)%3), aufgabe('minus', a+b, b, (a+b)%3))
    }
  }
  for (let a = 2; a <= 6; a++) {
    for (let b = 2; b <= 8; b++) {
      for (let f = 0; f < 3; f++) liste.push(aufgabe('mal', a, b, f), aufgabe('geteilt', a, b, f))
    }
  }
  return liste
}
