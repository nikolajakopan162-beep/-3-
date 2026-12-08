import type { NextFunction, Request, Response } from "express";
import type { Role } from "../types/user.ts";

export function requireRole(role: Role) {
  return function (req: Request, res: Response, next: NextFunction) {
    if (req.user === undefined) {
      res.status(401).json({ error: "Нужен вход в приложение" });
      return;
    }

    if (req.user.role !== role) {
      res.status(403).json({ error: "Недостаточно прав" });
      return;
    }

    next();
  };
}
