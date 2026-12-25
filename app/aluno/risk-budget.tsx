"use client";
import {useState} from "react";
const presets=[
 {name:"EUR/USD · contrato de 100.000 EUR (exemplo)",symbol:"EUR/USD",currency:"USD",point:.00001,pip:.0001,tick:.00001,tickValue:1,fx:1,distance:.002,volume:.01,step:.01},
 {name:"XAU/USD · 100 onças por lote (exemplo)",symbol:"XAU/USD",currency:"USD",point:.01,pip:0,tick:.01,tickValue:1,fx:1,distance:2,volume:.01,step:.01},
 {name:"USD/JPY · contrato de 100.000 USD (exemplo)",symbol:"USD/JPY",currency:"JPY",point:.001,pip:.01,tick:.001,tickValue:100,fx:1/150,distance:.2,volume:.01,step:.01},
 {name:"US100 · US$ 1 por ponto/lote (exemplo)",symbol:"US100",currency:"USD",point:.1,pip:0,tick:.1,tickValue:.1,fx:1,distance:20,volume:.01,step:.01},
 {name:"WTI · 100 barris por lote (exemplo)",symbol:"WTI",currency:"USD",point:.01,pip:0,tick:.01,tickValue:1,fx:1,distance:.5,volume:.01,step:.01},
 {name:"UK100 · £1 por ponto/lote (exemplo)",symbol:"UK100",currency:"GBP",point:.1,pip:0,tick:.1,tickValue:.1,fx:1.25,distance:20,volume:.01,step:.01},
 {name:"HK50 · HK$1 por ponto/lote (exemplo)",symbol:"HK50",currency:"HKD",point:.1,pip:0,tick:.1,tickValue:.1,fx:1/7.8,distance:20,volume:.01,step:.01}
];
const fmt=(v:number,d=2)=>Number.isFinite(v)?v.toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
const usd=(v:number)=>"US$ "+fmt(v);
function Numeric({label,value,onChange,max,step="any"}:{label:string;value:number;onChange:(v:number)=>void;max?:number;step?:string}){
 return <label>{label}<input type="number" min="0" max={max} step={step} value={Number.isFinite(value)?value:""} onChange={e=>{const n=Number(e.target.value);onChange(Math.min(max??Number.MAX_SAFE_INTEGER,Math.max(0,Number.isFinite(n)?n:0)))}}/></label>
}
export default function RiskBudget(){
 const [preset,setPreset]=useState(1),[symbol,setSymbol]=useState(presets[1]);
 const [capital,setCapital]=useState(10000),[daily,setDaily]=useState(1),[trade,setTrade]=useState(.25),[closed,setClosed]=useState(35),[open,setOpen]=useState(20),[firm,setFirm]=useState(100),[cost,setCost]=useState(0),[testLots,setTestLots]=useState(.01);
 const {point,pip,tick,tickValue,fx,distance,volume,step,currency}=symbol;
 const valid=capital>0&&daily>0&&trade>0&&point>0&&tick>0&&tickValue>0&&fx>0&&distance>0&&volume>0&&step>0;
 const ceiling=capital*daily/100;
 const remain=Math.max(0,Math.min(ceiling-closed-open,firm));
 const budget=Math.max(0,Math.min(capital*trade/100,remain));
 const ticks=tick>0?Math.ceil(distance/tick-1e-10):0, perTick=tickValue*fx;
 const loss=ticks*perTick+cost;
 const candidate=valid&&loss>0?Math.floor((budget/loss)/step+1e-10)*step:0;
 const lots=candidate+1e-10>=volume?Number(candidate.toFixed(8)):0;
 const planned=lots*loss;
 const maxLoss=budget>0&&valid&&lots>0?planned:0;
 const update=(key:keyof typeof symbol,value:number)=>setSymbol(s=>({...s,[key]:value}));
 return <section className="gt-replay gt-risk-budget" aria-label="Calculadora interativa de capital e lote">
  <div className="gt-replay-head"><div><h4>Calculadora de risco sobre o capital</h4><small>Simulação educacional · moeda da conta: USD</small></div></div>
  <p className="gt-replay-note">O limite diário é um teto de perda planejada de até 5%, não uma meta. Comece com orçamento menor e use o limite mais restritivo do seu contrato. Preencha perdas e exposição do dia sem contar a mesma perda duas vezes.</p>
  <div className="gt-lot-grid">
  <Numeric label="Capital/equity inicial do dia (US$)" value={capital} onChange={setCapital}/>
  <Numeric label="Limite diário pessoal (%) · máx. 5" value={daily} max={5} onChange={setDaily}/>
  <Numeric label="Risco desejado por operação (%)" value={trade} max={5} onChange={setTrade}/>
  <Numeric label="Perdas encerradas no dia (US$)" value={closed} onChange={setClosed}/>
  <Numeric label="Risco das posições abertas desde a entrada (US$)" value={open} onChange={setOpen}/>
  <Numeric label="Margem de perda ainda permitida pela mesa (US$)" value={firm} onChange={setFirm}/>
  </div>
  <div className="gt-risk-metrics"><article><small>Teto pessoal do dia</small><strong>{usd(ceiling)}</strong></article><article><small>Orçamento restante</small><strong>{usd(remain)}</strong></article><article><small>Risco máximo da próxima simulação</small><strong>{usd(budget)}</strong></article></div>
  <h4 style={{marginTop:20}}>Especificação do ativo e frações</h4>
  <label className="gt-risk-select">Escolha um exemplo e ajuste os valores às especificações reais<select value={preset} onChange={e=>{const i=Number(e.target.value);setPreset(i);setSymbol({...presets[i]})}}>{presets.map((p,i)=><option key={p.symbol} value={i}>{p.name}</option>)}</select></label>
  <div className="gt-lot-grid">
   <Numeric label="Tamanho do ponto (precisão)" value={point} onChange={v=>update("point",v)}/>
   <Numeric label="Tamanho do tick" value={tick} onChange={v=>update("tick",v)}/>
   <Numeric label="Tamanho do pip (0 se não aplicável)" value={pip} onChange={v=>update("pip",v)}/>
   <Numeric label={"Valor de 1 tick por lote ("+currency+")"} value={tickValue} onChange={v=>update("tickValue",v)}/>
   <Numeric label={"Conversão · USD por 1 "+currency} value={fx} onChange={v=>update("fx",v)}/>
   <Numeric label="Distância de preço até o stop" value={distance} onChange={v=>update("distance",v)}/>
   <Numeric label="Custo estimado por lote (US$)" value={cost} onChange={setCost}/>
   <Numeric label="Volume mínimo" value={volume} onChange={v=>update("volume",v)}/>
   <Numeric label="Passo de volume" value={step} onChange={v=>update("step",v)}/>
   <Numeric label="Lote para comparar movimentos" value={testLots} onChange={setTestLots}/>
  </div>
  <div className="gt-risk-metrics">
   <article><small>Distância ilustrativa</small><strong>{fmt(ticks,0)} ticks</strong><span>{point>0?fmt(distance/point,2)+" pontos":"—"} · {pip>0?fmt(distance/pip,2)+" pips":"pip não aplicável"}</span></article>
   <article><small>Movimento de 1 tick · {fmt(testLots,2)} lote</small><strong>{usd(perTick*testLots)}</strong><span>{point>0&&tick>0?usd(perTick*point/tick*testLots)+" por unidade de ponto":""}{pip>0&&tick>0?" · "+usd(perTick*pip/tick*testLots)+" por pip":""}</span></article>
   <article><small>Movimento do stop · {fmt(testLots,2)} lote (antes de custos)</small><strong>{usd(ticks*perTick*testLots)}</strong></article>
  </div>
  <div className="gt-lot-result" style={{marginTop:12}}><small>Volume máximo didático pelo orçamento de risco (arredondado para baixo)</small><strong>{valid?fmt(lots,Math.min(8,Math.max(2,Math.ceil(-Math.log10(step))))):"—"} lote</strong><span>Perda planejada aproximada: {usd(maxLoss)}, incluindo custo informado.</span>
  {(!valid||lots<=0)&&<p role="status" style={{color:"#ffc3b7"}}>{!valid?"Preencha especificações válidas.":"Sem orçamento suficiente para uma nova posição no volume mínimo."}</p>}</div>
  <p className="gt-note">Todos os contratos e câmbios acima são exemplos, não cotações atuais. Tick, ponto, pip, tamanho do contrato, valor do tick e moeda de lucro variam conforme o símbolo, o servidor e a corretora. O cálculo não contempla toda regra de margem, drawdown, alavancagem, gaps ou slippage. Não é ordem real.</p>
 </section>
}
