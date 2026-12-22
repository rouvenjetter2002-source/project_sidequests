<script setup lang="ts">
import AppIcon from '../../icons/AppIcon.vue'
import type { IconName } from '../../icons/icons'

const props = withDefaults(
  defineProps<{
    text: string
    variante?: 'primaer' | 'sekundaer' | 'gefahr'
    groesse?: 'normal' | 'klein' | 'gross'
    icon?: IconName
    /** Icon rechts vom Text statt links */
    iconRechts?: boolean
    /** Nur das Icon zeigen; der Text wird dann vorgelesen und als Tooltip gezeigt */
    nurIcon?: boolean
    gesperrt?: boolean
    typ?: 'button' | 'submit' | 'reset'
  }>(),
  { variante: 'primaer', groesse: 'normal', icon: undefined, typ: 'button' },
)

const iconGroesse = { klein: 16, normal: 18, gross: 20 }[props.groesse]
</script>

<template>
  <button
    :type="typ"
    class="knopf"
    :class="[`knopf--${variante}`, `knopf--${groesse}`, { 'knopf--nur-icon': nurIcon, 'knopf--rechts': iconRechts }]"
    :disabled="gesperrt"
    :aria-label="nurIcon ? text : undefined"
    :title="nurIcon ? text : undefined"
  >
    <AppIcon v-if="icon" :name="icon" :size="iconGroesse" />
    <span v-if="!nurIcon">{{ text }}</span>
  </button>
</template>

<style scoped>
.knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-4);
  border: var(--linie-duenn) solid transparent;
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
  line-height: 1;
  cursor: pointer;
  transition:
    background-color var(--dauer-kurz),
    border-color var(--dauer-kurz);
  border-radius: var(--hub-knopf-radius);
}

.knopf--rechts {
  flex-direction: row-reverse;
}

.knopf--klein {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  font-size: var(--text-klein);
}

.knopf--gross {
  padding: 0 var(--abstand-5);
  font-size: var(--text-gross);
}

.knopf--nur-icon {
  min-width: var(--hoehe-bedienelement);
  padding: 0;
}

.knopf--klein.knopf--nur-icon {
  min-width: var(--hoehe-bedienelement-klein);
}

.knopf--primaer {
  background: var(--hub-knopf-flaeche);
  box-shadow: var(--hub-knopf-schatten);
  color: var(--hub-knopf-text);
}

.knopf--primaer:hover:not(:disabled) {
  filter: brightness(1.06);
}

.knopf--sekundaer {
  color: var(--farbe-text);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}

.knopf--sekundaer:hover:not(:disabled) {
  background: var(--hub-knopf-ruhig-hover);
}

.knopf--gefahr {
  background: var(--hub-knopf-gefahr);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--hub-knopf-gefahr-text);
}

.knopf--gefahr:hover:not(:disabled) {
  background: var(--farbe-fehler);
  color: var(--farbe-auf-signal);
}

.knopf:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* Auf den Kinderseiten: dicker Knopf mit Kante wie überall dort (im Lehrer-Hub ist die Kante schmaler) */
:global(html[data-thema='schueler'] .knopf--primaer) {
  border: 0;
  background: var(--aufg-knopf-flaeche);
  box-shadow: var(--aufg-knopf-schatten);
  color: var(--aufg-knopf-text);
  font-weight: 700;
}

:global(html[data-thema='schueler'] .knopf--sekundaer) {
  border: 0;
  background: var(--knopf-kopf-flaeche);
  box-shadow: var(--knopf-kopf-schatten);
  font-weight: 700;
}
</style>
