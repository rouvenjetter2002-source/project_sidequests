<script setup lang="ts">
/* Bilder zu «Formeln umstellen» (3. Sek): zwei gleich lange Balken für die beiden Seiten einer Formel, eine Kette mit Hinweg und Rückweg, Formeln in Zeilen.
   Balken wachsen oder werden kleiner, weggenommene Stücke bleiben als gestrichelte Lücke stehen. */
import type { FormelBilderL3, Stueck } from '../../api/lernenSek3L3'
import TermText from './TermText.vue'

const props = defineProps<{ bild: FormelBilderL3; still?: boolean }>()
/** Breite in Prozent */
const breite = (s: Stueck) => (props.bild.art === 'balken' ? { width: `${(s.b / props.bild.platz) * 100}%` } : {})
const vorlesen = (l: Stueck[]) => l.filter((s) => !s.weg).map((s) => s.text).join(', ')
</script>

<template>
  <div v-if="bild.art === 'balken'" class="fk" :class="{ 'fk--still': still }">
    <b v-if="bild.titel" class="fk__titel"><TermText :text="bild.titel" /></b>
    <div class="fk__paar" role="img" :aria-label="`Erster Balken: ${vorlesen(bild.ganz)}. Zweiter Balken: ${vorlesen(bild.teile)}.`">
      <div v-for="(reihe, k) in [bild.ganz, bild.teile]" :key="k" class="fk__balken">
        <span v-for="(s, i) in reihe" :key="i" class="fk__stueck" :class="[`fk__stueck--${s.f}`, { 'fk__stueck--weg': s.weg, 'fk__stueck--eng': s.b / bild.platz < 0.07 }]" :style="breite(s)"><b>{{ s.text }}</b></span>
      </div>
    </div>
    <p v-if="bild.legende" class="fk__legende"><span v-for="l in bild.legende" :key="l.text"><i :class="`fk__stueck--${l.f}`" />{{ l.text }}</span></p>
  </div>
  <div v-else-if="bild.art === 'wegkette'" class="fk" :class="{ 'fk--still': still }">
    <b class="fk__titel"><TermText :text="bild.titel ?? ''" /></b>
    <div class="fk__kette">
      <span class="fk__name">Hinweg</span>
      <template v-for="(x, i) in bild.knoten" :key="`h${i}`"><b class="fk__knoten">{{ x }}</b><span v-if="i < bild.hin.length" class="fk__op"><em aria-hidden="true">→</em><span>{{ bild.hin[i] }}</span></span></template>
      <span class="fk__name">Rückweg</span>
      <!-- Der Rückweg läuft von hinten nach vorne: Das letzte Feld ist der Anfang -->
      <template v-for="i in bild.knoten.length" :key="`r${i}`">
        <b class="fk__knoten" :class="{ 'fk__knoten--leer': i < bild.knoten.length && !bild.rueckKnoten[bild.knoten.length - 1 - i], 'fk__knoten--neu': i < bild.knoten.length }">{{ i === bild.knoten.length ? bild.knoten[i - 1] : bild.rueckKnoten[bild.knoten.length - 1 - i] ?? '' }}</b>
        <slot v-if="i < bild.knoten.length" name="rueck" :nr="bild.hin.length - i"><span class="fk__op" :class="{ 'fk__op--leer': !bild.zurueck[bild.hin.length - i] }"><em aria-hidden="true">←</em><span>{{ bild.zurueck[bild.hin.length - i] ?? '' }}</span></span></slot>
      </template>
    </div>
  </div>
  <div v-else class="fk fk--zeilen">
    <p v-if="bild.klein" class="fk__klein">{{ bild.klein }}</p>
    <b v-for="z in bild.zeilen" :key="z" class="fk__zeile" :class="{ 'fk__zeile--lang': z.length > 21 }"><TermText :text="z" /></b>
  </div>
</template>

<style scoped>
.fk { display: grid; justify-items: center; gap: 16px; width: 100%; user-select: none; -webkit-user-select: none; }
.fk__titel { min-height: 1.3em; font-size: calc(32px * var(--kr-mass, 1)); line-height: 1.3; color: var(--aufg-gold-text); }
.fk__paar { display: grid; gap: 14px; width: 100%; max-width: calc(620px * var(--kr-mass, 1)); }
.fk__balken { display: flex; height: calc(68px * var(--kr-mass, 1)); }
.fk__stueck { box-sizing: border-box; display: grid; place-items: center; overflow: hidden; border: 3px solid var(--st-tafel); border-radius: 10px; color: var(--farbe-kopf); transition: width 0.45s ease, background 0.45s, opacity 0.45s; animation: fk-rein 0.35s ease-out; }
.fk__stueck b { font-size: calc(26px * var(--kr-mass, 1)); white-space: nowrap; }
.fk__stueck--eng b { font-size: calc(19px * var(--kr-mass, 1)); }
.fk__stueck--ganz { background: var(--aufg-gold-1); }
.fk__stueck--a { background: var(--aufg-antwort-a-1); }
.fk__stueck--b { background: var(--aufg-antwort-b-1); }
.fk__stueck--c { background: var(--aufg-antwort-c-1); }
.fk__stueck--weg { border: 3px dashed var(--aufg-text-klein); background: none; color: var(--aufg-text-klein); }
.fk__stueck--weg b { text-decoration: line-through; }
.fk__legende { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 22px; margin: 0; font-size: 18px; color: var(--aufg-frage-text); }
.fk__legende span { display: inline-flex; align-items: center; gap: 8px; }
.fk__legende i { width: 20px; height: 20px; border-radius: 5px; }
.fk__kette { display: grid; grid-template-columns: auto repeat(5, auto); align-items: center; justify-content: center; gap: 26px 12px; width: 100%; }
.fk__name { font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); }
.fk__knoten { box-sizing: border-box; display: grid; place-items: center; min-width: calc(92px * var(--kr-mass, 1)); height: calc(62px * var(--kr-mass, 1)); padding: 0 12px; border: 3px solid var(--aufg-antwort-a-1); border-radius: 12px; background: var(--st-tafel); font-size: calc(26px * var(--kr-mass, 1)); white-space: nowrap; color: var(--aufg-frage-text); }
.fk__knoten--neu { border-color: var(--aufg-antwort-b-1); }
.fk__knoten--leer { border-style: dashed; border-color: var(--aufg-text-klein); }
.fk__op { display: grid; justify-items: center; min-width: 58px; font-size: calc(24px * var(--kr-mass, 1)); font-weight: 800; line-height: 1.1; white-space: nowrap; color: var(--aufg-gold-text); }
.fk__op em { order: 1; font-style: normal; line-height: 1; color: var(--aufg-frage-text); }
.fk__op--leer em { color: var(--aufg-text-klein); }
.fk__zeile { font-size: calc(36px * var(--kr-mass, 1)); line-height: 1.35; text-align: center; color: var(--aufg-gold-text); animation: fk-rein 0.35s ease-out; }
.fk__zeile + .fk__zeile { color: var(--aufg-frage-text); }
.fk__zeile--lang { font-size: calc(25px * var(--kr-mass, 1)); }
.fk__klein { margin: 0; font-size: 19px; text-align: center; color: var(--aufg-text-klein); }
.fk--still *, .fk--still .fk__stueck { transition: none !important; animation: none !important; }
@keyframes fk-rein { from { opacity: 0; transform: translateY(8px); } }
@media print { .fk__stueck, .fk__legende i { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) {
  .fk { gap: 10px; }
  .fk__titel { font-size: 25px; }
  .fk__balken { height: 52px; }
  .fk__stueck { border-width: 2px; border-radius: 7px; }
  .fk__stueck b { font-size: 20px; }
  .fk__stueck--eng b { font-size: 14px; }
  .fk__legende { font-size: 15px; }
  .fk__kette { grid-template-columns: repeat(5, auto); gap: 10px 3px; }
  .fk__name { grid-column: 1 / -1; font-size: 15px; }
  .fk__knoten { min-width: 46px; height: 46px; padding: 0 4px; border-width: 2px; font-size: 18px; }
  .fk__op { min-width: 36px; font-size: 18px; }
  .fk__zeile { font-size: 28px; }
  .fk__zeile--lang { font-size: 19px; }
  .fk__klein { font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) { .fk *, .fk__stueck { transition: none; animation: none; } }
</style>
