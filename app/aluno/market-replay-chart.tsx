"use client";
import {useEffect,useState} from "react";
type MarketZone = {start:number;end:number;low:number;high:number;label:string;detail:string;color:string};
type MarketMarker = {at:number;price:number;detail:string};
type Graph = {title:string;note:string;levels?:[number,string][];candles?:[number,number,number,number][];zones?:MarketZone[];markers?:MarketMarker[]};
const chartBg="#0b1523",grid="#263a52",ink="#c5d7eb";
export function MarketChart({g}:{g:Graph}) {
  const candles=g.candles??[], zones=g.zones??[], markers=g.markers??[], levels=g.levels??[];
  const total=candles.length;
  const [n,setN]=useState(total),[playing,setPlaying]=useState(false),[showMA,setShowMA]=useState(true);
  useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setN(v=>Math.min(v+1,total)),550);return ()=>clearInterval(timer)},[playing,total]);
  useEffect(()=>{if(n>=total)setPlaying(false)},[n,total]);
  if(total<2)return null;
  const periods=[9,14,21,50,200],colors=["#3b9bff","#ff535e","#f5d84e","#b389ef","#ffffff"];
  const first=candles[0][0],trend=candles.at(-1)![3]>=first?1:-1;
  const syntheticHistory=Array.from({length:220},(_,i)=>first-trend*(220-i)*.014+Math.sin(i*.2)*.05);
  const closes=[...syntheticHistory,...candles.map(c=>c[3])];
  const averages=periods.map(p=>{let prev=closes[0];return closes.map(c=>prev=prev+2/(p+1)*(c-prev)).slice(-candles.length)});
  const vals=[...candles.flat(),...averages.flat(),...zones.flatMap(z=>[z.low,z.high]),...levels.map(([v])=>v),...markers.map(m=>m.price)];
  const baseLow=Math.min(...vals),baseHigh=Math.max(...vals),pad=(baseHigh-baseLow||1)*.12;
  const low=baseLow-pad,high=baseHigh+pad;
  const x=(i:number)=>60+i*450/(candles.length-1);
  const y=(v:number)=>24+(high-v)/(high-low)*204;
  const step=450/(candles.length-1),width=Math.min(23,step*.52);
  const format=(v:number)=>v.toLocaleString("pt-BR",{maximumFractionDigits:1});
  return <figure className="gf-chart">
    <figcaption>{g.title}</figcaption>
    <div className="workshop-controls"><button type="button" onClick={()=>{if(playing)setPlaying(false);else{if(n>=total)setN(1);setPlaying(true)}}}>{playing?"Pausar":"Animar"}</button><button type="button" onClick={()=>{setPlaying(false);setN(Math.max(1,n-1))}} disabled={n<=1}>− vela</button><button type="button" onClick={()=>{setPlaying(false);setN(Math.min(total,n+1))}} disabled={n>=total}>+ vela</button><button type="button" aria-pressed={showMA} onClick={()=>setShowMA(!showMA)}>Médias móveis</button><span>{n}/{total} velas</span></div>
    {showMA&&<div className="gf-legend">{periods.map((p,i)=><span key={p} style={{color:colors[i]}}>{p===50?"⋯":"━"} EMA {p}</span>)}</div>}
    <svg viewBox="0 0 595 264" role="img" aria-label={g.title}>
      <rect width="595" height="264" rx="8" fill={chartBg}/>
      {[0,1,2,3,4].map(i=>{const v=high-(high-low)*i/4;return <g key={i}><line x1="53" x2="519" y1={y(v)} y2={y(v)} stroke={grid} strokeDasharray="4 5"/><text x="47" y={y(v)+4} textAnchor="end" fontSize="11" fill={ink}>{format(v)}</text></g>})}
      {zones.map((z,i)=>{if(z.start>=n)return null;const left=x(z.start)-width*.65,right=x(Math.min(z.end,n-1))+width*.65,top=y(z.high),bottom=y(z.low);return <g key={i}>
        <rect x={left} y={top} width={right-left} height={Math.max(3,bottom-top)} rx="2" fill={z.color} fillOpacity=".17" stroke={z.color} strokeWidth="1.4" strokeDasharray="5 3"/>
        <text x={Math.min(516,right)-3} y={top-5} textAnchor="end" fill={z.color} fontSize="12" fontWeight="bold">{z.label}</text>
      </g>})}
      {levels.map(([v,label],i)=><g key={i}><line x1="53" x2="519" y1={y(v)} y2={y(v)} stroke="#d8dce5" strokeDasharray="6 4" opacity=".8"/><text x="516" y={y(v)-5} textAnchor="end" fontWeight="bold" fontSize="11" fill="#d9e9fa" stroke={chartBg} strokeWidth="3" paintOrder="stroke">{label}</text></g>)}
      {candles.slice(0,n).map(([o,h,l,c],i)=>{const color=c>=o?"#3dd6a2":"#fa777d";return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(h)} y2={y(l)} stroke={color} strokeWidth="2"/><rect x={x(i)-width/2} y={Math.min(y(o),y(c))} width={width} height={Math.max(2,Math.abs(y(o)-y(c)))} rx="1" fill={color}/></g>})}
      {showMA&&averages.map((a,i)=><polyline key={periods[i]} points={a.slice(0,n).map((v,j)=>x(j)+","+y(v)).join(" ")} stroke={colors[i]} strokeWidth={i===3?3.4:1.7} strokeDasharray={i===3?"2 6":undefined} strokeLinecap="round" fill="none"/>)}
      {markers.map((m,i)=>{if(m.at>=n)return null;const px=x(m.at),py=y(m.price),cy=Math.max(14,py-24);const label=/reteste|retorno|volta/i.test(m.detail)?"Reteste":/varredura|sweep/i.test(m.detail)?"Sweep":/choch/i.test(m.detail)?"CHoCH":/bos|rompimento|rompe/i.test(m.detail)?"BOS":/fvg|desequilíbrio/i.test(m.detail)?"FVG":"";return <g key={i}><line x1={px} x2={px} y1={py} y2={cy+8} stroke="#e9efec" strokeWidth="1.5"/><circle cx={px} cy={py} r="2.8" fill="#f8faf9"/><circle cx={px} cy={cy} r="9" fill="#f0f3e9" stroke={chartBg} strokeWidth="1.4"/><text x={px} y={cy+4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#132125">{i+1}</text>{label&&<text x={px} y={Math.max(11,cy-12)} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#edf4ff" stroke={chartBg} strokeWidth="3" paintOrder="stroke">{label}</text>}</g>})}
      <text x="285" y="252" textAnchor="middle" fontSize="11" fill={ink}>Sequência de candles →</text>
    </svg>
    <div className="gf-zone-key">{zones.map((z,i)=>z.start<n&&<span key={i}><i style={{background:z.color}}/><span><strong>{z.label}</strong> — {z.detail}</span></span>)}</div>
    <ol className="gf-market-key" aria-label="Explicação das sinalizações">{markers.map((m,i)=>m.at<n&&<li key={i}><b>{i+1}</b><span>{m.detail}</span></li>)}</ol>
    <small>{g.note} As EMAs usam histórico sintético de aquecimento, exclusivamente para ilustrar alinhamento e inclinação.</small>
  </figure>;
}

