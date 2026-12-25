import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import Brand from "../brand";
import LogoutButton from "./logout-button";
import {MarketTape,MarketTerminal} from "../market-terminal";
import {CourseLesson,CourseModule} from "./course-disclosure";
import {LessonLab} from "./lesson-lab";
import LessonAudio from "./lesson-audio";
import {Replay,LotCalculator} from "./structure-replay";
import {CompletionDocument} from "./completion-document";
export const dynamic="force-dynamic";
const expected=28;
type Lesson={id:string;module_order:number;lesson_order:number;module_title:string;title:string;summary:string;method:string;example:string;question:string;answer:string};
const sources:Record<string,{name:string;url:string}[]>={
 "gt-bretton":[{name:"FMI · história do sistema monetário",url:"https://www.imf.org/en/Blogs/Articles/2021/08/16/from-the-history-books-the-rethinking-of-the-international-monetary-system"}],
 "gt-platform":[{name:"MT5 · especificação dos símbolos",url:"https://www.metatrader5.com/pt/terminal/help/trading/market_watch"}],
 "gt-rates":[{name:"Federal Reserve",url:"https://www.federalreserve.gov/monetarypolicy/fomc.htm"},{name:"BCE",url:"https://www.ecb.europa.eu/"},{name:"BoE",url:"https://www.bankofengland.co.uk/"},{name:"BoJ",url:"https://www.boj.or.jp/en/"}],
 "gt-calendar":[{name:"Investing.com · calendário econômico",url:"https://br.investing.com/economic-calendar"}],
 "gt-inflation":[{name:"BLS · CPI",url:"https://www.bls.gov/cpi/"},{name:"BEA · PCE",url:"https://www.bea.gov/data/personal-consumption-expenditures-price-index"}],
 "gt-jobs":[{name:"BLS · relatório de emprego",url:"https://www.bls.gov/news.release/empsit.toc.htm"}],
 "gt-growth":[{name:"BEA · PIB",url:"https://www.bea.gov/data/gdp/gross-domestic-product"},{name:"Census · comércio varejista",url:"https://www.census.gov/retail/index.html"}],
 "gt-oil":[{name:"OPEP · comunicados",url:"https://www.opec.org/"},{name:"EIA · petróleo",url:"https://www.eia.gov/petroleum/"}],
 "gt-indices":[{name:"S&P Dow Jones Indices",url:"https://www.spglobal.com/spdji/en/"},{name:"Nasdaq-100",url:"https://indexes.nasdaq.com/Index/Overview/NDX"}],
};
const replayIds=new Set(["gt-trend","gt-bos","gt-ob","gt-fvg","gt-liquidity","gt-supply","gt-risk","gt-larry","gt-wyckoff","gt-fib","gt-dow","gt-elliott"]);
function LessonContent({l}:{l:Lesson}){
 const lab=["gt-rsi","gt-williams","gt-macd","gt-ema","gt-candles","gt-calendar"].includes(l.id);
 return <div className="gt-lesson-body"><LessonAudio text={[l.title,l.summary,l.method,l.example,"Exercício. "+l.question,"Resposta. "+l.answer].join(". ")}/>
  <div className="gt-lesson-text"><h4>O que é</h4><p>{l.summary}</p><h4>Racional e interpretação</h4><p>{l.method}</p><h4>Na prática</h4><p>{l.example}</p></div>
  {sources[l.id]&&<div className="gt-source-links">{sources[l.id].map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a>)}</div>}
  {replayIds.has(l.id)&&<Replay key={l.id} id={l.id}/>}
  {lab&&<LessonLab id={l.id} title={l.title} moduleOrder={l.module_order}/>}
  {["gt-platform","gt-risk","gt-prop","gt-larry","gt-wyckoff"].includes(l.id)&&<LotCalculator/>}
  <details className="gt-exercise"><summary>Teste de compreensão: {l.question}</summary><p>{l.answer}</p></details>
 </div>
}
function Course({lessons,completed,userId}:{lessons:Lesson[];completed:Set<string>;userId:string}){
 const modules=[...new Set(lessons.map(l=>l.module_order))];
 return <div className="gt-modules">{modules.map(m=>{const list=lessons.filter(l=>l.module_order===m);return <CourseModule key={m} title={list[0].module_title} count={list.length} done={list.filter(l=>completed.has(l.id)).length} initialOpen={modules.length===1}>{list.map(l=><CourseLesson key={l.id} id={l.id} title={l.title} completed={completed.has(l.id)} userId={userId}><LessonContent l={l}/></CourseLesson>)}</CourseModule>})}</div>
}
export default async function Aluno({searchParams}:{searchParams:Promise<{view?:string;track?:string}>}){
 const {view,track}=await searchParams;const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:profile,error}=await supabase.from("profiles").select("full_name,access_granted,role").eq("id",user.id).maybeSingle();
 if(error||!profile||!profile.access_granted)return <main className="authwrap"><section className="authbox"><Brand/><h1>{!profile?"Cadastro em análise":"Aguardando liberação"}</h1><p>O acesso às aulas depende da confirmação da aquisição da mentoria e da autorização pelo administrador.</p>{profile?.role==="admin"&&<Link className="gt-button" href="/admin">Painel administrativo</Link>}<div className="gt-actions"><Link href="/">Voltar ao site</Link><LogoutButton/></div></section></main>;
 const {data,error:courseError}=await supabase.from("gainfox_technical_lessons_v2").select("id,module_order,lesson_order,module_title,title,summary,method,example,question,answer").like("id","gt-%").order("module_order").order("lesson_order");
 const lessons=(data??[]) as Lesson[];
 const {data:progress,error:progressError}=await supabase.from("gainfox_lesson_progress").select("lesson_id,completed_at").eq("student_id",user.id);
 const set=new Set((progress??[]).map(p=>p.lesson_id));const completed=new Set(lessons.filter(l=>set.has(l.id)).map(l=>l.id));const done=completed.size,pct=Math.round(done/expected*100);
 const ready=!courseError&&!progressError&&lessons.length===expected&&done===expected;const name=profile.full_name||"Aluno";
 const latest=ready?(progress??[]).filter(p=>completed.has(p.lesson_id)).map(p=>p.completed_at).sort().at(-1):undefined;
 const nav=[{label:"Visão geral",href:"/aluno",active:!view||view==="mercado"},{label:"Minhas aulas",href:"/aluno?view=curso",active:["curso","avancado","certificado","progresso"].includes(view??"")},{label:"Indicadores",href:"/aluno?view=indicadores",active:view==="indicadores"}];
 const indicator=view==="indicadores"||track==="indicadores";const advanced=view==="avancado";
 const showCourse=view==="curso"||view==="indicadores"||advanced;
 return <main className="gt-student"><header className="gt-student-header"><Brand href="/aluno"/><nav aria-label="Áreas do aluno">{nav.map(n=><Link href={n.href} className={n.active?"active":""} key={n.href}>{n.label}</Link>)}</nav><div className="gt-student-tools">{profile.role==="admin"&&<Link href="/admin">Admin</Link>}<LogoutButton/></div></header>
 <div className="gt-dashboard">
 {courseError&&<p className="notice" role="alert">Não foi possível carregar as aulas. Tente novamente.</p>}{progressError&&<p className="notice" role="alert">Não foi possível consultar seu progresso. Atualize a página.</p>}
 {showCourse?<><div className="gt-dash-heading"><div><span className="gt-kicker">Gfoxtrader Academy</span><h1>{indicator?"Indicadores técnicos":advanced?"Aulas avançadas":"Minhas aulas"}</h1></div><div className="gt-progress-mini"><strong>{done} de {expected} concluídas</strong><progress value={done} max={expected}/></div></div><div className="gt-tabs"><Link className={!indicator&&!advanced?"active":""} href="/aluno?view=curso">Formação principal</Link><Link className={indicator?"active":""} href="/aluno?view=indicadores">Indicadores</Link><Link className={advanced?"active":""} href="/aluno?view=avancado">Aulas avançadas</Link><Link href="/aluno?view=certificado">Certificado e relatório</Link></div>
 <Course lessons={lessons.filter(l=>indicator?l.module_order===24:advanced?l.module_order===25:l.module_order>=21&&l.module_order<=23)} completed={completed} userId={user.id}/>
 <p className="gt-note">Exemplos são educacionais e hipotéticos, não recomendações. Não existe garantia de lucro. Treine em ambiente demo.</p></>:
 view==="certificado"||view==="progresso"?<><div className="gt-dash-heading"><div><span className="gt-kicker">Formação</span><h1>Certificado e relatório</h1></div><Link className="gt-button gt-secondary" href="/aluno?view=curso">Voltar às aulas</Link></div><CompletionDocument student={name} done={done} total={expected} ready={ready} date={latest} modules={[21,22,23,24,25].map(m=>({title:lessons.find(l=>l.module_order===m)?.module_title??"Módulo",done:lessons.filter(l=>l.module_order===m&&completed.has(l.id)).length,total:lessons.filter(l=>l.module_order===m).length}))}/></>:
 <><div className="gt-dash-heading"><div><span className="gt-kicker">Visão geral</span><h1>Olá, {name}.</h1><p>Estude o contexto. Gerencie o risco. Execute com disciplina.</p></div><Link className="gt-button" href="/aluno?view=curso">Continuar formação ↗</Link></div>
 <div className="gt-stats"><article><small>Meu progresso</small><strong>{pct}%</strong><progress aria-label="Progresso total" max={expected} value={done}/></article><article><small>Aulas concluídas</small><strong>{done}<span>/{expected}</span></strong><Link href="/aluno?view=curso">Minhas aulas ↗</Link></article><article><small>Certificado</small><strong className="gt-status">{ready?"Liberado":"Em formação"}</strong><Link href="/aluno?view=certificado">Relatório e certificado ↗</Link></article></div>
 <div className="gt-section-title"><div><h2>Mercados internacionais</h2></div><a href="https://br.investing.com/economic-calendar" target="_blank" rel="noreferrer">Calendário econômico ↗</a></div><MarketTape/><MarketTerminal/></>}
 </div></main>
}
