import express from "express";
import fs from "node:fs";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import booksRouter from "./routes/books.router.js";
import authorsRouter from "./routes/authors.js";
import { logger } from "./middlewares/logger.js";
import { notFound, errorHandler } from "./middlewares/error.js";

const app = express();

app.use(express.json());
app.use(logger);

// Week 11: OpenAPI баримт → http://localhost:3000/docs
const spec = YAML.parse(fs.readFileSync("./openapi.yaml", "utf8"));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

app.use("/books", booksRouter);
app.use("/authors", authorsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(3000, () => {
  console.log("Server: http://localhost:3000  ·  Docs: http://localhost:3000/docs");
});
