import type { Request, Response } from "express";
import { HttpError } from "../middleware/errors.ts";
import * as service from "../services/users.service.ts";
import type { CreateUserInput, PatchUserInput } from "../types/index.ts";

function positiveId(value: unknown): number {
  if (typeof value !== "string") {
    throw new HttpError(400, "id должен быть целым положительным числом");
  }
  const trimmed = value.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) {
    throw new HttpError(400, "id должен быть целым положительным числом");
  }
  const id = Number(trimmed);
  if (!Number.isSafeInteger(id)) {
    throw new HttpError(400, "id должен быть целым положительным числом");
  }
  return id;
}

export async function getUsers(_req: Request, res: Response): Promise<void> {
  res.status(200).json(await service.getUsers());
}

export async function getUser(req: Request, res: Response): Promise<void> {
  const id = positiveId(req.params.id);
  res.status(200).json(await service.getUser(id));
}

export async function createUser(req: Request, res: Response): Promise<void> {
  res.status(201).json(await service.createUser(req.body as CreateUserInput));
}

export async function patchUser(req: Request, res: Response): Promise<void> {
  const id = positiveId(req.params.id);
  res.status(200).json(await service.updateUser(id, req.body as PatchUserInput));
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  const id = positiveId(req.params.id);
  await service.deleteUser(id);
  res.status(204).send();
}
