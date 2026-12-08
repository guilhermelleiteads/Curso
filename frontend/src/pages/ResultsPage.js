import React from "react";
import styles from "../styles";

export default function ResultsPage({
  quiz,
  answers,
  correct,
  saveStatus = "idle",
  saveError = "",
  onRetrySave,
  onRestart,
  onBack,
}) {
  const questions = quiz.questions;
  const wrong = questions.length - correct;
  const percentage = Math.round((correct / questions.length) * 100);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1>🏆 Resultado Final</h1>
        <h2>{percentage}%</h2>
        <p>✅ Acertos: {correct}</p>
        <p>❌ Erros: {wrong}</p>
        <p>📊 Nota: {((correct / questions.length) * 10).toFixed(1)}</p>
        {saveStatus === "saving" && <p role="status">Salvando seu progresso...</p>}
        {saveStatus === "saved" && <p role="status">Progresso salvo na sua conta.</p>}
        {saveStatus === "error" && (
          <div role="alert">
            <p>O resultado ficou salvo neste dispositivo, mas não foi enviado ao servidor: {saveError}</p>
            <button type="button" onClick={onRetrySave}>Tentar salvar novamente</button>
          </div>
        )}

        <hr />

        {questions.map((question, index) => {
          const answeredCorrectly = answers[index] === question.answer;

          return (
            <div
              key={index}
              style={{
                background: answeredCorrectly ? "#d4edda" : "#f8d7da",
                padding: 15,
                borderRadius: 10,
                marginTop: 10,
              }}
            >
              <h4>{answeredCorrectly ? "✅ Acertou" : "❌ Errou"}</h4>
              <p>{question.question}</p>
              <p>
                <strong>Sua resposta:</strong>{" "}
                {answers[index] !== undefined
                  ? question.options[answers[index]]
                  : "Não respondida"}
              </p>
              <p>
                <strong>Resposta correta:</strong> {question.options[question.answer]}
              </p>
              {question.explanation && <p>{question.explanation}</p>}
            </div>
          );
        })}

        <div style={styles.buttonRow}>
          <button style={styles.primaryButton} onClick={onRestart}>
            🔄 Refazer Quiz
          </button>
          <button style={styles.secondaryButton} onClick={onBack}>
            🏠 Voltar ao Menu
          </button>
        </div>
      </div>
    </div>
  );
}