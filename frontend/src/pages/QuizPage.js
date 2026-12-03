import React from "react";
import styles from "../styles";

export default function QuizPage({
  quiz,
  currentQuestion,
  answers,
  onSelectOption,
  onPrevious,
  onNext,
  onBack,
}) {
  const questions = quiz.questions;
  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1>📖 Quiz CNC</h1>

        <div style={styles.progress}>
          <div style={{ ...styles.progressBar, width: `${progress}%` }} />
        </div>

        <p>
          Questão {currentQuestion + 1} de {questions.length}
        </p>
        <h3>{question.question}</h3>

        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => onSelectOption(index)}
            style={{
              ...styles.optionButton,
              background: answers[currentQuestion] === index ? "#1976d2" : "#f5f5f5",
              color: answers[currentQuestion] === index ? "#fff" : "#000",
            }}
          >
            {option}
          </button>
        ))}

        <div style={styles.buttonRow}>
          <button
            style={styles.primaryButton}
            onClick={onPrevious}
            disabled={currentQuestion === 0}
          >
            ⬅ Anterior
          </button>
          <button style={styles.secondaryButton} onClick={onBack}>
            ⏪ voltar 🏠
          </button>
          <button
            style={styles.primaryButton}
            disabled={answers[currentQuestion] === undefined}
            onClick={onNext}
          >
            {currentQuestion === questions.length - 1
              ? "Finalizar ✅"
              : "Próxima ➡"}
          </button>
        </div>
      </div>
    </div>
  );
}