import React, { useEffect, useState } from "react";
import { apiUrl } from "../api";

export default function UsersPage({ onBack }) {
  const contentOptions = [
    { key: "universoMecanica", label: "Universo da Mecânica" },
    { key: "gl250", label: "ROMI GL250" },
    { key: "d800", label: "ROMI D800" },
  ];
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingIds, setSavingIds] = useState(() => new Set());
  const [deletingIds, setDeletingIds] = useState(() => new Set());
  const [creating, setCreating] = useState(false);
  const [createMessage, setCreateMessage] = useState("");
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    contentAccess: { universoMecanica: false, gl250: false, d800: false },
  });

  useEffect(() => {
    let active = true;

    fetch(apiUrl("/api/users"), { credentials: "include" })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Não foi possível carregar os usuários.");
        return result.users || [];
      })
      .then((data) => {
        if (active) {
          setUsers((current) => {
            const loadedIds = new Set(data.map((user) => user.id));
            const newlyCreated = current.filter((user) => !loadedIds.has(user.id));
            return [...newlyCreated, ...data];
          });
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateContentAccess = async (user, contentKey, contentReleased) => {
    setError("");
    const savingKey = `${user.id}:${contentKey}`;
    setSavingIds((current) => new Set(current).add(savingKey));

    try {
      const response = await fetch(apiUrl(`/api/users/${user.id}/content`), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentKey, contentReleased }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Não foi possível atualizar o acesso ao conteúdo.");
      if (result.contentKey !== contentKey || typeof result.contentAccess?.[contentKey] !== "boolean") {
        throw new Error("A API publicada não confirmou a liberação individual. Atualize/republique o backend e tente novamente.");
      }

      setUsers((current) => current.map((item) => (
        item.id === user.id
          ? {
            ...item,
            contentAccess: { ...item.contentAccess, ...result.contentAccess },
            requestedCourses: { ...item.requestedCourses, ...result.requestedCourses },
          }
          : item
      )));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingIds((current) => {
        const next = new Set(current);
        next.delete(savingKey);
        return next;
      });
    }
  };

  const createUser = async (event) => {
    event.preventDefault();
    setError("");
    setCreateMessage("");
    setCreating(true);

    try {
      const response = await fetch(apiUrl("/api/users"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Não foi possível criar o usuário.");
      if (!result.user?.id || !result.user.contentAccess) {
        throw new Error("A API não confirmou as permissões iniciais. Atualize/republique o backend e tente novamente.");
      }

      setUsers((current) => [result.user, ...current]);
      setNewUser({
        name: "",
        email: "",
        password: "",
        contentAccess: { universoMecanica: false, gl250: false, d800: false },
      });
      setCreateMessage("Usuário criado com as permissões selecionadas.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setCreating(false);
    }
  };

  const deleteUser = async (user) => {
    const confirmed = window.confirm(
      `Excluir o usuário ${user.name} (${user.email})? Os cursos, sessões e resultados associados também serão removidos. Esta ação não pode ser desfeita.`
    );
    if (!confirmed) return;

    setError("");
    setCreateMessage("");
    setDeletingIds((current) => new Set(current).add(user.id));
    try {
      const response = await fetch(apiUrl(`/api/users/${user.id}`), {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Não foi possível excluir o usuário.");
      }

      setUsers((current) => current.filter((item) => item.id !== user.id));
      setCreateMessage(`Usuário ${user.name} excluído.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingIds((current) => {
        const next = new Set(current);
        next.delete(user.id);
        return next;
      });
    }
  };

  const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("pt-BR");
  };

  return (
    <main style={{ minHeight: "100vh", background: "#f4f6f8", padding: 24 }}>
      <section style={{ maxWidth: 1100, margin: "0 auto", background: "#fff", padding: 24, borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,.08)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: 20 }}>
          <div>
            <h1 style={{ margin: "0 0 6px" }}>Usuários cadastrados</h1>
            <p style={{ margin: 0, color: "#59686a" }}>{users.length} conta(s)</p>
          </div>
          <button type="button" onClick={onBack} style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #adb9b6", background: "white", cursor: "pointer" }}>
            Voltar
          </button>
        </div>

        {loading && <p>Carregando usuários...</p>}
        {error && <p style={{ color: "#b42318" }}>{error}</p>}
        {createMessage && <p role="status" style={{ color: "#146c43" }}>{createMessage}</p>}

        <form onSubmit={createUser} style={{ borderTop: "1px solid #dde4e2", borderBottom: "1px solid #dde4e2", padding: "20px 0", margin: "20px 0" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 20 }}>Criar usuário</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: 12, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 6 }}>
              Nome
              <input
                autoComplete="name"
                required
                maxLength={120}
                value={newUser.name}
                onChange={(event) => setNewUser((current) => ({ ...current, name: event.target.value }))}
              />
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              E-mail
              <input
                autoComplete="email"
                required
                type="email"
                maxLength={254}
                value={newUser.email}
                onChange={(event) => setNewUser((current) => ({ ...current, email: event.target.value }))}
              />
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              Senha inicial
              <input
                autoComplete="new-password"
                required
                type="password"
                minLength={8}
                maxLength={256}
                value={newUser.password}
                onChange={(event) => setNewUser((current) => ({ ...current, password: event.target.value }))}
              />
            </label>
          </div>
          <fieldset style={{ border: 0, padding: 0, margin: "0 0 16px" }}>
            <legend style={{ fontWeight: 700, marginBottom: 8 }}>Cursos liberados</legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>
              {contentOptions.map(({ key, label }) => (
                <label key={key} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={newUser.contentAccess[key]}
                    onChange={(event) => setNewUser((current) => ({
                      ...current,
                      contentAccess: { ...current.contentAccess, [key]: event.target.checked },
                    }))}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit" disabled={creating} style={{ padding: "10px 16px", border: 0, borderRadius: 6, background: "#1976d2", color: "white", cursor: creating ? "wait" : "pointer" }}>
            {creating ? "Criando..." : "Criar usuário"}
          </button>
        </form>

        {!loading && !error && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["ID", "Nome", "E-mail", "Cadastro", ...contentOptions.map((option) => option.label), "Ações"].map((heading) => (
                    <th key={heading} style={{ textAlign: "left", borderBottom: "2px solid #dde4e2", padding: "12px 10px" }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td style={{ borderBottom: "1px solid #edf1f0", padding: "12px 10px" }}>{user.id}</td>
                    <td style={{ borderBottom: "1px solid #edf1f0", padding: "12px 10px" }}>{user.name}</td>
                    <td style={{ borderBottom: "1px solid #edf1f0", padding: "12px 10px" }}>{user.email}</td>
                    <td style={{ borderBottom: "1px solid #edf1f0", padding: "12px 10px" }}>{formatDate(user.created_at)}</td>
                    {contentOptions.map(({ key, label }) => (
                      <td key={key} style={{ borderBottom: "1px solid #edf1f0", padding: "12px 10px" }}>
                        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                          <input
                            type="checkbox"
                            aria-label={`${label} liberado para ${user.name}`}
                            checked={Boolean(user.isAdmin || user.contentAccess?.[key])}
                            disabled={Boolean(user.isAdmin) || savingIds.has(`${user.id}:${key}`)}
                            onChange={(event) => updateContentAccess(user, key, event.target.checked)}
                          />
                          {user.isAdmin
                            ? "Administrador"
                            : user.contentAccess?.[key]
                              ? "Liberado"
                              : user.requestedCourses?.[key]
                                ? "Solicitado"
                                : "Bloqueado"}
                        </label>
                      </td>
                    ))}
                    <td style={{ borderBottom: "1px solid #edf1f0", padding: "12px 10px" }}>
                      <button
                        type="button"
                        aria-label={`Excluir ${user.name}`}
                        disabled={Boolean(user.isAdmin) || deletingIds.has(user.id)}
                        onClick={() => deleteUser(user)}
                        style={{ padding: "7px 10px", border: "1px solid #b42318", borderRadius: 6, background: "white", color: "#b42318", cursor: user.isAdmin || deletingIds.has(user.id) ? "not-allowed" : "pointer" }}
                      >
                        {deletingIds.has(user.id) ? "Excluindo..." : "Excluir"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
