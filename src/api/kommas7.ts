/* Deutsch, Thema «Kommasetzung» (d7), Level 7: alle Regeln zusammen, ein Komma begründen und Texte prüfen. Die Sätze stehen in kommas7Satz.ts. */
import type { Schwierigkeit } from './types'
import type { ErkKarte, ReihenStand } from './erklaerungKarte'
import type { Roh } from './wortarten'
import { wahlKarte, zeilen } from './faelle2'
import { liesStellen, setze, stellenSpiel, type Rufsatz } from './kommas3'
import { aufschreiben } from './kommas4'
import { BANK, FALSCH, SCHREIBEN, TEXTE, ZWEI } from './kommas7Satz'

type Art = 'L' | 'B' | 'A' | 'N' | 'Z' | 'E'
const ARTEN: Art[] = ['L', 'B', 'A', 'N', 'Z', 'E']
/** name: am Rahmen und am Korb. was: «Das Komma trennt … ab». wessen: «alle Wörter …». frage: daran erkennt man die Regel */
const REGEL: Record<Art, { name: string; was: string; wessen: string; frage: string; merkmal: string; tipp: string }> = {
  L: { name: 'Aufzählung', was: 'Teile einer Aufzählung', wessen: 'der Aufzählung', frage: 'Stehen hier mehrere gleiche Teile hintereinander?', merkmal: 'Welches Wort verbindet die letzten zwei Teile der Aufzählung?', tipp: 'Es ist ein kurzes Bindewort. Es steht vor dem letzten Teil.' },
  B: { name: 'Gegensatz', was: 'einen Gegensatz', wessen: 'des Gegensatzes', frage: 'Steht hier «aber» oder «sondern»?', merkmal: 'Welches Wort zeigt den Gegensatz?', tipp: 'Nach diesem Wort kommt etwas, das man nicht erwartet, oder etwas wird richtiggestellt.' },
  A: { name: 'Anrede', was: 'eine Anrede', wessen: 'der Anrede', frage: 'Spricht hier jemand eine Person an?', merkmal: 'Wer wird angesprochen?', tipp: 'Stell dir vor, jemand sagt den Satz. Zu wem spricht er?' },
  N: { name: 'Nebensatz', was: 'einen Nebensatz', wessen: 'des Nebensatzes', frage: 'Beginnt hier ein Teil mit einem Wort wie «weil», «dass» oder «wo», und steht sein Verb am Schluss?', merkmal: 'Welches Wort leitet den Nebensatz ein?', tipp: 'Im Nebensatz steht das Verb am Schluss. Womit beginnt er?' },
  Z: { name: 'Gruppe mit «zu»', was: 'eine Gruppe mit «zu»', wessen: 'der Gruppe mit «zu»', frage: 'Steht hier ein Verb mit «zu»?', merkmal: 'Welches Verb gehört zum Wort «zu»?', tipp: 'Es steht ganz am Schluss der Gruppe.' },
  E: { name: 'Einschub', was: 'einen Einschub', wessen: 'des Einschubs', frage: 'Wird hier genauer erklärt, wer oder was gemeint ist?', merkmal: 'Wer oder was wird genauer erklärt?', tipp: 'Die Erklärung steht direkt nach dem gesuchten Wort.' },
}
const OHNE_KOMMA = 'Nach «X» braucht es kein Komma. Dort passt keine Regel.'

/** eigene: Diese Kommas gehören zu jedem Teil. merkmal: Daran erkennt man die Regel. falsch: Mias falsche Kommas */
interface Satz extends Rufsatz<Art> { eigene: number[][]; merkmal: string[]; falsch: number[] }
function lies(t: string): Satz {
  const arten = [...t.matchAll(/\[([LBANZE]):/g)].map((x) => x[1] as Art), roh = t.replace(/\[[LBANZE]:/g, '['), klar = (x: string) => x.replace(/[*^]/g, '')
  const s = liesStellen<Art>(klar(roh), { '[': 'L' }), stern = roh.split(' ').map((x) => x.includes('*')), falsch = roh.split(' ').flatMap((x, i) => (x.includes('^') ? [i] : []))
  const stellen = s.stellen.map((x, r) => ({ ...x, art: arten[r] })), letztes = s.w.length - 1
  const eigene = stellen.map((x, r) => s.kommas.filter((k) => (x.art === 'L' ? k >= x.von && k < x.bis : k === x.von - 1 || x.art !== 'B' && k === x.bis && k < letztes && stellen[r + 1]?.von !== k + 1)))
  /* Beim Einschub steht das Merkmal vor dem Rahmen */
  const zu = s.w.map((x, i) => (stern[i] ? (x.g >= 0 ? x.g : stellen.findIndex((y) => y.von > i)) : -1))
  return { ...s, stellen, eigene, falsch, merkmal: stellen.map((x, r) => (x.art === 'Z' ? s.w[x.bis].t : s.w.filter((_, i) => zu[i] === r).map((y) => y.t).join(' '))), w: s.w.map((x, i) => ({ ...x, binde: stern[i] })) }
}
const BANKEN = Object.fromEntries(ARTEN.map((a) => [a, zeilen(BANK[a]).map(lies)])) as Record<Art, Satz[]>
const DOPPELT = zeilen(ZWEI).map(lies), MIAS = FALSCH.map((l) => zeilen(l).map(lies))

function tipp(s: Satz, k: number): string {
  const x = s.w[k], n = s.w[k + 1]
  if (!n || s.kommas.includes(k)) return ''
  if (/^(und|oder)$/.test(n.t)) return `Nach «${x.t}» kommt «${n.t}». Braucht es dort noch ein Komma?`
  return x.g >= 0 && x.g === n.g ? `«${x.t}» und «${n.t}» stehen im gleichen Teil. Trenne sie nicht.` : OHNE_KOMMA.replace('X', x.t)
}
const spiel = (l: Satz[], vorgabe?: number[][]) => stellenSpiel(l, tipp as (s: Rufsatz<Art>, k: number) => string, vorgabe)
const grund = (s: Satz, r: number) => {
  const { art, von, bis } = s.stellen[r], t = s.w.slice(von, bis + 1).map((x, i) => `${x.t}${i < bis - von && s.kommas.includes(von + i) ? ',' : ''}`).join(' ')
  return { L: `«${t}» ist eine Aufzählung.`, B: `Vor «${s.merkmal[r]}» steht ein Komma.`, A: `«${t}» ist eine Anrede.`, N: `«${t}» ist ein Nebensatz.`, Z: `«${t}» ist eine Gruppe mit «zu».`, E: `«${t}» ist ein Einschub.` }[art]
}
const weg = (s: Satz) => s.stellen.map((_, r) => grund(s, r)).join(' ')
const drehe = <T>(l: T[], n: number) => { const ab = n % l.length; return [...l.slice(ab), ...l.slice(0, ab)] }

/* ---------- Erklärungen ---------- */
const LEER: ReihenStand = { reihen: [], binde: [], kommas: [] }
const bildVon = (s: Satz) => (vor: ReihenStand, nach: ReihenStand): ErkKarte['bild'] => ({ art: 'aufzaehlung', name: s.stellen.map((x) => REGEL[x.art].name), ende: s.ende, woerter: s.w, vor, nach })
/** Woran erkennt man die Regel? Das Wort leuchtet auf */
function merkmalKarte(s: Satz, r: number, vor: ReihenStand, nach: ReihenStand): ErkKarte {
  const gut = s.merkmal[r], regel = REGEL[s.stellen[r].art], andere = [...new Set(s.w.map((x) => x.t))].filter((t) => !gut.split(' ').includes(t) && t !== 'zu').sort((a, b) => b.length - a.length).slice(0, 2)
  return wahlKarte(['A', 'E'].includes(s.stellen[r].art) ? 'Wer ist gemeint?' : 'Das Erkennungswort', regel.merkmal, bildVon(s)(vor, nach), drehe([gut, ...andere], s.w.length + r), gut, regel.tipp, { L: 'Daran erkennst du die Aufzählung.', B: 'Daran erkennst du den Gegensatz.', A: `Jemand spricht mit «${gut}». Das ist die Anrede.`, N: 'Daran erkennst du den Nebensatz.', Z: 'Daran erkennst du die Gruppe mit «zu».', E: `Der Einschub «${s.stellen[r].t}» erklärt «${gut}» genauer.` }[s.stellen[r].art])
}
/** Der Satz hat alle Kommas: Welche Regel gilt, und woran erkennt man sie? */
function begruenden(s: Satz): ErkKarte[] {
  let stand: ReihenStand = { ...LEER, kommas: s.kommas }
  return s.stellen.flatMap((x, r): ErkKarte[] => {
    const vor = stand, rahmen: ReihenStand = { ...vor, reihen: [...vor.reihen, r] }, fertig: ReihenStand = { ...rahmen, binde: [...vor.binde, r] }, frei = ARTEN.filter((a) => !s.stellen.some((y) => y.art === a)), k = s.eigene[r][0]
    stand = fertig
    return [
      wahlKarte('Die Regel', `Was trennt das Komma nach «${s.w[k].t}» ab?`, bildVon(s)(vor, rahmen), drehe([REGEL[x.art].was, ...drehe(frei, s.w.length).slice(0, 2).map((a) => REGEL[a].was)], s.w.length + r), REGEL[x.art].was, 'Lies die Wörter neben dem Komma. Was ist das für ein Teil?', grund(s, r)),
      merkmalKarte(s, r, rahmen, fertig),
    ]
  })
}
/** Der Satz hat noch keine Kommas: Erkennungswort suchen, dann das Komma setzen */
function setzenKarten(s: Satz): ErkKarte[] {
  let stand = LEER
  return s.stellen.flatMap((x, r): ErkKarte[] => {
    const vor = stand, wort: ReihenStand = { ...vor, binde: [...vor.binde, r] }, neu = s.eigene[r], fertig: ReihenStand = { ...wort, reihen: [...vor.reihen, r], kommas: [...vor.kommas, ...neu] }, w = s.w.map((y) => y.t), zwei = neu.length > 1
    stand = fertig
    const nachher = x.art === 'L' || neu[0] === x.bis, ort = (k: number) => (nachher ? `nach «${w[k]}»` : `vor «${w[k + 1]}»`), gut = zwei ? 'davor und danach' : ort(neu[0]), falsch = x.art === 'L' ? [ort(neu[0] + 1), ort(x.bis)] : [nachher ? ort(x.bis + 1) : ort(x.von === x.bis ? x.von - 2 : x.von), 'nirgends']
    return [
      merkmalKarte(s, r, vor, wort),
      wahlKarte(zwei ? 'Die Kommas' : 'Das Komma', zwei ? `Wo braucht «${x.t}» ein Komma?` : `Wo steht das Komma ${{ L: 'bei der Aufzählung', B: `bei «${s.merkmal[r]}»`, A: 'bei der Anrede', N: 'beim Nebensatz', Z: 'bei der Gruppe mit «zu»', E: 'beim Einschub' }[x.art]}?`, bildVon(s)(wort, fertig), zwei ? ['nur davor', 'nur danach', gut] : drehe([gut, ...falsch], s.w.length), gut, x.art === 'L' ? 'Vor «und» und «oder» steht kein Komma. Wo stehen zwei Teile direkt nebeneinander?' : 'Der ganze Teil bleibt zusammen. Wo ist seine Grenze?', zwei ? 'Der Satz geht danach weiter. Darum braucht es zwei Kommas.' : x.art === 'L' ? 'Dort steht kein Bindewort. Darum trennt ein Komma.' : 'Das Komma trennt diesen Teil vom Rest.'),
    ]
  })
}
/** Bei Texten: so viele Sätze, dass es höchstens drei Kommaregeln sind */
function textKarten(l: Satz[]): ErkKarte[] {
  let zahl = 0
  return l.filter((s) => s.stellen.length && (zahl += s.stellen.length) <= 3).flatMap(setzenKarten)
}

/* ---------- 1. Warum steht hier ein Komma? ---------- */
const WARUM_HINWEISE: Roh['hinweise'] = ['Lies die Wörter links und rechts vom Komma. Was für ein Teil beginnt oder endet dort?', 'Prüfe der Reihe nach: Wird aufgezählt? Steht «aber» oder «sondern» da? Wird jemand angesprochen? Endet ein Teil mit seinem Verb? Steht ein Verb mit «zu» da? Wird etwas genauer erklärt?', 'Ein Beispiel: «Urs, komm!» Hier spricht jemand mit Urs. Das Komma trennt die Anrede ab.']
const antwort = (a: Art) => (a === 'L' ? 'Es trennt Teile einer Aufzählung.' : `Es trennt ${REGEL[a].was} ab.`)
/** Rückmeldung zu einer falsch gewählten Regel */
const passtNicht = (a: Art) => `Prüfe diese Regel: ${REGEL[a].frage}`
function warum(s: Schwierigkeit): Roh[] {
  if (s === 1) return Array.from({ length: 24 }, (_, i): Roh => {
    const art = ARTEN[i % 6], nr = Math.floor(i / 6), x = BANKEN[art][nr], andere = drehe(ARTEN.filter((a) => a !== art), i + nr * 2).slice(0, 3)
    return { art: 'w1', frage: `«${x.text}» ${x.kommas.length > 1 ? 'Warum stehen hier Kommas?' : 'Warum steht hier ein Komma?'}`, weg: weg(x), hinweise: WARUM_HINWEISE, schritte: () => begruenden(x), wahl: [art, ...andere].map((a) => ({ text: x.kommas.length > 1 ? antwort(a).replace('Es trennt', 'Sie trennen') : antwort(a), feedback: a === art ? '' : passtNicht(a) })) }
  })
  if (s === 2) return Array.from({ length: 24 }, (_, i): Roh => {
    /* Drei Regeln, zwei davon mit zwei Sätzen */
    const ab = i % 6, weit = Math.floor(i / 6), drei = [0, 1 + (weit % 2), 3 + (weit > 1 ? 1 : 0)].map((d) => ARTEN[(ab + d) % 6]), nr = 4 + ((i * 3 + weit) % 8), karten = [[0, nr], [1, nr], [2, nr], [0, 4 + ((nr + 1) % 8)], [1, 4 + ((nr + 2) % 8)]].map(([k, n]) => ({ k, x: BANKEN[drei[k]][n] })), folge = [[2, 0, 4, 1, 3], [1, 3, 0, 2, 4], [4, 2, 1, 3, 0]][i % 3].map((k) => karten[k])
    return {
      art: 'w2', frage: 'Welche Regel gilt für das Komma? Lege jeden Satz in den richtigen Korb.', weg: [karten[0], karten[1], karten[2]].map(({ x }) => weg(x)).join(' '), hinweise: WARUM_HINWEISE, schritte: () => karten.slice(0, 3).flatMap(({ x }) => begruenden(x)),
      spiel: { art: 'sKoerbe', koerbe: drei.map((a) => REGEL[a].name), karten: folge.map(({ x }) => x.text), richtig: folge.map(({ k }) => k), tipp: WARUM_HINWEISE[0], tipps: folge.map(({ x }) => `Lies «${x.text}» nochmals. Was für ein Teil steht beim Komma?`) },
    }
  })
  return DOPPELT.slice(0, 24).map((x, i): Roh => {
    /* Ein Komma an der Grenze von zwei Teilen hätte zwei Gründe, danach wird nicht gefragt */
    const klar = x.stellen.map((y, r) => x.eigene[r].filter((k) => !(['A', 'N', 'Z', 'E'].includes(x.stellen[r - 1]?.art) && x.stellen[r - 1].bis === k && y.von === k + 1))), r = klar[i % 2].length ? i % 2 : 1 - (i % 2), art = x.stellen[r].art, k = klar[r][0], zweite = x.stellen[1 - r].art
    return { art: 'w3', frage: `«${x.text}» Warum steht nach «${x.w[k].t}» ein Komma?`, weg: weg(x), hinweise: WARUM_HINWEISE, schritte: () => begruenden(x), wahl: [art, zweite, ...drehe(ARTEN.filter((a) => a !== art && a !== zweite), i).slice(0, 2)].map((a) => ({ text: antwort(a), feedback: a === art ? '' : a === zweite ? 'Das gilt für ein anderes Komma im Satz. Schau genau auf diese Stelle.' : passtNicht(a) })) }
  })
}

/* ---------- 2. Zur Regel passend ---------- */
const REGEL_HINWEISE: Roh['hinweise'] = ['Welche Wörter gehören zusammen und bilden den gesuchten Teil?', 'Das hilft: «und» bei der Aufzählung, der Name bei der Anrede, das Verb am Schluss beim Nebensatz, «zu» vor dem Verb bei der Gruppe mit «zu». Ein Einschub erklärt das Wort davor.', 'Ein Beispiel: «Urs, warte, bis ich komme!» «Urs» ist die Anrede, «bis ich komme» ist der Nebensatz.']
function regel(s: Schwierigkeit): Roh[] {
  if (s === 1) return Array.from({ length: 24 }, (_, i): Roh => {
    const art = ARTEN[i % 6], nr = 4 + Math.floor(i / 6) * 2, andere = drehe(ARTEN.filter((a) => a !== art), i * 2 + 1).slice(0, 3), x = BANKEN[art][nr]
    return { art: 'g1', frage: `In welchem Satz trennt das Komma ${REGEL[art].was}${art === 'L' ? '' : ' ab'}?`, weg: weg(x), hinweise: WARUM_HINWEISE, schritte: () => begruenden(x), wahl: [{ text: x.text, feedback: '' }, ...andere.map((a, k) => ({ text: BANKEN[a][(nr + k + 1) % 12].text, feedback: `Hier gilt eine andere Regel. Prüfe den Satz: ${REGEL[art].frage}` }))] }
  })
  if (s === 2) return DOPPELT.slice(24).map((x, i): Roh => {
    const r = i % 2, st = x.stellen[r], dabei = (g: number) => g === r
    return {
      art: 'g2', frage: `Dieser Satz braucht zwei Kommaregeln. Tippe alle Wörter ${REGEL[st.art].wessen} an.`, weg: grund(x, r), hinweise: REGEL_HINWEISE, schritte: () => begruenden(x),
      spiel: { art: 'sSatz', woerter: x.text.split(' '), farben: [4], richtig: x.w.map((w) => (dabei(w.g) ? '4' : '')), teile: x.w.map((w, k) => (dabei(w.g) ? st.t : `${w.t} ${k}`)), fallen: x.w.map((w) => (dabei(w.g) ? '' : `«${w.t}» gehört nicht dazu. ${REGEL[st.art].merkmal}`)), fehlt: REGEL[st.art].merkmal },
    }
  })
  return zeilen(SCHREIBEN).map((t): Roh => {
    const [frage, neu] = t.split('|'), x = lies(neu)
    return { art: 'g3', frage, weg: `Richtig ist: «${x.text}» ${grund(x, 0)}`, hinweise: ['Schreibe zuerst den ganzen Satz. Überlege dann, welcher Teil abgetrennt wird.', WARUM_HINWEISE[1], REGEL_HINWEISE[2]], schritte: () => setzenKarten(x), spiel: aufschreiben(x) }
  })
}

/* ---------- 3. Zu viel oder zu wenig? ---------- */
const VIEL_HINWEISE: Roh['hinweise'] = ['Lies jeden Satz einzeln. Passt zu jedem Komma eine Regel?', 'Eine Sprechpause ist kein Grund für ein Komma. Nach einem Anfang wie «Am Abend» steht keines, und direkt nach «weil», «aber» oder «um» auch nicht.', 'Ein Beispiel: «Am Abend liest Ida, bis sie einschläft.» Nur vor dem Nebensatz steht ein Komma.']
function zuviel(s: Schwierigkeit): Roh[] {
  if (s === 1) return MIAS[0].map((x): Roh => {
    const [a, b] = x.falsch, mit = (k: number) => [...x.kommas, k]
    return { art: 'v1', frage: 'In welchem Satz stimmen alle Kommas?', weg: weg(x), hinweise: VIEL_HINWEISE, schritte: () => setzenKarten(x), wahl: [{ text: x.text, feedback: '' }, { text: setze(x, x.kommas.slice(0, -1)), feedback: `Hier fehlt etwas. ${REGEL[x.stellen[0].art].frage}` }, { text: setze(x, mit(a)), feedback: tipp(x, a) }, { text: setze(x, mit(b)), feedback: tipp(x, b) }] }
  })
  return MIAS[1].map((x, i): Roh => {
    const mia = [...x.kommas, ...x.falsch].sort((a, b) => a - b), falsch = `Nach «${x.w[x.falsch[0]].t}» steht kein Komma.`
    if (s === 2) return { art: 'v2', frage: 'Mia hat ein Komma zu viel gesetzt. Nimm es weg.', weg: `${falsch} ${weg(x)}`, hinweise: VIEL_HINWEISE, schritte: () => setzenKarten(x), spiel: spiel([x], [mia]) }
    const y = drehe(MIAS[0], i + 7).find((z) => z.stellen[0].art !== x.stellen[0].art && z.kommas.length === 1)!, paar: [Satz, number[]][] = i % 2 ? [[y, []], [x, mia]] : [[x, mia], [y, []]]
    return { art: 'v3', frage: 'Mia hat ein Komma zu viel gesetzt, und eines fehlt. Verbessere beides.', weg: `Richtig ist: ${paar.map(([z]) => `«${z.text}»`).join(' ')}`, hinweise: VIEL_HINWEISE, schritte: () => paar.flatMap(([z]) => setzenKarten(z)), spiel: spiel(paar.map(([z]) => z), paar.map(([, v]) => v)) }
  })
}

/* ---------- 4. Texte prüfen ---------- */
const ZAHL = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs']
const TEXT_HINWEISE: Roh['hinweise'] = ['Geh Satz für Satz vor. Welche Teile hat er?', 'Suche nach den Erkennungswörtern: «und», «aber», «sondern», «weil», «dass», «zu», dazu Namen und Erklärungen zu einem Wort.', 'Ein Beispiel: «Ida hat Hunger, aber kein Brot. Urs, bring ihr eines!» Zuerst kommt ein Gegensatz, dann eine Anrede.']
const text = (s: Schwierigkeit): Roh[] => zeilen(TEXTE[s - 1]).map((t): Roh => {
  const l = t.split('#').map(lies), n = l.reduce((a, x) => a + x.kommas.length, 0)
  return { art: `t${s}`, frage: s === 3 ? 'Setze alle Kommas in diesem Text. Ein Satz braucht keines.' : `In diesem Text fehlen ${ZAHL[n]} Kommas. Setze sie.`, weg: `So stimmt der Text: «${l.map((x) => x.text).join(' ')}»`, hinweise: TEXT_HINWEISE, schritte: () => textKarten(l), spiel: spiel(l) }
})

export const ERZEUGER7: Record<string, (s: Schwierigkeit) => Roh[]> = { 'komma7-warum': warum, 'komma7-regel': regel, 'komma7-zuviel': zuviel, 'komma7-text': text }
export const NAMEN7: Record<string, string> = { 'komma7-warum': 'Warum steht hier ein Komma?', 'komma7-regel': 'Welcher Satz passt zur Regel?', 'komma7-zuviel': 'Zu viel oder zu wenig?', 'komma7-text': 'Texte prüfen' }
