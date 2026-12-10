const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const { Pool } = require("pg");

const SESSION_COOKIE = "quiz-platform-session";
const SESSION_MAX_AGE = 30 * 24 * 60 * 60;
const PASSWORD_KEY_LENGTH = 64;
const CONTENT_COLUMNS = {
  universoMecanica: "universo_mecanica_released",
  gl250: "gl250_released",
  d800: "d800_released",
};
const REQUEST_COLUMNS = {
  universoMecanica: "universo_mecanica_requested",
  gl250: "gl250_requested",
  d800: "d800_requested",
};
const COURSE_QUIZ_COUNTS = {
  universoMecanica: 5,
  gl250: 9,
  d800: 8,
};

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

function isMissingQuizResultsTable(error) {
  return error.code === "42P01"
    || error.code === "PGRST205"
    || error.code === "PGRST204"
    || (error.code === "SQLITE_ERROR" && /no such table: quiz_results/i.test(error.message));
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
  const crossSite = process.env.NODE_ENV === "production";
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=${crossSite ? "None" : "Lax"}; Path=/; Max-Age=${SESSION_MAX_AGE}${crossSite ? "; Secure" : ""}`
  );
}

function clearSessionCookie(response) {
  const crossSite = process.env.NODE_ENV === "production";
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; HttpOnly; SameSite=${crossSite ? "None" : "Lax"}; Path=/; Max-Age=0${crossSite ? "; Secure" : ""}`
  );
}

function createSupabaseRestDatabase(options) {
  const baseUrl = (options.supabaseUrl || process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const secretKey = options.supabaseSecretKey || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!baseUrl || !secretKey) {
    throw new Error("SUPABASE_URL e SUPABASE_SECRET_KEY são obrigatórios.");
  }

  async function request(path, method = "GET", body, extraHeaders = {}) {
    const response = await fetch(`${baseUrl}/rest/v1/${path}`, {
      method,
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
        ...extraHeaders,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    const text = await response.text();
    if (!response.ok) {
      let details = text;
      try { details = JSON.parse(text); } catch {}
      const error = new Error(typeof details === "string" ? details : details.message || "Erro no Supabase.");
      error.code = details.code;
      throw error;
    }

    return text ? JSON.parse(text) : null;
  }

  return {
    dialect: "supabase-rest",
    async initialize() {
      await request("users?select=id&limit=1");
    },
    async close() {},
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, " ").trim();

      return {
        async get(...parameters) {
          if (/FROM sessions JOIN users/.test(normalized)) {
            const [tokenHash, expiresAt] = parameters;
            const sessions = await request(`sessions?select=user_id,expires_at&token_hash=eq.${encodeURIComponent(tokenHash)}&expires_at=gt.${expiresAt}&limit=1`);
            if (!sessions?.[0]) return undefined;
            const users = await request(`users?select=id,name,email,content_released,universo_mecanica_released,gl250_released,d800_released,universo_mecanica_requested,gl250_requested,d800_requested&id=eq.${sessions[0].user_id}&limit=1`);
            return users?.[0];
          }

          if (/FROM users WHERE email =/.test(normalized)) {
            const [email] = parameters;
            const users = await request(`users?select=id,name,email,password_salt,password_hash,content_released,universo_mecanica_released,gl250_released,d800_released,universo_mecanica_requested,gl250_requested,d800_requested&email=eq.${encodeURIComponent(email)}&limit=1`);
            return users?.[0];
          }

          if (/FROM users WHERE id =/.test(normalized)) {
            const [userId] = parameters;
            const users = await request(`users?select=id,email,content_released,universo_mecanica_released,gl250_released,d800_released,universo_mecanica_requested,gl250_requested,d800_requested&id=eq.${encodeURIComponent(userId)}&limit=1`);
            return users?.[0];
          }

          return undefined;
        },
        async all(...parameters) {
          if (/SELECT id, name, email, content_released, universo_mecanica_released, gl250_released, d800_released, universo_mecanica_requested, gl250_requested, d800_requested, created_at/.test(normalized)) {
            return request("users?select=id,name,email,content_released,universo_mecanica_released,gl250_released,d800_released,universo_mecanica_requested,gl250_requested,d800_requested,created_at&order=created_at.desc,id.desc");
          }
          if (/FROM quiz_results WHERE user_id =/.test(normalized)) {
            const [userId] = parameters;
            return request(`quiz_results?select=course_key,quiz_id,grade,correct_count,question_count,completed_at&user_id=eq.${encodeURIComponent(userId)}&order=completed_at.desc,course_key.asc,quiz_id.asc`);
          }
          return [];
        },
        async run(...parameters) {
          if (/INSERT INTO users/.test(normalized)) {
            const [name, email, salt, hash, universeValue, gl250Value, d800Value, requestedAccessJson] = parameters;
            const user = { name, email, password_salt: salt, password_hash: hash };
            if (parameters.length >= 7) {
              const isRequest = normalized.includes("universo_mecanica_requested");
              const columns = isRequest ? REQUEST_COLUMNS : CONTENT_COLUMNS;
              user[columns.universoMecanica] = universeValue;
              user[columns.gl250] = gl250Value;
              user[columns.d800] = d800Value;
            }
            if (normalized.includes("content_access") && requestedAccessJson) {
              user.content_access = JSON.parse(requestedAccessJson);
            }
            const rows = await request("users", "POST", user, { Prefer: "return=representation" });
            return { changes: rows?.length || 1, lastInsertRowid: rows?.[0]?.id };
          }

          if (/INSERT INTO sessions/.test(normalized)) {
            const [tokenHash, userId, expiresAt] = parameters;
            await request("sessions", "POST", { token_hash: tokenHash, user_id: userId, expires_at: expiresAt }, { Prefer: "return=minimal" });
            return { changes: 1 };
          }

          if (/INSERT INTO quiz_results/.test(normalized)) {
            const [userId, courseKey, quizId, grade, correctCount, questionCount, completedAt] = parameters;
            await request("quiz_results?on_conflict=user_id,course_key,quiz_id", "POST", {
              user_id: userId,
              course_key: courseKey,
              quiz_id: quizId,
              grade,
              correct_count: correctCount,
              question_count: questionCount,
              completed_at: completedAt,
            }, { Prefer: "resolution=merge-duplicates,return=minimal" });
            return { changes: 1 };
          }

          const updateMatch = normalized.match(/UPDATE users SET ([a-z0-9_]+) = \? WHERE id = \?/);
          if (updateMatch && ["content_released", ...Object.values(CONTENT_COLUMNS), ...Object.values(REQUEST_COLUMNS)].includes(updateMatch[1])) {
            const [released, userId] = parameters;
            await request(`users?id=eq.${encodeURIComponent(userId)}`, "PATCH", { [updateMatch[1]]: released }, { Prefer: "return=minimal" });
            return { changes: 1 };
          }

          if (/DELETE FROM sessions WHERE expires_at <=/.test(normalized)) {
            const [expiresAt] = parameters;
            await request(`sessions?expires_at=lte.${expiresAt}`, "DELETE", undefined, { Prefer: "return=minimal" });
            return { changes: 0 };
          }

          if (/DELETE FROM sessions WHERE token_hash/.test(normalized)) {
            const [tokenHash] = parameters;
            await request(`sessions?token_hash=eq.${encodeURIComponent(tokenHash)}`, "DELETE", undefined, { Prefer: "return=minimal" });
            return { changes: 0 };
          }

          if (/DELETE FROM users WHERE id = \?/.test(normalized)) {
            const [userId] = parameters;
            const rows = await request(`users?id=eq.${encodeURIComponent(userId)}`, "DELETE", undefined, { Prefer: "return=representation" });
            return { changes: rows?.length || 0 };
          }

          return { changes: 0 };
        },
      };
    },
  };
}

function createDatabase(options) {
  const hasSupabaseRestCredentials = Boolean(
    (options.supabaseUrl || process.env.SUPABASE_URL)
    && (options.supabaseSecretKey || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
  if (
    options.supabaseRest
    || process.env.USE_SUPABASE_REST === "true"
    || (process.env.USE_SUPABASE_REST !== "false" && hasSupabaseRestCredentials)
  ) {
    return createSupabaseRestDatabase(options);
  }

  if (options.databaseUrl || process.env.DATABASE_URL) {
    const pool = new Pool({
      connectionString: options.databaseUrl || process.env.DATABASE_URL,
      family: 4,
      ssl: process.env.PGSSLMODE === "disable" ? false : { rejectUnauthorized: false },
      connectionTimeoutMillis: 10000,
    });

    const prepare = (sql) => {
      let index = 0;
      const translated = sql.replace(/\?/g, () => `$${++index}`);
      return {
        async get(...parameters) {
          const result = await pool.query(translated, parameters);
          return result.rows[0];
        },
        async run(...parameters) {
          const queryText = /\bINSERT\b/i.test(translated) && !/\bRETURNING\b/i.test(translated)
            ? `${translated} RETURNING id`
            : translated;
          const result = await pool.query(queryText, parameters);
          return {
            rowCount: result.rowCount,
            lastInsertRowid: result.rows[0]?.id,
            changes: result.rowCount,
          };
        },
        async all(...parameters) {
          const result = await pool.query(translated, parameters);
          return result.rows;
        },
      };
    };

    return {
      dialect: "postgres",
      pool,
      prepare,
      async initialize() {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS users (
            id BIGSERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_salt TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            content_released BOOLEAN NOT NULL DEFAULT FALSE,
            universo_mecanica_released BOOLEAN NOT NULL DEFAULT FALSE,
            gl250_released BOOLEAN NOT NULL DEFAULT FALSE,
            d800_released BOOLEAN NOT NULL DEFAULT FALSE,
            universo_mecanica_requested BOOLEAN NOT NULL DEFAULT FALSE,
            gl250_requested BOOLEAN NOT NULL DEFAULT FALSE,
            d800_requested BOOLEAN NOT NULL DEFAULT FALSE,
            content_access JSONB NOT NULL DEFAULT '{}'::jsonb,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          ALTER TABLE users ADD COLUMN IF NOT EXISTS content_released BOOLEAN NOT NULL DEFAULT FALSE;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS universo_mecanica_released BOOLEAN NOT NULL DEFAULT FALSE;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS gl250_released BOOLEAN NOT NULL DEFAULT FALSE;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS d800_released BOOLEAN NOT NULL DEFAULT FALSE;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS universo_mecanica_requested BOOLEAN NOT NULL DEFAULT FALSE;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS gl250_requested BOOLEAN NOT NULL DEFAULT FALSE;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS d800_requested BOOLEAN NOT NULL DEFAULT FALSE;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS content_access JSONB NOT NULL DEFAULT '{}'::jsonb;
          UPDATE users SET content_access = jsonb_build_object(
            'gl250', gl250_requested,
            'd800', d800_requested,
            'universo-mecanica', universo_mecanica_requested
          ) WHERE content_access = '{}'::jsonb
            AND (universo_mecanica_requested OR gl250_requested OR d800_requested);
          UPDATE users SET universo_mecanica_released = TRUE, gl250_released = TRUE, d800_released = TRUE
            WHERE content_released = TRUE;
          UPDATE users SET content_released = FALSE WHERE content_released = TRUE;
          CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique
            ON users (LOWER(email));
          CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY,
            user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at BIGINT NOT NULL
          );
          CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires_at);
          CREATE TABLE IF NOT EXISTS quiz_results (
            id BIGSERIAL PRIMARY KEY,
            user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            course_key TEXT NOT NULL,
            quiz_id TEXT NOT NULL,
            grade NUMERIC(4, 1) NOT NULL CHECK (grade >= 0 AND grade <= 10),
            correct_count INTEGER NOT NULL CHECK (correct_count >= 0),
            question_count INTEGER NOT NULL CHECK (question_count > 0 AND correct_count <= question_count),
            completed_at TIMESTAMPTZ NOT NULL,
            UNIQUE (user_id, course_key, quiz_id)
          );
        `);
      },
      async close() {
        await pool.end();
      },
    };
  }

  const databasePath = options.databasePath || process.env.DATABASE_PATH || path.join(__dirname, "..", "..", "banco", "data", "platform.sqlite");
  if (databasePath !== ":memory:") fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const database = new Database(databasePath);
  database.dialect = "sqlite";
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      content_released INTEGER NOT NULL DEFAULT 0,
      universo_mecanica_released INTEGER NOT NULL DEFAULT 0,
      gl250_released INTEGER NOT NULL DEFAULT 0,
      d800_released INTEGER NOT NULL DEFAULT 0,
      universo_mecanica_requested INTEGER NOT NULL DEFAULT 0,
      gl250_requested INTEGER NOT NULL DEFAULT 0,
      d800_requested INTEGER NOT NULL DEFAULT 0,
      content_access TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires_at);
    CREATE TABLE IF NOT EXISTS quiz_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_key TEXT NOT NULL,
      quiz_id TEXT NOT NULL,
      grade REAL NOT NULL CHECK (grade >= 0 AND grade <= 10),
      correct_count INTEGER NOT NULL CHECK (correct_count >= 0),
      question_count INTEGER NOT NULL CHECK (question_count > 0 AND correct_count <= question_count),
      completed_at TEXT NOT NULL,
      UNIQUE (user_id, course_key, quiz_id)
    );
  `);

  if (!database.pragma("table_info(users)").some((column) => column.name === "content_released")) {
    database.exec("ALTER TABLE users ADD COLUMN content_released INTEGER NOT NULL DEFAULT 0");
  }
  const userColumns = database.pragma("table_info(users)").map((column) => column.name);
  for (const column of [...Object.values(CONTENT_COLUMNS), ...Object.values(REQUEST_COLUMNS)]) {
    if (!userColumns.includes(column)) database.exec(`ALTER TABLE users ADD COLUMN ${column} INTEGER NOT NULL DEFAULT 0`);
  }
  if (!userColumns.includes("content_access")) {
    database.exec("ALTER TABLE users ADD COLUMN content_access TEXT NOT NULL DEFAULT '{}'");
  }
  database.exec(`
    UPDATE users SET universo_mecanica_released = 1, gl250_released = 1, d800_released = 1
    WHERE content_released = 1;
    UPDATE users SET content_released = 0 WHERE content_released = 1;
  `);
  database.initialize = async () => {};
  return database;
}

function createApp(options = {}) {
  const database = createDatabase(options);
  const configuredAdminEmails = options.adminEmails || process.env.ADMIN_EMAILS || "";
  const adminEmails = new Set(
    (Array.isArray(configuredAdminEmails) ? configuredAdminEmails : configuredAdminEmails.split(","))
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
  const withAdminStatus = (user) => {
    const { content_released: legacyContentReleased, ...publicUser } = user;
    const isAdmin = adminEmails.has(user.email.toLowerCase());
    const contentAccess = Object.fromEntries(Object.entries(CONTENT_COLUMNS).map(([key, column]) => [
      key,
      isAdmin || Boolean(user[column]) || Boolean(legacyContentReleased),
    ]));
    const requestedCourses = Object.fromEntries(Object.entries(REQUEST_COLUMNS).map(([key, column]) => [key, Boolean(user[column])]));
    for (const column of [...Object.values(CONTENT_COLUMNS), ...Object.values(REQUEST_COLUMNS)]) delete publicUser[column];
    return {
      ...publicUser,
      isAdmin,
      contentReleased: isAdmin || Object.values(contentAccess).some(Boolean),
      contentAccess,
      requestedCourses,
    };
  };

  const app = express();
  app.use(cors({
    origin(origin, callback) {
      const allowed = (process.env.FRONTEND_URL || "").split(",").map((value) => value.trim()).filter(Boolean);
      if (!origin || allowed.length === 0 || allowed.includes(origin)) return callback(null, true);
      return callback(new Error("Origem não autorizada pelo CORS."));
    },
    credentials: true,
  }));
  app.use(express.json({ limit: "10kb" }));

  async function getUserFromRequest(request) {
    const token = parseCookies(request.headers.cookie)[SESSION_COOKIE];
    if (!token) return null;
    const user = await database.prepare(`
      SELECT users.id, users.name, users.email, users.content_released,
        users.universo_mecanica_released, users.gl250_released, users.d800_released,
        users.universo_mecanica_requested, users.gl250_requested, users.d800_requested
      FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hashToken(token), Date.now());
    return user ? withAdminStatus(user) : null;
  }

  async function createSession(response, userId) {
    const token = crypto.randomBytes(32).toString("base64url");
    await database.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .run(hashToken(token), userId, Date.now() + SESSION_MAX_AGE * 1000);
    setSessionCookie(response, token);
  }

  app.post("/api/auth/register", async (request, response) => {
    const name = typeof request.body.name === "string" ? request.body.name.trim() : "";
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";
    const requestedCoursesInput = request.body.requestedCourses || request.body;
    const requestedCourses = {
      universoMecanica: requestedCoursesInput.universoMecanica ?? requestedCoursesInput["universo-mecanica"] ?? false,
      gl250: requestedCoursesInput.gl250 ?? false,
      d800: requestedCoursesInput.d800 ?? false,
    };
    const hasRequestedCourses = request.body.requestedCourses !== undefined
      || ["universoMecanica", "universo-mecanica", "gl250", "d800"].some((key) => Object.hasOwn(request.body, key));
    if (
      name.length < 2
      || name.length > 120
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || email.length > 254
      || password.length < 8
      || password.length > 256
      || (hasRequestedCourses && (
        typeof requestedCoursesInput !== "object"
        || Array.isArray(requestedCoursesInput)
        || Object.values(requestedCourses).some((value) => typeof value !== "boolean")
      ))
    ) {
      return response.status(400).json({ error: "Confira nome, e-mail e senha (mínimo de 8 caracteres)." });
    }

    try {
      const salt = crypto.randomBytes(16).toString("hex");
      const passwordHash = await hashPassword(password, salt);
      const result = await database.prepare(`
        INSERT INTO users (
          name, email, password_salt, password_hash,
          universo_mecanica_requested, gl250_requested, d800_requested, content_access
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        name,
        email,
        salt,
        passwordHash,
        database.dialect === "sqlite" ? Number(requestedCourses.universoMecanica) : requestedCourses.universoMecanica,
        database.dialect === "sqlite" ? Number(requestedCourses.gl250) : requestedCourses.gl250,
        database.dialect === "sqlite" ? Number(requestedCourses.d800) : requestedCourses.d800,
        JSON.stringify({
          gl250: requestedCourses.gl250,
          d800: requestedCourses.d800,
          "universo-mecanica": requestedCourses.universoMecanica,
        }),
      );
      const user = withAdminStatus({
        id: Number(result.lastInsertRowid),
        name,
        email,
        universo_mecanica_requested: requestedCourses.universoMecanica,
        gl250_requested: requestedCourses.gl250,
        d800_requested: requestedCourses.d800,
      });
      await createSession(response, user.id);
      return response.status(201).json({ user });
    } catch (error) {
      if (error.code === "SQLITE_CONSTRAINT_UNIQUE" || error.code === "23505") {
        return response.status(409).json({ error: "Já existe uma conta com este e-mail." });
      }
      if (error.code === "PGRST204" || error.code === "42703") {
        console.error("Colunas de solicitação de cursos ausentes no banco:", error);
        return response.status(503).json({
          error: "O banco ainda não possui as colunas de solicitação dos cursos. Execute backend/supabase-permissions.sql no Supabase e reinicie a API.",
        });
      }
      console.error("Falha ao registrar usuário:", error);
      return response.status(500).json({ error: "Não foi possível criar a conta." });
    }
  });

  app.post("/api/auth/login", async (request, response) => {
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";
    const account = await database.prepare(`SELECT id, name, email, password_salt, password_hash, content_released,
      universo_mecanica_released, gl250_released, d800_released,
      universo_mecanica_requested, gl250_requested, d800_requested FROM users WHERE email = ?`)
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

    await createSession(response, account.id);
    return response.json({ user: withAdminStatus({
      id: account.id,
      name: account.name,
      email: account.email,
      content_released: account.content_released,
      universo_mecanica_released: account.universo_mecanica_released,
      gl250_released: account.gl250_released,
      d800_released: account.d800_released,
      universo_mecanica_requested: account.universo_mecanica_requested,
      gl250_requested: account.gl250_requested,
      d800_requested: account.d800_requested,
    }) });
  });

  app.get("/api/auth/session", async (request, response) => {
    await database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
    const user = await getUserFromRequest(request);
    if (!user) return response.status(401).json({ error: "Sessão não encontrada." });
    return response.json({ user });
  });

  app.get("/api/users", async (request, response) => {
    const currentUser = await getUserFromRequest(request);
    if (!currentUser) return response.status(401).json({ error: "Faça login para visualizar os usuários." });
    if (!currentUser.isAdmin) return response.status(403).json({ error: "Acesso permitido apenas para administradores." });

    const users = await database.prepare(`
      SELECT id, name, email, content_released, universo_mecanica_released, gl250_released, d800_released,
        universo_mecanica_requested, gl250_requested, d800_requested, created_at
      FROM users
      ORDER BY created_at DESC, id DESC
    `).all();

    return response.json({ users: users.map(withAdminStatus) });
  });

  app.get("/api/users/:id/progress", async (request, response) => {
    const currentUser = await getUserFromRequest(request);
    if (!currentUser) return response.status(401).json({ error: "Faça login para visualizar o progresso." });
    if (!currentUser.isAdmin) return response.status(403).json({ error: "Acesso permitido apenas para administradores." });

    const userId = Number(request.params.id);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return response.status(400).json({ error: "Identificador de usuário inválido." });
    }

    const targetUser = await database.prepare(`
      SELECT id, email, content_released, universo_mecanica_released, gl250_released, d800_released,
        universo_mecanica_requested, gl250_requested, d800_requested
      FROM users WHERE id = ?
    `).get(userId);
    if (!targetUser) return response.status(404).json({ error: "Usuário não encontrado." });

    try {
      const results = await database.prepare(`
        SELECT course_key, quiz_id, grade, correct_count, question_count, completed_at
        FROM quiz_results
        WHERE user_id = ?
        ORDER BY completed_at DESC, course_key ASC, quiz_id ASC
      `).all(userId);
      const contentAccess = withAdminStatus(targetUser).contentAccess;
      const courses = Object.entries(COURSE_QUIZ_COUNTS)
        .filter(([courseKey]) => contentAccess[courseKey])
        .map(([courseKey, totalQuizzes]) => {
          const courseResults = results
            .filter((result) => result.course_key === courseKey)
            .map((result) => ({
              quizId: Number(result.quiz_id),
              grade: Number(result.grade),
              correctCount: result.correct_count,
              questionCount: result.question_count,
              completedAt: result.completed_at,
            }));
          const completedQuizzes = Math.min(courseResults.length, totalQuizzes);

          return {
            courseKey,
            totalQuizzes,
            completedQuizzes,
            progressPercent: Math.round((completedQuizzes / totalQuizzes) * 100),
            results: courseResults,
          };
        });

      return response.json({ courses });
    } catch (error) {
      if (isMissingQuizResultsTable(error)) {
        return response.status(503).json({
          error: "A tabela de resultados não está configurada no banco. Execute o SQL atualizado backend/supabase-permissions.sql no Supabase.",
        });
      }
      return response.status(500).json({ error: "Não foi possível carregar o progresso do usuário." });
    }
  });

  app.post("/api/users", async (request, response) => {
    const currentUser = await getUserFromRequest(request);
    if (!currentUser) return response.status(401).json({ error: "Faça login para criar um usuário." });
    if (!currentUser.isAdmin) return response.status(403).json({ error: "Acesso permitido apenas para administradores." });

    const name = typeof request.body.name === "string" ? request.body.name.trim() : "";
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";
    if (
      name.length < 2
      || name.length > 120
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || email.length > 254
      || password.length < 8
      || password.length > 256
    ) {
      return response.status(400).json({ error: "Informe nome, e-mail e senha (mínimo de 8 caracteres)." });
    }

    try {
      const salt = crypto.randomBytes(16).toString("hex");
      const passwordHash = await hashPassword(password, salt);
      const result = await database.prepare(`
        INSERT INTO users (name, email, password_salt, password_hash)
        VALUES (?, ?, ?, ?)
      `).run(
        name,
        email,
        salt,
        passwordHash,
      );
      const createdUser = await database.prepare(`
        SELECT id, name, email, content_released,
          universo_mecanica_released, gl250_released, d800_released,
          universo_mecanica_requested, gl250_requested, d800_requested, created_at
        FROM users WHERE id = ?
      `).get(result.lastInsertRowid);
      return response.status(201).json({ user: withAdminStatus(createdUser) });
    } catch (error) {
      if (error.code === "SQLITE_CONSTRAINT_UNIQUE" || error.code === "23505") {
        return response.status(409).json({ error: "Já existe uma conta com este e-mail." });
      }
      console.error("Falha ao criar usuário pelo painel administrativo:", error);
      return response.status(500).json({ error: "Não foi possível criar o usuário." });
    }
  });

  app.delete("/api/users/:id", async (request, response) => {
    const currentUser = await getUserFromRequest(request);
    if (!currentUser) return response.status(401).json({ error: "Faça login para excluir um usuário." });
    if (!currentUser.isAdmin) return response.status(403).json({ error: "Acesso permitido apenas para administradores." });

    const userId = Number(request.params.id);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return response.status(400).json({ error: "Informe um usuário válido para excluir." });
    }
    if (userId === Number(currentUser.id)) {
      return response.status(403).json({ error: "Não é permitido excluir a própria conta administrativa." });
    }

    const targetUser = await database.prepare("SELECT id, email FROM users WHERE id = ?").get(userId);
    if (!targetUser) return response.status(404).json({ error: "Usuário não encontrado." });
    if (withAdminStatus(targetUser).isAdmin) {
      return response.status(403).json({ error: "Não é permitido excluir outra conta administrativa." });
    }

    try {
      const deletion = await database.prepare("DELETE FROM users WHERE id = ?").run(userId);
      if (!deletion.changes) return response.status(404).json({ error: "Usuário não encontrado." });
      return response.status(204).end();
    } catch (error) {
      console.error("Falha ao excluir usuário:", error);
      return response.status(500).json({ error: "Não foi possível excluir o usuário." });
    }
  });

  app.patch("/api/auth/request-access", async (request, response) => {
    const currentUser = await getUserFromRequest(request);
    if (!currentUser) return response.status(401).json({ error: "Faça login para solicitar acesso ao curso." });

    const { contentKey } = request.body;
    if (!Object.hasOwn(CONTENT_COLUMNS, contentKey)) {
      return response.status(400).json({ error: "Informe um curso válido para solicitar acesso." });
    }

    const user = await database.prepare(`SELECT id, email, content_released,
      universo_mecanica_released, gl250_released, d800_released,
      universo_mecanica_requested, gl250_requested, d800_requested FROM users WHERE id = ?`)
      .get(currentUser.id);
    if (!user) return response.status(404).json({ error: "Usuário não encontrado." });
    if (withAdminStatus(user).contentAccess[contentKey]) {
      return response.status(409).json({ error: "Este curso já está liberado para sua conta." });
    }

    await database.prepare(`UPDATE users SET ${REQUEST_COLUMNS[contentKey]} = ? WHERE id = ?`)
      .run(database.dialect === "sqlite" ? 1 : true, currentUser.id);
    const updatedUser = await database.prepare(`SELECT id, email, content_released,
      universo_mecanica_released, gl250_released, d800_released,
      universo_mecanica_requested, gl250_requested, d800_requested FROM users WHERE id = ?`)
      .get(currentUser.id);
    if (!updatedUser || !withAdminStatus(updatedUser).requestedCourses[contentKey]) {
      return response.status(409).json({ error: "Não foi possível confirmar a solicitação de acesso." });
    }

    return response.json({ contentKey, requestedCourses: withAdminStatus(updatedUser).requestedCourses });
  });

  app.patch("/api/users/:id/content", async (request, response) => {
    const currentUser = await getUserFromRequest(request);
    if (!currentUser) return response.status(401).json({ error: "Faça login para alterar o acesso ao conteúdo." });
    if (!currentUser.isAdmin) return response.status(403).json({ error: "Acesso permitido apenas para administradores." });

    const userId = Number(request.params.id);
    const contentReleased = request.body.contentReleased;
    if (!Number.isSafeInteger(userId) || userId < 1 || typeof contentReleased !== "boolean") {
      return response.status(400).json({ error: "Informe um usuário e um estado de liberação válido." });
    }
    const contentKey = request.body.contentKey;
    if (contentKey !== undefined && !Object.hasOwn(CONTENT_COLUMNS, contentKey)) {
      return response.status(400).json({ error: "Informe um conteúdo válido para alterar a liberação." });
    }

    const targetUser = await database.prepare(`SELECT id, email, content_released,
      universo_mecanica_released, gl250_released, d800_released,
      universo_mecanica_requested, gl250_requested, d800_requested FROM users WHERE id = ?`)
      .get(userId);
    if (!targetUser) return response.status(404).json({ error: "Usuário não encontrado." });
    const releasedValue = database.dialect === "sqlite" ? Number(contentReleased) : contentReleased;
    if (contentKey) {
      await database.prepare(`UPDATE users SET ${CONTENT_COLUMNS[contentKey]} = ? WHERE id = ?`)
        .run(releasedValue, userId);
      await database.prepare(`UPDATE users SET ${REQUEST_COLUMNS[contentKey]} = ? WHERE id = ?`)
        .run(database.dialect === "sqlite" ? 0 : false, userId);
      const updatedUser = await database.prepare(`SELECT id, email, content_released,
        universo_mecanica_released, gl250_released, d800_released,
        universo_mecanica_requested, gl250_requested, d800_requested FROM users WHERE id = ?`)
        .get(userId);
      if (!updatedUser || Boolean(updatedUser[CONTENT_COLUMNS[contentKey]]) !== contentReleased) {
        return response.status(409).json({ error: "O banco não confirmou a liberação deste curso. Verifique as colunas *_released no Supabase e tente novamente." });
      }
      const contentAccess = withAdminStatus(updatedUser).contentAccess;
      return response.json({
        id: userId,
        contentKey,
        contentReleased: contentAccess[contentKey],
        contentAccess,
        requestedCourses: withAdminStatus(updatedUser).requestedCourses,
      });
    } else {
      const update = await database.prepare("UPDATE users SET content_released = ? WHERE id = ?")
        .run(releasedValue, userId);
      if (!update.changes) return response.status(404).json({ error: "Usuário não encontrado ou alteração não persistida." });
      for (const column of Object.values(CONTENT_COLUMNS)) {
        const contentUpdate = await database.prepare(`UPDATE users SET ${column} = ? WHERE id = ?`).run(releasedValue, userId);
        if (!contentUpdate.changes) return response.status(404).json({ error: "Usuário não encontrado ou alteração não persistida." });
      }
    }
    return response.json({ id: userId, contentReleased });
  });

  app.get("/api/results", async (request, response) => {
    const currentUser = await getUserFromRequest(request);
    if (!currentUser) return response.status(401).json({ error: "Faça login para visualizar seus resultados." });

    try {
      const results = await database.prepare(`
        SELECT course_key, quiz_id, grade, correct_count, question_count, completed_at
        FROM quiz_results
        WHERE user_id = ?
        ORDER BY completed_at DESC, course_key ASC, quiz_id ASC
      `).all(currentUser.id);
      return response.json({ results: results.map((result) => ({
        courseKey: result.course_key,
        quizId: Number(result.quiz_id),
        grade: Number(result.grade),
        correctCount: result.correct_count,
        questionCount: result.question_count,
        completedAt: result.completed_at,
      })) });
    } catch (error) {
      if (isMissingQuizResultsTable(error)) {
        return response.status(503).json({
          error: "A tabela de resultados não está configurada no banco. Execute o SQL atualizado backend/supabase-permissions.sql no Supabase.",
        });
      }
      return response.status(500).json({ error: "Não foi possível carregar seus resultados." });
    }
  });

  app.post("/api/results", async (request, response) => {
    const currentUser = await getUserFromRequest(request);
    if (!currentUser) return response.status(401).json({ error: "Faça login para salvar seus resultados." });

    const body = request.body || {};
    const { courseKey, quizId, grade, correctCount, questionCount } = body;
    const numericQuizId = typeof quizId === "number" ? quizId : Number(quizId);
    const completedAt = new Date(body.completedAt || Date.now());
    let validationError = "";
    if (typeof courseKey !== "string" || !Object.hasOwn(COURSE_QUIZ_COUNTS, courseKey)) {
      validationError = "O curso informado não é reconhecido.";
    } else if (!Number.isSafeInteger(numericQuizId) || numericQuizId < 1 || numericQuizId > COURSE_QUIZ_COUNTS[courseKey]) {
      validationError = "O número do quiz não existe neste curso.";
    } else if (typeof grade !== "number" || !Number.isFinite(grade) || grade < 0 || grade > 10) {
      validationError = "A nota precisa ser um número entre 0 e 10.";
    } else if (
      !Number.isSafeInteger(correctCount)
      || correctCount < 0
      || !Number.isSafeInteger(questionCount)
      || questionCount < 1
      || questionCount > 100
      || correctCount > questionCount
    ) {
      validationError = "As quantidades de acertos e questões são inválidas.";
    } else if (grade !== Number(((correctCount / questionCount) * 10).toFixed(1))) {
      validationError = "A nota não corresponde à quantidade de acertos e questões.";
    } else if (Number.isNaN(completedAt.getTime())) {
      validationError = "A data de conclusão é inválida.";
    }
    if (validationError) return response.status(400).json({ error: validationError });

    const normalizedCompletedAt = completedAt.toISOString();
    try {
      await database.prepare(`
        INSERT INTO quiz_results (user_id, course_key, quiz_id, grade, correct_count, question_count, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (user_id, course_key, quiz_id) DO UPDATE SET
          grade = EXCLUDED.grade,
          correct_count = EXCLUDED.correct_count,
          question_count = EXCLUDED.question_count,
          completed_at = EXCLUDED.completed_at
      `).run(
        currentUser.id,
        courseKey,
        String(numericQuizId),
        grade,
        correctCount,
        questionCount,
        normalizedCompletedAt,
      );

      return response.status(200).json({
        result: {
          courseKey,
          quizId: numericQuizId,
          grade,
          correctCount,
          questionCount,
          completedAt: normalizedCompletedAt,
        },
      });
    } catch (error) {
      if (isMissingQuizResultsTable(error)) {
        return response.status(503).json({
          error: "A tabela de resultados não está configurada no banco. Execute o SQL atualizado backend/supabase-permissions.sql no Supabase.",
        });
      }
      console.error("Falha ao salvar resultado do quiz:", error);
      return response.status(500).json({ error: "Não foi possível salvar seu resultado." });
    }
  });

  app.post("/api/auth/logout", async (request, response) => {
    const token = parseCookies(request.headers.cookie)[SESSION_COOKIE];
    if (token) await database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    clearSessionCookie(response);
    return response.status(204).end();
  });

  app.get("/api/health", (request, response) => response.json({ status: "ok" }));

  app.use((request, response, next) => {
    if (request.method === "GET" && !request.path.startsWith("/api/")) {
      return response.status(404).json({ error: "Endpoint não encontrado. O frontend é hospedado separadamente." });
    }
    return next();
  });

  app.locals.database = database;
  return app;
}

if (require.main === module) {
  const app = createApp();
  const port = Number(process.env.PORT) || 4000;
  Promise.resolve(app.locals.database.initialize()).then(() => {
    app.listen(port, () => console.log(`API disponível na porta ${port}`));
  }).catch((error) => {
    console.error("Não foi possível inicializar o banco:", error);
    process.exit(1);
  });
}

module.exports = { createApp };