<script setup lang="ts">
/* Erklärung zum Mitmachen für «Welcher Term passt zur Situation?» (Lernziel tv-3-5).
   Karte 1: Das Kind tippt, was nur einmal bezahlt wird. Münzen fallen einmal in die Kasse.
   Karte 2: Das Kind legt Stück für Stück dazu. Der Preis wächst um den gleichen Betrag, der Term wächst mit. Danach wählt es den Preis bei 3 Stück.
   Karte 3 («Jetzt du!»): Das Kind wählt den Term zu einer neuen Situation. Danach laufen die Wochen mit den Beträgen ein.
   Zwei Versuche: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ErklaerungsSituationMitmach } from '../../api'
import SituationSymbol from './SituationSymbol.vue'

const props = defineProps<{ daten: ErklaerungsSituationMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)

const SITUATIONEN = [
  { einmal: 'Eintritt', stueck: 'Getränk', dativ: 'Getränken', jedes: 'Jedes Getränk', beiJedem: 'bei jedem Getränk', art: 'becher' as const, a: 2, b: 5 },
  { einmal: 'Grundgebühr', stueck: 'Pizza', dativ: 'Pizzen', jedes: 'Jede Pizza', beiJedem: 'bei jeder Pizza', art: 'pizza' as const, a: 3, b: 8 },
  { einmal: 'Grundpreis', stueck: 'Stunde', dativ: 'Stunden', jedes: 'Jede Stunde', beiJedem: 'bei jeder Stunde', art: 'uhr' as const, a: 3, b: 4 },
]
const SPAR = [
  { start: 'Im Sparschwein sind 10 Franken. Jede Woche kommen 3 Franken dazu.', einheit: 'Wochen', wort: 'Woche', a: 3, b: 10 },
  { start: 'In der Klassenkasse sind 6 Franken. Jede Woche kommen 2 Franken dazu.', einheit: 'Wochen', wort: 'Woche', a: 2, b: 6 },
  { start: 'Im Sparschwein sind 12 Franken. Jede Woche kommen 4 Franken dazu.', einheit: 'Wochen', wort: 'Woche', a: 4, b: 12 },
]
/* Nur den ersten Buchstaben klein, das Hauptwort bleibt gross (jede Pizza) */
const kleinAnfang = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
const S = computed(() => SITUATIONEN[props.daten.v % 3])
const P = computed(() => SPAR[props.daten.v % 3])
const A = computed(() => S.value.a)
const B = computed(() => S.value.b)

const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; gewaehlt: number | string | null }[]>([
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const muenzen = ref(0) // Karte 1: Münzen in der Kasse
const dazu = ref(0) // Karte 2: aufs Band gelegte Stück
const wochen = ref(0) // Karte 3: gezeigte Wochen
let alive = true
onBeforeUnmount(() => { alive = false })
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/* Auswahl */
const preisWahl = computed(() => [...new Set([A.value * 3 + B.value, A.value * 3, A.value * 2 + B.value, A.value * 4 + B.value])].sort((p, q) => p - q))
const termWahl = computed(() => {
  const l = [`${P.value.a}n+${P.value.b}`, `${P.value.b}n+${P.value.a}`, `${P.value.a + P.value.b}n`, `${P.value.a}n−${P.value.b}`]
  const k = props.daten.v % l.length
  return [...l.slice(k), ...l.slice(0, k)]
})
const richtigTerm = computed(() => `${P.value.a}n+${P.value.b}`)

function endzustand() {
  if (schritt.value === 0) muenzen.value = B.value
  else if (schritt.value === 1) dazu.value = 3
  else wochen.value = 3
}
watch(schritt, () => {
  laeuft.value = false
  muenzen.value = 0
  dazu.value = 0
  wochen.value = 0
  if (stand.value.fertig !== 'offen') endzustand()
}, { immediate: true })

async function einmalWahl(art: 'einmal' | 'jedes') {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen') return
  s.gewaehlt = art
  if (art === 'einmal') {
    s.fertig = 'richtig'
    await muenzenFallen()
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.gewaehlt = 'einmal'
    await muenzenFallen()
    return
  }
  s.meldung = `Die ${A.value} Franken zahlt man ${S.value.beiJedem}. Was gibt es nur einmal?`
}
async function muenzenFallen() {
  laeuft.value = true
  await warte(250)
  for (let i = 1; i <= B.value; i++) {
    if (!alive || schritt.value !== 0) return
    muenzen.value = i
    await warte(260)
  }
  await warte(450)
  if (alive && schritt.value === 0) laeuft.value = false
}
async function legeDazu() {
  if (laeuft.value || dazu.value >= 3) return
  dazu.value += 1
  laeuft.value = true
  await warte(650)
  if (alive && schritt.value === 1) laeuft.value = false
}
async function preisAuswahl(w: number) {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen' || dazu.value < 3) return
  s.gewaehlt = w
  const soll = A.value * 3 + B.value
  if (w === soll) {
    s.fertig = 'richtig'
    s.meldung = ''
    laeuft.value = true
    await warte(900)
    if (alive && schritt.value === 1) laeuft.value = false
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.meldung = ''
    s.gewaehlt = soll
    laeuft.value = true
    await warte(1000)
    if (alive && schritt.value === 1) laeuft.value = false
    return
  }
  s.meldung = `3 ${S.value.dativ} zu je ${A.value} Franken. Dazu kommt noch der ${S.value.einmal}: ${B.value} Franken.`
}
async function termAuswahl(t: string) {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen') return
  s.gewaehlt = t
  if (t === richtigTerm.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    await wochenLaufen()
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.meldung = ''
    s.gewaehlt = richtigTerm.value
    await wochenLaufen()
    return
  }
  s.meldung = `${P.value.b} Franken sind schon drin. Nur die ${P.value.a} Franken kommen jede Woche dazu.`
}
async function wochenLaufen() {
  laeuft.value = true
  await warte(300)
  for (let i = 1; i <= 3; i++) {
    if (!alive || schritt.value !== 2) return
    wochen.value = i
    await warte(700)
  }
  if (alive && schritt.value === 2) laeuft.value = false
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Einmal oder jedes Mal?', 'Wie wächst der Preis?', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    if (s.fertig === 'offen') return `${S.value.einmal} ${B.value} Franken, ${kleinAnfang(S.value.jedes)} ${A.value} Franken. Was wird nur einmal bezahlt?`
    return `Die ${B.value} Franken ${S.value.einmal} gibt es nur einmal.\nDie ${A.value} Franken kommen ${S.value.beiJedem} dazu.`
  }
  if (schritt.value === 1) {
    if (dazu.value < 3) return `Lege ${S.value.stueck} für ${S.value.stueck} aufs Band. Der Preis wächst mit.`
    if (s.fertig === 'offen') return `Wie viele Franken kostet alles bei 3 ${S.value.dativ}?`
    return `${S.value.jedes} bringt +${A.value}.\nBei n ${S.value.dativ}: ${A.value}n+${B.value}.`
  }
  if (s.fertig === 'offen') return `${P.value.start} Welcher Term gibt das Geld nach n Wochen?`
  return `${P.value.b} Franken stehen allein. Die ${P.value.a} Franken kommen jede Woche dazu: ${richtigTerm.value}.`
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe auf eine Karte.' : schritt.value === 1 && dazu.value < 3 ? `Tippe auf «${S.value.stueck} dazu».` : 'Wähle eine Antwort.'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))
const kasse = computed(() => (schritt.value === 0 ? muenzen.value : B.value + A.value * dazu.value))
const termTeile = computed(() => {
  const t: string[] = []
  for (let i = 0; i < dazu.value; i++) t.push(String(A.value))
  t.push(String(B.value))
  return t
})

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
          <!-- Karte 1: einmal oder jedes Mal -->
          <template v-if="schritt === 0">
            <div class="karten2">
              <button
                type="button" class="chip" :disabled="laeuft || stand.fertig !== 'offen'"
                :class="{ 'chip--ok': stand.fertig !== 'offen' && stand.gewaehlt === 'einmal', 'chip--blass': stand.fertig !== 'offen' && stand.gewaehlt !== 'einmal', 'chip--falsch': stand.fertig === 'offen' && stand.gewaehlt === 'einmal' }"
                @click="einmalWahl('einmal')"
              >
                <SituationSymbol art="karte" :hoch="34" />
                <span>{{ S.einmal }}<br />{{ B }} Franken</span>
              </button>
              <button
                type="button" class="chip" :disabled="laeuft || stand.fertig !== 'offen'"
                :class="{ 'chip--blass': stand.fertig !== 'offen', 'chip--falsch': stand.fertig === 'offen' && stand.gewaehlt === 'jedes' }"
                @click="einmalWahl('jedes')"
              >
                <SituationSymbol :art="S.art" :hoch="36" />
                <span>{{ S.jedes }}<br />{{ A }} Franken</span>
              </button>
            </div>
            <div class="kasse" aria-label="Kasse">
              <div class="kasse__muenzen">
                <span v-for="i in muenzen" :key="i" class="muenze">1</span>
              </div>
              <div class="kasse__summe">Kasse: <b>{{ kasse }}</b> Franken</div>
            </div>
          </template>

          <!-- Karte 2: Preis wächst -->
          <template v-else-if="schritt === 1">
            <div class="band" aria-label="Förderband">
              <div class="band__stuecke">
                <SituationSymbol v-for="i in dazu" :key="i" :art="S.art" :hoch="46" class="stueck" />
                <span v-for="i in 3 - dazu" :key="`l${i}`" class="stueck stueck--leer" />
              </div>
              <div class="band__streifen" />
            </div>
            <div class="preiszeile">
              <span class="preis">Preis: <b>{{ kasse }}</b> Franken</span>
            </div>
            <div class="termband" aria-label="Rechnung">
              <template v-for="(t, i) in termTeile" :key="`${i}-${termTeile.length}`">
                <span v-if="i > 0" class="tb tb--op">+</span>
                <span class="tb" :class="{ 'tb--b': i === termTeile.length - 1 }">{{ t }}</span>
              </template>
            </div>
            <div class="aktion">
              <button v-if="dazu < 3" type="button" class="pruefen" :disabled="laeuft" @click="legeDazu">{{ S.stueck }} dazu</button>
              <div v-else class="wahl">
                <button
                  v-for="w in preisWahl" :key="w" type="button" class="wahl__knopf"
                  :class="{ 'wahl__knopf--ok': stand.gewaehlt === w && stand.fertig !== 'offen', 'wahl__knopf--falsch': stand.gewaehlt === w && stand.fertig === 'offen' }"
                  :disabled="laeuft || stand.fertig !== 'offen'" @click="preisAuswahl(w)"
                >{{ w }}</button>
              </div>
            </div>
          </template>

          <!-- Karte 3: Jetzt du -->
          <template v-else>
            <div class="wochen" aria-label="Wochen">
              <div v-for="i in 3" :key="i" class="woche" :class="{ 'woche--da': wochen >= i }">
                <span class="woche__name">{{ P.wort }} {{ i }}</span>
                <span v-if="wochen >= i" class="woche__zahl">{{ P.b + P.a * i }}</span>
                <span v-else class="woche__zahl woche__zahl--leer">?</span>
              </div>
            </div>
            <div class="wahl wahl--term">
              <button
                v-for="t in termWahl" :key="t" type="button" class="wahl__knopf wahl__knopf--term"
                :class="{ 'wahl__knopf--ok': stand.fertig !== 'offen' && t === richtigTerm, 'wahl__knopf--blass': stand.fertig !== 'offen' && t !== richtigTerm, 'wahl__knopf--falsch': stand.fertig === 'offen' && stand.gewaehlt === t }"
                :disabled="laeuft || stand.fertig !== 'offen'" @click="termAuswahl(t)"
              >{{ t }}</button>
            </div>
          </template>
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

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 400px; }
.feld { width: min(640px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 16px; }


.karten2 { display: flex; gap: 16px; justify-content: center; width: 100%; }
.chip { flex: 1; max-width: 280px; display: flex; align-items: center; justify-content: center; gap: 14px; padding: 16px 14px; border: 3px solid var(--aufg-gold-rand); border-radius: 16px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 22px; font-weight: 700; line-height: 1.25; text-align: left; cursor: pointer; transition: opacity 0.4s, transform 0.3s; }
.chip:disabled { cursor: default; }
.chip--ok { border-color: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.chip--blass { opacity: 0.35; transform: scale(0.96); }
.chip--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }

.kasse { width: min(440px, 100%); min-height: 150px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; padding: 12px; border: 3px solid var(--aufg-gold-rand); border-radius: 16px; background: var(--aufg-gold-hinter); }
.kasse__muenzen { display: flex; flex-wrap: wrap; gap: 6px; min-height: 90px; align-content: flex-start; }
.muenze { width: 38px; height: 38px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); border: 3px solid var(--aufg-gold-kante); color: var(--aufg-knopf-text); font-size: 18px; font-weight: 800; animation: muenze-fall 0.45s cubic-bezier(0.3, 1.3, 0.5, 1) both; }
.kasse__summe { font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); text-align: center; }
.kasse__summe b { color: var(--aufg-gold-text); font-size: 30px; }

.band { width: min(440px, 100%); }
.band__stuecke { display: flex; justify-content: space-around; align-items: flex-end; height: 56px; }
.stueck { animation: stueck-fall 0.5s cubic-bezier(0.3, 1.3, 0.5, 1) both; }
.stueck--leer { width: 38px; height: 46px; border: 3px dashed var(--aufg-gold-rand); border-radius: 10px; box-sizing: border-box; opacity: 0.4; animation: none; }
.band__streifen { height: 14px; border-radius: 7px; background: repeating-linear-gradient(90deg, var(--aufg-gold-rand) 0 18px, var(--aufg-gold-hinter) 18px 36px); }
.preiszeile { font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); }
.preis b { color: var(--aufg-gold-text); font-size: 32px; }
.termband { min-height: 56px; display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 800; color: var(--aufg-frage-text); gap: 8px; }
.tb { display: inline-block; animation: zahl-pop 0.45s ease-out both; }
.tb--b { color: var(--aufg-antwort-a-1); }
.aktion { min-height: 56px; display: flex; align-items: center; justify-content: center; }

.wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.wahl__knopf { min-width: 72px; height: 56px; padding: 0 14px; border: 0; border-radius: 14px; font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.wahl__knopf:disabled { cursor: default; }
.wahl__knopf--ok { background: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.wahl__knopf--blass { opacity: 0.35; }
.wahl__knopf--falsch { opacity: 0.45; animation: wackeln 0.45s ease-in-out; }
.wahl--term { width: min(460px, 100%); display: grid; grid-template-columns: 1fr 1fr; }
.wahl__knopf--term { height: 64px; font-size: 30px; }
.pruefen { height: 56px; min-width: 190px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }

.wochen { display: flex; gap: 14px; justify-content: center; width: 100%; }
.woche { flex: 1; max-width: 160px; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 8px; border: 3px solid var(--aufg-gold-rand); border-radius: 16px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); }
.woche--da { border-color: var(--aufg-richtig); }
.woche__name { font-size: 18px; font-weight: 700; }
.woche__zahl { font-size: 38px; font-weight: 800; height: 46px; animation: zahl-pop 0.45s ease-out both; }
.woche__zahl--leer { opacity: 0.35; animation: none; }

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
@keyframes zahl-pop { 0% { transform: scale(0.5); } 60% { transform: scale(1.3); } }
@keyframes muenze-fall { from { opacity: 0; transform: translateY(-60px) scale(0.7); } }
@keyframes stueck-fall { from { opacity: 0; transform: translateY(-50px); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .muenze, .stueck, .tb, .woche__zahl { animation: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 330px; }
  .chip { font-size: 18px; gap: 8px; padding: 12px 8px; }
  .muenze { width: 30px; height: 30px; font-size: 15px; }
  .kasse { min-height: 120px; }
  .kasse__muenzen { min-height: 72px; }
  .termband { font-size: 32px; min-height: 46px; }
  .wahl { gap: 8px; }
  .wahl__knopf { min-width: 58px; height: 52px; font-size: 24px; }
  .wahl__knopf--term { height: 56px; font-size: 26px; }
  .woche__zahl { font-size: 30px; height: 38px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
