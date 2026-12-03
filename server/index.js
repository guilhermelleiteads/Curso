const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const Database = require("better-sqlite3");

const SESSION_COOKIE = "quiz-platform-session";
const SESSION_MAX_AGE = 30 * 24 * 60 * 60;
const PASSWORD_KEY_LENGTH = 64;

function hashPassword(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, PASSWORD_KEY_LENGTH, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey.toString("hex"));
    });
  });
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function parseCookies(header = "") {
  return Object.fromEntries(
    header.split(";").map((part) => {
      const separator = part.indexOf("=");
      if (separator < 0) return ["", ""];
      return [part.slice(0, separator).trim(), decodeURIComponent(part.slice(separator + 1).trim())];
    })
  );
}

function setSessionCookie(response, token) {
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`
  );
}

function clearSessionCookie(response) {
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`
  );
}

function createApp(options = {}) {
  const databasePath = options.databasePath || process.env.DATABASE_PATH || path.join(__dirname, "..", "data", "platform.sqlite");
  if (databasePath !== ":memory:") {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  }
  const database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires_at);
  `);

  const app = express();
  app.use(express.json({ limit: "10kb" }));

  function getUserFromRequest(request) {
    const token = parseCookies(request.headers.cookie)[SESSION_COOKIE];
    if (!token) return null;
    return database.prepare(`
      SELECT users.id, users.name, users.email
      FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hashToken(token), Date.now()) || null;
  }

  function createSession(response, userId) {
    const token = crypto.randomBytes(32).toString("base64url");
    database.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .run(hashToken(token), userId, Date.now() + SESSION_MAX_AGE * 1000);
    setSessionCookie(response, token);
  }

  app.post("/api/auth/register", async (request, response) => {
    const name = typeof request.body.name === "string" ? request.body.name.trim() : "";
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";
    if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 8 || password.length > 256) {
      return response.status(400).json({ error: "Confira nome, e-mail e senha (mínimo de 8 caracteres)." });
    }

    try {
      const salt = crypto.randomBytes(16).toString("hex");
      const passwordHash = await hashPassword(password, salt);
      const result = database.prepare("INSERT INTO users (name, email, password_salt, password_hash) VALUES (?, ?, ?, ?)")
        .run(name, email, salt, passwordHash);
      const user = { id: Number(result.lastInsertRowid), name, email };
      createSession(response, user.id);
      return response.status(201).json({ user });
    } catch (error) {
      if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return response.status(409).json({ error: "Já existe uma conta com este e-mail." });
      }
      return response.status(500).json({ error: "Não foi possível criar a conta." });
    }
  });

  app.post("/api/auth/login", async (request, response) => {
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";
    const account = database.prepare("SELECT id, name, email, password_salt, password_hash FROM users WHERE email = ?")
      .get(email);
    if (!account || password.length > 256) {
      return response.status(401).json({ error: "E-mail ou senha inválidos." });
    }

    const candidateHash = await hashPassword(password, account.password_salt);
    const expectedHash = Buffer.from(account.password_hash, "hex");
    const actualHash = Buffer.from(candidateHash, "hex");
    if (expectedHash.length !== actualHash.length || !crypto.timingSafeEqual(expectedHash, actualHash)) {
      return response.status(401).json({ error: "E-mail ou senha inválidos." });
    }

    createSession(response, account.id);
    return response.json({ user: { id: account.id, name: account.name, email: account.email } });
  });

  app.get("/api/auth/session", (request, response) => {
    database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
    const user = getUserFromRequest(request);
    if (!user) return response.status(401).json({ error: "Sessão não encontrada." });
    return response.json({ user });
  });

  app.post("/api/auth/logout", (request, response) => {
    const token = parseCookies(request.headers.cookie)[SESSION_COOKIE];
    if (token) database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    clearSessionCookie(response);
    return response.status(204).end();
  });

  app.get("/api/health", (request, response) => response.json({ status: "ok" }));

  if (process.env.NODE_ENV === "production") {
    const buildPath = path.join(__dirname, "..", "build");
    app.use(express.static(buildPath));
    app.use((request, response, next) => {
      if (request.method !== "GET" || request.path.startsWith("/api/")) return next();
      return response.sendFile(path.join(buildPath, "index.html"));
    });
  }

  app.locals.database = database;
  return app;
}

if (require.main === module) {
  const app = createApp();
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => console.log(`API disponível em http://localhost:${port}`));
}

module.exports = { createApp };