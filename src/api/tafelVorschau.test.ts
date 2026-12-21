import { afterEach, expect, it, vi } from 'vitest'
import { ansichtVerbinden, echtesKindTrennen, geteilteTafelnFuerKind } from './echtesKind'

const { rpc, eq } = vi.hoisted(() => ({ rpc: vi.fn(), eq: vi.fn() }))
vi.mock('./supabase', () => ({
  supabase: () => ({ rpc, from: () => ({ select: () => ({ eq }) }) }),
}))

afterEach(() => {
  echtesKindTrennen()
  vi.resetAllMocks()
})

async function vorschau() {
  rpc.mockResolvedValueOnce({ data: {
    kind: { id: 'kind', vorname: 'Test', initial: 'A' }, stand: [], farben: [],
    ausgeblendet: [], beitraege: [], spielstand: { coins: 0, erklaerung_faktor: 1 },
  } })
  await ansichtVerbinden('kind')
}

it('lädt in der Vorschau sowohl Liste als auch Blatt über die Klassen des Schülers', async () => {
  await vorschau()
  eq.mockResolvedValue({ data: [{ klasse_id: 'mathe' }, { klasse_id: 'deutsch' }] })
  rpc.mockResolvedValue({ data: [] })
  await geteilteTafelnFuerKind()
  await geteilteTafelnFuerKind('blatt')
  expect(eq).toHaveBeenCalledWith('schueler_id', 'kind')
  for (const klasse of ['mathe', 'deutsch']) {
    for (const blatt of [null, 'blatt']) {
      expect(rpc).toHaveBeenCalledWith('tafel_nachlesen', { p_klasse: klasse, p_blatt: blatt })
    }
  }
})

it('zeigt ohne Klassenzuordnung keine Freigaben und nutzt nach der Vorschau wieder das Schülerkonto', async () => {
  await vorschau()
  eq.mockResolvedValue({ data: [] })
  expect(await geteilteTafelnFuerKind()).toEqual([])
  expect(rpc).toHaveBeenCalledTimes(1)
  echtesKindTrennen()
  rpc.mockResolvedValue({ data: [] })
  await geteilteTafelnFuerKind()
  expect(rpc).toHaveBeenLastCalledWith('tafel_nachlesen', { p_klasse: null, p_blatt: null })
})
