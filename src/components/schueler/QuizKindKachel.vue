<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
import { computed } from 'vue'
import { BASIS_AUSRUESTUNG, darstellung, quizKindRang } from '../../api'
import { figurKarten, hintergrundBilder, rangBilder } from '../../assets/design'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import NamenSchrift from './NamenSchrift.vue'
import RahmenLicht from './RahmenLicht.vue'

/* Ein Kind in der Lobby des Live-Quiz: Hintergrund, Spielerkarte mit Rahmen und Name, wie in der Rangliste. */
const props = defineProps<{ name: string; ausruestung?: { figur?: string | null; rahmen?: string | null; hintergrund?: string | null; rang?: string | null; namen?: string | null }; stand?: { thema: string; sterne: number }[]; platz?: number; punkte?: number; delta?: number; aufstieg?: number; hoehe?: string; kompakt?: boolean; als?: 'li' | 'span' }>()

const RAHMEN = ['glas', 'glow', 'gold', 'prisma', 'bild', 'smaragd', 'diamant']
const d = computed(() => {
  const a = props.ausruestung ?? {}
  const sauber = Object.fromEntries(Object.entries(a).filter(([, v]) => typeof v === 'string' && v)) as Record<string, string>
  return darstellung({ ...BASIS_AUSRUESTUNG, ...sauber })
})
const rahmen = computed(() => (RAHMEN.includes(d.value.rahmen) ? d.value.rahmen : null))
const bild = computed(() => (d.value.hintergrund ? hintergrundBilder[d.value.hintergrund] : undefined))
const rang = computed(() => {
  const a = props.ausruestung ?? {}
  const roh = Object.fromEntries(Object.entries(a).filter(([, v]) => typeof v === 'string' && v)) as Record<string, string>
  return quizKindRang(roh, props.stand ?? [])
})
const rangBild = computed(() => (rang.value ? rangBilder[rang.value.rang.toLowerCase()] : undefined))
const figur = computed(() => (d.value.figur ? figurKarten[d.value.figur] : undefined))
</script>

<template>
  <component :is="als ?? 'li'" class="kachel" :class="{ 'kachel--kompakt': kompakt }" :style="hoehe ? { '--hoehe': hoehe } : undefined">
    <img v-if="bild" :src="bild" alt="" class="kachel__bild" />
    <span v-else class="kachel__schlicht" />
    <span class="kachel__abdunkeln" />
    <span v-if="aufstieg" class="aufstieg" :title="`${aufstieg} Plätze nach oben`">▲ {{ aufstieg }}</span>
    <span v-if="platz" class="platz" :class="platz <= 3 && (punkte ?? 0) > 0 ? `platz--${platz}` : ''">{{ platz }}</span>
    <span class="karte" :class="[rahmen ? `rahmen-${rahmen}` : '', { 'rahmen-linie': rahmen && rahmen !== 'glas' }]">
      <span class="karte__fenster">
        <img v-if="figur" :src="figur" alt="" class="karte__figur" />
        <FigurPlatzhalter v-else />
      </span>
      <RahmenLicht v-if="rahmen" />
    </span>
    <span class="kachel__name"><NamenSchrift :text="name" :stil="d.namenStil" ruhig /></span>
    <span v-if="rang" class="rang">
      <img v-if="rangBild" :src="rangBild" alt="" class="rang__bild" />
      <span class="rang__text">
        <span class="rang__name">{{ rang.rang }}</span>
        <span class="rang__fach">{{ rang.fachName }}</span>
      </span>
    </span>
    <span v-if="punkte !== undefined" class="punkte">
      <span class="punkte__zahl">{{ tausender(punkte) }}</span>
      <span v-if="delta" class="punkte__delta">+{{ delta }}</span>
    </span>
  </component>
</template>

<style scoped>
.kachel {
  --hoehe: 9.5rem;
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--abstand-4);
  height: var(--hoehe);
  padding: 0 var(--abstand-5) 0 var(--abstand-4);
  border-radius: var(--radius-gross);
  background: #101a2e;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 0.6rem 1.4rem -0.6rem rgba(0, 0, 0, 0.8);
  list-style: none;
  overflow: visible;
  min-width: 0;
  text-align: left;
}
.kachel__schlicht { position: absolute; inset: 0; border-radius: inherit; background: var(--rl-schlicht); }
.kachel__bild, .kachel__abdunkeln { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; }
.kachel__bild { object-fit: cover; }
.kachel__abdunkeln { background: linear-gradient(90deg, rgba(8, 14, 28, 0.92) 0%, rgba(8, 14, 28, 0.72) 45%, rgba(8, 14, 28, 0.3) 100%); }
.kachel > :not(.kachel__bild):not(.kachel__schlicht):not(.kachel__abdunkeln) { position: relative; }
.karte {
  --rs: calc(var(--hoehe) / 280);
  position: relative;
  flex: 0 0 auto;
  height: calc(var(--hoehe) * 0.84);
  aspect-ratio: 1440 / 1980;
  border-radius: 6% / 4.36%;
  background: #1d2a44;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.55);
}
.karte__fenster { position: absolute; inset: 3%; overflow: hidden; border-radius: 4% / 3%; }
.karte__figur { display: block; width: 100%; height: 100%; object-fit: cover; }
.kachel__name { flex: 1; min-width: 0; padding: 0.12em 0.16em; margin: -0.12em -0.16em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: calc(var(--hoehe) * 0.25); font-weight: 800; text-shadow: 0 2px 6px rgba(0, 0, 0, 0.6); }
.rang { flex: 0 0 auto; display: flex; align-items: center; gap: var(--abstand-3); }
.rang__bild { width: calc(var(--hoehe) * 0.62); height: calc(var(--hoehe) * 0.62); object-fit: contain; filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.5)); }
.kachel--kompakt .rang__text { display: none; }
.rang__text { display: flex; flex-direction: column; line-height: 1.15; }
.rang__name { font-size: calc(var(--hoehe) * 0.16); font-weight: 800; }
.rang__fach { font-size: calc(var(--hoehe) * 0.11); font-weight: 600; color: #a9b8cf; }
.platz { flex: 0 0 auto; display: grid; place-items: center; width: calc(var(--hoehe) * 0.42); height: calc(var(--hoehe) * 0.42); border-radius: 50%; font-size: calc(var(--hoehe) * 0.22); font-weight: 800; color: #a9b8cf; }
.kachel > .aufstieg.aufstieg { position: absolute; left: 0.5rem; top: 0.35rem; line-height: 1; font-size: calc(var(--hoehe) * 0.2); font-weight: 800; color: #7ff0d6; animation: delta-rein 0.5s ease-out; }
.platz--1, .platz--2, .platz--3 { color: #2a1d02; box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.55), inset 0 -2px 0 rgba(0, 0, 0, 0.25), 0 4px 10px rgba(0, 0, 0, 0.5); }
.platz--1 { background: linear-gradient(180deg, #ffe27a, #d99a14); }
.platz--2 { background: linear-gradient(180deg, #f2f5fa, #98a3b5); }
.platz--3 { background: linear-gradient(180deg, #f0b27a, #b06a2c); }
.punkte { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; line-height: 1.05; min-width: 6ch; }
.punkte__zahl { font-size: calc(var(--hoehe) * 0.34); font-weight: 800; color: #ffd45a; }
.punkte__delta { font-size: calc(var(--hoehe) * 0.2); font-weight: 800; color: #7ff0d6; animation: delta-rein 0.5s ease-out; }
@media (max-width: 760px) { .kachel--kompakt { gap: 10px; padding: 0 12px 0 8px; } }
@keyframes delta-rein { from { opacity: 0; transform: translateY(0.4rem); } }
</style>
