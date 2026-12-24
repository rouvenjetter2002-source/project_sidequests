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
const themaNamen = ref(new Map<string, string>())

onMounted(async () => {
  kinder.value = await api.getBeispielKinder()
  typen.value = await api.getAufgabenTypen()
  const themen = await Promise.all([...new Set(LEKTIONEN.map((l) => l.fachId))].map((f) => api.getThemen(f)))
  themaNamen.value = new Map(themen.flat().map((t) => [t.id, t.name]))
  /* Ohne Prüfstand bleibt die Seite brauchbar; der Aufgaben-Prüfer meldet den Fehler */
  stand.value = await pruefstandLaden().catch(() => null)
})

/* Wie weit die Aufgaben geprüft sind (alle Themen zusammen) */
const typen = ref<AufgabenTyp[]>([])
const stand = ref<PruefEintrag[] | null>(null)
const geprueft = computed(() => typen.value.filter((t) => typStand(t, stand.value ?? []).fertig).length)
/** Pro Kurs die Themen mit Aufgaben und wie weit sie geprüft sind */
const kurse = computed(() =>
  [...new Map(typen.value.map((t) => [t.fachId, t.fachName]))].map(([id, name]) => ({
    id,
    name,
    themen: [...new Map(typen.value.filter((t) => t.fachId === id).map((t) => [t.themaId, t.themaName]))].map(([themaId, thema]) => {
      const liste = typen.value.filter((t) => t.themaId === themaId)
      return { id: themaId, name: thema, gesamt: liste.length, fertig: liste.filter((t) => typStand(t, stand.value ?? []).fertig).length }
    }),
  })),
)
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
/** Alle Lektionen, auch die noch nicht freigegebenen: nach Thema, darin nach Klasse */
const lektionsThemen = computed(() =>
  [...new Set(LEKTIONEN.filter((l) => !l.ersetzt).map((l) => l.themaId))].map((themaId) => {
    const liste = LEKTIONEN.filter((l) => !l.ersetzt && l.themaId === themaId)
    return {
      themaId,
      name: themaNamen.value.get(themaId) ?? '',
      klassen: [...new Set(liste.map((l) => l.klasse))].map((klasse) => ({ klasse, lektionen: liste.filter((l) => l.klasse === klasse) })),
    }
  }),
)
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

    <div class="titelzeile">
      <h2>Aufgaben prüfen</h2>
      <span v-if="notizen" class="notizen">{{ notizen === 1 ? '1 offene Notiz' : `${notizen} offene Notizen` }}</span>
      <span v-if="stand" class="leise gesamt">{{ geprueft }} von {{ typen.length }} Aufgabentypen geprüft</span>
      <AppButton :text="stand?.length ? 'Weiter prüfen' : 'Prüfen'" groesse="klein" @click="router.push('/lehrperson/testen/pruefen')" />
    </div>
    <div class="kurse">
      <section v-for="k in kurse" :key="k.id" class="flaeche kurs">
        <h3>{{ k.name }}</h3>
        <RouterLink v-for="t in k.themen" :key="t.id" :to="{ path: '/lehrperson/testen/pruefen', query: { thema: t.id } }" class="thema">
          <span class="thema__name">{{ t.name }}</span>
          <span class="balken" aria-hidden="true"><span :style="{ width: `${(t.fertig / t.gesamt) * 100}%` }" /></span>
          <span class="thema__zahl">{{ t.fertig }} von {{ t.gesamt }}</span>
        </RouterLink>
      </section>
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

    <h2>Lektionen</h2>
    <section v-for="t in lektionsThemen" :key="t.themaId" class="flaeche lektionsthema">
      <h3>{{ t.name }}</h3>
      <div v-for="g in t.klassen" :key="g.klasse" class="klassenstufe">
        <h4>{{ g.klasse }}</h4>
        <ul class="lektionen">
          <li v-for="l in g.lektionen" :key="l.id" class="lektion">
            <strong>{{ l.name }}</strong>
            <div class="niveaus">
              <AppMenue v-for="n in NIVEAUS" :key="n" :punkte="lektionPunkte(l.id, n)" :knopf-text="n" knopf-art="neben" :label="`Lektion «${l.name}», ${n}, öffnen`" @waehle="(s) => oeffneLektion(l.id, n, Number(s))" />
            </div>
          </li>
        </ul>
      </div>
    </section>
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

.titelzeile,
.niveaus {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3) var(--abstand-4);
}

.balken {
  width: var(--pruefer-balken);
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

.kurse {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(var(--klassenkarte-breite), 1fr));
  align-items: start;
  gap: var(--abstand-3);
}

.kurs,
.lektionsthema {
  padding: var(--abstand-4) var(--abstand-5);
}

.lektionsthema + .lektionsthema {
  margin-top: var(--abstand-3);
}

h3,
h4 {
  margin: 0;
}

h4 {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.thema {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement-klein);
  margin-inline: calc(-1 * var(--abstand-2));
  padding: 0 var(--abstand-2);
  border-radius: var(--radius-klein);
  color: var(--farbe-text);
  text-decoration: none;
}

.kurs h3 {
  margin-bottom: var(--abstand-2);
}

.thema:hover {
  background: var(--farbe-zeile-hover);
}

.thema:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.thema__name {
  flex: 1;
}

.thema__zahl {
  min-width: 4.5rem;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  text-align: right;
}

.klassenstufe {
  margin-top: var(--abstand-4);
}

.lektionen {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
  gap: var(--abstand-4) var(--abstand-5);
  margin: var(--abstand-2) 0 0;
  padding: 0;
  list-style: none;
}

.lektion {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
}

.niveaus {
  gap: var(--abstand-2);
}

@media (max-width: 760px) {
  .gesamt,
  .thema .balken {
    display: none;
  }
}
</style>
