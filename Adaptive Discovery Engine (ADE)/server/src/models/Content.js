import mongoose from "mongoose";

const metricsSchema = new mongoose.Schema(
  {
    views: { type: Number, default: 0 },
    saves: { type: Number, default: 0 },
    watched: { type: Number, default: 0 },
    ratings: { type: Number, default: 0 },
    ratingScore: { type: Number, default: 0 },
    discussionCount: { type: Number, default: 0 }
  },
  { _id: false }
);

const contentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, text: true },
    type: { type: String, enum: ["movie", "series", "documentary", "short"], required: true, index: true },
    synopsis: { type: String, required: true, text: true },
    posterUrl: { type: String, required: true },
    backdropUrl: { type: String, required: true },
    releaseDate: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, required: true },
    languages: [{ type: String, index: true }],
    genres: [{ type: String, index: true }],
    moods: [{ type: String, index: true }],
    creators: [{ type: String, index: true }],
    cast: [{ type: String }],
    platforms: [{ type: String, index: true }],
    ageRating: { type: String, default: "UA" },
    trailerUrl: { type: String, default: "" },
    metrics: { type: metricsSchema, default: () => ({}) }
  },
  { timestamps: true }
);

contentSchema.index({ title: "text", synopsis: "text", genres: "text", cast: "text", creators: "text" });
contentSchema.index({ "metrics.ratingScore": -1, "metrics.ratings": -1 });
contentSchema.index({ "metrics.saves": -1, releaseDate: -1 });

export const Content = mongoose.model("Content", contentSchema);
