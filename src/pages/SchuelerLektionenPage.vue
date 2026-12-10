<script setup lang="ts">
/* Modus «Lernen»: die Lektionen eines Themas, gruppiert nach Klasse (1., 2. und 3. Sek). Keine Level. Wenig Text, grosse Kacheln. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, NIVEAUS, type Lektion, type LektionLauf, type SchuelerFach, farbKlasse, farbStil } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import LernenKopf from '../components/schueler/LernenKopf.vue'
import AuswahlPopup from '../components/schueler/AuswahlPopup.vue'
import Krumen from '../components/schueler/Krumen.vue'

const route = useRoute()
const router = useRouter()
const fach = ref<SchuelerFach | null>(null)
const lektionen = ref<Lektion[]>([])
const laeufe = ref<LektionLauf[]>([])
const geladen = ref(false)
const fachId = computed(() => String(route.params.fachId))
const themaId = computed(() => String(route.params.themaId))
const KLASSEN = ['1. Sek', '2. Sek', '3. Sek'] as const

watch(
  [fachId, themaId, testSchuelerId],
  async ([f, t, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, f)
    lektionen.value = await api.getLektionen(f, t)
    laeufe.value = await api.getLektionLaeufe(kind)
    geladen.value = true
  },
  { immediate: true },
)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === themaId.value) ?? null)
/** Wie viel Prozent in einem Niveau schon gelöst sind (gespeicherter Stand des Kindes) */
const prozent = (l: Lektion, n: (typeof NIVEAUS)[number]['id']) => laeufe.value.find((x) => x.lektionId === l.id && x.niveau === n)?.prozent ?? 0
/** Die Lektion zeigt den weitesten Stand über alle Niveaus. Für Lektionen gibt es keine Sterne. */
const weitester = (l: Lektion) => Math.max(...NIVEAUS.map((n) => prozent(l, n.id)))
/** Die Lektion, bei der gerade das Niveau-Fenster offen ist */
const offen = ref<{ lektion: Lektion; anker: HTMLElement } | null>(null)
const oeffne = (lektion: Lektion, e: MouseEvent) => (offen.value = { lektion, anker: e.currentTarget as HTMLElement })
const starte = (l: Lektion, n: (typeof NIVEAUS)[number]['id']) => {
  offen.value = null
  router.push(`/schueler/lektion/${l.id}/${n}`)
}
const gruppen = computed(() => KLASSEN.map((k) => ({ klasse: k, lektionen: lektionen.value.filter((l) => l.klasse === k) })))
</script>

<template>
  <div v-if="fach && thema" class="lekt" :class="farbKlasse(fach.farbe)" :style="farbStil(fach.farbe)">
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: fach.name, ziel: `/schueler/kurse/${fach.fachId}` }, { name: thema.name }]" />
    <LernenKopf :klein="`${fach.name} · Lernen`" :titel="thema.name" />
    <section v-for="g in gruppen" :key="g.klasse" class="lekt__gruppe">
      <h2>{{ g.klasse }}</h2>
      <div v-if="g.lektionen.length" class="lekt__liste">
        <button v-for="(l, i) in g.lektionen" :key="l.id" type="button" class="lekt__kachel" @click="oeffne(l, $event)">
          <span class="lekt__balken" aria-hidden="true" />
          <span class="lekt__name">{{ l.name }}</span>
          <span class="lekt__art">Lektion {{ i + 1 }}</span>
          <span class="lekt__prozent" role="progressbar" :aria-valuenow="weitester(l)" aria-valuemin="0" aria-valuemax="100" :aria-label="`${weitester(l)} Prozent bearbeitet`">
            <svg v-if="weitester(l) >= 100" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Fertig"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            <template v-else>{{ weitester(l) }}&nbsp;%</template>
          </span>
        </button>
      </div>
      <p v-else class="lekt__bald">Kommt bald</p>
    </section>
  </div>
  <AuswahlPopup v-if="fach && offen" :anker="offen.anker" titel="Niveau wählen" :farbe="farbKlasse(fach.farbe)" :farbe-stil="farbStil(fach.farbe)" @zu="offen = null">
    <button v-for="(n, i) in NIVEAUS" :key="n.id" type="button" class="ap-zeile" @click="starte(offen.lektion, n.id)">
      <span class="ap-sym ap-balken" role="img" :aria-label="`Stufe ${i + 1} von 3`">
        <span v-for="b in 3" :key="b" :class="{ an: b <= i + 1 }" :style="{ height: `${6 + b * 5}px` }" />
      </span>
      <span class="ap-text"><b>{{ n.name }}</b><small>{{ offen.lektion.niveaus[n.id].lernziele.length }} {{ offen.lektion.niveaus[n.id].lernziele.length === 1 ? 'Lernziel' : 'Lernziele' }}</small></span>
      <span class="ap-rechts">
        <svg v-if="prozent(offen.lektion, n.id) >= 100" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Fertig"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <template v-else>{{ prozent(offen.lektion, n.id) }} %</template>
      </span>
    </button>
  </AuswahlPopup>
  <div v-else-if="geladen && !(fach && thema)" class="lekt">
    <h1>Thema nicht gefunden</h1>
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: 'Nicht gefunden' }]" />
  </div>
</template>

<style scoped>
.lekt { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.lekt__gruppe { display: flex; flex-direction: column; gap: var(--abstand-3); }
.lekt__gruppe h2 { margin: 0; font-size: var(--text-seite); }
.lekt__liste { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 16px; }
/* Kacheln wie bei den Themen im Solo-Modus */
.lekt__kachel {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 200px; padding: 16px 12px;
  border-radius: var(--radius-kachel); overflow: hidden; color: var(--farbe-text-hell);
  background: var(--thema-flaeche); box-shadow: var(--thema-schatten); border: 2px solid var(--thema-rand);
  transition: transform 0.2s ease, filter 0.2s ease;
}
.lekt__kachel:hover, .lekt__kachel:focus-visible { transform: translateY(-3px); filter: brightness(1.08); }
.lekt__balken { position: absolute; left: 0; right: 0; top: 0; height: 4px; background: var(--k1); }
.lekt__name { display: flex; align-items: flex-end; justify-content: center; min-height: 2.3em; font-size: 26px; font-weight: 700; line-height: 1.15; text-align: center; overflow-wrap: break-word; }
.lekt__art { font-size: 16px; font-weight: 500; color: var(--thema-stufe); }
.lekt__prozent { display: inline-flex; align-items: center; justify-content: center; min-height: 58px; margin-top: 8px; font-size: 52px; font-weight: 700; line-height: 1.1; color: var(--k1); }
@media (prefers-reduced-motion: reduce) { .lekt__kachel { transition: none; } }
.lekt__bald { margin: 0; font-size: var(--text-normal); color: var(--farbe-text-leise); }
@media (prefers-reduced-motion: reduce) { .lekt__kachel { transition: none; } }
</style>
<style>
/* Schwierigkeit als 1, 2 oder 3 Balken (Teil des Niveau-Fensters) */
.ap-balken { display: flex !important; align-items: flex-end; justify-content: center; gap: 3px; padding-bottom: 8px; box-sizing: border-box; }
.ap-balken span { width: 5px; border-radius: 2px; background: color-mix(in srgb, var(--k1) 35%, transparent); }
.ap-balken span.an { background: var(--k1); }
</style>
