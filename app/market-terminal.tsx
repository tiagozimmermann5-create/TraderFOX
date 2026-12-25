"use client";

import { useState } from "react";

const assets = [
  {code:"XAUUSD",name:"Ouro",symbol:"OANDA:XAUUSD",kind:"Commodity · spot"},
  {code:"EURUSD",name:"Euro / dólar",symbol:"OANDA:EURUSD",kind:"Forex"},
  {code:"USOIL",name:"Petróleo WTI",symbol:"TVC:USOIL",kind:"Commodity · referência"},
  {code:"NAS100",name:"Nasdaq 100",symbol:"FOREXCOM:NSXUSD",kind:"CFD de índice"},
  {code:"GBPUSD",name:"Libra / dólar",symbol:"OANDA:GBPUSD",kind:"Forex"},
  {code:"UK100",name:"Londres · FTSE 100",symbol:"FOREXCOM:UK100",kind:"CFD de índice"},
  {code:"SP500",name:"S&P 500",symbol:"FOREXCOM:SPXUSD",kind:"CFD de índice"},
  {code:"US10Y",name:"Treasury 10 anos",symbol:"TVC:US10Y",kind:"Rendimento em %"},
  {code:"US02Y",name:"Treasury 2 anos",symbol:"TVC:US02Y",kind:"Rendimento em %"},
] as const;

function symbolUrl(symbol:string){return "https://br.tradingview.com/symbols/"+symbol.replace(":","-")+"/";}

// Cross-origin TradingView iframe. Same-origin permission applies only to
// the vendor origin, so its script can read its own cookies but not academy data.
function widgetUrl(type:"ticker-tape"|"advanced-chart",config:object) {
  const extra={width:"100%",height:type==="ticker-tape"?72:"100%",utm_source:"trader-fox.vercel.app",utm_medium:"widget_new",utm_campaign:type};
  return "https://www.tradingview-widget.com/embed-widget/"+type+"/?locale=br#"+encodeURIComponent(JSON.stringify({...config,...extra}));
}
export function MarketTape(){
  const [show,setShow]=useState(true);
  const config={symbols:assets.map(a=>({proName:a.symbol,description:a.name})),showSymbolLogo:true,colorTheme:"dark",isTransparent:false,displayMode:"regular",locale:"br"};
  return <section className="market-tape" aria-label="Cotações de mercados globais">
    <div className="market-tape-head"><span><i className="market-dot"/> MERCADOS GLOBAIS</span><span className="market-tape-info">Dados de mercado · sujeitos a atraso · <a href="https://br.tradingview.com/markets/" target="_blank" rel="noopener noreferrer">TradingView</a></span><button type="button" onClick={()=>setShow(!show)} aria-expanded={show}>{show?"Ocultar cotações":"Exibir cotações"}</button></div>
    {show&&<iframe title="Faixa de cotações TradingView" className="market-tape-frame" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" src={widgetUrl("ticker-tape",config)}/>}
  </section>;
}

export function MarketTerminal(){
  const [selected,setSelected]=useState(0);
  const [revision,setRevision]=useState(0);
  const a=assets[selected];
  const interval=a.code.startsWith("US0")||a.code==="US10Y"?"D":"15";
  const config={autosize:true,symbol:a.symbol,interval,timezone:"America/Sao_Paulo",theme:"dark",backgroundColor:"#101927",gridColor:"rgba(120,150,190,0.12)",style:"1",locale:"br",allow_symbol_change:false,hide_side_toolbar:false,hide_top_toolbar:false,withdateranges:true,details:false,calendar:false,save_image:false,support_host:"https://www.tradingview.com"};
  return <section className="market-terminal" aria-label="Terminal de gráficos de mercado">
    <div className="market-terminal-head"><div><span className="market-overline">GAIN FOX / TERMINAL</span><h2>{a.code} <span>{a.name}</span></h2></div><span className="market-kind">{a.kind}</span></div>
    <div className="market-symbol-picker" role="group" aria-label="Selecionar ativo">
      {assets.map((item,i)=><button key={item.code} type="button" title={item.name} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{item.code}</button>)}
    </div>
    <iframe key={a.symbol+revision} className="market-chart-frame" title={"Gráfico de "+a.name+" por TradingView"} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" src={widgetUrl("advanced-chart",config)}/>
    <div className="market-terminal-foot"><div><button type="button" onClick={()=>setRevision(v=>v+1)}>Recarregar gráfico</button><a href={symbolUrl(a.symbol)} target="_blank" rel="noopener noreferrer">Dados e gráficos por TradingView</a></div><p>As cotações atualizam conforme a fonte, a sessão e a disponibilidade do ativo. Os índices exibidos são CFDs de referência; os rendimentos dos Treasuries não são a taxa básica do Fed. <a href="https://www.federalreserve.gov/monetarypolicy/openmarket.htm" target="_blank" rel="noopener noreferrer">Taxa oficial do Fed.</a></p></div>
  </section>;
}

const phrases=["Disciplina antes da execução","Contexto antes da decisão","Conhecimento antes do capital","Processo acima da previsão","Visão global. Leitura independente."];
export function BrandRibbon(){
  const [paused,setPaused]=useState(false);
  return <div className="brand-ribbon"><div className="brand-ribbon-viewport"><div className={"brand-ribbon-track"+(paused?" paused":"")}><div className="brand-ribbon-group">{phrases.map(p=><span key={p}>{p}<i aria-hidden="true">✳</i></span>)}</div><div className="brand-ribbon-group" aria-hidden="true">{phrases.map(p=><span key={p}>{p}<i>✳</i></span>)}</div></div></div><button type="button" onClick={()=>setPaused(p=>!p)} aria-pressed={paused}>{paused?"Retomar":"Pausar"} movimento</button></div>;
}
