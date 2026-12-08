import styles from "./BoardHeader.module.css";

export function BoardHeader() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Канбан-доска</h1>
      <div className={styles.controls} />
    </header>
  );
}
