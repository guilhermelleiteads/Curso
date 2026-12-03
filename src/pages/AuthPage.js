import React, { useState } from "react";
import "./AuthPage.css";

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const isRegistering = mode === "register";

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmation("");
  };

  const submit = (event) => {
    event.preventDefault();
    if (isRegistering && password !== confirmation) {
      setError("As senhas não correspondem.");
      return;
    }

    onAuthenticated({
      name: isRegistering ? name.trim() : email.split("@")[0],
      email: email.trim().toLowerCase(),
    });
  };

  return (
    <main className="access-shell">
      <section className="access-visual" aria-label="Centro de aprendizagem industrial">
        <div className="access-visual-copy">
          <span className="access-eyebrow">FORMAÇÃO TÉCNICA · CNC</span>
          <h1>Conhecimento que vira precisão.</h1>
          <p>Aprenda programação, operação e fundamentos de mecânica no seu ritmo.</p>
        </div>
        <img
          className="access-machine"
          src={`${process.env.PUBLIC_URL}/images/courses/romi-d-1250.png`}
          alt="Centro de usinagem ROMI em ambiente industrial"
        />
        <div className="access-visual-footer">
          <span>ROMI D800</span>
          <span>01 / 03 cursos</span>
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
            {error && (
              <p className="access-error" role="alert">
                {error}
              </p>
            )}
            <button className="access-submit" type="submit">
              {isRegistering ? "Criar cadastro" : "Entrar na plataforma"}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="access-footnote">Cursos de usinagem · Torneamento · Mecânica</p>
        </div>
      </section>
    </main>
  );
}
