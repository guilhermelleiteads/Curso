import React from "react";
import styles from "../styles";

export default function LessonPage({ quiz, onBack, onStart }) {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {quiz.src && (
          <iframe
            width="100%"
            height="315"
            src={quiz.src}
            title={quiz.title}
            frameBorder="0"
            allowFullScreen
          />
        )}

        <h1>{quiz.title}</h1>
        <p>Teste seus conhecimentos!</p>

        <div style={styles.buttonRow}>
          <button style={styles.secondaryButton} onClick={onBack}>
            ⏪ voltar 🏠
          </button>
          <button style={styles.primaryButton} onClick={onStart}>
            🚀 Iniciar Quiz
          </button>
        </div>
      </div>
    </div>
  );
}