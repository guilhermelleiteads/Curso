import React from "react";
import styles from "../styles";

export default function MenuPage({
  quizzes,
  manual,
  title,
  onSelectQuiz,
  onBack,
  courseTitle,
  quizScores = {},
  currentUser,
}) {
  return (
    <div style={styles.container}>
      <div style={styles.menu}>
        <button style={styles.secondaryButton} onClick={onBack}>
          ⬅ Menu inicial
        </button>
        <h1>{title}</h1>
        <p>📚 Escolha uma Aula.</p>

        {quizzes.map((quiz) => {
          const userKey = currentUser?.id || currentUser?.email || "anonymous";
          const scoreKey = `${userKey}:${courseTitle}:${quiz.id}`;
          const score = quizScores[scoreKey];
          const percentage = score
            ? Math.round((score.correct / score.total) * 100)
            : null;

          const status = percentage === null
            ? null
            : percentage === 100
              ? { background: "#198754", border: "#146c43", symbol: "✓", label: "Aprovado" }
              : percentage >= 50
                ? { background: "#ffc107", border: "#d39e00", symbol: "◐", label: "Meio certo" }
                : { background: "#dc3545", border: "#b02a37", symbol: "×", label: "Não aprovado" };

          const cardStyle = {
            ...styles.quizCard,
            position: "relative",
            overflow: "hidden",
            border: status ? `3px solid ${status.border}` : "3px solid transparent",
            background: percentage === null
              ? "#fff"
              : percentage === 100
                ? "#ecf8f1"
                : percentage >= 50
                  ? "#fff8d8"
                  : "#fdecec",
          };

          return (
            <div key={quiz.id} style={cardStyle}>
              {status && (
                <div
                  title={status.label}
                  aria-label={status.label}
                  style={{
                    position: "absolute",
                    top: 14,
                    right: 14,
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    background: status.background,
                    color: percentage >= 50 && percentage < 100 ? "#5c4a00" : "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 26,
                    fontWeight: 900,
                    boxShadow: "0 3px 10px rgba(0,0,0,.18)",
                  }}
                >
                  {status.symbol}
                </div>
              )}
              <h2 style={{ paddingRight: status ? 44 : 0 }}>{quiz.title}</h2>
              <p dangerouslySetInnerHTML={{ __html: quiz.description }} />
              {score ? (
                <p style={{
                  color: percentage === 100 ? "#146c43" : percentage >= 50 ? "#7a5a00" : "#b02a37",
                  fontWeight: "700",
                  marginBottom: 12,
                }}>
                  📊 Nota: {score.grade.toFixed(1)} — {score.correct}/{score.total} acertos — {status?.label}
                </p>
              ) : (
                <p style={{ color: "#71807d", marginBottom: 12 }}>
                  Ainda não realizado
                </p>
              )}
              <button
                style={styles.primaryButton}
                onClick={() => onSelectQuiz(quiz)}
              >
                {score ? "↻ Refazer Aula" : "▶ Iniciar Aula"}
              </button>
            </div>
          );
        })}

        {manual && (
          <div style={styles.quizCard}>
            <h2>{manual.title}</h2>
            <p>Manual de programação e operação do Centro de Torneamento ROMI GL250.</p>
            <a
              href={manual.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                ...styles.primaryButton,
                display: "inline-block",
                textAlign: "center",
                textDecoration: "none",
              }}
            >
              Abrir manual
            </a>
          </div>
        )}
      </div>
    </div>
  );
}