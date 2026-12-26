/*
  Ein Blatt des Schlussprojekts ausfüllen: Alles wird kurz nach dem Tippen von selbst in der Datenbank gesichert.
  Solange etwas noch nicht gesichert ist, lädt die Seite nichts neu, und der Browser fragt vor dem Schliessen nach.
*/
import { computed, inject, onBeforeUnmount, onMounted, reactive, ref, watch, type InjectionKey, type Ref } from 'vue'
import { projektSpeichern, type MeinProjekt, type ProjektBlattArt } from '../api'

export const projektKey: InjectionKey<Ref<MeinProjekt>> = Symbol('schlussprojekt')
/** Zählt, wie oft gesichert wurde und was noch wartet, damit eine ältere Abfrage nichts Neueres überschreibt */
export const projektSicherung = reactive({ wartet: 0, anzahl: 0 })
const WARTEN_MS = 700
const NOCHMALS_MS = 5000

export function useProjekt(): Ref<MeinProjekt> {
  const p = inject(projektKey)
  if (!p) throw new Error('Schlussprojekt fehlt')
  return p
}

export function useProjektBlatt<T extends Record<string, unknown>>(art: ProjektBlattArt, vorgabe: T) {
  const projekt = useProjekt()
  const daten = reactive({ ...vorgabe, ...structuredClone(JSON.parse(JSON.stringify(projekt.value.blaetter[art]?.daten ?? {}))) }) as T
  const blatt = computed(() => projekt.value.blaetter[art])
  const status = ref<'' | 'wartet' | 'fertig' | 'fehler'>('')
  const fehler = ref('')
  let uhr: ReturnType<typeof setTimeout> | undefined
  let offen = false
  let laeuft: Promise<boolean> | null = null

  const kopie = () => JSON.parse(JSON.stringify(daten)) as Record<string, unknown>
  const merken = (inhalt: Record<string, unknown>, stand = blatt.value?.stand ?? 'entwurf') => {
    projekt.value.blaetter[art] = { rueckmeldung: '', kriterium: '', ...blatt.value, daten: inhalt, stand }
  }
  function melden(an: boolean) {
    if (offen === an) return
    offen = an
    projektSicherung.wartet += an ? 1 : -1
  }

  async function sichern(): Promise<boolean> {
    clearTimeout(uhr)
    if (laeuft) await laeuft
    if (!offen) return true
    const inhalt = kopie()
    laeuft = (async () => {
      try {
        await projektSpeichern(projekt.value.kurs.id, art, inhalt)
        projektSicherung.anzahl++
        if (JSON.stringify(inhalt) === JSON.stringify(kopie())) { melden(false); status.value = 'fertig' }
        fehler.value = ''
        return true
      } catch (e) {
        status.value = 'fehler'
        fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
        clearTimeout(uhr)
        uhr = setTimeout(sichern, NOCHMALS_MS)
        return false
      } finally {
        laeuft = null
      }
    })()
    return laeuft
  }

  watch(daten, () => {
    merken(kopie())
    melden(true)
    status.value = 'wartet'
    clearTimeout(uhr)
    uhr = setTimeout(sichern, WARTEN_MS)
  }, { deep: true })

  /** Sichern und einreichen in einem Schritt. true = eingereicht */
  async function einreichen(): Promise<boolean> {
    clearTimeout(uhr)
    if (laeuft) await laeuft
    clearTimeout(uhr)
    const inhalt = kopie()
    try {
      await projektSpeichern(projekt.value.kurs.id, art, inhalt, true)
      projektSicherung.anzahl++
      melden(false)
      merken(inhalt, 'eingereicht')
      return true
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
      return false
    }
  }

  const verborgen = () => { if (document.hidden) void sichern() }
  const verlassen = (e: BeforeUnloadEvent) => { if (offen) { void sichern(); e.preventDefault() } }
  onMounted(() => { document.addEventListener('visibilitychange', verborgen); window.addEventListener('beforeunload', verlassen) })
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', verborgen)
    window.removeEventListener('beforeunload', verlassen)
    void sichern().then((ok) => { if (!ok) return; clearTimeout(uhr); melden(false) })
  })
  const statusText = computed(() => ({ '': 'Alles wird automatisch gespeichert.', wartet: 'Wird gespeichert …', fertig: 'Gespeichert', fehler: fehler.value || 'Nicht gespeichert' })[status.value])
  return { daten, blatt, status, statusText, fehler, einreichen, projekt }
}
