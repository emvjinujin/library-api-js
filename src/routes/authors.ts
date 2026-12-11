import { Router } from "express";
import * as c from "../controllers/authors.js";
import { validate } from "../middlewares/validate.js";
import { idParams } from "../schemas/book.js";
import {
  createAuthorSchema,
  updateAuthorSchema,
  authorListQuerySchema,
  pageQuerySchema
} from "../schemas/author.js";

const router = Router();

router.get("/", validate(authorListQuerySchema, "query"), c.getAuthors);
router.get("/:id", validate(idParams, "params"), c.getAuthor);
router.post("/", validate(createAuthorSchema), c.createAuthor);
router.patch("/:id", validate(idParams, "params"), validate(updateAuthorSchema), c.updateAuthor);
router.delete("/:id", validate(idParams, "params"), c.deleteAuthor);
router.get("/:id/books", validate(idParams, "params"), validate(pageQuerySchema, "query"), c.getAuthorBooks);

export default router;
