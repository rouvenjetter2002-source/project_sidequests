<script setup lang="ts">
/*
  Lehrer-Hub: «Abo». Vorschau ohne echte Zahlung.
  Später wird hier Stripe angebunden (siehe src/api/abo.ts); die Seite selbst bleibt gleich.
*/
import { computed, onMounted, ref } from 'vue'
import {
  ABO_PLAN,
  datumText,
  jahresErsparnis,
  ladeAboStand,
  ladeRechnungen,
  naechsteVerlaengerung,
  preisText,
  type AboRechnung,
  type AboStand,
  type AboZeitraum,
} from '../api'
import AppIcon from '../icons/AppIcon.vue'
import AppBadge from '../components/ui/AppBadge.vue'
import AppButton from '../components/ui/AppButton.vue'
import AppModal from '../components/ui/AppModal.vue'
import AppPillGroup from '../components/ui/AppPillGroup.vue'

const stand = ref<AboStand>({ status: 'gratis' })
const rechnungen = ref<AboRechnung[]>([])
const zeitraum = ref<AboZeitraum>('jahr')
const kasse = ref(false)
const beendenOffen = ref(false)

onMounted(async () => {
  stand.value = await ladeAboStand()
  rechnungen.value = await ladeRechnungen()
})

const wahl = [
  { id: 'monat', label: 'Monatlich' },
  { id: 'jahr', label: 'Jährlich' },
]

const preis = computed(() => ABO_PLAN.preis[zeitraum.value])
const proText = computed(() => (zeitraum.value === 'monat' ? 'pro Monat' : 'pro Jahr'))
const aktiv = computed(() => stand.value.status === 'aktiv')

/** Vorschau: «Bezahlen» ändert nur diese Ansicht, nichts wird gespeichert oder abgebucht. */
function bezahlenVorschau() {
  stand.value = {
    status: 'aktiv',
    zeitraum: zeitraum.value,
    verlaengertAm: datumText(naechsteVerlaengerung(new Date(), zeitraum.value)),
  }
  kasse.value = false
}

function beenden() {
  stand.value = { status: 'gratis' }
  beendenOffen.value = false
}
</script>

<template>
  <section class="abo">
    <h1>Abo</h1>
    <p class="leise">Hier wählst du dein Abo und siehst deine Rechnungen.</p>

    <p class="vorschau" role="note">
      <AppIcon name="hilfe" :size="20" />
      <span><strong>Vorschau:</strong> Es wird nichts bezahlt und nichts gespeichert. Die Zahlung wird später angebunden.</span>
    </p>

    <article class="karte stand" aria-labelledby="stand-titel">
      <div class="stand__kopf">
        <h2 id="stand-titel" class="karte__titel">Dein Abo</h2>
        <AppBadge :text="aktiv ? 'Aktiv' : 'Kein Abo'" :variante="aktiv ? 'hilfe' : 'neutral'" />
      </div>
      <template v-if="aktiv">
        <p class="stand__text">
          {{ ABO_PLAN.name }}, {{ stand.zeitraum === 'jahr' ? 'jährlich' : 'monatlich' }}
          ({{ preisText(ABO_PLAN.preis[stand.zeitraum ?? 'monat']) }}).
        </p>
        <p class="leise">Nächste Verlängerung: {{ stand.verlaengertAm }}</p>
        <div class="knoepfe">
          <AppButton text="Abo beenden" variante="sekundaer" @click="beendenOffen = true" />
        </div>
      </template>
      <template v-else>
        <p class="stand__text">Du hast noch kein Abo. Wähle unten, wie du bezahlen möchtest.</p>
      </template>
    </article>

    <h2 class="abschnitt">{{ aktiv ? 'Abo wechseln' : 'Abo wählen' }}</h2>

    <div class="wahl">
      <AppPillGroup v-model="zeitraum" :optionen="wahl" label="Zahlungsweise wählen" />
      <span v-if="zeitraum === 'jahr'" class="spar">Du sparst {{ preisText(jahresErsparnis()) }} im Jahr</span>
    </div>

    <article class="karte plan" aria-labelledby="plan-titel">
      <h3 id="plan-titel" class="karte__titel">{{ ABO_PLAN.name }}</h3>
      <p class="preis">
        <span class="preis__zahl">{{ preisText(preis) }}</span>
        <span class="preis__pro">{{ proText }}</span>
      </p>
      <p v-if="zeitraum === 'jahr'" class="leise preis__hinweis">
        Das sind {{ preisText(ABO_PLAN.preis.monat * 12) }} bei monatlicher Zahlung.
      </p>
      <ul class="leistungen">
        <li v-for="l in ABO_PLAN.leistungen" :key="l">
          <AppIcon name="haken" :size="18" />
          <span>{{ l }}</span>
        </li>
      </ul>
      <AppButton text="Auswählen" variante="primaer" @click="kasse = true" />
    </article>

    <h2 class="abschnitt">Rechnungen</h2>
    <p v-if="rechnungen.length === 0" class="leise">Noch keine Rechnungen.</p>
    <ul v-else class="rechnungen">
      <li v-for="r in rechnungen" :key="r.id">
        <span>{{ r.datum }}</span>
        <span>{{ r.titel }}</span>
        <span>{{ preisText(r.betrag) }}</span>
      </li>
    </ul>

    <AppModal v-model:offen="kasse" titel="Abo bezahlen">
      <div class="kasse">
        <dl class="zusammenfassung">
          <div>
            <dt>Abo</dt>
            <dd>{{ ABO_PLAN.name }}</dd>
          </div>
          <div>
            <dt>Zahlung</dt>
            <dd>{{ zeitraum === 'jahr' ? 'Jährlich' : 'Monatlich' }}</dd>
          </div>
          <div class="zusammenfassung__summe">
            <dt>Total {{ proText }}</dt>
            <dd>{{ preisText(preis) }}</dd>
          </div>
        </dl>

        <div class="zahlung" role="group" aria-label="Platz für die Zahlungsmaske">
          <AppIcon name="schloss" :size="22" />
          <p>Hier erscheint später die sichere Zahlungsmaske des Zahlungsanbieters (Karte, Twint, Rechnung).</p>
        </div>

        <p class="leise">Vorschau: Es wird nichts abgebucht.</p>
        <div class="knoepfe">
          <AppButton text="Jetzt bezahlen" variante="primaer" @click="bezahlenVorschau" />
          <AppButton text="Abbrechen" variante="sekundaer" @click="kasse = false" />
        </div>
      </div>
    </AppModal>

    <AppModal v-model:offen="beendenOffen" titel="Abo beenden?">
      <p>In dieser Vorschau wird das Abo nur in der Ansicht beendet.</p>
      <div class="knoepfe">
        <AppButton text="Abo beenden" variante="gefahr" @click="beenden" />
        <AppButton text="Behalten" variante="sekundaer" @click="beendenOffen = false" />
      </div>
    </AppModal>
  </section>
</template>

<style scoped>
.abo {
  max-width: 760px;
  margin-inline: auto;
}

.abo h1 {
  margin: 0 0 var(--abstand-3);
  font-size: var(--text-seite);
}

.leise {
  margin: 0;
  color: var(--farbe-text-leise);
}

.vorschau {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  margin: var(--abstand-5) 0;
  padding: var(--abstand-3) var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-warn);
  border-radius: var(--radius-klein);
  background: var(--farbe-warn-sanft);
}

.vorschau svg {
  flex: none;
}

.karte {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-3);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: linear-gradient(160deg, var(--farbe-flaeche-hover) 0%, var(--farbe-flaeche) 100%);
}

.karte__titel {
  margin: 0;
  font-size: var(--text-titel);
}

.stand__kopf {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
}

.stand__text {
  margin: 0;
}

.abschnitt {
  margin: var(--abstand-6) 0 var(--abstand-3);
  font-size: var(--text-titel);
}

.wahl {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
  margin-bottom: var(--abstand-4);
}

.spar {
  color: var(--farbe-ok);
  font-weight: var(--gewicht-halbfett);
}

.preis {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--abstand-2);
  margin: 0;
}

.preis__zahl {
  font-size: var(--text-kachel);
  font-weight: var(--gewicht-halbfett);
  color: var(--farbe-akzent);
}

.preis__pro {
  color: var(--farbe-text-leise);
}

.preis__hinweis {
  margin-top: calc(var(--abstand-2) * -1);
}

.leistungen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0 0 var(--abstand-3);
  padding: 0;
  list-style: none;
}

.leistungen li {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
}

.leistungen svg {
  flex: none;
  margin-top: 2px;
  color: var(--farbe-ok);
}

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-3);
  margin-top: var(--abstand-3);
}

.rechnungen {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.rechnungen li {
  display: flex;
  justify-content: space-between;
  gap: var(--abstand-4);
  padding: var(--abstand-3) 0;
  border-bottom: var(--linie-duenn) solid var(--farbe-rand);
}

.kasse {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.zusammenfassung {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
}

.zusammenfassung div {
  display: flex;
  justify-content: space-between;
  gap: var(--abstand-4);
}

.zusammenfassung dt {
  color: var(--farbe-text-leise);
}

.zusammenfassung dd {
  margin: 0;
}

.zusammenfassung__summe {
  padding-top: var(--abstand-2);
  border-top: var(--linie-duenn) solid var(--farbe-rand);
  font-weight: var(--gewicht-halbfett);
}

.zusammenfassung__summe dt {
  color: inherit;
}

.zahlung {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-5) var(--abstand-4);
  border: var(--linie-duenn) dashed var(--farbe-rand);
  border-radius: var(--radius-klein);
  color: var(--farbe-text-leise);
}

.zahlung svg {
  flex: none;
}

.zahlung p {
  margin: 0;
}
</style>
