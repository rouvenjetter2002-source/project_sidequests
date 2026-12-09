<script setup lang="ts">
import { computed } from 'vue'
import { BASIS_AUSRUESTUNG, darstellung, quizKindRang } from '../../api'
import { figurKarten, rangBilder } from '../../assets/design'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import RahmenLicht from './RahmenLicht.vue'
import { hintergrundFuer } from './standardHintergrund'

/* Ein Kind in der Lobby des Live-Quiz: Hintergrund, Spielerkarte mit Rahmen und Name, wie in der Rangliste. */
const props = defineProps<{ name: string; ausruestung?: { figur?: string | null; rahmen?: string | null; hintergrund?: string | null; rang?: string | null }; stand?: { thema: string; sterne: number }[] }>()

const RAHMEN = ['glas', 'glow', 'gold', 'prisma', 'bild']
const d = computed(() => {
  const a = props.ausruestung ?? {}
  const sauber = Object.fromEntries(Object.entries(a).filter(([, v]) => typeof v === 'string' && v)) as Record<string, string>
  return darstellung({ ...BASIS_AUSRUESTUNG, ...sauber })
})
const rahmen = computed(() => (RAHMEN.includes(d.value.rahmen) ? d.value.rahmen : null))
const bild = computed(() => hintergrundFuer(props.name, d.value.hintergrund))
const rang = computed(() => {
  const a = props.ausruestung ?? {}
  const roh = Object.fromEntries(Object.entries(a).filter(([, v]) => typeof v === 'string' && v)) as Record<string, string>
  return quizKindRang(roh, props.stand ?? [])
})
const rangBild = computed(() => (rang.value ? rangBilder[rang.value.rang.toLowerCase()] : undefined))
const figur = computed(() => (d.value.figur ? figurKarten[d.value.figur] : undefined))
</script>

<template>
  <li class="kachel">
    <img v-if="bild" :src="bild" alt="" class="kachel__bild" />
    <span class="kachel__abdunkeln" />
    <span class="karte" :class="[rahmen ? `rahmen-${rahmen}` : '', { 'rahmen-linie': rahmen && rahmen !== 'glas' }]">
      <span class="karte__fenster">
        <img v-if="figur" :src="figur" alt="" class="karte__figur" />
        <FigurPlatzhalter v-else />
      </span>
      <RahmenLicht v-if="rahmen" />
    </span>
    <span class="kachel__name">{{ name }}</span>
    <span v-if="rang" class="rang">
      <img v-if="rangBild" :src="rangBild" alt="" class="rang__bild" />
      <span class="rang__text">
        <span class="rang__name">{{ rang.rang }}</span>
        <span class="rang__fach">{{ rang.fachName }}</span>
      </span>
    </span>
  </li>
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
.kachel__bild, .kachel__abdunkeln { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; }
.kachel__bild { object-fit: cover; }
.kachel__abdunkeln { background: linear-gradient(90deg, rgba(8, 14, 28, 0.92) 0%, rgba(8, 14, 28, 0.72) 45%, rgba(8, 14, 28, 0.3) 100%); }
.kachel > :not(.kachel__bild):not(.kachel__abdunkeln) { position: relative; }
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
.kachel__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 2.4rem; font-weight: 800; text-shadow: 0 2px 6px rgba(0, 0, 0, 0.6); }
.rang { flex: 0 0 auto; display: flex; align-items: center; gap: var(--abstand-3); }
.rang__bild { width: calc(var(--hoehe) * 0.62); height: calc(var(--hoehe) * 0.62); object-fit: contain; filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.5)); }
.rang__text { display: flex; flex-direction: column; line-height: 1.15; }
.rang__name { font-size: 1.5rem; font-weight: 800; }
.rang__fach { font-size: 1.05rem; font-weight: 600; color: #a9b8cf; }
</style>
