import React, { useEffect, useState } from "react";
import { apiUrl } from "../api";

export default function UsersPage({ onBack }) {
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

  const updateContentAccess = async (user, contentReleased) => {
    setError("");
    setSavingIds((current) => new Set(current).add(user.id));

    try {
      const response = await fetch(apiUrl(`/api/users/${user.id}/content`), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentReleased }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Não foi possível atualizar o acesso ao conteúdo.");

      setUsers((current) => current.map((item) => (
        item.id === user.id ? { ...item, contentReleased: result.contentReleased } : item
      )));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingIds((current) => {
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

        {!loading && !error && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["ID", "Nome", "E-mail", "Cadastro", "Conteúdo liberado"].map((heading) => (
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
                    <td style={{ borderBottom: "1px solid #edf1f0", padding: "12px 10px" }}>
                      <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(user.contentReleased)}
                          disabled={Boolean(user.isAdmin) || savingIds.has(user.id)}
                          onChange={(event) => updateContentAccess(user, event.target.checked)}
                        />
                        {user.isAdmin ? "Administrador" : user.contentReleased ? "Liberado" : "Bloqueado"}
                      </label>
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
