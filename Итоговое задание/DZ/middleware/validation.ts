import type { NextFunction, Request, Response } from "express";
import { HttpError } from "./errors.ts";

function bodyObject(req: Request): Record<string, unknown> {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw new HttpError(400, "Тело запроса должно быть JSON-объектом");
  }
  return req.body as Record<string, unknown>;
}

function requireString(body: Record<string, unknown>, name: string, maxLength: number): string {
  const value = body[name];
  if (typeof value !== "string") {
    throw new HttpError(400, `Поле ${name} должно быть строкой`);
  }
  const trimmed = value.trim();
  if (trimmed.length < 1 || trimmed.length > maxLength) {
    throw new HttpError(400, `Поле ${name} должно содержать от 1 до ${maxLength} символов`);
  }
  return trimmed;
}

function requireEmail(body: Record<string, unknown>): string {
  const value = body.email;
  if (typeof value !== "string") {
    throw new HttpError(400, "Поле email должно быть строкой");
  }
  const email = value.trim();
  const atCount = email.split("@").length - 1;
  if (!email || /\s/.test(email) || atCount !== 1) {
    throw new HttpError(400, "Email должен содержать один @, текст до и после него и не содержать пробелов");
  }
  const [local, domain] = email.split("@");
  if (!local || !domain) {
    throw new HttpError(400, "Email должен содержать текст до и после @");
  }
  return email;
}

function requirePositiveInteger(body: Record<string, unknown>, name: string): number {
  const value = body[name];
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    throw new HttpError(400, `Поле ${name} должно быть целым положительным числом`);
  }
  return value;
}

export function validateCreateUser(req: Request, _res: Response, next: NextFunction): void {
  try {
    const body = bodyObject(req);
    const email = requireEmail(body);
    const displayName = requireString(body, "displayName", 50);
    req.body = { email, displayName };
    next();
  } catch (error) {
    next(error);
  }
}

export function validatePatchUser(req: Request, _res: Response, next: NextFunction): void {
  try {
    const body = bodyObject(req);
    if (!Object.prototype.hasOwnProperty.call(body, "email") &&
        !Object.prototype.hasOwnProperty.call(body, "displayName")) {
      throw new HttpError(400, "Нужно передать email или displayName");
    }
    const patched: Record<string, string> = {};
    if (Object.prototype.hasOwnProperty.call(body, "email")) {
      patched.email = requireEmail(body);
    }
    if (Object.prototype.hasOwnProperty.call(body, "displayName")) {
      patched.displayName = requireString(body, "displayName", 50);
    }
    req.body = patched;
    next();
  } catch (error) {
    next(error);
  }
}

export function validateCreatePost(req: Request, _res: Response, next: NextFunction): void {
  try {
    const body = bodyObject(req);
    req.body = {
      title: requireString(body, "title", 100),
      body: requireString(body, "body", 5000),
      authorId: requirePositiveInteger(body, "authorId"),
    };
    next();
  } catch (error) {
    next(error);
  }
}

export function validatePatchPost(req: Request, _res: Response, next: NextFunction): void {
  try {
    const body = bodyObject(req);
    if (!Object.prototype.hasOwnProperty.call(body, "title") &&
        !Object.prototype.hasOwnProperty.call(body, "body")) {
      throw new HttpError(400, "Нужно передать title или body");
    }
    const patched: Record<string, string> = {};
    if (Object.prototype.hasOwnProperty.call(body, "title")) {
      patched.title = requireString(body, "title", 100);
    }
    if (Object.prototype.hasOwnProperty.call(body, "body")) {
      patched.body = requireString(body, "body", 5000);
    }
    req.body = patched;
    next();
  } catch (error) {
    next(error);
  }
}

export function validateCreateComment(req: Request, _res: Response, next: NextFunction): void {
  try {
    const body = bodyObject(req);
    req.body = {
      body: requireString(body, "body", 1000),
      authorId: requirePositiveInteger(body, "authorId"),
    };
    next();
  } catch (error) {
    next(error);
  }
}

export function validatePatchComment(req: Request, _res: Response, next: NextFunction): void {
  try {
    const body = bodyObject(req);
    req.body = {
      body: requireString(body, "body", 1000),
    };
    next();
  } catch (error) {
    next(error);
  }
}
