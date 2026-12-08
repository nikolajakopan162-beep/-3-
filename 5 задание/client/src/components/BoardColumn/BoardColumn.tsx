import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCard, setCardDone } from "../../api/cards";
import type { Card } from "../../types/card";
import { BoardCard } from "../BoardCard/BoardCard";
import styles from "./BoardColumn.module.css";

type Props = {
  cards: Card[];
};

export function BoardColumn({ cards }: Props) {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: deleteCard,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cards"] }),
  });
  const doneMutation = useMutation({
    mutationFn: ({ id, isDone }: { id: string; isDone: boolean }) =>
      setCardDone(id, isDone),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cards"] }),
  });

  return (
    <section className={styles.column}>
      <h2 className={styles.title}>К выполнению</h2>
      <div className={styles.cards}>
        {cards.map((card) => (
          <div key={card.id}>
            <BoardCard
              title={card.title}
              isDone={card.isDone}
              onToggleDone={() =>
                doneMutation.mutate({ id: card.id, isDone: !card.isDone })
              }
              isUpdating={doneMutation.isPending && doneMutation.variables?.id === card.id}
            />
            <button
              type="button"
              onClick={() => deleteMutation.mutate(card.id)}
              disabled={deleteMutation.isPending && deleteMutation.variables === card.id}
            >
              Удалить
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
