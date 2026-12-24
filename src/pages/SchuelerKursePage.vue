<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
import { computed, inject, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, themenGruppen, type KursUebersicht, type ThemaStand } from '../api'
import { symbolBilder } from '../assets/design'
import KursKarte from '../components/schueler/KursKarte.vue'
import { startKey, testSchuelerId } from '../composables/testSchueler'

const router = useRouter()
const kurse = ref<KursUebersicht[]>([])
/** Pro Kurs das Thema, bei dem es weitergeht */
const weiter = ref<Record<string, { thema: ThemaStand; hinweis: string }>>({})

const start = inject(startKey)
/* Auch wenn die Lehrperson etwas geändert hat: Dann kommt der Stand neu */
watch(
  [testSchuelerId, () => start?.value],
  async ([id]) => {
    const alle = await api.getSchuelerKurse(id)
    if (id !== testSchuelerId.value) return
    kurse.value = alle
    const zuletzt = await api.getZuletzt(id).catch(() => [])
    const neu: typeof weiter.value = {}
    await Promise.all(alle.filter((k) => k.sterneMax > 0).map(async (k) => {
      const fach = await api.getSchuelerFach(id, k.fachId).catch(() => null)
      const gruppen = fach && themenGruppen(fach.themen, k.fachId, zuletzt)
      if (gruppen?.haupt) neu[k.fachId] = { thema: gruppen.haupt, hinweis: gruppen.hinweis }
    }))
    if (id === testSchuelerId.value) weiter.value = neu
  },
  { immediate: true },
)

const offen = computed(() => kurse.value.filter((k) => k.sterneMax > 0))
const bald = computed(() => kurse.value.filter((k) => k.sterneMax === 0))

const summe = computed(() => kurse.value.reduce((a, k) => a + k.sterne, 0))
const summeMax = computed(() => kurse.value.reduce((a, k) => a + k.sterneMax, 0))
const bonus = computed(() => kurse.value.reduce((a, k) => a + k.bonus, 0))
</script>

<template>
  <div class="kurse">
    <div class="kopf">
      <h1>Alle Kurse</h1>
      <div class="gesamt">
        <img :src="symbolBilder.stern" alt="" />
        <span>{{ tausender(summe) }} <small>von {{ tausender(summeMax) }}</small><span class="nur-vorlesen"> Sternen</span><small v-if="bonus" class="plus"> + {{ tausender(bonus) }} Bonus</small></span>
      </div>
    </div>
    <div class="raster" :class="{ 'raster--drei': offen.length === 3 || offen.length > 4 }">
      <KursKarte v-for="(k, i) in offen" :key="k.fachId" :kurs="k" :weiter="weiter[k.fachId]" :style="{ '--i': i }" />
    </div>
    <!-- Kurse ohne Aufgaben: klein und ruhig -->
    <template v-if="bald.length">
      <h2>Kommt bald</h2>
      <div class="bald">
        <button v-for="(k, i) in bald" :key="k.fachId" type="button" class="stein stein--neu" :style="{ '--i': offen.length + i }" @click="router.push(`/schueler/kurse/${k.fachId}`)">{{ k.name }}</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.kurse { display: flex; flex-direction: column; gap: 22px; padding-bottom: 12px; }
.kopf { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
h1 { margin: 0; font-size: 50px; line-height: 1; font-weight: 700; }
.gesamt { display: flex; align-items: center; gap: 10px; font-size: 32px; font-weight: 700; color: var(--farbe-text-hell); }
.gesamt img { height: 46px; width: auto; }
.gesamt small { font-size: 19px; font-weight: 600; color: var(--farbe-text-leise); }
.gesamt .plus { color: var(--aufg-gold-text); }
.raster { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 20px; }
.raster--drei { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.raster > :only-child { grid-column: 1 / -1; }
h2 { margin: 8px 0 -6px; font-size: 25px; font-weight: 700; line-height: 1.2; }
.bald { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
.bald .stein { min-height: 84px; }
@media (max-width: 760px) {
  .kurse { gap: 16px; }
  h1 { font-size: 32px; }
  .gesamt { font-size: 24px; gap: 7px; }
  .gesamt img { height: 32px; }
  .gesamt { line-height: 1.15; }
  .gesamt small { font-size: 16px; }
  .gesamt .plus { display: block; }
  .raster { grid-template-columns: minmax(0, 1fr); gap: 18px; }
  h2 { font-size: 21px; }
  .bald { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }
  .bald .stein { min-height: 60px; }
}
</style>
