import {getDocument,GlobalWorkerOptions,TextLayer} from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?raw'
import {sheet,node,button} from './ui'
import {material} from './repo'
import type {Lesson} from './model'
GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([worker],{type:'text/javascript'}))
export async function loadPdf(blob:Blob){return getDocument({data:new Uint8Array(await blob.arrayBuffer()),useWasm:false,useSystemFonts:true,useWorkerFetch:false}).promise}
export function reader(l:Lesson,start:number,record:(page:number,confirmed:boolean)=>Promise<void>,after=()=>{}){
 let doc:Awaited<ReturnType<typeof loadPdf>>,num=start,requested=start,zoom=1,token=0,closed=false,presenting=true,fitWidth=false
 let resizeTimer:ReturnType<typeof setTimeout>,idleTimer:ReturnType<typeof setTimeout>
 const d=sheet(l.title,()=>{closed=true;token++;clearTimeout(resizeTimer);clearTimeout(idleTimer);observer.disconnect();void doc?.loadingTask.destroy();after()},'reader presentation')
 const toolbar=node('div','','tools'),status=node('span','Carregando material…'),scroll=node('div','','paper-scroll')
 const float=node('div','','reader-float')
 const prev=button('Anterior',()=>render(num-1)),forward=button('Próxima',()=>render(num+1))
 const confirm=button('Concluir consulta',async()=>{await record(num,true);d.close()})
 const presentationToggle=button('↙',()=>{presenting=!presenting;zoom=1;fitWidth=!presenting;syncMode();return render(requested)})
 presentationToggle.title='Voltar ao modo normal'
 const quietClose=button('×',()=>d.close())
 quietClose.title='Fechar leitura';quietClose.setAttribute('aria-label','Fechar leitura')
 float.append(presentationToggle,quietClose)
 const confirmWrap=node('div','','confirm-wrap');confirmWrap.append(confirm)
 const dock=node('div','','reader-dock')
 toolbar.append(prev,status,forward,button('− Zoom',()=>{zoom=Math.max(.45,zoom-.25);return render(requested)}),button('+ Zoom',()=>{zoom=Math.min(3,zoom+.25);return render(requested)}),button('Página inteira',()=>{zoom=1;fitWidth=false;return render(requested)}),button('Ajustar à largura',()=>{zoom=1;fitWidth=true;return render(requested)}))
 d.root.append(float)
 dock.append(toolbar,confirmWrap);d.body.append(scroll,dock);confirm.disabled=true;toolbar.hidden=true
 function syncMode(){
  d.root.classList.toggle('presentation',presenting)
  d.root.classList.toggle('normal',!presenting)
  presentationToggle.textContent=presenting?'↙':'↗'
  presentationToggle.title=presenting?'Voltar ao modo normal':'Mostrar material em tela inteira'
  presentationToggle.setAttribute('aria-label',presentationToggle.title);wake()
 }
 function wake(){
  clearTimeout(idleTimer);d.root.classList.remove('controls-idle')
  if(presenting)idleTimer=setTimeout(()=>{if(!closed)d.root.classList.add('controls-idle')},2500)
 }
 d.root.addEventListener('pointermove',wake);d.root.addEventListener('pointerdown',wake)
 const observer=new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(doc&&!closed)void render(requested).catch(showError)},100)})
 observer.observe(scroll)
 syncMode()
 async function render(page:number){if(!doc||closed)return;const seq=++token,n=Math.min(doc.numPages,Math.max(1,page));requested=n;confirm.disabled=true;prev.disabled=true;forward.disabled=true
 const pdfPage=await doc.getPage(n);if(seq!==token||closed)return
 const base=pdfPage.getViewport({scale:1}),padding=presenting?0:14,
 width=Math.max(1,scroll.clientWidth-padding-1),height=Math.max(1,scroll.clientHeight-padding-1),
 fit=fitWidth?width/base.width:Math.min(width/base.width,height/base.height),scale=Math.max(.05,Math.min(8,fit*zoom)),view=pdfPage.getViewport({scale}),wrap=node('div','','paper'),canvas=node('canvas'),layer=node('div','','textLayer')
 wrap.style.width=view.width+'px';wrap.style.height=view.height+'px';layer.style.setProperty('--total-scale-factor',String(scale));wrap.append(canvas,layer);scroll.replaceChildren(wrap);scroll.scrollTop=0;scroll.scrollLeft=0
 const density=Math.min(window.devicePixelRatio||1,2,Math.sqrt(16000000/(view.width*view.height)))
 canvas.width=Math.ceil(view.width*density);canvas.height=Math.ceil(view.height*density)
 await pdfPage.render({canvas,viewport:view,transform:[density,0,0,density,0,0]}).promise
 if(seq!==token||closed)return
 await new TextLayer({container:layer,textContentSource:pdfPage.streamTextContent(),viewport:view}).render()
 if(seq!==token||closed)return
 await record(n,false);if(seq!==token||closed)return;num=n;status.textContent='Página '+n+' de '+doc.numPages;prev.disabled=n<=1;forward.disabled=n>=doc.numPages;confirm.disabled=false
 }
 function showError(e:unknown){if(closed)return;toolbar.hidden=true;confirm.disabled=true;scroll.replaceChildren(node('p','Não foi possível abrir ou registrar a leitura deste PDF. '+(e instanceof Error?e.message:String(e))),button('Tentar novamente',open))}
 async function open(){toolbar.hidden=true;confirm.disabled=true;scroll.replaceChildren(node('p','Carregando material…'));try{const loaded=await loadPdf(await material(l.pdf));if(closed){await loaded.loadingTask.destroy();return}await doc?.loadingTask.destroy();doc=loaded;toolbar.hidden=false;await render(num)}catch(e){showError(e)}}
 d.root.onkeydown=e=>{wake();if(e.key==='ArrowRight'&&!forward.disabled){e.preventDefault();forward.click()}if(e.key==='ArrowLeft'&&!prev.disabled){e.preventDefault();prev.click()}}
 void open()
}

