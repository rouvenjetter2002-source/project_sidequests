<script setup lang="ts">
/* Neuer Lehrer-Hub: Reiter «Schüler» einer Klasse – Liste, hinzufügen, Passwort, Klassen, löschen */
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppModal from '../ui/AppModal.vue'
import AppBadge from '../ui/AppBadge.vue'
import KopierKnopf from '../ui/KopierKnopf.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  anzeigename,
  coinsBetrag,
  hubCoinsGeben,
  hubCoinsLaden,
  gleicherName,
  passtZurSuche,
  initialBereinigen,
  mehrBuchstabenErlaubt,
  hubKlassenLaden,
  hubKlassenSetzen,
  hubPasswortZuruecksetzen,
  hubSchuelerErstellen,
  hubSchuelerLaden,
  hubSchuelerLoeschen,
  hubHilfeLaden,
  HILFE_TEXT,
  type HilfeEintrag,
  initialFehler,
  vornameFehler,
  type HubKlasse,
  type HubSchueler,
} from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
/** Meldet der Klassenseite, dass sich die Schülerzahl geändert hat */
const emit = defineEmits<{ geaendert: [anzahl: number] }>()

const schueler = ref<HubSchueler[]>([])
/** Alle eigenen Kinder (für «Bestehende hinzufügen») */
const alleKinder = ref<HubSchueler[]>([])
/** Alle eigenen Klassen (für das Fenster «Klassen») */
const alleKlassen = ref<HubKlasse[]>([])
const laedt = ref(true)
const ladeFehler = ref('')
/** Kinder dieser Klasse, die Hilfe brauchen */
const hilfe = ref<HilfeEintrag[]>([])

function hilfeVon(id: string): HilfeEintrag | undefined {
  return hilfe.value.find((h) => h.schuelerId === id && h.klasseId === props.klasse.id)
}

async function laden() {
  ladeFehler.value = ''
  try {
    const [inKlasse, alle, klassen, braucht, kontostaende] = await Promise.all([
      hubSchuelerLaden(props.klasse.id),
      hubSchuelerLaden(),
      hubKlassenLaden(),
      /* Ohne Hilfe-Angaben und Coins geht die Liste trotzdem */
      hubHilfeLaden().catch(() => []),
      hubCoinsLaden().catch(() => new Map<string, number>()),
    ])
    hilfe.value = braucht
    coins.value = kontostaende
    schueler.value = inKlasse
    alleKinder.value = alle
    alleKlassen.value = klassen
    emit('geaendert', inKlasse.length)
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Die Schüler konnten nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

onMounted(laden)
watch(() => props.klasse.id, laden)

const andereKinder = computed(() => alleKinder.value.filter((k) => !k.klassen.includes(props.klasse.id)))

function klassenNamen(ids: string[]): string {
  const namen = alleKlassen.value.filter((k) => ids.includes(k.id)).map((k) => k.name)
  return namen.length ? namen.join(', ') : 'keine Klasse'
}

/* ---------- Ein Fenster für alle Aktionen ---------- */
type Art = 'neu' | 'bestehende' | 'passwort' | 'klassen' | 'coins' | 'loeschen'
const fensterOffen = ref(false)
const art = ref<Art>('neu')
const kind = ref<HubSchueler | null>(null)
const laeuft = ref(false)
const fehler = ref('')

const fensterTitel = computed(() => {
  const name = kind.value ? anzeigename(kind.value) : ''
  switch (art.value) {
    case 'neu':
      return `Schüler zu ${props.klasse.name} hinzufügen`
    case 'bestehende':
      return `Bestehende Schüler zu ${props.klasse.name} hinzufügen`
    case 'passwort':
      return `Neues Passwort für ${name}`
    case 'klassen':
      return `Klassen von ${name}`
    case 'coins':
      return `Coins für ${name}`
    case 'loeschen':
      return `${name} löschen?`
  }
  return ''
})

function oeffne(neueArt: Art, fuer: HubSchueler | null = null) {
  art.value = neueArt
  kind.value = fuer
  fehler.value = ''
  laeuft.value = false
  vorname.value = ''
  initial.value = ''
  versucht.value = false
  zuletzt.value = null
  neuesPasswort.value = null
  betrag.value = ''
  gegeben.value = null
  auswahl.value = neueArt === 'klassen' && fuer ? [...fuer.klassen] : []
  suche.value = ''
  fensterOffen.value = true
}

async function ausfuehren(aktion: () => Promise<void>) {
  if (laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await aktion()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

/* ---------- Neues Kind ---------- */
const vorname = ref('')
const initial = ref('')
const versucht = ref(false)
const formular = ref<HTMLFormElement | null>(null)
/** Das zuletzt hinzugefügte Kind (Bestätigung im Fenster) */
const zuletzt = ref<HubSchueler | null>(null)

/** Gibt es schon ein Kind mit gleichem Vornamen und 1. Buchstaben? Dann darf man mehr Buchstaben nehmen. */
const mehrErlaubt = computed(() => mehrBuchstabenErlaubt(schueler.value, vorname.value, initial.value))
const vornameMeldung = computed(() => (versucht.value ? (vornameFehler(vorname.value) ?? undefined) : undefined))
const initialMeldung = computed(() => {
  const i = initial.value.trim().replace(/\.$/, '')
  /* Zu viele Buchstaben sofort melden, sonst erst nach dem Klick */
  const sofort = i.length > 1 && !mehrErlaubt.value
  return versucht.value || sofort ? (initialFehler(initial.value, mehrErlaubt.value) ?? undefined) : undefined
})
const doppelt = computed(
  () =>
    !vornameFehler(vorname.value) &&
    !initialFehler(initial.value, mehrErlaubt.value) &&
    gleicherName(schueler.value, vorname.value, initial.value),
)
/** Der Name, so wie er gespeichert würde, z. B. «Simon P.» */
const vorschau = computed(() => anzeigename({ vorname: vorname.value.trim().replace(/\s+/g, ' '), initial: initialBereinigen(initial.value) }))

function hinzufuegen() {
  versucht.value = true
  if (vornameFehler(vorname.value) || initialFehler(initial.value, mehrErlaubt.value)) return
  return ausfuehren(async () => {
    zuletzt.value = await hubSchuelerErstellen(vorname.value, initial.value, [props.klasse.id])
    vorname.value = ''
    initial.value = ''
    versucht.value = false
    await laden()
    await nextTick()
    formular.value?.querySelector('input')?.focus()
  })
}

/* ---------- Bestehende Kinder ---------- */
const auswahl = ref<string[]>([])
const suche = ref('')
/** Gefilterte Liste. Angehakte Kinder bleiben angehakt, auch wenn sie gerade nicht angezeigt werden. */
const gefundeneKinder = computed(() =>
  andereKinder.value.filter((k) =>
    passtZurSuche(`${anzeigename(k)} ${k.benutzername} ${klassenNamen(k.klassen)}`, suche.value),
  ),
)

function bestehendeHinzufuegen() {
  return ausfuehren(async () => {
    for (const id of auswahl.value) {
      const k = alleKinder.value.find((x) => x.id === id)
      if (k) await hubKlassenSetzen(k.id, k.klassen, [...k.klassen, props.klasse.id])
    }
    fensterOffen.value = false
    await laden()
  })
}

/* ---------- Passwort zurücksetzen ---------- */
const neuesPasswort = ref<string | null>(null)

function passwortZuruecksetzen() {
  const k = kind.value
  if (!k) return
  return ausfuehren(async () => {
    neuesPasswort.value = await hubPasswortZuruecksetzen(k.id)
    await laden()
  })
}

/* ---------- Klassen ---------- */
function klassenSpeichern() {
  const k = kind.value
  if (!k) return
  return ausfuehren(async () => {
    await hubKlassenSetzen(k.id, k.klassen, auswahl.value)
    fensterOffen.value = false
    await laden()
  })
}

/* ---------- Coins ---------- */
/** Coins pro Kind (Kennung → Coins) */
const coins = ref(new Map<string, number>())
const coinsVon = (id: string) => coins.value.get(id) ?? 0
const betrag = ref('')
/** Nach dem Speichern: so viele wurden gegeben (negativ: abgezogen) */
const gegeben = ref<number | null>(null)

function coinsSpeichern() {
  const k = kind.value
  if (!k) return
  const zahl = coinsBetrag(betrag.value)
  if (typeof zahl === 'string') {
    fehler.value = zahl
    return
  }
  return ausfuehren(async () => {
    const neu = await hubCoinsGeben(k.id, zahl)
    coins.value = new Map(coins.value).set(k.id, neu)
    gegeben.value = zahl
  })
}

/* ---------- Löschen ---------- */
const andereKlassenDesKindes = computed(() =>
  kind.value ? kind.value.klassen.filter((id) => id !== props.klasse.id) : [],
)

function loeschen() {
  const k = kind.value
  if (!k) return
  return ausfuehren(async () => {
    await hubSchuelerLoeschen(k.id)
    fensterOffen.value = false
    await laden()
  })
}

function schuelerText(anzahl: number): string {
  return anzahl === 1 ? '1 Schüler' : `${anzahl} Schüler`
}
</script>

<template>
  <section class="reiter-schueler">
    <div class="leiste">
      <p class="leise">{{ laedt ? 'Schüler werden geladen …' : schuelerText(schueler.length) }}</p>
      <div class="leiste__knoepfe">
        <AppButton
          v-if="andereKinder.length"
          text="Bestehende hinzufügen"
          icon="personen"
          variante="sekundaer"
          @click="oeffne('bestehende')"
        />
        <AppButton text="Schüler" icon="plus" @click="oeffne('neu')" />
      </div>
    </div>

    <p v-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>

    <p v-else-if="!laedt && schueler.length === 0" class="leer">
      Noch keine Schüler in dieser Klasse. Klicke auf «+ Schüler», um Kinder hinzuzufügen.
    </p>

    <div v-else-if="schueler.length" class="tabelle-rahmen">
      <table class="tabelle">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Benutzername</th>
            <th scope="col">Passwort</th>
            <th scope="col" class="zahl">Coins</th>
            <th scope="col"><span class="unsichtbar">Aktionen</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in schueler" :key="s.id">
            <th scope="row" class="name">
              {{ anzeigename(s) }}
              <AppBadge
                v-if="hilfeVon(s.id)"
                text="Hilfe"
                variante="hilfe"
                class="hilfe"
                :title="hilfeVon(s.id)!.gruende.map((g) => HILFE_TEXT[g]).join(' · ')"
              />
            </th>
            <td class="mono">{{ s.benutzername }}</td>
            <td>
              <span v-if="s.startpasswort" class="passwort">
                <span class="mono">{{ s.startpasswort }}</span>
                <KopierKnopf :text="s.startpasswort" :label="`Passwort von ${anzeigename(s)} kopieren`" />
              </span>
              <span v-else class="leise klein">vom Kind geändert</span>
            </td>
            <td class="zahl">{{ coinsVon(s.id).toLocaleString('de-CH') }}</td>
            <td class="aktionen">
              <AppButton :text="`Neues Passwort für ${anzeigename(s)}`" icon="schluessel" nur-icon groesse="klein" variante="sekundaer" @click="oeffne('passwort', s)" />
              <AppButton text="Klassen" icon="gruppe" groesse="klein" variante="sekundaer" @click="oeffne('klassen', s)" />
              <AppButton text="Coins" groesse="klein" variante="sekundaer" @click="oeffne('coins', s)" />
              <AppButton :text="`${anzeigename(s)} löschen`" icon="papierkorb" nur-icon groesse="klein" variante="gefahr" @click="oeffne('loeschen', s)" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <AppModal v-model:offen="fensterOffen" :titel="fensterTitel">
      <!-- Neues Kind -->
      <form v-if="art === 'neu'" ref="formular" class="fenster" novalidate @submit.prevent="hinzufuegen">
        <p v-if="zuletzt" class="erfolg" role="status">
          <AppIcon name="haken" :size="18" />
          <span>
            <strong>{{ anzeigename(zuletzt) }}</strong> ist dabei. Benutzername
            <span class="mono">{{ zuletzt.benutzername }}</span>, Passwort
            <span class="mono">{{ zuletzt.startpasswort }}</span>
          </span>
        </p>
        <div class="zeile">
          <AppInput v-model="vorname" label="Vorname" autocomplete="off" pflicht :fehler="vornameMeldung" />
          <AppInput
            v-model="initial"
            :label="mehrErlaubt ? 'Nachname (1 bis 3 Buchstaben)' : 'Nachname (1. Buchstabe)'"
            platzhalter="z. B. P"
            autocomplete="off"
            pflicht
            :fehler="initialMeldung"
          />
        </div>
        <p v-if="doppelt" class="warnung" role="status">
          <AppIcon name="warnung" :size="18" />
          <span>
            «{{ vorschau }}» gibt es in dieser Klasse schon. Damit man die Kinder unterscheiden kann, darfst du beim
            Nachnamen bis zu 3 Buchstaben eingeben (zum Beispiel «Pi»). Lässt du es so, bekommt das Kind einen
            Benutzernamen mit einer Zahl (zum Beispiel simon.p2).
          </span>
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton :text="zuletzt ? 'Fertig' : 'Abbrechen'" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Hinzufügen'" typ="submit" :gesperrt="laeuft" />
        </div>
      </form>

      <!-- Bestehende Kinder hinzufügen -->
      <div v-else-if="art === 'bestehende'" class="fenster">
        <p class="leise">Diese Kinder sind schon in einer deiner anderen Klassen.</p>
        <AppInput
          v-model="suche"
          label="Suchen"
          typ="search"
          platzhalter="Name, Benutzername oder Klasse"
          hinweis="Zum Beispiel «simon» oder «lena 5a»"
        />
        <p v-if="gefundeneKinder.length === 0" class="leise">Kein Kind gefunden.</p>
        <ul v-else class="auswahl">
          <li v-for="k in gefundeneKinder" :key="k.id">
            <label class="auswahl__punkt">
              <input v-model="auswahl" type="checkbox" :value="k.id" />
              <span>
                <strong>{{ anzeigename(k) }}</strong>
                <span class="leise klein"> · {{ k.benutzername }} · {{ klassenNamen(k.klassen) }}</span>
              </span>
            </label>
          </li>
        </ul>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton
            :text="laeuft ? 'Einen Moment …' : auswahl.length ? `Hinzufügen (${auswahl.length})` : 'Hinzufügen'"
            :gesperrt="laeuft || auswahl.length === 0"
            @click="bestehendeHinzufuegen"
          />
        </div>
      </div>

      <!-- Neues Passwort -->
      <div v-else-if="art === 'passwort' && kind" class="fenster">
        <template v-if="neuesPasswort">
          <p>Das neue Passwort von <strong>{{ anzeigename(kind) }}</strong>:</p>
          <p class="gross-passwort">
            <span class="mono">{{ neuesPasswort }}</span>
            <KopierKnopf :text="neuesPasswort" :label="`Passwort von ${anzeigename(kind)} kopieren`" />
          </p>
          <p class="leise klein">Es steht auch in der Liste, bis das Kind es selbst ändert.</p>
          <div class="knoepfe">
            <AppButton text="Fertig" @click="fensterOffen = false" />
          </div>
        </template>
        <template v-else>
          <p>
            Möchtest du für <strong>{{ anzeigename(kind) }}</strong> ein neues Passwort erstellen? Das alte Passwort
            funktioniert danach nicht mehr.
          </p>
          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>
          <div class="knoepfe">
            <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
            <AppButton
              :text="laeuft ? 'Einen Moment …' : 'Neues Passwort erstellen'"
              :gesperrt="laeuft"
              @click="passwortZuruecksetzen"
            />
          </div>
        </template>
      </div>

      <!-- Klassen -->
      <div v-else-if="art === 'klassen' && kind" class="fenster">
        <p class="leise">In welchen Klassen ist {{ anzeigename(kind) }}?</p>
        <ul class="auswahl">
          <li v-for="k in alleKlassen" :key="k.id">
            <label class="auswahl__punkt">
              <input v-model="auswahl" type="checkbox" :value="k.id" />
              <strong>{{ k.name }}</strong>
            </label>
          </li>
        </ul>
        <p v-if="auswahl.length === 0" class="warnung" role="status">
          <AppIcon name="warnung" :size="18" />
          <span>Das Kind ist dann in keiner Klasse. Es bleibt aber gespeichert und kann später wieder hinzugefügt werden.</span>
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Speichern'" :gesperrt="laeuft" @click="klassenSpeichern" />
        </div>
      </div>

      <!-- Löschen -->
      <!-- Coins geben oder abziehen -->
      <div v-else-if="art === 'coins' && kind" class="fenster">
        <template v-if="gegeben !== null">
          <p>
            <strong>{{ anzeigename(kind) }}</strong>
            {{ gegeben > 0 ? `hat ${gegeben.toLocaleString('de-CH')} Coins bekommen.` : `wurden ${(-gegeben).toLocaleString('de-CH')} Coins abgezogen.` }}
            Neuer Kontostand: <strong>{{ coinsVon(kind.id).toLocaleString('de-CH') }} Coins</strong>.
          </p>
          <div class="knoepfe">
            <AppButton text="Fertig" @click="fensterOffen = false" />
          </div>
        </template>
        <form v-else novalidate @submit.prevent="coinsSpeichern">
          <p>Im Moment hat {{ anzeigename(kind) }} <strong>{{ coinsVon(kind.id).toLocaleString('de-CH') }} Coins</strong>.</p>
          <AppInput v-model="betrag" label="Wie viele Coins?" hinweis="Mit Minus abziehen, zum Beispiel -20" pflicht />
          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>
          <div class="knoepfe">
            <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
            <AppButton :text="laeuft ? 'Einen Moment …' : 'Speichern'" typ="submit" :gesperrt="laeuft" />
          </div>
        </form>
      </div>

      <div v-else-if="art === 'loeschen' && kind" class="fenster">
        <p>
          Möchtest du <strong>{{ anzeigename(kind) }}</strong> wirklich löschen? Das Konto und alle Fortschritte werden
          gelöscht. Das kann man nicht rückgängig machen.
        </p>
        <p v-if="andereKlassenDesKindes.length" class="warnung" role="status">
          <AppIcon name="warnung" :size="18" />
          <span>
            Das Kind ist auch in {{ klassenNamen(andereKlassenDesKindes) }} und wird dort ebenfalls gelöscht. Soll es nur
            diese Klasse verlassen, nutze stattdessen «Klassen».
          </span>
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Ja, löschen'" variante="gefahr" :gesperrt="laeuft" @click="loeschen" />
        </div>
      </div>
    </AppModal>
  </section>
</template>

<style scoped>
.leiste {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--abstand-3);
  margin-bottom: var(--abstand-4);
}

.leiste p {
  margin: 0;
}

.leiste__knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.mono {
  font-variant-numeric: tabular-nums;
  letter-spacing: var(--abstand-code);
}

.leer {
  padding: var(--abstand-6) var(--abstand-5);
  border: var(--linie-gestrichelt) dashed var(--farbe-rand);
  border-radius: var(--radius-gross);
  color: var(--farbe-text-leise);
  text-align: center;
}

.meldung,
.warnung,
.erfolg {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  margin: 0;
}

.meldung {
  color: var(--farbe-fehler);
}

.warnung {
  color: var(--farbe-warn);
}

.erfolg {
  padding: var(--abstand-3);
  border-radius: var(--radius-klein);
  background: var(--farbe-seite);
  color: var(--farbe-ok);
}

.erfolg span {
  color: var(--farbe-text);
}

/* ---------- Tabelle ---------- */
.tabelle-rahmen {
  overflow-x: auto;
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
}

.tabelle {
  width: 100%;
  border-collapse: collapse;
}

.tabelle th,
.tabelle td {
  padding: var(--abstand-3) var(--abstand-4);
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
  text-align: left;
  vertical-align: middle;
  white-space: nowrap;
}

.tabelle thead th {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.tabelle tbody tr:last-child th,
.tabelle tbody tr:last-child td {
  border-bottom: 0;
}

.tabelle tbody tr:hover {
  background: var(--farbe-flaeche-hover);
}

.name {
  font-weight: var(--gewicht-halbfett);
}

.hilfe {
  margin-left: var(--abstand-2);
}

.passwort {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
}

.aktionen {
  display: flex;
  justify-content: flex-end;
  gap: var(--abstand-2);
}

.unsichtbar {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* ---------- Fenster ---------- */
.fenster {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.fenster > p {
  margin: 0;
}

.fenster > form {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.fenster > form > p {
  margin: 0;
}

/* Zahlen rechtsbündig, Ziffern gleich breit */
.zahl {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.zeile {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--abstand-4);
}

@media (max-width: 480px) {
  .zeile {
    grid-template-columns: 1fr;
  }
}

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--abstand-2);
}

.gross-passwort {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
}

.auswahl {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  max-height: 50vh;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.auswahl__punkt {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border-radius: var(--radius-klein);
  cursor: pointer;
}

.auswahl__punkt:hover {
  background: var(--farbe-flaeche-hover);
}

.auswahl__punkt input {
  width: var(--abstand-5);
  height: var(--abstand-5);
  accent-color: var(--farbe-akzent);
}
</style>
