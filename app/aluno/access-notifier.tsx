"use client";
import {useEffect,useState} from "react";
export default function AccessNotifier(){
 const [notified,setNotified]=useState(false);
 useEffect(()=>{let active=true;fetch("/api/access-request",{method:"POST",cache:"no-store"}).then(r=>r.json()).then(d=>{if(active)setNotified(d.status==="notified")}).catch(()=>{});return()=>{active=false}},[]);
 return <p role="status">{notified?"Seu pedido foi encaminhado ao administrador por e-mail.":"Seu cadastro está registrado na fila de aprovação."}</p>
}
