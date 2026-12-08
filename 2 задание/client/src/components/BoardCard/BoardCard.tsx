import styles from "./BoardCard.module.css";

type BoardCardProps = {
  title: string;
  isDone: boolean;
  onDelete: () => void;
  isDeleting?: boolean;
};

export function BoardCard({ title, isDone, onDelete, isDeleting }: BoardCardProps) {
  return (
    <div className={isDone ? `${styles.card} ${styles.done}` : styles.card}>
      <span className={styles.title}>{title}</span>
      <button
        className={styles.deleteButton}
        type="button"
        onClick={onDelete}
        disabled={isDeleting}
        aria-label={`Удалить карточку: ${title}`}
      >
        {isDeleting ? "Удаление..." : "Удалить"}
      </button>
    </div>
  );
}
