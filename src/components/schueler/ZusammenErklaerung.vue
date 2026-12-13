<script setup lang="ts">
/* Erklärung zum Mitmachen für «Gleichartige Bausteine zusammenfassen» (Lernziel tv-4-2).
   Karte 1: Schachteln (n) und einzelne Stifte liegen durcheinander. Das Kind schiebt Gleiches zusammen, zählt die Schachteln und tippt die Zahl ein.
   Karte 2: Das Kind tippt alle Bausteine mit n an. Sie wandern in die Gruppe, die Zahlen bleiben draussen.
   Karte 3 («Jetzt du!»): Ein neuer Term. Das Kind tippt das Ergebnis als Term ein.
   Zwei Versuche: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsZusammenMitmach } from '../../api'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'

const props = defineProps<{ daten: ErklaerungsZusammenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const K1: [number, number, number][] = [[3, 4, 2], [2, 5, 4], [4, 3, 3]]
const K2: { text: string; n: boolean }[][] = [
  [{ text: '4n', n: true }, { text: '3', n: false }, { text: '2n', n: true }, { text: '5', n: false }, { text: 'n', n: true }],
  [{ text: '3n', n: true }, { text: '2', n: false }, { text: 'n', n: true }, { text: '6', n: false }, { text: '2n', n: true }],
  [{ text: '5n', n: true }, { text: '4', n: false }, { text: 'n', n: true }, { text: '1', n: false }, { text: '3n', n: true }],
]
const K3: [number, number, number][] = [[2, 5, 3], [3, 6, 4], [5, 2, 2]]
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const v3 = computed(() => props.daten.v % 3)

const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; gewaehlt: string | null }[]>([
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/* Karte 1 und 3: Zahlen */
const zahlen = computed<[number, number, number]>(() => (schritt.value === 2 ? K3[v3.value] : K1[v3.value]))
const richtigTerm = computed(() => `${zahlen.value[0] + zahlen.value[2]}n+${zahlen.value[1]}`)
const termText = computed(() => {
  const [a, b, c] = zahlen.value
  return schritt.value === 2 ? `${b}+${a}n+${c}n` : `${a}n+${b}+${c}n`
})
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

/* Karte 1: Bild */
const phase = ref(0)
const gezaehlt = ref(0)
const items = computed(() => {
  const [a, b, c] = K1[v3.value]
  return [...Array(a).fill(true), ...Array(b).fill(false), ...Array(c).fill(true)] as boolean[]
})
const posVon = (i: number) => {
  if (phase.value === 0) return i
  const l = items.value
  const istN = l[i]
  const vorher = l.slice(0, i).filter((x) => x === istN).length
  return istN ? vorher : l.filter(Boolean).length + vorher
}
const nBox = computed(() => items.value.filter(Boolean).length)
const nIdx = (i: number) => items.value.slice(0, i).filter(Boolean).length

/* Karte 2: Bausteine antippen */
const chips = computed(() => K2[v3.value])
const gruppe = ref<number[]>([])
const kannTippen = computed(() => schritt.value === 0 && phase.value < 2)
const knopf = computed(() => (phase.value === 0 ? 'Gleiches zusammenschieben' : 'Schachteln zählen'))
async function tippen() {
  if (laeuft.value || !kannTippen.value) return
  laeuft.value = true
  if (phase.value === 0) {
    phase.value = 1
    await warte(1000)
  } else {
    phase.value = 2
    for (let i = 1; i <= nBox.value; i++) { gezaehlt.value = i; await warte(320) }
    await warte(400)
  }
  laeuft.value = false
}

watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  if (schritt.value === 0) { phase.value = stand.value.fertig !== 'offen' ? 2 : 0; gezaehlt.value = phase.value === 2 ? nBox.value : 0 }
  if (schritt.value === 1) gruppe.value = stand.value.fertig !== 'offen' ? chips.value.map((c, i) => (c.n ? i : -1)).filter((i) => i >= 0) : []
}, { immediate: true })

async function ende(art: 'richtig' | 'loesung', gewaehlt: string) {
  const s = stand.value
  s.fertig = art
  s.meldung = ''
  s.gewaehlt = gewaehlt
  laeuft.value = true
  await warte(art === 'richtig' ? 900 : 1000)
  laeuft.value = false
}
const rest = computed(() => chips.value.filter((c) => c.n).length)
const gruppeFertig = computed(() => schritt.value !== 1 || gruppe.value.length === rest.value)
const loesungText = computed(() => (schritt.value === 2 ? richtigTerm.value : String(schritt.value === 0 ? zahlen.value[0] + zahlen.value[2] : summeN.value)))
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || kannTippen.value || !gruppeFertig.value || !t) return
  const ok = schritt.value === 2 ? termStimmt(t, richtigTerm.value) : t === loesungText.value
  s.gewaehlt = t
  if (ok) return ende('richtig', t)
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return ende('loesung', loesungText.value)
  const [a, b, c] = zahlen.value
  s.meldung = schritt.value === 0
    ? `Zähle die Schachteln: ${a} und ${c}. Wie viele sind es zusammen?`
    : schritt.value === 1
      ? `Zähle die n zusammen: ${chips.value.filter((x) => x.n).map((x) => x.text).join(' und ')}.`
      : `Zähle ${a} und ${c} zusammen. Die ${b} hat kein n.`
}
async function tippeBaustein(i: number) {
  const s = stand.value
  if (schritt.value !== 1 || laeuft.value || s.fertig !== 'offen' || gruppe.value.includes(i)) return
  if (chips.value[i].n) {
    gruppe.value = [...gruppe.value, i]
    if (gruppe.value.length === rest.value) {
      laeuft.value = true
      s.meldung = ''
      s.fehler = 0
      await warte(900)
      laeuft.value = false
      nextTick(() => feld.value?.focus())
    } else {
      laeuft.value = true
      await warte(500)
      laeuft.value = false
    }
    return
  }
  s.fehler += 1
  s.gewaehlt = String(i)
  if (s.fehler >= 2) {
    laeuft.value = true
    s.meldung = ''
    s.fehler = 0
    for (const j of chips.value.map((c, k) => (c.n ? k : -1)).filter((k) => k >= 0 && !gruppe.value.includes(k))) {
      gruppe.value = [...gruppe.value, j]
      await warte(500)
    }
    await warte(500)
    laeuft.value = false
    nextTick(() => feld.value?.focus())
    return
  }
  s.meldung = `${chips.value[i].text} hat kein n. Tippe die Bausteine mit n an.`
  laeuft.value = true
  await warte(450)
  laeuft.value = false
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const etikett = computed(() => (schritt.value === 2 ? 'Term:' : schritt.value === 0 ? 'Schachteln:' : 'Zusammen:'))
const titel = computed(() => (['Schachteln und Stifte', 'Was gehört zusammen?', 'Jetzt du!'])[schritt.value])
const gruppeText = computed(() => gruppe.value.map((i) => chips.value[i].text).join('+'))
const summeN = computed(() => gruppe.value.reduce((s, i) => s + (chips.value[i].text === 'n' ? 1 : parseInt(chips.value[i].text, 10)), 0))
const zahlSumme = computed(() => chips.value.filter((c) => !c.n).reduce((s, c) => s + parseInt(c.text, 10), 0))
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    const [a, b, c] = K1[v3.value]
    if (s.fertig !== 'offen') return `${a + c} Schachteln und ${b} Stifte.\n${a}n+${b}+${c}n wird zu ${a + c}n+${b}.`
    if (phase.value === 0) return `Hier liegen Schachteln (n) und einzelne Stifte: ${a}n+${b}+${c}n.`
    if (phase.value === 1) return 'Gleiches liegt jetzt zusammen. Zähle die Schachteln.'
    return 'Wie viele Schachteln (n) sind es jetzt zusammen?'
  }
  if (schritt.value === 1) {
    if (s.fertig !== 'offen') return `${gruppeText.value} ergibt ${summeN.value}n.\nDie Zahlen ergeben ${zahlSumme.value}. Zusammen: ${summeN.value}n+${zahlSumme.value}.`
    if (gruppeFertig.value) return 'Wie viele n sind das zusammen?\nTippe die Zahl ein.'
    return `Tippe alle Bausteine mit n an: ${chips.value.map((c) => c.text).join('+')}.`
  }
  if (s.fertig !== 'offen') return `${termText.value} wird zu ${richtigTerm.value}.`
  return `Fasse zusammen: ${termText.value}\nTippe den Term ein, zum Beispiel 3n+2.`
})
const aufforderung = computed(() => (kannTippen.value ? 'Tippe auf den Knopf.' : schritt.value === 1 && !gruppeFertig.value ? 'Tippe die Bausteine mit n an.' : 'Tippe die Antwort ein und tippe auf «Prüfen».'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

const sperreRuft = ref(false)
const weiterVersteckt = ref(false)
function zurueck() {
  if (schritt.value > 0) schritt.value -= 1
}
function weiter() {
  if (!geschafft.value) {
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
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': geloest }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + stand.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="feld">
          <div v-if="schritt === 0" class="reihe" :style="{ '--anz': items.length }">
            <div
              v-for="(istN, i) in items" :key="i" class="item" :class="[istN ? 'item--box' : 'item--stift', { 'item--zaehl': istN && phase === 2 && nIdx(i) < gezaehlt }]"
              :style="{ left: `${(posVon(i) / items.length) * 100}%`, width: `${100 / items.length}%` }"
            ><span class="item__innen">{{ istN ? 'n' : '' }}</span></div>
            <div v-if="phase === 2 && gezaehlt >= nBox && stand.fertig !== 'offen'" class="etikett" :style="{ left: '0%', width: `${(nBox / items.length) * 100}%` }">{{ nBox }}n</div>
            <div v-if="phase === 2 && gezaehlt >= nBox" class="etikett etikett--zahl" :style="{ left: `${(nBox / items.length) * 100}%`, width: `${((items.length - nBox) / items.length) * 100}%` }">{{ items.length - nBox }}</div>
          </div>

          <div v-else-if="schritt === 1" class="chips">
            <button
              v-for="(c, i) in chips" :key="i" type="button" class="chip" :class="[c.n ? 'chip--n' : 'chip--zahl', { 'chip--drin': gruppe.includes(i), 'chip--falsch': stand.fertig === 'offen' && stand.gewaehlt === String(i) && !c.n }]"
              :disabled="laeuft || stand.fertig !== 'offen' || gruppe.includes(i)" @click="tippeBaustein(i)"
            >{{ c.text }}</button>
          </div>

          <div v-else class="term">{{ termText }}</div>

          <div v-if="schritt === 1" class="gruppe">
            <span v-if="gruppe.length" :key="gruppeText" class="gruppe__text">{{ gruppeText }}{{ gruppe.length === rest && stand.fertig !== 'offen' ? ` = ${summeN}n` : '' }}</span>
            <span v-else class="gruppe__leer">&nbsp;</span>
          </div>

          <div class="aktion">
            <button v-if="kannTippen" type="button" class="pruefen" :disabled="laeuft" @click="tippen">{{ knopf }}</button>
          </div>
          <form v-if="!kannTippen && gruppeFertig && stand.fertig === 'offen'" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`zf-eingabe-${schritt}`">{{ etikett }}</label>
            <input
              :id="`zf-eingabe-${schritt}`" ref="feld" v-model="eingabe" class="eingabe" :class="[{ 'eingabe--falsch': falschWackeln }, { 'eingabe--term': schritt === 2 }]" type="text"
              :inputmode="schritt === 2 ? 'text' : 'numeric'" :maxlength="schritt === 2 ? 10 : 3" autocomplete="off" :disabled="laeuft"
              @input="schritt === 2 && (eingabe = bereinigeTermFeld(eingabe))"
            />
            <button type="submit" class="pruefen pruefen--klein" :disabled="!eingabe.trim() || laeuft">Prüfen</button>
          </form>
          <div v-else class="eingaberei eingaberei--leer" />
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
.er__melde { display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 440px; }
.feld { width: min(640px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px; }


.reihe { position: relative; width: min(560px, 100%); height: 120px; margin-top: 40px; }
.item { position: absolute; top: 0; height: 56px; box-sizing: border-box; padding: 0 2px; transition: left 0.9s ease-in-out; display: grid; place-items: center; }
.item__innen { width: 100%; max-width: 44px; aspect-ratio: 1; display: grid; place-items: center; font-size: 22px; font-weight: 800; color: var(--aufg-knopf-text); transition: box-shadow 0.3s, transform 0.3s; }
.item--box .item__innen { border-radius: 10px; background: var(--aufg-antwort-a-1); border: 2px solid var(--aufg-gold-rand); }
.item--stift .item__innen { max-width: 22px; border-radius: 50%; background: var(--aufg-antwort-b-1); border: 2px solid var(--aufg-gold-rand); }
.item--zaehl .item__innen { transform: scale(1.18); box-shadow: 0 0 0 4px var(--aufg-richtig-1); }
.etikett { position: absolute; top: 66px; text-align: center; font-size: 28px; font-weight: 800; color: var(--aufg-gold-text); animation: satz-rein 0.4s ease-out; border-top: 4px solid var(--aufg-antwort-a-1); padding-top: 6px; box-sizing: border-box; }
.etikett--zahl { border-top-color: var(--aufg-antwort-b-1); }
.chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; min-height: 120px; align-content: center; }
.chip { min-width: 62px; height: 56px; padding: 0 14px; border: 3px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 26px; font-weight: 800; color: var(--aufg-knopf-text); cursor: pointer; transition: transform 0.4s, opacity 0.4s, box-shadow 0.3s; }
.chip--n { background: var(--aufg-antwort-a-1); }
.chip--zahl { background: var(--aufg-antwort-b-1); }
.chip--drin { transform: translateY(-8px) scale(1.08); box-shadow: 0 0 0 4px var(--aufg-richtig-1); animation: bereit 0.6s ease-out; }
.chip--falsch { animation: wackeln 0.45s ease-in-out; }
.chip:disabled { cursor: default; }
.gruppe { min-height: 44px; display: grid; place-items: center; font-size: 26px; font-weight: 800; color: var(--aufg-gold-text); }
.gruppe__text { animation: satz-rein 0.35s ease-out; }
.term { min-height: 120px; display: grid; place-items: center; font-size: 40px; font-weight: 800; color: var(--aufg-frage-text); }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; }
.etikett2 { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--term { width: 150px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen--klein { min-width: 120px; }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .etikett, .gruppe__text, .chip--drin { animation: none; } .item { transition: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .item__innen { font-size: 17px; }
  .chip { min-width: 52px; font-size: 22px; padding: 0 10px; }
  .term { font-size: 32px; }
  .wahl { gap: 8px; }
  .wahl__knopf { min-width: 58px; height: 52px; font-size: 24px; }
  .wahl__knopf--text { font-size: 17px; padding: 0 10px; }
  .pruefen { min-width: 200px; font-size: 20px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
