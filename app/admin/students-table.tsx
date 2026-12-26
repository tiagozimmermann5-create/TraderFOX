"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Student = {
  id: string;
  full_name: string | null;
  email: string | null;
  access_granted: boolean;
  created_at: string;
  review_status: string;
};

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search,setSearch]=useState("");
  const [status,setStatus]=useState("all");
  const filtered=students.filter(s=>(s.full_name+" "+s.email).toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR"))&&(status==="all"||(status==="active"?s.access_granted:status==="refused"?s.review_status==="refused":!s.access_granted&&s.review_status!=="refused")));

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("admin_approval_students");
    if (rpcError) {
      setError("Não foi possível carregar os alunos. Verifique se o SQL administrativo foi executado no Supabase e se sua conta está como administradora.");
      setStudents([]);
    } else {
      setStudents((data ?? []) as Student[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  return (
    <section className="admin-panel">
      <div className="admin-panel-top">
        <div>
          <div className="eyebrow">BASE DE CADASTROS</div>
          <h2>Alunos registrados</h2>
          <p>O botão de liberação deve ser usado somente após a confirmação real do pagamento.</p>
        </div>
        <button className="btn secondary" onClick={() => void loadStudents()} disabled={loading}>
          {loading ? "Atualizando..." : "Atualizar lista"}
        </button>
      </div>

      <div className="gt-admin-filters"><strong>{students.length} cadastrados · {students.filter(s=>s.access_granted).length} liberados · {students.filter(s=>!s.access_granted&&s.review_status!=="refused").length} pendentes</strong><label>Buscar aluno<input className="field" type="search" placeholder="Nome ou e-mail" value={search} onChange={e=>setSearch(e.target.value)}/></label><label>Situação<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">Todos</option><option value="active">Liberados</option><option value="pending">Pendentes</option><option value="refused">Recusados</option></select></label></div>
      <p className="admin-footnote">As senhas são protegidas e não ficam visíveis no painel. Os alunos podem solicitar recuperação pelo e-mail cadastrado.</p>
      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <p className="admin-empty">Carregando alunos...</p>
      ) : filtered.length === 0 ? (
        <p className="admin-empty">Nenhum aluno encontrado.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Aluno</th><th>E-mail</th><th>Cadastro</th><th>Acesso</th><th>Ação</th></tr></thead>
            <tbody>
              {filtered.map((student) => (
                <tr key={student.id}>
                  <td>{student.full_name || "Nome não informado"}</td>
                  <td>{student.email || "—"}</td>
                  <td>{new Date(student.created_at).toLocaleDateString("pt-BR")}</td>
                  <td><span className={student.access_granted ? "status-pill active" : "status-pill pending"}>{student.access_granted ? "Liberado" : student.review_status==="refused"?"Recusado":"Pendente"}</span></td>
                  <td>
                    {student.access_granted ? (
                      <span className="admin-done">Acesso ativo</span>
                    ) : (
                      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><a className="btn grant-btn" href={"/admin/autorizar?student="+student.id+"&decision=approve"}>Sim · Autorizar</a>{student.review_status!=="refused"&&<a className="btn secondary" href={"/admin/autorizar?student="+student.id+"&decision=deny"}>Não · Recusar</a>}</div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="admin-footnote">A liberação ativa todos os módulos da formação. O pagamento ainda precisa ser conferido fora deste painel; a integração automática com gateway será uma etapa posterior.</p>
    </section>
  );
}

