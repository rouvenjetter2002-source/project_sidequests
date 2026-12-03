/*
  Bilder der Spielfiguren. Schlüssel = Figuren-Name aus den Schülerdaten (Feld «figur»).
  Eine neue Figur: Bild in diesen Ordner legen und hier eintragen.
  Gibt es kein Bild, zeigt die Startseite einen Platzhalter.
*/
import igelKarte from './glitch-karte.webp'

export const figurKarten: Record<string, string> = {
  igel: igelKarte,
}
