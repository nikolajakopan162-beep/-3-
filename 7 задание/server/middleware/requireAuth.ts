import type { NextFunction, Request, Response } from "express";
import { readToken } from "../token.ts";
import type { Role } from "../types/user.ts";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token as string | undefined;

  if (token === undefined) {
    res.status(401).json({ error: "Нужен вход в приложение" });
    return;
  }

  try {
    const payload = readToken(token);
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: "Токен негоден" });
  }
}

export function currentUser(req: Request): { id: number; role: Role } {
  if (req.user === undefined) {
    throw new Error("currentUser вызван на роуте без requireAuth");
  }

  return req.user;
}
