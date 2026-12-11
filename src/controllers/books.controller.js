import { prisma } from "../db.js";
import { findPage } from "./paging.js";

// Week 12: query-г validate(listQuerySchema)-аар шалгачихсан тул
// энд ирж байгаа утгууд аль хэдийн зөв төрөлтэй (тоо, boolean) байна.
export function buildWhere(query) {
  const where = {};
  if (query.authorId !== undefined) where.authorId = query.authorId;
  if (query.available !== undefined) where.isAvailable = query.available;
  if (query.q !== undefined) {
    where.title = { contains: query.q, mode: "insensitive" };
  }
  const price = {};
  if (query.minPrice !== undefined) price.gte = query.minPrice;
  if (query.maxPrice !== undefined) price.lte = query.maxPrice;
  if (Object.keys(price).length) where.price = price;
  return where;
}

export function buildOrderBy(query) {
  return { [query.sort]: query.order };
}

export async function getBooks(req, res, next) {
  try {
    const query = req.valid.query;
    const result = await findPage(prisma.book, query, {
      where: buildWhere(query),
      orderBy: [buildOrderBy(query), { id: "asc" }],
      include: { author: true }
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getBook(req, res, next) {
  try {
    const { id } = req.valid.params;
    const book = await prisma.book.findUnique({
      where: { id },
      include: { author: true }
    });
    if (!book) return res.status(404).json({ message: "Олдсонгүй" });
    res.json(book);
  } catch (error) {
    next(error);
  }
}

export async function createBook(req, res, next) {
  try {
    const book = await prisma.book.create({
      data: req.valid.body
    });
    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(404).json({ message: "Зохиолч олдсонгүй", field: "authorId" });
    }
    next(err);
  }
}

export async function updateBook(req, res, next) {
  try {
    const { id } = req.valid.params;
    const book = await prisma.book.update({
      where: { id },
      data: req.valid.body
    });
    res.json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(404).json({ message: "Зохиолч олдсонгүй", field: "authorId" });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Олдсонгүй" });
    }
    next(err);
  }
}

export async function deleteBook(req, res, next) {
  try {
    const { id } = req.valid.params;
    await prisma.book.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Олдсонгүй" });
    }
    next(err);
  }
}
