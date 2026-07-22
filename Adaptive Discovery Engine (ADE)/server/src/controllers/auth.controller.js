import bcrypt from "bcryptjs";
import { z } from "zod";
import { User } from "../models/User.js";
import { signToken } from "../services/tokenService.js";
import { HttpError } from "../utils/httpError.js";

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  password: z.string().min(8)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function publicUser(user) {
  const plain = user.toObject ? user.toObject() : user;
  delete plain.passwordHash;
  return plain;
}

export async function register(req, res, next) {
  try {
    const body = registerSchema.parse(req.body);
    const existing = await User.findOne({ $or: [{ email: body.email.toLowerCase() }, { username: body.username.toLowerCase() }] });
    if (existing) throw new HttpError(409, "Email or username already exists");

    const user = await User.create({
      name: body.name,
      username: body.username.toLowerCase(),
      email: body.email.toLowerCase(),
      passwordHash: await bcrypt.hash(body.password, 12)
    });

    res.status(201).json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const body = loginSchema.parse(req.body);
    const user = await User.findOne({ email: body.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      throw new HttpError(401, "Invalid email or password");
    }
    res.json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ user: req.user });
}
