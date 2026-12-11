import { z } from "zod";

export const adminUserCreateSchema = z.object({
  name: z.string().min(1, "Name is required."),
  email: z.string().email("A valid email is required."),
  password: z.string().min(12, "Password must be at least 12 characters."),
  role: z.enum(["superadmin", "editor"]).default("editor"),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  role: z.enum(["superadmin", "editor"]).optional(),
  isActive: z.boolean().optional(),
});
