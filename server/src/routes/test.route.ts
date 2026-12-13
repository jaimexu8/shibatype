import { Router } from "express";
import { Routes } from "../interfaces/app.interface";
import {
  validateTest,
  validateTestLeaderboard,
  validateTestPrompt,
} from "../middlewares/test.middleware";
import TestModel from "../models/Test";
import CreateTestData from "../interfaces/test.interface";
import { requireAuth } from "../middlewares/auth.middleware";
import UserModel from "../models/User";
import {
  isStitchPreview,
  STITCH_PREVIEW_LEADERBOARD,
} from "../data/stitch-preview";
import fs from "fs";
import path from "path";

export default class TestRoute implements Routes {
  public router = Router();
  private words: string[] = [];

  constructor() {
    this.loadWords();
    this.initializeRoutes();
  }

  private loadWords() {
    try {
      const WORDS_FILE_PATH = path.join(__dirname, "../data/words.txt");
      const data = fs.readFileSync(WORDS_FILE_PATH, "utf8");
      this.words = data.split("\n").filter((word) => word.trim().length > 0);
      console.log(`Loaded ${this.words.length} words from ${WORDS_FILE_PATH}`);
    } catch (err) {
      console.error("Error loading words:", err);
      this.words = [
        "the", "quick", "brown", "fox", "jumps", "over", "lazy", "dog",
        "pack", "my", "box", "with", "five", "dozen", "liquor", "jugs",
        "how", "vexingly", "daft", "jumping", "zebras", "waltz"
      ];
    }
  }

  private getRandomWord() {
    const randomIndex = Math.floor(Math.random() * this.words.length);
    return this.words[randomIndex];
  }

  private initializeRoutes() {
    this.router.post("/api/test/", requireAuth, validateTest, async (req, res) => {
      try {
        const user = await UserModel.findById(req.session.userId);
        if (!user) {
          return res.status(401).send({ message: "Not signed in." });
        }

        const body = req.body as CreateTestData;
        const test = await TestModel.create({
          user: user._id,
          displayName: user.displayName,
          wpm: body.wpm,
          accuracy: body.accuracy,
          prompt: body.prompt,
          wordsTyped: body.wordsTyped,
          wordMistakes: body.wordMistakes,
          charsTyped: body.charsTyped,
          charMistakes: body.charMistakes,
          seconds: body.seconds,
        });

        user.tests.push(test._id);
        await user.save();

        res.status(201).send(test);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        res
          .status(500)
          .send({ message: "Internal Server Error", error: errorMessage });
      }
    });
    this.router.get(
      "/api/test/prompt/",
      validateTestPrompt,
      async (req, res) => {
        try {
          const wordCount = parseInt(req.query.wordCount as string, 10);
          let prompt = this.getRandomWord();
          for (let i = 1; i < wordCount; i++) {
            prompt += " " + this.getRandomWord();
          }
          res.status(201).send({ prompt });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : String(error);
          res.status(500).send({
            message: "Internal Server Error",
            error: errorMessage,
          });
        }
      }
    );
    this.router.get(
      "/api/test/leaderboard/",
      validateTestLeaderboard,
      async (req, res) => {
        if (isStitchPreview()) {
          const count = parseInt(req.query.count as string, 10) || 10;
          return res.status(201).send(STITCH_PREVIEW_LEADERBOARD.slice(0, count));
        }

        try {
          const sortOrder = parseInt(req.query.sortOrder as string, 10);
          const validatedSortOrder: 1 | -1 = sortOrder === -1 ? -1 : 1;

          const count = parseInt(req.query.count as string, 10);

          const tests = await TestModel.find(
            {},
            { displayName: 1, wpm: 1, accuracy: 1, createdAt: 1 }
          )
            .sort({ wpm: validatedSortOrder })
            .limit(count);

          const formattedTests = tests.map((test) => ({
            displayName: test.displayName,
            wpm: test.wpm,
            accuracy: test.accuracy,
            testDate: test.createdAt.toISOString().split("T")[0],
          }));

          res.status(201).send(formattedTests);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : String(error);
          res.status(500).send({
            message: "Internal Server Error",
            error: errorMessage,
          });
        }
      }
    );
    this.router.get("/api/test/me", requireAuth, async (req, res) => {
      try {
        const tests = await TestModel.find({ user: req.session.userId })
          .sort({ createdAt: -1 })
          .select("wpm accuracy createdAt seconds wordsTyped");

        const formattedTests = tests.map((test) => ({
          wpm: test.wpm,
          accuracy: test.accuracy,
          date: test.createdAt.toISOString().split("T")[0],
          seconds: test.seconds,
          wordsTyped: test.wordsTyped,
        }));

        res.status(200).send(formattedTests);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        res.status(500).send({
          message: "Internal Server Error",
          error: errorMessage,
        });
      }
    });
  }
}
