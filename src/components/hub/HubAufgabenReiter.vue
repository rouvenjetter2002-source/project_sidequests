<script setup lang="ts">
/* Ganze Klasse: welche Aufgaben viele nicht lösen konnten. Links die Liste, daneben die echte Aufgabe wie bei den Schülern. */
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuffrischen } from '../../composables/auffrischen'
import { useHandy } from '../../composables/handy'
import AppLeer from '../ui/AppLeer.vue'
import AppIcon from '../../icons/AppIcon.vue'
import HubFehlerAufgabe from './HubFehlerAufgabe.vue'
import { anzeigename, hubHinweisGesehen, hubSchuelerLaden, lernzielTitel, nachVorlagen, protokollLaden, type HubKlasse, type ProtokollEintrag, type VorlagenFehler } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
const emit = defineEmits<{ whiteboard: [blattId: string] }>()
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
    let gezielt = false
    try {
      const kinder = await hubSchuelerLaden(id)
      const liste = await protokollLaden(kinder.map((k) => k.id), 2000)
      if (id !== props.klasse.id) return
      namen.value = new Map(kinder.map((k) => [k.id, anzeigename(k)]))
      eintraege.value = liste
      void hubHinweisGesehen(id, 'fehler')
      /* Der Hinweis auf der Klassenkarte öffnet gleich die richtige Aufgabe */
      const wunsch = vorlagen.value.find((v) => v.vorlage === route.query.vorlage)
      offeneVorlage.value = (wunsch ?? vorlagen.value[0])?.vorlage ?? ''
      gezielt = !!wunsch
      einzelneOffen.value = einzelne.value.some((v) => v.vorlage === offeneVorlage.value)
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Die Aufgaben konnten nicht geladen werden.'
    } finally {
      laedt.value = false
    }
    if (gezielt) {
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
/** Zuerst, was mehrere nicht lösen konnten. Einzelne Fehler stehen zugeklappt darunter. */
const mehrere = computed(() => vorlagen.value.filter((v) => v.kinder.length > 1))
const einzelne = computed(() => vorlagen.value.filter((v) => v.kinder.length === 1))
const gruppen = computed(() => [
  { id: 'mehrere', liste: mehrere.value },
  { id: 'einzelne', liste: einzelneOffen.value || !mehrere.value.length ? einzelne.value : [] },
])
const einzelneOffen = ref(false)
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const name = (id: string) => namen.value.get(id) ?? 'Schüler'
const titel = (v: VorlagenFehler) => lernzielTitel(v.eintraege[0]) ?? klartext(v.eintraege[0]?.aufgabe.frage ?? 'Weitere Aufgaben')
const kinderText = (n: number) => (`${n} Schüler`)

const handy = useHandy()
const gewaehlt = computed(() => vorlagen.value.find((v) => v.vorlage === offeneVorlage.value))
/** Am Computer ist immer eine Aufgabe offen, auf dem Handy klappt ein zweiter Klick sie zu */
async function waehlen(vorlage: string, e: Event) {
  const zeile = e.currentTarget as HTMLElement
  offeneVorlage.value = handy.value && offeneVorlage.value === vorlage ? '' : vorlage
  /* Handy: Klappt darüber etwas zu, bleibt die angetippte Zeile trotzdem sichtbar */
  if (!handy.value) return
  await nextTick()
  if (zeile.getBoundingClientRect().top < 0) zeile.scrollIntoView({ block: 'center' })
}
</script>

<template>
  <div class="reiter-aufgaben">
    <p v-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <p v-else-if="laedt" class="leise">Wird geladen …</p>
    <AppLeer v-else-if="!vorlagen.length" icon="haken" titel="Noch keine Aufgaben" text="Hier erscheinen Aufgaben, die Schüler nicht auf Anhieb lösen konnten. Gespeichert wird seit dem Einbau dieser Funktion." />
    <div v-else class="aufteilung">
      <div class="auswahl">
      <template v-for="g in gruppen" :key="g.id">
        <h2 v-if="g.id === 'mehrere' && g.liste.length">Das konnten mehrere nicht lösen</h2>
        <button v-else-if="g.id === 'einzelne' && mehrere.length && einzelne.length" type="button" class="mehr" :aria-expanded="einzelneOffen" @click="einzelneOffen = !einzelneOffen">
          Nur einzelne Schüler ({{ einzelne.length }})
          <AppIcon name="winkel-rechts" :size="16" class="pfeil" :class="{ 'pfeil--offen': einzelneOffen }" />
        </button>
        <h2 v-else-if="g.liste.length">Das konnten einzelne nicht lösen</h2>
        <div v-if="g.liste.length" class="liste">
          <section v-for="v in g.liste" :key="v.vorlage" class="eintrag">
            <button type="button" class="kopf" :class="{ 'kopf--aktiv': offeneVorlage === v.vorlage }" :aria-expanded="offeneVorlage === v.vorlage" @click="waehlen(v.vorlage, $event)">
              <span class="titel">{{ titel(v) }}</span>
              <span class="anzahl">{{ v.kinder.length === 1 ? name(v.kinder[0]!) : kinderText(v.kinder.length) }}</span>
            </button>
            <HubFehlerAufgabe v-if="handy && offeneVorlage === v.vorlage" :key="v.vorlage" class="innen" :klasse-id="klasse.id" :fehler="v" :titel="titel(v)" :namen="namen" schmal @whiteboard="emit('whiteboard', $event)" />
          </section>
        </div>
      </template>
      </div>
      <HubFehlerAufgabe v-if="!handy && gewaehlt" :key="gewaehlt.vorlage" class="feld" :klasse-id="klasse.id" :fehler="gewaehlt" :titel="titel(gewaehlt)" :namen="namen" @whiteboard="emit('whiteboard', $event)" />
    </div>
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

.aufteilung {
  display: grid;
  grid-template-columns: var(--aufgabenliste-breite) minmax(0, 1fr);
  align-items: start;
  gap: var(--abstand-5);
}

.auswahl {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-width: 0;
}

.kopf--aktiv {
  background: var(--farbe-zeile-hover);
  box-shadow: inset var(--abstand-1) 0 0 var(--farbe-akzent);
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

.kopf,
.mehr {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  border: 0;
  background: none;
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.kopf {
  width: 100%;
  padding: var(--abstand-3) var(--abstand-4);
}

.kopf:hover {
  background: var(--farbe-zeile-hover);
}

.mehr {
  align-self: flex-start;
  gap: var(--abstand-2);
  margin-top: var(--abstand-3);
  padding: var(--abstand-2) 0;
  font-weight: var(--gewicht-halbfett);
}

.kopf:focus-visible,
.mehr:focus-visible {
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

.pfeil {
  flex: none;
  color: var(--farbe-text-leise);
}

.pfeil--offen {
  transform: rotate(90deg);
}

.leise {
  color: var(--farbe-text-leise);
}

.schlecht {
  color: var(--farbe-fehler);
}

@media (max-width: 760px) {
  .aufteilung {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
