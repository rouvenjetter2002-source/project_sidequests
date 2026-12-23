<script setup lang="ts">
/* Bilder zu «Vorwärts und rückwärts» (2. Sek, «Folgen darstellen», Schritt 3): der Weg von der Figur zu den Plättchen und zurück, der Vorrat im Punktefeld, das Wettrennen mit zwei Balken.
   Gemeinsam für Theorie, Plakat und Stationen. */
import { computed } from 'vue'
import { tabWert, termVon, type WegBilder } from '../../api/lernenSek2Basis'

const props = defineProps<{ bild: WegBilder; /** Plakat: ohne Bewegung */ still?: boolean }>()
const NAMEN = ['Figur', 'dazwischen', 'Plättchen']
const braucht = computed(() => (props.bild.art === 'vorrat' && props.bild.figur !== undefined ? tabWert(props.bild.reihe, props.bild.figur) : 0))
const bahnen = computed(() => {
  const b = props.bild
  return b.art !== 'rennen' ? [] : [{ name: 'A', r: b.a }, { name: 'B', r: b.b }].map((x) => {
    const w = b.figur === undefined ? undefined : tabWert(x.r, b.figur)
    return { name: x.name, term: termVon(x.r), wert: w, breite: w === undefined ? 0 : Math.min(100, (w / b.max) * 100) }
  })
})
</script>

<template>
  <div v-if="bild.art === 'weg'" class="wb" :class="{ 'wb--still': still }" role="group">
    <p class="wb__term">Term: <b>{{ bild.term }}</b></p>
    <div class="wb__weg">
      <template v-for="(w, i) in bild.werte" :key="i">
        <span v-if="i" class="wb__pfeile">
          <span class="wb__pfeil" :class="{ 'wb__pfeil--fort': !bild.hin }"><b :key="bild.hin?.[i - 1]" class="wb__schritt" :class="{ 'wb__schritt--leer': !bild.hin?.[i - 1] }">{{ bild.hin?.[i - 1] ?? '?' }}</b><i /></span>
          <span class="wb__pfeil wb__pfeil--rueck" :class="{ 'wb__pfeil--fort': !bild.rueck }"><i /><b :key="bild.rueck?.[i - 1]" class="wb__schritt" :class="{ 'wb__schritt--leer': !bild.rueck?.[i - 1] }">{{ bild.rueck?.[i - 1] ?? '?' }}</b></span>
        </span>
        <span class="wb__feld"><small>{{ NAMEN[i] }}</small><span class="wb__zahl" :class="{ 'wb__zahl--leer': w === undefined, 'wb__zahl--hell': w === '?' }"><b v-if="w !== undefined" :key="w">{{ w }}</b></span></span>
      </template>
    </div>
  </div>

  <div v-else-if="bild.art === 'vorrat'" class="wb" :class="{ 'wb--still': still }" role="group">
    <p class="wb__term">Term: <b>{{ termVon(bild.reihe) }}</b></p>
    <div class="wb__punkte" role="img" :aria-label="`${bild.vorrat} Plättchen`">
      <i v-for="n in bild.vorrat" :key="n" class="wb__punkt" :class="{ 'wb__punkt--start': n <= bild.reihe.s && n <= braucht, 'wb__punkt--da': n > bild.reihe.s && n <= braucht, 'wb__punkt--reihe': n > 50 && n <= 60 }" />
    </div>
    <p class="wb__text" aria-live="polite">{{ bild.figur === undefined ? `Vorrat: ${bild.vorrat} Plättchen` : `Figur ${bild.figur} braucht ${braucht} von ${bild.vorrat} Plättchen.` }}</p>
  </div>

  <div v-else class="wb" :class="{ 'wb--still': still }" role="group">
    <p class="wb__term"><b>{{ bild.figur === undefined ? 'Figur ?' : `Figur ${bild.figur}` }}</b></p>
    <div v-for="x in bahnen" :key="x.name" class="wb__bahn">
      <span class="wb__name">Reihe {{ x.name }}<b>{{ x.term }}</b></span>
      <span class="wb__spur"><i class="wb__balken" :class="`wb__balken--${x.name.toLowerCase()}`" :style="{ width: `${x.breite}%` }" /></span>
      <b class="wb__stand" aria-live="polite">{{ x.wert ?? '?' }}</b>
    </div>
  </div>
</template>

<style scoped>
.wb { display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100%; max-width: 640px; margin: 0 auto; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.wb p { margin: 0; }
.wb__term { font-size: 20px; font-weight: 700; }
.wb__term b { font-size: 26px; color: var(--aufg-gold-text); }
.wb__text { font-size: 19px; font-weight: 700; text-align: center; }
/* Weg */
.wb__weg { display: grid; grid-template-columns: 100px minmax(0, 1fr) 100px minmax(0, 1fr) 100px; align-items: center; width: 100%; padding-top: 24px; box-sizing: border-box; }
.wb__feld { position: relative; }
.wb__feld small { position: absolute; left: -10px; right: -10px; bottom: 100%; margin-bottom: 4px; text-align: center; font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.wb__zahl { display: grid; place-items: center; box-sizing: border-box; width: 100%; height: 64px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); font-size: 26px; font-weight: 800; }
.wb__zahl > b, .wb__schritt { animation: wb-rein 0.45s ease-out; }
.wb__zahl--leer { border-style: dashed; background: var(--aufg-faerbe-leer); }
.wb__zahl--hell { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.wb__pfeile { display: flex; flex-direction: column; gap: 14px; padding: 0 8px; }
.wb__pfeil { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.wb__pfeil--fort { visibility: hidden; }
.wb__pfeil i { position: relative; width: 100%; height: 3px; border-radius: 2px; background: var(--aufg-gold-text); }
.wb__pfeil i::after { content: ''; position: absolute; right: 0; top: -4px; width: 8px; height: 8px; border: solid var(--aufg-gold-text); border-width: 3px 3px 0 0; transform: rotate(45deg); }
.wb__pfeil--rueck i { background: var(--aufg-antwort-a-1); }
.wb__pfeil--rueck i::after { right: auto; left: 0; border-color: var(--aufg-antwort-a-1); transform: rotate(-135deg); }
.wb__schritt { font-size: 24px; line-height: 1.2; white-space: nowrap; color: var(--aufg-gold-text); }
.wb__pfeil--rueck .wb__schritt { color: var(--aufg-antwort-a-1); }
.wb__schritt--leer { opacity: 0.75; }
/* Vorrat */
.wb__punkte { --d: 20px; display: grid; grid-template-columns: repeat(10, var(--d)); gap: 4px; width: max-content; padding-right: 8px; }
.wb__punkt { width: var(--d); height: var(--d); box-sizing: border-box; border: 2px solid var(--aufg-text-klein); border-radius: 50%; transition: background-color 0.25s, border-color 0.25s; }
.wb__punkt:nth-child(10n + 6), .wb__punkt:nth-child(10n + 7), .wb__punkt:nth-child(10n + 8), .wb__punkt:nth-child(10n + 9), .wb__punkt:nth-child(10n) { margin-left: 8px; }
.wb__punkt--reihe { margin-top: 8px; }
.wb__punkt--start { border-color: var(--aufg-antwort-b-2); background: var(--aufg-antwort-b-2); }
.wb__punkt--da { border-color: var(--aufg-antwort-a-1); background: var(--aufg-antwort-a-1); }
/* Wettrennen */
.wb__bahn { display: grid; grid-template-columns: 96px minmax(0, 1fr) 52px; gap: 10px; align-items: center; width: 100%; }
.wb__name { display: grid; font-size: 17px; font-weight: 700; color: var(--aufg-text-leise); }
.wb__name b { font-size: 22px; color: var(--aufg-frage-text); }
.wb__spur { height: 40px; border-radius: 8px; background: var(--st-tafel); overflow: hidden; }
.wb__balken { display: block; height: 100%; border-radius: 8px; transition: width 0.3s ease-out; }
.wb__balken--a { background: var(--aufg-antwort-a-1); }
.wb__balken--b { background: var(--aufg-antwort-b-2); }
.wb__stand { font-size: 24px; text-align: right; }
.wb--still * { animation: none !important; transition: none !important; }
@keyframes wb-rein { from { opacity: 0; transform: translateY(-10px); } }
@media (max-width: 760px) {
  .wb { gap: 8px; }
  .wb__term { font-size: 16px; }
  .wb__term b { font-size: 20px; }
  .wb__text { font-size: 16px; }
  .wb__weg { grid-template-columns: 58px minmax(0, 1fr) 58px minmax(0, 1fr) 58px; padding-top: 20px; }
  .wb__feld small { font-size: 13px; }
  .wb__zahl { height: 50px; font-size: 19px; }
  .wb__pfeile { gap: 10px; padding: 0 4px; }
  .wb__pfeil { gap: 4px; }
  .wb__schritt { font-size: 18px; }
  .wb__punkte { --d: 13px; gap: 3px; }
  .wb__bahn { grid-template-columns: 70px minmax(0, 1fr) 38px; gap: 6px; }
  .wb__name { font-size: 14px; }
  .wb__name b { font-size: 18px; }
  .wb__spur { height: 30px; }
  .wb__stand { font-size: 19px; }
}
@media (prefers-reduced-motion: reduce) { .wb * { animation: none; transition: none; } }
</style>
