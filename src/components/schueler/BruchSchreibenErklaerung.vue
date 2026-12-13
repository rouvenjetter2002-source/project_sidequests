<script setup lang="ts">
/* Erklärung zum Mitmachen für «Bruch schreiben».
   Das Kind tippt die Teile an und zählt, setzt Zähler und Nenner selbst ein und löst zum Schluss eine Mini-Frage.
   «Weiter» geht erst, wenn die Aufgabe auf der Karte gelöst ist: Wer die Anweisung nicht liest, kommt nicht weiter. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { zelle } from '../../api'
import type { ErklaerungsBruchSchreiben } from '../../api'

const props = defineProps<{ daten: ErklaerungsBruchSchreiben; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const R = 86
const punkt = (w: number) => `${(100 + R * Math.sin(w)).toFixed(2)} ${(100 - R * Math.cos(w)).toFixed(2)}`

/** 0 = alle Teile zählen, 1 = gefärbte zählen, 2 = Bruch zusammensetzen, 3 = Mini-Frage */
const schritt = ref(0)
const ANZAHL = 4

/* Das Bild der aktuellen Karte: in den Karten 1 bis 3 das Bild der Aufgabe, in der Mini-Frage ein neues */
const bild = computed(() => (schritt.value === 3 ? props.daten.frage : props.daten))
const stuecke = computed(() => {
  const { form, n, k } = bild.value
  return Array.from({ length: n }, (_, i) => {
    const a0 = (2 * Math.PI * i) / n
    const a1 = (2 * Math.PI * (i + 1)) / n
    const mitte = (a0 + a1) / 2
    const z = form === 'kreis' ? null : zelle(form, n, i)
    return {
      d: z ? `M${z.x} ${z.y} h${z.breite} v${z.hoehe} h${-z.breite} Z` : `M100 100 L${punkt(a0)} A${R} ${R} 0 0 1 ${punkt(a1)} Z`,
      x: z ? z.x + z.breite / 2 : 100 + 56 * Math.sin(mitte),
      y: z ? z.y + z.hoehe / 2 + 8 : 100 - 56 * Math.cos(mitte) + 8,
      gefaerbt: i < k,
    }
  })
})
const zahlGroesse = computed(() => (bild.value.form === 'kreis' ? 24 : Math.min(24, zelle(bild.value.form, bild.value.n, 0).breite * 0.62)))
const formName = computed(() => ({ kreis: 'Kreis', streifen: 'Streifen', rechteck: 'Rechteck' })[bild.value.form])

/* ---------- Karte 1: alle Teile antippen ---------- */
const gezaehlt = ref<number[]>([])
/* ---------- Karte 2: gefärbte Teile antippen ---------- */
const gefaerbtGezaehlt = ref<number[]>([])
const falschTipp = ref<number | null>(null)
const meldung = ref('')
/* ---------- Karte 3: Karten in den Bruch legen ---------- */
const gewaehlt = ref<'z' | 'n' | null>(null)
const platziert = ref<{ z: boolean; n: boolean }>({ z: false, n: false })
const wackelPlatz = ref<'z' | 'n' | null>(null)
/* ---------- Karte 4: Mini-Frage ---------- */
const eingabeZ = ref('')
const eingabeN = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const hilfe = ref<'alle' | 'gefaerbt' | null>(null)
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')

const alleGezaehlt = computed(() => gezaehlt.value.length >= props.daten.n)
const alleGefaerbt = computed(() => gefaerbtGezaehlt.value.length >= props.daten.k)
const bruchFertig = computed(() => platziert.value.z && platziert.value.n)

const geschafft = computed(() => !!props.ohneSperre || [alleGezaehlt.value, alleGefaerbt.value, bruchFertig.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  'Tippe zuerst alle Teile an.',
  'Tippe zuerst alle gefärbten Teile an.',
  'Lege zuerst beide Karten in den Bruch.',
  'Schreibe zuerst den Bruch und tippe auf «Prüfen».',
][schritt.value])

/* Konfetti: ein Funkenregen, der bei jedem Erfolg neu startet */
const funken = ref<{ id: number; x: number; y: number; r: number; c: number; g: number }[]>([])
let funkenNr = 0
function feiern(menge = 16) {
  const neu = Array.from({ length: menge }, (_, i) => {
    const w = (Math.PI * 2 * i) / menge + Math.random() * 0.4
    const weite = 70 + Math.random() * 70
    return { id: ++funkenNr, x: Math.round(Math.cos(w) * weite), y: Math.round(Math.sin(w) * weite - 20), r: Math.round(Math.random() * 360), c: i % 4, g: 6 + Math.round(Math.random() * 6) }
  })
  funken.value = neu
}

function stueckTippen(i: number) {
  meldung.value = ''
  if (schritt.value === 0) {
    if (gezaehlt.value.includes(i)) return
    gezaehlt.value = [...gezaehlt.value, i]
    if (alleGezaehlt.value) feiern()
  } else if (schritt.value === 1) {
    if (!stuecke.value[i].gefaerbt) {
      falschTipp.value = i
      meldung.value = 'Dieses Teil ist nicht gefärbt.'
      window.setTimeout(() => { if (falschTipp.value === i) falschTipp.value = null }, 500)
      return
    }
    if (gefaerbtGezaehlt.value.includes(i)) return
    gefaerbtGezaehlt.value = [...gefaerbtGezaehlt.value, i]
    if (alleGefaerbt.value) feiern()
  }
}
function stueckTaste(e: KeyboardEvent, i: number) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    stueckTippen(i)
  }
}

function karteWaehlen(art: 'z' | 'n') {
  if (platziert.value[art]) return
  meldung.value = ''
  gewaehlt.value = gewaehlt.value === art ? null : art
}
function platzTippen(platz: 'z' | 'n') {
  if (platziert.value[platz]) return
  if (!gewaehlt.value) {
    meldung.value = 'Tippe zuerst eine Karte an oder ziehe sie in den Bruch.'
    return
  }
  legen(gewaehlt.value, platz)
}
/** Eine Karte auf einen Platz im Bruch legen (angetippt oder gezogen) */
function legen(art: 'z' | 'n', platz: 'z' | 'n') {
  if (platziert.value[platz] || platziert.value[art]) return
  if (art === platz) {
    platziert.value = { ...platziert.value, [platz]: true }
    gewaehlt.value = null
    meldung.value = ''
    if (bruchFertig.value) feiern(22)
    else feiern(8)
  } else {
    wackelPlatz.value = platz
    meldung.value = platz === 'z' ? 'Oben steht der Zähler: die gefärbten Teile.' : 'Unten steht der Nenner: alle Teile.'
    window.setTimeout(() => { wackelPlatz.value = null }, 500)
  }
}

/* ---------- Karten ziehen (Maus und Finger) ---------- */
const zug = ref<{ art: 'z' | 'n'; x: number; y: number; bewegt: boolean; startX: number; startY: number } | null>(null)
const ueberPlatz = ref<'z' | 'n' | null>(null)
let gerade = false
function platzUnter(x: number, y: number): 'z' | 'n' | null {
  const el = document.elementFromPoint(x, y)?.closest('[data-platz]')
  const p = el?.getAttribute('data-platz')
  return p === 'z' || p === 'n' ? p : null
}
function zugStart(e: PointerEvent, art: 'z' | 'n') {
  if (platziert.value[art] || (e.pointerType === 'mouse' && e.button !== 0)) return
  /* Ein altes, hängen gebliebenes Ziehen zuerst beenden */
  if (zug.value) zugAufraeumen()
  zug.value = { art, x: e.clientX, y: e.clientY, bewegt: false, startX: e.clientX, startY: e.clientY }
  /* Der Finger oder die Maus bleibt an der Karte, auch wenn er sie verlässt */
  const el = e.currentTarget as HTMLElement | null
  try { el?.setPointerCapture?.(e.pointerId) } catch { /* nicht schlimm */ }
  window.addEventListener('pointermove', zugBewegt)
  window.addEventListener('pointerup', zugEnde)
  window.addEventListener('pointercancel', zugAbbruch)
  window.addEventListener('blur', zugAbbruch)
  window.addEventListener('contextmenu', zugAbbruch)
  document.addEventListener('visibilitychange', zugAbbruch)
}
function zugBewegt(e: PointerEvent) {
  const z = zug.value
  if (!z) return
  /* Die Maustaste wurde schon losgelassen, das Loslassen kam aber nicht an */
  if (e.pointerType === 'mouse' && e.buttons === 0) {
    zugEnde(e)
    return
  }
  z.x = e.clientX
  z.y = e.clientY
  if (!z.bewegt && Math.hypot(z.x - z.startX, z.y - z.startY) > 8) {
    z.bewegt = true
    gewaehlt.value = null
    meldung.value = ''
  }
  ueberPlatz.value = z.bewegt ? platzUnter(z.x, z.y) : null
}
function zugAufraeumen() {
  window.removeEventListener('pointermove', zugBewegt)
  window.removeEventListener('pointerup', zugEnde)
  window.removeEventListener('pointercancel', zugAbbruch)
  window.removeEventListener('blur', zugAbbruch)
  window.removeEventListener('contextmenu', zugAbbruch)
  document.removeEventListener('visibilitychange', zugAbbruch)
  zug.value = null
  ueberPlatz.value = null
}
function zugEnde(e: PointerEvent) {
  const z = zug.value
  if (!z) return
  const ziel = z.bewegt ? platzUnter(e.clientX, e.clientY) : null
  if (z.bewegt) {
    gerade = true
    window.setTimeout(() => { gerade = false }, 50)
    if (ziel) legen(z.art, ziel)
    else meldung.value = 'Ziehe die Karte auf einen Platz im Bruch.'
  }
  zugAufraeumen()
}
function zugAbbruch() { zugAufraeumen() }
function karteKlick(art: 'z' | 'n') {
  if (gerade) return
  karteWaehlen(art)
}
onBeforeUnmount(zugAufraeumen)

function zurueck() {
  if (schritt.value === 0) return
  funken.value = []
  meldung.value = ''
  gewaehlt.value = null
  schritt.value -= 1
}

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
const eingabeLeer = computed(() => eingabeZ.value === '' || eingabeN.value === '')
const rueckmeldung = ref('')
function pruefen() {
  if (ergebnis.value !== 'offen') return
  if (eingabeLeer.value) {
    rueckmeldung.value = 'Schreibe oben und unten eine Zahl.'
    return
  }
  const z = Number(eingabeZ.value)
  const n = Number(eingabeN.value)
  const { k: kk, n: nn } = props.daten.frage
  hilfe.value = null
  if (z === kk && n === nn) {
    ergebnis.value = 'richtig'
    rueckmeldung.value = ''
    feiern(26)
    return
  }
  versuche.value += 1
  if (versuche.value >= 2) {
    ergebnis.value = 'loesung'
    rueckmeldung.value = ''
    /* Die richtigen Zahlen stehen jetzt in den Feldern */
    eingabeZ.value = String(kk)
    eingabeN.value = String(nn)
    return
  }
  if (z === nn && n === kk) rueckmeldung.value = 'Fast! Der Zähler steht oben, der Nenner unten.'
  else if (n === nn) { rueckmeldung.value = 'Der Nenner stimmt. Zähle die gefärbten Teile noch einmal.'; hilfe.value = 'gefaerbt' }
  else if (z === kk) { rueckmeldung.value = 'Der Zähler stimmt. Zähle alle Teile, nicht nur die gefärbten.'; hilfe.value = 'alle' }
  else if (z * nn === n * kk) rueckmeldung.value = 'Fast! Der Nenner (alle Teile) steht unten, der Zähler (gefärbte Teile) oben.'
  else { rueckmeldung.value = 'Zähle alle Teile: Das ist der Nenner.'; hilfe.value = 'alle' }
}

const weiterVersteckt = ref(false)
function weiter() {
  if (!geschafft.value) return
  if (schritt.value === ANZAHL - 1) {
    emit('fertig')
    return
  }
  weiterVersteckt.value = true
  funken.value = []
  meldung.value = ''
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
}

const FUNKEN_FARBEN = ['var(--aufg-antwort-b-1)', 'var(--aufg-antwort-a-1)', 'var(--aufg-antwort-e-1)', 'var(--aufg-antwort-d-1)']

/* Welche Zahl steht in einem Teil? */
function zahlIn(i: number): number | null {
  if (schritt.value === 0) return gezaehlt.value.includes(i) ? gezaehlt.value.indexOf(i) + 1 : null
  if (schritt.value === 1) return gefaerbtGezaehlt.value.includes(i) ? gefaerbtGezaehlt.value.indexOf(i) + 1 : null
  if (schritt.value === 3 && ergebnis.value !== 'offen') return i + 1
  return null
}
function stueckKlasse(i: number) {
  const s = schritt.value
  const g = stuecke.value[i].gefaerbt
  return {
    'stueck--gefaerbt': g,
    'stueck--zaehl': s === 0 && gezaehlt.value.includes(i),
    'stueck--zaehl-g': s === 1 && gefaerbtGezaehlt.value.includes(i),
    'stueck--blass': s === 1 && !g && alleGefaerbt.value,
    'stueck--falsch': falschTipp.value === i,
    'stueck--tippbar': (s === 0 && !gezaehlt.value.includes(i)) || (s === 1 && !gefaerbtGezaehlt.value.includes(i)),
    'stueck--leuchte-g': (s === 2 && platziert.value.z && g) || (s === 3 && hilfe.value === 'gefaerbt' && g),
    'stueck--leuchte-a': (s === 2 && platziert.value.n) || (s === 3 && hilfe.value === 'alle'),
    'stueck--ruhe': s >= 2,
  }
}

/* Was im Bruch rechts steht */
const bruchOben = computed(() => {
  if (schritt.value === 0) return null
  if (schritt.value === 1) return alleGefaerbt.value ? props.daten.k : null
  if (schritt.value === 2) return platziert.value.z ? props.daten.k : null
  return null
})
const bruchUnten = computed(() => {
  if (schritt.value === 0) return alleGezaehlt.value ? props.daten.n : null
  if (schritt.value === 1) return props.daten.n
  if (schritt.value === 2) return platziert.value.n ? props.daten.n : null
  return null
})
const aufgabeFrage = computed(() => props.daten.frage)
</script>

<template>
  <div class="bs">
    <div class="bs__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt + 1} von ${ANZAHL}`">
        <li v-for="i in ANZAHL" :key="i" class="punkt" :class="{ 'punkt--jetzt': i - 1 === schritt, 'punkt--da': i - 1 < schritt }" />
      </ol>
    </div>

    <div :key="schritt" class="bs__karte" :class="{ 'bs__karte--weg': weiterVersteckt }" aria-live="polite">
      <!-- Überschrift und Anweisung -->
      <div class="bs__text">
        <div class="bs__titel"><span class="nr">{{ schritt + 1 }}</span>
          <template v-if="schritt === 0">Wie viele Teile hat das Bild?</template>
          <template v-else-if="schritt === 1">Wie viele Teile sind gefärbt?</template>
          <template v-else-if="schritt === 2">Der ganze Bruch</template>
          <template v-else>Jetzt du!</template>
        </div>
        <p v-if="schritt === 0 && !alleGezaehlt" class="bs__satz">Tippe jedes Teil an und zähle mit.</p>
        <p v-else-if="schritt === 0" class="bs__satz bs__satz--rein">Das Bild hat <b class="n">{{ daten.n }} Teile</b>. Das ist der <b class="n">Nenner</b>: Er zählt alle Teile.</p>
        <p v-else-if="schritt === 1 && !alleGefaerbt" class="bs__satz">Tippe nur die gefärbten Teile an.</p>
        <p v-else-if="schritt === 1" class="bs__satz bs__satz--rein"><b class="z">{{ daten.k }} {{ daten.k === 1 ? 'Teil ist' : 'Teile sind' }}</b> gefärbt. Das ist der <b class="z">Zähler</b>: Er zählt die gefärbten Teile.</p>
        <p v-else-if="schritt === 2 && !bruchFertig" class="bs__satz">Wohin gehört was? Tippe eine Karte an und dann ihren Platz im Bruch.</p>
        <p v-else-if="schritt === 2" class="bs__satz bs__satz--rein">Oben der <b class="z">Zähler</b> (gefärbt), unten der <b class="n">Nenner</b> (alle). So schreibst du {{ daten.k }}/{{ daten.n }}.</p>
        <p v-else-if="schritt === 3 && ergebnis === 'offen'" class="bs__satz">Schreibe den Bruch, der gefärbt ist.</p>
        <p v-else-if="ergebnis === 'richtig'" class="bs__satz bs__satz--rein bs__satz--ok"><b>Richtig!</b> Der Zähler {{ aufgabeFrage.k }} zählt die gefärbten Teile, der Nenner {{ aufgabeFrage.n }} alle Teile: {{ aufgabeFrage.k }}/{{ aufgabeFrage.n }}.</p>
        <p v-else class="bs__satz bs__satz--rein bs__satz--loesung">Das Bild hat <b class="n">{{ aufgabeFrage.n }} Teile</b>: Das ist der Nenner. <b class="z">{{ aufgabeFrage.k }} davon</b> sind gefärbt: Das ist der Zähler. Richtig ist <b>{{ aufgabeFrage.k }}/{{ aufgabeFrage.n }}</b>.</p>
        <div class="bs__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="bs__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 3 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="bs__meldung bs__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <!-- Bild und Bruch -->
      <div class="bs__buehne">
        <div class="bs__bildfeld">
          <svg class="bs__bild" viewBox="0 0 200 200" role="group" :aria-label="`${formName} mit ${bild.n} gleich grossen Teilen, ${bild.k} davon gefärbt`">
            <g v-for="(s, i) in stuecke" :key="i" class="stueck" :class="stueckKlasse(i)" :style="{ '--i': i }" :role="schritt < 2 ? 'button' : undefined" :tabindex="schritt < 2 && stueckKlasse(i)['stueck--tippbar'] ? 0 : undefined" :aria-label="schritt < 2 ? `Teil ${i + 1} antippen` : undefined" @click="stueckTippen(i)" @keydown="stueckTaste($event, i)">
              <path :d="s.d" class="stueck__form" />
              <text v-if="zahlIn(i) !== null" class="stueck__zahl" :x="s.x" :y="s.y" text-anchor="middle" :style="{ fontSize: `${zahlGroesse}px` }">{{ zahlIn(i) }}</text>
            </g>
          </svg>
          <div v-if="schritt <= 1" class="zaehler" aria-hidden="true">
            <span :key="schritt === 0 ? gezaehlt.length : gefaerbtGezaehlt.length" class="zaehler__zahl">{{ schritt === 0 ? gezaehlt.length : gefaerbtGezaehlt.length }}</span>
          </div>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <!-- Karten 1 bis 3: der Bruch entsteht -->
        <div v-if="schritt <= 2" class="bruch">
          <button type="button" data-platz="z" class="feld feld--oben" :class="{ 'feld--darueber': ueberPlatz === 'z', 'feld--voll': bruchOben !== null, 'feld--wackel': wackelPlatz === 'z', 'feld--ziel': schritt === 2 && gewaehlt && !platziert.z }" :disabled="schritt !== 2 || platziert.z" aria-label="Zähler, oben im Bruch" @click="platzTippen('z')">
            <span v-if="bruchOben !== null" :key="`o${bruchOben}`" class="feld__zahl feld__zahl--z">{{ bruchOben }}</span>
            <span v-else class="feld__leer">?</span>
          </button>
          <span class="strich" />
          <button type="button" data-platz="n" class="feld feld--unten" :class="{ 'feld--darueber': ueberPlatz === 'n', 'feld--voll': bruchUnten !== null, 'feld--matt': schritt === 1, 'feld--wackel': wackelPlatz === 'n', 'feld--ziel': schritt === 2 && gewaehlt && !platziert.n }" :disabled="schritt !== 2 || platziert.n" aria-label="Nenner, unten im Bruch" @click="platzTippen('n')">
            <span v-if="bruchUnten !== null" :key="`u${bruchUnten}`" class="feld__zahl feld__zahl--n">{{ bruchUnten }}</span>
            <span v-else class="feld__leer">?</span>
          </button>
          <span class="etikett etikett--oben" :class="{ 'etikett--aus': !((schritt === 1 && alleGefaerbt) || (schritt === 2 && platziert.z)) }">Zähler</span>
          <span class="etikett etikett--unten" :class="{ 'etikett--matt': schritt === 1, 'etikett--aus': !((schritt === 0 && alleGezaehlt) || schritt === 1 || (schritt === 2 && platziert.n)) }">Nenner</span>
        </div>

        <!-- Karte 4: Eingabe -->
        <div v-else class="bruch bruch--eingabe">
          <input v-model="eingabeZ" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Zähler" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeZ = ziffern(eingabeZ)" @keydown.enter.prevent="pruefen" />
          <span class="strich" />
          <input v-model="eingabeN" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Nenner" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeN = ziffern(eingabeN)" @keydown.enter.prevent="pruefen" />
          <button v-if="!zeigeLoesung" type="button" class="pruefen" @click="pruefen">Prüfen</button>
        </div>

        <!-- Karte 3: Die zwei Karten zum Einsetzen -->
        <div v-if="schritt === 2" class="karten" :class="{ 'karten--zu': bruchFertig }">
          <button type="button" class="kk kk--z" :class="{ 'kk--an': gewaehlt === 'z', 'kk--weg': platziert.z, 'kk--zieht': zug?.art === 'z' && zug.bewegt }" :disabled="platziert.z" @pointerdown="zugStart($event, 'z')" @click="karteKlick('z')"><span class="kk__wort">Zähler</span><span class="kk__text">gefärbte Teile</span></button>
          <button type="button" class="kk kk--n" :class="{ 'kk--an': gewaehlt === 'n', 'kk--weg': platziert.n, 'kk--zieht': zug?.art === 'n' && zug.bewegt }" :disabled="platziert.n" @pointerdown="zugStart($event, 'n')" @click="karteKlick('n')"><span class="kk__wort">Nenner</span><span class="kk__text">alle Teile</span></button>
        </div>
      </div>
    </div>

    <!-- Die Karte, die gerade gezogen wird -->
    <Teleport to="body">
      <div v-if="zug && zug.bewegt" class="kk kk--geist" :class="zug.art === 'z' ? 'kk--z' : 'kk--n'" :style="{ left: `${zug.x}px`, top: `${zug.y}px` }" aria-hidden="true">
        <span class="kk__wort">{{ zug.art === 'z' ? 'Zähler' : 'Nenner' }}</span><span class="kk__text">{{ zug.art === 'z' ? 'gefärbte Teile' : 'alle Teile' }}</span>
      </div>
    </Teleport>

    <div class="bs__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="bs__sperre">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ schritt === ANZAHL - 1 ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.bs { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.bs__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.bs h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.bs__karte { display: flex; flex-direction: column; gap: 6px; min-height: 480px; padding: 6px 0; animation: karte-rein 0.35s ease-out; }
.bs__karte--weg { opacity: 0; }
.bs__text { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); min-height: 170px; }
.bs__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 800; animation: nr-pop 0.5s ease-out; }
.bs__satz { margin: 0; font-size: 25px; font-weight: 600; line-height: 1.3; text-wrap: balance; }
.bs__satz--rein { animation: satz-rein 0.45s ease-out; }
.bs__satz--ok { color: var(--aufg-richtig); }
.bs__satz b.z { color: var(--aufg-antwort-b-1); }
.bs__satz b.n { color: var(--aufg-antwort-a-1); }
.bs__melde { min-height: 46px; display: flex; align-items: flex-start; justify-content: center; }
.bs__meldung { margin: 0; font-size: 20px; font-weight: 600; color: var(--aufg-antwort-e-1); animation: satz-rein 0.3s ease-out; }
.bs__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.bs__buehne { display: flex; align-items: center; justify-content: center; gap: 36px; flex-wrap: wrap; flex: 1; position: relative; }
.bs__bildfeld { --bf: 250px; position: relative; flex: none; width: var(--bf); height: var(--bf); margin-inline: calc(var(--bf) * -0.07); }
.bs__bild { width: 100%; height: 100%; overflow: visible; }
@media (min-width: 900px) { .bs__bildfeld { --bf: 290px; } }

.stueck__form { fill: rgba(255, 255, 255, 0.94); stroke: var(--aufg-knopf-text); stroke-width: 4.5; stroke-linejoin: round; transition: fill 0.25s, stroke 0.25s, opacity 0.3s, filter 0.3s; }
.stueck--gefaerbt .stueck__form { fill: var(--aufg-bild-orange); }
.stueck--tippbar { cursor: pointer; outline: none; }
.stueck--tippbar:hover .stueck__form, .stueck--tippbar:focus-visible .stueck__form { filter: brightness(1.12) drop-shadow(0 0 5px var(--aufg-antwort-a-1)); stroke: var(--aufg-antwort-a-2); }
.stueck--zaehl .stueck__form { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); animation: stueck-pop 0.4s ease-out; }
.stueck--zaehl-g .stueck__form { fill: var(--aufg-antwort-b-1); stroke: var(--aufg-antwort-b-kante); filter: drop-shadow(0 0 7px var(--aufg-faerbe-glanz)); animation: stueck-pop 0.4s ease-out; }
.stueck--blass .stueck__form { opacity: 0.3; }
.stueck--falsch { animation: wackeln 0.45s ease-in-out; }
.stueck--falsch .stueck__form { fill: var(--aufg-falsch-hinter); stroke: var(--aufg-falsch); }
.stueck--leuchte-g .stueck__form { filter: drop-shadow(0 0 8px var(--aufg-faerbe-glanz)); animation: leuchten 1.4s ease-in-out infinite; }
.stueck--leuchte-a .stueck__form { stroke: var(--aufg-antwort-a-1); stroke-width: 6; animation: leuchten-rand 1.4s ease-in-out infinite; animation-delay: calc(var(--i) * 0.07s); }
.stueck__zahl { font-weight: 800; fill: var(--aufg-knopf-text); pointer-events: none; transform-box: fill-box; transform-origin: center; animation: zahl-pop 0.4s ease-out; }
.stueck--zaehl-g .stueck__zahl, .stueck--zaehl .stueck__zahl { fill: var(--aufg-knopf-text); }
.stueck--ruhe { pointer-events: none; }

.zaehler { position: absolute; top: -8px; right: -8px; width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); box-shadow: 0 3px 0 var(--aufg-gold-kante); font-size: 28px; font-weight: 800; }
.zaehler__zahl { display: block; animation: zahl-pop 0.35s ease-out; }

/* Funkenregen bei Erfolg */
.funken { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.funke { position: absolute; left: 0; top: 0; width: var(--g); height: var(--g); border-radius: 30%; opacity: 0; animation: funke 0.9s cubic-bezier(0.15, 0.7, 0.3, 1) both; }

/* Der Bruch */
.bruch { position: relative; display: grid; grid-template-columns: auto; align-items: center; justify-items: center; row-gap: 6px; }
.bruch--eingabe { grid-template-columns: auto; }
.feld { grid-column: 1; min-width: 96px; height: 78px; display: grid; place-items: center; border-radius: 14px; border: 3px dashed var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 56px; font-weight: 800; padding: 0; cursor: default; transition: border-color 0.2s, background 0.2s, transform 0.2s; }
.feld:disabled { opacity: 1; }
.feld--voll { border-style: solid; border-color: transparent; background: transparent; }
.feld--matt { opacity: 0.45; }
.feld--ziel { cursor: pointer; border-color: var(--aufg-antwort-e-1); animation: ziel-puls 1s ease-in-out infinite; }
.feld--ziel:hover { background: var(--aufg-faerbe-hover); }
.feld--wackel { animation: wackeln 0.45s ease-in-out; border-color: var(--aufg-falsch); }
.feld__leer { color: var(--aufg-gold-text); opacity: 0.5; }
.feld__zahl { display: block; animation: zahl-gross 0.55s cubic-bezier(0.2, 1.4, 0.4, 1); }
.feld__zahl--z { color: var(--aufg-antwort-b-1); }
.feld__zahl--n { color: var(--aufg-antwort-a-1); }
.strich { grid-column: 1; width: 100%; height: 6px; border-radius: 4px; background: var(--aufg-frage-text); }
.feld--oben, .etikett--oben { grid-row: 1; }
.strich { grid-row: 2; }
.feld--unten, .etikett--unten { grid-row: 3; }
.etikett { position: absolute; left: 100%; margin-left: 18px; height: 78px; display: flex; align-items: center; white-space: nowrap; font-size: 24px; font-weight: 700; animation: satz-rein 0.4s ease-out; }
.etikett--oben { top: 0; }
.etikett--unten { bottom: 0; }
.etikett--oben { color: var(--aufg-antwort-b-1); }
.etikett--unten { color: var(--aufg-antwort-a-1); }
.etikett--matt { opacity: 0.45; }
.etikett--aus { visibility: hidden; }

.bruch--eingabe .eingabe { grid-column: 1; width: 96px; height: 78px; box-sizing: border-box; text-align: center; font: inherit; font-size: 48px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; }
.bruch--eingabe .eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.bruch--eingabe .eingabe--ok { border-color: var(--aufg-richtig-rand); background: var(--aufg-richtig-hinter); }
.bruch--eingabe .eingabe--loesung { border-color: var(--aufg-antwort-e-1); animation: zahl-gross 0.6s cubic-bezier(0.2, 1.4, 0.4, 1); }
.bruch--eingabe .eingabe:disabled { opacity: 1; }
.bruch--eingabe .eingabe:first-of-type { grid-row: 1; }
.bruch--eingabe .strich { grid-row: 2; }
.bruch--eingabe .eingabe:nth-of-type(2) { grid-row: 3; }
.pruefen { grid-column: 1; grid-row: 4; margin-top: 10px; height: 56px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

/* Die zwei Karten zum Einsetzen */
.karten { display: flex; flex-direction: column; gap: 12px; }
.kk { min-width: 200px; min-height: 58px; display: grid; place-items: center; text-align: center; padding: 10px 22px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); transition: transform 0.2s, opacity 0.3s, box-shadow 0.2s; animation: karte-hoch 0.5s ease-out both; }
.kk--z { background: linear-gradient(180deg, var(--aufg-antwort-b-1), var(--aufg-antwort-b-2)); box-shadow: 0 4px 0 var(--aufg-antwort-b-kante); }
.kk--n { background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); animation-delay: 0.1s; }
.kk--an { transform: translateY(-5px) scale(1.06); box-shadow: 0 0 0 4px var(--aufg-antwort-e-1), 0 8px 0 rgba(0, 0, 0, 0.25); }
.kk { touch-action: none; user-select: none; -webkit-user-select: none; }
.kk--zieht { opacity: 0.35; }
.kk--geist { position: fixed; z-index: 3000; margin: 0; transform: translate(-50%, -50%) scale(1.08) rotate(-3deg); pointer-events: none; animation: none; box-shadow: 0 14px 22px -8px rgba(0, 0, 0, 0.6), 0 0 0 4px var(--aufg-antwort-e-1); }
.feld--darueber { border-color: var(--aufg-antwort-e-1); background: var(--aufg-faerbe-hover); box-shadow: 0 0 0 6px var(--aufg-faerbe-hover); }
.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.kk__wort { display: block; font-size: 24px; font-weight: 800; line-height: 1.1; }
.kk__text { display: block; font-size: 16px; font-weight: 600; opacity: 0.85; }
/* Platz neben dem Bruch für die Beschriftung, die nach dem Einsetzen erscheint */
@media (min-width: 761px) {
  .karten { margin-left: 90px; max-width: 320px; transition: max-width 0.6s ease 0.5s, margin-left 0.6s ease 0.5s, opacity 0.4s ease 0.5s; }
  /* Sind beide Karten eingesetzt, rückt der Bruch mit dem Bild sanft in die Mitte */
  .karten--zu { max-width: 0; margin-left: -36px; opacity: 0; overflow: hidden; }
}
@media (max-width: 760px) { .karten--zu { display: none; } }
.kk--weg { opacity: 0; transform: scale(0.6); pointer-events: none; }

/* Fuss: Weiter-Knopf */
.bs__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.bs__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.8; transition: background 0.25s, color 0.25s, opacity 0.25s; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes stueck-pop { 0% { opacity: 0.6; } 100% { opacity: 1; } }
@keyframes zahl-pop { 0% { opacity: 0; transform: scale(0.2); } 65% { opacity: 1; transform: scale(1.35); } 100% { transform: scale(1); } }
@keyframes zahl-gross { 0% { opacity: 0; transform: scale(0.2) rotate(-12deg); } 100% { opacity: 1; transform: scale(1) rotate(0); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@keyframes leuchten { 0%, 100% { filter: drop-shadow(0 0 3px var(--aufg-faerbe-glanz)); } 50% { filter: drop-shadow(0 0 12px var(--aufg-faerbe-glanz)) brightness(1.15); } }
@keyframes leuchten-rand { 0%, 100% { stroke-opacity: 0.5; } 50% { stroke-opacity: 1; } }
@keyframes ziel-puls { 0%, 100% { box-shadow: 0 0 0 0 transparent; } 50% { box-shadow: 0 0 0 7px var(--aufg-faerbe-hover); } }
@keyframes karte-hoch { from { opacity: 0; transform: translateY(16px); } }
@keyframes funke { 0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); } 100% { opacity: 0; transform: translate(var(--x), calc(var(--y) + 50px)) rotate(var(--r)) scale(0.4); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .bs__karte, .nr, .bs__satz--rein, .bs__meldung, .stueck--zaehl .stueck__form, .stueck--zaehl-g .stueck__form, .stueck--falsch, .stueck--leuchte-g .stueck__form, .stueck--leuchte-a .stueck__form, .stueck__zahl, .zaehler__zahl, .funke, .feld__zahl, .feld--ziel, .feld--wackel, .kk, .eingabe--loesung, .weiter--frei, .etikett { animation: none; }
  .funke { display: none; }
}

@media (max-width: 760px) {
  .bs h3 { font-size: 24px; }
  .bs__titel { font-size: 22px; }
  .bs__satz { font-size: 21px; }
  .bs__karte { min-height: 0; }
  .bs__text { min-height: 0; }
  .bs__melde { min-height: 40px; }
  .bs__buehne { flex-direction: column; gap: 14px; }
  .bs__bildfeld { --bf: 210px; }
  .feld, .bruch--eingabe .eingabe { min-width: 80px; width: 80px; height: 66px; font-size: 44px; }
  .etikett { font-size: 19px; height: 66px; margin-left: 12px; }
  .kk { min-width: 0; width: 100%; font-size: 20px; }
  .karten { width: 100%; flex-direction: row; }
  .kk { flex: 1; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .bs__fuss { flex-wrap: wrap; justify-content: stretch; }
  .bs__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
