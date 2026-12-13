/**
 * Seeds MongoDB with sample leaderboard data for Stitch HTML capture.
 * Idempotent: skips collections that already have documents.
 *
 * Usage: npx ts-node scripts/seed-stitch-preview.ts
 */
import { randomBytes } from "crypto";
import mongoose from "mongoose";
import { config } from "../src/utils/config";
import TestModel from "../src/models/Test";
import UserModel from "../src/models/User";
import { hashPassword } from "../src/utils/password";
import { defaultTestPrompt } from "../src/tests/setup/test.utils";

const PREVIEW_LEADERBOARD = [
  { displayName: "SwiftTyper", wpm: 142.5, accuracy: 98.2 },
  { displayName: "KeyNinja", wpm: 128.3, accuracy: 96.8 },
  { displayName: "WordRunner", wpm: 115.7, accuracy: 94.5 },
  { displayName: "TypeMaster", wpm: 108.2, accuracy: 97.1 },
  { displayName: "ShibaFan", wpm: 95.4, accuracy: 92.3 },
  { displayName: "CoffeeCoder", wpm: 88.6, accuracy: 91.0 },
  { displayName: "PineTypist", wpm: 82.1, accuracy: 89.5 },
  { displayName: "NightOwl", wpm: 76.3, accuracy: 88.2 },
  { displayName: "BeginnerBob", wpm: 65.8, accuracy: 85.0 },
  { displayName: "NewbieNina", wpm: 52.4, accuracy: 82.7 },
];

async function seed(): Promise<void> {
  if (!config.uri) {
    throw new Error("URI is not set. Configure MongoDB in the root .env file.");
  }

  await mongoose.connect(config.uri);

  const testCount = await TestModel.countDocuments();
  if (testCount === 0) {
    const prompt = defaultTestPrompt;
    const wordsTyped = prompt.split(" ").length;
    const users = await UserModel.insertMany(
      await Promise.all(
        PREVIEW_LEADERBOARD.map(async (entry, index) => ({
          displayName: entry.displayName,
          email: `stitch-preview-${index}@example.com`,
          passwordHash: await hashPassword(randomBytes(32).toString("hex")),
        }))
      )
    );
    await TestModel.insertMany(
      PREVIEW_LEADERBOARD.map((entry, index) => ({
        user: users[index]._id,
        displayName: entry.displayName,
        wpm: entry.wpm,
        accuracy: entry.accuracy,
        prompt,
        wordsTyped,
        wordMistakes: 2,
        charsTyped: prompt.length,
        charMistakes: 3,
        seconds: 60,
      }))
    );
    console.log(`Seeded ${PREVIEW_LEADERBOARD.length} leaderboard entries`);
  } else {
    console.log(`Tests already present (${testCount}), skipping`);
  }

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
