<script setup lang="ts">
import { computed, inject } from 'vue'
import { startKey } from '../composables/testSchueler'
import AppIcon from '../icons/AppIcon.vue'
import HeldKarte from '../components/schueler/HeldKarte.vue'
import KursKachel from '../components/schueler/KursKachel.vue'
import LeerFeld from '../components/schueler/LeerFeld.vue'
import { kursFarbVariablen } from '../components/schueler/kursFarbe'

const start = inject(startKey)

/** Auf der Startseite stehen höchstens vier Kurse. Alle Kurse gibt es unter «Alle Kurse». */
const kurse = computed(() => start?.value?.kurse.slice(0, 4) ?? [])
</script>

<template>
  <div v-if="start" class="start">
    <HeldKarte
      :name="start.schueler.spielername"
      :rang="start.rang"
      :serie="start.schueler.serie"
      :sterne="start.schueler.sterne"
      :figur="start.schueler.figur"
    />

    <section class="abschnitt" aria-labelledby="kurse-titel">
      <div class="abschnitt__kopf">
        <h2 id="kurse-titel">Deine Kurse</h2>
        <RouterLink to="/schueler/kurse" class="alle">
          Alle Kurse
          <AppIcon name="winkel-rechts" :size="18" />
        </RouterLink>
      </div>
      <ul class="kacheln">
        <li v-for="k in kurse" :key="k.fachId"><KursKachel :kurs="k" /></li>
      </ul>
    </section>

    <div class="unten">
      <section class="abschnitt" aria-labelledby="zuletzt-titel">
        <h2 id="zuletzt-titel">Zuletzt</h2>
        <LeerFeld v-if="start.zuletzt.length === 0" icon="verlauf" text="Noch nichts gespielt" />
        <ul v-else class="liste">
          <li v-for="z in start.zuletzt" :key="z.themaId" class="eintrag" :style="kursFarbVariablen(z.fachId, z.istEigenerKurs)">
            <span class="eintrag__punkt" aria-hidden="true" />
            <span class="eintrag__text">
              <strong>{{ z.themaName }}</strong>
              <span>{{ z.fachName }}</span>
            </span>
            <span class="eintrag__prozent">{{ z.prozent }}&nbsp;%</span>
          </li>
        </ul>
      </section>

      <section class="abschnitt" aria-labelledby="abzeichen-titel">
        <h2 id="abzeichen-titel">Abzeichen</h2>
        <LeerFeld v-if="start.abzeichen.length === 0" icon="abzeichen" text="Noch keine Abzeichen" />
        <ul v-else class="liste liste--reihe">
          <li v-for="a in start.abzeichen" :key="a.id" class="abzeichen">
            <AppIcon name="abzeichen" :size="20" />
            {{ a.name }}
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.start {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.abschnitt h2 {
  margin: 0 0 var(--abstand-2);
  font-size: var(--text-gross);
}

.abschnitt__kopf {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.alle {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  min-height: var(--hoehe-bedienelement-klein);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  text-decoration: none;
}

.alle:hover {
  color: var(--farbe-text);
}

.kacheln {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.unten {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--abstand-4);
}

.liste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.liste--reihe {
  flex-direction: row;
  flex-wrap: wrap;
}

.eintrag {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-flaeche);
}

.eintrag__punkt {
  flex-shrink: 0;
  width: 12px;
  height: 12px;
  border-radius: var(--radius-rund);
  background: linear-gradient(180deg, var(--kachel-oben), var(--kachel-unten));
}

.eintrag__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.eintrag__text span {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.eintrag__prozent {
  margin-left: auto;
  font-weight: var(--gewicht-fett);
}

.abzeichen {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  background: var(--farbe-flaeche);
  color: var(--muenze-text);
  font-weight: var(--gewicht-halbfett);
}

@media (max-width: 900px) {
  .kacheln {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .unten {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
