import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      throw new HttpError(401, "Authentication required");
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub).select("-passwordHash").lean();
    if (!user) {
      throw new HttpError(401, "Invalid session");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error.status ? error : new HttpError(401, "Invalid session"));
  }
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next();

  try {
    req.authPayload = jwt.verify(token, env.jwtSecret);
  } catch {
    req.authPayload = null;
  }
  next();
}
