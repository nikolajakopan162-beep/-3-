import { pool } from "../db/pool.ts";
import { DatabaseConstraintError } from "../middleware/errors.ts";
import type { CreatePostInput, PatchPostInput, Post, PostFilters } from "../types/index.ts";

interface PostRow {
  id: number;
  title: string;
  body: string;
  author_id: number;
  author_name: string;
  comments_count: string | number;
  created_at: Date;
}

function mapPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.author_name,
    },
    commentsCount: Number(row.comments_count),
    createdAt: row.created_at.toISOString(),
  };
}

export async function findPosts(filters: PostFilters): Promise<Post[]> {
  const conditions: string[] = [];
  const values: Array<string | number> = [];

  if (filters.authorId !== undefined) {
    values.push(filters.authorId);
    conditions.push(`p.author_id = $${values.length}`);
  }
  if (filters.q !== undefined) {
    values.push(`%${filters.q}%`);
    conditions.push(`p.title ILIKE $${values.length}`);
  }

  let orderBy = "p.created_at DESC, p.id DESC";
  if (filters.sort === "old") {
    orderBy = "p.created_at ASC, p.id ASC";
  } else if (filters.sort === "title") {
    orderBy = "p.title ASC, p.id ASC";
  }

  values.push(filters.limit);
  const limitIndex = values.length;
  values.push((filters.page - 1) * filters.limit);
  const offsetIndex = values.length;
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query<PostRow>(
    `SELECT p.id, p.title, p.body, p.author_id, u.display_name AS author_name,
            p.created_at, COUNT(c.id)::int AS comments_count
     FROM posts p
     JOIN users u ON u.id = p.author_id
     LEFT JOIN comments c ON c.post_id = p.id
     ${where}
     GROUP BY p.id, p.title, p.body, p.author_id, u.display_name, p.created_at
     ORDER BY ${orderBy}
     LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    values,
  );
  return result.rows.map(mapPost);
}

export async function findPostById(id: number): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    `SELECT p.id, p.title, p.body, p.author_id, u.display_name AS author_name,
            p.created_at, COUNT(c.id)::int AS comments_count
     FROM posts p
     JOIN users u ON u.id = p.author_id
     LEFT JOIN comments c ON c.post_id = p.id
     WHERE p.id = $1
     GROUP BY p.id, p.title, p.body, p.author_id, u.display_name, p.created_at`,
    [id],
  );
  return result.rows[0] ? mapPost(result.rows[0]) : null;
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  try {
    const result = await pool.query<PostRow>(
      `WITH inserted AS (
         INSERT INTO posts (title, body, author_id)
         VALUES ($1, $2, $3)
         RETURNING id, title, body, author_id, created_at
       )
       SELECT i.id, i.title, i.body, i.author_id, u.display_name AS author_name,
              i.created_at, 0::int AS comments_count
       FROM inserted i
       JOIN users u ON u.id = i.author_id`,
      [input.title, input.body, input.authorId],
    );
    return mapPost(result.rows[0]);
  } catch (error) {
    throwConstraintError(error);
  }
}

export async function updatePost(id: number, input: PatchPostInput): Promise<Post | null> {
  const fields: string[] = [];
  const values: Array<string | number> = [];
  if (input.title !== undefined) {
    values.push(input.title);
    fields.push(`title = $${values.length}`);
  }
  if (input.body !== undefined) {
    values.push(input.body);
    fields.push(`body = $${values.length}`);
  }
  values.push(id);

  const result = await pool.query(
    `UPDATE posts SET ${fields.join(", ")} WHERE id = $${values.length}`,
    values,
  );
  if ((result.rowCount ?? 0) === 0) {
    return null;
  }
  return findPostById(id);
}

export async function deletePost(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM posts WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

function throwConstraintError(error: unknown): never {
  if (typeof error === "object" && error !== null && "code" in error) {
    throw new DatabaseConstraintError(String(error.code));
  }
  throw error;
}
