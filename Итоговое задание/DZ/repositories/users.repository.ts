import { pool } from "../db/pool.ts";
import { DatabaseConstraintError } from "../middleware/errors.ts";
import type { CreateUserInput, PatchUserInput, User } from "../types/index.ts";

interface UserRow {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

export async function findAllUsers(): Promise<User[]> {
  const result = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users ORDER BY id ASC",
  );
  return result.rows.map(mapUser);
}

export async function findUserById(id: number): Promise<User | null> {
  const result = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users WHERE id = $1",
    [id],
  );
  return result.rows[0] ? mapUser(result.rows[0]) : null;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  try {
    const result = await pool.query<UserRow>(
      `INSERT INTO users (email, display_name)
       VALUES ($1, $2)
       RETURNING id, email, display_name, created_at`,
      [input.email, input.displayName],
    );
    return mapUser(result.rows[0]);
  } catch (error) {
    throwConstraintError(error);
  }
}

export async function updateUser(id: number, input: PatchUserInput): Promise<User | null> {
  const fields: string[] = [];
  const values: Array<string | number> = [];
  if (input.email !== undefined) {
    values.push(input.email);
    fields.push(`email = $${values.length}`);
  }
  if (input.displayName !== undefined) {
    values.push(input.displayName);
    fields.push(`display_name = $${values.length}`);
  }
  values.push(id);

  try {
    const result = await pool.query<UserRow>(
      `UPDATE users SET ${fields.join(", ")}
       WHERE id = $${values.length}
       RETURNING id, email, display_name, created_at`,
      values,
    );
    return result.rows[0] ? mapUser(result.rows[0]) : null;
  } catch (error) {
    throwConstraintError(error);
  }
}

export async function deleteUser(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM users WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

function throwConstraintError(error: unknown): never {
  if (typeof error === "object" && error !== null && "code" in error) {
    throw new DatabaseConstraintError(String(error.code));
  }
  throw error;
}
