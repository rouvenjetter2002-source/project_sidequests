<script setup lang="ts">
import { computed } from 'vue'
import { rangVonStufe, type Stufe } from '../../api'

const props = withDefaults(
  defineProps<{
    stufe: Stufe
    /** 0 bis 100, wird unter der Zahl angezeigt */
    prozent?: number
    groesse?: 'normal' | 'klein'
    /** Wort vor der Zahl für Vorleseprogramme */
    wortStufe?: string
  }>(),
  { prozent: undefined, groesse: 'normal', wortStufe: 'Level' },
)

const beschreibung = computed(() => {
  const teile = [`${props.wortStufe} ${props.stufe}`, rangVonStufe(props.stufe)]
  if (props.prozent !== undefined) teile.push(`${props.prozent} %`)
  return teile.join(', ')
})
</script>

<template>
  <span
    class="stufe"
    :class="`stufe--${groesse}`"
    :style="{ '--stufe-farbe': `var(--rang-${stufe})` }"
    role="img"
    :aria-label="beschreibung"
    :title="beschreibung"
  >
    <span class="stufe__zahl" aria-hidden="true">{{ stufe }}</span>
    <span v-if="prozent !== undefined" class="stufe__prozent" aria-hidden="true">{{ prozent }}%</span>
  </span>
</template>

<style scoped>
.stufe {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: var(--hoehe-bedienelement);
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-1);
  border-radius: var(--radius-klein);
  background: var(--stufe-farbe);
  color: var(--rang-text);
  line-height: 1.1;
}

.stufe--klein {
  min-width: 28px;
  min-height: 28px;
  padding: 2px;
}

.stufe__zahl {
  font-size: var(--text-gross);
  font-weight: var(--gewicht-fett);
}

.stufe--klein .stufe__zahl {
  font-size: var(--text-klein);
}

.stufe__prozent {
  font-size: var(--text-klein);
  font-weight: var(--gewicht-mittel);
}
</style>
