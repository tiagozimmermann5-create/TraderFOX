"use client";
import {useState} from "react";
export default function ReferralActions(){
 const [status,setStatus]=useState("");
 async function share(){const url=window.location.origin;try{if(navigator.share){await navigator.share({title:"Gfoxtrader Academy",text:"Mercado internacional e Forex. Conheça a mentoria Gfoxtrader Academy.",url});return}await navigator.clipboard.writeText(url);setStatus("Link copiado!")}catch{setStatus("Não foi possível compartilhar automaticamente. Copie o endereço na barra do navegador.")}}
 return <><div className="gt-actions gt-ref-actions"><button className="gt-button" onClick={()=>void share()}>Compartilhar indicação</button><button className="gt-button gt-secondary" onClick={()=>window.print()}>Imprimir / salvar em PDF</button></div><p role="status">{status}</p></>
}
