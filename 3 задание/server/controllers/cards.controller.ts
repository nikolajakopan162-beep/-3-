import { createCard, deleteCard, getAllCards } from "../services/cards.service.ts";
import type { Request, Response } from "express";

export function get(req: Request, res: Response) {
  res.json(getAllCards());
}

export function post(req: Request, res: Response) {
  const newCard = createCard(req.body.title);
  res.status(201).json(newCard);
}

export function remove(req: Request, res: Response) {
  const id = req.params.id;

  if (!id) {
    res.status(400).json({ error: "Идентификатор карточки обязателен" });
    return;
  }

  const isDeleted = deleteCard(id);

  if (!isDeleted) {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }

  res.status(204).send();
}