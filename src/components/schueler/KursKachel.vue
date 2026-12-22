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
  <button type="button" class="stein kachel" :class="[farbKlasse(kurs.farbe), { 'kachel--gross': gross }]" :style="farbStil(kurs.farbe)" @click="router.push(`/schueler/kurse/${kurs.fachId}`)">
    <span class="stein__feld">
      <span v-if="gross && kurs.istEigenerKurs && kurs.von" class="stein__oben">Von {{ kurs.von }}</span>
      <img v-if="gross && kurs.rang" :src="rangBilder[kurs.rang.toLowerCase()]" :alt="`Rang ${kurs.rang}`" class="rang" />
      <span class="stein__name" :class="{ lang: kurs.name.length > 14 }">{{ kurs.name }}</span>
    </span>
    <span class="stein__fuss">
      <img :src="symbolBilder.stern" alt="" class="stern" />
      <span><b>{{ tausender(kurs.sterne) }}</b> <span class="von">von {{ tausender(kurs.sterneMax) }}</span><span class="nur-vorlesen"> Sternen</span></span>
    </span>
  </button>
</template>

<style scoped>
.kachel { min-height: 172px; }
.stein__name { font-size: 34px; }
.stein__name.lang { font-size: 24px; }
.stern { height: 26px; width: auto; }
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
