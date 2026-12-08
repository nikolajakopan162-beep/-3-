import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../app.ts";
import { pool } from "../db/pool.ts";
import { resetDb } from "./resetDb.ts";

beforeEach(resetDb);

afterAll(async () => {
  await pool.end();
});

async function loginAs(email: string) {
  const res = await request(app)
    .post("/auth/login")
    .send({ email, password: "qwerty123" });

  return res.headers["set-cookie"]?.[0] ?? "";
}

describe("GET /cards", () => {
  it("отдаёт доску всем без входа", async () => {
    const res = await request(app).get("/cards");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });
});

describe("POST /cards", () => {
  it("без cookie отвечает 401", async () => {
    const res = await request(app).post("/cards").send({ title: "Новая" });

    expect(res.status).toBe(401);
  });

  it("после входа создаёт карточку", async () => {
    const cookie = await loginAs("anna@example.com");
    const res = await request(app)
      .post("/cards")
      .set("Cookie", cookie)
      .send({ title: "Новая" });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Новая");
  });
});

describe("DELETE /cards/:id", () => {
  it("без входа отвечает 401", async () => {
    const res = await request(app).delete("/cards/1");

    expect(res.status).toBe(401);
  });

  it("владелец удаляет свою карточку", async () => {
    const cookie = await loginAs("anna@example.com");
    const res = await request(app).delete("/cards/1").set("Cookie", cookie);

    expect(res.status).toBe(204);
  });

  it("чужую карточку удалять нельзя и она остаётся в базе", async () => {
    const cookie = await loginAs("anna@example.com");
    const res = await request(app).delete("/cards/3").set("Cookie", cookie);

    expect(res.status).toBe(403);

    const board = await request(app).get("/cards");
    expect(board.body).toHaveLength(3);
  });

  it("модератор удаляет чужую карточку", async () => {
    const cookie = await loginAs("boris@example.com");
    const res = await request(app).delete("/cards/3").set("Cookie", cookie);

    expect(res.status).toBe(204);
  });

  it("несуществующая карточка отвечает 404", async () => {
    const cookie = await loginAs("anna@example.com");
    const res = await request(app).delete("/cards/999").set("Cookie", cookie);

    expect(res.status).toBe(404);
  });

  it("негодный id отвечает 400", async () => {
    const cookie = await loginAs("anna@example.com");
    const res = await request(app).delete("/cards/abc").set("Cookie", cookie);

    expect(res.status).toBe(400);
  });
});
