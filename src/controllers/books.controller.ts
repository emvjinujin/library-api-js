import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { notFound, badRequest } from "../errors.js";
import { getValid } from "../utils/valid.js";
import { toPage, skipOf } from "../utils/page.js";
import type { CreateBook, UpdateBook, ListQuery, IdParams } from "../schemas/book.js";

// Week 14: try/catch болон 404/409 хариуг controller бичихгүй. Алдааг throw хийхэд
// Express 5 барьж errorHandler руу дамжуулна.

export function buildWhere(query: ListQuery): Prisma.BookWhereInput {
  const where: Prisma.BookWhereInput = {};
  if (query.authorId !== undefined) where.authorId = query.authorId;
  if (query.available !== undefined) where.isAvailable = query.available;
  if (query.q !== undefined) {
    where.title = { contains: query.q, mode: "insensitive" };
  }
  const price: Prisma.IntFilter = {};
  if (query.minPrice !== undefined) price.gte = query.minPrice;
  if (query.maxPrice !== undefined) price.lte = query.maxPrice;
  if (Object.keys(price).length) where.price = price;
  return where;
}

export function buildOrderBy(query: ListQuery): Prisma.BookOrderByWithRelationInput {
  return { [query.sort]: query.order };
}

export async function getBooks(req: Request, res: Response): Promise<void> {
  const query = getValid<ListQuery>(req, "query");

  // Zod-оос гадуурх шалгалт: хоёр талбарыг харьцуулах
  if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
    throw badRequest("minPrice нь maxPrice-аас их байж болохгүй", "minPrice");
  }

  const where = buildWhere(query);
  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy: [buildOrderBy(query), { id: "asc" }],
      include: { author: true },
      skip: skipOf(query.page, query.limit),
      take: query.limit,
    }),
    prisma.book.count({ where }),
  ]);
  res.json(toPage(books, total, query.page, query.limit));
}

export async function getBook(req: Request, res: Response): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  const book = await prisma.book.findUnique({
    where: { id },
    include: { author: true }
  });
  if (!book) throw notFound("Ном");
  res.json(book);
}

export async function createBook(req: Request, res: Response): Promise<void> {
  const body = getValid<CreateBook>(req);
  // authorId байхгүй бол Prisma P2003 шиднэ → errorHandler 400
  const book = await prisma.book.create({ data: body });
  res.status(201).json(book);
}

export async function updateBook(req: Request, res: Response): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  const body = getValid<UpdateBook>(req);
  // ном байхгүй бол Prisma P2025 шиднэ → errorHandler 404
  const book = await prisma.book.update({ where: { id }, data: body });
  res.json(book);
}

export async function deleteBook(req: Request, res: Response): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  await prisma.book.delete({ where: { id } }); // байхгүй бол P2025 → 404
  res.status(204).end();
}
