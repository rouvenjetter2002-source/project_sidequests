<script setup lang="ts">
/* Die Bilder der Erklärungen zu Grundoperationen, Level 5: Geschichte mit Streifen, Kassenzettel, Kosten und Kasse, Angebote.
   «fertig»: Die Karte ist gelöst, jetzt bewegt sich das Bild zur Antwort. Alle Bilder behalten dabei ihre Grösse. */
import { computed } from 'vue'
import type { Geschichte, GrundBild5 } from '../../api/erklaerungGrund5'
import type { Wechsel } from '../../api/erklaerungGrund3'
import type { Teil } from '../../api/erklaerungGrund4'
import { tausender } from '../../api/zahlAnzeige'
import GrundStreifen from './GrundStreifen.vue'
import GrundTueten from './GrundTueten.vue'

const props = defineProps<{ bild: GrundBild5; fertig: boolean; getippt: number[] }>()
const emit = defineEmits<{ tippen: [i: number] }>()
const txt = (w: Wechsel) => (props.fertig ? w.d ?? w.t : w.t)
const neu = (w: Wechsel) => props.fertig && w.d !== undefined
const geschichte = computed<Geschichte | null>(() => ('text' in props.bild ? props.bild.text : null))
const lang = (t: Teil[]): number => t.reduce((n, x) => n + ('tuete' in x ? lang(x.tuete) + 2 : 1), 0)
const gratis = (i: number) => props.bild.art === 'kasse' && !!props.bild.waren?.fr3 && i % 3 === 2 && (!props.bild.tippbar || props.fertig)

/* Kosten und Kasse: beide im gleichen Massstab */
const vergleich = computed(() => {
  const b = props.bild
  if (b.art !== 'vergleich') return null
  const kosten = b.kosten.reduce((x, y) => x + y, 0)
  const ganz = Math.max(kosten, b.kasse)
  const p = (n: number) => `${(n / ganz) * 100}%`
  return { teile: b.kosten.map(p), kasse: p(b.kasse), ende: p(Math.min(kosten, b.kasse)), breite: p(Math.abs(kosten - b.kasse)), oben: kosten < b.kasse }
})
</script>

<template>
  <div class="g5">
    <p v-if="geschichte" class="g5-text" :class="{ 'g5-text--tippen': bild.art === 'geschichte' && bild.tippbar }">
      <template v-for="(s, i) in geschichte.stuecke" :key="i">
        <button v-if="bild.art === 'geschichte' && bild.tippbar && s.nr >= 0 && !s.weg" type="button" class="g5-angabe" :class="{ 'g5-weg': fertig && getippt.includes(s.nr) }" :aria-pressed="getippt.includes(s.nr)" :disabled="fertig" :data-op="s.nr" @click="emit('tippen', s.nr)">{{ s.t }}</button>
        <span v-else :class="{ 'g5-weg': s.weg, 'g5-neu': s.neu }"><s v-if="s.alt">{{ s.alt }}</s>{{ s.t }}</span>
      </template>
      <b v-if="geschichte.frage" class="g5-frage">{{ geschichte.frage }}</b>
    </p>

    <template v-if="bild.art === 'geschichte'">
      <ol v-if="bild.plan" class="g5-plan" :class="{ 'g5-plan--drei': bild.plan.length > 2 }" aria-label="Dein Plan">
        <li v-for="(p, i) in bild.plan" :key="i" :class="{ 'g5-plan--an': p.an, 'g5-plan--neu': neu(p) }"><b :key="txt(p)" :class="{ 'g5-auf': neu(p) }">{{ txt(p) }}</b></li>
      </ol>
      <div v-if="bild.rechnung" class="g5-rechnung" :class="{ 'g5-rechnung--lang': lang(bild.rechnung.nach) > 6 }"><GrundTueten :key="String(fertig)" :teile="fertig ? bild.rechnung.nach : bild.rechnung.vor" /></div>
      <div v-if="bild.streifen" class="g5-streifen" :class="{ 'g5-streifen--zu': bild.spaet && !fertig }" :aria-hidden="bild.spaet && !fertig">
        <GrundStreifen :key="bild.spaet ? String(fertig) : ''" :streifen="fertig && bild.danach ? bild.danach : bild.streifen" :fertig="fertig" />
      </div>
    </template>

    <template v-else-if="bild.art === 'kasse'">
      <div class="g5-zettel" role="group" aria-label="Kassenzettel">
        <template v-for="(z, i) in bild.zeilen" :key="i">
          <p v-if="z.summe && bild.aktion" class="g5-aktion">{{ bild.aktion }}</p>
          <div class="g5-zeile" :class="{ 'g5-zeile--an': z.an, 'g5-zeile--summe': z.summe }">
            <span>
              <template v-if="z.summe">{{ z.name }}</template>
              <template v-else>
                <b :key="`a${txt(z.anzahl)}`" :class="{ 'g5-fleck': z.fleck === 'anzahl' && !txt(z.anzahl), 'g5-auf': neu(z.anzahl) }">{{ txt(z.anzahl) }}</b> {{ z.name }} zu
                <b :key="`p${txt(z.preis)}`" :class="{ 'g5-fleck': z.fleck === 'preis' && !txt(z.preis), 'g5-auf': neu(z.preis) }">{{ txt(z.preis) }}</b> Fr.
              </template>
            </span>
            <b :key="txt(z.r)" class="g5-betrag" :class="{ 'g5-ankunft': neu(z.r) }">{{ txt(z.r) }}</b>
          </div>
        </template>
      </div>
      <div v-if="bild.waren" class="g5-waren" :class="{ 'g5-waren--weg': fertig && !bild.tippbar && !bild.waren.neu }">
        <component
          :is="bild.tippbar ? 'button' : 'span'" v-for="i in bild.waren.n" :key="i" class="g5-schild" :class="{ 'g5-schild--gratis': gratis(i - 1) }" :style="{ transitionDelay: `${i * 70}ms`, animationDelay: `${i * 60}ms` }"
          v-bind="bild.tippbar ? { type: 'button', disabled: fertig, 'aria-pressed': getippt.includes(i - 1), 'data-op': i - 1, 'aria-label': `Stück ${i}, ${bild.waren.preis} Franken` } : {}" @click="bild.tippbar && emit('tippen', i - 1)"
        ><span :key="String(fertig && !!bild.waren.neu)" :class="{ 'g5-auf': fertig && bild.waren.neu }">{{ gratis(i - 1) ? 'gratis' : `${(fertig && bild.waren.neu) || bild.waren.preis} Fr.` }}</span></component>
      </div>
      <div v-if="bild.streifen" class="g5-streifen"><GrundStreifen :streifen="bild.streifen" :fertig="fertig" /></div>
    </template>

    <template v-else-if="bild.art === 'kind'">
      <div class="g5-kind">
        <svg viewBox="0 0 60 84" role="img" aria-label="Ein Kind"><circle cx="30" cy="20" r="16" /><path d="M6 82 V62 a24 24 0 0 1 48 0 V82 z" /></svg>
        <span v-for="(s, i) in bild.schilder" :key="s.name" class="g5-schild g5-schild--gross" :style="{ animationDelay: `${0.3 + i * 0.4}s` }"><small>{{ s.name }}</small>{{ s.preis }} Fr.</span>
        <b class="g5-summe" :class="{ 'g5-auf': fertig }" :key="String(fertig)">{{ fertig ? bild.summe : '?' }}</b>
      </div>
    </template>

    <div v-else-if="bild.art === 'vergleich' && vergleich" class="g5-vergleich">
      <span>Kosten</span>
      <div class="g5-balken">
        <i v-for="(k, i) in bild.kosten" :key="i" class="g5-stab" :class="i ? 'g5-stab--b' : 'g5-stab--a'" :style="{ width: vergleich.teile[i] }">{{ tausender(k) }}</i>
        <i v-if="bild.diff && vergleich.oben" class="g5-luecke" :class="{ 'g5-luecke--an': fertig }" :style="{ width: vergleich.breite }" />
      </div>
      <span>Kasse</span>
      <div class="g5-balken">
        <i class="g5-stab g5-stab--kasse" :style="{ width: vergleich.kasse }">{{ tausender(bild.kasse) }}</i>
        <i v-if="bild.diff && !vergleich.oben" class="g5-luecke" :class="{ 'g5-luecke--an': fertig }" :style="{ width: vergleich.breite }" />
      </div>
      <div class="g5-linie"><i :class="{ 'g5-linie--an': fertig }" :style="{ left: vergleich.ende }" /></div>
      <b v-if="bild.diff" class="g5-diff"><span :key="txt(bild.diff)" :class="{ 'g5-auf': fertig }">{{ vergleich.oben ? 'Übrig' : 'Es fehlt' }}: {{ txt(bild.diff) }} Fr.</span></b>
    </div>

    <template v-else-if="bild.art === 'angebote'">
      <div class="g5-angebote"><span v-for="a in bild.angebote" :key="a.name" class="g5-schild" :class="{ 'g5-schild--an': a.an || (a.spaeter && fertig), 'g5-schild--huepf': a.spaeter && fertig }"><small>{{ a.name }}</small>{{ a.preis }} Fr.</span></div>
      <div v-if="bild.streifen" class="g5-streifen"><GrundStreifen :streifen="bild.streifen" :fertig="fertig" /></div>
    </template>
  </div>
</template>

<style scoped>
.g5 { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.g5 p { margin: 0; }
.g5-text { box-sizing: border-box; width: 100%; padding: var(--abstand-2) var(--abstand-3); line-height: 1.45; text-align: left; background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.g5-text--tippen { line-height: 2; }
.g5-frage { display: block; margin-top: var(--abstand-1); }
.g5-angabe { padding: 0.1em 0.4em; line-height: 1.4; font: inherit; color: inherit; white-space: nowrap; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.g5-angabe[aria-pressed='true'] { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.g5-weg { text-decoration: line-through; text-decoration-thickness: 0.12em; opacity: 0.5; }
.g5-neu { color: var(--aufg-gold-1); font-weight: var(--gewicht-fett); }
.g5-neu s { margin-right: 0.35em; color: var(--aufg-text-klein); font-weight: 400; }
.g5-streifen { width: 100%; }
.g5-streifen--zu { visibility: hidden; }

.g5-plan { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: var(--abstand-2); width: 100%; margin: 0; padding: 0; list-style: none; text-align: center; }
.g5-plan li { padding: 0.35em 0; white-space: nowrap; border: var(--linie-mittel) dashed var(--aufg-teil-rand-erk); border-radius: var(--radius-klein); transition: border-color 0.4s; }
.g5-plan--drei { font-size: 0.86em; }
.g5-plan .g5-plan--an { border-style: solid; border-color: var(--aufg-gold-1); }
.g5-plan .g5-plan--neu { border-color: var(--aufg-richtig); }
.g5-plan b, .g5-diff span { display: inline-block; }
.g5-rechnung { display: flex; align-items: center; justify-content: center; min-height: 3.6em; font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }
.g5-rechnung--lang { font-size: clamp(16px, 4.7vw, 26px); }

.g5-zettel { box-sizing: border-box; display: grid; width: min(100%, 430px); padding: var(--abstand-2) var(--abstand-3); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) dashed var(--aufg-trenner); border-radius: var(--radius-klein); }
.g5-zeile { display: flex; align-items: center; justify-content: space-between; min-height: 2em; padding: 0 var(--abstand-2); border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.g5-zeile--an { border-color: var(--aufg-gold-1); }
.g5-zeile--summe { font-weight: var(--gewicht-fett); }
.g5-zeile b { display: inline-block; }
.g5-betrag { white-space: nowrap; }
.g5-aktion { padding: var(--abstand-1) var(--abstand-2); color: var(--aufg-gold-text); }
.g5-fleck { width: 1.9em; height: 1.25em; vertical-align: middle; background: var(--aufg-antwort-c-2); border-radius: 58% 42% 55% 45% / 45% 60% 40% 55%; }
.g5-ankunft { animation: g5-ankunft 0.6s 0.7s ease-out both; }

.g5-waren, .g5-angebote { display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: var(--abstand-2); min-height: 5.4em; }
.g5-schild { box-sizing: border-box; display: inline-grid; place-items: center; min-width: 4em; min-height: 2.2em; padding: 0.2em 0.5em; font: inherit; font-weight: var(--gewicht-fett); white-space: nowrap; color: var(--aufg-knopf-text); background: var(--aufg-antwort-b-1); border: var(--linie-aktiv) solid transparent; border-radius: 0.9em var(--radius-klein) var(--radius-klein) 0.9em; transition: transform 0.7s ease-in, opacity 0.7s ease-in; animation: g5-schild 0.4s ease-out both; }
.g5-schild small { font-weight: 400; }
.g5-schild[aria-pressed='true'] { border-color: var(--aufg-frage-text); filter: brightness(1.2); }
.g5-schild--gratis { background: var(--aufg-richtig); }
.g5-waren--weg .g5-schild:not(.g5-schild--gratis) { transform: translateY(-120px) scale(0.5); opacity: 0; }
.g5-schild--an { background: var(--aufg-antwort-a-1); border-color: var(--aufg-frage-text); }
.g5-schild--huepf { animation: g5-huepf 0.7s ease-in-out; }

.g5-kind { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); }
.g5-kind svg { width: 52px; fill: var(--aufg-antwort-a-1); }
.g5-summe { box-sizing: border-box; display: grid; place-items: center; min-width: 5em; min-height: 2.4em; color: var(--aufg-gold-1); border: var(--linie-aktiv) dashed var(--aufg-gold-1); border-radius: var(--radius-klein); }

.g5-vergleich { position: relative; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: var(--abstand-3) var(--abstand-3); width: 100%; font-weight: var(--gewicht-fett); }
.g5-balken { display: flex; height: 2.6em; animation: g5-stab 0.9s ease-out both; }
.g5-stab { box-sizing: border-box; display: grid; place-items: center; font-style: normal; color: var(--aufg-knopf-text); border-radius: var(--radius-klein); }
.g5-stab--a { background: var(--aufg-antwort-a-1); }
.g5-stab--b { background: var(--aufg-antwort-b-1); }
.g5-stab--kasse { background: var(--aufg-richtig); }
.g5-luecke { box-sizing: border-box; border: var(--linie-mittel) dashed var(--aufg-gold-1); border-radius: var(--radius-klein); transition: background 0.6s; }
.g5-luecke--an { background: var(--aufg-gold-1); }
.g5-linie { grid-column: 2; grid-row: 1 / 3; align-self: stretch; position: relative; pointer-events: none; }
.g5-linie i { position: absolute; top: -8px; bottom: -8px; border-left: var(--linie-aktiv) dashed var(--aufg-gold-1); opacity: 0; transition: opacity 0.6s; }
.g5-linie .g5-linie--an { opacity: 1; }
.g5-vergleich > span:nth-of-type(1), .g5-vergleich > div:nth-of-type(1) { grid-row: 1; }
.g5-vergleich > span:nth-of-type(2), .g5-vergleich > div:nth-of-type(2) { grid-row: 2; }
.g5-vergleich > div { grid-column: 2; }
.g5-diff { grid-column: 1 / 3; grid-row: 3; text-align: right; color: var(--aufg-gold-1); }

.g5-auf { animation: g5-auf 0.6s ease-out both; }
@keyframes g5-auf { 0% { opacity: 0; transform: scale(0.5); } 60% { opacity: 1; transform: scale(1.2); } }
@keyframes g5-ankunft { from { opacity: 0; transform: translateY(24px); } }
@keyframes g5-schild { from { opacity: 0; transform: translateY(12px); } }
@keyframes g5-huepf { 40% { transform: translateY(-10px); } }
@keyframes g5-stab { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@media (prefers-reduced-motion: reduce) { .g5 * { animation: none !important; transition: none !important; } }
</style>
