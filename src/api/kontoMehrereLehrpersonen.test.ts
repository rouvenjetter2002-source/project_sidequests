/* Ein Schülerkonto für mehrere Lehrpersonen: Antworten der Datenbank und Hinweise zu Sperren */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const rpc = vi.fn()
const invoke = vi.fn()
vi.mock('./supabase', () => ({ supabase: () => ({ rpc, functions: { invoke } }) }))
const { klasseBeitreten } = await import('./schuelerKonto')
const { hubSchuelerLoeschen, sperrenAnderswoTexte } = await import('./hubSchueler')

beforeEach(() => { rpc.mockReset(); invoke.mockReset() })

describe('Klasse beitreten', () => {
  it('schickt den bereinigten Code', async () => {
    rpc.mockResolvedValue({ data: 'gesendet', error: null })
    await klasseBeitreten(' m4t 9ke ')
    expect(rpc).toHaveBeenCalledWith('hub_kind_klasse_beitreten', { p_code: 'M4T9KE' })
  })
  it('fragt bei zu kurzem Code nicht nach', async () => {
    await expect(klasseBeitreten('M4')).rejects.toThrow('6 Zeichen')
    expect(rpc).not.toHaveBeenCalled()
  })
  it.each([['unbekannt', 'gibt es nicht'], ['dabei', 'schon in dieser Klasse'], ['wartet', 'schon angefragt'], ['zu_viele', '5 offene Anfragen']])('erklärt «%s»', async (antwort, text) => {
    rpc.mockResolvedValue({ data: antwort, error: null })
    await expect(klasseBeitreten('M4T9KE')).rejects.toThrow(text)
  })
})

describe('Löschen', () => {
  it('lässt das Konto stehen, wenn eine andere Lehrperson das Kind hat', async () => {
    rpc.mockResolvedValue({ data: true, error: null })
    await hubSchuelerLoeschen('k1')
    expect(invoke).not.toHaveBeenCalled()
  })
  it('löscht das Konto, wenn es sonst niemand hat', async () => {
    rpc.mockResolvedValue({ data: false, error: null })
    invoke.mockResolvedValue({ data: {}, error: null })
    await hubSchuelerLoeschen('k1')
    expect(invoke).toHaveBeenCalledWith('hub-schueler', { body: { aktion: 'loeschen', schuelerId: 'k1' } })
  })
  it('löscht nie, wenn die Prüfung nicht klappt', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'x' } })
    await expect(hubSchuelerLoeschen('k1')).rejects.toThrow()
    expect(invoke).not.toHaveBeenCalled()
  })
})

it('fasst Sperren anderer Lehrpersonen zusammen', () => {
  expect(sperrenAnderswoTexte([
    { schueler_id: 'a', bereich: 'sidequests', lehrperson: 'M. Keller' },
    { schueler_id: 'b', bereich: 'sidequests', lehrperson: 'M. Keller' },
    { schueler_id: 'a', bereich: 'lernen', lehrperson: 'M. Keller' },
  ])).toEqual(['Bei 2 Schülern hat M. Keller «Sidequests» gesperrt.', 'Bei 1 Schüler hat M. Keller «Lernen» gesperrt.'])
})
