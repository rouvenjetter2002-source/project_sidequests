<script setup lang="ts">
/* Aufgaben, die ein Schüler nicht lösen konnte. Links die Lernziele, daneben die echte Aufgabe wie im Reiter «Aufgaben» der Klasse. */
import { computed, nextTick, ref } from 'vue'
import AppLeer from '../ui/AppLeer.vue'
import AppMenue from '../ui/AppMenue.vue'
import HubKindAufgabe from './HubKindAufgabe.vue'
import { useHandy } from '../../composables/handy'
import { lernzielTitel, nichtGeloest, type ProtokollEintrag } from '../../api'

const props = defineProps<{
  klasseId: string
  eintraege: ProtokollEintrag[]
  /** Vom Fortschritt her: nur diese Solo-Runden oder diese Lernkontrolle */
  nur?: { art: string; thema: string } | null
  /** In einem Fenster: die Aufgabe klappt unter der Zeile auf */
  schmal?: boolean
}>()
defineEmits<{ alle: [] }>()

const zeigen = ref('offen')
const WAHL = [
  { id: 'offen', text: 'Nicht gelöst' },
  { id: 'alle', text: 'Auch mit Hinweis gelöst' },
]
const punkte = computed(() => WAHL.map((w) => ({ ...w, aktiv: w.id === zeigen.value })))
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const gruppen = computed(() => {
  const m = new Map<string, { id: string; titel: string; eintraege: ProtokollEintrag[] }>()
  for (const e of props.eintraege.filter((x) => (zeigen.value === 'alle' || nichtGeloest(x)) && (!props.nur || (x.art === props.nur.art && x.thema === props.nur.thema)))) {
    const titel = lernzielTitel(e) ?? klartext(e.aufgabe.frage)
    const g = m.get(titel) ?? { id: titel, titel, eintraege: [] }
    g.eintraege.push(e)
    m.set(titel, g)
  }
  return [...m.values()].sort((a, b) => b.eintraege.length - a.eintraege.length)
})

const handy = useHandy()
const klappt = computed(() => handy.value || props.schmal)
/** Am Computer ist immer eine Aufgabe offen, sonst klappt ein zweiter Klick sie zu */
const gewaehlt = ref('')
const offen = computed(() => gruppen.value.find((g) => g.id === gewaehlt.value) ?? (klappt.value ? undefined : gruppen.value[0]))
async function waehlen(id: string, e: Event) {
  const zeile = e.currentTarget as HTMLElement
  gewaehlt.value = klappt.value && gewaehlt.value === id ? '' : id
  /* Klappt darüber etwas zu, bleibt die angetippte Zeile trotzdem sichtbar */
  if (!klappt.value) return
  await nextTick()
  if (zeile.getBoundingClientRect().top < 0) zeile.scrollIntoView({ block: 'center' })
}
</script>

<template>
  <div class="aufgaben" :class="{ 'aufgaben--klappt': klappt }">
    <div class="auswahl">
      <AppMenue :punkte="punkte" label="Welche Aufgaben zeigen" :knopf-text="WAHL.find((w) => w.id === zeigen)?.text" knopf-art="neben" class="filter" @waehle="zeigen = $event" />
      <p v-if="nur" class="leise">
        Nur {{ nur.art === 'solo' ? 'die Solo-Runden' : 'die Lernkontrolle' }} aus dem angeklickten Kästchen.
        <button type="button" class="alle" @click="$emit('alle')">Alle Aufgaben zeigen</button>
      </p>
      <div v-if="gruppen.length" class="liste">
        <section v-for="g in gruppen" :key="g.id" class="eintrag">
          <button type="button" class="kopf" :class="{ 'kopf--aktiv': offen === g }" :aria-expanded="offen === g" @click="waehlen(g.id, $event)">
            <span class="titel">{{ g.titel }}</span>
            <span v-if="g.eintraege.length > 1" class="anzahl">{{ g.eintraege.length }}-mal</span>
          </button>
          <HubKindAufgabe v-if="klappt && offen === g" class="innen" :klasse-id="klasseId" :eintraege="g.eintraege" :schmal="handy" />
        </section>
      </div>
    </div>
    <AppLeer v-if="!gruppen.length" icon="haken" titel="Keine Aufgaben" text="Hier erscheinen Aufgaben, die der Schüler nicht auf Anhieb lösen konnte." />
    <HubKindAufgabe v-else-if="!klappt && offen" :key="offen.id" class="feld" :klasse-id="klasseId" :eintraege="offen.eintraege" />
  </div>
</template>

<style scoped>
.aufgaben {
  display: grid;
  grid-template-columns: var(--aufgabenliste-breite) minmax(0, 1fr);
  align-items: start;
  gap: var(--abstand-5);
}

.aufgaben--klappt {
  grid-template-columns: minmax(0, 1fr);
}

.auswahl {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-width: 0;
}

.filter {
  align-self: flex-start;
}

.aufgaben p {
  margin: 0;
}

/* Bei langen Listen bleibt die Aufgabe neben der Zeile sichtbar */
.feld {
  position: sticky;
  top: calc(var(--hoehe-kopf, 4rem) + var(--abstand-3));
}

.innen {
  padding: var(--abstand-3);
}

.liste {
  overflow: hidden;
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.eintrag + .eintrag {
  border-top: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.kopf {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  width: 100%;
  padding: var(--abstand-3) var(--abstand-4);
  border: 0;
  background: none;
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.kopf:hover {
  background: var(--farbe-zeile-hover);
}

.kopf--aktiv {
  background: var(--farbe-zeile-hover);
  box-shadow: inset var(--abstand-1) 0 0 var(--farbe-akzent);
}

.kopf:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: calc(var(--fokus-abstand) * -1);
}

.titel {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.anzahl {
  flex: none;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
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

.leise {
  color: var(--farbe-text-leise);
}
</style>
