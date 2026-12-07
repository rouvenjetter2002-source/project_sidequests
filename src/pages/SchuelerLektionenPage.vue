<script setup lang="ts">
/* Modus «Lernen»: die Lektionen eines Themas, gruppiert nach Klasse (1., 2. und 3. Sek). Keine Level. Wenig Text, grosse Kacheln. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, NIVEAUS, type Lektion, type LektionFortschritt, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import LernenKopf from '../components/schueler/LernenKopf.vue'
import AuswahlPopup from '../components/schueler/AuswahlPopup.vue'
import ZurueckKnopf from '../components/schueler/ZurueckKnopf.vue'

const route = useRoute()
const router = useRouter()
const fach = ref<SchuelerFach | null>(null)
const lektionen = ref<Lektion[]>([])
const stand = ref<LektionFortschritt[]>([])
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
    stand.value = await api.getLektionFortschritt(kind)
    geladen.value = true
  },
  { immediate: true },
)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === themaId.value) ?? null)
/** Wie viel Prozent der Seiten eines Niveaus erledigt sind */
const prozent = (l: Lektion, n: (typeof NIVEAUS)[number]['id']) => {
  const gesamt = l.niveaus[n].seiten.length
  const erledigt = stand.value.find((x) => x.lektionId === l.id && x.niveau === n)?.erledigt ?? 0
  return gesamt ? Math.min(100, Math.round((erledigt / gesamt) * 100)) : 0
}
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
  <div v-if="fach && thema" class="lekt" :class="`farbe-${fach.farbe}`">
    <ZurueckKnopf :ziel="`/schueler/kurse/${fach.fachId}`" :name="fach.name" />
    <LernenKopf :klein="`${fach.name} · Lernen`" :titel="thema.name" />
    <section v-for="g in gruppen" :key="g.klasse" class="lekt__gruppe">
      <h2>{{ g.klasse }}</h2>
      <div v-if="g.lektionen.length" class="lekt__liste">
        <button v-for="(l, i) in g.lektionen" :key="l.id" type="button" class="lekt__kachel" @click="oeffne(l, $event)">
          <span class="lekt__oben">
            <span class="lekt__nr">{{ i + 1 }}</span>
            <span class="lekt__name">{{ l.name }}</span>
          </span>
          <span class="lekt__stand">
            <span class="lekt__bahn" role="progressbar" :aria-valuenow="weitester(l)" aria-valuemin="0" aria-valuemax="100" :aria-label="`${weitester(l)} Prozent bearbeitet`"><span class="lekt__fuell" :style="{ width: `${weitester(l)}%` }" /></span>
            <span class="lekt__prozent">{{ weitester(l) }} %</span>
            <svg v-if="weitester(l) >= 100" class="lekt__haken" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Fertig"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
        </button>
      </div>
      <p v-else class="lekt__bald">Kommt bald</p>
    </section>
  </div>
  <AuswahlPopup v-if="fach && offen" :anker="offen.anker" titel="Niveau wählen" :farbe="`farbe-${fach.farbe}`" @zu="offen = null">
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
    <ZurueckKnopf ziel="/schueler/kurse" name="Alle Kurse" />
  </div>
</template>

<style scoped>
.lekt { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.lekt__gruppe { display: flex; flex-direction: column; gap: var(--abstand-3); }
.lekt__gruppe h2 { margin: 0; font-size: var(--text-seite); }
.lekt__liste { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: var(--abstand-4); }
.lekt__kachel {
  position: relative; display: flex; flex-direction: column; justify-content: center; align-items: stretch; gap: var(--abstand-3);
  min-height: var(--hoehe-kachel); padding: var(--abstand-4) var(--abstand-5); text-align: left;
  border: 0; border-radius: var(--radius-kachel); color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 45%, var(--k3) 100%);
  box-shadow: 0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent), 0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent), var(--kachel-schatten-aussen);
  transition: transform 0.22s ease, filter 0.22s ease;
}
.lekt__kachel:hover, .lekt__kachel:focus-visible { transform: translateY(-3px); filter: brightness(1.05); }
.lekt__oben { display: flex; align-items: center; gap: var(--abstand-3); }
.lekt__stand { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2); }
.lekt__bahn { flex: 1; height: 10px; border-radius: 999px; background: rgba(0, 0, 0, 0.28); overflow: hidden; }
.lekt__fuell { display: block; height: 100%; border-radius: 999px; background: var(--farbe-text-hell); }
.lekt__prozent { min-width: 3.2em; text-align: right; font-size: var(--text-normal); font-weight: 700; text-shadow: var(--kachel-text-schatten); }
.lekt__haken { flex: none; padding: 3px; border-radius: 50%; background: rgba(255, 255, 255, 0.3); }
.lekt__nr { flex: none; width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; background: rgba(255, 255, 255, 0.25); font-size: 26px; font-weight: 800; text-shadow: var(--kachel-text-schatten); }
.lekt__name { font-size: 30px; font-weight: 700; line-height: 1.1; text-shadow: var(--kachel-text-schatten); }
.lekt__bald { margin: 0; font-size: var(--text-normal); color: var(--farbe-text-leise); }
@media (prefers-reduced-motion: reduce) { .lekt__kachel { transition: none; } }
</style>
<style>
/* Schwierigkeit als 1, 2 oder 3 Balken (Teil des Niveau-Fensters) */
.ap-balken { display: flex !important; align-items: flex-end; justify-content: center; gap: 3px; padding-bottom: 8px; box-sizing: border-box; }
.ap-balken span { width: 5px; border-radius: 2px; background: color-mix(in srgb, var(--k1) 35%, transparent); }
.ap-balken span.an { background: var(--k1); }
</style>
