<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
/* Coins eines Schülers: schnell geben, eigener Betrag, Buchungen nach Einnahmen/Ausgaben und Zeitraum */
import { computed, onMounted, ref, watch } from 'vue'
import AppInput from '../ui/AppInput.vue'
import AppButton from '../ui/AppButton.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppMuenze from '../ui/AppMuenze.vue'
import { KIND_ZEITRAEUME, buchungText, coinsBetrag, hubCoinsGeben, hubCoinsVerlauf, imZeitraum, type CoinsBuchung, type KindZeitraum } from '../../api'

const props = defineProps<{ schuelerId: string; coins: number }>()
const emit = defineEmits<{ geaendert: [coins: number] }>()

const buchungen = ref<CoinsBuchung[] | null>(null)
const betrag = ref('')
const fehler = ref('')
const meldung = ref('')
const laeuft = ref(false)

async function laden() {
  try {
    buchungen.value = await hubCoinsVerlauf(props.schuelerId, 500)
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Der Verlauf konnte nicht geladen werden.'
  }
}
onMounted(laden)
watch(() => props.coins, laden)

async function geben(zahl: number) {
  if (laeuft.value) return
  fehler.value = ''
  meldung.value = ''
  laeuft.value = true
  try {
    emit('geaendert', await hubCoinsGeben(props.schuelerId, zahl))
    meldung.value = zahl >= 0 ? `${tausender(zahl)} Coins gegeben.` : `${tausender((-zahl))} Coins abgezogen.`
    betrag.value = ''
    void laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
function eigenerBetrag() {
  const zahl = coinsBetrag(betrag.value)
  if (typeof zahl === 'string') {
    meldung.value = ''
    fehler.value = zahl
  } else void geben(zahl)
}

const richtung = ref('alle')
const zeitraum = ref('alles')
const RICHTUNGEN = [
  { id: 'alle', label: 'Alle' },
  { id: 'ein', label: 'Einnahmen' },
  { id: 'aus', label: 'Ausgaben' },
]
const gezeigt = computed(() =>
  (buchungen.value ?? []).filter((b) => (richtung.value === 'alle' || (richtung.value === 'ein') === b.betrag >= 0) && imZeitraum(b.zeit, zeitraum.value as KindZeitraum)),
)
const summe = (liste: CoinsBuchung[]) => tausender(liste.reduce((s, b) => s + Math.abs(b.betrag), 0))
const einnahmen = computed(() => summe(gezeigt.value.filter((b) => b.betrag >= 0)))
const ausgaben = computed(() => summe(gezeigt.value.filter((b) => b.betrag < 0)))
const datum = (iso: string) => new Date(iso).toLocaleDateString('de-CH')
</script>

<template>
  <div class="coins">
    <div class="karte geben">
      <p class="kontostand"><AppMuenze :size="28" /> <strong>{{ tausender(coins) }}</strong> Coins</p>
      <div class="schnell">
        <AppButton v-for="z in [10, 50, 100]" :key="z" :text="`+${z}`" variante="sekundaer" :gesperrt="laeuft" @click="geben(z)" />
      </div>
      <form novalidate @submit.prevent="eigenerBetrag">
        <AppInput v-model="betrag" label="Eigener Betrag" hinweis="Mit Minus abziehen, zum Beispiel -20" :fehler="fehler || undefined" />
        <AppButton :text="laeuft ? 'Einen Moment …' : 'Geben'" typ="submit" :gesperrt="laeuft" />
      </form>
      <p v-if="meldung" class="gut" role="status">{{ meldung }}</p>
    </div>

    <div class="karte">
      <h2>Buchungen</h2>
      <div class="filter">
        <AppPillGroup v-model="richtung" :optionen="RICHTUNGEN" label="Einnahmen oder Ausgaben" />
        <AppPillGroup v-model="zeitraum" :optionen="KIND_ZEITRAEUME" label="Zeitraum" />
      </div>
      <p v-if="buchungen === null" class="leise">Wird geladen …</p>
      <p v-else-if="!gezeigt.length" class="leise">Keine Buchungen.</p>
      <template v-else>
        <p class="leise klein">Einnahmen {{ einnahmen }} · Ausgaben {{ ausgaben }}</p>
        <ul>
          <li v-for="(b, i) in gezeigt" :key="i">
            <span class="text">
              <span class="titel">{{ buchungText(b) }}</span>
              <span class="leise klein">{{ datum(b.zeit) }}</span>
            </span>
            <strong :class="b.betrag >= 0 ? 'gut' : 'leise'">{{ b.betrag >= 0 ? '+' : '−' }}{{ tausender(Math.abs(b.betrag)) }}</strong>
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>

<style scoped>
.coins {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.karte {
  padding: var(--abstand-4) var(--abstand-5);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

h2,
p,
ul {
  margin: 0;
}

h2 {
  margin-bottom: var(--abstand-3);
  font-size: var(--text-gross);
}

.geben {
  display: grid;
  gap: var(--abstand-3);
}

.kontostand {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  font-size: var(--text-gross);
}

.kontostand strong {
  font-size: var(--text-titel);
}

.schnell,
.filter {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2) var(--abstand-4);
}

.filter {
  margin-bottom: var(--abstand-3);
}

form {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-3);
  max-width: var(--formular-breite);
}

form > :first-child {
  flex: 1;
}

form > :last-child {
  margin-top: calc(var(--text-klein) * 1.5 + var(--abstand-1));
}

ul {
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-2) 0;
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.titel {
  font-weight: var(--gewicht-halbfett);
}

.gut {
  color: var(--farbe-ok);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}
</style>
