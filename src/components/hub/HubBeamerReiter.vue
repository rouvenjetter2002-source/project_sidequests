<script setup lang="ts">
/* Klassenwerkzeug «Einstieg am Beamer»: Lektion, Niveau und Schritt wählen, dann öffnet sich die Theorie gross für die ganze Klasse. */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { LEKTIONEN } from '../../api'
import { lektionSchritte } from '../../api/lektionSchritte'
import AppButton from '../ui/AppButton.vue'

const emit = defineEmits<{ oeffnen: [] }>()
const router = useRouter()
const NIVEAUS = [{ id: 'leicht', name: 'Leicht' }, { id: 'mittel', name: 'Mittel' }, { id: 'schwer', name: 'Schwer' }] as const
type Niveau = (typeof NIVEAUS)[number]['id']
const niveau = ref<Niveau>('mittel')
const schritteVon = (id: string, n: Niveau) => lektionSchritte(id, n, 'beamer', 1, undefined, undefined, {})
  .map((s, i) => ({ nr: i + 1, titel: s.titel, da: s.stationen.some((st) => st.theorie) })).filter((s) => s.da)
/** Nur fertige Lektionen, zu denen es eine Theorie gibt */
const lektionen = LEKTIONEN.filter((l) => !l.inArbeit && schritteVon(l.id, 'mittel').length > 0)
const lektion = ref(lektionen[0]?.id ?? '')
const schritte = computed(() => (lektion.value ? schritteVon(lektion.value, niveau.value) : []))
function zeigen(nr: number) {
  emit('oeffnen')
  /* Vollbild geht nur direkt nach einem Klick. Klappt es nicht, bleibt die Seite im normalen Fenster. */
  void document.documentElement.requestFullscreen?.().catch(() => undefined)
  void router.push(`/lehrperson/beamer/${lektion.value}/${niveau.value}/${nr}`)
}
</script>

<template>
  <section class="eb" aria-labelledby="eb-titel">
    <h3 id="eb-titel">Einstieg am Beamer</h3>
    <p class="eb__hilfe">Die Theorie eines Schritts gross für die ganze Klasse. Du blätterst und deckst die Antworten auf.</p>
    <div class="eb__wahl" role="group" aria-label="Lektion wählen">
      <button v-for="l in lektionen" :key="l.id" type="button" class="eb__knopf" :aria-pressed="lektion === l.id" @click="lektion = l.id">{{ l.name }}</button>
    </div>
    <div class="eb__wahl" role="group" aria-label="Niveau wählen">
      <button v-for="n in NIVEAUS" :key="n.id" type="button" class="eb__knopf" :aria-pressed="niveau === n.id" @click="niveau = n.id">{{ n.name }}</button>
    </div>
    <ol class="eb__liste">
      <li v-for="s in schritte" :key="s.nr">
        <span><b>Schritt {{ s.nr }}</b> {{ s.titel }}</span>
        <AppButton text="Am Beamer zeigen" icon="vollbild" groesse="klein" :aria-label="`Schritt ${s.nr} am Beamer zeigen`" @click="zeigen(s.nr)" />
      </li>
    </ol>
  </section>
</template>

<style scoped>
.eb { display: grid; gap: var(--abstand-3); }
.eb h3, .eb p { margin: 0; }
.eb__hilfe { color: var(--farbe-text-leise); }
.eb__wahl { display: flex; flex-wrap: wrap; gap: var(--abstand-2); }
.eb__knopf { padding: var(--abstand-2) var(--abstand-3); border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius); background: none; color: var(--farbe-text); font: inherit; }
.eb__knopf[aria-pressed='true'] { border-color: var(--farbe-akzent); font-weight: var(--gewicht-fett); }
.eb__liste { display: grid; margin: 0; padding: 0; list-style: none; }
.eb__liste li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-2); padding: var(--abstand-3) 0; border-top: var(--linie-duenn) solid var(--farbe-rand); }
.eb__liste b { margin-right: var(--abstand-2); }
</style>
