<script setup lang="ts">
/* Reiter «Rangliste» einer Klasse: genau gleich wie die Rangliste auf der Schülerseite, aber mit allen Kindern */
import HubLaden from './HubLaden.vue'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'
import RanglisteAnsicht from '../schueler/RanglisteAnsicht.vue'
import { hubRanglisteLaden, sterneLiveBeobachten, type HubKlasse, type Rangliste, type RanglistenEintrag, type RanglistenZeitraum } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const zeitraum = ref<RanglistenZeitraum>('gesamt')
const eintraege = ref<RanglistenEintrag[] | null>(null)
const fehler = ref('')

watch(
  [() => props.klasse.id, zeitraum],
  async ([id, z]) => {
    fehler.value = ''
    try {
      eintraege.value = await hubRanglisteLaden(id, z)
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Die Rangliste konnte nicht geladen werden.'
    }
  },
  { immediate: true },
)

/* Sterne live: Bekommt ein Kind der Klasse einen Stern, lädt die Rangliste sofort neu (ohne «wird geladen») */
let leiseLaeuft = false
async function leiseNeuLaden() {
  if (leiseLaeuft) return
  leiseLaeuft = true
  try {
    eintraege.value = await hubRanglisteLaden(props.klasse.id, zeitraum.value)
  } catch {
    /* Beim nächsten Mal klappt es wieder */
  } finally {
    leiseLaeuft = false
  }
}
let liveStopp: (() => void) | null = null
watch(
  () => props.klasse.id,
  (id) => {
    liveStopp?.()
    liveStopp = sterneLiveBeobachten(() => void leiseNeuLaden(), id)
  },
  { immediate: true },
)
onBeforeUnmount(() => liveStopp?.())

const liste = computed<Rangliste | null>(() =>
  eintraege.value
    ? { klassen: [], klasseId: props.klasse.id, klasseName: props.klasse.name, anzahl: eintraege.value.length, eintraege: eintraege.value, ich: null }
    : null,
)
</script>

<template>
  <p v-if="fehler" class="meldung" role="alert">
    <AppIcon name="warnung" :size="18" />
    {{ fehler }}
  </p>
  <HubLaden v-else-if="!liste" text="Rangliste wird geladen …" :anzahl="6" />
  <div v-else class="buehne" data-thema="schueler">
    <RanglisteAnsicht v-model:zeitraum="zeitraum" :liste="liste" lehrperson />
  </div>
</template>

<style scoped>
.buehne {
  padding: var(--abstand-5) var(--abstand-6);
  border-radius: var(--radius-gross);
  background: var(--seite-verlauf);
  color: var(--farbe-text);
  line-height: 1.2;
}

.leise {
  margin: 0;
  color: var(--farbe-text-leise);
}

.meldung {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  margin: 0;
  color: var(--farbe-fehler);
}
</style>
