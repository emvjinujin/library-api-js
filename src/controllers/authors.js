import { prisma } from "../db.js";
import { findPage } from "./paging.js";

export async function getAuthors(req, res, next) {
  try {
    const query = req.valid.query;
    const result = await findPage(prisma.author, query, {
      orderBy: { id: "asc" },
      where: query.q === undefined ? {} : {
        name: { contains: query.q, mode: "insensitive" },
      },
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getAuthor(req, res, next) {
  try {
    const { id } = req.valid.params;
    const author = await prisma.author.findUnique({ where: { id } });
    if (!author) {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    res.json(author);
  } catch (error) {
    next(error);
  }
}

export async function createAuthor(req, res, next) {
  try {
    const author = await prisma.author.create({ data: req.valid.body });
    res.status(201).json(author);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Энэ email бүртгэлтэй байна", field: "email" });
    }
    next(err);
  }
}

export async function updateAuthor(req, res, next) {
  try {
    const { id } = req.valid.params;
    const author = await prisma.author.update({
      where: { id },
      data: req.valid.body
    });
    res.json(author);
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Энэ email бүртгэлтэй байна", field: "email" });
    }
    next(err);
  }
}

export async function getAuthorBooks(req, res, next) {
  try {
    const { id } = req.valid.params;
    const author = await prisma.author.findUnique({
      where: { id },
      include: { books: true }
    });
    if (!author) {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    res.json(author.books);
  } catch (error) {
    next(error);
  }
}
