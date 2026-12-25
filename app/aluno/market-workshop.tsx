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
 const single=item.vals.length===1,v=item.vals[0],amp=y(v.l)-y(v.h),total=single?3:item.vals.length;
 const r=useReplay(total,total);
 const stageName=single?(r.n===1?"Abertura":r.n===2?"Máxima e mínima":"Fechamento e corpo"):"Vela "+r.n+" de "+total;
 return <section className="market-workshop"><h4>Pavios e padrões de candles</h4><div className="workshop-controls">{cases.map((p,i)=><button key={p.name} aria-pressed={idx===i} onClick={()=>{setIdx(i);r.setPlay(false);r.setN(p.vals.length===1?3:p.vals.length)}}>{p.name}</button>)}</div>
 <svg viewBox="0 0 550 230" role="img" aria-label={item.name+" com candles e pavios"}><rect width="550" height="230" rx="10" fill="#0b1523"/>{[30,50,70,90].map(i=><line x1="25" x2="525" y1={y(i)} y2={y(i)} stroke="#233850" strokeDasharray="4 5" key={i}/>)}
 {single&&r.n<3?<g><line x1="192" x2="258" y1={y(v.o)} y2={y(v.o)} stroke="#f1f4f6" strokeWidth="3"/>{r.n===2&&<line x1="225" x2="225" y1={y(v.h)} y2={y(v.l)} stroke={v.c>=v.o?"#36d5a2":"#f56c76"} strokeWidth="3"/>}</g>:item.vals.slice(0,single?1:r.n).map((x,i)=><Candle key={i} v={x} x={single?225:100+i*145} y={y} w={single?65:44}/>)}
 {single?<>{[[v.h,"H · Máxima"],[v.o,"O · Abertura"],[v.c,"C · Fechamento"],[v.l,"L · Mínima"]].filter(([,label])=>r.n===3||r.n===2&&label!=="C · Fechamento"||label==="O · Abertura").map(([price,label])=><g key={label}><line x1="260" x2="350" y1={y(Number(price))} y2={y(Number(price))} stroke="#a5bbd2" strokeDasharray="3 4"/><text x="356" y={y(Number(price))+4} fill="#d9e6f6" fontSize="12">{label}</text></g>)}{r.n>=2&&<><text x="18" y={y(v.h)+16} fill="#c5d9e9" fontSize="12">Pavio superior</text><line x1="120" x2="225" y1={y(v.h)+12} y2={y(v.h)+12} stroke="#e4bb70"/><text x="18" y={y(v.l)-9} fill="#c5d9e9" fontSize="12">Pavio inferior</text><line x1="120" x2="225" y1={y(v.l)-13} y2={y(v.l)-13} stroke="#e4bb70"/></>}{r.n===3&&<text x="20" y={y(v.h)+amp/2} fill="#e4bb70" fontSize="13">Corpo</text>}</>:<><g>{r.n===total&&(()=>{const last=item.vals.at(-1)!,px=100+(item.vals.length-1)*145,top=y(last.h);return <><line x1={px} x2={px} y1={top} y2={Math.max(12,top-15)} stroke="#c5d9e9"/><text x={px} y={Math.max(10,top-19)} textAnchor="middle" fontWeight="bold" fill="#dce9f6" fontSize="12" stroke="#0b1523" strokeWidth="3" paintOrder="stroke">{item.name}</text></>})()}</g><text x="275" y="213" fill="#c6d2e3" textAnchor="middle" fontSize="13">Formação hipotética · observe o contexto anterior</text></>}
 </svg><div className="workshop-controls"><button type="button" onClick={r.toggle}>{r.play?"Pausar":"▶ Animar formação"}</button><button type="button" onClick={()=>{r.setPlay(false);r.setN(Math.max(1,r.n-1))}} disabled={r.n===1}>Anterior</button><button type="button" onClick={()=>{r.setPlay(false);r.setN(Math.min(total,r.n+1))}} disabled={r.n===total}>Avançar</button><span role="status">{stageName}</span></div><p><strong>{item.name}:</strong> {item.detail}</p>{single&&<p className="gf-note">A animação mostra os componentes do candle, não a ordem real em que os extremos aconteceram.</p>}</section>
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
export function SmartMoneyLab(){
 const [short,setShort]=useState(false),[showMA,setShowMA]=useState(false),[light,setLight]=useState(false);
 const raw:C[]=[
  {o:108,h:111,l:106,c:110},{o:110,h:112.5,l:108,c:109},{o:109,h:110,l:104,c:105},
  {o:105,h:106.5,l:101,c:102},{o:102,h:104,l:100,c:103},{o:103,h:106.5,l:102,c:105},
  {o:105,h:105.5,l:100,c:101},{o:101,h:103,l:97.5,c:102},
  {o:102,h:104.5,l:101,c:104},{o:104,h:110,l:103.5,c:109},
  {o:109,h:111,l:108,c:110.5},{o:110.5,h:111,l:106,c:108},
  {o:108,h:114,l:107,c:113.5},{o:113.5,h:115,l:112,c:114},
  {o:114,h:114.5,l:110.5,c:112},{o:112,h:116,l:111.5,c:115}
 ];
 const stages=[
  {name:"Liquidez BSL / SSL",end:7,note:"Os topos e fundos anteriores são referências de liquidez potencial. BSL fica acima das máximas e SSL abaixo das mínimas; não vemos as ordens reais."},
  {name:"Sweep",end:8,note:"O pavio atravessa o fundo anterior no cenário comprador (ou o topo no vendedor), mas fecha novamente dentro da região. Uma varredura não garante reversão."},
  {name:"CHoCH",end:10,note:"O deslocamento fecha além do último extremo menor contrário à nova direção. É uma possível mudança de caráter, não uma reversão confirmada."},
  {name:"FVG / POI",end:11,note:"Entre a máxima da vela 9 e a mínima da vela 11 existe um espaço sem sobreposição de preços. Na venda, a relação se inverte. É uma região de interesse, não uma ordem de entrada."},
  {name:"Reteste",end:12,note:"O preço volta parcialmente ao FVG. A faixa pode ser preenchida ou atravessada; o reteste pode falhar."},
  {name:"BOS",end:14,note:"Após a mudança de caráter, o fechamento além da máxima externa (ou mínima externa) configura uma hipótese de continuação na nova direção."},
  {name:"Contexto completo",end:16,note:"Compare a zona de origem, o desequilíbrio e as quebras com o contexto maior. POI descreve uma área de interesse; POC é o preço de maior volume em um perfil definido e não se calcula só com estes candles."}
 ];
 const r=useReplay(raw.length,7);
 const step=stages.findIndex(s=>r.n<=s.end);
 const mirror=(v:number)=>short?220-v:v;
 const cs=short?raw.map(v=>({o:mirror(v.o),c:mirror(v.c),h:mirror(v.l),l:mirror(v.h)})):raw;
 const history=Array.from({length:240},(_,i)=>mirror(108+(240-i)*.018+Math.sin(i*.17)*.25));
 const closes=[...history,...cs.map(v=>v.c)];
 const ma=periods.map(p=>{let prev=closes[0];return closes.map(c=>prev+=(c-prev)*2/(p+1)).slice(-raw.length)});
 const x=(i:number)=>48+i*36,y=(v:number)=>30+((short?125:122)-v)/30*265;
 const bg=light?"#f7f9fc":"#0b1523",ink=light?"#23374d":"#dce9f6",grid=light?"#dce3ed":"#263a52",blue=light?"#215daf":"#75b4ff",zone=short?"#d76b7b":"#42bd99";
 const textStyle={paintOrder:"stroke",stroke:bg,strokeWidth:4,strokeLinejoin:"round" as const};
 const liq=(v:number,from:number,to:number,label:string)=> <g><line x1={x(from)} x2={x(to)} y1={y(mirror(v))} y2={y(mirror(v))} stroke={blue} strokeWidth="1.6" strokeDasharray="6 4"/><text x={x(from)+3} y={y(mirror(v))-7} fontWeight="bold" fontSize="12" fill={blue} style={textStyle}>{label}</text></g>;
 const callout=(i:number,v:number,label:string,dy:number,color=ink)=>{const px=x(i),py=y(mirror(v)),ty=py+dy;return <g><path d={"M"+px+" "+py+" V"+(ty+(dy<0?5:-12))} stroke={color} strokeWidth="1.4" fill="none"/><circle cx={px} cy={py} r="3" fill={bg} stroke={color} strokeWidth="1.6"/><text x={px} y={ty} fill={color} fontSize="12" fontWeight="bold" textAnchor="middle" style={textStyle}>{label}</text></g>};
 const box=(from:number,to:number,a:number,b:number,label:string,color:string)=>{const y1=y(mirror(a)),y2=y(mirror(b)),top=Math.min(y1,y2);return <g><rect x={x(from)-12} y={top} width={Math.max(24,x(to)-x(from)+24)} height={Math.abs(y2-y1)} fill={color} fillOpacity=".17" stroke={color} strokeDasharray="4 3"/><text x={x(to)+9} y={top+12} fill={color} fontSize="11" fontWeight="bold" textAnchor="end" style={textStyle}>{label}</text></g>};
 return <section className="market-workshop"><h4>SMC / ICT · liquidez, varredura e estrutura</h4><p>Veja as regiões diretamente no gráfico, em sequência, e alterne entre compra e venda.</p>
 <div className="workshop-controls"><button type="button" aria-pressed={!short} onClick={()=>{setShort(false);r.setPlay(false);r.setN(7)}}>Cenário comprador</button><button type="button" aria-pressed={short} onClick={()=>{setShort(true);r.setPlay(false);r.setN(7)}}>Cenário vendedor</button><button type="button" aria-pressed={showMA} onClick={()=>setShowMA(!showMA)}>Médias móveis</button><button type="button" onClick={()=>setLight(!light)}>{light?"Fundo escuro":"Fundo claro"}</button></div>
 <div className="structure-stages" aria-label="Etapas da estrutura">{stages.map((s,i)=><button key={s.name} type="button" aria-pressed={i===step} onClick={()=>{r.setPlay(false);r.setN(s.end)}}><span>{s.name}</span><small>{r.n>=s.end?"✓ Concluída":i===step?"Em andamento":"Abrir etapa"}</small></button>)}</div>
 {showMA&&<div className="workshop-controls">{periods.map((p,i)=><span key={p} style={{color:light&&p===200?"#6f7784":colors[i]}}>{p===50?"⋯":"━"} EMA {p}</span>)}</div>}
 <div style={{overflowX:"auto"}}><svg style={{minWidth:550}} viewBox="0 0 680 330" role="img" aria-label="Candles simulados com BSL, SSL, sweep, CHoCH, FVG, reteste e BOS"><rect width="680" height="330" rx="9" fill={bg}/>
 {Array.from({length:6},(_,i)=>(short?125:122)-i*5).map(v=><g key={v}><line x1="22" x2="630" y1={y(v)} y2={y(v)} stroke={grid}/><text x="665" y={y(v)+4} textAnchor="end" fill={ink} fontSize="11">{v}</text></g>)}
 {r.n>=7&&liq(100,4,Math.min(r.n-1,8),short?"BSL · topos":"SSL · fundos")}
 {r.n>=2&&liq(112.5,1,Math.min(r.n-1,14),short?"SSL · fundo externo":"BSL · topo externo")}
 {r.n>=8&&box(7,Math.min(r.n-1,15),97.5,103,short?"Oferta":"Demanda",zone)}
 {r.n>=11&&box(8,Math.min(r.n-1,15),104.5,108,"FVG / POI",light?"#7251af":"#b59af4")}
 {r.n>=10&&liq(106.5,5,9,"CHoCH")}
 {r.n>=13&&liq(112.5,12,Math.min(r.n-1,15),"BOS")}
 {showMA&&ma.map((a,i)=><polyline key={periods[i]} points={a.slice(0,r.n).map((v,j)=>x(j)+","+y(v)).join(" ")} stroke={light&&i===4?"#6f7784":colors[i]} fill="none" strokeWidth={i===3?3.3:1.7} strokeDasharray={i===3?"2 6":undefined} strokeLinecap="round"/>)}
 {cs.slice(0,r.n).map((v,i)=>{const edge=light?"#293746":v.c>=v.o?"#45d5a5":"#f67d89";return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(v.h)} y2={y(v.l)} stroke={edge} strokeWidth="1.7"/><rect x={x(i)-8} y={Math.min(y(v.o),y(v.c))} width="16" height={Math.max(2,Math.abs(y(v.o)-y(v.c)))} fill={light?v.c>=v.o?"#fff":"#263340":edge} stroke={edge}/></g>})}
 {r.n>=8&&callout(7,97.5,"Sweep",short?-18:18,blue)}
 {r.n>=12&&callout(11,106,"Reteste",short?-18:24)}
 <text x="340" y="317" textAnchor="middle" fill={ink} fontSize="12">Candles fictícios · sequência de formação →</text></svg></div>
 <Replay r={r} total={raw.length}/><p role="status"><strong>{stages[step].name}:</strong> {stages[step].note}</p><p className="gf-note">Exemplo educacional, sem sinal de negociação. A EMA 50 é roxa pontilhada; EMA 200 branca (cinza no fundo claro).</p></section>
}

const structures=[
 {name:"Bandeira de alta",points:[98,99,101,103,106,110,114,118,117,115,116,114,115,113,114,117,120,123,121,125],marks:[[7,"Impulso"],[13,"Retração"],[16,"Rompimento"]],lines:[[7,118.6,14,114.6],[8,115.5,14,112.5]],desc:"Impulso comprador seguido de consolidação inclinada contra a alta. Observe rompimento confirmado, eventual reteste e invalidação abaixo da estrutura."},
 {name:"Bandeira de baixa",points:[126,125,123,121,118,114,110,106,107,109,108,110,109,111,110,107,104,101,103,99],marks:[[7,"Impulso"],[13,"Retração"],[16,"Rompimento"]],lines:[[7,106.6,14,111.6],[8,105,14,108]],desc:"Impulso vendedor seguido de repique ou consolidação de alta. Observe se o rompimento inferior sustenta a estrutura vendedora."},
 {name:"Triângulo simétrico",points:[110,114,106,119,102,116,104,114,106,112,108,111,109,110,109.5,113,115,118,117,121],marks:[[3,"Topo"],[4,"Fundo"],[15,"Saída"]],lines:[[3,119,14,110],[4,102,14,109.5]],desc:"Topos descendentes e fundos ascendentes comprimem o preço. Pode romper para qualquer lado: avalie fechamento e reteste."},
 {name:"Pivôs e retração",points:[100,102,104,107,110,114,118,122,125,123,120,117,114,112.5,114,118,122,126,128,130],marks:[[8,"Topo"],[13,"Fundo"],[17,"Pivô de alta"]],lines:[],desc:"Meça o impulso entre o fundo e o topo. Retrações de 38,2%, 50% e 61,8% são referências, não suportes garantidos. Um fundo mais alto seguido de quebra do topo pode configurar pivô de alta.",fib:[100,125]},
 {name:"Pivô de baixa",points:[130,128,125,121,118,114,110,106,103,105,108,111,115,116,114,110,106,102,99,96],marks:[[8,"Fundo"],[13,"Topo menor"],[17,"Pivô de baixa"]],lines:[],desc:"Após queda, o repique forma topo descendente e o preço rompe a mínima anterior. O cenário é invalidado se contrariar a estrutura definida.",fib:[130,103]},
 {name:"Elliott · 1–5 e ABC",points:[100,104,109,113,108,105,111,118,125,131,125,122,127,133,137,130,125,131,121,116],marks:[[0,"0"],[3,"1"],[5,"2"],[9,"3"],[11,"4"],[14,"5"],[16,"A"],[17,"B"],[19,"C"]],lines:[],desc:"Modelo clássico: cinco ondas de impulso (1–5) seguidas de correção A–B–C. A onda 2 não ultrapassa a origem da 1; a 3 não pode ser a menor entre 1, 3 e 5; a 4 não invade a região da 1 no impulso clássico. A contagem é interpretativa, não preditiva."},
 {name:"Teoria de Dow",points:[100,104,108,106,103,109,114,111,108,115,120,116,113,121,126,122,117,124,130,127],marks:[[2,"HH"],[4,"HL"],[6,"HH"],[8,"HL"],[10,"HH"],[12,"HL"],[14,"HH"],[16,"HL"]],lines:[[4,103,16,117]],desc:"Tendência de alta: topos e fundos ascendentes (HH/HL); de baixa: descendentes (LH/LL). Dow distingue tendências primária, secundária e menor; volume e confirmação ajudam a contextualizar."}
,
 {name:"Tendência de alta",points:[100,103,106,104,108,112,110,115,118,115,117,121,118,122,127,124,129,132,130,135],marks:[[2,"HH"],[3,"HL"],[5,"HH"],[6,"HL"],[8,"HH"],[9,"HL"],[14,"HH"],[15,"HL"],[19,"HH"]],lines:[[3,104,15,124]],desc:"Topos e fundos ascendentes. Escolha o fundo estrutural, confirme dois ou mais pivôs e observe o alinhamento das médias. Uma perda do último fundo relevante pede reavaliação."},
 {name:"Tendência de baixa",points:[135,132,129,131,127,123,125,120,117,120,118,114,117,112,107,110,105,102,104,99],marks:[[2,"LL"],[3,"LH"],[5,"LL"],[6,"LH"],[8,"LL"],[9,"LH"],[14,"LL"],[15,"LH"],[19,"LL"]],lines:[[3,131,15,110]],desc:"Topos e fundos descendentes. Marque as máximas menores e acompanhe o alinhamento das médias. O rompimento de um topo relevante pode sinalizar mudança de contexto."},
 {name:"Lateralização",points:[106,112,115,113,108,104,102,105,109,113,115,112,108,104,102,105,109,114,112,107],marks:[[2,"Resistência"],[6,"Suporte"],[10,"Resistência"],[14,"Suporte"],[17,"Reteste"]],lines:[[2,115,17,115],[6,102,14,102]],desc:"Oscilação entre suporte e resistência, com médias curtas menos alinhadas. Observe os extremos sem antecipar a saída do intervalo."}
] as const;
export function StructureWorkshop({initial=0}:{initial?:number}){
 const [idx,setIdx]=useState(Math.max(0,Math.min(structures.length-1,initial))),[light,setLight]=useState(false),r=useReplay(20,8);
 const a=structures[idx],down=idx===1||idx===4||idx===8,first=a.points[0],history=Array.from({length:240},(_,i)=>first+(down?1:-1)*(240-i)*.042+Math.sin(i*.14)*.35),closes=[...history,...a.points],ema=periods.map(p=>{let prev=closes[0];return closes.map(v=>prev=prev+2/(p+1)*(v-prev)).slice(-20)});
 const cs=a.points.map((c,i)=>{const o=i?a.points[i-1]:c-.5;return {o,c,h:Math.max(o,c)+.6+(i%3)*.17,l:Math.min(o,c)-.55-(i%2)*.2}});
 const vols=cs.map((c,i)=>30+Math.round(Math.abs(c.c-c.o)*12)+((i*19)%21));let vp=0,vol=0;const vwap=cs.map((c,i)=>{vp+=((c.h+c.l+c.c)/3)*vols[i];vol+=vols[i];return vp/vol;});
 const all=[...cs.flatMap(c=>[c.h,c.l]),...ema.flat(),...vwap],min=Math.min(...all)-2,max=Math.max(...all)+3, y=(v:number)=>18+(max-v)/(max-min)*235,x=(i:number)=>36+i*24;
 const stages=idx===5?[{end:6,label:"Ondas 1–2",note:"Marque o impulso inicial e a correção sem violar a origem."},{end:10,label:"Onda 3",note:"Complete a expansão e observe a aceleração das médias curtas."},{end:15,label:"Ondas 4–5",note:"Desenhe a correção e a última expansão do impulso."},{end:20,label:"Correção ABC",note:"Complete A, B e C; compare a perda de ritmo com as médias."}]:[{end:8,label:"1 · Contexto",note:"Observe os primeiros candles e a inclinação da EMA 200. Identifique o primeiro extremo relevante."},{end:14,label:"2 · Desenho da estrutura",note:"Complete os pivôs ou limites de consolidação confirmados até aqui. Compare o preço com EMA 9, 14, 21 e 50."},{end:20,label:"3 · Estrutura completa",note:"Confira as linhas, os extremos confirmados e o comportamento das cinco médias. Avalie a invalidação sem antecipar sinais."}];
 const currentStage=stages.find(s=>r.n<=s.end)??stages[stages.length-1];
 const confirmed=a.marks.filter(([i])=>i<r.n);
 const extreme=(i:number,label:string)=>/fundo|suporte|HL|LL/i.test(label)?cs[i].l:/topo|resistência|HH|LH/i.test(label)?cs[i].h:cs[i].c;
 const [showMA,setShowMA]=useState(true);
 const bg=light?"#f7f9fc":"#0b1523",ink=light?"#27384a":"#c5d7eb",grid=light?"#e1e5eb":"#2c4059",emaColors=light?[...colors.slice(0,4),"#6f7784"]:colors;
 return <section className="market-workshop"><h4>Estruturas gráficas — candles, médias, VWAP e volume</h4><div className="workshop-controls">{structures.map((s,i)=><button key={s.name} aria-pressed={idx===i} onClick={()=>{setIdx(i);r.setN(i===5?6:8);r.setPlay(false)}}>{s.name}</button>)}<button onClick={()=>setLight(!light)}>{light?"Fundo escuro":"Fundo claro"}</button><button aria-pressed={showMA} onClick={()=>setShowMA(!showMA)}>Médias móveis</button></div>
 <div className="structure-stages" aria-label="Etapas do desenho">{stages.map((stage,i)=><button key={stage.end} type="button" aria-pressed={currentStage===stage} onClick={()=>{r.setPlay(false);r.setN(stage.end)}}><span>{stage.label}</span><small>{r.n>=stage.end?"✓ Concluída":currentStage===stage?"Em andamento":"Abrir etapa"}</small></button>)}</div><p className="structure-stage-note" role="status">{currentStage.note}</p>
 <div className="workshop-controls">{showMA&&periods.map((p,i)=><span key={p} style={{color:light&&p===200?"#6f7784":colors[i]}}>{p===50?"⋯":"━"} EMA {p}</span>)}<span style={{color:"#2cbab7"}}>– – VWAP</span></div>
 <svg viewBox="0 0 550 340" role="img" aria-label={a.name+" com pavios, médias, volume e níveis sinalizados"}><rect width="550" height="340" rx="9" fill={bg}/>{[0,1,2,3,4].map(i=><g key={i}><line x1="18" x2="515" y1={18+i*58.75} y2={18+i*58.75} stroke={grid}/><text x="544" y={22+i*58.75} textAnchor="end" fill={ink} fontSize="10">{(max-(max-min)*i/4).toFixed(1)}</text></g>)}
 {"fib" in a&&r.n>8&&[.382,.5,.618].map(fr=>{const level=a.fib[1]-(a.fib[1]-a.fib[0])*fr;return <g key={fr}><line x1={x(8)} x2="515" y1={y(level)} y2={y(level)} stroke={light?"#8b959d":"#9eafc2"} strokeDasharray="4 4"/><text x="515" y={y(level)-4} textAnchor="end" fill={ink} fontSize="10">{(fr*100).toFixed(1)}%</text></g>})}
 {a.lines.map((line,i)=>{const [a,b,c,d]=line;return r.n>c?<line key={i} x1={x(a)} y1={y(b)} x2={x(c)} y2={y(d)} stroke="#efad4f" strokeDasharray="7 4" strokeWidth="2.4"/>:null})}
 {showMA&&ema.map((s,i)=><polyline key={i} points={s.slice(0,r.n).map((v,j)=>x(j)+","+y(v)).join(" ")} fill="none" stroke={emaColors[i]} strokeWidth={i===3?3.5:1.8} strokeDasharray={i===3?"2 6":undefined} strokeLinecap="round"/>)}<polyline points={vwap.slice(0,r.n).map((v,j)=>x(j)+","+y(v)).join(" ")} stroke="#2cbab7" fill="none" strokeDasharray="5 4" strokeWidth="2"/>
 {cs.slice(0,r.n).map((c,i)=>{const up=c.c>=c.o,color=light?(up?"#fff":"#111922"):(up?"#36d5a2":"#f56c76"),edge=light?"#222b32":color;return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(c.h)} y2={y(c.l)} stroke={edge} strokeWidth="1.5"/><rect x={x(i)-6} width="12" y={Math.min(y(c.o),y(c.c))} height={Math.max(2,Math.abs(y(c.o)-y(c.c)))} fill={color} stroke={edge} strokeWidth="1.1"/><rect x={x(i)-6} y={321-vols[i]/Math.max(...vols)*55} width="12" height={vols[i]/Math.max(...vols)*55} fill={light?"#a9b1bb":up?"#257b69":"#994b5a"}/></g>})}
 {confirmed.length>1&&<polyline points={confirmed.map(([i,label])=>x(i)+","+y(extreme(i,label))).join(" ")} fill="none" stroke="#f4ad55" strokeWidth="2.4" strokeLinejoin="round"/>}{a.marks.map(([i,label],j)=>{if(i>=r.n)return null;const py=y(extreme(i,label)),under=/fundo|suporte|HL|LL/i.test(label),ty=Math.max(12,Math.min(260,py+(under?15+(j%2)*7:-11-(j%2)*7)));return <g key={j}><line x1={x(i)} x2={x(i)} y1={py} y2={ty+(under?-10:4)} stroke={ink} strokeWidth="1"/><circle cx={x(i)} cy={py} r="3" fill={bg} stroke={ink}/><text x={x(i)} y={ty} textAnchor={i===19?"end":i===0?"start":"middle"} fill={ink} stroke={bg} strokeWidth="3" paintOrder="stroke" fontWeight="bold" fontSize="11">{label}</text></g>})}<text x="20" y="264" fontSize="10" fill={ink}>Volume sintético</text><text x="275" y="335" fontSize="11" textAnchor="middle" fill={ink}>Simulação educacional · EMAs calculadas sobre histórico prévio</text></svg>
 <Replay r={r} total={20}/><div className="structure-step-actions"><button type="button" onClick={()=>{r.setPlay(false);r.setN(stages[0].end)}}>Reiniciar desenho</button><button type="button" onClick={()=>{r.setPlay(false);r.setN(stages.find(s=>s.end>r.n)?.end??20)}} disabled={r.n===20}>{r.n===20?"✓ Desenho e médias completos":"Concluir próxima etapa →"}</button></div><p><strong>{a.name}:</strong> {a.desc}</p><p className="gf-note">As médias calculadas mantêm as cores combinadas; no tema claro, EMA 200 aparece cinza para contraste. VWAP é calculado com volume fictício a partir do início da janela; volume real em Forex pode ser volume de ticks, conforme o provedor. Não é sinal de entrada.</p></section>
}
