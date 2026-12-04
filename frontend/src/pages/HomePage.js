import React from "react";
import styles from "../styles";

export default function HomePage({
  user,
  onLogout,
  onOpenCourse,
  onOpenGl250Course,
  onOpenQuestionnaires,
  onOpenUsers,
}) {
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

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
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
            <button
              style={styles.primaryButton}
              onClick={onOpenQuestionnaires}
            >
              Acessar introdução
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
            <button style={styles.primaryButton} onClick={onOpenGl250Course}>
              Acessar curso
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
            <button style={styles.primaryButton} onClick={onOpenCourse}>
              Acessar curso
            </button>
          </section>

        </div>
      </main>
    </div>
  );
}