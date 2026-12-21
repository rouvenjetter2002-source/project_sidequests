<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppSelect from '../ui/AppSelect.vue'
import AppToggle from '../ui/AppToggle.vue'
import AppIcon from '../../icons/AppIcon.vue'

const props = defineProps<{ gruppen: string[][]; namen: Map<string, string>; beamer: boolean }>()
const bereich = ref('')
const einmal = ref(true)
const gezogen = ref<string[]>([])
const ergebnis = ref('')
const laeuft = ref(false)
let timer = 0
const optionen = computed(() => [
  { wert: '', label: 'Ganze Klasse' },
  ...props.gruppen.map((_, i) => ({ wert: String(i + 1), label: `Gruppe ${i + 1}` })),
])
const alle = computed(() => bereich.value ? props.gruppen[Number(bereich.value) - 1] ?? [] : props.gruppen.flat())
const offen = computed(() => alle.value.filter(id => !einmal.value || !gezogen.value.includes(id)))
const auswahl = computed(() => optionen.value.find(o => o.wert === bereich.value)?.label)

function anhalten() {
  window.clearTimeout(timer)
  laeuft.value = false
  ergebnis.value = ''
}
function reset() {
  anhalten()
  gezogen.value = []
}
watch(bereich, anhalten)
watch(einmal, reset)
watch(() => props.gruppen, () => {
  anhalten()
  bereich.value = ''
})
onBeforeUnmount(anhalten)
function ziehen() {
  if (laeuft.value || !offen.value.length) return
  const id = offen.value[Math.floor(Math.random() * offen.value.length)]!
  ergebnis.value = ''
  laeuft.value = true
  timer = window.setTimeout(() => {
    laeuft.value = false
    ergebnis.value = id
    if (einmal.value) gezogen.value.push(id)
  }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600)
}
</script>

<template>
  <div class="zufall">
    <div v-if="!beamer" class="regler">
      <AppSelect v-model="bereich" label="Auswahl aus" :optionen="optionen" />
      <AppToggle v-model="einmal" label="Jede Person nur einmal" />
      <AppButton v-if="einmal" text="Zurücksetzen" variante="sekundaer" icon="wiederholen" :gesperrt="!gezogen.length" @click="reset" />
    </div>
    <div class="buehne">
      <p class="titel">{{ auswahl }} <span v-if="einmal">· {{ offen.length }} von {{ alle.length }} übrig</span></p>
      <div class="ergebnis" role="status" aria-live="polite">
        <AppIcon v-if="laeuft" name="zufall" :size="64" class="wurf" />
        <strong v-else-if="ergebnis">{{ namen.get(ergebnis) }}</strong>
        <span v-else>{{ offen.length ? 'Wer ist dran?' : 'Alle waren dran!' }}</span>
      </div>
      <AppButton v-if="offen.length" icon="zufall" groesse="gross" :text="ergebnis ? 'Weiter auslosen' : 'Zufällig wählen'" :gesperrt="laeuft" @click="ziehen" />
      <AppButton v-else icon="wiederholen" groesse="gross" text="Neue Runde" @click="reset" />
    </div>
    <p v-if="!beamer && einmal && gezogen.length" class="verlauf">Schon dran · {{ gezogen.map(id => namen.get(id)).filter(Boolean).join(', ') }}</p>
  </div>
</template>

<style scoped>
.zufall { display: grid; gap: var(--abstand-5); }
.regler { display: flex; flex-wrap: wrap; align-items: end; gap: var(--abstand-3) var(--abstand-5); }
.regler > :last-child:not(:first-child) { margin-left: auto; }
.buehne {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: var(--abstand-4);
  padding: var(--abstand-6) var(--abstand-3);
  min-height: var(--werkzeuge-buehne);
  background: radial-gradient(ellipse at 50% 110%, var(--farbe-akzent-sanft), transparent 70%), var(--flaeche-verlauf);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
}
.titel, .verlauf { margin: 0; color: var(--farbe-text-leise); overflow-wrap: anywhere; }
.titel { font-size: var(--text-gross); font-weight: var(--gewicht-halbfett); text-align: center; }
.ergebnis { display: grid; place-items: center; min-height: 1.3em; text-align: center; overflow-wrap: anywhere; font-size: var(--werkzeuge-los); font-weight: var(--gewicht-fett); line-height: 1.1; }
.ergebnis strong, .wurf { color: var(--farbe-akzent); }
@media (prefers-reduced-motion: no-preference) {
  .wurf { animation: wuerfeln var(--werkzeuge-wurf) ease-out; }
  .ergebnis strong { animation: zeigen var(--dauer-mittel) ease-out; }
}
@keyframes wuerfeln { from { transform: scale(.5) rotate(-270deg); } to { transform: scale(1.2); } }
@keyframes zeigen { from { transform: scale(.8); opacity: .5; } }
</style>
