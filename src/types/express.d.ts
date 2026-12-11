// src/types/express.d.ts — Express-ийн Request-д req.valid нэмнэ
declare global {
  namespace Express {
    interface Request {
      valid?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
    }
  }
}

export {};
