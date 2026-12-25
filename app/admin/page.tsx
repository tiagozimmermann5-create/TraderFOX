import Brand from "@/app/brand";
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
        <Brand/>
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
      <div className="notice" style={{marginBottom:16}}>{process.env.RESEND_API_KEY&&process.env.APPROVAL_FROM_EMAIL&&process.env.ADMIN_APPROVAL_EMAIL?<><strong>Avisos de cadastro por e-mail configurados.</strong><p>Ao receber um pedido, clique em Sim ou Não e confirme sua decisão. Se necessário, entre com a sua conta administrativa.</p></>:<><strong>Avisos por e-mail: conexão pendente.</strong><p>O destinatário já está configurado. Para ativar a entrega, conecte um remetente autorizado no serviço de envio e adicione as variáveis RESEND_API_KEY e APPROVAL_FROM_EMAIL nas configurações protegidas da Vercel. Até lá, os pedidos ficam neste painel.</p><a href="https://vercel.com/gain-fox-academy/trader-fox/settings/environment-variables" target="_blank" rel="noreferrer">Configurar envio na Vercel ↗</a></>}</div>
      <StudentsTable />
    </main>
  );
}


