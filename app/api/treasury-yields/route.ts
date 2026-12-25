import { NextResponse } from "next/server";

export const revalidate=900;
const series=["DGS10","DGS2","DFF"] as const;

export async function GET(){
 const since=new Date(Date.now()-120*86400000).toISOString().slice(0,10);
 const result=await Promise.all(series.map(async id=>{
  try{
   const url="https://fred.stlouisfed.org/graph/fredgraph.csv?id="+id+"&cosd="+since;
   const response=await fetch(url,{next:{revalidate:900},signal:AbortSignal.timeout(8000)});
   if(!response.ok)throw new Error("upstream");
   const csv=await response.text();
   const observations=csv.split(/\r?\n/).slice(1).map(row=>{
    const [date,raw]=row.split(",");
    const value=raw?.trim()===""||raw==="."||raw===undefined?NaN:Number(raw);
    return {date,value};
   }).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(x.value)).slice(-90);
   return [id,observations] as const;
  }catch{return [id,[]] as const;}
 }));
 const data=Object.fromEntries(result);
 return NextResponse.json({source:"FRED / Board of Governors of the Federal Reserve System",series:data},{headers:{"Cache-Control":"public, s-maxage=900, stale-while-revalidate=900"}});
}
