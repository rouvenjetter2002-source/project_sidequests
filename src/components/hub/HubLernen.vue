<script setup lang="ts">
/* Fortschritt «Lernen»: pro Lektion, wo jedes Kind steht, auf welchem Niveau und wie die Lernziele sitzen */
import { computed, ref, watch } from 'vue'
import AppAufklapp from '../ui/AppAufklapp.vue'
import AppTable, { type Spalte } from '../ui/AppTable.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  anzeigename,
  api,
  hubLektionenStandLaden,
  hubSchuelerLaden,
  LERNZIELE,
  lernenStandText,
  lernzielStufe,
  neuesteZeile,
  NIVEAUS,
  type HubKlasse,
  type HubSchueler,
  type Lektion,
  type LernenZeile,
} from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const lektionen = ref<Lektion[]>([])
const kinder = ref<HubSchueler[]>([])
const stand = ref<LernenZeile[]>([])
const laedt = ref(true)
const fehler = ref('')

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      /* Bisher gibt es Lektionen nur für Mathe, Thema «Terme und Variablen» */
      lektionen.value = await api.getLektionen('mathe', 'm6')
      kinder.value = await hubSchuelerLaden(id)
      stand.value = await hubLektionenStandLaden(id)
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Der Lernstand konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

const spalten: Spalte[] = [
  { key: 'name', label: 'Name' },
  { key: 'niveau', label: 'Niveau' },
  { key: 'stand', label: 'Wo es steht' },
  { key: 'ziele', label: 'Lernziele' },
]
const zeilen = computed(() => kinder.value.map((k) => ({ id: k.id, name: anzeigename(k) })))

const zeileVon = (kindId: string, l: Lektion) => neuesteZeile(stand.value, kindId, l.id)
const kinderAnzahl = (l: Lektion) => kinder.value.filter((k) => zeileVon(k.id, l)).length
const niveauName = (z: LernenZeile | undefined) => NIVEAUS.find((n) => n.id === z?.niveau)?.name ?? '–'
/** Lernziele des Niveaus, auf dem das Kind arbeitet (sonst alle der Lektion) */
function zieleVon(z: LernenZeile | undefined, l: Lektion): { id: string; name: string }[] {
  const ids = z ? (l.niveaus[z.niveau].lernziele ?? []) : l.lernziele
  return ids.map((id) => ({ id, name: LERNZIELE.find((x) => x.id === id)?.name ?? id }))
}
const STUFE_TEXT = { gut: 'sitzt', fast: 'fast', noch: 'noch nicht' } as const
const erreicht = (z: LernenZeile | undefined, l: Lektion) => zieleVon(z, l).filter((x) => lernzielStufe(z, x.id) === 'gut').length
</script>

<template>
  <section class="lernen" aria-label="Fortschritt Lernen">
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="laedt" class="leise">Wird geladen …</p>
    <p v-else-if="lektionen.length === 0" class="leise">Es gibt noch keine Lektionen.</p>
    <template v-else>
      <div class="legende">
        <ul class="legende__liste" aria-label="Bedeutung der Punkte">
          <li class="ziel ziel--gut"><span class="ziel__punkt" aria-hidden="true" />sitzt</li>
          <li class="ziel ziel--fast"><span class="ziel__punkt" aria-hidden="true" />fast</li>
          <li class="ziel ziel--noch"><span class="ziel__punkt" aria-hidden="true" />noch nicht</li>
          <li class="ziel ziel--offen"><span class="ziel__punkt" aria-hidden="true" />noch nicht gemacht</li>
        </ul>
        <p class="legende__text">Nach der Lernkontrolle zählt ihr Ergebnis, vorher das Ergebnis des Check-Ins.</p>
      </div>
      <AppAufklapp titel="Mathe" zusatz="1 Thema" offen>
        <AppAufklapp titel="Terme und Variablen" :zusatz="lektionen.length === 1 ? '1 Lektion' : `${lektionen.length} Lektionen`" :ebene="2" offen>
          <AppAufklapp v-for="l in lektionen" :key="l.id" :titel="l.name" :zusatz="`${kinderAnzahl(l)} von ${kinder.length} Kindern gestartet`" :ebene="2">
            <template #kopf>
              <span class="balken" aria-hidden="true"><span class="balken__fuellung" :style="{ width: `${kinder.length ? (kinderAnzahl(l) / kinder.length) * 100 : 0}%` }" /></span>
            </template>
            <AppTable :spalten="spalten" :zeilen="zeilen" zeilen-key="id" :beschriftung="`${l.name}: Lernstand der Klasse ${klasse.name}`" leer-text="In dieser Klasse sind noch keine Kinder.">
              <template #zelle-niveau="{ zeile }">{{ niveauName(zeileVon((zeile as { id: string }).id, l)) }}</template>
              <template #zelle-stand="{ zeile }">{{ lernenStandText(zeileVon((zeile as { id: string }).id, l)) }}</template>
              <template #zelle-ziele="{ zeile }">
                <template v-if="zeileVon((zeile as { id: string }).id, l)">
                  <span class="anzahl">{{ erreicht(zeileVon((zeile as { id: string }).id, l), l) }} von {{ zieleVon(zeileVon((zeile as { id: string }).id, l), l).length }}</span>
                  <ul class="ziele">
                    <li
                      v-for="x in zieleVon(zeileVon((zeile as { id: string }).id, l), l)"
                      :key="x.id"
                      class="ziel"
                      :class="`ziel--${lernzielStufe(zeileVon((zeile as { id: string }).id, l), x.id) ?? 'offen'}`"
                      :title="`${x.name}: ${STUFE_TEXT[lernzielStufe(zeileVon((zeile as { id: string }).id, l), x.id) ?? 'noch'] ?? ''}`"
                    >
                      <span class="ziel__punkt" aria-hidden="true" />
                      {{ x.name }}
                      <span class="nur-vorlesen">: {{ lernzielStufe(zeileVon((zeile as { id: string }).id, l), x.id) ? STUFE_TEXT[lernzielStufe(zeileVon((zeile as { id: string }).id, l), x.id)!] : 'noch nicht gemacht' }}</span>
                    </li>
                  </ul>
                </template>
                <span v-else class="leise">–</span>
              </template>
            </AppTable>
          </AppAufklapp>
        </AppAufklapp>
      </AppAufklapp>
    </template>
  </section>
</template>

<style scoped>
.lernen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-width: 0;
}

.lernen p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.meldung {
  display: flex;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}

.legende {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2) var(--abstand-5);
}

.legende__liste {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2) var(--abstand-4);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.legende__text {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.balken {
  display: block;
  width: var(--balken-breite);
  height: var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-linie);
  overflow: hidden;
}

.balken__fuellung {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--farbe-akzent);
}

.anzahl {
  font-weight: var(--gewicht-halbfett);
}

.ziele {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-1) var(--abstand-3);
  margin: var(--abstand-1) 0 0;
  padding: 0;
  list-style: none;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.ziel {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
}

.ziel__punkt {
  width: var(--abstand-2);
  height: var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-rand);
}

.ziel--gut .ziel__punkt {
  background: var(--farbe-ok);
}

.ziel--fast .ziel__punkt {
  background: var(--farbe-warn);
}

.ziel--noch .ziel__punkt {
  background: var(--farbe-fehler);
}
</style>
