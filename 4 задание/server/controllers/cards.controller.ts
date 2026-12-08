import type { Request, Response } from "express";
import * as cardsService from "../services/cards.service.ts";

export async function getAll(req: Request, res: Response) {
  const cards = await cardsService.getAllCards();
  res.json(cards);
}

export async function create(req: Request, res: Response) {
  const card = await cardsService.createCard(req.body.title);
  res.status(201).json(card);
}

export async function remove(req: Request, res: Response) {
  const id = req.params.id;

  if (typeof id !== "string") {
    res.status(400).json({ error: "Идентификатор карточки обязателен" });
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
  const id = req.params.id;

  if (typeof id !== "string") {
    res.status(400).json({ error: "Идентификатор карточки обязателен" });
    return;
  }

  const card = await cardsService.setCardDone(id, req.body.isDone);

  if (!card) {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }

  res.json(card);
}