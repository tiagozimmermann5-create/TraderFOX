"use client";
import {useEffect,useRef,useState} from "react";
import type {PointerEvent as ReactPointerEvent} from "react";
import LessonAudio from "./lesson-audio";
const loginSteps=[
 ["1. Obtenha a plataforma","Baixe MT5 ou MT4 pelo site oficial ou pelo link da sua mesa/corretora. Verifique se é a plataforma correta."],
 ["2. Abra a conexão de conta","No desktop, use Arquivo → Login da Conta de Negociação. Se necessário, pesquise a instituição ou o servidor na opção Abrir uma conta."],
 ["3. Preencha as credenciais","Digite o número da conta de negociação, a senha de negociação (não a senha de investidor) e o servidor fornecido pela mesa ou corretora."],
 ["4. Confira a conta","Confira tipo de conta, servidor, saldo de demonstração e conexão. Se falhar, revise plataforma, servidor e credenciais; não compartilhe senhas."]
];
const tradeSteps=[
 ["1. Escolha símbolo e volume","Abra Observação do Mercado e escolha o símbolo autorizado. Abra Nova Ordem ou pressione F9 no desktop. Confira a especificação e defina o volume conforme seu orçamento."],
 ["2. Defina a direção","Buy é comprar; Sell é vender. No exemplo Buy, possíveis ganhos correspondem à alta do preço; no Sell, à queda."],
 ["3. Informe Stop Loss e Take Profit","Preencha SL e TP antes de enviar, quando o terminal permitir. Buy: SL abaixo da entrada e TP acima. Sell: SL acima e TP abaixo."],
 ["4. Confirme a ordem e a posição","A ordem pode executar a outro preço. Confirme símbolo, volume e posição na área Negociação. Não use ordens reais na prática."],
 ["5. Arraste as linhas no gráfico","Ative a exibição dos níveis de negociação. Clique e arraste as linhas SL/TP (ou a linha da posição para criar níveis, quando permitido). Confirme a alteração ou use Modificar posição."],
 ["6. Confira ganho e perda estimados","Neste exemplo didático com 0,01 lote e 100 onças por lote, cada US$ 1 de variação do ouro equivale a US$ 1 de resultado. O terminal pode exibir estimativas em pontos e moeda da conta; confira o valor e os níveis confirmados."]
];
const format=(n:number)=>n.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const entry=2000, low=1993, high=2007;
const y=(n:number)=>25+(high-n)*240/(high-low);
const price=(ypos:number)=>high-(ypos-25)*(high-low)/240;
export default function PlatformTutorial(){
 const [mode,setMode]=useState<"login"|"trade">("login"),[idx,setIdx]=useState(0),[playing,setPlaying]=useState(false);
 const [direction,setDirection]=useState<"buy"|"sell">("buy"),[sl,setSl]=useState(1998),[tp,setTp]=useState(2004),[drag,setDrag]=useState<"sl"|"tp"|null>(null);
 const [confirmed,setConfirmed]=useState(false);
 const svgRef=useRef<SVGSVGElement>(null);
 const steps=mode==="login"?loginSteps:tradeSteps;
 useEffect(()=>{if(!playing)return;const timer=window.setTimeout(()=>{if(idx<steps.length-1)setIdx(i=>i+1);else setPlaying(false)},5500);return()=>window.clearTimeout(timer)},[idx,playing,steps.length]);
 function change(m:"login"|"trade"){setMode(m);setIdx(0);setPlaying(false);setConfirmed(false)}
 function chooseDirection(d:"buy"|"sell"){setDirection(d);setSl(d==="buy"?1998:2002);setTp(d==="buy"?2004:1996);setConfirmed(false)}
 function clamp(kind:"sl"|"tp",p:number){const above=direction==="buy"?kind==="tp":kind==="sl";return Math.round(Math.min(above?high:entry-.1,Math.max(above?entry+.1:low,p))*100)/100;}
 function setLevel(kind:"sl"|"tp",p:number){(kind==="sl"?setSl:setTp)(clamp(kind,p));setConfirmed(false)}
 function dragStart(e:ReactPointerEvent<SVGGElement>,kind:"sl"|"tp"){e.preventDefault();e.stopPropagation();setDrag(kind);e.currentTarget.setPointerCapture(e.pointerId);setPlaying(false)}
 function dragMove(e:ReactPointerEvent<SVGSVGElement>){if(!drag||!svgRef.current)return;const rect=svgRef.current.getBoundingClientRect();if(!rect.height)return;const py=(e.clientY-rect.top)*300/rect.height;setLevel(drag,price(py))}
 const selected=steps[idx];
 return <section className="gt-replay gt-platform-tutorial" aria-label="Tutoriais animados de plataforma">
  <div className="gt-replay-head"><div><h4>MetaTrader · tutoriais de navegação e ordens</h4><small>Demonstração animada própria da Academy, não é uma gravação nem uma reprodução do aplicativo.</small></div></div>
  <div className="gt-actions"><button type="button" className={"gt-button"+(mode==="login"?"":" gt-secondary")} onClick={()=>change("login")} aria-pressed={mode==="login"}>1. Conectar conta</button><button type="button" className={"gt-button"+(mode==="trade"?"":" gt-secondary")} onClick={()=>change("trade")} aria-pressed={mode==="trade"}>2. Buy / Sell · SL e TP</button></div>
  <div className="gt-tutorial-frame">
  {mode==="login"?<div className="gt-tutorial-login">
   <div className={"gt-tutorial-item "+(idx===0?"is-current":"")}><small>Instalação</small><strong>MT5 / MT4</strong><span>Terminal indicado pela instituição</span></div>
   <div className={"gt-tutorial-item "+(idx===1?"is-current":"")}><small>Arquivo</small><strong>Login da conta de negociação</strong><span>Pesquisar servidor se necessário</span></div>
   <div className={"gt-tutorial-item "+(idx===2?"is-current":"")}><small>Credenciais fictícias · exemplo</small><div className="gt-mock-field">Conta: 12345678</div><div className="gt-mock-field">Senha: ••••••••</div><div className="gt-mock-field">Servidor: EXEMPLO-DEMO</div></div>
   <div className={"gt-tutorial-item "+(idx===3?"is-current":"")}><small>Conexão</small><strong>{idx>=3?"● Conta demo conectada":"○ Aguardando confirmação"}</strong><span>Verifique servidor e tipo da conta</span></div>
  </div>:<>
   <div className="gt-tutorial-order"><div><small>Instrumento ilustrativo</small><strong>XAU/USD · 0,01 lote</strong></div><div className="gt-actions"><button type="button" className={"gt-button"+(direction==="buy"?"":" gt-secondary")} onClick={()=>chooseDirection("buy")}>Buy · Comprar</button><button type="button" className={"gt-button"+(direction==="sell"?"":" gt-secondary")} onClick={()=>chooseDirection("sell")}>Sell · Vender</button></div></div>
   <svg ref={svgRef} onPointerMove={dragMove} onPointerUp={()=>setDrag(null)} onPointerCancel={()=>setDrag(null)} viewBox="0 0 640 300" role="img" aria-label="Gráfico demonstrativo de entrada, Stop Loss e Take Profit; arraste as linhas ou ajuste pelos campos" style={{touchAction:"none"}}>
   <rect x="0" y="0" width="640" height="300" rx="10" fill="#111b27"/>
   {[1994,1996,1998,2000,2002,2004,2006].map(n=><g key={n}><line x1="12" x2="540" y1={y(n)} y2={y(n)} stroke="#33475c" strokeDasharray="4 5"/><text x="628" y={y(n)+4} textAnchor="end" fontSize="11" fill="#b8cadd">{format(n)}</text></g>)}
   <rect x="15" y={Math.min(y(tp),y(entry))} width="521" height={Math.abs(y(tp)-y(entry))} fill="#59c7aa" fillOpacity=".10"/><rect x="15" y={Math.min(y(sl),y(entry))} width="521" height={Math.abs(y(sl)-y(entry))} fill="#ee7988" fillOpacity=".10"/>
   {[1996.9,1997.4,1997.1,1998.6,1999.2,1998.9,1999.8,2000,1999.4,2000.2].map((v,i)=>{const o=i? [1996.9,1997.4,1997.1,1998.6,1999.2,1998.9,1999.8,2000,1999.4,2000.2][i-1]:1996.2;const color=v>=o?"#69c9b1":"#ed7b8d";const x=42+i*36;return <g key={i}><line x1={x} x2={x} y1={y(Math.max(v,o)+.32)} y2={y(Math.min(v,o)-.3)} stroke={color} strokeWidth="2"/><rect x={x-7} y={Math.min(y(o),y(v))} width="14" height={Math.max(2,Math.abs(y(o)-y(v)))} fill={color}/></g>})}
   <line x1="12" x2="540" y1={y(entry)} y2={y(entry)} stroke="#a2c8f2" strokeWidth="1.5" strokeDasharray="5 4"/><text x="16" y={y(entry)-7} fill="#d9eaff" fontSize="12">Entrada {format(entry)}</text>
   {([{kind:"sl",level:sl,color:"#ee7988",label:"SL"},{kind:"tp",level:tp,color:"#63d2b4",label:"TP"}] as const).map(l=><g key={l.kind} onPointerDown={e=>dragStart(e,l.kind)} style={{cursor:"ns-resize",touchAction:"none"}}><line x1="12" x2="540" y1={y(l.level)} y2={y(l.level)} stroke="transparent" strokeWidth="25"/><line x1="12" x2="540" y1={y(l.level)} y2={y(l.level)} stroke={l.color} strokeWidth="2.5"/><rect x="412" y={y(l.level)-11} width="131" height="22" rx="4" fill={l.color}/><text x="420" y={y(l.level)+4} fontSize="11" fill="#122032" fontWeight="700">{l.label} {format(l.level)} ↕</text></g>)}
   <text x="16" y="288" fill="#a0b6ca" fontSize="11">Simulação de preço, não mercado ao vivo</text>
   </svg>
   <div className="gt-lot-grid"><label>Stop Loss (SL)<input type="number" step=".1" value={sl} onChange={e=>setLevel("sl",Number(e.target.value)||entry)}/></label><label>Take Profit (TP)<input type="number" step=".1" value={tp} onChange={e=>setLevel("tp",Number(e.target.value)||entry)}/></label><label>Perda potencial antes dos custos<strong style={{color:"#f7a0a8"}}>−US$ {format(Math.abs(sl-entry))}</strong></label><label>Ganho potencial antes dos custos<strong style={{color:"#6cd9ba"}}>+US$ {format(Math.abs(tp-entry))}</strong></label></div>
   <button type="button" className="gt-button gt-secondary" onClick={()=>setConfirmed(true)}>{confirmed?"✓ Níveis confirmados na simulação":"Confirmar alteração simulada"}</button>
   <p className="gt-note">Nenhuma ordem real é enviada; os valores dependem do contrato e podem variar na execução.</p>
  </>}
  </div>
  <div className="gt-tutorial-caption"><small>Etapa {idx+1} de {steps.length}</small><h4>{selected[0]}</h4><p>{selected[1]}</p></div>
  <div className="gt-replay-controls"><button type="button" className="gt-button" disabled={playing} onClick={()=>{if(idx===steps.length-1)setIdx(0);setPlaying(true)}}>▶ Reproduzir tutorial</button><button type="button" className="gt-button gt-secondary" disabled={!playing} onClick={()=>setPlaying(false)}>Pausar</button><button type="button" className="gt-button gt-secondary" disabled={idx===0} onClick={()=>{setPlaying(false);setIdx(i=>i-1)}}>← Etapa</button><button type="button" className="gt-button gt-secondary" disabled={idx===steps.length-1} onClick={()=>{setPlaying(false);setIdx(i=>i+1)}}>Etapa →</button></div>
  <input type="range" min={0} max={steps.length-1} value={idx} aria-label="Etapa do tutorial" onChange={e=>{setPlaying(false);setIdx(Number(e.target.value))}}/>
  <LessonAudio key={mode} text={steps.map(s=>s.join(". ")).join(". ")}/>
  <div className="gt-source-links"><a href="https://www.metatrader5.com/pt/download" target="_blank" rel="noreferrer">Download oficial MT5 ↗</a><a href="https://www.metatrader4.com/en/download" target="_blank" rel="noreferrer">Download MT4 ↗</a><a href="https://www.metatrader5.com/pt/terminal/help/startworking/authorization" target="_blank" rel="noreferrer">Manual de login ↗</a><a href="https://www.metatrader5.com/pt/terminal/help/trading/performing_deals" target="_blank" rel="noreferrer">Manual de operações ↗</a><a href="https://www.metatrader5.com/pt/metaeditor/help/video_guides" target="_blank" rel="noreferrer">Vídeos oficiais MetaTrader ↗</a></div>
 </section>
}
