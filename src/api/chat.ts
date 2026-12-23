import { supabase } from './supabase'
import type { Aufgabe, KursFarbe } from './types'

/** Die Aufgabe, wie das Kind sie beim Fragen sah: dieselben Angaben wie bei «Aufgaben anschauen» */
export interface ChatAnsicht {
  aufgabe: Aufgabe; stand: Record<string, unknown>; hinweise: number
  fach: string; thema: string; farbe: KursFarbe; level: number
  /** Fenster des Kindes, damit Handy und Computer gleich aussehen wie bei ihm */
  breite: number; hoehe: number
}

export interface Kontakt {
  figur?:string; klasse:string; kurs:string; kind:string; name:string; zeit:string|null
  vorschau:string|null; neu:boolean; erledigt:boolean|null
  wartet?:boolean; online?:boolean; von_mir?:boolean|null; zu_aufgabe?:boolean; id?:number|null
  /** Art der Aufgabe (Thema, Level, Vorlage), zu der die offene Frage gehört */
  aufgabe_art?:string|null
}
export interface Nachricht {
  id:number; zeit:string; lehrer:boolean; inhalt:string; frage:string|null; datei:string|null; erledigt:boolean; ansicht?:ChatAnsicht|null
}
async function rpc<T>(name:string, args:Record<string,unknown> = {}):Promise<T> {
  const {data,error}=await supabase().rpc(name,args)
  if(error) throw new Error(error.message)
  return data
}
export const chatSchalter=(k:string,wert?:boolean)=>rpc<boolean>('chat_schalter',{k,wert})
export const chatListe=()=>rpc<Kontakt[]>('chat_liste')
export function chatDialog(c:Kontakt, extra:{nachricht?:string; aufgabe?:string; p_ansicht?:ChatAnsicht; anhang?:string; gesehen?:number; fertig?:boolean; vor?:number}={}) {
  return rpc<Nachricht[]>('chat_dialog',{k:c.klasse,s:c.kind,...extra})
}
const formate:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','application/pdf':'pdf'}
export async function chatUpload(c:Kontakt,f:File) {
  const typ=formate[f.type]
  if(!typ || f.size>5242880) throw new Error('Bitte ein Bild oder PDF bis 5 MB wählen.')
  const db=supabase()
  const id=(await db.auth.getUser()).data.user?.id
  if(!id) throw new Error('Bitte erneut anmelden.')
  const pfad=[id,c.klasse,c.kind,crypto.randomUUID()+'.'+typ].join('/')
  const {error}=await db.storage.from('chat-privat').upload(pfad,f)
  if(error) throw new Error('Hochladen fehlgeschlagen.')
  return pfad
}
export async function chatDatei(pfad:string) {
  const {data,error}=await supabase().storage.from('chat-privat').download(pfad)
  if(error) throw error
  return data
}
export async function chatDownload(pfad:string){
  const data=await chatDatei(pfad)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(data)
  a.download='Anhang.'+pfad.split('.').pop()
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
