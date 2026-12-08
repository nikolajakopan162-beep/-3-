import { DatabaseConstraintError, HttpError } from "../middleware/errors.ts";
import * as repository from "../repositories/comments.repository.ts";
import * as usersRepository from "../repositories/users.repository.ts";
import type { Comment, CreateCommentInput, PatchCommentInput } from "../types/index.ts";

export async function getComments(postId: number): Promise<Comment[]> {
  const postExists = await repository.findPostById(postId);
  if (!postExists) {
    throw new HttpError(404, "Пост не найден");
  }
  return repository.findCommentsByPostId(postId);
}

export async function createComment(postId: number, input: CreateCommentInput): Promise<Comment> {
  const postExists = await repository.findPostById(postId);
  if (!postExists) {
    throw new HttpError(404, "Пост не найден");
  }
  const author = await usersRepository.findUserById(input.authorId);
  if (!author) {
    throw new HttpError(400, "Пользователь с указанным authorId не найден");
  }
  try {
    return await repository.createComment(postId, input);
  } catch (error) {
    if (error instanceof DatabaseConstraintError &&
        (error.code === "23503" || error.code === "23502")) {
      throw new HttpError(400, "Некорректный пост или пользователь");
    }
    throw error;
  }
}

export async function updateComment(id: number, input: PatchCommentInput): Promise<Comment> {
  const existing = await repository.findCommentById(id);
  if (!existing) {
    throw new HttpError(404, "Комментарий не найден");
  }
  const comment = await repository.updateComment(id, input);
  if (!comment) {
    throw new HttpError(404, "Комментарий не найден");
  }
  return comment;
}

export async function deleteComment(id: number): Promise<void> {
  const deleted = await repository.deleteComment(id);
  if (!deleted) {
    throw new HttpError(404, "Комментарий не найден");
  }
}
