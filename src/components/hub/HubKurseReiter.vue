<script setup lang="ts">
/* Reiter «Kurse» einer Klasse: pro Kurs ein Schalter, ob die Kinder der Klasse ihn sehen */
import { computed, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppToggle from '../ui/AppToggle.vue'
import HubKlasseThemen from './HubKlasseThemen.vue'
import HubFortschritt from './HubFortschritt.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { api, GRUNDKURSE, hubKlassenKurseLaden, hubThemenLaden, hubKurseLaden, hubKursSchalten, type GrundkursId, type HubKlasse, type HubKurs, type KursWahl } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const eigene = ref<HubKurs[]>([])
/** Eingeschaltete Kurse: «g:mathe» für Grundkurse, sonst die Kennung des eigenen Kurses */
const an = ref(new Set<string>())
const laedt = ref(true)
const fehler = ref('')
/** Kurse, die gerade gespeichert werden */
const speichert = ref(new Set<string>())

function schluessel(wahl: KursWahl): string {
  return 'grundkurs' in wahl ? `g:${wahl.grundkurs}` : wahl.kursId
}

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      const [kurse, schalter] = await Promise.all([hubKurseLaden(), hubKlassenKurseLaden(id)])
      eigene.value = kurse
      an.value = new Set([...schalter.grundkurse.map((g) => `g:${g}`), ...schalter.kurse])
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Die Kurse konnten nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

async function schalten(wahl: KursWahl, wert: boolean) {
  const s = schluessel(wahl)
  if (speichert.value.has(s)) return
  fehler.value = ''
  /* Sofort zeigen, bei einem Fehler zurückdrehen */
  const neu = new Set(an.value)
  if (wert) neu.add(s)
  else neu.delete(s)
  an.value = neu
  speichert.value = new Set(speichert.value).add(s)
  try {
    await hubKursSchalten(props.klasse.id, wahl, wert)
  } catch (e) {
    const zurueck = new Set(an.value)
    if (wert) zurueck.delete(s)
    else zurueck.add(s)
    an.value = zurueck
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    const fertig = new Set(speichert.value)
    fertig.delete(s)
    speichert.value = fertig
  }
}

/* Themen eines Kurses zeigen (zum Ein- und Ausblenden), erst beim Öffnen laden */
const themenOffen = ref<string | null>(null)
const themenListe = ref<{ id: string; name: string }[]>([])
async function themenZeigen(schluesselKurs: string, grundkurs: GrundkursId | null) {
  if (themenOffen.value === schluesselKurs) {
    themenOffen.value = null
    return
  }
  themenOffen.value = null
  fehler.value = ''
  try {
    themenListe.value = grundkurs ? (await api.getThemen(grundkurs)).map((t) => ({ id: t.id, name: t.name })) : (await hubThemenLaden(schluesselKurs)).map((t) => ({ id: t.id, name: t.name }))
    themenOffen.value = schluesselKurs
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Die Themen konnten nicht geladen werden.'
  }
}

const anzahlAn = computed(() => an.value.size)
/** Für die Fortschritts-Tabelle: eingeschaltete eigene Kurse */
const eigeneAn = computed(() => eigene.value.filter((k) => an.value.has(k.id)))
/** Für die Fortschritts-Tabelle: eingeschaltete Grundkurse */
const grundkurseAn = computed<GrundkursId[]>(() => GRUNDKURSE.filter((g) => an.value.has(`g:${g.id}`)).map((g) => g.id))
</script>

<template>
  <HubFortschritt v-if="!laedt" :klasse="klasse" :grundkurse="grundkurseAn" :eigene="eigeneAn" />
  <section class="kurse-reiter">
    <h2 class="titel-oben">Welche Kurse die Klasse sieht</h2>
    <p v-if="!laedt" class="leise">Eingeschaltet: {{ anzahlAn }}</p>

    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-if="laedt" class="leise">Kurse werden geladen …</p>

    <template v-else>
      <h2>Grundkurse</h2>
      <ul class="liste">
        <li v-for="g in GRUNDKURSE" :key="g.id" class="eintrag">
          <div class="zeile">
            <span class="punkt" :style="{ '--kurs-farbe': `var(--kurs-${g.farbe}-2)` }" aria-hidden="true" />
            <AppToggle
              :model-value="an.has(`g:${g.id}`)"
              :label="g.name"
              :gesperrt="speichert.has(`g:${g.id}`)"
              @update:model-value="schalten({ grundkurs: g.id }, $event)"
            />
            <AppButton v-if="an.has(`g:${g.id}`)" :text="themenOffen === `g:${g.id}` ? 'Themen schliessen' : 'Themen'" variante="sekundaer" groesse="klein" class="zeile__themen" @click="themenZeigen(`g:${g.id}`, g.id)" />
          </div>
          <HubKlasseThemen v-if="themenOffen === `g:${g.id}`" :key="`g:${g.id}`" :klasse-id="klasse.id" :themen="themenListe" />
        </li>
      </ul>

      <h2>Meine Kurse</h2>
      <ul v-if="eigene.length" class="liste">
        <li v-for="k in eigene" :key="k.id" class="eintrag">
          <div class="zeile">
            <span class="punkt" :style="{ '--kurs-farbe': `var(--kurs-${k.farbe}-2)` }" aria-hidden="true" />
            <AppToggle
              :model-value="an.has(k.id)"
              :label="k.name"
              hinweis="Die Kinder sehen nur Themen, die schon Aufgaben haben."
              :gesperrt="speichert.has(k.id)"
              @update:model-value="schalten({ kursId: k.id }, $event)"
            />
            <AppButton v-if="an.has(k.id)" :text="themenOffen === k.id ? 'Themen schliessen' : 'Themen'" variante="sekundaer" groesse="klein" class="zeile__themen" @click="themenZeigen(k.id, null)" />
          </div>
          <HubKlasseThemen v-if="themenOffen === k.id" :key="k.id" :klasse-id="klasse.id" :themen="themenListe" />
        </li>
      </ul>
      <p v-else class="leise">
        Du hast noch keine eigenen Kurse. Unter <RouterLink to="/lehrperson/kurse">Kurse</RouterLink> kannst du einen erstellen.
      </p>
    </template>
  </section>
</template>

<style scoped>
.kurse-reiter {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.kurse-reiter p {
  margin: 0;
}

h2 {
  margin: var(--abstand-4) 0 0;
  font-size: var(--text-titel);
}

/* Abstand zur Fortschritts-Tabelle darüber */
.kurse-reiter {
  margin-top: var(--abstand-6);
}

.kurse-reiter .titel-oben {
  margin-top: 0;
}

h2:not(.titel-oben) {
  font-size: var(--text-gross);
}

.leise {
  color: var(--farbe-text-leise);
}

.meldung {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}

.liste {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
  list-style: none;
}

.zeile {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-2) var(--abstand-4);
}

.zeile__themen {
  margin-left: auto;
}

.eintrag + .eintrag {
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.punkt {
  flex: none;
  width: var(--abstand-3);
  height: var(--abstand-3);
  border-radius: var(--radius-rund);
  background: var(--kurs-farbe);
}
</style>
