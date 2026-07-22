import { User } from "../models/User.js";

export async function searchUsers(req, res, next) {
  try {
    const q = String(req.query.q || "").trim();
    const filter = q ? { $or: [{ username: new RegExp(q, "i") }, { name: new RegExp(q, "i") }] } : {};
    const users = await User.find(filter).select("name username avatar bio stats").limit(20).lean();
    res.json({ users });
  } catch (error) {
    next(error);
  }
}
