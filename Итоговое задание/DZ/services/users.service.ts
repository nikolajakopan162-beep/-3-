import { DatabaseConstraintError, HttpError } from "../middleware/errors.ts";
import * as repository from "../repositories/users.repository.ts";
import type { CreateUserInput, PatchUserInput, User } from "../types/index.ts";

export async function getUsers(): Promise<User[]> {
  return repository.findAllUsers();
}

export async function getUser(id: number): Promise<User> {
  const user = await repository.findUserById(id);
  if (!user) {
    throw new HttpError(404, "Пользователь не найден");
  }
  return user;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  try {
    return await repository.createUser(input);
  } catch (error) {
    if (error instanceof DatabaseConstraintError && error.code === "23505") {
      throw new HttpError(409, "Email уже занят");
    }
    throw error;
  }
}

export async function updateUser(id: number, input: PatchUserInput): Promise<User> {
  const existing = await repository.findUserById(id);
  if (!existing) {
    throw new HttpError(404, "Пользователь не найден");
  }
  try {
    const user = await repository.updateUser(id, input);
    if (!user) {
      throw new HttpError(404, "Пользователь не найден");
    }
    return user;
  } catch (error) {
    if (error instanceof DatabaseConstraintError && error.code === "23505") {
      throw new HttpError(409, "Email уже занят");
    }
    throw error;
  }
}

export async function deleteUser(id: number): Promise<void> {
  const deleted = await repository.deleteUser(id);
  if (!deleted) {
    throw new HttpError(404, "Пользователь не найден");
  }
}
