const { z } = require("zod");

// bcrypt ignores everything after 72 bytes, so longer passwords are refused
const MAX_PASSWORD_BYTES = 72;

const email = z
  .string("Enter your email address")
  .trim()
  .toLowerCase()
  .max(254, "That email address is too long")
  .pipe(z.email("Enter a valid email address"));

const newPassword = z
  .string("Enter a password")
  .min(8, "Use at least 8 characters for your password")
  .refine(
    (password) => Buffer.byteLength(password) <= MAX_PASSWORD_BYTES,
    "That password is too long. Use 72 characters or fewer"
  );

const fullName = z
  .string("Enter your name")
  .trim()
  .min(1, "Enter your name")
  .max(60, "Use 60 characters or fewer for your name");

const signupSchema = z.object({ fullName, email, password: newPassword });

const signinSchema = z.object({
  email,
  password: z.string("Enter your password").min(1, "Enter your password").max(200, "Email or password is incorrect"),
});

const GOOGLE_NOT_FINISHED = "Google sign-in did not finish. Try again";

const googleSchema = z.object({
  credential: z
    .string(GOOGLE_NOT_FINISHED)
    .min(1, GOOGLE_NOT_FINISHED)
    .max(5000, GOOGLE_NOT_FINISHED),
});

const forgotPasswordSchema = z.object({ email });

const resetPasswordSchema = z.object({
  token: z.string("This reset link is not valid").length(64, "This reset link is not valid"),
  password: newPassword,
});

module.exports = {
  fullName,
  signupSchema,
  signinSchema,
  googleSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
