<script setup lang="ts">
/* Neuer Lehrer-Hub: ein eigener Kurs mit seinen Themen (erstellen, umbenennen, ordnen, löschen) */
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppModal from '../components/ui/AppModal.vue'
import HubSichtbarkeit from '../components/hub/HubSichtbarkeit.vue'
import AppIcon from '../icons/AppIcon.vue'
import {
  type AusblendArt,
  hubKursLaden,
  hubThemaErstellen,
  hubThemaLoeschen,
  hubThemaUmbenennen,
  hubThemenLaden,
  hubThemenOrdnen,
  themennameFehler,
  THEMENNAME_MAX,
  verschieben,
  type HubKurs,
  type HubThema,
  farbPunkt,
} from '../api'

const route = useRoute()
const kursId = computed(() => String(route.params.kursId ?? ''))

const kurs = ref<HubKurs | null>(null)
const themen = ref<HubThema[]>([])
const laedt = ref(true)
const fehler = ref('')
/** Fehler beim Verschieben (die Liste bleibt sichtbar) */
const ordnenFehler = ref('')

async function laden() {
  fehler.value = ''
  try {
    const [k, t] = await Promise.all([hubKursLaden(kursId.value), hubThemenLaden(kursId.value)])
    kurs.value = k
    themen.value = t
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Der Kurs konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

watch(kursId, () => {
  laedt.value = true
  laden()
}, { immediate: true })

function aufgabenText(n: number): string {
  if (n === 0) return 'Noch keine Aufgaben'
  return n === 1 ? '1 Aufgabe' : `${n} Aufgaben`
}

async function schiebe(i: number, richtung: -1 | 1) {
  const vorher = themen.value
  const neu = verschieben(vorher, i, richtung)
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
const sichtbarFuer = ref<{ art: AusblendArt; objekt: string; titel: string } | null>(null)
const sichtbarOffen = computed({ get: () => sichtbarFuer.value !== null, set: (v) => { if (!v) sichtbarFuer.value = null } })
</script>

<template>
  <section class="kurs">
    <RouterLink to="/lehrperson/kurse" class="zurueck">
      <AppIcon name="winkel-links" :size="18" />
      Alle Kurse
    </RouterLink>

    <p v-if="laedt" class="leise">Kurs wird geladen …</p>
    <p v-else-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="!kurs" class="leise">Diesen Kurs gibt es nicht.</p>

    <template v-else>
      <div class="kopf">
        <h1>
          <span class="punkt" :style="{ '--kurs-farbe': farbPunkt(kurs.farbe) }" aria-hidden="true" />
          {{ kurs.name }}
        </h1>
        <AppButton text="Neues Thema" icon="plus" @click="oeffne(null)" />
      </div>

      <p v-if="ordnenFehler" class="meldung" role="alert">
        <AppIcon name="warnung" :size="18" />
        {{ ordnenFehler }}
      </p>

      <p v-if="themen.length === 0" class="leise">Noch keine Themen. Klicke auf «Neues Thema», um das erste zu erstellen.</p>
      <ol v-else class="liste">
        <li v-for="(t, i) in themen" :key="t.id" class="zeile">
          <span class="nummer" aria-hidden="true">{{ i + 1 }}</span>
          <RouterLink :to="`/lehrperson/kurse/${kurs.id}/thema/${t.id}`" class="zeile__link">
            <span class="zeile__name">{{ t.name }}</span>
            <span class="zeile__anzahl">{{ aufgabenText(t.anzahlAufgaben) }}</span>
          </RouterLink>
          <span class="knoepfe-klein">
            <button type="button" class="rund" :disabled="i === 0" :aria-label="`${t.name} nach oben schieben`" :title="'Nach oben'" @click="schiebe(i, -1)">
              <AppIcon name="pfeil-oben" :size="18" />
            </button>
            <button type="button" class="rund" :disabled="i === themen.length - 1" :aria-label="`${t.name} nach unten schieben`" :title="'Nach unten'" @click="schiebe(i, 1)">
              <AppIcon name="pfeil-unten" :size="18" />
            </button>
            <button type="button" class="rund" :aria-label="`Wer sieht ${t.name}?`" title="Für welche Klassen sichtbar" @click="sichtbarFuer = { art: 'thema', objekt: t.id, titel: `Wer sieht «${t.name}»?` }">
              <AppIcon name="auge" :size="18" />
            </button>
            <button type="button" class="rund" :aria-label="`${t.name} umbenennen`" title="Umbenennen" @click="oeffne(t)">
              <AppIcon name="stift" :size="18" />
            </button>
            <button type="button" class="rund rund--gefahr" :aria-label="`${t.name} löschen`" title="Löschen" @click="oeffne(t, true)">
              <AppIcon name="papierkorb" :size="18" />
            </button>
          </span>
        </li>
      </ol>
    </template>

    <AppModal v-model:offen="sichtbarOffen" :titel="sichtbarFuer?.titel ?? ''">
      <div v-if="sichtbarFuer" class="fenster-inhalt">
        <p class="leise">Ausgeblendet ist es für die Kinder der Klasse ganz unsichtbar.</p>
        <HubSichtbarkeit :key="`${sichtbarFuer.art}:${sichtbarFuer.objekt}`" :art="sichtbarFuer.art" :objekt="sichtbarFuer.objekt" />
        <div class="knoepfe">
          <AppButton text="Fertig" @click="sichtbarFuer = null" />
        </div>
      </div>
    </AppModal>

    <AppModal v-model:offen="fensterOffen" :titel="fensterTitel">
      <div v-if="loeschenFragen && bearbeitet" class="fenster-inhalt">
        <p>
          Möchtest du das Thema <strong>{{ bearbeitet.name }}</strong> wirklich löschen?
          <template v-if="bearbeitet.anzahlAufgaben > 0">Auch seine {{ aufgabenText(bearbeitet.anzahlAufgaben) }} werden gelöscht.</template>
          Das kann man nicht rückgängig machen.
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
