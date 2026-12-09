<script setup lang="ts">
/* Vorschau einer Aufgabe («Auswahl» oder «Stimmt / Stimmt nicht»), so wie ein Kind sie sieht. Man kann sie ausprobieren. */
import { computed, ref, watch } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'
import { hubBildAdressen, STIMMT_ANTWORTEN, stimmtRichtig, type AufgabenEntwurf } from '../../api'

const props = defineProps<{ entwurf: AufgabenEntwurf }>()

const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
/* Die Kinder haben bei jeder Antwort nur einen Versuch */
const versuche = ref<number[]>([])
const hinweiseOffen = ref(0)

const istStimmt = computed(() => props.entwurf.art === 'stimmt')
const antworten = computed(() => (istStimmt.value ? STIMMT_ANTWORTEN : props.entwurf.antworten))
const richtig = computed(() => (istStimmt.value ? stimmtRichtig(props.entwurf.stimmt) : props.entwurf.richtig))

const fertig = computed(() => versuche.value.length >= 1)
const geloest = computed(() => versuche.value.includes(richtig.value))

function waehle(i: number) {
  if (fertig.value) return
  versuche.value = [...versuche.value, i]
}

function nochmals() {
  versuche.value = []
  hinweiseOffen.value = 0
}

/* Bilder vom Speicher (nur Adressen, die Bilder selbst lädt der Browser) */
const adressen = ref(new Map<string, string>())
watch(
  () => [props.entwurf.bild?.pfad, props.entwurf.erklaerungBild?.pfad],
  async (pfade) => {
    const da = pfade.filter((p): p is string => !!p)
    if (!da.length) return
    try {
      adressen.value = await hubBildAdressen(da)
    } catch {
      /* Ohne Bild weiter: die Vorschau bleibt brauchbar */
    }
  },
  { immediate: true },
)
const bildUrl = computed(() => (props.entwurf.bild ? adressen.value.get(props.entwurf.bild.pfad) : undefined))
const erklaerungBildUrl = computed(() => (props.entwurf.erklaerungBild ? adressen.value.get(props.entwurf.erklaerungBild.pfad) : undefined))

/* Ändert die Lehrperson etwas, beginnt das Ausprobieren von vorn */
watch(
  () => JSON.stringify(props.entwurf),
  () => nochmals(),
)
</script>

<template>
  <div class="vorschau" aria-label="Vorschau für Kinder">
    <p class="vorschau__titel">So sieht es das Kind <span class="leise">(zum Ausprobieren anklicken)</span></p>
    <div class="karte">
      <p class="frage">{{ entwurf.frage.trim() || (istStimmt ? 'Hier steht die Aussage.' : 'Hier steht die Frage.') }}</p>
      <img v-if="bildUrl" :src="bildUrl" :alt="entwurf.bild?.alt ?? ''" class="bild" />
      <div class="antworten">
        <button
          v-for="(a, i) in antworten"
          :key="i"
          type="button"
          class="antwort"
          :class="{
            'antwort--richtig': fertig && i === richtig,
            'antwort--falsch': versuche.includes(i) && i !== richtig,
          }"
          :disabled="fertig || versuche.includes(i)"
          @click="waehle(i)"
        >
          <span class="antwort__buchstabe">{{ BUCHSTABEN[i] }}</span>
          <span class="antwort__text">{{ a.trim() || '…' }}</span>
        </button>
      </div>

      <p v-if="geloest" class="rueckmeldung rueckmeldung--richtig" role="status">
        <AppIcon name="haken" :size="18" />
        Richtig!
      </p>
      <div v-else-if="fertig" class="erklaerung" role="status">
        <strong>Erklärung</strong>
        <p>{{ entwurf.erklaerung.trim() || 'Hier steht die Erklärung.' }}</p>
        <img v-if="erklaerungBildUrl" :src="erklaerungBildUrl" :alt="entwurf.erklaerungBild?.alt ?? ''" class="bild" />
      </div>

      <div v-if="entwurf.hinweise.length && !fertig" class="hinweise">
        <p v-for="(h, i) in entwurf.hinweise.slice(0, hinweiseOffen)" :key="i" class="hinweis">💡 {{ h.trim() || '…' }}</p>
        <button v-if="hinweiseOffen < entwurf.hinweise.length" type="button" class="textknopf" @click="hinweiseOffen++">
          Hinweis {{ hinweiseOffen + 1 }} ansehen
        </button>
      </div>

      <button v-if="versuche.length" type="button" class="textknopf nochmals" @click="nochmals">Nochmals ausprobieren</button>
    </div>
    <p v-if="!istStimmt && entwurf.mischen" class="leise klein">Die Kinder sehen die Antworten in zufälliger Reihenfolge.</p>
  </div>
</template>

<style scoped>
.vorschau {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
}

.vorschau p {
  margin: 0;
}

.vorschau__titel {
  font-weight: var(--gewicht-halbfett);
}

.leise {
  color: var(--farbe-text-leise);
  font-weight: normal;
}

.klein {
  font-size: var(--text-klein);
}

.karte {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-seite);
}

.frage {
  font-size: var(--text-gross);
  font-weight: var(--gewicht-halbfett);
  overflow-wrap: anywhere;
}

.antworten {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--abstand-2);
}

.antwort {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius);
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.antwort:hover:not(:disabled) {
  border-color: var(--farbe-akzent-dunkel);
}

.antwort:disabled {
  cursor: default;
}

.antwort:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.antwort__buchstabe {
  flex: none;
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-fett);
}

.antwort__text {
  overflow-wrap: anywhere;
}

.antwort--richtig {
  border-color: var(--farbe-ok);
  box-shadow: inset 0 0 0 var(--linie-duenn) var(--farbe-ok);
}

.antwort--falsch {
  border-color: var(--farbe-fehler);
  opacity: 0.7;
}

.rueckmeldung {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  font-weight: var(--gewicht-halbfett);
}

.rueckmeldung--richtig {
  color: var(--farbe-ok);
}

.rueckmeldung--falsch {
  color: var(--farbe-warn);
}

.erklaerung {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  padding: var(--abstand-3);
  border-left: var(--kurs-streifen) solid var(--farbe-akzent);
  border-radius: var(--radius-klein);
  background: var(--farbe-flaeche);
}

.hinweise {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-2);
}

.hinweis {
  color: var(--farbe-text-leise);
}

.textknopf {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0;
  border: 0;
  background: none;
  color: var(--farbe-akzent);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.nochmals {
  align-self: flex-start;
}
.bild {
  display: block;
  align-self: center;
  max-width: 100%;
  max-height: var(--bild-vorschau-hoehe);
  margin: 0 auto;
  border-radius: var(--radius-klein);
  object-fit: contain;
}
</style>
