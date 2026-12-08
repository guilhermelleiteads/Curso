import React from "react";
import styles from "../styles";

export default function HomePage({
  user,
  onLogout,
  onOpenCourse,
  onOpenGl250Course,
  onOpenQuestionnaires,
  onOpenUsers,
  quizScores = {},
  universeQuizzes = [],
  gl250Quizzes = [],
  d800Quizzes = [],
  contentAccess = {},
  progressLoadError = "",
  onRetryProgress,
}) {
  const userKey = user?.id || user?.email || "anonymous";

  const getCourseProgress = (courseTitle, courseQuizzes) => {
    const scores = courseQuizzes
      .map((quiz) => quizScores[`${userKey}:${courseTitle}:${quiz.id}`])
      .filter(Boolean);

    const completed = scores.length;
    const total = courseQuizzes.length;
    const percentage = total ? Math.round((completed / total) * 100) : 0;
    const finalGrade =
      completed === total && total
        ? scores.reduce((sum, score) => sum + score.grade, 0) / total
        : null;

    return { completed, total, percentage, finalGrade };
  };

  const universeProgress = getCourseProgress(
    "⚙️ Introdução - Universo da Mecânica",
    universeQuizzes
  );
  const gl250Progress = getCourseProgress(
    "⚙️ Curso Centro de Torneamento ROMI GL250",
    gl250Quizzes
  );
  const d800Progress = getCourseProgress(
    "🎓 Curso Centro de Usinagem ROMI D800",
    d800Quizzes
  );

  const ProgressDetails = ({ progress }) => (
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 6,
          fontWeight: 700,
        }}
      >
        <span>Conclusão</span>
        <span>
          {progress.completed}/{progress.total} · {progress.percentage}%
        </span>
      </div>
      <div
        style={{
          width: "100%",
          height: 12,
          borderRadius: 20,
          background: "#dfe7e4",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress.percentage}%`,
            height: "100%",
            borderRadius: 20,
            background:
              progress.percentage === 100
                ? "#198754"
                : progress.percentage >= 50
                ? "#f0b400"
                : "#1976d2",
          }}
        />
      </div>
      {progress.finalGrade !== null && (
        <p
          style={{
            margin: "10px 0 0",
            color:
              progress.finalGrade >= 7
                ? "#146c43"
                : progress.finalGrade >= 5
                ? "#7a5a00"
                : "#b02a37",
            fontWeight: 800,
          }}
        >
          🏆 Nota final do curso: {progress.finalGrade.toFixed(1)}
        </p>
      )}
    </div>
  );

  return (
    <div style={styles.container}>
      <main style={styles.menu}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <h1 style={{ marginBottom: 8 }}>Centro de Aprendizagem</h1>
            <p style={{ margin: 0 }}>Escolha o conteúdo que deseja acessar.</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: "#344448", fontSize: 14 }}>
              {user?.name ? `Olá, ${user.name}` : user?.email}
            </span>
            {user?.isAdmin && (
              <button
                onClick={onOpenUsers}
                style={{
                  padding: "9px 14px",
                  border: "1px solid #1976d2",
                  borderRadius: 4,
                  background: "#1976d2",
                  color: "#fff",
                  cursor: "pointer",
                  font: "inherit",
                }}
                type="button"
              >
                Usuários
              </button>
            )}
            <button
              onClick={onLogout}
              style={{
                padding: "9px 14px",
                border: "1px solid #aeb8b5",
                borderRadius: 4,
                background: "transparent",
                color: "#26383b",
                cursor: "pointer",
                font: "inherit",
              }}
              type="button"
            >
              Sair
            </button>
          </div>
        </header>

        {progressLoadError && (
          <p role="alert" style={{ color: "#b42318" }}>
            Não foi possível atualizar o progresso salvo na sua conta: {progressLoadError}{" "}
            <button type="button" onClick={onRetryProgress}>Tentar carregar novamente</button>
          </p>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
            gap: 20,
          }}
        >
          <section style={styles.quizCard}>
            <h2>⚙️ Introdução - Universo da Mecânica</h2>
            <img
              src={`${process.env.PUBLIC_URL}/images/courses/universo-mecanica.jpg`}
              alt="Evolução da mecânica, das ferramentas primitivas à indústria CNC"
              style={{
                display: "block",
                width: "100%",
                aspectRatio: "16 / 9",
                objectFit: "cover",
                marginBottom: 16,
              }}
            />
            <p>Exercícios interativos sobre cinco módulos de mecânica.</p>
            <ProgressDetails progress={universeProgress} />
            <button
              style={styles.primaryButton}
              onClick={onOpenQuestionnaires}
              disabled={!contentAccess.universoMecanica}
            >
              {contentAccess.universoMecanica
                ? "Acessar introdução"
                : user?.requestedCourses?.universoMecanica
                  ? "Solicitação enviada"
                  : "Conteúdo não liberado"}
            </button>
          </section>

          <section style={styles.quizCard}>
            <h2>⚙️ Curso Centro de Torneamento ROMI GL250</h2>
            <img
              src={`${process.env.PUBLIC_URL}/images/courses/romi-gl250-turning-center.png`}
              alt="Centro de torneamento ROMI GL250"
              style={{
                display: "block",
                width: "100%",
                aspectRatio: "16 / 9",
                objectFit: "contain",
                background: "#18242b",
                marginBottom: 16,
              }}
            />
            <p>Quizzes sobre programação e operação de torno CNC da linha GL.</p>
            <ProgressDetails progress={gl250Progress} />
            <button style={styles.primaryButton} onClick={onOpenGl250Course} disabled={!contentAccess.gl250}>
              {contentAccess.gl250
                ? "Acessar curso"
                : user?.requestedCourses?.gl250
                  ? "Solicitação enviada"
                  : "Conteúdo não liberado"}
            </button>
          </section>

          <section style={styles.quizCard}>
            <h2>🎓 Curso Centro de Usinagem ROMI D800</h2>
            <img
              src={`${process.env.PUBLIC_URL}/images/courses/romi-d-1250.png`}
              alt="Centro de usinagem ROMI D1250"
              style={{
                display: "block",
                width: "100%",
                aspectRatio: "16 / 9",
                objectFit: "contain",
                background: "#18242b",
                marginBottom: 16,
              }}
            />
            <p>Aulas em vídeo e quizzes sobre programação e operação CNC.</p>
            <ProgressDetails progress={d800Progress} />
            <button style={styles.primaryButton} onClick={onOpenCourse} disabled={!contentAccess.d800}>
              {contentAccess.d800
                ? "Acessar curso"
                : user?.requestedCourses?.d800
                  ? "Solicitação enviada"
                  : "Conteúdo não liberado"}
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}