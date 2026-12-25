"use client";
import {useEffect,useState} from "react";
const outcomes=[{label:"5% de desconto",chance:20},{label:"10% de desconto",chance:20},{label:"15% de desconto",chance:30},{label:"20% de desconto",chance:25},{label:"Mais sorte na próxima",chance:5}];
const key="gainfox-discount-demo-v1";
function draw(){const a=new Uint32Array(1);const bound=Math.floor(4294967296/100)*100;do{crypto.getRandomValues(a)}while(a[0]>=bound);let x=a[0]%100;for(const prize of outcomes){if(x<prize.chance)return prize.label;x-=prize.chance}return outcomes[outcomes.length-1].label;}
export default function DiscountDemo(){
 const [result,setResult]=useState(""),[ready,setReady]=useState(false);
 useEffect(()=>{try{const prev=localStorage.getItem(key);if(prev&&outcomes.some(v=>v.label===prev))setResult(prev)}catch{}setReady(true)},[]);
 function play(){if(!ready||result)return;const prize=draw();setResult(prize);try{localStorage.setItem(key,prize)}catch{}}
 return <div className="discount-demo"><img src="/images/fox.webp" alt="Mascote Fox" width="160" height="160"/><div><h2>Experimente a campanha</h2><p>Prévia demonstrativa: não gera cupom nem desconto real. As regras e probabilidades definitivas ainda precisam de confirmação.</p><ul aria-label="Probabilidades de demonstração">{outcomes.map(p=><li key={p.label}><span>{p.label}</span><strong>{p.chance}%</strong></li>)}</ul><button type="button" className="btn" disabled={!ready||!!result} onClick={play}>{result?"Simulação concluída":"Simular sorteio"}</button>{result&&<p className="discount-result" role="status">Resultado demonstrativo: <strong>{result}</strong></p>}</div></div>
}
