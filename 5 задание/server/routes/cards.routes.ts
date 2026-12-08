import { Router } from "express";
import * as cardsController from "../controllers/cards.controller.ts";
import { validateNewCard } from "../middleware/validateNewCard.ts";
import { validateDone } from "../middleware/validateDone.ts";

export const cardsRouter = Router();

cardsRouter.get("/", cardsController.getAll);
cardsRouter.post("/", validateNewCard, cardsController.create);
cardsRouter.patch("/:id/done", validateDone, cardsController.setDone);
cardsRouter.delete("/:id", cardsController.remove);
