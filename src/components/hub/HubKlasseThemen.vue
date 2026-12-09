<script setup lang="ts">
/* Reiter «Kurse» einer Klasse: Themen eines Kurses ein- oder ausblenden. Ausgeblendete Themen sehen die Kinder der Klasse gar nicht. */
import { onMounted, ref } from 'vue'
import AppToggle from '../ui/AppToggle.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { hubAusblendenSchalten, hubAusgeblendetKlasse } from '../../api'

const props = defineProps<{ klasseId: string; themen: { id: string; name: string }[] }>()

const weg = ref(new Set<string>())
const laedt = ref(true)
const fehler = ref('')
const speichert = ref(new Set<string>())

onMounted(async () => {
  try {
    weg.value = (await hubAusgeblendetKlasse(props.klasseId)).themen
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
})

async function schalten(id: string, sichtbar: boolean) {
  if (speichert.value.has(id)) return
  fehler.value = ''
  const neu = new Set(weg.value)
  if (sichtbar) neu.delete(id)
  else neu.add(id)
  weg.value = neu
  speichert.value = new Set(speichert.value).add(id)
  try {
    await hubAusblendenSchalten(props.klasseId, 'thema', id, !sichtbar)
  } catch (e) {
    const zurueck = new Set(weg.value)
    if (sichtbar) zurueck.add(id)
    else zurueck.delete(id)
    weg.value = zurueck
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    const fertig = new Set(speichert.value)
    fertig.delete(id)
    speichert.value = fertig
  }
}
</script>

<template>
  <div class="themen">
    <p v-if="laedt" class="leise">Themen werden geladen …</p>
    <p v-else-if="themen.length === 0" class="leise">Dieser Kurs hat noch keine Themen.</p>
    <ul v-else class="liste">
      <li v-for="t in themen" :key="t.id">
        <AppToggle :model-value="!weg.has(t.id)" :label="t.name" :gesperrt="speichert.has(t.id)" @update:model-value="schalten(t.id, $event)" />
      </li>
    </ul>
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
  </div>
</template>

<style scoped>
.themen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  padding: var(--abstand-3) 0 var(--abstand-3) var(--abstand-5);
}

.liste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.leise {
  margin: 0;
  color: var(--farbe-text-leise);
}

.meldung {
  display: flex;
  gap: var(--abstand-2);
  margin: 0;
  color: var(--farbe-fehler);
}
</style>
