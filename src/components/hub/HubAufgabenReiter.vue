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
      einzelneOffen.value = einzelne.value.some((v) => v.vorlage === offeneVorlage.value)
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
/** Zuerst, was mehrere nicht lösen konnten. Einzelne Fehler stehen zugeklappt darunter. */
const mehrere = computed(() => vorlagen.value.filter((v) => v.kinder.length > 1))
const einzelne = computed(() => vorlagen.value.filter((v) => v.kinder.length === 1))
const gruppen = computed(() => [
  { id: 'mehrere', liste: mehrere.value },
  { id: 'einzelne', liste: einzelneOffen.value || !mehrere.value.length ? einzelne.value : [] },
])
const einzelneOffen = ref(false)
/** Pro Fehler steht jedes Kind einmal da, mit seiner letzten Aufgabe */
const proKind = (liste: ProtokollEintrag[]) => [...new Map(liste.map((e) => [e.schuelerId, e])).values()]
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
      <template v-for="g in gruppen" :key="g.id">
        <h2 v-if="g.id === 'mehrere' && g.liste.length">Das konnten mehrere nicht lösen</h2>
        <button v-else-if="g.id === 'einzelne' && mehrere.length && einzelne.length" type="button" class="mehr" :aria-expanded="einzelneOffen" @click="einzelneOffen = !einzelneOffen">
          Nur einzelne Schüler ({{ einzelne.length }})
          <AppIcon name="winkel-rechts" :size="16" class="pfeil" :class="{ 'pfeil--offen': einzelneOffen }" />
        </button>
        <h2 v-else-if="g.liste.length">Das konnten einzelne nicht lösen</h2>
        <div v-if="g.liste.length" class="liste">
          <section v-for="v in g.liste" :key="v.vorlage" class="eintrag">
            <button type="button" class="kopf" :aria-expanded="offeneVorlage === v.vorlage" @click="offeneVorlage = offeneVorlage === v.vorlage ? '' : v.vorlage">
              <span class="titel">{{ lernzielTitel(v.eintraege[0]) ?? klartext(v.eintraege[0]?.aufgabe.frage ?? 'Weitere Aufgaben') }}</span>
              <span class="anzahl">{{ v.kinder.length === 1 ? name(v.kinder[0]!) : kinderText(v.kinder.length) }}</span>
              <AppIcon name="winkel-rechts" :size="18" class="pfeil" :class="{ 'pfeil--offen': offeneVorlage === v.vorlage }" />
            </button>
            <ul v-if="offeneVorlage === v.vorlage" class="arten">
              <li v-for="(a, i) in v.arten" :key="i" class="art">
                <span class="antwort"><b>{{ a.antwort || 'Keine Eingabe' }}</b><span v-if="a.richtig" class="leise">Richtig: {{ a.richtig }}</span></span>
                <span class="namen">
                  <button v-for="e in proKind(a.eintraege)" :key="e.id" type="button" class="kind" :title="`Aufgabe von ${name(e.schuelerId)} ansehen`" @click="offen = e">{{ name(e.schuelerId) }}</button>
                </span>
              </li>
            </ul>
          </section>
        </div>
      </template>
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
.mehr:focus-visible,
.kind:focus-visible {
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

.arten {
  padding: 0 var(--abstand-4) var(--abstand-3);
  list-style: none;
}

.art {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-2) var(--abstand-4);
  padding: var(--abstand-2) 0;
  border-top: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.antwort {
  display: flex;
  flex: 1 1 16rem;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
}

.antwort b {
  font-weight: var(--gewicht-normal);
  color: var(--farbe-fehler);
}

.namen {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.kind {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.leise {
  color: var(--farbe-text-leise);
}

.schlecht {
  color: var(--farbe-fehler);
}
</style>
