import express, { type NextFunction, type Request, type Response } from "express";
import { commentsRouter } from "./routes/comments.routes.ts";
import { postsRouter } from "./routes/posts.routes.ts";
import { usersRouter } from "./routes/users.routes.ts";
import { HttpError } from "./middleware/errors.ts";

const app = express();
app.use(express.json());

app.use("/users", usersRouter);
app.use("/posts", postsRouter);
app.use(commentsRouter);

app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new HttpError(404, `Маршрут ${req.method} ${req.originalUrl} не найден`));
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({ error: error.message });
    return;
  }
  if (typeof error === "object" && error !== null &&
      "type" in error && error.type === "entity.parse.failed") {
    res.status(400).json({ error: "Некорректный JSON в теле запроса" });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

const port = process.env.PORT ? Number(process.env.PORT) : 3001;
app.listen(port, () => {
  console.log(`Сервер запущен на порту ${port}`);
});
