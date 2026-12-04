import {FIRST_STONE} from './first-stone';
import {remainingFragments} from './fragments';
export type Mode='new'|'alone'|'follow'|'wait'|'disabled';
export type Position={region:string,x:number,y:number};
export const home:Position={region:'village',x:872,y:1282};
export function newEdy(){return {version:3,mode:'new' as Mode,accepted:false,introduced:false,waiting:{...home},stones:[] as string[],viewed:[] as string[],life:newLife()}}
export type Story=ReturnType<typeof newEdy>;
export function recordStone(s:Story,id:string){
 if(!s.accepted||s.mode!=='follow'||id!==FIRST_STONE||s.stones.includes(id))return false;
 s.stones.push(id);s.life.firstStone=id;s.life.fragmentsReserved=remainingFragments(s.life.fragmentsHeard);return true;
}
// Pages follow discovery order so travelling freely cannot reveal a later chapter first.
export const memories=['Dias de trabalho. Acho que minhas mãos se lembram antes de mim.'];
export const expressions=['neutro','preocupado','confuso','triste','envergonhado','esperancoso','aliviado','cansado','falando_suave','sorrindo','desespero_contido','respirando'];
export type Line=[number,string];
export const introduction:Line[]=[
 [1,'Ei... você consegue me ouvir?'],[4,'Desculpa incomodar. É que... eu preciso de ajuda.'],
 [2,'Acho meu corpo meio estranho aqui. Às vezes parece que eu vim de outro mundo.'],[3,'Sinto que me esqueci de alguém muito importante...'],
 [2,'Eu não consigo lembrar quem é. Não lembro do rosto, do nome...'],
 [10,'Mas tenho a impressão de que essa pessoa está sofrendo muito sem mim.'],[7,'E isso não sai da minha cabeça.'],
 [8,'Existe uma lenda sobre este mundo...'],[5,'Dizem que através do Grande Portal é possível atravessar este lugar.'],
 [1,'E talvez... se eu conseguir chegar até ele...'],[5,'...eu consiga me lembrar de quem é essa pessoa.'],
 [8,'Talvez essas lembranças apareçam aos poucos...'],[5,'...se a gente avançar e for coletando cada uma das pedras mágicas.'],
 [4,'Eu juro que tentei muito.'],[7,'Me esforcei muito para sair daqui...'],[4,'Mas eu não sou inteligente.'],
 [4,'Nunca me senti inteligente o suficiente.'],[3,'Tem coisas nesse mundo que eu simplesmente não consigo entender sozinho.'],
 [5,'Você poderia me ajudar?']];
export const thanks:Line[]=[[2,'Você faria isso por mim?'],[6,'Obrigado... de verdade.'],[8,'Prometo que vou tentar não atrapalhar.'],[9,'Quem sabe a gente consiga aprender alguma coisa juntos, né?']];
export const farewell:Line[]=[[0,'Ah... tudo bem. Eu entendo.'],[8,'Desculpa ter incomodado.'],[0,'Se mudar de ideia, acho que vou ficar por aqui mais um tempo.'],[9,'Boa sorte na sua aventura!']];
import {newLife} from './personality';
