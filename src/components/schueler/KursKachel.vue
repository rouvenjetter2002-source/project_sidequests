<script setup lang="ts">
import { computed } from 'vue'
import type { KursStand } from '../../api'
import { kursFarbVariablen } from './kursFarbe'

const props = defineProps<{
  kurs: KursStand
  /** Beschriftung des Fortschrittsbalkens für Vorleseprogramme, z. B. «Fortschritt» */
  balkenLabel?: string
}>()

const farben = computed(() => kursFarbVariablen(props.kurs.fachId, props.kurs.istEigenerKurs))
</script>

<template>
  <RouterLink to="/schueler/kurse" class="kachel" :style="farben">
    <span class="kachel__name">{{ kurs.name }}</span>
    <span class="kachel__prozent">{{ kurs.prozent }}&nbsp;%</span>
    <span
      class="balken"
      role="progressbar"
      :aria-label="`${balkenLabel ?? 'Fortschritt'} ${kurs.name}`"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="kurs.prozent"
    >
      <span class="balken__voll" :style="{ width: `${kurs.prozent}%` }" />
    </span>
  </RouterLink>
</template>

<style scoped>
.kachel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--abstand-1);
  min-height: var(--hoehe-kachel);
  padding: var(--abstand-4) 0;
  border: var(--linie-duenn) solid var(--kachel-rand);
  border-radius: var(--radius-klein);
  background: linear-gradient(180deg, var(--kachel-oben), var(--kachel-unten));
  box-shadow:
    0 0 28px var(--kachel-glow),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
  color: var(--farbe-text);
  text-align: center;
  text-decoration: none;
  text-shadow: var(--kachel-text-schatten);
  transition:
    transform var(--dauer-kurz),
    box-shadow var(--dauer-kurz);
}

.kachel:hover {
  transform: translateY(-2px);
  box-shadow:
    0 0 36px var(--kachel-glow),
    inset 0 1px 0 rgba(255, 255, 255, 0.45);
}

.kachel__name {
  font-size: var(--text-kachel);
  font-weight: var(--gewicht-fett);
  padding: 0 var(--abstand-2);
  line-height: 1.15;
  overflow-wrap: break-word;
}

.kachel__prozent {
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
}

.balken {
  display: block;
  width: 84%;
  height: 7px;
  margin-top: var(--abstand-3);
  border-radius: var(--radius-rund);
  background: var(--kachel-balken-leer);
  overflow: hidden;
}

.balken__voll {
  display: block;
  height: 100%;
  border-radius: var(--radius-rund);
  background: var(--kachel-balken-voll);
}

@media (max-width: 720px) {
  .kachel__name {
    font-size: calc(var(--text-kachel) * 0.72);
  }
}
</style>
