import type { Request, Response } from "express";
import { HttpError } from "../middleware/errors.ts";
import * as service from "../services/posts.service.ts";
import type { CreatePostInput, PatchPostInput, PostFilters } from "../types/index.ts";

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

function stringQuery(req: Request, name: string): string | undefined {
  const value = req.query[name];
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new HttpError(400, `Параметр ${name} имеет недопустимое значение`);
  return value.trim();
}

function positiveQuery(req: Request, name: string, minimum: number, maximum?: number): number | undefined {
  const value = stringQuery(req, name);
  if (value === undefined) return undefined;
  if (!/^\d+$/.test(value)) {
    throw new HttpError(400, `Параметр ${name} имеет недопустимое значение`);
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < minimum || (maximum !== undefined && number > maximum)) {
    throw new HttpError(400, `Параметр ${name} имеет недопустимое значение`);
  }
  return number;
}

export async function getPosts(req: Request, res: Response): Promise<void> {
  const authorId = positiveQuery(req, "authorId", 1);
  const q = stringQuery(req, "q");
  const sortValue = stringQuery(req, "sort") ?? "new";
  if (sortValue !== "new" && sortValue !== "old" && sortValue !== "title") {
    throw new HttpError(400, "Параметр sort имеет недопустимое значение");
  }
  const limit = positiveQuery(req, "limit", 1, 50) ?? 10;
  const page = positiveQuery(req, "page", 1) ?? 1;
  const filters: PostFilters = {
    authorId,
    q: q ? q : undefined,
    sort: sortValue,
    limit,
    page,
  };
  res.status(200).json(await service.getPosts(filters));
}

export async function getPost(req: Request, res: Response): Promise<void> {
  const id = positiveId(req.params.id);
  res.status(200).json(await service.getPost(id));
}

export async function createPost(req: Request, res: Response): Promise<void> {
  res.status(201).json(await service.createPost(req.body as CreatePostInput));
}

export async function patchPost(req: Request, res: Response): Promise<void> {
  const id = positiveId(req.params.id);
  res.status(200).json(await service.updatePost(id, req.body as PatchPostInput));
}

export async function deletePost(req: Request, res: Response): Promise<void> {
  const id = positiveId(req.params.id);
  await service.deletePost(id);
  res.status(204).send();
}
