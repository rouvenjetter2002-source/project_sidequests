<script setup lang="ts">
/* Vorschau einer Aufgabe (alle Aufgabenarten), so wie ein Kind sie sieht. Man kann sie ausprobieren. */
import { computed, ref, watch } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'
import ArtAufgabe from '../aufgaben/ArtAufgabe.vue'
import { hubBildAdressen, liesZahl, neuFehler, neuZuDb, type NeueArtId, type Pruefung, STIMMT_ANTWORTEN, stimmtRichtig, zahlMitEinheit, zahlStimmt, type AufgabenEntwurf } from '../../api'

const props = defineProps<{ entwurf: AufgabenEntwurf }>()

const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
/* Die Kinder haben bei jeder Antwort nur einen Versuch */
const versuche = ref<number[]>([])
const hinweiseOffen = ref(0)

const istStimmt = computed(() => props.entwurf.art === 'stimmt')
const antworten = computed(() => (istStimmt.value ? STIMMT_ANTWORTEN : props.entwurf.antworten))
const richtig = computed(() => (istStimmt.value ? stimmtRichtig(props.entwurf.stimmt) : props.entwurf.richtig))

/* «Zahl eingeben»: die Kinder tippen eine Zahl (Punkt und Komma gelten beide) */
const istZahl = computed(() => props.entwurf.art === 'zahl')
const zahlEingabe = ref('')
const zahlErgebnis = ref<{ richtig: boolean; text: string } | null>(null)
const zahlMeldung = ref('')
const richtigeZahl = computed(() => (liesZahl(props.entwurf.zahlWert) === null ? '' : zahlMitEinheit(liesZahl(props.entwurf.zahlWert) as number, props.entwurf.zahlEinheit)))

watch(zahlEingabe, (v) => {
  const sauber = v.replace(/[^0-9.,-]/g, '')
  if (sauber !== v) zahlEingabe.value = sauber
  zahlMeldung.value = ''
})

function pruefenZahl() {
  if (zahlErgebnis.value) return
  const eingabe = liesZahl(zahlEingabe.value)
  if (eingabe === null) {
    zahlMeldung.value = 'Bitte gib eine Zahl ein.'
    return
  }
  const wert = liesZahl(props.entwurf.zahlWert)
  if (wert === null) {
    zahlMeldung.value = 'Trage zuerst links die richtige Zahl ein.'
    return
  }
  const toleranz = liesZahl(props.entwurf.zahlToleranz) ?? 0
  if (zahlStimmt(eingabe, wert, toleranz)) {
    zahlErgebnis.value = { richtig: true, text: '' }
    return
  }
  const bekannt = props.entwurf.zahlFehler.find((f) => liesZahl(f.wert) === eingabe)
  zahlErgebnis.value = { richtig: false, text: bekannt?.text.trim() ?? '' }
}

/* Die 8 weiteren Arten: der Baustein ArtAufgabe prüft selbst, hier steht nur das Ergebnis */
const istNeu = computed(() => !!props.entwurf.neu)
const neuErgebnis = ref<Pruefung | null>(null)
const artKey = ref(0)
const neuLeer = computed(() => (props.entwurf.neu ? Object.keys(neuFehler(props.entwurf.neu)).length > 0 : true))
const neuInhalt = computed(() => (props.entwurf.neu && !neuLeer.value ? neuZuDb(props.entwurf.neu) : null))
const neuBild = computed(() => (bildUrl.value && props.entwurf.bild ? { url: bildUrl.value, alt: props.entwurf.bild.alt } : null))

const fertig = computed(() => (istNeu.value ? neuErgebnis.value !== null : istZahl.value ? zahlErgebnis.value !== null : versuche.value.length >= 1))
const geloest = computed(() => (istNeu.value ? neuErgebnis.value?.richtig === true : istZahl.value ? zahlErgebnis.value?.richtig === true : versuche.value.includes(richtig.value)))

function waehle(i: number) {
  if (fertig.value) return
  versuche.value = [...versuche.value, i]
}

function nochmals() {
  versuche.value = []
  zahlEingabe.value = ''
  zahlErgebnis.value = null
  zahlMeldung.value = ''
  neuErgebnis.value = null
  artKey.value++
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
      <ArtAufgabe
        v-if="istNeu && neuInhalt && (entwurf.art !== 'bildstelle' || neuBild)"
        :key="artKey"
        :art="entwurf.art as NeueArtId"
        :inhalt="neuInhalt"
        :bild="entwurf.art === 'bildstelle' ? neuBild : null"
        @abgeben="neuErgebnis = $event"
      />
      <p v-else-if="istNeu" class="leise">{{ entwurf.art === 'bildstelle' && !entwurf.bild ? 'Lade zuerst ein Bild hoch und klicke links auf die richtige Stelle.' : 'Fülle zuerst die Felder links aus, dann kannst du es hier ausprobieren.' }}</p>
      <div v-else-if="istZahl" class="zahl-eingabe">
        <input
          v-model="zahlEingabe"
          class="zahl-eingabe__feld"
          :class="{ 'zahl-eingabe__feld--richtig': zahlErgebnis?.richtig, 'zahl-eingabe__feld--falsch': zahlErgebnis && !zahlErgebnis.richtig }"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          maxlength="12"
          :disabled="fertig"
          aria-label="Deine Zahl"
          @keydown.enter.prevent="pruefenZahl"
        />
        <span v-if="entwurf.zahlEinheit.trim()" class="zahl-eingabe__einheit">{{ entwurf.zahlEinheit.trim() }}</span>
        <button type="button" class="zahl-eingabe__knopf" :disabled="fertig || zahlEingabe === ''" @click="pruefenZahl">Prüfen</button>
      </div>
      <p v-if="zahlMeldung" class="rueckmeldung rueckmeldung--falsch" role="alert">{{ zahlMeldung }}</p>
      <div v-else-if="!istZahl && !istNeu" class="antworten">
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
        <p v-if="istNeu && neuErgebnis?.rueck">{{ neuErgebnis.rueck }}</p>
        <p v-if="istZahl && zahlErgebnis?.text">{{ zahlErgebnis.text }}</p>
        <p v-if="istZahl && richtigeZahl">Richtig ist: {{ richtigeZahl }}.</p>
        <p>{{ entwurf.erklaerung.trim() || 'Hier steht die Erklärung.' }}</p>
        <img v-if="erklaerungBildUrl" :src="erklaerungBildUrl" :alt="entwurf.erklaerungBild?.alt ?? ''" class="bild" />
      </div>

      <div v-if="entwurf.hinweise.length && !fertig" class="hinweise">
        <p v-for="(h, i) in entwurf.hinweise.slice(0, hinweiseOffen)" :key="i" class="hinweis">💡 {{ h.trim() || '…' }}</p>
        <button v-if="hinweiseOffen < entwurf.hinweise.length" type="button" class="textknopf" @click="hinweiseOffen++">
          Hinweis {{ hinweiseOffen + 1 }} ansehen
        </button>
      </div>

      <button v-if="versuche.length || zahlErgebnis || neuErgebnis" type="button" class="textknopf nochmals" @click="nochmals">Nochmals ausprobieren</button>
    </div>
    <p v-if="!istStimmt && !istNeu && entwurf.mischen" class="leise klein">Die Kinder sehen die Antworten in zufälliger Reihenfolge.</p>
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

.zahl-eingabe {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
}

.zahl-eingabe__feld {
  width: var(--zahl-feld-breite);
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius);
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-titel);
  text-align: center;
}

.zahl-eingabe__feld:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.zahl-eingabe__feld--richtig {
  border-color: var(--farbe-ok);
}

.zahl-eingabe__feld--falsch {
  border-color: var(--farbe-fehler);
}

.zahl-eingabe__einheit {
  color: var(--farbe-text-leise);
  font-size: var(--text-titel);
}

.zahl-eingabe__knopf {
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-4);
  border: 0;
  border-radius: var(--radius);
  background: var(--farbe-akzent);
  color: var(--farbe-auf-akzent);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.zahl-eingabe__knopf:disabled {
  opacity: 0.4;
  cursor: default;
}

.zahl-eingabe__knopf:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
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
