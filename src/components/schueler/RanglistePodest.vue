<script setup lang="ts">
/* Die besten drei der Klasse gross nebeneinander: Platz 1 steht in der Mitte und etwas höher. */
import { computed } from 'vue'
import { flammenStufe, wochenText, type RanglistenEintrag } from '../../api'
import { tausender } from '../../api/zahlAnzeige'
import { figurKarten, hintergrundBilder, rangBilder, symbolBilder } from '../../assets/design'
import AppMuenze from '../ui/AppMuenze.vue'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import FlammenBild from './FlammenBild.vue'
import NamenSchrift from './NamenSchrift.vue'
import RahmenLicht from './RahmenLicht.vue'

const props = defineProps<{ eintraege: RanglistenEintrag[] }>()

const RAHMEN = ['glas', 'glow', 'gold', 'prisma', 'bild', 'smaragd', 'diamant']
const plaetze = computed(() =>
  props.eintraege.map((e) => ({
    e,
    rahmen: e.rahmen && RAHMEN.includes(e.rahmen) ? e.rahmen : null,
    grund: e.hintergrund ? hintergrundBilder[e.hintergrund] : undefined,
    rangBild: e.rang ? rangBilder[e.rang.rang.toLowerCase()] : undefined,
  })),
)
</script>

<template>
  <ol class="podest" aria-label="Die besten drei">
    <li v-for="(p, i) in plaetze" :key="p.e.schuelerId" class="stufe" :class="[`stufe--${i + 1}`, { 'stufe--ich': p.e.ich }]">
      <img v-if="p.grund" :src="p.grund" alt="" class="stufe__grund" />
      <span class="stufe__dunkel" />
      <span class="nummer">{{ p.e.platz }}</span>
      <span v-if="p.e.ich" class="du">Du</span>
      <span class="karte" :class="[p.rahmen ? `rahmen-${p.rahmen}` : '', { 'rahmen-linie': p.rahmen && p.rahmen !== 'glas' }]">
        <span class="karte__fenster">
          <img v-if="p.e.figur" :src="figurKarten[p.e.figur]" alt="" />
          <FigurPlatzhalter v-else />
        </span>
        <RahmenLicht v-if="p.rahmen" />
      </span>
      <span class="text">
        <span class="name"><NamenSchrift :text="p.e.spielername" :stil="p.e.namenStil" ruhig /></span>
        <span class="sterne"><img :src="symbolBilder['stern']" alt="Sterne:" />{{ tausender(p.e.sterne) }}</span>
        <span class="neben">
          <span v-if="p.e.rang" class="neben__rang"><img v-if="p.rangBild" :src="p.rangBild" alt="" /><span>{{ p.e.rang.rang }}<small>{{ p.e.rang.fachName }}</small></span></span>
          <span :aria-label="`Flamme: ${wochenText(p.e.serie)}`"><i class="flamme"><FlammenBild :stufe="flammenStufe(p.e.serie)" ruhig /></i>{{ p.e.serie }}</span>
          <span :aria-label="`${p.e.coins} Coins`"><AppMuenze :size="24" />{{ tausender(p.e.coins) }}</span>
        </span>
      </span>
    </li>
  </ol>
</template>

<style scoped>
.podest { display: grid; grid-template-columns: 1fr 1.12fr 1fr; align-items: end; gap: 16px; margin: 0; padding: 8px 0 10px; list-style: none; }
.stufe { --metall-1: var(--rl-silber-1); --metall-2: var(--rl-silber-2); --karte-hoehe: 184px; position: relative; order: 1; display: flex; align-items: center; gap: 18px; height: 232px; padding: 0 18px; box-sizing: border-box; min-width: 0; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--metall-2); }
.stufe--1 { --metall-1: var(--rl-gold-1); --metall-2: var(--rl-gold-2); --karte-hoehe: 220px; order: 2; height: 272px; }
.stufe--3 { --metall-1: var(--rl-bronze-1); --metall-2: var(--rl-bronze-2); order: 3; }
.stufe--ich { outline: 3px solid var(--rl-ich-rand); outline-offset: 3px; }
.stufe__grund, .stufe__dunkel { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; }
.stufe__grund { object-fit: cover; }
.stufe__grund + .stufe__dunkel { background: var(--rl-podest-dunkel); }
.nummer { position: absolute; z-index: 2; top: -8px; left: 8px; display: grid; place-items: center; width: 46px; height: 46px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--metall-1) 0 50%, var(--metall-2) 50.2%); color: var(--rl-platz-text); font-size: 25px; font-weight: 800; }
.du { position: absolute; z-index: 2; top: 10px; right: 10px; padding: 3px 12px; border-radius: 6px; background: var(--rl-ich-marke); color: var(--rl-ich-marke-text); font-size: 15px; font-weight: 800; }
.karte { --rs: 0.6; position: relative; flex: none; height: var(--karte-hoehe); aspect-ratio: 1440 / 1980; border-radius: 6% / 4.36%; background: var(--rl-karte-flaeche); box-shadow: var(--karte-schatten); }
.karte__fenster { position: absolute; inset: 3%; overflow: hidden; border-radius: 4% / 3%; }
.karte__fenster img { width: 100%; height: 100%; object-fit: cover; display: block; }
.text { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.name { padding: 0.12em 0.16em; margin: -0.12em -0.16em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 30px; font-weight: 800; }
.stufe--1 .name { font-size: 36px; }
.sterne { display: flex; align-items: center; gap: 8px; font-size: 38px; line-height: 1.1; font-weight: 800; }
.sterne img { width: 40px; height: 40px; object-fit: contain; }
.stufe--1 .sterne { font-size: 48px; }
.neben { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 23px; font-weight: 800; }
.neben > span { display: inline-flex; align-items: center; gap: 6px; }
.neben__rang { flex-basis: 100%; }
.neben__rang img { width: 44px; height: 44px; object-fit: contain; }
.neben__rang > span { display: flex; flex-direction: column; line-height: 1.15; }
.neben small { font-size: 15px; font-weight: 600; color: var(--farbe-text-leise); }
.flamme { display: block; width: 24px; }

@media (max-width: 820px) {
  .podest { gap: 8px; grid-template-columns: repeat(3, minmax(0, 1fr)); padding-top: 14px; }
  .stufe, .stufe--1 { --karte-hoehe: 112px; flex-direction: column; justify-content: flex-end; gap: 6px; height: 250px; padding: 0 6px 10px; }
  .stufe--1 { --karte-hoehe: 134px; height: 274px; }
  .karte { --rs: 0.4; }
  .nummer { width: 32px; height: 32px; top: -8px; left: -2px; font-size: 18px; }
  .du { top: -8px; right: -2px; padding: 2px 8px; font-size: 12px; }
  .text { flex: none; width: 100%; align-items: center; gap: 0; }
  .name, .stufe--1 .name { max-width: 100%; font-size: 18px; }
  .sterne, .stufe--1 .sterne { gap: 5px; font-size: 22px; }
  .sterne img { width: 22px; height: 22px; }
  .neben { justify-content: center; gap: 4px 8px; margin-top: 4px; font-size: 14px; }
  .neben > span { gap: 4px; }
  .neben__rang { justify-content: center; }
  .neben__rang img { width: 20px; height: 20px; }
  .neben small { display: none; }
  .flamme { width: 13px; }
  .neben :deep(.muenze) { width: 14px; height: 14px; }
}
</style>
