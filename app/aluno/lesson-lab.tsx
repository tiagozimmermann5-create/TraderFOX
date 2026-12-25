"use client";

import { PatternsLab, MultiTimeLab, ShipLab, SmartMoneyLab, StructureWorkshop } from "./market-workshop";
import { useEffect, useMemo, useState, type ReactNode } from "react";

type Candle = {o:number; h:number; l:number; c:number};
type Mode = "rsi" | "macd" | "williams";
type Scenario = "alta" | "baixa" | "lateral";
const GREEN="#40d9a3", RED="#ff8188", GOLD="#edc477", PURPLE="#baa8fa", MUTED="#c6d7eb", GRID="#263a52";
const f=(v:number,d=2)=>v.toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d});
const css = `
.gf-lab {border:1px solid #39635c;background:#101d21;border-radius:12px;padding:14px;margin:16px 0;color:#e9efec;overflow:hidden}
.gf-lab h4{margin:0 0 9px;font-size:17px;color:#a8f3d3}
.gf-lab p{font-size:14px;margin:8px 0;line-height:1.5}
.gf-lab .gf-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}
.gf-lab button{font:inherit;font-size:13px;font-weight:650;background:#1d3337;border:1px solid #49636a;color:#e9efec;border-radius:7px;padding:9px 12px;cursor:pointer;min-height:38px}
.gf-lab button[aria-pressed=true],.gf-lab button.primary{background:#245648;border-color:#40d9a3;color:#c6ffe9}
.gf-lab button:disabled{opacity:.45;cursor:default}.gf-lab button:focus-visible,.gf-lab input:focus-visible{outline:2px solid #edc477;outline-offset:2px}
.gf-lab input[type=range]{width:100%;accent-color:#40d9a3;margin:8px 0}
.gf-lab label{font-size:13px;color:#bac9cd}
.gf-lab svg{display:block;width:100%;height:auto;max-width:720px;margin:6px auto}
.gf-lab .gf-readout{display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:8px;margin:10px 0}
.gf-lab .gf-readout>div{background:#1a2e32;border-radius:8px;padding:10px;min-width:0}
.gf-lab .gf-readout span{display:block;color:#bac9cd;font-size:12px}.gf-lab .gf-readout strong{font-size:19px;font-variant-numeric:tabular-nums}
.gf-lab .gf-note{color:#bac9cd;font-size:12px}
.gf-lab .gf-heat{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;margin:10px 0}
.gf-lab .gf-heat button{border:1px solid #9cbcb050;min-height:82px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:4px;font-size:12px;overflow-wrap:anywhere}
.gf-lab .gf-heat b{font-size:16px;margin-top:4px}
.gf-lab .gf-calendar{display:grid;gap:8px}.gf-lab .gf-calendar button{text-align:left;display:flex;gap:12px;align-items:center}.gf-lab .gf-calendar button b{color:#edc477;font-size:20px;min-width:34px}.gf-lab .gf-calendar small{display:block;color:#bac9cd;margin-top:3px}
.gf-lab .gf-chain{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:12px 0}.gf-lab .gf-chain span{padding:8px;background:#1a3534;border:1px solid #3c625d;border-radius:8px;font-size:13px}
@media(max-width:480px){.gf-lab{padding:10px}.gf-lab .gf-heat button{font-size:10px;min-height:74px}.gf-lab .gf-heat b{font-size:13px}}
`;

function useReplay(total:number, initial:number) {
  const [step,setStep]=useState(initial);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    if(!playing)return;
    const id=window.setInterval(()=>setStep(s=>Math.min(total,s+1)),360);
    return ()=>window.clearInterval(id);
  },[playing,total]);
  useEffect(()=>{if(step>=total)setPlaying(false)},[step,total]);
  return {step,playing,setStep,setPlaying,play:()=>{if(step>=total)setStep(1);setPlaying(true)},reset:()=>{setPlaying(false);setStep(1)}};
}
function ReplayControls({r,total,label}:{r:ReturnType<typeof useReplay>;total:number;label:string}) {
  return <>
    <div className="gf-controls">
      <button type="button" className="primary" onClick={()=>r.play()} disabled={r.playing}>▶ Animar</button>
      <button type="button" onClick={()=>r.setPlaying(false)} disabled={!r.playing}>Pausar</button>
      <button type="button" onClick={()=>{r.setPlaying(false);r.setStep(Math.min(total,r.step+1))}} disabled={r.step>=total}>Avançar +1</button>
      <button type="button" onClick={r.reset}>↺ Reiniciar</button>
    </div>
    <label>{label} {r.step} de {total}<input type="range" min={1} max={total} value={r.step} aria-label={label} onChange={e=>{r.setPlaying(false);r.setStep(Number(e.target.value))}}/></label>
  </>;
}
export function ChartReplay({children}:{children:ReactNode}) {
  const r=useReplay(24,24);
  return <div className="gf-lab"><style>{css}</style>
    <h4>Exemplo visual em replay</h4>
    <div style={{clipPath:"inset(0 "+(100-r.step/24*100)+"% 0 0)",transition:"clip-path 260ms linear"}}>{children}</div>
    <ReplayControls r={r} total={24} label="Etapa da ilustração"/>
    <p className="gf-note">Reprodução progressiva do desenho didático; não são cotações de mercado.</p>
  </div>;
}

function makeCandles(s:Scenario):Candle[] {
  let prev=100;
  return Array.from({length:94},(_,i)=>{
    let d=Math.sin(i*1.13)*.58+Math.cos(i*.47)*.28;
    if(i<38)d+=Math.sin(i*.36)*.14;
    else if(s==="alta")d+=(i<59?.74:i<73?-.56:.68);
    else if(s==="baixa")d+=(i<59?-.74:i<73?.56:-.68);
    else d+=Math.sin(i*.53)*.78;
    const o=prev,c=o+d,h=Math.max(o,c)+.32+Math.abs(Math.sin(i*2))*.22,l=Math.min(o,c)-.32-Math.abs(Math.cos(i*1.6))*.19;
    prev=c;return {o,h,l,c};
  });
}
function ema(v:number[],p:number):number[] {
  const k=2/(p+1);let a=v[0];return v.map((x,i)=>{if(i)a=x*k+a*(1-k);return a});
}
function indicators(data:Candle[]) {
  const c=data.map(a=>a.c),e14=ema(c,14),e26=ema(c,26),macd=e14.map((a,i)=>a-e26[i]),signal=ema(macd,9);
  const rsi:(number|null)[]=Array(c.length).fill(null),wr:(number|null)[]=Array(c.length).fill(null);
  let g=0,l=0;
  for(let i=1;i<c.length;i++){
    const d=c[i]-c[i-1],gain=Math.max(0,d),loss=Math.max(0,-d);
    if(i<=14){g+=gain/14;l+=loss/14}else{g=(g*13+gain)/14;l=(l*13+loss)/14}
    if(i>=14)rsi[i]=g===0&&l===0?50:l===0?100:100-100/(1+g/l);
  }
  for(let i=13;i<c.length;i++){
    const win=data.slice(i-13,i+1),hi=Math.max(...win.map(a=>a.h)),lo=Math.min(...win.map(a=>a.l));
    wr[i]=hi===lo?null:-100*(hi-c[i])/(hi-lo);
  }
  return {rsi,wr,macd,signal,hist:macd.map((a,i)=>a-signal[i])};
}
function IndicatorLab({mode}:{mode:Mode}) {
  const [scenario,setScenario]=useState<Scenario>("alta");
  const data=useMemo(()=>makeCandles(scenario),[scenario]),ind=useMemo(()=>indicators(data),[data]);
  const start=38,total=data.length-start,r=useReplay(total,18);
  const visible=data.slice(start,start+r.step),price=visible[visible.length-1],idx=start+r.step-1;
  const all=data.slice(start),min=Math.min(...all.map(a=>a.l))-.8,max=Math.max(...all.map(a=>a.h))+.8;
  const x=(i:number)=>42+i*450/(total-1),yp=(v:number)=>16+(max-v)/(max-min)*145;
  const isMACD=mode==="macd",isRSI=mode==="rsi";
  const line=isMACD?ind.macd:isRSI?ind.rsi:ind.wr;
  const val=line[idx]??0,signal=ind.signal[idx],hist=ind.hist[idx];
  const mag=Math.max(0.6,...ind.macd.slice(start).map(Math.abs),...ind.signal.slice(start).map(Math.abs),...ind.hist.slice(start).map(Math.abs))*1.15;
  const ilow=isMACD?-mag:isRSI?0:-100,ihigh=isMACD?mag:isRSI?100:0;
  const yi=(v:number)=>198+(ihigh-v)/(ihigh-ilow)*98;
  const levels=isMACD?[0]:isRSI?[70,50,30]:[-20,-50,-80];
  const path=(a:(number|null)[])=>a.slice(start,start+r.step).map((v,i)=>v===null?"":x(i)+","+yi(v)).filter(Boolean).join(" ");
  const title=isMACD?"MACD (14, 26, 9)":isRSI?"RSI (14)":"Williams %R (14)";
  const note=isMACD?(hist>0?"MACD acima da linha de sinal: diferença positiva.":hist<0?"MACD abaixo da linha de sinal: diferença negativa.":"Linhas coincidentes."):isRSI?(val>=70?"RSI acima de 70: ganhos predominaram; não significa venda automática.":val<=30?"RSI abaixo de 30: perdas predominaram; não significa compra automática.":"RSI entre 30 e 70: compare a força com a estrutura."):
  (val>=-20?"Fechamento próximo das máximas dos últimos 14 candles.":val<=-80?"Fechamento próximo das mínimas dos últimos 14 candles.":"Fechamento dentro da amplitude recente.");
  return <section className="gf-lab"><style>{css}</style><h4>Laboratório de {title}</h4>
    <p>Escolha o cenário e acompanhe como o indicador reage ao fechamento de cada candle.</p>
    <div className="gf-controls">{(["alta","baixa","lateral"] as Scenario[]).map(s=><button type="button" key={s} aria-pressed={s===scenario} onClick={()=>{setScenario(s);r.reset()}}>{s==="lateral"?"Lateralização":s==="alta"?"Tendência de alta":"Tendência de baixa"}</button>)}</div>
    <svg viewBox="0 0 540 322" role="img" aria-label={"Candles sintéticos e "+title}>
      <rect width="540" height="322" rx="8" fill="#0b1523"/>
      {[0,1,2,3,4].map(j=>{const v=max-(max-min)*j/4;return <g key={j}><line x1="40" x2="497" y1={yp(v)} y2={yp(v)} stroke={GRID} strokeDasharray="4 4"/><text x="36" y={yp(v)+4} fill={MUTED} fontSize="10" textAnchor="end">{f(v,1)}</text></g>})}
      {visible.map((a,i)=>{const color=a.c>=a.o?GREEN:RED;return <g key={i}><line x1={x(i)} x2={x(i)} y1={yp(a.h)} y2={yp(a.l)} stroke={color} strokeWidth="1.3"/><rect x={x(i)-2.7} y={Math.min(yp(a.o),yp(a.c))} width="5.4" height={Math.max(1.5,Math.abs(yp(a.o)-yp(a.c)))} fill={color}/></g>})}
      <line x1="40" x2="497" y1="180" y2="180" stroke={GRID}/>
      <text x="43" y="193" fill={MUTED} fontSize="11">{title}</text>
      {levels.map(v=><g key={v}><line x1="40" x2="497" y1={yi(v)} y2={yi(v)} stroke={GOLD} opacity=".7" strokeDasharray="4 5"/><text x="500" y={yi(v)+4} fill={GOLD} fontSize="11">{v}</text></g>)}
      {isMACD&&ind.hist.slice(start,start+r.step).map((v,i)=><rect key={i} x={x(i)-2.5} y={Math.min(yi(0),yi(v))} width="5" height={Math.max(1,Math.abs(yi(0)-yi(v)))} fill={v>=0?"#3b9a77":"#b85864"}/>)}
      <polyline points={path(line)} fill="none" stroke={isRSI?PURPLE:GREEN} strokeWidth="2.4" strokeLinejoin="round"/>
      {isMACD&&<polyline points={path(ind.signal)} fill="none" stroke={GOLD} strokeWidth="2"/>}
      <line x1={x(r.step-1)} x2={x(r.step-1)} y1="15" y2="297" stroke="#e7e9e9" strokeDasharray="3 6" opacity=".45"/>
      <circle cx={x(r.step-1)} cy={yi(val)} r="3.8" fill={isRSI?PURPLE:GREEN}/>
      <text x="270" y="315" textAnchor="middle" fill={MUTED} fontSize="10">Cada candle fechado atualiza os cálculos →</text>
    </svg>
    <div className="gf-readout"><div><span>Fechamento simulado</span><strong>{f(price.c)}</strong></div><div><span>{title}</span><strong style={{color:isRSI?PURPLE:GREEN}}>{f(val)}</strong></div>{isMACD&&<><div><span>Sinal (EMA9)</span><strong style={{color:GOLD}}>{f(signal)}</strong></div><div><span>Histograma</span><strong>{f(hist)}</strong></div></>}</div>
    <ReplayControls r={r} total={total} label="Candle"/>
    <p role="status">{note}</p><p className="gf-note">Série sintética, com histórico de aquecimento. RSI usa suavização de Wilder; Williams usa máximas e mínimas de 14 candles; MACD usa EMAs e histograma calculado. Não representa cotação nem recomendação.</p>
  </section>;
}

const structures={
  alta:{points:[100,104,102,108,105,112,109,115,112,117],marks:[[1,"Topo"],[2,"Fundo"],[3,"HH"],[4,"HL"],[5,"HH"],[6,"HL"],[7,"HH"],[8,"HL"]] as [number,string][],note:"HH = máxima mais alta; HL = mínima mais alta. Correções preservam fundos ascendentes."},
  baixa:{points:[116,110,113,106,109,103,106,99,103,97],marks:[[1,"Fundo"],[2,"Topo"],[3,"LL"],[4,"LH"],[5,"LL"],[6,"LH"],[7,"LL"],[8,"LH"]] as [number,string][],note:"LL = mínima mais baixa; LH = máxima mais baixa. Repique não implica mudança de tendência."},
  lateral:{points:[103,110,103,108,101,110,102,109,102,106],marks:[[1,"Resistência"],[2,"Suporte"],[3,"Topo"],[4,"Fundo"],[5,"Resistência"],[6,"Suporte"]] as [number,string][],note:"Preço alterna em uma faixa. Rompimento pode falhar; acompanhe fechamento e contexto."}
};
function StructureLab(){
  const [s,setS]=useState<Scenario>("alta"),data=structures[s],r=useReplay(data.points.length,8);
  const x=(i:number)=>42+i*462/(data.points.length-1),y=(v:number)=>24+(119-v)/24*175;
  const coords=data.points.slice(0,r.step).map((v,i)=>x(i)+","+y(v)).join(" ");
  const candles=data.points.map((c,i)=>({c,o:i?data.points[i-1]:c-.4,h:Math.max(c,i?data.points[i-1]:c-.4)+.45,l:Math.min(c,i?data.points[i-1]:c-.4)-.45}));
  return <section className="gf-lab"><style>{css}</style><h4>Máximas e mínimas — desenhe a estrutura</h4>
    <div className="gf-controls">{(["alta","baixa","lateral"] as Scenario[]).map(a=><button type="button" key={a} aria-pressed={s===a} onClick={()=>{setS(a);r.reset()}}>{a==="alta"?"Alta":a==="baixa"?"Baixa":"Lateral"}</button>)}</div>
    <svg viewBox="0 0 540 228" role="img" aria-label="Sequência de máximas e mínimas">
      <rect width="540" height="228" rx="8" fill="#0b1523"/>{[100,105,110,115].map(v=><line key={v} x1="42" x2="505" y1={y(v)} y2={y(v)} stroke={GRID} strokeDasharray="4 5"/>)}
      {s==="lateral"&&[102,110].map(v=><line key={v} x1="42" x2="505" y1={y(v)} y2={y(v)} stroke={GOLD} strokeDasharray="5 4"/>)}
      {candles.slice(0,r.step).map((a,i)=>{const color=a.c>=a.o?GREEN:RED;return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(a.h)} y2={y(a.l)} stroke={color} strokeWidth="1.6"/><rect x={x(i)-7} y={Math.min(y(a.o),y(a.c))} width="14" height={Math.max(2,Math.abs(y(a.o)-y(a.c)))} fill={color}/></g>})}
      <polyline points={coords} fill="none" stroke={GOLD} strokeWidth="1.5" strokeDasharray="4 3" strokeLinejoin="round"/>
      {data.marks.filter(([i])=>i<r.step).map(([i,label])=><g key={i}><circle cx={x(i)} cy={y(data.points[i])} r="4.5" fill="#f0f1e9"/><text x={x(i)} y={y(data.points[i])+(i%2===1?-12:17)} fontSize="10.5" fontWeight="bold" textAnchor="middle" fill="#f0f1e9">{label}</text></g>)}
      <text x="270" y="219" textAnchor="middle" fill={MUTED} fontSize="11">Tempo e confirmação dos extremos →</text>
    </svg><ReplayControls r={r} total={data.points.length} label="Ponto da estrutura"/><p>{data.note}</p><p className="gf-note">Desenho hipotético. Um topo ou fundo só se confirma após movimento posterior.</p></section>;
}

const macroCases=[
  {name:"Inflação acima do esperado",actual:"CPI 0,5% · consenso 0,2%",moves:[1.0,-1.6,-1.1,3.2],yield:0.18,logic:["Inflação surpreende","Expectativa de juros sobe","Dólar pode fortalecer","Ouro pode sofrer pressão"],note:"Se juros reais subirem, ouro sem rendimento pode perder atratividade. A inflação também pode elevar a demanda por proteção; a reação não é garantida."},
  {name:"Emprego perde força",actual:"Payroll +80 mil · consenso +150 mil",moves:[-.7,1.2,.7,-1.5],yield:-.12,logic:["Emprego abaixo do consenso","Mercado projeta cortes","Dólar pode enfraquecer","Ouro pode ganhar apoio"],note:"Uma surpresa negativa pode reduzir a expectativa de juros, mas medo de recessão também pode elevar o VIX e derrubar ações."},
  {name:"Choque de aversão a risco",actual:"Notícia geopolítica hipotética",moves:[.8,1.4,-2.0,9.4],yield:-.09,logic:["Busca por proteção","Ações sob pressão","VIX pode subir","Ouro e dólar podem subir juntos"],note:"Correlação não é uma regra fixa. Em crise, investidores podem procurar dólar e ouro simultaneamente; liquidações podem ainda causar queda do ouro."},
  {name:"Fed mais brando",actual:"Juros mantidos, discurso mais dovish",moves:[-.8,1.1,1.3,-2.7],yield:-.14,logic:["Comunicação do Fed","Projeção de juros cai","Dólar pode cair","Ouro e ações podem subir"],note:"Mesmo sem alterar a taxa, comunicado e entrevista podem mudar todo o preço esperado. Ações podem reagir de outra forma se houver medo de recessão."}
];
function MacroLab(){
  const [s,setS]=useState(0),r=useReplay(13,7),c=macroCases[s],progress=(r.step-1)/12;
  const names=["Dólar","Ouro","S&P 500","VIX"],colors=[PURPLE,GOLD,GREEN,RED];
  const factor=(i:number)=>i<=3?0:Math.min(1,(i-3)/9)+(i===4?.16:i===6?-.10:0);
  const y=(v:number)=>104-v*8.6,x=(i:number)=>47+i*445/12;
  return <section className="gf-lab"><style>{css}</style><h4>Simulador macro — reação dos mercados</h4>
    <div className="gf-controls">{macroCases.map((a,i)=><button type="button" key={a.name} aria-pressed={s===i} onClick={()=>{setS(i);r.reset()}}>{a.name}</button>)}</div>
    <p><strong>Notícia hipotética:</strong> {c.actual}</p>
    <div className="gf-chain">{c.logic.map((a,i)=><span key={a}>{i+1}. {a}</span>)}</div>
    <svg viewBox="0 0 540 213" role="img" aria-label="Reação hipotética relativa de dólar, ouro, ações e volatilidade">
      <rect width="540" height="213" rx="8" fill="#0b1523"/>
      {[-10,-5,0,5,10].map(v=><g key={v}><line x1="45" x2="498" y1={y(v)} y2={y(v)} stroke={GRID} strokeDasharray="4 4"/><text x="38" y={y(v)+3} fill={MUTED} fontSize="9" textAnchor="end">{v}%</text></g>)}
      <line x1={x(3)} x2={x(3)} y1="15" y2="190" stroke={GOLD} strokeDasharray="4 4"/><text x={x(3)} y="12" fill={GOLD} fontSize="10" textAnchor="middle">Notícia</text>
      {c.moves.map((v,i)=><polyline key={i} points={Array.from({length:r.step},(_,j)=>x(j)+","+y(v*factor(j))).join(" ")} stroke={colors[i]} strokeWidth="2.5" fill="none"/>)}
      <text x="270" y="207" fill={MUTED} fontSize="10" textAnchor="middle">Antes → divulgação → reação hipotética</text>
    </svg>
    <div className="gf-readout">{names.map((n,i)=><div key={n}><span>{n}</span><strong style={{color:colors[i]}}>{f(c.moves[i]*factor(r.step-1),1)}%</strong></div>)}<div><span>Juro real (variação)</span><strong>{f(c.yield*Math.max(0,(progress-.25)/.75),2)} p.p.</strong></div></div>
    <ReplayControls r={r} total={13} label="Etapa da notícia"/><p>{c.note}</p><p className="gf-note">Exemplos arbitrários e simplificados, não previsões, retornos observados ou sinais. Variação do VIX em %, não pontos de índice.</p>
  </section>;
}

const sectors=[{name:"Tecnologia",weight:35,items:"Software, chips e hardware",up:1.4,down:-2.2},{name:"Consumo",weight:15,items:"Varejo e consumo discricionário",up:.5,down:-1.1},{name:"Financeiro",weight:20,items:"Bancos, seguros",up:.7,down:-.9},{name:"Saúde",weight:15,items:"Farmacêuticas e hospitais",up:-.2,down:.2},{name:"Energia e outros",weight:15,items:"Petróleo, gás e demais setores",up:-.2,down:.6}];
const companies=[{name:"Chips A",weight:20,items:"Tecnologia — empresa fictícia de semicondutores",up:2,down:-3},{name:"Software B",weight:15,items:"Tecnologia — empresa fictícia de software",up:.8,down:-1.4},{name:"Banco C",weight:15,items:"Financeiro — banco fictício",up:.7,down:-.9},{name:"Varejo D",weight:15,items:"Consumo — varejista fictício",up:.5,down:-1.1},{name:"Saúde E",weight:15,items:"Saúde — empresa fictícia",up:-.2,down:.2},{name:"Energia F",weight:10,items:"Energia — empresa fictícia",up:-.4,down:.8},{name:"Outras",weight:10,items:"Demais empresas fictícias",up:.2,down:.1}];
function Heatmap(){
  const [risk,setRisk]=useState(false),[picked,pick]=useState(0),[view,setView]=useState<"empresas"|"setores">("empresas");
  const blocks=view==="empresas"?companies:sectors;
  const returns=blocks.map(a=>risk?a.down:a.up),weighted=blocks.reduce((sum,a,i)=>sum+a.weight/100*returns[i],0),s=blocks[picked];
  return <section className="gf-lab"><style>{css}</style><h4>Mapa de calor de empresas e setores</h4>
    <div className="gf-controls"><button type="button" aria-pressed={view==="empresas"} onClick={()=>{setView("empresas");pick(0)}}>Empresas</button><button type="button" aria-pressed={view==="setores"} onClick={()=>{setView("setores");pick(0)}}>Setores</button></div><div className="gf-controls"><button type="button" aria-pressed={!risk} onClick={()=>setRisk(false)}>Apetite por risco</button><button type="button" aria-pressed={risk} onClick={()=>setRisk(true)}>Aversão a risco</button></div><p>Clique em uma empresa ou setor. O tamanho representa peso ilustrativo; a cor, retorno positivo ou negativo.</p>
    <div className="gf-heat">{blocks.map((a,i)=><button type="button" key={a.name} aria-pressed={i===picked} onClick={()=>pick(i)} style={{gridColumn:"span "+Math.max(2,Math.round(a.weight/5)),background:returns[i]>=0?"#19513e":"#702e39"}}>{a.name}<b>{returns[i]>0?"+":""}{f(returns[i],1)}%</b><small>Peso {a.weight}%</small></button>)}</div>
    <div className="gf-readout"><div><span>Índice simulado</span><strong style={{color:weighted>=0?GREEN:RED}}>{f(weighted,2)}%</strong></div><div><span>{s.name}: contribuição</span><strong>{f(s.weight/100*returns[picked],2)} p.p.</strong></div></div><p>{s.items}. Peso de {s.weight}% × retorno de {f(returns[picked],1)}% = {f(s.weight/100*returns[picked],2)} ponto percentual de contribuição.</p>
    <p className="gf-note">Pesos e retornos inteiramente fictícios; mapa pedagógico com empresas fictícias e setores, não composição atual do S&P 500. O mapa revela movimentos e não causa automaticamente alta ou baixa do ouro/dólar.</p>
  </section>;
}
const dates=[
  ["05","JOLTS","12h00","Vagas abertas e rotatividade indicam a demanda por trabalhadores.","https://www.bls.gov/schedule/2027/01_sched_list.htm"],
  ["08","NFP / Payroll","10h30","Vagas não agrícolas, desemprego, salários e revisões: compare com o consenso.","https://www.bls.gov/schedule/2027/01_sched_list.htm"],
  ["13","CPI","10h30","Inflação ao consumidor; observe o núcleo e a diferença entre mês e ano.","https://www.bls.gov/schedule/2027/01_sched_list.htm"],
  ["14","PPI","10h30","Preços ao produtor; pressões de custos podem ou não chegar ao consumidor.","https://www.bls.gov/schedule/2027/01_sched_list.htm"],
  ["27","FOMC","16h00 / 16h30","Decisão e coletiva de imprensa; a reunião está prevista para 26–27 de janeiro.","https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"],
  ["28","PIB + PCE","10h30","Estimativa inicial do PIB do 4º trimestre de 2026 e renda/gastos/PCE de dezembro.","https://www.bea.gov/news/schedule/next-year"]
];
function CalendarLab(){
  const [picked,setPicked]=useState(1);
  return <section className="gf-lab"><style>{css}</style><h4>Janeiro de 2027 — calendário econômico dos EUA</h4><p>Horário de Brasília (UTC−3). Clique na divulgação para aprender por que ela importa.</p>
  <div className="gf-calendar">{dates.map((a,i)=><button type="button" key={a[0]} aria-pressed={i===picked} onClick={()=>setPicked(i)}><b>{a[0]}</b><span>{a[1]}<small>Janeiro · {a[2]}</small></span></button>)}</div><p><strong>{dates[picked][1]}</strong> — {dates[picked][3]}</p><p><a href={dates[picked][4]} target="_blank" rel="noopener noreferrer" style={{color:"#a8f3d3"}}>Consultar calendário oficial</a></p><p className="gf-note">Agenda consultada em 24/12/2026; está sujeita a alterações. A imagem de referência estava em WIB (UTC+7), por isso a decisão do Fed aparece no dia seguinte naquele fuso. Confira data, hora e fonte antes de usar.</p></section>;
}


const econFlows:Record<string,{title:string;steps:[string,string][];sources:[string,string][]}>={
"gf-v2-06-14":{title:"Como o Fed transmite uma decisão",steps:[["FOMC","O comitê decide a política e comunica seu raciocínio."],["Expectativas","Mercado altera a trajetória projetada das taxas."],["Condições financeiras","Juros de títulos, dólar, crédito e ações reagem."],["Economia real","Consumo, emprego, investimento e inflação respondem com defasagem."]],sources:[["Federal Reserve — FOMC","https://www.federalreserve.gov/monetarypolicy/fomc.htm"],["Fed — transmissão","https://www.federalreserve.gov/faqs/money_12856.htm"]]},
"gf-v2-06-15":{title:"Da compra de títulos à moeda e aos juros",steps:[["Banco central compra títulos","O ativo do banco central aumenta."],["Crédito de reservas","O banco comercial recebe reservas; o título é trocado por ativo líquido."],["Condições de crédito","QE pode reduzir rendimentos de longo prazo; efeitos dependem da economia."],["Demanda e preços","Se a demanda supera a oferta, inflação pode subir. Em recessão, pode não subir."]],sources:[["Fed — oferta monetária","https://www.federalreserve.gov/faqs/money_12845.htm"],["Fed — balanço e QE","https://www.federalreserve.gov/faqs/money_12852.htm"]]},
"gf-v2-06-16":{title:"PIB e juros: duas rotas possíveis",steps:[["PIB cresce","Verifique se o crescimento vem de produtividade ou de forte demanda."],["Produção acima da capacidade","Pressão de demanda pode elevar a inflação."],["Inflação persistente","Banco central pode apertar a política monetária."],["Crédito e consumo","Juros maiores podem desacelerar a atividade, com defasagem."]],sources:[["Banco Central — transmissão monetária","https://www.bcb.gov.br/controleinflacao/transmissaopoliticamonetaria"],["Fed — emprego e inflação","https://www.federalreserve.gov/faqs/money_12856.htm"]]},
"gf-v2-06-17":{title:"Choque de commodities: exportador x importador",steps:[["Commodity encarece","Preço em dólares sobe por choque de oferta ou demanda."],["Exportador","Receita nominal pode crescer; volume produzido determina contribuição real."],["Importador","Custo de energia ou matéria-prima pode subir."],["Mercado de juros","Inflação, renda, câmbio e atividade mudam; juros não reagem de forma automática."]],sources:[["OMC — comércio mundial","https://www.wto.org/english/thewto_e/whatis_e/whatis_e.htm"],["Banco Central — política monetária","https://www.bcb.gov.br/controleinflacao/transmissaopoliticamonetaria"]]},
"gf-v2-06-18":{title:"Clique na instituição e veja sua função",steps:[["OMC","Regras multilaterais de comércio e controvérsias comerciais."],["BRICS","Fórum de articulação internacional e cooperação."],["Mercosul","Integração regional, regras de origem e comércio."],["ONU","Paz, direitos humanos, cooperação e direito internacional."],["FMI","Estabilidade macrofinanceira e assistência a países."],["Banco Mundial","Financiamento de desenvolvimento e infraestrutura."]],sources:[["OMC","https://www.wto.org/english/thewto_e/whatis_e/whatis_e.htm"],["BRICS","https://brics.br/pt-br/sobre-o-brics"],["Mercosul","https://www.mercosur.int/pt-br/sobre-o-mercosul/objetivos-e-funcionamento"],["ONU","https://www.un.org/our-work"]]},
"gf-v2-06-19":{title:"O que sustenta a confiança em uma moeda?",steps:[["Estabilidade dos preços","Inflação baixa e previsível ajuda a preservar poder de compra."],["Instituições","Regra jurídica, banco central e compromissos fiscais críveis."],["Economia","Produção, produtividade, comércio e contas externas importam."],["Mercados e confiança","Liquidez e uso internacional facilitam pagamentos e atração de fluxos."]],sources:[["BCB — política monetária","https://www.bcb.gov.br/controleinflacao/indexcontroleinflacao"]]},
"gf-v2-06-21":{title:"Qual órgão supervisiona o quê?",steps:[["CVM","Mercado de valores mobiliários, registro e proteção do investidor."],["Banco Central","Política monetária, instituições financeiras e câmbio nas suas competências."],["CMN","Diretrizes gerais do sistema monetário e financeiro."],["Receita Federal","Tributação e obrigações fiscais federais."],["Antes de oferecer serviços","Consulte as autorizações exigidas para a atividade real; curso não autoriza gestão de terceiros."]],sources:[["CVM — competência","https://www.gov.br/cvm/pt-br/acesso-a-informacao-cvm/institucional/competencia"],["CVM — alerta Forex/CFD","https://www.gov.br/cvm/pt-br/assuntos/noticias/2024/cvm-lanca-versao-atualizada-da-cartilha-sobre-cfd-forex-durante-a-semana-mundial-do-investidor-2024/"],["Resolução CVM 21","https://www.gov.br/cvm/pt-br/Treinamento/legislacao/resolucoes/resolucoes/resolucao-cvm-21"]]},
"gf-v2-08-07":{title:"Scalping e janela de notícias não são a mesma coisa",steps:[["Duração","RZR define scalping com referência a 3 minutos; confira a regra do seu plano."],["Participação no lucro","Artigo geral RZR limita a 30% os lucros vindos de trades abaixo de 3 minutos."],["Notícias","Enhanced e EnhancedX Funded têm restrição de abertura/fechamento de ±3 minutos em notícias de alto impacto."],["FTMO","Scalping é aceito em 2-Step em geral; práticas proibidas e condições do contrato continuam."]],sources:[["RZR — Scalping","https://help.rzrfunded.com/pt-BR/support/solutions/articles/158000470708-scalping"],["FTMO — práticas proibidas","https://ftmo.com/en/forbidden-trading-practices/"]]}
};
function SourceLinks({sources}:{sources:[string,string][]}) {
 return <div className="gf-note" style={{display:"flex",gap:10,flexWrap:"wrap"}}>{sources.map(([name,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer" style={{color:"#a8f3d3",textDecoration:"underline"}}>{name} ↗</a>)}</div>;
}
function FlowLab({id}:{id:string}) {
 const d=econFlows[id],r=useReplay(d.steps.length,1);
 return <section className="gf-lab"><style>{css}</style><h4>{d.title}</h4>
 <div className="gf-chain">{d.steps.map(([title],i)=><button key={title} type="button" aria-pressed={r.step===i+1} onClick={()=>{r.setPlaying(false);r.setStep(i+1)}} style={{opacity:i<r.step?1:.65}}>{i+1}. {title}</button>)}</div>
 <div className="gf-readout"><div><span>Etapa {r.step} / {d.steps.length}</span><strong style={{fontSize:16,color:GREEN}}>{d.steps[r.step-1][0]}</strong><p>{d.steps[r.step-1][1]}</p></div></div>
 <ReplayControls r={r} total={d.steps.length} label="Etapa"/><SourceLinks sources={d.sources}/></section>;
}
function CarryLab(){
 const [dest,setDest]=useState(10),[fund,setFund]=useState(2),[fx,setFx]=useState(-12);
 const received=100*(1+dest/100)*(1+fx/100),owed=100*(1+fund/100),result=received-owed;
 return <section className="gf-lab"><style>{css}</style><h4>Carry trade — simule o efeito do câmbio</h4>
 <p>100 unidades de moeda A financiadas por um ano e aplicadas em moeda B. Ajuste os juros e o câmbio final.</p>
 <label>Juro da moeda de destino: {dest}%<input type="range" min={0} max={25} value={dest} onChange={e=>setDest(Number(e.target.value))}/></label>
 <label>Custo de financiamento da moeda A: {fund}%<input type="range" min={0} max={15} value={fund} onChange={e=>setFund(Number(e.target.value))}/></label>
 <label>Valorização / desvalorização de B em A: {fx}%<input type="range" min={-30} max={30} value={fx} onChange={e=>setFx(Number(e.target.value))}/></label>
 <div className="gf-readout"><div><span>Valor convertido de volta</span><strong>{f(received)}</strong></div><div><span>Dívida a quitar</span><strong>{f(owed)}</strong></div><div><span>Resultado em A</span><strong style={{color:result>=0?GREEN:RED}}>{f(result)}</strong></div></div>
 <svg viewBox="0 0 540 120" role="img" aria-label="Valor recebido comparado à dívida"><rect width="540" height="120" rx="8" fill="#0b1523"/>
 <text x="10" y="36" fill={MUTED} fontSize="12">Recebido</text><rect x="90" y="19" width={received*2.4} height="23" rx="3" fill={GREEN}/><text x={95+received*2.4} y="36" fontSize="12" fill="#e9efec">{f(received)}</text>
 <text x="10" y="80" fill={MUTED} fontSize="12">Dívida</text><rect x="90" y="63" width={owed*2.4} height="23" rx="3" fill={GOLD}/><text x={95+owed*2.4} y="80" fontSize="12" fill="#e9efec">{f(owed)}</text></svg>
 <p>{result<0?"Nesse cenário, a perda cambial e os juros do financiamento superam os ganhos.":"Nesse cenário, o retorno convertido supera o custo de financiamento."}</p><p className="gf-note">Exemplo sem impostos, spreads, proteção cambial ou outros custos. Não é sugestão de investimento.</p><SourceLinks sources={[["BIS — carry trades e câmbio","https://www.bis.org/publications/bulletin-124-monetary-policy-transmission-exchange-rates-role-currency-carry-trades"],["BCB — câmbio e juros","https://www.bcb.gov.br/controleinflacao/transmissaopoliticamonetaria"]]}/></section>;
}
type Firm="enhanced"|"enhancedx"|"ftmo";
function PropRiskLab({initialFirm}:{initialFirm:Firm}){
 const [firm,setFirm]=useState<Firm>(initialFirm),[funded,setFunded]=useState(true),[size,setSize]=useState(50000),[mid,setMid]=useState(0),[midFloat,setMidFloat]=useState(0),[current,setCurrent]=useState(0),[floating,setFloating]=useState(3.2),[afterPayout,setAfterPayout]=useState(false);
 const ftmo=firm==="ftmo",x=firm==="enhancedx",daily=x ? .04 : .05,total=x ? .08 : .10,bal0=size*(1+mid/100),eq0=bal0+size*midFloat/100;
 const dayFloor=ftmo?bal0-size*daily:Math.max(bal0,eq0)*(1-daily),totalFloor=firm==="enhanced"&&funded&&afterPayout?size:size*(1-total);
 const bal=size*(1+current/100),openLoss=size*floating/100,eq=bal-openLoss,exposure=!ftmo&&funded?size*.03:null;
 const dayBroken=eq<dayFloor,totalBroken=eq<totalFloor,floatBroken=exposure!==null&&openLoss>exposure;
 return <section className="gf-lab"><style>{css}</style><h4>Calculadora didática — drawdown e flutuante</h4>
 <div className="gf-controls">{(["enhanced","enhancedx","ftmo"] as Firm[]).map(a=><button key={a} type="button" aria-pressed={firm===a} onClick={()=>{setFirm(a);setAfterPayout(false)}}>{a==="enhanced"?"RZR Enhanced":a==="enhancedx"?"RZR EnhancedX":"FTMO 2-Step"}</button>)}</div>
 <div className="gf-controls"><button type="button" aria-pressed={!funded} onClick={()=>{setFunded(false);setAfterPayout(false)}}>Challenge</button><button type="button" aria-pressed={funded} onClick={()=>setFunded(true)}>Funded</button>{firm==="enhanced"&&funded&&<button type="button" aria-pressed={afterPayout} onClick={()=>setAfterPayout(!afterPayout)}>Após 1º saque</button>}</div>
 <div className="gf-controls">{[10000,25000,50000,100000].map(a=><button key={a} type="button" aria-pressed={size===a} onClick={()=>setSize(a)}>US$ {f(a,0)}</button>)}</div>
 <label>Saldo na virada do dia (% acima/abaixo do inicial): {f(mid,1)}%<input type="range" min={-5} max={10} step={.5} value={mid} onChange={e=>setMid(Number(e.target.value))}/></label>
 {!ftmo&&<label>P/L aberto na virada (% do inicial): {f(midFloat,1)}%<input type="range" min={-5} max={6} step={.5} value={midFloat} onChange={e=>setMidFloat(Number(e.target.value))}/></label>}
 <label>Saldo atual (% acima/abaixo do inicial): {f(current,1)}%<input type="range" min={-8} max={10} step={.5} value={current} onChange={e=>setCurrent(Number(e.target.value))}/></label>
 <label>Perda flutuante combinada (% do inicial): {f(floating,1)}%<input type="range" min={0} max={10} step={.1} value={floating} onChange={e=>setFloating(Number(e.target.value))}/></label>
 <div className="gf-readout"><div><span>Equity simulada</span><strong>US$ {f(eq,0)}</strong></div><div><span>Piso diário</span><strong style={{color:dayBroken?RED:GREEN}}>US$ {f(dayFloor,0)}</strong><span>{dayBroken?"Limite excedido":"Dentro do piso"}</span></div><div><span>Piso total</span><strong style={{color:totalBroken?RED:GREEN}}>US$ {f(totalFloor,0)}</strong><span>{totalBroken?"Limite excedido":"Dentro do piso"}</span></div><div><span>Perda aberta</span><strong style={{color:floatBroken?RED:GREEN}}>US$ {f(openLoss,0)}</strong><span>{exposure===null?"Sem teto separado neste exemplo":"Teto: US$ "+f(exposure,0)}</span></div></div>
 <p role="status" style={{color:dayBroken||totalBroken||floatBroken?RED:GREEN}}>{dayBroken||totalBroken||floatBroken?"Violação no cenário: "+[dayBroken?"diária":"",totalBroken?"total":"",floatBroken?"flutuante":""].filter(Boolean).join(", "):"Nenhum dos limites simulados foi excedido."}</p>
 <p className="gf-note">Simplificação pedagógica dos planos padrão verificados em 24/12/2026; não valida todos os termos da conta, igualdade no limite, custos ou regras intradiárias reais. Não use como autorização para operar no limite. FTMO Swing em países selecionados pode ter regra distinta; EnhancedX tem adicionais opcionais.</p>
 <SourceLinks sources={[["RZR Enhanced","https://help.rzrfunded.com/pt-BR/support/solutions/articles/158000470342-enhanced-2-etapas-"],["RZR EnhancedX","https://help.rzrfunded.com/en/support/solutions/articles/158000470343-enhancedx-2-step-consistency-"],["FTMO objetivos","https://ftmo.com/pt/trading-objectives/"]]}/>
 </section>;
}


function MovingAverageLab(){
  const [mode,setMode]=useState<"EMA"|"SMA">("EMA");
  const periods=[9,14,21,50,200];
  const colors=["#60a5fa","#f87171","#facc15","#a78bfa","#f8fafc"];
  const all=useMemo(()=>Array.from({length:284},(_,i)=>100+i*.05+Math.sin(i*.16)*2+Math.sin(i*.91)*.45+(i>231?(i-231)*.14:0)-(i>263?(i-263)*.28:0)),[]);
  const r=useReplay(72,72);
  const from=212,view=all.slice(from), moving=periods.map(p=>mode==="EMA"?ema(all,p):all.map((_,i)=>i+1<p?Number.NaN:all.slice(i-p+1,i+1).reduce((a,b)=>a+b,0)/p));
  const min=Math.min(...view,...moving.flatMap(a=>a.slice(from)))-.45,max=Math.max(...view,...moving.flatMap(a=>a.slice(from)))+.45,x=(i:number)=>35+i*6.8,y=(v:number)=>20+(max-v)/(max-min)*157;
  return <section className="gf-lab"><style>{css}</style><h4>Médias móveis — 9, 14, 21, 50 e 200</h4><p>Compare a média exponencial (EMA), que dá mais peso aos preços recentes, com a aritmética (SMA), que dá o mesmo peso a cada período.</p>
  <div className="gf-controls">{(["EMA","SMA"] as const).map(m=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}</div>
  <div className="gf-controls">{periods.map((p,i)=><span key={p} style={{color:colors[i],fontSize:13,fontWeight:"bold"}}>{p===50?"⋯":"━"} {mode} {p}</span>)}</div>
  <svg viewBox="0 0 550 207" role="img" aria-label={"Preço hipotético e médias "+mode}><rect width="550" height="207" rx="8" fill="#0b1523"/>{[0,1,2,3].map(i=><line key={i} x1="35" x2="520" y1={20+i*52.3} y2={20+i*52.3} stroke={GRID} strokeDasharray="3 4"/>)}
  {view.slice(0,r.step).map((v,i)=>{const o=i?view[i-1]:v-.1,hi=Math.max(o,v)+.16,lo=Math.min(o,v)-.15,c=v>=o?GREEN:RED;return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(hi)} y2={y(lo)} stroke={c}/><rect x={x(i)-2.1} y={Math.min(y(o),y(v))} width="4.2" height={Math.max(1,Math.abs(y(o)-y(v)))} fill={c}/></g>})}
  {moving.map((series,i)=><polyline key={periods[i]} points={series.slice(from,from+r.step).map((v,j)=>x(j)+","+y(v)).join(" ")} fill="none" stroke={colors[i]} strokeWidth={periods[i]===50?3.5:2} strokeDasharray={periods[i]===50?"2 6":undefined} strokeLinecap="round"/>)}
  <text x="275" y="197" textAnchor="middle" fill={MUTED} fontSize="12">Preço hipotético em sequência de períodos</text></svg>
  <ReplayControls r={r} total={72} label="Período"/><p className="gf-note">A EMA usa fator 2/(n+1); a SMA calcula a média dos n fechamentos. Quanto maior o período, mais suave e atrasada tende a ser a média. Cruzamentos devem ser interpretados junto à estrutura; não garantem uma operação lucrativa.</p></section>;
}

function TrendlineLab(){
 const [direction,setDirection]=useState<"alta"|"baixa">("alta");
 const r=useReplay(14,14);
 // Fixed invented OHLC values: two swing lows (1,5), a third test (9), then a break (12).
 const raw:Candle[]=[
 {o:102,h:105,l:101,c:104},{o:104,h:104.5,l:100,c:101},{o:101,h:108,l:100.7,c:107},{o:107,h:111,l:106,c:110},
 {o:110,h:110.2,l:106,c:107},{o:107,h:108,l:104,c:105},{o:105,h:113,l:104.8,c:112},{o:112,h:116,l:111,c:115},
 {o:115,h:115.3,l:111,c:112},{o:112,h:113,l:108,c:109},{o:109,h:116,l:108.7,c:115},{o:115,h:117,l:113,c:114},
 {o:114,h:114.4,l:109,c:109.6},{o:109.6,h:111,l:106,c:107}
 ];
 const data=direction==="alta"?raw:raw.map(d=>({o:220-d.o,h:220-d.l,l:220-d.h,c:220-d.c}));
 const x=(i:number)=>52+i*34,y=(v:number)=>25+(122-v)*6.5,trend=(i:number)=>direction==="alta"?99+i:121-i;
 const color=direction==="alta"?GREEN:RED, name=direction==="alta"?"LTA · Linha de tendência de alta":"LTB · Linha de tendência de baixa";
 const stage=r.step<7?"Primeiro pivô: ainda não há dois pontos para traçar a linha.":r.step<10?"Segundo pivô: duas mínimas ou máximas confirmadas formam uma linha de referência.":r.step<13?"Terceiro teste: observe a reação e o contexto; o toque não garante continuação.":"Rompimento da linha: reavalie a estrutura. Aguarde confirmação, pois romper uma linha não garante reversão.";
 return <section className="gf-lab"><style>{css}</style><h4>Price Action — LTA e LTB em movimento</h4><p>Alterne o cenário, avance vela por vela e observe a formação dos pivôs, o reteste e o rompimento da linha.</p>
 <div className="gf-controls"><button type="button" aria-pressed={direction==="alta"} onClick={()=>{setDirection("alta");r.reset()}}>LTA · Alta</button><button type="button" aria-pressed={direction==="baixa"} onClick={()=>{setDirection("baixa");r.reset()}}>LTB · Baixa</button></div>
 <svg viewBox="0 0 550 212" role="img" aria-label={name+" — gráfico fictício em replay"}><rect width="550" height="212" rx="8" fill="#0b1523"/>
 {[100,105,110,115,120].map(v=><g key={v}><line x1="40" x2="526" y1={y(v)} y2={y(v)} stroke={GRID} strokeDasharray="4 4"/><text x="33" y={y(v)+4} textAnchor="end" fill={MUTED} fontSize="10">{v}</text></g>)}
 {r.step>=7&&<line x1={x(1)} x2={x(r.step-1)} y1={y(trend(1))} y2={y(trend(r.step-1))} stroke={GOLD} strokeWidth="2.5" strokeDasharray="7 4"/>}
 {data.slice(0,r.step).map((d,i)=><g key={i}><line x1={x(i)} x2={x(i)} y1={y(d.h)} y2={y(d.l)} stroke={d.c>=d.o?GREEN:RED} strokeWidth="2"/><rect x={x(i)-8} y={Math.min(y(d.o),y(d.c))} width="16" height={Math.max(2,Math.abs(y(d.o)-y(d.c)))} fill={d.c>=d.o?GREEN:RED} rx="1"/></g>)}
 {[1,5,9].filter(i=>i<r.step).map((i,j)=><g key={i}><circle cx={x(i)} cy={y(trend(i))} r="5" fill="#101d21" stroke={GOLD} strokeWidth="2"/><text x={x(i)} y={y(trend(i))+(direction==="alta"?15:-10)} fill={GOLD} fontSize="11" textAnchor="middle">{j+1}º toque</text></g>)}
 {r.step>=13&&<g><circle cx={x(12)} cy={y(data[12].c)} r="6" fill="none" stroke="#fff" strokeWidth="2"/><text x={x(12)-10} y={y(data[12].c)+(direction==="alta"?27:-17)} textAnchor="end" fill="#f4f8f5" fontSize="11">Rompimento</text></g>}
 <text x="280" y="198" textAnchor="middle" fill={color} fontWeight="bold" fontSize="13">{name}</text></svg>
 <ReplayControls r={r} total={14} label="Vela"/><p><strong>Interpretação:</strong> {stage}</p><p className="gf-note">Exemplo fictício, sem indicação de compra ou venda. Trace a LTA por fundos ascendentes e a LTB por topos descendentes. Não force a linha para encaixar o preço; uma quebra pode ser falsa.</p></section>;
}

export function LessonLab({id,title="",moduleOrder}:{id:string;title?:string;moduleOrder?:number}) {
  const t=title.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const pattern=t.includes("bandeira")?(t.includes("baixa")?1:0):t.includes("triangulo")?2:t.includes("pivo")||t.includes("retracao")?(t.includes("baixa")?4:3):t.includes("elliott")||t.includes("eliot")?5:t.includes("dow")?6:t.includes("lateral")?9:t.includes("baixa")||t.includes("ltb")?8:t.includes("alta")||t.includes("lta")?7:undefined;
  const structure=pattern!==undefined||(moduleOrder===4||moduleOrder===9)&&/estrutura|tendencia|price action|rompimento|topos|fundos/.test(t);
  const graph=structure?<StructureWorkshop initial={pattern??7}/>:null;
  if(id==="gf-v2-04-11")return <><TrendlineLab/>{graph??<StructureWorkshop initial={7}/>}</>;
  if(id==="gf-v2-04-02"||id==="gf-v2-04-05")return <><StructureLab/>{graph??<StructureWorkshop initial={7}/>}</>;

  if(id==="gf-v2-05-04"||id==="gt-ema")return <><MovingAverageLab/><ShipLab/></>;
  if(id==="gf-v2-04-01"||id==="gt-candles")return <PatternsLab/>;
  if(id==="gf-v2-04-06")return <MultiTimeLab/>;
  if(id==="gf-v2-04-12"||/smart money|liquidez|sweep|choch|fair value gap|\bfvg\b|supply zone|demand zone/.test(t))return <SmartMoneyLab/>;
  if(id==="gf-v2-04-13")return <StructureWorkshop initial={pattern??0}/>;
  if(econFlows[id])return <FlowLab id={id}/>;
  if(id==="gf-v2-06-20")return <CarryLab/>;
  if(id==="gf-v2-08-05"||id==="gf-v2-08-08")return <PropRiskLab initialFirm="enhanced"/>;
  if(id==="gf-v2-08-06")return <PropRiskLab initialFirm="ftmo"/>;
  if(id==="gf-v2-05-01"||id==="gt-williams")return <IndicatorLab mode="williams"/>;
  if(id==="gf-v2-05-02"||id==="gt-rsi")return <IndicatorLab mode="rsi"/>;
  if(id==="gf-v2-05-03"||id==="gt-macd")return <IndicatorLab mode="macd"/>;

  if(id==="gf-v2-06-08")return <Heatmap/>;
  if(id==="gf-v2-06-12"||id==="gt-calendar")return <CalendarLab/>;
  if(["gf-v2-06-02","gf-v2-06-03","gf-v2-06-04","gf-v2-06-06","gf-v2-06-07","gf-v2-06-09","gf-v2-06-11","gf-v2-06-13"].includes(id))return <MacroLab/>;
  return graph;
}


