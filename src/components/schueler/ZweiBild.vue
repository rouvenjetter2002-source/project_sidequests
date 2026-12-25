<script setup lang="ts">
/* Erklärung «Zwei Bedeutungen und Redewendungen». zweige: Vom Wort führen zwei Wege zu den Bedeutungen. Zuerst leuchtet das Wort, das im Satz hilft,
   dann der richtige Weg. zweisatz: Das Wort gleitet in die Lücken. wende: Eine Karte mit einer Geschichte, oder sie dreht sich um (vorne die Redewendung, hinten die Bedeutung).
   decke: Das unbekannte Wort ist zugedeckt, die Stelle, die hilft, leuchtet auf. Danach gleitet die Bedeutung an seine Stelle. */
import { computed } from 'vue'
import type { ErkBild } from '../../api/erklaerungKarte'

const p = defineProps<{ bild: Extract<ErkBild, { art: 'zweige' | 'zweisatz' | 'wende' | 'decke' }>; fertig: boolean }>()
/** Der Satz in Stücken, das Wort und die Hilfe einzeln */
const stuecke = computed(() => {
  const b = p.bild
  if (b.art !== 'zweige' && b.art !== 'decke') return []
  const wort = b.satz.indexOf(b.wort), hilfe = b.satz.indexOf(b.hilfe), [i, j] = wort < hilfe ? [b.wort, b.hilfe] : [b.hilfe, b.wort], a = Math.min(wort, hilfe), z = Math.max(wort, hilfe)
  return [b.satz.slice(0, a), i, b.satz.slice(a + i.length, z), j, b.satz.slice(z + j.length)].map((t, k) => ({ t, art: k % 2 ? (t === b.wort ? 'wort' : 'hilfe') : '' }))
})
</script>

<template>
  <div class="zb" :class="{ 'zb--fertig': fertig }">
    <div v-if="bild.art === 'zweige'" class="zb-zweige" :class="{ 'zb-zweige--an': bild.an }">
      <p class="zb-satz"><span v-for="(x, i) in stuecke" :key="i" :class="x.art && `zb-${x.art}`">{{ x.t }}</span></p>
      <svg class="zb-wege" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path v-for="i in 2" :key="i" :class="i - 1 === bild.nr ? 'zb-weg--ja' : 'zb-weg--nein'" :d="i === 1 ? 'M50 0 L25 24' : 'M50 0 L75 24'" /></svg>
      <div class="zb-beide"><span v-for="(b, i) in bild.beide" :key="b" :class="i === bild.nr ? 'zb-ja' : 'zb-nein'">{{ b }}</span></div>
    </div>
    <div v-else-if="bild.art === 'zweisatz'" class="zb-saetze">
      <p v-for="(x, i) in bild.saetze" :key="i" class="zb-satz" :class="{ 'zb-satz--an': bild.beide || i === 0 }">{{ x[0] }}<span class="zb-luecke"><i aria-hidden="true">?</i><b v-if="bild.beide" :aria-hidden="!fertig">{{ bild.wort }}</b></span>{{ x[1] }}</p>
    </div>
    <p v-else-if="bild.art === 'decke'" class="zb-satz" :class="{ 'zb-zweige--an': bild.neu }"><template v-for="(x, i) in stuecke" :key="i"><span v-if="x.art === 'wort'" class="zb-luecke zb-decke"><i>?</i><b v-if="bild.neu" :aria-hidden="!fertig">{{ bild.neu }}</b></span><span v-else :class="x.art && `zb-${x.art}`">{{ x.t }}</span></template></p>
    <div v-else class="zb-wende" :class="{ 'zb-wende--um': bild.hinten }">
      <p class="zb-seite" :aria-hidden="fertig && !!bild.hinten">{{ bild.vorne }}</p>
      <p v-if="bild.hinten" class="zb-seite zb-seite--hinten" :aria-hidden="!fertig">{{ bild.hinten }}</p>
    </div>
  </div>
</template>

<style scoped>
.zb { align-self: center; width: 100%; overflow: hidden; color: var(--aufg-frage-text); font-size: clamp(15px, 4.1vw, 19px); line-height: 1.5; text-align: center; }
.zb p { margin: 0; }
.zb-wort { font-weight: var(--gewicht-fett); color: var(--aufg-gold-1); text-decoration: underline; text-underline-offset: 4px; }
.zb-hilfe { border-radius: var(--radius-klein); transition: color 0.4s ease, background 0.4s ease, box-shadow 0.4s ease; }
.zb--fertig .zb-hilfe, .zb-zweige--an .zb-hilfe { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); box-shadow: 0 0 0 1px var(--aufg-gold-1); }
.zb-wege { display: block; width: 100%; height: 24px; }
.zb-wege path { fill: none; stroke: var(--aufg-gold-1); stroke-width: 3; vector-effect: non-scaling-stroke; transition: stroke 0.6s ease, stroke-width 0.6s ease, opacity 0.6s ease; }
.zb-beide { display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-2); }
.zb-beide > span { display: grid; place-items: center; padding: var(--abstand-1) var(--abstand-2); line-height: 1.3; border: 2px solid var(--aufg-gold-1); border-radius: var(--radius-klein); transition: color 0.6s ease 0.3s, background 0.6s ease 0.3s, border-color 0.6s ease 0.3s, opacity 0.6s ease 0.3s; }
.zb--fertig .zb-zweige--an .zb-weg--ja { stroke: var(--baustein-stamm); stroke-width: 6; }
.zb--fertig .zb-zweige--an :is(.zb-weg--nein, .zb-nein) { opacity: 0.35; }
.zb--fertig .zb-zweige--an .zb-ja { color: var(--aufg-knopf-text); background: var(--baustein-stamm); border-color: var(--baustein-stamm); }
.zb-saetze { display: grid; gap: var(--abstand-2); }
.zb-saetze .zb-satz { opacity: 0.5; padding: var(--abstand-1); border-left: 4px solid transparent; transition: border-color 0.6s ease; }
.zb-saetze .zb-satz--an { opacity: 1; }
.zb--fertig .zb-satz--an { border-color: var(--baustein-stamm); }
.zb-luecke { display: inline-grid; min-width: 3em; margin-inline: 2px; justify-items: center; overflow: hidden; vertical-align: bottom; border-bottom: 2px solid var(--aufg-gold-1); }
.zb-luecke > * { grid-area: 1 / 1; padding-inline: var(--abstand-1); font-style: normal; transition: transform 0.7s ease-in-out 0.15s; }
.zb-luecke b { color: var(--aufg-knopf-text); background: var(--baustein-stamm); border-radius: var(--radius-klein); transform: translateY(110%); }
.zb--fertig .zb-luecke b { transform: none; }
.zb--fertig .zb-luecke i:not(:only-child) { transform: translateY(-110%); }
.zb-decke { min-width: 5em; background: color-mix(in srgb, var(--aufg-gold-1) 25%, transparent); border-radius: var(--radius-klein) var(--radius-klein) 0 0; }
.zb-wende { display: grid; width: min(100%, 440px); margin-inline: auto; perspective: 900px; }
.zb-seite { display: grid; grid-area: 1 / 1; place-items: center; min-height: 84px; padding: var(--abstand-2); border: 2px solid var(--aufg-gold-1); border-radius: var(--radius); backface-visibility: hidden; transition: transform 0.8s ease-in-out 0.1s, border-color 0.6s ease; }
.zb-seite--hinten { font-weight: var(--gewicht-fett); color: var(--aufg-knopf-text); background: var(--baustein-stamm); border-color: var(--baustein-stamm); transform: rotateY(-180deg); }
.zb--fertig .zb-wende--um .zb-seite { transform: rotateY(180deg); }
.zb--fertig .zb-wende--um .zb-seite--hinten { transform: none; }
.zb--fertig .zb-wende:not(.zb-wende--um) .zb-seite { border-color: var(--baustein-stamm); }
@media (prefers-reduced-motion: reduce) { .zb * { transition: none; } }
</style>
