<script setup lang="ts">
import { ref } from 'vue'
import KontoRahmen from '../components/KontoRahmen.vue'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppIcon from '../icons/AppIcon.vue'
import { emailGueltig, schickePasswortLink } from '../api'

const email = ref('')
const laeuft = ref(false)
const fehler = ref('')
const geschickt = ref(false)

async function absenden() {
  fehler.value = ''
  if (!emailGueltig(email.value)) {
    fehler.value = 'Bitte gib eine gültige E-Mail-Adresse ein.'
    return
  }
  if (laeuft.value) return
  laeuft.value = true
  try {
    await schickePasswortLink(email.value)
    geschickt.value = true
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <KontoRahmen>
      <template v-if="geschickt">
        <h1>E-Mail ist unterwegs</h1>
        <p>
          Wenn es zu <strong>{{ email.trim() }}</strong> ein Konto gibt, haben wir dir eine E-Mail geschickt. Klicke auf
          den Link in der E-Mail. Dann kannst du ein neues Passwort festlegen.
        </p>
        <p class="leise">Keine E-Mail da? Schau auch im Spam-Ordner nach.</p>
        <RouterLink to="/lehrperson/anmelden" class="link">
          Zur Anmeldung
          <AppIcon name="pfeil-rechts" :size="18" />
        </RouterLink>
      </template>

      <template v-else>
        <h1>Passwort vergessen</h1>
        <p class="leise">Wir schicken dir einen Link für ein neues Passwort.</p>

        <form class="formular" novalidate @submit.prevent="absenden">
          <AppInput v-model="email" label="E-Mail-Adresse" typ="email" autocomplete="email" pflicht />

          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>

          <AppButton :text="laeuft ? 'Einen Moment …' : 'Link schicken'" typ="submit" :gesperrt="laeuft" />
        </form>

        <p class="wechsel">
          Passwort wieder eingefallen?
          <RouterLink to="/lehrperson/anmelden">Anmelden</RouterLink>
        </p>
      </template>
    </KontoRahmen>
</template>

<style scoped src="./konto-seite.css"></style>
