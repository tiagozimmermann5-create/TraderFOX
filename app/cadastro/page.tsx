"use client";

import Link from "next/link";

export default function Cadastro() {
  return (
    <main className="authwrap">
      <section className="authbox">
        <a className="logo" href="/">GAIN<span>FOX</span></a>
        <h1>Criar conta</h1>
        <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>Cadastre seus dados para solicitar acesso à plataforma.</p>
        <form>
          <label className="field">Nome completo<input placeholder="Seu nome" required /></label>
          <label className="field">E-mail<input type="email" placeholder="seu@email.com" required /></label>
          <label className="field">Senha<input type="password" minLength={8} placeholder="Mínimo de 8 caracteres" required /></label>
          <button className="btn" style={{ width: "100%" }} type="button" onClick={() => alert("O cadastro será ativado após configurar o Supabase.")}>Criar cadastro</button>
        </form>
        <div className="notice" style={{ marginTop: 20 }}>O cadastro não libera automaticamente as aulas. O administrador só libera o curso completo depois de receber e conferir a notificação de pagamento.</div>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 20 }}>Já tem conta? <Link href="/login" style={{ color: "var(--green)" }}>Entrar</Link></p>
      </section>
    </main>
  );
}
