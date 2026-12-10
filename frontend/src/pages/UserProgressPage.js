import React, { useEffect, useState } from "react";
import { apiUrl } from "../api";

const COURSE_LABELS = {
  universoMecanica: "Universo da Mecânica",
  gl250: "ROMI GL250",
  d800: "ROMI D800",
};

export default function UserProgressPage({ user, onBack }) {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch(apiUrl(`/api/users/${user.id}/progress`), { credentials: "include" })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Não foi possível carregar o progresso.");
        return result;
      })
      .then((result) => {
        if (active) setProgress(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user.id]);

  const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("pt-BR");
  };

  return (
    <main style={{ minHeight: "100vh", background: "#f4f6f8", padding: 24 }}>
      <section style={{ maxWidth: 1100, margin: "0 auto", background: "#fff", padding: 24, borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,.08)" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
          <div>
            <p style={{ margin: "0 0 6px", color: "#59686a" }}>Acompanhamento de usuário</p>
            <h1 style={{ margin: "0 0 6px" }}>{user.name}</h1>
            <p style={{ margin: 0, color: "#59686a" }}>{user.email}</p>
          </div>
          <button type="button" onClick={onBack} style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #adb9b6", background: "white", cursor: "pointer" }}>
            Voltar para usuários
          </button>
        </header>

        {loading && <p role="status">Carregando acompanhamento...</p>}
        {error && <p role="alert" style={{ color: "#b42318" }}>{error}</p>}
        {progress && progress.courses.length === 0 && <p>Nenhum curso liberado para este usuário.</p>}

        {progress?.courses.map((course) => {
          const courseLabel = COURSE_LABELS[course.courseKey] || course.courseKey;
          return (
            <section key={course.courseKey} style={{ padding: "18px 0", borderTop: "1px solid #dde4e2" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
                <h2 style={{ margin: 0, fontSize: 20 }}>{courseLabel}</h2>
                <strong>{course.completedQuizzes} de {course.totalQuizzes} atividades · {course.progressPercent}%</strong>
              </div>
              <div
                role="progressbar"
                aria-label={`Progresso em ${courseLabel}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={course.progressPercent}
                style={{ height: 9, overflow: "hidden", borderRadius: 5, background: "#dce6e3" }}
              >
                <div style={{ width: `${course.progressPercent}%`, height: "100%", background: "#18836b", transition: "width 180ms ease" }} />
              </div>

              {course.results.length === 0 ? (
                <p style={{ margin: "12px 0 0", color: "#59686a" }}>Nenhuma atividade concluída.</p>
              ) : (
                <div style={{ overflowX: "auto", marginTop: 14 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        {["Atividade", "Nota", "Acertos", "Conclusão"].map((heading) => (
                          <th key={heading} style={{ textAlign: "left", borderBottom: "1px solid #dde4e2", padding: "10px" }}>{heading}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {course.results.map((result) => (
                        <tr key={result.quizId}>
                          <td style={{ borderBottom: "1px solid #edf1f0", padding: "10px" }}>Atividade {result.quizId}</td>
                          <td style={{ borderBottom: "1px solid #edf1f0", padding: "10px" }}>{Number(result.grade).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
                          <td style={{ borderBottom: "1px solid #edf1f0", padding: "10px" }}>{result.correctCount}/{result.questionCount}</td>
                          <td style={{ borderBottom: "1px solid #edf1f0", padding: "10px" }}>{formatDate(result.completedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })}
      </section>
    </main>
  );
}