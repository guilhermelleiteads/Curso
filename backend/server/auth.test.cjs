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
  assert.equal(adminRegistration.body.user.isAdmin, true);
  await request(app).get("/api/users").expect(401);
  await regularUser.get("/api/users").expect(403);
  await regularUser.patch(`/api/users/${regularRegistration.body.user.id}/content`)
    .send({ contentReleased: true }).expect(403);

  await administrator.patch(`/api/users/${regularRegistration.body.user.id}/content`)
    .send({ contentKey: "gl250", contentReleased: true }).expect(200, {
      id: regularRegistration.body.user.id,
      contentKey: "gl250",
      contentReleased: true,
      contentAccess: { universoMecanica: false, gl250: true, d800: false },
    });
  const usersResponse = await administrator.get("/api/users").expect(200);
  assert.equal(usersResponse.body.users.length, 2);
  const listedUser = usersResponse.body.users.find((user) => user.id === regularRegistration.body.user.id);
  assert.equal(listedUser.contentReleased, true);
  assert.deepEqual(listedUser.contentAccess, { universoMecanica: false, gl250: true, d800: false });

  const updatedSession = await regularUser.get("/api/auth/session").expect(200);
  assert.equal(updatedSession.body.user.contentReleased, true);
  assert.deepEqual(updatedSession.body.user.contentAccess, listedUser.contentAccess);

  const freshLogin = await request(app).post("/api/auth/login").send({
    email: "aluno@example.com",
    password: "senha-segura-1",
  }).expect(200);
  assert.deepEqual(freshLogin.body.user.contentAccess, listedUser.contentAccess);
});