import { Router } from "express";
import * as controller from "../controllers/comments.controller.ts";
import { validateCreateComment, validatePatchComment } from "../middleware/validation.ts";

export const commentsRouter = Router();

commentsRouter.get("/posts/:postId/comments", controller.getComments);
commentsRouter.post("/posts/:postId/comments", validateCreateComment, controller.createComment);
commentsRouter.patch("/comments/:id", validatePatchComment, controller.patchComment);
commentsRouter.delete("/comments/:id", controller.deleteComment);
