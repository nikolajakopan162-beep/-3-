import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCard } from "../../api/cards";
import type { Card } from "../../types/card";
import { BoardCard } from "../BoardCard/BoardCard";
import styles from "./BoardColumn.module.css";

type Props = {
  cards: Card[];
};

export function BoardColumn({ cards }: Props) {
  const queryClient = useQueryClient();
  const { mutate, isPending, variables } = useMutation({
    mutationFn: deleteCard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
    },
  });

  return (
    <section className={styles.column}>
      <h2 className={styles.title}>К выполнению</h2>
      <div className={styles.cards}>
        {cards.map((card) => (
          <BoardCard
            key={card.id}
            title={card.title}
            isDone={card.isDone}
            onDelete={() => mutate(card.id)}
            isDeleting={isPending && variables === card.id}
          />
        ))}
      </div>
    </section>
  );
}
