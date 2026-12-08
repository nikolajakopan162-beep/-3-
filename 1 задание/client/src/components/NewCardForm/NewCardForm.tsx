import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { createCard } from "../../api/cards";
import styles from "./NewCardForm.module.css";

export function NewCardForm() {
  const [title, setTitle] = useState("");
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: createCard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      setTitle("");
    },
  });

  const handleAdd = () => {
    const trimmedTitle = title.trim();
    if (trimmedTitle) mutate(trimmedTitle);
  };

  return (
    <div className={styles.form}>
      <input
        className={styles.input}
        placeholder="Название карточки"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <button
        className={styles.button}
        type="button"
        onClick={handleAdd}
        disabled={isPending || !title.trim()}
      >
        {isPending ? "Добавляем..." : "Добавить"}
      </button>
    </div>
  );
}
