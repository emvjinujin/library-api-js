import type { Request, Response, ErrorRequestHandler } from "express";
import { AppError, isPrismaError } from "../errors.js";

// Ямар ч route таараагүй үед
export function notFound(req: Request, res: Response): void {
  res.status(404).json({
    message: "Route not found",
    path: req.originalUrl
  });
}

// Бүх алдаа нэг газар, нэг хэлбэрээр: { message, field? }
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  // 1. Бидний шидсэн алдаа
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message, field: err.field });
    return;
  }

  // 2. Prisma-ийн алдаа
  if (isPrismaError(err, "P2025")) {
    res.status(404).json({ message: "Олдсонгүй" });
    return;
  }
  if (isPrismaError(err, "P2002")) {
    const target = err.meta?.target;
    const field = Array.isArray(target) ? String(target[0]) : undefined;
    res.status(409).json({ message: "Давхцаж байна", field });
    return;
  }
  if (isPrismaError(err, "P2003")) {
    res.status(400).json({ message: "Холбогдох мөр олдсонгүй", field: err.meta?.field_name ? String(err.meta.field_name) : undefined });
    return;
  }

  // 3. JSON буруу бичигдсэн (express.json()-ийн алдаа)
  if (err instanceof SyntaxError && "status" in err && err.status === 400) {
    res.status(400).json({ message: "JSON буруу байна" });
    return;
  }

  // 4. Бусад — бидний кодын алдаа. Дэлгэрэнгүйг зөвхөн terminal-д
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
};
