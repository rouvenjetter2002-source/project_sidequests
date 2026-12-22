import {ref} from 'vue'
export const chatAktiv=ref(false)
export const chatFrage=ref('')

import { onBeforeUnmount, watch, type Ref, shallowRef } from 'vue'
export const chatOffen=ref(false)
export const chatGesperrt=ref(false)
export const chatBild=shallowRef<Promise<File|undefined>>()
export const chatZaehler=ref(0)
export function chatKontrolle(ansicht:Ref<string>) {
  watch(ansicht, a => { chatGesperrt.value=['kontrolle','kfragen','kfeedback'].includes(a) },{immediate:true,flush:'sync'})
  onBeforeUnmount(()=>{chatGesperrt.value=false})
}

// Nur den Lerninhalt kopieren. Keine Kopfzeile, fremden Ressourcen oder aktiven Elemente senden.
async function vorschau(el:HTMLElement):Promise<File|undefined>{
  const w=el.offsetWidth,h=el.offsetHeight
  if(!w||!h)return
  const kopie=el.cloneNode(true) as HTMLElement
  const ziele=[kopie,...kopie.querySelectorAll<HTMLElement>('*')]
  const bilder:Promise<void>[]=[]
  ;[el,...el.querySelectorAll<HTMLElement>('*')].forEach((quelle,i)=>{
    const ziel=ziele[i]!
    const stil=getComputedStyle(quelle)
    for(const attr of [...ziel.attributes]){
      if(/^on|^src|^href|^xlink|^style/i.test(attr.name))ziel.removeAttribute(attr.name)
    }
    for(const key of stil){
      const wert=stil.getPropertyValue(key)
      if(!wert.includes('url(')||wert.startsWith('url("#'))ziel.style.setProperty(key,wert)
    }
    ziel.style.animation='none'
    ziel.style.transition='none'
    if(quelle instanceof HTMLImageElement && quelle.currentSrc){
      const src=quelle.currentSrc
      if(new URL(src).origin===location.origin||src.startsWith('data:image/')){
        bilder.push(fetch(src).then(r=>r.blob()).then(blob=>new Promise<void>((ok,fail)=>{
          const reader=new FileReader()
          reader.onerror=fail
          reader.onload=()=>{ziel.setAttribute('src',String(reader.result));ok()}
          reader.readAsDataURL(blob)
        })))
      }
    }
  })
  kopie.querySelectorAll('script,iframe,object,embed,video,style,link').forEach(e=>e.remove())
  kopie.style.cssText+=';position:relative;inset:auto;margin:0;transform:none;zoom:1'
  await Promise.all(bilder)
  const xml=new XMLSerializer().serializeToString(kopie)
  const bild=new Image()
  bild.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`)
  await bild.decode()
  const canvas=document.createElement('canvas'), faktor=Math.min(1.4,1800/Math.max(w,h))
  canvas.width=w*faktor
  canvas.height=h*faktor
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='#192941'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(bild,0,0,canvas.width,canvas.height)
  const blob=await new Promise<Blob|null>(ok=>canvas.toBlob(ok,'image/png'))
  if(blob && blob.size<=5242880)return new File([blob],'Lernschritt.png',{type:blob.type})
}
export function fragen(titel:string,selector:string){
  if(!chatAktiv.value||chatGesperrt.value)return
  const el=document.querySelector<HTMLElement>(selector)
  chatBild.value=el?vorschau(el).catch(()=>undefined):undefined
  chatFrage.value=titel.slice(0,1500)
}
