<script setup lang="ts">
/* Reiter «Rangliste» einer Klasse: Kinder nach Sternen (alle Themen zusammen) */
import { computed, ref, watch } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'
import { anzeigename, hubSchuelerLaden, hubThemenStandLaden, ranglisteAus, type HubKlasse, type RangZeile } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const zeilen = ref<RangZeile[]>([])
const laedt = ref(true)
const fehler = ref('')

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      const kinder = await hubSchuelerLaden(id)
      const stand = await hubThemenStandLaden(kinder.map((k) => k.id))
      zeilen.value = ranglisteAus(kinder.map((k) => ({ id: k.id, name: anzeigename(k) })), stand)
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Die Rangliste konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

const keineSterne = computed(() => zeilen.value.length > 0 && zeilen.value.every((z) => z.sterne === 0))
</script>

<template>
  <section class="rangliste" aria-label="Rangliste der Klasse">
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="laedt" class="leise">Rangliste wird geladen …</p>
    <p v-else-if="zeilen.length === 0" class="leise">In dieser Klasse sind noch keine Kinder.</p>
    <template v-else>
      <ol class="liste">
        <li v-for="z in zeilen" :key="z.id" class="zeile" :class="{ 'zeile--vorne': z.rang <= 3 && z.sterne > 0 }">
          <span class="rang">{{ z.rang }}</span>
          <span class="name">{{ z.name }}</span>
          <span class="sterne"><AppIcon name="stern" :size="18" /> {{ z.sterne }}</span>
        </li>
      </ol>
      <p v-if="keineSterne" class="leise">Noch hat kein Kind einen Stern. Sterne gibt es für gute Runden in den Themen.</p>
    </template>
  </section>
</template>

<style scoped>
.rangliste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  max-width: var(--formular-breite);
}

.liste {
  margin: 0;
  padding: 0;
  list-style: none;
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
}

.zeile {
  display: flex;
  align-items: center;
  gap: var(--abstand-4);
  padding: var(--abstand-3) var(--abstand-4);
}

.zeile + .zeile {
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.rang {
  width: var(--abstand-5);
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-fett);
  text-align: center;
}

.zeile--vorne .rang {
  color: var(--farbe-akzent);
}

.name {
  flex: 1;
  font-weight: var(--gewicht-halbfett);
}

.sterne {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  font-weight: var(--gewicht-fett);
}

p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

.meldung {
  display: flex;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}
</style>
