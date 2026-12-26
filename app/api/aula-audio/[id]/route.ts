import { createClient } from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export const runtime="nodejs";

export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!/^(?:gf-v2-\d{2}-\d{2}|gt-[a-z]+)$/.test(id))return new Response("Não encontrado",{status:404});
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return new Response("Acesso restrito",{status:401,headers:{"Cache-Control":"private, no-store"}});
 const {data:profile}=await supabase.from("profiles").select("access_granted").eq("id",user.id).maybeSingle();
 if(!profile?.access_granted)return new Response("Acesso restrito",{status:403,headers:{"Cache-Control":"private, no-store"}});
 // The database independently checks the same authorization via RLS.
 const {data,error}=await supabase.from("gainfox_lesson_audio").select("audio_base64,mime_type").eq("lesson_id",id).maybeSingle();
 if(error||!data||data.mime_type!=="audio/mpeg")return new Response("Narração indisponível",{status:404,headers:{"Cache-Control":"private, no-store"}});
 const audio=new Uint8Array(Buffer.from(data.audio_base64,"base64"));
 const size=audio.byteLength;
 const headers:Record<string,string>={"Content-Type":"audio/mpeg","Cache-Control":"private, no-store","Accept-Ranges":"bytes","X-Content-Type-Options":"nosniff"};
 const raw=request.headers.get("range");
 if(raw){
  const m=/^bytes=(\d*)-(\d*)$/.exec(raw);
  if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
  const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
  const end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
  headers["Content-Range"]="bytes "+start+"-"+end+"/"+size;headers["Content-Length"]=String(end-start+1);
  return new Response(audio.slice(start,end+1),{status:206,headers});
 }
 headers["Content-Length"]=String(size);
 return new Response(audio,{status:200,headers});
}

