<script setup lang="ts">
/* Erklärung zum Mitmachen für «Klammern auflösen» (Lernziel tv-5-1).
   Karte 1: Tüten mit je einem Buchstaben-Teil und einer Zahl. Das Kind leert die Tüten aus und tippt ein, wie viel die Zahlen zusammen sind.
   Karte 2: Minus vor der Klammer. Mit dem Knopf verschwindet die Klammer, und die Zeichen drehen sich um. Das Kind tippt den Term ein.
   Karte 3 («Jetzt du!»): Klammer auflösen und zusammenfassen, danach die Probe mit einer Zahl.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsKlammerMitmach } from '../../api'
import { lin5 } from '../../api/klammer'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'

const props = defineProps<{ daten: ErklaerungsKlammerMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const L = computed(() => (['n', 'a', 'x'] as const)[props.daten.v % 3])
const v3 = computed(() => props.daten.v % 3)
const K1: [number, number][] = [[3, 2], [2, 4], [4, 3]]
const K2: [number, number][] = [[9, 2], [8, 3], [10, 4]]
const K3: [number, number, number][] = [[2, 3, 1], [3, 2, 2], [2, 1, 3]]
const k1 = computed(() => K1[v3.value])
const k2 = computed(() => K2[v3.value])
const k3 = computed(() => K3[v3.value])
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)

/* Lösungen */
const loesung1 = computed(() => k1.value[0] * k1.value[1])
const term2 = computed(() => lin5(-1, k2.value[0] - k2.value[1], L.value))
const ausdruck3 = computed(() => { const [k, c, q] = k3.value; return `${k}(${L.value}+${c})+${q === 1 ? '' : q}${L.value}` })
const term3 = computed(() => { const [k, c, q] = k3.value; return lin5(k + q, k * c, L.value) })
const WERT_AB = 2
const wert3 = computed(() => { const [k, c, q] = k3.value; return k * (WERT_AB + c) + q * WERT_AB })

interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; offen: boolean }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '', offen: false })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

/* Knopf der Karten 1 und 2: Tüten ausleeren / Klammer auflösen */
const kannOeffnen = computed(() => schritt.value < 2 && !stand.value.offen)
const hatKnopf = computed(() => schritt.value < 2)
const knopfText = computed(() => (schritt.value === 0 ? 'Tüten ausleeren' : 'Klammer auflösen'))
async function oeffnen() {
  if (laeuft.value || !kannOeffnen.value) return
  laeuft.value = true
  stand.value.offen = true
  await warte(1100)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}

watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

const frageArt = computed<'zahl' | 'term' | 'wert'>(() => (schritt.value === 0 ? 'zahl' : schritt.value === 1 ? 'term' : stand.value.q === 0 ? 'term' : 'wert'))
const bereit = computed(() => schritt.value === 2 || stand.value.offen)
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && bereit.value && !laeuft.value)
async function ende(art: 'richtig' | 'loesung') {
  stand.value.fertig = art
  stand.value.meldung = ''
  laeuft.value = true
  await warte(art === 'richtig' ? 900 : 1000)
  laeuft.value = false
}
async function naechsteFrage() {
  const s = stand.value
  s.q = 1
  s.fehler = 0
  s.meldung = ''
  eingabe.value = ''
  laeuft.value = true
  await warte(800)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !bereit.value || !t) return
  const art = frageArt.value
  const soll = schritt.value === 0 ? String(loesung1.value) : schritt.value === 1 ? term2.value : art === 'term' ? term3.value : String(wert3.value)
  const ok = art === 'term' ? termStimmt(t, soll) : t === soll
  if (ok) {
    if (schritt.value === 2 && art === 'term') return naechsteFrage()
    return ende('richtig')
  }
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) {
    if (schritt.value === 2 && art === 'term') { s.meldung = ''; return naechsteFrage() }
    return ende('loesung')
  }
  const [k, c] = k1.value
  const [p, c2] = k2.value
  const [k3a, c3, q3] = k3.value
  s.meldung = schritt.value === 0
    ? `In jeder der ${k} Tüten liegt die orange Zahl ${c}. Wie viel sind das zusammen?`
    : schritt.value === 1
      ? `Das Minus gilt für ${L.value} und für die ${c2}. Beide Zeichen drehen sich um. Dann ${p} und ${c2} zusammenfassen.`
      : art === 'term'
        ? `Die ${k3a} gilt für ${L.value} und für die ${c3}. Danach die ${q3 === 1 ? L.value : `${q3}${L.value}`} dazuzählen.`
        : `Setze für ${L.value} die Zahl ${WERT_AB} ein: ${k3a} ⋅ (${WERT_AB} + ${c3}), dann dazu ${q3 === 1 ? WERT_AB : `${q3} ⋅ ${WERT_AB}`}.`
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Tüten mit Inhalt', 'Minus vor der Klammer', 'Jetzt du!'])[schritt.value])
const etikett = computed(() => (frageArt.value === 'zahl' ? 'Zahlen zusammen:' : frageArt.value === 'term' ? 'Term:' : 'Wert:'))
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    const [k, c] = k1.value
    if (s.fertig !== 'offen') return `${k} mal ${L.value} sind ${k}${L.value}. ${k} mal ${c} sind ${loesung1.value}.\n${k}(${L.value}+${c}) = ${k}${L.value}+${loesung1.value}.`
    if (!s.offen) return `${k} Tüten. In jeder liegen ${L.value} und ${c}.\nDas schreibt man ${k}(${L.value}+${c}). Leere die Tüten aus.`
    return 'Alle Tüten sind ausgeleert.\nWie viel sind die orangen Zahlen zusammen?'
  }
  if (schritt.value === 1) {
    const [p, c] = k2.value
    if (s.fertig !== 'offen') return `Mit Minus davor drehen sich beide Zeichen um:\n${p}−${L.value}−${c} wird zu ${term2.value}.`
    if (!s.offen) return `Vor der Klammer steht ein Minus.\nLöse die Klammer mit dem Knopf auf.`
    return `Wie heisst der Term ohne Klammer?\nFasse die Zahlen ${p} und ${c} zusammen.`
  }
  if (s.fertig !== 'offen') return `${ausdruck3.value} wird zu ${term3.value}.\nBei ${L.value} = ${WERT_AB} ergeben beide ${wert3.value}.`
  if (s.q === 0) return `Löse die Klammer auf und fasse zusammen:\n${ausdruck3.value}`
  return `Probe: Wie viel ist ${ausdruck3.value}\nbei ${L.value} = ${WERT_AB}?`
})
const aufforderung = computed(() => (kannOeffnen.value ? 'Tippe auf den Knopf.' : 'Tippe die Antwort ein und tippe auf «Prüfen».'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

/* Karte 1: Lage der Chips. Vor dem Ausleeren liegen sie in den Tüten, danach unten in zwei Gruppen. */
const tueten = computed(() => Array.from({ length: k1.value[0] }, (_, i) => i))
const chipLage = (i: number, zahl: boolean) => {
  const k = k1.value[0]
  if (!stand.value.offen) return { left: `${((i + (zahl ? 0.72 : 0.28)) / k) * 100}%`, top: '34px' }
  const mitte = ((i + 0.5) / k) * 50
  return { left: `${zahl ? 50 + mitte : mitte}%`, top: '160px' }
}
/* Karte 2: Chips der Reihe */
const mi = computed(() => stand.value.offen)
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
          <!-- Karte 1: Tüten -->
          <div v-if="schritt === 0" class="bahn" role="img" :aria-label="`${k1[0]} Tüten mit je ${L} und ${k1[1]}`">
            <div v-for="i in tueten" :key="`s${i}`" class="sack" :class="{ 'sack--leer': stand.offen }" :style="{ left: `${(i / k1[0]) * 100}%`, width: `${100 / k1[0]}%` }"><span class="sack__name">Tüte</span></div>
            <span v-for="i in tueten" :key="`b${i}`" class="chip chip--l" :style="chipLage(i, false)"><span class="chip__t">{{ L }}</span></span>
            <span v-for="i in tueten" :key="`z${i}`" class="chip chip--z" :style="chipLage(i, true)"><span class="chip__t">{{ k1[1] }}</span></span>
            <div v-if="stand.fertig !== 'offen'" class="gl gl--l"><span class="gl__t">{{ k1[0] }}{{ L }}</span></div>
            <div v-if="stand.fertig !== 'offen'" class="gl gl--z"><span class="gl__t">{{ loesung1 }}</span></div>
          </div>

          <!-- Karte 2: Minus vor der Klammer -->
          <div v-else-if="schritt === 1" class="reihe" role="img" :aria-label="`${k2[0]} minus Klammer ${L} plus ${k2[1]}`">
            <span class="r r--z"><span :key="`p${mi}`" class="r__t">{{ k2[0] }}</span></span>
            <span class="r r--op r--minus" :class="{ 'r--minus-weg': mi }"><span class="r__t">−</span></span>
            <span class="kl" :class="{ 'kl--weg': mi }">(</span>
            <span class="r r--l" :class="{ 'r--umgedreht': mi }"><span :key="`l${mi}`" class="r__t">{{ mi ? '−' : '' }}{{ L }}</span></span>
            <span class="r r--z" :class="{ 'r--umgedreht': mi }"><span :key="`c${mi}`" class="r__t">{{ mi ? '−' : '+' }}{{ k2[1] }}</span></span>
            <span class="kl" :class="{ 'kl--weg': mi }">)</span>
          </div>

          <!-- Karte 3 -->
          <div v-else class="gleichung">
            <span class="gleichung__links">{{ ausdruck3 }}</span>
            <span class="gleichung__gl"> = </span>
            <span :key="stand.fertig" class="gleichung__rechts" :class="{ 'gleichung__rechts--da': stand.fertig !== 'offen' }">{{ stand.fertig !== 'offen' ? term3 : '?' }}</span>
          </div>

          <div class="aktion">
            <button v-if="hatKnopf && kannOeffnen" type="button" class="pruefen" :disabled="laeuft" @click="oeffnen">{{ knopfText }}</button>
          </div>
          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`kl-eingabe-${schritt}`">{{ etikett }}</label>
            <input
              :id="`kl-eingabe-${schritt}`" ref="feld" v-model="eingabe" class="eingabe" :class="[{ 'eingabe--falsch': falschWackeln }, { 'eingabe--term': frageArt === 'term' }]" type="text"
              :inputmode="frageArt === 'term' ? 'text' : 'numeric'" :maxlength="frageArt === 'term' ? 10 : 3" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="laeuft"
              @input="frageArt === 'term' && (eingabe = bereinigeTermFeld(eingabe))"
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


.item__innen { width: 100%; max-width: 44px; aspect-ratio: 1; display: grid; place-items: center; font-size: 22px; font-weight: 800; color: var(--aufg-knopf-text); transition: box-shadow 0.3s, transform 0.3s; }
.gruppe__text { animation: satz-rein 0.35s ease-out; }
.strecke__bahn { position: relative; width: 100%; height: 190px; }
.stk__text { display: grid; place-items: center; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); font-size: 26px; font-weight: 800; color: var(--aufg-knopf-text); animation: bereit 0.5s ease-out; }
.klammer__text { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); font-size: 26px; font-weight: 800; color: var(--aufg-gold-text); white-space: nowrap; animation: satz-rein 0.4s ease-out; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 34px; }
.etikett2 { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--term { width: 150px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen--klein { min-width: 120px; }
.bahn { position: relative; width: min(560px, 100%); height: 230px; margin-top: 6px; }
.sack { position: absolute; top: 0; height: 100px; box-sizing: border-box; border: 3px solid var(--aufg-gold-rand); border-radius: 14px 14px 26px 26px; background: var(--aufg-zweit-flaeche); transition: opacity 0.6s, transform 0.6s; }
.sack--leer { opacity: 0.35; transform: scale(0.92); }
.sack__name { position: absolute; left: 0; right: 0; bottom: 6px; text-align: center; font-size: 15px; font-weight: 700; color: var(--aufg-gold-text); opacity: 0.8; }
.chip { position: absolute; width: 46px; height: 46px; margin-left: -23px; display: grid; place-items: center; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); transition: left 1s ease-in-out, top 1s ease-in-out; }
.chip--l { background: var(--aufg-antwort-a-1); }
.chip--z { background: var(--aufg-antwort-b-1); }
.chip__t { font-size: 24px; font-weight: 800; color: var(--aufg-knopf-text); }
.gl { position: absolute; top: 200px; width: 50%; text-align: center; font-size: 26px; font-weight: 800; color: var(--aufg-gold-text); border-top: 4px solid var(--aufg-antwort-a-1); padding-top: 4px; box-sizing: border-box; }
.gl--l { left: 0; }
.gl--z { left: 50%; border-top-color: var(--aufg-antwort-b-1); }
.gl__t { display: inline-block; animation: satz-rein 0.4s ease-out; }
.reihe { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 120px; flex-wrap: nowrap; }
.r { min-width: 50px; height: 56px; padding: 0 10px; box-sizing: border-box; display: grid; place-items: center; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); transition: background 0.5s, border-color 0.5s; }
.r--z { background: var(--aufg-antwort-b-1); }
.r--l { background: var(--aufg-antwort-a-1); }
.r--op { min-width: 36px; background: transparent; border-color: transparent; }
.r--minus { max-width: 40px; overflow: hidden; transition: opacity 0.6s, max-width 0.6s, min-width 0.6s, padding 0.6s; }
.r--minus-weg { opacity: 0; max-width: 0; min-width: 0; padding: 0; border-width: 0; }
.r--umgedreht { background: var(--aufg-falsch-hinter); border-color: var(--aufg-falsch-rand); }
.r__t { font-size: 26px; font-weight: 800; color: var(--aufg-knopf-text); animation: bereit 0.5s ease-out; }
.r--umgedreht .r__t { color: var(--aufg-frage-text); }
.r--op .r__t { color: var(--aufg-frage-text); }
.kl { font-size: 46px; font-weight: 700; color: var(--aufg-frage-text); line-height: 1; max-width: 24px; overflow: hidden; transition: opacity 0.6s, max-width 0.6s; }
.kl--weg { opacity: 0; max-width: 0; }
.gleichung { min-height: 110px; display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px; font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); }
.gleichung__rechts { color: var(--aufg-gold-text); }
.gleichung__rechts--da { color: var(--aufg-richtig); animation: satz-rein 0.4s ease-out; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 12px; }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; }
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
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .chip__t, .gl__t { animation: none; } .chip, .sack, .kl { transition: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .chip { width: 38px; height: 38px; margin-left: -19px; }
  .chip__t { font-size: 20px; }
  .r { min-width: 40px; height: 48px; padding: 0 6px; }
  .r__t { font-size: 21px; }
  .kl { font-size: 38px; }
  .gleichung { font-size: 26px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett2 { font-size: 18px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett2 { font-size: 18px; }
  .pruefen { min-width: 200px; font-size: 20px; }
  .pruefen--klein { min-width: 110px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
