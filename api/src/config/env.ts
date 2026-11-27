import "dotenv/config";
import { z } from "zod";

export const env = z.object({
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  FRONTEND_URL: z.url().default("http://localhost:5173"),
  JWT_SECRET: z.string().min(24),
}).parse(process.env);
