import styles from "./BoardCard.module.css";

type BoardCardProps = {
  title: string;
  isDone: boolean;
  onToggleDone: () => void;
  isUpdating?: boolean;
};

export function BoardCard({ title, isDone, onToggleDone, isUpdating }: BoardCardProps) {
  return (
    <div className={isDone ? `${styles.card} ${styles.isDone}` : styles.card}>
      <span>{title}</span>
      <button
        className={styles.doneButton}
        type="button"
        onClick={onToggleDone}
        disabled={isUpdating}
      >
        {isUpdating ? "Сохраняем..." : isDone ? "Вернуть в работу" : "Выполнено"}
      </button>
    </div>
  );
}
