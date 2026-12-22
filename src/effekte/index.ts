/* Effekte beim Stern: startet das Bild und das passende Geräusch zusammen. */
import { computed, ref } from 'vue'
import { konfetti } from '../composables/konfetti'
import { effektTon } from '../composables/sound'
import type { SternEffekt } from '../api/types'
import { blitzschlag } from './blitzschlag'
import { buehneLaeuft, buehneStoppen } from './buehne'
import { feuerwerk } from './feuerwerk'
import { muenzregen } from './muenzregen'
import { schwarzesLoch } from './schwarzesLoch'

const EFFEKTE: Record<Exclude<SternEffekt, 'keiner'>, (gross: boolean) => void> = {
  konfetti: (gross) => konfetti(gross ? 160 : 90),
  feuerwerk,
  muenzregen,
  blitzschlag,
  'schwarzes-loch': schwarzesLoch,
}

const zuletzt = ref<SternEffekt>('keiner')
/** Welcher Effekt läuft gerade? (Konfetti zählt nicht, es ist sofort vorbei) */
export const effektLaeuft = computed(() => (buehneLaeuft.value ? zuletzt.value : null))

/** «gross»: bei einem neuen Rang (nur Konfetti kennt den Unterschied) */
export function sternEffekt(effekt: SternEffekt | undefined, gross = false) {
  if (!effekt || effekt === 'keiner') return
  EFFEKTE[effekt](gross)
  zuletzt.value = effekt
  effektTon(effekt)
}
export { buehneStoppen as effektStoppen }
