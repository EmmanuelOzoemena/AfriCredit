const { z } = require("zod");
require("dotenv").config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.string().transform(Number).default("5000"),
  DATABASE_URL: z.string().url({
    message: "DATABASE_URL must be a valid PostgreSQL connection string",
  }),
  JWT_SECRET: z.string().min(32, {
    message: "JWT_SECRET must be at least 32 characters for security",
  }),
  CORS_ORIGIN: z.string().default("*"),
});

const parseEnv = () => {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error(
      "Invalid Environment Variables:",
      JSON.stringify(result.error.format(), null, 2),
    );
    process.exit(1);
  }
  return result.data;
};

module.exports = parseEnv();
