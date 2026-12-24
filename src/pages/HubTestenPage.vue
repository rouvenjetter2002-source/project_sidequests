<script setup lang="ts">
/* Lehrer-Hub: «Seite testen». Hier öffnest du die Kinder-Seite wie ein Schüler sie sieht, ohne dass etwas in der Datenbank landet. */
import { anzahlSchritte, LEKTIONEN } from '../api/lektionen'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, pruefstandLaden, typStand, type AufgabenTyp, type BeispielKind, type PruefEintrag } from '../api'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import AppButton from '../components/ui/AppButton.vue'
import AppMenue from '../components/ui/AppMenue.vue'
import AppIcon from '../icons/AppIcon.vue'

const router = useRouter()
const kinder = ref<BeispielKind[]>([])

onMounted(async () => {
  kinder.value = await api.getBeispielKinder()
  typen.value = await api.getAufgabenTypen()
  /* Ohne Prüfstand bleibt die Seite brauchbar; der Aufgaben-Prüfer meldet den Fehler */
  stand.value = await pruefstandLaden().catch(() => null)
})

/* Wie weit die Aufgaben geprüft sind (alle Themen zusammen) */
const typen = ref<AufgabenTyp[]>([])
const stand = ref<PruefEintrag[] | null>(null)
const geprueft = computed(() => typen.value.filter((t) => typStand(t, stand.value ?? []).fertig).length)
const notizen = computed(() => (stand.value ?? []).filter((e) => !e.passt).length)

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
const LEKTIONEN_TESTEN: { stufe: string; lektionen: { id: string; name: string }[] }[] = [
  {
    stufe: '1. Sek',
    lektionen: [
      { id: 'm6-1-figurenfolgen-terme', name: 'Muster und Terme' },
      { id: 'm6-2-wachsende-muster', name: 'Quadratische Muster' },
      { id: 'm6-5-terme-alltag', name: 'Terme im Alltag' },
      { id: 'm6-3-summen-klammern', name: 'Terme umformen' },
      { id: 'm6-6-rechtecke-zahlentricks', name: 'Rechtecke und Zahlentricks' },
    ],
  },
  {
    stufe: '2. Sek',
    lektionen: [
      { id: 'm6-7-folgen-darstellen', name: 'Folgen darstellen' },
      { id: 'm6-8-besondere-folgen', name: 'Besondere Folgen' },
      { id: 'm6-9-mehrere-buchstaben', name: 'Terme mit mehreren Buchstaben' },
    ],
  },
]
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const lektionPunkte = (id: string, n: (typeof NIVEAUS)[number]) => [
  { id: '0', text: 'Ganze Lektion' },
  ...Array.from({ length: anzahlSchritte(LEKTIONEN.find((l) => l.id === id)!, n) }, (_, i) => ({ id: String(i + 1), text: `Schritt ${i + 1}` })),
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

    <h2>Aufgaben prüfen</h2>
    <div class="flaeche pruefen">
      <div>
        <strong>{{ stand ? `${geprueft} von ${typen.length} Aufgabentypen geprüft` : 'Jede Aufgabe ansehen, wie ein Kind sie sieht' }}</strong>
        <p class="leise">Mit Lösung, Rückmeldungen und Hinweisen daneben</p>
      </div>
      <span v-if="stand" class="balken" aria-hidden="true"><span :style="{ width: `${typen.length ? (geprueft / typen.length) * 100 : 0}%` }" /></span>
      <span v-if="notizen" class="notizen">{{ notizen === 1 ? '1 offene Notiz' : `${notizen} offene Notizen` }}</span>
      <AppButton :text="stand?.length ? 'Weiter prüfen' : 'Prüfen'" class="rechts" @click="router.push('/lehrperson/testen/pruefen')" />
    </div>

    <div class="titelzeile">
      <h2>Als Kind ansehen</h2>
      <span v-if="zurueckgesetzt" class="leise" role="status">Erledigt. Alles ist wieder frisch.</span>
      <AppButton text="Verlauf zurücksetzen" variante="sekundaer" groesse="klein" title="Die Test-Kinder haben danach noch keine Aufgabe und keine Lektion gesehen" @click="verlaufZuruecksetzen" />
    </div>
    <div class="kinder">
      <button v-for="k in kinder" :key="k.id" type="button" class="flaeche kind" @click="oeffne(k.id)">
        <span>
          <strong>{{ k.titel }}</strong>
          <span class="leise">{{ k.beschreibung }}</span>
        </span>
        <AppIcon name="winkel-rechts" :size="20" />
      </button>
    </div>

    <template v-for="g in LEKTIONEN_TESTEN" :key="g.stufe">
      <h2>Lektionen {{ g.stufe }}</h2>
      <ul class="lektionen">
        <li v-for="l in g.lektionen" :key="l.id" class="flaeche lektion">
          <strong>{{ l.name }}</strong>
          <div class="niveaus">
            <AppMenue v-for="n in NIVEAUS" :key="n" :punkte="lektionPunkte(l.id, n)" :knopf-text="n" knopf-art="neben" :label="`Lektion «${l.name}», ${n}, öffnen`" @waehle="(s) => oeffneLektion(l.id, n, Number(s))" />
          </div>
        </li>
      </ul>
    </template>
  </section>
</template>

<style scoped>
h1 {
  margin: 0;
  font-size: var(--text-seite);
}

h2 {
  margin: var(--abstand-5) 0 var(--abstand-3);
  font-size: var(--text-gross);
}

p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.flaeche {
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
}

.pruefen,
.titelzeile,
.niveaus {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3) var(--abstand-4);
}

.pruefen {
  padding: var(--abstand-4) var(--abstand-5);
}

.rechts {
  margin-left: auto;
}

.balken {
  flex: 1;
  min-width: var(--pruefer-balken);
  height: var(--abstand-2);
  overflow: hidden;
  border-radius: var(--radius-rund);
  background: var(--farbe-rand);
}

.balken span {
  display: block;
  height: 100%;
  background: var(--farbe-akzent);
}

.notizen {
  color: var(--farbe-warn);
  font-size: var(--text-klein);
}

.kinder {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(var(--menue-breite), 1fr));
  gap: var(--abstand-3);
}

.kind {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-2);
  padding: var(--abstand-4) var(--abstand-5);
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.kind > span {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
}

.kind:hover {
  background: var(--flaeche-verlauf-hover);
}

.kind:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.titelzeile {
  margin: var(--abstand-5) 0 var(--abstand-3);
}

.titelzeile h2 {
  margin: 0 auto 0 0;
}

.lektionen {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--klassenkarte-breite), 1fr));
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.lektion {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--abstand-3);
  padding: var(--abstand-4) var(--abstand-5);
}

.niveaus {
  gap: var(--abstand-2);
}
</style>
