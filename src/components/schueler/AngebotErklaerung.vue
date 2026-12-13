<script setup lang="ts">
/* Erklärung zum Mitmachen für «Welches Angebot ist günstiger?» (Lernziel tv-3-5).
   Karte 1: Das Kind zahlt in zwei Kassen ein (Grundpreis, dann Stück für Stück) und wählt das günstigere Angebot.
   Karte 2: Das Kind geht Stück für Stück weiter und wählt, wann beide gleich viel kosten. Danach laufen die Kassen bis dahin.
   Karte 3 («Jetzt du!»): Eine andere Situation. Das Kind wählt, bei wie vielen Stück beide gleich viel kosten.
   Zwei Versuche: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ErklaerungsAngebotMitmach } from '../../api'
import SituationSymbol from './SituationSymbol.vue'

const props = defineProps<{ daten: ErklaerungsAngebotMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

interface Fall { er: 'er' | 'es'; a: string; b: string; art: 'becher' | 'pizza' | 'uhr' | 'karte'; basis: string; stueck: string; dativ: string; dazu: string; naechste: string; a1: number; b1: number; a2: number; b2: number }
const VELO: Fall = { er: 'er', a: 'Laden A', b: 'Laden B', art: 'uhr', basis: 'Grundpreis', stueck: 'Stunde', dativ: 'Stunden', dazu: 'Stunde dazu', naechste: 'Nächste Stunde', a1: 3, b1: 4, a2: 2, b2: 10 }
const KURS: Fall = { er: 'er', a: 'Kurs A', b: 'Kurs B', art: 'karte', basis: 'Grundgebühr', stueck: 'Lektion', dativ: 'Lektionen', dazu: 'Lektion dazu', naechste: 'Nächste Lektion', a1: 4, b1: 6, a2: 2, b2: 14 }
const ABO: Fall = { er: 'es', a: 'Abo A', b: 'Abo B', art: 'becher', basis: 'Grundpreis', stueck: 'Gigabyte', dativ: 'Gigabyte', dazu: 'Gigabyte dazu', naechste: 'Nächstes Gigabyte', a1: 3, b1: 5, a2: 1, b2: 11 }
const VARIANTEN: [Fall, Fall][] = [[VELO, KURS], [ABO, VELO], [KURS, ABO]]
const F1 = computed(() => VARIANTEN[props.daten.v % 3][0])
const F3 = computed(() => VARIANTEN[props.daten.v % 3][1])
const gleichN = (f: Fall) => (f.b2 - f.b1) / (f.a1 - f.a2)
const preis = (f: Fall, ab: 'a' | 'b', n: number) => (ab === 'a' ? f.a1 * n + f.b1 : f.a2 * n + f.b2)

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const F = computed(() => (schritt.value === 2 ? F3.value : F1.value))
const NG = computed(() => gleichN(F.value))

const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; gewaehlt: number | string | null }[]>([
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
/* Karte 1: Schritte 0 (noch nichts), 1 (Grundpreis), 2 und 3 (Stück). Karte 2 und 3: n = Anzahl Stück, die gezeigt wird. */
const tipps = ref(0)
const n = ref(0)
let alive = true
onBeforeUnmount(() => { alive = false })
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const anzeigeN = computed(() => (schritt.value === 0 ? Math.max(0, tipps.value - 1) : n.value))
const gezeigt = computed(() => schritt.value !== 0 || tipps.value > 0)
const pA = computed(() => (gezeigt.value ? preis(F.value, 'a', anzeigeN.value) : 0))
const pB = computed(() => (gezeigt.value ? preis(F.value, 'b', anzeigeN.value) : 0))
const skala = computed(() => (schritt.value === 0 ? Math.max(preis(F.value, 'a', 2), preis(F.value, 'b', 2)) : Math.max(preis(F.value, 'a', NG.value), preis(F.value, 'b', NG.value))) * 1.08)
const hoeheA = computed(() => `${Math.round((pA.value / skala.value) * 100)}%`)
const hoeheB = computed(() => `${Math.round((pB.value / skala.value) * 100)}%`)
const beideGleich = computed(() => gezeigt.value && pA.value === pB.value && schritt.value > 0 && anzeigeN.value > 0)

const wahlZahlen = computed(() => {
  const g = NG.value
  return [...new Set([g - 1, g, g + 1, g + 2].filter((x) => x > 0))].sort((p, q) => p - q)
})

function endzustand() {
  if (schritt.value === 0) tipps.value = 3
  else n.value = NG.value
}
watch(schritt, () => {
  laeuft.value = false
  tipps.value = 0
  n.value = schritt.value === 1 ? 0 : 0
  if (stand.value.fertig !== 'offen') endzustand()
}, { immediate: true })

async function weiterZaehlen() {
  if (laeuft.value) return
  if (schritt.value === 0) {
    if (tipps.value >= 3) return
    tipps.value += 1
  } else if (schritt.value === 1) {
    if (n.value >= 2) return
    n.value += 1
  }
  laeuft.value = true
  await warte(750)
  laeuft.value = false
}
const kannZaehlen = computed(() => (schritt.value === 0 ? tipps.value < 3 : schritt.value === 1 ? n.value < 2 : false))

/* Karte 1: Wahl A, B oder gleich */
const guenstiger = computed(() => {
  const x = preis(F1.value, 'a', 2), y = preis(F1.value, 'b', 2)
  return x < y ? 'a' : x > y ? 'b' : 'gleich'
})
async function waehleAngebot(w: 'a' | 'b' | 'gleich') {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen' || tipps.value < 3) return
  s.gewaehlt = w
  if (w === guenstiger.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    laeuft.value = true
    await warte(900)
    if (alive && schritt.value === 0) laeuft.value = false
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.meldung = ''
    s.gewaehlt = guenstiger.value
    laeuft.value = true
    await warte(1000)
    if (alive && schritt.value === 0) laeuft.value = false
    return
  }
  const f = F1.value
  s.meldung = `${f.a}: ${f.b1} + ${f.a1} + ${f.a1}. ${f.b}: ${f.b2} + ${f.a2} + ${f.a2}. Rechne beide aus.`
}
/* Karte 2 und 3: Wahl der Anzahl */
async function waehleZahl(w: number) {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen') return
  if (schritt.value === 1 && n.value < 2) return
  s.gewaehlt = w
  const mein = schritt.value
  if (w === NG.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    await bisGleich(mein)
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.fertig = 'loesung'
    s.meldung = ''
    s.gewaehlt = NG.value
    await bisGleich(mein)
    return
  }
  const f = F.value
  s.meldung = mein === 1
    ? `${f.a} liegt am Anfang ${f.b2 - f.b1} Franken zurück. Mit ${f.stueck === 'Gigabyte' ? 'jedem Gigabyte' : `jeder ${f.stueck}`} holt ${f.er} ${f.a1 - f.a2} Franken auf.`
    : `Nach 1 ${f.stueck}: ${f.a} kostet ${f.a1 + f.b1}, ${f.b} kostet ${f.a2 + f.b2}. Wie geht es weiter?`
}
async function bisGleich(mein: number) {
  laeuft.value = true
  await warte(300)
  for (let i = n.value + 1; i <= NG.value; i++) {
    if (!alive || schritt.value !== mein) return
    n.value = i
    await warte(800)
  }
  await warte(400)
  if (alive && schritt.value === mein) laeuft.value = false
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Beide ausrechnen', 'Wann sind beide gleich?', 'Jetzt du!'])[schritt.value])
const unterschied = computed(() => {
  const d = Math.abs(pA.value - pB.value)
  if (d === 0) return 'Beide kosten gleich viel.'
  return `${pA.value < pB.value ? F.value.a : F.value.b} ist ${d} Franken günstiger.`
})
const satz = computed(() => {
  const s = stand.value
  const f = F.value
  if (schritt.value === 0) {
    if (s.fertig !== 'offen') return `${f.a} kostet ${preis(f, 'a', 2)} Franken, ${f.b} kostet ${preis(f, 'b', 2)} Franken.\n${guenstiger.value === 'gleich' ? 'Beide kosten gleich viel.' : `${guenstiger.value === 'a' ? f.a : f.b} ist günstiger.`}`
    if (tipps.value === 0) return `Zahle bei beiden ein. Wer ist bei 2 ${f.dativ} günstiger?`
    if (tipps.value === 1) return 'Der Grundpreis ist eingezahlt.'
    if (tipps.value === 2) return `Nach 1 ${f.stueck}.`
    return `Wer ist bei 2 ${f.dativ} günstiger?`
  }
  if (schritt.value === 1) {
    if (s.fertig !== 'offen') return `Bei ${NG.value} ${f.dativ} kosten beide ${preis(f, 'a', NG.value)} Franken.\n${f.a} holt pro ${f.stueck} ${f.a1 - f.a2} Franken auf.`
    if (n.value < 2) return `Gehe ${f.stueck} für ${f.stueck} weiter. Wann kosten beide gleich viel?`
    return `Bei wie vielen ${f.dativ} kosten beide gleich viel?`
  }
  if (s.fertig !== 'offen') return `Bei ${NG.value} ${f.dativ} kosten beide ${preis(f, 'a', NG.value)} Franken.`
  return `Bei wie vielen ${f.dativ} kosten beide gleich viel?`
})
const aufforderung = computed(() => (kannZaehlen.value ? (schritt.value === 0 ? 'Tippe auf den Knopf.' : `Tippe auf «${F.value.naechste}».`) : 'Wähle eine Antwort.'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))
const knopfText = computed(() => (schritt.value === 0 ? (tipps.value === 0 ? 'Grundpreis einzahlen' : F.value.dazu) : F.value.naechste))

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
          <div class="kassen">
            <div class="kasse" :class="{ 'kasse--gleich': beideGleich, 'kasse--ok': schritt === 0 && stand.fertig !== 'offen' && guenstiger === 'a' }">
              <div class="kasse__kopf"><SituationSymbol :art="F.art" :hoch="26" /><b>{{ F.a }}</b></div>
              <div class="kasse__regel">{{ F.b1 > 0 ? `${F.b1} Franken ${F.basis}` : '' }}<br />{{ F.a1 }} Franken pro {{ F.stueck }}</div>
              <div class="saeule"><div class="saeule__fuell" :style="{ height: hoeheA }" /></div>
              <div class="kasse__zahl">{{ gezeigt ? pA : '?' }}</div>
            </div>
            <div class="kasse" :class="{ 'kasse--gleich': beideGleich, 'kasse--ok': schritt === 0 && stand.fertig !== 'offen' && guenstiger === 'b' }">
              <div class="kasse__kopf"><SituationSymbol :art="F.art" :hoch="26" /><b>{{ F.b }}</b></div>
              <div class="kasse__regel">{{ F.b2 > 0 ? `${F.b2} Franken ${F.basis}` : '' }}<br />{{ F.a2 }} Franken pro {{ F.stueck }}</div>
              <div class="saeule"><div class="saeule__fuell saeule__fuell--b" :style="{ height: hoeheB }" /></div>
              <div class="kasse__zahl">{{ gezeigt ? pB : '?' }}</div>
            </div>
          </div>
          <p v-if="schritt === 1 && n > 0" class="unterschied">{{ unterschied }}</p>
          <p v-else class="unterschied unterschied--leer">&nbsp;</p>

          <div class="aktion">
            <button v-if="kannZaehlen" type="button" class="pruefen" :disabled="laeuft" @click="weiterZaehlen">{{ knopfText }}</button>
            <div v-else-if="schritt === 0" class="wahl">
              <button
                v-for="w in (['a', 'b', 'gleich'] as const)" :key="w" type="button" class="wahl__knopf wahl__knopf--text"
                :class="{ 'wahl__knopf--ok': stand.fertig !== 'offen' && w === guenstiger, 'wahl__knopf--blass': stand.fertig !== 'offen' && w !== guenstiger, 'wahl__knopf--falsch': stand.fertig === 'offen' && stand.gewaehlt === w }"
                :disabled="laeuft || stand.fertig !== 'offen'" @click="waehleAngebot(w)"
              >{{ w === 'a' ? F.a : w === 'b' ? F.b : 'Gleich' }}</button>
            </div>
            <div v-else class="wahl">
              <button
                v-for="w in wahlZahlen" :key="w" type="button" class="wahl__knopf"
                :class="{ 'wahl__knopf--ok': stand.gewaehlt === w && stand.fertig !== 'offen', 'wahl__knopf--falsch': stand.gewaehlt === w && stand.fertig === 'offen' }"
                :disabled="laeuft || stand.fertig !== 'offen'" @click="waehleZahl(w)"
              >{{ w }}</button>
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
.er__melde { display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 440px; }
.feld { width: min(640px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px; }

.kassen { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; width: 100%; }
.kasse { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 10px; border: 3px solid var(--aufg-gold-rand); border-radius: 16px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); transition: border-color 0.3s, background 0.3s; }
.kasse--gleich, .kasse--ok { border-color: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.kasse__kopf { display: flex; align-items: center; gap: 8px; font-size: 20px; }
.kasse__regel { min-height: 44px; font-size: 16px; font-weight: 600; text-align: center; line-height: 1.3; opacity: 0.85; }
.saeule { width: 56px; height: 140px; display: flex; align-items: flex-end; border-radius: 10px; background: var(--aufg-gold-hinter); overflow: hidden; }
.saeule__fuell { width: 100%; border-radius: 8px 8px 0 0; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); transition: height 0.6s ease-out; }
.saeule__fuell--b { background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); }
.kasse__zahl { font-size: 36px; font-weight: 800; height: 44px; }
.unterschied { margin: 0; min-height: 30px; font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); animation: satz-rein 0.3s ease-out; }
.unterschied--leer { animation: none; }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.wahl__knopf { min-width: 72px; height: 56px; padding: 0 14px; border: 0; border-radius: 14px; font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.wahl__knopf--text { font-size: 20px; }
.wahl__knopf:disabled { cursor: default; }
.wahl__knopf--ok { background: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.wahl__knopf--blass { opacity: 0.35; }
.wahl__knopf--falsch { opacity: 0.45; animation: wackeln 0.45s ease-in-out; }
.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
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
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .unterschied { animation: none; } .saeule__fuell { transition: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .kassen { gap: 10px; }
  .kasse { padding: 10px 6px; }
  .kasse__kopf { font-size: 17px; }
  .kasse__regel { font-size: 14px; min-height: 38px; }
  .saeule { height: 100px; width: 46px; }
  .kasse__zahl { font-size: 30px; height: 38px; }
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
