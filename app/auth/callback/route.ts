import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
 const url=new URL(request.url),code=url.searchParams.get("code");
 if(!code)return NextResponse.redirect(new URL("/login",url.origin));
 const supabase=await createClient();
 const flowId=url.searchParams.get("sb_flow_id");
 const {data,error}=await supabase.auth.exchangeCodeForSession(code,flowId?{flowId}:undefined);
 if(error||!data.session)return NextResponse.redirect(new URL("/recuperar-senha?erro=link",url.origin));
 return NextResponse.redirect(new URL((data as typeof data & {redirectType?:string}).redirectType==="recovery"?"/redefinir-senha":"/aluno",url.origin));
}
