import React from "react";
import styles from "../styles";

export default function QuestionariosPage({ onBack }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 16,
        background: "#f4f6f8",
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto 12px",
        }}
      >
        <button style={styles.secondaryButton} onClick={onBack}>
          ⬅ Menu inicial
        </button>
      </div>
      <iframe
        title="Introdução - Universo da Mecânica"
        src={`${process.env.PUBLIC_URL}/questionarios-universo-mecanica.html`}
        style={{
          display: "block",
          width: "100%",
          maxWidth: 1400,
          height: "calc(100vh - 80px)",
          minHeight: 640,
          margin: "0 auto",
          border: 0,
          background: "#f5f0e8",
        }}
      />
    </main>
  );
}