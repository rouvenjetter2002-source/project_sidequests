<script setup lang="ts">
import {chatAktiv,fragen} from '../../composables/chat'
/* Eine Grundlage: Schritt für Schritt (zeigen, fragen, legen, ausrechnen). Nach einer falschen Antwort (oder wenn ein Hinweis nötig war)
   kommt ein anderes Beispiel, danach weitere Fragen, bis das Kind mehrmals hintereinander richtig hat.
   Der Stand (Schritt, Antworten, Hinweise) wird gemeldet und vom Elternteil gespeichert. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { lehrpersonModus } from '../../composables/testSchueler'
import type { GrundlageFolge, GrundlageSchritt, GrundlageStand, Haeppchen } from '../../api'
import HoelzchenRaster from './HoelzchenRaster.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenTabelle from './HoelzchenTabelle.vue'
import ZusammenfassungBlatt from './ZusammenfassungBlatt.vue'
import { hoelzchenAnzahl, hoelzchenPlaetze } from '../../api/hoelzchen'

/** Wartezeit vor «Weiter» (Sekunden): mindestens, höchstens */
const MIN_WARTEN = 1.5
const MAX_WARTEN = 6
const props = defineProps<{ lektion:string; schritte: GrundlageSchritt[]; stand: GrundlageStand; titel: string; art?: string }>()
const emit = defineEmits<{ stand: [GrundlageStand]; uebersicht: []; fertig: []; schritt: [nr: number] }>()

type Aufgabe = Exclude<GrundlageSchritt, { art: 'zeigen' } | { art: 'tabelle' }>
const istAufgabe = (s: GrundlageSchritt): s is Aufgabe => s.art !== 'zeigen' && s.art !== 'tabelle'
const hinweiseVon = (s: Aufgabe) => props.stand.h?.[s.id] ?? 0
/** Stimmt die gegebene Antwort? (ohne an Hinweise zu denken) */
function stimmt(s: Aufgabe): boolean {
  const a = props.stand.a[s.id]
  if (a === undefined) return false
  if (s.art === 'luecken' || s.art === 'erfinde') return a === 1
  return s.art === 'frage' ? s.optionen[a].richtig : a === s.soll
}
/** Richtig zählt nur, wenn die Antwort stimmt und das Kind keinen Hinweis gebraucht hat */
const zaehltRichtig = (s: Aufgabe) => stimmt(s) && hinweiseVon(s) === 0

/* «Fertig» geht erst, wenn genug Fragen gekonnt sind: sofort richtig (ohne Hinweis), oder nach einem Fehler ein weiteres Beispiel richtig.
   Wer etwas gleich richtig hat, muss nichts wiederholen. Die Lehrperson darf immer weiter. */
const hauptAufgaben = computed(() => props.schritte.filter(istAufgabe))
const istGekonnt = (s: Aufgabe) => zaehltRichtig(s) || (s.nochmal ?? []).some((n) => istAufgabe(n) && props.stand.a[n.id] !== undefined && zaehltRichtig(n))
const ungekonnt = computed(() => hauptAufgaben.value.filter((s) => !istGekonnt(s)))
const noetigGekonnt = computed(() => Math.ceil(hauptAufgaben.value.length * 0.75))
const anzahlGekonnt = computed(() => hauptAufgaben.value.length - ungekonnt.value.length)
const bestanden = computed(() => lehrpersonModus.value || anzahlGekonnt.value >= noetigGekonnt.value)
/** Die Fragen, die noch nicht sassen, noch einmal machen: ihre Antworten werden gelöscht, es geht bei der ersten davon weiter */
function nochmalUeben() {
  const erste = ungekonnt.value[0]
  if (!erste) return
  const ids = new Set(ungekonnt.value.flatMap((s) => [s.id, ...(s.nochmal ?? []).map((n) => n.id)]))
  const ohne = <T,>(o: Record<string, T> | undefined) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => !ids.has(k)))
  const ziel = Math.max(0, flach.value.findIndex((e) => e.s.id === erste.id && !e.nochmal))
  const v = { ...props.stand.v }
  for (const st of ungekonnt.value) v[st.id] = (v[st.id] ?? 0) + 1
  emit('stand', { ...props.stand, i: ziel, a: ohne(props.stand.a), h: ohne(props.stand.h), t: ohne(props.stand.t), ls: ohne(props.stand.ls), v })
}

interface Eintrag { s: GrundlageSchritt; nr: number; nochmal: boolean }
/** Die Schritte in der richtigen Reihenfolge, mit weiteren Beispielen nach jedem Fehler */
const flach = computed<Eintrag[]>(() => {
  const aus: Eintrag[] = []
  props.schritte.forEach((s, i) => {
    aus.push({ s, nr: i + 1, nochmal: false })
    /* Klappt die erste Antwort ohne Hinweis, geht es sofort weiter. Sonst kommt eine kurze Erklärung
       und ein neues Beispiel, das einmal richtig sein muss. */
    if (istAufgabe(s) && props.stand.a[s.id] !== undefined) {
      const erste = zaehltRichtig(s)
      let reihe = erste ? 1 : 0
      const noetig = 1
      if (reihe < noetig) {
        for (const n of s.nochmal ?? []) {
          if (!istAufgabe(n) && erste) continue
          aus.push({ s: n, nr: i + 1, nochmal: true })
          if (!istAufgabe(n)) continue
          if (props.stand.a[n.id] === undefined) break
          reihe = zaehltRichtig(n) ? reihe + 1 : 0
          if (reihe >= noetig) break
        }
      }
    }
  })
  return aus
})
const i = computed(() => Math.min(props.stand.i, flach.value.length - 1))
const aktuell = computed(() => flach.value[i.value])
/* Die Lehrperson sieht im Fortschritt, bei welchem Schritt das Kind ist */
watch(() => aktuell.value?.nr, (nr) => { if (nr) emit('schritt', nr) }, { immediate: true })
const schritt = computed(() => aktuell.value.s)
const aufgabe = computed(() => (istAufgabe(schritt.value) ? schritt.value : null))
const letzter = computed(() => i.value === flach.value.length - 1)

const gewaehlt = computed(() => (aufgabe.value ? props.stand.a[aufgabe.value.id] : undefined))
const geprueft = computed(() => gewaehlt.value !== undefined)
const kannWeiter = computed(() => !aufgabe.value || geprueft.value || lehrpersonModus.value)

/** Wie viele Hinweise bei dieser Frage geöffnet sind. Sie bleiben stehen (auch nach der Antwort und nach dem Neuladen). */
const hinweis = computed(() => (aufgabe.value ? hinweiseVon(aufgabe.value) : 0))
function hinweisOeffnen() {
  if (aufgabe.value && hinweis.value < 2) emit('stand', { ...props.stand, h: { ...props.stand.h, [aufgabe.value.id]: hinweis.value + 1 } })
}
function antworten(wert: number) {
  if (aufgabe.value && !geprueft.value) emit('stand', { ...props.stand, a: { ...props.stand.a, [aufgabe.value.id]: wert } })
}

/* Ansicht «Lehrperson»: eine richtige oder falsche Antwort selber eintragen lassen (damit man alle Erklärungen und Rückmeldungen ansehen kann) */
function lehrLoesen(richtig: boolean) {
  const a = aufgabe.value
  if (!a || geprueft.value) return
  let wert = 0
  const t = { ...props.stand.t }
  const ls = { ...props.stand.ls }
  if (a.art === 'frage') wert = a.optionen.findIndex((o) => o.richtig === richtig)
  else if (a.art === 'zahl') {
    wert = richtig ? a.soll : a.soll + 1
    t[a.id] = String(wert)
  } else if (a.art === 'erfinde') {
    const w = a.variante === 'folge' ? [4, 3] : [3, 2]
    const fs = erfindeFragen(a.variante)
    const aw = fs.map((k) => erfindeWert(a.variante, w[0], w[1], k) + (richtig ? 0 : 1))
    t[a.id] = [w[0], w[1], ...aw].join(',')
    wert = richtig ? 1 : 0
  } else if (a.art === 'legen') {
    wert = richtig ? a.soll : 0
    ls[a.id] = plaetze.value.map((p) => (richtig && p.fig <= a.ziel ? '1' : '0')).join('')
  } else {
    wert = richtig ? 1 : 0
    t[a.id] = a.leer.map((l) => String(a.zahlen[l] + (richtig ? 0 : 1))).join(',')
  }
  emit('stand', { ...props.stand, a: { ...props.stand.a, [a.id]: wert }, t, ls })
}

/* Figuren: bei einer Frage leuchten die neuen Teile nach der Antwort oder beim zweiten Hinweis */
const folgeRoh = computed(() => {
  const s = schritt.value
  if (s.art === 'tabelle' || s.art === 'luecken') return null
  if (s.art === 'erfinde') {
    const [x, y] = erfindeWahl.value
    if (s.variante !== 'folge' || !x || !y) return null
    return { form: 'quadrate' as const, bis: 3, werte: [0, 1, 2].map((k) => x + k * y), plus: y, gesucht: 4 }
  }
  if (s.art === 'zeigen' && s.folge && jetztFolge.value) return { ...s.folge, ...jetztFolge.value }
  if (s.art !== 'frage') return s.folge
  return geprueft.value || hinweis.value >= 2 ? { ...s.folge, hell: s.hinweisLeuchten } : s.folge
})
/** Ohne Figuren, Zahlen und Rahmen gibt es kein Bild */
const folge = computed(() => {
  const f = folgeRoh.value
  return f && (f.werte || f.bis > 0 || f.gesucht) ? f : null
})

/* Antworten wählen */
const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E']

/* Hölzchen legen: Alle Plätze bis zur Figur «ziel». Gelegt = Reihe aus 0 und 1 */
const plaetze = computed(() => (aufgabe.value?.art === 'legen' ? hoelzchenPlaetze(aufgabe.value.folge.form, aufgabe.value.felder ?? aufgabe.value.ziel) : []))
const gelegt = computed(() => {
  const gespeichert = aufgabe.value ? props.stand.ls?.[aufgabe.value.id] ?? '' : ''
  return plaetze.value.map((_, i) => gespeichert[i] === '1')
})
const anzahlGelegt = computed(() => gelegt.value.filter(Boolean).length)
const sollGelegt = computed(() => (aufgabe.value?.art === 'legen' ? hoelzchenAnzahl(aufgabe.value.folge.form, aufgabe.value.ziel) : 0))
/** Nach dem Prüfen: Hölzchen, die nicht zur Figur gehören, sind rot */
const zuViel = computed(() => {
  const a = aufgabe.value
  const ziel = a?.art === 'legen' ? a.ziel : 0
  return plaetze.value.map((p, i) => gelegt.value[i] && p.fig > ziel)
})
const legenStimmt = computed(() => {
  const a = aufgabe.value
  const ziel = a?.art === 'legen' ? a.ziel : 0
  return plaetze.value.every((p, i) => gelegt.value[i] === p.fig <= ziel)
})
function legeSetzen(i: number, wert: boolean) {
  if (!aufgabe.value || geprueft.value) return
  const l = [...gelegt.value]
  l[i] = wert
  emit('stand', { ...props.stand, ls: { ...props.stand.ls, [aufgabe.value.id]: l.map((x) => (x ? '1' : '0')).join('') } })
}

/* Erfinden: gespeichert als «erste Zahl, Zuwachs, Antwort 1, Antwort 2» (bei einem Term: «Hölzchen pro Gruppe, graue Hölzchen, …») */
const erfindeTeile = computed(() => (aufgabe.value?.art === 'erfinde' ? (props.stand.t?.[aufgabe.value.id] ?? '').split(',') : []))
const erfindeWahl = computed<[number, number]>(() => {
  const t = erfindeTeile.value
  if (aufgabe.value?.art !== 'erfinde') return [0, 0]
  return [Number(t[0]) || 0, Number(t[1]) || 0]
})
const ERFINDE_WAHL = {
  folge: { a: { name: 'Wähle die erste Zahl.', werte: [2, 3, 4, 5, 6, 7, 8], vor: '' }, b: { name: 'Wähle, wie viel immer dazukommt.', werte: [2, 3], vor: '+' } },
  term: { a: { name: 'Wähle, wie viele Hölzchen eine Gruppe hat.', werte: [2, 3, 4], vor: '' }, b: { name: 'Wähle, wie viele graue Hölzchen es gibt.', werte: [1, 2, 3], vor: '' } },
}
const erfindeFragen = (v: 'folge' | 'term') => (v === 'folge' ? [4, 5] : [3, 4])
const erfindeWert = (v: 'folge' | 'term', x: number, y: number, k: number) => (v === 'folge' ? x + (k - 1) * y : x * k + y)
const erfindeAntworten = computed(() => [erfindeTeile.value[2] ?? '', erfindeTeile.value[3] ?? ''])
const erfindeSoll = computed(() => {
  const a = aufgabe.value
  if (a?.art !== 'erfinde') return [] as number[]
  const [x, y] = erfindeWahl.value
  return erfindeFragen(a.variante).map((k) => erfindeWert(a.variante, x, y, k))
})
const erfindeStimmt = (k: number) => Number(erfindeAntworten.value[k]) === erfindeSoll.value[k]
/** Die erfundene Folge oder der erfundene Term in Worten */
const erfindeText = computed(() => {
  const a = aufgabe.value
  if (a?.art !== 'erfinde') return ''
  const [x, y] = erfindeWahl.value
  if (!x || !y) return ''
  return a.variante === 'folge' ? 'Wie geht deine Folge weiter?' : `Dein Term heisst ${x}n+${y}.`
})
function erfindeSetzen(idx: number, w: string) {
  const a = aufgabe.value
  if (a?.art !== 'erfinde' || geprueft.value) return
  const t = [...erfindeTeile.value]
  while (t.length < 4) t.push('')
  t[idx] = idx < 2 ? w : w.replace(/\D/g, '').slice(0, 3)
  emit('stand', { ...props.stand, t: { ...props.stand.t, [a.id]: t.join(',') } })
}
/** Die Lösung der eigenen Folge, für die Rückmeldung */
const erfindeLoesung = computed(() => {
  const a = aufgabe.value
  if (a?.art !== 'erfinde') return ''
  const [x, y] = erfindeWahl.value
  if (a.variante === 'folge') return `Deine Zahlenfolge geht so weiter: ${[1, 2, 3, 4, 5].map((k) => erfindeWert('folge', x, y, k)).join(', ')}. Immer +${y}.`
  return `Dein Term heisst ${x}n+${y}. Figur 3: ${x} · 3 + ${y} = ${erfindeSoll.value[0]}. Figur 4: ${x} · 4 + ${y} = ${erfindeSoll.value[1]}.`
})

/* Zahl eingeben */
const text = computed(() => (aufgabe.value ? props.stand.t?.[aufgabe.value.id] ?? '' : ''))
function textSetzen(w: string) {
  if (aufgabe.value && !geprueft.value) emit('stand', { ...props.stand, t: { ...props.stand.t, [aufgabe.value.id]: w.replace(/\D/g, '').slice(0, 3) } })
}
/* Tabelle ergänzen: eine Zahl pro Lücke, gespeichert als «5,8,11» */
const lueckenWerte = computed(() => {
  const a = aufgabe.value
  if (a?.art !== 'luecken') return [] as string[]
  const teile = (props.stand.t?.[a.id] ?? '').split(',')
  return a.leer.map((_, k) => teile[k] ?? '')
})
function lueckeSetzen(k: number, w: string) {
  const a = aufgabe.value
  if (a?.art !== 'luecken' || geprueft.value) return
  const neu = [...lueckenWerte.value]
  neu[k] = w.replace(/\D/g, '').slice(0, 3)
  emit('stand', { ...props.stand, t: { ...props.stand.t, [a.id]: neu.join(',') } })
}
/** Pro Lücke: stimmt die Zahl? (erst nach dem Prüfen sichtbar) */
const lueckeStimmt = (k: number) => {
  const a = aufgabe.value
  return a?.art === 'luecken' && Number(lueckenWerte.value[k]) === a.zahlen[a.leer[k]]
}
const lueckenAlleStimmen = computed(() => lueckenWerte.value.length > 0 && lueckenWerte.value.every((_, k) => lueckeStimmt(k)))
const kannPruefen = computed(() => {
  const a = aufgabe.value
  if (a?.art === 'luecken') return lueckenWerte.value.every((w) => w !== '')
  if (a?.art === 'erfinde') return erfindeWahl.value[0] > 0 && erfindeWahl.value[1] > 0 && erfindeAntworten.value.every((w) => w !== '')
  return a?.art === 'legen' ? anzahlGelegt.value > 0 : text.value !== ''
})
function pruefen() {
  if (!aufgabe.value || geprueft.value || !kannPruefen.value) return
  if (aufgabe.value.art === 'luecken') antworten(lueckenAlleStimmen.value ? 1 : 0)
  else if (aufgabe.value.art === 'erfinde') antworten(erfindeSoll.value.every((_, k) => erfindeStimmt(k)) ? 1 : 0)
  else antworten(aufgabe.value.art === 'legen' ? (legenStimmt.value ? 1 : 0) : Number(text.value))
}

/* Rückmeldung */
const rueck = computed<{ ok: boolean; text: string } | null>(() => {
  const s = aufgabe.value
  if (!s || !geprueft.value) return null
  if (s.art === 'erfinde' && zaehltRichtig(s)) return { ok: true, text: `Genau! ${erfindeLoesung.value}` }
  if (zaehltRichtig(s)) return { ok: true, text: flach.value[i.value + 1]?.nochmal ? `${s.richtigText} Jetzt kommt noch ein Beispiel mit anderen Zahlen.` : s.richtigText }
  if (stimmt(s)) return { ok: false, text: 'Richtig, aber du hast einen Hinweis gebraucht. Darum üben wir es noch einmal.' }
  const nochmalSatz = aktuell.value.nochmal ? '' : ' Schauen wir es noch einmal an.'
  if (s.art === 'frage') return { ok: false, text: `Nicht ganz. ${s.optionen[gewaehlt.value ?? 0].warum ?? ''} ${aktuell.value.nochmal ? s.hinweise[1] : 'Schauen wir es noch einmal an.'}` }
  if (s.art === 'legen') return { ok: false, text: `Nicht ganz. Figur ${s.ziel} hat ${sollGelegt.value} Hölzchen. Du hast ${anzahlGelegt.value} gelegt.${nochmalSatz}` }
  if (s.art === 'erfinde') return { ok: false, text: `Nicht ganz. ${erfindeLoesung.value}` }
  if (s.art === 'luecken') return { ok: false, text: `Nicht ganz. Von Zahl zu Zahl kommen immer ${s.plus} dazu. Es fehlen: ${s.leer.map((l) => s.zahlen[l]).join(', ')}.${nochmalSatz}` }
  const bekannt = s.falsch.find((f) => f.wert === gewaehlt.value)
  return { ok: false, text: `${bekannt ? 'Nicht ganz. ' + bekannt.text : s.falschStandard}${nochmalSatz}` }
})

function weiter() {
  if (eingabeOffen.value) return
  if (mehrText.value) {
    sichtbar.value++
    return
  }
  if (!kannWeiter.value) return
  if (letzter.value && !bestanden.value) nochmalUeben()
  else if (letzter.value) emit('fertig')
  else emit('stand', { ...props.stand, i: i.value + 1 })
}
function zurueck() {
  if (zeigt.value && sichtbar.value > 1) {
    sichtbar.value--
    return
  }
  ganz = true
  if (i.value > 0) emit('stand', { ...props.stand, i: i.value - 1 })
  else emit('uebersicht')
}
const schrittText = computed(() => (aktuell.value.nochmal ? (aktuell.value.s.id.endsWith('-z') ? 'Nochmal erklärt' : 'Noch ein Beispiel') : `Schritt ${aktuell.value.nr} von ${props.schritte.length}`))

/* Erklär-Schritte: Zuerst steht nur ein kurzer Text. Mit jedem Klick auf «Weiter» kommt der nächste Satz dazu, erst danach geht es zum nächsten Schritt.
   «Zurück» nimmt zuerst den letzten Satz weg. */
const zeigt = computed(() => schritt.value.art === 'zeigen' || schritt.value.art === 'tabelle')
const haeppchen = computed<Haeppchen[]>(() => {
  const st = schritt.value
  if (!(st.art === 'zeigen' || st.art === 'tabelle') || (st.art === 'zeigen' && st.blatt)) return []
  return st.haeppchen ?? st.unten.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9])/).map((text) => ({ text }))
})
const sichtbar = ref(1)
const saetze = computed(() => haeppchen.value.map((h) => h.text))
/** Der Text, der jetzt steht: ab dem letzten Satz mit «neu» bis zum aktuellen */
const sichtbarerText = computed(() => {
  const bis = Math.min(sichtbar.value, haeppchen.value.length)
  let von = 0
  for (let k = 0; k < bis; k++) if (haeppchen.value[k].neu) von = k
  return saetze.value.slice(von, bis)
})
const jetzt = computed(() => haeppchen.value[Math.min(sichtbar.value, haeppchen.value.length) - 1])
/** Wer von einem späteren Schritt zurückkommt, sieht den Schritt ganz */
let ganz = false
watch(
  () => `${aktuell.value.s.id}-${aktuell.value.nochmal ? 1 : 0}`,
  () => {
    sichtbar.value = ganz ? saetze.value.length : 1
    ganz = false
  },
  { immediate: true },
)
/* Wartezeit vor «Weiter»: Bei jedem neuen Satz zählt ein Countdown, etwa so lang wie die Bewegung im Bild (wie bei den Erklärungen).
   Ein Satz, den das Kind schon einmal gesehen hat, ist sofort frei. Die Lehrperson wartet nie. */
const mitteElement = ref<HTMLElement | null>(null)
const wartKey = computed(() => (zeigt.value && haeppchen.value.length ? `${aktuell.value.s.id}-${aktuell.value.nochmal ? 1 : 0}-${sichtbar.value}` : ''))
const gesehenSaetze = new Set<string>()
const wartDauer = ref(MIN_WARTEN)
const wartFortschritt = ref(1)
const wartFrei = computed(() => wartFortschritt.value >= 1)
const wartRest = computed(() => Math.max(1, Math.ceil((1 - wartFortschritt.value) * wartDauer.value)))
let wartRaf = 0
function bildDauerMessen(): number {
  const el = mitteElement.value
  if (!el || typeof el.getAnimations !== 'function') return MIN_WARTEN
  let ende = 0
  for (const a of el.getAnimations({ subtree: true })) {
    const t = a.effect?.getComputedTiming()
    if (t && Number.isFinite(t.endTime)) ende = Math.max(ende, Number(t.endTime))
  }
  return Math.min(MAX_WARTEN, Math.max(MIN_WARTEN, ende / 1000 + 0.3))
}
watch(
  wartKey,
  async (key) => {
    cancelAnimationFrame(wartRaf)
    if (!key || gesehenSaetze.has(key) || lehrpersonModus.value) {
      wartFortschritt.value = 1
      return
    }
    wartFortschritt.value = 0
    await nextTick()
    await new Promise((r) => setTimeout(r, 80))
    if (key !== wartKey.value) return
    wartDauer.value = bildDauerMessen()
    let zuletzt = 0
    let verstrichen = 0
    const schritt = (t: number) => {
      if (zuletzt) verstrichen += Math.min(t - zuletzt, 100)
      zuletzt = t
      wartFortschritt.value = Math.min(1, verstrichen / 1000 / wartDauer.value)
      if (wartFortschritt.value >= 1) gesehenSaetze.add(key)
      else wartRaf = requestAnimationFrame(schritt)
    }
    wartRaf = requestAnimationFrame(schritt)
  },
  { immediate: true },
)
onBeforeUnmount(() => cancelAnimationFrame(wartRaf))
/** Das Bild, das zum aktuellen Satz gehört: Hat ein Satz kein eigenes Bild, bleibt das Bild des Satzes davor stehen */
const jetztFolge = computed(() => {
  const aktuellK = Math.min(sichtbar.value, haeppchen.value.length) - 1
  for (let k = aktuellK; k >= 0; k--) {
    const h = haeppchen.value[k]
    if (!h.folge) continue
    const f: Partial<GrundlageFolge> = k === aktuellK && h.folgeRichtig && eingabeFertig.value ? { ...h.folge, ...h.folgeRichtig } : { ...h.folge }
    /* Die Figuren, die schon erschienen sind, bleiben stehen: «bis» kommt vom letzten Satz, der es gesetzt hat */
    if (f.bis === undefined) {
      for (let j = k - 1; j >= 0; j--) {
        const b = haeppchen.value[j].folge?.bis
        if (b !== undefined) {
          f.bis = b
          break
        }
      }
    }
    return f
  }
  return undefined
})
/* Fragen in der Erklärung: Das Kind gibt eine Zahl ein. Richtig oder zweiter Fehler: weiter. Erster Fehler: Tipp und nochmal. */
interface EingabeStand { versuche: number; ok: boolean; fertig: boolean; wert: string }
const eingaben = ref<Record<string, EingabeStand>>({})
const eingabeText = ref('')
/** Bei welchen Fragen in der Erklärung der Hinweis geöffnet ist */
const eingabeHinweis = ref<Record<string, boolean>>({})
const jetztEingabe = computed(() => jetzt.value?.eingabe)
const eingabeKey = computed(() => `${aktuell.value.s.id}-${aktuell.value.nochmal ? 1 : 0}-${sichtbar.value}`)
const eingabeStand = computed<EingabeStand | undefined>(() => eingaben.value[eingabeKey.value])
const eingabeFertig = computed(() => !jetztEingabe.value || !!eingabeStand.value?.fertig)
/** Solange die Frage offen ist, geht «Weiter» nicht (die Lehrperson darf überspringen) */
const eingabeOffen = computed(() => !!jetztEingabe.value && !eingabeFertig.value && !lehrpersonModus.value)
const eingabeRueck = computed(() => {
  const e = jetztEingabe.value
  const st = eingabeStand.value
  if (!e || !st) return null
  if (st.ok) return { ok: true, text: e.richtig }
  return { ok: false, text: st.fertig ? e.loesung : e.falsch }
})
/** Lehrperson: die richtige (oder eine falsche) Antwort sofort eingeben */
function lehrEingabe(richtig: boolean) {
  const e = jetztEingabe.value
  if (!e) return
  eingabeText.value = String(richtig ? e.soll : e.soll + 1)
  eingabePruefen()
}
function eingabePruefen() {
  const e = jetztEingabe.value
  const t = eingabeText.value.trim().replace(',', '.')
  if (!e || t === '' || Number.isNaN(Number(t)) || eingabeFertig.value) return
  const alt = eingaben.value[eingabeKey.value] ?? { versuche: 0, ok: false, fertig: false, wert: '' }
  const ok = Number(t) === e.soll
  const versuche = alt.versuche + 1
  eingaben.value = { ...eingaben.value, [eingabeKey.value]: { versuche, ok, fertig: ok || versuche >= 2, wert: eingabeText.value.trim() } }
  eingabeText.value = ''
}
/** Zeigt der Schritt noch nicht alle Sätze, kommt mit «Weiter» der nächste dazu */
const mehrText = computed(() => saetze.value.length > sichtbar.value)
</script>

<template>
  <section class="ga">
    <div class="ga__art">{{ art ?? 'Grundlagen' }}</div>
    <h2 class="ga__titel">{{ titel }}</h2>
    <div class="ga__punkte" aria-hidden="true">
      <span v-for="(_, k) in schritte" :key="k" class="ga__punkt" :class="{ 'ga__punkt--da': k + 1 < aktuell.nr, 'ga__punkt--jetzt': k + 1 === aktuell.nr }" />
    </div>
    <div class="ga__schritt">{{ schrittText }}</div>

    <div ref="mitteElement" class="ga__mitte">
      <p v-if="schritt.art === 'zeigen' || schritt.art === 'tabelle'" class="ga__oben">{{ schritt.oben }}</p>
      <h3 v-else class="ga__oben ga__oben--frage">{{ schritt.frage }}</h3>

      <p v-if="letzter && !bestanden && !mehrText" class="ga__rueck ga__rueck--falsch" role="status">Das hat noch nicht ganz geklappt: {{ anzahlGekonnt }} von {{ hauptAufgaben.length }} Fragen gekonnt. Du brauchst {{ noetigGekonnt }}. Übe die Fragen noch einmal, die noch nicht sassen.</p>

      <HoelzchenReihe v-if="folge" :folge="folge" />

      <HoelzchenTabelle v-if="schritt.art === 'tabelle'" :form="schritt.form" :zahlen="schritt.zahlen" :plus="schritt.plus" :name="schritt.name" :rechnung="schritt.rechnung" :mark="jetzt?.mark" />

      <ZusammenfassungBlatt v-if="schritt.art === 'zeigen' && schritt.blatt" :lernziel="schritt.blatt" />

      <template v-if="schritt.art === 'zeigen' || schritt.art === 'tabelle'">
        <p class="ga__unten"><span v-for="(t, k) in sichtbarerText" :key="`${sichtbar}-${k}`" class="ga__satz" :class="{ 'ga__satz--neu': k === sichtbarerText.length - 1 }"><span v-for="(z, j) in t.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9])/)" :key="j" class="ga__zeile">{{ z }}</span></span></p>
        <div v-if="jetztEingabe" class="ga__eingabe">
          <input class="ga__feld" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Antwort" :value="eingabeFertig ? (eingabeStand?.wert ?? '') : eingabeText" :disabled="eingabeFertig" @input="eingabeText = ($event.target as HTMLInputElement).value" @keydown.enter="eingabePruefen" />
          <span v-if="jetztEingabe.einheit" class="ga__einheit">{{ jetztEingabe.einheit }}</span>
          <button v-if="!eingabeFertig" type="button" class="ga__pruefen" :disabled="!eingabeText.trim()" @click="eingabePruefen">Prüfen</button>
        </div>
        <div v-if="lehrpersonModus && jetztEingabe && !eingabeFertig" class="ga__lehr" role="group" aria-label="Hilfen für die Lehrperson">
          <span class="ga__lehr-name">Lehrperson</span>
          <button type="button" class="ga__hinweisknopf" @click="lehrEingabe(true)">Richtige Antwort</button>
          <button type="button" class="ga__hinweisknopf" @click="lehrEingabe(false)">Falsche Antwort</button>
        </div>
        <button v-if="jetztEingabe && !eingabeFertig && !eingabeHinweis[eingabeKey]" type="button" class="ga__hinweisknopf" @click="eingabeHinweis = { ...eingabeHinweis, [eingabeKey]: true }">Hinweis</button>
        <p v-if="jetztEingabe && eingabeHinweis[eingabeKey]" class="ga__hinweis">{{ jetztEingabe.hinweis }}</p>
        <p v-if="eingabeRueck" class="ga__rueck" :class="eingabeRueck.ok ? 'ga__rueck--richtig' : 'ga__rueck--falsch'" role="status">{{ eingabeRueck.text }}</p>
      </template>

      <template v-else>
        <div v-if="schritt.art === 'frage'" class="ga__wahl" role="radiogroup" :aria-label="schritt.frage">
          <button
            v-for="(o, k) in schritt.optionen"
            :key="k"
            type="button"
            role="radio"
            :aria-checked="gewaehlt === k"
            class="ga__option"
            :class="[
              `ga__option--${BUCHSTABEN[k].toLowerCase()}`,
              geprueft ? { 'ga__option--richtig': o.richtig, 'ga__option--falsch': gewaehlt === k && !o.richtig, 'ga__option--blass': !o.richtig && gewaehlt !== k } : {},
            ]"
            :disabled="geprueft"
            @click="antworten(k)"
          >
            <span class="ga__buchstabe">{{ BUCHSTABEN[k] }}</span>
            <span>{{ o.text }}</span>
          </button>
        </div>

        <template v-else-if="schritt.art === 'legen'">
          <section class="ga__lege" aria-label="Dein Feld">
            <div class="ga__lege-kopf">{{ geprueft ? 'Deine Figur' : `Lege hier Figur ${schritt.ziel}` }}</div>
            <div class="ga__lege-bild"><HoelzchenRaster :form="schritt.folge.form" :m="schritt.felder ?? schritt.ziel" :gelegt="gelegt" :gesperrt="geprueft" :falsch="geprueft ? zuViel : undefined" @setzen="legeSetzen" /></div>
          </section>
          <p v-if="!geprueft" class="ga__tipp">Tippe auf einen Platz oder streiche darüber.<template v-if="!schritt.felder"> Hölzchen: <b>{{ anzahlGelegt }}</b></template></p>
        </template>

        <HoelzchenTabelle
          v-else-if="schritt.art === 'luecken'"
          :form="schritt.form"
          :zahlen="schritt.zahlen"
          :plus="schritt.plus"
          :rechnung="schritt.rechnung"
          :leer="schritt.leer"
          :werte="lueckenWerte"
          :geprueft="geprueft"
          :richtig="lueckenWerte.map((_, k) => lueckeStimmt(k))"
          @eingabe="lueckeSetzen"
          @pruefen="pruefen"
        />

        <div v-else-if="schritt.art === 'erfinde'" class="ga__erfinde">
          <p class="ga__unten">{{ schritt.variante === 'folge' ? 'Du bestimmst die Regel. Dann rechnest du weiter.' : 'Figur n besteht aus n Gruppen und einigen grauen Hölzchen.' }}</p>
          <div v-for="(g, gk) in [ERFINDE_WAHL[schritt.variante].a, ERFINDE_WAHL[schritt.variante].b]" :key="gk" class="ga__wahlzeile">
            <span class="ga__wahlname">{{ gk + 1 }}. {{ g.name }}</span>
            <span class="ga__zahlknoepfe" role="radiogroup" :aria-label="g.name">
              <button v-for="w in g.werte" :key="w" type="button" role="radio" :aria-checked="erfindeWahl[gk] === w" class="ga__zahlknopf" :class="{ 'ga__zahlknopf--an': erfindeWahl[gk] === w }" :disabled="geprueft" @click="erfindeSetzen(gk, String(w))">{{ g.vor }}{{ w }}</button>
            </span>
          </div>
          <template v-if="erfindeText">
            <p class="ga__erfindetext">{{ erfindeText }}</p>
            <div v-for="(k, kk) in erfindeFragen(schritt.variante)" :key="k" class="ga__eingabe">
              <span class="ga__einheit">{{ schritt.variante === 'folge' ? `Zahl bei Figur ${k}:` : `Hölzchen bei Figur ${k}:` }}</span>
              <input class="ga__feld" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Figur ${k}`" :value="erfindeAntworten[kk]" :disabled="geprueft" :class="{ 'ga__feld--richtig': geprueft && erfindeStimmt(kk), 'ga__feld--falsch': geprueft && !erfindeStimmt(kk) }" @input="erfindeSetzen(2 + kk, ($event.target as HTMLInputElement).value)" @keydown.enter="pruefen" />
            </div>
          </template>
        </div>

        <div v-else class="ga__eingabe">
          <input class="ga__feld" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Antwort" :value="text" :disabled="geprueft" @input="textSetzen(($event.target as HTMLInputElement).value)" @keydown.enter="pruefen" />
        </div>

        <div v-if="lehrpersonModus && !geprueft" class="ga__lehr" role="group" aria-label="Hilfen für die Lehrperson">
          <span class="ga__lehr-name">Lehrperson</span>
          <button type="button" class="ga__hinweisknopf" @click="lehrLoesen(true)">Richtige Antwort</button>
          <button type="button" class="ga__hinweisknopf" @click="lehrLoesen(false)">Falsche Antwort</button>
        </div>
        <button v-if="schritt.art !== 'frage' && !geprueft" type="button" class="ga__pruefen" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
        <button v-if="!geprueft && hinweis < 2" type="button" class="ga__hinweisknopf" @click="hinweisOeffnen">{{ hinweis === 0 ? 'Hinweis' : 'Noch ein Hinweis' }}</button>
        <p v-for="h in hinweis" :key="h" class="ga__hinweis">{{ schritt.hinweise[h - 1] }}</p>
        <p v-if="rueck" class="ga__rueck" :class="rueck.ok ? 'ga__rueck--richtig' : 'ga__rueck--falsch'" role="status">{{ rueck.text }}</p>
      </template>
    </div>
  </section>

  <footer class="ga__unten-leiste">
    <button v-if="chatAktiv" type="button" class="ga__zweit" @click="fragen('Lernen · '+lektion+'\n'+titel+' · '+schrittText,'.ga')">Lehrperson fragen</button>
    <button type="button" class="ga__zweit" @click="zurueck">Zurück</button>
    <button type="button" class="ga__weiter" :disabled="eingabeOffen || (!kannWeiter && !mehrText) || !wartFrei" :aria-label="wartFrei ? undefined : `Weiter, noch ${wartRest} Sekunden`" @click="weiter">{{ letzter && !mehrText ? (bestanden ? 'Zur Übersicht' : 'Nochmal üben') : 'Weiter' }}<span v-if="!wartFrei" class="ga__warten" aria-hidden="true">{{ wartRest }}</span></button>
  </footer>
</template>

<style scoped>
.ga { display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; min-height: 640px; padding: 28px 32px; border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
.ga__art { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--k1, var(--aufg-fach)); }
.ga__titel { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-text-leise); }
.ga__lehr { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; padding: 8px 12px; border-radius: 12px; border: 2px dashed var(--aufg-gold-rand); }
.ga__lehr-name { font-weight: 700; color: var(--aufg-gold-text); }
.ga__punkte { display: flex; gap: 8px; }
.ga__punkt { flex: 1; height: 8px; border-radius: 4px; background: var(--aufg-chip-flaeche); }
.ga__punkt--da { background: var(--farbe-akzent-dunkel); }
.ga__punkt--jetzt { background: var(--aufg-chip-akzent); }
.ga__schritt { font-size: 16px; font-weight: 700; color: var(--aufg-text-klein); }
/* Alles genau in der Mitte, Fenster immer gleich hoch */
.ga__mitte { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; text-align: center; }
.ga__oben { margin: 0; max-width: 780px; font-size: 32px; font-weight: 700; line-height: 1.2; text-wrap: balance; color: var(--aufg-frage-text); }
.ga__oben--frage { font-size: 30px; }
.ga__unten { margin: 0; max-width: 780px; font-size: 24px; font-weight: 500; line-height: 1.3; text-wrap: balance; color: var(--aufg-text-leise); }
/* Der neue Satz blendet kurz ein */
.ga__satz, .ga__zeile { display: block; }
.ga__einheit { font-size: 20px; font-weight: 600; color: var(--aufg-text-leise); }
.ga__satz--neu { animation: ga-satz-ein 0.4s ease-out; }
@keyframes ga-satz-ein { from { opacity: 0; } }
.ga__wahl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; width: 100%; max-width: 560px; margin: 0 auto; }
/* Bei 3 oder 5 Antworten steht die letzte in der Mitte, so breit wie eine andere */
.ga__wahl > :last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; width: calc(50% - 8px); }
.ga__option {
  --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); --bu: var(--aufg-antwort-a-buchstabe);
  display: flex; align-items: center; justify-content: center; gap: 14px; height: 72px; box-sizing: border-box; padding: 0 16px; border: 0; border-radius: 12px;
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--a1) 40%, var(--a2)) 0 57%, var(--a2) 57.2%); box-shadow: 0 4px 0 var(--kante); color: var(--aufg-frage-text);
  font-family: inherit; font-size: 30px; font-weight: 700; white-space: nowrap; cursor: pointer; transition: transform 0.12s ease, filter 0.12s ease, opacity 0.15s ease;
}
.ga__option--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.ga__option--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.ga__option--d { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); --bu: var(--aufg-antwort-d-buchstabe); }
.ga__option--e { --a1: var(--aufg-antwort-e-1); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); --bu: var(--aufg-antwort-e-buchstabe); color: var(--aufg-knopf-text); }
.ga__option:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.05); }
.ga__option:disabled { cursor: default; }
.ga__buchstabe { flex: none; width: 40px; height: 40px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; background: var(--aufg-buchstabe-flaeche); color: var(--bu); }
.ga__option--richtig { outline: 5px solid var(--aufg-richtig-ring); outline-offset: 3px; }
.ga__option--falsch { outline: 5px solid var(--aufg-falsch-ring); outline-offset: 3px; }
.ga__option--blass { opacity: 0.6; }
.ga__lege { display: flex; flex-direction: column; align-items: center; gap: 8px; width: min(520px, 100%); padding: 10px 14px 14px; box-sizing: border-box; border-radius: 16px; background: var(--aufg-faerbe-leer); }
.ga__lege-kopf { font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.ga__lege-bild { width: 100%; }
.ga__tipp { margin: 0; font-size: 18px !important; color: var(--aufg-text-klein); }
.ga__eingabe { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 14px; }
.ga__feld { width: 160px; height: 72px; box-sizing: border-box; padding: 0 16px; line-height: 1; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font-family: inherit; font-size: 38px; font-weight: 700; text-align: center; }
.ga__erfinde { display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100%; }
.ga__wahlzeile { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.ga__wahlname { font-size: 20px; font-weight: 600; color: var(--aufg-text-leise); }
.ga__zahlknoepfe { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.ga__zahlknopf { min-width: 56px; height: 52px; padding: 0 14px; border-radius: 12px; border: 0; background: var(--knopf-kopf-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 24px; font-weight: 700; cursor: pointer; box-shadow: var(--knopf-kopf-schatten); }
.ga__zahlknopf--an { border-color: var(--farbe-akzent); background: var(--aufg-chip-akzent); color: var(--aufg-frage-text); }
.ga__zahlknopf:disabled { cursor: default; }
.ga__erfindetext { margin: 4px 0 0; font-size: 24px; font-weight: 700; color: var(--aufg-gold-text); }
.ga__feld--richtig { border-color: var(--farbe-akzent); }
.ga__feld--falsch { border-color: var(--aufg-gold-rand); }
.ga__feld:focus { outline: none; border-color: var(--farbe-akzent); }
.ga__feld:disabled { opacity: 1; -webkit-text-fill-color: var(--aufg-frage-text); }
.ga__pruefen { display: inline-flex; align-items: center; justify-content: center; min-width: 200px; height: 56px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-family: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
.ga__pruefen:disabled { opacity: 0.4; cursor: default; }
/* Eine richtige Tabelle: Linien zwischen allen Feldern, Kopfzeile und Beschriftung links */
.ga__kopfzeile td { background: rgba(255, 255, 255, 0.08); }
.ga__bildzeile td { padding: 14px 8px; }
.ga__bildzeile td > :deep(svg) { display: block; margin: 0 auto; }
.ga__zahl { color: var(--aufg-chip-akzent); }
.ga__hinweisknopf { display: inline-flex; align-items: center; justify-content: center; height: 48px; padding: 0 22px; border-radius: 12px; border: 0; background: var(--knopf-kopf-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 18px; font-weight: 700; cursor: pointer; box-shadow: var(--knopf-kopf-schatten); }
.ga__hinweisknopf:hover { filter: brightness(1.15); }
.ga__hinweis, .ga__rueck { margin: 0; max-width: 700px; padding: 12px 18px; border-radius: 12px; font-size: 21px; font-weight: 600; line-height: 1.3; text-wrap: balance; }
.ga__hinweis { background: var(--aufg-hinweis-karte); border: 2px solid var(--aufg-hinweis-rand); color: var(--aufg-hinweis-etikett); }
.ga__rueck--richtig { background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-richtig-2); color: var(--aufg-frage-text); }
.ga__rueck--falsch { background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-falsch-2); color: var(--aufg-frage-text); }
.ga__unten-leiste { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
.ga__weiter { display: inline-flex; align-items: center; justify-content: center; min-width: 260px; height: 66px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-family: inherit; font-size: 22px; font-weight: 700; cursor: pointer; }
.ga__warten { margin-left: 12px; display: inline-grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; border: 3px solid currentColor; font-size: 18px; }
.ga__weiter:disabled { opacity: 0.4; cursor: default; }
.ga__weiter:hover:not(:disabled) { filter: brightness(1.04); }
.ga__zweit { display: inline-flex; align-items: center; justify-content: center; min-width: 200px; height: 66px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--knopf-kopf-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 20px; font-weight: 700; cursor: pointer; box-shadow: var(--knopf-kopf-schatten); }
.ga__zweit:hover { filter: brightness(1.15); }
@media (max-width: 760px) {
  .ga { padding: 20px 16px; min-height: 0; }
  .ga__oben { font-size: 24px; }
  .ga__oben--frage { font-size: 22px; }
  .ga__unten { font-size: 19px; }
  .ga__wahl { grid-template-columns: 1fr; }
  .ga__wahl > :last-child:nth-child(odd) { width: 100%; }
  .ga__weiter, .ga__zweit { width: 100%; min-width: 0; }
}
</style>
