import "dotenv/config";
import express from "express";
import fs from "node:fs";
import YAML from "yaml";
import swaggerUi from "swagger-ui-express";

import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

import categoriesRouter from "./routes/categories.routes.js";
import instructorsRouter from "./routes/instructors.routes.js";
import coursesRouter from "./routes/courses.routes.js";
import lessonsRouter from "./routes/lessons.routes.js";

// Swagger баримт: openapi.yaml-г уншиж /docs дээр харуулна
const spec = YAML.parse(fs.readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8"));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(logger);
app.use(express.json());

// "/docs" (сүүлдээ / гүй) хаягаар орвол Swagger-ийн css/js файлууд "/swagger-ui.css" гэж
// буруу замаар ачаалагдаж 404 болдог. Тиймээс заавал "/docs/" руу шилжүүлнэ.
app.use("/docs", (req, res, next) => {
  if (req.originalUrl === "/docs") return res.redirect(301, "/docs/");
  next();
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/categories", categoriesRouter);
app.use("/instructors", instructorsRouter);
app.use("/courses", coursesRouter);
app.use("/lessons", lessonsRouter);

app.use(notFound);
app.use(errorHandler);

// Express 5 нь listen-ий алдааг (жишээ нь порт эзэлсэн) callback-д дамжуулдаг
app.listen(PORT, (err) => {
  if (err) {
    console.error(`Сервер асаж чадсангүй: ${err.code === "EADDRINUSE" ? `${PORT} порт өөр програмд эзлэгдсэн байна` : err.message}`);
    process.exit(1);
  }
  console.log(`Server: http://localhost:${PORT}`);
});
