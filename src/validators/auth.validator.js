const { z } = require("zod");

const signupSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username is too short!")
      .max(20, "Username is too long"),
    email: z.string().trim().toLowerCase().email("Invalid email address!!"),
    password: z
      .string()
      .min(8, "Minimun lenght should 8 characters!")
      .max(72, "Password is too long"),
  })
  .strict();

const signinSchema = z
  .object({
    email: z.string().trim().toLowerCase().email("Invalid email address!!"),
    password: z.string().min(1, "Password is required"),
  })
  .strict();

module.exports = { signupSchema, signinSchema };
