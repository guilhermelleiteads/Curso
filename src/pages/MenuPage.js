import React from "react";
import styles from "../styles";

export default function MenuPage({ quizzes, title, onSelectQuiz, onBack }) {
  return (
    <div style={styles.container}>
      <div style={styles.menu}>
        <button style={styles.secondaryButton} onClick={onBack}>
          ⬅ Menu inicial
        </button>
        <h1>{title}</h1>
        <p>📚 Escolha uma Aula.</p>

        {quizzes.map((quiz) => (
          <div key={quiz.id} style={styles.quizCard}>
            <h2>{quiz.title}</h2>
            <p dangerouslySetInnerHTML={{ __html: quiz.description }} />
            <button
              style={styles.primaryButton}
              onClick={() => onSelectQuiz(quiz)}
            >
              ▶ Iniciar Aula
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}