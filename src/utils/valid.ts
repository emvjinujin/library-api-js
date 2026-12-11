// src/utils/valid.ts — Week 14: "!" ба "as"-ийг controller бүрээс арилгана
import type { Request } from "express";
import { AppError } from "../errors.js";

type Source = "body" | "query" | "params";

export function getValid<T>(req: Request, source: Source = "body"): T {
  const value = req.valid?.[source];
  if (value === undefined) {
    // validate route-д холбогдоогүй — хөгжүүлэгчийн алдаа
    throw new AppError(500, `validate("${source}") route-д алга`);
  }
  return value as T; // Zod шалгасан тул аюулгүй. Төсөлд ганцхан as
}
