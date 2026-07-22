import mongoose from "mongoose";

const interactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    content: { type: mongoose.Schema.Types.ObjectId, ref: "Content", required: true, index: true },
    status: {
      type: String,
      enum: ["viewed", "saved", "watched", "skipped", "rated"],
      required: true,
      index: true
    },
    rating: {
      type: String,
      enum: ["perfection", "go_for_it", "timepass", "skip_it", null],
      default: null
    },
    review: { type: String, default: "", maxlength: 1200 }
  },
  { timestamps: true }
);

interactionSchema.index({ user: 1, content: 1, status: 1 }, { unique: true });
interactionSchema.index({ content: 1, rating: 1, updatedAt: -1 });

export const Interaction = mongoose.model("Interaction", interactionSchema);
