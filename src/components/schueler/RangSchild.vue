<script setup lang="ts">
import { computed } from 'vue'
import { RAENGE, type Rang } from '../../api'
import { rangBilder } from '../../assets/design'

/* Schild mit Rang-Symbol, z. B. «Mathematik: Silber». Ohne Rang: «Noch kein Rang». */
const props = defineProps<{ rang: { fachName: string; rang: Rang } | null }>()

const nummer = computed(() => (props.rang ? RAENGE.indexOf(props.rang.rang) + 1 : 0))
const champion = computed(() => nummer.value === RAENGE.length)
const bild = computed(() => (props.rang ? rangBilder[props.rang.rang.toLowerCase()] : undefined))
</script>

<template>
  <span v-if="rang" class="schild" :class="{ 'schild--champion': champion }" :style="{ '--r': nummer }">
    <span class="rand" :style="{ background: `linear-gradient(180deg, var(--rang-${nummer}-rand-1) 0%, var(--rang-${nummer}-rand-2) 38%, var(--rang-${nummer}-rand-3) 70%, var(--rang-${nummer}-rand-2) 100%)`, boxShadow: `0 3px 0 var(--rang-${nummer}-kante), 0 10px 16px -4px rgba(0,0,0,.65), 0 0 26px 2px color-mix(in srgb, var(--rang-${nummer}-leuchten) 40%, transparent), 0 0 8px color-mix(in srgb, var(--rang-${nummer}-leuchten) 53%, transparent), inset 0 1.5px 0 rgba(255,255,255,.9), inset 0 -1.5px 0 rgba(0,0,0,.28)` }" />
    <span class="kante" />
    <span class="innen" :style="{ background: `radial-gradient(130% 160% at 28% 0%, var(--rang-${nummer}-innen-1) 0%, var(--rang-${nummer}-innen-2) 88%)`, boxShadow: `inset 0 5px 10px rgba(0,0,0,.6), inset 0 -2px 6px var(--rang-schild-innen-licht), inset 0 0 22px color-mix(in srgb, var(--rang-${nummer}-leuchten) 27%, transparent)` }" />
    <span class="inhalt" :style="champion ? { textShadow: '0 1px 2px rgba(0,0,0,.55), 0 0 12px var(--rang-7-leuchten)' } : undefined">
      <img v-if="bild" :src="bild" alt="" class="symbol" />
      {{ rang.fachName }}: {{ rang.rang }}
    </span>
    <template v-if="champion">
      <svg width="11" height="11" viewBox="0 0 24 24" class="funke funke--gross" aria-hidden="true">
        <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
      </svg>
      <svg width="7" height="7" viewBox="0 0 24 24" class="funke funke--klein" aria-hidden="true">
        <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
      </svg>
    </template>
  </span>
  <span v-else class="schild schild--leer">
    <span class="rand rand--leer" />
    <span class="kante" />
    <span class="innen innen--leer" />
    <span class="inhalt inhalt--leer">
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 10-9 10L3 12z" fill="currentColor" fill-opacity=".7" /></svg>
      Noch kein Rang
    </span>
  </span>
</template>

<style scoped>
.schild {
  position: relative;
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  height: 56px;
  box-sizing: border-box;
  margin-bottom: 3px;
}
.schild--champion { height: 64px; }
.rand, .kante, .innen { position: absolute; border-radius: var(--radius-schild); }
.rand { inset: 0; }
.rand--leer {
  background: var(--rang-leer-flaeche);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.35), 0 10px 16px -4px rgba(0, 0, 0, 0.65), inset 0 1.5px 0 rgba(255, 255, 255, 0.5);
}
.kante { inset: 3px; background: linear-gradient(180deg, rgba(0, 0, 0, 0.5), rgba(255, 255, 255, 0.35)); }
.innen { inset: 4px; }
.innen--leer {
  background: radial-gradient(130% 160% at 28% 0%, #3b4659 0%, #161c28 88%);
  box-shadow: inset 0 5px 10px rgba(0, 0, 0, 0.6);
}
.inhalt {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 26px 0 16px;
  font-size: var(--text-rang);
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--farbe-text-weiss);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.55);
}
.schild--champion .inhalt {
  padding-right: 42px;
  font-size: var(--text-rang-champion);
  font-weight: 700;
  letter-spacing: 0.04em;
}
.inhalt--leer { color: var(--rang-leer-text); text-shadow: none; padding: 0 24px 0 18px; }
.symbol {
  height: 32px;
  width: auto;
  display: block;
  flex-shrink: 0;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5));
}
.schild--champion .symbol { height: 47px; }
.funke { position: absolute; opacity: 0.9; fill: var(--rang-funke); }
.funke--gross { right: 14px; top: 9px; }
.funke--klein { right: 30px; bottom: 9px; }

@media (max-width: 760px) {
  .schild { height: 48px; max-width: 100%; }
  .schild--champion { height: 54px; }
  .inhalt { white-space: nowrap; gap: 8px; padding: 0 22px 0 14px; font-size: 18px; }
  .schild--champion .inhalt { padding-right: 40px; font-size: 18px; letter-spacing: 0.03em; }
  .inhalt--leer { padding: 0 20px 0 14px; }
  .symbol { height: 28px; }
  .schild--champion .symbol { height: 40px; }
  .funke--gross { top: 7px; right: 12px; }
  .funke--klein { bottom: 7px; right: 26px; }
}
</style>
