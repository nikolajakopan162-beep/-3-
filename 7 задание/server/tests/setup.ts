process.loadEnvFile(".env.test");

if (!process.env.DATABASE_URL?.includes("kanban_test")) {
  throw new Error("Тесты запущены не на тестовой базе — прогон остановлен");
}
