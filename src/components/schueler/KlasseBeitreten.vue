<script setup lang="ts">
/* Das Kind tritt mit dem Klassen-Code einer weiteren Klasse bei. Seine Klassen stehen darunter. */
import { ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import { codeBereinigen } from '../../api'

export interface MeineKlasse { id: string; name: string; lehrperson: string; /** Die Lehrperson hat noch nicht angenommen */ wartet: boolean }
defineProps<{ klassen: MeineKlasse[] }>()
const emit = defineEmits<{ beitreten: [code: string] }>()

const code = ref('')
const fehler = ref('')
function senden() {
  const sauber = codeBereinigen(code.value)
  fehler.value = sauber.length === 6 ? '' : 'Der Klassen-Code hat 6 Zeichen.'
  if (fehler.value) return
  emit('beitreten', sauber)
  code.value = ''
}
</script>

<template>
  <div class="beitreten">
    <form class="formular" novalidate @submit.prevent="senden">
      <AppInput v-model="code" label="Klassen-Code" platzhalter="K7F3QA" :fehler="fehler || undefined" class="code" pflicht />
      <AppButton text="Beitreten" typ="submit" />
    </form>
    <section aria-labelledby="meine-klassen">
      <h3 id="meine-klassen">Deine Klassen</h3>
      <ul>
        <li v-for="k in klassen" :key="k.id">
          <span class="klasse"><strong>{{ k.name }}</strong><span class="leise">{{ k.lehrperson }}</span></span>
          <span v-if="k.wartet" class="wartet">Wartet auf Lehrperson</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.beitreten { display: grid; gap: var(--abstand-5); }
.formular { display: grid; gap: var(--abstand-3); }
.code :deep(.feld__eingabe) { font-size: var(--text-titel); font-weight: var(--gewicht-fett); letter-spacing: 0.3em; text-align: center; text-indent: 0.3em; text-transform: uppercase; }
.code :deep(.feld__eingabe::placeholder) { opacity: 0.4; }
h3 { margin: 0 0 var(--abstand-2); font-size: var(--text-normal); }
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); padding: var(--abstand-3) 0; border-top: var(--linie-duenn) solid var(--farbe-linie); }
.klasse { display: grid; }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
.wartet { color: var(--farbe-warn); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); text-align: right; }
</style>
