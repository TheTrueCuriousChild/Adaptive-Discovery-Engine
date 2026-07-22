import { z } from "zod";
import { Collection } from "../models/Collection.js";
import { notFound } from "../utils/httpError.js";

const collectionSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(240).optional(),
  mood: z.string().optional(),
  isPublic: z.boolean().optional()
});

export async function listCollections(req, res, next) {
  try {
    const mine = req.query.mine === "true";
    const filter = mine && req.authPayload?.sub ? { owner: req.authPayload.sub } : { isPublic: true };
    const items = await Collection.find(filter)
      .sort({ updatedAt: -1 })
      .limit(40)
      .populate("owner", "name username avatar")
      .populate("items", "title posterUrl genres type")
      .lean();
    res.json({ items });
  } catch (error) {
    next(error);
  }
}

export async function createCollection(req, res, next) {
  try {
    const body = collectionSchema.parse(req.body);
    const collection = await Collection.create({ ...body, owner: req.user._id });
    res.status(201).json({ collection });
  } catch (error) {
    next(error);
  }
}

export async function addToCollection(req, res, next) {
  try {
    const collection = await Collection.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { $addToSet: { items: req.body.contentId } },
      { new: true }
    ).populate("items", "title posterUrl genres type");
    if (!collection) throw notFound("Collection not found");
    res.json({ collection });
  } catch (error) {
    next(error);
  }
}
