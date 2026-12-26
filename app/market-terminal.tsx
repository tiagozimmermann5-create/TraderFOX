"use client";

import { useEffect, useState } from "react";

const assets = [
  {code:"XAUUSD",name:"Ouro",symbol:"OANDA:XAUUSD",kind:"Commodity · spot"},
  {code:"EURUSD",name:"Euro / dólar",symbol:"OANDA:EURUSD",kind:"Forex"},
  {code:"USOIL",name:"Petróleo WTI",symbol:"TVC:USOIL",kind:"Commodity · referência"},
  {code:"NAS100",name:"Nasdaq 100",symbol:"FOREXCOM:NSXUSD",kind:"CFD de índice"},
  {code:"USDJPY",name:"Dólar / iene",symbol:"OANDA:USDJPY",kind:"Forex"},
  {code:"USDCHF",name:"Dólar / franco suíço",symbol:"OANDA:USDCHF",kind:"Forex"},
  {code:"AUDUSD",name:"Dólar australiano / dólar",symbol:"OANDA:AUDUSD",kind:"Forex"},
  {code:"USDCAD",name:"Dólar / dólar canadense",symbol:"OANDA:USDCAD",kind:"Forex"},
  {code:"NZDUSD",name:"Dólar neozelandês / dólar",symbol:"OANDA:NZDUSD",kind:"Forex"},
  {code:"EURJPY",name:"Euro / iene",symbol:"OANDA:EURJPY",kind:"Forex"},
  {code:"GBPUSD",name:"Libra / dólar",symbol:"OANDA:GBPUSD",kind:"Forex"},
  {code:"UK100",name:"Londres · FTSE 100",symbol:"FOREXCOM:UK100",kind:"CFD de índice"},
  {code:"SP500",name:"S&P 500",symbol:"FOREXCOM:SPXUSD",kind:"CFD de índice"},
  {code:"IBOV",name:"Brasil · Ibovespa",symbol:"BMFBOVESPA:IBOV",kind:"Índice de bolsa · B3"},
  {code:"NDX",name:"EUA · Nasdaq 100",symbol:"NASDAQ:NDX",kind:"Índice de bolsa"},
  {code:"SPX",name:"EUA · S&P 500",symbol:"TVC:SPX",kind:"Índice de bolsa"},
  {code:"DJI",name:"EUA · Dow Jones",symbol:"TVC:DJI",kind:"Índice de bolsa"},
  {code:"DAX",name:"Alemanha · DAX",symbol:"XETR:DAX",kind:"Índice de bolsa"},
  {code:"NI225",name:"Japão · Nikkei 225",symbol:"TVC:NI225",kind:"Índice de bolsa"},
  {code:"UKX",name:"Reino Unido · FTSE 100",symbol:"TVC:UKX",kind:"Índice de bolsa"},
  {code:"HSI",name:"Hong Kong · Hang Seng",symbol:"TVC:HSI",kind:"Índice de bolsa"},
  {code:"VIX",name:"Índice de volatilidade",symbol:"TVC:VIX",kind:"Índice de volatilidade"},
  {code:"US10Y",name:"Treasury 10 anos",symbol:"TVC:US10Y",kind:"Rendimento em %",fred:"DGS10"},
  {code:"US02Y",name:"Treasury 2 anos",symbol:"TVC:US02Y",kind:"Rendimento em %",fred:"DGS2"},
  {code:"FED",name:"Taxa efetiva do Fed",symbol:"FRED:DFF",kind:"Taxa diária em %",fred:"DFF"},
] as const;

function symbolUrl(symbol:string){return "https://br.tradingview.com/symbols/"+symbol.replace(":","-")+"/";}

// Cross-origin TradingView iframe. Same-origin permission applies only to
// the vendor origin, so its script can read its own cookies but not academy data.
function widgetUrl(type:"ticker-tape"|"advanced-chart",config:object) {
  const extra={width:"100%",height:type==="ticker-tape"?72:"100%",utm_source:"trader-fox.vercel.app",utm_medium:"widget_new",utm_campaign:type};
  return "https://www.tradingview-widget.com/embed-widget/"+type+"/?locale=br#"+encodeURIComponent(JSON.stringify({...config,...extra}));
}

type RatePoint={date:string;value:number};
type RateData=Record<string,RatePoint[]>;
function useRates(){
  const [data,setData]=useState<RateData>({});
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let active=true;
    const load=async()=>{try{const r=await fetch("/api/treasury-yields");if(!r.ok)throw new Error();const j=await r.json();if(active)setData(j.series||{});}catch{}finally{if(active)setLoading(false)}};
    void load();const interval=window.setInterval(load,15*60*1000);
    return ()=>{active=false;window.clearInterval(interval)};
  },[]);
  return {data,loading};
}
const rateFormat=(v:number)=>v.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+"%";
const shortDate=(d:string)=>d.slice(8,10)+"/"+d.slice(5,7)+"/"+d.slice(0,4);
function YieldChart({id,name,points,loading}:{id:string;name:string;points:RatePoint[];loading:boolean}){
 const last=points.at(-1);
 if(!last)return <div className="rate-chart-unavailable"><strong>{loading?"Consultando o Federal Reserve…":"Dados oficiais temporariamente indisponíveis"}</strong><a href={"https://fred.stlouisfed.org/series/"+id} target="_blank" rel="noopener noreferrer">Consultar série oficial no FRED</a></div>;
 const low=Math.min(...points.map(p=>p.value))-.1,high=Math.max(...points.map(p=>p.value))+.1;
 const x=(i:number)=>48+(points.length===1?0:i/(points.length-1))*520,y=(v:number)=>28+(high-v)/(high-low)*178;
 const line=points.map((p,i)=>x(i)+","+y(p.value)).join(" ");
 return <section className="rate-chart"><div className="rate-chart-title"><div><small>{name} · % ao ano</small><strong>{rateFormat(last.value)}</strong></div><div><small>Última observação</small><strong>{shortDate(last.date)}</strong></div></div><svg viewBox="0 0 600 244" role="img" aria-label={"Histórico diário de "+name+" em porcentagem"}>
 {[0,1,2,3,4].map(i=>{const v=low+(high-low)*i/4;return <g key={i}><line x1="48" x2="568" y1={y(v)} y2={y(v)} stroke="#41474f" strokeDasharray="4 4"/><text x="40" y={y(v)+4} fontSize="11" textAnchor="end" fill="#c2cfdf">{v.toFixed(2)}%</text></g>})}
 <polyline points={line} fill="none" stroke="#dbe5ef" strokeWidth="2.8" strokeLinejoin="round"/><circle cx={x(points.length-1)} cy={y(last.value)} r="4.5" fill="#dbe5ef"/>
 <text x="48" y="229" fontSize="11" fill="#b4c4d8">{shortDate(points[0].date)}</text><text x="568" y="229" textAnchor="end" fontSize="11" fill="#b4c4d8">{shortDate(last.date)}</text></svg>
 <a href={"https://fred.stlouisfed.org/series/"+id} target="_blank" rel="noopener noreferrer">Fonte: FRED / Federal Reserve · dados diários publicados</a></section>;
}

export function MarketTape(){
  const [show,setShow]=useState(true);
  const rates=useRates();
  const config={symbols:assets.filter(a=>!("fred" in a)).map(a=>({proName:a.symbol,description:a.name})),showSymbolLogo:true,colorTheme:"dark",isTransparent:false,displayMode:"regular",locale:"br"};
  return <section className="market-tape" aria-label="Cotações de mercados globais">
    <div className="market-tape-head"><span><i className="market-dot"/> BOLSAS E MERCADOS GLOBAIS</span><span className="market-tape-info">Dados de mercado · sujeitos a atraso · <a href="https://br.tradingview.com/markets/" target="_blank" rel="noopener noreferrer">TradingView</a></span><button type="button" onClick={()=>setShow(!show)} aria-expanded={show}>{show?"Ocultar cotações":"Exibir cotações"}</button></div>
    {show&&<><iframe title="Faixa de cotações TradingView" className="market-tape-frame" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" src={widgetUrl("ticker-tape",config)}/><div className="rate-tape"><span>JUROS EUA <small>Dados diários · FRED</small></span>{assets.filter(a=>"fred" in a).map(a=>{if(!("fred" in a))return null;const latest=rates.data[a.fred]?.at(-1);return <a key={a.code} href={"https://fred.stlouisfed.org/series/"+a.fred} target="_blank" rel="noopener noreferrer">{a.code} <strong>{latest?rateFormat(latest.value):"—"}</strong><small>{latest?shortDate(latest.date):"Consultar fonte"}</small></a>})}</div></>}
  </section>;
}

export function MarketTerminal(){
  const [selected,setSelected]=useState(0);
  const [revision,setRevision]=useState(0);
  const a=assets[selected];
  const rates=useRates();
  const fredId="fred" in a?a.fred:null;
  const interval=a.code.startsWith("US0")||a.code==="US10Y"?"D":"15";
  const config={autosize:true,symbol:a.symbol,interval,timezone:"America/Sao_Paulo",theme:"dark",backgroundColor:"#13171c",gridColor:"rgba(205,215,225,0.11)",style:"1",locale:"br",allow_symbol_change:false,hide_side_toolbar:false,hide_top_toolbar:false,withdateranges:true,details:false,calendar:false,save_image:false,support_host:"https://www.tradingview.com"};
  return <section className="market-terminal" aria-label="Terminal de gráficos de mercado">
    <div className="market-terminal-head"><div><span className="market-overline">GFOXTRADER / TERMINAL</span><h2>{a.code} <span>{a.name}</span></h2></div><span className="market-kind">{a.kind}</span></div>
    <div className="market-symbol-picker" role="group" aria-label="Selecionar ativo">
      {assets.map((item,i)=><button key={item.code} type="button" title={item.name} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{item.code}</button>)}
    </div>
    {fredId?<YieldChart id={fredId} name={a.name} points={rates.data[fredId]||[]} loading={rates.loading}/>:<iframe key={a.symbol+revision} className="market-chart-frame" title={"Gráfico de "+a.name+" por TradingView"} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" src={widgetUrl("advanced-chart",config)}/>}
    <div className="market-terminal-foot"><div>{!fredId&&<><button type="button" onClick={()=>setRevision(v=>v+1)}>Recarregar gráfico</button><a href={symbolUrl(a.symbol)} target="_blank" rel="noopener noreferrer">Dados e gráficos por TradingView</a></>}</div><p>As cotações atualizam conforme a fonte, a sessão e a disponibilidade do ativo. Os índices de bolsa e CFDs de referência são identificados separadamente. Durante feriados ou fora da sessão, pode aparecer a última cotação disponível. Juros do FRED são publicados diariamente; Treasuries não representam a taxa básica do Fed. <a href="https://www.federalreserve.gov/monetarypolicy/openmarket.htm" target="_blank" rel="noopener noreferrer">Taxa oficial do Fed.</a></p></div>
  </section>;
}

const phrases=["Disciplina antes da execução","Contexto antes da decisão","Conhecimento antes do capital","Processo acima da previsão","Visão global. Leitura independente."];
export function BrandRibbon(){
  const [paused,setPaused]=useState(false);
  return <div className="brand-ribbon"><div className="brand-ribbon-viewport"><div className={"brand-ribbon-track"+(paused?" paused":"")}><div className="brand-ribbon-group">{phrases.map(p=><span key={p}>{p}<i aria-hidden="true">✳</i></span>)}</div><div className="brand-ribbon-group" aria-hidden="true">{phrases.map(p=><span key={p}>{p}<i>✳</i></span>)}</div></div></div><button type="button" onClick={()=>setPaused(p=>!p)} aria-pressed={paused}>{paused?"Retomar":"Pausar"} movimento</button></div>;
}


