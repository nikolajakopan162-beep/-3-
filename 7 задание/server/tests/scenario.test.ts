import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../app.ts";
import { pool } from "../db/pool.ts";
import { resetDb } from "./resetDb.ts";

beforeEach(resetDb);

afterAll(async () => {
  await pool.end();
});

describe("Сценарий: новый человек заводит и удаляет карточку", () => {
  it("регистрация → вход → создание → удаление → выход", async () => {
    const agent = request.agent(app);

    const registered = await agent
      .post("/auth/register")
      .send({ email: "ivan@example.com", password: "test1234" });
    expect(registered.status).toBe(201);

    const beforeLogin = await agent.post("/cards").send({ title: "Моя первая" });
    expect(beforeLogin.status).toBe(401);

    const loggedIn = await agent
      .post("/auth/login")
      .send({ email: "ivan@example.com", password: "test1234" });
    expect(loggedIn.status).toBe(200);

    const created = await agent.post("/cards").send({ title: "Моя первая" });
    expect(created.status).toBe(201);

    const board = await agent.get("/cards");
    expect(board.body).toHaveLength(4);

    const foreign = await agent.delete("/cards/1");
    expect(foreign.status).toBe(403);

    const own = await agent.delete(`/cards/${created.body.id}`);
    expect(own.status).toBe(204);

    const loggedOut = await agent.post("/auth/logout");
    expect(loggedOut.status).toBe(204);

    const afterLogout = await agent.post("/cards").send({ title: "Ещё одна" });
    expect(afterLogout.status).toBe(401);
  });
});
