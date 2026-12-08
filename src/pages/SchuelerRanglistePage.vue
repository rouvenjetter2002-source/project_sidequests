<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { api, type Rangliste, type RanglistenZeitraum } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import RanglisteZeile from '../components/schueler/RanglisteZeile.vue'

const zeitraum = ref<RanglistenZeitraum>('gesamt')
const liste = ref<Rangliste | null>(null)
watch([testSchuelerId, zeitraum], async () => { liste.value = await api.getRangliste(testSchuelerId.value, zeitraum.value) }, { immediate: true })

const ich = computed(() => liste.value?.eintraege.find((e) => e.ich) ?? null)
const REITER: { id: RanglistenZeitraum; text: string }[] = [
  { id: 'gesamt', text: 'Gesamt' },
  { id: 'letzte30', text: 'Letzte 30 Tage' },
]
</script>

<template>
  <section v-if="liste" class="rangliste">
    <header class="kopf">
      <h1>Rangliste</h1>
      <div class="reiter" role="tablist">
        <button v-for="r in REITER" :key="r.id" type="button" role="tab" class="reiter__knopf" :class="{ 'reiter__knopf--aktiv': zeitraum === r.id }" :aria-selected="zeitraum === r.id" @click="zeitraum = r.id">{{ r.text }}</button>
      </div>
      <p class="klasse">Klasse {{ liste.klasseName }} · {{ liste.anzahl }} Spieler</p>
    </header>

    <div class="spalten" aria-hidden="true">
      <span class="spalten__platz">Platz</span><span>Spieler</span><span>Abzeichen</span><span>Rang</span><span class="spalten__sterne">Sterne</span>
    </div>

    <ol class="liste" aria-label="Rangliste der Klasse">
      <RanglisteZeile v-for="e in liste.eintraege" :key="e.schuelerId" :eintrag="e" />
    </ol>

    <div v-if="ich" class="dein">
      <p class="dein__titel"><span>Dein Platz</span></p>
      <ol class="dein__liste"><RanglisteZeile :eintrag="ich" /></ol>
    </div>
  </section>
</template>

<style scoped>
.rangliste { display: flex; flex-direction: column; gap: 14px; padding-bottom: 28px; min-width: 0; }
.kopf { display: flex; align-items: baseline; gap: 36px; flex-wrap: wrap; }
h1 { margin: 0; font-size: var(--text-seite); letter-spacing: 0; font-weight: 800; }
.reiter { display: flex; gap: 28px; }
.reiter__knopf {
  padding: 8px 0 10px;
  border: 0;
  border-bottom: 3px solid transparent;
  background: none;
  font: inherit;
  font-size: var(--text-normal);
  font-weight: 700;
  color: var(--farbe-text-leise);
  cursor: pointer;
}
.reiter__knopf--aktiv { color: var(--farbe-text); border-bottom-color: var(--farbe-akzent); }
.reiter__knopf:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 3px; }
.klasse { margin: 0 0 0 auto; font-size: var(--text-klein); font-weight: 600; color: var(--farbe-text-leise); }

.spalten {
  display: grid;
  grid-template-columns: var(--rl-spalten);
  padding-top: 6px;
  border-top: 1px solid var(--farbe-linie);
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--rl-kopf);
}
.spalten__platz { text-align: center; }
.spalten__sterne { text-align: right; padding-right: 26px; }

.liste, .dein__liste { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; }
.liste { max-height: calc(100vh - 340px); min-height: 300px; overflow-y: auto; padding: 4px 6px 8px 0; scrollbar-width: thin; }

.dein { display: flex; flex-direction: column; gap: 12px; }
.dein__titel { display: flex; align-items: center; gap: 14px; margin: 0; font-size: 12px; font-weight: 600; color: var(--rl-kopf); }
.dein__titel::before, .dein__titel::after { content: ''; flex: 1; height: 1px; background: var(--farbe-linie); }
.dein__liste { padding-right: 6px; }

@media (max-width: 820px) {
  .rangliste { --rl-spalten: 52px minmax(0, 1fr) 84px; }
  .spalten > :nth-child(3), .spalten > :nth-child(4) { display: none; }
  .kopf { gap: 10px 24px; }
  h1 { font-size: 30px; }
  .klasse { margin-left: 0; width: 100%; }
  .liste { max-height: calc(100vh - 400px); }
}
</style>
