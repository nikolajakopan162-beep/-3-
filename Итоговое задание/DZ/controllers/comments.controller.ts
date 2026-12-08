import type { Request, Response } from "express";
import { HttpError } from "../middleware/errors.ts";
import * as service from "../services/comments.service.ts";
import type { CreateCommentInput, PatchCommentInput } from "../types/index.ts";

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

export async function getComments(req: Request, res: Response): Promise<void> {
  const postId = positiveId(req.params.postId);
  res.status(200).json(await service.getComments(postId));
}

export async function createComment(req: Request, res: Response): Promise<void> {
  const postId = positiveId(req.params.postId);
  res.status(201).json(await service.createComment(postId, req.body as CreateCommentInput));
}

export async function patchComment(req: Request, res: Response): Promise<void> {
  const id = positiveId(req.params.id);
  res.status(200).json(await service.updateComment(id, req.body as PatchCommentInput));
}

export async function deleteComment(req: Request, res: Response): Promise<void> {
  const id = positiveId(req.params.id);
  await service.deleteComment(id);
  res.status(204).send();
}
