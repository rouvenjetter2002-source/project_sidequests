<script setup lang="ts">
/* Erklärung zum Mitmachen für «Terme mit zwei Buchstaben» (Lernziel tv-7-2).
   Karte 1: Hefte (a) und Stifte (b) liegen durcheinander. Das Kind zählt die Hefte und schreibt den zusammengefassten Term.
   Karte 2: Pakete mit je einem Heft und mehreren Stiften. Das Kind zählt die Stifte und schreibt den Term der Pakete.
   Karte 3 («Jetzt du!»): Pakete und einzelne Hefte. Das Kind schreibt den Term und setzt dann Zahlen ein.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsMehrBuchstabenMitmach } from '../../api'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'
import { ta } from '../../api/vorlagenBuchstaben7'

const props = defineProps<{ daten: ErklaerungsMehrBuchstabenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const v3 = computed(() => props.daten.v % 3)
const K1 = computed(() => ([[3, 2, 2], [2, 3, 3], [4, 2, 1]] as [number, number, number][])[v3.value]) /* Karte 1: p a, q b, r a */
const K2 = computed(() => ([[2, 2], [3, 1], [2, 3]] as [number, number][])[v3.value]) /* Karte 2: k Pakete mit je 1 a und q b */
const K3 = computed(() => ([[2, 1], [3, 2], [2, 3]] as [number, number][])[v3.value]) /* Karte 3: k Pakete (a und b) und m einzelne a */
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
  if (schritt.value === 0) { const [p, q, r] = K1.value; return [{ art: 'zahl', soll: String(p + r), etikett: 'Hefte:' }, { art: 'term', soll: ta(p + r, q), etikett: 'Term:' }] }
  if (schritt.value === 1) { const [k, q] = K2.value; return [{ art: 'zahl', soll: String(k * q), etikett: 'Stifte:' }, { art: 'term', soll: ta(k, k * q), etikett: 'Term:' }] }
  const [k, m] = K3.value
  return [{ art: 'term', soll: ta(k + m, k), etikett: 'Term:' }, { art: 'zahl', soll: String(2 * (k + m) + 3 * k), etikett: 'Ergebnis:' }]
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
  eingabe.value = bereinigeTermFeld(eingabe.value + z).replace(/[c-zC-Z]/g, '').slice(0, 10)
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
  if (schritt.value === 0) { const [p, qq, r] = K1.value; return q === 0 ? `Zähle die Hefte: ${p} und ${r} kommen dazu.` : `Es gibt ${p + r} Hefte (a) und ${qq} Stifte (b). Hefte und Stifte bleiben getrennt.` }
  if (schritt.value === 1) { const [k, qq] = K2.value; return q === 0 ? `Jedes Paket hat ${qq} Stifte, es gibt ${k} Pakete.` : `Es gibt ${k} Hefte (a) und ${k * qq} Stifte (b).` }
  const [k, m] = K3.value
  return q === 0 ? `Zähle die Hefte (a): ${k} in den Paketen und ${m} einzelne. Stifte (b) gibt es ${k}.` : `Setze a = 2 und b = 3 ein: ${k + m} ⋅ 2 und ${k} ⋅ 3.`
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !t) return
  const f = frage.value
  const ok = f.art === 'term' ? termStimmt(t, f.soll) : t === f.soll
  if (ok) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return letzteFrage.value ? ende('loesung') : naechsteFrage()
  s.meldung = tipp()
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Hefte und Stifte', 'Pakete', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    const [p, q, r] = K1.value
    if (s.fertig !== 'offen') return `${p} + ${r} = ${p + r} Hefte und ${q} Stifte: ${ta(p + r, q)}.\nHefte und Stifte bleiben getrennt.`
    return s.q === 0 ? `Ein Heft ist a, ein Stift ist b. Hier liegen ${ta(p, q)} und noch ${r === 1 ? 'ein Heft' : r + ' Hefte'}.\nWie viele Hefte sind es?` : 'Die Hefte liegen jetzt zusammen.\nWie heisst der Term mit a und b?'
  }
  if (schritt.value === 1) {
    const [k, q] = K2.value
    if (s.fertig !== 'offen') return `${k} Pakete mit je 1 Heft und ${q} ${q === 1 ? 'Stift' : 'Stiften'}: ${ta(k, k * q)}.\nDie Zahl vor der Klammer gilt für jeden Teil.`
    return s.q === 0 ? `Jedes Paket hat 1 Heft (a) und ${q} ${q === 1 ? 'Stift' : 'Stifte'} (b). Es gibt ${k} Pakete.\nWie viele Stifte sind es?` : `Es gibt ${k} Hefte und ${k * q} Stifte.\nWie heisst der Term?`
  }
  const [k, m] = K3.value
  if (s.fertig !== 'offen') return `${ta(k + m, k)} mit a = 2 und b = 3: ${k + m} ⋅ 2 + ${k} ⋅ 3 = ${2 * (k + m) + 3 * k}.`
  return s.q === 0 ? `${k} Pakete mit je einem Heft und einem Stift, dazu ${m === 1 ? 'ein einzelnes Heft' : m + ' einzelne Hefte'}.\nWie heisst der Term?` : `Ein Heft kostet 2 Franken, ein Stift 3 Franken.\nWie viel kostet alles?`
})
const aufforderung = 'Tippe die Antwort ein und tippe auf «Prüfen».'
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))
const formel = computed(() => {
  if (schritt.value === 0) { const [p, q, r] = K1.value; return `${ta(p, q)} und ${r}a` }
  if (schritt.value === 1) { const [k, q] = K2.value; return `${k}(a+${q === 1 ? '' : q}b)` }
  const [k, m] = K3.value
  return `${k}(a+b)+${m === 1 ? '' : m}a`
})

/* Bild: Hefte (a) und Stifte (b) als Kästchen. Nach der ersten Frage rutschen gleiche Sorten zusammen. */
const KB = 30
interface Kasten { l: 'a' | 'b'; g: number }
const basis = computed<Kasten[]>(() => {
  const out: Kasten[] = []
  const gruppe = (n: number, l: 'a' | 'b', g: number) => { for (let i = 0; i < n; i++) out.push({ l, g }) }
  if (schritt.value === 0) { const [p, q, r] = K1.value; gruppe(p, 'a', 0); gruppe(q, 'b', 1); gruppe(r, 'a', 2) }
  else if (schritt.value === 1) { const [k, q] = K2.value; for (let g = 0; g < k; g++) { gruppe(1, 'a', g); gruppe(q, 'b', g) } }
  else { const [k, m] = K3.value; for (let g = 0; g < k; g++) { gruppe(1, 'a', g); gruppe(1, 'b', g) } gruppe(m, 'a', k) }
  return out
})
const kaestchen = computed(() => {
  const l = basis.value
  const sortiert = stand.value.q > 0 || stand.value.fertig !== 'offen'
  const n = l.length
  const pos: number[] = new Array(n).fill(0)
  const gap = 14
  let breite = 0
  if (sortiert) {
    const ordnung = [...l.keys()].sort((x, y) => (l[x].l === l[y].l ? x - y : l[x].l === 'a' ? -1 : 1))
    ordnung.forEach((id, j) => { pos[id] = j * (KB + 4) + (l[id].l === 'b' ? gap - 4 : 0) })
    breite = n * (KB + 4) - 4 + gap - 4
  } else {
    let x = 0
    let vorher = l[0].g
    l.forEach((k, id) => { if (k.g !== vorher) { x += gap - 4; vorher = k.g } pos[id] = x; x += KB + 4 })
    breite = x - 4
  }
  const x0 = (330 - breite) / 2
  return l.map((k, id) => ({ l: k.l, x: x0 + pos[id], y: 34 }))
})
const bildAlt = computed(() => (['Hefte (a) und Stifte (b) durcheinander', 'Pakete mit je einem Heft und mehreren Stiften', 'Pakete und einzelne Hefte'])[schritt.value])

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
            <div class="rz__formel">{{ formel }}</div>
            <svg class="rz__svg rz__svg--b" viewBox="0 0 330 110" role="img" :aria-label="bildAlt">
              <g v-for="(k, i) in kaestchen" :key="i" class="pk" :style="{ transform: `translate(${k.x}px, ${k.y}px)` }">
                <rect x="0" y="0" :width="KB" :height="KB" rx="7" class="pk__r" :class="{ 'pk__r--b': k.l === 'b' }" />
                <text :x="KB / 2" y="23" text-anchor="middle" class="bt__t">{{ k.l }}</text>
              </g>
            </svg>
          </div>

          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`mb-eingabe-${schritt}`">{{ frage.etikett }}</label>
            <input
              :id="`mb-eingabe-${schritt}`" :key="schritt + '-' + stand.q" ref="feld" v-model="eingabe" class="eingabe" :class="{ 'eingabe--falsch': falschWackeln }" type="text"
              inputmode="text" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="laeuft"
              @input="eingabe = bereinigeTermFeld(eingabe)"
            />
            <button v-for="h in ['a', 'b']" :key="h" v-show="frage.art === 'term'" type="button" class="hoch2" :aria-label="`Buchstabe ${h} schreiben`" :disabled="laeuft" @click="setze(h)">{{ h }}</button>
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
