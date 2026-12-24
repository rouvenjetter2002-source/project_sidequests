<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import KontoRahmen from '../components/KontoRahmen.vue'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppIcon from '../icons/AppIcon.vue'
import { linkFuerNeuesPasswortGueltig, passwortGueltig, passwortRegeln, setzeNeuesPasswort } from '../api'

const router = useRouter()

/* «pruefen»: Link wird geprüft. «bereit»: Formular zeigen. «ungueltig»: Link abgelaufen oder schon benutzt. */
const zustand = ref<'pruefen' | 'bereit' | 'ungueltig'>('pruefen')

const passwort = ref('')
const passwort2 = ref('')
const versucht = ref(false)
const laeuft = ref(false)
const fehler = ref('')

const regeln = computed(() => passwortRegeln(passwort.value))
const fehlerPasswort = computed(() => (versucht.value && !passwortGueltig(passwort.value) ? 'Das Passwort erfüllt noch nicht alle Regeln.' : undefined))
const fehlerPasswort2 = computed(() =>
  versucht.value && passwort2.value !== passwort.value ? 'Die beiden Passwörter sind nicht gleich.' : undefined,
)

onMounted(async () => {
  try {
    zustand.value = (await linkFuerNeuesPasswortGueltig()) ? 'bereit' : 'ungueltig'
  } catch {
    zustand.value = 'ungueltig'
  }
})

async function absenden() {
  versucht.value = true
  fehler.value = ''
  if (!passwortGueltig(passwort.value) || passwort2.value !== passwort.value || laeuft.value) return
  laeuft.value = true
  try {
    await setzeNeuesPasswort(passwort.value)
    await router.push('/lehrperson')
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <KontoRahmen>
      <template v-if="zustand === 'pruefen'">
        <h1>Neues Passwort</h1>
        <p class="leise">Einen Moment …</p>
      </template>

      <template v-else-if="zustand === 'ungueltig'">
        <h1>Der Link gilt nicht mehr</h1>
        <p>Der Link ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen Link an.</p>
        <RouterLink to="/lehrperson/passwort-vergessen" class="link">
          Neuen Link anfordern
          <AppIcon name="pfeil-rechts" :size="18" />
        </RouterLink>
      </template>

      <template v-else>
        <h1>Neues Passwort</h1>
        <p class="leise">Lege ein neues Passwort für dein Konto fest.</p>

        <form class="formular" novalidate @submit.prevent="absenden">
          <AppInput
            v-model="passwort"
            label="Neues Passwort"
            typ="password"
            autocomplete="new-password"
            pflicht
            :fehler="fehlerPasswort"
          />
          <ul class="regeln" aria-label="Regeln für das Passwort">
            <li v-for="regel in regeln" :key="regel.text" :class="{ 'regel--ok': regel.erfuellt }">
              <AppIcon :name="regel.erfuellt ? 'haken' : 'schliessen'" :size="16" />
              {{ regel.text }}
            </li>
          </ul>
          <AppInput
            v-model="passwort2"
            label="Passwort wiederholen"
            typ="password"
            autocomplete="new-password"
            pflicht
            :fehler="fehlerPasswort2"
          />

          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>

          <AppButton :text="laeuft ? 'Einen Moment …' : 'Passwort speichern'" typ="submit" :gesperrt="laeuft" />
        </form>
      </template>
    </KontoRahmen>
</template>

<style scoped src="./konto-seite.css"></style>
