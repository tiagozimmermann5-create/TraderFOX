import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/app/aluno/logout-button";
import StudentsTable from "./students-table";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") redirect("/aluno");

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <a className="logo" href="/">GAIN<span>FOX</span></a>
        <div className="admin-header-right">
          <span className="admin-label">PAINEL ADMINISTRATIVO</span>
          <LogoutButton />
        </div>
      </header>
      <section className="admin-intro">
        <div className="eyebrow">GESTÃO DA ACADEMY</div>
        <h1>Alunos e acessos</h1>
        <p>Olá, {profile.full_name || user.email}. Consulte os cadastros e libere o acesso dos alunos após confirmar o pagamento.</p>
      </section>
      <div className="gf-student-actions"><a className="btn" href="/mentoria">Abrir central de mentoria e consultas de trades</a></div><StudentsTable />
    </main>
  );
}

