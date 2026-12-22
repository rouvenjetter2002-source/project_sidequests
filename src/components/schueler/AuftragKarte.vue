<script setup lang="ts">
/* Ein Auftrag: Violett mit Stern gehört zu «Sidequests», Türkis mit Buch zu «Lernen». Rechts steht der Knopf oder der Stand. */
import { auftragBisText, auftragTitel, type Auftrag } from '../../api'
import { symbolBilder } from '../../assets/design'
import BuchBild from './BuchBild.vue'

defineProps<{ auftrag: Auftrag; datum: string | null }>()
</script>

<template>
  <article class="auftrag" :class="`auftrag--${auftrag.bereich}`">
    <img v-if="auftrag.bereich === 'sidequests'" :src="symbolBilder.stern" alt="" class="bild" />
    <BuchBild v-else class="bild" />
    <div class="text">
      <p class="kopf">Auftrag<template v-if="datum"> · {{ auftragBisText(datum) }}</template></p>
      <p class="titel">{{ auftragTitel(auftrag) }}</p>
    </div>
    <div class="rechts"><slot /></div>
  </article>
</template>

<style scoped>
.auftrag {
  --licht: var(--kurs-englisch-2);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2) var(--abstand-3);
  min-width: 0;
  padding: var(--abstand-3) var(--abstand-4);
  border: var(--linie-duenn) solid color-mix(in srgb, var(--licht) 72%, var(--farbe-text-hell));
  border-radius: var(--radius-kachel);
  background: var(--beitrag-glanz),
    radial-gradient(ellipse at top left, var(--licht), transparent 76%),
    var(--beitrag-grund);
  box-shadow: var(--beitrag-schatten);
  color: var(--farbe-text-hell);
}
.auftrag--lernen { --licht: var(--kurs-tuerkis-3); }
.bild { flex: none; width: var(--beitrag-symbol-klein); height: var(--beitrag-symbol-klein); object-fit: contain; }
.text { flex: 1 1 9rem; min-width: 0; overflow-wrap: anywhere; }
p { margin: 0; }
.kopf { font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); }
.titel { font-size: var(--text-zuletzt-titel); line-height: 1.25; font-weight: var(--gewicht-fett); text-shadow: var(--kachel-text-schatten); }
.rechts { display: flex; align-items: center; gap: var(--abstand-1); margin-inline-start: auto; }
</style>
