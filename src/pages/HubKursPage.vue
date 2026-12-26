<script setup lang="ts">
/* Neuer Lehrer-Hub: ein eigener Kurs mit seinen Themen (erstellen, umbenennen, ordnen, löschen) */
import HubLaden from '../components/hub/HubLaden.vue'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppModal from '../components/ui/AppModal.vue'
import AppMenue from '../components/ui/AppMenue.vue'
import AppLeer from '../components/ui/AppLeer.vue'
import HubPapierkorb from '../components/hub/HubPapierkorb.vue'
import HubThemaSichtbarkeit from '../components/hub/HubThemaSichtbarkeit.vue'
import AppIcon from '../icons/AppIcon.vue'
import { alsSchuelerAnsehen } from '../composables/testSchueler'
import {
  type ThemaWahl,
  hubKursLaden,
  hubThemaErstellen,
  hubThemaLoeschen,
  hubThemaUmbenennen,
  hubThemenLaden,
  hubThemenOrdnen,
  themennameFehler,
  THEMENNAME_MAX,
  verschieben,
  umsetzen,
  hubKlassenLaden,
  hubKlassenMitKurs,
  hubKursSchalten,
  hubKurseLaden,
  kursAlsDatei,
  type HubKlasse,
  type HubKurs,
  type HubThema,
  farbPunkt,
  materialienText,
  kursMitBereich,
} from '../api'

const route = useRoute()
const router = useRouter()
const kursId = computed(() => String(route.params.kursId ?? ''))

const kurs = ref<HubKurs | null>(null)
const themen = ref<HubThema[]>([])
const laedt = ref(true)
const fehler = ref('')
/** Fehler beim Verschieben (die Liste bleibt sichtbar) */
const ordnenFehler = ref('')
/** Hat dieser Kurs den Bereich «Soundcheck»? */
const soundcheck = ref(false)
/** Hat dieser Kurs den Bereich «Schlussprojekt»? */
const schlussprojekt = ref(false)

async function laden() {
  fehler.value = ''
  try {
    /* Klappt die Abfrage für die besonderen Bereiche nicht, geht der Kurs trotzdem auf */
    const [k, t, sc, sp] = await Promise.all([hubKursLaden(kursId.value), hubThemenLaden(kursId.value), kursMitBereich(kursId.value, 'soundcheck').catch(() => null), kursMitBereich(kursId.value, 'schlussprojekt').catch(() => null)])
    soundcheck.value = sc !== null
    schlussprojekt.value = sp !== null
    kurs.value = k
    themen.value = t
    await klassenLaden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Der Kurs konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

/* ---------- Welche Klassen haben den Kurs? ---------- */
const klassen = ref<HubKlasse[]>([])
const mitKurs = ref(new Set<string>())
/** Eigene Themen in einem Grundkurs: dafür wird nichts verteilt */
const istBegleit = ref(true)
const klasseLaeuft = ref('')

async function klassenLaden() {
  const [alle, eigene, mit] = await Promise.all([hubKlassenLaden(), hubKurseLaden(), hubKlassenMitKurs(kursId.value)])
  klassen.value = alle
  istBegleit.value = !eigene.some((k) => k.id === kursId.value)
  mitKurs.value = new Set(mit)
}

async function verteilen(klasseId: string) {
  if (klasseLaeuft.value) return
  klasseLaeuft.value = klasseId
  ordnenFehler.value = ''
  const an = !mitKurs.value.has(klasseId)
  try {
    await hubKursSchalten(klasseId, { kursId: kursId.value }, an)
    const neu = new Set(mitKurs.value)
    if (an) neu.add(klasseId)
    else neu.delete(klasseId)
    mitKurs.value = neu
  } catch (e) {
    ordnenFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    klasseLaeuft.value = ''
  }
}

/* ---------- Als Datei sichern ---------- */
const exportiert = ref(false)

async function exportieren() {
  if (!kurs.value || exportiert.value) return
  exportiert.value = true
  ordnenFehler.value = ''
  try {
    const datei = await kursAlsDatei(kurs.value)
    const url = URL.createObjectURL(new Blob([JSON.stringify(datei)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `Kurs ${kurs.value.name.replace(/[\\/:*?"<>|]/g, '-')}.json`
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    ordnenFehler.value = e instanceof Error ? e.message : 'Die Datei konnte nicht erstellt werden.'
  } finally {
    exportiert.value = false
  }
}

const korbOffen = ref(false)

watch(kursId, () => {
  laedt.value = true
  laden()
}, { immediate: true })

function aufgabenText(n: number): string {
  if (n === 0) return 'Noch keine Aufgaben'
  return n === 1 ? '1 Aufgabe' : `${n} Aufgaben`
}

async function reihenfolge(neu: HubThema[]) {
  const vorher = themen.value
  if (neu === vorher) return
  themen.value = neu
  ordnenFehler.value = ''
  try {
    await hubThemenOrdnen(neu.map((t) => t.id))
  } catch (e) {
    themen.value = vorher
    ordnenFehler.value = e instanceof Error ? e.message : 'Die Reihenfolge konnte nicht gespeichert werden.'
  }
}
const schiebe = (i: number, richtung: -1 | 1) => reihenfolge(verschieben(themen.value, i, richtung))

/* Ziehen mit der Maus (auf dem Tablet gehen die Einträge im Menü) */
const gezogen = ref<number | null>(null)
function fallenLassen(ziel: number) {
  if (gezogen.value !== null) reihenfolge(umsetzen(themen.value, gezogen.value, ziel))
  gezogen.value = null
}

function menue(i: number) {
  return [
    ...(i > 0 ? [{ id: 'hoch', text: 'Nach oben', icon: 'pfeil-oben' as const }] : []),
    ...(i < themen.value.length - 1 ? [{ id: 'runter', text: 'Nach unten', icon: 'pfeil-unten' as const }] : []),
    { id: 'sichtbar', text: 'Wer sieht das Thema?', icon: 'auge' as const },
    { id: 'umbenennen', text: 'Umbenennen', icon: 'stift' as const },
    { id: 'loeschen', text: 'Löschen', icon: 'papierkorb' as const, gefahr: true },
  ]
}

function waehle(id: string, t: HubThema, i: number) {
  if (id === 'hoch') schiebe(i, -1)
  else if (id === 'runter') schiebe(i, 1)
  else if (id === 'sichtbar') sichtbarFuer.value = { id: t.id, titel: `Wer sieht «${t.name}»?`, inhalt: { lernen: true, sidequests: t.anzahlAufgaben > 0 } }
  else oeffne(t, id === 'loeschen')
}

const anzahlAufgaben = computed(() => themen.value.reduce((n, t) => n + t.anzahlAufgaben, 0))

/* ---------- Fenster: neues Thema, umbenennen, löschen ---------- */
const fensterOffen = ref(false)
const bearbeitet = ref<HubThema | null>(null)
const loeschenFragen = ref(false)
const name = ref('')
const versucht = ref(false)
const fensterFehler = ref('')
const laeuft = ref(false)

const nameFehler = computed(() => (versucht.value ? (themennameFehler(name.value) ?? undefined) : undefined))
const fensterTitel = computed(() => (loeschenFragen.value ? 'Thema löschen?' : bearbeitet.value ? 'Thema umbenennen' : 'Neues Thema'))

function oeffne(thema: HubThema | null, loeschen = false) {
  bearbeitet.value = thema
  name.value = thema?.name ?? ''
  loeschenFragen.value = loeschen
  versucht.value = false
  fensterFehler.value = ''
  fensterOffen.value = true
}

async function speichern() {
  versucht.value = true
  fensterFehler.value = ''
  if (themennameFehler(name.value) || laeuft.value) return
  laeuft.value = true
  try {
    if (bearbeitet.value) await hubThemaUmbenennen(bearbeitet.value.id, name.value)
    else await hubThemaErstellen(kursId.value, name.value, themen.value.length)
    fensterOffen.value = false
    await laden()
  } catch (e) {
    fensterFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

async function loeschen() {
  if (!bearbeitet.value || laeuft.value) return
  laeuft.value = true
  fensterFehler.value = ''
  try {
    await hubThemaLoeschen(bearbeitet.value.id)
    fensterOffen.value = false
    await laden()
  } catch (e) {
    fensterFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
/* Für welche Klassen sichtbar? (Fenster) */
const sichtbarFuer = ref<{ id: string; titel: string; inhalt: ThemaWahl['inhalt'] } | null>(null)
const sichtbarOffen = computed({ get: () => sichtbarFuer.value !== null, set: (v) => { if (!v) sichtbarFuer.value = null } })
</script>

<template>
  <section class="kurs">
    <RouterLink to="/lehrperson/kurse" class="zurueck">
      <AppIcon name="winkel-links" :size="18" />
      Alle Kurse
    </RouterLink>

    <HubLaden v-if="laedt" text="Kurs wird geladen …" />
    <p v-else-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="!kurs" class="leise">Diesen Kurs gibt es nicht.</p>

    <template v-else>
      <header class="held" :style="{ '--kurs-farbe': farbPunkt(kurs.farbe) }">
        <div>
          <h1>{{ kurs.name }}</h1>
          <p class="leise">{{ themen.length === 1 ? '1 Thema' : `${themen.length} Themen` }} · {{ aufgabenText(anzahlAufgaben) }}</p>
        </div>
        <div class="held__knoepfe">
          <AppButton text="Neues Thema" icon="plus" @click="oeffne(null)" />
          <AppButton :text="exportiert ? 'Einen Moment …' : 'Als Datei sichern'" icon="herunterladen" variante="sekundaer" :gesperrt="exportiert" @click="exportieren" />
          <AppButton text="Papierkorb" icon="papierkorb" variante="sekundaer" @click="korbOffen = true" />
        </div>
      </header>

      <p v-if="ordnenFehler" class="meldung" role="alert">
        <AppIcon name="warnung" :size="18" />
        {{ ordnenFehler }}
      </p>

      <div v-if="!istBegleit" class="klassen">
        <h2>Diesen Kurs sehen</h2>
        <p v-if="!klassen.length" class="leise">Du hast noch keine Klasse.</p>
        <div v-else class="klassen__liste">
          <button
            v-for="k in klassen"
            :key="k.id"
            type="button"
            class="klasse"
            :class="{ 'klasse--an': mitKurs.has(k.id) }"
            :aria-pressed="mitKurs.has(k.id)"
            :disabled="klasseLaeuft === k.id"
            @click="verteilen(k.id)"
          >
            <AppIcon :name="mitKurs.has(k.id) ? 'haken' : 'plus'" :size="18" />
            {{ k.name }}
          </button>
        </div>
        <p v-if="klassen.length" class="leise klein">Tippe eine Klasse an, um ihr den Kurs zu geben oder wieder wegzunehmen.</p>
      </div>

      <div v-if="soundcheck" class="klassen bereich">
        <div>
          <h2>Soundcheck</h2>
          <p class="leise">Jede Woche ein Song. Deine Schüler sehen ihn noch nicht.</p>
        </div>
        <AppButton text="Ansehen" icon="auge" @click="alsSchuelerAnsehen(`/schueler/soundcheck/${kurs.id}`)" />
      </div>

      <div v-if="schlussprojekt" class="klassen bereich">
        <div>
          <h2>Schlussprojekt</h2>
          <p class="leise">Unterlagen für deine Schüler, Anmeldungen prüfen und beurteilen.</p>
        </div>
        <AppButton text="Öffnen" icon="stift" @click="router.push(`/lehrperson/kurse/${kurs.id}/schlussprojekt`)" />
      </div>

      <AppLeer v-if="themen.length === 0" icon="stift" titel="Noch keine Themen" text="Ein Kurs besteht aus Themen, zum Beispiel «Flüsse». In jedes Thema kommen die Aufgaben.">
        <AppButton text="Erstes Thema erstellen" icon="plus" @click="oeffne(null)" />
      </AppLeer>
      <ol v-else class="liste">
        <li
          v-for="(t, i) in themen"
          :key="t.id"
          class="zeile"
          :class="{ 'zeile--gezogen': gezogen === i }"
          draggable="true"
          @dragstart="gezogen = i"
          @dragend="gezogen = null"
          @dragover.prevent
          @drop.prevent="fallenLassen(i)"
        >
          <span class="griff" title="Zum Sortieren ziehen" aria-hidden="true"><AppIcon name="ziehen" :size="18" /></span>
          <span class="nummer" aria-hidden="true">{{ i + 1 }}</span>
          <RouterLink :to="`/lehrperson/kurse/${kurs.id}/thema/${t.id}`" class="zeile__link" draggable="false">
            <span class="zeile__name">{{ t.name }}</span>
            <span class="zeile__anzahl">{{ aufgabenText(t.anzahlAufgaben) }}<template v-if="t.anzahlMaterialien"> · {{ materialienText(t.anzahlMaterialien) }}</template></span>
          </RouterLink>
          <AppButton
            v-if="t.anzahlAufgaben > 0"
            :text="`${t.name} als Live-Quiz spielen`"
            icon="abspielen"
            nur-icon
            groesse="klein"
            variante="sekundaer"
            @click="router.push({ path: '/lehrperson/live-quiz', query: { kurs: kurs.id, thema: t.id } })"
          />
          <AppMenue :label="`Weitere Aktionen für ${t.name}`" :punkte="menue(i)" @waehle="waehle($event, t, i)" />
        </li>
      </ol>
    </template>

    <AppModal v-model:offen="korbOffen" titel="Papierkorb" breite="breit">
      <HubPapierkorb v-if="korbOffen" :kurs-id="kursId" @geaendert="laden" />
    </AppModal>

    <AppModal v-model:offen="sichtbarOffen" :titel="sichtbarFuer?.titel ?? ''">
      <div v-if="sichtbarFuer" class="fenster-inhalt">
        <p class="leise">«Lernen» und «Sidequests» sind unabhängig. Was aus ist, sehen die Schüler der Klasse dort nicht.</p>
        <HubThemaSichtbarkeit :key="sichtbarFuer.id" :thema-id="sichtbarFuer.id" :inhalt="sichtbarFuer.inhalt" />
        <div class="knoepfe">
          <AppButton text="Fertig" @click="sichtbarFuer = null" />
        </div>
      </div>
    </AppModal>

    <AppModal v-model:offen="fensterOffen" :titel="fensterTitel">
      <div v-if="loeschenFragen && bearbeitet" class="fenster-inhalt">
        <p>
          Möchtest du das Thema <strong>{{ bearbeitet.name }}</strong> wirklich löschen?
          <template v-if="bearbeitet.anzahlAufgaben > 0">{{ ' ' }}Auch seine {{ aufgabenText(bearbeitet.anzahlAufgaben) }} werden gelöscht.</template>
          <template v-if="bearbeitet.anzahlMaterialien > 0">{{ ' ' }}Seine {{ materialienText(bearbeitet.anzahlMaterialien) }} verschwinden auch bei den Schülern, Aufträge dazu werden gelöscht.</template>
          Es kommt in den Papierkorb, dort kannst du es zurückholen.
        </p>
        <p v-if="fensterFehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fensterFehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Ja, löschen'" variante="gefahr" :gesperrt="laeuft" @click="loeschen" />
        </div>
      </div>
      <form v-else class="fenster-inhalt" novalidate @submit.prevent="speichern">
        <AppInput
          v-model="name"
          label="Name des Themas"
          platzhalter="zum Beispiel Flüsse"
          :hinweis="`Höchstens ${THEMENNAME_MAX} Zeichen`"
          pflicht
          :fehler="nameFehler"
        />
        <p v-if="fensterFehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fensterFehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : bearbeitet ? 'Speichern' : 'Erstellen'" typ="submit" :gesperrt="laeuft" />
        </div>
      </form>
    </AppModal>
  </section>
</template>

<style scoped src="./hub-editor.css"></style>

<style scoped>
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

.held__knoepfe,
.klassen__liste {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.klassen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin-bottom: var(--abstand-4);
  padding: var(--abstand-4);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
  box-shadow: var(--schatten-flaeche);
}

.bereich {
  flex-flow: row wrap;
  align-items: center;
  justify-content: space-between;
}

.klassen h2 {
  margin: 0;
  font-size: var(--text-basis);
}

.klasse {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
  font: inherit;
  cursor: pointer;
}

.klasse--an {
  border-color: var(--farbe-akzent);
  background: var(--farbe-akzent-sanft);
  color: var(--farbe-text);
  font-weight: var(--gewicht-halbfett);
}

.klasse:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.klein {
  font-size: var(--text-klein);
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
</style>
