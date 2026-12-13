<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api } from '../api'
import type { AufgabenTyp, LernzielStand } from '../api'
import { testSchuelerId } from '../composables/testSchueler'

/* Nur zum Testen: jeden Aufgabentyp einzeln ausprobieren. */
const typen = ref<AufgabenTyp[]>([])
const stand = ref<LernzielStand[]>([])
const GEMERKT = 'sidequests-test-thema'
const gewaehlt = ref<string>((() => { try { return localStorage.getItem(GEMERKT) ?? '' } catch { return '' } })())

/** Alle Themen, die Aufgaben oder Lernziele haben (Reiter) */
const themen = computed(() => {
  const liste = new Map<string, string>()
  typen.value.forEach((t) => liste.set(t.themaId, t.themaName))
  stand.value.forEach((z) => {
    if (z.themaId && !liste.has(z.themaId)) liste.set(z.themaId, z.themaId === 'm6' ? 'Terme und Variablen' : z.themaId === 'm12' ? 'Gleichungen' : z.themaId)
  })
  return [...liste].map(([id, name]) => ({ id, name }))
})
const aktiv = computed(() => themen.value.find((t) => t.id === gewaehlt.value)?.id ?? themen.value[0]?.id ?? '')
function waehle(id: string) {
  gewaehlt.value = id
  try { localStorage.setItem(GEMERKT, id) } catch { /* ohne Speicher geht es auch */ }
}

/** Alle 7 Level des gewählten Themas, auch die noch leeren */
const stufen = computed(() =>
  [1, 2, 3, 4, 5, 6, 7].map((n) => {
    const ts = typen.value.filter((t) => t.themaId === aktiv.value && !t.ohneLevel && t.stufe === n)
    return { nr: n, typen: ts, anzahl: ts.reduce((a, t) => a + t.anzahl, 0), lernziele: stand.value.filter((z) => z.themaId === aktiv.value && z.stufe === n) }
  }),
)
const ohneLevel = computed(() => stand.value.filter((z) => z.themaId === aktiv.value && !z.stufe))
const typenOhneLevel = computed(() => typen.value.filter((t) => t.themaId === aktiv.value && t.ohneLevel))
const fachId = computed(() => typen.value.find((t) => t.themaId === aktiv.value)?.fachId ?? 'mathe')

onMounted(async () => {
  typen.value = await api.getAufgabenTypen()
  stand.value = await api.getLernzielStand(testSchuelerId.value)
})
</script>

<template>
  <section class="test">
    <div class="box">
      <h2>Test: Aufgabentypen</h2>
      <p>Wähle oben ein Thema. Klicke dann oben auf «Level testen»: Du bekommst 10 gemischte Aufgaben nur aus diesem Level. Oder klicke auf einen Aufgabentyp: Du bekommst 10 Aufgaben nur von diesem Typ. Auch schon gelöste Aufgaben kommen wieder.</p>
      <p>Das Test-Kind wählst du <RouterLink to="/lehrperson/testen">hier</RouterLink>.</p>
      <p>Alle Aufgaben eines Typs lesen, ohne sie anzuklicken: <RouterLink to="/lehrperson/testen/pruefen">Prüfseite</RouterLink>.</p>

      <div class="reiter" role="tablist" aria-label="Thema">
        <button
          v-for="t in themen"
          :key="t.id"
          type="button"
          role="tab"
          class="reiter__knopf"
          :class="{ 'reiter__knopf--aktiv': t.id === aktiv }"
          :aria-selected="t.id === aktiv"
          @click="waehle(t.id)"
        >
          {{ t.name }}
        </button>
      </div>

      <div class="schnell" role="group" aria-label="Ganzes Level testen">
        <template v-for="st in stufen" :key="st.nr">
          <RouterLink v-if="st.anzahl" class="schnell__knopf" :to="{ path: `/schueler/aufgabe/${fachId}/${aktiv}`, query: { stufe: st.nr } }">
            Level {{ st.nr }} testen
            <small>{{ st.anzahl }} Aufgaben</small>
          </RouterLink>
          <span v-else class="schnell__knopf schnell__knopf--aus" aria-disabled="true">
            Level {{ st.nr }}
            <small>keine Aufgaben</small>
          </span>
        </template>
      </div>

      <section v-if="ohneLevel.length || typenOhneLevel.length" class="stufe">
        <div class="stufenkopf"><h3>Noch ohne Level</h3></div>
        <ul v-if="typenOhneLevel.length" class="liste">
          <li v-for="t in typenOhneLevel" :key="t.vorlage">
            <RouterLink class="typ" :to="{ path: `/schueler/aufgabe/${t.fachId}/${t.themaId}`, query: { vorlage: t.vorlage } }">
              <strong>{{ t.name }}</strong>
              <span>{{ t.anzahl }} Aufgaben</span>
              <small :class="t.lernziel ? 'lz' : 'lz lz--fehlt'">{{ t.lernziel ? `Lernziel: ${t.lernziel}` : 'Achtung: noch kein Lernziel!' }}</small>
            </RouterLink>
          </li>
        </ul>
        <ul>
          <li v-for="z in ohneLevel" :key="z.id">{{ z.name }}</li>
        </ul>
      </section>

      <section v-for="st in stufen" :key="st.nr" class="stufe">
        <div class="stufenkopf">
          <h3>Level {{ st.nr }}</h3>
          <span class="leise">{{ st.anzahl ? `${st.anzahl} Aufgaben` : 'Noch keine Aufgaben' }}</span>
        </div>
        <ul v-if="st.typen.length" class="liste">
          <li v-for="t in st.typen" :key="t.vorlage">
            <RouterLink class="typ" :to="{ path: `/schueler/aufgabe/${t.fachId}/${t.themaId}`, query: { vorlage: t.vorlage } }">
              <strong>{{ t.name }}</strong>
              <span>{{ t.anzahl }} Aufgaben</span>
              <small :class="t.lernziel ? 'lz' : 'lz lz--fehlt'">{{ t.lernziel ? `Lernziel: ${t.lernziel}` : 'Achtung: noch kein Lernziel!' }}</small>
            </RouterLink>
          </li>
        </ul>
        <div v-if="st.lernziele.length" class="lernziele">
          <h4>Lernziele dieses Levels (Test-Kind, aus den letzten Antworten)</h4>
          <ul>
            <li v-for="z in st.lernziele" :key="z.id">
              <span>{{ z.name }}</span>
              <span v-if="z.koennen === null" class="leise">noch keine Antworten</span>
              <span v-else>Können {{ z.koennen }} % · sicher {{ z.sicher }} · mit Hilfe {{ z.mitHilfe }} · falsch {{ z.falsch }}</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.test { max-width: 720px; }
.box { display: flex; flex-direction: column; gap: var(--abstand-4); padding: var(--abstand-5); border-radius: var(--radius); border: 1px solid var(--farbe-rand); background: var(--farbe-flaeche); }
h2, p { margin: 0; }
h2 { font-size: var(--text-gross); }
.stufe { display: flex; flex-direction: column; gap: var(--abstand-2); }
h3 { margin: 0; font-size: var(--text-normal); color: var(--farbe-akzent); }
.stufenkopf { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-2); }
.schnell { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--abstand-2); }
.schnell__knopf { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: var(--hoehe-bedienelement); padding: var(--abstand-2) var(--abstand-3); border-radius: var(--radius); background: var(--farbe-akzent); color: var(--farbe-auf-akzent); font-size: var(--text-normal); font-weight: var(--gewicht-fett); text-decoration: none; text-align: center; }
.schnell__knopf:hover { background: var(--farbe-akzent-dunkel); }
.schnell__knopf small { font-size: var(--text-klein); font-weight: var(--gewicht-normal); }
.schnell__knopf--aus { background: none; border: 2px dashed var(--farbe-rand); color: var(--farbe-text-leise); }
.reiter { display: flex; flex-wrap: wrap; gap: var(--abstand-2); }
.reiter__knopf { min-height: var(--hoehe-bedienelement-klein); padding: 0 var(--abstand-4); border: 2px solid var(--farbe-rand); border-radius: var(--radius-rund); background: none; color: var(--farbe-text); font: inherit; font-weight: var(--gewicht-halbfett); cursor: pointer; }
.reiter__knopf:hover { border-color: var(--farbe-akzent); }
.reiter__knopf--aktiv { background: var(--farbe-akzent); border-color: var(--farbe-akzent); color: var(--farbe-auf-akzent); }
.leer { color: var(--farbe-text-leise); }
.lernziele h4 { margin: var(--abstand-2) 0 var(--abstand-1); font-size: var(--text-klein, 0.9em); color: var(--farbe-text-leise); }
.lernziele ul { display: flex; flex-direction: column; gap: var(--abstand-1); margin: 0; padding: 0; list-style: none; }
.lernziele li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--abstand-2); font-size: var(--text-klein, 0.9em); }
.leise { color: var(--farbe-text-leise); }
.liste { display: flex; flex-direction: column; gap: var(--abstand-2); margin: 0; padding: 0; list-style: none; }
.typ { display: flex; justify-content: space-between; gap: var(--abstand-3); padding: var(--abstand-3) var(--abstand-4); border: 2px solid var(--farbe-rand); border-radius: var(--radius); color: var(--farbe-text); text-decoration: none; }
.typ:hover { border-color: var(--farbe-akzent); }
.typ { flex-wrap: wrap; }
.lz { flex-basis: 100%; color: var(--farbe-text-leise); font-size: var(--text-klein, 0.9em); }
.lz--fehlt { color: var(--farbe-fehler, #ff6b6b); font-weight: 700; }
.typ span { color: var(--farbe-text-leise); }
</style>
