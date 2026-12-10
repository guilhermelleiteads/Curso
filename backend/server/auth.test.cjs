const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const request = require("supertest");
const { createApp } = require("./index");

test("registers separate users and preserves their accounts and sessions in SQLite", async (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "quiz-platform-test-"));
  const databasePath = path.join(directory, "platform.sqlite");
  let app = createApp({ databasePath });
  context.after(() => {
    app.locals.database.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const firstUser = request.agent(app);
  const secondUser = request.agent(app);
  const firstRegistration = await firstUser.post("/api/auth/register").send({
    name: "Maria Silva",
    email: "MARIA@example.com",
    password: "senha-segura-1",
  });
  const secondRegistration = await secondUser.post("/api/auth/register").send({
    name: "João Souza",
    email: "joao@example.com",
    password: "senha-segura-2",
  });

  assert.equal(firstRegistration.status, 201);
  assert.equal(secondRegistration.status, 201);
  assert.notEqual(firstRegistration.body.user.id, secondRegistration.body.user.id);
  assert.equal(firstRegistration.body.user.email, "maria@example.com");
  assert.match(firstRegistration.headers["set-cookie"][0], /HttpOnly/);
  const firstSessionCookie = firstRegistration.headers["set-cookie"][0].split(";")[0];
  const secondSessionCookie = secondRegistration.headers["set-cookie"][0].split(";")[0];
  assert.equal(app.locals.database.prepare("SELECT COUNT(*) AS count FROM users").get().count, 2);
  assert.equal(app.locals.database.prepare("SELECT password_hash FROM users WHERE id = ?")
    .get(firstRegistration.body.user.id).password_hash.includes("senha-segura"), false);

  const duplicate = await request(app).post("/api/auth/register").send({
    name: "Outra Maria",
    email: "maria@example.com",
    password: "senha-segura-3",
  });
  assert.equal(duplicate.status, 409);

  const badLogin = await request(app).post("/api/auth/login").send({
    email: "maria@example.com",
    password: "senha-incorreta",
  });
  assert.equal(badLogin.status, 401);

  app.locals.database.close();
  app = createApp({ databasePath });
  assert.deepEqual((await request(app).get("/api/auth/session").set("Cookie", firstSessionCookie)).body.user, firstRegistration.body.user);
  assert.deepEqual((await request(app).get("/api/auth/session").set("Cookie", secondSessionCookie)).body.user, secondRegistration.body.user);

  await request(app).post("/api/auth/logout").set("Cookie", firstSessionCookie).expect(204);
  await request(app).get("/api/auth/session").set("Cookie", firstSessionCookie).expect(401);
  await request(app).get("/api/auth/session").set("Cookie", secondSessionCookie).expect(200);
});

test("rejects malformed or incomplete registration data", async () => {
  const app = createApp({ databasePath: ":memory:" });
  try {
    const response = await request(app).post("/api/auth/register").send({
      name: "A",
      email: "invalido",
      password: "curta",
    });
    assert.equal(response.status, 400);
  } finally {
    app.locals.database.close();
  }
});

test("persists public signup course requests in the requested columns without granting access", async () => {
  const app = createApp({ databasePath: ":memory:" });
  try {
    const registration = await request(app).post("/api/auth/register").send({
      name: "Aluno solicitante",
      email: "solicitante@example.com",
      password: "senha-segura-1",
      requestedCourses: {
        gl250: true,
        d800: true,
        "universo-mecanica": true,
      },
    }).expect(201);

    const storedCourses = app.locals.database.prepare(`
      SELECT universo_mecanica_requested, gl250_requested, d800_requested,
        universo_mecanica_released, gl250_released, d800_released, content_access
      FROM users WHERE id = ?
    `).get(registration.body.user.id);

    assert.deepEqual(storedCourses, {
      universo_mecanica_requested: 1,
      gl250_requested: 1,
      d800_requested: 1,
      universo_mecanica_released: 0,
      gl250_released: 0,
      d800_released: 0,
      content_access: JSON.stringify({ gl250: true, d800: true, "universo-mecanica": true }),
    });
    assert.deepEqual(registration.body.user.requestedCourses, {
      universoMecanica: true,
      gl250: true,
      d800: true,
    });
    assert.deepEqual(registration.body.user.contentAccess, {
      universoMecanica: false,
      gl250: false,
      d800: false,
    });
  } finally {
    app.locals.database.close();
  }
});

test("accepts direct legacy course flags and persists them as requested courses", async () => {
  const app = createApp({ databasePath: ":memory:" });
  try {
    const registration = await request(app).post("/api/auth/register").send({
      name: "Aluno formato direto",
      email: "direto@example.com",
      password: "senha-segura-1",
      gl250: true,
      d800: true,
      "universo-mecanica": true,
    }).expect(201);

    const requested = app.locals.database.prepare(`
      SELECT universo_mecanica_requested, gl250_requested, d800_requested FROM users WHERE id = ?
    `).get(registration.body.user.id);
    assert.deepEqual(requested, {
      universo_mecanica_requested: 1,
      gl250_requested: 1,
      d800_requested: 1,
    });
  } finally {
    app.locals.database.close();
  }
});

test("sends signup course requests to Supabase REST columns", async () => {
  const originalFetch = global.fetch;
  const supabaseCalls = [];
  global.fetch = async (url, options = {}) => {
    supabaseCalls.push({ url: String(url), options });
    const isUserInsert = String(url).includes("/rest/v1/users");
    return {
      ok: true,
      status: 201,
      text: async () => isUserInsert ? JSON.stringify([{ id: 45 }]) : "",
    };
  };

  const app = createApp({
    supabaseRest: true,
    supabaseUrl: "https://example.supabase.co",
    supabaseSecretKey: "test-service-role-key",
  });
  try {
    const registration = await request(app).post("/api/auth/register").send({
      name: "Aluno Supabase",
      email: "supabase@example.com",
      password: "senha-segura-1",
      requestedCourses: { universoMecanica: true, gl250: true, d800: true },
    }).expect(201);

    const userInsert = supabaseCalls.find(({ url }) => url.includes("/rest/v1/users"));
    const userPayload = JSON.parse(userInsert.options.body);
    assert.equal(userPayload.name, "Aluno Supabase");
    assert.equal(userPayload.email, "supabase@example.com");
    assert.equal(typeof userPayload.password_salt, "string");
    assert.equal(typeof userPayload.password_hash, "string");
    assert.equal(userPayload.universo_mecanica_requested, true);
    assert.equal(userPayload.gl250_requested, true);
    assert.equal(userPayload.d800_requested, true);
    assert.deepEqual(userPayload.content_access, {
      gl250: true,
      d800: true,
      "universo-mecanica": true,
    });
    assert.deepEqual(registration.body.user.requestedCourses, {
      universoMecanica: true,
      gl250: true,
      d800: true,
    });
  } finally {
    app.locals.database.close();
    global.fetch = originalFetch;
  }
});

test("confirms GL250 and D800 releases through Supabase read-back when PATCH has no body", async () => {
  const originalFetch = global.fetch;
  const users = new Map();
  const sessions = new Map();
  let nextUserId = 1;

  global.fetch = async (url, options = {}) => {
    const parsedUrl = new URL(String(url));
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.searchParams;
    let rows = null;

    if (pathname === "/rest/v1/users" && options.method === "POST") {
      const payload = JSON.parse(options.body);
      const user = {
        id: nextUserId++,
        content_released: false,
        universo_mecanica_released: false,
        gl250_released: false,
        d800_released: false,
        universo_mecanica_requested: false,
        gl250_requested: false,
        d800_requested: false,
        ...payload,
      };
      users.set(user.id, user);
      rows = [user];
    } else if (pathname === "/rest/v1/users" && options.method === "GET") {
      const idFilter = query.get("id");
      rows = idFilter ? [users.get(Number(idFilter.slice(3)))].filter(Boolean) : [...users.values()];
    } else if (pathname === "/rest/v1/users" && options.method === "PATCH") {
      const idFilter = query.get("id");
      const user = users.get(Number(idFilter.slice(3)));
      if (user) Object.assign(user, JSON.parse(options.body));
      return { ok: true, status: 204, text: async () => "" };
    } else if (pathname === "/rest/v1/sessions" && options.method === "POST") {
      const session = JSON.parse(options.body);
      sessions.set(session.token_hash, session);
      return { ok: true, status: 201, text: async () => "" };
    } else if (pathname === "/rest/v1/sessions" && options.method === "GET") {
      const tokenHash = query.get("token_hash")?.slice(3);
      const session = sessions.get(tokenHash);
      rows = session && session.expires_at > Number(query.get("expires_at")?.slice(3))
        ? [{ user_id: session.user_id, expires_at: session.expires_at }]
        : [];
    } else {
      throw new Error(`Unexpected Supabase request: ${options.method} ${url}`);
    }

    return { ok: true, status: 200, text: async () => JSON.stringify(rows) };
  };

  const app = createApp({
    supabaseRest: true,
    supabaseUrl: "https://example.supabase.co",
    supabaseSecretKey: "test-service-role-key",
    adminEmails: ["admin@example.com"],
  });
  try {
    const administrator = request.agent(app);
    const adminRegistration = await administrator.post("/api/auth/register").send({
      name: "Admin",
      email: "admin@example.com",
      password: "senha-segura-1",
    }).expect(201);
    const studentId = nextUserId++;
    users.set(studentId, {
      id: studentId,
      name: "Aluno",
      email: "aluno@example.com",
      content_released: false,
      universo_mecanica_released: false,
      gl250_released: false,
      d800_released: false,
      universo_mecanica_requested: false,
      gl250_requested: false,
      d800_requested: false,
    });

    for (const contentKey of ["gl250", "d800"]) {
      const releaseResponse = await administrator.patch(`/api/users/${studentId}/content`)
        .send({ contentKey, contentReleased: true });
      assert.equal(releaseResponse.status, 200, JSON.stringify(releaseResponse.body));
      assert.equal(releaseResponse.body.contentAccess[contentKey], true);
    }
    assert.equal(users.get(studentId).gl250_released, true);
    assert.equal(users.get(studentId).d800_released, true);
    assert.equal(adminRegistration.body.user.isAdmin, true);
  } finally {
    await app.locals.database.close();
    global.fetch = originalFetch;
  }
});

test("creates quiz result storage with per-user quiz uniqueness and valid score checks", async () => {
  const app = createApp({ databasePath: ":memory:" });
  try {
    const resultTable = app.locals.database.prepare("PRAGMA table_info(quiz_results)").all();
    assert.deepEqual(resultTable.map((column) => column.name), [
      "id",
      "user_id",
      "course_key",
      "quiz_id",
      "grade",
      "correct_count",
      "question_count",
      "completed_at",
    ]);

    const user = await request(app).post("/api/auth/register").send({
      name: "Aluno de teste",
      email: "resultado@example.com",
      password: "senha-segura-1",
    });
    const insertResult = app.locals.database.prepare(`
      INSERT INTO quiz_results (user_id, course_key, quiz_id, grade, correct_count, question_count, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const resultValues = [user.body.user.id, "gl250", "quiz-1", 8.5, 17, 20, new Date().toISOString()];

    insertResult.run(...resultValues);
    assert.throws(() => insertResult.run(...resultValues), { code: "SQLITE_CONSTRAINT_UNIQUE" });
    assert.throws(() => insertResult.run(user.body.user.id, "gl250", "quiz-2", 11, 17, 20, new Date().toISOString()), /CHECK constraint failed/);
  } finally {
    app.locals.database.close();
  }
});

test("saves and lists quiz results only for the authenticated user", async () => {
  const app = createApp({ databasePath: ":memory:" });
  try {
    const firstStudent = request.agent(app);
    const secondStudent = request.agent(app);
    const firstAccount = await firstStudent.post("/api/auth/register").send({
      name: "Primeiro aluno",
      email: "primeiro@example.com",
      password: "senha-segura-1",
    });
    const secondAccount = await secondStudent.post("/api/auth/register").send({
      name: "Segundo aluno",
      email: "segundo@example.com",
      password: "senha-segura-2",
    });

    await request(app).get("/api/results").expect(401);
    await request(app).post("/api/results").send({}).expect(401);
    await secondStudent.get("/api/results").expect(200, { results: [] });

    const resultBody = {
      userId: secondAccount.body.user.id,
      courseKey: "gl250",
      quizId: 1,
      grade: 8.5,
      correctCount: 17,
      questionCount: 20,
      completedAt: "2026-12-08T12:00:00.000Z",
    };
    const savedResult = await firstStudent.post("/api/results").send(resultBody).expect(200);
    assert.deepEqual(savedResult.body.result, {
      courseKey: "gl250",
      quizId: 1,
      grade: 8.5,
      correctCount: 17,
      questionCount: 20,
      completedAt: "2026-12-08T12:00:00.000Z",
    });

    const updatedResult = await firstStudent.post("/api/results").send({
      ...resultBody,
      grade: 9,
      correctCount: 18,
      completedAt: "2026-12-08T12:30:00.000Z",
    }).expect(200);
    assert.equal(updatedResult.body.result.grade, 9);
    const firstResults = await firstStudent.get("/api/results").expect(200);
    assert.equal(firstResults.body.results.length, 1);
    assert.equal(firstResults.body.results[0].grade, 9);
    assert.equal(firstResults.body.results[0].quizId, 1);
    await secondStudent.get("/api/results").expect(200, { results: [] });

    const invalidPayloads = [
      { ...resultBody, courseKey: "unknown" },
      { ...resultBody, quizId: 10 },
      { ...resultBody, grade: 11 },
      { ...resultBody, correctCount: 21 },
      { ...resultBody, grade: 8, correctCount: 17 },
      { ...resultBody, completedAt: "data-invalida" },
    ];
    for (const invalidPayload of invalidPayloads) {
      await firstStudent.post("/api/results").send(invalidPayload).expect(400);
    }
  } finally {
    app.locals.database.close();
  }
});

test("preserves quiz results after the API database is reopened", async (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "quiz-platform-results-restart-"));
  const databasePath = path.join(directory, "platform.sqlite");
  let app = createApp({ databasePath });
  context.after(() => {
    app.locals.database.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const student = request.agent(app);
  const registration = await student.post("/api/auth/register").send({
    name: "Aluno persistente",
    email: "persistente@example.com",
    password: "senha-segura-1",
  }).expect(201);
  const sessionCookie = registration.headers["set-cookie"][0].split(";")[0];
  const savedResult = {
    courseKey: "d800",
    quizId: 4,
    grade: 9,
    correctCount: 9,
    questionCount: 10,
    completedAt: "2026-12-08T15:00:00.000Z",
  };

  await student.post("/api/results").send(savedResult).expect(200);
  app.locals.database.close();
  app = createApp({ databasePath });

  const restoredResults = await request(app)
    .get("/api/results")
    .set("Cookie", sessionCookie)
    .expect(200);
  assert.deepEqual(restoredResults.body.results, [{
    ...savedResult,
    correctCount: 9,
    questionCount: 10,
  }]);
});

test("reports when quiz result storage is missing from the database", async () => {
  const app = createApp({ databasePath: ":memory:" });
  try {
    const student = request.agent(app);
    await student.post("/api/auth/register").send({
      name: "Aluno de teste",
      email: "sem-tabela@example.com",
      password: "senha-segura-1",
    }).expect(201);
    app.locals.database.exec("DROP TABLE quiz_results");

    await student.get("/api/results").expect(503, {
      error: "A tabela de resultados não está configurada no banco. Execute o SQL atualizado backend/supabase-permissions.sql no Supabase.",
    });
    await student.post("/api/results").send({
      courseKey: "gl250",
      quizId: 1,
      grade: 8.5,
      correctCount: 17,
      questionCount: 20,
      completedAt: "2026-12-08T12:00:00.000Z",
    }).expect(503, {
      error: "A tabela de resultados não está configurada no banco. Execute o SQL atualizado backend/supabase-permissions.sql no Supabase.",
    });
  } finally {
    app.locals.database.close();
  }
});

test("migrates existing global content access into all three course permissions", async (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "quiz-platform-migration-test-"));
  const databasePath = path.join(directory, "platform.sqlite");
  let app = createApp({ databasePath });
  context.after(() => {
    app.locals.database.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const registration = await request.agent(app).post("/api/auth/register").send({
    name: "Aluno legado",
    email: "legado@example.com",
    password: "senha-segura-1",
  });
  const sessionCookie = registration.headers["set-cookie"][0].split(";")[0];
  app.locals.database.prepare("UPDATE users SET content_released = 1 WHERE id = ?")
    .run(registration.body.user.id);
  app.locals.database.close();

  app = createApp({ databasePath });
  const session = await request(app).get("/api/auth/session").set("Cookie", sessionCookie).expect(200);
  assert.deepEqual(session.body.user.contentAccess, {
    universoMecanica: true,
    gl250: true,
    d800: true,
  });
  assert.equal(app.locals.database.prepare("SELECT content_released FROM users WHERE id = ?")
    .get(registration.body.user.id).content_released, 0);
});

test("restricts the users list to configured administrators", async (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "quiz-platform-admin-test-"));
  const app = createApp({
    databasePath: path.join(directory, "platform.sqlite"),
    adminEmails: ["admin@example.com"],
  });
  context.after(() => {
    app.locals.database.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const regularUser = request.agent(app);
  const administrator = request.agent(app);
  const regularRegistration = await regularUser.post("/api/auth/register").send({
    name: "Aluno",
    email: "aluno@example.com",
    password: "senha-segura-1",
    requestedCourses: { universoMecanica: true, gl250: true, d800: true },
  });
  const adminRegistration = await administrator.post("/api/auth/register").send({
    name: "Admin",
    email: "ADMIN@example.com",
    password: "senha-segura-2",
  });

  assert.equal(regularRegistration.body.user.isAdmin, false);
  assert.equal(regularRegistration.body.user.contentReleased, false);
  assert.deepEqual(regularRegistration.body.user.contentAccess, {
    universoMecanica: false,
    gl250: false,
    d800: false,
  });
  assert.deepEqual(regularRegistration.body.user.requestedCourses, {
    universoMecanica: true,
    gl250: true,
    d800: true,
  });
  assert.equal(adminRegistration.body.user.isAdmin, true);
  await request(app).get("/api/users").expect(401);
  await regularUser.get("/api/users").expect(403);
  await regularUser.patch(`/api/users/${regularRegistration.body.user.id}/content`)
    .send({ contentReleased: true }).expect(403);
  await regularUser.post("/api/users").send({}).expect(403);
  await regularUser.delete(`/api/users/${regularRegistration.body.user.id}`).expect(403);
  await administrator.delete(`/api/users/${adminRegistration.body.user.id}`).expect(403, {
    error: "Não é permitido excluir a própria conta administrativa.",
  });

  const accessRequestAgent = request.agent(app);
  const accessRequestUser = await accessRequestAgent.post("/api/auth/register").send({
    name: "Aluno solicitante",
    email: "solicitante@example.com",
    password: "senha-segura-3",
  }).expect(201);
  const accessRequestResponse = await accessRequestAgent.patch("/api/auth/request-access")
    .send({ contentKey: "gl250" }).expect(200);
  assert.deepEqual(accessRequestResponse.body, {
    contentKey: "gl250",
    requestedCourses: { universoMecanica: false, gl250: true, d800: false },
  });
  const listedRequestUser = (await administrator.get("/api/users").expect(200)).body.users
    .find((user) => user.id === accessRequestUser.body.user.id);
  assert.equal(listedRequestUser.requestedCourses.gl250, true);
  await accessRequestAgent.patch("/api/auth/request-access").send({ contentKey: "invalid" }).expect(400);

  await administrator.patch(`/api/users/${regularRegistration.body.user.id}/content`)
    .send({ contentKey: "gl250", contentReleased: true }).expect(200, {
      id: regularRegistration.body.user.id,
      contentKey: "gl250",
      contentReleased: true,
      contentAccess: { universoMecanica: false, gl250: true, d800: false },
      requestedCourses: { universoMecanica: true, gl250: false, d800: true },
    });
  const usersResponse = await administrator.get("/api/users").expect(200);
  assert.equal(usersResponse.body.users.length, 3);
  const listedUser = usersResponse.body.users.find((user) => user.id === regularRegistration.body.user.id);
  assert.equal(listedUser.contentReleased, true);
  assert.deepEqual(listedUser.contentAccess, { universoMecanica: false, gl250: true, d800: false });
  assert.deepEqual(listedUser.requestedCourses, { universoMecanica: true, gl250: false, d800: true });

  const updatedSession = await regularUser.get("/api/auth/session").expect(200);
  assert.equal(updatedSession.body.user.contentReleased, true);
  assert.deepEqual(updatedSession.body.user.contentAccess, listedUser.contentAccess);

  const freshLogin = await request(app).post("/api/auth/login").send({
    email: "aluno@example.com",
    password: "senha-segura-1",
  }).expect(200);
  assert.deepEqual(freshLogin.body.user.contentAccess, listedUser.contentAccess);

  const createdUserResponse = await administrator.post("/api/users").send({
    name: "Nova aluna",
    email: "nova@example.com",
    password: "senha-inicial-1",
    contentAccess: { universoMecanica: true, gl250: false, d800: true },
  }).expect(201);
  assert.deepEqual(createdUserResponse.body.user.contentAccess, {
    universoMecanica: false,
    gl250: false,
    d800: false,
  });
  const createdUserId = createdUserResponse.body.user.id;
  const persistedPermissions = app.locals.database.prepare(`
    SELECT universo_mecanica_released, gl250_released, d800_released FROM users WHERE id = ?
  `).get(createdUserId);
  assert.deepEqual(persistedPermissions, {
    universo_mecanica_released: 0,
    gl250_released: 0,
    d800_released: 0,
  });
  const createdUserList = await administrator.get("/api/users").expect(200);
  assert.deepEqual(createdUserList.body.users.find((user) => user.id === createdUserId).contentAccess, {
    universoMecanica: false,
    gl250: false,
    d800: false,
  });

  await administrator.patch(`/api/users/${createdUserId}/content`)
    .send({ contentKey: "d800", contentReleased: true }).expect(200);
  const afterRelease = await administrator.get("/api/users").expect(200);
  assert.deepEqual(afterRelease.body.users.find((user) => user.id === createdUserId).contentAccess, {
    universoMecanica: false,
    gl250: false,
    d800: true,
  });

  app.locals.database.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run("created-user-session", createdUserId, Date.now() + 60_000);
  app.locals.database.prepare(`
    INSERT INTO quiz_results (user_id, course_key, quiz_id, grade, correct_count, question_count, completed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(createdUserId, "d800", "1", 9, 9, 10, new Date().toISOString());

  await administrator.delete(`/api/users/${createdUserId}`).expect(204);
  assert.equal(app.locals.database.prepare("SELECT COUNT(*) AS count FROM users WHERE id = ?").get(createdUserId).count, 0);
  assert.equal(app.locals.database.prepare("SELECT COUNT(*) AS count FROM sessions WHERE user_id = ?").get(createdUserId).count, 0);
  assert.equal(app.locals.database.prepare("SELECT COUNT(*) AS count FROM quiz_results WHERE user_id = ?").get(createdUserId).count, 0);
  const usersAfterDeletion = await administrator.get("/api/users").expect(200);
  assert.equal(usersAfterDeletion.body.users.some((user) => user.id === createdUserId), false);

});

test("returns released-course progress only to administrators", async () => {
  const app = createApp({ databasePath: ":memory:", adminEmails: ["admin@example.com"] });
  try {
    const administrator = request.agent(app);
    const student = request.agent(app);
    await administrator.post("/api/auth/register").send({
      name: "Admin",
      email: "admin@example.com",
      password: "senha-segura-1",
    }).expect(201);
    const registration = await student.post("/api/auth/register").send({
      name: "Aluna",
      email: "aluna@example.com",
      password: "senha-segura-2",
    }).expect(201);
    const studentId = registration.body.user.id;

    await administrator.patch(`/api/users/${studentId}/content`)
      .send({ contentKey: "gl250", contentReleased: true }).expect(200);
    app.locals.database.prepare(`
      INSERT INTO quiz_results (user_id, course_key, quiz_id, grade, correct_count, question_count, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(studentId, "gl250", "1", 8.5, 17, 20, "2026-12-08T12:00:00.000Z");
    app.locals.database.prepare(`
      INSERT INTO quiz_results (user_id, course_key, quiz_id, grade, correct_count, question_count, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(studentId, "d800", "1", 9, 9, 10, "2026-12-08T13:00:00.000Z");

    await request(app).get(`/api/users/${studentId}/progress`).expect(401);
    await student.get(`/api/users/${studentId}/progress`).expect(403);
    await administrator.get("/api/users/invalido/progress").expect(400);
    await administrator.get("/api/users/9999/progress").expect(404);
    await administrator.get(`/api/users/${studentId}/progress`).expect(200, {
      courses: [{
        courseKey: "gl250",
        totalQuizzes: 9,
        completedQuizzes: 1,
        progressPercent: 11,
        results: [{
          quizId: 1,
          grade: 8.5,
          correctCount: 17,
          questionCount: 20,
          completedAt: "2026-12-08T12:00:00.000Z",
        }],
      }],
    });
  } finally {
    app.locals.database.close();
  }
});