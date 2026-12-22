<script setup lang="ts">
/* Coin-Booster: liegt bereit («Starten») oder läuft (Balken mit den Aufgaben, die noch bleiben). Ohne Booster steht hier nichts. */
import { computed, onMounted, ref } from 'vue'
import { BOOSTER_AUFGABEN, BOOSTER_NAME, api, type BoosterFaktor, type BoosterStand } from '../../api'
import { effektTon, effektVorladen } from '../../composables/sound'
import BoosterBild from './BoosterBild.vue'

const props = defineProps<{ stand: BoosterStand; schuelerId: string }>()
const emit = defineEmits<{ gestartet: [stand: BoosterStand] }>()
/** Eine Zeile pro Art, solange keiner läuft */
const arten = computed(() => (props.stand.aktiv ? [] : ([2, 3] as const).map((faktor) => ({ faktor, anzahl: props.stand.bereit.filter((f) => f === faktor).length })).filter((a) => a.anzahl > 0)))
const wartet = ref(false)
const fehler = ref(false)
async function starten(faktor: BoosterFaktor) {
  if (wartet.value) return
  wartet.value = true
  fehler.value = false
  try {
    const neu = await api.starteBooster(props.schuelerId, faktor)
    if (neu.aktiv) effektTon('muenzregen')
    emit('gestartet', neu)
  } catch { fehler.value = true }
  wartet.value = false
}
onMounted(() => { if (props.stand.bereit.length > 0) void effektVorladen('muenzregen') })
</script>

<template>
  <div v-if="stand.aktiv || arten.length > 0" class="bl-liste">
    <div v-if="stand.aktiv" class="bl bl--laeuft">
      <BoosterBild :faktor="stand.aktiv.faktor" class="bl__bild" />
      <span class="bl__text"><b>{{ BOOSTER_NAME[stand.aktiv.faktor] }}</b><small>{{ stand.aktiv.rest === 1 ? 'noch 1 richtige Aufgabe' : `noch ${stand.aktiv.rest} richtige Aufgaben` }}</small></span>
      <span class="bl__balken" aria-hidden="true"><span :class="`bl__voll--${stand.aktiv.faktor}`" :style="{ width: `${(stand.aktiv.rest / BOOSTER_AUFGABEN) * 100}%` }" /></span>
    </div>
    <div v-for="a in arten" :key="a.faktor" class="bl">
      <BoosterBild :faktor="a.faktor" class="bl__bild" />
      <span class="bl__text"><b>{{ BOOSTER_NAME[a.faktor] }}</b><small>{{ fehler ? 'Das hat nicht geklappt. Versuche es noch einmal.' : `für ${BOOSTER_AUFGABEN} richtige Aufgaben${a.anzahl > 1 ? ` (${a.anzahl} Stück)` : ''}` }}</small></span>
      <button type="button" class="bl__knopf" :disabled="wartet" @click="starten(a.faktor)">Starten</button>
    </div>
  </div>
</template>

<style scoped>
.bl-liste { display: grid; gap: 18px; width: 100%; }
.bl { display: flex; align-items: center; gap: 20px; min-height: 92px; padding: 14px 22px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); color: var(--farbe-text-hell); text-align: left; }
.bl__text { flex: 1; display: flex; flex-direction: column; gap: 3px; line-height: 1.2; }
.bl__text b { font-size: 24px; font-weight: 800; }
.bl__text small { font-size: 17px; font-weight: 600; color: var(--quest-text); }
.bl__knopf { flex: none; min-height: 48px; padding: 0 24px; border: 0; border-radius: 14px; background: var(--truhe-knopf); color: var(--truhe-knopf-text); font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; }
.bl__balken { flex: 1; height: 18px; border-radius: 9px; background: var(--quest-rille); overflow: hidden; }
.bl__balken span { display: block; height: 100%; border-radius: inherit; background: var(--booster-2-hell); transition: width 0.6s ease-out; }
.bl__balken .bl__voll--3 { background: var(--booster-3-hell); }
@media (max-width: 820px) { .bl { gap: 14px; min-height: 80px; padding: 12px 14px; } .bl__bild { zoom: 0.8; } .bl__text b { font-size: 18px; } .bl__text small { font-size: 15px; } .bl__knopf { padding: 0 16px; font-size: 16px; } .bl--laeuft { flex-wrap: wrap; } .bl__balken { flex-basis: 100%; height: 14px; } }
</style>
