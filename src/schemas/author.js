// src/schemas/author.js — Week 12 бие даалт 1
import { z } from "zod";

export const createAuthorSchema = z.object({
  name: z
    .string({ required_error: "name заавал", invalid_type_error: "name текст байх ёстой" })
    .trim()
    .min(1, "name хоосон байна")
    .max(100, "name 100 тэмдэгтээс урт байна"),
  email: z
    .string({ required_error: "email заавал", invalid_type_error: "email текст байх ёстой" })
    .trim()
    .email("email буруу хэлбэртэй байна"),
}).strict();

export const updateAuthorSchema = createAuthorSchema.partial();

export const authorListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().min(1, "q хоосон байна").optional(),
});
