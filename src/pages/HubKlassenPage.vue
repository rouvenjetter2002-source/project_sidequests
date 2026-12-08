<script setup lang="ts">
/* Neuer Lehrer-Hub: «Meine Klassen» – Klassen als Kacheln, neue Klasse erstellen, umbenennen, löschen */
import { computed, onMounted, ref } from 'vue'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppModal from '../components/ui/AppModal.vue'
import AppIcon from '../icons/AppIcon.vue'
import KopierKnopf from '../components/ui/KopierKnopf.vue'
import {
  hubKlasseErstellen,
  hubKlasseLoeschen,
  hubKlassenLaden,
  hubKlasseUmbenennen,
  hubHilfeLaden,
  hilfeProKlasse,
  hilfeText,
  klassennameFehler,
  KLASSENNAME_MAX,
  type HubKlasse,
} from '../api'

const klassen = ref<HubKlasse[]>([])
const laedt = ref(true)
const ladeFehler = ref('')
/** Pro Klasse: wie viele Kinder Hilfe brauchen */
const hilfe = ref(new Map<string, number>())

async function laden() {
  ladeFehler.value = ''
  try {
    const [liste, braucht] = await Promise.all([hubKlassenLaden(), hubHilfeLaden().catch(() => null)])
    klassen.value = liste
    hilfe.value = braucht ? hilfeProKlasse(braucht) : new Map()
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Die Klassen konnten nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

onMounted(laden)

function schuelerText(anzahl: number): string {
  return anzahl === 1 ? '1 Schüler' : `${anzahl} Schüler`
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

function oeffneNeu() {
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

function zuruecksetzen() {
  versucht.value = false
  fehler.value = ''
  loeschenFragen.value = false
}

async function speichern() {
  versucht.value = true
  fehler.value = ''
  if (klassennameFehler(name.value) || laeuft.value) return
  laeuft.value = true
  try {
    if (bearbeitet.value) await hubKlasseUmbenennen(bearbeitet.value.id, name.value)
    else await hubKlasseErstellen(name.value)
    fensterOffen.value = false
    await laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

async function loeschen() {
  if (!bearbeitet.value || laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await hubKlasseLoeschen(bearbeitet.value.id)
    fensterOffen.value = false
    await laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <section class="klassen">
    <h1>Meine Klassen</h1>

    <p v-if="laedt" class="leise">Klassen werden geladen …</p>
    <p v-else-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>

    <div v-else class="raster">
      <article v-for="klasse in klassen" :key="klasse.id" class="kachel">
        <RouterLink :to="`/lehrperson/klasse/${klasse.id}`" class="kachel__link">
          <span class="kachel__name">{{ klasse.name }}</span>
        </RouterLink>
        <p class="kachel__anzahl">{{ schuelerText(klasse.anzahlSchueler) }}</p>
        <p
          v-if="klasse.anzahlSchueler > 0"
          class="status"
          :class="{ 'status--hilfe': (hilfe.get(klasse.id) ?? 0) > 0 }"
          title="Hilfe brauchen Kinder, die in einem Thema 3 Runden hintereinander ohne Stern hatten oder seit 7 Tagen nicht mehr aktiv waren."
        >
          <span class="status__punkt" aria-hidden="true" />
          {{ hilfeText(hilfe.get(klasse.id) ?? 0) }}
        </p>
        <div class="kachel__fuss">
          <span class="code" :title="`Mit diesem Code melden sich die Kinder der Klasse ${klasse.name} an`">
            Code <strong>{{ klasse.code }}</strong>
            <KopierKnopf :text="klasse.code" :label="`Code der Klasse ${klasse.name} kopieren`" />
          </span>
        </div>
        <button
          type="button"
          class="kachel__stift"
          :aria-label="`Klasse ${klasse.name} bearbeiten`"
          :title="`Klasse ${klasse.name} bearbeiten`"
          @click="oeffneBearbeiten(klasse)"
        >
          <AppIcon name="stift" :size="18" />
        </button>
      </article>

      <button type="button" class="kachel kachel--neu" @click="oeffneNeu">
        <AppIcon name="plus" :size="28" />
        <span>Neue Klasse</span>
      </button>
    </div>

    <p v-if="!laedt && !ladeFehler && klassen.length === 0" class="leise hinweis">
      Du hast noch keine Klasse. Klicke auf «Neue Klasse», um die erste zu erstellen.
    </p>

    <AppModal v-model:offen="fensterOffen" :titel="fensterTitel">
      <!-- Sicherheitsfrage vor dem Löschen -->
      <div v-if="loeschenFragen && bearbeitet" class="fenster-inhalt">
        <p>
          Möchtest du die Klasse <strong>{{ bearbeitet.name }}</strong> wirklich löschen? Das kann man nicht rückgängig
          machen.
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="loeschenFragen = false" />
          <AppButton
            :text="laeuft ? 'Einen Moment …' : 'Ja, löschen'"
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
.klassen h1 {
  margin: 0 0 var(--abstand-5);
  font-size: var(--text-seite);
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
  grid-template-columns: repeat(auto-fill, minmax(var(--kachel-breite-min), 1fr));
  gap: var(--abstand-4);
}

/* ---------- Kachel einer Klasse ---------- */
.kachel {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: var(--kachel-hoehe-min);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: linear-gradient(160deg, var(--farbe-flaeche-hover) 0%, var(--farbe-flaeche) 100%);
  transition: border-color var(--dauer-kurz), transform var(--dauer-kurz);
}

.kachel:hover {
  border-color: var(--farbe-akzent-dunkel);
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
  font-size: var(--text-seite);
  font-weight: var(--gewicht-fett);
  line-height: var(--zeilenhoehe-eng);
  overflow-wrap: anywhere;
}

.kachel__anzahl {
  margin: var(--abstand-1) 0 0;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.status {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  align-self: flex-start;
  margin: var(--abstand-3) 0 0;
  padding: var(--abstand-1) var(--abstand-3);
  border-radius: var(--radius-rund);
  background: var(--farbe-seite);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.status__punkt {
  width: var(--abstand-2);
  height: var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-ok);
}

.status--hilfe {
  color: var(--farbe-fehler);
}

.status--hilfe .status__punkt {
  background: var(--farbe-fehler);
}

.kachel__fuss {
  display: flex;
  align-items: center;
  margin-top: auto;
  padding-top: var(--abstand-3);
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.code {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-1) 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  background: var(--farbe-seite);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.code strong {
  color: var(--farbe-text);
  letter-spacing: var(--abstand-code);
}

/* Stift oben rechts: liegt über dem Link der Kachel */
.kachel__stift {
  position: absolute;
  top: var(--abstand-4);
  right: var(--abstand-4);
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  background: var(--farbe-flaeche);
  color: var(--farbe-text-leise);
  cursor: pointer;
}

.kachel__stift:hover {
  color: var(--farbe-text);
  background: var(--farbe-flaeche-hover);
}

.kachel__stift:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

/* ---------- Kachel «Neue Klasse» ---------- */
.kachel--neu {
  align-items: center;
  justify-content: center;
  gap: var(--abstand-2);
  border: var(--linie-gestrichelt) dashed var(--farbe-rand);
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.kachel--neu:hover {
  border-color: var(--farbe-akzent-dunkel);
  background: var(--farbe-flaeche);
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
