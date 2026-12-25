<script setup lang="ts">
/* Erklärung «Wortarten im Satz»: Der Satz der Aufgabe auf Wortkarten, nach der Antwort färbt sich das geprüfte Wort.
   Oder das Verb als Karte, die sich in ihre zwei Teile trennt. */
import { computed } from 'vue'
import type { SpielMarke } from '../../api'
import type { ErkBild } from '../../api/erklaerungKarte'
import Bauplan from './Bauplan.vue'
import SpracheSpiel from './SpracheSpiel.vue'

const props = defineProps<{ bild: Extract<ErkBild, { art: 'satz' | 'verbteilen' | 'umdrehen' | 'bruecke' | 'bauplan' | 'zusammen' | 'tausch' | 'zeitstrahl' }>; fertig: boolean }>()
const marken = computed((): SpielMarke[] => { const b = props.bild; return b.art === 'satz' && props.fertig ? b.nachher.map((x, i) => (x !== b.vorher[i] ? 'richtig' : '')) : [] })
/** Die Satzteile in der Reihenfolge, in der sie gerade stehen. Der erste beginnt gross */
const reihe = computed(() => {
  const b = props.bild
  if (b.art !== 'tausch') return []
  const l = [{ k: 'erst', t: b.erst }, { k: 'mitte', t: props.fertig ? b.dann ?? b.mitte : b.mitte }, { k: 'zweit', t: b.zweit }]
  return (props.fertig ? l.reverse() : l).map((x, i) => ({ ...x, t: `${i ? x.t : x.t[0].toUpperCase() + x.t.slice(1)}${i === 2 ? '.' : ''}` }))
})
</script>

<template>
  <SpracheSpiel v-if="bild.art === 'satz'" :spiel="bild.spiel" :ein="fertig ? bild.nachher : bild.vorher" :marken="marken" gesperrt bild />
  <Bauplan v-else-if="bild.art === 'bauplan'" :plan="bild.plan" />
  <div v-else-if="bild.art === 'zeitstrahl'" class="zs" :class="{ [`zs--${bild.ziel}`]: fertig }">
    <p class="zs__satz">{{ bild.satz }}</p>
    <div class="zs__strahl" aria-hidden="true"><i class="zs__punkt" /></div>
    <p class="zs__namen"><span>gestern</span><span>heute</span><span>morgen</span></p>
  </div>
  <p v-else-if="bild.art === 'umdrehen'" class="ud">
    <span v-for="(w, i) in (bild.satz?.[0] ?? '').split(' ').filter(Boolean)" :key="`v${i}`">{{ w }}</span>
    <span class="ud__karte" :class="{ 'ud__karte--um': fertig, 'ud__karte--nomen': bild.zurNomen, [`ud__karte--art${bild.wortart}`]: bild.wortart !== undefined, [`ud__karte--von${bild.vonArt}`]: bild.vonArt !== undefined }"><b class="ud__vorn" :aria-hidden="fertig">{{ bild.vorn }}</b><b class="ud__hinten" :aria-hidden="!fertig">{{ bild.hinten }}</b></span>
    <span v-for="(w, i) in (bild.satz?.[1] ?? '').split(' ').filter(Boolean)" :key="`n${i}`" :class="{ ud__fest: bild.rahmen && w.endsWith('.') }">{{ w }}</span>
  </p>
  <p v-else-if="bild.art === 'bruecke'" class="br" :class="{ 'br--fertig': fertig, 'br--falsch': bild.falsch && fertig, 'br--satz': bild.links && bild.rechts }">
    <span v-if="bild.links" class="br__teil" :class="{ 'br__offen': bild.gleitet === 'links' }">{{ bild.links }}</span>
    <b class="br__wort" :class="{ 'br__offen': bild.gleitet === 'wort' && !bild.falsch, 'br__wort--frage': bild.wort === '?' }">{{ bild.wort }}<i v-if="bild.falsch" aria-hidden="true">✗</i></b>
    <span v-if="bild.rechts" class="br__teil" :class="{ 'br__offen': bild.gleitet === 'rechts' }">{{ bild.rechts }}</span>
  </p>
  <p v-else-if="bild.art === 'zusammen'" class="zu" :class="{ 'zu--fertig': fertig, 'zu--lang': bild.teile.join('').length > 16 }"><span>{{ bild.teile[0] }}</span><span :aria-hidden="!fertig">{{ bild.teile[1] }}</span></p>
  <TransitionGroup v-else-if="bild.art === 'tausch'" tag="p" name="ts" class="ts"><span v-for="x in reihe" :key="x.k" :class="[`ts__${x.k}`, { 'ts--fertig': fertig }]">{{ x.t }}</span></TransitionGroup>
  <p v-else class="vt" :class="{ 'vt--trennt': bild.teile }"><template v-if="bild.teile"><span>{{ bild.teile[0] }}</span><span>{{ bild.teile[1] }}</span></template><span v-else>{{ bild.ganz }}</span></p>
</template>

<style scoped>
/* Zwei Teile gleiten zusammen. Der Platz ist von Anfang an da */
.zu { display: flex; justify-content: center; min-height: 72px; align-items: center; margin: auto 0; font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }
.zu span { padding: var(--abstand-2) var(--abstand-3); color: var(--aufg-knopf-text); background: var(--wort-adjektiv); border-radius: var(--radius-klein); }
.zu span:first-child { padding-right: 0; border-radius: var(--radius-klein) 0 0 var(--radius-klein); }
.zu span:last-child { margin-left: -0.5px; padding-left: 0; border-radius: 0 var(--radius-klein) var(--radius-klein) 0; opacity: 0; transform: translateX(70px); }
/* Eine ganze Frage bleibt auch am Handy auf einer Zeile */
.zu--lang { font-size: clamp(14px, 4.1vw, 24px); white-space: nowrap; }
.zu--fertig span:last-child { opacity: 1; transform: none; transition: transform 0.6s ease-out, opacity 0.3s ease; }
.vt { display: flex; align-items: center; justify-content: center; min-height: 72px; margin: auto 0; font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }
.vt span { padding: var(--abstand-2) var(--abstand-3); color: var(--aufg-knopf-text); background: var(--wort-verb); border-radius: var(--radius-klein); }
.vt--trennt span:first-child { padding-right: 2px; animation: vt-links 0.6s ease-in-out 0.8s both; }
.vt--trennt span:last-child { padding-left: 2px; animation: vt-rechts 0.6s ease-in-out 0.8s both; }
/* Zwei Satzteile tauschen die Plätze */
.ts { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); min-height: 72px; margin: auto 0; font-size: clamp(17px, 4.6vw, 24px); }
.ts span { padding: var(--abstand-2) var(--abstand-3); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); transition: border-color 0.3s ease; }
.ts .ts__mitte { border-color: transparent; background: none; }
.ts .ts__zweit.ts--fertig { border-color: var(--fall-nominativ); }
.ts .ts-move { transition: transform 0.8s ease-in-out, border-color 0.3s ease; }
.ud { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); min-height: 72px; margin: auto 0; font-size: clamp(19px, 5vw, 26px); }
.ud__karte { display: inline-grid; perspective: 600px; }
.ud__karte b { grid-area: 1 / 1; display: flex; align-items: center; justify-content: center; min-height: 54px; padding: 0 var(--abstand-4); color: var(--aufg-knopf-text); background: var(--wort-nomen); border-radius: var(--radius-klein); backface-visibility: hidden; transition: transform 0.6s ease-in-out; }
.ud__hinten { transform: rotateX(180deg); }
.ud__karte .ud__hinten, .ud__karte--nomen .ud__vorn { background: var(--wort-pronomen); }
.ud__karte--nomen .ud__hinten { background: var(--wort-nomen); }
.ud__karte--um .ud__vorn { transform: rotateX(-180deg); }
.ud__karte--um .ud__hinten { transform: none; }
.ud .ud__karte--art0 b { background: var(--wort-nomen); }
.ud .ud__karte--art1 b { background: var(--wort-verb); }
.ud .ud__karte--art2 b { background: var(--wort-adjektiv); }
.ud .ud__karte--art3 b { background: var(--wort-pronomen); }
.ud .ud__karte--art5 b { background: var(--wort-partikel); }
.ud .ud__karte--art10 b { background: var(--verb-personalform); }
.ud .ud__karte--art12 b { background: var(--zeit-praesens); }
.ud .ud__karte--art13 b { background: var(--zeit-praeteritum); }
.ud .ud__karte--art14 b { background: var(--zeit-perfekt); }
.ud .ud__karte--art15 b { background: var(--zeit-plusquamperfekt); }
.ud .ud__karte--art16 b { background: var(--zeit-futur); }
.ud .ud__karte--art22 b { background: var(--glied-akkusativobjekt); }
.ud .ud__karte--art23 b { background: var(--glied-dativobjekt); }
.ud .ud__karte--art24 b { background: var(--glied-adverbiale); }
.ud .ud__karte--von4 .ud__vorn { box-sizing: border-box; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); }
.ud__fest { box-sizing: border-box; display: flex; align-items: center; min-height: 54px; padding: 0 var(--abstand-4); font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.ud .ud__karte--von0 .ud__vorn { background: var(--wort-nomen); }
.ud .ud__karte--von1 .ud__vorn { background: var(--wort-verb); }
.ud .ud__karte--von2 .ud__vorn { background: var(--wort-adjektiv); }
/* Zeitstrahl: Der Punkt wartet über der Linie und gleitet dann an seine Stelle. Bei «immer» wird er so lang wie der Strahl */
.zs { display: grid; gap: var(--abstand-3); width: min(100%, var(--spiel-text)); margin: auto 0; }
.zs p { margin: 0; }
.zs__satz { text-align: center; font-size: clamp(17px, 4.6vw, 22px); font-weight: var(--gewicht-fett); }
.zs__strahl { position: relative; height: 48px; }
.zs__strahl::before { content: ''; position: absolute; inset: 29px 0 auto; height: 4px; background: var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.zs__strahl::after { content: ''; position: absolute; top: 23px; right: 0; border: 8px solid transparent; border-left-color: var(--aufg-gold-rand); border-right: 0; }
.zs__punkt { position: absolute; top: 18px; left: calc(50% - 13px); width: 26px; height: 26px; z-index: 1; background: var(--aufg-gold-1); border-radius: var(--radius-rund); opacity: 0.35; transform: translateY(-18px); transition: left 0.8s ease-in-out, width 0.8s ease-in-out, transform 0.4s ease-out, opacity 0.3s ease; }
.zs__namen { display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; font-size: clamp(15px, 4.2vw, 19px); }
.zs[class*='zs--'] .zs__punkt { opacity: 1; transform: none; }
.zs--0 .zs__punkt { left: calc(16.67% - 13px); }
.zs--2 .zs__punkt { left: calc(83.33% - 13px); }
.zs--3 .zs__punkt { left: 0; width: calc(100% - 12px); }
.zs--0 span:nth-child(1), .zs--1 span:nth-child(2), .zs--2 span:nth-child(3), .zs--3 span { color: var(--aufg-gold-text); font-weight: var(--gewicht-fett); }
/* Die Brücke: zwei Satzteile, dazwischen das Wort. Der offene Teil hat schon Platz und gleitet nach der Antwort hinein */
.br { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); min-height: 72px; margin: auto 0; font-size: clamp(17px, 4.6vw, 22px); }
.br__teil, .br__wort { padding: var(--abstand-2) var(--abstand-3); border-radius: var(--radius-klein); }
.br__teil { background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); }
.br__wort { position: relative; min-width: 2em; text-align: center; color: var(--aufg-knopf-text); background: var(--wort-partikel); border: var(--linie-mittel) solid var(--wort-partikel); }
.br__wort--frage { color: var(--aufg-gold-text); background: none; border: var(--linie-mittel) dashed var(--aufg-gold-rand); }
.br__offen { opacity: 0; transform: translateY(-36px); }
.br--fertig .br__offen { opacity: 1; transform: none; transition: transform 0.6s ease-out, opacity 0.3s ease; }
.br__wort i { position: absolute; top: -10px; right: -10px; display: grid; place-items: center; width: 26px; height: 26px; font-style: normal; font-size: var(--text-klein); color: var(--aufg-frage-text); background: var(--aufg-falsch); border-radius: var(--radius-rund); transform: scale(0); }
.br--falsch .br__wort i { transform: none; transition: transform 0.3s ease-out 0.4s; }
.br--falsch .br__wort { transform: translateY(-14px) rotate(-3deg); transition: transform 0.4s ease-out; }
@media (max-width: 600px) { .br--satz { flex-direction: column; flex-wrap: nowrap; min-height: 150px; gap: var(--abstand-1); }
  .br--satz.br--falsch .br__wort { transform: translateX(28px) rotate(-3deg); } }
@keyframes vt-links { from { border-radius: var(--radius-klein) 0 0 var(--radius-klein); } to { padding-right: var(--abstand-3); transform: translateX(-18px); } }
@keyframes vt-rechts { from { border-radius: 0 var(--radius-klein) var(--radius-klein) 0; } to { padding-left: var(--abstand-3); transform: translateX(18px); } }
@media (prefers-reduced-motion: reduce) { .zs__punkt, .ud__karte b, .br *, .br .br__wort, .ts span { transition: none !important; } .vt span { animation-duration: 1ms !important; animation-delay: 0s !important; } }
</style>
