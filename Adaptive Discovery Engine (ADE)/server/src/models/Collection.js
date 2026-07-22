import mongoose from "mongoose";

const collectionSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: "", maxlength: 240 },
    mood: { type: String, default: "Weekend" },
    isPublic: { type: Boolean, default: true, index: true },
    items: [{ type: mongoose.Schema.Types.ObjectId, ref: "Content" }]
  },
  { timestamps: true }
);

collectionSchema.index({ owner: 1, name: 1 }, { unique: true });
collectionSchema.index({ isPublic: 1, updatedAt: -1 });

export const Collection = mongoose.model("Collection", collectionSchema);
