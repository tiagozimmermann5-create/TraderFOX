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

// The external script runs in an isolated, opaque-origin iframe, never in
// the academy's authenticated document. Only our fixed widget settings enter it.
function widgetDocument(type:"ticker-tape"|"advanced-chart",config:object,link:string) {
  return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{height:100%;margin:0;background:#101927;color:#a9bbd2;font:12px Arial,sans-serif} .tradingview-widget-container{height:100%;width:100%;position:relative}.tradingview-widget-container__widget{height:calc(100% - 21px)}.tradingview-widget-copyright{height:21px;display:flex;align-items:center;justify-content:center;gap:4px;background:#101927} a{color:#e4bb70;text-decoration:none}.loading{position:absolute;inset:0 0 21px;display:grid;place-items:center;pointer-events:none;z-index:0;color:#a2b1c8}.tradingview-widget-container__widget{position:relative;z-index:1}iframe{display:block}</style></head><body><div class="tradingview-widget-container"><div class="loading">Carregando dados de mercado…</div><div class="tradingview-widget-container__widget"></div><div class="tradingview-widget-copyright"><a href="'+link+'" target="_blank" rel="noopener nofollow">Dados e gráficos por TradingView</a></div><script src="https://s3.tradingview.com/external-embedding/embed-widget-'+type+'.js" async>'+JSON.stringify(config).replace(/</g,"\\u003c")+'</script></div></body></html>';
}

export function MarketTape(){
  const [show,setShow]=useState(true);
  const config={symbols:assets.map(a=>({proName:a.symbol,description:a.name})),showSymbolLogo:true,colorTheme:"dark",isTransparent:false,displayMode:"regular",locale:"br"};
  return <section className="market-tape" aria-label="Cotações de mercados globais">
    <div className="market-tape-head"><span><i className="market-dot"/> MERCADOS GLOBAIS</span><span className="market-tape-info">Dados de mercado · sujeitos a atraso</span><button type="button" onClick={()=>setShow(!show)} aria-expanded={show}>{show?"Ocultar cotações":"Exibir cotações"}</button></div>
    {show&&<iframe title="Faixa de cotações TradingView" className="market-tape-frame" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" srcDoc={widgetDocument("ticker-tape",config,"https://br.tradingview.com/markets/")}/>}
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
    <iframe key={a.symbol+revision} className="market-chart-frame" title={"Gráfico de "+a.name+" por TradingView"} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" srcDoc={widgetDocument("advanced-chart",config,symbolUrl(a.symbol))}/>
    <div className="market-terminal-foot"><div><button type="button" onClick={()=>setRevision(v=>v+1)}>Recarregar gráfico</button><a href={symbolUrl(a.symbol)} target="_blank" rel="noopener noreferrer">Abrir na TradingView</a></div><p>As cotações atualizam conforme a fonte, a sessão e a disponibilidade do ativo. Os índices exibidos são CFDs de referência; os rendimentos dos Treasuries não são a taxa básica do Fed. <a href="https://www.federalreserve.gov/monetarypolicy/openmarket.htm" target="_blank" rel="noopener noreferrer">Taxa oficial do Fed.</a></p></div>
  </section>;
}

const phrases=["Disciplina antes da execução","Contexto antes da decisão","Conhecimento antes do capital","Processo acima da previsão","Visão global. Leitura independente."];
export function BrandRibbon(){
  const [paused,setPaused]=useState(false);
  return <div className="brand-ribbon"><div className="brand-ribbon-viewport"><div className={"brand-ribbon-track"+(paused?" paused":"")}><div className="brand-ribbon-group">{phrases.map(p=><span key={p}>{p}<i aria-hidden="true">✳</i></span>)}</div><div className="brand-ribbon-group" aria-hidden="true">{phrases.map(p=><span key={p}>{p}<i>✳</i></span>)}</div></div></div><button type="button" onClick={()=>setPaused(p=>!p)} aria-pressed={paused}>{paused?"Retomar":"Pausar"} movimento</button></div>;
}
