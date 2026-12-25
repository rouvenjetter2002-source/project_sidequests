<script setup lang="ts">
/* Bilder zu «Potenzen in Termen» (3. Sek): eine Nachricht, die sich Runde für Runde verbreitet, eine Kette aus Karten oder nur ein Term.
   Bei der Nachricht ist jeder Punkt ein Kind. Die Punkte stehen genau unter dem Kind, von dem sie die Nachricht haben. */
import { computed } from 'vue'
import type { PotenzBilder } from '../../api/lernenSek3L1'

const props = defineProps<{ bild: PotenzBilder; still?: boolean }>()
const LINKS = 116, BREIT = 330, OBEN = 40
const n = computed(() => (props.bild.art === 'nachricht' ? props.bild : null))
interface Runde { nr: number; y: number; hoch: number; spalten: number; lagen: number; r: number; punkte: { x: number; y: number }[]; striche: string }
/** Alle Runden haben ihren Platz, auch die noch leeren: Das Bild springt nicht */
const runden = computed((): Runde[] => {
  const b = n.value
  if (!b) return []
  const l: Runde[] = []
  let y = OBEN, vorher = 1
  for (let nr = 1; nr <= b.platz; nr++) {
    const zahl = b.b ** nr, lagen = zahl <= 64 ? 1 : b.b, spalten = zahl / lagen, takt = BREIT / spalten, r = Math.min(8, takt * 0.4), abstand = Math.min(13, Math.max(takt, 7)), hoch = (lagen - 1) * abstand
    y += lagen > 1 ? 30 : 42
    const x = (i: number) => LINKS + takt * (i + 0.5)
    const punkte = Array.from({ length: zahl }, (_, i) => ({ x: x(i % spalten), y: y + Math.floor(i / spalten) * abstand }))
    const alt = BREIT / vorher, yAlt = l.at(-1)?.y ?? 22
    const striche = lagen === 1 ? Array.from({ length: spalten }, (_, i) => `M${LINKS + alt * (Math.floor(i / b.b) + 0.5)} ${yAlt}L${x(i)} ${y}`).join('') : Array.from({ length: spalten }, (_, i) => `M${x(i)} ${yAlt}V${y + hoch}`).join('')
    l.push({ nr, y, hoch, spalten, lagen, r, punkte, striche })
    vorher = spalten; y += hoch
  }
  return l
})
const hoehe = computed(() => { const u = runden.value.at(-1); return u ? u.y + u.hoch + 22 : 0 })
</script>

<template>
  <div v-if="bild.art === 'titel'" class="pb"><b v-for="z in bild.zeilen" :key="z" class="pb__zeile">{{ z }}</b></div>
  <div v-else-if="bild.art === 'kette'" class="pb">
    <b v-if="bild.titel" class="pb__titel">{{ bild.titel }}</b>
    <div class="pb__kette">
      <template v-for="(t, i) in bild.teile" :key="i"><span v-if="i" class="pb__zeichen">{{ bild.zeichen ?? '?' }}</span><b class="pb__karte">{{ t }}</b></template>
      <i v-if="bild.kurz" class="pb__klammer" aria-hidden="true" />
    </div>
    <b v-if="bild.kurz" class="pb__kurz">{{ bild.kurz }}</b>
  </div>
  <div v-else class="pb pb--nachricht" :class="{ 'pb--still': still }">
    <b v-if="bild.term" class="pb__titel">{{ bild.term }}</b>
    <svg class="pb__svg" :viewBox="`0 0 530 ${hoehe}`" :style="{ '--vh': hoehe }">
      <text class="pb__wort" x="4" y="22">{{ bild.wer }}</text>
      <circle class="pb__start" :cx="LINKS + BREIT / 2" cy="22" r="10" />
      <g v-for="r in [...runden].reverse()" :key="r.nr" class="pb__runde" :class="{ 'pb__runde--da': r.nr <= bild.runden, 'pb__runde--hell': bild.hell === r.nr }">
        <path class="pb__strich" :d="r.striche" />
        <circle v-for="(p, i) in r.punkte" :key="i" class="pb__punkt" :cx="p.x" :cy="p.y" :r="r.r" />
      </g>
      <g v-for="r in runden" :key="`t${r.nr}`" class="pb__text" :class="{ 'pb__text--da': r.nr <= bild.runden || bild.zahlen?.[r.nr] !== undefined, 'pb__text--hell': bild.hell === r.nr || bild.zahlen?.[r.nr] === '?' }">
        <text class="pb__wort" x="4" :y="r.y + r.hoch / 2">Runde {{ r.nr }}</text>
        <text v-if="bild.zahlen?.[r.nr] !== undefined" class="pb__zahl" x="492" :y="r.y + r.hoch / 2">{{ bild.zahlen[r.nr] }}</text>
      </g>
      <circle class="pb__start" :cx="LINKS + BREIT / 2" cy="22" r="10" />
    </svg>
  </div>
</template>

<style scoped>
.pb { user-select: none; -webkit-user-select: none; display: grid; justify-items: center; gap: 12px; width: 100%; }
.pb__zeile { padding: 14px 24px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); font-size: 28px; line-height: 1.25; text-align: center; color: var(--aufg-frage-text); }
.pb__titel { font-size: var(--ff-term, 26px); line-height: 1.3; text-align: center; color: var(--aufg-frage-text); }
.pb__kette { position: relative; display: flex; align-items: center; justify-content: center; padding-bottom: 20px; }
.pb__karte { box-sizing: border-box; display: grid; place-items: center; min-width: 50px; height: 58px; padding: 0 8px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); font-size: 27px; color: var(--aufg-frage-text); }
.pb__zeichen { width: 26px; font-size: 27px; font-weight: 800; text-align: center; color: var(--aufg-gold-text); }
.pb__klammer { position: absolute; left: 2px; right: 2px; bottom: 0; height: 10px; border: 3px solid var(--aufg-gold-1); border-top: 0; border-radius: 0 0 6px 6px; }
.pb__kurz { font-size: 34px; line-height: 1.2; color: var(--aufg-gold-text); }
.pb__svg { display: block; width: min(100%, 530px * var(--kr-mass, 1), var(--ff-hoch, 300px) * 530 / var(--vh)); height: auto; overflow: visible; }
.pb__svg text { dominant-baseline: central; font-weight: 800; fill: var(--aufg-frage-text); }
.pb__wort { font-size: 20px; }
.pb__zahl { font-size: 28px; text-anchor: middle; }
.pb__start { fill: var(--aufg-gold-1); }
.pb__punkt { fill: var(--aufg-antwort-a-1); }
.pb__strich { fill: none; stroke: var(--aufg-frage-text); stroke-width: 1.2; opacity: 0.4; }
.pb__runde { opacity: 0; transform: translateY(-34px); transition: opacity 0.5s, transform 0.6s ease-out; }
.pb__runde--da { opacity: 1; transform: none; }
.pb__runde--hell .pb__punkt { fill: var(--aufg-antwort-b-1); }
.pb__text { opacity: 0.3; transition: opacity 0.4s; }
.pb__text--da { opacity: 1; }
.pb__svg .pb__text--hell text { fill: var(--aufg-gold-text); }
.pb--still * { transition: none; }
@media print { .pb__punkt, .pb__start { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) {
  .pb__svg { --ff-hoch: 230px; }
  .pb__wort { font-size: 23px; }
  .pb__zahl { font-size: 34px; }
  .pb__zeile { font-size: 22px; padding: 10px 16px; }
  .pb__titel { font-size: 20px; }
  .pb__karte { min-width: 36px; height: 48px; padding: 0 5px; font-size: 22px; }
  .pb__zeichen { width: 17px; font-size: 22px; }
  .pb__kurz { font-size: 28px; }
}
@media (prefers-reduced-motion: reduce) { .pb__runde, .pb__text { transition: none; } }
</style>
