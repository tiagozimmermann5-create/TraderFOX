import Link from "next/link";
export default function Brand({href="/",large=false}:{href?:string;large?:boolean}){
 return <Link href={href} className={"gt-brand"+(large?" gt-brand-large":"")} aria-label="Gfoxtrader Academy">
  <span className="gt-mark" aria-hidden="true"><i/><i/><i/><b/></span><span className="gt-wordmark">Gfox<span>trader</span><small>ACADEMY</small></span>
 </Link>
}
