"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
export default function ReviewButton({student,approve}:{student:string;approve:boolean}){
 const [busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState("");
 async function decide(){setBusy(true);setError("");try{const {data,error}=await createClient().rpc("admin_decide_access",{target_user_id:student,approve});if(error||!data){setError("O pedido não pôde ser alterado. Atualize o painel.");return}setDone(true)}catch{setError("Falha de conexão. Tente novamente.")}finally{setBusy(false)}}
 return <div>{done?<p role="status">{approve?"Acesso autorizado com sucesso.":"Pedido recusado com sucesso."}</p>:<button className="btn" disabled={busy} onClick={()=>void decide()}>{busy?"Processando...":approve?"Sim, confirmar liberação":"Não, confirmar recusa"}</button>}{error&&<p role="alert">{error}</p>}</div>
}
