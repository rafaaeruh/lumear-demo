import type {Story} from './story';
import type {Topic} from './personality';

// Only short-lived outcomes from committed official attempts. No answers or reports.
export class PracticeSignals {
 private version='';
 private task='';
 private until=0;
 private errors=0;
 private streak=0;
 clear(){this.version='';this.task='';this.errors=this.streak=this.until=0}
 observe(s:Story,id:string,task:string,correct:boolean,now=Date.now()){
  if(s.mode!=='follow'){this.clear();return}
  if(id!==this.version||now>this.until)this.clear();
  if(task!==this.task)this.errors=0;
  if(correct&&this.errors>=2)s.life.recovered=true;
  this.errors=correct?0:this.errors+1;
  this.streak=correct?this.streak+1:0;
  this.task=task;this.version=id;this.until=now+180000
 }
 read(id?:string,now=Date.now()){
  return id===this.version&&now<=this.until?{errors:this.errors,streak:this.streak}:{errors:0,streak:0}
 }
}
// Optional demonstrations use concrete actions, not quiz options or free text.
export const examples:Record<Topic,[string,string,string]> = {
 hardware:['Me mostra como uma ideia sua chega até a tela?','Traçar um risco com o mouse no desenho','Ah, eu consigo seguir seu gesto até a marca no papel de mentirinha.'],
 sistemas:['Se você estivesse desenhando e quisesse voltar ao texto, como me mostraria?','Mostrar a troca entre duas janelas','Agora vi! Mudou a janela na frente e o desenho continuou lá.'],
 ram:['Como você desenharia a diferença entre trabalhar e guardar?','Desenhar a bancada e o armário','Na bancada cabe o que estou usando. O armário guarda pro outro dia. Vou anotar a comparação.'],
 arquivos:['Como você me ajudaria a encontrar um desenho amanhã?','Desenhar o caminho da pasta até o arquivo','Consigo seguir essa trilha de nomes no meu caderno.'],
 planilhas:['Queria entender onde anotar medidas de uma parede. Me mostra no papel?','Desenhar uma coluna de medidas com a unidade','Agora eu sei o que aquela coluna mede, mesmo se voltar a ela outro dia.'],
 programacao:['Me mostra como você divide um serviço em passos?','Desenhar em ordem as etapas de levantar uma parede','Assim dá pra seguir a ordem com o dedo e ver onde falta uma etapa.']
};
