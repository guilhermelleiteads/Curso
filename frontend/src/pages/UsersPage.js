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

  useEffect(() => {
    let active = true;

    fetch(apiUrl("/api/users"), { credentials: "include" })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Não foi possível carregar os usuários.");
        return result.users || [];
      })
      .then((data) => {
        if (active) setUsers(data);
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
          ? { ...item, contentAccess: { ...item.contentAccess, ...result.contentAccess } }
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

        {!loading && !error && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["ID", "Nome", "E-mail", "Cadastro", ...contentOptions.map((option) => option.label)].map((heading) => (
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
                          {user.isAdmin ? "Administrador" : user.contentAccess?.[key] ? "Liberado" : "Bloqueado"}
                        </label>
                      </td>
                    ))}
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
