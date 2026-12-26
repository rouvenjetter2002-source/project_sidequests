<script setup lang="ts">
/* Ausstellung: was dazu gehört, die Beschriftung zum Ausdrucken und das Planungsblatt der Lehrperson */
import { computed } from 'vue'
import { AUSST_TEILE, BESCHRIFTUNG, blattText, GERAETE, PLAN_TEXTE, PLATZ, STANDORTE } from '../../api'
import { useProjektBlatt } from '../../composables/projektBlatt'
import PuDruck from './PuDruck.vue'
import PuPapier from './PuPapier.vue'
import PuReihe from './PuReihe.vue'
import PuSchritte from './PuSchritte.vue'
import PuTisch from './PuTisch.vue'
import PuWahl from './PuWahl.vue'

const { daten, statusText, projekt } = useProjektBlatt<{ wahl: string[]; [feld: string]: string | string[] }>('ausstellung', { wahl: [], was: '', zeit: '', gelernt: '', deko: '', schritte: '', bilder: '', weiteres: '' })
const wahl = computed({ get: () => daten.wahl, set: (w) => { daten.wahl = w } })
const text = (feld: string) => String(daten[feld] ?? '')
const setze = (feld: string, e: Event) => { daten[feld] = (e.target as HTMLInputElement).value }
const papier = computed(() => ({
  titel: blattText(projekt.value.blaetter.anmeldung, 'titel').trim() || 'Dein Projekttitel',
  wer: [projekt.value.name, projekt.value.klasse].filter(Boolean).join(', '),
  teile: BESCHRIFTUNG.map((b) => ({ titel: b.titel, text: text(b.feld) })),
}))
</script>

<template>
  <section class="pu-tafel"><h2>Das gehört dazu</h2><div class="pu-zwei mitte"><PuTisch /><PuSchritte :punkte="AUSST_TEILE" /></div></section>

  <section class="pu-tafel">
    <div class="pu-kopf"><h2>Deine Beschriftung</h2><p class="pu-hilfe">Dieses Blatt liegt neben deinem Produkt. Die Besucher lesen, was du gemacht hast.</p></div>
    <div class="pu-zwei">
      <div class="felder">
        <label v-for="b in BESCHRIFTUNG" :key="b.feld" class="pu-marke fett">{{ b.titel }}<textarea class="pu-feld" :rows="b.zeilen" maxlength="1200" :value="text(b.feld)" @input="setze(b.feld, $event)" /></label>
        <PuDruck text="Beschriftung drucken"><PuPapier class="pu-schild" v-bind="papier" /></PuDruck>
      </div>
      <PuPapier v-bind="papier" aria-label="Vorschau" />
    </div>
  </section>

  <section class="pu-tafel pu-tafel--formular">
    <div class="pu-kopf planung"><h2>Planungsblatt</h2><p class="pu-hilfe">Deine Lehrperson sieht, was du ausfüllst.</p></div>
    <PuReihe titel="Platzbedarf"><PuWahl v-model="wahl" titel="Platzbedarf" :texte="PLATZ" /></PuReihe>
    <PuReihe titel="Standort"><PuWahl v-model="wahl" titel="Standort" :texte="STANDORTE" /></PuReihe>
    <PuReihe titel="Geräte und Möbel" hilfe="Die digitale Wandtafel ist nur für Produkte, die es nur digital gibt."><PuWahl v-model="wahl" titel="Geräte und Möbel" :texte="GERAETE" /></PuReihe>
    <PuReihe v-for="t in PLAN_TEXTE" :key="t.feld" :titel="t.titel" :hilfe="t.hilfe" :fuer="`pu-${t.feld}`"><textarea :id="`pu-${t.feld}`" class="pu-feld" rows="2" maxlength="1500" :value="text(t.feld)" @input="setze(t.feld, $event)" /></PuReihe>
    <div class="pu-senden"><span class="pu-hilfe" role="status">{{ statusText }}</span></div>
  </section>
</template>

<style scoped>
.mitte { gap: 14px 32px; align-items: center; }
.felder { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.fett { gap: 8px; font-size: 19px; font-weight: 700; }
.planung { padding-bottom: 20px; }
</style>
