import type { NextFunction, Request, Response } from "express";

export function validateDone(req: Request, res: Response, next: NextFunction) {
  if (typeof req.body?.isDone !== "boolean") {
    res.status(400).json({ error: "isDone должен быть boolean" });
    return;
  }

  next();
}
