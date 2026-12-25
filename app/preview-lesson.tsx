"use client";
import {useEffect,useState} from "react";

const stages=[
 {title:"Identifique a direção",body:"Acompanhe a sequência de topos e fundos. Fundos ascendentes indicam uma estrutura de alta; topos descendentes, uma estrutura de baixa.",end:6},
 {title:"Trace a linha de tendência",body:"Use dois pivôs confirmados como referência. A LTA acompanha fundos ascendentes e a LTB acompanha topos descendentes.",end:10},
 {title:"Avalie um novo teste",body:"Observe a reação do preço na região da linha. O toque sozinho não é um sinal de compra ou venda: contexto e estrutura importam.",end:13},
 {title:"Reconheça a invalidação",body:"Se o preço rompe a linha, reavalie a leitura. Um rompimento pode ser falso e, por si só, não confirma reversão.",end:16}
];
const up=[102,106,103,105,110,108,106,112,115,110,108,115,118,115,110,107];
export default function PreviewLesson(){
 const [stage,setStage]=useState(0),[down,setDown]=useState(false),[playing,setPlaying]=useState(false);
 useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>setStage(v=>Math.min(stages.length-1,v+1)),1350);return()=>window.clearInterval(timer)},[playing]);
 useEffect(()=>{if(stage===stages.length-1)setPlaying(false)},[stage]);
 const s=stages[stage],color=down?"#f67f8b":"#46d7a0",name=down?"LTB":"LTA";
 const data=up.map(n=>down?220-n:n),x=(i:number)=>31+i*29,y=(v:number)=>22+(120-v)*7,trend=(i:number)=>down?220-(101.5+i*.65):101.5+i*.65;
 return <section className="academy-preview" id="experimente"><div className="academy-shell">
 <div className="academy-section-heading"><div><div className="academy-kicker">AULA DEMONSTRATIVA</div><h2>Antes de entrar, experimente.</h2></div><p>Sem cadastro. Veja como transformamos a leitura de um gráfico em um exercício de aprendizagem.</p></div>
 <div className="academy-demo"><div className="academy-demo-chart"><div className="academy-demo-toolbar"><div><strong>Price Action</strong><small>Gráfico hipotético · não é cotação real</small></div><div role="group" aria-label="Cenário"><button onClick={()=>{setDown(false);setStage(0);setPlaying(false)}} aria-pressed={!down}>Alta · LTA</button><button onClick={()=>{setDown(true);setStage(0);setPlaying(false)}} aria-pressed={down}>Baixa · LTB</button></div></div>
 <svg viewBox="0 0 520 204" role="img" aria-label={"Exemplo hipotético de "+name}><rect width="520" height="204" rx="9" fill="#0a1220"/>
 {[100,105,110,115,120].map(v=><g key={v}><line x1="22" y1={y(v)} x2="499" y2={y(v)} stroke="#2d415c" strokeDasharray="4 5"/><text x="505" y={y(v)+4} textAnchor="end" fontSize="9" fill="#8295b0">{v}</text></g>)}
 {stage>0&&<line x1={x(2)} x2={x(s.end-1)} y1={y(trend(2))} y2={y(trend(s.end-1))} stroke="#e4bb70" strokeWidth="3" strokeDasharray="7 5"/>}
 {data.slice(0,s.end).map((v,i)=>{const prev=i?data[i-1]:v-(down?-1:1),c=v>=prev?"#46d7a0":"#f67f8b";return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(Math.max(v,prev)+.65)} y2={y(Math.min(v,prev)-.65)} stroke={c} strokeWidth="1.5"/><rect x={x(i)-5} y={Math.min(y(v),y(prev))} width="10" height={Math.max(2,Math.abs(y(v)-y(prev)))} fill={c} rx="1"/></g>})}
 {stage>0&&<text x={x(2)} y={y(trend(2))+(down?-11:15)} fill="#e4bb70" fontSize="12" fontWeight="bold">{name}</text>}
 {stage===3&&<text x={x(14)} y={y(data[14])+(down?-18:24)} textAnchor="end" fontSize="11" fill="#f4f8ff">Quebra: reavalie</text>}
 <text x="260" y="190" textAnchor="middle" fontSize="12" fill={color}>{down?"Estrutura de baixa":"Estrutura de alta"} · exemplo didático</text></svg>
 <div className="workshop-controls"><button onClick={()=>{if(playing)setPlaying(false);else{if(stage===stages.length-1)setStage(0);setPlaying(true)}}}>{playing?"Pausar":"▶ Animar"}</button></div><div className="academy-demo-progress" aria-label="Etapas da aula">{stages.map((v,i)=><button key={v.title} aria-label={"Etapa "+(i+1)+": "+v.title} aria-pressed={i===stage} onClick={()=>{setPlaying(false);setStage(i)}}>{i+1}</button>)}</div></div>
 <div className="academy-demo-copy"><p className="academy-demo-step">ETAPA {stage+1} DE {stages.length}</p><h3>{s.title}</h3><p>{s.body}</p><div className="academy-demo-buttons"><button type="button" disabled={stage===0} onClick={()=>{setPlaying(false);setStage(v=>Math.max(0,v-1))}}>Anterior</button><button type="button" onClick={()=>{setPlaying(false);setStage(v=>v===stages.length-1?0:v+1)}}>{stage===stages.length-1?"Recomeçar":"Próxima etapa"}</button></div><div className="academy-demo-cta"><strong>Continue sua formação</strong><p>As seis trilhas incluem aulas completas, exemplos, laboratórios e exercícios.</p><a className="academy-btn" href="/cadastro">Criar minha conta</a></div></div></div>
 </div></section>;
}
