<script setup lang="ts">
/* Ganze Klasse: welche Aufgaben viele nicht lösen konnten. Gleiche falsche Antworten sind zusammengefasst. */
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuffrischen } from '../../composables/auffrischen'
import AppModal from '../ui/AppModal.vue'
import AppLeer from '../ui/AppLeer.vue'
import AppIcon from '../../icons/AppIcon.vue'
import HubAufgabeAnsehen from './HubAufgabeAnsehen.vue'
import { anzeigename, hubHinweisGesehen, hubSchuelerLaden, lernzielTitel, nachVorlagen, protokollLaden, type HubKlasse, type ProtokollEintrag } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
const route = useRoute()

const eintraege = ref<ProtokollEintrag[]>([])
const namen = ref(new Map<string, string>())
const laedt = ref(true)
const fehler = ref('')
const offeneVorlage = ref('')

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    offeneVorlage.value = ''
    try {
      const kinder = await hubSchuelerLaden(id)
      const liste = await protokollLaden(kinder.map((k) => k.id), 2000)
      if (id !== props.klasse.id) return
      namen.value = new Map(kinder.map((k) => [k.id, anzeigename(k)]))
      eintraege.value = liste
      void hubHinweisGesehen(id, 'fehler')
      /* Der Hinweis auf der Klassenkarte öffnet gleich die richtige Aufgabe */
      if (typeof route.query.vorlage === 'string') offeneVorlage.value = route.query.vorlage
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Die Aufgaben konnten nicht geladen werden.'
    } finally {
      laedt.value = false
    }
    if (offeneVorlage.value) {
      await nextTick()
      document.querySelector('.reiter-aufgaben .kopf[aria-expanded="true"]')?.scrollIntoView({ block: 'center' })
    }
  },
  { immediate: true },
)

/* Neue Fehler der Kinder erscheinen von selbst, das Aufgeklappte bleibt offen */
useAuffrischen(async () => {
  const id = props.klasse.id
  if (laedt.value) return
  const kinder = await hubSchuelerLaden(id)
  const liste = await protokollLaden(kinder.map((k) => k.id), 2000)
  if (id !== props.klasse.id) return
  namen.value = new Map(kinder.map((k) => [k.id, anzeigename(k)]))
  eintraege.value = liste
  fehler.value = ''
}, 30_000)

const vorlagen = computed(() => nachVorlagen(eintraege.value))
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const name = (id: string) => namen.value.get(id) ?? 'Schüler'
const kinderText = (n: number) => (`${n} Schüler`)

const offen = ref<ProtokollEintrag | null>(null)
const fensterOffen = computed({ get: () => offen.value !== null, set: (v) => { if (!v) offen.value = null } })
</script>

<template>
  <div class="reiter-aufgaben">
    <p v-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <p v-else-if="laedt" class="leise">Wird geladen …</p>
    <AppLeer v-else-if="!vorlagen.length" icon="haken" titel="Noch keine Aufgaben" text="Hier erscheinen Aufgaben, die Schüler nicht auf Anhieb lösen konnten. Gespeichert wird seit dem Einbau dieser Funktion." />
    <template v-else>
      <h2>Das konnten viele nicht lösen</h2>
      <section v-for="v in vorlagen" :key="v.vorlage" class="karte">
        <button type="button" class="kopf" :aria-expanded="offeneVorlage === v.vorlage" @click="offeneVorlage = offeneVorlage === v.vorlage ? '' : v.vorlage">
          <span class="text">
            <span class="titel">{{ lernzielTitel(v.eintraege[0]) ?? 'Weitere Aufgaben' }}</span>
            <span class="leise">zum Beispiel: {{ klartext(v.eintraege[0]?.aufgabe.frage ?? '') }}</span>
          </span>
          <span class="anzahl">{{ kinderText(v.kinder.length) }}</span>
          <AppIcon name="winkel-rechts" :size="18" class="pfeil" :class="{ 'pfeil--offen': offeneVorlage === v.vorlage }" />
        </button>
        <div v-if="offeneVorlage === v.vorlage" class="arten">
          <div v-for="(a, i) in v.arten" :key="i" class="art">
            <p class="denkfehler">
              <strong>{{ kinderText(a.kinder.length) }}<template v-if="a.beispiel">, zum Beispiel</template>:</strong>
              {{ a.antwort || 'keine Eingabe' }}<template v-if="a.richtig"> statt {{ a.richtig }}</template>
              <span v-if="klartext(a.text) !== a.antwort" class="leise hinweistext">{{ klartext(a.text) }}</span>
            </p>
            <ul class="antworten">
              <li v-for="e in a.eintraege" :key="e.id">
                <button type="button" class="antwort" @click="offen = e">
                  <span>{{ name(e.schuelerId) }}</span>
                  <span class="falsch">{{ klartext(e.versuche[0]?.text ?? '') || 'keine Eingabe' }}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </template>

    <AppModal v-model:offen="fensterOffen" :titel="offen ? `So hat es ${name(offen.schuelerId)} gesehen` : ''" breite="breit">
      <HubAufgabeAnsehen v-if="offen" :key="offen.id" :eintrag="offen" />
    </AppModal>
  </div>
</template>

<style scoped>
.reiter-aufgaben {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.reiter-aufgaben p,
h2,
ul {
  margin: 0;
}

h2 {
  font-size: var(--text-normal);
}

.karte {
  padding: var(--abstand-4);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.kopf,
.antwort {
  border: 0;
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.kopf:focus-visible,
.antwort:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.kopf {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  width: 100%;
  padding: 0;
  background: none;
}

.text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.titel {
  font-weight: var(--gewicht-halbfett);
}

.anzahl {
  flex: none;
  font-weight: var(--gewicht-halbfett);
  color: var(--farbe-fehler);
}

.pfeil {
  flex: none;
}

.pfeil--offen {
  transform: rotate(90deg);
}

.arten {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  margin-top: var(--abstand-4);
}

.denkfehler {
  overflow-wrap: anywhere;
}

.hinweistext {
  display: block;
}

.antworten {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 180px), 1fr));
  gap: var(--abstand-2);
  margin-top: var(--abstand-2);
  padding: 0;
  list-style: none;
}

.antwort {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: var(--abstand-2) var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--farbe-feld);
  overflow-wrap: anywhere;
}

.falsch {
  color: var(--farbe-fehler);
}

.leise {
  color: var(--farbe-text-leise);
}

.schlecht {
  color: var(--farbe-fehler);
}
</style>
