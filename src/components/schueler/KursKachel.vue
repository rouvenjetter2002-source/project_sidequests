<script setup lang="ts">
/* Ein Kurs als Karte in der Fachfarbe: Name, Rang-Abzeichen und die gesammelten Sterne. */
import { useRouter } from 'vue-router'
import { farbKlasse, farbStil, type KursStand, type Rang } from '../../api'
import { tausender } from '../../api/zahlAnzeige'
import { rangBilder, symbolBilder } from '../../assets/design'

defineProps<{ kurs: KursStand & { rang?: Rang | null; von?: string | null }; gross?: boolean }>()
const router = useRouter()
</script>

<template>
  <button type="button" class="stein kachel" :class="[farbKlasse(kurs.farbe), { 'kachel--gross': gross, 'kachel--bald': kurs.sterneMax === 0 }]" :style="farbStil(kurs.farbe)" @click="router.push(`/schueler/kurse/${kurs.fachId}`)">
    <span class="stein__feld">
      <span v-if="gross && kurs.istEigenerKurs && kurs.von" class="stein__oben">Von {{ kurs.von }}</span>
      <img v-if="gross && kurs.rang" :src="rangBilder[kurs.rang.toLowerCase()]" :alt="`Rang ${kurs.rang}`" class="rang" />
      <span class="stein__name" :class="{ lang: kurs.name.length > 14 }">{{ kurs.name }}</span>
    </span>
    <span v-if="kurs.bonusBereit" class="merk" aria-hidden="true">{{ kurs.bonusBereit }}</span>
    <span v-if="kurs.sterneMax === 0" class="stein__fuss">Kommt bald</span>
    <span v-else class="stein__fuss">
      <img :src="symbolBilder.stern" alt="" class="stern" />
      <span><b>{{ tausender(kurs.sterne) }}</b> <span class="von">von {{ tausender(kurs.sterneMax) }}</span><span class="nur-vorlesen"> Sternen</span></span>
      <span v-if="gross && kurs.bonus" class="plus">+ {{ tausender(kurs.bonus) }} Bonus</span>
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
.plus { margin-left: auto; color: var(--aufg-gold-text); white-space: nowrap; }
.von { font-weight: 600; opacity: 0.85; }
.kachel--gross { min-height: 270px; }
.kachel--gross .stein__feld { padding: 20px 26px; }
.kachel--gross .stein__oben { left: 26px; right: 140px; top: 22px; font-size: 17px; }
.kachel--gross .stein__name { font-size: 48px; }
.kachel--gross .stein__name.lang { font-size: 34px; }
.kachel--gross .stein__fuss { min-height: 64px; padding: 0 26px; font-size: 24px; }
.kachel--gross .stern { height: 32px; }
.kachel--gross .von { font-size: 18px; }
.rang { position: absolute; right: 22px; top: 18px; height: 98px; width: auto; }
@media (max-width: 760px) {
  .kachel { min-height: 122px; }
  .stein__name { font-size: 23px; }
  .stein__name.lang { font-size: 18px; }
  .stern { height: 21px; }
  .kachel--gross { min-height: 152px; }
  .kachel--gross .stein__feld { padding: 14px 16px; }
  .kachel--gross .stein__oben { left: 16px; right: 104px; top: 14px; font-size: 15px; }
  .kachel--gross .stein__name { font-size: 34px; }
  .kachel--gross .stein__name.lang { font-size: 25px; }
  .kachel--gross .stein__fuss { min-height: 50px; padding: 0 16px; font-size: 20px; }
  .kachel--gross .stern { height: 25px; }
  .rang { right: 14px; top: 12px; height: 72px; }
}
</style>
