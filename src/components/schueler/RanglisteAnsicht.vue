<script setup lang="ts">
/* Rangliste mit Karten (Figur, Rahmen, Hintergrund, Rang, Sterne).
   Gleiches Aussehen auf der Schülerseite und im Lehrer-Hub. Laden muss die Seite selbst. */
import type { Id, Rangliste, RanglistenZeitraum } from '../../api'
import { computed } from 'vue'
import RanglistePodest from './RanglistePodest.vue'
import RanglisteZeile from './RanglisteZeile.vue'

const props = defineProps<{ liste: Rangliste; zeitraum: RanglistenZeitraum; lehrperson?: boolean }>()
const emit = defineEmits<{ 'update:zeitraum': [RanglistenZeitraum]; klasse: [Id] }>()
const REITER: { id: RanglistenZeitraum; text: string }[] = [
  { id: 'gesamt', text: 'Gesamt' },
  { id: 'letzte30', text: 'Letzte 30 Tage' },
]
/* Das Podest gibt es erst, wenn drei Kinder Sterne haben. Sonst stehen alle in der Liste. */
const podest = computed(() => {
  const oben = props.liste.eintraege.slice(0, 3)
  return oben.length === 3 && oben.every((e) => e.sterne > 0) ? oben : []
})
const weitere = computed(() => props.liste.eintraege.slice(podest.value.length))
</script>

<template>
  <section class="rangliste">
    <header class="kopf">
      <h1>Rangliste</h1>
      <div class="reiter" role="tablist">
        <button v-for="r in REITER" :key="r.id" type="button" role="tab" class="reiter__knopf" :class="{ 'reiter__knopf--aktiv': zeitraum === r.id }" :aria-selected="zeitraum === r.id" @click="emit('update:zeitraum', r.id)">{{ r.text }}</button>
      </div>
      <div class="klasse">
        <div v-if="liste.klassen.length > 1" class="klassen" role="group" aria-label="Klasse wählen">
          <button v-for="k in liste.klassen" :key="k.id" type="button" class="klassen__knopf" :class="{ 'klassen__knopf--aktiv': liste.klasseId === k.id }" :aria-pressed="liste.klasseId === k.id" @click="emit('klasse', k.id)">{{ k.name }}</button>
        </div>
        <p class="klasse__text"><template v-if="liste.klassen.length < 2">Klasse {{ liste.klasseName }} · </template>{{ liste.anzahl === 1 ? '1 Spieler' : `${liste.anzahl} Spieler` }}</p>
      </div>
    </header>

    <RanglistePodest v-if="podest.length" :eintraege="podest" />

    <div v-if="weitere.length" class="spalten" aria-hidden="true">
      <span class="spalten__platz">Platz</span><span>Spieler</span><span>Rang</span><span class="spalten__mitte">Flamme</span><span class="spalten__mitte">Coins</span><span class="spalten__sterne">Sterne</span>
    </div>

    <p v-if="lehrperson && liste.anzahl === 0" class="leise">In dieser Klasse sind noch keine Kinder.</p>

    <ol v-if="weitere.length" class="liste" aria-label="Rangliste der Klasse">
      <RanglisteZeile v-for="e in weitere" :key="e.schuelerId" :eintrag="e" />
    </ol>

    <p v-if="!lehrperson && liste.anzahl === 1 && !liste.klassen.length" class="leise">Sobald andere Kinder aus deiner Klasse mitspielen, siehst du sie hier.</p>

    <div v-if="liste.ich" class="dein">
      <p class="dein__titel"><span>Dein Platz</span></p>
      <ol class="dein__liste"><RanglisteZeile :eintrag="liste.ich" /></ol>
    </div>
  </section>
</template>

<style scoped>
.rangliste { --rl-hoehe: 78px; --rl-hoehe-oben: 96px; width: 100%; max-width: 72rem; margin-inline: auto; display: flex; flex-direction: column; gap: 10px; padding-bottom: 0; min-width: 0; }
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
.klasse { margin: 0 0 0 auto; display: flex; align-items: center; gap: 18px; }
.klasse__text { margin: 0; font-size: var(--text-klein); font-weight: 600; color: var(--farbe-text-leise); }
.klassen { display: flex; gap: 6px; padding: 4px; border-radius: var(--radius-rund); background: var(--farbe-flaeche); box-shadow: inset 0 0 0 1px var(--rl-rand); }
.klassen__knopf { min-width: 52px; white-space: nowrap; padding: 7px 16px; border: 0; border-radius: var(--radius-rund); background: none; font: inherit; font-size: var(--text-klein); font-weight: 800; color: var(--farbe-text-leise); cursor: pointer; }
.klassen__knopf--aktiv { background: var(--farbe-akzent); color: var(--farbe-auf-akzent); }
.klassen__knopf:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }

.spalten {
  display: grid;
  grid-template-columns: var(--rl-spalten);
  padding-top: 6px;
  font-size: 13px;
  border-top: 1px solid var(--farbe-linie);
  font-weight: 800;
  text-transform: uppercase;
  color: var(--rl-kopf);
}
.spalten__platz { text-align: center; }
.spalten__mitte { text-align: center; }
.spalten > :nth-child(5) { padding-right: 24px; }
.spalten__sterne { text-align: right; padding-right: 26px; }

.liste, .dein__liste { display: flex; flex-direction: column; gap: 14px; margin: 0; padding: 0; }
.liste { padding: 8px 0 8px; }

.leise { margin: 6px 0 0; text-align: center; font-size: var(--text-normal); color: var(--farbe-text-leise); }
.dein { position: sticky; bottom: 0; z-index: 2; display: flex; flex-direction: column; gap: 6px; padding: 26px 0 16px; margin-top: -12px; background: var(--rl-dein-hintergrund); }
.dein__titel { display: flex; align-items: center; gap: 14px; margin: 0; font-size: 12px; font-weight: 600; color: var(--rl-kopf); }
.dein__titel::before, .dein__titel::after { content: ''; flex: 1; height: 1px; background: var(--farbe-linie); }

@media (max-width: 820px) {
  .rangliste { --rl-spalten: 52px minmax(0, 1fr) 84px; }
  .spalten > :nth-child(3), .spalten > :nth-child(4), .spalten > :nth-child(5) { display: none; }
  .kopf { gap: 10px 24px; }
  h1 { font-size: 30px; }
  .rangliste { --rl-hoehe: 74px; --rl-hoehe-oben: 88px; padding-bottom: 28px; }
  .dein { bottom: calc(var(--handy-leiste-abstand) - 16px); }
  .klasse { width: 100%; margin-left: 0; justify-content: space-between; }
}
</style>
