<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, type SchuelerFach } from '../api'
import { symbolBilder } from '../assets/design'
import { testSchuelerId } from '../composables/testSchueler'
import RangSchild from '../components/schueler/RangSchild.vue'

const route = useRoute()
const router = useRouter()
const fach = ref<SchuelerFach | null>(null)
const geladen = ref(false)

watch(
  [() => route.params.fachId, testSchuelerId],
  async ([fachId, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, String(fachId))
    geladen.value = true
  },
  { immediate: true },
)

const rang = computed(() => (fach.value?.rang ? { fachName: fach.value.istEigenerKurs ? fach.value.name : mathName(fach.value.name), rang: fach.value.rang } : null))

/** «Mathe» heisst im Rang-Schild «Mathematik» */
function mathName(name: string): string {
  return name === 'Mathe' ? 'Mathematik' : name
}
</script>

<template>
  <div v-if="fach" class="fach" :class="`farbe-${fach.farbe}`">
    <button type="button" class="zurueck" @click="router.push('/schueler/kurse')">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      Alle Kurse
    </button>

    <section class="kopf" aria-label="Fach">
      <div>
        <div class="kopf__klein">Fach</div>
        <h1>{{ fach.name }}</h1>
      </div>
      <div class="kopf__rechts">
        <RangSchild :rang="rang" />
        <span class="sterne">
          <img :src="symbolBilder.stern" alt="" />
          <span class="sterne__text">
            <b>{{ fach.sterne }} von {{ fach.sterneMax }}</b>
            <span>Sternen</span>
          </span>
        </span>
      </div>
    </section>

    <div class="themen" :class="{ 'themen--dicht': fach.themen.length + 1 > 8 }">
      <button v-for="t in fach.themen" :key="t.themaId" type="button" class="thema" @click="router.push(`/schueler/aufgabe/${fach.fachId}/${t.themaId}`)">
        <span class="thema__balken" aria-hidden="true" />
        <span class="thema__name">{{ t.name }}</span>
        <span class="thema__stufe">Stufe {{ t.stufe }}</span>
        <span class="thema__prozent">{{ t.prozent }}&nbsp;%</span>
        <span class="thema__sterne" role="img" :aria-label="`${t.sterne} von 7 Sternen`">
          <img v-for="i in 7" :key="i" :src="symbolBilder.stern" alt="" :class="{ aus: i > t.sterne }" />
        </span>
      </button>

      <button type="button" class="mix" @click="router.push(`/schueler/aufgabe/${fach.fachId}/mix`)">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
        </svg>
        <span class="mix__name">Mix aus {{ fach.name }}</span>
        <span class="mix__text">Aufgaben aus allen Themen</span>
      </button>
    </div>
  </div>
  <div v-else-if="geladen" class="fehlt">
    <h1>Fach nicht gefunden</h1>
    <button type="button" class="zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.fach {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin: -4px 0 -6px;
  min-height: 0;
}

button { font-family: inherit; cursor: pointer; }

.zurueck {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
  margin: 0 0 -6px;
  padding: 0;
  border: 0;
  background: none;
  font-size: var(--text-alle-kurse);
  font-weight: 600;
  color: var(--farbe-text-leise);
}
.zurueck:hover { color: var(--farbe-text-hell); }

.kopf {
  position: relative;
  height: 196px;
  flex: none;
  border-radius: var(--radius-held);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 56px;
  box-sizing: border-box;
  background: var(--fach-kopf-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 45%, var(--k3) 100%);
  box-shadow:
    0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent),
    0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent),
    var(--fach-kopf-schatten);
}
.kopf__klein { font-size: 18px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--fach-kopf-text-leise); }
h1 { margin: 6px 0 0; font-size: 84px; font-weight: 700; line-height: 1; color: var(--farbe-text-hell); text-shadow: var(--kachel-text-schatten); }
.kopf__rechts { display: flex; align-items: center; gap: 36px; }
.kopf__rechts :deep(.schild) { margin-bottom: 0; align-self: center; }
.sterne { display: flex; align-items: center; gap: 10px; }
.sterne img { height: 56px; width: auto; display: block; filter: var(--stat-schatten); }
.sterne__text { display: flex; flex-direction: column; line-height: 1.05; }
.sterne__text b { font-size: 38px; font-weight: 700; color: var(--farbe-text-hell); }
.sterne__text span { font-size: 15px; font-weight: 600; color: var(--fach-kopf-text-leise); margin-top: 3px; }

.themen {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: minmax(160px, 1fr);
  gap: 16px;
  min-height: 0;
}

.thema {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 12px;
  border-radius: var(--radius-kachel);
  overflow: hidden;
  color: var(--farbe-text-hell);
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
  border: 2px solid var(--thema-rand);
  transition: transform 0.2s ease, filter 0.2s ease;
}
.thema:hover, .thema:focus-visible { transform: translateY(-3px); filter: brightness(1.08); }
.thema__balken { position: absolute; left: 0; right: 0; top: 0; height: 4px; background: var(--k1); }
.thema__name { font-size: 28px; font-weight: 700; text-align: center; overflow-wrap: anywhere; }
.thema__stufe { font-size: 16px; font-weight: 500; color: var(--thema-stufe); }
.thema__prozent { font-size: 52px; font-weight: 700; color: var(--k1); line-height: 1.1; margin: 8px 0 10px; }
.thema__sterne { display: flex; gap: 5px; }
.thema__sterne img { height: 24px; width: auto; display: block; }
.thema__sterne .aus { opacity: var(--stern-aus-deckkraft); filter: grayscale(1); }

.mix {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border-radius: var(--radius-kachel);
  border: 2.5px dashed var(--mix-rand);
  background: var(--mix-flaeche);
  color: var(--mix-text);
}
.mix:hover, .mix:focus-visible { border-color: var(--k1); }
.mix__name { font-size: 26px; font-weight: 700; }
.mix__text { font-size: 16px; font-weight: 500; color: var(--thema-stufe); }

/* Viele Themen (mehr als 2 Reihen): etwas kleiner, damit alles ohne Scrollen passt */
.themen--dicht .thema { gap: 3px; }
.themen--dicht .thema__name { font-size: 20px; line-height: 1.15; }
.themen--dicht .thema__stufe { font-size: 14px; }
.themen--dicht .thema__prozent { font-size: 38px; margin: 4px 0 6px; }
.themen--dicht .thema__sterne { gap: 4px; }
.themen--dicht .thema__sterne img { height: 18px; }
.themen--dicht .mix__name { font-size: 22px; }
.themen--dicht .mix { gap: 10px; }

@media (prefers-reduced-motion: reduce) {
  .thema { transition: none; }
}

@media (max-width: 760px) {
  .fach { margin: 0; gap: 16px; }
  .zurueck { min-height: 44px; margin: 0; font-size: 18px; }
  .kopf { height: auto; flex-direction: column; align-items: flex-start; gap: 14px; padding: 18px 18px 20px; }
  .kopf__klein { font-size: 14px; }
  h1 { font-size: 44px; overflow-wrap: anywhere; }
  .kopf__rechts { gap: 18px; flex-wrap: wrap; }
  .sterne img { height: 42px; }
  .sterne__text b { font-size: 26px; }
  .sterne__text span { font-size: 14px; }
  .themen { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: auto; gap: 12px; }
  .thema { padding: 16px 8px 14px; gap: 4px; min-height: 176px; }
  .thema__name, .themen--dicht .thema__name { font-size: 18px; line-height: 1.15; overflow-wrap: break-word; hyphens: auto; }
  .thema__stufe, .themen--dicht .thema__stufe { font-size: 15px; }
  .thema__prozent, .themen--dicht .thema__prozent { font-size: 38px; margin: 4px 0 6px; }
  .thema__sterne, .themen--dicht .thema__sterne { gap: 3px; }
  .thema__sterne img, .themen--dicht .thema__sterne img { height: 17px; }
  .mix, .themen--dicht .mix { grid-column: 1 / -1; min-height: 120px; padding: 14px; }
  .mix__name, .themen--dicht .mix__name { font-size: 22px; }
}
</style>
