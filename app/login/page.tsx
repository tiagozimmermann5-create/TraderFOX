"use client";

import Brand from "@/app/brand";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const next=new URLSearchParams(window.location.search).get("next");
      router.replace(next?.startsWith("/admin/autorizar?")&&!next.includes("\\")?next:"/aluno");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível entrar. Confira seus dados.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="authwrap">
      <section className="authbox">
        <Brand/>
        <h1>Entrar na plataforma</h1>
        <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>Entre com o e-mail e a senha usados no cadastro.</p>
        <form onSubmit={handleLogin}>
          <label className="field">E-mail<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" required /></label>
          <label className="field">Senha<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" required /></label>
          <p style={{fontSize:13,textAlign:"right"}}><Link href="/recuperar-senha" style={{color:"var(--green)"}}>Esqueci minha senha</Link></p>
          {message && <p role="alert" style={{ color: "#ff8585", fontSize: 13 }}>{message}</p>}
          <button className="btn" style={{ width: "100%" }} type="submit" disabled={loading}>{loading ? "Entrando..." : "Entrar"}</button>
        </form>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 22 }}>Ainda não tem conta? <Link href="/cadastro" style={{ color: "var(--green)" }}>Criar cadastro</Link></p>
        <Link href="/" style={{ color: "var(--muted)", fontSize: 13 }}>← Voltar ao início</Link>
      </section>
    </main>
  );
}


