import { Router } from "express";
import UserModel, { toPublicUser } from "../models/User";
import ThemeModel from "../models/Theme";
import { requireAuth } from "../middlewares/auth.middleware";
import { Routes } from "../interfaces/app.interface";

export const THEME_PRICE = 100;

export default class UserRoute implements Routes {
  public router = Router();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.put("/api/user/me/theme", requireAuth, async (req, res) => {
      try {
        const { theme } = req.body ?? {};
        const user = await UserModel.findById(req.session.userId);
        if (!user) {
          return res.status(401).send({ message: "Not signed in." });
        }
        if (typeof theme !== "string" || !user.themes.includes(theme)) {
          return res.status(400).send({ message: "You do not own that theme." });
        }
        user.selectedTheme = theme;
        await user.save();
        res.status(200).send(toPublicUser(user));
      } catch {
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    this.router.post("/api/user/me/themes", requireAuth, async (req, res) => {
      try {
        const { theme } = req.body ?? {};
        if (typeof theme !== "string" || !(await ThemeModel.exists({ name: theme }))) {
          return res.status(400).send({ message: "Unknown theme." });
        }
        const user = await UserModel.findOneAndUpdate(
          {
            _id: req.session.userId,
            themes: { $ne: theme },
            coins: { $gte: THEME_PRICE },
          },
          { $inc: { coins: -THEME_PRICE }, $push: { themes: theme } },
          { new: true }
        );
        if (!user) {
          return res
            .status(409)
            .send({ message: "Theme already owned or not enough coins." });
        }
        res.status(200).send(toPublicUser(user));
      } catch {
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    this.router.post("/api/user/me/coins", requireAuth, async (req, res) => {
      try {
        const { coinsToAdd } = req.body ?? {};
        if (!Number.isInteger(coinsToAdd) || coinsToAdd <= 0) {
          return res.status(400).send({ message: "Invalid coins amount" });
        }
        const user = await UserModel.findByIdAndUpdate(
          req.session.userId,
          { $inc: { coins: coinsToAdd } },
          { new: true }
        );
        if (!user) {
          return res.status(401).send({ message: "Not signed in." });
        }
        res.status(200).send(toPublicUser(user));
      } catch {
        res.status(500).send({ message: "Internal Server Error" });
      }
    });
  }
}
