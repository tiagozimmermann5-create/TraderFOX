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

      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <p className="admin-empty">Carregando alunos...</p>
      ) : students.length === 0 ? (
        <p className="admin-empty">Nenhum aluno encontrado.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Aluno</th><th>E-mail</th><th>Cadastro</th><th>Acesso</th><th>Ação</th></tr></thead>
            <tbody>
              {students.map((student) => (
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
