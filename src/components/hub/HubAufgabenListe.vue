<script setup lang="ts">
/* Aufgaben, die ein Kind nicht lösen konnte: nach Lernziel geordnet, ein Klick zeigt die Aufgabe */
import { computed, ref } from 'vue'
import AppModal from '../ui/AppModal.vue'
import AppLeer from '../ui/AppLeer.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import HubAufgabeAnsehen from './HubAufgabeAnsehen.vue'
import { lernzielTitel, nichtGeloest, richtigeAntwort, type ProtokollEintrag } from '../../api'

const props = defineProps<{
  eintraege: ProtokollEintrag[]
  /** Vom Fortschritt her: nur diese Solo-Runden oder diese Lernkontrolle */
  nur?: { art: string; thema: string } | null
}>()
defineEmits<{ alle: [] }>()

const zeigen = ref('offen')
const WAHL = [
  { id: 'offen', label: 'Nicht gelöst' },
  { id: 'alle', label: 'Auch mit Hinweis gelöst' },
]
const gruppen = computed(() => {
  const m = new Map<string, { titel: string; eintraege: ProtokollEintrag[] }>()
  for (const e of props.eintraege.filter((x) => (zeigen.value === 'alle' || nichtGeloest(x)) && (!props.nur || (x.art === props.nur.art && x.thema === props.nur.thema)))) {
    const titel = lernzielTitel(e) ?? 'Eigene und weitere Aufgaben'
    const g = m.get(titel) ?? { titel, eintraege: [] }
    g.eintraege.push(e)
    m.set(titel, g)
  }
  return [...m.values()].sort((a, b) => b.eintraege.length - a.eintraege.length)
})

const offen = ref<ProtokollEintrag | null>(null)
const fensterOffen = computed({ get: () => offen.value !== null, set: (v) => { if (!v) offen.value = null } })
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const datum = (iso: string) => new Date(iso).toLocaleDateString('de-CH')
const art = (a: ProtokollEintrag['art']) => (a === 'solo' ? 'Solo' : a === 'checkin' ? 'Check-In' : 'Lernkontrolle')
</script>

<template>
  <div class="aufgaben">
    <AppPillGroup v-model="zeigen" :optionen="WAHL" label="Welche Aufgaben zeigen" />
    <p v-if="nur" class="leise">
      Nur {{ nur.art === 'solo' ? 'die Solo-Runden' : 'die Lernkontrolle' }} aus dem angeklickten Kästchen.
      <button type="button" class="alle" @click="$emit('alle')">Alle Aufgaben zeigen</button>
    </p>
    <AppLeer v-if="!gruppen.length" icon="haken" titel="Keine Aufgaben" text="Hier erscheinen Aufgaben, die der Schüler nicht auf Anhieb lösen konnte. Gespeichert wird seit dem Einbau dieser Funktion." />
    <section v-for="g in gruppen" :key="g.titel" class="gruppe">
      <h3>{{ g.titel }} <span class="leise">({{ g.eintraege.length }})</span></h3>
      <ul>
        <li v-for="e in g.eintraege" :key="e.id">
          <button type="button" class="zeile" @click="offen = e">
            <span class="punkt" :class="`punkt--${e.ergebnis}`" aria-hidden="true" />
            <span class="text">
              <span class="frage">{{ klartext(e.aufgabe.frage) }}</span>
              <span class="leise klein">Antwort: {{ klartext(e.versuche[0]?.text ?? '') || 'keine' }}<template v-if="e.ergebnis !== 'hinweis'"> statt {{ richtigeAntwort(e) }}</template> · {{ art(e.art) }} · {{ datum(e.zeit) }}</span>
            </span>
          </button>
        </li>
      </ul>
    </section>

    <AppModal v-model:offen="fensterOffen" titel="So hat es der Schüler gesehen" breite="breit">
      <HubAufgabeAnsehen v-if="offen" :key="offen.id" :eintrag="offen" />
    </AppModal>
  </div>
</template>

<style scoped>
.aufgaben {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.gruppe {
  padding: var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

h3 {
  margin: 0 0 var(--abstand-2);
  font-size: var(--text-normal);
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li + li {
  border-top: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.aufgaben p {
  margin: 0;
}

.alle {
  padding: 0;
  border: 0;
  background: none;
  color: var(--farbe-text);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.zeile {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-3);
  width: 100%;
  padding: var(--abstand-3) 0;
  border: 0;
  background: none;
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.zeile:hover .frage {
  text-decoration: underline;
}

.zeile:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.punkt {
  flex: none;
  width: var(--punkt-groesse);
  height: var(--punkt-groesse);
  margin-top: var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-text-leise);
}

.punkt--falsch {
  background: var(--farbe-fehler);
}

.punkt--spaeter {
  background: var(--farbe-muenze-dunkel);
}

.text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
}

.leise {
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-normal);
}

.klein {
  font-size: var(--text-klein);
}
</style>
