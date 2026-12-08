import express from "express";
import cookieParser from "cookie-parser";
import type { NextFunction, Request, Response } from "express";
import { cardsRouter } from "./routes/cards.routes.ts";
import { authRouter } from "./routes/auth.routes.ts";

export const app = express();

app.use(express.json());
app.use(cookieParser());

if (process.env.NODE_ENV !== "test") {
  app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });
}

app.use("/auth", authRouter);
app.use("/cards", cardsRouter);

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: `Такого пути нет: ${req.method} ${req.url}` });
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Что-то сломалось на сервере" });
});
