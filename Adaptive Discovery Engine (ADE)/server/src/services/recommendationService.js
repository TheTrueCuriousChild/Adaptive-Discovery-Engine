import { Content } from "../models/Content.js";
import { Interaction } from "../models/Interaction.js";
import { User } from "../models/User.js";
import { getCached, setCached } from "./cache.js";

const sentiment = {
  perfection: 1,
  go_for_it: 0.72,
  timepass: 0.38,
  skip_it: -0.8
};

function scoreMap(profilePart, values, weight) {
  if (!profilePart || !values?.length) return 0;
  return values.reduce((sum, item) => {
    return sum + readProfileValue(profilePart, item) * weight;
  }, 0);
}

function readProfileValue(profilePart, key) {
  const value = profilePart instanceof Map ? profilePart.get(key) : profilePart?.[key];
  return Number(value || 0);
}

function daysSince(date) {
  return Math.max(1, (Date.now() - new Date(date).getTime()) / 86400000);
}

function communityScore(content) {
  const metrics = content.metrics || {};
  const ratingQuality = metrics.ratings > 0 ? metrics.ratingScore / metrics.ratings : 0;
  const activity = Math.log1p(metrics.saves + metrics.watched + metrics.discussionCount + metrics.views * 0.2);
  return ratingQuality * 8 + activity * 1.5;
}

function freshnessScore(content) {
  return 10 / Math.sqrt(daysSince(content.releaseDate));
}

function normalize(score) {
  return Math.max(0, Math.min(99, Math.round(50 + score)));
}

export async function recommendForUser(userId, { limit = 24, mood, type, cursor } = {}) {
  const cacheKey = `rec:${userId || "anon"}:${limit}:${mood || "any"}:${type || "any"}:${cursor || "0"}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const [user, seenRows] = await Promise.all([
    userId ? User.findById(userId).lean() : null,
    userId ? Interaction.find({ user: userId }).select("content rating status").lean() : []
  ]);

  const seenIds = new Set(seenRows.map((row) => String(row.content)));
  const positiveIds = new Set(
    seenRows
      .filter((row) => ["perfection", "go_for_it"].includes(row.rating) || ["saved", "watched"].includes(row.status))
      .map((row) => String(row.content))
  );

  const filter = {};
  if (mood) filter.moods = mood;
  if (type) filter.type = type;
  if (seenIds.size) filter._id = { $nin: [...seenIds] };
  if (cursor) filter.createdAt = { $lt: new Date(cursor) };

  const candidates = await Content.find(filter).sort({ updatedAt: -1 }).limit(Math.min(limit * 8, 240)).lean();
  const profile = user?.tasteProfile || {};

  const recommendations = candidates
    .map((content) => {
      const affinity =
        scoreMap(profile.genres, content.genres, 1.25) +
        scoreMap(profile.moods, content.moods, 1.05) +
        scoreMap(profile.languages, content.languages, 0.8) +
        scoreMap(profile.creators, content.creators, 0.65);
      const collabHint = positiveIds.size && content.genres?.some((g) => readProfileValue(profile.genres, g) > 0) ? 3 : 0;
      const score = affinity + communityScore(content) + freshnessScore(content) + collabHint;
      return {
        ...content,
        matchScore: normalize(score),
        reason: buildReason(content, profile, score)
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);

  const result = {
    items: recommendations,
    nextCursor: candidates.length ? candidates[candidates.length - 1].createdAt : null
  };

  setCached(cacheKey, result, userId ? 20000 : 60000);
  return result;
}

export async function trending({ limit = 18, type } = {}) {
  const filter = type ? { type } : {};
  return Content.find(filter)
    .sort({ "metrics.saves": -1, "metrics.ratingScore": -1, releaseDate: -1 })
    .limit(limit)
    .lean();
}

export async function communityPulse(limit = 10) {
  return Interaction.find({ review: { $ne: "" } })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .populate("user", "name username avatar")
    .populate("content", "title posterUrl genres")
    .lean();
}

function buildReason(content, profile, score) {
  const genre = content.genres?.find((item) => Number(profile.genres?.[item] || 0) > 0);
  const mood = content.moods?.find((item) => Number(profile.moods?.[item] || 0) > 0);
  if (genre) return `Because you lean toward ${genre}`;
  if (mood) return `Fits your ${mood} mood`;
  if (score > 18) return "Rising fast with the community";
  return "Fresh pick for your next watch";
}

export function ratingValue(rating) {
  return sentiment[rating] || 0;
}
