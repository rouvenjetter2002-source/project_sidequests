<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, RAENGE, type Fach, type Schueler, type Stufe } from '../api'
import { iconNamen } from '../icons/icons'
import AppIcon from '../icons/AppIcon.vue'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppSelect from '../components/ui/AppSelect.vue'
import AppToggle from '../components/ui/AppToggle.vue'
import AppPanel from '../components/ui/AppPanel.vue'
import AppTabs from '../components/ui/AppTabs.vue'
import AppPillGroup from '../components/ui/AppPillGroup.vue'
import AppTable from '../components/ui/AppTable.vue'
import AppModal from '../components/ui/AppModal.vue'
import AppBadge from '../components/ui/AppBadge.vue'
import StufeFeld from '../components/ui/StufeFeld.vue'
import RangPunkt from '../components/ui/RangPunkt.vue'

const router = useRouter()

const name = ref('Anna M.')
const leer = ref('')
const falsch = ref('anna')
const fach = ref('')
const toggleAn = ref(true)
const toggleAus = ref(false)
const reiter = ref('schueler')
const fachPill = ref('mathe')
const modalOffen = ref(false)
const modalName = ref('')

const faecher = ref<Fach[]>([])
const schueler = ref<Schueler[]>([])

onMounted(async () => {
  faecher.value = await api.getFaecher()
  schueler.value = await api.getSchueler('1')
})

const stufen: Stufe[] = [1, 2, 3, 4, 5, 6, 7]
const letzteZeile = ref('')

function zeileGewaehlt(s: Schueler) {
  letzteZeile.value = s.name
}

function datum(iso: string | null): string {
  if (!iso) return 'noch nie'
  return new Date(iso).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
</script>

<template>
  <section class="bausteine">
    <h1>Bausteine</h1>
    <p class="leise">Testseite: Jeder Baustein in allen Varianten und Zuständen. Mit der Tab-Taste durchgehen.</p>

    <AppPanel titel="AppButton">
      <div class="reihe">
        <AppButton text="Speichern" />
        <AppButton text="Abbrechen" variante="sekundaer" />
        <AppButton text="Löschen" variante="gefahr" />
        <AppButton text="Gesperrt" gesperrt />
        <AppButton text="Gesperrt" variante="sekundaer" gesperrt />
      </div>
      <div class="reihe">
        <AppButton text="Klein" groesse="klein" />
        <AppButton text="Normal" />
        <AppButton text="Gross" groesse="gross" />
        <AppButton text="Hinzufügen" icon="plus" />
        <AppButton text="Drucken" icon="drucker" variante="sekundaer" />
        <AppButton text="Weiter" icon="pfeil-rechts" icon-rechts variante="sekundaer" />
        <AppButton text="Bearbeiten" icon="stift" nur-icon variante="sekundaer" />
        <AppButton text="Bearbeiten" icon="stift" nur-icon groesse="klein" variante="sekundaer" />
      </div>
      <p class="leise">Router-Wechsel per Knopf:</p>
      <AppButton text="Zu Klasse 5b" icon="personen" variante="sekundaer" @click="router.push('/lehrperson-test/klasse/1')" />
    </AppPanel>

    <AppPanel titel="AppInput">
      <div class="raster">
        <AppInput v-model="name" label="Name" hinweis="So erscheint der Name in der Klassenliste." />
        <AppInput v-model="leer" label="Benutzername" platzhalter="z. B. anna.m" />
        <AppInput v-model="falsch" label="E-Mail" typ="email" fehler="Bitte eine gültige E-Mail-Adresse eingeben." />
        <AppInput model-value="krvck422" label="Passwort (gesperrt)" gesperrt />
      </div>
    </AppPanel>

    <AppPanel titel="AppSelect">
      <div class="raster">
        <AppSelect
          v-model="fach"
          label="Fach"
          platzhalter="Bitte wählen"
          :optionen="faecher.map((f) => ({ wert: f.id, label: f.name }))"
          hinweis="Gewählt wird nur, was in der Klasse freigeschaltet ist."
        />
        <AppSelect
          v-model="fach"
          label="Fach (mit Fehler)"
          platzhalter="Bitte wählen"
          :optionen="faecher.map((f) => ({ wert: f.id, label: f.name }))"
          fehler="Bitte ein Fach wählen."
        />
        <AppSelect model-value="" label="Fach (gesperrt)" platzhalter="Bitte wählen" :optionen="[]" gesperrt />
      </div>
    </AppPanel>

    <AppPanel titel="AppToggle">
      <AppToggle v-model="toggleAn" label="Rangliste für Schüler sichtbar" hinweis="Schüler sehen nur ihren eigenen Rang." />
      <AppToggle v-model="toggleAus" label="Live-Quiz erlaubt" />
      <AppToggle :model-value="true" label="Gesperrt (an)" gesperrt />
      <AppToggle :model-value="false" label="Gesperrt (aus)" gesperrt />
    </AppPanel>

    <AppPanel titel="AppPanel">
      <template #aktionen>
        <AppButton text="Aktion" groesse="klein" variante="sekundaer" />
      </template>
      <p>Eine Fläche mit Rand, Abstand, Titel und Platz für Knöpfe oben rechts.</p>
      <AppPanel eng>
        <p class="ohne-abstand">Ein enges Panel im Panel.</p>
      </AppPanel>
    </AppPanel>

    <AppPanel titel="AppTabs">
      <AppTabs
        v-model="reiter"
        label="Beispiel-Reiter"
        :reiter="[
          { id: 'schueler', label: 'Schüler' },
          { id: 'kurse', label: 'Kurse' },
          { id: 'rangliste', label: 'Rangliste' },
          { id: 'archiv', label: 'Archiv (gesperrt)', gesperrt: true },
        ]"
      />
      <p class="leise abstand-oben">Aktiv: {{ reiter }} (Pfeiltasten wechseln den Reiter)</p>
    </AppPanel>

    <AppPanel titel="AppPillGroup">
      <AppPillGroup
        v-model="fachPill"
        label="Fach wählen"
        :optionen="[
          ...faecher.map((f) => ({ id: f.id, label: f.name, markiert: f.istEigenerKurs })),
          { id: 'gesperrt', label: 'Gesperrt', gesperrt: true },
        ]"
      />
      <p class="leise abstand-oben">Gewählt: {{ fachPill }}</p>
    </AppPanel>

    <AppPanel titel="AppTable">
      <AppTable
        :spalten="[
          { key: 'name', label: 'Name' },
          { key: 'benutzername', label: 'Benutzername' },
          { key: 'sterne', label: 'Sterne', ausrichtung: 'rechts' },
          { key: 'zuletztAktiv', label: 'Zuletzt aktiv', ausrichtung: 'rechts' },
        ]"
        :zeilen="schueler"
        zeilen-key="id"
        beschriftung="Schüler der Klasse 5b"
        leer-text="Noch keine Schüler."
        klickbar
        max-hoehe="260px"
        @zeile-klick="zeileGewaehlt"
      >
        <template #zelle-sterne="{ wert }">
          <span class="sterne"><AppIcon name="stern" :size="16" /> {{ wert }}</span>
        </template>
        <template #zelle-zuletztAktiv="{ zeile }">{{ datum(zeile.zuletztAktiv) }}</template>
      </AppTable>
      <p class="leise abstand-oben" aria-live="polite">
        {{ letzteZeile ? `Angeklickt: ${letzteZeile}` : 'Eine Zeile anklicken oder mit Enter wählen.' }}
      </p>
      <AppTable
        :spalten="[{ key: 'name', label: 'Name' }]"
        :zeilen="[]"
        zeilen-key="name"
        beschriftung="Leere Tabelle"
        leer-text="Noch keine Einträge."
      />
    </AppPanel>

    <AppPanel titel="AppModal">
      <AppButton text="Fenster öffnen" variante="sekundaer" @click="modalOffen = true" />
      <AppModal v-model:offen="modalOffen" titel="Schüler hinzufügen">
        <AppInput v-model="modalName" label="Name" platzhalter="z. B. Anna M." />
        <template #fuss>
          <AppButton text="Abbrechen" variante="sekundaer" @click="modalOffen = false" />
          <AppButton text="Hinzufügen" icon="plus" :gesperrt="!modalName" @click="modalOffen = false" />
        </template>
      </AppModal>
    </AppPanel>

    <AppPanel titel="AppBadge">
      <div class="reihe">
        <AppBadge text="Hilfe" variante="hilfe" />
        <AppBadge text="Eigener Kurs" variante="eigener-kurs" />
        <AppBadge text="Neutral" />
      </div>
    </AppPanel>

    <AppPanel titel="StufeFeld">
      <div class="reihe">
        <StufeFeld v-for="s in stufen" :key="s" :stufe="s" />
      </div>
      <div class="reihe">
        <StufeFeld v-for="s in stufen" :key="s" :stufe="s" :prozent="s * 14" />
      </div>
      <div class="reihe">
        <StufeFeld v-for="s in stufen" :key="s" :stufe="s" groesse="klein" />
      </div>
    </AppPanel>

    <AppPanel titel="RangPunkt">
      <div class="reihe">
        <RangPunkt v-for="r in RAENGE" :key="r" :rang="r" />
      </div>
    </AppPanel>

    <AppPanel titel="AppIcon">
      <ul class="icons">
        <li v-for="n in iconNamen" :key="n">
          <AppIcon :name="n" :size="24" />
          <span>{{ n }}</span>
        </li>
      </ul>
    </AppPanel>
  </section>
</template>

<style scoped>
.bausteine {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-5);
}

.bausteine > h1,
.bausteine > p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

.reihe {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
  margin-bottom: var(--abstand-4);
}

.raster {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--abstand-4) var(--abstand-5);
}

.abstand-oben {
  margin-top: var(--abstand-3);
}

.ohne-abstand {
  margin: 0;
}

.sterne {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  color: var(--farbe-warn);
}

.icons {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.icons li {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

@media (max-width: 760px) {
  .raster { grid-template-columns: 1fr; }
}
</style>
