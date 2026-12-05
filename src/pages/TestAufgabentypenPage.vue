<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api } from '../api'
import type { AufgabenTyp, LernzielStand } from '../api'
import { testSchuelerId } from '../composables/testSchueler'

/* Nur zum Testen: jeden Aufgabentyp einzeln ausprobieren. */
const typen = ref<AufgabenTyp[]>([])
/** Alle 7 Stufen, auch die noch leeren */
const stufen = computed(() => [1, 2, 3, 4, 5, 6, 7].map((n) => ({ nr: n, typen: typen.value.filter((t) => t.stufe === n) })))
const stand = ref<LernzielStand[]>([])
const standJe = (nr: number) => stand.value.filter((z) => z.stufe === nr)
onMounted(async () => {
  typen.value = await api.getAufgabenTypen()
  stand.value = await api.getLernzielStand(testSchuelerId.value)
})
</script>

<template>
  <section class="test">
    <div class="box">
      <h2>Test: Aufgabentypen</h2>
      <p>Klicke auf einen Aufgabentyp: Du bekommst eine Runde mit 10 Aufgaben nur von diesem Typ. Oder klicke bei einem Level auf «Ganzes Level testen»: Dann kommen 10 gemischte Aufgaben, aber nur aus diesem Level. Auch schon gelöste Aufgaben kommen wieder.</p>
      <p>Das Beispiel-Kind (Neu angemeldet, Anfänger, Profi) wählst du wie immer <RouterLink to="/schueler/waehlen">hier</RouterLink>.</p>
      <section v-for="st in stufen" :key="st.nr" class="stufe">
        <div class="stufenkopf">
          <h3>Level {{ st.nr }}</h3>
          <RouterLink v-if="st.typen.length" class="ganze" :to="{ path: `/schueler/aufgabe/${st.typen[0].fachId}/${st.typen[0].themaId}`, query: { stufe: st.nr } }">
            Level {{ st.nr }} ganz testen ({{ st.typen.reduce((a, t) => a + t.anzahl, 0) }} Aufgaben)
          </RouterLink>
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
        <p v-else class="leer">Noch keine Aufgabentypen.</p>
        <div v-if="standJe(st.nr).length" class="lernziele">
          <h4>Lernziele des Test-Kindes (aus den letzten Antworten)</h4>
          <ul>
            <li v-for="z in standJe(st.nr)" :key="z.id">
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
.stufenkopf { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--abstand-2); }
.ganze { color: var(--farbe-akzent); font-size: var(--text-klein, 0.9em); font-weight: 700; }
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
