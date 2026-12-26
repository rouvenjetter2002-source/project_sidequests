<script setup lang="ts">
/* Neue Prüfung: Dauer, Tab-Hinweis und pro Schüler das Niveau. Vorgeschlagen ist das Niveau, mit dem der Schüler zuletzt gelernt hat. */
import { computed, onMounted, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppToggle from '../ui/AppToggle.vue'
import HubLaden from './HubLaden.vue'
import { anzeigename, hubLektionenStandLaden, hubPruefungStarten, hubSchuelerLaden, type HubKlasse, type HubSchueler, type Niveau } from '../../api'
import { PRUEFUNGEN, pruefungenBauen } from '../../api/pruefungFragen'

const props = defineProps<{ klasse: HubKlasse }>()
const emit = defineEmits<{ gestartet: [id: string]; abbrechen: [] }>()

type Wahl = Niveau | 'aus'
const NIVEAUS = [{ id: 'leicht', label: 'Leicht' }, { id: 'mittel', label: 'Mittel' }, { id: 'schwer', label: 'Schwer' }]
const vorlageId = ref(PRUEFUNGEN[0].id)
const vorlage = computed(() => PRUEFUNGEN.find((p) => p.id === vorlageId.value)!)
const minuten = ref('45')
const tabHinweis = ref(true)
const schueler = ref<HubSchueler[]>([])
const wahl = ref<Record<string, Wahl>>({})
const laedt = ref(true)
const fehler = ref('')
const startet = ref(false)
const fragt = ref(false)

onMounted(async () => {
  try {
    const [s, stand] = await Promise.all([hubSchuelerLaden(props.klasse.id), hubLektionenStandLaden(props.klasse.id).catch(() => [])])
    const lektionen = vorlage.value.lektionen.map((l) => l.lektion)
    schueler.value = s
    wahl.value = Object.fromEntries(s.map((x) => {
      const letzte = stand.filter((z) => z.schuelerId === x.id && lektionen.includes(z.lektion)).sort((a, b) => b.aktualisiert.localeCompare(a.aktualisiert))[0]
      return [x.id, letzte?.niveau ?? 'mittel']
    }))
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Die Schüler konnten nicht geladen werden.'
  } finally {
    laedt.value = false
  }
})

const dabei = computed(() => schueler.value.filter((s) => wahl.value[s.id] !== 'aus'))
/** Haben alle dasselbe Niveau, ist es oben gewählt */
const alle = computed({
  get: () => { const n = new Set(dabei.value.map((s) => wahl.value[s.id])); return n.size === 1 ? [...n][0] : '' },
  set: (n: string) => { for (const s of schueler.value) if (wahl.value[s.id] !== 'aus') wahl.value[s.id] = n as Niveau },
})

async function starten() {
  if (startet.value) return
  startet.value = true
  fehler.value = ''
  try {
    const kinder = dabei.value
    const niveaus = kinder.map((s) => wahl.value[s.id] as Niveau)
    const lauf = crypto.getRandomValues(new Uint32Array(1))[0] % 1e9
    const blaetter = pruefungenBauen(vorlage.value.id, niveaus, lauf).map((fragen, i) => ({ schuelerId: kinder[i].id, niveau: niveaus[i], fragen: fragen.map((f) => f.frage), loesungen: fragen.map((f) => f.loesung) }))
    const id = await hubPruefungStarten(props.klasse.id, { vorlage: vorlage.value.id, titel: vorlage.value.name, minuten: Number(minuten.value), tabHinweis: tabHinweis.value }, blaetter)
    emit('gestartet', id)
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Die Prüfung konnte nicht gestartet werden.'
  } finally {
    startet.value = false
    fragt.value = false
  }
}
</script>

<template>
  <section class="starten" aria-label="Neue Prüfung">
    <div class="kopfzeile">
      <h2>Neue Prüfung</h2>
      <AppButton text="Abbrechen" variante="sekundaer" @click="emit('abbrechen')" />
    </div>
    <HubLaden v-if="laedt" text="Schüler werden geladen …" :anzahl="6" />
    <template v-else>
      <div class="feld">
        <h3>Thema</h3>
        <AppPillGroup v-if="PRUEFUNGEN.length > 1" v-model="vorlageId" :optionen="PRUEFUNGEN.map((p) => ({ id: p.id, label: `${p.name}, ${p.klasse}` }))" label="Thema" />
        <p v-else>{{ vorlage.name }}, {{ vorlage.klasse }}</p>
        <p class="leise">10 Aufgaben auf einem Blatt, zu jeder Lektion zwei. Jede Aufgabe prüft ein Lernziel und gibt 1 Punkt. Bei 3 Aufgaben gehört der Rechenweg auf Papier dazu. Jeder Schüler bekommt andere Zahlen.</p>
        <p class="ansehen">Selbst ausprobieren:
          <a v-for="n in NIVEAUS" :key="n.id" :href="`/schueler/pruefung/probe?vorlage=${vorlageId}&niveau=${n.id}`" target="_blank" rel="noopener">{{ n.label }}</a>
        </p>
      </div>
      <div class="feld">
        <h3>Zeit</h3>
        <AppPillGroup v-model="minuten" :optionen="['30', '45', '60', '90'].map((m) => ({ id: m, label: `${m} Minuten` }))" label="Zeit" />
      </div>
      <div class="feld">
        <AppToggle v-model="tabHinweis" label="Zeigen, wenn jemand die Prüfungsseite verlässt" hinweis="Du siehst nur, wie oft und wie lange. Die Schüler lesen das vor dem Start." />
      </div>
      <div class="feld">
        <h3>Niveau</h3>
        <p v-if="!schueler.length" class="leise">In dieser Klasse sind noch keine Schüler.</p>
        <template v-else>
          <div class="zeile zeile--alle"><b>Alle</b><AppPillGroup v-model="alle" :optionen="NIVEAUS" label="Niveau für alle" /></div>
          <div v-for="s in schueler" :key="s.id" class="zeile">
            <span>{{ anzeigename(s) }}</span>
            <AppPillGroup v-model="wahl[s.id]" :optionen="[...NIVEAUS, { id: 'aus', label: 'Nicht dabei' }]" :label="`Niveau für ${anzeigename(s)}`" />
          </div>
        </template>
      </div>
      <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
      <div><AppButton :text="`Für ${dabei.length} Schüler starten`" :gesperrt="!dabei.length || startet" @click="fragt = true" /></div>
    </template>
    <AppModal eingebettet v-model:offen="fragt" titel="Prüfung jetzt starten?">
      <p>{{ dabei.length }} Schüler sehen die Prüfung sofort auf ihrer Startseite. Die {{ minuten }} Minuten laufen, sobald jemand auf «Prüfung starten» tippt.</p>
      <div class="knoepfe">
        <AppButton text="Abbrechen" variante="sekundaer" @click="fragt = false" />
        <AppButton :text="startet ? 'Startet …' : 'Ja, starten'" :gesperrt="startet" @click="starten" />
      </div>
    </AppModal>
  </section>
</template>

<style scoped>
.starten { display: grid; gap: var(--abstand-5); }
.kopfzeile, .zeile { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-2) var(--abstand-4); }
h2, h3, p { margin: 0; }
h2 { font-size: var(--text-gross); }
h3 { font-size: var(--text-normal); }
.feld { display: grid; gap: var(--abstand-2); justify-items: start; }
.zeile { width: 100%; padding-block: var(--abstand-2); border-top: var(--linie-duenn) solid var(--farbe-rand); }
.zeile--alle { border-top: 0; }
.leise { color: var(--farbe-text-leise); }
.ansehen { display: flex; flex-wrap: wrap; gap: var(--abstand-1) var(--abstand-4); }
.ansehen a { color: inherit; font-weight: var(--gewicht-halbfett); }
.fehler { color: var(--farbe-fehler); }
.knoepfe { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--abstand-2); margin-top: var(--abstand-4); }
</style>
