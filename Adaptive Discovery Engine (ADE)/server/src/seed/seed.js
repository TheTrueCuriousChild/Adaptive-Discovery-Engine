import bcrypt from "bcryptjs";
import { connectDb } from "../config/db.js";
import { Collection } from "../models/Collection.js";
import { Content } from "../models/Content.js";
import { Follow } from "../models/Follow.js";
import { Interaction } from "../models/Interaction.js";
import { User } from "../models/User.js";
import { catalog } from "./contentSeed.js";

async function seed() {
  await connectDb();
  await Promise.all([Content.deleteMany({}), User.deleteMany({}), Interaction.deleteMany({}), Collection.deleteMany({}), Follow.deleteMany({})]);

  const [demo, critic] = await User.create([
    {
      name: "ADE Demo",
      username: "ade_demo",
      email: "demo@ade.local",
      passwordHash: await bcrypt.hash("ade-demo-2026", 12),
      bio: "Curious watcher with a taste for mystery, music, and smart thrillers."
    },
    {
      name: "Mira Curates",
      username: "mira_curates",
      email: "mira@ade.local",
      passwordHash: await bcrypt.hash("ade-demo-2026", 12),
      bio: "Building collections for every mood."
    }
  ]);

  const contents = await Content.insertMany(catalog);
  await Interaction.create([
    {
      user: demo._id,
      content: contents[0]._id,
      status: "rated",
      rating: "perfection",
      review: "Rainy, strange, and completely alive. This is exactly why discovery apps should exist."
    },
    {
      user: demo._id,
      content: contents[3]._id,
      status: "saved"
    },
    {
      user: critic._id,
      content: contents[1]._id,
      status: "rated",
      rating: "go_for_it",
      review: "A bright comfort binge with just enough science-fiction texture."
    }
  ]);

  await Collection.create([
    {
      owner: demo._id,
      name: "Rain, Signals, Secrets",
      description: "Moody stories with codes, cities, and a little ache.",
      mood: "Late night",
      items: [contents[0]._id, contents[3]._id, contents[5]._id]
    },
    {
      owner: critic._id,
      name: "Smart Comfort Watches",
      description: "Easy to enter, hard to stop thinking about.",
      mood: "Feel-good",
      items: [contents[1]._id, contents[4]._id]
    }
  ]);

  console.log("ADE seed complete");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
