<script setup lang="ts">
/* Seitenfenster unter «Aktivität»: der Verlauf eines Schülers, Runden zum Aufklappen mit den falschen Antworten */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'
import AppModal from '../ui/AppModal.vue'
import AppToggle from '../ui/AppToggle.vue'
import HubAufgabeAnsehen from './HubAufgabeAnsehen.vue'
import {
  aktivitaetText,
  aufgabenZurRunde,
  hubAktivitaetLaden,
  hubZeitraumLaden,
  protokollLaden,
  richtigeAntwort,
  tagText,
  uhrzeit,
  type AktivitaetEintrag,
  type ProtokollEintrag,
  type ZeitraumEintrag,
} from '../../api'

const props = defineProps<{ klasseId: string; schuelerId: string; name: string; tut: string | null; themen: Map<string, string> }>()
const emit = defineEmits<{ zu: [] }>()

const uebungen = ref<ZeitraumEintrag[]>([])
const protokoll = ref<ProtokollEintrag[]>([])
const coins = ref<AktivitaetEintrag[]>([])
const alles = ref(false)
const laedt = ref(true)
const fehler = ref('')
const offeneZeile = ref('')

async function laden() {
  const id = props.schuelerId
  laedt.value = true
  fehler.value = ''
  offeneZeile.value = ''
  try {
    const bis = new Date(Date.now() + 86_400_000)
    const [u, p, v] = await Promise.all([
      hubZeitraumLaden(props.klasseId, new Date(Date.now() - 90 * 86_400_000), bis),
      protokollLaden([id]),
      hubAktivitaetLaden(props.klasseId, id, 300),
    ])
    if (id !== props.schuelerId) return
    uebungen.value = u.filter((e) => e.schuelerId === id)
    protokoll.value = p
    coins.value = v.filter((e) => e.art === 'coins')
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Der Verlauf konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}
watch(() => props.schuelerId, laden, { immediate: true })

interface Zeile {
  id: string
  e: AktivitaetEintrag & { stufe?: number | null; sekunden?: number | null }
  aufgaben: ProtokollEintrag[]
}
const tage = computed(() => {
  const liste = [...uebungen.value, ...(alles.value ? coins.value : [])].sort((a, b) => Date.parse(b.zeit) - Date.parse(a.zeit))
  const gruppen: { tag: string; zeilen: Zeile[] }[] = []
  for (const e of liste) {
    const tag = tagText(e.zeit)
    if (gruppen.at(-1)?.tag !== tag) gruppen.push({ tag, zeilen: [] })
    gruppen.at(-1)!.zeilen.push({ id: `${e.art}-${e.zeit}-${e.betrag ?? ''}`, e, aufgaben: aufgabenZurRunde(protokoll.value, e, uebungen.value) })
  }
  return gruppen
})
const aufklappbar = (z: Zeile) => z.e.art === 'solo' || z.e.art === 'kontrolle'

const offen = ref<ProtokollEintrag | null>(null)
const fensterOffen = computed({ get: () => offen.value !== null, set: (v) => { if (!v) offen.value = null } })
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const dauer = (s: number) => (s < 90 ? `${s} Sek.` : `${Math.round(s / 60)} Min.`)

function taste(e: KeyboardEvent) {
  if (e.key === 'Escape' && !offen.value) emit('zu')
}
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
</script>

<template>
  <Teleport to="body">
    <div class="abdunkeln" @click.self="emit('zu')">
      <aside class="fenster" role="dialog" aria-modal="true" :aria-label="`Verlauf von ${name}`">
        <header class="kopf">
          <div>
            <h2>{{ name }}</h2>
            <p v-if="tut" class="jetzt">Jetzt: {{ tut }}</p>
          </div>
          <button type="button" class="schliessen" aria-label="Schliessen" @click="emit('zu')"><AppIcon name="schliessen" :size="20" /></button>
        </header>
        <AppToggle v-model="alles" label="Alle Aktivitäten" hinweis="Auch Coins und Käufe zeigen" />
        <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
        <p v-else-if="laedt" class="leise">Wird geladen …</p>
        <p v-else-if="!tage.length" class="leise">Noch nichts gemacht.</p>
        <section v-for="t in tage" v-else :key="t.tag" class="tag">
          <h3>{{ t.tag }}</h3>
          <ul>
            <li v-for="z in t.zeilen" :key="z.id">
              <component
                :is="aufklappbar(z) ? 'button' : 'div'"
                :type="aufklappbar(z) ? 'button' : undefined"
                class="zeile"
                :aria-expanded="aufklappbar(z) ? offeneZeile === z.id : undefined"
                @click="aufklappbar(z) && (offeneZeile = offeneZeile === z.id ? '' : z.id)"
              >
                <span class="zeit">{{ uhrzeit(z.e.zeit) }}</span>
                <span class="was">
                  {{ aktivitaetText(z.e, themen).text }}
                  <small v-if="z.e.stufe || z.e.sekunden">{{ [z.e.stufe ? `Level ${z.e.stufe}` : '', z.e.sekunden ? dauer(z.e.sekunden) : ''].filter(Boolean).join(' · ') }}</small>
                </span>
                <span class="wert" :class="`wert--${aktivitaetText(z.e, themen).ton}`">{{ aktivitaetText(z.e, themen).wert }}</span>
                <span class="pfeil" :class="{ 'pfeil--offen': offeneZeile === z.id }" aria-hidden="true"><AppIcon v-if="aufklappbar(z)" name="winkel-rechts" :size="14" /></span>
              </component>
              <ul v-if="offeneZeile === z.id" class="aufgaben">
                <li v-if="!z.aufgaben.length" class="leise">Zu dieser Runde sind keine falschen Antworten gespeichert.</li>
                <li v-for="a in z.aufgaben" :key="a.id">
                  <button type="button" class="aufgabe" @click="offen = a">
                    <span>{{ klartext(a.aufgabe.frage) }}</span>
                    <small>
                      Antwort: {{ klartext(a.versuche[0]?.text ?? '') || 'keine' }}<template v-if="a.ergebnis !== 'hinweis'"> · richtig: {{ richtigeAntwort(a) }}</template><template v-else> · mit Hinweis gelöst</template>
                    </small>
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </section>
      </aside>
    </div>
    <AppModal v-model:offen="fensterOffen" titel="So hat es der Schüler gesehen" breite="breit">
      <HubAufgabeAnsehen v-if="offen" :key="offen.id" :klasse-id="klasseId" :eintrag="offen" />
    </AppModal>
  </Teleport>
</template>

<style scoped>
.abdunkeln {
  position: fixed;
  inset: 0;
  z-index: var(--ebene-seitenfenster);
  display: flex;
  justify-content: flex-end;
  background: var(--farbe-abdunkeln);
}

.fenster {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  width: min(100%, var(--seitenfenster-breite));
  padding: var(--abstand-5);
  overflow-y: auto;
  border-left: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: var(--farbe-seite);
  color: var(--farbe-text);
}

.kopf {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--abstand-3);
}

h2,
h3,
p {
  margin: 0;
}

h2 {
  font-size: var(--text-titel);
}

h3 {
  margin-bottom: var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.jetzt {
  color: var(--farbe-akzent);
}

.leise {
  color: var(--farbe-text-leise);
}

.fehler {
  color: var(--farbe-fehler);
}

.schliessen {
  padding: var(--abstand-2);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: var(--farbe-text-leise);
  cursor: pointer;
}

.zeile {
  display: grid;
  grid-template-columns: var(--aktivitaet-zeit-breite) minmax(0, 1fr) auto 1rem;
  align-items: center;
  gap: var(--abstand-3);
  width: 100%;
  padding: var(--abstand-2) 0;
  border: 0;
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}

button.zeile,
.aufgabe {
  cursor: pointer;
}

button.zeile:hover,
.aufgabe:hover {
  background: var(--farbe-zeile-hover);
}

button:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.zeit,
small {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-variant-numeric: tabular-nums;
}

.was small,
.aufgabe small {
  display: block;
}

.wert {
  font-weight: var(--gewicht-fett);
  font-variant-numeric: tabular-nums;
}

.wert--gut,
.wert--plus {
  color: var(--farbe-ok);
}

.wert--mittel {
  color: var(--farbe-warn);
}

.wert--hilfe,
.wert--minus {
  color: var(--farbe-fehler);
}

.pfeil {
  display: inline-flex;
  color: var(--farbe-text-leise);
}

.pfeil--offen {
  transform: rotate(90deg);
}

.aufgaben {
  padding: var(--abstand-2) 0 var(--abstand-2) var(--abstand-6);
}

.aufgabe {
  width: 100%;
  padding: var(--abstand-2);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}
</style>
