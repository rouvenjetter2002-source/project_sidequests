<script setup lang="ts">
/* Lehrer-Hub: «Seite testen». Hier öffnest du die Kinder-Seite wie ein Schüler sie sieht, ohne dass etwas in der Datenbank landet. */
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, type BeispielKind } from '../api'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import AppButton from '../components/ui/AppButton.vue'

const router = useRouter()
const kinder = ref<BeispielKind[]>([])

onMounted(async () => {
  kinder.value = await api.getBeispielKinder()
})

/** «Neu angemeldet» (Kind 8) und «Lehrperson» beginnen jedes Mal ganz von vorn: nichts bleibt gespeichert */
async function oeffne(id: string) {
  /* «Lehrperson» läuft über das Test-Kind 8, aber mit Hilfen zum schnellen Ansehen */
  const lehrperson = id === 'lehrperson'
  const kind = lehrperson ? '8' : id
  if (kind === '8') await api.setzeKindZurueck(kind)
  lehrpersonModus.value = lehrperson
  testSchuelerId.value = kind
  router.push('/schueler')
}

/** Die Lektion «Muster und Terme» als Lehrperson öffnen: dieselbe Lektion wie bei den Kindern, mit freier Wahl der Stationen.
    Ohne Schritt kommt die Übersicht, mit Schritt geht es direkt hinein. Jedes Öffnen beginnt ganz neu. */
async function oeffneLektion(lektion: string, niveau: 'leicht' | 'mittel' | 'schwer', schritt = 0) {
  await api.setzeKindZurueck('8')
  lehrpersonModus.value = true
  testSchuelerId.value = '8'
  router.push(`/schueler/lernen/${lektion}/${niveau}${schritt ? `?schritt=${schritt}` : ''}`)
}
const LEKTIONEN_TESTEN: { id: string; name: string; fertig?: number }[] = [
  { id: 'm6-1-figurenfolgen-terme', name: 'Muster und Terme' },
  { id: 'm6-2-wachsende-muster', name: 'Quadratische Muster' },
  /* In Arbeit: nur die Schritte, die schon stehen */
  { id: 'm6-5-terme-alltag', name: 'Terme im Alltag', fertig: 1 },
]
const SCHRITTE = [
  { nr: 1, name: 'Schritt 1' },
  { nr: 2, name: 'Schritt 2' },
  { nr: 3, name: 'Schritt 3' },
  { nr: 4, name: 'Schritt 4' },
]

const zurueckgesetzt = ref(false)
async function verlaufZuruecksetzen() {
  await api.setzeVerlaufZurueck()
  zurueckgesetzt.value = true
}
</script>

<template>
  <section class="testen">
    <h1>Seite testen</h1>
    <p class="leise">
      Hier siehst du die Seite so, wie ein Schüler sie sieht. Die Test-Schüler gibt es nur für dich: Es wird nichts in der Datenbank
      gespeichert, und echte Schüler bleiben unberührt. Oben auf der Schüler-Seite kommst du mit «Zurück zum Lehrer-Hub» wieder hierher.
    </p>

    <div class="raster">
      <article v-for="k in kinder" :key="k.id" class="kachel">
        <h2 class="kachel__titel">{{ k.titel }}</h2>
        <p class="kachel__text">{{ k.beschreibung }}</p>
        <AppButton text="Öffnen" variante="primaer" @click="oeffne(k.id)" />
      </article>

      <article class="kachel">
        <h2 class="kachel__titel">Aufgabentypen einzeln testen</h2>
        <p class="kachel__text">Level testen oder einen Aufgabentyp anklicken: Du bekommst 10 Aufgaben, auch schon gelöste.</p>
        <AppButton text="Öffnen" variante="primaer" @click="router.push('/lehrperson/testen/aufgaben')" />
      </article>

      <article class="kachel">
        <h2 class="kachel__titel">Prüfseite: alle Aufgaben lesen</h2>
        <p class="kachel__text">Alle Aufgaben eines Aufgabentyps als Liste: Frage, Antworten, Rückmeldungen und Hinweise. Zum schnellen Durchlesen, ohne zu klicken.</p>
        <AppButton text="Öffnen" variante="primaer" @click="router.push('/lehrperson/testen/pruefen')" />
      </article>

      <article v-for="l in LEKTIONEN_TESTEN.flatMap((x) => (['leicht', 'mittel', 'schwer'] as const).map((n) => ({ ...x, n })))" :key="l.id + l.n" class="kachel">
        <h2 class="kachel__titel">Lektion «{{ l.name }}» ({{ l.n }})</h2>
        <p class="kachel__text">Die ganze Lektion im Niveau «{{ l.n }}», so wie sie ein Kind sieht. Du kannst alle Stationen frei wählen. Bei jedem Öffnen kommen neue Aufgaben.</p>
        <AppButton text="Ganze Lektion öffnen" variante="primaer" @click="oeffneLektion(l.id, l.n)" />
        <div class="schritte">
          <AppButton v-for="st in SCHRITTE.filter((x) => (x.nr < 4 || l.n !== 'leicht') && x.nr <= (l.fertig ?? 4))" :key="st.nr" :text="st.name" variante="sekundaer" groesse="klein" @click="oeffneLektion(l.id, l.n, st.nr)" />
        </div>
      </article>
    </div>

    <div class="verlauf">
      <h2 class="verlauf__titel">Aufgaben-Verlauf</h2>
      <p class="leise">
        Jeder Test-Schüler bekommt jede Aufgabe nur einmal. Mit diesem Knopf vergessen alle Test-Schüler, welche Aufgaben sie schon hatten,
        und es geht wieder von vorn los. Das gilt auch für die Lektionen: Sie sind danach wieder ganz neu, als käme das Kind zum ersten Mal.
      </p>
      <AppButton text="Aufgaben-Verlauf zurücksetzen" variante="sekundaer" @click="verlaufZuruecksetzen" />
      <p v-if="zurueckgesetzt" class="leise" role="status">Erledigt. Alle Aufgaben und alle Lektionen sind wieder frisch.</p>
    </div>
  </section>
</template>

<style scoped>
.testen h1 {
  margin: 0 0 var(--abstand-3);
  font-size: var(--text-seite);
}

.leise {
  max-width: 62ch;
  color: var(--farbe-text-leise);
}

.raster {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--kachel-breite-min), 1fr));
  gap: var(--abstand-4);
  margin-top: var(--abstand-5);
}

.kachel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-3);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: linear-gradient(160deg, var(--farbe-flaeche-hover) 0%, var(--farbe-flaeche) 100%);
}

.kachel__titel {
  margin: 0;
  font-size: var(--text-titel);
}

.kachel__text {
  flex: 1;
  margin: 0;
  color: var(--farbe-text-leise);
}

.verlauf {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-3);
  margin-top: var(--abstand-6);
}

.verlauf__titel {
  margin: 0;
  font-size: var(--text-titel);
}
.schritte { display: flex; flex-wrap: wrap; gap: var(--abstand-2); margin-top: var(--abstand-2); }
</style>
