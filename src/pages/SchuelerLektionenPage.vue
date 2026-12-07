<script setup lang="ts">
/* Modus «Lernen»: die Lektionen eines Themas, gruppiert nach Klasse (1., 2. und 3. Sek). Keine Level. Wenig Text, grosse Kacheln. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, NIVEAUS, type Lektion, type LektionFortschritt, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import { symbolBilder } from '../assets/design'
import LernenKopf from '../components/schueler/LernenKopf.vue'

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
/** Die Lektion zeigt den weitesten Stand über alle Niveaus; ein Stern pro abgeschlossenes Niveau */
const weitester = (l: Lektion) => Math.max(...NIVEAUS.map((n) => prozent(l, n.id)))
const SUMME = NIVEAUS.reduce((a, n) => a + n.sterne, 0)
/** Erreichte Sterne einer Lektion: ein abgeschlossenes Niveau gibt alle seine Sterne */
const sterneVon = (l: Lektion) => NIVEAUS.reduce((a, n) => a + (prozent(l, n.id) >= 100 ? n.sterne : 0), 0)
const gruppen = computed(() => KLASSEN.map((k) => ({ klasse: k, lektionen: lektionen.value.filter((l) => l.klasse === k) })))
</script>

<template>
  <div v-if="fach && thema" class="lekt" :class="`farbe-${fach.farbe}`">
    <button type="button" class="lekt__zurueck" @click="router.push(`/schueler/thema/${fach.fachId}/${thema.themaId}`)">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      {{ thema.name }}
    </button>
    <LernenKopf :klein="`${fach.name} · Lernen`" :titel="thema.name" />
    <section v-for="g in gruppen" :key="g.klasse" class="lekt__gruppe">
      <h2>{{ g.klasse }}</h2>
      <div v-if="g.lektionen.length" class="lekt__liste">
        <button v-for="(l, i) in g.lektionen" :key="l.id" type="button" class="lekt__kachel" @click="router.push(`/schueler/lektion/${l.id}`)">
          <span class="lekt__oben">
            <span class="lekt__nr">{{ i + 1 }}</span>
            <span class="lekt__name">{{ l.name }}</span>
          </span>
          <span class="lekt__stand">
            <span class="lekt__bahn" role="progressbar" :aria-valuenow="weitester(l)" aria-valuemin="0" aria-valuemax="100" :aria-label="`${weitester(l)} Prozent bearbeitet`"><span class="lekt__fuell" :style="{ width: `${weitester(l)}%` }" /></span>
            <span class="lekt__prozent">{{ weitester(l) }} %</span>
            <span class="lekt__sterne" role="img" :aria-label="`${sterneVon(l)} von ${SUMME} Sternen`">
              <span v-for="n in NIVEAUS" :key="n.id" class="lekt__gruppe-sterne">
                <img v-for="i in n.sterne" :key="i" :src="symbolBilder.stern" alt="" :class="{ aus: prozent(l, n.id) < 100 }" />
              </span>
            </span>
          </span>
        </button>
      </div>
      <p v-else class="lekt__bald">Kommt bald</p>
    </section>
  </div>
  <div v-else-if="geladen" class="lekt">
    <h1>Thema nicht gefunden</h1>
    <button type="button" class="lekt__zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.lekt { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.lekt__zurueck { display: inline-flex; align-items: center; gap: var(--abstand-1); align-self: flex-start; padding: 0; border: 0; background: none; font-size: var(--text-alle-kurse); font-weight: 600; color: var(--farbe-text-leise); }
.lekt__zurueck:hover { color: var(--farbe-text-hell); }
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
.lekt__sterne { display: flex; gap: 10px; flex-basis: 100%; }
.lekt__gruppe-sterne { display: flex; gap: 1px; }
.lekt__sterne img { height: 24px; width: auto; display: block; filter: var(--stat-schatten); }
.lekt__sterne .aus { opacity: var(--stern-aus-deckkraft); filter: grayscale(1); }
.lekt__nr { flex: none; width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; background: rgba(255, 255, 255, 0.25); font-size: 26px; font-weight: 800; text-shadow: var(--kachel-text-schatten); }
.lekt__name { font-size: 30px; font-weight: 700; line-height: 1.1; text-shadow: var(--kachel-text-schatten); }
.lekt__bald { margin: 0; font-size: var(--text-normal); color: var(--farbe-text-leise); }
@media (prefers-reduced-motion: reduce) { .lekt__kachel { transition: none; } }
</style>
