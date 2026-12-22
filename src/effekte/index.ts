/* Effekte beim Stern: startet das Bild und das passende Geräusch zusammen. */
import { konfetti } from '../composables/konfetti'
import { effektTon } from '../composables/sound'
import type { SternEffekt } from '../api/types'
import { blitzschlag } from './blitzschlag'
import { buehneStoppen } from './buehne'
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

/** «gross»: bei einem neuen Rang (nur Konfetti kennt den Unterschied) */
export function sternEffekt(effekt: SternEffekt | undefined, gross = false) {
  if (!effekt || effekt === 'keiner') return
  EFFEKTE[effekt](gross)
  effektTon(effekt)
}
export { buehneStoppen as effektStoppen }
