import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";

export default async function AlunoPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, access_granted, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) {
    return (
      <main className="authwrap">
        <section className="authbox">
          <a className="logo" href="/">GAIN<span>FOX</span></a>
          <h1>Quase lá!</h1>
          <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>
            Sua conta foi autenticada, mas a configuração inicial do perfil ainda precisa ser concluída.
            Entre em contato com o suporte da GAIN FOX.
          </p>
          <Link href="/" style={{ color: "var(--green)" }}>Voltar ao início</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="authwrap">
      <section className="authbox">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}>
          <a className="logo" href="/">GAIN<span>FOX</span></a>
          <LogoutButton />
        </div>
        {profile.role === "admin" && (
          <div style={{marginTop:24}}>
            <Link className="btn" href="/admin">Abrir painel administrativo</Link>
          </div>
        )}
        <div className="eyebrow" style={{marginTop:32}}>ÁREA DO ALUNO</div>
        <h1>Olá, {profile.full_name || user.email}.</h1>
        {profile.access_granted ? (
          <>
            <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>
              Seu acesso foi liberado. Os módulos da formação serão disponibilizados nesta área.
            </p>
            <div className="notice" style={{marginTop:20}}>Acesso ativo à GAIN FOX Academy.</div>
          </>
        ) : (
          <>
            <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>
              Seu cadastro foi concluído. O acesso às aulas ainda depende da confirmação do pagamento e da liberação pelo administrador.
            </p>
            <div className="notice" style={{marginTop:20}}>Aguardando liberação do acesso.</div>
          </>
        )}
      </section>
    </main>
  );
}
