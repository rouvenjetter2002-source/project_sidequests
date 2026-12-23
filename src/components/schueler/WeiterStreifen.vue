<script setup lang="ts">
/* Der Streifen auf der Startseite: das zuletzt geübte Thema und der nächste Stern. Ein Klick führt direkt zur Aufgabe. */
import { farbKlasse, farbStil, sterneMax, type KursFarbe, type ThemaStand } from '../../api'
import SternReihe from './SternReihe.vue'

defineProps<{ fachName: string; farbe: KursFarbe; thema: ThemaStand; pfad: string }>()
</script>

<template>
  <RouterLink :to="pfad" class="stein streifen" :class="farbKlasse(farbe)" :style="farbStil(farbe)">
    <span class="text">
      <small>{{ fachName }} · Hier warst du zuletzt</small>
      <span class="stein__name">{{ thema.name }}</span>
    </span>
    <SternReihe :sterne="thema.sterne" :max="sterneMax(thema)" class="sterne" />
    <span class="stein-knopf">Stern {{ thema.sterne + 1 }} holen</span>
  </RouterLink>
</template>

<style scoped>
.streifen { flex-direction: row; align-items: center; gap: 26px; min-height: 108px; padding: 12px 28px; }
.text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
small { font-size: 16px; font-weight: 600; }
.stein__name { font-size: 34px; }
.sterne { --stern-hoehe: 34px; --stern-abstand: 4px; }
.stein-knopf { min-height: 56px; padding: 0 28px; font-size: 23px; }
@container (max-width: 700px) {
  .streifen { flex-wrap: wrap; gap: 10px; padding: 13px 14px 14px; }
  .text { flex: 1 1 100%; }
  small { font-size: 15px; }
  .stein__name { font-size: 25px; }
  .sterne { --stern-hoehe: 22px; --stern-abstand: 1px; }
  .stein-knopf { min-height: 46px; margin-left: auto; padding: 0 16px; font-size: 18px; }
}
</style>
