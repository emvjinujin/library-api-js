import { Router } from "express";
import {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook
} from "../controllers/books.controller.js";
import { validate } from "../middlewares/validate.js";
import {
  createBookSchema,
  updateBookSchema,
  listQuerySchema,
  idParams
} from "../schemas/book.js";

const router = Router();

router.get("/", validate(listQuerySchema, "query"), getBooks);
router.get("/:id", validate(idParams, "params"), getBook);
router.post("/", validate(createBookSchema), createBook);
router.patch("/:id", validate(idParams, "params"), validate(updateBookSchema), updateBook);
router.delete("/:id", validate(idParams, "params"), deleteBook);

export default router;
