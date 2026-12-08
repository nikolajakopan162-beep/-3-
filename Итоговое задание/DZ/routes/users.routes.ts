import { Router } from "express";
import * as controller from "../controllers/users.controller.ts";
import { validateCreateUser, validatePatchUser } from "../middleware/validation.ts";

export const usersRouter = Router();

usersRouter.get("/", controller.getUsers);
usersRouter.post("/", validateCreateUser, controller.createUser);
usersRouter.get("/:id", controller.getUser);
usersRouter.patch("/:id", validatePatchUser, controller.patchUser);
usersRouter.delete("/:id", controller.deleteUser);
