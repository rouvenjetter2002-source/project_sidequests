<script setup lang="ts">
/* Neuer Lehrer-Hub: ein Thema eines eigenen Kurses mit seinen Aufgaben (Liste und Editor) */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppMenue from '../components/ui/AppMenue.vue'
import AppModal from '../components/ui/AppModal.vue'
import HubSichtbarkeit from '../components/hub/HubSichtbarkeit.vue'
import AppPillGroup from '../components/ui/AppPillGroup.vue'
import AppIcon from '../icons/AppIcon.vue'
import HubAufgabeEditor from '../components/hub/HubAufgabeEditor.vue'
import {
  type AusblendArt,
  artName,
  AUFGABENARTEN,
  entwurfKopie,
  hubAufgabeLoeschen,
  hubBilderAufraeumen,
  hubAufgabenLaden,
  hubAufgabeSpeichern,
  hubKursLaden,
  hubThemaLaden,
  leererEntwurf,
  neuKurz,
  zahlMitEinheit,
  type AufgabenEntwurf,
  type HubAufgabe,
  type HubKurs,
  type HubThema,
  farbPunkt,
} from '../api'

const route = useRoute()
const router = useRouter()
const kursId = computed(() => String(route.params.kursId ?? ''))
const themaId = computed(() => String(route.params.themaId ?? ''))

const kurs = ref<HubKurs | null>(null)
const thema = ref<HubThema | null>(null)
const aufgaben = ref<HubAufgabe[]>([])
const laedt = ref(true)
const fehler = ref('')

async function laden() {
  fehler.value = ''
  try {
    const [k, t, a] = await Promise.all([hubKursLaden(kursId.value), hubThemaLaden(themaId.value), hubAufgabenLaden(themaId.value)])
    kurs.value = k
    thema.value = t && t.kursId === kursId.value ? t : null
    aufgaben.value = a
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das Thema konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

/* ---------- Filter nach Stufe ---------- */
const filter = ref('alle')
const filterOptionen = computed(() => {
  const vorhanden = [...new Set(aufgaben.value.map((a) => a.stufe))].sort()
  return [{ id: 'alle', label: `Alle (${aufgaben.value.length})` }, ...vorhanden.map((s) => ({ id: String(s), label: `Stufe ${s}` }))]
})
const gezeigt = computed(() => (filter.value === 'alle' ? aufgaben.value : aufgaben.value.filter((a) => String(a.stufe) === filter.value)))
watch(filterOptionen, (o) => {
  if (!o.some((x) => x.id === filter.value)) filter.value = 'alle'
})

/* ---------- Bearbeiten ---------- */
/** null = Liste zeigen; sonst der Editor (mit id = bestehende Aufgabe ändern) */
const bearbeitung = ref<{ id?: string; start: AufgabenEntwurf; titel: string } | null>(null)
const speichertGerade = ref(false)
const speicherFehler = ref('')

/* Bilder, die vielleicht niemand mehr braucht (neu hochgeladen, ersetzt oder entfernt).
   Nach Speichern oder Abbrechen werden die ungebrauchten gelöscht. */
const vielleichtUngebraucht = new Set<string>()

function bilderVon(a: { bild: { pfad: string } | null; erklaerungBild: { pfad: string } | null }): string[] {
  return [a.bild?.pfad, a.erklaerungBild?.pfad].filter((p): p is string => !!p)
}

function aufraeumen(pfade: string[]) {
  if (!pfade.length) return
  /* Läuft im Hintergrund; klappt es nicht, bleibt höchstens ein Bild zu viel im Speicher */
  hubBilderAufraeumen(pfade).catch(() => undefined)
}

function editorZu() {
  bearbeitung.value = null
  aufraeumen([...vielleichtUngebraucht])
  vielleichtUngebraucht.clear()
}

/* Der Editor hat einen eigenen Schritt im Verlauf (?editor=1): «Zurück» im Browser schliesst ihn und führt zur Aufgabenliste, nicht zur Themenliste */
function editorOeffnen(b: NonNullable<typeof bearbeitung.value>) {
  bearbeitung.value = b
  router.push({ query: { ...route.query, editor: '1' } })
}

/** Editor per Knopf schliessen (Abbrechen) */
function editorSchliessen() {
  if (route.query.editor) router.back()
  else editorZu()
}

watch(
  () => route.query.editor,
  (v) => {
    if (!v && bearbeitung.value) editorZu()
  },
)

function entwurfVon(a: HubAufgabe): AufgabenEntwurf {
  const { id: _id, themaId: _themaId, ...entwurf } = a
  return entwurfKopie(entwurf)
}

/* ---------- Aufgabenart wählen ---------- */
const artWahlOffen = ref(false)

function neu() {
  artWahlOffen.value = true
}

function artGewaehlt(id: string) {
  const art = AUFGABENARTEN.find((x) => x.id === id)
  if (!art?.fertig) return
  artWahlOffen.value = false
  const start = leererEntwurf(art.id)
  /* Neue Aufgaben bekommen die Stufe, die gerade gefiltert ist */
  if (filter.value !== 'alle') start.stufe = Number(filter.value) as AufgabenEntwurf['stufe']
  speicherFehler.value = ''
  editorOeffnen({ start, titel: `Neue Aufgabe: ${artName(art.id)}` })
}

function bearbeiten(a: HubAufgabe) {
  speicherFehler.value = ''
  for (const p of bilderVon(a)) vielleichtUngebraucht.add(p)
  editorOeffnen({ id: a.id, start: entwurfVon(a), titel: `Aufgabe bearbeiten: ${artName(a.art)}` })
}

function kopieren(a: HubAufgabe) {
  speicherFehler.value = ''
  editorOeffnen({ start: entwurfVon(a), titel: 'Kopie bearbeiten' })
}

async function speichern(entwurf: AufgabenEntwurf) {
  if (speichertGerade.value) return
  speichertGerade.value = true
  speicherFehler.value = ''
  try {
    await hubAufgabeSpeichern(themaId.value, entwurf, bearbeitung.value?.id)
    editorZu()
    if (route.query.editor) router.replace({ query: {} })
    await laden()
  } catch (e) {
    speicherFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    speichertGerade.value = false
  }
}

/* ---------- Löschen ---------- */
const zuLoeschen = ref<HubAufgabe | null>(null)
const loeschFehler = ref('')
const loeschtGerade = ref(false)
const loeschenOffen = computed({
  get: () => zuLoeschen.value !== null,
  set: (offen) => {
    if (!offen) zuLoeschen.value = null
  },
})

async function loeschen() {
  if (!zuLoeschen.value || loeschtGerade.value) return
  loeschtGerade.value = true
  loeschFehler.value = ''
  try {
    const bilder = bilderVon(zuLoeschen.value)
    await hubAufgabeLoeschen(zuLoeschen.value.id)
    aufraeumen(bilder)
    zuLoeschen.value = null
    await laden()
  } catch (e) {
    loeschFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    loeschtGerade.value = false
  }
}

/* Erst hier, weil der Beobachter sofort läuft und dafür «bearbeitung» schon da sein muss */
watch(
  themaId,
  () => {
    laedt.value = true
    editorZu()
    if (route.query.editor) router.replace({ query: {} })
    laden()
  },
  { immediate: true },
)
/* Für welche Klassen sichtbar? (Fenster) */
const sichtbarFuer = ref<{ art: AusblendArt; objekt: string; titel: string } | null>(null)
const sichtbarOffen = computed({ get: () => sichtbarFuer.value !== null, set: (v) => { if (!v) sichtbarFuer.value = null } })
</script>

<template>
  <section class="thema">
    <RouterLink :to="`/lehrperson/kurse/${kursId}`" class="zurueck">
      <AppIcon name="winkel-links" :size="18" />
      {{ kurs ? `Alle Themen in ${kurs.name}` : 'Alle Themen' }}
    </RouterLink>

    <p v-if="laedt" class="leise">Thema wird geladen …</p>
    <p v-else-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="!kurs || !thema" class="leise">Dieses Thema gibt es nicht.</p>

    <template v-else>
      <div class="kopf">
        <h1>
          <span class="punkt" :style="{ '--kurs-farbe': farbPunkt(kurs.farbe) }" aria-hidden="true" />
          {{ thema.name }}
        </h1>
        <AppButton v-if="!bearbeitung" text="Neue Aufgabe" icon="plus" @click="neu" />
      </div>

      <HubAufgabeEditor
        v-if="bearbeitung"
        :key="bearbeitung.id ?? bearbeitung.titel"
        :start="bearbeitung.start"
        :titel="bearbeitung.titel"
        :laeuft="speichertGerade"
        :fehler="speicherFehler"
        class="editor"
        @speichern="speichern"
        @abbrechen="editorSchliessen"
        @hochgeladen="vielleichtUngebraucht.add($event)"
      />

      <template v-else>
        <p v-if="aufgaben.length === 0" class="leise">Noch keine Aufgaben. Klicke auf «Neue Aufgabe», um die erste zu erstellen.</p>
        <template v-else>
          <AppPillGroup v-model="filter" :optionen="filterOptionen" label="Nach Stufe filtern" class="filter" />
          <ol class="liste">
            <li v-for="a in gezeigt" :key="a.id" class="zeile">
              <span class="stufe" :title="`Stufe ${a.stufe}`" :style="{ '--stufe-farbe': `var(--rang-${a.stufe})` }">{{ a.stufe }}</span>
              <button type="button" class="zeile__inhalt zeile__knopf" @click="bearbeiten(a)">
                <span class="zeile__name">{{ a.frage }}</span>
                <span class="zeile__anzahl">{{ artName(a.art) }} · <template v-if="a.art === 'stimmt'">Die Aussage {{ a.stimmt ? 'stimmt' : 'stimmt nicht' }}</template><template v-else-if="a.neu">Richtig: {{ neuKurz(a.neu) }}</template><template v-else-if="a.art === 'zahl'">Richtig: {{ zahlMitEinheit(Number(a.zahlWert), a.zahlEinheit) }}</template><template v-else>Richtig: {{ a.antworten[a.richtig] }}</template></span>
              </button>
              <span v-if="a.bild || a.erklaerungBild" class="zeile__symbol" title="Mit Bild"><AppIcon name="bild" :size="18" /><span class="nur-vorlesen">Mit Bild</span></span>
              <span v-if="a.hinweise.length" class="zeile__symbol" :title="a.hinweise.length === 1 ? '1 Hinweis' : `${a.hinweise.length} Hinweise`"><AppIcon name="gluehbirne" :size="18" /><span class="nur-vorlesen">{{ a.hinweise.length === 1 ? '1 Hinweis' : `${a.hinweise.length} Hinweise` }}</span></span>
              <AppMenue
                :label="`Weitere Aktionen: ${a.frage}`"
                :punkte="[
                  { id: 'kopieren', text: 'Kopieren', icon: 'kopieren' },
                  { id: 'sichtbar', text: 'Für Klassen ausblenden', icon: 'auge' },
                  { id: 'loeschen', text: 'Löschen', icon: 'papierkorb', gefahr: true },
                ]"
                @waehle="(id) => (id === 'kopieren' ? kopieren(a) : id === 'sichtbar' ? (sichtbarFuer = { art: 'aufgabe', objekt: a.id, titel: 'Wer sieht diese Aufgabe?' }) : ((zuLoeschen = a), (loeschFehler = '')))"
              />
            </li>
          </ol>
        </template>
      </template>
    </template>

    <AppModal v-model:offen="artWahlOffen" titel="Welche Aufgabenart?" breite="breit">
      <div class="fenster-inhalt">
        <p class="leise">Wähle, wie die Kinder antworten sollen.</p>
        <ul class="arten">
          <li v-for="art in AUFGABENARTEN" :key="art.id">
            <button type="button" class="art" :disabled="!art.fertig" @click="artGewaehlt(art.id)">
              <span class="art__bild" aria-hidden="true"><AppIcon :name="art.icon" :size="28" /></span>
              <span class="art__text">
                <span class="art__name">
                  {{ art.name }}
                  <span v-if="!art.fertig" class="art__bald">bald</span>
                </span>
                <span class="art__satz">{{ art.text }}</span>
              </span>
            </button>
          </li>
        </ul>
      </div>
    </AppModal>

    <AppModal v-model:offen="sichtbarOffen" :titel="sichtbarFuer?.titel ?? ''">
      <div v-if="sichtbarFuer" class="fenster-inhalt">
        <p class="leise">Ausgeblendet ist es für die Kinder der Klasse ganz unsichtbar.</p>
        <HubSichtbarkeit :key="`${sichtbarFuer.art}:${sichtbarFuer.objekt}`" :art="sichtbarFuer.art" :objekt="sichtbarFuer.objekt" />
        <div class="knoepfe">
          <AppButton text="Fertig" @click="sichtbarFuer = null" />
        </div>
      </div>
    </AppModal>

    <AppModal v-model:offen="loeschenOffen" titel="Aufgabe löschen?">
      <div v-if="zuLoeschen" class="fenster-inhalt">
        <p>Möchtest du diese Aufgabe wirklich löschen? Das kann man nicht rückgängig machen.</p>
        <p class="leise">«{{ zuLoeschen.frage }}»</p>
        <p v-if="loeschFehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ loeschFehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="zuLoeschen = null" />
          <AppButton :text="loeschtGerade ? 'Einen Moment …' : 'Ja, löschen'" variante="gefahr" :gesperrt="loeschtGerade" @click="loeschen" />
        </div>
      </div>
    </AppModal>
  </section>
</template>

<style scoped src="./hub-editor.css"></style>

<style scoped>
.editor {
  margin-top: var(--abstand-4);
}

.filter {
  margin-bottom: var(--abstand-3);
}

.zeile__knopf {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.zeile__knopf:hover .zeile__name {
  text-decoration: underline;
}

.zeile__knopf:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.zeile__symbol {
  display: inline-flex;
  flex: none;
  color: var(--farbe-text-leise);
}

.stufe {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border-radius: var(--radius-klein);
  background: var(--stufe-farbe);
  color: var(--farbe-auf-signal);
  font-weight: var(--gewicht-fett);
}
.arten {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--kachel-breite-min), 1fr));
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.arten li {
  display: flex;
}

.art {
  display: flex;
  flex: 1;
  align-items: flex-start;
  gap: var(--abstand-3);
  padding: var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-karte);
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.art:hover:not(:disabled) {
  border-color: var(--farbe-akzent);
  background: var(--farbe-flaeche-hover);
}

.art:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.art:disabled {
  opacity: 0.5;
  cursor: default;
}

.art__bild {
  display: inline-flex;
  flex: none;
  color: var(--farbe-akzent);
}

.art__text {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
}

.art__name {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  font-weight: var(--gewicht-halbfett);
}

.art__bald {
  padding: 0 var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-linie);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-normal);
}

.art__satz {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}
</style>
