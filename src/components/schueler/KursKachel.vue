<script setup lang="ts">
/* Ein Kurs als Karte in der Fachfarbe: Name, Rang-Abzeichen und die gesammelten Sterne. */
import { useRouter } from 'vue-router'
import { farbKlasse, farbStil, type KursStand } from '../../api'
import { tausender } from '../../api/zahlAnzeige'
import { symbolBilder } from '../../assets/design'

defineProps<{ kurs: KursStand }>()
const router = useRouter()
</script>

<template>
  <button type="button" class="stein kachel" :class="[farbKlasse(kurs.farbe), { 'kachel--bald': kurs.sterneMax === 0 }]" :style="farbStil(kurs.farbe)" @click="router.push(`/schueler/kurse/${kurs.fachId}`)">
    <span class="stein__feld">
      <span class="stein__name" :class="{ lang: kurs.name.length > 14 }">{{ kurs.name }}</span>
    </span>
    <span v-if="kurs.bonusBereit" class="merk" aria-hidden="true">{{ kurs.bonusBereit }}</span>
    <span v-if="kurs.sterneMax === 0" class="stein__fuss">Kommt bald</span>
    <span v-else class="stein__fuss">
      <img :src="symbolBilder.stern" alt="" class="stern" />
      <span><b>{{ tausender(kurs.sterne) }}</b> <span class="von">von {{ tausender(kurs.sterneMax) }}</span><span class="nur-vorlesen"> Sternen</span></span>
      <span v-if="kurs.bonusBereit" class="nur-vorlesen">, {{ kurs.bonusBereit === 1 ? '1 Bonusstern ist' : `${kurs.bonusBereit} Bonussterne sind` }} bereit</span>
    </span>
  </button>
</template>

<style scoped>
.kachel { min-height: 172px; }
/* Noch keine Aufgaben: ruhig und grau */
.kachel--bald { filter: grayscale(1); opacity: 0.55; }
.stein__name { font-size: 34px; }
.stein__name.lang { font-size: 24px; }
.stern { height: 26px; width: auto; }
/* So viele Bonussterne sind gerade bereit */
.merk { position: absolute; z-index: 2; right: -9px; top: -11px; display: grid; place-items: center; min-width: 38px; height: 38px; box-sizing: border-box; padding: 0 8px; border-radius: 19px; background: var(--sammlung-neu); box-shadow: 0 0 0 4px var(--sammlung-neu-rand); color: var(--sammlung-neu-text); font-size: 20px; line-height: 1; animation: merk-huepf 1.9s ease-in-out infinite; }
@keyframes merk-huepf { 0%, 60%, 100% { transform: none; } 72% { transform: translateY(-8px); } 84% { transform: none; } 92% { transform: translateY(-3px); } }
@media (prefers-reduced-motion: reduce) { .merk { animation: none; } }
.von { font-weight: 600; opacity: 0.85; }
@media (max-width: 760px) {
  .kachel { min-height: 122px; }
  .stein__name { font-size: 23px; }
  .stein__name.lang { font-size: 18px; }
  .stern { height: 21px; }
}
</style>
