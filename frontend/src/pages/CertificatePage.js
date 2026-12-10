import React from "react";
import "./CertificatePage.css";

function getLessonTopics(description = "") {
  const htmlWithLines = String(description)
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/(?:p|li)>/gi, "\n");
  const text = new DOMParser().parseFromString(htmlWithLines, "text/html").body.textContent || "";

  return text
    .split(/[\r\n•]+/)
    .map((topic) => topic
      .replace(/^\s*[-–—]\s*/, "")
      .replace(/^(?:📖\s*)?Conte[uú]do:\s*/i, "")
      .replace(/\s+/g, " ")
      .trim())
    .filter((topic) => topic && !/^(?:📝\s*)?Atividade\b/i.test(topic));
}

export default function CertificatePage({ user, courseTitle, finalGrade, lessons = [], onBack }) {
  const studentName = user?.name || user?.email || "Estudante";
  const issueDate = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <main className="certificate-page">
      <div className="certificate-actions">
        <button className="certificate-back" type="button" onClick={onBack}>
          Voltar ao início
        </button>
        <button className="certificate-print" type="button" onClick={() => window.print()}>
          Imprimir certificado
        </button>
      </div>

      <article className="certificate-sheet" aria-label="Certificado de conclusão">
        <div className="certificate-frame">
          <header className="certificate-heading">
            <p className="certificate-kicker">GL CURSOS E TREINAMENTOS</p>
            <h1>Certificado</h1>
            <h1></h1>
            <p className="certificate-subtitle">DE CONCLUSÃO</p>
          </header>

          <section className="certificate-copy">
            <p className="certificate-intro">Certificamos que</p>
            <h2>{studentName}</h2>
            <p className="certificate-description">
              concluiu todos os módulos e atividades do conteúdo apresentado em
            </p>
            <h3>{courseTitle}</h3>
            <p className="certificate-grade">
              Média final <strong>{Number(finalGrade).toFixed(1)}</strong> / 10
            </p>
          </section>

          <footer className="certificate-footer">
            <div className="certificate-footer-item">
              <span className="certificate-footer-rule" />
              <strong>Data de emissão</strong>
              <small>{issueDate}</small>
            </div>
            <div className="certificate-seal">
              <img
                className="certificate-seal-image"
                src="/images/emblema-de-selo-serrilhado-dourado-isolado_1104427-49617.png"
                alt="Emblema dourado serrilhado de certificado"
              />
              <img
                className="certificate-seal-overlay"
                src="/images/Slide5.png"
                alt="Logotipo GL"
              />
            </div>
            <div className="certificate-footer-item">
              <span className="certificate-footer-rule" />
              <strong>Assinatura autorizada</strong>
              <small>GL Cursos e Treinamentos</small>
            </div>
          </footer>
        </div>
      </article>

      <article className="certificate-sheet certificate-record" aria-label="Rendimento e conteúdos por aula">
        <div className="certificate-frame certificate-record-frame">
          <header className="certificate-heading">
            <p className="certificate-kicker">GL CURSOS E TREINAMENTOS</p>
            <h1>Histórico de rendimento</h1>
            <h1></h1>
            <p className="certificate-subtitle">{courseTitle}</p>
          </header>

          <section className="certificate-record-content">
            <table className="certificate-lessons-table">
              <thead>
                <tr>
                  <th scope="col">Aula</th>
                  <th scope="col">Temas e assuntos abordados</th>
                  <th scope="col">Rendimento</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((lesson, index) => {
                  const topics = getLessonTopics(lesson.description);
                  const score = lesson.score;

                  return (
                    <tr key={lesson.id || lesson.title}>
                      <th scope="row">
                        <span className="certificate-lesson-number">{String(index + 1).padStart(2, "0")}</span>
                        <span>{lesson.title}</span>
                      </th>
                      <td>
                        {topics.length ? topics.join(" · ") : lesson.title}
                      </td>
                      <td className="certificate-lesson-score">
                        <strong>{score ? `${Number(score.grade).toFixed(1)} / 10` : "—"}</strong>
                        {score && <small>{score.correct}/{score.total} acertos</small>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <footer className="certificate-record-footer">
            <span>Participante: <strong>{studentName}</strong></span>
            <span>Média geral: <strong>{Number(finalGrade).toFixed(1)} / 10</strong></span>
            <span>Documento complementar do certificado</span>
          </footer>
        </div>
      </article>
    </main>
  );
}