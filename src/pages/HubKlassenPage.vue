<script setup lang="ts">
/* Neuer Lehrer-Hub: «Meine Klassen» – Klassen als Kacheln, neue Klasse erstellen, umbenennen, löschen */
import HubLaden from '../components/hub/HubLaden.vue'
import HubNamenKreis from '../components/hub/HubNamenKreis.vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import HubWahl from '../components/hub/HubWahl.vue'
import AppModal from '../components/ui/AppModal.vue'
import AppIcon from '../icons/AppIcon.vue'
import AppMenue from '../components/ui/AppMenue.vue'
import HubEinladen from '../components/hub/HubEinladen.vue'
import AppToggle from '../components/ui/AppToggle.vue'
import {
  anzeigename,
  hubKlassenSetzen,
  hubSchuelerLaden,
  hubSchuelerLoeschen,
  type HubSchueler,
  hubKlasseErstellen,
  hubStandardsLaden,
  SCHULSTUFEN,
  standardText,
  type Schulstufe,
  type Standards,
  hubKlasseLoeschen,
  hubKlassenLaden,
  hubKlasseUmbenennen,
  hubHinweiseLaden,
  hubKlassenAktivLaden,
  klasseAktivText,
  type KlasseAktiv,
  type KlassenHinweis,
  klassennameFehler,
  KLASSENNAME_MAX,
  type HubKlasse,
} from '../api'

const klassen = ref<HubKlasse[]>([])
const laedt = ref(true)
const ladeFehler = ref('')
/** Pro Klasse: wer online und heute aktiv ist */
const aktiv = ref(new Map<string, KlasseAktiv>())
/** Pro Klasse: was gerade wichtig ist (höchstens zwei Hinweise) */
const hinweise = ref(new Map<string, KlassenHinweis[]>())
/** Alle Kinder der Lehrperson (für «Schüler ohne Klasse» und das Löschen einer Klasse) */
const alleKinder = ref<HubSchueler[]>([])

async function laden() {
  ladeFehler.value = ''
  try {
    const [liste, a, kinder, h] = await Promise.all([
      hubKlassenLaden(),
      hubKlassenAktivLaden().catch(() => null),
      hubSchuelerLaden().catch(() => null),
      hubHinweiseLaden().catch(() => null),
    ])
    klassen.value = liste
    if (kinder) alleKinder.value = kinder
    aktiv.value = a ?? new Map()
    hinweise.value = h ?? new Map()
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Die Klassen konnten nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

onMounted(laden)

/* Online-Angaben leise alle 30 Sekunden auffrischen */
let uhr = 0
onMounted(() => {
  uhr = window.setInterval(() => {
    if (!document.hidden) void hubKlassenAktivLaden().then((a) => (aktiv.value = a)).catch(() => undefined)
  }, 30_000)
})
onBeforeUnmount(() => window.clearInterval(uhr))

function schuelerText(anzahl: number): string {
  return `${anzahl} Schüler`
}

/* Direkte Wege auf jeder Karte */
const WEGE = [
  { pfad: 'fortschritt', text: 'Fortschritt', icon: 'raster' },
  { pfad: 'aktivitaet', text: 'Aktivität', icon: 'puls' },
  { pfad: 'whiteboard', text: 'Whiteboard', icon: 'tafel' },
] as const

const eingeladen = ref<HubKlasse | null>(null)
const einladenOffen = ref(false)
function menueWaehlen(id: string, klasse: HubKlasse) {
  if (id === 'einladen') {
    eingeladen.value = klasse
    einladenOffen.value = true
  } else if (id === 'name') oeffneBearbeiten(klasse)
  else oeffneLoeschen(klasse)
}

/* ---------- Fenster: neue Klasse oder Klasse bearbeiten ---------- */
const fensterOffen = ref(false)
/** null = neue Klasse, sonst die Klasse, die bearbeitet wird */
const bearbeitet = ref<HubKlasse | null>(null)
const name = ref('')
const versucht = ref(false)
const fehler = ref('')
const laeuft = ref(false)
/** Im Bearbeiten-Fenster: Sicherheitsfrage vor dem Löschen zeigen */
const loeschenFragen = ref(false)

const nameFehler = computed(() => (versucht.value ? (klassennameFehler(name.value) ?? undefined) : undefined))
const fensterTitel = computed(() =>
  loeschenFragen.value ? 'Klasse löschen?' : bearbeitet.value ? 'Klasse bearbeiten' : 'Neue Klasse',
)

/** Schulstufe der neuen Klasse: muss gewählt werden, sie setzt die Standard-Einstellungen */
const stufe = ref('')
const standards = ref<Standards | null>(null)
const stufeText = computed(() => (stufe.value && standards.value ? `${standardText(standards.value[stufe.value as Schulstufe])} Du kannst später alles einzeln ändern.` : 'Die Stufe stellt die Klasse passend ein. Du kannst später alles einzeln ändern.'))

function oeffneNeu() {
  stufe.value = ''
  if (!standards.value) void hubStandardsLaden().then((s) => (standards.value = s)).catch(() => undefined)
  bearbeitet.value = null
  name.value = ''
  zuruecksetzen()
  fensterOffen.value = true
}

function oeffneBearbeiten(klasse: HubKlasse) {
  bearbeitet.value = klasse
  name.value = klasse.name
  zuruecksetzen()
  fensterOffen.value = true
}

function oeffneLoeschen(klasse: HubKlasse) {
  oeffneBearbeiten(klasse)
  loeschenFragen.value = true
}

function zuruecksetzen() {
  versucht.value = false
  fehler.value = ''
  loeschenFragen.value = false
  kinderAuchLoeschen.value = false
}

async function speichern() {
  versucht.value = true
  fehler.value = ''
  if (klassennameFehler(name.value) || laeuft.value || (!bearbeitet.value && !stufe.value)) return
  laeuft.value = true
  try {
    if (bearbeitet.value) await hubKlasseUmbenennen(bearbeitet.value.id, name.value)
    else await hubKlasseErstellen(name.value, stufe.value as Schulstufe)
    fensterOffen.value = false
    await laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

/* A) Beim Löschen einer Klasse: die Kinder auch löschen? Kinder, die noch in einer anderen Klasse sind, bleiben immer. */
const kinderAuchLoeschen = ref(false)
const nurInDieserKlasse = computed(() => {
  const id = bearbeitet.value?.id
  return id ? alleKinder.value.filter((k) => k.klassen.length === 1 && k.klassen[0] === id) : []
})
const auchInAnderer = computed(() => {
  const id = bearbeitet.value?.id
  return id ? alleKinder.value.filter((k) => k.klassen.length > 1 && k.klassen.includes(id)).length : 0
})
const kinderText = (n: number) => (`${n} Schüler`)

async function loeschen() {
  if (!bearbeitet.value || laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    if (kinderAuchLoeschen.value) {
      for (const k of nurInDieserKlasse.value) await hubSchuelerLoeschen(k.id)
    }
    await hubKlasseLoeschen(bearbeitet.value.id)
    fensterOffen.value = false
    await laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
    await laden()
  } finally {
    laeuft.value = false
  }
}

/* B) Kinder ohne Klasse: einer Klasse zuteilen oder löschen */
/** Kinder in allen Klassen zusammen (ein Kind in zwei Klassen zählt einmal) */
const kinderGesamt = computed(() => (alleKinder.value.length > 0 ? alleKinder.value.filter((k) => k.klassen.length > 0).length : klassen.value.reduce((n, k) => n + k.anzahlSchueler, 0)))
/** Die Kinder jeder Klasse nach Vorname, für die Kreise auf der Karte */
const KREISE = 6
const kinderVon = computed(() => {
  const karte = new Map<string, HubSchueler[]>()
  for (const k of [...alleKinder.value].sort((a, b) => anzeigename(a).localeCompare(anzeigename(b), 'de-CH'))) {
    for (const id of k.klassen) karte.set(id, [...(karte.get(id) ?? []), k])
  }
  return karte
})
const ohneKlasse = computed(() => alleKinder.value.filter((k) => k.klassen.length === 0).sort((a, b) => anzeigename(a).localeCompare(anzeigename(b), 'de-CH')))
const ohneLaeuft = ref<string | null>(null)
const ohneFehler = ref('')

async function zuteilen(k: HubSchueler, klasse: string) {
  if (ohneLaeuft.value) return
  ohneLaeuft.value = k.id
  ohneFehler.value = ''
  try {
    await hubKlassenSetzen(k.id, [], [klasse])
    await laden()
  } catch (e) {
    ohneFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    ohneLaeuft.value = null
  }
}

/** Sicherheitsfrage: ein Kind (oder null = alle Kinder ohne Klasse) löschen */
const ohneLoeschenOffen = ref(false)
const ohneLoeschenKind = ref<HubSchueler | null>(null)
const ohneLoeschenFehler = ref('')
function fragOhneLoeschen(k: HubSchueler | null) {
  ohneLoeschenKind.value = k
  ohneLoeschenFehler.value = ''
  ohneLoeschenOffen.value = true
}
async function ohneLoeschen() {
  if (ohneLaeuft.value) return
  const liste = ohneLoeschenKind.value ? [ohneLoeschenKind.value] : [...ohneKlasse.value]
  ohneLaeuft.value = 'loeschen'
  ohneLoeschenFehler.value = ''
  try {
    for (const k of liste) await hubSchuelerLoeschen(k.id)
    ohneLoeschenOffen.value = false
  } catch (e) {
    ohneLoeschenFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    ohneLaeuft.value = null
    await laden()
  }
}
</script>

<template>
  <section class="klassen">
    <div class="seitenkopf">
      <div>
        <h1>Meine Klassen</h1>
        <p v-if="!laedt && !ladeFehler && klassen.length > 0" class="seitenkopf__info">
          {{ klassen.length }} {{ klassen.length === 1 ? 'Klasse' : 'Klassen' }} · {{ kinderGesamt }} Schüler
        </p>
      </div>
      <AppButton v-if="!laedt && !ladeFehler" text="Neue Klasse" icon="plus" @click="oeffneNeu" />
    </div>

    <HubLaden v-if="laedt" text="Klassen werden geladen …" art="karten" :anzahl="3" />
    <p v-else-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>

    <div v-else class="raster">
      <article v-for="klasse in klassen" :key="klasse.id" class="kachel">
        <RouterLink :to="`/lehrperson/klasse/${klasse.id}`" class="kachel__link">
          <span class="kachel__name">{{ klasse.name }}</span>
        </RouterLink>
        <p class="kachel__anzahl">
          {{ schuelerText(klasse.anzahlSchueler) }}
          <span aria-hidden="true">·</span>
          Code <span class="kachel__code">{{ klasse.code }}</span>
        </p>
        <p v-if="kinderVon.get(klasse.id)" class="kreise">
          <HubNamenKreis v-for="(k, i) in kinderVon.get(klasse.id)!.slice(0, KREISE)" :key="k.id" :vorname="k.vorname" :initial="k.initial" :farbe="(i % 6) + 1" />
          <span v-if="kinderVon.get(klasse.id)!.length > KREISE" class="kreise__mehr" aria-hidden="true">+{{ kinderVon.get(klasse.id)!.length - KREISE }}</span>
        </p>
        <RouterLink
          v-if="klasse.anzahlSchueler > 0"
          :to="`/lehrperson/klasse/${klasse.id}/aktivitaet`"
          class="status"
          :class="{ 'status--online': (aktiv.get(klasse.id)?.online ?? 0) > 0 }"
          title="Zur Aktivität dieser Klasse"
        >
          <span class="status__punkt" aria-hidden="true" />
          {{ klasseAktivText(aktiv.get(klasse.id), klasse.anzahlSchueler) }}
        </RouterLink>
        <ul v-if="hinweise.has(klasse.id)" class="hinweise" :aria-label="`Wichtig in Klasse ${klasse.name}`">
          <li v-for="h in hinweise.get(klasse.id)" :key="h.art">
            <RouterLink :to="{ path: `/lehrperson/klasse/${klasse.id}/${h.pfad}`, query: h.frage }" class="hinweise__weg">
              <span>{{ h.text }}</span>
              <AppIcon name="winkel-rechts" :size="16" />
            </RouterLink>
          </li>
        </ul>
        <nav class="wege" :aria-label="`Direkt in Klasse ${klasse.name}`">
          <RouterLink v-for="w in WEGE" :key="w.pfad" :to="`/lehrperson/klasse/${klasse.id}/${w.pfad}`" class="weg">
            <AppIcon :name="w.icon" :size="20" />
            {{ w.text }}
          </RouterLink>
        </nav>
        <div class="kachel__menue">
          <AppMenue
            :label="`Weitere Aktionen für Klasse ${klasse.name}`"
            :punkte="[
              { id: 'einladen', text: 'Schüler einladen', icon: 'link' },
              { id: 'name', text: 'Umbenennen', icon: 'stift' },
              { id: 'loeschen', text: 'Löschen', icon: 'papierkorb', gefahr: true },
            ]"
            @waehle="(id) => menueWaehlen(id, klasse)"
          />
        </div>
      </article>

      <button v-if="klassen.length === 0" type="button" class="kachel kachel--neu" @click="oeffneNeu">
        <AppIcon name="plus" :size="28" />
        <span>Neue Klasse</span>
      </button>
    </div>

    <p v-if="!laedt && !ladeFehler && klassen.length === 0" class="leise hinweis">
      Du hast noch keine Klasse. Klicke auf «Neue Klasse», um die erste zu erstellen.
    </p>

    <!-- B) Kinder ohne Klasse -->
    <section v-if="!laedt && !ladeFehler && ohneKlasse.length > 0" class="ohne" aria-labelledby="ohne-titel">
      <div class="ohne__kopf">
        <h2 id="ohne-titel">Schüler ohne Klasse ({{ ohneKlasse.length }})</h2>
        <AppButton text="Alle löschen" icon="papierkorb" variante="gefahr" groesse="klein" :gesperrt="!!ohneLaeuft" @click="fragOhneLoeschen(null)" />
      </div>
      <p class="leise">Diese Schüler sind in keiner deiner Klassen mehr. Teile sie einer Klasse zu oder lösche sie.</p>
      <p v-if="ohneFehler" class="meldung" role="alert">
        <AppIcon name="warnung" :size="18" />
        {{ ohneFehler }}
      </p>
      <ul class="ohne__liste">
        <li v-for="(k, i) in ohneKlasse" :key="k.id" class="ohne__zeile">
          <HubNamenKreis :vorname="k.vorname" :initial="k.initial" :farbe="(i % 6) + 1" />
          <span class="ohne__name">{{ anzeigename(k) }}<small>{{ k.benutzername }}</small></span>
          <AppMenue v-if="klassen.length > 0" :label="`${anzeigename(k)} einer Klasse zuteilen`" knopf-text="Zuteilen" knopf-art="neben" :punkte="klassen.map((x) => ({ id: x.id, text: x.name }))" @waehle="(id) => zuteilen(k, id)" />
          <AppButton :text="`${anzeigename(k)} löschen`" icon="papierkorb" nur-icon groesse="klein" variante="gefahr" :gesperrt="!!ohneLaeuft" @click="fragOhneLoeschen(k)" />
        </li>
      </ul>
    </section>

    <AppModal v-model:offen="ohneLoeschenOffen" :titel="ohneLoeschenKind ? `${anzeigename(ohneLoeschenKind)} löschen?` : 'Alle Schüler ohne Klasse löschen?'">
      <div class="fenster-inhalt">
        <p v-if="ohneLoeschenKind">
          Möchtest du <strong>{{ anzeigename(ohneLoeschenKind) }}</strong> wirklich löschen? Das Konto und alle Fortschritte werden gelöscht. Das kann man nicht rückgängig machen. Ist der Schüler auch bei einer anderen Lehrperson, bleibt das Konto dort bestehen.
        </p>
        <p v-else>
          Möchtest du wirklich alle <strong>{{ kinderText(ohneKlasse.length) }}</strong> ohne Klasse löschen? Ihre Konten und alle Fortschritte werden gelöscht. Das kann man nicht rückgängig machen.
        </p>
        <p v-if="ohneLoeschenFehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ ohneLoeschenFehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="ohneLoeschenOffen = false" />
          <AppButton :text="ohneLaeuft ? 'Einen Moment …' : 'Ja, löschen'" variante="gefahr" :gesperrt="!!ohneLaeuft" @click="ohneLoeschen" />
        </div>
      </div>
    </AppModal>

    <HubEinladen v-if="eingeladen" v-model:offen="einladenOffen" :klasse="eingeladen" ohne-knopf />

    <AppModal v-model:offen="fensterOffen" :titel="fensterTitel">
      <!-- Sicherheitsfrage vor dem Löschen -->
      <div v-if="loeschenFragen && bearbeitet" class="fenster-inhalt">
        <p>
          Möchtest du die Klasse <strong>{{ bearbeitet.name }}</strong> wirklich löschen? Das kann man nicht rückgängig
          machen.
        </p>
        <template v-if="nurInDieserKlasse.length > 0">
          <AppToggle
            v-model="kinderAuchLoeschen"
            :label="`Die Schüler auch löschen (${kinderText(nurInDieserKlasse.length)})`"
            hinweis="Ihre Konten und alle Fortschritte werden gelöscht. Sonst bleiben sie unter «Schüler ohne Klasse»."
          />
          <p v-if="auchInAnderer > 0" class="leise">
            {{ kinderText(auchInAnderer) }} {{ auchInAnderer === 1 ? 'ist' : 'sind' }} noch in einer anderen Klasse und {{ auchInAnderer === 1 ? 'bleibt' : 'bleiben' }} bestehen.
          </p>
        </template>
        <p v-else-if="auchInAnderer > 0" class="leise">
          Die Schüler dieser Klasse sind noch in einer anderen Klasse und bleiben bestehen.
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="loeschenFragen = false" />
          <AppButton
            :text="laeuft ? 'Einen Moment …' : kinderAuchLoeschen && nurInDieserKlasse.length > 0 ? 'Ja, Klasse und Schüler löschen' : 'Ja, löschen'"
            variante="gefahr"
            :gesperrt="laeuft"
            @click="loeschen"
          />
        </div>
      </div>

      <!-- Name eingeben (neu oder ändern) -->
      <form v-else class="fenster-inhalt" novalidate @submit.prevent="speichern">
        <AppInput
          v-model="name"
          label="Name der Klasse"
          platzhalter="zum Beispiel 5b"
          :hinweis="`Höchstens ${KLASSENNAME_MAX} Zeichen`"
          pflicht
          :fehler="nameFehler"
        />
        <div v-if="!bearbeitet" class="stufe">
          <b>Schulstufe</b>
          <HubWahl v-model="stufe" :optionen="SCHULSTUFEN" label="Schulstufe" />
          <p v-if="versucht && !stufe" class="meldung" role="alert"><AppIcon name="warnung" :size="18" /> Bitte wähle eine Schulstufe.</p>
          <p class="leise">{{ stufeText }}</p>
        </div>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton
            v-if="bearbeitet"
            text="Klasse löschen"
            variante="gefahr"
            class="knoepfe__links"
            @click="loeschenFragen = true; fehler = ''"
          />
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton
            :text="laeuft ? 'Einen Moment …' : bearbeitet ? 'Speichern' : 'Erstellen'"
            typ="submit"
            :gesperrt="laeuft"
          />
        </div>
      </form>
    </AppModal>
  </section>
</template>

<style scoped>
/* ---------- Kinder ohne Klasse ---------- */
.ohne {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  margin-top: var(--abstand-6);
}

.ohne__kopf {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.ohne h2 {
  margin: 0;
  font-size: var(--text-gross);
}

.ohne .leise {
  margin: 0;
}

.ohne__liste {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--klassenkarte-breite), 1fr));
  gap: var(--abstand-2) var(--abstand-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.ohne__zeile {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-3) var(--abstand-4);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
}

.ohne__name {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-weight: 600;
}

.ohne__name small {
  font-weight: 400;
  color: var(--farbe-text-leise);
}

.seitenkopf {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--abstand-4);
  margin-bottom: var(--abstand-6);
}

.klassen h1 {
  margin: 0;
  font-size: var(--text-seite);
  line-height: var(--zeilenhoehe-eng);
}

.seitenkopf__info {
  margin: var(--abstand-2) 0 0;
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-mittel);
}

.leise {
  color: var(--farbe-text-leise);
}

.hinweis {
  margin-top: var(--abstand-4);
}

.meldung {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  margin: 0;
  color: var(--farbe-fehler);
}

.raster {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--klassenkarte-breite), 1fr));
  gap: var(--abstand-4);
}

/* ---------- Kachel einer Klasse ---------- */
.kachel {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: var(--kachel-hoehe-min);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
  transition: border-color var(--dauer-mittel) ease, transform var(--dauer-mittel) ease, box-shadow var(--dauer-mittel) ease;
}

.kachel:hover {
  border-color: var(--farbe-akzent-dunkel);
  background: var(--flaeche-verlauf-hover);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche-hover);
  transform: translateY(var(--anheben));
}

.kachel__link {
  color: var(--farbe-text);
  text-decoration: none;
  /* Die ganze Kachel ist klickbar */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius-gross);
  }
  &:focus-visible {
    outline: none;
  }
  &:focus-visible::after {
    outline: var(--fokus-rahmen);
    outline-offset: var(--fokus-abstand);
  }
}

.kachel__name {
  display: block;
  padding-right: var(--hoehe-bedienelement);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
  line-height: var(--zeilenhoehe-eng);
  letter-spacing: var(--buchstaben-titel);
  overflow-wrap: break-word;
  hyphens: auto;
}

.kachel__anzahl {
  margin: var(--abstand-1) 0 0;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-mittel);
}

.kachel__code {
  color: var(--farbe-text);
  font-weight: var(--gewicht-halbfett);
  letter-spacing: var(--abstand-code);
}

.kreise { display: flex; gap: var(--abstand-1); margin: var(--abstand-4) 0 0; }
.kreise__mehr { display: grid; place-items: center; min-width: var(--abstand-6); height: var(--abstand-6); padding: 0 var(--abstand-2); border-radius: var(--radius-rund); background: var(--hub-knopf-ruhig); font-size: var(--text-klein); font-weight: var(--gewicht-fett); }

.status {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  align-self: flex-start;
  margin: var(--abstand-3) 0 0;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.status {
  padding: var(--abstand-1) var(--abstand-3);
  margin-left: calc(-1 * var(--abstand-3));
  border-radius: var(--radius-rund);
  text-decoration: none;
  transition: background var(--dauer-kurz), color var(--dauer-kurz);
}

.status:hover {
  background: var(--farbe-zeile-hover);
  color: var(--farbe-text);
}

.status__punkt {
  width: var(--abstand-2);
  height: var(--abstand-2);
  border-radius: var(--radius-rund);
  border: var(--linie-duenn) solid var(--farbe-text-leise);
}

.status--online {
  margin-left: 0;
  background: var(--farbe-akzent-sanft);
  color: var(--farbe-ok);
}

.status--online .status__punkt {
  border-color: transparent;
  background: var(--farbe-ok);
  box-shadow: 0 0 0 var(--linie-mittel) var(--aktivitaet-online-ring);
}

.hinweise {
  position: relative;
  z-index: 1;
  margin: var(--abstand-4) 0 0;
  padding: 0;
  list-style: none;
}

.hinweise li {
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.hinweise__weg {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) 0;
  color: var(--farbe-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  line-height: 1.35;
  text-decoration: none;
}

.hinweise__weg :deep(svg) {
  flex: none;
  color: var(--farbe-akzent);
}

.hinweise__weg:hover {
  color: var(--farbe-akzent);
}

.hinweise__weg:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.wege {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--abstand-2);
  margin-top: auto;
  padding-top: var(--abstand-5);
}

.weg {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--abstand-1);
  padding: var(--abstand-3) var(--abstand-1);
  color: var(--farbe-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  text-decoration: none;
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}

.weg :deep(svg) {
  color: var(--farbe-akzent);
}

.weg:hover {
  background: var(--hub-knopf-ruhig-hover);
}

.weg:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

/* «⋯» oben rechts: liegt über dem Link der Kachel */
.kachel__menue {
  position: absolute;
  top: var(--abstand-4);
  right: var(--abstand-4);
  z-index: 1;
}

/* ---------- Kachel «Neue Klasse» ---------- */
.kachel--neu {
  align-items: center;
  justify-content: center;
  gap: var(--abstand-2);
  border: var(--linie-gestrichelt) dashed var(--farbe-rand-sanft);
  background: transparent;
  box-shadow: none;
  color: var(--farbe-text-leise);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.kachel--neu:hover {
  border-color: var(--farbe-akzent-dunkel);
  background: var(--farbe-akzent-sanft);
  box-shadow: none;
  color: var(--farbe-akzent);
}

.kachel--neu:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

/* ---------- Fenster ---------- */
.fenster-inhalt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.fenster-inhalt p {
  margin: 0;
}

.stufe { display: flex; flex-direction: column; align-items: flex-start; gap: var(--abstand-2); }
.stufe .leise { min-height: 6em; margin: 0; }

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--abstand-2);
}

.knoepfe__links {
  margin-right: auto;
}
</style>
