import { describe, it, expect } from "vitest";
import { createToken, readToken } from "../token.ts";

describe("token", () => {
  it("возвращает данные, которые были положены в токен", () => {
    const token = createToken(7, "moderator");
    const payload = readToken(token);

    expect(payload.sub).toBe("7");
    expect(payload.role).toBe("moderator");
  });

  it("не принимает строку, которая не является токеном", () => {
    expect(() => readToken("совершенно-не-токен")).toThrow();
  });
});
