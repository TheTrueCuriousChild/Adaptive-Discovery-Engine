import mongoose from "mongoose";

const tasteSchema = new mongoose.Schema(
  {
    genres: { type: Map, of: Number, default: {} },
    moods: { type: Map, of: Number, default: {} },
    languages: { type: Map, of: Number, default: {} },
    creators: { type: Map, of: Number, default: {} }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 220 },
    tasteProfile: { type: tasteSchema, default: () => ({}) },
    stats: {
      watched: { type: Number, default: 0 },
      saved: { type: Number, default: 0 },
      reviews: { type: Number, default: 0 },
      followers: { type: Number, default: 0 },
      following: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
