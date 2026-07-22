import { Follow } from "../models/Follow.js";
import { User } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";

export async function follow(req, res, next) {
  try {
    if (String(req.user._id) === req.params.userId) throw new HttpError(400, "You cannot follow yourself");
    const existing = await Follow.findOne({ follower: req.user._id, following: req.params.userId }).lean();
    if (existing) return res.json({ follow: existing });

    const created = await Follow.create({ follower: req.user._id, following: req.params.userId });
    await Promise.all([
      User.updateOne({ _id: req.user._id }, { $inc: { "stats.following": 1 } }),
      User.updateOne({ _id: req.params.userId }, { $inc: { "stats.followers": 1 } })
    ]);
    res.status(201).json({ follow: created });
  } catch (error) {
    if (error.code === 11000) return res.json({ ok: true });
    next(error);
  }
}

export async function unfollow(req, res, next) {
  try {
    const removed = await Follow.findOneAndDelete({ follower: req.user._id, following: req.params.userId });
    if (removed) {
      await Promise.all([
        User.updateOne({ _id: req.user._id }, { $inc: { "stats.following": -1 } }),
        User.updateOne({ _id: req.params.userId }, { $inc: { "stats.followers": -1 } })
      ]);
    }
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}
