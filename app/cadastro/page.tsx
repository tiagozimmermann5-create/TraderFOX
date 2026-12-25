"use client";

import Brand from "@/app/brand";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Cadastro() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);
    if (password.length < 6 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setMessage("A senha precisa ter pelo menos 6 caracteres, uma letra e um número.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      if (data.session) {
        // A confirmed session can register the request immediately.
        await fetch("/api/access-request",{method:"POST",cache:"no-store"}).catch(()=>{});
        setSuccess(true);
        setMessage("Cadastro concluído! Seu acesso às aulas depende da confirmação do pagamento e da liberação administrativa.");
      } else {
        setSuccess(true);
        setMessage("Cadastro iniciado! Confira seu e-mail e confirme o endereço para ativar sua conta. Depois, entre na plataforma.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir o cadastro.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="authwrap">
      <section className="authbox">
        <Brand/>
        <h1>Criar conta</h1>
        <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>Cadastre seus dados para solicitar acesso à plataforma.</p>
        <form onSubmit={handleSignup}>
          <label className="field">Nome completo<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Seu nome" required /></label>
          <label className="field">E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="seu@email.com" required /></label>
          <label className="field">Senha<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={6} pattern="(?=.*[A-Za-z])(?=.*[0-9]).{6,}" title="Mínimo de 6 caracteres, com pelo menos uma letra e um número" placeholder="Mínimo 6, com letras e número" required /></label>
          {message && <p role="status" style={{ color: success ? "var(--green)" : "#ff8585", fontSize: 13, lineHeight: 1.5 }}>{message}</p>}
          <button className="btn" style={{ width: "100%" }} type="submit" disabled={loading}>{loading ? "Criando conta..." : "Criar cadastro"}</button>
        </form>
        <div className="notice" style={{ marginTop: 20 }}>O cadastro não libera automaticamente as aulas. O administrador libera o curso após confirmar o pagamento.</div>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 20 }}>Já tem conta? <Link href="/login" style={{ color: "var(--green)" }}>Entrar</Link></p>
      </section>
    </main>
  );
}

