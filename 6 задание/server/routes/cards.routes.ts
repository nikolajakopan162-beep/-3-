import { Router } from "express";
import * as cardsController from "../controllers/cards.controller.ts";
import { validateNewCard } from "../middleware/validateNewCard.ts";
import { validateDone } from "../middleware/validateDone.ts";
import { requireAuth } from "../middleware/requireAuth.ts";

export const cardsRouter = Router();

cardsRouter.get("/", cardsController.getAll);
cardsRouter.post("/", requireAuth, validateNewCard, cardsController.create);
cardsRouter.patch("/:id/done", requireAuth, validateDone, cardsController.setDone);
cardsRouter.delete("/:id", requireAuth, cardsController.remove);
