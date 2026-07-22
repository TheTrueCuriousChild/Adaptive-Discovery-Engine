import { ZodError } from "zod";

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ZodError) {
    return res.status(400).json({ message: "Validation failed", issues: error.issues });
  }

  const status = error.status || 500;
  const message = status === 500 ? "Something went wrong" : error.message;
  if (status === 500) {
    console.error(error);
  }
  return res.status(status).json({ message, details: error.details });
}
