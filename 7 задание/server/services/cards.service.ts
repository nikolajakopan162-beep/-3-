import type { Card } from "../types/card.ts";
import type { Role } from "../types/user.ts";
import * as cardsRepository from "../repositories/cards.repository.ts";

export type RemoveResult = "ok" | "not-found" | "forbidden";

export async function getAllCards(hideDone?: boolean): Promise<Card[]> {
  return cardsRepository.findAll(hideDone);
}

export async function createCard(title: string, ownerId: number): Promise<Card> {
  return cardsRepository.insert(title, ownerId);
}

export async function deleteCard(
  cardId: number,
  userId: number,
  role: Role,
): Promise<RemoveResult> {
  const card = await cardsRepository.findById(cardId);

  if (card === null) {
    return "not-found";
  }

  const isOwner = card.owner_id === userId;
  const isModerator = role === "moderator";

  if (!isOwner && !isModerator) {
    return "forbidden";
  }

  await cardsRepository.deleteById(cardId);
  return "ok";
}

export async function setCardDone(id: number, isDone: boolean): Promise<Card | null> {
  return cardsRepository.setDone(id, isDone);
}