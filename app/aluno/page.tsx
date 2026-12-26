import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import Brand from "../brand";
import LogoutButton from "./logout-button";
import {MarketTape,MarketTerminal} from "../market-terminal";
import CourseNavigator from "./course-navigator";
import AccessNotifier from "./access-notifier";
import {LessonLab} from "./lesson-lab";
import LessonAudio from "./lesson-audio";
import LessonMotion from "./lesson-motion";
import MotionSound from "../motion-sound";
import {Replay,LotCalculator} from "./structure-replay";
import {CompletionDocument} from "./completion-document";
import {courseMinutes,duration,studyMinutes} from "./study-hours";
import RiskBudget from "./risk-budget";
import PlatformTutorial from "./platform-tutorial";
import MacroSources from "./macro-sources";
export const dynamic="force-dynamic";
const expected=Object.keys(studyMinutes).length;
type Lesson={id:string;module_order:number;lesson_order:number;module_title:string;title:string;summary:string;method:string;example:string;question:string;answer:string};
const sources:Record<string,{name:string;url:string}[]>={
 "gt-bretton":[{name:"FMI · história do sistema monetário",url:"https://www.imf.org/en/Blogs/Articles/2021/08/16/from-the-history-books-the-rethinking-of-the-international-monetary-system"}],
 "gt-platform":[{name:"MT5 · especificação dos símbolos",url:"https://www.metatrader5.com/pt/terminal/help/trading/market_watch"}],
 "gt-rates":[{name:"Federal Reserve",url:"https://www.federalreserve.gov/monetarypolicy/fomc.htm"},{name:"BCE",url:"https://www.ecb.europa.eu/"},{name:"BoE",url:"https://www.bankofengland.co.uk/"},{name:"BoJ",url:"https://www.boj.or.jp/en/"}],
 "gt-calendar":[{name:"Investing.com · calendário econômico",url:"https://br.investing.com/economic-calendar"}],
 "gt-inflation":[{name:"BLS · CPI",url:"https://www.bls.gov/cpi/"},{name:"BEA · PCE",url:"https://www.bea.gov/data/personal-consumption-expenditures-price-index"}],
 "gt-jobs":[{name:"BLS · relatório de emprego",url:"https://www.bls.gov/news.release/empsit.toc.htm"}],
 "gt-growth":[{name:"BEA · PIB",url:"https://www.bea.gov/data/gdp/gross-domestic-product"},{name:"Census · comércio varejista",url:"https://www.census.gov/retail/index.html"}],
 "gt-oil":[{name:"OPEP · comunicados",url:"https://www.opec.org/"},{name:"EIA · petróleo",url:"https://www.eia.gov/petroleum/"},{name:"BRICS · cooperação",url:"https://brics.br/pt-br/sobre-o-brics"},{name:"Banco Mundial · commodities",url:"https://www.worldbank.org/en/research/commodity-markets"}],
 "gt-indices":[{name:"S&P Dow Jones Indices",url:"https://www.spglobal.com/spdji/en/"},{name:"Nasdaq-100",url:"https://indexes.nasdaq.com/Index/Overview/NDX"},{name:"Ouro · ativo de reserva",url:"https://www.gold.org/about-us/what-we-do/central-banks/gold-reserve-asset"}],
};
const replayIds=new Set(["gt-trend","gt-bos","gt-ob","gt-fvg","gt-liquidity","gt-supply","gt-risk","gt-larry","gt-wyckoff","gt-fib","gt-dow","gt-elliott"]);
function LessonContent({l,recorded}:{l:Lesson;recorded:boolean}){
 const lab=["gt-rsi","gt-williams","gt-macd","gt-ema","gt-candles","gt-calendar"].includes(l.id);
 return <div className="gt-lesson-body"><LessonAudio lessonId={recorded?l.id:undefined} text={[l.title,l.summary,l.method,l.example,"Exercício. "+l.question,"Resposta. "+l.answer].join(". ")}/>
  <LessonMotion id={l.id}/><div className="gt-lesson-text"><h4>O que é</h4><p>{l.summary}</p><h4>Racional e interpretação</h4><p>{l.method}</p><h4>Na prática</h4><p>{l.example}</p></div>
  {sources[l.id]&&<div className="gt-source-links">{sources[l.id].map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a>)}</div>}
  {replayIds.has(l.id)&&<Replay key={l.id} id={l.id}/>}
  {lab&&<LessonLab id={l.id} title={l.title} moduleOrder={l.module_order}/>}
  {l.id==="gt-platform"&&<PlatformTutorial/>}
  {["gt-platform","gt-risk"].includes(l.id)&&<RiskBudget/>}
  {["gt-prop","gt-larry","gt-wyckoff"].includes(l.id)&&<LotCalculator/>}
  <details className="gt-exercise"><summary>Teste de compreensão: {l.question}</summary><p>{l.answer}</p></details>
  {l.id==="gt-calendar"&&<MacroSources/>}
 </div>
}
export default async function Aluno({searchParams}:{searchParams:Promise<{view?:string;track?:string;lesson?:string}>}){
 const {view,track,lesson}=await searchParams;const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:profile,error}=await supabase.from("profiles").select("full_name,access_granted,role,access_review_status").eq("id",user.id).maybeSingle();
 if(error||!profile||!profile.access_granted)return <main className="authwrap"><section className="authbox"><Brand/><h1>{!profile?"Cadastro em análise":profile.access_review_status==="refused"?"Acesso não autorizado":"Aguardando liberação"}</h1><p>O acesso às aulas depende da confirmação da aquisição da mentoria e da autorização pelo administrador.</p>{profile?.role==="student"&&profile.access_review_status==="pending"&&<AccessNotifier/>}{profile?.access_review_status==="refused"&&<p>O pedido foi recusado. Entre em contato com o administrador caso precise solicitar revisão.</p>}{profile?.role==="admin"&&<Link className="gt-button" href="/admin">Painel administrativo</Link>}<div className="gt-actions"><Link href="/">Voltar ao site</Link><LogoutButton/></div></section></main>;
 const {data,error:courseError}=await supabase.from("gainfox_technical_lessons_v2").select("id,module_order,lesson_order,module_title,title,summary,method,example,question,answer").like("id","gt-%").order("module_order").order("lesson_order");
 const lessons=(data??[]) as Lesson[];
 const {data:audioRows}=await supabase.from("gainfox_lesson_audio").select("lesson_id").like("lesson_id","gt-%");const recordings=new Set((audioRows??[]).map(a=>a.lesson_id));
 const {data:progress,error:progressError}=await supabase.from("gainfox_lesson_progress").select("lesson_id,completed_at").eq("student_id",user.id);
 const set=new Set((progress??[]).map(p=>p.lesson_id));const completed=new Set(lessons.filter(l=>set.has(l.id)).map(l=>l.id));const done=completed.size,pct=Math.round(done/expected*100);
 const ready=!courseError&&!progressError&&lessons.length===expected&&done===expected;const name=profile.full_name||"Aluno";
 const latest=ready?(progress??[]).filter(p=>completed.has(p.lesson_id)).map(p=>p.completed_at).sort().at(-1):undefined;
 const nav=[{label:"Visão geral",href:"/aluno",active:!view||view==="mercado"},{label:"Minhas aulas",href:"/aluno?view=curso",active:["curso","avancado","certificado","progresso"].includes(view??"")},{label:"Indicadores",href:"/aluno?view=indicadores",active:view==="indicadores"}];
 const indicator=view==="indicadores"||track==="indicadores";const advanced=view==="avancado";const startId=lesson||(indicator?"gt-rsi":advanced?"gt-larry":undefined);
 const showCourse=view==="curso"||view==="indicadores"||advanced;
 return <main className="gt-student"><header className="gt-student-header"><Brand href="/aluno"/><nav aria-label="Áreas do aluno">{nav.map(n=><Link href={n.href} className={n.active?"active":""} key={n.href}>{n.label}</Link>)}</nav><div className="gt-student-tools"><MotionSound/>{profile.role==="admin"&&<Link href="/admin">Admin</Link>}<LogoutButton/></div></header>
 <div className="gt-dashboard">
 {courseError&&<p className="notice" role="alert">Não foi possível carregar as aulas. Tente novamente.</p>}{progressError&&<p className="notice" role="alert">Não foi possível consultar seu progresso. Atualize a página.</p>}
 {showCourse?<><div className="gt-dash-heading"><div><span className="gt-kicker">Gfoxtrader Academy</span><h1>Minhas aulas</h1></div><div className="gt-progress-mini"><strong>{done} de {expected} concluídas · {duration(courseMinutes)} estimadas</strong><progress value={done} max={expected}/></div></div><div className="gt-actions" style={{marginBottom:16}}><Link href="/aluno?view=certificado" className="gt-button gt-secondary">Certificado e relatório</Link></div>
 <CourseNavigator key={startId||"all"} startId={startId} showCertificate={!indicator} items={(indicator?lessons.filter(l=>["gt-rsi","gt-williams","gt-macd","gt-ema"].includes(l.id)):lessons).map(l=>({id:l.id,title:l.title,module:l.module_title,minutes:studyMinutes[l.id]??0,content:<LessonContent key={l.id} l={l} recorded={recordings.has(l.id)}/>}))} completedIds={[...completed]} userId={user.id}/>
 <p className="gt-note">Exemplos são educacionais e hipotéticos, não recomendações. Não existe garantia de lucro. Treine em ambiente demo.</p></>:
 view==="certificado"||view==="progresso"?<><div className="gt-dash-heading"><div><span className="gt-kicker">Formação</span><h1>Certificado e relatório</h1></div><Link className="gt-button gt-secondary" href="/aluno?view=curso">Voltar às aulas</Link></div><CompletionDocument student={name} done={done} total={expected} ready={ready} date={latest} minutes={courseMinutes} modules={[21,22,23,24,25].map(m=>{const list=lessons.filter(l=>l.module_order===m);return {title:list[0]?.module_title??"Módulo",done:list.filter(l=>completed.has(l.id)).length,total:list.length,minutes:list.reduce((sum,l)=>sum+(studyMinutes[l.id]??0),0),completedMinutes:list.filter(l=>completed.has(l.id)).reduce((sum,l)=>sum+(studyMinutes[l.id]??0),0),lessons:list.map(l=>({title:l.title,minutes:studyMinutes[l.id]??0,done:completed.has(l.id)}))}})}/></>:
 <><div className="gt-dash-heading"><div><span className="gt-kicker">Visão geral</span><h1>Olá, {name}.</h1><p>Estude o contexto. Gerencie o risco. Execute com disciplina.</p></div><Link className="gt-button" href="/aluno?view=curso">Continuar formação ↗</Link></div>
 <div className="gt-stats"><article><small>Meu progresso</small><strong>{pct}%</strong><progress aria-label="Progresso total" max={expected} value={done}/></article><article><small>Aulas concluídas · {duration(courseMinutes)} estimadas</small><strong>{done}<span>/{expected}</span></strong><Link href="/aluno?view=curso">Minhas aulas ↗</Link></article><article><small>Certificado</small><strong className="gt-status">{ready?"Liberado":"Em formação"}</strong><Link href="/aluno?view=certificado">Relatório e certificado ↗</Link></article></div>
 <div className="gt-section-title"><div><h2>Mercados internacionais</h2></div><a href="https://br.investing.com/economic-calendar" target="_blank" rel="noreferrer">Calendário econômico ↗</a></div><MarketTape/><MarketTerminal/><div style={{marginTop:22}}><MacroSources/></div></>}
 </div></main>
}

