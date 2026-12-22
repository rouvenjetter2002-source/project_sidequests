<script setup lang="ts">
import { BEITRAG_NAME, mitteilungDatumText, pruefungsZiele, terminAbstandText, terminDatumText, type AktuellesFuerKind, type PruefungsStand } from '../../api'
import { symbolBilder } from '../../assets/design'
import AppIcon from '../../icons/AppIcon.vue'
import BeitragSymbol from './BeitragSymbol.vue'

defineProps<{
  eintraege: AktuellesFuerKind[]
  vorschau?: boolean
  bearbeitetId?: string
  sperrText?: string
  antwortLaeuft?: string
  antwortFehler?: { id: string; text: string }
}>()
const emit = defineEmits<{ antworten: [id: string, wahl: number | null] }>()
type KartenSlot = (props: { eintrag: AktuellesFuerKind }) => unknown
defineSlots<{ aktionen?: KartenSlot; bearbeiten?: KartenSlot; bestaetigung?: KartenSlot; vorbereitung?: KartenSlot }>()

const pfad = (t: PruefungsStand) => `/schueler/aufgabe/${t.fach}/${t.thema}`
const ueben = (t: PruefungsStand) => `${t.name} üben`
/* Themen mit Ziel («bis Level 3») stehen als Vorbereitung unten auf der Karte, die anderen als Knopf rechts */
const nurUeben = (e: AktuellesFuerKind) => e.themen?.filter((t) => !t.bis) ?? []
const ziele = (e: AktuellesFuerKind) => pruefungsZiele(e.themen)
</script>

<template>
  <ul class="liste" aria-label="Aktuelles">
    <li v-for="e in eintraege" :key="e.id" class="karte"
      :class="[`karte--${e.art}`, { 'karte--mit-aktionen': $slots.aktionen, 'karte--bearbeitet': bearbeitetId === e.id }]"
    >
      <div class="inhalt">
        <BeitragSymbol v-if="bearbeitetId !== e.id" class="symbol" :art="e.art" />
        <div class="botschaft">
          <div class="kopfzeile">
            <p class="kopf">
              <strong>{{ BEITRAG_NAME[e.art] }}</strong>
              <span v-if="e.fachName">{{ e.fachName }}</span>
              <span v-if="!$slots.aktionen && e.klasse && e.klasse !== e.fachName">{{ e.klasse }}</span>
              <span v-if="e.datum" class="datum">{{ terminDatumText(e.datum) }} · {{ terminAbstandText(e.datum) }}</span>
              <span v-else>{{ mitteilungDatumText(e.erstelltAm) }}</span>
              <span v-if="!e.gesehen" class="neu">Neu</span>
              <span v-if="e.angeheftet" class="pin">Angeheftet</span>
            </p>
            <slot name="aktionen" :eintrag="e" />
          </div>
          <p v-if="bearbeitetId !== e.id" class="text" :class="{ 'text--lang': e.text.length > 100 }">{{ e.text }}</p>
        </div>
        <slot v-if="bearbeitetId === e.id" name="bearbeiten" :eintrag="e" />
        <template v-else>
          <div v-if="nurUeben(e).length || e.bestaetigen" class="auftraege">
            <ul v-if="nurUeben(e).length" class="themen" :aria-label="e.art === 'pruefung' ? 'Deine Vorbereitung' : 'Übungen'">
              <li v-for="t in nurUeben(e)" :key="`${t.fach}-${t.thema}`">
                <span v-if="!vorschau && t.sterne > 0 && t.max > 0" class="sterne">
                  <img :src="symbolBilder.stern" alt="" />
                  {{ Math.min(t.sterne, t.max) }}/{{ t.max }}<span class="unsichtbar"> Sterne bei {{ t.name }}</span>
                </span>
                <button v-if="vorschau || sperrText" type="button" class="knopf" disabled>
                  <span>{{ ueben(t) }}</span><AppIcon :name="sperrText ? 'schloss' : 'pfeil-rechts'" />
                </button>
                <RouterLink v-else class="knopf" :to="pfad(t)">
                  <span>{{ ueben(t) }}</span><AppIcon name="pfeil-rechts" />
                </RouterLink>
              </li>
            </ul>
            <p v-if="sperrText && e.themen?.length" class="hinweis">{{ sperrText }}</p>
            <slot v-if="e.bestaetigen" name="bestaetigung" :eintrag="e">
              <p v-if="e.bestaetigt" class="bestaetigt" role="status"><AppIcon name="haken" /> Bestätigt</p>
              <button v-else type="button" class="knopf" :class="{ 'knopf--leise': e.themen?.length }"
                :disabled="vorschau || !!antwortLaeuft" @click="emit('antworten', e.id, null)">
                Gelesen und verstanden
              </button>
            </slot>
          </div>

          <div v-if="e.art === 'umfrage' && e.optionen" class="umfrage" role="group" :aria-label="e.text">
            <p class="hinweis" role="status">{{ e.wahl === null ? 'Wähle eine Antwort.' : 'Deine Stimme ist gespeichert.' }}</p>
            <div class="optionen">
              <button v-for="(o, i) in e.optionen" :key="i" type="button" class="option"
                :aria-pressed="e.wahl === i" :disabled="vorschau || !!antwortLaeuft"
                @click="emit('antworten', e.id, i)">
                <AppIcon v-if="e.wahl === i" name="haken" />{{ o }}
              </button>
            </div>
          </div>
          <slot v-if="ziele(e).length" name="vorbereitung" :eintrag="e">
            <div class="vorbereitung">
              <p class="hinweis">Das solltest du bis zur Prüfung schaffen:</p>
              <ul class="ziele">
                <li v-for="z in ziele(e)" :key="`${z.thema.thema}-${z.stufe}`" :class="{ 'ziel--da': !vorschau && z.thema.sterne >= z.stufe }">
                  <span>{{ z.thema.name }}, Level {{ z.stufe }}</span>
                  <span v-if="!vorschau && z.thema.sterne >= z.stufe" class="ziel__haken"><AppIcon name="haken" /><span class="unsichtbar">geschafft</span></span>
                  <!-- Nur das nächste Level hat einen Knopf: Die Level kommen der Reihe nach -->
                  <template v-else-if="z.stufe === (vorschau ? 0 : z.thema.sterne) + 1">
                    <button v-if="vorschau || sperrText" type="button" class="knopf" disabled>Los</button>
                    <RouterLink v-else class="knopf" :to="pfad(z.thema)">Los</RouterLink>
                  </template>
                </li>
              </ul>
            </div>
          </slot>
          <p v-if="antwortFehler?.id === e.id" class="fehler" role="alert">{{ antwortFehler.text }}</p>
        </template>
      </div>
    </li>
  </ul>
</template>

<style scoped src="./beitragskarte.css"></style>
