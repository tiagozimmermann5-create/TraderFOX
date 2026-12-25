"use client";
import {useEffect,useState} from "react";
import {MarketChart} from "./market-replay-chart";
type Series = {name:string; values:number[]; color:string};
type MarketZone = {start:number;end:number;low:number;high:number;label:string;detail:string;color:string};
type MarketMarker = {at:number;price:number;detail:string};
type Graph = {
  kind:"line"|"macd"|"candles"|"bars"|"sessions"|"market"; title:string; note:string;
  series?:Series[]; min?:number; max?:number; labels?:[number,string][]|string[];
  levels?:[number,string][]; candles?:[number,number,number,number][]; values?:number[]; suffix?:string; decimals?:number; zones?:MarketZone[]; markers?:MarketMarker[];
};
const chartBg="#14181d",grid="#3f4750",ink="#d4d9df";
export default function LessonFigure({g}:{g:Graph}) {
  const total=g.kind==="sessions"?5:g.kind==="bars"?Math.max(1,g.values?.length??0):Math.max(1,g.candles?.length??0,...(g.series??[]).map(s=>s.values.length));
  const [step,setStep]=useState(total),[playing,setPlaying]=useState(false);
  useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>setStep(v=>Math.min(total,v+1)),450);return()=>window.clearInterval(timer)},[playing,total]);
  useEffect(()=>{if(step>=total)setPlaying(false)},[step,total]);
  const controls=<div className="workshop-controls"><button type="button" onClick={()=>{if(playing)setPlaying(false);else{if(step>=total)setStep(1);setPlaying(true)}}}>{playing?"Pausar":"▶ Animar"}</button><button type="button" onClick={()=>{setPlaying(false);setStep(v=>Math.max(1,v-1))}} disabled={step<=1}>Anterior</button><button type="button" onClick={()=>{setPlaying(false);setStep(v=>Math.min(total,v+1))}} disabled={step>=total}>Avançar</button><button type="button" onClick={()=>{setPlaying(false);setStep(1)}}>Reiniciar</button><span role="status">{step}/{total} etapas</span></div>;
  if(g.kind==="market")return <MarketChart g={g}/>;
  if(g.kind==="sessions"){
    const rows=[{name:"Sydney",spans:[[0,3],[18,24]],color:"#76a6bc"},{name:"Tóquio",spans:[[0,6],[21,24]],color:"#a9a0f4"},{name:"Londres",spans:[[5,14]],color:"#3dd6a2"},{name:"Nova York",spans:[[10,19]],color:"#e7ba65"},{name:"Bolsa EUA",spans:[[11.5,18]],color:"#b8e5f3"}];
    const xx=(h:number)=>120+h/24*400;
    return <figure className="gf-chart"><figcaption>{g.title}</figcaption>{controls}<svg viewBox="0 0 550 245" role="img" aria-label={g.title}>
      <rect width="550" height="245" rx="8" fill={chartBg}/>
      {[0,6,12,18,24].map(h=><g key={h}><line x1={xx(h)} y1="26" x2={xx(h)} y2="215" stroke={grid}/><text x={xx(h)} y="16" textAnchor="middle" fontSize="13" fill={ink}>{h}h</text></g>)}
      {rows.slice(0,step).map((r,i)=><g key={r.name}><text x="8" y={47+i*39} fill="#e9efec" fontSize="14">{r.name}</text>{r.spans.map(([a,b],j)=><rect key={j} x={xx(a)} y={32+i*39} width={xx(b)-xx(a)} height="22" rx="5" fill={r.color}/>)}</g>)}
      <text x="320" y="237" fontSize="12" fill={ink} textAnchor="middle">Horário de Brasília (UTC−3)</text>
    </svg><small>{g.note}</small></figure>;
  }
  if(g.kind==="bars"){
    const values=g.values??[], names=(g.labels??[]) as string[], maximum=Math.max(...values,1);
    return <figure className="gf-chart"><figcaption>{g.title}</figcaption>{controls}<svg viewBox={`0 0 550 ${values.length*37+25}`} role="img" aria-label={g.title}>
      {values.slice(0,step).map((v,i)=><g key={i}><text x="8" y={26+i*37} fill="#e9efec" fontSize="14">{names[i]}</text><rect x="105" y={9+i*37} width={360*v/maximum} height="23" rx="4" fill="#3dd6a2"/><text x={112+360*v/maximum} y={26+i*37} fill="#e9efec" fontSize="13">{v.toLocaleString("pt-BR")}{g.suffix}</text></g>)}
    </svg><small>{g.note}</small></figure>;
  }
  const series=g.series??[], candles=g.candles??[], levels=g.levels??[];
  const histogram=g.kind==="macd"&&series.length>=2?series[0].values.map((v,i)=>v-series[1].values[i]):[];
  const vals=[...series.flatMap(s=>s.values),...candles.flat(),...levels.map(l=>l[0]),...histogram];
  if(!vals.length)return null;
  const baseLow=Math.min(...vals),baseHigh=Math.max(...vals);
  const pad=(baseHigh-baseLow)>0?(baseHigh-baseLow)*0.12:(Math.abs(baseLow)*0.02||1);
  const low=g.min??baseLow-pad;
  const high=g.max??baseHigh+pad;
  const count=Math.max(candles.length,...series.map(s=>s.values.length),2);
  const candleWidth=Math.min(24,385/(count-1)*.62);
  const x=(i:number)=>50+i*385/(count-1), y=(v:number)=>20+(high-v)/(high-low||1)*175;
  const marks=Array.isArray(g.labels)&&Array.isArray(g.labels[0])?g.labels as [number,string][]:[];
  return <figure className="gf-chart"><figcaption>{g.title}</figcaption>{controls}
    {series.length>0&&<div className="gf-legend">{series.map(s=><span key={s.name}><i style={{background:s.color}}/>{s.name}</span>)}{histogram.length>0&&<span><i style={{background:"#7295a0"}}/>Histograma</span>}</div>}
    <svg viewBox="0 0 550 228" role="img" aria-label={g.title}><rect width="550" height="228" rx="8" fill={chartBg}/>
      {[0,1,2,3,4].map(i=>{const v=high-(high-low)*i/4;return <g key={i}><line x1="50" x2="435" y1={y(v)} y2={y(v)} stroke={grid} strokeDasharray="3 5"/><text x="44" y={y(v)+4} textAnchor="end" fontSize="11" fill={ink}>{v.toLocaleString("pt-BR",{minimumFractionDigits:g.decimals??0,maximumFractionDigits:g.decimals??1})}</text></g>})}
      {levels.map(([v,name],i)=><g key={i}><line x1="50" x2="435" y1={y(v)} y2={y(v)} stroke="#e7ba65" strokeDasharray="6 4"/><text x="442" y={Math.max(12,Math.min(205,y(v)+4))} fill="#e7ba65" fontSize="11">{name}</text></g>)}
      {histogram.slice(0,step).map((v,i)=><rect key={i} x={x(i)-9} y={Math.min(y(0),y(v))} width="18" height={Math.max(1,Math.abs(y(v)-y(0)))} fill={v>=0?"#3d8171":"#a05c62"}/>)}
      {series.map(s=><polyline key={s.name} points={s.values.slice(0,step).map((v,i)=>`${x(i)},${y(v)}`).join(" ")} stroke={s.color} strokeWidth={/50/.test(s.name)?3.4:2.8} strokeDasharray={/50/.test(s.name)?"2 6":undefined} fill="none" strokeLinejoin="round" strokeLinecap="round"/>)}
      {candles.slice(0,step).map(([o,h,l,c],i)=>{const color=c>=o?"#3dd6a2":"#fa777d";return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(h)} y2={y(l)} stroke={color} strokeWidth="2"/><rect x={x(i)-candleWidth/2} y={Math.min(y(o),y(c))} width={candleWidth} height={Math.max(2,Math.abs(y(o)-y(c)))} fill={color} rx="2"/></g>})}
      {marks.map(([i,label])=>{const v=series[0]?.values[i];if(v===undefined||i>=step)return null;return <g key={i}><circle cx={x(i)} cy={y(v)} r="4" fill="#f2f4ec"/><text x={x(i)} y={Math.max(12,y(v)-10)} fill="#f2f4ec" textAnchor="middle" fontSize="12" fontWeight="bold">{label}</text></g>})}
      <text x="240" y="218" fill={ink} textAnchor="middle" fontSize="12">Sequência de períodos →</text>
    </svg><small>{g.note}</small></figure>;
}
