<script setup lang="ts">
/* Was sieht die Klasse im Shop? Ein Klick auf ein Bild blendet den Gegenstand aus oder wieder ein. */
import { computed, ref } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import HubWahl from './HubWahl.vue'
import AppModal from '../ui/AppModal.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import GegenstandBild from '../schueler/GegenstandBild.vue'
import { GRUSELIG, hubAusblendenSchalten, imShopVerborgen, KATEGORIEN, SHOP_WAREN, type HubKlasse, type Kategorie } from '../../api'

const props = defineProps<{ klasse: HubKlasse; shop: Set<string> }>()
const offen = defineModel<boolean>('offen', { required: true })
const emit = defineEmits<{ geaendert: [] }>()

const tab = ref<string>('figur')
const tabs = KATEGORIEN.filter((k) => SHOP_WAREN.some((g) => g.kategorie === k.id)).map((k) => ({ id: k.id, label: k.name }))
const waren = computed(() => SHOP_WAREN.filter((g) => g.kategorie === (tab.value as Kategorie)))
const gruseligWeg = computed(() => props.shop.has(GRUSELIG))
const laeuft = ref('')
const fehler = ref('')

async function schalten(objekt: string, weg: boolean) {
  if (laeuft.value) return
  laeuft.value = objekt
  fehler.value = ''
  try {
    await hubAusblendenSchalten(props.klasse.id, 'gegenstand', objekt, weg)
    emit('geaendert')
  } catch (e) {
    fehler.value = (e as Error).message
  } finally {
    laeuft.value = ''
  }
}
</script>

<template>
  <AppModal v-model:offen="offen" :titel="`Was sieht die Klasse ${klasse.name} im Shop?`" breite="breit">
    <div class="oben">
      <HubEinstellZeile titel="Gruseliges ausblenden" text="Zum Beispiel Zombie und Totenkopf">
        <HubWahl :model-value="gruseligWeg ? 'ja' : 'nein'" :optionen="[{ id: 'ja', label: 'Ja' }, { id: 'nein', label: 'Nein' }]" label="Gruseliges ausblenden" @update:model-value="schalten(GRUSELIG, $event === 'ja')" />
      </HubEinstellZeile>
    </div>
    <AppPillGroup v-model="tab" :optionen="tabs" label="Bereich im Shop" />
    <p class="leise">Klicke auf ein Bild, um es auszublenden oder wieder zu zeigen. Was ein Kind schon gekauft hat, behält es.</p>
    <p v-if="fehler" role="alert"><b>{{ fehler }}</b></p>
    <div class="waren">
      <button v-for="g in waren" :key="g.id" type="button" class="ware" :class="{ weg: imShopVerborgen(shop, g) }" :aria-pressed="!imShopVerborgen(shop, g)"
        :disabled="gruseligWeg && g.gruselig" :title="gruseligWeg && g.gruselig ? 'Ausgeblendet, weil Gruseliges ausgeblendet ist' : undefined" @click="schalten(g.id, !shop.has(g.id))">
        <span class="ware__bild" data-thema="schueler" aria-hidden="true"><GegenstandBild :id="g.id" /></span>
        <span class="ware__name">{{ g.name }}</span>
        <span v-if="imShopVerborgen(shop, g)" class="ware__marke">Ausgeblendet</span>
      </button>
    </div>
  </AppModal>
</template>

<style scoped>
p { margin: var(--abstand-3) 0; }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
.oben :deep(.zeile) { padding: 0 0 var(--abstand-4); }
.waren { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(9rem, 45%), 1fr)); gap: var(--abstand-3); }
.ware { position: relative; display: flex; flex-direction: column; padding: 0; overflow: hidden; border: 0; border-radius: var(--radius-gross); background: var(--farbe-feld); color: var(--farbe-text); font: inherit; text-align: left; }
.ware__bild { position: relative; display: block; height: 8.5rem; overflow: hidden; container-type: inline-size; }
.ware__name { padding: var(--abstand-2) var(--abstand-3); font-weight: var(--gewicht-halbfett); }
.weg .ware__bild { filter: grayscale(1) brightness(0.4); }
.weg .ware__name { color: var(--farbe-text-leise); }
.ware__marke { position: absolute; top: var(--abstand-2); left: var(--abstand-2); padding: var(--abstand-1) var(--abstand-2); border-radius: var(--radius-klein); background: var(--farbe-warn); color: var(--farbe-auf-signal); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
</style>
