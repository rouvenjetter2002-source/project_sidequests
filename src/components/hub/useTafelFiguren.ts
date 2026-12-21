import { computed, ref, shallowRef, type Ref } from 'vue'
import {
  TAFEL_FORMEN, TAFEL_GRENZE, TAFEL_KARO, TAFEL_KOORD, TAFEL_BREITE, TAFEL_HOEHE, TEILE_MAX,
  amRaster, figurVerschieben, freierPunktname, gueltigeFigur, naechsterPunkt, neueId, punktzahl, trifftFigur,
  type TafelDicke, type TafelFarbe, type TafelFigur, type TafelForm, type TafelHintergrund, type TafelPunkt, type TafelTeil,
} from '../../api'

export type TafelWerkzeug = 'hand' | 'stift' | 'marker' | 'text' | 'radierer' | 'auswahl' | 'figur'

const anleitung: Record<TafelForm, string[]> = {
  punkt: ['Setze einen Punkt.'],
  strecke: ['Setze den Startpunkt.', 'Setze den Endpunkt.'],
  gerade: ['Setze den ersten Punkt.', 'Setze den zweiten Punkt.'],
  dreieck: ['Setze die erste Ecke.', 'Setze die zweite Ecke.', 'Setze die dritte Ecke.'],
  kreis: ['Setze den Mittelpunkt.', 'Setze einen Punkt auf dem Kreis.'],
}

export function useTafelFiguren(
  teile: Ref<TafelTeil[]>, werkzeug: Ref<TafelWerkzeug>, hintergrund: Ref<TafelHintergrund>,
  farbe: Ref<TafelFarbe>, dicke: Ref<TafelDicke>, sicht: Readonly<Ref<{ s: number }>>,
  aendern: (neu: TafelTeil[]) => void,
) {
  const offen = ref(false)
  const form = ref<TafelForm>('dreieck')
  const einrasten = ref(true)
  const gesetzt = ref<TafelPunkt[]>([])
  const maus = ref<TafelPunkt | null>(null)
  const auswahl = ref('')
  const fehler = ref('')
  const verschoben = shallowRef<TafelTeil[] | null>(null)
  const figuren = computed(() => (verschoben.value ?? teile.value).filter((t): t is TafelFigur => t.art === 'figur'))
  const gewaehlt = computed(() => figuren.value.find(f => f.id === auswahl.value))
  const punkte = computed(() => figuren.value.flatMap(f => f.punkte))
  const raster = computed(() => hintergrund.value === 'koordinaten' ? TAFEL_KOORD : hintergrund.value === 'karo' ? TAFEL_KARO : 0)
  const schritt = computed(() => einrasten.value ? raster.value : 0)
  const aktiv = computed(() => werkzeug.value === 'figur' || werkzeug.value === 'auswahl')

  function zuruecksetzen() {
    offen.value = false
    fehler.value = ''
    gesetzt.value = []
    maus.value = null
    auswahl.value = ''
    verschoben.value = null
  }

  function beginnen(f: TafelForm) {
    zuruecksetzen()
    werkzeug.value = 'figur'
    form.value = f
  }

  function abbrechen() {
    zuruecksetzen()
    werkzeug.value = 'auswahl'
  }

  function punktBei(x: number, y: number, radius: number) {
    const ort = { x: amRaster(x, schritt.value), y: amRaster(y, schritt.value) }
    // Bei kleinem Zoom darf der Fangbereich keinen benachbarten Rasterpunkt erfassen.
    const fang = schritt.value ? Math.min(radius, schritt.value / 2) : radius
    const vorhanden = naechsterPunkt(punkte.value, { x, y }, fang) ?? naechsterPunkt(punkte.value, ort, 0)
    return vorhanden ?? { ...ort, name: freierPunktname([...punkte.value, ...gesetzt.value]) }
  }

  function setzen(x: number, y: number, radius: number) {
    const p = punktBei(x, y, radius)
    const bisher = gesetzt.value
    if (teile.value.length >= TEILE_MAX) {
      fehler.value = 'Das Blatt ist voll. Öffne ein neues Blatt.'
      return
    }
    if (bisher.some(q => q.x === p.x && q.y === p.y)) {
      fehler.value = 'Wähle einen anderen Punkt.'
      return
    }
    if (form.value === 'punkt' && punkte.value.some(q => q.name === p.name)) {
      fehler.value = 'Hier liegt bereits ein Punkt.'
      return
    }
    const neu = [...bisher, p]
    fehler.value = ''
    maus.value = null
    if (neu.length < punktzahl(form.value)) {
      gesetzt.value = neu
      return
    }
    if (!gueltigeFigur(form.value, neu)) {
      fehler.value = 'Setze die dritte Ecke ausserhalb der Geraden.'
      return
    }
    const id = neueId()
    aendern([...teile.value, { art: 'figur', form: form.value, punkte: neu, farbe: farbe.value, dicke: dicke.value, id }])
    abbrechen()
    auswahl.value = id
  }

  function vorschauBei(x: number, y: number) {
    if (werkzeug.value === 'figur') maus.value = punktBei(x, y, 10 / sicht.value.s)
  }

  const entwurf = computed(() => {
    if (werkzeug.value !== 'figur') return null
    const p = maus.value
    const v = gesetzt.value
    const ecken = p && !v.some(q => q.x === p.x && q.y === p.y) ? [...v, p] : v
    if (!ecken.length) return null
    return { art: 'figur', form: form.value, punkte: ecken, farbe: farbe.value, dicke: dicke.value, id: '' } as const
  })

  function waehlen(x: number, y: number, radius: number) {
    const ort = { x, y }
    const liste = [...figuren.value].reverse()
    const punkt = naechsterPunkt(punkte.value, ort, schritt.value ? Math.min(radius, schritt.value / 2) : radius)
    const figur = punkt
      ? liste.find(f => f.punkte.some(p => p.name === punkt.name))
      : liste.find(f => trifftFigur(f, ort, radius)) ?? liste.find(f => trifftFigur(f, ort, 0, true))
    auswahl.value = figur?.id ?? ''
    if (!figur) return null
    const namen = new Set(punkt ? [punkt.name] : figur.punkte.map(p => p.name))
    return (nx: number, ny: number) => {
      const dx = punkt ? amRaster(punkt.x + nx - x, schritt.value) - punkt.x : amRaster(nx - x, schritt.value)
      const dy = punkt ? amRaster(punkt.y + ny - y, schritt.value) - punkt.y : amRaster(ny - y, schritt.value)
      const neu = figurVerschieben(teile.value, namen, dx, dy, TAFEL_GRENZE)
      if (neu) verschoben.value = neu
    }
  }

  function ablegen() {
    if (verschoben.value && verschoben.value !== teile.value) aendern(verschoben.value)
    verschoben.value = null
  }

  function loeschen() {
    if (gewaehlt.value) aendern(teile.value.filter(t => t.id !== auswahl.value))
    zuruecksetzen()
  }

  function punktZurueck() {
    gesetzt.value = gesetzt.value.slice(0, -1)
    fehler.value = ''
    maus.value = null
  }

  const hinweis = computed(() => {
    if (fehler.value) return fehler.value
    if (werkzeug.value === 'figur') return anleitung[form.value][gesetzt.value.length]
    const f = gewaehlt.value
    if (!f) return ''
    if (hintergrund.value === 'koordinaten') {
      return f.punkte.map(p => `${p.name} (${(p.x - TAFEL_BREITE / 2) / TAFEL_KOORD}|${(TAFEL_HOEHE / 2 - p.y) / TAFEL_KOORD})`).join(' · ')
    }
    return TAFEL_FORMEN[f.form] + ' ' + f.punkte.map(p => p.name).join('')
  })

  return {
    offen, form, einrasten, raster, gesetzt, maus, aktiv, figuren, auswahl, gewaehlt, verschoben, entwurf, hinweis,
    zuruecksetzen, beginnen, abbrechen, setzen, vorschauBei, waehlen, ablegen, loeschen, punktZurueck,
  }
}
