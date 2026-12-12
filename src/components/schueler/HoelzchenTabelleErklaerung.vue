<script setup lang="ts">
/* Erklärung zum Mitmachen für «Tabelle ausfüllen».
   Schritt 1: Das Kind tippt Figur 1, 2 und 3 an. Die Hölzchen werden gezählt, die Zahl wandert in die Tabelle.
   Schritt 2: Das Muster in der Tabelle: Das Kind tippt, wie viele von Figur 1 zu Figur 2 dazukommen. Der Sprung wiederholt sich, die Zellen füllen sich.
   Schritt 3 («Jetzt du!»): andere Folge, zwei leere Zellen. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung.
   «Weiter» geht erst, wenn der Schritt gelöst ist. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ErklaerungsHoelzchenTabelleMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'

const props = defineProps<{ daten: ErklaerungsHoelzchenTabelleMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const form = computed<HoelzchenForm>(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const z = computed(() => hoelzchenZuwachs(form.value))
const H = (m: number) => hoelzchenAnzahl(form.value, m)
const zeiten: number[] = []
const spaeter = (fn: () => void, ms: number) => { zeiten.push(window.setTimeout(fn, ms)) }
onBeforeUnmount(() => zeiten.forEach(clearTimeout))

/* ---------- Schritt 1: Figuren zählen ---------- */
const FIG1 = [1, 2, 3]
const zaehlt = ref<number | null>(null)
const gezaehlt = ref(0)
const eingetragen = ref<number[]>([])
const gezaehltIdx = computed(() => Array.from({ length: gezaehlt.value }, (_, i) => i))
function zaehlen(fig: number) {
  if (zaehlt.value !== null || eingetragen.value.includes(fig)) return
  zaehlt.value = fig
  gezaehlt.value = 0
  const n = H(fig)
  for (let i = 1; i <= n; i++) spaeter(() => { gezaehlt.value = i }, 220 * i)
  spaeter(() => {
    eingetragen.value = [...eingetragen.value, fig]
    zaehlt.value = null
    gezaehlt.value = 0
  }, 220 * n + 450)
}
const schritt1Fertig = computed(() => eingetragen.value.length === FIG1.length)

/* ---------- Schritt 2: Muster erkennen ---------- */
const SP2 = [1, 2, 3, 4, 5]
const sprung = ref('')
const s2 = ref({ fehler: 0, fertig: 'offen' as 'offen' | 'richtig' | 'loesung', meldung: '' })
const gefuellt = ref(2)
function nurZiffern(e: Event, ziel: 'sprung' | 'a' | 'b') {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 2)
  if (ziel === 'sprung') sprung.value = el.value
  else if (ziel === 'a') eingabe.value[0] = el.value
  else eingabe.value[1] = el.value
}
function pruefen2() {
  if (s2.value.fertig !== 'offen' || sprung.value === '') return
  const v = Number(sprung.value)
  if (v === z.value) {
    s2.value.fertig = 'richtig'
    s2.value.meldung = ''
    fuellen()
    return
  }
  s2.value.fehler += 1
  if (s2.value.fehler >= 2) {
    sprung.value = String(z.value)
    s2.value.fertig = 'loesung'
    s2.value.meldung = ''
    fuellen()
    return
  }
  s2.value.meldung = [1, 2, 3].some((m) => H(m) === v) ? 'Das ist eine Hölzchenzahl aus der Tabelle. Gesucht ist der Unterschied zwischen Figur 1 und Figur 2.' : 'Vergleiche Figur 1 und Figur 2 in der Tabelle. Wie viel mehr ist es?'
}
function fuellen() {
  gefuellt.value = 2
  for (let k = 3; k <= 5; k++) spaeter(() => { gefuellt.value = k }, 500 * (k - 2))
}

/* ---------- Schritt 3: Jetzt du ---------- */
const SP3 = [1, 2, 3, 4, 5]
const eingabe = ref(['', ''])
const s3 = ref({ fehler: 0, fertig: 'offen' as 'offen' | 'richtig' | 'loesung', meldung: '', marken: ['', ''] as ('' | 'richtig' | 'falsch')[] })
function pruefen3() {
  const s = s3.value
  if (s.fertig !== 'offen' || eingabe.value.some((t) => t === '')) return
  const ist = eingabe.value.map(Number)
  const soll = [H(4), H(5)]
  const falsch = ist.map((v, i) => v !== soll[i])
  s.marken = falsch.map((f) => (f ? 'falsch' : 'richtig'))
  if (!falsch.some(Boolean)) {
    s.fertig = 'richtig'
    s.meldung = ''
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    eingabe.value = soll.map(String)
    s.marken = ['', '']
    s.fertig = 'loesung'
    s.meldung = ''
    return
  }
  const i = falsch.indexOf(true)
  s.meldung = ist[i] === z.value
    ? 'Das sind nur die neuen Hölzchen. In der Figur liegen auch die Hölzchen der Figur davor.'
    : i === 1 && ist[1] === H(4)
      ? 'Das ist die Zahl von Figur 4. Figur 5 hat mehr Hölzchen.'
      : 'Von Zelle zu Zelle kommen immer gleich viele dazu. Zähle sie zur Zahl davor dazu.'
}

const geloest = computed(() => (schritt.value === 0 ? schritt1Fertig.value : schritt.value === 1 ? s2.value.fertig !== 'offen' && gefuellt.value === 5 : s3.value.fertig !== 'offen'))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const fehlerText = computed(() => (schritt.value === 1 && s2.value.fertig === 'offen' ? s2.value.meldung : schritt.value === 2 && s3.value.fertig === 'offen' ? s3.value.meldung : ''))
const fehlerKey = computed(() => `${schritt.value}-${s2.value.fehler}-${s3.value.fehler}`)

/* ---------- Texte ---------- */
const titel = computed(() => (['Figur und Hölzchenzahl', 'Das Muster in der Tabelle', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  if (schritt.value === 0) return schritt1Fertig.value ? 'Jede Figur hat ihre Zahl in der Tabelle.' : 'Eine Tabelle hält fest, wie viele Hölzchen jede Figur hat. Tippe eine Figur an: Die Hölzchen werden gezählt.'
  if (schritt.value === 1) {
    if (s2.value.fertig === 'offen') return 'Von Figur 1 zu Figur 2 kommen Hölzchen dazu. Wie viele? Trage die Zahl zwischen Figur 1 und Figur 2 ein.'
    return gefuellt.value < 5 ? `Bei jeder neuen Figur kommen ${z.value} dazu. Die Tabelle füllt sich.` : `Bei jeder neuen Figur kommen ${z.value} dazu. So kennst du jede Zelle.`
  }
  return s3.value.fertig === 'offen' ? 'Eine andere Folge. Figur 1 bis 3 stehen in der Tabelle. Fülle Figur 4 und Figur 5 aus.' : 'So füllst du jede Tabelle aus: immer die Zahl davor plus der Sprung.'
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe alle drei Figuren an.' : 'Trage die Zahl ein und tippe auf «Prüfen».'))

/* ---------- Grössen ---------- */
const figB = computed(() => {
  const mobil = typeof window !== 'undefined' && window.innerWidth < 760
  const boxB = Math.min(640, (typeof window !== 'undefined' ? window.innerWidth : 700) - 72)
  const m = FIG1.map((n) => hoelzchenMasse(form.value, n))
  const b = m.map((v) => v.b * 64 + 36)
  const h = m.map((v) => v.h * 64 + 36)
  const sk = Math.min(...b.map((v, i) => Math.min(((boxB - 30) / 3) / v, (mobil ? 100 : 150) / h[i])))
  return b.map((v) => Math.round(v * sk))
})

const weiterVersteckt = ref(false)
function zurueck() { if (schritt.value > 0) schritt.value -= 1 }
function weiter() {
  if (!geschafft.value) return
  if (letzte.value) { emit('fertig'); return }
  weiterVersteckt.value = true
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
}
watch(schritt, () => { zeiten.forEach(clearTimeout); zeiten.length = 0; zaehlt.value = null; gezaehlt.value = 0 })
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
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': geloest }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerKey" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <!-- Schritt 1: Figuren über ihrer Tabellenspalte -->
        <div v-if="schritt === 0" class="reihe">
          <div v-for="(fig, k) in FIG1" :key="fig" class="spalte">
            <div class="zaehler-platz"><span v-if="zaehlt === fig" :key="gezaehlt" class="zaehler">{{ gezaehlt }}</span></div>
            <button type="button" class="figknopf" :class="{ 'figknopf--offen': !eingetragen.includes(fig) && zaehlt === null }" :disabled="zaehlt !== null || eingetragen.includes(fig)" :aria-label="`Figur ${fig} antippen und zählen`" @click="zaehlen(fig)">
              <HoelzchenFigur :form="form" :figur="fig" :breite="figB[k]" :getippt="zaehlt === fig ? gezaehltIdx : undefined" />
            </button>
            <div class="zelle zelle--kopf">Figur {{ fig }}</div>
            <div class="zelle" :class="{ 'zelle--leer': !eingetragen.includes(fig) }"><span v-if="eingetragen.includes(fig)" class="pop">{{ H(fig) }}</span></div>
          </div>
        </div>

        <!-- Schritt 2 und 3: Tabelle mit Pfeilen -->
        <div v-else class="tabelle">
          <template v-for="(f, k) in (schritt === 1 ? SP2 : SP3)" :key="f">
            <div v-if="k > 0" class="luecke">
              <span class="zelle--platz" />
              <span class="sprungfeld">
                <template v-if="schritt === 1 && k === 1 && s2.fertig === 'offen'">
                  <span class="plus">+</span>
                  <input class="eingabe eingabe--klein" :class="{ 'eingabe--falsch': s2.fehler > 0 && s2.fertig === 'offen', 'eingabe--ok': s2.fertig !== 'offen' }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="sprung" :disabled="s2.fertig !== 'offen'" aria-label="Wie viele Hölzchen kommen dazu?" @input="nurZiffern($event, 'sprung')" @keydown.enter.prevent="pruefen2" />
                </template>
                <span v-else-if="schritt === 1 && (gefuellt > k || (k === 1 && s2.fertig !== 'offen'))" class="sprung pop">+{{ z }}</span>
                <span v-else-if="schritt === 2 && s3.fertig !== 'offen'" class="sprung pop">+{{ z }}</span>
              </span>
            </div>
            <div class="spalte2">
              <div class="zelle zelle--kopf">{{ f }}</div>
              <div v-if="schritt === 1" class="zelle" :class="{ 'zelle--leer': gefuellt < f }"><span v-if="gefuellt >= f" :key="`${f}-${gefuellt >= f}`" class="pop">{{ H(f) }}</span></div>
              <div v-else-if="f <= 3" class="zelle">{{ H(f) }}</div>
              <input v-else class="zelle zelle--feld" :class="s3.marken[f - 4] ? `zelle--${s3.marken[f - 4]}` : ''" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="eingabe[f - 4]" :disabled="s3.fertig !== 'offen'" :aria-label="`Hölzchen von Figur ${f}`" @input="nurZiffern($event, f === 4 ? 'a' : 'b')" @keydown.enter.prevent="pruefen3" />
            </div>
          </template>
        </div>

        <button v-if="schritt === 1 && s2.fertig === 'offen'" type="button" class="pruefen" :disabled="sprung === ''" @click="pruefen2">Prüfen</button>
        <button v-if="schritt === 2 && s3.fertig === 'offen'" type="button" class="pruefen" :disabled="eingabe.some((t) => t === '')" @click="pruefen3">Prüfen</button>
      </div>
    </div>

    <div class="er__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="er__sperre">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :disabled="!geschafft" @click="weiter">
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

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 340px; gap: 0; }
.reihe { display: flex; align-items: flex-end; justify-content: center; gap: 22px; }
.spalte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; }
.zaehler-platz { height: 54px; display: grid; place-items: center; }
.zaehler { min-width: 54px; height: 54px; padding: 0 8px; box-sizing: border-box; display: grid; place-items: center; border-radius: 50%; font-size: 30px; font-weight: 800; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 3px 0 var(--aufg-gold-kante); animation: zahl-pop 0.25s ease-out; }
.figknopf { display: grid; place-items: end center; padding: 4px; margin: 0; border: 0; background: transparent; border-radius: 14px; cursor: pointer; font: inherit; }
.figknopf:disabled { cursor: default; }
.figknopf--offen { animation: laden 1.4s ease-in-out infinite; }

.zelle { box-sizing: border-box; width: 100%; min-width: 74px; height: 64px; display: grid; place-items: center; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); font: inherit; font-size: 32px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); text-align: center; padding: 0 4px; }
.zelle--kopf { height: 46px; font-size: 20px; background: var(--aufg-gold-hinter); border-color: transparent; color: var(--aufg-gold-text); }
.zelle--leer { border-style: dashed; }
.zelle--feld { outline: none; border-style: dashed; }
.zelle--feld:focus { border-style: solid; border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.zelle--richtig { border-style: solid; border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.zelle--falsch { border-style: solid; border-color: var(--aufg-falsch-ring); animation: wackeln 0.45s ease-in-out; }
.zelle:disabled { opacity: 1; }
.spalte > .zelle { margin-top: 0; }
.spalte > .zelle--kopf { margin-top: 10px; }
.pop { animation: zahl-pop 0.45s ease-out; }

.tabelle { display: flex; align-items: flex-start; justify-content: center; gap: 0; width: 100%; }
.spalte2 { display: flex; flex-direction: column; gap: 6px; flex: 1 1 0; min-width: 0; max-width: 84px; }
.luecke { display: flex; flex-direction: column; gap: 6px; flex: 0 0 84px; align-items: center; }
.zelle--platz { height: 46px; }
.sprungfeld { height: 64px; display: flex; align-items: center; justify-content: center; gap: 2px; font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); border-bottom: 0; }
.sprung { padding: 4px 10px; border-radius: 999px; background: var(--aufg-gold-hinter); border: 2px solid var(--aufg-gold-rand); font-size: 22px; font-weight: 800; color: var(--aufg-gold-text); }

.eingabe { box-sizing: border-box; text-align: center; font: inherit; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.eingabe--klein { width: 54px; height: 50px; font-size: 26px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.eingabe--ok { border-color: var(--aufg-richtig-ring); }
.pruefen { flex: none; margin-top: 20px; height: 56px; min-width: 120px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.pruefen:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes zahl-pop { 0% { transform: scale(0.4); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@keyframes laden { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .pop, .zaehler, .figknopf--offen, .weiter--frei { animation: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .reihe { gap: 8px; }
  .zelle { min-width: 0; height: 54px; font-size: 24px; padding: 0; }
  .zelle--kopf { height: 40px; font-size: 15px; }
  .luecke { flex: 0 0 0; width: 0; position: relative; overflow: visible; }
  .luecke .sprungfeld { position: absolute; top: 0; left: 50%; translate: -50% 0; height: 40px; z-index: 1; }
  .spalte2 .zelle--kopf { width: 34px; align-self: center; }
  .spalte2 { max-width: none; padding: 0 3px; }
  .plus { display: none; }
  .sprungfeld { height: 54px; font-size: 16px; }
  .zelle--platz { height: 40px; }
  .sprung { padding: 2px 4px; font-size: 14px; }
  .eingabe--klein { width: 38px; height: 40px; font-size: 20px; border-radius: 8px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
  .er__buehne { height: 320px; }
}
</style>
