<script setup lang="ts">
/* Erklärung zum Mitmachen für «Eine Formel nach einer Grösse auflösen» (Lernziel tv-7-6).
   Karte 1: Ein Rechteck aus Kästchen. Fläche und eine Seite sind bekannt, das Kind rechnet die andere Seite.
   Karte 2: A = ab. Das Kind schreibt auf, wie man b und a berechnet. Die umgestellte Formel erscheint.
   Karte 3 («Jetzt du!»): u = 2a+2b nach a umstellen und danach Zahlen einsetzen.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsUmstellenMitmach } from '../../api'
import { bereinigeFormelFeld, formelStimmt } from '../../api/formelUmstellen'

const props = defineProps<{ daten: ErklaerungsUmstellenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const v3 = computed(() => props.daten.v % 3)
/* Karte 1: zwei Rechtecke mit Fläche A, Seite a, gesuchter Seite b */
const R1 = computed(() => ([[[24, 4], [20, 5]], [[15, 3], [12, 4]], [[18, 3], [16, 2]]] as [number, number][][])[v3.value])
/* Karte 3: u und b gegeben, gesucht a */
const U3 = computed(() => ([[30, 7], [24, 5], [28, 6]] as [number, number][])[v3.value])
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '' })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

interface Frage { art: 'zahl' | 'term'; soll: string; etikett: string }
const fragen = computed<Frage[]>(() => {
  if (schritt.value === 0) return R1.value.map(([A, a]) => ({ art: 'zahl' as const, soll: String(A / a), etikett: 'Seite:' }))
  if (schritt.value === 1) return [{ art: 'term', soll: 'A:a', etikett: 'b =' }, { art: 'term', soll: 'A:b', etikett: 'a =' }]
  const [u, b] = U3.value
  return [{ art: 'term', soll: '(u−2b):2', etikett: 'a =' }, { art: 'zahl', soll: String((u - 2 * b) / 2), etikett: 'a =' }]
})
const frage = computed(() => fragen.value[stand.value.q])
const letzteFrage = computed(() => stand.value.q === fragen.value.length - 1)
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && !laeuft.value)

watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

function setze(z: string) {
  eingabe.value = bereinigeFormelFeld(eingabe.value + z)
  nextTick(() => feld.value?.focus())
}
async function ende(art: 'richtig' | 'loesung') {
  stand.value.fertig = art
  stand.value.meldung = ''
  laeuft.value = true
  await warte(art === 'richtig' ? 1200 : 1300)
  laeuft.value = false
}
async function naechsteFrage() {
  const s = stand.value
  s.q += 1
  s.fehler = 0
  s.meldung = ''
  eingabe.value = ''
  laeuft.value = true
  await warte(900)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
function tipp(): string {
  const q = stand.value.q
  if (schritt.value === 0) { const [A, a] = R1.value[q]; return `Die Fläche ${A} verteilt sich auf Reihen mit je ${a} Kästchen. Wie viele Reihen sind es?` }
  if (schritt.value === 1) return q === 0 ? 'b wird in der Formel mit a malgenommen. Das Gegenteil von Malnehmen ist Teilen. Teile durch a.' : 'a wird in der Formel mit b malgenommen. Teile durch b.'
  const [u, b] = U3.value
  return q === 0 ? 'Zuerst 2b auf beiden Seiten abziehen, dann beide Seiten durch 2 teilen. Der Teil vor dem Teilen kommt in eine Klammer.' : `Setze u = ${u} und b = ${b} ein: ${u} minus 2 mal ${b}, dann durch 2.`
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !t) return
  const f = frage.value
  const ok = f.art === 'term' ? formelStimmt(t, f.soll) : t === f.soll
  if (ok) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return letzteFrage.value ? ende('loesung') : naechsteFrage()
  s.meldung = tipp()
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Mit Zahlen', 'Mit Buchstaben', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    const [A, a] = R1.value[s.q]
    if (s.fertig !== 'offen') return `${A} : ${a} = ${A / a}. Das Gegenteil von Malnehmen ist Teilen.\nSo findet man die andere Seite.`
    return s.q === 0 ? `Ein Rechteck hat die Fläche ${A}. Eine Seite ist ${a} lang.\nWie lang ist die andere Seite?` : `Ein anderes Rechteck: Fläche ${A}, eine Seite ${a}.\nWie lang ist die andere Seite?`
  }
  if (schritt.value === 1) {
    if (s.fertig !== 'offen') return 'b = A:a und a = A:b.\nTeile durch die andere Seite.'
    return s.q === 0 ? 'Es gilt A = ab. Dasselbe wie mit Zahlen, nur mit Buchstaben.\nWie berechnet man b?' : 'Jetzt ist a gesucht.\nWie berechnet man a?'
  }
  const [u, b] = U3.value
  if (s.fertig !== 'offen') return `${u} − 2 ⋅ ${b} = ${u - 2 * b}. ${u - 2 * b} : 2 = ${(u - 2 * b) / 2}.\nDie Formel stimmt mit Zahlen.`
  return s.q === 0 ? 'Der Umfang eines Rechtecks: u = 2a+2b.\nWie berechnet man a?' : `Setze u = ${u} und b = ${b} ein.\nWie gross ist a?`
})
const aufforderung = 'Tippe die Antwort ein und tippe auf «Prüfen».'
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

/* Bild Karte 1: Rechteck aus Kästchen. Die gesuchten Reihen leuchten nach der Lösung. */
const ZS = computed(() => { const [A, a] = R1.value[Math.min(stand.value.q, 1)]; return Math.floor(Math.min(110 / (A / a), 150 / Math.max(a, 1), 26)) })
const gel = computed(() => stand.value.fertig !== 'offen')
const zellen = computed(() => {
  const [A, a] = R1.value[Math.min(stand.value.q, 1)]
  const b = A / a
  const z = ZS.value
  const x0 = (330 - a * z) / 2
  const out: { x: number; y: number; neu: boolean; k: string }[] = []
  for (let r = 0; r < b; r++) for (let c = 0; c < a; c++) out.push({ x: x0 + c * z, y: 6 + r * z, neu: r >= 1, k: `${r}-${c}` })
  return out
})
const unterText = computed(() => { const [A, a] = R1.value[Math.min(stand.value.q, 1)]; return `Fläche ${A}, Seite ${a}` })

/* Bild Karten 2 und 3: Formelzeilen, die nacheinander erscheinen */
const zeilen = computed(() => {
  const s = stand.value
  const fertig = s.fertig !== 'offen'
  if (schritt.value === 1) {
    return [
      { text: 'A = ab', an: true },
      { text: 'b = A : a', an: s.q > 0 || fertig },
      { text: 'a = A : b', an: fertig },
    ]
  }
  const [u, b] = U3.value
  return [
    { text: 'u = 2a+2b', an: true },
    { text: 'u − 2b = 2a', an: s.q > 0 || fertig },
    { text: 'a = (u − 2b) : 2', an: s.q > 0 || fertig },
    { text: fertig ? `a = (${u} − 2 ⋅ ${b}) : 2 = ${(u - 2 * b) / 2}` : ' ', an: fertig },
  ]
})
const bildAlt = computed(() => 'Rechteck aus Kästchen mit bekannter Fläche und Seite')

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
          <div class="rz">
            <svg v-if="schritt === 0" class="rz__svg rz__svg--b" viewBox="0 0 330 150" role="img" :aria-label="bildAlt">
              <rect v-for="z in zellen" :key="z.k" :x="z.x" :y="z.y" :width="ZS" :height="ZS" class="gz" :class="{ 'gz--neu': z.neu, 'gz--aus': z.neu && !gel }" />
              <text x="165" y="146" text-anchor="middle" class="bt__t">{{ unterText }}</text>
            </svg>
            <div v-else class="zeilen">
              <div v-for="(z, i) in zeilen" :key="i" class="fz" :class="{ 'fz--an': z.an, 'fz--rand': i === 0 }">{{ z.text }}</div>
            </div>
          </div>

          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`um-eingabe-${schritt}`">{{ frage.etikett }}</label>
            <input
              :id="`um-eingabe-${schritt}`" :key="schritt + '-' + stand.q" ref="feld" v-model="eingabe" class="eingabe" :class="{ 'eingabe--falsch': falschWackeln }" type="text"
              inputmode="text" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="laeuft"
              @input="eingabe = bereinigeFormelFeld(eingabe)"
            />
            <button v-for="h in [':', '(', ')']" :key="h" v-show="frage.art === 'term'" type="button" class="hoch2" :aria-label="`Zeichen ${h} schreiben`" :disabled="laeuft" @click="setze(h)">{{ h }}</button>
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
.rz__svg--b { height: 190px; width: 330px; }
@media (max-width: 760px) { .rz__svg--b { height: 150px; width: 100%; } }
.hoch2 { height: 56px; min-width: 60px; padding: 0 12px; box-sizing: border-box; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 24px; font-weight: 800; cursor: pointer; }
.hoch2:disabled { opacity: 0.5; cursor: not-allowed; }
@media (max-width: 760px) { .hoch2 { height: 50px; min-width: 52px; font-size: 20px; } }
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


.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 34px; }
.etikett2 { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--term { width: 150px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen--klein { min-width: 120px; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 12px; }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }



.rz { width: min(600px, 100%); min-height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.rz__zeile { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; }
.rz__zeile--falsch { animation: wackeln 0.45s ease-in-out; }
.seg { min-width: 54px; height: 60px; padding: 0 14px; box-sizing: border-box; display: grid; place-items: center; border-radius: 14px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); animation: bereit 0.5s ease-out; transition: background 0.4s, border-color 0.4s; }
.seg--klick { cursor: pointer; background: var(--aufg-antwort-a-1); color: var(--aufg-knopf-text); }
.seg--klick:hover:not(:disabled) { transform: translateY(-2px); }
.seg--klick:disabled { cursor: default; }
.seg--aktiv { background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
.seg--erg { background: transparent; border-color: transparent; color: var(--aufg-richtig); }
.rz__wert { font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); }

.rz__formel { font-size: 28px; font-weight: 800; color: var(--aufg-gold-text); min-height: 36px; }
.zeilen { display: flex; flex-direction: column; align-items: center; gap: 6px; min-height: 170px; justify-content: center; }
.rz__svg { width: min(330px, 100%); height: 150px; display: block; }
.fk__f { fill: var(--aufg-antwort-a-1); fill-opacity: 0.4; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.5s; }
.fk__f--an { fill-opacity: 0.85; }
.fk__teil { stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 60; stroke-dashoffset: 60; transition: stroke-dashoffset 0.8s ease-out; }
.fk__teil--an { stroke-dashoffset: 0; }
.qd { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-gold-rand); stroke-width: 1; transition: fill 0.5s, r 0.5s, opacity 0.5s; }
.qd--neu { fill: var(--aufg-antwort-b-1); }
.qd--aus { opacity: 0; }
.qd--zeile { fill: var(--aufg-richtig); }
.fk__sp { fill: var(--aufg-antwort-b-1); fill-opacity: 0.0; transition: fill-opacity 0.5s; }
.fk__sp--an { fill-opacity: 0.7; }
.fl__rahmen { fill: var(--aufg-antwort-a-1); fill-opacity: 0.35; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.6s; }
.fl__rahmen--an { fill-opacity: 0.8; }
.fl__seite { stroke: var(--aufg-gold-rand); stroke-width: 6; stroke-linecap: round; transition: stroke 0.4s; }
.fl__seite--an { stroke: var(--aufg-antwort-b-1); stroke-width: 9; }
.fl__t { font-size: 26px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; }
.seg--richtig { background: var(--aufg-richtig); border-color: transparent; color: var(--aufg-knopf-text); }
.fig { transition: opacity 0.6s; }
.fig--aus { opacity: 0.0; }
.fk__tt { font-size: 13px; font-weight: 700; fill: var(--aufg-frage-text); font-family: inherit; }
.tab { display: flex; flex-direction: column; gap: 6px; }
.tab__z { display: flex; gap: 6px; align-items: center; }
.tab__k { width: 78px; text-align: right; padding-right: 8px; font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.tab__c { width: 56px; height: 46px; display: grid; place-items: center; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.tab__z:nth-child(3) .tab__c { transition: background 0.6s, opacity 0.6s; opacity: 0.55; }
.tab--fertig .tab__z:nth-child(3) .tab__c { opacity: 1; background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
@media (max-width: 760px) { .tab__k { width: 62px; font-size: 17px; } .tab__c { width: 46px; height: 42px; font-size: 21px; } }
.bt { stroke: var(--aufg-gold-rand); stroke-width: 3; fill-opacity: 0.35; transition: fill-opacity 0.6s; }
.bt--gross { fill: var(--aufg-antwort-a-1); fill-opacity: 0.8; }
.bt--rechteck { fill: var(--aufg-antwort-b-1); }
.bt--klein { fill: var(--aufg-richtig); }
.bt--an { fill-opacity: 0.9; }
.bt__t { font-size: 22px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; }
.kach { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.kach__kopf { font-size: 30px; font-weight: 800; color: var(--aufg-gold-text); }
.kach__reihe { display: flex; align-items: center; justify-content: center; gap: 6px; }
.kach__plus { font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.kachel { min-width: 56px; height: 56px; padding: 0 10px; box-sizing: border-box; display: grid; place-items: center; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); font-size: 24px; font-weight: 800; color: var(--aufg-knopf-text); animation: bereit 0.5s ease-out; }
.kachel--gross { background: var(--aufg-antwort-a-1); }
.kachel--rechteck { background: var(--aufg-antwort-b-1); }
.kachel--klein { background: var(--aufg-richtig); }
@media (max-width: 760px) { .kachel { min-width: 44px; height: 48px; font-size: 20px; padding: 0 6px; } .kach__kopf { font-size: 24px; } .kach__plus { font-size: 20px; } .kach__reihe { gap: 4px; } }
.loch { fill: var(--aufg-hinter, #1b2437); fill-opacity: 0; stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 6 4; transition: fill-opacity 0.6s, stroke-opacity 0.6s; stroke-opacity: 0; }
.loch--da { fill-opacity: 0.85; stroke-opacity: 1; }
.loch--weg { fill-opacity: 1; }
.zahl--aus { opacity: 0; }
.rechteck--strich { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 8 5; }
.dreieck { fill: var(--aufg-antwort-b-1); fill-opacity: 0.45; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.6s; }
.dreieck--an { fill-opacity: 0.95; }
.hoehe { stroke: var(--aufg-gold-rand); stroke-width: 2; stroke-dasharray: 6 4; }
.kt { fill: var(--aufg-antwort-a-1); fill-opacity: 0.55; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill 0.5s, fill-opacity 0.5s; }
.kt--an { fill: var(--aufg-antwort-b-1); fill-opacity: 0.95; }
.kt--neu { fill: var(--aufg-richtig); fill-opacity: 0.95; }
.zl { fill: var(--aufg-antwort-a-1); fill-opacity: 0.85; stroke: var(--aufg-gold-rand); stroke-width: 1.5; transition: fill 0.5s, fill-opacity 0.6s; }
.zl--neu { fill: var(--aufg-antwort-b-1); }
.zl--b { fill: var(--aufg-antwort-b-1); fill-opacity: 0.45; }
.zl--halb { fill-opacity: 0.9; }
.fz { font-size: 30px; font-weight: 800; color: var(--aufg-gold-text); opacity: 0; transition: opacity 0.6s; min-height: 38px; }
.fz--an { opacity: 1; }
.fz--rand { color: var(--aufg-frage-text); }
.gz { fill: var(--aufg-antwort-a-1); fill-opacity: 0.8; stroke: var(--aufg-gold-rand); stroke-width: 1.5; transition: fill-opacity 0.6s, opacity 0.6s; }
.gz--neu { fill: var(--aufg-antwort-b-1); }
.gz--aus { opacity: 0.12; }
.pk { transition: transform 0.7s ease-in-out, opacity 0.5s; }
.pk__r { fill: var(--aufg-antwort-a-1); fill-opacity: 0.85; stroke: var(--aufg-gold-rand); stroke-width: 2.5; }
.pk__r--b { fill: var(--aufg-antwort-b-1); }
.pk__r--c { fill: var(--aufg-richtig); }
.pk--aus { opacity: 0; }
.sch { fill: var(--aufg-antwort-a-1); fill-opacity: 0.7; stroke: var(--aufg-gold-rand); stroke-width: 1.5; opacity: 0; transform: translateY(-14px); transition: opacity 0.5s, transform 0.5s; }
.sch--an { opacity: 1; transform: translateY(0); }
.kk { fill: var(--aufg-antwort-a-1); fill-opacity: 0.8; stroke: var(--aufg-gold-rand); stroke-width: 3; }
.kk--op { fill: var(--aufg-antwort-b-1); }
.kk__w { opacity: 0; transition: opacity 0.5s; }
.kk__w--an { opacity: 1; }
.kk__pf { stroke: var(--aufg-gold-rand); stroke-width: 3; fill: var(--aufg-gold-rand); }
@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .seg { animation: none; } }

@media (max-width: 760px) {
  .rz { min-height: 220px; }
  .rz__svg { height: 100px; }
  .rz { gap: 8px; }
  .rz__zeile--wahl { flex-wrap: nowrap; gap: 6px; }
  .rz__zeile--wahl .seg { font-size: 17px; height: 46px; padding: 0 8px; min-width: 0; white-space: nowrap; flex: none; }
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .seg { min-width: 42px; height: 50px; padding: 0 9px; font-size: 24px; }
  .rz__wert { font-size: 20px; }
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
