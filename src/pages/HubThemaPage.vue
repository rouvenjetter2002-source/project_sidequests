<script setup lang="ts">
/* Neuer Lehrer-Hub: ein Thema eines eigenen Kurses mit seinen Aufgaben (Liste und Editor) */
import HubLaden from '../components/hub/HubLaden.vue'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppMenue, { type MenuePunkt } from '../components/ui/AppMenue.vue'
import AppModal from '../components/ui/AppModal.vue'
import HubSichtbarkeit from '../components/hub/HubSichtbarkeit.vue'
import AppPillGroup from '../components/ui/AppPillGroup.vue'
import AppLeer from '../components/ui/AppLeer.vue'
import HubAufgabeVorschau from '../components/hub/HubAufgabeVorschau.vue'
import AppTabs from '../components/ui/AppTabs.vue'
import HubMaterialien from '../components/hub/HubMaterialien.vue'
import { alsSchuelerAnsehen } from '../composables/testSchueler'
import HubViele from '../components/hub/HubViele.vue'
import HubVorlagen from '../components/hub/HubVorlagen.vue'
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
  hubAufgabenOrdnen,
  hubAufgabenStatistikLaden,
  umsetzen,
  type AufgabenStatistik,
  type AufgabenEntwurf,
  type HubAufgabe,
  type HubKurs,
  type HubThema,
  farbPunkt,
  materialienText,
} from '../api'

const route = useRoute()
const router = useRouter()
const kursId = computed(() => String(route.params.kursId ?? ''))
const themaId = computed(() => String(route.params.themaId ?? ''))

const kurs = ref<HubKurs | null>(null)
const thema = ref<HubThema | null>(null)
const aufgaben = ref<HubAufgabe[]>([])
const laedt = ref(true)
/** «Lernen» = Materialien, «Sidequests» = Aufgaben. Beim Öffnen kommt, was schon Inhalt hat, sonst «Lernen». */
const bereich = ref('lernen')
const BEREICHE = [{ id: 'lernen', label: 'Lernen' }, { id: 'sidequests', label: 'Sidequests' }]
const anzahlMaterialien = ref(0)
const materialien = ref<InstanceType<typeof HubMaterialien> | null>(null)
/** Bei eigenen Themen in einem Grundkurs steht das Thema bei den Schülern im Grundkurs */
const ansehen = () => alsSchuelerAnsehen(`/schueler/lektionen/${kurs.value?.grundkurs ?? kursId.value}/${themaId.value}`)
const fehler = ref('')

async function laden() {
  fehler.value = ''
  try {
    const [k, t, a] = await Promise.all([hubKursLaden(kursId.value), hubThemaLaden(themaId.value), hubAufgabenLaden(themaId.value)])
    kurs.value = k
    thema.value = t && t.kursId === kursId.value ? t : null
    aufgaben.value = a
    anzahlMaterialien.value = t?.anzahlMaterialien ?? 0
    if (laedt.value) bereich.value = a.length && !anzahlMaterialien.value ? 'sidequests' : 'lernen'
    /* Die Zahlen sind Zugabe: ohne sie geht die Liste trotzdem */
    statistik.value = await hubAufgabenStatistikLaden(a.map((x) => x.id)).catch(() => new Map())
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das Thema konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

/* ---------- Suchen und filtern (Stufe, Art, Wort) ---------- */
const filter = ref('alle')
const artFilter = ref('alle')
const suche = ref('')
const filterOptionen = computed(() => {
  const vorhanden = [...new Set(aufgaben.value.map((a) => a.stufe))].sort()
  return [{ id: 'alle', label: `Alle (${aufgaben.value.length})` }, ...vorhanden.map((s) => ({ id: String(s), label: `Level ${s}` }))]
})
const vorhandeneArten = computed(() => [...new Set(aufgaben.value.map((a) => a.art))])
const wort = computed(() => suche.value.trim().toLocaleLowerCase('de-CH'))
const gezeigt = computed(() =>
  aufgaben.value.filter(
    (a) =>
      (filter.value === 'alle' || String(a.stufe) === filter.value) &&
      (artFilter.value === 'alle' || a.art === artFilter.value) &&
      (!wort.value || [a.frage, ...a.antworten, a.erklaerung].join(' ').toLocaleLowerCase('de-CH').includes(wort.value)),
  ),
)
watch(filterOptionen, (o) => {
  if (!o.some((x) => x.id === filter.value)) filter.value = 'alle'
})
watch(vorhandeneArten, (arten) => {
  if (artFilter.value !== 'alle' && !arten.some((x) => x === artFilter.value)) artFilter.value = 'alle'
})

/* ---------- Reihenfolge: ziehen oder «nach oben / unten», immer innerhalb einer Stufe ---------- */
const sortierbar = computed(() => artFilter.value === 'alle' && !wort.value)
const gezogen = ref<string | null>(null)
const ordnenFehler = ref('')

async function setze(vonId: string, nachId: string) {
  const von = aufgaben.value.findIndex((a) => a.id === vonId)
  const nach = aufgaben.value.findIndex((a) => a.id === nachId)
  const stufe = aufgaben.value[von]?.stufe
  if (stufe === undefined || aufgaben.value[nach]?.stufe !== stufe) return
  const vorher = aufgaben.value
  const neu = umsetzen(vorher, von, nach)
  if (neu === vorher) return
  aufgaben.value = neu
  ordnenFehler.value = ''
  try {
    await hubAufgabenOrdnen(neu.filter((a) => a.stufe === stufe).map((a) => a.id))
  } catch (e) {
    aufgaben.value = vorher
    ordnenFehler.value = e instanceof Error ? e.message : 'Die Reihenfolge konnte nicht gespeichert werden.'
  }
}

function nachbar(a: HubAufgabe, richtung: -1 | 1): HubAufgabe | undefined {
  const gleiche = aufgaben.value.filter((x) => x.stufe === a.stufe)
  return gleiche[gleiche.findIndex((x) => x.id === a.id) + richtung]
}

function fallenLassen(zielId: string) {
  if (gezogen.value) setze(gezogen.value, zielId)
  gezogen.value = null
}

/* ---------- Statistik, Vorschau, Menü, Fenster ---------- */
const statistik = ref(new Map<string, AufgabenStatistik>())

const vorschau = ref<HubAufgabe | null>(null)
const vorschauOffen = computed({ get: () => vorschau.value !== null, set: (v) => { if (!v) vorschau.value = null } })
const vieleOffen = ref(false)
const vorlagenOffen = ref(false)

async function eingefuegt() {
  vieleOffen.value = false
  vorlagenOffen.value = false
  await laden()
}

function menue(a: HubAufgabe): MenuePunkt[] {
  const punkte: MenuePunkt[] = [{ id: 'kopieren', text: 'Duplizieren', icon: 'kopieren' }]
  if (sortierbar.value && nachbar(a, -1)) punkte.push({ id: 'hoch', text: 'Nach oben', icon: 'pfeil-oben' })
  if (sortierbar.value && nachbar(a, 1)) punkte.push({ id: 'runter', text: 'Nach unten', icon: 'pfeil-unten' })
  punkte.push({ id: 'sichtbar', text: 'Für Klassen ausblenden', icon: 'auge-zu' }, { id: 'loeschen', text: 'Löschen', icon: 'papierkorb', gefahr: true })
  return punkte
}

function waehle(id: string, a: HubAufgabe) {
  if (id === 'kopieren') kopieren(a)
  else if (id === 'hoch' || id === 'runter') {
    const ziel = nachbar(a, id === 'hoch' ? -1 : 1)
    if (ziel) setze(a.id, ziel.id)
  } else if (id === 'sichtbar') sichtbarFuer.value = { art: 'aufgabe', objekt: a.id, titel: 'Wer sieht diese Aufgabe?' }
  else {
    zuLoeschen.value = a
    loeschFehler.value = ''
  }
}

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
    /* Die Bilder bleiben, solange die Aufgabe im Papierkorb liegt */
    await hubAufgabeLoeschen(zuLoeschen.value.id)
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

    <HubLaden v-if="laedt" text="Thema wird geladen …" />
    <p v-else-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="!kurs || !thema" class="leise">Dieses Thema gibt es nicht.</p>

    <template v-else>
      <header class="held" :style="{ '--kurs-farbe': farbPunkt(kurs.farbe) }">
        <div>
          <h1>{{ thema.name }}</h1>
          <p class="leise">{{ aufgaben.length === 1 ? '1 Aufgabe' : `${aufgaben.length} Aufgaben` }} · {{ materialienText(anzahlMaterialien) }}</p>
        </div>
        <div v-if="bereich === 'lernen'" class="held__knoepfe">
          <AppButton text="Material hinzufügen" icon="plus" @click="materialien?.neu()" />
          <AppButton text="Als Schüler ansehen" icon="auge" variante="sekundaer" @click="ansehen" />
        </div>
        <div v-else-if="!bearbeitung" class="held__knoepfe">
          <AppButton text="Neue Aufgabe" icon="plus" @click="neu" />
          <AppButton text="Viele einfügen" icon="hochladen" variante="sekundaer" @click="vieleOffen = true" />
          <AppButton text="Aus Grundkurs" icon="kopieren" variante="sekundaer" @click="vorlagenOffen = true" />
          <AppButton
            v-if="aufgaben.length"
            text="Als Live-Quiz spielen"
            icon="abspielen"
            variante="sekundaer"
            @click="router.push({ path: '/lehrperson/live-quiz', query: { kurs: kursId, thema: themaId } })"
          />
        </div>
      </header>

      <AppTabs v-if="!bearbeitung" v-model="bereich" :reiter="BEREICHE" label="Bereiche des Themas" art="felder" class="bereiche" />
      <HubMaterialien v-if="bereich === 'lernen'" ref="materialien" :ziel="{ themaId }" @anzahl="anzahlMaterialien = $event" />

      <HubAufgabeEditor
        v-else-if="bearbeitung"
        :key="bearbeitung.id ?? bearbeitung.titel"
        :start="bearbeitung.start"
        :titel="bearbeitung.titel"
        :laeuft="speichertGerade"
        :fehler="speicherFehler"
        :kurs-name="kurs?.name"
        :thema-name="thema?.name"
        :farbe="kurs?.farbe"
        class="editor"
        @speichern="speichern"
        @abbrechen="editorSchliessen"
        @hochgeladen="vielleichtUngebraucht.add($event)"
      />

      <template v-else>
        <AppLeer v-if="aufgaben.length === 0" icon="stift" titel="Noch keine Aufgaben" text="Erstelle eine Aufgabe, füge viele aus Word oder Excel ein oder übernimm welche aus einem Grundkurs.">
          <AppButton text="Erste Aufgabe erstellen" icon="plus" @click="neu" />
        </AppLeer>
        <template v-else>
          <div class="werkzeuge">
            <label class="suche">
              <AppIcon name="suche" :size="18" />
              <input v-model="suche" type="search" placeholder="Wort suchen" aria-label="Aufgaben durchsuchen" />
            </label>
            <select v-model="artFilter" class="art-wahl" aria-label="Nach Aufgabenart filtern">
              <option value="alle">Alle Arten</option>
              <option v-for="art in vorhandeneArten" :key="art" :value="art">{{ artName(art) }}</option>
            </select>
          </div>
          <AppPillGroup v-model="filter" :optionen="filterOptionen" label="Nach Level filtern" class="filter" />
          <p v-if="ordnenFehler" class="meldung" role="alert">{{ ordnenFehler }}</p>
          <p v-if="gezeigt.length === 0" class="leise">Keine Aufgabe passt zu deiner Suche.</p>
          <ol v-else class="liste">
            <li
              v-for="a in gezeigt"
              :key="a.id"
              class="zeile"
              :class="{ 'zeile--gezogen': gezogen === a.id }"
              :draggable="sortierbar"
              @dragstart="gezogen = a.id"
              @dragend="gezogen = null"
              @dragover.prevent
              @drop.prevent="fallenLassen(a.id)"
            >
              <span v-if="sortierbar" class="griff" title="Zum Sortieren ziehen" aria-hidden="true"><AppIcon name="ziehen" :size="18" /></span>
              <span class="stufe" :title="`Level ${a.stufe}`" :style="{ '--stufe-farbe': `var(--rang-${a.stufe})` }">{{ a.stufe }}</span>
              <button type="button" class="zeile__inhalt zeile__knopf" @click="bearbeiten(a)">
                <span class="zeile__name">{{ a.frage }}</span>
                <span class="zeile__anzahl">{{ artName(a.art) }} · <template v-if="a.art === 'stimmt'">Die Aussage {{ a.stimmt ? 'stimmt' : 'stimmt nicht' }}</template><template v-else-if="a.neu">Richtig: {{ neuKurz(a.neu) }}</template><template v-else-if="a.art === 'zahl'">Richtig: {{ zahlMitEinheit(Number(a.zahlWert), a.zahlEinheit) }}</template><template v-else>Richtig: {{ a.antworten[a.richtig] }}</template></span>
              </button>
              <span
                v-if="statistik.get(a.id)"
                class="stat"
                :class="{ 'stat--schwer': statistik.get(a.id)!.richtig * 2 < statistik.get(a.id)!.kinder }"
                title="So viele Schüler hatten die Aufgabe beim letzten Mal richtig"
              >{{ statistik.get(a.id)!.richtig }} von {{ statistik.get(a.id)!.kinder }} richtig</span>
              <span v-if="a.bild || a.erklaerungBild" class="zeile__symbol" title="Mit Bild"><AppIcon name="bild" :size="18" /><span class="nur-vorlesen">Mit Bild</span></span>
              <span v-if="a.hinweise.length" class="zeile__symbol" :title="a.hinweise.length === 1 ? '1 Hinweis' : `${a.hinweise.length} Hinweise`"><AppIcon name="gluehbirne" :size="18" /><span class="nur-vorlesen">{{ a.hinweise.length === 1 ? '1 Hinweis' : `${a.hinweise.length} Hinweise` }}</span></span>
              <AppButton :text="`So sieht es der Schüler: ${a.frage}`" icon="auge" nur-icon groesse="klein" variante="sekundaer" @click="vorschau = a" />
              <AppMenue :label="`Weitere Aktionen: ${a.frage}`" :punkte="menue(a)" @waehle="waehle($event, a)" />
            </li>
          </ol>
        </template>
      </template>
    </template>

    <AppModal v-model:offen="vorschauOffen" titel="So sieht es der Schüler" breite="breit">
      <HubAufgabeVorschau v-if="vorschau" :key="vorschau.id" :entwurf="vorschau" :kurs-name="kurs?.name" :thema-name="thema?.name" :farbe="kurs?.farbe" ohne-titel />
    </AppModal>

    <AppModal v-model:offen="vieleOffen" titel="Viele Aufgaben einfügen" breite="breit">
      <HubViele v-if="vieleOffen" :thema-id="themaId" @fertig="eingefuegt" @abbrechen="vieleOffen = false" />
    </AppModal>

    <AppModal v-model:offen="vorlagenOffen" titel="Aus einem Grundkurs übernehmen" breite="breit">
      <HubVorlagen v-if="vorlagenOffen" :thema-id="themaId" @fertig="eingefuegt" @abbrechen="vorlagenOffen = false" />
    </AppModal>

    <AppModal v-model:offen="artWahlOffen" titel="Welche Aufgabenart?" breite="breit">
      <div class="fenster-inhalt">
        <p class="leise">Wähle, wie die Schüler antworten sollen.</p>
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
        <p class="leise">Ausgeblendet ist es für die Schüler der Klasse ganz unsichtbar.</p>
        <HubSichtbarkeit :key="`${sichtbarFuer.art}:${sichtbarFuer.objekt}`" :art="sichtbarFuer.art" :objekt="sichtbarFuer.objekt" />
        <div class="knoepfe">
          <AppButton text="Fertig" @click="sichtbarFuer = null" />
        </div>
      </div>
    </AppModal>

    <AppModal v-model:offen="loeschenOffen" titel="Aufgabe löschen?">
      <div v-if="zuLoeschen" class="fenster-inhalt">
        <p>Die Aufgabe kommt in den Papierkorb. Auf der Kursseite kannst du sie zurückholen.</p>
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
.bereiche {
  margin-bottom: var(--abstand-4);
}

.editor {
  margin-top: var(--abstand-4);
}

.filter {
  margin-bottom: var(--abstand-3);
}

.held {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
  margin: var(--abstand-2) 0 var(--abstand-4);
  padding: var(--abstand-4);
  border-left: var(--abstand-2) solid var(--kurs-farbe);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--schatten-flaeche);
}

.held__knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.werkzeuge {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
  margin-bottom: var(--abstand-3);
}

.suche {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--abstand-2);
  max-width: 22rem;
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-klein);
  background: var(--farbe-feld);
  color: var(--farbe-text-leise);
}

.suche input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: none;
  color: var(--farbe-text);
  font: inherit;
}

.suche:focus-within {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.suche input:focus {
  outline: 0;
}

.griff {
  display: inline-flex;
  flex: none;
  color: var(--farbe-text-leise);
  cursor: grab;
}

.zeile--gezogen {
  opacity: 0.5;
}

.stat {
  flex: none;
  padding: 0 var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-akzent-sanft);
  font-size: var(--text-klein);
  white-space: nowrap;
}

.stat--schwer {
  background: var(--farbe-warn-sanft);
}

/* Handy: die Frage bekommt die ganze Breite, Knöpfe rücken darunter */
@media (max-width: 640px) {
  .zeile {
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .zeile__knopf {
    flex: 1 1 70%;
  }

  .griff,
  .zeile__symbol {
    display: none;
  }

  .stat {
    margin-right: auto;
  }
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
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.art:hover:not(:disabled) {
  border-color: var(--farbe-akzent);
  background: var(--hub-knopf-ruhig-hover);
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
