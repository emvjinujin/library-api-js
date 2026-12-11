// src/errors.ts — Week 14: status-тай алдаа ба helper-ууд
import { Prisma } from "@prisma/client";

export class AppError extends Error {
  status: number;
  field?: string;

  constructor(status: number, message: string, field?: string) {
    super(message); // Error-ийн constructor — заавал хамгийн эхэнд
    this.name = "AppError";
    this.status = status;
    this.field = field;
  }
}

export const notFound = (name: string) =>
  new AppError(404, `${name} олдсонгүй`);

export const badRequest = (message: string, field?: string) =>
  new AppError(400, message, field);

export const conflict = (message: string) =>
  new AppError(409, message);

// Week 15 (Auth)-д хэрэглэнэ
export const unauthorized = (message = "Нэвтрэх шаардлагатай") =>
  new AppError(401, message);

export const forbidden = (message = "Эрхгүй") =>
  new AppError(403, message);

// Type guard: Prisma-ийн тодорхой кодтой алдаа мөн эсэх
export function isPrismaError(err: unknown, code: string): err is Prisma.PrismaClientKnownRequestError {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === code
  );
}
