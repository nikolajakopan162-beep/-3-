import type { Request, Response } from "express";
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
  const card = await cardsService.createCard(req.body.title);
  res.status(201).json(card);
}

export async function remove(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "id карточки должен быть целым положительным числом" });
    return;
  }

  const isDeleted = await cardsService.deleteCard(id);

  if (!isDeleted) {
    res.status(404).json({ error: "Карточка не найдена" });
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