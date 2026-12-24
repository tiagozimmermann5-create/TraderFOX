"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Student = {
  id: string;
  full_name: string | null;
  email: string | null;
  access_granted: boolean;
  created_at: string;
};

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("admin_list_students");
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

  async function grantAccess(student: Student) {
    const confirmed = window.confirm(`Confirmou o pagamento de ${student.full_name || student.email}? Deseja liberar todos os módulos?`);
    if (!confirmed) return;

    setBusyId(student.id);
    setMessage("");
    setError("");
    const supabase = createClient();
    const { error: grantError } = await supabase.rpc("admin_grant_access", {
      target_user_id: student.id,
    });

    if (grantError) {
      setError("Não foi possível liberar o acesso. Confirme se sua conta é administradora.");
    } else {
      setMessage(`Acesso liberado para ${student.full_name || student.email}.`);
      await loadStudents();
    }
    setBusyId(null);
  }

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

      {message && <div className="notice admin-message">{message}</div>}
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
                  <td><span className={student.access_granted ? "status-pill active" : "status-pill pending"}>{student.access_granted ? "Liberado" : "Pendente"}</span></td>
                  <td>
                    {student.access_granted ? (
                      <span className="admin-done">Acesso ativo</span>
                    ) : (
                      <button className="btn grant-btn" onClick={() => void grantAccess(student)} disabled={busyId !== null}>
                        {busyId === student.id ? "Liberando..." : "Liberar acesso"}
                      </button>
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
