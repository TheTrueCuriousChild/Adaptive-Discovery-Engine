import { z } from "zod";
import { Content } from "../models/Content.js";
import { communityPulse, recommendForUser, trending } from "../services/recommendationService.js";

const recSchema = z.object({
  limit: z.coerce.number().min(1).max(60).default(24),
  mood: z.string().optional(),
  type: z.string().optional(),
  cursor: z.string().optional()
});

export async function home(req, res, next) {
  try {
    const userId = req.authPayload?.sub || null;
    const [forYou, hot, newDrops, pulse] = await Promise.all([
      recommendForUser(userId, { limit: 18 }),
      trending({ limit: 12 }),
      Content.find().sort({ releaseDate: -1 }).limit(12).lean(),
      communityPulse(8)
    ]);

    res.json({ forYou: forYou.items, trending: hot, newDrops, pulse });
  } catch (error) {
    next(error);
  }
}

export async function recommendations(req, res, next) {
  try {
    const query = recSchema.parse(req.query);
    const result = await recommendForUser(req.user._id, query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
