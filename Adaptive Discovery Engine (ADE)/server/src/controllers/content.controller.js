import { z } from "zod";
import { Content } from "../models/Content.js";
import { Interaction } from "../models/Interaction.js";
import { User } from "../models/User.js";
import { clearCache } from "../services/cache.js";
import { ratingValue } from "../services/recommendationService.js";
import { applyTasteSignal } from "../services/tasteService.js";
import { HttpError, notFound } from "../utils/httpError.js";

const listSchema = z.object({
  q: z.string().optional(),
  genre: z.string().optional(),
  mood: z.string().optional(),
  platform: z.string().optional(),
  type: z.string().optional(),
  limit: z.coerce.number().min(1).max(60).default(24),
  page: z.coerce.number().min(1).default(1)
});

const interactionSchema = z.object({
  status: z.enum(["viewed", "saved", "watched", "skipped", "rated"]),
  rating: z.enum(["perfection", "go_for_it", "timepass", "skip_it"]).optional(),
  review: z.string().max(1200).optional()
});

export async function listContent(req, res, next) {
  try {
    const query = listSchema.parse(req.query);
    const filter = {};
    if (query.genre) filter.genres = query.genre;
    if (query.mood) filter.moods = query.mood;
    if (query.platform) filter.platforms = query.platform;
    if (query.type) filter.type = query.type;
    if (query.q) filter.$text = { $search: query.q };

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      Content.find(filter).sort(query.q ? { score: { $meta: "textScore" } } : { releaseDate: -1 }).skip(skip).limit(query.limit).lean(),
      Content.countDocuments(filter)
    ]);

    res.json({ items, page: query.page, total, hasMore: skip + items.length < total });
  } catch (error) {
    next(error);
  }
}

export async function getContent(req, res, next) {
  try {
    const item = await Content.findById(req.params.id).lean();
    if (!item) throw notFound("Content not found");
    res.json({ item });
  } catch (error) {
    next(error);
  }
}

export async function interact(req, res, next) {
  try {
    const body = interactionSchema.parse(req.body);
    if (body.status === "rated" && !body.rating) throw new HttpError(400, "Rating is required");

    const content = await Content.findById(req.params.id);
    if (!content) throw notFound("Content not found");

    const update = {
      status: body.status,
      rating: body.rating || null,
      review: body.review || ""
    };

    const previous = await Interaction.findOne({ user: req.user._id, content: content._id, status: body.status });
    const interaction = await Interaction.findOneAndUpdate(
      { user: req.user._id, content: content._id, status: body.status },
      update,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (!previous) {
      const inc = {};
      if (body.status === "viewed") inc["metrics.views"] = 1;
      if (body.status === "saved") inc["metrics.saves"] = 1;
      if (body.status === "watched") inc["metrics.watched"] = 1;
      if (body.status === "rated") {
        inc["metrics.ratings"] = 1;
        inc["metrics.ratingScore"] = ratingValue(body.rating);
      }
      if (Object.keys(inc).length) {
        await Content.updateOne({ _id: content._id }, { $inc: inc });
      }
    }

    const user = await User.findById(req.user._id);
    applyTasteSignal(user, content, interaction);
    await user.save();
    clearCache(`rec:${req.user._id}`);

    res.json({ interaction });
  } catch (error) {
    next(error);
  }
}
