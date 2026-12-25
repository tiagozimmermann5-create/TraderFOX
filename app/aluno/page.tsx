import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";
import { MarketTape, MarketTerminal } from "../market-terminal";
import { ChartReplay, LessonLab } from "./lesson-lab";
import { CourseModule, CourseLesson } from "./course-disclosure";

type Series = {name:string; values:number[]; color:string};
type MarketZone = {start:number;end:number;low:number;high:number;label:string;detail:string;color:string};
type MarketMarker = {at:number;price:number;detail:string};
type Graph = {
  kind:"line"|"macd"|"candles"|"bars"|"sessions"|"market"; title:string; note:string;
  series?:Series[]; min?:number; max?:number; labels?:[number,string][]|string[];
  levels?:[number,string][]; candles?:[number,number,number,number][]; values?:number[]; suffix?:string; decimals?:number; zones?:MarketZone[]; markers?:MarketMarker[];
};
type Lesson = {
  id:string; module_order:number; lesson_order:number; module_title:string; title:string;
  summary:string; method:string; example:string; graph:Graph|null; question:string; answer:string; rationale:[string,string][]|null;
};
export const dynamic = "force-dynamic";
const chartBg="#101b20", grid="#35464a", ink="#b5c5c6";
const styles=`
.gf-course{max-width:1600px;width:100%;margin:auto;padding:24px clamp(15px,3vw,50px) 56px;color:#e9efec;box-sizing:border-box}
.gf-course *{box-sizing:border-box}
.gf-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.gf-course h1{font-size:clamp(24px,5vw,38px);line-height:1.15;margin:20px 0 8px}
.gf-course p{line-height:1.65;max-width:80ch}
.gf-sub{color:#b5c5c6;margin-top:0}
.gf-module{border:1px solid #33464a;border-radius:14px;background:#132125;margin:16px 0;overflow:hidden}
.gf-module>summary{padding:18px 20px;display:flex;gap:12px;align-items:center;cursor:pointer;font-weight:700;list-style:none}
.gf-module>summary::-webkit-details-marker{display:none}.gf-module>summary:after{content:'+';margin-left:auto;font-size:24px;color:#3dd6a2}.gf-module[open]>summary:after{content:'−'}
.gf-module>summary small{font-size:12px;color:#9bb4b6;white-space:nowrap}
.gf-lesson{padding:0 20px;border-top:1px solid #33464a}
.gf-lesson>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;padding:18px 0}
.gf-lesson>summary::-webkit-details-marker{display:none}
.gf-lesson>summary:after{content:'+';color:#3dd6a2;margin-left:auto;font-size:20px}
.gf-lesson[open]>summary:after{content:'−'}
.gf-lesson>summary h3{margin:0}
.gf-lesson-body{padding:0 0 20px}
.gf-rationale{margin:14px 0;overflow:hidden;border:1px solid #35464a;border-radius:8px}
.gf-rationale h4{margin:0;background:#1d3337;padding:12px 14px;font-size:15px}
.gf-rationale dl{margin:0}
.gf-rationale-row{display:grid;grid-template-columns:minmax(95px,1fr) minmax(0,2fr);gap:12px;padding:10px 14px;border-top:1px solid #35464a;align-items:start;font-size:14px}
.gf-rationale-row dt{font-weight:700;color:#81e2bd;overflow-wrap:anywhere}
.gf-rationale-row dd{margin:0;line-height:1.55;overflow-wrap:anywhere}

.gf-lesson h3{font-size:clamp(19px,3vw,22px);margin:0 0 8px;line-height:1.3;color:#f4f6f1}
.gf-lesson p{margin:8px 0;font-size:15px;line-height:1.65}
.gf-example{border-left:3px solid #e7ba65;background:#1b2a2e;padding:12px 15px;border-radius:0 8px 8px 0;margin:12px 0}
.gf-visual{border:1px solid #39635c;border-radius:10px;margin:14px 0;background:#122825;overflow:hidden}
.gf-visual>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;padding:14px 16px;list-style:none;font-size:15px;font-weight:700;color:#a8f3d3}
.gf-visual>summary::-webkit-details-marker{display:none}.gf-visual>summary:after{content:'▸';font-size:18px}.gf-visual[open]>summary:after{content:'▾'}
.gf-visual>summary:focus-visible{outline:2px solid #81e2bd;outline-offset:-3px}
.gf-visual .gf-chart{margin:0;border:0;border-radius:0}
.gf-market-key{display:grid;gap:8px;margin:12px 0 4px;padding:0;list-style:none}
.gf-market-key li{display:flex;gap:8px;align-items:flex-start;line-height:1.5;font-size:13px;margin:0}
.gf-market-key b{background:#e9efec;color:#132125;border-radius:50%;flex:0 0 20px;width:20px;height:20px;display:grid;place-items:center;font-size:12px}
.gf-zone-key{display:grid;gap:6px;font-size:13px;margin:7px 0;line-height:1.5}
.gf-zone-key span{display:flex;gap:8px;align-items:flex-start}
.gf-zone-key i{flex:0 0 12px;width:12px;height:12px;margin-top:4px;border-radius:2px}
.gf-chart{margin:14px 0;background:#101b20;border:1px solid #35464a;border-radius:12px;padding:12px;overflow:hidden}
.gf-chart figcaption{font-size:15px;font-weight:700;margin:0 0 6px}
.gf-chart svg{display:block;width:100%;height:auto;max-width:1000px;margin:auto}
.gf-chart small{font-size:12px;color:#b5c5c6;display:block;line-height:1.5;margin:8px 0 0}
.gf-legend{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:12px;margin:8px 0;color:#d9e4df}
.gf-legend span{display:flex;gap:6px;align-items:center}.gf-legend i{width:10px;height:10px;border-radius:2px}
.gf-quiz{padding:12px 14px;background:#0f1b1e;border:1px solid #35464a;border-radius:8px;margin:12px 0 0}
.gf-quiz summary{color:#81e2bd;cursor:pointer;font-size:14px;font-weight:600}
.gf-quiz p{color:#e5f1eb;margin-bottom:0}
.gf-sources{padding:16px 0;color:#a9bcba;font-size:13px}.gf-sources a{color:#88e2c1;overflow-wrap:anywhere}
.gf-sources li{margin:6px 0}
@media(max-width:480px){.gf-course{padding:16px 10px 38px}.gf-lesson{padding:0 12px}.gf-rationale-row{grid-template-columns:minmax(75px,1fr) minmax(0,2fr);padding:10px;gap:8px}.gf-module>summary{padding:15px 12px}.gf-module>summary small{display:none}.gf-chart{padding:6px}}
`;

function MarketChart({g}:{g:Graph}) {
  const candles=g.candles??[], zones=g.zones??[], markers=g.markers??[], levels=g.levels??[];
  if(candles.length<2)return null;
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
    <div className="gf-legend">{periods.map((p,i)=><span key={p} style={{color:colors[i]}}>{p===50?"⋯":"━"} EMA {p}</span>)}</div>
    <svg viewBox="0 0 595 264" role="img" aria-label={g.title}>
      <rect width="595" height="264" rx="8" fill={chartBg}/>
      {[0,1,2,3,4].map(i=>{const v=high-(high-low)*i/4;return <g key={i}><line x1="53" x2="519" y1={y(v)} y2={y(v)} stroke={grid} strokeDasharray="4 5"/><text x="47" y={y(v)+4} textAnchor="end" fontSize="11" fill={ink}>{format(v)}</text></g>})}
      {zones.map((z,i)=>{const left=x(z.start)-width*.65,right=x(z.end)+width*.65,top=y(z.high),bottom=y(z.low);return <g key={i}>
        <rect x={left} y={top} width={right-left} height={Math.max(3,bottom-top)} rx="2" fill={z.color} fillOpacity=".17" stroke={z.color} strokeWidth="1.4" strokeDasharray="5 3"/>
        <text x={Math.min(516,right)-3} y={top-5} textAnchor="end" fill={z.color} fontSize="12" fontWeight="bold">{z.label}</text>
      </g>})}
      {levels.map(([v,label],i)=><g key={i}><line x1="53" x2="519" y1={y(v)} y2={y(v)} stroke="#d8dce5" strokeDasharray="6 4" opacity=".8"/><text x="525" y={y(v)+4} fontSize="10" fill="#e9efec">{label}</text></g>)}
      {candles.map(([o,h,l,c],i)=>{const color=c>=o?"#3dd6a2":"#fa777d";return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(h)} y2={y(l)} stroke={color} strokeWidth="2"/><rect x={x(i)-width/2} y={Math.min(y(o),y(c))} width={width} height={Math.max(2,Math.abs(y(o)-y(c)))} rx="1" fill={color}/></g>})}
      {averages.map((a,i)=><polyline key={periods[i]} points={a.map((v,j)=>x(j)+","+y(v)).join(" ")} stroke={colors[i]} strokeWidth={i===3?3.4:1.7} strokeDasharray={i===3?"2 6":undefined} strokeLinecap="round" fill="none"/>)}
      {markers.map((m,i)=>{const px=x(m.at),py=y(m.price),cy=Math.max(14,py-17);return <g key={i}><line x1={px} x2={px} y1={py} y2={cy+8} stroke="#e9efec" strokeWidth="1.5"/><circle cx={px} cy={py} r="2.8" fill="#f8faf9"/><circle cx={px} cy={cy} r="9" fill="#f0f3e9" stroke={chartBg} strokeWidth="1.4"/><text x={px} y={cy+4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#132125">{i+1}</text></g>})}
      <text x="285" y="252" textAnchor="middle" fontSize="11" fill={ink}>Sequência de candles →</text>
    </svg>
    <div className="gf-zone-key">{zones.map((z,i)=><span key={i}><i style={{background:z.color}}/><span><strong>{z.label}</strong> — {z.detail}</span></span>)}</div>
    <ol className="gf-market-key" aria-label="Explicação das sinalizações">{markers.map((m,i)=><li key={i}><b>{i+1}</b><span>{m.detail}</span></li>)}</ol>
    <small>{g.note} As EMAs usam histórico sintético de aquecimento, exclusivamente para ilustrar alinhamento e inclinação.</small>
  </figure>;
}

function Chart({g}:{g:Graph}) {
  if(g.kind==="market")return <MarketChart g={g}/>;
  if(g.kind==="sessions"){
    const rows=[{name:"Sydney",spans:[[0,3],[18,24]],color:"#76a6bc"},{name:"Tóquio",spans:[[0,6],[21,24]],color:"#a9a0f4"},{name:"Londres",spans:[[5,14]],color:"#3dd6a2"},{name:"Nova York",spans:[[10,19]],color:"#e7ba65"},{name:"Bolsa EUA",spans:[[11.5,18]],color:"#b8e5f3"}];
    const xx=(h:number)=>120+h/24*400;
    return <figure className="gf-chart"><figcaption>{g.title}</figcaption><svg viewBox="0 0 550 245" role="img" aria-label={g.title}>
      <rect width="550" height="245" rx="8" fill={chartBg}/>
      {[0,6,12,18,24].map(h=><g key={h}><line x1={xx(h)} y1="26" x2={xx(h)} y2="215" stroke={grid}/><text x={xx(h)} y="16" textAnchor="middle" fontSize="13" fill={ink}>{h}h</text></g>)}
      {rows.map((r,i)=><g key={r.name}><text x="8" y={47+i*39} fill="#e9efec" fontSize="14">{r.name}</text>{r.spans.map(([a,b],j)=><rect key={j} x={xx(a)} y={32+i*39} width={xx(b)-xx(a)} height="22" rx="5" fill={r.color}/>)}</g>)}
      <text x="320" y="237" fontSize="12" fill={ink} textAnchor="middle">Horário de Brasília (UTC−3)</text>
    </svg><small>{g.note}</small></figure>;
  }
  if(g.kind==="bars"){
    const values=g.values??[], names=(g.labels??[]) as string[], maximum=Math.max(...values,1);
    return <figure className="gf-chart"><figcaption>{g.title}</figcaption><svg viewBox={`0 0 550 ${values.length*37+25}`} role="img" aria-label={g.title}>
      {values.map((v,i)=><g key={i}><text x="8" y={26+i*37} fill="#e9efec" fontSize="14">{names[i]}</text><rect x="105" y={9+i*37} width={360*v/maximum} height="23" rx="4" fill="#3dd6a2"/><text x={112+360*v/maximum} y={26+i*37} fill="#e9efec" fontSize="13">{v.toLocaleString("pt-BR")}{g.suffix}</text></g>)}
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
  const x=(i:number)=>50+i*385/(count-1), y=(v:number)=>20+(high-v)/(high-low||1)*175;
  const marks=Array.isArray(g.labels)&&Array.isArray(g.labels[0])?g.labels as [number,string][]:[];
  return <figure className="gf-chart"><figcaption>{g.title}</figcaption>
    {series.length>0&&<div className="gf-legend">{series.map(s=><span key={s.name}><i style={{background:s.color}}/>{s.name}</span>)}{histogram.length>0&&<span><i style={{background:"#7295a0"}}/>Histograma</span>}</div>}
    <svg viewBox="0 0 550 228" role="img" aria-label={g.title}><rect width="550" height="228" rx="8" fill={chartBg}/>
      {[0,1,2,3,4].map(i=>{const v=high-(high-low)*i/4;return <g key={i}><line x1="50" x2="435" y1={y(v)} y2={y(v)} stroke={grid} strokeDasharray="3 5"/><text x="44" y={y(v)+4} textAnchor="end" fontSize="11" fill={ink}>{v.toLocaleString("pt-BR",{minimumFractionDigits:g.decimals??0,maximumFractionDigits:g.decimals??1})}</text></g>})}
      {levels.map(([v,name],i)=><g key={i}><line x1="50" x2="435" y1={y(v)} y2={y(v)} stroke="#e7ba65" strokeDasharray="6 4"/><text x="442" y={Math.max(12,Math.min(205,y(v)+4))} fill="#e7ba65" fontSize="11">{name}</text></g>)}
      {histogram.map((v,i)=><rect key={i} x={x(i)-9} y={Math.min(y(0),y(v))} width="18" height={Math.max(1,Math.abs(y(v)-y(0)))} fill={v>=0?"#3d8171":"#a05c62"}/>)}
      {series.map(s=><polyline key={s.name} points={s.values.map((v,i)=>`${x(i)},${y(v)}`).join(" ")} stroke={s.color} strokeWidth="2.8" fill="none" strokeLinejoin="round" strokeLinecap="round"/>)}
      {candles.map(([o,h,l,c],i)=>{const color=c>=o?"#3dd6a2":"#fa777d";return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(h)} y2={y(l)} stroke={color} strokeWidth="2"/><rect x={x(i)-12} y={Math.min(y(o),y(c))} width="24" height={Math.max(2,Math.abs(y(o)-y(c)))} fill={color} rx="2"/></g>})}
      {marks.map(([i,label])=>{const v=series[0]?.values[i];if(v===undefined)return null;return <g key={i}><circle cx={x(i)} cy={y(v)} r="4" fill="#f2f4ec"/><text x={x(i)} y={Math.max(12,y(v)-10)} fill="#f2f4ec" textAnchor="middle" fontSize="12" fontWeight="bold">{label}</text></g>})}
      <text x="240" y="218" fill={ink} textAnchor="middle" fontSize="12">Sequência de períodos →</text>
    </svg><small>{g.note}</small></figure>;
}

function Course({lessons,audioIds,completed,userId}:{lessons:Lesson[];audioIds:Set<string>;completed:Set<string>;userId:string}) {
  const groups=Array.from(new Set(lessons.map(l=>l.module_order)));
  const tracks=[
    {id:"capital",title:"Gestão de Ativos e Capital",description:"Ativos internacionais, dimensionamento, risco e preservação de capital.",modules:[2,7]},
    {id:"psicologia",title:"Psicologia do Trader",description:"Disciplina, gestão emocional, diário e avaliação.",modules:[10]},
    {id:"macro",title:"Macroeconomia",description:"Sessões, volatilidade, Federal Reserve, juros, PIB e relações internacionais.",modules:[3,6]},
    {id:"grafico",title:"Análise Gráfica e Price Action",description:"Estrutura, LTA, LTB, Elliott, Dow, Supply & Demand, SMC, ICT e execução técnica.",modules:[4,9]},
    {id:"indicadores",title:"Indicadores Técnicos",description:"EMA, SMA, RSI, MACD, Williams %R, ATR, VWAP e confluências.",modules:[5]},
    {id:"corretoras",title:"Corretoras e Mesas Proprietárias",description:"Fundamentos, ordens, custos, modelos de conta, desafios e termos de mesas.",modules:[1,8]},
  ];
  const assigned=new Set(tracks.flatMap(t=>t.modules));
  const other=groups.filter(n=>!assigned.has(n));
  if(other.length)tracks.push({id:"outros",title:"Conteúdo complementar",description:"Outros módulos da plataforma.",modules:other});
  return <div>
    <p className="gf-sub">{groups.length} módulos · {lessons.length} aulas curtas · exemplos e exercícios</p>
    <p className="gf-sub">Abra um módulo e selecione uma aula. Explore os gráficos ilustrados, clique em Animar e avance etapa a etapa nos laboratórios interativos.</p>
    <nav className="gf-track-jump" aria-label="Trilhas de aprendizagem">{tracks.filter(t=>lessons.some(l=>t.modules.includes(l.module_order))).map(t=><a key={t.id} href={"#"+t.id}>{t.title}<small>{lessons.filter(l=>t.modules.includes(l.module_order)).length} aulas</small></a>)}</nav>
    {tracks.filter(t=>lessons.some(l=>t.modules.includes(l.module_order))).map(t=><section className="gf-track-section" key={t.id} id={t.id}><h2>{t.title}</h2><p className="gf-sub">{t.description}</p>
    {t.modules.filter(n=>groups.includes(n)).map(order=>{
      const group=lessons.filter(l=>l.module_order===order);
      return <CourseModule key={order} title={group[0].module_title} count={group.length}>
        {group.map(l=><CourseLesson key={l.id} id={l.id} title={l.title} userId={userId} completed={completed.has(l.id)}>
          <div className="gf-lesson-body"><p><strong>O que é:</strong> {l.summary}</p><p><strong>Como interpretar:</strong> {l.method}</p>
          {Array.isArray(l.rationale)&&l.rationale.length>0&&<section className="gf-rationale"><h4>Racional de interpretação</h4><dl>{l.rationale.map(([label,meaning],index)=><div className="gf-rationale-row" key={index}><dt>{label}</dt><dd>{meaning}</dd></div>)}</dl></section>}
          <div className="gf-example"><p><strong>Na prática:</strong> {l.example}</p></div>
          {audioIds.has(l.id)&&<details className="gf-recorded-audio"><summary>Ouvir narração da aula e análise gráfica</summary><p>Voz de apoio didático em português. Acompanhe o exemplo escrito e a animação ao mesmo tempo. {["gf-v2-04-06","gf-v2-04-07","gf-v2-04-08","gf-v2-05-04","gf-v2-04-01"].includes(l.id)&&"Gravação original — consulte também os exemplos e explicações atualizados abaixo."}</p><audio controls preload="none" src={"/api/aula-audio/"+l.id}>Seu navegador não oferece reprodução de áudio.</audio></details>}
          <LessonLab id={l.id}/>
          {l.graph&&<details className="gf-visual" open><summary>Exemplo no gráfico — clique para recolher</summary><ChartReplay><Chart g={l.graph}/></ChartReplay></details>}
          <details className="gf-quiz"><summary>Teste rápido: {l.question}</summary><p>{l.answer}</p></details>
        </div></CourseLesson>)}
      </CourseModule>;
    })}</section>)}
    <p className="gf-sub">Exemplos educacionais, não são sinais nem recomendações individuais. CFD e Forex alavancados podem causar perdas. Preços, amplitudes, contratos de CFD e gráficos de exemplo são hipotéticos, salvo indicação expressa em contrário. Consulte as especificações atuais do seu símbolo e os termos vigentes da sua mesa.</p>
    <details className="gf-sources"><summary>Referências para aprofundamento</summary><ul>
      <li><a href="https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/overview" target="_blank" rel="noopener noreferrer">Fidelity — guia de indicadores técnicos</a></li>
      <li><a href="https://www.ecb.europa.eu/euro/intro/html/index.en.html" target="_blank" rel="noopener noreferrer">BCE — introdução do euro</a></li>
      <li><a href="https://indexes.nasdaq.com/Index/Overview/NDX" target="_blank" rel="noopener noreferrer">Nasdaq — Nasdaq-100</a></li>
      <li><a href="https://www.spglobal.com/spdji/en/indices/equity/dow-jones-industrial-average/" target="_blank" rel="noopener noreferrer">S&amp;P DJI — Dow Jones</a></li>
      <li><a href="https://stoxx.com/index/dax/" target="_blank" rel="noopener noreferrer">STOXX — DAX 40</a></li>
      <li><a href="https://www.cashmarket.deutsche-boerse.com/cash-en/trading/trading-calendar-and-trading-hours" target="_blank" rel="noopener noreferrer">Deutsche Börse — sessões da Xetra</a></li>
      <li><a href="https://www.snb.ch/en/the-snb/mandates-goals/monetary-policy" target="_blank" rel="noopener noreferrer">SNB — política monetária suíça</a></li>
      <li><a href="https://www.metatrader5.com/pt/terminal/help/trading/market_watch" target="_blank" rel="noopener noreferrer">MetaTrader 5 — especificação de símbolos</a></li>
      <li><a href="https://www.federalreserve.gov/monetarypolicy/fomc.htm" target="_blank" rel="noopener noreferrer">Federal Reserve — FOMC</a></li>
      <li><a href="https://www.bls.gov/" target="_blank" rel="noopener noreferrer">BLS — emprego e inflação nos EUA</a></li>
      <li><a href="https://www.bls.gov/schedule/2027/01_sched_list.htm" target="_blank" rel="noopener noreferrer">BLS — calendário de janeiro de 2027</a></li>
      <li><a href="https://www.bea.gov/news/schedule/next-year" target="_blank" rel="noopener noreferrer">BEA — calendário do PIB e PCE</a></li>
      <li><a href="https://www.bea.gov/data/personal-consumption-expenditures-price-index" target="_blank" rel="noopener noreferrer">BEA — índice PCE</a></li>
      <li><a href="https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm" target="_blank" rel="noopener noreferrer">Fed — calendário FOMC</a></li>
      <li><a href="https://www.federalreserve.gov/faqs/money_12856.htm" target="_blank" rel="noopener noreferrer">Fed — transmissão da política monetária</a></li>
      <li><a href="https://www.cboe.com/tradable_products/vix/faqs" target="_blank" rel="noopener noreferrer">Cboe — metodologia e interpretação do VIX</a></li>
      <li><a href="https://www.spglobal.com/spdji/en/methodology/article/sp-us-indices-methodology/" target="_blank" rel="noopener noreferrer">S&P DJI — metodologia do S&P 500</a></li>
    </ul></details>
  </div>;
}

export default async function AlunoPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, access_granted, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) {
    return (
      <main className="authwrap">
        <section className="authbox">
          <a className="logo" href="/">GAIN<span>FOX</span></a>
          <h1>Quase lá!</h1>
          <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>
            Sua conta foi autenticada, mas a configuração inicial do perfil ainda precisa ser concluída.
            Entre em contato com o suporte da GAIN FOX.
          </p>
          <Link href="/" style={{ color: "var(--green)" }}>Voltar ao início</Link>
        </section>
      </main>
    );
  }

  if (!profile.access_granted) {
    return (
      <main className="authwrap">
        <section className="authbox">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}>
            <a className="logo" href="/">GAIN<span>FOX</span></a><LogoutButton/>
          </div>
          {profile.role==="admin"&&<div style={{marginTop:24}}><Link className="btn" href="/admin">Abrir painel administrativo</Link></div>}
          <div className="eyebrow" style={{marginTop:32}}>ÁREA DO ALUNO</div>
          <h1>Olá, {profile.full_name || user.email}.</h1>
          <p style={{color:"var(--muted)",lineHeight:1.6}}>Seu cadastro foi concluído. O acesso às aulas ainda depende da confirmação do pagamento e da liberação pelo administrador.</p>
          <div className="notice" style={{marginTop:20}}>Aguardando liberação do acesso.</div>
        </section>
      </main>
    );
  }

  // The Supabase client uses the student's own authenticated session.
  // RLS repeats the access_granted check; no service-role key is needed.
  const { data, error: courseError } = await supabase
    .from("gainfox_technical_lessons_v2")
    .select("id,module_order,lesson_order,module_title,title,summary,method,example,graph,question,answer,rationale")
    .order("module_order",{ascending:true})
    .order("lesson_order",{ascending:true});
  const lessons=(data??[]) as Lesson[];
  const {data:audioRows}=await supabase.from("gainfox_lesson_audio").select("lesson_id");
  const audioIds=new Set<string>((audioRows??[]).map(row=>row.lesson_id));
  const {data:progressRows}=await supabase.from("gainfox_lesson_progress").select("lesson_id").eq("student_id",user.id);
  const completed=new Set<string>((progressRows??[]).map(row=>row.lesson_id));
  const pct=lessons.length?Math.round(completed.size/lessons.length*100):0;
  const moduleCount=new Set(lessons.map(l=>l.module_order)).size;
  return (
    <main className="gf-course">
      <style>{styles}</style>
      <header className="gf-top">
        <a className="logo" href="/">GAIN<span>FOX</span></a>
        <div className="gf-top">{profile.role==="admin"&&<Link className="btn" href="/admin">Painel administrativo</Link>}<LogoutButton/></div>
      </header>
      <div className="academy-dashboard">
        <aside className="academy-dash-nav">
          <div className="dash-menu-label">MINHA ACADEMIA</div>
          <nav aria-label="Navegação do aluno">
            <a href="#inicio">Visão geral</a>
            <a href="#curso">Minhas aulas</a>
            <a href="#capital">Gestão de ativos e capital</a>
            <a href="#psicologia">Psicologia do Trader</a>
            <a href="#macro">Macroeconomia</a>
            <a href="#grafico">Análise gráfica e Price Action</a>
            <a href="#indicadores">Indicadores técnicos</a>
            <a href="#corretoras">Corretoras e mesas</a>
            <a href="#mercado-aluno">Terminal de mercado</a>
            <a href="/mentoria">Contato com o mentor</a>
            <a href="/mentoria?tab=trade">Consulta de trades</a>
            <a href="/mentoria?tab=ai">Fox AI · Assistente educacional</a>
          </nav>
          <div className="dash-nav-foot">GAIN FOX · TRADING ACADEMY</div>
        </aside>
        <div className="academy-dash-content">
          <section className="gf-student-hero" id="inicio"><div className="eyebrow">SUA FORMAÇÃO EM MERCADOS INTERNACIONAIS</div><h1>Olá, {profile.full_name || user.email}.</h1><p>Aprenda a operar do jeito certo, analisando o cenário correto.</p><div className="dash-hero-buttons"><a href="#curso" className="btn">Acessar minhas aulas</a><Link href="/mentoria" className="btn secondary">Falar com o mentor</Link></div></section>
          <div className="dash-stat-grid"><article><small>Minha formação</small><strong>{lessons.length}</strong><span>Aulas disponíveis</span></article><article><small>Conteúdo</small><strong>{moduleCount}</strong><span>Módulos</span></article><article><small>Narrações gravadas</small><strong>{audioIds.size}</strong><span>Aulas com áudio</span></article><article><small>Meu progresso</small><strong>{pct}%</strong><progress value={completed.size} max={Math.max(lessons.length,1)} aria-label="Progresso do curso"/><span>{completed.size} de {lessons.length} aulas concluídas</span></article></div>
          <div className="dash-quick-grid"><Link href="/mentoria" className="dash-quick-card"><span className="quick-icon" aria-hidden="true">◉</span><div><h2>Mentoria privada</h2><p>Envie dúvidas e consulte suas respostas.</p></div><span aria-hidden="true">→</span></Link><Link href="/mentoria?tab=trade" className="dash-quick-card"><span className="quick-icon" aria-hidden="true">▥</span><div><h2>Consulta de trades</h2><p>Envie sua operação para revisão individual.</p></div><span aria-hidden="true">→</span></Link><Link href="/mentoria?tab=ai" className="dash-quick-card"><span className="quick-icon" aria-hidden="true">✦</span><div><h2>Fox AI</h2><p>Tire dúvidas sobre as aulas a qualquer hora.</p></div><span aria-hidden="true">→</span></Link></div>
          <section id="mercado-aluno" className="dash-market"><h2>Terminal de mercado</h2><MarketTape/><details className="gf-student-market"><summary>Abrir gráficos dos ativos</summary><MarketTerminal/></details></section>
          <section id="curso" className="dash-course"><div className="dash-section-head"><div><span className="eyebrow">TRILHAS DE APRENDIZAGEM</span><h2>Minhas aulas</h2></div><span>Escolha uma trilha</span></div>
          {courseError || lessons.length===0
            ? <div className="notice" role="status">Acesso ativo. O conteúdo do curso ainda não está disponível. Entre em contato com o administrador.</div>
            : <Course lessons={lessons} audioIds={audioIds} completed={completed} userId={user.id}/>}
          </section>
        </div>
      </div>
    </main>
  );
}
