// src/schemas/book.ts — Week 12: номын дүрмүүд нэг газар
import { z } from "zod";

// POST /books — body
export const createBookSchema = z.object({
  title: z
    .string({ required_error: "title заавал", invalid_type_error: "title текст байх ёстой" })
    .trim()
    .min(1, "title хоосон байна")
    .max(200, "title 200 тэмдэгтээс урт байна"),
  price: z
    .number({ required_error: "price заавал", invalid_type_error: "price тоо байх ёстой" })
    .int("price бүхэл тоо байх ёстой")
    .positive("price эерэг байх ёстой"),
  authorId: z
    .number({ required_error: "authorId заавал", invalid_type_error: "authorId тоо байх ёстой" })
    .int("authorId бүхэл тоо байх ёстой")
    .positive("authorId эерэг байх ёстой"),
}).strict();

// PATCH /books/:id — бүх талбар заавал биш
export const updateBookSchema = createBookSchema
  .extend({ isAvailable: z.boolean({ invalid_type_error: "isAvailable true/false байх ёстой" }) })
  .partial();

// GET /books — query (query-д бүх утга текстээр ирдэг тул coerce)
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50, "limit 50-аас их байж болохгүй").default(10),
  sort: z.enum(["title", "price", "createdAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  q: z.string().trim().min(1, "q хоосон байна").optional(),
  authorId: z.coerce.number().int().positive().optional(),
  available: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
});
// minPrice > maxPrice шалгалтыг Week 14-д controller-т badRequest-ээр хийнэ

// /:id — params
export const idParams = z.object({
  id: z.coerce.number({ invalid_type_error: "id тоо байх ёстой" }).int().positive("id эерэг байх ёстой"),
});

// Week 13: schema-аас төрлийг автоматаар гаргана
export type CreateBook = z.infer<typeof createBookSchema>;
export type UpdateBook = z.infer<typeof updateBookSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
export type IdParams = z.infer<typeof idParams>;
