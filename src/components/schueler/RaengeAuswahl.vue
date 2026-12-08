<script setup lang="ts">
/* Ränge im Profil: pro Fach die Ränge, die man besitzt, und der, den man gerade freischaltet.
   Ein Klick auf einen eigenen Rang zeigt ihn auf der Spielerkarte. «Automatisch» zeigt immer den höchsten Rang. */
import { computed, onMounted, ref, watch } from 'vue'
import { api, RAENGE, rangGegenstandId, rangAusId, type SchuelerFach } from '../../api'
import { rangBilder } from '../../assets/design'
import { lehrpersonModus, testSchuelerId } from '../../composables/testSchueler'

const props = defineProps<{ gewaehlt: string }>()
const emit = defineEmits<{ waehle: [id: string] }>()

const faecher = ref<SchuelerFach[]>([])
async function laden() {
  const kurse = await api.getSchuelerKurse(testSchuelerId.value)
  const alle = await Promise.all(kurse.map((k) => api.getSchuelerFach(testSchuelerId.value, k.fachId)))
  faecher.value = alle.filter((f): f is SchuelerFach => !!f)
}
onMounted(laden)
watch([testSchuelerId, lehrpersonModus], laden)

const anzeigeName = (f: SchuelerFach) => (f.name === 'Mathe' ? 'Mathematik' : f.name)

interface Kachel {
  id: string
  nummer: number
  name: string
  bild: string | undefined
  besitzt: boolean
  fehlt: number
}
const reihen = computed(() =>
  faecher.value.map((f) => {
    const hat = lehrpersonModus.value ? RAENGE.length : f.rang ? RAENGE.indexOf(f.rang) + 1 : 0
    /* Besessene Ränge und der nächste, den man gerade freischaltet */
    const bis = Math.min(RAENGE.length, hat + 1)
    const kacheln: Kachel[] = []
    for (let n = 1; n <= bis; n++) {
      const rang = RAENGE[n - 1]
      kacheln.push({
        id: rangGegenstandId(f.fachId, n),
        nummer: n,
        name: rang,
        bild: rangBilder[rang.toLowerCase()],
        besitzt: n <= hat,
        /* Sterne, die noch fehlen: jedes Thema braucht n Sterne */
        fehlt: f.themen.reduce((a, t) => a + Math.max(0, n - t.sterne), 0),
      })
    }
    return { fach: f, kacheln }
  }),
)
const automatisch = computed(() => !rangAusId(props.gewaehlt))
const auswahl = (id: string) => emit('waehle', id)
</script>

<template>
  <div class="ra">
    <button type="button" class="ra__auto" :class="{ 'ra__auto--aktiv': automatisch }" :aria-pressed="automatisch" @click="auswahl('rang-standard')">
      <span class="ra__auto-titel">Automatisch</span>
      <span class="ra__auto-text">Auf deiner Karte steht immer dein höchster Rang.</span>
      <span v-if="automatisch" class="ra__haken">✓ Gewählt</span>
    </button>

    <section v-for="r in reihen" :key="r.fach.fachId" class="ra__fach" :aria-label="anzeigeName(r.fach)">
      <h3>{{ anzeigeName(r.fach) }}</h3>
      <ul class="ra__reihe">
        <li v-for="k in r.kacheln" :key="k.id">
          <button type="button" class="ra__kachel" :class="{ 'ra__kachel--zu': !k.besitzt, 'ra__kachel--aktiv': gewaehlt === k.id }" :disabled="!k.besitzt" :aria-pressed="gewaehlt === k.id" @click="auswahl(k.id)">
            <span class="ra__bild">
              <img v-if="k.bild" :src="k.bild" alt="" />
              <span v-if="!k.besitzt" class="ra__schloss" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              </span>
            </span>
            <strong>{{ k.name }}</strong>
            <span class="ra__status">
              <template v-if="!k.besitzt">{{ k.fehlt === 0 ? 'Fast geschafft' : `Noch ${k.fehlt} ${k.fehlt === 1 ? 'Stern' : 'Sterne'}` }}</template>
              <template v-else-if="gewaehlt === k.id">✓ Gewählt</template>
              <template v-else>Anzeigen</template>
            </span>
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.ra { display: flex; flex-direction: column; gap: 22px; }
.ra__auto { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; padding: 14px 18px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: var(--sammlung-karte); color: inherit; font: inherit; text-align: left; cursor: pointer; }
.ra__auto--aktiv { border-color: var(--sammlung-aktiv); }
.ra__auto-titel { font-size: 18px; font-weight: 800; }
.ra__auto-text { color: var(--farbe-text-leise); }
.ra__haken { color: var(--sammlung-aktiv); font-weight: 700; margin-top: 4px; }
.ra__fach h3 { margin: 0 0 10px; font-size: 20px; font-weight: 800; }
.ra__reihe { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 14px; }
.ra__kachel { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 100%; padding: 14px 10px 12px; border-radius: var(--radius-karte); border: 2px solid var(--sammlung-rand); background: var(--sammlung-karte); box-shadow: var(--karte-schatten); color: inherit; font: inherit; cursor: pointer; transition: transform 160ms ease, border-color 160ms ease; }
.ra__kachel:hover:not(:disabled) { transform: translateY(-3px); }
.ra__kachel--aktiv { border-color: var(--sammlung-aktiv); }
.ra__kachel--zu { cursor: default; border-style: dashed; }
.ra__bild { position: relative; display: flex; align-items: center; justify-content: center; width: 84px; height: 84px; }
.ra__bild img { width: 84px; height: 84px; object-fit: contain; display: block; }
.ra__kachel--zu .ra__bild img { filter: grayscale(1) brightness(0.55); opacity: 0.7; }
.ra__schloss { position: absolute; display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background: rgba(8, 12, 22, 0.78); color: var(--farbe-text); }
.ra__kachel strong { font-size: 18px; }
.ra__status { font-size: 14px; font-weight: 700; color: var(--farbe-text-leise); }
.ra__kachel--aktiv .ra__status { color: var(--sammlung-aktiv); }
.ra__kachel:focus-visible, .ra__auto:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .ra__kachel { transition: none; } .ra__kachel:hover:not(:disabled) { transform: none; } }
</style>
