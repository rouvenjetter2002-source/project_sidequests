<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, type KursUebersicht, farbKlasse, farbStil } from '../api'
import { rangBilder, symbolBilder } from '../assets/design'
import { testSchuelerId } from '../composables/testSchueler'

const router = useRouter()
const kurse = ref<KursUebersicht[]>([])

watch(
  testSchuelerId,
  async (id) => {
    kurse.value = await api.getSchuelerKurse(id)
  },
  { immediate: true },
)

const summe = computed(() => kurse.value.reduce((a, k) => a + k.sterne, 0))
const summeMax = computed(() => kurse.value.reduce((a, k) => a + k.sterneMax, 0))
const anteil = computed(() => (summeMax.value ? (summe.value / summeMax.value) * 100 : 0))

/** «Mathe» heisst im Rang «Mathematik» */
const rangName = (k: KursUebersicht) => (k.name === 'Mathe' ? 'Mathematik' : k.name)
</script>

<template>
  <div class="kurse">
    <div class="kopf">
      <h1>Alle Kurse</h1>
      <div class="gesamt">
        <img :src="symbolBilder.stern" alt="" />
        <span class="gesamt__text">{{ summe }} von {{ summeMax }} Sternen</span>
        <span class="leiste" role="progressbar" :aria-valuenow="Math.round(anteil)" aria-valuemin="0" aria-valuemax="100" aria-label="Sterne insgesamt">
          <span class="leiste__voll" :style="{ width: `${anteil}%` }" />
        </span>
      </div>
    </div>

    <div class="raster">
      <button v-for="k in kurse" :key="k.fachId" type="button" class="kurs" :class="farbKlasse(k.farbe)" :style="farbStil(k.farbe)" @click="router.push(`/schueler/kurse/${k.fachId}`)">
        <span class="kurs__innen" aria-hidden="true" />
        <span class="kurs__mitte">
          <span class="kurs__name">{{ k.name }}</span>
          <span class="kurs__prozent">{{ k.prozent }}&nbsp;%</span>
          <span class="balken" role="progressbar" :aria-valuenow="k.prozent" aria-valuemin="0" aria-valuemax="100" :aria-label="`${k.name}: ${k.prozent} Prozent`">
            <span class="balken__voll" :style="{ width: `calc(${k.prozent}% - 3px)` }" />
          </span>
        </span>
        <span class="kurs__oben">
          <span v-if="k.istEigenerKurs" class="von">Von {{ k.von }}</span>
          <span v-else-if="k.rang" class="rang">
            <img :src="rangBilder[k.rang.toLowerCase()]" alt="" />
            {{ rangName(k) }}: {{ k.rang }}
          </span>
          <span v-else class="rang">Noch kein Rang</span>
        </span>
        <span class="kurs__unten">
          <img :src="symbolBilder.stern" alt="" />
          {{ k.sterne }} von {{ k.sterneMax }}
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.kurse {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  margin-bottom: -6px;
}

.kopf {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  height: 40px;
}

h1 {
  margin: 0;
  font-size: var(--text-abschnitt);
  font-weight: 700;
}

.gesamt {
  display: flex;
  align-items: center;
  gap: 14px;
}

.gesamt img {
  height: 34px;
  width: auto;
  display: block;
}

.gesamt__text {
  font-size: 22px;
  font-weight: 700;
  color: var(--farbe-text-hell);
}

.leiste {
  position: relative;
  width: 200px;
  height: 10px;
  border-radius: 5px;
  background: var(--kurse-balken-leer);
  box-shadow: var(--kurse-balken-leer-schatten);
}

.leiste__voll {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  min-width: 0;
  border-radius: 5px;
  background: var(--kurse-balken-voll);
}

.raster {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: minmax(190px, 1fr);
  gap: 18px;
  min-height: 0;
}

.kurs {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  font-family: inherit;
  cursor: pointer;
  border-radius: var(--radius-kachel);
  overflow: hidden;
  color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 48%, var(--k3) 100%);
  box-shadow:
    0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent),
    0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent),
    var(--kachel-schatten-aussen);
  transition: transform 0.2s ease, filter 0.2s ease;
}

.kurs:hover,
.kurs:focus-visible {
  transform: translateY(-3px);
  filter: brightness(1.05);
}

.kurs__innen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: var(--kachel-schatten-innen);
}

.kurs__mitte {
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

.kurs__name {
  font-size: 60px;
  line-height: 1.1;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
}

.kurs__prozent {
  font-size: 22px;
  font-weight: 600;
  opacity: 0.95;
}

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

.kurs__oben {
  position: absolute;
  left: 22px;
  right: 22px;
  top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  font-size: 18px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.rang {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.rang img {
  height: 30px;
  width: auto;
  display: block;
}

.von {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border-radius: 8px;
  background: var(--kurse-von-flaeche);
  font-size: 15px;
}

.kurs__unten {
  position: absolute;
  left: 22px;
  right: 22px;
  bottom: 18px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 20px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.kurs__unten img {
  height: 28px;
  width: auto;
  display: block;
}

@media (prefers-reduced-motion: reduce) {
  .kurs {
    transition: none;
  }
}

@media (max-width: 760px) {
  .kurse { margin-bottom: 0; }
  .kopf { height: auto; flex-wrap: wrap; gap: 8px; }
  h1 { font-size: 26px; }
  .gesamt { gap: 10px; }
  .gesamt__text { font-size: 18px; }
  .leiste { width: 90px; }
  .raster { grid-template-columns: 1fr; grid-auto-rows: 196px; gap: 14px; }
  .kurs__mitte { padding: 34px 20px 44px; gap: 6px; }
  .kurs__name { font-size: 38px; }
  .kurs__prozent { font-size: 20px; }
  .kurs__oben { left: 16px; right: 16px; top: 14px; font-size: 16px; }
  .kurs__unten { left: 16px; right: 16px; bottom: 12px; }
}
</style>
