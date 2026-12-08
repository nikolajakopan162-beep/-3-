import { Router } from "express";
import * as controller from "../controllers/posts.controller.ts";
import { validateCreatePost, validatePatchPost } from "../middleware/validation.ts";

export const postsRouter = Router();

postsRouter.get("/", controller.getPosts);
postsRouter.post("/", validateCreatePost, controller.createPost);
postsRouter.get("/:id", controller.getPost);
postsRouter.patch("/:id", validatePatchPost, controller.patchPost);
postsRouter.delete("/:id", controller.deletePost);
