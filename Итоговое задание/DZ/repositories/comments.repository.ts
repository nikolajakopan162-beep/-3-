import { pool } from "../db/pool.ts";
import { DatabaseConstraintError } from "../middleware/errors.ts";
import type { Comment, CreateCommentInput, PatchCommentInput } from "../types/index.ts";

interface CommentRow {
  id: number;
  post_id: number;
  body: string;
  author_id: number;
  author_name: string;
  created_at: Date;
}

function mapComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.author_name,
    },
    createdAt: row.created_at.toISOString(),
  };
}

export async function findPostById(id: number): Promise<boolean> {
  const result = await pool.query("SELECT 1 FROM posts WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function findCommentsByPostId(postId: number): Promise<Comment[]> {
  const result = await pool.query<CommentRow>(
    `SELECT c.id, c.post_id, c.body, c.author_id, u.display_name AS author_name, c.created_at
     FROM comments c
     JOIN users u ON u.id = c.author_id
     WHERE c.post_id = $1
     ORDER BY c.created_at ASC, c.id ASC`,
    [postId],
  );
  return result.rows.map(mapComment);
}

export async function createComment(postId: number, input: CreateCommentInput): Promise<Comment> {
  try {
    const result = await pool.query<CommentRow>(
      `WITH inserted AS (
         INSERT INTO comments (body, post_id, author_id)
         VALUES ($1, $2, $3)
         RETURNING id, post_id, body, author_id, created_at
       )
       SELECT i.id, i.post_id, i.body, i.author_id, u.display_name AS author_name, i.created_at
       FROM inserted i
       JOIN users u ON u.id = i.author_id`,
      [input.body, postId, input.authorId],
    );
    return mapComment(result.rows[0]);
  } catch (error) {
    throwConstraintError(error);
  }
}

export async function findCommentById(id: number): Promise<Comment | null> {
  const result = await pool.query<CommentRow>(
    `SELECT c.id, c.post_id, c.body, c.author_id, u.display_name AS author_name, c.created_at
     FROM comments c
     JOIN users u ON u.id = c.author_id
     WHERE c.id = $1`,
    [id],
  );
  return result.rows[0] ? mapComment(result.rows[0]) : null;
}

export async function updateComment(id: number, input: PatchCommentInput): Promise<Comment | null> {
  const result = await pool.query(
    "UPDATE comments SET body = $1 WHERE id = $2",
    [input.body, id],
  );
  if ((result.rowCount ?? 0) === 0) {
    return null;
  }
  return findCommentById(id);
}

export async function deleteComment(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM comments WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

function throwConstraintError(error: unknown): never {
  if (typeof error === "object" && error !== null && "code" in error) {
    throw new DatabaseConstraintError(String(error.code));
  }
  throw error;
}
