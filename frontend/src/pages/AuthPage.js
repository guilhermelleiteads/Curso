import React, { useEffect, useState } from "react";
import "./AuthPage.css";
import { apiUrl } from "../api";

async function requestAccess(endpoint, data) {
  const response = await fetch(apiUrl(`/api/auth/${endpoint}`), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Não foi possível acessar a plataforma.");
  return result.user;
}

const courseSlides = [
  {
    name: "ROMI D800",
    label: "01 / 03 cursos",
    alt: "Centro de usinagem ROMI em ambiente industrial",
    image: "/images/courses/romi-d-1250.png",
  },
  {
    name: "ROMI GL250",
    label: "02 / 03 cursos",
    alt: "Centro de torneamento ROMI GL250",
    image: "/images/courses/romi-gl250-turning-center.png",
  },
  {
    name: "Universo da Mecânica",
    label: "03 / 03 cursos",
    alt: "Introdução ao universo da mecânica",
    image: "/images/courses/universo-mecanica.jpg",
  },
];

const requestedCourseOptions = [
  { key: "universoMecanica", label: "Universo da Mecânica" },
  { key: "gl250", label: "ROMI GL250" },
  { key: "d800", label: "ROMI D800" },
];

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [requestedCourses, setRequestedCourses] = useState({
    universoMecanica: true,
    gl250: true,
    d800: true,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const isRegistering = mode === "register";

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmation("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (isRegistering) {
        if (password !== confirmation) {
          setError("As senhas não correspondem.");
          return;
        }
        const user = await requestAccess("register", { name, email, password, requestedCourses });
        onAuthenticated(user);
      } else {
        const user = await requestAccess("login", { email, password });
        onAuthenticated(user);
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCurrentSlide((current) => (current + 1) % courseSlides.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <main className="access-shell">
      <section className="access-visual" aria-label="Centro de aprendizagem industrial">
        <div className="access-visual-copy">
          <span className="access-eyebrow">FORMAÇÃO TÉCNICA · CNC</span>
          <h1>Conhecimento que vira precisão.</h1>
          <p>Aprenda programação, operação e fundamentos de mecânica no seu ritmo.</p>
        </div>

        <div className="access-course-carousel" aria-live="polite">
          {courseSlides.map((slide, index) => (
            <img
              key={slide.name}
              className={`access-machine access-machine-slide ${index === currentSlide ? "is-active" : ""}`}
              src={`${process.env.PUBLIC_URL}${slide.image}`}
              alt={slide.alt}
            />
          ))}
        </div>
        <div className="access-visual-footer">
          <span>{courseSlides[currentSlide].name}</span>
          <span>{courseSlides[currentSlide].label}</span>
        </div>
        <div className="access-carousel-indicators" aria-label="Selecionar conteúdo">
          {courseSlides.map((slide, index) => (
            <button
              key={slide.name}
              type="button"
              className={index === currentSlide ? "is-active" : ""}
              aria-label={`Mostrar ${slide.name}`}
              aria-current={index === currentSlide ? "true" : undefined}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </section>

      <section className="access-panel">
        <div className="access-brand" aria-label="Centro de Aprendizagem">
          <span className="access-brand-mark">CA</span>
          <span>Centro de Aprendizagem</span>
        </div>

        <div className="access-form-wrap">
          <p className="access-step">ACESSO À PLATAFORMA</p>
          <h2>{isRegistering ? "Crie sua conta" : "Entre na plataforma"}</h2>
          <p className="access-intro">
            {isRegistering
              ? "Preencha seus dados para começar sua jornada técnica."
              : "Acesse seus cursos e continue de onde parou."}
          </p>

          <div className="access-tabs" role="tablist" aria-label="Tipo de acesso">
            <button
              aria-pressed={!isRegistering}
              className={!isRegistering ? "is-active" : ""}
              onClick={() => changeMode("login")}
              type="button"
            >
              Entrar
            </button>
            <button
              aria-pressed={isRegistering}
              className={isRegistering ? "is-active" : ""}
              onClick={() => changeMode("register")}
              type="button"
            >
              Criar conta
            </button>
          </div>

          <form className="access-form" onSubmit={submit}>
            {isRegistering && (
              <label>
                Nome completo
                <input
                  autoComplete="name"
                  onChange={(event) => setName(event.target.value)}
                  required
                  value={name}
                />
              </label>
            )}
            <label>
              E-mail
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label>
              Senha
              <input
                autoComplete={isRegistering ? "new-password" : "current-password"}
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            {isRegistering && (
              <label>
                Confirme a senha
                <input
                  autoComplete="new-password"
                  minLength={8}
                  onChange={(event) => setConfirmation(event.target.value)}
                  required
                  type="password"
                  value={confirmation}
                />
              </label>
            )}
            {isRegistering && (
              <fieldset className="access-course-requests">
                <legend>Solicitar acesso aos cursos</legend>
                <p>O administrador analisará cada solicitação antes de liberar o conteúdo.</p>
                {requestedCourseOptions.map(({ key, label }) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={requestedCourses[key]}
                      onChange={(event) => setRequestedCourses((current) => ({
                        ...current,
                        [key]: event.target.checked,
                      }))}
                    />
                    {label}
                  </label>
                ))}
              </fieldset>
            )}
            {error && (
              <p className="access-error" role="alert">
                {error}
              </p>
            )}
            <button className="access-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Aguarde..." : isRegistering ? "Criar cadastro" : "Entrar na plataforma"}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="access-footnote">Cursos de usinagem · Torneamento · Mecânica</p>
        </div>
      </section>
    </main>
  );
}
