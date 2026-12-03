<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { KursStand } from '../../api'
import { kursFarbe } from './kursFarbe'

const props = defineProps<{ kurs: KursStand }>()

const f = computed(() => kursFarbe(props.kurs.fachId, props.kurs.istEigenerKurs))
const breite = computed(() => `calc(${props.kurs.prozent}% - 3px)`)
</script>

<template>
  <RouterLink to="/schueler/kurse" class="kachel" :class="`kachel--${f}`">
    <span class="kachel__innen" aria-hidden="true" />
    <span class="kachel__inhalt">
      <span class="kachel__name">{{ kurs.name }}</span>
      <span class="kachel__prozent">{{ kurs.prozent }}&nbsp;%</span>
      <span class="balken" role="progressbar" :aria-valuenow="kurs.prozent" aria-valuemin="0" aria-valuemax="100" :aria-label="`${kurs.name}: ${kurs.prozent} Prozent`">
        <span class="balken__voll" :style="{ width: breite }" />
      </span>
    </span>
  </RouterLink>
</template>

<style scoped>
.kachel {
  --k1: var(--kurs-eigen-1);
  --k2: var(--kurs-eigen-2);
  --k3: var(--kurs-eigen-3);
  --kg: var(--kurs-eigen-glow);
  position: relative;
  display: block;
  height: var(--hoehe-kachel);
  border-radius: var(--radius-kachel);
  overflow: hidden;
  text-decoration: none;
  color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 45%, var(--k3) 100%);
  box-shadow:
    0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent),
    0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent),
    var(--kachel-schatten-aussen);
  transition: transform 0.22s ease, box-shadow 0.22s ease, filter 0.22s ease;
}

.kachel::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, transparent 35%, rgba(255, 255, 255, 0.35) 50%, transparent 65%);
  transform: translateX(-120%);
  transition: transform 0.6s ease;
  pointer-events: none;
}

.kachel:hover,
.kachel:focus-visible {
  transform: translateY(-6px) scale(1.02);
  filter: brightness(1.08) saturate(1.1);
  box-shadow:
    0 0 38px 2px color-mix(in srgb, var(--kg) 55%, transparent),
    0 0 80px -10px color-mix(in srgb, var(--kg) 40%, transparent),
    var(--kachel-schatten-aussen);
}

.kachel:hover::after,
.kachel:focus-visible::after {
  transform: translateX(120%);
}

.kachel:active {
  transform: translateY(-1px) scale(0.99);
}

@media (prefers-reduced-motion: reduce) {
  .kachel,
  .kachel::after {
    transition: none;
  }
}
.kachel--mathe { --k1: var(--kurs-mathe-1); --k2: var(--kurs-mathe-2); --k3: var(--kurs-mathe-3); --kg: var(--kurs-mathe-glow); }
.kachel--deutsch { --k1: var(--kurs-deutsch-1); --k2: var(--kurs-deutsch-2); --k3: var(--kurs-deutsch-3); --kg: var(--kurs-deutsch-glow); }
.kachel--englisch { --k1: var(--kurs-englisch-1); --k2: var(--kurs-englisch-2); --k3: var(--kurs-englisch-3); --kg: var(--kurs-englisch-glow); }
.kachel--franzoesisch { --k1: var(--kurs-franzoesisch-1); --k2: var(--kurs-franzoesisch-2); --k3: var(--kurs-franzoesisch-3); --kg: var(--kurs-franzoesisch-glow); }
.kachel__innen { position: absolute; inset: 0; border-radius: inherit; box-shadow: var(--kachel-schatten-innen); }
.kachel__inhalt {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 26px;
  box-sizing: border-box;
  text-align: center;
}
.kachel__name { font-size: var(--text-kachel-fach); line-height: 1.1; font-weight: 700; letter-spacing: 0; text-shadow: var(--kachel-text-schatten); }
.kachel__prozent { font-size: var(--text-kachel-prozent); font-weight: 600; opacity: 0.95; }
.balken {
  position: relative;
  display: block;
  width: 100%;
  height: 10px;
  margin-top: 4px;
  border-radius: 10px;
  background: var(--balken-leer);
  box-shadow: var(--balken-leer-schatten);
}
.balken__voll {
  position: absolute;
  left: 1.5px;
  top: 1.5px;
  bottom: 1.5px;
  min-width: 10px;
  border-radius: 10px;
  background: var(--balken-voll);
  box-shadow: var(--balken-voll-schatten);
}
</style>
