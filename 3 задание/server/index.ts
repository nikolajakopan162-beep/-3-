import express from "express";
import { cardsRouter } from "./routes/cards.router.ts";

const app = express();

app.use(express.json());
app.use(cardsRouter);

app.use((req, res) => {
  res.status(404).json({ error: `Такого пути нет: ${req.method} ${req.url}` });
});

app.use((err: Error, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Что-то сломалось на сервере" });
});

app.listen(3001, () => {
  console.log("Сервер запущен: http://localhost:3001");
});