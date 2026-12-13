<script setup lang="ts">
/* Erklärung zum Mitmachen für «Term entwickeln» (Lernziel tv-3-2), im gleichen Stil wie «Wie viele Hölzchen?» in Level 1.
   Karte 1: Das Kind springt mit «+z» von Figur 1 bis Figur 3. Es sieht: Bei jeder Figur kommen gleich viele dazu. Der Term beginnt mit «zn».
   Karte 2: Das Kind springt mit «−z» von Figur 1 zurück zu Figur 0. Figur 0 ist der Rest, der immer bleibt. Der Term wird «zn+Rest».
   Karte 3 («Jetzt du!»): andere Folge. Das Kind tippt den Term. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung.
   «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ErklaerungsTermEntwickelnMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'
import { bereinigeTermFeld, leseTerm, termStimmt } from '../../api/termEingabe'
import HoelzchenFigur from './HoelzchenFigur.vue'
import { useHuepfen } from './huepfen'

const props = defineProps<{ daten: ErklaerungsTermEntwickelnMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const H = (f: HoelzchenForm, m: number) => hoelzchenAnzahl(f, m)
const form = computed(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const z = computed(() => hoelzchenZuwachs(form.value))
const rest = computed(() => H(form.value, 0))
const richtigerTerm = computed(() => `${z.value}n${rest.value > 0 ? `+${rest.value}` : ''}`)

/** Karte 1: Figur 1, 2, 3. Karten 2 und 3: Figur 0 (der Rest), 1, 2 */
const figurNr = (i: number) => (schritt.value === 0 ? 1 + i : i)
const striche = 3
const SPR = 190
const SY = 240
const x = (i: number) => 260 - ((striche - 1) * SPR) / 2 + i * SPR
const HOEHE = 80
const bogenVon = (a: number, b: number) => `M ${x(a)} ${SY - 8} Q ${(x(a) + x(b)) / 2} ${SY - HOEHE} ${x(b)} ${SY - 9}`
const bogen = (i: number) => bogenVon(i, i + 1)

/* Zustand je Karte */
const spruenge = ref([0, 0, 0])
const erreicht = computed(() => spruenge.value[schritt.value])
const rueckSprung = ref(false) // Karten 2 und 3: der Sprung zurück zu Figur 0 ist gemacht
const zaehlwert = ref(0) // Zahl unter Figur 0 zählt herunter
const zeigeA = ref(false)
const zeigeB = ref(false)
const eingabe = ref('')
const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }[]>([
  { fehler: 0, fertig: 'offen', meldung: '' },
  { fehler: 0, fertig: 'offen', meldung: '' },
  { fehler: 0, fertig: 'offen', meldung: '' },
])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const punktPos = ref<{ x: number; y: number } | null>(null)

const wertAm = (i: number) => H(form.value, figurNr(i))
const { lauf, busy, hupf, abbrechen } = useHuepfen({
  wert: wertAm,
  z,
  erreicht,
  setErreicht: (n) => { spruenge.value[schritt.value] = n },
})
let alive = true
onBeforeUnmount(() => { alive = false; abbrechen() })
watch(schritt, () => {
  abbrechen()
  rueckSprung.value = false
  zaehlwert.value = 0
  punktPos.value = null
  laeuft.value = false
  eingabe.value = ''
  zeigeA.value = schritt.value === 1 || (schritt.value === 0 && erreicht.value >= 2)
  zeigeB.value = false
  /* Karte schon gelöst (zum Beispiel nach «Zurück»): Endzustand sofort zeigen, ohne Animation */
  if (schritt.value > 0 && stand.value.fertig !== 'offen') {
    rueckSprung.value = true
    zaehlwert.value = rest.value
    zeigeA.value = true
    zeigeB.value = true
    if (schritt.value === 2) eingabe.value = richtigerTerm.value
  }
})
watch(erreicht, (n) => { if (schritt.value === 0 && n >= 2) zeigeA.value = true })

const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
async function huepfeRueck(von: number, nach: number, ms: number, mein: number) {
  const x0 = x(von), x1 = x(nach), cx = (x0 + x1) / 2
  const y0 = SY - 8, y1 = SY - 9, cy = SY - HOEHE
  const t0 = performance.now()
  await new Promise<void>((fertig) => {
    const f = (jetzt: number) => {
      if (!alive || schritt.value !== mein) return fertig()
      const p = Math.min(1, (jetzt - t0) / ms)
      const t = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      const u = 1 - t
      punktPos.value = { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 }
      if (p < 1) requestAnimationFrame(f)
      else fertig()
    }
    requestAnimationFrame(f)
  })
}
/** Karte 2 und 3: zurück von Figur 1 zu Figur 0. Die Zahl zählt herunter, danach wächst der Term. */
async function zurueckSpringen() {
  const mein = schritt.value
  if (laeuft.value || rueckSprung.value) return
  laeuft.value = true
  zaehlwert.value = H(form.value, 1)
  await huepfeRueck(1, 0, 900, mein)
  if (!alive || schritt.value !== mein) return
  punktPos.value = null
  rueckSprung.value = true
  await warte(400)
  while (alive && schritt.value === mein && zaehlwert.value > rest.value) {
    zaehlwert.value -= 1
    await warte(300)
  }
  if (!alive || schritt.value !== mein) return
  await warte(300)
  zeigeA.value = true
  await warte(500)
  zeigeB.value = true
  await warte(700)
  laeuft.value = false
  if (schritt.value === 1) stands.value[1].fertig = 'richtig'
}

/** Tippt das Kind während eines Sprungs, merkt sich die Karte den nächsten Sprung (kein «toter» Knopf) */
let wartend = 0
async function springen() {
  const mein = schritt.value
  if (mein !== 0) return
  if (erreicht.value + (busy.value ? 1 : 0) + wartend >= 2) return
  wartend += 1
  while (wartend > 0 && alive && schritt.value === mein) {
    if (busy.value) {
      await new Promise((r) => setTimeout(r, 80))
      continue
    }
    if (erreicht.value >= 2) break
    wartend -= 1
    await hupf()
  }
  wartend = 0
}

/* Karte 3: Term eintippen */
function tippen(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = bereinigeTermFeld(el.value)
  eingabe.value = el.value
}
function pruefen() {
  const s = stand.value
  if (schritt.value !== 2 || s.fertig !== 'offen' || eingabe.value === '' || laeuft.value) return
  if (termStimmt(eingabe.value, richtigerTerm.value)) {
    s.fertig = 'richtig'
    s.meldung = ''
    zurueckSpringen()
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    eingabe.value = richtigerTerm.value
    s.fertig = 'loesung'
    s.meldung = ''
    zurueckSpringen()
    return
  }
  const g = leseTerm(eingabe.value)
  const h1 = H(form.value, 1)
  s.meldung = !g
    ? 'Schreibe zuerst die Zahl vor dem n. Dann kommt + und die Zahl dahinter.'
    : g.a !== z.value
      ? `Die Zahl vor dem n zählt, wie viele Hölzchen bei jeder Figur dazukommen. Das sind ${z.value}.`
      : `Dein Term ergibt für Figur 1 den Wert ${g.a + g.b}. Figur 1 hat ${h1} Hölzchen.`
}

const geloest = computed(() => {
  if (schritt.value === 0) return erreicht.value >= 2 && !busy.value
  return stand.value.fertig !== 'offen' && !laeuft.value
})
const geschafft = computed(() => !!props.ohneSperre || geloest.value)

/* Figuren und Zahlen */
const boxB = computed(() => Math.min(540, (typeof window !== 'undefined' ? window.innerWidth : 700) - 64))
const nr = (i: number) => Math.max(1, figurNr(i))
const figurBreiten = computed(() => {
  const m = Array.from({ length: striche }, (_, i) => hoelzchenMasse(form.value, nr(i)))
  const b = m.map((v) => v.b * 64 + 36)
  const h = m.map((v) => v.h * 64 + 36)
  const zellB = boxB.value * (SPR / 520) * 0.98
  const zellH = boxB.value * (330 / 520) * 0.40
  const sk = Math.min(...b.map((v, i) => Math.min(zellB / v, zellH / h[i])))
  return b.map((v) => Math.round(v * sk))
})
const luftOben = computed(() => {
  const m = Array.from({ length: striche }, (_, i) => hoelzchenMasse(form.value, nr(i)))
  const hoehen = m.map((v, i) => (figurBreiten.value[i] * (v.h * 64 + 36)) / (v.b * 64 + 36))
  const breite = Math.min(620, (typeof window !== 'undefined' ? window.innerWidth : 700) - 64)
  const feld = breite * (330 / 520) * 0.40
  return Math.max(0, Math.round(feld - Math.max(...hoehen) - 14))
})
const figurSichtbar = (i: number) => {
  if (schritt.value === 0) return i <= erreicht.value || (lauf.value?.idx === i && lauf.value.phase === 2)
  return i > 0
}
const zahlText = (i: number): string | null => {
  if (schritt.value === 0) {
    if (lauf.value?.idx === i && lauf.value.phase === 2) return String(lauf.value.zahl)
    return i <= erreicht.value ? String(wertAm(i)) : null
  }
  if (i === 0) return laeuft.value || rueckSprung.value ? String(zaehlwert.value) : null
  return String(wertAm(i))
}
const bogenAn = (i: number) => (schritt.value === 0 ? i <= erreicht.value + (lauf.value ? 1 : 0) : false)
const punkt = computed(() => {
  if (schritt.value !== 0) return punktPos.value
  const l = lauf.value
  if (!l || l.phase !== 1) return null
  const x0 = x(l.idx - 1), x1 = x(l.idx), cx = (x0 + x1) / 2
  const y0 = SY - 8, y1 = SY - 9, cy = SY - HOEHE
  const u = 1 - l.t
  return { x: u * u * x0 + 2 * u * l.t * cx + l.t * l.t * x1, y: u * u * y0 + 2 * u * l.t * cy + l.t * l.t * y1 }
})

const titel = computed(() => (['Was kommt dazu?', 'Was bleibt?', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const f = form.value
  if (schritt.value === 0) {
    if (erreicht.value === 0) return `Figur 1 hat ${H(f, 1)} Hölzchen. Springe bis Figur 3.`
    if (erreicht.value === 1) return `Figur 2 hat ${H(f, 2)} Hölzchen. Springe weiter bis Figur 3.`
    return `Bei jeder Figur kommen ${z.value} Hölzchen dazu.\nDas schreiben wir als ${z.value}n.`
  }
  if (schritt.value === 1) {
    if (!rueckSprung.value) return `Figur 1 hat ${H(f, 1)} Hölzchen. Springe zurück zu Figur 0.`
    if (!zeigeB.value) return `Figur 0 hat ${rest.value} ${rest.value === 1 ? 'Hölzchen' : 'Hölzchen'}.`
    return `Diese ${rest.value} ${rest.value === 1 ? 'Hölzchen bleibt' : 'Hölzchen bleiben'} bei jeder Figur.\nDer Term heisst ${richtigerTerm.value}.`
  }
  if (stand.value.fertig === 'offen') return `Figur 1 hat ${H(f, 1)} Hölzchen, Figur 2 hat ${H(f, 2)}. Schreibe den Term für Figur n.`
  if (!zeigeB.value) return `Bei jeder Figur kommen ${z.value} dazu. Figur 0 hat ${rest.value}.`
  return `Der Term heisst ${richtigerTerm.value}.\nEr passt für jede Figur.`
})
const aufforderung = computed(() => (schritt.value === 0 ? `Tippe auf «+${z.value}».` : schritt.value === 1 ? `Tippe auf «−${z.value}».` : 'Tippe den Term ein und dann auf «Prüfen».'))
const gruen = computed(() => geloest.value)
const fehlerText = computed(() => (schritt.value === 2 && stand.value.fertig === 'offen' ? stand.value.meldung : ''))

const weiterVersteckt = ref(false)
function zurueck() {
  if (schritt.value > 0) schritt.value -= 1
}
const sperreRuft = ref(false)
function weiter() {
  if (!geschafft.value) {
    /* Gesperrter Knopf: der Hinweis daneben zeigt, was noch zu tun ist */
    sperreRuft.value = false
    nextTick(() => { sperreRuft.value = true; setTimeout(() => { sperreRuft.value = false }, 900) })
    return
  }
  if (letzte.value) {
    emit('fertig')
    return
  }
  weiterVersteckt.value = true
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
}
</script>

<template>
  <div class="er">
    <div class="er__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt + 1} von ${ANZAHL}`">
        <li v-for="i in ANZAHL" :key="i" class="punkt" :class="{ 'punkt--jetzt': i - 1 === schritt, 'punkt--da': i - 1 < schritt }" />
      </ol>
    </div>

    <div :key="schritt" class="er__karte" :class="{ 'er__karte--weg': weiterVersteckt }" aria-live="polite">
      <div class="er__text">
        <div class="er__titel"><span class="nr">{{ schritt + 1 }}</span>{{ titel }}</div>
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': gruen }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + stand.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="strahlfeld">
          <div class="strahlbox" :style="{ marginTop: `-${luftOben}px` }">
            <svg class="strahl" viewBox="0 0 520 330" role="img" aria-hidden="true">
              <defs>
                <marker id="te-pfeil" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" class="pfeil" /></marker>
              </defs>
              <line x1="20" x2="500" :y1="SY" :y2="SY" class="achse" />
              <g v-for="i in striche - 1" :key="`${schritt}-b${i}`">
                <g v-if="bogenAn(i)">
                  <path :d="bogen(i - 1)" class="bogen" pathLength="1" :stroke-dashoffset="lauf && lauf.idx === i ? 1 - lauf.t : undefined" :marker-end="(lauf && lauf.idx === i && lauf.phase === 1) ? undefined : 'url(#te-pfeil)'" fill="none" />
                  <g v-if="i <= erreicht || (lauf && lauf.idx === i && lauf.pille)" class="pille">
                    <rect :x="(x(i - 1) + x(i)) / 2 - 34" :y="SY - 94" width="68" height="38" rx="12" class="pille__form" />
                    <text :x="(x(i - 1) + x(i)) / 2" :y="SY - 66" class="pille__zahl" text-anchor="middle">+{{ z }}</text>
                  </g>
                </g>
              </g>
              <g v-if="rueckSprung && schritt > 0">
                <path :d="bogenVon(1, 0)" class="bogen" pathLength="1" marker-end="url(#te-pfeil)" fill="none" />
                <g class="pille">
                  <rect :x="(x(0) + x(1)) / 2 - 34" :y="SY - 94" width="68" height="38" rx="12" class="pille__form" />
                  <text :x="(x(0) + x(1)) / 2" :y="SY - 66" class="pille__zahl" text-anchor="middle">−{{ z }}</text>
                </g>
              </g>
              <g v-if="punkt">
                <circle :cx="punkt.x" :cy="punkt.y" r="15" class="hopser__ring" />
                <circle :cx="punkt.x" :cy="punkt.y" r="10" class="hopser" />
              </g>
              <circle v-if="schritt === 0 && lauf && lauf.phase === 2 && lauf.sticks < 1" :key="`ring${lauf.idx}`" :cx="x(lauf.idx)" :cy="SY" r="12" class="landung" />
              <g v-for="(_, i) in striche" :key="`${schritt}-t${i}`">
                <line :x1="x(i)" :x2="x(i)" :y1="SY - 11" :y2="SY + 11" class="strich" />
                <g v-if="zahlText(i) !== null" :transform="`translate(${x(i)} ${SY + 46})`"><text :key="zahlText(i)!" x="0" y="0" class="ende ende--zahl" text-anchor="middle">{{ zahlText(i) }}</text></g>
                <text v-else-if="(schritt === 0 && i > 0) || (schritt > 0 && i === 0)" :x="x(i)" :y="SY + 46" class="ende ende--frage" text-anchor="middle">?</text>
                <text :x="x(i)" :y="SY + 80" class="s__figur" text-anchor="middle">Figur {{ figurNr(i) }}</text>
              </g>
            </svg>
            <div v-for="(_, i) in striche" :key="`${schritt}-f${i}`" class="strahl__figur" :style="{ left: `${(x(i) / 520) * 100}%`, width: `${(SPR / 520) * 92}%` }">
              <HoelzchenFigur v-if="figurSichtbar(i)" class="fig-rein" :form="form" :figur="nr(i)" :breite="figurBreiten[i]" :neu-fig="schritt === 0 && i > 0 ? figurNr(i) : undefined" :neu-sichtbar="schritt === 0 && lauf && lauf.idx === i ? lauf.sticks : undefined" :animiert="schritt === 0 && i > 0" />
            </div>
            <div v-if="schritt > 0 && !rueckSprung" class="fragebox" :style="{ left: `${(x(0) / 520) * 100}%`, top: '2%', width: '18%', height: '30%' }">
              ?
            </div>
          </div>
          <div class="termband" aria-live="polite">
            <span v-if="zeigeA" :key="`a${schritt}`" class="tb">{{ z }}n</span>
            <span v-if="zeigeB && rest > 0" :key="`b${schritt}`" class="tb tb--b">+{{ rest }}</span>
          </div>
          <div class="aktion">
            <button v-if="schritt === 0" type="button" class="pruefen sprung" :disabled="erreicht >= 2" @click="springen">+{{ z }}</button>
            <button v-else-if="schritt === 1" type="button" class="pruefen sprung" :disabled="laeuft || rueckSprung" @click="zurueckSpringen">−{{ z }}</button>
            <div v-else-if="stand.fertig === 'offen'" class="feldzeile">
              <input class="eingabe eingabe--term" :class="{ 'eingabe--falsch': stand.fehler > 0 }" type="text" inputmode="text" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" :value="eingabe" aria-label="Term für Figur n" @input="tippen" @keydown.enter.prevent="pruefen" />
              <button type="button" class="pruefen" :disabled="eingabe === ''" @click="pruefen">Prüfen</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="er__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="er__sperre" :class="{ 'er__sperre--ruft': sperreRuft }">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :aria-disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ letzte ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.er { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.er__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.er h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.er__karte { display: flex; flex-direction: column; gap: 8px; padding: 4px 0; animation: karte-rein 0.35s ease-out; }
.er__karte--weg { opacity: 0; }
.er__text { width: 100%; min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); }
.er__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 17px; font-weight: 800; animation: nr-pop 0.4s ease-out; }
.er__satz { margin: 0; min-height: 68px; font-size: 24px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; white-space: pre-line; overflow-wrap: anywhere; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__melde { min-height: 0; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 540px; }
.strahlfeld { width: min(680px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.strahlbox { position: relative; width: min(620px, 100%); aspect-ratio: 520 / 330; }
.strahl { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.strahl__figur { position: absolute; top: 0; height: 40%; translate: -50% 0; display: flex; align-items: flex-end; justify-content: center; }
.fig-rein { animation: fig-rein 0.4s ease-out both; }
.hopser { fill: var(--aufg-antwort-a-1); stroke: #fff; stroke-width: 3; filter: drop-shadow(0 3px 3px rgba(0, 0, 0, 0.5)); }
.hopser__ring { fill: var(--aufg-faerbe-hover); }
.landung { fill: none; stroke: var(--aufg-antwort-a-1); stroke-width: 5; transform-box: fill-box; transform-origin: center; animation: landung 0.7s ease-out both; }
.ende--zahl { transform-origin: 0 0; animation: zahl-pop 0.3s ease-out; }
.achse { stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; }
.strich { stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.bogen { stroke: var(--aufg-antwort-a-1); stroke-width: 5; stroke-linecap: round; stroke-dasharray: 1 1; }
.pfeil { fill: var(--aufg-antwort-a-1); }
.pille { transform-box: fill-box; transform-origin: center; animation: pille-pop 0.45s cubic-bezier(0.2, 1.5, 0.4, 1) both; }
.pille__form { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); stroke-width: 2; }
.pille__zahl { fill: var(--aufg-knopf-text); font-size: 26px; font-weight: 800; }
.ende { fill: var(--aufg-frage-text); font-size: 30px; font-weight: 800; }
.ende--frage { fill: var(--aufg-gold-text); opacity: 0.6; }
.s__figur { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }

.eingabe { width: 96px; height: 78px; box-sizing: border-box; text-align: center; font: inherit; font-size: 48px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--strahl { position: absolute; translate: -50% -50%; width: 92px; height: 42px; font-size: 30px; border-radius: 10px; }
.fragebox { position: absolute; translate: -50% 0; display: grid; place-items: center; box-sizing: border-box; border: 3px dashed var(--aufg-gold-rand); border-radius: 14px; color: var(--aufg-gold-text); font-size: 38px; font-weight: 800; opacity: 0.8; }
.wahl { display: flex; gap: 12px; }
.wahl__knopf { min-width: 72px; height: 56px; padding: 0 14px; border: 0; border-radius: 14px; font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.wahl__knopf:disabled { cursor: default; }
.wahl__knopf--ok { background: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.wahl__knopf--falsch { opacity: 0.45; animation: wackeln 0.45s ease-in-out; }
.bogen--neu { stroke-dashoffset: 1; animation: zeichnen 0.45s ease-out forwards; }
@keyframes zeichnen { to { stroke-dashoffset: 0; } }
.aktion { min-height: 56px; display: flex; align-items: center; justify-content: center; gap: 14px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen { flex: none; height: 56px; min-width: 120px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.sprung { font-size: 28px; font-weight: 800; }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.pruefen:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
.weiter[aria-disabled="true"] { cursor: not-allowed; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes fig-rein { from { opacity: 0; transform: translateY(10px); } }
@keyframes pille-pop { from { opacity: 0; transform: scale(0.3); } }
@keyframes zahl-pop { 0% { transform: scale(0.5); } 60% { transform: scale(1.3); } }
@keyframes landung { from { opacity: 1; transform: scale(0.4); } to { opacity: 0; transform: scale(2.6); } }
@keyframes band-rein { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__meldung, .pille, .fig-rein, .ende--zahl, .landung { animation: none; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .eingabe { width: 84px; height: 66px; font-size: 40px; }
  .eingabe--strahl { width: 58px; height: 36px; font-size: 24px; }
  .er__buehne { min-height: 350px; }
  .wahl { gap: 8px; }
  .wahl__knopf { min-width: 58px; height: 52px; font-size: 24px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}

.termband { min-height: 64px; display: flex; align-items: center; justify-content: center; gap: 0; font-size: 46px; font-weight: 800; color: var(--aufg-frage-text); }
.tb { display: inline-block; animation: zahl-pop 0.45s ease-out both; }
.tb--b { color: var(--aufg-antwort-a-1); }
.tb--leer { opacity: 0.35; animation: none; }
.feldzeile { display: flex; align-items: center; justify-content: center; gap: 14px; }
.eingabe--term { width: 190px; height: 56px; font-size: 32px; }
@media (max-width: 760px) { .termband { font-size: 38px; min-height: 54px; } .eingabe--term { width: 150px; height: 52px; font-size: 28px; } }
</style>
