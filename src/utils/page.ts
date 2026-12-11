// src/utils/page.ts — Week 14: бүх жагсаалтын нэг хэлбэр
export type Paginated<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; pages: number };
};

export function toPage<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): Paginated<T> {
  return {
    data,
    meta: { page, limit, total, pages: Math.ceil(total / limit) }
  };
}

// skip-ийн тооцоо: page=3, limit=10 → эхний 20-ийг алгасна
export const skipOf = (page: number, limit: number) => (page - 1) * limit;
