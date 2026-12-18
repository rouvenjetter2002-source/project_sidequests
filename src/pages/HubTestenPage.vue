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

/** Entwurf einer Lektionsstation ansehen (als Lehrperson, ohne zu speichern) */
function oeffneVorschau(niveau: 'leicht' | 'mittel' | 'schwer', schritt = 1) {
  lehrpersonModus.value = true
  testSchuelerId.value = '8'
  router.push(`/schueler/lernen/m6-1-figurenfolgen-terme/${niveau}?vorschau=1${schritt > 1 ? `&schritt=${schritt}` : ''}`)
}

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

      <article v-for="n in (['leicht', 'mittel', 'schwer'] as const)" :key="n" class="kachel">
        <h2 class="kachel__titel">Lektion 1, Station 1 bis 9 ({{ n }})</h2>
        <p class="kachel__text">Die Stationen «Was verändert sich?», «Die nächste Figur bauen» und «Was kommt dazu?» im Niveau «{{ n }}». Bei jedem Öffnen kommen neue Aufgaben.</p>
        <AppButton text="Öffnen" variante="primaer" @click="oeffneVorschau(n)" />
      </article>

      <article v-for="n in (['leicht', 'mittel', 'schwer'] as const)" :key="`s2-${n}`" class="kachel">
        <h2 class="kachel__titel">Lektion 1, Schritt 2, Station 1 bis 4 ({{ n }})</h2>
        <p class="kachel__text">«Die Regel beschreiben»: Regel erkennen, Regel aus Zahlen, Regel in Worten, zwei Reihen vergleichen. Niveau «{{ n }}».</p>
        <AppButton text="Öffnen" variante="primaer" @click="oeffneVorschau(n, 2)" />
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
</style>
