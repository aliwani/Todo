const { z } = require("zod");
const createTodoSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "title is required")
      .max(100, "title is too long"),
    description: z
      .string()
      .trim()
      .max(500, "description is too long")
      .optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    dueDate: z.coerce.date().optional(),
    tags: z
      .array(z.string().trim().min(1).max(20))
      .max(10, "max 10 tags are allowed")
      .optional(),
  })
  .strict();

const updateTodoSchema = z

  .object({
    title: z
      .string()
      .trim()
      .min(1, "title is required")
      .max(100, "title is too long")
      .optional(),
    description: z
      .string()
      .trim()
      .max(500, "description is too long")
      .optional(),
    completed: z.boolean().optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    dueDate: z.coerce.date().optional(),
    tags: z
      .array(z.string().trim().min(1).max(20))
      .max(10, "max 10 tags are allowed")
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send atleast one field to update",
  });

const getTodoQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  completed: z.enum(["true", "false"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z
    .enum(["createdAt", "-createdAt", "dueDate", "-dueDate"])
    .default("-createdAt"),
}).strict();
module.exports = { createTodoSchema, updateTodoSchema,getTodoQuerySchema };
