import { DatabaseConstraintError, HttpError } from "../middleware/errors.ts";
import * as repository from "../repositories/posts.repository.ts";
import * as usersRepository from "../repositories/users.repository.ts";
import type { CreatePostInput, PatchPostInput, Post, PostFilters } from "../types/index.ts";

export async function getPosts(filters: PostFilters): Promise<Post[]> {
  return repository.findPosts(filters);
}

export async function getPost(id: number): Promise<Post> {
  const post = await repository.findPostById(id);
  if (!post) {
    throw new HttpError(404, "Пост не найден");
  }
  return post;
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  const author = await usersRepository.findUserById(input.authorId);
  if (!author) {
    throw new HttpError(400, "Пользователь с указанным authorId не найден");
  }
  try {
    return await repository.createPost(input);
  } catch (error) {
    if (error instanceof DatabaseConstraintError && error.code === "23503") {
      throw new HttpError(400, "Пользователь с указанным authorId не найден");
    }
    throw error;
  }
}

export async function updatePost(id: number, input: PatchPostInput): Promise<Post> {
  const existing = await repository.findPostById(id);
  if (!existing) {
    throw new HttpError(404, "Пост не найден");
  }
  const post = await repository.updatePost(id, input);
  if (!post) {
    throw new HttpError(404, "Пост не найден");
  }
  return post;
}

export async function deletePost(id: number): Promise<void> {
  const deleted = await repository.deletePost(id);
  if (!deleted) {
    throw new HttpError(404, "Пост не найден");
  }
}
