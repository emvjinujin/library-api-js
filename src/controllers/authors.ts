import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { notFound, conflict } from "../errors.js";
import { getValid } from "../utils/valid.js";
import { toPage, skipOf } from "../utils/page.js";
import type { IdParams } from "../schemas/book.js";
import type { CreateAuthor, UpdateAuthor, AuthorListQuery, PageQuery } from "../schemas/author.js";

export async function getAuthors(req: Request, res: Response): Promise<void> {
  const query = getValid<AuthorListQuery>(req, "query");
  const where: Prisma.AuthorWhereInput = query.q === undefined
    ? {}
    : { name: { contains: query.q, mode: "insensitive" } };
  const [authors, total] = await Promise.all([
    prisma.author.findMany({
      where,
      orderBy: { id: "asc" },
      skip: skipOf(query.page, query.limit),
      take: query.limit,
    }),
    prisma.author.count({ where }),
  ]);
  res.json(toPage(authors, total, query.page, query.limit));
}

export async function getAuthor(req: Request, res: Response): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  const author = await prisma.author.findUnique({ where: { id } });
  if (!author) throw notFound("Зохиолч");
  res.json(author);
}

export async function createAuthor(req: Request, res: Response): Promise<void> {
  const body = getValid<CreateAuthor>(req);
  // email давхардвал Prisma P2002 → errorHandler 409
  const author = await prisma.author.create({ data: body });
  res.status(201).json(author);
}

export async function updateAuthor(req: Request, res: Response): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  const body = getValid<UpdateAuthor>(req);
  // байхгүй бол P2025 → 404, email давхардвал P2002 → 409
  const author = await prisma.author.update({ where: { id }, data: body });
  res.json(author);
}

export async function deleteAuthor(req: Request, res: Response): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  const count = await prisma.book.count({ where: { authorId: id } });
  if (count > 0) {
    throw conflict("Номтой зохиолчийг устгахгүй");
  }
  await prisma.author.delete({ where: { id } }); // байхгүй бол P2025 → 404
  res.status(204).end();
}

export async function getAuthorBooks(req: Request, res: Response): Promise<void> {
  const { id } = getValid<IdParams>(req, "params");
  const query = getValid<PageQuery>(req, "query");

  const author = await prisma.author.findUnique({ where: { id } });
  if (!author) throw notFound("Зохиолч");

  const where: Prisma.BookWhereInput = { authorId: id };
  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy: { id: "asc" },
      skip: skipOf(query.page, query.limit),
      take: query.limit,
    }),
    prisma.book.count({ where }),
  ]);
  res.json(toPage(books, total, query.page, query.limit));
}
