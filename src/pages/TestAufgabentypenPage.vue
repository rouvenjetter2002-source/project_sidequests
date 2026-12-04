<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../api'
import type { AufgabenTyp } from '../api'

/* Nur zum Testen: jeden Aufgabentyp einzeln ausprobieren. */
const typen = ref<AufgabenTyp[]>([])
onMounted(async () => {
  typen.value = await api.getAufgabenTypen()
})
</script>

<template>
  <section class="test">
    <div class="box">
      <h2>Test: Aufgabentypen</h2>
      <p>Klicke auf einen Aufgabentyp. Du bekommst eine Runde mit 10 Aufgaben nur von diesem Typ. Auch schon gelöste Aufgaben kommen wieder.</p>
      <p>Das Beispiel-Kind (Neu angemeldet, Anfänger, Profi) wählst du wie immer <RouterLink to="/schueler/waehlen">hier</RouterLink>.</p>
      <ul class="liste">
        <li v-for="t in typen" :key="t.vorlage">
          <RouterLink class="typ" :to="{ path: `/schueler/aufgabe/${t.fachId}/${t.themaId}`, query: { vorlage: t.vorlage } }">
            <strong>{{ t.name }}</strong>
            <span>{{ t.anzahl }} Aufgaben</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.test { max-width: 720px; }
.box { display: flex; flex-direction: column; gap: var(--abstand-4); padding: var(--abstand-5); border-radius: var(--radius); border: 1px solid var(--farbe-rand); background: var(--farbe-flaeche); }
h2, p { margin: 0; }
h2 { font-size: var(--text-gross); }
.liste { display: flex; flex-direction: column; gap: var(--abstand-2); margin: 0; padding: 0; list-style: none; }
.typ { display: flex; justify-content: space-between; gap: var(--abstand-3); padding: var(--abstand-3) var(--abstand-4); border: 2px solid var(--farbe-rand); border-radius: var(--radius); color: var(--farbe-text); text-decoration: none; }
.typ:hover { border-color: var(--farbe-akzent); }
.typ span { color: var(--farbe-text-leise); }
</style>
