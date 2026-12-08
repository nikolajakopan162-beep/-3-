export interface User {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface PostAuthor {
  id: number;
  displayName: string;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  author: PostAuthor;
  commentsCount: number;
  createdAt: string;
}

export interface Comment {
  id: number;
  postId: number;
  body: string;
  author: PostAuthor;
  createdAt: string;
}

export interface CreateUserInput {
  email: string;
  displayName: string;
}

export interface PatchUserInput {
  email?: string;
  displayName?: string;
}

export interface CreatePostInput {
  title: string;
  body: string;
  authorId: number;
}

export interface PatchPostInput {
  title?: string;
  body?: string;
}

export interface CreateCommentInput {
  body: string;
  authorId: number;
}

export interface PatchCommentInput {
  body: string;
}

export interface PostFilters {
  authorId?: number;
  q?: string;
  sort: "new" | "old" | "title";
  limit: number;
  page: number;
}
