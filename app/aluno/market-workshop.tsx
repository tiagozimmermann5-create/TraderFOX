"use client";
import {useEffect,useMemo,useState} from "react";
const colors=["#3b9bff","#ff535e","#f5d84e","#b389ef","#fff"];
const periods=[9,14,21,50,200];
const frames=[["D1",1440,"Direção macro"],["H4",240,"Estrutura dominante"],["H1",60,"Contexto intradiário"],["M30",30,"Estrutura intermediária"],["M15",15,"Zona de interesse"],["M5",5,"Confirmação"],["M1",1,"Execução e ruído"]] as const;
type C={o:number;h:number;l:number;c:number};
function Candle({v,x,y,w=13}:{v:C;x:number;y:(v:number)=>number;w?:number}){
 const color=v.c>=v.o?"#36d5a2":"#f56c76";
 return <g><line x1={x} x2={x} y1={y(v.h)} y2={y(v.l)} stroke={color} strokeWidth="1.7"/><rect x={x-w/2} y={Math.min(y(v.o),y(v.c))} width={w} height={Math.max(2,Math.abs(y(v.o)-y(v.c)))} fill={color} rx="1"/></g>
}
function useReplay(total:number,initial:number){
 const [n,setN]=useState(initial),[play,setPlay]=useState(false);
 useEffect(()=>{if(!play)return;const id=setInterval(()=>setN(v=>Math.min(v+1,total)),450);return()=>clearInterval(id)},[play,total]);
 useEffect(()=>{if(n===total)setPlay(false)},[n,total]);
 return {n,play,setN,setPlay,toggle:()=>{if(play)setPlay(false);else{if(n===total)setN(1);setPlay(true)}}};
}
function Replay({r,total}:{r:ReturnType<typeof useReplay>;total:number}){return <div className="workshop-controls"><button onClick={r.toggle}>{r.play?"Pausar":r.n===total?"Animar novamente":"Animar"}</button><button onClick={()=>{r.setPlay(false);r.setN(Math.max(1,r.n-1))}} disabled={r.n===1}>− vela</button><button onClick={()=>{r.setPlay(false);r.setN(Math.min(total,r.n+1))}} disabled={r.n===total}>+ vela</button><span>{r.n}/{total} velas</span></div>}
const cases=[
 {name:"Anatomia: alta",vals:[{o:35,c:68,h:86,l:12}],detail:"Abertura embaixo do corpo e fechamento acima. Pavios mostram máxima e mínima, não necessariamente ordens institucionais."},
 {name:"Anatomia: baixa",vals:[{o:68,c:35,h:86,l:12}],detail:"Abertura no topo do corpo, fechamento embaixo. O corpo indica deslocamento líquido; os pavios mostram extremos."},
 {name:"Martelo",vals:[{o:85,c:75,h:89,l:64},{o:74,c:60,h:78,l:55},{o:59,c:65,h:69,l:29}],detail:"Depois de queda, corpo pequeno perto da máxima e pavio inferior longo: possível rejeição. Aguarde confirmação da estrutura."},
 {name:"Estrela cadente",vals:[{o:32,c:46,h:50,l:28},{o:46,c:63,h:66,l:42},{o:65,c:59,h:95,l:55}],detail:"Depois de alta, corpo pequeno perto da mínima e pavio superior longo: possível rejeição. Não é venda automática."},
 {name:"Engolfo de alta",vals:[{o:82,c:70,h:86,l:66},{o:69,c:53,h:74,l:50},{o:48,c:76,h:80,l:44}],detail:"O corpo comprador engloba o corpo vendedor anterior. Observe a zona de demanda e a continuação."},
 {name:"Engolfo de baixa",vals:[{o:35,c:47,h:49,l:29},{o:47,c:65,h:70,l:42},{o:70,c:42,h:75,l:38}],detail:"O corpo vendedor engloba o corpo comprador anterior. Observe a zona de oferta e a continuação."},
 {name:"Doji",vals:[{o:38,c:65,h:72,l:32},{o:58,c:59,h:90,l:24}],detail:"Abertura e fechamento quase iguais. Indecisão ou equilíbrio temporário; o contexto define sua utilidade."},
 {name:"Pin bar",vals:[{o:75,c:60,h:79,l:55},{o:59,c:65,h:70,l:18}],detail:"Pavio longo e corpo pequeno sinalizam rejeição de um extremo. Pode falhar, especialmente contra o contexto maior."}
];
export function PatternsLab(){
 const [idx,setIdx]=useState(0);const item=cases[idx],y=(v:number)=>195-v*1.7;
 const single=item.vals.length===1,v=item.vals[0],amp=y(v.l)-y(v.h);
 return <section className="market-workshop"><h4>Pavios e padrões de candles</h4><div className="workshop-controls">{cases.map((p,i)=><button key={p.name} aria-pressed={idx===i} onClick={()=>setIdx(i)}>{p.name}</button>)}</div>
 <svg viewBox="0 0 550 230" role="img" aria-label={item.name+" com candles e pavios"}><rect width="550" height="230" rx="10" fill="#0b1523"/>{[30,50,70,90].map(i=><line x1="25" x2="525" y1={y(i)} y2={y(i)} stroke="#233850" strokeDasharray="4 5" key={i}/>)}
 {item.vals.map((x,i)=><Candle key={i} v={x} x={single?225:100+i*145} y={y} w={single?65:44}/>)}
 {single?<>{[[v.h,"H · Máxima"],[v.o,"O · Abertura"],[v.c,"C · Fechamento"],[v.l,"L · Mínima"]].map(([price,label])=><g key={label}><line x1="260" x2="350" y1={y(Number(price))} y2={y(Number(price))} stroke="#a5bbd2" strokeDasharray="3 4"/><text x="356" y={y(Number(price))+4} fill="#d9e6f6" fontSize="12">{label}</text></g>)}<text x="18" y={y(v.h)+16} fill="#c5d9e9" fontSize="12">Pavio superior</text><line x1="120" x2="225" y1={y(v.h)+12} y2={y(v.h)+12} stroke="#e4bb70"/><text x="18" y={y(v.l)-9} fill="#c5d9e9" fontSize="12">Pavio inferior</text><line x1="120" x2="225" y1={y(v.l)-13} y2={y(v.l)-13} stroke="#e4bb70"/><text x="20" y={y(v.h)+amp/2} fill="#e4bb70" fontSize="13">Corpo</text></>:<text x="275" y="213" fill="#c6d2e3" textAnchor="middle" fontSize="13">Formação hipotética · observe o contexto anterior</text>}
 </svg><p><strong>{item.name}:</strong> {item.detail}</p></section>
}
const basePrice=(i:number,down:boolean)=>100+(down?-1:1)*(i*.00010+5*Math.sin(i/18500)+1.7*Math.sin(i/350)+.65*Math.sin(i/39)+.10*Math.sin(i/2.7));
// All timeframes aggregate an identical, deterministic synthetic minute series.
function buildFrames(down:boolean){
 const end=1440*244, prices=Float64Array.from({length:end+1},(_,i)=>basePrice(i,down));
 return frames.map(([name,step,desc])=>{
 const cs:C[]=[];const start=end-step*240;
 for(let i=start;i<end;i+=step){let hi=prices[i],lo=prices[i];for(let j=i+1;j<=i+step;j++){hi=Math.max(hi,prices[j]);lo=Math.min(lo,prices[j])}cs.push({o:prices[i],c:prices[i+step],h:hi+.025,l:lo-.025})}
 const ma=periods.map(p=>{let prev=cs[0].c;return cs.map(c=>prev=prev+(c.c-prev)*2/(p+1))});
 return {name,desc,cs,ma};
 });
}
export function MultiTimeLab(){
 const [active,setActive]=useState(false),[down,setDown]=useState(false),[idx,setIdx]=useState(0);
 return <section className="market-workshop"><h4>O tempo gráfico maior orienta o menor</h4><p>Primeiro D1 → H4 → H1. Depois M30 → M15 para localizar a estrutura; M5 e M1 refinam a execução. Evite operar contra o alinhamento predominante quando essa for sua metodologia. Se houver conflito, aguarde em vez de presumir uma reversão.</p>
 {!active?<button className="btn" onClick={()=>setActive(true)}>Abrir laboratório multitemporal</button>:<MultiChart down={down} setDown={setDown} idx={idx} setIdx={setIdx}/>}
 <p className="gf-note">O maior tempo gráfico é o contexto, não um comando infalível; a direção pode mudar. M1 costuma ter maior ruído relativo. Os dados são inteiramente simulados.</p></section>
}
function MultiChart({down,setDown,idx,setIdx}:{down:boolean;setDown:(v:boolean)=>void;idx:number;setIdx:(v:number)=>void}){
 const data=useMemo(()=>buildFrames(down),[down]),r=useReplay(32,32),a=data[idx],cs=a.cs.slice(-32),ma=a.ma.map(s=>s.slice(-32));
 const vals=[...cs.flatMap(c=>[c.h,c.l]),...ma.flat()],m=Math.min(...vals),M=Math.max(...vals),y=(v:number)=>16+(M-v)/(M-m||1)*185,x=(i:number)=>37+i*15.3;
 return <><div className="workshop-controls"><button aria-pressed={!down} onClick={()=>{setDown(false);r.setN(32)}}>Cenário comprador</button><button aria-pressed={down} onClick={()=>{setDown(true);r.setN(32)}}>Cenário vendedor</button></div><div className="frame-grid">{data.map((f,i)=>{const long=f.ma[4],rise=long.at(-1)!>long.at(-5)!;return <button key={f.name} onClick={()=>{setIdx(i);r.setN(32);r.setPlay(false)}} aria-pressed={idx===i}><strong>{f.name}</strong><small>{f.desc}</small><span style={{color:rise?"#36d5a2":"#ff7884"}}>EMA 200 {rise?"↗":"↘"}</span></button>})}</div>
 <div className="workshop-controls">{periods.map((p,i)=><span key={p} style={{color:colors[i]}}>{p===50?"⋯":"━"} EMA {p}</span>)}</div>
 <svg viewBox="0 0 550 230" role="img" aria-label={"Candles simulados "+a.name+" com EMAs"}><rect width="550" height="230" rx="8" fill="#0b1523"/>{[0,1,2,3,4].map(i=><line x1="25" x2="530" y1={20+i*44} y2={20+i*44} stroke="#293a52" strokeDasharray="4 5" key={i}/>)}{cs.slice(0,r.n).map((v,i)=><Candle key={i} v={v} x={x(i)} y={y} w={8}/>)}{ma.map((s,i)=><polyline key={i} points={s.slice(0,r.n).map((v,j)=>x(j)+","+y(v)).join(" ")} stroke={colors[i]} fill="none" strokeWidth={i===3?3.6:1.8} strokeDasharray={i===3?"2 6":undefined} strokeLinecap="round"/>)}<text x="275" y="220" textAnchor="middle" fill="#bbcfe6" fontSize="13">{a.name} · janela histórica simulada</text></svg><Replay r={r} total={32}/><p>Mesmo histórico de minutos, agregado em sete períodos; o último candle de cada janela termina no mesmo instante sintético. O replay mostra a janela selecionada. A inclinação da EMA 200 acima resume os últimos candles de cada período.</p></>
}
export function ShipLab(){
 const [playing,setPlaying]=useState(false),[course,setCourse]=useState("alta");
 return <section className="market-workshop"><h4>O navio gigante e seu rastro</h4><p>EMA 200 = grande navio: direção mais suave, maior inércia. EMA 9 e 14 = jet skis: viram rápido e oscilam em torno do movimento maior. EMA 21 e EMA 50 representam embarcações intermediárias. O rastro ilustra a continuidade, não uma promessa de direção futura.</p>
 <div className="workshop-controls"><button onClick={()=>setPlaying(!playing)}>{playing?"Pausar animação":"Animar navio e jet skis"}</button><button aria-pressed={course==="alta"} onClick={()=>setCourse("alta")}>Trajetória de alta</button><button aria-pressed={course==="baixa"} onClick={()=>setCourse("baixa")}>Trajetória de baixa</button></div>
 <div className={"ship-ocean"+(playing?" sailing":"")+(course==="baixa"?" reverse-course":"")} role="img" aria-label="Diagrama de um cargueiro grande deixando um rastro largo de ondas, com jet skis oscilando próximos">
 <div className="ship-route"><div className="ship-wake"><i/><i/><i/><i/></div><div className="cargo-ship"><div className="ship-bridge"/><div className="ship-containers"><i/><i/><i/><i/><i/><i/></div></div><div className="jet j9"><span>9</span></div><div className="jet j14"><span>14</span></div><div className="jet j21"><span>21</span></div><div className="jet j50"><span>50</span></div></div><span className="ship-label">EMA 200 · direção predominante</span><span className="wake-label">Rastro de ondas · continuidade</span></div>
 <div className="workshop-controls">{periods.map((p,i)=><span key={p} style={{color:colors[i]}}>● EMA {p}</span>)}</div><p className="gf-note">A EMA 200 não mede diretamente capital bancário: ela é uma média de preços. Em D1, representa 200 períodos diários; em M1, 200 períodos de um minuto. O navio maior é o contexto temporal maior.</p></section>
}
const concepts=[["Liquidez","Identifique máximas e mínimas relevantes onde pode haver concentração de ordens. O gráfico não revela as ordens reais."],["Supply / Demand","Origem de deslocamento comprador ou vendedor. O reteste de uma região pode falhar."],["BOS","Rompimento de estrutura na direção vigente; defina o pivô e valide o fechamento."],["CHoCH / MSS","Mudança de caráter ou deslocamento contra a estrutura vigente; hipótese de mudança, não reversão certa."],["FVG","Desequilíbrio entre três velas: espaço entre máxima da primeira e mínima da terceira, ou o inverso."],["POI / POC","POI é ponto de interesse; POC é nível de maior volume de um perfil definido, não é sinônimo de POI."],["ICT / SMC","ICT (Inner Circle Trader) é uma abordagem específica; SMC (Smart Money Concepts) reúne convenções semelhantes. Nenhuma delas identifica comprovadamente quem negociou pelos candles."]];
export function SmartMoneyLab(){
 const [step,setStep]=useState(0),[short,setShort]=useState(false);
 const raw=[{o:105,h:108,l:103,c:106},{o:106,h:110,l:105,c:109},{o:109,h:110,l:103,c:104},{o:104,h:105,l:99,c:102},{o:102,h:109,l:101,c:108},{o:108,h:117,l:107,c:115},{o:115,h:120,l:113,c:118},{o:118,h:119,l:109,c:111},{o:111,h:112,l:104,c:106},{o:106,h:116,l:105,c:114},{o:114,h:121,l:112,c:120}];
 const cs=short?raw.map(v=>({o:220-v.o,c:220-v.c,h:220-v.l,l:220-v.h})):raw,y=(v:number)=>17+(124-v)*7,x=(i:number)=>42+i*46;
 const limit=[3,4,7,7,7,9,11][step],zone=short?["Supply",116,121]:["Demand",99,104],top=y(Number(zone[2])),bottom=y(Number(zone[1]));
 return <section className="market-workshop"><h4>Smart Money Concepts (SMC) e ICT — fluxo e estrutura</h4><p>Interprete possíveis rastros institucionais combinando liquidez, deslocamento, zonas e estrutura. Não há prova direta de fluxo bancário em um gráfico OHLC.</p><div className="workshop-controls"><button aria-pressed={!short} onClick={()=>setShort(false)}>Alta · Demand</button><button aria-pressed={short} onClick={()=>setShort(true)}>Baixa · Supply</button></div><div className="workshop-controls">{concepts.map(([name],i)=><button key={name} aria-pressed={step===i} onClick={()=>setStep(i)}>{name}</button>)}</div>
 <svg viewBox="0 0 550 220" role="img" aria-label="Estrutura de liquidez e zona institucional hipotética"><rect width="550" height="220" rx="8" fill="#0b1523"/>{[100,105,110,115,120].map(v=><line x1="16" x2="534" y1={y(v)} y2={y(v)} stroke="#2c4059" strokeDasharray="4 5" key={v}/>)}{step>=1&&<g><rect x={x(3)-16} y={top} width={350} height={bottom-top} fill={short?"#b85365":"#25a987"} opacity=".26" stroke={short?"#ff7481":"#45dbad"}/><text x="530" y={top+13} textAnchor="end" fill="#dceef3" fontSize="13">{zone[0]}</text></g>}
 <line x1="20" x2="530" y1={y(short?110:110)} y2={y(short?110:110)} stroke="#f5d84e" strokeDasharray="6 5"/><text x="530" y={y(110)-7} textAnchor="end" fill="#f5d84e" fontSize="12">{step<2?"Liquidez":"BOS / referência"}</text>
 {step>=4&&<rect x={x(4)} y={y(short?111:113)} width="141" height={Math.abs(y(109)-y(113))} fill="#b389ef" opacity=".28" stroke="#b389ef"/>}{cs.slice(0,limit).map((v,i)=><Candle key={i} v={v} x={x(i)} y={y} w={17}/>)}<text x="275" y="212" fill="#b9cbe1" fontSize="12" textAnchor="middle">Exemplo didático · não é recomendação</text></svg>
 <p><strong>{concepts[step][0]}:</strong> {concepts[step][1]}</p><div className="workshop-controls"><button onClick={()=>setStep((step+1)%concepts.length)}>Próxima etapa →</button></div><p className="gf-note">Entrada hipotética: considere o reteste, validação em tempo menor, ponto de invalidação e gestão de risco. Uma zona pode ser atravessada ou nunca revisitada; não use os termos como sinais automáticos.</p></section>
}

const structures=[
 {name:"Bandeira de alta",points:[98,99,101,103,106,110,114,118,117,115,116,114,115,113,114,117,120,123,121,125],marks:[[7,"Impulso"],[13,"Retração"],[16,"Rompimento"]],lines:[[7,118.6,14,114.6],[8,115.5,14,112.5]],desc:"Impulso comprador seguido de consolidação inclinada contra a alta. Observe rompimento confirmado, eventual reteste e invalidação abaixo da estrutura."},
 {name:"Bandeira de baixa",points:[126,125,123,121,118,114,110,106,107,109,108,110,109,111,110,107,104,101,103,99],marks:[[7,"Impulso"],[13,"Retração"],[16,"Rompimento"]],lines:[[7,106.6,14,111.6],[8,105,14,108]],desc:"Impulso vendedor seguido de repique ou consolidação de alta. Observe se o rompimento inferior sustenta a estrutura vendedora."},
 {name:"Triângulo simétrico",points:[110,114,106,119,102,116,104,114,106,112,108,111,109,110,109.5,113,115,118,117,121],marks:[[3,"Topo"],[4,"Fundo"],[15,"Saída"]],lines:[[3,119,14,110],[4,102,14,109.5]],desc:"Topos descendentes e fundos ascendentes comprimem o preço. Pode romper para qualquer lado: avalie fechamento e reteste."},
 {name:"Pivôs e retração",points:[100,102,104,107,110,114,118,122,125,123,120,117,114,112.5,114,118,122,126,128,130],marks:[[8,"Topo"],[13,"Fundo"],[17,"Pivô de alta"]],lines:[],desc:"Meça o impulso entre o fundo e o topo. Retrações de 38,2%, 50% e 61,8% são referências, não suportes garantidos. Um fundo mais alto seguido de quebra do topo pode configurar pivô de alta.",fib:[100,125]},
 {name:"Pivô de baixa",points:[130,128,125,121,118,114,110,106,103,105,108,111,115,116,114,110,106,102,99,96],marks:[[8,"Fundo"],[13,"Topo menor"],[17,"Pivô de baixa"]],lines:[],desc:"Após queda, o repique forma topo descendente e o preço rompe a mínima anterior. O cenário é invalidado se contrariar a estrutura definida.",fib:[130,103]},
 {name:"Elliott · 1–5 e ABC",points:[100,104,109,113,108,105,111,118,125,131,125,122,127,133,137,130,125,131,121,116],marks:[[0,"0"],[3,"1"],[5,"2"],[9,"3"],[11,"4"],[14,"5"],[16,"A"],[17,"B"],[19,"C"]],lines:[],desc:"Modelo clássico: cinco ondas de impulso (1–5) seguidas de correção A–B–C. A onda 2 não ultrapassa a origem da 1; a 3 não pode ser a menor entre 1, 3 e 5; a 4 não invade a região da 1 no impulso clássico. A contagem é interpretativa, não preditiva."},
 {name:"Teoria de Dow",points:[100,104,108,106,103,109,114,111,108,115,120,116,113,121,126,122,117,124,130,127],marks:[[2,"HH"],[4,"HL"],[6,"HH"],[8,"HL"],[10,"HH"],[12,"HL"],[14,"HH"],[16,"HL"]],lines:[[4,103,16,117]],desc:"Tendência de alta: topos e fundos ascendentes (HH/HL); de baixa: descendentes (LH/LL). Dow distingue tendências primária, secundária e menor; volume e confirmação ajudam a contextualizar."}
] as const;
export function StructureWorkshop(){
 const [idx,setIdx]=useState(0),[light,setLight]=useState(false),r=useReplay(20,20);
 const a=structures[idx],down=idx===1||idx===4,first=a.points[0],history=Array.from({length:240},(_,i)=>first+(down?1:-1)*(240-i)*.042+Math.sin(i*.14)*.35),closes=[...history,...a.points],ema=periods.map(p=>{let prev=closes[0];return closes.map(v=>prev=prev+2/(p+1)*(v-prev)).slice(-20)});
 const cs=a.points.map((c,i)=>{const o=i?a.points[i-1]:c-.5;return {o,c,h:Math.max(o,c)+.6+(i%3)*.17,l:Math.min(o,c)-.55-(i%2)*.2}});
 const vols=cs.map((c,i)=>30+Math.round(Math.abs(c.c-c.o)*12)+((i*19)%21));let vp=0,vol=0;const vwap=cs.map((c,i)=>{vp+=((c.h+c.l+c.c)/3)*vols[i];vol+=vols[i];return vp/vol;});
 const all=[...cs.flatMap(c=>[c.h,c.l]),...ema.flat(),...vwap],min=Math.min(...all)-2,max=Math.max(...all)+3, y=(v:number)=>18+(max-v)/(max-min)*235,x=(i:number)=>36+i*24;
 const bg=light?"#f7f9fc":"#0b1523",ink=light?"#27384a":"#c5d7eb",grid=light?"#e1e5eb":"#2c4059",emaColors=light?[...colors.slice(0,4),"#6f7784"]:colors;
 return <section className="market-workshop"><h4>Estruturas gráficas — candles, médias, VWAP e volume</h4><div className="workshop-controls">{structures.map((s,i)=><button key={s.name} aria-pressed={idx===i} onClick={()=>{setIdx(i);r.setN(20);r.setPlay(false)}}>{s.name}</button>)}<button onClick={()=>setLight(!light)}>{light?"Fundo escuro":"Fundo claro"}</button></div>
 <div className="workshop-controls">{periods.map((p,i)=><span key={p} style={{color:colors[i]}}>{p===50?"⋯":"━"} EMA {p}</span>)}<span style={{color:"#2cbab7"}}>– – VWAP</span></div>
 <svg viewBox="0 0 550 340" role="img" aria-label={a.name+" com pavios, médias, volume e níveis sinalizados"}><rect width="550" height="340" rx="9" fill={bg}/>{[0,1,2,3,4].map(i=><g key={i}><line x1="18" x2="515" y1={18+i*58.75} y2={18+i*58.75} stroke={grid}/><text x="544" y={22+i*58.75} textAnchor="end" fill={ink} fontSize="10">{(max-(max-min)*i/4).toFixed(1)}</text></g>)}
 {"fib" in a&&[.382,.5,.618].map(fr=>{const level=a.fib[1]-(a.fib[1]-a.fib[0])*fr;return <g key={fr}><line x1={x(8)} x2="515" y1={y(level)} y2={y(level)} stroke={light?"#8b959d":"#9eafc2"} strokeDasharray="4 4"/><text x="515" y={y(level)-4} textAnchor="end" fill={ink} fontSize="10">{(fr*100).toFixed(1)}%</text></g>})}
 {a.lines.map((line,i)=>{const [a,b,c,d]=line;const start=b;return r.n>c?<line key={i} x1={x(a)} y1={y(start)} x2={x(c)} y2={y(d)} stroke="#c99849" strokeDasharray="7 4" strokeWidth="2"/>:null})}
 {ema.map((s,i)=><polyline key={i} points={s.slice(0,r.n).map((v,j)=>x(j)+","+y(v)).join(" ")} fill="none" stroke={emaColors[i]} strokeWidth={i===3?3.5:1.8} strokeDasharray={i===3?"2 6":undefined} strokeLinecap="round"/>)}<polyline points={vwap.slice(0,r.n).map((v,j)=>x(j)+","+y(v)).join(" ")} stroke="#2cbab7" fill="none" strokeDasharray="5 4" strokeWidth="2"/>
 {cs.slice(0,r.n).map((c,i)=>{const up=c.c>=c.o,color=light?(up?"#fff":"#111922"):(up?"#36d5a2":"#f56c76"),edge=light?"#222b32":color;return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(c.h)} y2={y(c.l)} stroke={edge} strokeWidth="1.5"/><rect x={x(i)-6} width="12" y={Math.min(y(c.o),y(c.c))} height={Math.max(2,Math.abs(y(c.o)-y(c.c)))} fill={color} stroke={edge} strokeWidth="1.1"/><rect x={x(i)-6} y={321-vols[i]/Math.max(...vols)*55} width="12" height={vols[i]/Math.max(...vols)*55} fill={light?"#a9b1bb":up?"#257b69":"#994b5a"}/></g>})}
 {a.marks.map(([i,label],j)=>i<r.n&&<g key={j}><circle cx={x(i)} cy={y(cs[i].c)} r="3" fill="#c99849"/><text x={x(i)} y={y(cs[i].h)-7-(j%2)*9} textAnchor={i===19?"end":i===0?"start":"middle"} fill={ink} fontWeight="bold" fontSize="10">{label}</text></g>)}<text x="20" y="264" fontSize="10" fill={ink}>Volume sintético</text><text x="275" y="335" fontSize="11" textAnchor="middle" fill={ink}>Simulação educacional · EMAs calculadas sobre histórico prévio</text></svg>
 <Replay r={r} total={20}/><p><strong>{a.name}:</strong> {a.desc}</p><p className="gf-note">As médias calculadas mantêm as cores combinadas; no tema claro, EMA 200 aparece cinza para contraste. VWAP é calculado com volume fictício a partir do início da janela; volume real em Forex pode ser volume de ticks, conforme o provedor. Não é sinal de entrada.</p></section>
}
