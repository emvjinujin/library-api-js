// src/schemas/author.ts — Week 12 бие даалт 1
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

// Зөвхөн хуудаслалт (/authors/:id/books)
export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50, "limit 50-аас их байж болохгүй").default(10),
});

export const authorListQuerySchema = pageQuerySchema.extend({
  q: z.string().trim().min(1, "q хоосон байна").optional(),
});

export type CreateAuthor = z.infer<typeof createAuthorSchema>;
export type UpdateAuthor = z.infer<typeof updateAuthorSchema>;
export type PageQuery = z.infer<typeof pageQuerySchema>;
export type AuthorListQuery = z.infer<typeof authorListQuerySchema>;
