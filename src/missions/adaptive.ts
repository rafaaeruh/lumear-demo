import {button,node,sheet} from './ui';
export const lumearReasons = [
 ['instruction','Não entendi o que era para fazer.'],
 ['concept','Não entendi o conteúdo.'],
 ['confusion','Confundi duas informações.'],
 ['control','Tive dificuldade com os controles.'],
 ['attention','Foi uma distração.'],
 ['unknown','Não sei dizer.']
] as const;
export type DifficultyReason=typeof lumearReasons[number][0]|'skip';
export type DifficultyReport={reason:DifficultyReason;time:number;scope?:'quiz-retrospective'};
type Trial={correct:boolean;time:number;difficulty?:DifficultyReport};
type HelpContent={type?:string;instructions?:string;context?:string;example?:string;hints?:string[];hint?:string;text?:string};
export function lumearSupport(reason:DifficultyReason,a:HelpContent){
 const hint=a.hints?.[0]||a.hint||'',example=a.example||'',instruction=a.instructions||a.text||'';
 const controls:Record<string,string>={choice:'Selecione uma alternativa e confirme.',investigation:'Selecione as pistas para examiná-las antes de escolher uma solução.',classification:'Selecione um objeto e depois sua categoria.',matching:'Selecione um elemento e depois sua correspondência.',ordering:'Selecione Subir ou Descer para reorganizar os passos; depois confirme.',simulation:'Selecione os objetos e botões da tela. Em campos de texto, confirme para abrir o teclado virtual.'};
 switch(reason){
 case 'instruction':return ['Vamos dividir a tarefa. Leia o objetivo, observe as opções e execute uma ação de cada vez.',instruction,hint].filter(Boolean).join(' ');
 case 'concept':return ['Vamos rever o conceito.',a.context||'',example||hint||'Você pode consultar o material da aula.'].filter(Boolean).join(' ');
 case 'confusion':return ['Compare as opções e procure uma diferença de cada vez.',hint||example||'Consulte o material e volte quando quiser.'].join(' ');
 case 'control':return ['Você pode usar o analógico para selecionar, confirmar para interagir e o D-pad para rolar. Se estiver usando teclado ou mouse, os botões também funcionam.',controls[a.type||'choice']||''].join(' ');
 case 'attention':return 'Experimente novamente, no seu ritmo. Não há penalidade.';
 case 'unknown':return hint||example||'Vamos começar pelo material da aula e tentar novamente.';
 default:return '';
 }
}
export function lumearReasonPrompt(save:(reason:DifficultyReason)=>Promise<void>){
 const d=sheet('Vamos descobrir juntos',()=>{},'station-practice');
 d.body.append(node('p','Tudo bem, Explorador! O que tornou essa tentativa difícil?'),node('p','Sua resposta é opcional e não altera o XP.','station-note'));
 let busy=false;
 for(const [key,label] of [...lumearReasons,['skip','Prefiro não responder agora.']] as const){const b=button(label,async()=>{if(busy)return;busy=true;try{await save(key);d.close()}finally{busy=false}});d.body.append(b)}
 return d;
}
export function lumearLastReason(attempts:Trial[]):DifficultyReason|undefined{return attempts.filter(t=>t.difficulty&&t.difficulty.reason!=='skip').at(-1)?.difficulty?.reason}
export function lumearRecordReason(attempts:Trial[],index:number,time:number,reason:DifficultyReason){const attempt=attempts[index];if(!attempt||attempt.correct||attempt.time!==time||attempt.difficulty)return false;attempt.difficulty={reason,time:Date.now()};return true}
/** Only two distinct previous activities with the same skill and reason justify a suggested aid. */
export function lumearSuggestedReason(a:{id:string;skills:string[]},others:{id:string;skills:string[];attempts:Trial[]}[]):DifficultyReason|undefined{
 const counts=new Map<DifficultyReason,number>();for(const other of others){if(other.id===a.id||!other.skills.some(s=>a.skills.includes(s)))continue;const r=lumearLastReason(other.attempts);if(r&&r!=='attention'&&r!=='unknown')counts.set(r,(counts.get(r)||0)+1)}
 return [...counts].filter(([,n])=>n>=2).sort((x,y)=>y[1]-x[1])[0]?.[0];
}
export function lumearDifficultyReport(versions:any[],progress:Record<string,any>){
 const rows:any[]=[];
 for(const v of versions){const p=progress[v.id];if(!p)continue;const add=(id:string,title:string,skills:string[],attempts:Trial[])=>{const errors=attempts.filter(t=>!t.correct);if(!errors.length)return;rows.push({lesson:v.title,version:v.number,activityId:id,title,skills,errors:errors.length,reported:errors.flatMap(t=>t.difficulty?[t.difficulty.reason]:[]),nextAttemptAfterReport:attempts.flatMap((t,i)=>t.difficulty&&t.difficulty.reason!=='skip'?[{reason:t.difficulty.reason,result:attempts[i+1]?attempts[i+1].correct?'correct':'incorrect':'not-attempted'}]:[])});};
 for(const a of v.blueprint?.lesson.activities??[])add(a.id,a.title,a.skills,p.activities?.[a.id]?.attempts??[]);
 for(const n of v.npcs??[])for(const q of n.questions??[])add(q.id,q.text,[q.skill].filter(Boolean),p.attempts?.[q.id]??[]);
 }return rows;
}
export function lumearOpenDifficultyReport(journal?:import('./evidence').EvidenceJournal){
 const d=sheet('Dificuldades de aprendizagem',()=>{},'studio'),rows=Object.values(journal?.records??{}),labels=Object.fromEntries(lumearReasons);
 d.body.append(node('p','Registros de erros armazenados neste navegador. Nenhum dado foi enviado. As respostas são autorrelatos, não diagnósticos.'));
 d.body.append(node('p',rows.length+' erro(s) · '+rows.filter(r=>r.difficulty.status==='reported').length+' motivo(s) informado(s)'));
 for(const r of rows.slice().reverse()){const item=node('section','','lesson-entry');item.append(node('h3',r.lesson.title+' · '+r.activity.title),node('p','Tentativa '+r.attempt.number+' · '+r.attempt.at),node('p','Motivo: '+(labels[r.difficulty.reason]??(r.difficulty.status==='skipped'?'Preferiu não responder':'Não informado'))),node('p','Competências: '+r.activity.skills.join(' · ')));const detail=node('details');detail.append(node('summary','Ver contexto do erro'),node('pre',JSON.stringify({activity:r.activity,attempt:r.attempt,nextAttempt:r.nextAttempt},null,2)));detail.style.overflowWrap='anywhere';detail.querySelector('pre')!.style.whiteSpace='pre-wrap';item.append(detail);d.body.append(item)}
 d.body.append(button('Exportar registros de erros (JSON)',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({schemaVersion:1,scope:'local',installationId:journal?.installationId??null,exportedAt:new Date().toISOString(),records:rows},null,2)],{type:'application/json'}));const a=node('a');a.href=url;a.download='Lumear_Registros_de_Erros.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));
}

/** Retrospective reports are optional and refer to the group, not a diagnosis of each attempt. */
export function lumearUnreported(attempts:Trial[]){return attempts.filter(t=>!t.correct&&!t.difficulty)}
export function lumearRecordQuizReason(attempts:Trial[],reason:DifficultyReason){
 const time=Date.now();for(const a of lumearUnreported(attempts))a.difficulty={reason,time,scope:'quiz-retrospective'};
}
export function lumearQuizReflection(parent:HTMLElement,groups:()=>{id:string;title:string;attempts:Trial[]}[],save:(id:string,reason:DifficultyReason)=>Promise<void>){
 const section=node('section','','station-note');
 function render(){const pending=groups().filter(g=>lumearUnreported(g.attempts).length);section.replaceChildren();if(!pending.length){section.remove();return}const g=pending[0];
 section.append(node('h3','Antes de continuar: uma pequena reflexão'),node('p',g.title),node('p','O que dificultou suas tentativas neste desafio?'),node('p','Opcional · sem efeito no XP.','station-eyebrow'));
 for(const [key,label] of [...lumearReasons,['skip','Prefiro não responder']] as const){const b=button(label,async()=>{for(const x of section.querySelectorAll('button'))x.disabled=true;try{await save(g.id,key);render()}catch(e){for(const x of section.querySelectorAll('button'))x.disabled=false;throw e}});section.append(b)}
 }
 if(groups().some(g=>lumearUnreported(g.attempts).length)){parent.append(section);render()}
}
