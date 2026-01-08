import { z } from 'zod';

export const emailSchema = z.string().trim().email({ message: "Invalid email address" }).max(255);
export const passwordSchema = z.string().min(6, { message: "Password must be at least 6 characters" }).max(100);

export const authSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const courseSchema = z.object({
  title: z.string().trim().min(1, { message: "Title is required" }).max(100),
  description: z.string().trim().max(500).optional(),
});

export const moduleSchema = z.object({
  title: z.string().trim().min(1, { message: "Title is required" }).max(100),
  description: z.string().trim().max(500).optional(),
  progress: z.number().min(0).max(100).default(0),
  time_spent: z.number().min(0).default(0),
});

export type AuthFormData = z.infer<typeof authSchema>;
export type CourseFormData = z.infer<typeof courseSchema>;
export type ModuleFormData = z.infer<typeof moduleSchema>;
