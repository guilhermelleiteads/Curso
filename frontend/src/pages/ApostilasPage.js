import React from "react";
import styles from "../styles";

const apostilas = [
  "1 Design Peça.pdf",
  "2 Design Basico.pdf",
  "3 Design Surface.pdf",
  "4 Design Sheet Metal Basics.pdf",
  "5 Design Montagem.pdf",
  "6 Tutorial Cinematica e Dinamica 7.12.pdf",
  "7 Tratamento de Arquivos.pdf",
  "8 Design Advanced Surfaces.pdf",
  "9 Design Basic Components Extra.pdf",
  "10 Design Basic Components V2.pdf",
  "11 Design Componentes Inteligentes Básico 7.pdf",
  "12 Design Steel Basics.pdf",
  "13 FEA Basics.pdf",
  "14 FEA Beams Shells.pdf",
];

export default function ApostilasPage({ onBack }) {
  return (
    <div style={styles.container}>
      <main style={{ ...styles.menu, maxWidth: 1100 }}>
        <button style={styles.secondaryButton} onClick={onBack} type="button">
          ⬅ Menu inicial
        </button>
        <h1>📘 Apostilas TopSolid</h1>
        <p>Escolha uma apostila para abrir em PDF em uma nova aba.</p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))",
            gap: 16,
            alignItems: "stretch",
          }}
        >
          {apostilas.map((fileName, index) => (
            <article
              key={fileName}
              style={{
                ...styles.quizCard,
                marginBottom: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                minHeight: 190,
                border: "1px solid #dfe7e4",
                textAlign: "left",
              }}
            >
              <div>
                <iframe
                  src={`${process.env.PUBLIC_URL}/Apostilas/${encodeURIComponent(fileName)}#page=1&view=FitH&toolbar=0&navpanes=0&scrollbar=0`}
                  title={`Prévia de ${fileName}`}
                  loading="lazy"
                  style={{
                    display: "block",
                    width: "100%",
                    height: 190,
                    border: "1px solid #dfe7e4",
                    borderRadius: 10,
                    marginBottom: 14,
                    background: "#eef2f1",
                  }}
                />
                <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>{fileName}</h2>
                <p style={{ color: "#71807d", margin: "0 0 14px" }}>Apostila PDF · Material {index + 1}</p>
              </div>
              <a
                href={`${process.env.PUBLIC_URL}/Apostilas/${encodeURIComponent(fileName)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  ...styles.primaryButton,
                  display: "inline-block",
                  textAlign: "center",
                  textDecoration: "none",
                  margin: 0,
                }}
              >
                Abrir apostila
              </a>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
