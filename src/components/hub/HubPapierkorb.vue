<script setup lang="ts">
/* Papierkorb eines Kurses: gelöschte Themen und Aufgaben zurückholen oder endgültig löschen */
import { onMounted, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import { hubEndgueltigLoeschen, hubPapierkorbLaden, hubWiederherstellen, type PapierkorbEintrag } from '../../api'

const props = defineProps<{ kursId: string }>()
const emit = defineEmits<{ geaendert: [] }>()

const eintraege = ref<PapierkorbEintrag[]>([])
const laedt = ref(true)
const fehler = ref('')
/** Erst nach einem zweiten Klick wird wirklich gelöscht */
const sicher = ref<string | null>(null)
const laeuft = ref(false)

async function laden() {
  try {
    eintraege.value = await hubPapierkorbLaden(props.kursId)
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    laedt.value = false
  }
}
onMounted(laden)

async function tun(aktion: () => Promise<void>) {
  if (laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await aktion()
    sicher.value = null
    await laden()
    emit('geaendert')
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

const datum = (iso: string) => new Date(iso).toLocaleDateString('de-CH')
</script>

<template>
  <div class="korb">
    <p v-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <p v-if="laedt" class="leise">Papierkorb wird geladen …</p>
    <p v-else-if="!eintraege.length" class="leise">Der Papierkorb ist leer. Gelöschte Themen und Aufgaben dieses Kurses erscheinen hier.</p>
    <ul v-else>
      <li v-for="e in eintraege" :key="e.id">
        <span class="text">
          <span class="titel">{{ e.titel }}</span>
          <span class="leise klein">{{ e.art === 'thema' ? 'Thema' : 'Aufgabe' }} · gelöscht am {{ datum(e.geloeschtAm) }}</span>
        </span>
        <AppButton text="Zurückholen" variante="sekundaer" groesse="klein" :gesperrt="laeuft" @click="tun(() => hubWiederherstellen(e.id))" />
        <AppButton v-if="sicher === e.id" text="Wirklich für immer?" variante="gefahr" groesse="klein" :gesperrt="laeuft" @click="tun(() => hubEndgueltigLoeschen(e.id))" />
        <AppButton v-else :text="`${e.titel} endgültig löschen`" icon="papierkorb" nur-icon variante="sekundaer" groesse="klein" @click="sicher = e.id" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.korb {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

p {
  margin: 0;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2);
  padding: var(--abstand-3) 0;
}

li + li {
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 12rem;
  overflow-wrap: anywhere;
}

.titel {
  font-weight: var(--gewicht-halbfett);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.schlecht {
  color: var(--farbe-fehler);
}
</style>
