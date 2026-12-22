<script setup lang="ts">
/* Einstellungen «Passend zur Klasse»: Schulstufe, Sterne pro Thema und Shop */
import { computed, ref, watch } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import HubShopFenster from './HubShopFenster.vue'
import HubWahl, { type Wahl } from './HubWahl.vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import { hubPassendLaden, hubPruefungsThemenLaden, hubSchulstufeSetzen, hubSterneSetzen, SCHULSTUFEN, shopText, sterneText, sterneVonThema, type HubKlasse, type KlassenPassend, type PruefungsThema, type Schulstufe } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const stand = ref<KlassenPassend | null>(null)
const themen = ref<(PruefungsThema & { kurs: string })[]>([])
const fehler = ref('')
const laeuft = ref(false)
const gespeichert = ref('')
const sterneOffen = ref(false)
const shopOffen = ref(false)

async function laden() {
  const id = props.klasse.id
  try {
    const neu = await hubPassendLaden(id)
    if (id === props.klasse.id) stand.value = neu
  } catch (e) {
    fehler.value = (e as Error).message
  }
}
watch(() => props.klasse.id, async (id) => {
  stand.value = null
  themen.value = []
  fehler.value = ''
  gespeichert.value = ''
  await laden()
  const liste = await hubPruefungsThemenLaden(id).catch(() => [])
  if (id === props.klasse.id) themen.value = liste
}, { immediate: true })

async function speichern(zeile: string, tat: () => Promise<void>) {
  if (laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  gespeichert.value = ''
  try {
    await tat()
    await laden()
    gespeichert.value = zeile
  } catch (e) {
    fehler.value = (e as Error).message
  } finally {
    laeuft.value = false
  }
}
const stufeWaehlen = (s: string) => speichern('stufe', () => hubSchulstufeSetzen(props.klasse.id, s as Schulstufe))
const sterneWaehlen = (n: string) => speichern('sterne', () => hubSterneSetzen(props.klasse.id, null, Number(n)))
const themaWaehlen = (thema: string, n: string) => speichern('thema', () => hubSterneSetzen(props.klasse.id, thema, n ? Number(n) : null))

const ZAHLEN: Wahl[] = Array.from({ length: 7 }, (_, i) => ({ id: String(i + 1), label: String(i + 1) }))
const THEMA_ZAHLEN: Wahl[] = [{ id: '', label: 'Klasse' }, ...ZAHLEN]
const sterneZahl = (n: number) => (n === 1 ? '1 Stern' : `${n} Sterne`)
/** «Ausnahme: Brüche (4 Sterne)» */
const sterneSatz = computed(() => {
  const s = stand.value!.sterne
  const andere = themen.value.filter((t) => s.themen.has(t.thema)).map((t) => `${t.name} (${sterneZahl(s.themen.get(t.thema)!)})`)
  if (!andere.length) return sterneText(s.klasse)
  const wer = andere.length > 3 ? `${andere.slice(0, 2).join(', ')} und ${andere.length - 2} weitere` : andere.join(', ')
  return `${sterneText(s.klasse)} ${andere.length === 1 ? 'Ausnahme' : 'Ausnahmen'}: ${wer}`
})
</script>

<template>
  <section>
    <h2>Passend zur Klasse</h2>
    <div class="flaeche">
      <p v-if="!stand && !fehler" class="lade">Wird geladen …</p>
      <template v-if="stand">
        <HubEinstellZeile titel="Schulstufe" text="Die Stufe schlägt Sterne und Shop vor. Du kannst danach alles einzeln ändern.">
          <span v-if="gespeichert === 'stufe'" class="leise" role="status">Gespeichert</span>
          <HubWahl :model-value="stand.schulstufe ?? ''" :optionen="SCHULSTUFEN" label="Schulstufe" @update:model-value="stufeWaehlen" />
        </HubEinstellZeile>
        <HubEinstellZeile titel="Sterne pro Thema" :text="sterneSatz">
          <span v-if="gespeichert === 'sterne'" class="leise" role="status">Gespeichert</span>
          <HubWahl :model-value="String(stand.sterne.klasse)" :optionen="ZAHLEN" label="Sterne pro Thema" @update:model-value="sterneWaehlen" />
          <AppButton text="Pro Thema" variante="sekundaer" groesse="klein" @click="sterneOffen = true" />
        </HubEinstellZeile>
        <HubEinstellZeile titel="Shop" :text="shopText(stand.shop)">
          <AppButton text="Anpassen" aria-label="Shop anpassen" variante="sekundaer" groesse="klein" @click="shopOffen = true" />
        </HubEinstellZeile>
      </template>
      <p v-if="fehler" class="lade" role="alert"><b>{{ fehler }}</b></p>
    </div>

    <template v-if="stand">
      <AppModal v-model:offen="sterneOffen" titel="Sterne pro Thema" breite="breit">
        <p class="leise">Für die Klasse {{ stand.sterne.klasse === 1 ? 'gilt 1 Stern' : `gelten ${stand.sterne.klasse} Sterne` }}. Hier stellst du einzelne Themen anders ein. Schon geholte Sterne bleiben immer.</p>
        <p v-if="fehler" role="alert"><b>{{ fehler }}</b></p>
        <p v-if="!themen.length" class="leise">Für diese Klasse ist noch kein Kurs mit Themen eingeschaltet.</p>
        <div class="themen">
          <HubEinstellZeile v-for="t in themen" :key="t.thema" :titel="t.name" :text="`${t.kurs} · ${stand.sterne.themen.has(t.thema) ? '' : 'Wie die Klasse: '}${sterneZahl(sterneVonThema(stand.sterne, t.thema))}`">
            <HubWahl :model-value="String(stand.sterne.themen.get(t.thema) ?? '')" :optionen="THEMA_ZAHLEN" :label="`Sterne bei ${t.name}`" @update:model-value="themaWaehlen(t.thema, $event)" />
          </HubEinstellZeile>
        </div>
      </AppModal>
      <HubShopFenster v-model:offen="shopOffen" :klasse="klasse" :shop="stand.shop" @geaendert="laden" />
    </template>
  </section>
</template>

<style scoped>
h2 { margin: 0 0 var(--abstand-2); font-size: var(--text-gross); }
p { margin: 0; }
.flaeche { border-radius: var(--radius-gross); background: var(--flaeche-verlauf); box-shadow: var(--schatten-flaeche); }
.lade { padding: var(--abstand-3) var(--abstand-5); }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
.themen :deep(.zeile) { padding-inline: 0; }
.themen :deep(.wahl button) { padding-inline: var(--abstand-3); }
@media (max-width: 700px) { .themen :deep(.wahl button) { padding-inline: 0; } }
</style>
