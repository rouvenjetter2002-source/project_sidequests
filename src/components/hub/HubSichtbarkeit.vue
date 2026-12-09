<script setup lang="ts">
/* Inhalt eines Fensters: für welche meiner Klassen ist dieses Thema (oder diese Aufgabe) sichtbar? Ausgeblendetes ist für die Kinder ganz unsichtbar. */
import { onMounted, ref } from 'vue'
import AppToggle from '../ui/AppToggle.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { hubAusblendenSchalten, hubAusgeblendetIn, hubKlassenLaden, type AusblendArt, type HubKlasse } from '../../api'

const props = defineProps<{ art: AusblendArt; objekt: string }>()

const klassen = ref<HubKlasse[]>([])
/** Klassen, in denen es ausgeblendet ist */
const weg = ref(new Set<string>())
const laedt = ref(true)
const fehler = ref('')
const speichert = ref(new Set<string>())

onMounted(async () => {
  try {
    const [liste, ausgeblendet] = await Promise.all([hubKlassenLaden(), hubAusgeblendetIn(props.art, props.objekt)])
    klassen.value = liste
    weg.value = ausgeblendet
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
})

async function schalten(klasse: HubKlasse, sichtbar: boolean) {
  if (speichert.value.has(klasse.id)) return
  fehler.value = ''
  const neu = new Set(weg.value)
  if (sichtbar) neu.delete(klasse.id)
  else neu.add(klasse.id)
  weg.value = neu
  speichert.value = new Set(speichert.value).add(klasse.id)
  try {
    await hubAusblendenSchalten(klasse.id, props.art, props.objekt, !sichtbar)
  } catch (e) {
    const zurueck = new Set(weg.value)
    if (sichtbar) zurueck.add(klasse.id)
    else zurueck.delete(klasse.id)
    weg.value = zurueck
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    const fertig = new Set(speichert.value)
    fertig.delete(klasse.id)
    speichert.value = fertig
  }
}
</script>

<template>
  <div class="sichtbar">
    <p v-if="laedt" class="leise">Wird geladen …</p>
    <p v-else-if="klassen.length === 0" class="leise">Du hast noch keine Klasse.</p>
    <ul v-else class="liste">
      <li v-for="k in klassen" :key="k.id">
        <AppToggle :model-value="!weg.has(k.id)" :label="k.name" :gesperrt="speichert.has(k.id)" @update:model-value="schalten(k, $event)" />
      </li>
    </ul>
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
  </div>
</template>

<style scoped>
.sichtbar {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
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
