import "dotenv/config";
import express from "express";

import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

import categoriesRouter from "./routes/categories.routes.js";
import instructorsRouter from "./routes/instructors.routes.js";
import coursesRouter from "./routes/courses.routes.js";
import lessonsRouter from "./routes/lessons.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(logger);
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/categories", categoriesRouter);
app.use("/instructors", instructorsRouter);
app.use("/courses", coursesRouter);
app.use("/lessons", lessonsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});
