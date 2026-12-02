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
  border-radius: var(--radius-klein);
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
  line-height: 1;
  cursor: pointer;
  transition:
    background-color var(--dauer-kurz),
    border-color var(--dauer-kurz);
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
  background: var(--farbe-akzent);
  color: var(--farbe-auf-akzent);
}

.knopf--primaer:hover:not(:disabled) {
  background: var(--farbe-akzent-dunkel);
}

.knopf--sekundaer {
  background: transparent;
  border-color: var(--farbe-rand);
  color: var(--farbe-text);
}

.knopf--sekundaer:hover:not(:disabled) {
  background: var(--farbe-flaeche-hover);
}

.knopf--gefahr {
  background: transparent;
  border-color: var(--farbe-fehler);
  color: var(--farbe-fehler);
}

.knopf--gefahr:hover:not(:disabled) {
  background: var(--farbe-fehler);
  color: var(--farbe-auf-signal);
}

.knopf:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
