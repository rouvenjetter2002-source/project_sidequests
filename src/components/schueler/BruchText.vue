<script setup lang="ts">
/* Zeigt Text mit Brüchen: {1|2} wird als Bruch mit Strich dargestellt, «2n/3» auch. Nur Text, kein HTML. */
import { computed } from 'vue'
import { mitBruchstrich } from '../../api/bruchstrich'

const props = defineProps<{ text: string }>()

type Teil = { art: 'text'; text: string } | { art: 'bruch'; zaehler: string; nenner: string; /** Vorzeichen: Es bleibt immer beim Bruch stehen */ minus: boolean }

/* Kurze Rechnungen («35 ⋅ 45», «3 + 4 = 7») bleiben auf einer Zeile. Lange brechen vor einem Rechenzeichen um, nie dahinter. */
const RECHNUNG = /[\d()][\d.'²³()]*(?: [⋅·:+−×=<>] [\d()?][\d.'²³()]*)+/g
const rechnungFest = (t: string) => t.replace(RECHNUNG, (r) => (r.length <= 16 ? r.replace(/ /g, '\u00a0') : r.replace(/ ([⋅·:+−×=<>]) /g, ' $1\u00a0')))
/* «3-mal» und «n = 4» bleiben am Zeilenende beisammen */
const fest = (t: string) => rechnungFest(t).replace(/(\d)-mal/g, '$1-\u2060mal').replace(/\b([A-Za-z]) = (?=\S)/g, '$1\u00a0=\u00a0').replace(/^ = (?=\d)/, '\u00a0=\u00a0')

const teile = computed<Teil[]>(() => {
  const ergebnis: Teil[] = []
  const muster = /\{([^|{}]+)\|([^|{}]+)\}/g
  let ende = 0
  const text = mitBruchstrich(props.text)
  for (const treffer of text.matchAll(muster)) {
    const start = treffer.index ?? 0
    const davor = text.slice(ende, start), minus = /(^|[\s(])−$/.test(davor), rest = minus ? davor.slice(0, -1) : davor
    if (rest) ergebnis.push({ art: 'text', text: rest })
    ergebnis.push({ art: 'bruch', zaehler: treffer[1], nenner: treffer[2], minus })
    ende = start + treffer[0].length
  }
  if (ende < text.length) ergebnis.push({ art: 'text', text: text.slice(ende) })
  return ergebnis
})
</script>

<template>
  <span class="bruchtext">
    <template v-for="(t, i) in teile" :key="i">
      <span v-if="t.art === 'text'" class="bruchtext__text">{{ fest(t.text) }}</span>
      <span v-else class="bruchtext__zahl"><span v-if="t.minus" aria-hidden="true">−</span><span class="bruch" role="math" :aria-label="`${t.minus ? 'minus ' : ''}${t.zaehler} durch ${t.nenner}`">
        <span class="bruch__oben">{{ t.zaehler }}</span>
        <span class="bruch__strich" />
        <span class="bruch__unten">{{ t.nenner }}</span>
      </span></span>
    </template>
  </span>
</template>

<style scoped>
.bruchtext {
  display: inline;
  overflow-wrap: anywhere;
}
.bruchtext__text {
  display: inline;
}
.bruchtext__zahl {
  white-space: nowrap;
}
.bruch {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
  font-size: 0.82em;
  font-weight: 700;
  vertical-align: middle;
  margin: 0 0.12em;
  white-space: nowrap;
}
.bruch__oben {
  padding: 0 0.18em 0.06em;
}
.bruch__unten {
  padding: 0.06em 0.18em 0;
}
.bruch__strich {
  width: 100%;
  height: 0.11em;
  min-height: 2px;
  border-radius: 2px;
  background: currentColor;
}
@media print { .bruch__strich { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
