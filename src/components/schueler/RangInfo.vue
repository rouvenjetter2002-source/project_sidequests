<script setup lang="ts">
/* Zeigt, wie viele Sterne bis zum nächsten Rang fehlen. Der Rang im Fach gilt, wenn in ALLEN Themen mindestens so viele Sterne da sind. */
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { RAENGE, type SchuelerFach } from '../../api'
import { rangBilder, symbolBilder } from '../../assets/design'

const props = defineProps<{ fach: SchuelerFach; fachName: string }>()
const emit = defineEmits<{ zu: [] }>()

const nummer = computed(() => (props.fach.rang ? RAENGE.indexOf(props.fach.rang) + 1 : 0))
const ziel = computed(() => (nummer.value < RAENGE.length ? RAENGE[nummer.value] : null))
/** So viele Sterne braucht jedes Thema für den nächsten Rang */
const proThema = computed(() => nummer.value + 1)
const bildJetzt = computed(() => (props.fach.rang ? rangBilder[props.fach.rang.toLowerCase()] : undefined))
const bildZiel = computed(() => (ziel.value ? rangBilder[ziel.value.toLowerCase()] : undefined))

const themen = computed(() =>
  props.fach.themen
    .map((t) => ({ name: t.name, sterne: t.sterne, noch: Math.max(0, proThema.value - t.sterne) }))
    .sort((a, b) => b.noch - a.noch),
)
const summe = computed(() => themen.value.reduce((a, t) => a + t.noch, 0))
const gesamt = computed(() => props.fach.themen.length * proThema.value)
const prozent = computed(() => (gesamt.value ? Math.round(((gesamt.value - summe.value) / gesamt.value) * 100) : 0))

const taste = (e: KeyboardEvent) => e.key === 'Escape' && emit('zu')
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
</script>

<template>
  <div class="ri" @click.self="emit('zu')">
    <div class="ri__box" role="dialog" aria-modal="true" aria-labelledby="ri-titel">
      <button type="button" class="ri__zu" aria-label="Schliessen" @click="emit('zu')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>

      <template v-if="!ziel">
        <div class="ri__kopf">
          <img v-if="bildJetzt" :src="bildJetzt" alt="" class="ri__bild ri__bild--gross" />
          <h2 id="ri-titel" class="ri__titel">Du bist {{ fach.rang }}!</h2>
          <p class="ri__text">Mehr geht nicht. In {{ fachName }} hast du den höchsten Rang.</p>
        </div>
      </template>

      <template v-else>
        <div class="ri__kopf">
          <div class="ri__raenge" aria-hidden="true">
            <span class="ri__rang">
              <img v-if="bildJetzt" :src="bildJetzt" alt="" class="ri__bild" />
              <svg v-else width="30" height="30" viewBox="0 0 24 24" class="ri__leer"><path d="M12 2l9 10-9 10L3 12z" fill="currentColor" /></svg>
              <small>{{ fach.rang ?? 'Noch keiner' }}</small>
            </span>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="ri__pfeil"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            <span class="ri__rang ri__rang--ziel">
              <img v-if="bildZiel" :src="bildZiel" alt="" class="ri__bild ri__bild--ziel" />
              <small>{{ ziel }}</small>
            </span>
          </div>
          <h2 id="ri-titel" class="ri__titel">Noch {{ summe }} {{ summe === 1 ? 'Stern' : 'Sterne' }} bis {{ ziel }}</h2>
          <div class="ri__balken" role="progressbar" :aria-valuenow="prozent" aria-valuemin="0" aria-valuemax="100" :aria-label="`${prozent} Prozent geschafft`">
            <span class="ri__fuell" :style="{ width: `${prozent}%` }" />
          </div>
          <p class="ri__text">Für {{ ziel }} braucht jedes Thema in {{ fachName }} mindestens {{ proThema }} {{ proThema === 1 ? 'Stern' : 'Sterne' }}.</p>
        </div>

        <ul class="ri__liste">
          <li v-for="t in themen" :key="t.name" class="ri__thema" :class="{ 'ri__thema--fertig': t.noch === 0 }">
            <span class="ri__name">{{ t.name }}</span>
            <span class="ri__sterne" role="img" :aria-label="t.noch === 0 ? 'geschafft' : `noch ${t.noch} ${t.noch === 1 ? 'Stern' : 'Sterne'}`">
              <img v-for="i in proThema" :key="i" :src="symbolBilder.stern" alt="" :class="{ aus: i > t.sterne }" />
            </span>
            <span class="ri__status">
              <template v-if="t.noch === 0">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                geschafft
              </template>
              <template v-else>noch {{ t.noch }}</template>
            </span>
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ri { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0, 0, 0, 0.72); backdrop-filter: blur(4px); }
.ri__box { position: relative; display: flex; flex-direction: column; gap: 16px; box-sizing: border-box; width: min(600px, 100%); max-height: 100%; overflow: auto; padding: 26px 24px 22px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: radial-gradient(120% 70% at 50% 0%, var(--rang-info-licht), transparent 70%), var(--karte-flaeche); box-shadow: var(--karte-schatten), 0 30px 70px rgba(0, 0, 0, 0.5); }
.ri__zu { position: absolute; top: 12px; right: 12px; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; padding: 0; border-radius: 50%; border: 1px solid var(--sammlung-rand); background: transparent; color: var(--farbe-text-leise); cursor: pointer; }
.ri__zu:hover { color: var(--farbe-text); }
.ri__kopf { display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
.ri__raenge { display: flex; align-items: center; gap: 22px; }
.ri__rang { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 84px; opacity: 0.7; }
.ri__rang small { font-size: 14px; font-weight: 700; }
.ri__rang--ziel { opacity: 1; }
.ri__bild { width: 64px; height: 64px; object-fit: contain; display: block; }
.ri__bild--ziel { width: 84px; height: 84px; filter: drop-shadow(0 0 14px var(--rang-info-schein)); }
.ri__bild--gross { width: 120px; height: 120px; filter: drop-shadow(0 0 20px var(--rang-info-schein)); }
.ri__leer { color: var(--farbe-text-leise); margin: 17px 0; }
.ri__pfeil { color: var(--farbe-text-leise); }
.ri__titel { margin: 0; font-size: 28px; font-weight: 800; }
.ri__balken { width: 100%; height: 12px; border-radius: 999px; background: var(--sammlung-bild-flaeche); box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.6); overflow: hidden; }
.ri__fuell { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--aufg-richtig-1, var(--aufg-richtig-2)), var(--aufg-richtig-2)); box-shadow: 0 0 10px var(--aufg-richtig-2); transition: width 600ms ease; }
.ri__text { margin: 0; color: var(--farbe-text-leise); }
.ri__liste { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.ri__thema { display: grid; grid-template-columns: 1fr auto; gap: 6px 10px; align-items: center; padding: 10px 12px; border-radius: var(--sammlung-radius); background: var(--sammlung-bild-flaeche); border: 1px solid var(--sammlung-rand); }
.ri__name { font-weight: 700; font-size: 15px; min-width: 0; }
.ri__sterne { display: flex; gap: 2px; grid-column: 1; }
.ri__sterne img { width: 18px; height: 18px; display: block; }
.ri__sterne img.aus { opacity: var(--stern-aus-deckkraft); filter: grayscale(1); }
.ri__status { grid-row: 1 / span 2; grid-column: 2; display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 700; color: var(--farbe-text-leise); }
.ri__thema--fertig { border-color: var(--aufg-richtig-2); }
.ri__thema--fertig .ri__status { color: var(--aufg-richtig-2); }
@media (max-width: 560px) { .ri__liste { grid-template-columns: 1fr; } .ri__titel { font-size: 24px; } }
@media (prefers-reduced-motion: reduce) { .ri__fuell { transition: none; } }
</style>
