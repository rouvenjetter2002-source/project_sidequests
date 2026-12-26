<script setup lang="ts">
/*
  «Schlussprojekt» im eigenen Kurs der Lehrperson (Bereich «schlussprojekt»): Übersicht mit neun Seiten.
  Wer Zugang hat, entscheidet die Datenbank. Ohne Zugang sieht man «Seite nicht gefunden».
*/
import { computed, inject, provide, ref, watch, type Component, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { farbKlasse, farbStil, projektMeins, SEITEN, type MeinProjekt, type ProjektSeite, type ProjektStand } from '../api'
import Krumen, { type Krume } from '../components/schueler/Krumen.vue'
import PuMotiv from '../components/schlussprojekt/PuMotiv.vue'
import PuRegeln from '../components/schlussprojekt/PuRegeln.vue'
import PuJournal from '../components/schlussprojekt/PuJournal.vue'
import PuLehrausgang from '../components/schlussprojekt/PuLehrausgang.vue'
import PuAbrechnung from '../components/schlussprojekt/PuAbrechnung.vue'
import PuAnmeldung from '../components/schlussprojekt/PuAnmeldung.vue'
import PuStandort from '../components/schlussprojekt/PuStandort.vue'
import PuBeurteilung from '../components/schlussprojekt/PuBeurteilung.vue'
import PuPraesentation from '../components/schlussprojekt/PuPraesentation.vue'
import PuAusstellung from '../components/schlussprojekt/PuAusstellung.vue'
import PuAuswertung from '../components/schlussprojekt/PuAuswertung.vue'
import { useAuffrischen } from '../composables/auffrischen'
import { projektKey, projektSicherung } from '../composables/projektBlatt'
import { startKey } from '../composables/testSchueler'

const INHALT: Record<ProjektSeite, Component> = { arbeitsjournal: PuJournal, lehrausgang: PuLehrausgang, abrechnung: PuAbrechnung, anmeldung: PuAnmeldung, standortbestimmung: PuStandort, beurteilung: PuBeurteilung, praesentation: PuPraesentation, ausstellung: PuAusstellung, auswertung: PuAuswertung }
const route = useRoute()
const router = useRouter()
const kursId = computed(() => String(route.params.kursId ?? ''))
const projekt = ref<MeinProjekt | null>(null)
const geladen = ref(false)
const fehler = ref('')
provide(projektKey, projekt as Ref<MeinProjekt>)

async function laden(leise = false) {
  /* Nie etwas überschreiben, das gerade erst getippt und noch nicht gesichert ist */
  if (leise && projektSicherung.wartet) return
  const vorher = projektSicherung.anzahl
  try {
    const neu = await projektMeins(kursId.value)
    if (leise && (projektSicherung.wartet || projektSicherung.anzahl !== vorher)) return
    projekt.value = neu
    fehler.value = ''
  } catch (e) {
    if (!leise) fehler.value = e instanceof Error ? e.message : 'Das konnte nicht geladen werden.'
  }
  geladen.value = true
}
watch(kursId, () => { projekt.value = null; geladen.value = false; void laden() }, { immediate: true })
useAuffrischen(() => laden(true), 30_000)

const seite = computed(() => SEITEN.find((s) => s.id === route.params.seite))
/* Das Kind kann die Farbe des Kurses bei «Lernen» selbst ändern */
const start = inject(startKey)
const farbe = computed(() => start?.value?.kurse.find((k) => k.fachId === kursId.value)?.farbe ?? projekt.value?.kurs.farbe ?? 'indigo')
const pfad = computed(() => `/schueler/schlussprojekt/${kursId.value}`)
const weg = computed<Krume[]>(() => [
  { name: 'Lernen', ziel: '/schueler/lernen' },
  { name: projekt.value?.kurs.name ?? '', ziel: '/schueler/lernen' },
  { name: 'Schlussprojekt', ziel: pfad.value },
  ...(seite.value ? [{ name: seite.value.titel }] : []),
])
const gross = SEITEN.slice(0, 3)
const ruhig = SEITEN.slice(3)

/* Was gerade gilt, steht auf den Kacheln */
interface Stand { text: string; art: '' | 'ok' | 'warn' }
const ANMELDUNG: Record<ProjektStand, Stand> = { entwurf: { text: 'Noch nicht eingereicht', art: '' }, eingereicht: { text: 'Wird geprüft', art: '' }, genehmigt: { text: 'Genehmigt', art: 'ok' }, zurueck: { text: 'Bitte überarbeiten', art: 'warn' } }
const STANDORT: Record<ProjektStand, Stand> = { entwurf: { text: 'Jetzt ausfüllen', art: 'warn' }, eingereicht: { text: 'Wird geprüft', art: '' }, genehmigt: { text: 'Geprüft', art: 'ok' }, zurueck: { text: 'Bitte überarbeiten', art: 'warn' } }
function stand(id: ProjektSeite): Stand | null {
  const p = projekt.value
  if (!p) return null
  if (id === 'anmeldung') return ANMELDUNG[p.blaetter.anmeldung?.stand ?? 'entwurf']
  if (id === 'standortbestimmung' && (p.standort1 || p.standort2)) return STANDORT[p.blaetter[p.standort2 ? 'standort2' : 'standort1']?.stand ?? 'entwurf']
  if (id === 'beurteilung' && p.beurteilung) return { text: 'Zurückgegeben', art: 'ok' }
  return null
}
const KOPF: Record<ProjektStand, string> = { entwurf: '', eingereicht: 'Eingereicht', genehmigt: 'Genehmigt', zurueck: 'Zurück zum Überarbeiten' }
const fuss = computed(() => (seite.value?.id === 'anmeldung' && KOPF[projekt.value?.blaetter.anmeldung?.stand ?? 'entwurf']) || seite.value?.fussLang || seite.value?.fuss)
</script>

<template>
  <div v-if="projekt" class="pu sp" :class="farbKlasse(farbe)" :style="farbStil(farbe)">
    <Krumen :weg="weg" kurz />

    <template v-if="!seite">
      <header class="stein held"><PuMotiv class="held__motiv" seite="" /><h1>Schlussprojekt</h1><p>Meine Idee, mein Projekt</p></header>
      <section class="block">
        <h2>Arbeit am Projekt</h2>
        <div class="gross">
          <button v-for="(s, i) in gross" :key="s.id" type="button" class="stein kachel" :style="{ '--i': i }" @click="router.push(`${pfad}/${s.id}`)">
            <span class="kachel__bild"><PuMotiv :seite="s.id" /></span>
            <span class="stein__feld"><span class="stein__name">{{ s.titel }}</span></span>
            <span class="stein__fuss">{{ s.fuss }}</span>
          </button>
        </div>
      </section>
      <section class="block">
        <h2>Weitere Unterlagen</h2>
        <div class="gross">
          <button v-for="s in ruhig" :key="s.id" type="button" class="ruhig" @click="router.push(`${pfad}/${s.id}`)">
            <span>{{ s.titel }}</span>
            <span v-if="stand(s.id)" class="pu-stand" :class="stand(s.id)!.art && `pu-stand--${stand(s.id)!.art}`">{{ stand(s.id)!.text }}</span>
          </button>
        </div>
      </section>
    </template>

    <template v-else>
      <header class="stein kopf">
        <div class="kopf__bild"><PuMotiv :seite="seite.id" /></div>
        <h1>{{ seite.titel }}</h1>
        <div class="stein__fuss">{{ fuss }}</div>
      </header>
      <div class="pu-stapel"><component :is="INHALT[seite.id]" :key="seite.id" /></div>
      <PuRegeln v-if="seite.regeln" :titel="seite.regelTitel ?? ''" :regeln="seite.regeln" />
    </template>
  </div>
  <div v-else-if="geladen" class="pu sp">
    <h1 class="fehlt">{{ fehler ? 'Nicht geladen' : 'Seite nicht gefunden' }}</h1>
    <p v-if="fehler" role="alert">{{ fehler }}</p>
    <Krumen :weg="[{ name: 'Lernen', ziel: '/schueler/lernen' }, { name: 'Schlussprojekt' }]" />
  </div>
</template>

<style scoped>
.sp { display: flex; flex-direction: column; gap: 26px; padding: 12px 0 56px; color: var(--farbe-text-hell); }
.held, .kopf { overflow: hidden; }
.held { justify-content: flex-end; gap: 6px; min-height: 216px; padding: 28px 44px; background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--k1) 70%, var(--k2)) 0 34%, color-mix(in srgb, var(--k1) 45%, var(--k2)) 34.1% 66%, var(--k2) 66.1%); }
.held h1 { position: relative; font-size: 92px; line-height: 1.02; letter-spacing: -0.02em; text-shadow: var(--stein-text-schatten); }
.held p { position: relative; font-size: 27px; font-weight: 600; }
.held__motiv { position: absolute; right: 60px; top: -40px; width: 290px; height: 290px; opacity: 0.2; }
.block { display: flex; flex-direction: column; gap: 14px; }
.gross { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px 18px; }
.kachel { min-height: 200px; cursor: pointer; }
.kachel .stein__name { font-size: 34px; }
.kachel__bild { position: absolute; inset: 0 0 50px; overflow: hidden; border-radius: var(--stein-radius) var(--stein-radius) 0 0; opacity: 0.17; }
.kachel__bild svg { position: absolute; right: -10px; bottom: -26px; width: 170px; height: 170px; }
.ruhig { box-sizing: border-box; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 7px; width: 100%; min-width: 0; min-height: 80px; padding: 10px 22px; border: 0; border-radius: var(--stein-radius); background: linear-gradient(90deg, var(--k2) 7px, transparent 7.5px), linear-gradient(var(--stein-winkel), var(--pu-ruhig-1) 0 57%, var(--pu-ruhig-2) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--pu-ruhig-kante); color: var(--farbe-text-hell); font-family: inherit; font-size: 21px; line-height: 1.15; font-weight: 700; text-align: left; cursor: pointer; transition: transform 140ms ease, filter 140ms ease; }
.ruhig:hover { transform: translateY(-3px); filter: brightness(1.08); }
.ruhig:active { transform: translateY(4px); }
.ruhig:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 4px; }
.kopf h1 { position: relative; padding: 40px 32px 18px; font-size: 56px; line-height: 1.08; letter-spacing: -0.01em; text-shadow: var(--stein-text-schatten); }
.kopf .stein__fuss { position: relative; min-height: 60px; padding: 0 32px; font-weight: 700; }
.kopf__bild { position: absolute; inset: 0; overflow: hidden; opacity: 0.17; }
.kopf__bild svg { position: absolute; right: 34px; top: -14px; width: 180px; height: 180px; }
.fehlt { font-size: 42px; }
@media (max-width: 760px) {
  .sp { gap: 20px; padding-top: 4px; }
  .held { min-height: 160px; padding: 22px; }
  .held h1 { font-size: 42px; }
  .held p { font-size: 18px; }
  .held__motiv { right: -34px; top: -22px; width: 170px; height: 170px; }
  .gross { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .kachel { min-height: 124px; }
  .kachel .stein__name { font-size: 24px; }
  .kachel__bild svg { width: 120px; height: 120px; }
  .ruhig { font-size: 18px; padding: 10px 18px; }
  .kopf h1 { padding: 30px 16px 14px; font-size: 32px; }
  .kopf .stein__fuss { min-height: 48px; padding: 0 16px; }
  .kopf__bild svg { right: -16px; width: 120px; height: 120px; }
}
</style>
