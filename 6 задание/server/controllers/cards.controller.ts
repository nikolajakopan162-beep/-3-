import type { Request, Response } from "express";
import { currentUser } from "../middleware/requireAuth.ts";
import * as cardsService from "../services/cards.service.ts";

export async function getAll(req: Request, res: Response) {
  let hideDone: boolean | undefined;

  if (req.query.hideDone !== undefined) {
    if (req.query.hideDone !== "true" && req.query.hideDone !== "false") {
      res.status(400).json({ error: "hideDone должен быть true или false" });
      return;
    }

    hideDone = req.query.hideDone === "true";
  }

  const cards = await cardsService.getAllCards(hideDone);
  res.json(cards);
}

export async function create(req: Request, res: Response) {
  const user = currentUser(req);
  const card = await cardsService.createCard(req.body.title, user.id);
  res.status(201).json(card);
}

export async function remove(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "id карточки должен быть целым положительным числом" });
    return;
  }

  const user = currentUser(req);
  const result = await cardsService.deleteCard(id, user.id, user.role);

  if (result === "not-found") {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }

  if (result === "forbidden") {
    res.status(403).json({ error: "Удалять можно только свои карточки" });
    return;
  }

  res.status(204).end();
}

export async function setDone(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "id карточки должен быть целым положительным числом" });
    return;
  }

  const card = await cardsService.setCardDone(id, req.body.isDone);

  if (!card) {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }

  res.json(card);
}