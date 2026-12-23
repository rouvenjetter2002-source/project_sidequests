<script setup lang="ts">
/* Ein Kurs mit Aufgaben auf der Seite «Alle Kurse»: Name, Rang, Sterne und das Thema, bei dem es weitergeht. */
import { useRouter } from 'vue-router'
import { farbKlasse, farbStil, type KursUebersicht, type ThemaStand } from '../../api'
import { tausender } from '../../api/zahlAnzeige'
import { rangBilder, symbolBilder } from '../../assets/design'

defineProps<{ kurs: KursUebersicht; weiter?: { thema: ThemaStand; hinweis: string } | null }>()
const router = useRouter()
</script>

<template>
  <!-- Die ganze Karte öffnet den Kurs, der Knopf führt direkt zur Aufgabe -->
  <div class="stein karte" :class="farbKlasse(kurs.farbe)" :style="farbStil(kurs.farbe)">
    <button type="button" class="stein__klick" :aria-label="`${kurs.name} öffnen`" @click="router.push(`/schueler/kurse/${kurs.fachId}`)" />
    <span class="stein__feld">
      <span v-if="kurs.istEigenerKurs && kurs.von" class="stein__oben">Von {{ kurs.von }}</span>
      <img v-if="kurs.rang" :src="rangBilder[kurs.rang.toLowerCase()]" :alt="`Rang ${kurs.rang}`" class="rang" />
      <span class="stein__name" :class="{ lang: kurs.name.length > 14 }">{{ kurs.name }}</span>
      <span class="stand">
        <img :src="symbolBilder.stern" alt="" />
        <span class="stand__zahl">{{ tausender(kurs.sterne) }} <small>von {{ tausender(kurs.sterneMax) }}</small><span class="nur-vorlesen"> Sternen</span></span>
        <span class="stand__balken" aria-hidden="true"><span :style="{ width: `${Math.min(100, (kurs.sterne / kurs.sterneMax) * 100)}%` }" /></span>
        <span v-if="kurs.bonus" class="stand__bonus">+ {{ tausender(kurs.bonus) }} Bonus</span>
      </span>
    </span>
    <span class="stein__fuss">
      <template v-if="weiter">
        <span class="weiter"><small>{{ weiter.hinweis }}</small>{{ weiter.thema.name }}</span>
        <button type="button" class="stein-knopf" :aria-label="`${weiter.thema.name}: Stern ${weiter.thema.sterne + 1} holen`" @click="router.push(`/schueler/aufgabe/${kurs.fachId}/${weiter.thema.themaId}`)">Stern {{ weiter.thema.sterne + 1 }} holen</button>
      </template>
      <span v-else-if="kurs.bonusBereit">{{ kurs.bonusBereit === 1 ? '1 Bonusstern ist' : `${kurs.bonusBereit} Bonussterne sind` }} bereit</span>
      <span v-else>Zu den Themen</span>
    </span>
  </div>
</template>

<style scoped>
.karte { min-height: 300px; }
.stein__klick { position: absolute; inset: 0; z-index: 1; border: 0; padding: 0; border-radius: inherit; background: none; outline: none; }
.stein__feld { gap: 14px; padding: 22px 26px; }
.stein__oben { left: 26px; right: 140px; top: 22px; font-size: 17px; }
.stein__name { font-size: 52px; }
.stein__name.lang { font-size: 36px; }
.rang { position: absolute; right: 22px; top: 18px; height: 98px; width: auto; }
.stand { display: flex; align-items: center; gap: 12px; font-size: 25px; line-height: 1; }
.stand img { height: 32px; width: auto; margin-right: -4px; }
.stand small { font-size: 18px; font-weight: 600; opacity: 0.9; }
.stand__zahl { flex: none; }
.stand__balken { flex: 1; min-width: 40px; height: 12px; border-radius: 6px; background: color-mix(in srgb, var(--k3) 80%, transparent); overflow: hidden; }
.stand__balken span { display: block; height: 100%; border-radius: inherit; background: var(--farbe-text-hell); }
.stand__bonus { flex: none; font-size: 18px; }
.stein__fuss { min-height: 82px; padding: 0 22px 0 26px; justify-content: space-between; gap: 16px; }
.weiter { min-width: 0; font-size: 22px; line-height: 1.2; overflow-wrap: anywhere; }
.weiter small { display: block; margin-bottom: 2px; font-size: 16px; font-weight: 600; opacity: 0.85; }
.stein-knopf { z-index: 2; }
@media (max-width: 760px) {
  .karte { min-height: 196px; }
  .stein__feld { gap: 9px; padding: 14px 16px; }
  .stein__oben { left: 16px; right: 100px; top: 14px; font-size: 15px; }
  .stein__name { font-size: 34px; }
  .stein__name.lang { font-size: 25px; }
  .rang { right: 14px; top: 12px; height: 64px; }
  .stand { gap: 9px; font-size: 20px; }
  .stand img { height: 25px; }
  .stand small, .stand__bonus { font-size: 16px; }
  .stand__balken { height: 10px; }
  .stein__fuss { min-height: 64px; padding: 0 12px 0 16px; gap: 10px; }
  .weiter { font-size: 17px; }
  .weiter small { font-size: 14px; }
}
</style>
