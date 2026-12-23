<script setup lang="ts">
/* Die nächste Prüfung in einem Streifen: wann, worüber und pro Thema, wie weit man schon ist. Ein Klick auf ein Thema führt zum Üben. */
import { computed } from 'vue'
import { terminAbstandText, terminDatumText, type AktuellesFuerKind, type PruefungsStand } from '../../api'
import AppIcon from '../../icons/AppIcon.vue'
import BeitragSymbol from './BeitragSymbol.vue'

const props = defineProps<{ pruefung: AktuellesFuerKind; sperrText?: string }>()
const themen = computed(() => (props.pruefung.themen ?? []).map((t) => ({ ...t, da: !!t.bis && t.sterne >= t.bis })))
const stand = (t: PruefungsStand) => (t.bis ? `Level ${Math.min(t.sterne, t.bis)} von ${t.bis}` : 'Üben')
</script>

<template>
  <article class="pruefung" :aria-label="`Prüfung: ${pruefung.text}`">
    <BeitragSymbol art="pruefung" class="symbol" />
    <div class="text">
      <p class="wann"><b>Prüfung</b><template v-if="pruefung.fachName"> · {{ pruefung.fachName }}</template><template v-if="pruefung.datum"> · {{ terminDatumText(pruefung.datum) }} · <b>{{ terminAbstandText(pruefung.datum) }}</b></template></p>
      <p class="was">{{ pruefung.text }}</p>
    </div>
    <ul v-if="themen.length" class="themen" aria-label="Deine Vorbereitung">
      <li v-for="t in themen" :key="`${t.fach}-${t.thema}`">
        <component :is="sperrText ? 'span' : 'RouterLink'" class="thema" :class="{ 'thema--da': t.da, 'thema--zu': sperrText }" :to="sperrText ? undefined : `/schueler/aufgabe/${t.fach}/${t.thema}`" :title="sperrText">
          <span class="thema__text"><b>{{ t.name }}</b><small>{{ stand(t) }}</small></span>
          <AppIcon :name="t.da ? 'haken' : sperrText ? 'schloss' : 'pfeil-rechts'" :size="20" />
          <span v-if="t.bis" class="balken" aria-hidden="true"><span :style="{ width: `${Math.min(1, t.sterne / t.bis) * 100}%` }" /></span>
        </component>
      </li>
    </ul>
  </article>
</template>

<style scoped>
p, ul { margin: 0; padding: 0; list-style: none; }
.pruefung { --licht: var(--kurs-englisch-3); display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; padding: 12px 18px; border: var(--linie-duenn) solid color-mix(in srgb, var(--licht) 72%, var(--farbe-text-hell)); border-radius: var(--stein-radius); background: var(--beitrag-glanz), radial-gradient(ellipse at top left, var(--licht), transparent 76%), var(--beitrag-grund); color: var(--farbe-text-hell); }
.symbol { flex: none; width: 50px; }
.text { flex: 1 1 260px; min-width: 0; }
.wann { font-size: 16px; }
.was { margin-top: 2px; font-size: 22px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }
.themen { display: flex; flex-wrap: wrap; gap: 10px; }
.thema { position: relative; display: flex; align-items: center; gap: 14px; min-height: 48px; padding: 5px 14px 9px; border-radius: 9px; background: var(--quest-rille); color: inherit; text-decoration: none; overflow: hidden; box-sizing: border-box; }
.thema__text { display: flex; flex-direction: column; line-height: 1.2; }
.thema b { font-size: 17px; }
.thema small { font-size: 14px; font-weight: 600; opacity: 0.85; }
.balken { position: absolute; inset: auto 0 0; height: 5px; background: var(--quest-trenner); }
.balken span { display: block; height: 100%; background: var(--quest-balken); }
.thema--da .balken span { background: var(--quest-fertig-hell); }
.thema--da svg { color: var(--quest-fertig-hell); }
.thema--zu { opacity: 0.6; }
.thema:hover:not(.thema--zu) { filter: brightness(1.2); }
@media (max-width: 760px) {
  .pruefung { gap: 10px 12px; padding: 12px 14px; }
  .symbol { width: 40px; }
  .text { flex: 1 1 0; }
  .wann { font-size: 15px; }
  .was { font-size: 19px; }
  .themen { flex: 1 1 100%; }
  .themen li { flex: 1 1 auto; }
  .thema { justify-content: space-between; }
}
</style>
