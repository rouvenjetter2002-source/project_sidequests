import { describe, expect, it } from 'vitest'
import { klassenlisteLesen, namenListeLesen } from './hubSchueler'

describe('Klassenliste importieren', () => {
  it('Excel-CSV mit Titelzeile, auch mit vertauschten Spalten', () => {
    expect(klassenlisteLesen('\uFEFFVorname;Nachname\r\nJulian;Wenkler\r\n;\r\nMia;von Arx\r\n')).toBe('Wenkler, Julian\nvon Arx, Mia')
    expect(klassenlisteLesen('"Nachname","Vorname","Klasse"\n"Roth","Leon","5b"')).toBe('Roth, Leon')
  })
  it('Textdatei mit einem Namen pro Zeile bleibt, wie sie ist', () => {
    expect(klassenlisteLesen('Julian Wenkler\nBerger, Mia')).toBe('Julian Wenkler\nBerger, Mia')
    expect(namenListeLesen(klassenlisteLesen('Vorname;Nachname\nAnna Lena;Meier'))[0]).toMatchObject({ vorname: 'Anna Lena', initial: 'Mei', fehler: null })
  })
})
