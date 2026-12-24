"use client";

import Link from "next/link";

export default function Login() {
  return (
    <main className="authwrap">
      <section className="authbox">
        <a className="logo" href="/">GAIN<span>FOX</span></a>
        <h1>Entrar na plataforma</h1>
        <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>A área do aluno será liberada após aprovação administrativa do pagamento.</p>
        <form>
          <label className="field">E-mail<input type="email" placeholder="seu@email.com" required /></label>
          <label className="field">Senha<input type="password" placeholder="Sua senha" required /></label>
          <button className="btn" style={{ width: "100%" }} type="button" onClick={() => alert("A autenticação será ativada após configurar o Supabase.")}>Entrar</button>
        </form>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 22 }}>Ainda não tem conta? <Link href="/cadastro" style={{ color: "var(--green)" }}>Criar cadastro</Link></p>
        <Link href="/" style={{ color: "var(--muted)", fontSize: 13 }}>← Voltar ao início</Link>
      </section>
    </main>
  );
}
