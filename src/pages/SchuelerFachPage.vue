<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, kindFachFarbeSetzen, type SchuelerFach, farbKlasse, farbStil } from '../api'
import AuswahlPopup from '../components/schueler/AuswahlPopup.vue'
import Krumen from '../components/schueler/Krumen.vue'
import { symbolBilder } from '../assets/design'
import { testSchuelerId } from '../composables/testSchueler'
import RangSchild from '../components/schueler/RangSchild.vue'
import RangInfo from '../components/schueler/RangInfo.vue'
import FachFarbeFenster from '../components/schueler/FachFarbeFenster.vue'

const route = useRoute()
const router = useRouter()
const fach = ref<SchuelerFach | null>(null)
const rangInfo = ref(false)
const geladen = ref(false)
const themenMitLektionen = ref<Set<string>>(new Set())
/** Das Thema, bei dem gerade das Auswahl-Fenster offen ist, und die Kachel, an der es hängt */
const offen = ref<{ themaId: string; anker: HTMLElement } | null>(null)
const offenThema = computed(() => fach.value?.themen.find((t) => t.themaId === offen.value?.themaId) ?? null)
const oeffne = (themaId: string, e: MouseEvent) => (offen.value = { themaId, anker: e.currentTarget as HTMLElement })
const gehe = (pfad: string) => {
  offen.value = null
  router.push(pfad)
}

watch(
  [() => route.params.fachId, testSchuelerId],
  async ([fachId, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, String(fachId))
    /* Welche Themen haben Lektionen? Nur dann gibt es «Lernen» in der Auswahl. */
    const mit = new Set<string>()
    for (const t of fach.value?.themen ?? []) if ((await api.getLektionen(String(fachId), t.themaId)).length) mit.add(t.themaId)
    themenMitLektionen.value = mit
    geladen.value = true
  },
  { immediate: true },
)

/* ---------- Eigene Farbe des Fachs ---------- */
const farbeOffen = ref(false)
const farbeLaeuft = ref(false)
/** Die Farbe, die beim Öffnen des Fensters galt (für «Schliessen ohne zu speichern») */
let farbeVorher = ''
const hatEigeneFarbe = ref(false)
function farbeOeffnen() {
  if (!fach.value) return
  farbeVorher = fach.value.farbe
  farbeOffen.value = true
}
function farbeLive(hex: string) {
  if (fach.value) fach.value = { ...fach.value, farbe: hex as SchuelerFach['farbe'] }
}
function farbeAbbrechen() {
  if (fach.value && farbeVorher) fach.value = { ...fach.value, farbe: farbeVorher as SchuelerFach['farbe'] }
  farbeOffen.value = false
}
async function farbeFertig(hex: string) {
  if (!fach.value || farbeLaeuft.value) return
  farbeLaeuft.value = true
  const ok = await kindFachFarbeSetzen(fach.value.fachId, hex)
  farbeLaeuft.value = false
  if (!ok) return farbeAbbrechen()
  hatEigeneFarbe.value = true
  farbeOffen.value = false
}
async function farbeStandard() {
  if (!fach.value || farbeLaeuft.value) return
  farbeLaeuft.value = true
  const ok = await kindFachFarbeSetzen(fach.value.fachId, null)
  if (ok) fach.value = await api.getSchuelerFach(testSchuelerId.value, fach.value.fachId)
  farbeLaeuft.value = false
  hatEigeneFarbe.value = false
  farbeOffen.value = !ok
}

const rang = computed(() => (fach.value?.rang ? { fachName: fach.value.istEigenerKurs ? fach.value.name : mathName(fach.value.name), rang: fach.value.rang } : null))

/** «Mathe» heisst im Rang-Schild «Mathematik» */
function mathName(name: string): string {
  return name === 'Mathe' ? 'Mathematik' : name
}
</script>

<template>
  <div v-if="fach" class="fach" :class="farbKlasse(fach.farbe)" :style="farbStil(fach.farbe)">
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: fach.name }]" />

    <section class="kopf" aria-label="Fach">
      <div>
        <div class="kopf__klein">Fach</div>
        <h1>{{ fach.name }}</h1>
      </div>
      <div class="kopf__rechts">
        <button type="button" class="farb-knopf" aria-label="Farbe dieses Fachs ändern" title="Farbe ändern" @click="farbeOeffnen">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.5-1.9-.3-1 .4-2.1 1.5-2.1H17a4 4 0 0 0 4-4c0-5-4-10-9-10z" /><circle cx="7.5" cy="11" r="1.1" fill="currentColor" /><circle cx="10.5" cy="7" r="1.1" fill="currentColor" /><circle cx="15" cy="7.5" r="1.1" fill="currentColor" /></svg>
        </button>
        <button type="button" class="rang-knopf" aria-label="Rang anzeigen: Wie viele Sterne fehlen noch?" @click="rangInfo = true"><RangSchild :rang="rang" /></button>
        <span class="sterne">
          <img :src="symbolBilder.stern" alt="" />
          <span class="sterne__text">
            <b>{{ fach.sterne }} von {{ fach.sterneMax }}</b>
            <span>Sternen</span>
          </span>
        </span>
      </div>
    </section>

    <FachFarbeFenster v-if="farbeOffen" :fach-name="fach.name" :farbe="fach.farbe" :eigene-farbe="hatEigeneFarbe || fach.farbe.startsWith('#')" :laeuft="farbeLaeuft" @live="farbeLive" @fertig="farbeFertig" @standard="farbeStandard" @zu="farbeAbbrechen" />
    <RangInfo v-if="rangInfo" :fach="fach" :fach-name="rang?.fachName ?? (fach.istEigenerKurs ? fach.name : mathName(fach.name))" @zu="rangInfo = false" />

    <div class="themen" :class="{ 'themen--dicht': fach.themen.length + 1 > 8 }">
      <button v-for="t in fach.themen" :key="t.themaId" type="button" class="thema" @click="oeffne(t.themaId, $event)">
        <span class="thema__balken" aria-hidden="true" />
        <span class="thema__name" :class="{ 'thema__name--lang': t.name.length > 13 }">{{ t.name }}</span>
        <span class="thema__stufe">Level {{ t.stufe }}</span>
        <span class="thema__prozent">{{ t.prozent }}&nbsp;%</span>
        <span class="thema__sterne" role="img" :aria-label="`${t.sterne} von 7 Sternen`">
          <img v-for="i in 7" :key="i" :src="symbolBilder.stern" alt="" :class="{ aus: i > t.sterne }" />
        </span>
      </button>
    </div>
  </div>
  <AuswahlPopup v-if="fach && offen && offenThema" :anker="offen.anker" :titel="offenThema.name" :farbe="farbKlasse(fach.farbe)" :farbe-stil="farbStil(fach.farbe)" @zu="offen = null">
    <button v-if="themenMitLektionen.has(offenThema.themaId)" type="button" class="ap-zeile" @click="gehe(`/schueler/lektionen/${fach.fachId}/${offenThema.themaId}`)">
      <span class="ap-sym"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 19.7 4 20.5zM20 5.5C20 4.7 19.3 4 18.5 4H13v15h5.5c.8 0 1.5.7 1.5 1.5z" /></svg></span>
      <span class="ap-text"><b>Lernen</b><small>Erklärungen und Übungen</small></span>
    </button>
    <button type="button" class="ap-zeile" @click="gehe(`/schueler/aufgabe/${fach.fachId}/${offenThema.themaId}`)">
      <span class="ap-sym"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg></span>
      <span class="ap-text"><b>Solo</b><small>Üben, Coins und Sterne sammeln</small></span>
    </button>
    <button type="button" class="ap-zeile" @click="gehe(`/schueler/duell/${fach.fachId}/${offenThema.themaId}`)">
      <span class="ap-sym"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5L18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2" /></svg></span>
      <span class="ap-text"><b>Duell</b><small>Gegen einen Mitschüler</small></span>
    </button>
    <button type="button" class="ap-zeile" @click="gehe(`/schueler/fortschritt/${fach.fachId}/${offenThema.themaId}`)">
      <span class="ap-sym"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V11M12 21V4M19 21v-7" /></svg></span>
      <span class="ap-text"><b>Fortschritt</b><small>Das kannst du schon</small></span>
    </button>
  </AuswahlPopup>
  <div v-else-if="geladen && !fach" class="fehlt">
    <h1>Fach nicht gefunden</h1>
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: 'Nicht gefunden' }]" />
  </div>
</template>

<style scoped>
.fach {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin: 0 0 -6px;
  min-height: 0;
}

button { font-family: inherit; cursor: pointer; }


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
.farb-knopf { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; border-radius: 50%; border: 1px solid var(--sammlung-rand); background: var(--karte-flaeche); color: var(--farbe-text); cursor: pointer; transition: transform 160ms ease; }
.farb-knopf:hover { transform: translateY(-2px); }
.farb-knopf:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 4px; }
.rang-knopf { display: inline-flex; padding: 0; border: 0; background: none; font: inherit; color: inherit; cursor: pointer; border-radius: 999px; transition: transform 160ms ease; }
.rang-knopf:hover { transform: translateY(-2px); }
.rang-knopf:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 4px; }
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


/* Viele Themen (mehr als 2 Reihen): etwas kleiner, damit alles ohne Scrollen passt */
.themen--dicht .thema { gap: 3px; }
.themen--dicht .thema__name { font-size: 20px; line-height: 1.15; }
.themen--dicht .thema__stufe { font-size: 14px; }
.themen--dicht .thema__prozent { font-size: 38px; margin: 4px 0 6px; }
.themen--dicht .thema__sterne { gap: 4px; }
.themen--dicht .thema__sterne img { height: 18px; }

@media (prefers-reduced-motion: reduce) {
  .thema { transition: none; }
}

@media (max-width: 760px) {
  .fach { margin: 0; gap: 16px; }
  .kopf { height: auto; flex-direction: column; align-items: flex-start; gap: 14px; padding: 18px 18px 20px; }
  .kopf__klein { font-size: 14px; }
  h1 { font-size: 44px; overflow-wrap: anywhere; }
  .kopf__rechts { gap: 18px; flex-wrap: wrap; }
  .sterne img { height: 42px; }
  .sterne__text b { font-size: 26px; }
  .sterne__text span { font-size: 14px; }
  .themen { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: auto; gap: 12px; }
  .thema { padding: 16px 8px 14px; gap: 4px; min-height: 176px; }
  .thema__name, .themen--dicht .thema__name { font-size: 18px; line-height: 1.15; overflow-wrap: normal; hyphens: manual; }
  .thema__name--lang, .themen--dicht .thema__name--lang { font-size: 15px; }
  .thema__stufe, .themen--dicht .thema__stufe { font-size: 15px; }
  .thema__prozent, .themen--dicht .thema__prozent { font-size: 38px; margin: 4px 0 6px; }
  .thema__sterne, .themen--dicht .thema__sterne { gap: 3px; }
  .thema__sterne img, .themen--dicht .thema__sterne img { height: 17px; }
}
</style>
