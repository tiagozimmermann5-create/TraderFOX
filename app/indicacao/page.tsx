import Brand from "../brand";
import Link from "next/link";
import ReferralActions from "./referral-actions";
export default function Referral(){
 const phone=(process.env.MENTOR_WHATSAPP??"").replace(/\D/g,"");const contact=/^\d{10,15}$/.test(phone)?"https://wa.me/"+phone+"?text="+encodeURIComponent("Olá! Recebi uma indicação da Gfoxtrader Academy."):null;
 return <main className="gt-site gt-ref-page"><header className="gt-container gt-nav"><Brand/><Link href="/">← Visão geral</Link></header><section className="gt-ref-wrap"><h1>Cartão de indicação</h1><div id="gt-print-area"><article className="gt-ref-card"><Brand large/><div className="gt-ref-graphic" aria-hidden="true">GX</div><div><h2>Mercado internacional<br/>e Forex</h2><p>Mentoria · Análise macro e gráfica · Gestão de risco</p></div><div className="gt-ref-bottom"><span>trader-fox.vercel.app</span><span>{contact?<a href={contact}>Contato no WhatsApp ↗</a>:<Link href="/">Conheça a Academy ↗</Link>}</span></div></article></div><ReferralActions/></section></main>
}
