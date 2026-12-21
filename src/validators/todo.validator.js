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
  })
  .strict();

const updateTodoSchema = z

  .object({

     title: z
      .string()
      .trim()
      .min(1, "title is required")
      .max(100, "title is too long").optional(),
    description: z
      .string()
      .trim()
      .max(500, "description is too long")
      .optional(),
    completed: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send atleast one field to update",
  });
module.exports = { createTodoSchema, updateTodoSchema };
